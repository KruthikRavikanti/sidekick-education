"""Bounded worksheet extraction with private, resumable learning records."""

import asyncio
import contextlib
import hashlib
import io
import json
import os
import shutil
import warnings
from pathlib import Path
from types import SimpleNamespace

from dotenv import load_dotenv
from fastapi import BackgroundTasks, FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, Response
from PIL import Image, ImageOps, UnidentifiedImageError
from pillow_heif import register_heif_opener
from pydantic import ValidationError
from starlette.background import BackgroundTask
from starlette.datastructures import UploadFile
from starlette.concurrency import run_in_threadpool
from starlette.exceptions import HTTPException as StarletteHTTPException

from . import log
from .models import Extraction, ExtractionResponse
from .provider import ExtractionError, extract_with_vision

ROOT = Path(__file__).resolve().parent.parent
load_dotenv(ROOT / "backend" / ".env")

from .accounts.api import router as accounts_router, SessionSecurityMiddleware
from .accounts.google import router as google_router
from .accounts.pages import error_reply
from .accounts.security import AccountError, require_kid_context, assert_kid_context, get_security, require_session
from .gap.uploads import router as homework_router
from .games.api import router as games_router
from .lessons.api import router as lessons_router
from .practice.api import router as practice_router
from .gap.upload_status import NO_PROBLEMS
from .gap.homework import hand_back, persist_ingest, resume_upload
from .gap.storage import OPENING, max_upload_bytes
MAX_IMAGE_BYTES = 10 * 1024 * 1024
MAX_BODY_BYTES = MAX_IMAGE_BYTES + 64 * 1024
# The standard photo of a recent iPhone is 5712 by 4284, which is 24,470,208 pixels.
MAX_PIXELS = 25_000_000
# A photo above this is halved on the way in, so it needs no more memory than the photos below it. Half of it is still
# about as much as the reader looks at.
FULL_SIZE_PIXELS = 24_000_000
# A JPEG can be opened at half its size, so a phone's 48 and 50 megapixel photos fit too.
JPEG_PIXELS = 51_000_000
Image.MAX_IMAGE_PIXELS = JPEG_PIXELS
register_heif_opener(thumbnails=False, depth_images=False, aux_images=False, decode_threads=2)
MIME_FORMATS = {"image/jpeg": "JPEG", "image/png": "PNG", "image/webp": "WEBP",
                "image/heic": "HEIF", "image/heif": "HEIF",
                "image/heic-sequence": "HEIF", "image/heif-sequence": "HEIF"}
IMAGE_UPLOAD_PATHS = {"/api/extract", "/api/images/preview"}
# Test pages that demo mode can read: two full worksheets and two one-question pages that lead to a game.
FIXTURES = {"math", "ela", "game-math", "game-ela"}


def error_response(code: str, message: str, status: int):
    return JSONResponse({"error": {"code": code, "message": message}}, status_code=status,
                        headers={"Cache-Control": "no-store"})


class BoundedBodyMiddleware:
    """Reject oversized bodies before any multipart parsing/spooling can begin."""

    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        upload_path = scope.get("path", "") in IMAGE_UPLOAD_PATHS or scope.get("path", "").endswith("/uploads")
        if scope["type"] != "http" or not upload_path:
            return await self.app(scope, receive, send)
        body_limit = max_upload_bytes() + 64 * 1024
        headers = dict(scope.get("headers", []))
        too_large = False
        try:
            too_large = int(headers.get(b"content-length", b"0")) > body_limit
        except ValueError:
            return await error_response("invalid_upload", "Choose one photo and try again.", 400)(scope, receive, send)
        body = bytearray()
        if not too_large:
            while True:
                message = await receive()
                if message["type"] == "http.disconnect":
                    return
                body.extend(message.get("body", b""))
                if len(body) > body_limit:
                    too_large = True
                    break
                if not message.get("more_body", False):
                    break
        if too_large:
            limit_mb = max_upload_bytes() // (1024 * 1024)
            return await error_response("file_too_large", f"This file is too large. Choose a file under {limit_mb} MB.", 413)(scope, receive, send)
        delivered = False

        async def bounded_receive():
            nonlocal delivered
            if not delivered:
                delivered = True
                return {"type": "http.request", "body": bytes(body), "more_body": False}
            return await receive()

        await self.app(scope, bounded_receive, send)


