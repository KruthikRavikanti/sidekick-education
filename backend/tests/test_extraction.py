import asyncio
import copy
import io
import json
from pathlib import Path
from unittest.mock import AsyncMock

import httpx
import pytest
from PIL import Image
from pydantic import ValidationError

from backend import main, provider
from backend.models import Extraction
from backend.tests.account_helpers import picker

ROOT = Path(__file__).resolve().parents[2]


@pytest.fixture(autouse=True)
def clean_env(monkeypatch):
    for name in ["VISION_API_KEY", "VISION_MODEL", "VISION_BASE_URL", "VISION_TIMEOUT_SECONDS", "SIDEKICK_FIXTURE_MODE"]:
        monkeypatch.delenv(name, raising=False)


@pytest.fixture
def client(kid_client):
    return kid_client


@pytest.fixture
def math_payload():
    return json.loads((ROOT / "fixtures/math.json").read_text())


@pytest.fixture
def image_bytes():
    data = io.BytesIO()
    Image.new("RGB", (120, 160), "white").save(data, "PNG")
    return data.getvalue()


def upload(client, data, name="worksheet.png", mime="image/png"):
    return client.post("/api/extract", files={"file": (name, data, mime)})


@pytest.mark.parametrize("name,subject,incorrect", [
    ("math", "math", "2/5"), ("ela", "ela", "The story happens in winter."),
])
def test_complete_fixture_upload_preserves_work_and_uncertainty(client, monkeypatch, name, subject, incorrect):
    monkeypatch.setenv("SIDEKICK_FIXTURE_MODE", "true")
    data = (ROOT / f"fixtures/pages/{name}-worksheet.png").read_bytes()
    response = upload(client, data)
    assert response.status_code == 200
    result = response.json()
    assert result["source"] == "fixture"
    assert result["worksheet"]["subject"] == subject
    assert result["problems"][0]["student_work"]["final_answer"]["text"] == incorrect
    assert [p["label"]["text"] for p in result["problems"]] == ["1", "2", "3", "4(a)"]
    blank = result["problems"][1]["student_work"]
    assert blank["status"] == "blank" and blank["steps"] == []
    assert blank["final_answer"] == {"text": None, "uncertain": False}
    unclear = result["problems"][2]["student_work"]
    assert unclear["status"] == "unclear"
    assert unclear["final_answer"] == {"text": None, "uncertain": True}
    assert unclear["steps"][0]["text"] is not None
    expected = json.loads((ROOT / f"fixtures/{name}.json").read_text())
    assert {k: v for k, v in result.items() if k != "source"} == expected
    assert response.headers["cache-control"] == "no-store"


def test_math_equations_transcribed_exactly(client, monkeypatch):
    monkeypatch.setenv("SIDEKICK_FIXTURE_MODE", "true")
    response = upload(client, (ROOT / "fixtures/pages/math-worksheet.png").read_bytes())
    assert [step["text"] for step in response.json()["problems"][0]["student_work"]["steps"]] == [
        "1 + 1 = 2", "2 + 3 = 5", "1/2 + 1/3 = 2/5",
    ]


def test_fixture_mode_rejects_unrecognized_images(client, monkeypatch, image_bytes):
    monkeypatch.setenv("SIDEKICK_FIXTURE_MODE", "true")
    response = upload(client, image_bytes)
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "fixture_only"
    assert response.json()["error"]["message"] == (
        "Demo mode can only read the bundled test pages. Connect the reader to use your own photo."
    )


def test_missing_credentials_never_silently_returns_fixture(client):
    response = upload(client, (ROOT / "fixtures/pages/math-worksheet.png").read_bytes())
    assert response.status_code == 503
    assert response.json()["error"]["code"] == "provider_not_configured"


@pytest.mark.parametrize("fmt,mime", [("PNG", "image/png"), ("JPEG", "image/jpeg"), ("WEBP", "image/webp")])
def test_live_adapter_receives_normalized_png(client, monkeypatch, math_payload, fmt, mime):
    data = io.BytesIO()
    Image.new("RGB", (120, 160), "white").save(data, fmt)
    reader = AsyncMock(return_value=Extraction.model_validate(math_payload))
    monkeypatch.setattr(main, "extract_with_vision", reader)
    response = upload(client, data.getvalue(), mime=mime)
    assert response.status_code == 200 and response.json()["source"] == "live"
    normalized = Image.open(io.BytesIO(reader.await_args.args[0]))
    assert normalized.format == "PNG" and normalized.mode == "RGB"
    assert not normalized.getexif()


