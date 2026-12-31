"""Real HEIF decoding, temporary previews, and private-original upload boundaries."""

import io
import re
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from unittest.mock import AsyncMock

import pytest
from PIL import Image

from backend import claude, main
from backend.gap import storage, uploads
from backend.models import Extraction
from backend.provider import ExtractionError
from backend.tests.account_helpers import mutate, picker

ROOT = Path(__file__).resolve().parents[2]
HEIF_MIMES = ["image/heic", "image/heif", "image/heic-sequence", "image/heif-sequence"]


@pytest.fixture(autouse=True)
def no_live_provider(monkeypatch):
    monkeypatch.delenv("VISION_API_KEY", raising=False)
    monkeypatch.delenv("SIDEKICK_FIXTURE_MODE", raising=False)


@pytest.fixture
def heif_photo():
    output = io.BytesIO()
    image = Image.new("RGB", (120, 160), "white")
    exif = Image.Exif()
    exif[315] = "private camera metadata"
    image.save(output, "HEIF", quality=90, exif=exif)
    return output.getvalue()


def fixture_extraction():
    return Extraction.model_validate_json((ROOT / "fixtures/math.json").read_text())


@pytest.mark.parametrize("mime", HEIF_MIMES)
def test_heif_is_normalized_for_reader_but_original_stays_private(
    kid_client, heif_photo, monkeypatch, mime,
):
    reader = AsyncMock(return_value=fixture_extraction())
    monkeypatch.setattr(main, "extract_with_vision", reader)
    response = kid_client.post("/api/extract", files={"file": ("photo.heic", heif_photo, mime)})
    assert response.status_code == 200
    assert response.json()["source"] == "live"
    assert response.json()["problems"][0]["student_work"]["final_answer"]["text"] == "2/5"
    reader.assert_awaited_once()
    normalized_bytes = reader.await_args.args[0]
    with Image.open(io.BytesIO(normalized_bytes)) as normalized:
        assert normalized.format == "PNG"
        assert normalized.mode == "RGB"
        assert normalized.size == (120, 160)
        assert not normalized.getexif()
    assert b"private camera metadata" not in normalized_bytes
    upload_id = response.headers["X-Sidekick-Upload-Id"]
    original = kid_client.get(f"/api/learning/kid/uploads/{upload_id}/file")
    assert original.status_code == 200
    assert original.content == heif_photo
    assert original.headers["content-type"] == mime
    assert original.headers["cache-control"] == "no-store"


def iphone_photo(fmt):
    """The size a recent iPhone takes by default: 5712 by 4284. The left third is dark. A JPEG is stored on its side with a note
    to turn it, as phones do; a HEIC is stored upright."""
    photo = Image.new("RGB", (4284, 5712), "white")
    photo.paste((30, 30, 30), (0, 0, 1428, 5712))
    exif = Image.Exif()
    exif[315] = "private camera metadata"
    output = io.BytesIO()
    if fmt == "JPEG":
        exif[274] = 6
        photo = photo.transpose(Image.Transpose.ROTATE_90)
    photo.save(output, fmt, quality=80, exif=exif, **({} if fmt == "JPEG" else {"enc_params": {"preset": "ultrafast"}}))
    return output.getvalue()


@pytest.mark.parametrize("fmt,mime", [("JPEG", "image/jpeg"), ("HEIF", "image/heic")])
def test_the_standard_iphone_photo_is_read_and_kept_as_it_was_sent(kid_client, monkeypatch, fmt, mime):
    reader = AsyncMock(return_value=fixture_extraction())
    monkeypatch.setattr(main, "extract_with_vision", reader)
    data = iphone_photo(fmt)
    response = kid_client.post("/api/extract", files={"file": ("photo", data, mime)})
    assert response.status_code == 200, response.text
    with Image.open(io.BytesIO(reader.await_args.args[0])) as page:
        # Half as wide and half as high, the right way up.
        assert page.format == "PNG" and page.mode == "RGB" and page.size == (2142, 2856)
        assert max(page.getpixel((300, 1400))) < 60 and min(page.getpixel((1800, 1400))) > 220
        assert not page.getexif()
    original = kid_client.get(f"/api/learning/kid/uploads/{response.headers['X-Sidekick-Upload-Id']}/file")
    assert original.content == data


@pytest.mark.parametrize("mode,fmt,mime", [("RGB", "PNG", "image/png"), ("RGBA", "PNG", "image/png"), ("P", "PNG", "image/png"),
                                           ("RGB", "WEBP", "image/webp"), ("L", "JPEG", "image/jpeg"), ("RGB", "JPEG", "image/jpeg")])