@contextlib.asynccontextmanager
async def lifespan(_app):
    """At startup the log says which model provider is answering. When that is Claude, each Claude model is asked one
    tiny question first (backend/claude.py), and the lesson smoke check, if asked for, runs after it
    (backend/lessons/smoke.py). None of it holds up the server."""
    from . import claude, provider
    if os.getenv("APP_ENV", "").strip().casefold() not in {"", "development", "test"}:
        log.serve()
    print(provider.describe(), flush=True)
    try:   # whether a lesson can build a piece the kit lacks: the setting, the gate's tools, and where pieces are kept
        from .lessons.config import LessonSettings
        from .lessons.engine.kit import assemble, gate
        if LessonSettings.from_env().enabled:
            folder = assemble.extra_dir()
            print(f"lesson new pieces: {'on' if LessonSettings.from_env().new_pieces else 'off'} gate={'ready' if gate.available() else 'unavailable'} "
                  f"kit_folder={'set' if folder else 'none'} built={len(list((folder / 'pieces').glob('*.js'))) if folder and (folder / 'pieces').is_dir() else 0}", flush=True)
    except Exception as error:   # a log line must never stop the server
        print(f'lesson new pieces: could not tell ({type(error).__name__})', flush=True)
    voice_check = False
    try:   # which voice reads lessons, and, for ElevenLabs, whether it takes the key (backend/lessons/voice.py)
        from .lessons.config import LessonSettings
        from .lessons import voice as lesson_voice
        if LessonSettings.from_env().enabled:
            print(lesson_voice.describe(), flush=True)
            voice_check = LessonSettings.from_env().voice == 'elevenlabs' and not fixture_mode()
    except Exception as error:   # a log line must never stop the server
        print(f'lesson voice: could not tell ({type(error).__name__})', flush=True)
    check = provider.active_provider() == provider.CLAUDE and not fixture_mode() and os.getenv("SIDEKICK_CLAUDE_CHECK", "true").strip().casefold() not in {"0", "false", "no", "off"}
    tier_check = provider.active_provider() == provider.OPENAI and provider.service_tier() and not fixture_mode()
    option = os.getenv("SIDEKICK_LESSONS_SMOKE", "").strip().casefold()
    smoke_wanted = option not in {"", "0", "false", "no", "off"}

    async def startup():
        if voice_check:
            try:
                from .lessons.voice import eleven_check
                print(await eleven_check(), flush=True)
            except Exception as error:   # the check must never take the server down
                print(f"elevenlabs check could not run: {type(error).__name__}", flush=True)
        if check:
            try:
                await claude.check()
            except Exception as error:   # the check must never take the server down
                print(f"claude check could not run: {type(error).__name__}", flush=True)
        if tier_check:
            try:
                from .gap.vision import tier_check as check_tier
                await check_tier()
            except Exception as error:   # the check must never take the server down
                print(f"openai check could not run: {type(error).__name__}", flush=True)
        if smoke_wanted:
            from .lessons import smoke
            await smoke.run_and_log(option)

    tasks = [asyncio.create_task(startup())] if voice_check or check or tier_check or smoke_wanted else []
    try:   # a server without a separate worker has a few things of its own to look after
        if os.getenv("APP_ENV", "").strip().casefold() not in {"", "development", "test"}:
            from .lessons import after_upload
            security = get_security(SimpleNamespace(app=_app))
            if after_upload.builds_here(security):
                from .gap.homework import release_interrupted
                stopped = release_interrupted(security)
                if stopped:
                    print(f"uploads stopped by a restart: {stopped}", flush=True)
                after_upload.close_games(security, starting=True)
                after_upload.release_lessons(security)
                tasks.append(asyncio.create_task(after_upload.tend(security)))
    except Exception as error:   # it must never stop the server
        log.note(f"looking after uploads and lessons: could not start ({type(error).__name__})", "error")
    try:   # a copy of the families' data every night, kept away from this server's disk (backend/offsite.py)
        if os.getenv("APP_ENV", "").strip().casefold() not in {"", "development", "test"}:
            from . import offsite
            storage = offsite.Storage.from_env()
            print(f"nightly backups: {'on' if storage else 'off'}", flush=True)
            if storage:
                tasks.append(asyncio.create_task(offsite.nightly(get_security(SimpleNamespace(app=_app)), storage)))
    except Exception as error:   # it must never stop the server
        log.note(f"nightly backups: could not start ({type(error).__name__})", "error")
    yield
    for task in tasks:
        task.cancel()


