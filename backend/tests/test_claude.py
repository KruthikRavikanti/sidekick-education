"""Claude as the model provider. No call leaves the machine: Claude's side is a stand-in that checks what it is sent.

What these prove: which provider answers and with which model, that every request has the shape Claude's API
documents, that every reply shape Sidekick asks for fits Claude's schema rules, how pictures are sized, how failures
turn into the errors the rest of Sidekick knows, and that a refused key sends calls back to the OpenAI settings.
What they cannot prove is the live service itself; that is checked at startup (backend/claude.py::check).
"""
import asyncio
import base64
import io
import json
import os

import httpx
import pytest
from PIL import Image
from pydantic import BaseModel, Field

from backend import claude, provider
from backend.gap import homework_models as hm
from backend.games.models import GameDraft, GameReview
from backend.lessons.writer import LessonKey, LessonReview, ModelLessonAdapter
from backend.models import Extraction
from backend.provider import ExtractionError, PageReading, VisionSettings

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SHAPES = [Extraction, PageReading, hm.GeneratedItems, hm.GradeDecision, hm.MappingDecision, hm.SignatureDecision, hm.SolverDecision,
          hm.TeacherMarks, hm.TopicDecision, hm.VerificationDecision, hm.WorkCheck, GameDraft, GameReview, LessonKey, LessonReview]
KEY = 'sk-ant-test-secret'
REAL_CLIENT = httpx.AsyncClient


@pytest.fixture(autouse=True)
def clean_settings(monkeypatch):
    for name in ('VISION_API_KEY', 'VISION_MODEL', 'VISION_BASE_URL', 'VISION_TIMEOUT_SECONDS', 'SIDEKICK_FIXTURE_MODE', 'SIDEKICK_LESSON_VOICE',
                 'LESSONS_TIMEOUT_SECONDS', 'SIDEKICK_LESSONS_SMOKE'):
        monkeypatch.delenv(name, raising=False)
    # Waits between tries are skipped, so a test of three tries takes no time.
    real = asyncio.sleep
    monkeypatch.setattr(claude.asyncio, 'sleep', lambda _seconds: real(0))


@pytest.fixture
def on_claude(monkeypatch):
    monkeypatch.setenv('ANTHROPIC_API_KEY', KEY)


@pytest.fixture
def openai_too(monkeypatch):
    monkeypatch.setenv('VISION_API_KEY', 'openai-secret')
    monkeypatch.setenv('VISION_MODEL', 'gpt-reader')
    monkeypatch.setenv('GAMES_MODEL', 'gpt-writer')
    monkeypatch.setenv('VISION_BASE_URL', 'https://openai.example.test/v1')


@pytest.fixture
def math_payload():
    with open(os.path.join(ROOT, 'fixtures/math.json'), encoding='utf-8') as file:
        return json.load(file)


@pytest.fixture
def image_bytes():
    data = io.BytesIO()
    Image.new('RGB', (120, 160), 'white').save(data, 'PNG')
    return data.getvalue()


