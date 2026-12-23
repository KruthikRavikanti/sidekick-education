"""The ElevenLabs lesson voice: what is sent, what is kept, and how a lesson falls back to OpenAI without mixing voices."""
import asyncio
import json

import httpx
import numpy as np
import pytest

from backend.lessons import voice
from backend.lessons.config import LessonSettings
from backend.tests.test_lessons import ToneVoice, checked, run

SOUND = (np.sin(np.arange(24000) / 20) * 9000).astype('<i2').tobytes()


def eleven(handler, **kwargs):
    return voice.ElevenLabsVoice(transport=httpx.MockTransport(handler), backoff=0, key='el-test-key', **kwargs)


def test_settings_pick_elevenlabs_once_its_key_is_set(monkeypatch):
    monkeypatch.delenv('SIDEKICK_LESSON_VOICE', raising=False)
    monkeypatch.setenv('VISION_API_KEY', 'test-key')
    monkeypatch.delenv('ELEVENLABS_API_KEY', raising=False)
    assert LessonSettings.from_env().voice == 'openai'
    monkeypatch.setenv('ELEVENLABS_API_KEY', 'el-test-key')
    settings = LessonSettings.from_env()
    assert settings.voice == 'elevenlabs' and settings.eleven_model == '' and settings.eleven_voice == ''
    made = voice.make_voice(settings)
    assert isinstance(made, voice.ElevenLabsFirst) and isinstance(made.second, voice.OpenAIVoice) and made.first.model == voice.ELEVEN_MODEL
    assert voice.describe(settings) == f"lesson voice: elevenlabs model=eleven_multilingual_v2 voices={voice.ELEVEN_VOICE['o']},{voice.ELEVEN_VOICE['l']} listen=gpt-transcribe fallback=openai/marin"
    # Named outright, OpenAI still reads.
    monkeypatch.setenv('SIDEKICK_LESSON_VOICE', 'openai')
    assert LessonSettings.from_env().voice == 'openai'
    # Chosen voices and model come from the settings.
    monkeypatch.setenv('SIDEKICK_LESSON_VOICE', 'elevenlabs')
    monkeypatch.setenv('LESSON_ELEVEN_VOICE', 'mine1')
    monkeypatch.setenv('LESSON_ELEVEN_VOICE_TRICK', 'mine2')
    monkeypatch.setenv('LESSON_ELEVEN_MODEL', 'eleven_v4')
    chosen = voice.make_voice()
    assert chosen.first.voices == {'o': 'mine1', 'l': 'mine2'} and chosen.first.model == 'eleven_v4'
    # With no OpenAI key there is nothing to fall back on and nothing to listen back with.
    monkeypatch.delenv('VISION_API_KEY')
    alone = voice.make_voice()
    assert alone.second is None and run(alone.hear(b'mp3')) is None


def test_elevenlabs_sends_the_line_with_the_sentences_around_it_and_reads_pcm():
    seen = []

    def handler(request):
        seen.append(request)
        return httpx.Response(200, content=SOUND)

    speaker = eleven(handler)
    samples = run(speaker.speak('Area is the inside.', 'l', 'Look at the box.', 'Count the squares.'))
    assert len(samples) == 24000 and abs(float(samples.max())) < 1
    request = seen[0]
    assert request.url.host == 'api.elevenlabs.io' and request.url.path == f"/v1/text-to-speech/{voice.ELEVEN_VOICE['l']}"
    assert request.url.params['output_format'] == 'pcm_24000' and request.headers['xi-api-key'] == 'el-test-key'
    assert json.loads(request.content) == {'text': 'Area is the inside.', 'model_id': 'eleven_multilingual_v2', 'voice_settings': voice.ELEVEN_SETTINGS,
                                           'previous_text': 'Look at the box.', 'next_text': 'Count the squares.'}
    # A line with nothing around it sends no context.
    run(speaker.speak('Hi.', 'o'))
    assert set(json.loads(seen[1].content)) == {'text', 'model_id', 'voice_settings'} and seen[1].url.path.endswith(voice.ELEVEN_VOICE['o'])
    assert speaker.name == f"elevenlabs:eleven_multilingual_v2/{voice.ELEVEN_VOICE['o'][:6]}+{voice.ELEVEN_VOICE['l'][:6]}"   # Sidekick first