def test_inflight_read_cannot_return_previous_profile_work_after_switch(
    client, client_factory, monkeypatch, math_payload, image_bytes,
):
    other_tab = client_factory()
    other_tab.cookies.update(client.cookies)

    async def read_while_profile_changes(_image):
        response = await asyncio.to_thread(picker, other_tab)
        assert response.status_code == 200
        return Extraction.model_validate(math_payload)

    monkeypatch.setattr(main, "extract_with_vision", read_while_profile_changes)
    response = upload(client, image_bytes)
    assert response.status_code == 403
    assert set(response.json()) == {"error"}
    assert "worksheet" not in response.json()
    assert client.get("/api/auth/session").json()["mode"] == "picker"


@pytest.mark.parametrize("data,mime,code,status", [
    (b"zip text", "application/zip", "unsupported_file", 415),
    (b"pdf text", "application/pdf", "invalid_pdf", 400),
    (b"secret worksheet text", "image/png", "invalid_image", 400),
    (b"", "image/png", "empty_file", 400),
    (b"x" * (10 * 1024 * 1024 + 1), "image/png", "file_too_large", 413),
    (b"x" * (11 * 1024 * 1024), "image/png", "file_too_large", 413),
])
def test_invalid_files(client, caplog, data, mime, code, status):
    response = upload(client, data, mime=mime)
    assert response.status_code == status
    assert response.json()["error"]["code"] == code
    assert "secret worksheet text" not in caplog.text
    assert "secret worksheet text" not in response.text


def test_mime_mismatch_and_truncated_image(client, image_bytes):
    assert upload(client, image_bytes, mime="image/jpeg").status_code == 400
    assert upload(client, image_bytes[:30]).status_code == 400


def test_corrupt_png_checksum_returns_safe_photo_error(client, image_bytes):
    corrupted = bytearray(image_bytes)
    corrupted[corrupted.index(b"IDAT") + 4] ^= 1
    response = upload(client, bytes(corrupted))
    assert response.status_code == 400
    assert response.json()["error"]["code"] == "invalid_image"


def test_chunked_upload_body_is_bounded_before_parser(client):
    response = client.post("/api/extract", content=iter([b"x" * 600_000] * 20),
                           headers={"Content-Type": "multipart/form-data; boundary=sample"})
    assert response.status_code == 413
    assert response.json()["error"]["code"] == "file_too_large"


def test_live_image_orientation_corrected_and_metadata_removed(client, monkeypatch, math_payload):
    image = Image.new("RGB", (120, 160), "white")
    exif = Image.Exif()
    exif[274] = 6  # Camera rotation: 90 degrees clockwise.
    exif[315] = "private student metadata"
    data = io.BytesIO()
    image.save(data, "JPEG", exif=exif)
    reader = AsyncMock(return_value=Extraction.model_validate(math_payload))
    monkeypatch.setattr(main, "extract_with_vision", reader)
    assert upload(client, data.getvalue(), mime="image/jpeg").status_code == 200
    normalized_bytes = reader.await_args.args[0]
    normalized = Image.open(io.BytesIO(normalized_bytes))
    assert normalized.size == (160, 120)
    assert not normalized.getexif()
    assert b"private student metadata" not in normalized_bytes


def test_animated_and_oversized_dimensions_rejected(client):
    data = io.BytesIO()
    frame = Image.new("RGB", (120, 160), "white")
    second = Image.new("RGB", (120, 160), "black")
    frame.save(data, "PNG", save_all=True, append_images=[second])
    assert upload(client, data.getvalue()).status_code == 400
    # A highly compressed image can have a tiny file size and unsafe dimensions.
    large = io.BytesIO()
    Image.new("1", (6000, 5000)).save(large, "PNG")
    assert upload(client, large.getvalue()).status_code == 400


@pytest.mark.parametrize("kwargs", [
    {"json": {"file": "x"}},
    {"files": {"wrong": ("photo.png", b"x", "image/png")}},
    {"files": [("file", ("one.png", b"x", "image/png")), ("file", ("two.png", b"x", "image/png"))]},
    {"files": {"file": ("photo.png", b"x", "image/png")}, "data": {"extra": "x"}},
])
def test_invalid_multipart_has_safe_error(client, kwargs):
    response = client.post("/api/extract", **kwargs)
    assert response.status_code == 400
    assert set(response.json()) == {"error"}