def test_only_a_photo_above_the_full_size_is_halved(monkeypatch, mode, fmt, mime):
    output = io.BytesIO()
    Image.new(mode, (400, 300), 1 if mode == "P" else "white").save(output, fmt)
    size = lambda: Image.open(io.BytesIO(main.prepare_image(output.getvalue(), mime))).size
    monkeypatch.setattr(main, "FULL_SIZE_PIXELS", 400 * 300)
    assert size() == (400, 300)
    monkeypatch.setattr(main, "FULL_SIZE_PIXELS", 400 * 300 - 1)
    assert size() == (200, 150)


def test_photos_sent_at_the_same_moment_are_opened_one_at_a_time(monkeypatch):
    output = io.BytesIO()
    Image.effect_noise((3000, 400), 40).convert("RGB").save(output, "PNG")
    photo, now, most = output.getvalue(), [], []
    load = Image.Image.load

    def slow_load(image):
        now.append(1)
        most.append(len(now))
        time.sleep(.01)
        now.pop()
        return load(image)

    monkeypatch.setattr(Image.Image, "load", slow_load)
    steps = [lambda: main.prepare_image(photo, "image/png"), lambda: storage.mask_header(photo),
             lambda: storage.check_picture(photo), lambda: claude.picture(photo)[1]]
    with ThreadPoolExecutor(max_workers=8) as pool:
        assert all(done.result() for done in [pool.submit(step) for step in steps * 2])
    assert max(most) == 1
    # One that cannot be opened does not hold up the next.
    with pytest.raises(ExtractionError):
        main.prepare_image(b"not a photo", "image/png")
    assert not storage.OPENING.locked()


def test_parent_upload_accepts_heif(kid_client, heif_photo, monkeypatch):
    child_id = kid_client.get("/api/auth/session").json()["activeKidProfileId"]
    assert picker(kid_client).status_code == 200
    assert mutate(kid_client, "POST", "/api/parent/pin/verify", json={"pin": "0042"}).status_code == 200
    reader = AsyncMock(return_value=fixture_extraction())
    monkeypatch.setattr(uploads, "extract_with_vision", reader)
    response = mutate(kid_client, "POST", f"/api/learning/parent/{child_id}/uploads",
                      files={"file": ("photo.heic", heif_photo, "image/heic")})
    assert response.status_code == 200
    original = kid_client.get(f"/api/learning/parent/{child_id}/uploads/{response.json()['id']}/file")
    assert original.status_code == 200
    assert original.content == heif_photo
    reader.assert_awaited_once()


def test_preview_is_png_without_storage_or_model_call(
    kid_client, security_context, heif_photo, monkeypatch,
):
    reader = AsyncMock(side_effect=AssertionError("Selecting a photo must not call a model"))
    monkeypatch.setattr(main, "extract_with_vision", reader)
    response = kid_client.post("/api/images/preview", files={"file": ("photo.heic", heif_photo, "image/heic")})
    assert response.status_code == 200
    assert response.headers["content-type"] == "image/png"
    assert response.headers["cache-control"] == "no-store"
    assert response.headers["x-content-type-options"] == "nosniff"
    with Image.open(io.BytesIO(response.content)) as preview:
        assert preview.format == "PNG" and preview.size == (120, 160)
        assert not preview.getexif()
    assert b"private camera metadata" not in response.content
    with security_context.db.transaction() as connection:
        assert connection.execute("SELECT count(*) FROM homework_uploads").fetchone()[0] == 0
    assert not (security_context.db.path.parent / "uploads").exists()
    reader.assert_not_called()


def pdf_with_pages(count, size=(612, 792)):
    import pymupdf
    document = pymupdf.open()
    for number in range(count):
        page = document.new_page(width=size[0], height=size[1])
        page.insert_text((72, 72), f"Made-up worksheet, page {number + 1}")
    return document.tobytes()


