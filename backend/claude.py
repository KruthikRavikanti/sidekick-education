"""Claude's Messages API as Sidekick's model transport. Requests and replies are never logged or stored.

Two kinds of call are made here. One must come back in a fixed shape: reading a page, the skill-gap steps, a game,
an answer key, a second reading. The other comes back as free-shape JSON: a lesson script. The first uses Claude's
structured outputs. If Claude turns a shape down, the shape is described in words instead, and the reply is checked
by the same code either way.

What the server log may hold after a failure: the job, the HTTP status and Claude's own short error labels.
Never a message, a prompt, a reply or a key.

The request format follows https://platform.claude.com/docs/en/api/messages/create,
https://platform.claude.com/docs/en/build-with-claude/structured-outputs and
https://platform.claude.com/docs/en/manage-claude/api-keys (read 12 Dec 2026), and was compared field by field with
what Anthropic's own Python library sends for the same call.
"""
import asyncio
import base64
import io
import json
import os
import re
import time

import httpx
from pydantic import BaseModel, ValidationError

from .provider import CLAUDE, ExtractionError, VisionSettings, claude_refused

API_VERSION = "2026-10-21"
MAX_TOKENS = 64_000              # a ceiling, not a target; Claude's thinking counts toward it
MAX_REPLY_BYTES = 2 * 1024 * 1024
MAX_STREAM_BYTES = 32 * 1024 * 1024
IMAGE_EDGE = 2576                # Claude shrinks anything wider than this before looking at it
IMAGE_BYTES = 5 * 1024 * 1024    # per picture as sent; Claude's limit is 10 MB once encoded
EFFORTS = {"low", "medium", "high", "xhigh", "max"}
# How hard Claude thinks before it answers. Reading a page and the skill-gap steps happen while a parent waits, many
# calls in a row, so they think at "medium" unless CLAUDE_EFFORT says otherwise. Writing and checking games and lessons
# happens in the background, where being right matters more than being quick: those keep each model's own default
# unless CLAUDE_WRITING_EFFORT says otherwise.
WAITED_FOR = {"reading", "check"}
READING_EFFORT = "medium"
TRIES = 3

# The JSON Schema words Claude's structured outputs take. Anything else a model class brings (a length, a range, a
# pattern) is moved into the field's description, so Claude still sees it, and the reply is still held to it by the
# class that validates it. This is the same rewrite Anthropic's own Python library does before it sends a schema.
_PLAIN = ("$ref", "type", "enum", "const", "description", "title")
_NESTED = ("anyOf", "allOf", "items")
_NAMED_CHILDREN = ("properties", "$defs")
_SET_HERE = ("additionalProperties", "required", "default", "examples")
_FORMATS = {"date-time", "time", "date", "duration", "email", "hostname", "uri", "ipv4", "ipv6", "uuid"}

_described = set()   # (model, shape) pairs Claude would not take as a structured output; these go out described in words

JSON_ONLY = "\n\nReturn exactly one JSON object and nothing else: no code fence and no words before or after it."


class _Failure(Exception):
    """One attempt that did not produce a reply. `labels` is safe to log."""

    def __init__(self, labels, *, status=0, again=False, wait=0.0, refused=False, shape=False, incomplete=False):
        self.labels, self.status, self.again, self.wait = labels, status, again, wait
        self.refused, self.shape, self.incomplete = refused, shape, incomplete
        super().__init__(labels)


class Refused(ExtractionError):
    """Claude turned the key down: a wrong key, no credits, no permission. The caller may go to the other provider."""

    def __init__(self):
        super().__init__("provider_unavailable", "Sidekick couldn’t read the page just now. Please try again.", 503)


def _log(job, labels):
    print(f"claude {job}: {labels}", flush=True)


def _label(value):
    return re.sub(r"[^A-Za-z0-9_.-]", "", str(value or ""))[:40]


def claude_schema(schema):
    """A model class's JSON Schema in the form Claude's structured outputs accept.

    Every object lists all its fields as required and allows no others, as the OpenAI-compatible path already asks,
    so a reply always carries every field and nothing counts toward Claude's limit on optional fields.
    """
    def convert(node):
        if isinstance(node, list):
            return [convert(item) for item in node]
        if not isinstance(node, dict):
            return node
        result, moved = {}, {}
        for key, value in node.items():
            if key in _NAMED_CHILDREN and isinstance(value, dict):
                result[key] = {name: convert(child) for name, child in value.items()}   # names here are fields, not schema words
            elif key in _NESTED:
                result[key] = convert(value)
            elif key == "oneOf":
                result["anyOf"] = convert(value)
            elif key in _PLAIN or (key == "minItems" and value in (0, 1)) or (key == "format" and value in _FORMATS):
                result[key] = value
            elif key not in _SET_HERE:
                moved[key] = value
        if "$ref" in result:
            return {key: result[key] for key in ("$defs", "$ref", "description") if key in result}
        if "enum" in result or "const" in result:
            result.pop("type", None)
        if result.get("type") == "object":
            result.setdefault("properties", {})
            result["additionalProperties"] = False
            result["required"] = list(result["properties"])
        if moved:
            before = result.get("description")
            result["description"] = (before + "\n\n" if before else "") + "{" + ", ".join(f"{key}: {value}" for key, value in moved.items()) + "}"
        return result
    return convert(schema)