log.calm_uvicorn()
app = FastAPI(title="Sidekick", version="0.2.0", docs_url=None, redoc_url=None, openapi_url=None, lifespan=lifespan)
app.include_router(accounts_router)
app.include_router(google_router)
app.include_router(homework_router)
app.include_router(games_router)
app.include_router(lessons_router)
app.include_router(practice_router)
app.add_middleware(BoundedBodyMiddleware)
app.add_middleware(SessionSecurityMiddleware)
app.add_middleware(CORSMiddleware,
                   allow_origins=[os.getenv("FRONTEND_ORIGIN", "http://localhost:3000")],
                   allow_credentials=True,
                   allow_methods=["GET", "POST", "PATCH", "DELETE"],
                   allow_headers=["Content-Type", "X-CSRF-Token", "Idempotency-Key"])


@app.exception_handler(AccountError)
async def account_error_handler(request, exc):
    reply = error_reply(request, exc.code, exc.message, exc.status)
    if getattr(exc, "then", None):   # a page that was accepted is still read when its reply is refused (gap/homework.hand_back)
        reply.background = BackgroundTask(exc.then)
    return reply


@app.exception_handler(ExtractionError)
async def extraction_error_handler(request, exc):
    return error_reply(request, exc.code, exc.message, exc.status)


@app.exception_handler(RequestValidationError)
async def validation_error_handler(request, _exc):
    if request.url.path in IMAGE_UPLOAD_PATHS:
        return error_response("invalid_upload", "Choose one photo and try again.", 400)
    return error_reply(request, "invalid_request", "Check the information and try again.", 400)


@app.exception_handler(StarletteHTTPException)
async def http_error_handler(request, exc):
    if request.url.path in IMAGE_UPLOAD_PATHS:
        return error_response("invalid_upload", "Choose one photo and try again.", exc.status_code)
    return error_reply(request, "not_found" if exc.status_code == 404 else "invalid_request",
                       "This page could not be found." if exc.status_code == 404 else "The request could not be completed.", exc.status_code)


# Said when a new photo from the same phone would be turned down in the same way. A screenshot of it opens.
TOO_BIG_TO_OPEN = "This photo is too big to open. Take a screenshot of it, and upload the screenshot."


def _check_size(image):
    # A JPEG is opened at half its size when it is large, so a 48 megapixel one fits in memory. A PNG, WebP or HEIC can't be.
    if image.width * image.height > (JPEG_PIXELS if image.format in {"JPEG", "MPO"} else MAX_PIXELS):
        raise ExtractionError("invalid_image", TOO_BIG_TO_OPEN, 400)
    if min(image.size) < 64:
        raise ExtractionError("invalid_image", "This picture is too small to read. Choose a bigger one.", 400)