def test_a_pdf_previews_as_its_first_page_with_its_page_count_and_nothing_stored(
    kid_client, security_context, monkeypatch,
):
    reader = AsyncMock(side_effect=AssertionError("Choosing a PDF must not call a model"))
    monkeypatch.setattr(main, "extract_with_vision", reader)
    response = kid_client.post("/api/images/preview", files={"file": ("test.pdf", pdf_with_pages(3), "application/pdf")})
    assert response.status_code == 200
    assert response.headers["content-type"] == "image/png" and response.headers["x-sidekick-pages"] == "3"
    assert response.headers["cache-control"] == "no-store"
    with Image.open(io.BytesIO(response.content)) as preview:
        # The first page only, small enough for a preview: 1400 pixels on its long side at most.
        assert preview.format == "PNG" and max(preview.size) <= 1400 and preview.size[1] > preview.size[0]
    with security_context.db.transaction() as connection:
        assert connection.execute("SELECT count(*) FROM homework_uploads").fetchone()[0] == 0
    assert not (security_context.db.path.parent / "uploads").exists()
    reader.assert_not_called()
    # A photo's preview carries no page count.
    photo = io.BytesIO()
    Image.new("RGB", (40, 60), "white").save(photo, "PNG")
    assert "x-sidekick-pages" not in kid_client.post("/api/images/preview", files={"file": ("p.png", photo.getvalue(), "image/png")}).headers


def test_a_pdf_that_reading_would_turn_down_is_turned_down_at_preview(kid_client):
    too_long = kid_client.post("/api/images/preview", files={"file": ("long.pdf", pdf_with_pages(7), "application/pdf")})
    assert too_long.status_code == 413 and too_long.json()["error"]["code"] == "pdf_page_limit"
    broken = kid_client.post("/api/images/preview", files={"file": ("broken.pdf", b"%PDF-1.7 not really", "application/pdf")})
    assert broken.status_code == 400 and broken.json()["error"]["code"] == "invalid_pdf"


def test_preview_keeps_image_upload_cap_instead_of_auth_json_cap(kid_client):
    # A legitimate uncompressed PNG larger than 64KiB must reach image decoding.
    image = Image.effect_noise((256, 256), 64).convert("RGB")
    output = io.BytesIO()
    image.save(output, "PNG", compress_level=0)
    assert len(output.getvalue()) > 65536
    response = kid_client.post("/api/images/preview", files={"file": ("photo.png", output.getvalue(), "image/png")})
    assert response.status_code == 200
    assert response.content.startswith(b"\x89PNG\r\n\x1a\n")


def test_preview_requires_child_and_csrf(client_factory, kid_client, heif_photo):
    files = {"file": ("photo.heic", heif_photo, "image/heic")}
    # Valid anonymous CSRF still cannot access the private preview route.
    raw_client = client_factory()
    assert mutate(raw_client, "POST", "/api/images/preview", files=files).status_code == 401
    assert kid_client.post("/api/images/preview", files=files,
                           headers={"X-CSRF-Token": "invalid"}).status_code == 403
    assert picker(kid_client).status_code == 200
    assert mutate(kid_client, "POST", "/api/images/preview", files=files).status_code == 403


def test_preview_rechecks_profile_after_decoding(kid_client, client_factory, heif_photo, monkeypatch):
    other_tab = client_factory()
    other_tab.cookies.update(kid_client.cookies)
    prepare = main.prepare_image

    def switch_profile(data, mime):
        image = prepare(data, mime)
        assert picker(other_tab).status_code == 200
        return image

    monkeypatch.setattr(main, "prepare_image", switch_profile)
    response = kid_client.post("/api/images/preview", files={"file": ("photo.heic", heif_photo, "image/heic")})
    assert response.status_code == 403
    assert response.headers["content-type"] == "application/json"
    assert set(response.json()) == {"error"}


@pytest.mark.parametrize("path", ["/api/extract", "/api/images/preview"])
@pytest.mark.parametrize("failure", ["corrupt", "mismatch", "multiple", "dimensions"])
def test_heif_rejects_bad_data_before_reader(kid_client, heif_photo, monkeypatch, path, failure):
    reader = AsyncMock(side_effect=AssertionError("Invalid photos must not reach the model"))
    monkeypatch.setattr(main, "extract_with_vision", reader)
    data = heif_photo
    mime = "image/heic"
    if failure == "corrupt":
        data = b"private unreadable HEIC contents"
    elif failure == "mismatch":
        mime = "image/jpeg"
    elif failure == "multiple":
        output = io.BytesIO()
        Image.new("RGB", (120, 160), "white").save(
            output, "HEIF", save_all=True,
            append_images=[Image.new("RGB", (120, 160), "black")],
        )
        data = output.getvalue()
    else:
        monkeypatch.setattr(main, "MAX_PIXELS", 4096)
    response = kid_client.post(path, files={"file": ("photo.heic", data, mime)})
    assert response.status_code == 400
    assert response.json()["error"]["code"] == "invalid_image"
    assert "private unreadable HEIC contents" not in response.text
    reader.assert_not_called()