def _kind(data):
    if data[:8] == b"\x89PNG\r\n\x1a\n":
        return "image/png"
    if data[:3] == b"\xff\xd8\xff":
        return "image/jpeg"
    if data[:6] in (b"GIF87a", b"GIF89a"):
        return "image/gif"
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return "image/webp"
    return ""


def picture(data):
    """One picture as Claude takes it: labelled with its real type, no wider than Claude looks at, small enough to send.

    A page photo is stored as a full-size PNG, which can be several times Claude's size limit. Claude would shrink it
    to IMAGE_EDGE anyway, so shrinking it here loses nothing it would have seen.
    """
    from PIL import Image
    from .gap.storage import OPENING
    kind = _kind(data)
    try:
        with OPENING, Image.open(io.BytesIO(data)) as image:
            if kind and max(image.size) <= IMAGE_EDGE and len(data) <= IMAGE_BYTES:
                return kind, data
            image = image.convert("RGB")
            image.thumbnail((IMAGE_EDGE, IMAGE_EDGE), Image.Resampling.LANCZOS)
            # A page photo comes out around one or two megabytes at the first setting. The others are for the rare
            # picture that does not, so that nothing Sidekick accepts is ever too big for Claude.
            for quality, subsampling in ((92, 0), (85, 0), (75, 2), (60, 2), (40, 2)):
                out = io.BytesIO()
                image.save(out, format="JPEG", quality=quality, subsampling=subsampling)
                if out.tell() <= IMAGE_BYTES:
                    return "image/jpeg", out.getvalue()
            raise ValueError
    except Exception:
        if kind and len(data) <= IMAGE_BYTES:
            return kind, data
        raise ExtractionError("invalid_extraction", "We couldn’t read all of that page. Try again, or take a clearer photo.") from None


def _json_text(text):
    """The JSON inside a reply that may have a code fence or a stray word around it."""
    text = text.strip()
    fenced = re.match(r"^```[a-zA-Z]*\s*(.*?)\s*```$", text, re.S)
    if fenced:
        text = fenced.group(1).strip()
    if not text.startswith(("{", "[")):
        start, end = text.find("{"), text.rfind("}")
        if 0 <= start < end:
            text = text[start:end + 1]
    return text


def _headers(settings):
    headers = {"Authorization": f"Bearer {settings.api_key}", "anthropic-version": API_VERSION, "content-type": "application/json"}
    # A key made for one workspace needs nothing more. A key made for the whole organization must name the workspace.
    workspace = os.getenv("ANTHROPIC_WORKSPACE_ID", "").strip()
    if workspace:
        headers["anthropic-workspace-id"] = workspace
    return headers


def _base(settings, system, content):
    payload = {"model": settings.model, "max_tokens": MAX_TOKENS, "stream": True, "system": system,
               "messages": [{"role": "user", "content": content}]}
    if settings.job in WAITED_FOR:
        effort = os.getenv("CLAUDE_EFFORT", "").strip().casefold()
        effort = effort if effort in EFFORTS else READING_EFFORT
    else:
        effort = os.getenv("CLAUDE_WRITING_EFFORT", "").strip().casefold()
    if effort in EFFORTS:
        payload["output_config"] = {"effort": effort}
    return payload


def _failure(response, body):
    """Why Claude said no, from the status and its own labels. The message is read for one thing only and never kept."""
    status = response.status_code
    kind = code = message = ""
    try:
        error = json.loads(body).get("error") or {}
        kind, code, message = _label(error.get("type")), _label((error.get("details") or {}).get("error_code")), str(error.get("message") or "")
    except Exception:
        pass
    labels = " ".join(part for part in (f"http {status}", kind, code) if part)
    try:
        asked = float(response.headers.get("retry-after") or 0)
    except ValueError:
        asked = 0.0
    # Two 400s are about the key and not about the request: an account with no credit left, and a key made for the
    # whole organization sent without a workspace (ANTHROPIC_WORKSPACE_ID).
    words = message.casefold()
    about_key = "no_credit" if status == 400 and "credit balance" in words else "needs_workspace" if status == 400 and "anthropic-workspace-id" in words else ""
    spent = code == "enforced_spend_limit_reached"
    if status in (401, 402, 403) or about_key or spent:
        return _Failure(" ".join(part for part in (labels, about_key) if part), status=status, refused=True)
    if status == 400:
        return _Failure(labels, status=status, shape=True)
    again = (status in (408, 409, 429) or status >= 500) and response.headers.get("x-should-retry", "").casefold() != "false"
    return _Failure(labels, status=status, again=again, wait=min(asked, 20.0))


