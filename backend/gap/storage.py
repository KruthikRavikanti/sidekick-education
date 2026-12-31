"""Opaque private files, strict image/PDF bounds, metadata stripping and header masking."""
import hashlib
import io
import json
import multiprocessing
import sys
import os
import re
import secrets
import threading
from pathlib import Path

from PIL import Image, ImageDraw
from backend.provider import ExtractionError


# A phone photo takes 100 to 300 MB of memory while it is open, and the server is small. So the server opens one at a time,
# however many families send theirs at the same moment; the others wait a second or two. Always taken in a worker thread.
OPENING = threading.Lock()


def setting_int(name, default, lower, upper):
    try:
        value = int(os.getenv(name, str(default)))
        if not lower <= value <= upper:
            raise ValueError
        return value
    except ValueError:
        raise ExtractionError("configuration_error", "Sidekick can’t read work right now. Please try again in a little while.", 503) from None


def max_upload_bytes():
    return setting_int("SIDEKICK_MAX_UPLOAD_MB", 10, 1, 30) * 1024 * 1024


def private_root(security):
    configured = os.getenv("SIDEKICK_PRIVATE_UPLOAD_DIR", "").strip()
    path = Path(configured).expanduser() if configured else security.db.path.parent / "uploads"
    path = path.resolve()
    project_root=Path(__file__).resolve().parents[2]
    ignored_root=project_root/"backend"/"data"
    if (path == project_root or project_root in path.parents) and path != ignored_root and ignored_root not in path.parents:
        raise ExtractionError("configuration_error","Private worksheet storage must be outside source control or inside ignored backend/data.",503)
    public_root = project_root / "public"
    if path == public_root or public_root in path.parents:
        raise ExtractionError("configuration_error", "Private worksheet storage must be outside public assets.", 503)
    path.mkdir(parents=True, exist_ok=True, mode=0o700)
    path.chmod(0o700)
    return path


def file_path(security, reference):
    if not re.fullmatch(r"[a-f0-9]{48}", str(reference)):
        raise ExtractionError("invalid_file_reference", "We don’t have this file any more. Please upload it again.", 404)
    return private_root(security) / reference


def save_bytes(security, data):
    reference = secrets.token_hex(24)
    path = file_path(security, reference)
    with path.open("xb") as target:
        os.chmod(path, 0o600)
        target.write(data)
    return reference


def read_bytes(security, reference):
    path = file_path(security, reference)
    try:
        return path.read_bytes()
    except FileNotFoundError:
        raise ExtractionError("file_not_found", "We don’t have this file any more. Please upload it again.", 404) from None


def cleanup_references(security, references):
    for reference in set(references):
        file_path(security, reference).unlink(missing_ok=True)


def private_refs_for_child(connection, kid_id):
    rows = connection.execute("SELECT file_ref,pages_json FROM homework_uploads WHERE kid_id=?", (kid_id,)).fetchall()
    references = [reference for row in rows for reference in [row["file_ref"], *json.loads(row["pages_json"])]]
    # Voice recordings kept from the retired activity system are still this child's private files.
    references.extend(row[0] for row in connection.execute('SELECT file_ref FROM activity_recordings WHERE kid_id=?', (kid_id,)))
    return references


def mask_header(png):
    try:
        fraction = float(os.getenv("SIDEKICK_HEADER_REDACTION_FRACTION", "0.06"))
        if not 0 <= fraction <= 0.2:
            raise ValueError
    except ValueError:
        raise ExtractionError("configuration_error", "Sidekick can’t read work right now. Please try again in a little while.", 503) from None
    if fraction == 0:
        return png
    with OPENING, Image.open(io.BytesIO(png)) as image:
        image = image.convert("RGB")
        ImageDraw.Draw(image).rectangle((0, 0, image.width, round(image.height * fraction)), fill="white")
        output = io.BytesIO()
        image.save(output, format="PNG")
        return output.getvalue()


def check_picture(png, long_side=1600):
    """A smaller JPEG copy of a page for checking answers against it. Checking sends the page once for each problem,
    and a full-size PNG of a photo is several megabytes; this is a few hundred kilobytes and still easy to read."""
    with OPENING, Image.open(io.BytesIO(png)) as image:
        image = image.convert("RGB")
        image.thumbnail((long_side, long_side))
        output = io.BytesIO()
        image.save(output, format="JPEG", quality=85)
        return output.getvalue()