def test_elevenlabs_waits_when_busy_steps_down_to_its_defaults_and_never_logs_a_message():
    asked, busy = [], [True]

    def handler(request):
        body = json.loads(request.content)
        asked.append((body['model_id'], request.url.path.rsplit('/', 1)[1]))
        if busy[0]:
            busy[0] = False
            return httpx.Response(429, json={'detail': {'status': 'too_many_concurrent_requests', 'message': 'Area is the inside.'}})
        if body['model_id'] == 'eleven_v9':
            return httpx.Response(400, json={'detail': {'status': 'model_not_found', 'message': 'Area is the inside.'}})
        return httpx.Response(200, content=SOUND)

    settings = LessonSettings.from_env().__class__(**{**LessonSettings.from_env().__dict__, 'eleven_model': 'eleven_v9'})
    speaker = eleven(handler, settings=settings)
    run(speaker.speak('One.', 'o'))
    assert asked == [('eleven_v9', voice.ELEVEN_VOICE['o']), ('eleven_v9', voice.ELEVEN_VOICE['o']), ('eleven_multilingual_v2', voice.ELEVEN_VOICE['o'])]
    run(speaker.speak('Two.', 'o'))
    assert asked[3] == ('eleven_multilingual_v2', voice.ELEVEN_VOICE['o'])   # kept for the rest of the lesson
    # A refused key or no credits: no other voice is tried, and the reason holds labels only.
    refused = eleven(lambda request: httpx.Response(401, json={'detail': {'status': 'quota_exceeded', 'message': 'One. needs 4 credits'}}))
    with pytest.raises(voice.VoiceError) as stopped:
        run(refused.speak('One.', 'o'))
    assert stopped.value.detail == 'elevenlabs http 401 quota_exceeded' and 'One' not in stopped.value.detail
    with pytest.raises(voice.VoiceError) as nokey:
        run(voice.ElevenLabsVoice(key='').speak('One.', 'o'))
    assert nokey.value.detail == 'elevenlabs no key'


class Refusing:
    takes_context = True
    name = 'elevenlabs:test'

    def __init__(self, refuse_after=0):
        self.read, self.refuse_after = [], refuse_after

    async def speak(self, text, who, before='', after=''):
        if len(self.read) >= self.refuse_after:
            raise voice.VoiceError('voice_unavailable', 'elevenlabs http 401 quota_exceeded')
        self.read.append((who, text, before, after))
        return await ToneVoice().speak(text, who)


def test_a_lesson_elevenlabs_cannot_start_is_read_by_openai_alone(capsys):
    lesson, backup = checked(), ToneVoice(hears=lambda n: 'heard')
    speaker = voice.ElevenLabsFirst(Refusing(), backup)
    audio = run(voice.voice_lesson(lesson, speaker))
    lines = {(c['who'], s['t']) for c in lesson['clips'].values() for s in c['s']}
    assert set(audio) == set(lesson['clips']) and set(backup.spoken) == lines and speaker.name == 'tone'
    out = capsys.readouterr().out
    assert out.count('lesson voice: openai for this lesson (elevenlabs http 401 quota_exceeded)') == 1
    assert not any(text in out for _, text in lines)
    # The listen-back is OpenAI's.
    assert run(speaker.hear(b'mp3')) == 'heard'


def test_once_elevenlabs_has_read_a_line_a_later_refusal_ends_the_lesson_instead_of_mixing_voices():
    speaker = voice.ElevenLabsFirst(Refusing(refuse_after=1), ToneVoice())
    run(speaker.speak('One.', 'o'))
    with pytest.raises(voice.VoiceError):
        run(speaker.speak('Two.', 'o'))
    assert speaker.second.spoken == []