async def _once(client, payload, settings):
    """POST one message and gather its streamed reply. Returns (text, why it stopped)."""
    async with client.stream("POST", f"{settings.base_url}/messages", json=payload, headers=_headers(settings)) as response:
        if response.status_code >= 400:
            body = bytearray()
            async for chunk in response.aiter_bytes():
                body.extend(chunk)
                if len(body) > 65536:
                    break
            raise _failure(response, bytes(body))
        parts, size, seen, stopped = [], 0, 0, None
        async for line in response.aiter_lines():
            seen += len(line)
            if seen > MAX_STREAM_BYTES:
                raise _Failure("reply too long", incomplete=True)
            if not line.startswith("data:"):
                continue
            try:
                event = json.loads(line[5:])
            except ValueError:
                continue
            kind = event.get("type") if isinstance(event, dict) else None
            if kind == "content_block_delta":
                delta = event.get("delta") or {}
                if delta.get("type") == "text_delta":
                    piece = str(delta.get("text") or "")
                    size += len(piece)
                    if size > MAX_REPLY_BYTES:
                        raise _Failure("reply too long", incomplete=True)
                    parts.append(piece)
            elif kind == "message_delta":
                stopped = (event.get("delta") or {}).get("stop_reason") or stopped
            elif kind == "error":
                error = _label((event.get("error") or {}).get("type"))
                raise _Failure(f"stream {error}".strip(), status=529 if error == "overloaded_error" else 500, again=True)
            # Anything else (the start of the message, thinking, pings, kinds added later) is passed over.
        if stopped is None:
            raise _Failure("stream ended early", again=True)
        return "".join(parts), stopped


async def _send(payload, settings, job):
    """One reply from Claude, trying again when it is busy or the line drops. Raises _Failure with safe labels."""
    failure = _Failure("no answer")
    for attempt in range(TRIES):
        try:
            async with httpx.AsyncClient(timeout=settings.timeout, follow_redirects=False) as client:
                return await _once(client, payload, settings)
        except httpx.TimeoutException:
            raise
        except httpx.RequestError as error:
            failure = _Failure("network " + type(error).__name__, again=True)
        except _Failure as caught:
            failure = caught
        if failure.refused:
            claude_refused(failure.labels)
        if not failure.again or attempt == TRIES - 1:
            break
        _log(job, failure.labels + " (trying again)")
        await asyncio.sleep(failure.wait or 1.5 * (attempt + 1))
    _log(job, failure.labels)
    raise failure


async def _reply(payload, settings, job):
    """(text, why it stopped) within the job's time limit, or the error the rest of Sidekick already knows."""
    try:
        async with asyncio.timeout(settings.timeout):
            return await _send(payload, settings, job)
    except (TimeoutError, httpx.TimeoutException):
        _log(job, "timed out")
        raise ExtractionError("provider_timeout", "That took too long. Please try again.", 504) from None


def _error(failure):
    if failure.refused:
        return Refused()
    if failure.incomplete:
        return ExtractionError("invalid_extraction", "We couldn’t read all of that page. Try again, or take a clearer photo.")
    if failure.status and failure.status < 500 and failure.status != 429:
        return ExtractionError("provider_unavailable", "Sidekick couldn’t read the page just now. Please try again.", 502)
    return ExtractionError("provider_unavailable", "Sidekick couldn’t read the page just now. Please try again.", 503)


async def _content(text, images):
    """Pictures first, then the words about them, which is the order Claude reads best."""
    if not images:
        return text
    blocks = []
    for data in images:
        kind, sized = await asyncio.to_thread(picture, data)
        blocks.append({"type": "image", "source": {"type": "base64", "media_type": kind, "data": base64.b64encode(sized).decode("ascii")}})
    return blocks + [{"type": "text", "text": text}]