READING_EDGE = 2576   # the most any of the readers looks at along the long side (IMAGE_EDGE in backend/claude.py)


def reading_copy(png):
    """The copy of a page that is kept for reading, beside the file as it was sent. A phone photo as a full-size PNG is about
    six times as big as the photo itself, and no reader looks at more than this."""
    with OPENING, Image.open(io.BytesIO(png)) as image:
        image = image.convert("RGB")
        image.thumbnail((READING_EDGE, READING_EDGE), Image.Resampling.LANCZOS)
        output = io.BytesIO()
        image.save(output, format="JPEG", quality=90)
    return min(png, output.getvalue(), key=len)


def prepare_pages(data: bytes, mime: str):
    if not data:
        raise ExtractionError("empty_file", "Choose a photo or PDF of the work.", 400)
    if len(data) > max_upload_bytes():
        raise ExtractionError("file_too_large", "This file is too big. Choose a smaller one, or take a photo of the page.", 413)
    if mime != "application/pdf":
        from backend.main import prepare_image
        return [prepare_image(data, mime)]
    if not data.startswith(b"%PDF-"):
        raise ExtractionError("invalid_pdf", "This PDF couldn’t be opened. Try a photo of the page instead.", 400)
    timeout = setting_int("SIDEKICK_PDF_TIMEOUT_SECONDS",20,2,60)
    options = (setting_int("SIDEKICK_MAX_PDF_PAGES",6,1,12),setting_int("SIDEKICK_MAX_PAGE_PIXELS",24_000_000,4096,24_000_000),setting_int("SIDEKICK_MAX_TOTAL_PIXELS",72_000_000,4096,144_000_000),setting_int("SIDEKICK_PDF_MEMORY_MB",1024,256,2048),timeout)
    return _render_pdf_isolated(data,options,timeout)


def preview_pdf(data: bytes):
    """The first page of a PDF as a small PNG for the upload screen, and how many pages the PDF has. Rendered in
    memory, in the same isolated worker as reading, under the same limits; nothing is stored and no model is called.
    A PDF that reading would turn down (locked, too many pages, unreadable) is turned down here with the same message."""
    if not data:
        raise ExtractionError("empty_file", "Choose a photo or PDF of the work.", 400)
    if len(data) > max_upload_bytes():
        raise ExtractionError("file_too_large", "This file is too big. Choose a smaller one, or take a photo of the page.", 413)
    if not data.startswith(b"%PDF-"):
        raise ExtractionError("invalid_pdf", "This PDF couldn’t be opened. Try a photo of the page instead.", 400)
    timeout = setting_int("SIDEKICK_PDF_TIMEOUT_SECONDS",20,2,60)
    options = (setting_int("SIDEKICK_MAX_PDF_PAGES",6,1,12),setting_int("SIDEKICK_MAX_PAGE_PIXELS",24_000_000,4096,24_000_000),setting_int("SIDEKICK_MAX_TOTAL_PIXELS",72_000_000,4096,144_000_000),setting_int("SIDEKICK_PDF_MEMORY_MB",1024,256,2048),timeout)
    return _render_pdf_isolated(data,options,timeout,first_page=True)


def _render_pdf_isolated(data,options,timeout,first_page=False):
    """Kill the native renderer on deadline; it never receives database or account data."""
    context=multiprocessing.get_context("spawn")
    receive,send=context.Pipe(duplex=False)
    worker=context.Process(target=_pdf_worker,args=(send,data,options,first_page),daemon=True)
    worker.start(); send.close()
    try:
        if not receive.poll(timeout):
            raise ExtractionError("pdf_timeout","This PDF took too long to open. Try a smaller one, or a photo.",422)
        try:
            status,result=receive.recv()
        except (EOFError,OSError):
            raise ExtractionError("invalid_pdf","This PDF didn’t open. Try a photo of the page instead.",400) from None
        if status != "ok":
            raise ExtractionError(*result)
        return result
    finally:
        receive.close()
        if worker.is_alive():
            worker.terminate()
        worker.join(timeout=1)
        if worker.is_alive():
            worker.kill(); worker.join(timeout=1)