def test_a_line_elevenlabs_finishes_after_openai_took_over_is_read_again_by_openai():
    class Slow:
        takes_context, name = True, 'elevenlabs:test'

        def __init__(self):
            self.gate = None

        async def speak(self, text, who, before='', after=''):
            if text == 'Slow.':
                await self.gate.wait()
                return await ToneVoice().speak(text, who)
            self.gate.set()
            raise voice.VoiceError('voice_unavailable', 'elevenlabs http 503')

    async def both():
        first = Slow()
        first.gate = asyncio.Event()
        speaker = voice.ElevenLabsFirst(first, ToneVoice())
        await asyncio.gather(speaker.speak('Slow.', 'o'), speaker.speak('Fails.', 'o'))
        return speaker

    speaker = run(both())
    assert sorted(speaker.second.spoken) == [('o', 'Fails.'), ('o', 'Slow.')] and speaker.name == 'tone'


def test_each_line_is_sent_with_the_sentences_before_and_after_it_in_its_clip():
    lesson, first = checked(), Refusing(refuse_after=10_000)
    run(voice.voice_lesson(lesson, voice.ElevenLabsFirst(first, ToneVoice())))
    sent = {(who, text): (before, after) for who, text, before, after in first.read}
    clip = next(c for c in lesson['clips'].values() if len(c['s']) >= 3)
    lines = [s['t'] for s in clip['s']]
    assert sent[(clip['who'], lines[1])][1] == lines[2]
    assert lines[0] in sent[(clip['who'], lines[1])][0]
    # Voices without context are called as before.
    run(voice.voice_lesson(checked(), ToneVoice()))


def test_the_startup_check_reads_the_plan_and_spends_nothing(monkeypatch):
    monkeypatch.setenv('ELEVENLABS_API_KEY', 'el-test-key')
    seen = []

    def plan(request):
        seen.append(request)
        return httpx.Response(200, json={'tier': 'starter', 'character_count': 1000, 'character_limit': 40000, 'email': 'not logged'})

    line = run(voice.eleven_check(httpx.MockTransport(plan)))
    assert line == 'elevenlabs check ok tier=starter credits_left=39000' and seen[0].method == 'GET' and seen[0].url.path == '/v1/user/subscription'
    refused = run(voice.eleven_check(httpx.MockTransport(lambda r: httpx.Response(401, json={'detail': {'status': 'invalid_api_key', 'code': 'unauthorized', 'message': 'Invalid API key'}}))))
    assert refused == 'elevenlabs check failed http 401 invalid_api_key unauthorized'
    narrow = run(voice.eleven_check(httpx.MockTransport(lambda r: httpx.Response(401, json={'detail': {'status': 'missing_permissions', 'message': 'needs user_read'}}))))
    assert narrow.startswith('elevenlabs check failed http 401 missing_permissions (the key cannot read the plan')


def test_already_running_is_waited_out_like_busy(capsys):
    answers = [httpx.Response(409, json={'detail': {'status': 'already_running', 'message': 'One. is being read'}}), httpx.Response(200, content=SOUND)]
    speaker = eleven(lambda request: answers.pop(0))
    assert len(run(speaker.speak('One.', 'o'))) == 24000 and answers == []
    out = capsys.readouterr().out
    assert 'lesson voice: elevenlabs asked again after http 409 already_running' in out and 'One' not in out


def test_a_build_whose_elevenlabs_voice_stops_partway_is_read_again_whole_by_openai(capsys):
    from backend.tests.test_lessons import make
    first, second = Refusing(refuse_after=3), ToneVoice()
    result, _ = make(speaker=voice.ElevenLabsFirst(first, second))
    lines = {(c['who'], s['t']) for c in result.lesson['clips'].values() for s in c['s']}
    assert result.outcome == 'built' and len(first.read) == 3
    assert set(second.spoken) >= lines and result.voice == 'tone'   # every line in the lesson read by the second voice
    assert 'lesson voice: openai for this lesson, read again from the start (elevenlabs http 401 quota_exceeded)' in capsys.readouterr().out
    # With no second voice, the build stops as before.
    with pytest.raises(voice.VoiceError):
        make(speaker=voice.ElevenLabsFirst(Refusing(refuse_after=3), None))