@pytest.mark.parametrize("path", ["/api/extract", "/api/images/preview"])
def test_a_photo_that_cannot_be_used_says_what_would_help(kid_client, path):
    def said(size, fmt="PNG", mime="image/png"):
        output = io.BytesIO()
        Image.new("1", size).save(output, fmt)
        response = kid_client.post(path, files={"file": ("photo", output.getvalue(), mime)})
        assert response.status_code == 400 and response.json()["error"]["code"] == "invalid_image"
        return response.json()["error"]["message"]
    # A new photo from the same phone would be just as big, so it is never told to take one.
    for size in [(5712, 4400), (8064, 6048), (12000, 9000)]:
        assert said(size) == "This photo is too big to open. Take a screenshot of it, and upload the screenshot."
    assert said((40, 300)) == "This picture is too small to read. Choose a bigger one."
    # One that is broken can be taken again.
    broken = kid_client.post(path, files={"file": ("photo", b"not a photo", "image/png")})
    assert broken.json()["error"]["message"] == "This photo didn’t open. Try taking a new one."


def test_preview_bounds_chunked_body_before_multipart_parser(kid_client):
    response = kid_client.post("/api/images/preview", content=iter([b"x" * 600_000] * 20),
                               headers={"Content-Type": "multipart/form-data; boundary=sample"})
    assert response.status_code == 413
    assert response.json()["error"]["code"] == "file_too_large"


@pytest.mark.parametrize("kwargs", [
    {"json": {"file": "private contents"}},
    {"files": {"wrong": ("photo.heic", b"x", "image/heic")}},
    {"files": [("file", ("one.heic", b"x", "image/heic")), ("file", ("two.heic", b"x", "image/heic"))]},
    {"files": {"file": ("photo.heic", b"x", "image/heic")}, "data": {"extra": "x"}},
])
def test_preview_invalid_multipart_returns_safe_error(kid_client, kwargs):
    response = kid_client.post("/api/images/preview", **kwargs)
    assert response.status_code == 400
    assert set(response.json()) == {"error"}
    assert "private contents" not in response.text


def test_a_48_megapixel_jpeg_opens_at_half_size_and_the_same_picture_as_a_png_does_not(monkeypatch):
    def photo(fmt):
        output = io.BytesIO()
        Image.new("L", (8064, 6048), 200).save(output, fmt)
        return output.getvalue()
    assert Image.open(io.BytesIO(main.prepare_image(photo("JPEG"), "image/jpeg"))).size == (4032, 3024)
    with pytest.raises(main.ExtractionError) as refused:
        main.prepare_image(photo("PNG"), "image/png")
    assert "too big to open" in refused.value.message


def test_a_jpeg_with_a_second_picture_inside_opens_as_the_photo():
    output = io.BytesIO()
    Image.new("RGB", (400, 300), "white").save(output, "MPO", save_all=True, append_images=[Image.new("RGB", (100, 80), "black")])
    data = output.getvalue()
    assert Image.open(io.BytesIO(data)).format == "MPO"
    with Image.open(io.BytesIO(main.prepare_image(data, "image/jpeg"))) as opened:
        assert opened.size == (400, 300) and opened.convert("RGB").getpixel((200, 150)) == (255, 255, 255)


def test_the_copy_kept_for_reading_is_no_bigger_than_a_reader_looks_at():
    output = io.BytesIO()
    Image.effect_noise((4032, 3024), 40).convert("RGB").save(output, "PNG")
    copy = storage.reading_copy(output.getvalue())
    with Image.open(io.BytesIO(copy)) as image:
        assert image.format == "JPEG" and max(image.size) == storage.READING_EDGE and len(copy) * 4 < len(output.getvalue())
    # A small clean page is smaller as it is, and stays exactly that.
    output = io.BytesIO()
    Image.new("RGB", (600, 800), "white").save(output, "PNG")
    assert storage.reading_copy(output.getvalue()) == output.getvalue()


def test_the_strip_shown_on_the_preview_is_the_strip_that_is_covered():
    from pathlib import Path
    shown = float(re.search(r"COVERED_TOP = ([\d.]+)", (Path(main.__file__).parents[1] / "lib/upload-files.ts").read_text()).group(1))
    output = io.BytesIO()
    Image.new("RGB", (100, 1000), "black").save(output, "PNG")
    with Image.open(io.BytesIO(storage.mask_header(output.getvalue()))) as covered:
        rows = [covered.getpixel((50, y)) == (255, 255, 255) for y in range(1000)]
    assert abs(rows.index(False) / 1000 - shown) < .005
