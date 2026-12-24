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


def passage_sound(spans, length=1.5):
    """A tone where each sentence is spoken and quiet between, as 24 kHz pcm bytes."""
    samples = np.zeros(int(length * voice.SR), dtype=np.float32)
    for start, end in spans:
        at = np.arange(int(start * voice.SR), int(end * voice.SR))
        samples[at] = 0.3 * np.sin(2 * np.pi * 220 * at / voice.SR)
    return (samples * 32767).astype('<i2').tobytes()


def timing(text, spans):
    """Character timing for `text`, its sentences spread over `spans` and each space between them in the quiet."""
    starts, ends, sentences = [], [], text.split('. ')
    for index, sentence in enumerate(sentences):
        part = sentence + ('.' if index < len(sentences) - 1 else '')
        start, end = spans[index]
        step = (end - start) / len(part)
        starts += [start + step * k for k in range(len(part))]
        ends += [start + step * (k + 1) for k in range(len(part))]
        if index < len(sentences) - 1:
            starts.append(end)
            ends.append(spans[index + 1][0])
    return {'characters': list(text), 'character_start_times_seconds': starts, 'character_end_times_seconds': ends}


def test_elevenlabs_reads_a_clip_as_one_passage_and_cuts_it_into_its_sentences():
    import base64
    lines, spans, seen = ['One two.', 'Three four.'], [(0.1, 0.6), (0.8, 1.3)], []

    def handler(request):
        seen.append(request)
        return httpx.Response(200, json={'audio_base64': base64.b64encode(passage_sound(spans)).decode(), 'alignment': timing(' '.join(lines), spans)})

    pieces = run(eleven(handler).speak_clip(lines, 'o'))
    assert seen[0].url.path == f"/v1/text-to-speech/{voice.ELEVEN_VOICE['o']}/with-timestamps" and seen[0].url.params['output_format'] == 'pcm_24000'
    assert json.loads(seen[0].content) == {'text': 'One two. Three four.', 'model_id': 'eleven_multilingual_v2', 'voice_settings': voice.ELEVEN_SETTINGS}
    # Each piece runs from just before its sentence to the middle of the quiet after it, and no further.
    assert len(pieces) == 2
    assert abs(len(pieces[0]) / voice.SR - (0.7 - 0.08)) < 0.01 and abs(len(pieces[1]) / voice.SR - (1.36 - 0.7)) < 0.01
    assert all(0.1 < float(np.abs(piece).max()) <= 0.97 for piece in pieces)
    # Timing that does not match the text: the clip is read line by line instead.
    off = eleven(lambda request: httpx.Response(200, json={'audio_base64': base64.b64encode(passage_sound(spans)).decode(), 'alignment': timing('Other words. Here.', spans)}))
    assert run(off.speak_clip(lines, 'o')) is None


class PassageTone(ToneVoice):
    """Reads a clip as one passage: one tone per sentence. Never asked for single lines."""
    takes_context = True

    def __init__(self):
        super().__init__()
        self.passages = []

    async def speak_clip(self, lines, who):
        self.passages.append((who, tuple(lines)))
        return [voice._clean(await ToneVoice().speak(line, who)) for line in lines]

    async def speak(self, text, who, before='', after=''):
        raise AssertionError('a clip read as a passage is never read line by line')


def test_a_lesson_is_recorded_clip_by_clip_as_passages_and_a_rewrite_reuses_them():
    lesson, reader, cache = checked(), PassageTone(), {}
    audio = run(voice.voice_lesson(lesson, reader, cache=cache))
    assert set(audio) == set(lesson['clips']) and len(reader.passages) == len(lesson['clips']) and lesson['voiced'] is True
    for clip in lesson['clips'].values():
        times = [(sentence['a'], sentence['b']) for sentence in clip['s']]
        assert all(a < b for a, b in times) and all(times[i][1] < times[i + 1][0] for i in range(len(times) - 1)) and clip['d'] > times[-1][1]
    # The same lesson again with the same cache records nothing new.
    run(voice.voice_lesson(checked(), reader, cache=cache))
    assert len(reader.passages) == len(lesson['clips'])