def stream(text, stopped='end_turn', pieces=3, surprise=True):
    """Claude's streamed reply as the API documents it: named events, thinking before the answer, a ping, and one
    kind of event this code has never heard of."""
    step = max(1, len(text) // pieces)
    events = [('message_start', {'type': 'message_start', 'message': {'id': 'msg_1', 'type': 'message', 'role': 'assistant', 'model': 'claude-sonnet-5-5', 'content': [],
                                                                    'stop_reason': None, 'stop_sequence': None, 'usage': {'input_tokens': 25, 'output_tokens': 1}}}),
              ('content_block_start', {'type': 'content_block_start', 'index': 0, 'content_block': {'type': 'thinking', 'thinking': ''}}),
              ('content_block_delta', {'type': 'content_block_delta', 'index': 0, 'delta': {'type': 'thinking_delta', 'thinking': '{"not": "the answer"}'}}),
              ('content_block_delta', {'type': 'content_block_delta', 'index': 0, 'delta': {'type': 'signature_delta', 'signature': 'abc'}}),
              ('content_block_stop', {'type': 'content_block_stop', 'index': 0}),
              ('ping', {'type': 'ping'}),
                            ('content_block_start', {'type': 'content_block_start', 'index': 1, 'content_block': {'type': 'text', 'text': ''}})]
    events += [('content_block_delta', {'type': 'content_block_delta', 'index': 1, 'delta': {'type': 'text_delta', 'text': text[at:at + step]}}) for at in range(0, len(text), step)]
    events += [('content_block_stop', {'type': 'content_block_stop', 'index': 1}),
               *([('something_new', {'type': 'something_new', 'detail': 1})] if surprise else []),
               ('message_delta', {'type': 'message_delta', 'delta': {'stop_reason': stopped, 'stop_sequence': None}, 'usage': {'output_tokens': 9}}),
               ('message_stop', {'type': 'message_stop'})]
    body = ''.join(f'event: {name}\ndata: {json.dumps(data)}\n\n' for name, data in events)
    return httpx.Response(200, content=body.encode(), headers={'content-type': 'text/event-stream'})


def refusal(status, kind, message='private provider words', **extra):
    return httpx.Response(status, json={'type': 'error', 'error': {'type': kind, 'message': message, **extra}, 'request_id': 'req_1'})


def stand_in(monkeypatch, handler):
    seen = []

    def record(request):
        seen.append(request)
        return handler(request)
    monkeypatch.setattr(httpx, 'AsyncClient', lambda **kwargs: REAL_CLIENT(transport=httpx.MockTransport(record), **kwargs))
    return seen


def upload(client, data):
    return client.post('/api/extract', files={'file': ('worksheet.png', data, 'image/png')})


def run(coroutine):
    return asyncio.run(coroutine)


# ------------------------------------------------------------------ which provider, which model

def test_openai_answers_until_a_claude_key_is_set_and_then_claude_does(monkeypatch, openai_too):
    assert provider.active_provider() == 'openai'
    assert [provider.model_for(job) for job in provider.JOBS] == ['gpt-reader', 'gpt-writer', 'gpt-writer', 'gpt-reader']
    assert VisionSettings.from_env('games').model == 'gpt-writer' and VisionSettings.from_env().provider == 'openai'

    monkeypatch.setenv('ANTHROPIC_API_KEY', KEY)
    assert provider.active_provider() == 'claude'
    # The OpenAI model names stay where they are and are simply not used.
    assert [provider.model_for(job) for job in provider.JOBS] == ['claude-sonnet-5-5', 'claude-sonnet-5-5', 'claude-sonnet-5-5', 'claude-opus-5-5']
    settings = VisionSettings.from_env('lessons_review')
    assert (settings.api_key, settings.model, settings.base_url, settings.provider) == (KEY, 'claude-opus-5-5', 'https://api.anthropic.com/v1', 'claude')
    assert provider.model_configured('games') and provider.model_configured('lessons')
    line = provider.describe()
    assert line.startswith('model provider: claude reading=claude-sonnet-5-5') and KEY not in line and 'openai-secret' not in line

    # Each job's Claude model can be named; the general one covers the jobs that are not.
    monkeypatch.setenv('CLAUDE_MODEL', 'claude-haiku-5-5')
    monkeypatch.setenv('CLAUDE_GAMES_MODEL', 'claude-opus-5-5')
    monkeypatch.setenv('CLAUDE_LESSONS_REVIEW_MODEL', 'claude-fable-5-2')
    assert [provider.model_for(job) for job in provider.JOBS] == ['claude-haiku-5-5', 'claude-opus-5-5', 'claude-opus-5-5', 'claude-fable-5-2']

    # One setting puts everything back without taking the key out, and the other way round.
    monkeypatch.setenv('SIDEKICK_MODEL_PROVIDER', 'openai')
    assert provider.active_provider() == 'openai' and VisionSettings.from_env().model == 'gpt-reader'
    monkeypatch.setenv('SIDEKICK_MODEL_PROVIDER', 'Claude')
    assert provider.active_provider() == 'claude'


def test_claude_alone_is_enough_for_reading_games_and_lessons_and_the_voice_goes_silent(monkeypatch, on_claude):
    from backend.games import service as games
    from backend.games.config import GameSettings
    from backend.lessons import config as lessons
    assert games.model_configured() and lessons.model_configured()
    assert GameSettings.from_env().model == 'claude-sonnet-5-5'
    settings = lessons.LessonSettings.from_env()
    assert (settings.model, settings.review_model) == ('claude-sonnet-5-5', 'claude-opus-5-5')
    # Claude has no speech models. With no OpenAI key there is no voice, and lessons show their words instead.
    assert settings.voice == 'silent'
    monkeypatch.delenv('ANTHROPIC_API_KEY')
    assert not games.model_configured() and not lessons.model_configured()
    with pytest.raises(ExtractionError) as error:
        VisionSettings.from_env()
    assert error.value.code == 'provider_not_configured'


def test_lesson_voice_stays_on_the_openai_account_when_claude_answers_everything_else(monkeypatch, on_claude, openai_too):
    from backend.lessons import voice
    from backend.lessons.config import LessonSettings
    assert LessonSettings.from_env().voice == 'openai'
    asked = []

    def handler(request):
        asked.append((str(request.url), request.headers['Authorization']))
        return httpx.Response(200, json={'text': 'Area is the inside.'})
    speaker = voice.OpenAIVoice(transport=httpx.MockTransport(handler), backoff=0)
    assert run(speaker.hear(b'mp3')) == 'Area is the inside.'
    assert asked and asked[0][0].startswith('https://openai.example.test/v1/audio/') and asked[0][1] == 'Bearer openai-secret'


# ------------------------------------------------------------------ the shapes Sidekick asks for

# The only schema words that may reach Claude (https://platform.claude.com/docs/en/build-with-claude/structured-outputs).
TAKEN = {'$ref', '$defs', 'type', 'anyOf', 'allOf', 'enum', 'const', 'description', 'title', 'properties', 'required', 'additionalProperties', 'items', 'minItems', 'format'}


def nodes(schema):
    """Every schema object inside a schema, skipping the maps whose keys are field names."""
    if isinstance(schema, dict):
        yield schema
        for key, value in schema.items():
            children = value.values() if key in ('properties', '$defs') and isinstance(value, dict) else [value]
            for child in children:
                yield from nodes(child)
    elif isinstance(schema, list):
        for item in schema:
            yield from nodes(item)


@pytest.mark.parametrize('shape', SHAPES, ids=lambda shape: shape.__name__)
def test_every_reply_shape_fits_the_rules_claude_documents(shape):
    schema = claude.claude_schema(shape.model_json_schema())
    defs = schema.get('$defs', {})

    def unions(node, trail=()):
        """Fields that may be one of several types, counted the way a compiler that expands references would."""
        if isinstance(node, list):
            return sum(unions(item, trail) for item in node)
        if not isinstance(node, dict):
            return 0
        if '$ref' in node:
            name = node['$ref'].rsplit('/', 1)[-1]
            assert name not in trail, f'{shape.__name__} refers to itself through {name}; Claude takes no recursive schemas'
            return unions(defs[name], trail + (name,))
        own = 1 if 'anyOf' in node or isinstance(node.get('type'), list) else 0
        return own + sum(unions(value, trail) for key, value in node.items() if key != '$defs')

    for node in nodes(schema):
        assert set(node) <= TAKEN, (shape.__name__, set(node) - TAKEN)
        assert node.get('minItems', 0) in (0, 1)
        assert not ('anyOf' in node and ('type' in node or 'properties' in node))
        if node.get('type') == 'object':
            # Nothing optional (Claude allows 24 across a request) and nothing unlisted.
            assert node['additionalProperties'] is False and node['required'] == list(node['properties']) and node['properties']
    assert unions(schema) <= 16, 'Claude allows 16 fields with a union type'
    assert len(json.dumps(schema)) < 20_000


def test_limits_claude_does_not_take_move_into_the_description_and_field_names_are_left_alone():
    class Inner(BaseModel):
        pattern: str = Field(max_length=5, description='A short code.')
        default: int = Field(ge=1, le=9)

    class Outer(BaseModel):
        format: list[Inner] = Field(min_length=2, max_length=4)
        one: list[str] = Field(min_length=1)
        note: str | None = None

    schema = claude.claude_schema(Outer.model_json_schema())
    assert schema['required'] == ['format', 'one', 'note'] and schema['additionalProperties'] is False
    assert 'minItems' not in schema['properties']['format'] and schema['properties']['format']['description'] == '{maxItems: 4, minItems: 2}'
    assert schema['properties']['one']['minItems'] == 1
    inner = schema['$defs']['Inner']
    assert list(inner['properties']) == ['pattern', 'default'] and inner['required'] == ['pattern', 'default']
    assert inner['properties']['pattern']['description'] == 'A short code.\n\n{maxLength: 5}'
    assert inner['properties']['default']['description'] == '{maximum: 9, minimum: 1}'
    # A choice between fixed words is sent as the words alone, the way Anthropic's own library sends it.
    assert claude.claude_schema(hm.WorkCheck.model_json_schema())['properties']['verdict'] == {'enum': ['correct', 'incorrect', 'cannot_tell'], 'title': 'Verdict'}
    # The reply is still held to the limits by the class itself.
    with pytest.raises(ValueError):
        Outer.model_validate_json('{"format": [{"pattern": "toolong", "default": 3}], "one": ["a"], "note": null}')


# ------------------------------------------------------------------ one upload, read by Claude

def test_an_upload_is_read_by_claude_with_the_request_claude_documents(kid_client, monkeypatch, on_claude, openai_too, math_payload, image_bytes, capsys, caplog):
    def handler(request):
        body = json.loads(request.content)
        assert str(request.url) == 'https://api.anthropic.com/v1/messages'
        # The key goes in one header only, the way the API documents for a direct request.
        assert request.headers['Authorization'] == f'Bearer {KEY}' and request.headers['anthropic-version'] == '2026-10-21'
        assert 'x-api-key' not in request.headers and 'anthropic-workspace-id' not in request.headers
        assert body['model'] == 'claude-sonnet-5-5' and body['stream'] is True and body['max_tokens'] == 64000
        # This API version turns down a request that carries any of these.
        assert not {'temperature', 'top_p', 'top_k', 'response_format', 'thinking'} & set(body)
        assert 'You transcribe a student' in body['system'] and [message['role'] for message in body['messages']] == ['user']
        picture, words = body['messages'][0]['content']
        assert picture['type'] == 'image' and picture['source']['type'] == 'base64' and picture['source']['media_type'] == 'image/png'
        assert base64.b64decode(picture['source']['data'])[:4] == b'\x89PNG'
        assert words == {'type': 'text', 'text': 'Transcribe this schoolwork page and all visible student work.'}
        shape = body['output_config']['format']
        assert shape['type'] == 'json_schema' and shape['schema']['additionalProperties'] is False
        assert body['output_config']['effort'] == 'medium'   # a parent is waiting
        return stream(json.dumps(math_payload), pieces=7)
    seen = stand_in(monkeypatch, handler)
    result = upload(kid_client, image_bytes)
    assert result.status_code == 200
    assert result.json()['problems'][0]['student_work']['final_answer']['text'] == '2/5'
    assert len(seen) == 1
    printed = capsys.readouterr().out + caplog.text
    assert KEY not in printed and '2/5' not in printed


def test_reading_thinks_at_medium_while_a_parent_waits_and_writing_keeps_the_models_own_level(monkeypatch, on_claude):
    class Sum(BaseModel):
        total: int
    bodies = []

    def handler(request):
        bodies.append(json.loads(request.content))
        return stream('{"total": 4}')
    stand_in(monkeypatch, handler)

    def effort(job):
        run(claude.structured(Sum, task='sum', system='Add.', user='2 + 2', settings=VisionSettings.from_env(job)))
        return bodies[-1]['output_config'].get('effort')
    assert [effort(job) for job in ('reading', 'games', 'lessons', 'lessons_review')] == ['medium', None, None, None]
    assert all(body['output_config']['format']['type'] == 'json_schema' for body in bodies)
    assert bodies[0]['messages'][0]['content'] == '2 + 2'
    # Each can be set; a level Claude does not know is ignored.
    monkeypatch.setenv('CLAUDE_EFFORT', 'High')
    monkeypatch.setenv('CLAUDE_WRITING_EFFORT', 'xhigh')
    assert [effort(job) for job in ('reading', 'games', 'lessons_review')] == ['high', 'xhigh', 'xhigh']
    monkeypatch.setenv('CLAUDE_EFFORT', 'turbo')
    monkeypatch.setenv('CLAUDE_WRITING_EFFORT', 'turbo')
    assert [effort(job) for job in ('reading', 'lessons')] == ['medium', None]
    # The free-shape call for a lesson script follows the writing level too.
    monkeypatch.setenv('CLAUDE_WRITING_EFFORT', 'low')
    run(claude.free_json('Write.', '{}', settings=VisionSettings.from_env('lessons')))
    assert bodies[-1]['output_config'] == {'effort': 'low'}
    # If Claude will not take the request with that option, the script is asked for once more without it.
    replies = [refusal(400, 'invalid_request_error'), stream('{"title": "Area"}')]
    seen = stand_in(monkeypatch, lambda request: replies.pop(0))
    assert run(claude.free_json('Write.', '{}', settings=VisionSettings.from_env('lessons'))) == {'title': 'Area'}
    assert 'output_config' in json.loads(seen[0].content) and 'output_config' not in json.loads(seen[1].content)


# ------------------------------------------------------------------ pictures

def test_a_big_page_photo_is_shrunk_to_what_claude_looks_at_and_small_pictures_go_as_they_are(image_bytes):
    import numpy as np
    noisy = Image.fromarray(np.random.default_rng(7).integers(0, 255, (3000, 4000, 3), dtype=np.uint8), 'RGB')
    big = io.BytesIO()
    noisy.save(big, 'PNG', compress_level=1)
    assert len(big.getvalue()) > 10 * 1024 * 1024   # more than Claude takes in one picture
    kind, sized = claude.picture(big.getvalue())
    with Image.open(io.BytesIO(sized)) as image:
        assert kind == 'image/jpeg' and image.format == 'JPEG' and image.size == (2576, 1932)
    # Pure noise is the worst case for a picture's size, and even that fits.
    assert len(base64.b64encode(sized)) < 10 * 1024 * 1024

    # A real page (print on paper) comes out small and sharp at the first setting.
    page = Image.new('RGB', (3000, 4000), 'white')
    from PIL import ImageDraw
    pen = ImageDraw.Draw(page)
    for row in range(40):
        pen.text((200, 150 + row * 90), f'{row + 1}.  {row + 3} x {row + 7} = ______', fill='black', font_size=48)
    stored = io.BytesIO()
    page.save(stored, 'PNG')
    kind, sized = claude.picture(stored.getvalue())
    with Image.open(io.BytesIO(sized)) as image:
        assert kind == 'image/jpeg' and image.size == (1932, 2576) and len(sized) < 2 * 1024 * 1024

    assert claude.picture(image_bytes) == ('image/png', image_bytes)
    for name, kind in (('JPEG', 'image/jpeg'), ('WEBP', 'image/webp'), ('GIF', 'image/gif')):
        data = io.BytesIO()
        Image.new('RGB', (80, 60), 'white').save(data, name)
        assert claude.picture(data.getvalue()) == (kind, data.getvalue())
    with pytest.raises(ExtractionError):
        claude.picture(b'not a picture at all')


# ------------------------------------------------------------------ failures

@pytest.mark.parametrize('reply,status,code,requests', [
    (lambda: refusal(404, 'not_found_error'), 502, 'provider_unavailable', 1),
    (lambda: refusal(413, 'request_too_large'), 502, 'provider_unavailable', 1),
    (lambda: refusal(429, 'rate_limit_error'), 503, 'provider_unavailable', 3),
    (lambda: refusal(500, 'api_error'), 503, 'provider_unavailable', 3),
    (lambda: refusal(529, 'overloaded_error'), 503, 'provider_unavailable', 3),
    (lambda: httpx.Response(502, text='<html>private gateway words</html>'), 503, 'provider_unavailable', 3),
    (lambda: httpx.Response(200, content=b'event: error\ndata: {"type": "error", "error": {"type": "overloaded_error", "message": "private provider words"}}\n\n'), 503, 'provider_unavailable', 3),
    (lambda: httpx.Response(200, content=b'event: ping\ndata: {"type": "ping"}\n\n'), 503, 'provider_unavailable', 3),
    # A page whose reply cannot be used is asked for once more (extract_with_vision), so each of these is two requests.
    (lambda: stream('{"worksheet": ', stopped='max_tokens'), 502, 'invalid_extraction', 2),
    (lambda: stream('I cannot help with that.', stopped='refusal'), 502, 'invalid_extraction', 2),
    (lambda: stream('{"problems": "not a list"}'), 502, 'invalid_extraction', 2),
])
def test_claude_failures_become_the_errors_sidekick_already_shows(kid_client, monkeypatch, on_claude, image_bytes, capsys, reply, status, code, requests):
    seen = stand_in(monkeypatch, lambda request: reply())
    response = upload(kid_client, image_bytes)
    assert (response.status_code, response.json()['error']['code']) == (status, code)
    assert len(seen) == requests
    printed = capsys.readouterr().out
    assert 'private' not in response.text and 'private' not in printed and KEY not in printed
    assert 'claude worksheet_extraction:' in printed   # what went wrong is in the log, as labels only


def test_a_busy_claude_is_asked_again_and_the_upload_still_works(kid_client, monkeypatch, on_claude, math_payload, image_bytes):
    replies = [refusal(529, 'overloaded_error'), httpx.Response(429, json={'error': {'type': 'rate_limit_error'}}, headers={'retry-after': '1'}), stream(json.dumps(math_payload))]
    seen = stand_in(monkeypatch, lambda request: replies.pop(0))
    assert upload(kid_client, image_bytes).status_code == 200 and len(seen) == 3


def test_claude_is_not_asked_again_when_it_says_not_to(kid_client, monkeypatch, on_claude, image_bytes):
    seen = stand_in(monkeypatch, lambda request: httpx.Response(500, json={'error': {'type': 'api_error'}}, headers={'x-should-retry': 'false'}))
    assert upload(kid_client, image_bytes).status_code == 503 and len(seen) == 1


@pytest.mark.parametrize('error', [httpx.ReadTimeout('private details'), httpx.ConnectTimeout('private details')])
def test_a_claude_call_that_takes_too_long_is_a_timeout_and_is_not_tried_again(kid_client, monkeypatch, on_claude, image_bytes, error):
    def handler(request):
        raise error
    seen = stand_in(monkeypatch, handler)
    response = upload(kid_client, image_bytes)
    assert (response.status_code, response.json()['error']['code']) == (504, 'provider_timeout') and len(seen) == 1
    assert 'private details' not in response.text


def test_the_whole_call_has_one_time_limit_even_when_claude_keeps_the_line_open(monkeypatch, on_claude):
    class Sum(BaseModel):
        total: int

    class Trickle(httpx.AsyncByteStream):
        async def __aiter__(self):
            while True:
                await asyncio.sleep(0.05)
                yield b'event: ping\ndata: {"type": "ping"}\n\n'
    monkeypatch.setattr(claude.asyncio, 'sleep', asyncio.sleep)
    stand_in(monkeypatch, lambda request: httpx.Response(200, stream=Trickle()))
    settings = VisionSettings(KEY, 'claude-sonnet-5-5', provider.CLAUDE_BASE_URL, 0.4, 'claude', 'reading')
    with pytest.raises(ExtractionError) as error:
        run(claude.structured(Sum, task='sum', system='Add.', user='2 + 2', settings=settings))
    assert error.value.code == 'provider_timeout'


def test_a_connection_that_drops_is_tried_again(monkeypatch, on_claude):
    class Sum(BaseModel):
        total: int
    tries = []

    def handler(request):
        tries.append(1)
        if len(tries) == 1:
            raise httpx.ConnectError('private details')
        return stream('{"total": 4}')
    stand_in(monkeypatch, handler)
    assert run(claude.structured(Sum, task='sum', system='Add.', user='2 + 2', settings=VisionSettings.from_env())).total == 4 and len(tries) == 2


# ------------------------------------------------------------------ a shape Claude will not take

def test_a_shape_claude_turns_down_is_described_in_words_from_then_on(monkeypatch, on_claude, capsys):
    class Sum(BaseModel):
        total: int = Field(ge=0)
    bodies = []

    def handler(request):
        body = json.loads(request.content)
        bodies.append(body)
        if 'format' in body.get('output_config', {}):
            return refusal(400, 'invalid_request_error', 'output_config.format.schema: private words about the schema')
        return stream('```json\n{"total": 4}\n```')
    stand_in(monkeypatch, handler)
    settings = VisionSettings.from_env()
    assert run(claude.structured(Sum, task='sum', system='Add.', user='2 + 2', settings=settings)).total == 4
    assert len(bodies) == 2 and 'output_config' not in bodies[1]
    assert '"total"' in bodies[1]['system'] and 'Return exactly one JSON object and nothing else' in bodies[1]['system'] and bodies[1]['system'].startswith('Add.')
    # The next call for the same shape does not waste a request finding out again.
    assert run(claude.structured(Sum, task='sum', system='Add.', user='3 + 1', settings=settings)).total == 4 and len(bodies) == 3
    printed = capsys.readouterr().out
    assert 'http 400 invalid_request_error' in printed and 'shape described in words' in printed and 'private' not in printed
    # A reply that breaks the class's own limits is still turned away.
    stand_in(monkeypatch, lambda request: stream('{"total": -1}'))
    with pytest.raises(ExtractionError) as error:
        run(claude.structured(Sum, task='sum', system='Add.', user='2 + 2', settings=settings))
    assert error.value.code == 'invalid_extraction'


@pytest.mark.parametrize('text,expected', [
    ('{"a": 1}', {'a': 1}), ('  {"a": 1}\n', {'a': 1}), ('```json\n{"a": 1}\n```', {'a': 1}), ('```\n{"a": {"b": "}"}}\n```', {'a': {'b': '}'}}),
    ('Here is the script:\n{"a": [1, 2]}\nDone.', {'a': [1, 2]}),
])
def test_json_is_found_inside_a_reply_with_a_fence_or_a_stray_word(text, expected):
    assert json.loads(claude._json_text(text)) == expected


# ------------------------------------------------------------------ a key Claude turns down

@pytest.mark.parametrize('reply', [
    lambda: refusal(401, 'authentication_error'),
    lambda: refusal(403, 'permission_error'),
    lambda: refusal(402, 'billing_error'),
    lambda: refusal(400, 'invalid_request_error', 'Your credit balance is too low to access the API.'),
    lambda: refusal(400, 'invalid_request_error', 'This API key is not scoped to a workspace, so this request must include the anthropic-workspace-id header with the ID of the workspace to use.'),
    lambda: refusal(429, 'rate_limit_error', details={'error_code': 'enforced_spend_limit_reached'}),
])
def test_when_claude_turns_the_key_down_the_upload_is_read_on_the_openai_settings_instead(kid_client, monkeypatch, on_claude, openai_too, math_payload, image_bytes, capsys, reply):
    def handler(request):
        if request.url.host == 'api.anthropic.com':
            return reply()
        assert str(request.url) == 'https://openai.example.test/v1/chat/completions' and request.headers['Authorization'] == 'Bearer openai-secret'
        assert json.loads(request.content)['model'] == 'gpt-reader'
        return httpx.Response(200, json={'choices': [{'finish_reason': 'stop', 'message': {'content': json.dumps(math_payload), 'refusal': None}}]})
    seen = stand_in(monkeypatch, handler)
    assert upload(kid_client, image_bytes).status_code == 200
    assert [request.url.host for request in seen] == ['api.anthropic.com', 'openai.example.test']
    # Every later call goes straight to the OpenAI settings, and the log says why.
    assert provider.active_provider() == 'openai' and VisionSettings.from_env('games').model == 'gpt-writer'
    another = io.BytesIO()
    Image.new('RGB', (130, 170), 'white').save(another, 'PNG')
    assert upload(kid_client, another.getvalue()).status_code == 200
    assert [request.url.host for request in seen] == ['api.anthropic.com', 'openai.example.test', 'openai.example.test']
    assert 'ANTHROPIC_API_KEY is set but not in use: http' in provider.describe()
    printed = capsys.readouterr().out
    assert KEY not in printed and 'credit balance' not in printed and 'not scoped' not in printed


def test_a_key_for_the_whole_organization_names_its_workspace(monkeypatch, on_claude):
    class Sum(BaseModel):
        total: int
    monkeypatch.setenv('ANTHROPIC_WORKSPACE_ID', 'wrkspc_01AbCdEfGhJkLmNpQrStUvWx')
    seen = stand_in(monkeypatch, lambda request: stream('{"total": 4}'))
    run(claude.structured(Sum, task='sum', system='Add.', user='2 + 2', settings=VisionSettings.from_env()))
    assert seen[0].headers['anthropic-workspace-id'] == 'wrkspc_01AbCdEfGhJkLmNpQrStUvWx'


def test_a_refused_key_is_an_ordinary_failure_when_there_is_nowhere_else_to_go(kid_client, monkeypatch, on_claude, image_bytes):
    seen = stand_in(monkeypatch, lambda request: refusal(401, 'authentication_error'))
    response = upload(kid_client, image_bytes)
    assert (response.status_code, response.json()['error']['code']) == (503, 'provider_unavailable') and len(seen) == 1
    assert provider.active_provider() == 'claude'


def test_a_refused_key_does_not_move_calls_when_claude_was_chosen_outright(kid_client, monkeypatch, on_claude, openai_too, image_bytes):
    monkeypatch.setenv('SIDEKICK_MODEL_PROVIDER', 'claude')
    seen = stand_in(monkeypatch, lambda request: refusal(401, 'authentication_error'))
    assert upload(kid_client, image_bytes).status_code == 503
    assert [request.url.host for request in seen] == ['api.anthropic.com'] and provider.active_provider() == 'claude'


# ------------------------------------------------------------------ games and lessons

def test_games_are_written_by_claude_with_the_games_model(monkeypatch, on_claude, openai_too):
    from backend.games.pipeline import ModelGameAdapter
    adapter = ModelGameAdapter()
    assert (adapter.settings.provider, adapter.model, adapter.settings.job) == ('claude', 'claude-sonnet-5-5', 'games')
    monkeypatch.setenv('CLAUDE_GAMES_MODEL', 'claude-opus-5-5')
    assert ModelGameAdapter().model == 'claude-opus-5-5'
    asked = []

    def handler(request):
        body = json.loads(request.content)
        asked.append((body['model'], body['output_config']['format']['type']))
        return stream(json.dumps({'conceptIsTheRule': True, 'playNotQuiz': True, 'contentCorrect': True, 'kidAppropriate': True, 'soloIsFresh': True,
                                  'mistakeIsRealistic': True, 'blockers': [], 'issues': ['The last round could be longer.']}))
    stand_in(monkeypatch, handler)
    review = run(ModelGameAdapter()._call(GameReview, 'review_game', 'Review the game.', {'game': 'x'}))
    assert review.passed() and asked == [('claude-opus-5-5', 'json_schema')]


def test_a_lesson_is_keyed_written_and_read_again_by_claude(monkeypatch, on_claude, openai_too):
    asked = []

    def handler(request):
        body = json.loads(request.content)
        content = body['messages'][0]['content']
        pictures = [block for block in content if block['type'] == 'image'] if isinstance(content, list) else []
        asked.append((body['model'], 'format' in body.get('output_config', {}), len(pictures)))
        if not asked[-1][1]:
            # The script has no fixed shape, so it is asked for in words and must come back as JSON alone.
            assert body['system'].endswith('no code fence and no words before or after it.') and '# The kit reference for this lesson' in body['system']
            assert json.loads(content) == {'brief': {'skill': 'area'}}
            return stream('```json\n{"title": "Area", "parts": []}\n```')
        if pictures:
            assert content[-1]['type'] == 'text' and all(block['source']['media_type'] == 'image/png' for block in pictures)
            return stream(json.dumps({'notes': []}))
        return stream(json.dumps({'items': [{'id': 'p1', 'answer': '15', 'check': '5 x 3', 'slip': 'added'}]}))
    stand_in(monkeypatch, handler)
    adapter = ModelLessonAdapter()
    assert (adapter.model, adapter.review_settings.model) == ('claude-sonnet-5-5', 'claude-opus-5-5')
    assert run(adapter.key([{'id': 'p1', 'problem': 'Area of a 5 by 3 rectangle ='}])).items[0].answer == '15'
    assert run(adapter.write({'skill': 'area'}, 'kit words')) == {'title': 'Area', 'parts': []}
    shot = io.BytesIO()
    Image.new('RGB', (360, 740), 'white').save(shot, 'PNG')
    assert run(adapter.review({'item': {}}, {'parts': []}, [shot.getvalue(), shot.getvalue()])).passed()
    # The writer's model keys and writes; the second reader is a different model and sees the pictures.
    assert asked == [('claude-sonnet-5-5', True, 0), ('claude-sonnet-5-5', False, 0), ('claude-opus-5-5', True, 2)]


def test_the_lesson_writer_tries_once_more_after_an_unreadable_script_and_moves_off_a_refused_key(monkeypatch, on_claude, openai_too):
    replies = [stream('Sorry, here you go'), stream('{"title": "Area"}')]
    seen = stand_in(monkeypatch, lambda request: replies.pop(0))
    assert run(ModelLessonAdapter().write({'skill': 'area'}, 'kit')) == {'title': 'Area'} and len(seen) == 2

    def handler(request):
        if request.url.host == 'api.anthropic.com':
            return refusal(401, 'authentication_error')
        body = json.loads(request.content)
        assert body['model'] == 'gpt-writer' and body['response_format'] == {'type': 'json_object'}
        return httpx.Response(200, json={'choices': [{'finish_reason': 'stop', 'message': {'content': '{"title": "From the other writer"}'}}]})
    seen = stand_in(monkeypatch, handler)
    adapter = ModelLessonAdapter()
    assert run(adapter.write({'skill': 'area'}, 'kit')) == {'title': 'From the other writer'}
    assert [request.url.host for request in seen] == ['api.anthropic.com', 'openai.example.test'] and adapter.settings.provider == 'openai'


# ------------------------------------------------------------------ the check at startup

def test_the_startup_check_asks_each_claude_model_one_small_question_and_says_how_it_went(monkeypatch, on_claude, openai_too, capsys):
    asked = []

    def handler(request):
        body = json.loads(request.content)
        content = body['messages'][0]['content']
        asked.append((body['model'], isinstance(content, list) and content[0]['type'] == 'image'))
        return stream('{"number": "47"}')
    stand_in(monkeypatch, handler)
    run(claude.check())
    # The reading model is shown a picture; the second reader is a different model and gets its own question.
    assert asked == [('claude-sonnet-5-5', True), ('claude-opus-5-5', False)]
    printed = capsys.readouterr().out
    assert 'claude check ok model=claude-sonnet-5-5 picture=yes' in printed and 'claude check ok model=claude-opus-5-5 picture=no' in printed
    assert 'model provider: claude' in printed and KEY not in printed

    stand_in(monkeypatch, lambda request: stream('{"number": "12"}'))
    run(claude.check())
    assert 'answered, but not with 47' in capsys.readouterr().out


def test_the_startup_check_finds_a_refused_key_before_a_family_does(monkeypatch, on_claude, openai_too, capsys):
    seen = stand_in(monkeypatch, lambda request: refusal(401, 'authentication_error', 'invalid x-api-key'))
    run(claude.check())
    printed = capsys.readouterr().out
    assert len(seen) == 1 and 'claude check failed model=claude-sonnet-5-5 code=provider_unavailable' in printed
    assert 'model provider: openai' in printed and 'ANTHROPIC_API_KEY is set but not in use: http 401 authentication_error' in printed
    assert provider.active_provider() == 'openai' and 'invalid x-api-key' not in printed


def test_the_server_starts_the_check_only_when_claude_is_answering(monkeypatch, openai_too, capsys):
    from backend import main
    ran = []

    async def check():
        ran.append(1)
    monkeypatch.setattr(claude, 'check', check)

    async def start():
        async with main.lifespan(main.app):
            await asyncio.sleep(0.01)
    run(start())
    assert not ran and 'model provider: openai reading=gpt-reader' in capsys.readouterr().out
    monkeypatch.setenv('ANTHROPIC_API_KEY', KEY)
    run(start())
    assert ran == [1] and 'model provider: claude' in capsys.readouterr().out
    monkeypatch.setenv('SIDEKICK_CLAUDE_CHECK', 'false')
    run(start())
    assert ran == [1]