async def structured(response_model: type[BaseModel], *, task, system, user, images=None, settings):
    """One reply held to `response_model`. `user` is the text already prepared for the model."""
    content = await _content(user, images)
    schema = claude_schema(response_model.model_json_schema())
    shape = (settings.model, response_model.__name__)
    while True:
        in_words = shape in _described
        payload = _base(settings, system, content)
        if in_words:
            # The plainest request there is: no options at all, in case it was an option Claude would not take.
            payload.pop("output_config", None)
            payload["system"] = system + "\n\nReturn one JSON object that fits this JSON Schema exactly:\n" + json.dumps(schema, separators=(",", ":")) + JSON_ONLY
        else:
            payload.setdefault("output_config", {})["format"] = {"type": "json_schema", "schema": schema}
        try:
            text, stopped = await _reply(payload, settings, task)
            break
        except _Failure as failure:
            if failure.shape and not in_words:
                # Claude would not take this request as a structured output. Describe the shape in words from now on.
                _described.add(shape)
                _log(task, "shape described in words from now on")
                continue
            raise _error(failure) from None
    incomplete = ExtractionError("invalid_extraction", "We couldn’t read all of that page. Try again, or take a clearer photo.")
    if stopped != "end_turn":
        _log(task, f"stopped {_label(stopped)}")
        raise incomplete
    try:
        return response_model.model_validate_json(_json_text(text) if in_words else text)
    except (ValidationError, ValueError, TypeError):
        _log(task, "the reply did not fit the shape asked for")
        raise incomplete from None


async def free_json(system, user, *, settings, task="free_json"):
    """One JSON object of whatever shape the prompt asks for. Raises ExtractionError like the fixed-shape call."""
    payload = _base(settings, system + JSON_ONLY, user)
    try:
        try:
            text, stopped = await _reply(payload, settings, task)
        except _Failure as failure:
            if not (failure.shape and "output_config" in payload):
                raise
            # Claude would not take the request with its options. Ask once more without them.
            payload.pop("output_config")
            text, stopped = await _reply(payload, settings, task)
    except _Failure as failure:
        raise _error(failure) from None
    unreadable = ExtractionError("invalid_extraction", "The reply could not be read.")
    if stopped != "end_turn":
        _log(task, f"stopped {_label(stopped)}")
        raise unreadable
    try:
        value = json.loads(_json_text(text))
    except (ValueError, TypeError):
        value = None
    if not isinstance(value, dict):
        _log(task, "the reply was not one JSON object")
        raise unreadable
    return value


class _Seen(BaseModel):
    number: str


def _check_picture():
    """A small picture with a number in it, so the check proves Claude can see what Sidekick sends."""
    from PIL import Image, ImageDraw
    image = Image.new("RGB", (240, 120), "white")
    draw = ImageDraw.Draw(image)
    # Seven-segment style digits, drawn as bars so no font is needed: 4 and 7.
    for x, bars in ((40, ((0, 0, 12, 50), (0, 44, 60, 56), (48, 0, 60, 100))), (140, ((0, 0, 60, 12), (48, 0, 60, 100)))):
        for left, top, right, bottom in bars:
            draw.rectangle((x + left, 10 + top, x + right, 10 + bottom), fill="black")
    out = io.BytesIO()
    image.save(out, format="PNG")
    return out.getvalue()


async def check():
    """Ask each configured Claude model one tiny question when the server starts, and say in the log how it went.

    It proves the key, the model names, the fixed-shape reply and a picture, before a family's upload depends on them.
    If Claude turns the key down and the OpenAI settings are still there, Sidekick stays on those (see provider.py).
    """
    import dataclasses
    from .provider import JOBS, active_provider, describe, model_for
    if active_provider() != CLAUDE:
        return
    reading = model_for("reading", CLAUDE)
    for model in dict.fromkeys(model_for(job, CLAUDE) for job in JOBS):
        started, with_picture = time.monotonic(), model == reading
        try:
            base = VisionSettings.from_env("reading", CLAUDE)
            settings = dataclasses.replace(base, model=model, timeout=min(base.timeout, 90), job="check")
            if with_picture:
                seen = await structured(_Seen, task="check", system="Read the number drawn in the picture.",
                                        user="Which two-digit number is drawn here? Give its digits only.", images=[_check_picture()], settings=settings)
            else:
                seen = await structured(_Seen, task="check", system="Answer with digits only.", user="What is 40 + 7?", settings=settings)
            said = "ok" if re.sub(r"\D", "", seen.number) == "47" else "answered, but not with 47"
            print(f"claude check {said} model={_label(model)} picture={'yes' if with_picture else 'no'} seconds={time.monotonic() - started:.1f}", flush=True)
        except ExtractionError as error:
            print(f"claude check failed model={_label(model)} code={error.code}", flush=True)
            if claude_refused():
                break
    print(describe(), flush=True)