def test_unknown_context_and_inconsistent_blank_are_rejected(math_payload):
    data = copy.deepcopy(math_payload)
    data["problems"][0]["context_refs"] = ["missing"]
    with pytest.raises(ValidationError):
        Extraction.model_validate(data)
    data = copy.deepcopy(math_payload)
    data["problems"][0]["student_work"]["status"] = "blank"
    with pytest.raises(ValidationError):
        Extraction.model_validate(data)


def configure_mock_provider(monkeypatch, handler):
    monkeypatch.setenv("VISION_API_KEY", "test-secret")
    monkeypatch.setenv("VISION_MODEL", "configurable-vision-model")
    monkeypatch.setenv("VISION_BASE_URL", "https://vision.example.test/v1")
    original = httpx.AsyncClient
    monkeypatch.setattr(httpx, "AsyncClient", lambda **kwargs: original(transport=httpx.MockTransport(handler), **kwargs))


def provider_result(payload, finish_reason="stop", refusal=None):
    return {"choices": [{"finish_reason": finish_reason, "message": {"content": json.dumps(payload), "refusal": refusal}}]}


def test_live_provider_request_and_schema_validation(client, monkeypatch, math_payload, image_bytes, caplog):
    def handler(request):
        body = json.loads(request.content)
        assert str(request.url) == "https://vision.example.test/v1/chat/completions"
        assert request.headers["Authorization"] == "Bearer test-secret"
        assert body["model"] == "configurable-vision-model"
        schema = body["response_format"]["json_schema"]
        assert schema["strict"] is True
        assert schema["schema"]["additionalProperties"] is False
        assert body["messages"][1]["content"][1]["image_url"]["url"].startswith("data:image/png;base64,")
        return httpx.Response(200, json=provider_result(math_payload))
    configure_mock_provider(monkeypatch, handler)
    result = upload(client, image_bytes)
    assert result.status_code == 200
    assert result.json()["problems"][0]["student_work"]["final_answer"]["text"] == "2/5"
    assert "test-secret" not in caplog.text
    assert "2/5" not in caplog.text


@pytest.mark.parametrize("unreadable_field", ["final_answer", "selected_choice"])
def test_provider_unreadable_answer_normalizes_status_and_preserves_work(
    client, monkeypatch, math_payload, image_bytes, unreadable_field,
):
    work = math_payload["problems"][2]["student_work"]
    work["status"] = "answered"
    work["steps"] = [{"text": "3/ [unreadable]", "uncertain": True}]
    work["final_answer"] = {"text": None, "uncertain": False}
    work["selected_choice"] = {"text": None, "uncertain": False}
    work[unreadable_field]["uncertain"] = True
    expected_work = {**copy.deepcopy(work), "status": "unclear"}
    configure_mock_provider(monkeypatch, lambda request: httpx.Response(200, json=provider_result(math_payload)))

    response = upload(client, image_bytes)

    assert response.status_code == 200
    problems = response.json()["problems"]
    assert problems[2]["student_work"] == expected_work
    assert problems[1]["student_work"]["status"] == "blank"


def test_provider_legible_final_answer_stays_answered_with_uncertain_earlier_step(
    client, monkeypatch, math_payload, image_bytes,
):
    work = math_payload["problems"][0]["student_work"]
    work["steps"][0] = {"text": "1 + [unreadable] = 2", "uncertain": True}
    expected_work = copy.deepcopy(work)
    configure_mock_provider(monkeypatch, lambda request: httpx.Response(200, json=provider_result(math_payload)))

    response = upload(client, image_bytes)

    assert response.status_code == 200
    assert response.json()["problems"][0]["student_work"] == expected_work
    assert expected_work["status"] == "answered"
    assert expected_work["final_answer"]["text"] == "2/5"


@pytest.mark.parametrize("response_body", [
    {"malformed": "secret student text"},
    provider_result({"invalid": "secret student text"}),
    provider_result({}, finish_reason="length"),
    provider_result({}, refusal="secret student text"),
])
def test_invalid_provider_responses_are_safe(client, monkeypatch, image_bytes, caplog, response_body):
    configure_mock_provider(monkeypatch, lambda request: httpx.Response(200, json=response_body))
    response = upload(client, image_bytes)
    assert response.status_code == 502
    assert response.json()["error"]["code"] == "invalid_extraction"
    assert "secret student text" not in response.text + caplog.text