def test_passages_fail_over_to_openai_like_single_lines():
    class Down:
        takes_context, name = True, 'elevenlabs:test'

        async def speak_clip(self, lines, who):
            raise voice.VoiceError('voice_unavailable', 'elevenlabs http 401 quota_exceeded')

    lesson, backup = checked(), ToneVoice()
    speaker = voice.ElevenLabsFirst(Down(), backup)
    audio = run(voice.voice_lesson(lesson, speaker))
    assert set(audio) == set(lesson['clips']) and speaker.name == 'tone'
    assert set(backup.spoken) == {(c['who'], s['t']) for c in lesson['clips'].values() for s in c['s']}
    # After ElevenLabs has read a passage, a later refusal is raised for the build to start over with OpenAI.
    class Once(PassageTone):
        async def speak_clip(self, lines, who):
            if self.passages:
                raise voice.VoiceError('voice_unavailable', 'elevenlabs http 503')
            return await super().speak_clip(lines, who)

    later = voice.ElevenLabsFirst(Once(), ToneVoice())
    run(later.speak_clip(['One.'], 'o'))
    with pytest.raises(voice.VoiceError):
        run(later.speak_clip(['Two.'], 'o'))


def test_a_build_reads_its_lesson_as_passages():
    from backend.tests.test_lessons import make
    reader = PassageTone()
    result, _ = make(speaker=voice.ElevenLabsFirst(reader, ToneVoice()))
    assert result.outcome == 'built' and len(reader.passages) >= len(result.lesson['clips'])


def test_a_missing_time_reads_the_clip_line_by_line_instead_of_failing():
    import base64
    lines, spans = ['One two.', 'Three four.'], [(0.1, 0.6), (0.8, 1.3)]
    broken = timing(' '.join(lines), spans)
    broken['character_start_times_seconds'][0] = None
    answer = {'audio_base64': base64.b64encode(passage_sound(spans)).decode(), 'alignment': broken}
    assert run(eleven(lambda request: httpx.Response(200, json=answer)).speak_clip(lines, 'o')) is None


def test_numbers_said_apart_but_heard_as_one_still_match():
    # Seen live on Dec 24: the listener wrote "one ten" as 110, and every subtraction lesson that trades a ten was dropped.
    assert voice.heard_right('Now take away one ten to finish taking away nineteen.', 'Now take away 110 to finish taking away 19.') > .9
    assert voice.heard_right('Trade one ten for ten ones, so the amount stays forty seven.', 'Trade 110 for 10 ones, so the amount stays 47.') > .9
    assert voice.heard_right('Here are forty seven blocks again, with one ten traded for ten ones.', 'Here are 47 blocks again with 110 traded for 10 ones.') > .85
    # A number that really was said wrong still fails, and so does a run-together number the script never had.
    assert voice.heard_right('Take away one ten.', 'Take away 120.') == 0.0
    assert voice.heard_right('The answer is twenty-eight.', 'The answer is 38.') == 0.0
    # A script that really says 110 is not split.
    assert voice.heard_right('There are one hundred ten blocks and one ten.', 'There are 110 blocks and 110.') == 0.0


def test_a_failed_build_logs_where_it_failed_never_what_it_said():
    from backend.lessons import jobs
    try:
        {}['x' * 3]
    except KeyError as error:
        at = jobs.where(error)
    assert at.startswith('test_lesson_voice_elevenlabs.py:') and at.endswith(':test_a_failed_build_logs_where_it_failed_never_what_it_said') and 'xxx' not in at


def test_words_said_apart_but_written_as_one_still_match():
    # Seen live on a made-up page: the introduction explains "take away", and the listener writes "Takeaway". The
    # voice was right; the clip scored 0.67 and the whole lesson was dropped.
    assert voice.heard_right('Take away means remove blocks.', 'Takeaway means remove blocks.') == 1.0
    assert voice.heard_right('Sometimes we trade.', 'Some times we trade.') == 1.0
    assert voice.heard_right('You cannot add the bottoms.', 'You can not add the bottoms.') == 1.0
    # A word that really was said wrong still counts against the clip, and numbers are joined only with numbers.
    assert voice.heard_right('Take away means remove blocks.', 'Make away means remove blocks.') < 1.0
    assert voice.heard_right('Take ten away.', 'Take 10 away.') == 1.0