def prepare_image(data: bytes, mime: str) -> bytes:
    if not data:
        raise ExtractionError("empty_file", "This photo didn’t open. Please choose another one.", 400)
    if len(data) > max_upload_bytes():
        raise ExtractionError("file_too_large", f"This file is too large. Choose a file under {max_upload_bytes() // (1024 * 1024)} MB.", 413)
    if mime not in MIME_FORMATS:
        raise ExtractionError("unsupported_file", "Choose a JPG, PNG, WebP, HEIC, or HEIF photo.", 415)
    try:
        with OPENING, warnings.catch_warnings():
            warnings.simplefilter("error", Image.DecompressionBombWarning)
            with Image.open(io.BytesIO(data)) as image:
                # "MPO" is a JPEG with a second picture behind the photo (some phones add depth or brightness). The first one is the photo.
                if image.format == "MPO" and mime == "image/jpeg":
                    image.seek(0)
                elif image.format != MIME_FORMATS[mime] or getattr(image, "n_frames", 1) != 1:
                    raise ValueError
                _check_size(image)
                image.verify()
            with Image.open(io.BytesIO(data)) as image:
                if image.width * image.height > FULL_SIZE_PIXELS:
                    image.draft("RGB", (image.width // 2, image.height // 2))   # a JPEG is opened at half its size; others are not
                image.load()
                # HEIF transformations may change dimensions during decoding.
                _check_size(image)
                if image.width * image.height > FULL_SIZE_PIXELS:
                    image = (image if image.mode == "RGB" else image.convert("RGB")).reduce(2)
                normalized = ImageOps.exif_transpose(image).convert("RGB")
                normalized.info.clear()
                out = io.BytesIO()
                normalized.save(out, format="PNG")
                return out.getvalue()
    except (Image.DecompressionBombError, Image.DecompressionBombWarning):
        raise ExtractionError("invalid_image", TOO_BIG_TO_OPEN, 400) from None
    except (UnidentifiedImageError, OSError, ValueError, SyntaxError, RuntimeError, EOFError):
        raise ExtractionError("invalid_image", "This photo didn’t open. Try taking a new one.", 400) from None


def fixture_mode() -> bool:
    return os.getenv("SIDEKICK_FIXTURE_MODE", "").lower() == "true"


def extract_fixture(data: bytes) -> Extraction:
    try:
        manifest = json.loads((ROOT / "fixtures" / "manifest.json").read_text())
        name = manifest.get(hashlib.sha256(data).hexdigest())
        if name not in FIXTURES:
            raise ExtractionError("fixture_only", "Demo mode can only read the bundled test pages. Connect the reader to use your own photo.", 422)
        return Extraction.model_validate_json((ROOT / "fixtures" / f"{name}.json").read_text())
    except (OSError, ValueError, ValidationError):
        raise ExtractionError("fixture_unavailable", "The demo reading is unavailable. Please try again later.", 503) from None


@app.get("/api/health")
async def health():
    return JSONResponse({"status": "ok", "mode": "fixture" if fixture_mode() else "live"},
                        headers={"Cache-Control": "no-store"})


DISK_NEARLY_FULL = .8
FAILED_UPLOADS = 3   # pages that stopped on our side in the last hour and are still stopped


def needs_attention(security):
    """What the founders should be told about although the app still works (deploy/watch.py asks every few minutes). Only
    labels: anyone can read this page."""
    from . import offsite
    from .gap.upload_status import OURS_TO_FIX
    disk, now = shutil.disk_usage(security.db.path.parent), security.clock.now()
    with security.db.transaction() as conn:
        failed = conn.execute(f"SELECT COUNT(*) FROM homework_uploads WHERE state='failed' AND updated_at>? AND error_code IN ({','.join('?' * len(OURS_TO_FIX))})", (now - 3600, *OURS_TO_FIX)).fetchone()[0]
    return ['disk'] * (disk.used > DISK_NEARLY_FULL * disk.total) + ['backup'] * offsite.is_late(now) + ['uploads'] * (failed >= FAILED_UPLOADS)


@app.get('/api/ready')
def readiness(request: Request):
    from .processing import processing_mode, status
    security = get_security(request)
    security.db.assert_migrated()
    ready = processing_mode(security) != 'worker' or status(security)['workerReady']
    attention = needs_attention(security) if security.settings.app_env not in {'development', 'test'} else []
    return JSONResponse({'status': 'ready' if ready else 'not_ready', **({'attention': attention} if attention else {})},
                        status_code=200 if ready else 503, headers={'Cache-Control': 'no-store'})


@app.post("/api/images/preview")
async def image_preview(request: Request):
    """Decode only in memory; selecting a photo or PDF never stores it or calls a model. A PDF comes back as its first
    page, with its page count in X-Sidekick-Pages."""
    kid_id, session_version = require_kid_context(request)
    if not request.headers.get("content-type", "").lower().startswith("multipart/form-data"):
        raise ExtractionError("invalid_upload", "Choose one photo and try again.", 400)
    async with request.form(max_files=1, max_fields=0, max_part_size=max_upload_bytes()) as form:
        entries = form.multi_items()
        if len(entries) != 1 or entries[0][0] != "file" or not isinstance(entries[0][1], UploadFile):
            raise ExtractionError("invalid_upload", "Choose one photo and try again.", 400)
        upload = entries[0][1]
        mime = (upload.content_type or "").lower()
        data = await upload.read(max_upload_bytes() + 1)
        if mime == "application/pdf":
            from .gap.storage import preview_pdf
            image, pages = await run_in_threadpool(preview_pdf, data)
        else:
            image, pages = await run_in_threadpool(prepare_image, data, mime), None
    assert_kid_context(request, kid_id, session_version)
    return Response(image, media_type="image/png", headers={
        "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff",
        **({"X-Sidekick-Pages": str(pages)} if pages else {}),
    })


@app.post("/api/extract", response_model=ExtractionResponse)
async def extract(request: Request, background_tasks: BackgroundTasks):
    kid_id, session_version = require_kid_context(request)
    active = require_session(request)
    if not request.headers.get("content-type", "").lower().startswith("multipart/form-data"):
        raise ExtractionError("invalid_upload", "Choose one photo and try again.", 400)
    async with request.form(max_files=1, max_fields=0, max_part_size=max_upload_bytes()) as form:
        entries = form.multi_items()
        if len(entries) != 1 or entries[0][0] != "file" or not isinstance(entries[0][1], UploadFile):
            raise ExtractionError("invalid_upload", "Choose one photo and try again.", 400)
        upload = entries[0][1]
        mime = (upload.content_type or "").lower()
        if mime not in MIME_FORMATS and mime != "application/pdf":
            raise ExtractionError("unsupported_file", "Choose a JPG, PNG, WebP, HEIC, or HEIF photo of your worksheet.", 415)
        data = await upload.read(max_upload_bytes() + 1)
        source = "fixture" if fixture_mode() else "live"
        extractor = (lambda _image: extract_fixture(data)) if source == "fixture" else extract_with_vision
        try:
            stored = await persist_ingest(get_security(request), kid_id, data, mime,
                extractor=extractor, expected_session=active, adapter=False, source=source,
                idempotency_key=request.headers.get("Idempotency-Key"), raise_extraction_errors=True)
        except ExtractionError as exc:
            if exc.code == "no_questions":
                raise ExtractionError("unreadable_page", NO_PROBLEMS, 422) from None
            raise
        result = stored.get("extraction")
        if not result or not result.get("problems"):
            raise ExtractionError("unreadable_page", NO_PROBLEMS, 422)
        response = ExtractionResponse.model_validate(result)
        security = get_security(request)
        analysis_adapter = getattr(request.app.state, "gap_adapter", None)
        finish = None
        if source == "live" and analysis_adapter is not False and stored["state"] != "completed":
            async def finish():
                try:
                    await resume_upload(security, kid_id, stored["id"], extractor=extractor, adapter=analysis_adapter)
                except Exception:
                    # The pipeline records a redacted failure checkpoint. Parent/child
                    # retries resume it; no worksheet or provider payload enters logs.
                    pass
            from .processing import processing_mode, enqueue_upload
            if processing_mode(security) == 'worker':
                enqueue_upload(security, kid_id, stored['id'], retry=True)
                finish = None
        hand_back(security, kid_id, active, finish)
        if finish:
            background_tasks.add_task(finish)
        return JSONResponse(response.model_dump(), headers={"Cache-Control": "no-store", "X-Sidekick-Upload-Id": stored["id"]})