@pytest.fixture
def waits(monkeypatch):
    """How long the reader would have waited before asking again, without waiting."""
    from backend.gap import vision
    asked, real = [], vision.asyncio.sleep

    async def sleep(seconds):
        asked.append(seconds)
        await real(0)
    monkeypatch.setattr(vision.asyncio, "sleep", sleep)
    return asked


@pytest.mark.parametrize("status,expected,waited", [(401, 502, []), (400, 502, []), (429, 503, [1, 3]), (500, 503, [1, 3])])
def test_provider_http_failure(client, monkeypatch, image_bytes, waits, status, expected, waited):
    configure_mock_provider(monkeypatch, lambda request: httpx.Response(status, text="secret provider payload"))
    response = upload(client, image_bytes)
    assert response.status_code == expected
    assert response.json()["error"]["code"] == "provider_unavailable"
    assert "secret provider payload" not in response.text
    assert waits == waited


def test_a_busy_moment_does_not_stop_the_page(client, monkeypatch, image_bytes, math_payload, waits):
    replies = [httpx.Response(429, headers={"Retry-After": "7"}, text="busy"), httpx.ConnectError("dropped")]
    def handler(request):
        if not replies:
            return httpx.Response(200, json=provider_result(math_payload))
        reply = replies.pop(0)
        if isinstance(reply, Exception):
            raise reply
        return reply
    configure_mock_provider(monkeypatch, handler)
    assert upload(client, image_bytes).status_code == 200
    assert waits[:2] == [7, 3]   # as long as it asked for, then our own wait


def test_an_account_with_no_credit_left_is_not_asked_again(client, monkeypatch, image_bytes, waits):
    configure_mock_provider(monkeypatch, lambda request: httpx.Response(429, json={"error": {"code": "insufficient_quota"}}))
    assert upload(client, image_bytes).status_code == 503 and waits == []


@pytest.mark.parametrize("exc,status,code", [
    (httpx.ReadTimeout("private details"), 504, "provider_timeout"),
    (httpx.ConnectError("private details"), 503, "provider_unavailable"),
])
def test_provider_network_failures(client, monkeypatch, image_bytes, waits, exc, status, code):
    def handler(request):
        raise exc
    configure_mock_provider(monkeypatch, handler)
    response = upload(client, image_bytes)
    assert response.status_code == status
    assert response.json()["error"]["code"] == code
    assert "private details" not in response.text
    assert waits == ([] if code == "provider_timeout" else [1, 3])   # a slow reply was waited for long enough already


def test_no_problems_offers_retake(client, monkeypatch, image_bytes, math_payload):
    math_payload["problems"] = []
    configure_mock_provider(monkeypatch, lambda request: httpx.Response(200, json=provider_result(math_payload)))
    response = upload(client, image_bytes)
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "unreadable_page"


def test_invalid_provider_config_is_safe(client, monkeypatch, image_bytes):
    monkeypatch.setenv("VISION_BASE_URL", "https://user:secret@example.test/v1")
    response = upload(client, image_bytes)
    assert response.status_code == 503
    assert "secret" not in response.text


def test_health_exposes_no_credentials(client, monkeypatch):
    monkeypatch.setenv("VISION_API_KEY", "private")
    assert client.get("/api/health").json() == {"status": "ok", "mode": "live"}
    monkeypatch.setenv("SIDEKICK_FIXTURE_MODE", "true")
    assert client.get("/api/health").json() == {"status": "ok", "mode": "fixture"}


def reading(problems, contexts=()):
    """A page as a reader might send it back, contradictions and all."""
    field = lambda text=None, uncertain=False: {"text": text, "uncertain": uncertain}
    def problem(identifier, status, steps=(), final=None, refs=()):
        return {"id": identifier, "label": field(identifier), "question": field("Use the fraction models to subtract."), "answer_choices": [], "context_refs": list(refs),
                "student_work": {"steps": [field(step) for step in steps], "final_answer": final or field(), "selected_choice": field(), "status": status}}
    return {"worksheet": {"title": field("Made-up page"), "subject": "math", "subject_uncertain": False, "printed_grade": field(), "directions": [],
                          "shared_context": [{"id": ref, "type": "other", "title": field(), "content": field("Consider the expression shown.")} for ref in contexts]},
            "problems": [problem(*item) if isinstance(item, tuple) else item for item in problems]}, field, problem