def _pdf_worker(connection,data,options,first_page=False):
    page_limit,pixel_limit,total_limit,memory_mb,timeout=options
    try:
        # Native PDF parser diagnostics may quote document tokens. Keep the isolated
        # worker silent; the parent receives only the fixed safe error envelope.
        with open(os.devnull,"wb") as quiet:
            os.dup2(quiet.fileno(),1)
            os.dup2(quiet.fileno(),2)
        # Linux enforces a process address-space ceiling. macOS's VM accounting
        # includes large shared mappings, so constrain its heap/data segment instead.
        try:
            import resource
            resource.setrlimit(resource.RLIMIT_CPU,(timeout,timeout+1))
            resource.setrlimit(resource.RLIMIT_DATA if sys.platform == "darwin" else resource.RLIMIT_AS,(memory_mb*1024*1024,memory_mb*1024*1024))
        except (ImportError,ValueError,OSError):
            pass
        pages=_render_pdf_preview(data,page_limit) if first_page else _render_pdf(data,page_limit,pixel_limit,total_limit)
        connection.send(("ok",pages))
    except ExtractionError as exc:
        connection.send(("error",(exc.code,exc.message,exc.status)))
    except BaseException:
        connection.send(("error",("invalid_pdf","This PDF didn’t open. Try a photo of the page instead.",400)))
    finally:
        connection.close()


def _render_pdf(data,page_limit,pixel_limit,total_limit):
    try:
        import pymupdf as fitz
    except ImportError:
        raise ExtractionError("pdf_not_configured","PDFs can’t be read right now. Try a photo of the page instead.",503) from None
    pages = []
    try:
        with fitz.open(stream=data, filetype="pdf") as document:
            if document.needs_pass:
                raise ExtractionError("encrypted_pdf", "This PDF is locked with a password. Unlock it first, or take a photo of the page.", 400)
            if not 1 <= document.page_count <= page_limit:
                raise ExtractionError("pdf_page_limit", f"Choose a PDF with no more than {page_limit} pages.", 413)
            total = 0
            for page in document:
                width, height = page.rect.width, page.rect.height
                if not 32 <= width <= 4000 or not 32 <= height <= 4000:
                    raise ExtractionError("invalid_pdf", "This PDF has an unusual page size. Try a photo of the page instead.", 400)
                scale = min(2.0, (pixel_limit / (width * height)) ** 0.5)
                pixels = int(width * scale + 1) * int(height * scale + 1)
                total += pixels
                if pixels > pixel_limit or total > total_limit:
                    raise ExtractionError("pdf_pixel_limit", "This PDF is too big. Send fewer pages at a time.", 413)
                pixmap = page.get_pixmap(matrix=fitz.Matrix(scale, scale), alpha=False, colorspace=fitz.csRGB)
                pages.append(pixmap.tobytes("png"))
                if sum(len(value) for value in pages) > 128*1024*1024:
                    raise ExtractionError("pdf_pixel_limit","This PDF is too big. Send fewer pages at a time.",413)
    except ExtractionError:
        raise
    except Exception:
        raise ExtractionError("invalid_pdf", "This PDF didn’t open. Try a photo of the page instead.", 400) from None
    return pages


def _render_pdf_preview(data,page_limit,long_side=1400):
    """(PNG of page 1 no more than `long_side` pixels on its long side, page count). Runs inside the worker."""
    try:
        import pymupdf as fitz
    except ImportError:
        raise ExtractionError("pdf_not_configured","PDFs can’t be read right now. Try a photo of the page instead.",503) from None
    try:
        with fitz.open(stream=data, filetype="pdf") as document:
            if document.needs_pass:
                raise ExtractionError("encrypted_pdf", "This PDF is locked with a password. Unlock it first, or take a photo of the page.", 400)
            if not 1 <= document.page_count <= page_limit:
                raise ExtractionError("pdf_page_limit", f"Choose a PDF with no more than {page_limit} pages.", 413)
            page = document[0]
            width, height = page.rect.width, page.rect.height
            if not 32 <= width <= 4000 or not 32 <= height <= 4000:
                raise ExtractionError("invalid_pdf", "This PDF has an unusual page size. Try a photo of the page instead.", 400)
            scale = min(2.0, long_side / max(width, height))
            pixmap = page.get_pixmap(matrix=fitz.Matrix(scale, scale), alpha=False, colorspace=fitz.csRGB)
            return pixmap.tobytes("png"), document.page_count
    except ExtractionError:
        raise
    except Exception:
        raise ExtractionError("invalid_pdf", "This PDF didn’t open. Try a photo of the page instead.", 400) from None


def content_hash(data):
    return hashlib.sha256(data).hexdigest()