def test_one_contradictory_answer_is_repaired_instead_of_costing_the_whole_page():
    page, field, problem = reading([], contexts=("c1", "c1"))
    page["problems"] = [
        problem("8", "answered", refs=("c1", "not-on-the-page")),          # a shaded answer the reader gave no words for
        problem("8", "blank", steps=("2/3 - 1/2",)),                          # called blank, with a step written down
        problem("9", "blank", final=field(None, True)),                       # called blank, with an answer it could not read
        problem("10", "unclear", final=field("8 1/8")),                       # called unclear, with nothing marked in doubt
        problem("11", "answered", steps=("[shaded 4 of the 6 parts]",)),       # fine as it is
    ]
    with pytest.raises(ValidationError):
        Extraction.model_validate(copy.deepcopy(page))   # the strict contract turns this page down, as before
    loose = provider.PageReading.model_validate(copy.deepcopy(page))
    fixed, made = provider.repair_reading(loose.model_dump())
    result = Extraction.model_validate(fixed)
    assert sorted(set(made)) == ["answered_without_words", "blank_with_work", "repeated_id", "unclear_without_doubt", "unknown_context"]
    assert [(item.id, item.student_work.status, item.student_work.final_answer.uncertain) for item in result.problems] == [
        ("8", "unclear", True), ("8-2", "answered", False), ("9", "unclear", True), ("10", "unclear", True), ("11", "answered", False)]
    assert result.problems[0].context_refs == ["c1"] and [context.id for context in result.worksheet.shared_context] == ["c1", "c1-2"]
    # Nothing that was transcribed is touched: every text is exactly what the reader sent.
    texts = lambda data: [data["worksheet"]["title"]["text"]] + [(p["question"]["text"], [s["text"] for s in p["student_work"]["steps"]], p["student_work"]["final_answer"]["text"]) for p in data["problems"]]
    assert texts(result.model_dump()) == texts(page)
    # A reading with nothing to repair comes through untouched and unlabelled.
    clean, _, _ = reading([("1", "answered", ("1/2 + 1/4 = 3/4",)), ("2", "blank")])
    assert provider.repair_reading(copy.deepcopy(clean)) == (clean, [])


def test_reading_a_page_repairs_asks_again_once_and_lets_outages_through(monkeypatch, capsys, image_bytes):
    from backend.gap import vision
    odd, _, _ = reading([("8", "answered")])
    replies, asked = [], []

    async def call(model, *, task, system, user, images=None, settings=None):
        asked.append((model, task, images))
        reply = replies.pop(0)
        if isinstance(reply, Exception):
            raise reply
        return provider.PageReading.model_validate(copy.deepcopy(reply))
    monkeypatch.setattr(vision, "structured_call", call)
    unreadable = lambda: provider.ExtractionError("invalid_extraction", "We couldn’t read all of that page. Try again, or take a clearer photo.")
    # A drawn answer with no words: the page is read, that one answer is "unclear", and the log says so in a label.
    replies[:] = [odd]
    page = asyncio.run(provider.extract_with_vision(image_bytes))
    assert isinstance(page, Extraction) and page.problems[0].student_work.status == "unclear" and len(asked) == 1
    assert asked[0] == (provider.PageReading, "worksheet_extraction", [image_bytes])
    assert "page reading repaired: answered_without_words" in capsys.readouterr().err
    # A reply that cannot be used at all is asked for once more.
    replies[:] = [unreadable(), odd]
    assert asyncio.run(provider.extract_with_vision(image_bytes)).problems[0].id == "8" and len(asked) == 3
    # Twice in a row: the page fails as it always did.
    replies[:] = [unreadable(), unreadable()]
    with pytest.raises(provider.ExtractionError) as stopped:
        asyncio.run(provider.extract_with_vision(image_bytes))
    assert stopped.value.code == "invalid_extraction" and len(asked) == 5
    # A timeout is not asked for again here: the upload pauses and is retried as a whole.
    replies[:] = [provider.ExtractionError("provider_timeout", "That took too long. Please try again.", 504), odd]
    with pytest.raises(provider.ExtractionError) as slow:
        asyncio.run(provider.extract_with_vision(image_bytes))
    assert slow.value.code == "provider_timeout" and len(asked) == 6
    # The reader is told how to write down an answer that is drawn, so it reaches the work check as "answered".
    assert "[shaded 4 of the 6 parts of the bar]" in provider.SYSTEM_PROMPT and "status=answered always comes with at least one step" in provider.SYSTEM_PROMPT
