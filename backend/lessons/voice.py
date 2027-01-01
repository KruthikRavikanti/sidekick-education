"""The voice of a lesson: every spoken line recorded sentence by sentence, joined with unhurried pauses,
evened for loudness, and saved as one small MP3 per clip. Then each clip is listened back to and compared
with its script, so a line that came out as different words is never played to a child.

A voice is anything with `speak(text, who)` (24 kHz mono samples, or None for no sound) and `hear(mp3)`
(the words heard, or None when it cannot listen). A voice that sets `takes_context` is also given the sentences
before and after the line, so the lines it reads one by one still run on naturally. The app uses ElevenLabs when its key
is set and OpenAI's speech models otherwise; the listen-back is always OpenAI's; tests use a tone.
"""
import asyncio
import difflib
import io
import re

import httpx

from .engine.checks import TENS, WORDNUM, pause_after, silent_timing
from .engine.say import SIGN_WORDS, aloud, with_fractions

SR = 24000
STYLE = {
    'o': 'Speak like a warm, patient teacher helping one child. Calm and unhurried, clear and friendly. Say every word and number exactly as written.',
    'l': 'Speak like a cheerful friend sharing a handy trick. Bright but unhurried and clear. Say every word and number exactly as written.',
}


class VoiceError(Exception):
    """The voice or the listener could not be used. `detail` is safe to log: a status and the provider's short
    error labels, never a message, a prompt or a line of the lesson."""

    def __init__(self, code, detail=''):
        self.code, self.detail, self.result = code, str(detail)[:160], None
        super().__init__(code)


def _why(response):
    """The status and the provider's own short labels for an error (its type, code and the setting it names)."""
    labels = []
    try:
        error = response.json().get('error') or {}
        labels = [re.sub(r'[^A-Za-z0-9_.-]', '', str(error.get(key) or ''))[:40] for key in ('type', 'code', 'param')]
    except Exception:
        pass
    return ' '.join(part for part in [f'http {response.status_code}'] + labels if part)


# Used when the provider turns the chosen voice or speech model down: plain choices every speech model takes.
FALLBACK_VOICE = {'o': 'nova', 'l': 'echo'}
FALLBACK_TTS_MODEL = 'tts-1'
FALLBACK_STT_MODELS = ('gpt-4o-mini-transcribe', 'whisper-1')


class SilentVoice:
    """No sound. The lesson plays with its words showing, timed as if spoken."""
    name = 'silent'

    async def speak(self, text, who):
        return None

    async def hear(self, mp3):
        return None


class OpenAIVoice:
    """A speech model reads a line; a transcription model listens back. Both are on the OpenAI-compatible account
    (VISION_API_KEY), also when Claude answers every other call: Claude has no speech models.

    A request the provider is too busy for is tried again after a short wait. A request it turns down (an unknown
    voice, model or setting) is tried again with plainer choices, and the first choice that works is kept for the
    rest of the lesson, so one lesson keeps one voice for each friend.
    """

    def __init__(self, settings=None, transport=None, backoff=2.0):
        from backend.provider import VisionSettings
        from .config import LessonSettings
        self.settings = settings or LessonSettings.from_env()
        self.provider = VisionSettings.for_speech()
        self.name = f'openai:{self.settings.tts_model}'
        self.transport, self.backoff = transport, backoff
        self._limit = asyncio.Semaphore(3)
        self._speaks, self._hears = {}, None   # the choices that worked

    def _client(self):
        return httpx.AsyncClient(timeout=min(self.provider.timeout, 90), follow_redirects=False, transport=self.transport)

    async def _send(self, path, **body):
        """POST, waiting and trying again when the provider is busy or the connection drops. Returns (response, why not)."""
        why = 'no answer'
        for attempt in range(3):
            try:
                async with self._limit, self._client() as client:
                    response = await client.post(f'{self.provider.base_url}{path}', headers={'Authorization': f'Bearer {self.provider.api_key}'}, **body)
            except httpx.HTTPError as error:
                why = 'network ' + type(error).__name__
            else:
                if response.status_code != 429 and response.status_code < 500:
                    return response, ''
                why = _why(response)
                try:
                    asked = float(response.headers.get('retry-after') or 0)
                except ValueError:
                    asked = 0
                await asyncio.sleep(min(asked, 20) if asked and self.backoff else 0)
            await asyncio.sleep(self.backoff * (attempt + 1))
        return None, why

    def _speech_choices(self, who):
        who = 'l' if who == 'l' else 'o'
        model = self.settings.tts_model
        voice = self.settings.tts_voice_trick if who == 'l' else self.settings.tts_voice
        style = None if model.startswith('tts-1') else STYLE[who]
        choices = [(model, voice, style), (model, FALLBACK_VOICE[who], style), (model, FALLBACK_VOICE[who], None), (FALLBACK_TTS_MODEL, FALLBACK_VOICE[who], None)]
        kept = self._speaks.get(who)
        return [kept] if kept else list(dict.fromkeys(choices))

    async def speak(self, text, who):
        import numpy as np
        why = ''
        for model, voice, style in self._speech_choices(who):
            payload = {'model': model, 'voice': voice, 'input': text, 'response_format': 'pcm'}
            if style:
                payload['instructions'] = style
            response, why = await self._send('/audio/speech', json=payload)
            if response is None:
                break   # busy or unreachable after several tries: another voice would not help
            if response.status_code < 400 and 2000 <= len(response.content) <= 12_000_000:
                self._speaks.setdefault('l' if who == 'l' else 'o', (model, voice, style))
                # The record of a lesson says which voices it was read in, in case a plainer one had to be used.
                self.name = 'openai:' + '+'.join(dict.fromkeys(f'{kept[0]}/{kept[1]}' for kept in (self._speaks.get(key) for key in ('o', 'l')) if kept))[:60]
                return np.frombuffer(response.content[:len(response.content) // 2 * 2], dtype='<i2').astype(np.float32) / 32768.0
            why = _why(response) if response.status_code >= 400 else f'http {response.status_code} sound of {len(response.content)} bytes'
            if response.status_code in (401, 403):
                break   # the key itself was refused
        raise VoiceError('voice_unavailable', 'speech ' + why)

    async def hear(self, mp3):
        if not self.settings.stt_model:
            return None
        why = ''
        for model in ([self._hears] if self._hears else list(dict.fromkeys((self.settings.stt_model,) + FALLBACK_STT_MODELS))):
            response, why = await self._send('/audio/transcriptions', data={'model': model, 'language': 'en'}, files={'file': ('clip.mp3', mp3, 'audio/mpeg')})
            if response is None:
                break
            if response.status_code < 400:
                try:
                    heard = str(response.json().get('text') or '')
                except ValueError:
                    why = 'unreadable answer'
                    continue
                self._hears = model
                return heard
            why = _why(response)
            if response.status_code in (401, 403):
                break
        raise VoiceError('listener_unavailable', 'listen ' + why)


ELEVEN_BASE = 'https://api.elevenlabs.io/v1'
ELEVEN_MODEL = 'eleven_multilingual_v2'
# ElevenLabs' own Infinity voices, which it keeps for good (its old default voices stop on December 31, 2026):
# Talia, "warm soft guide", is Sidekick; Lawrence, "bright and informative", is the lime friend with the trick.
ELEVEN_VOICE = {'o': 'OZ0L6eISlOejga3XjDFt', 'l': 'ktkP7Nsj67dw2zcplQYt'}
# A touch slower than ElevenLabs' own pace, so a lesson never feels rushed (much slower and speech drags), and a little
# below its usual stability, which flattens the voice when set high.
ELEVEN_SETTINGS = {'stability': 0.4, 'similarity_boost': 0.75, 'style': 0.0, 'use_speaker_boost': True, 'speed': 0.92}


def _eleven_why(response):
    """The status and ElevenLabs' own short labels for an error (its status and code, or the field a 422 names).
    Never its message, which can quote the request."""
    labels = []
    try:
        detail = response.json().get('detail')
        if isinstance(detail, dict):
            labels = [str(detail.get(key) or '') for key in ('status', 'code')]
        elif isinstance(detail, list):
            labels = ['invalid'] + [str((item.get('loc') or [''])[-1]) for item in detail[:2] if isinstance(item, dict)]
    except Exception:
        pass
    labels = [re.sub(r'[^A-Za-z0-9_.-]', '', label)[:40] for label in labels]
    return ' '.join(dict.fromkeys(part for part in [f'http {response.status_code}'] + labels if part))


class ElevenLabsVoice:
    """ElevenLabs reads (ELEVENLABS_API_KEY). It cannot listen back, so it has no `hear`.

    A clip is read as one passage (`speak_clip`), the way a person reads a few sentences in a row, and cut into its
    sentences where ElevenLabs says each one starts and ends. Read one at a time, sentences come back flat, like items
    in a list. `speak` reads a single line, with the sentences around it for context, for a clip whose timing does not
    line up. A request it is too busy for is tried again after a short wait. A voice or model it turns down is tried
    again with the defaults, and the first choice that works is kept for the rest of the lesson."""
    takes_context = True

    def __init__(self, settings=None, transport=None, backoff=2.0, key=None):
        import os
        from .config import LessonSettings
        self.settings = settings or LessonSettings.from_env()
        self.key = key if key is not None else os.getenv('ELEVENLABS_API_KEY', '').strip()
        self.model = self.settings.eleven_model or ELEVEN_MODEL
        self.voices = {'o': self.settings.eleven_voice or ELEVEN_VOICE['o'], 'l': self.settings.eleven_voice_trick or ELEVEN_VOICE['l']}
        self.name = f'elevenlabs:{self.model}'
        self.transport, self.backoff = transport, backoff
        self._limit = asyncio.Semaphore(3)   # the Starter plan's limit; a busy answer waits and tries again
        self._speaks = {}

    def _choices(self, who):
        kept = self._speaks.get(who)
        if kept:
            return [kept]
        return list(dict.fromkeys([(self.model, self.voices[who]), (ELEVEN_MODEL, self.voices[who]), (self.model, ELEVEN_VOICE[who]), (ELEVEN_MODEL, ELEVEN_VOICE[who])]))

    async def _send(self, voice_id, body, timed=False):
        why = 'no answer'
        for attempt in range(3):
            try:
                async with self._limit, httpx.AsyncClient(timeout=90, follow_redirects=False, transport=self.transport) as client:
                    response = await client.post(f'{ELEVEN_BASE}/text-to-speech/{voice_id}' + ('/with-timestamps' if timed else ''),
                                                 params={'output_format': f'pcm_{SR}'}, headers={'xi-api-key': self.key}, json=body)
            except httpx.HTTPError as error:
                why = 'network ' + type(error).__name__
            else:
                # 409 already_running: ElevenLabs is still reading this same line from a request before. Like busy, it passes.
                if response.status_code not in (409, 429) and response.status_code < 500:
                    return response, ''
                why = _eleven_why(response)
            print(f'lesson voice: elevenlabs asked again after {why}', flush=True)   # labels only, never the line
            await asyncio.sleep(self.backoff * (attempt + 1))
        return None, why

    async def _read(self, who, body, timed=False):
        """Send a reading with the first model and voice that work. Returns (pcm bytes, timing or None)."""
        import base64
        if not self.key:
            raise VoiceError('voice_unavailable', 'elevenlabs no key')
        why = ''
        for model, voice_id in self._choices(who):
            response, why = await self._send(voice_id, {**body, 'model_id': model, 'voice_settings': ELEVEN_SETTINGS}, timed)
            if response is None:
                break   # busy or unreachable after several tries: another voice would not help
            if response.status_code < 400:
                timing = None
                if timed:
                    try:
                        answer = response.json()
                        sound, timing = base64.b64decode(answer.get('audio_base64') or ''), answer.get('alignment')
                    except Exception:
                        sound = b''
                else:
                    sound = response.content
                if 2000 <= len(sound) <= 12_000_000:
                    self._speaks.setdefault(who, (model, voice_id))
                    # The record of a lesson says which model and voices read it (the start of each voice id), in case a default was used.
                    kept = [self._speaks[key] for key in ('o', 'l') if key in self._speaks]
                    self.name = f"elevenlabs:{'+'.join(dict.fromkeys(item[0] for item in kept))}/{'+'.join(item[1][:6] for item in kept)}"[:60]
                    return sound, timing
                why = f'http {response.status_code} sound of {len(sound)} bytes'
                continue
            why = _eleven_why(response)
            if response.status_code in (401, 402, 403):
                break   # the key, its credits or its plan: another voice would not help
        raise VoiceError('voice_unavailable', 'elevenlabs ' + why)

    async def speak(self, text, who, before='', after=''):
        import numpy as np
        body = {'text': text}
        if before:
            body['previous_text'] = before
        if after:
            body['next_text'] = after
        sound, _ = await self._read('l' if who == 'l' else 'o', body)
        return np.frombuffer(sound[:len(sound) // 2 * 2], dtype='<i2').astype(np.float32) / 32768.0

    async def speak_clip(self, lines, who):
        """Read a clip's sentences as one passage. Returns one cleaned piece of sound per sentence, cut where ElevenLabs
        says each sentence starts and ends, or None when its timing does not match the text (the clip is then read
        line by line)."""
        import numpy as np
        text = ' '.join(lines)
        sound, timing = await self._read('l' if who == 'l' else 'o', {'text': text}, timed=True)
        try:
            characters, starts, ends = timing['characters'], timing['character_start_times_seconds'], timing['character_end_times_seconds']
        except (TypeError, KeyError):
            characters = starts = ends = ()
        if ''.join(characters) != text or not len(starts) == len(ends) == len(text):
            print('lesson voice: elevenlabs passage timing did not line up, read line by line', flush=True)   # never the text
            return None
        spans, at = [], 0
        try:
            for line in lines:
                first = at + len(line) - len(line.lstrip())
                last = at + len(line.rstrip()) - 1
                if last < first:
                    return None
                spans.append((float(starts[first]), float(ends[last])))
                at += len(line) + 1
        except (TypeError, ValueError, IndexError):   # a time missing or not a number
            print('lesson voice: elevenlabs passage timing did not line up, read line by line', flush=True)
            return None
        samples = np.frombuffer(sound[:len(sound) // 2 * 2], dtype='<i2').astype(np.float32) / 32768.0
        return _pieces(samples, spans)

    async def hear(self, mp3):
        return None


class ElevenLabsFirst:
    """ElevenLabs reads the lesson; OpenAI listens back. If ElevenLabs cannot read the first lines of a lesson (a refused
    key, no credits left, down or too busy), the whole lesson is read by OpenAI instead, so a lesson never mixes two
    voices for one friend. If ElevenLabs stops after it has read some lines, `speak` raises and the build calls `switch`,
    then records the whole lesson again with OpenAI (backend/lessons/build.py)."""
    takes_context = True

    def __init__(self, first, second=None):
        self.first, self.second = first, second
        self.read_first, self.why = False, ''

    @property
    def name(self):
        return self.second.name if self.why else self.first.name

    async def speak(self, text, who, before='', after=''):
        if not self.why:
            try:
                samples = await self.first.speak(text, who, before, after)
            except VoiceError as error:
                if self.read_first or self.second is None:
                    raise
                if not self.why:
                    self.why = error.detail
                    # Says why, with labels only: never a line of the lesson.
                    print(f'lesson voice: openai for this lesson ({error.detail})', flush=True)
            else:
                if not self.why:
                    self.read_first = True
                    return samples
                # OpenAI took over while this line was being read: it reads this line too.
        return await self.second.speak(text, who)

    def switch(self, why):
        """From now on OpenAI reads. True when that is a change and OpenAI is there to read."""
        if self.second is None or self.why:
            return False
        self.why = why or 'stopped partway'
        print(f'lesson voice: openai for this lesson, read again from the start ({self.why})', flush=True)
        return True

    async def speak_clip(self, lines, who):
        """A clip read as one passage by ElevenLabs, or None for line by line (OpenAI has taken over, or the timing
        did not line up). Fails over to OpenAI the same way `speak` does."""
        reader = getattr(self.first, 'speak_clip', None)
        if self.why or reader is None:
            return None
        try:
            pieces = await reader(lines, who)
        except VoiceError as error:
            if self.read_first or self.second is None:
                raise
            if not self.why:
                self.why = error.detail
                print(f'lesson voice: openai for this lesson ({error.detail})', flush=True)
            return None
        if self.why:
            return None   # OpenAI took over while this clip was being read: it reads this clip too
        if pieces is not None:
            self.read_first = True
        return pieces

    async def hear(self, mp3):
        return await self.second.hear(mp3) if self.second is not None else None


def make_voice(settings=None):
    from .config import LessonSettings
    settings = settings or LessonSettings.from_env()
    if settings.voice == 'elevenlabs':
        try:
            second = OpenAIVoice(settings)
        except Exception:   # no VISION_API_KEY: no fallback and no listen-back
            second = None
        return ElevenLabsFirst(ElevenLabsVoice(settings), second)
    return OpenAIVoice(settings) if settings.voice == 'openai' else SilentVoice()


def describe(settings=None):
    """One log line saying which voice reads lessons. Ids and names only."""
    from .config import LessonSettings
    settings = settings or LessonSettings.from_env()
    if settings.voice == 'elevenlabs':
        model = settings.eleven_model or ELEVEN_MODEL
        voices = f"{settings.eleven_voice or ELEVEN_VOICE['o']},{settings.eleven_voice_trick or ELEVEN_VOICE['l']}"
        return f'lesson voice: elevenlabs model={model} voices={voices} listen={settings.stt_model or "off"} fallback=openai/{settings.tts_voice}'
    if settings.voice == 'openai':
        return f'lesson voice: openai model={settings.tts_model} voices={settings.tts_voice},{settings.tts_voice_trick} listen={settings.stt_model or "off"}'
    return 'lesson voice: silent'


async def eleven_check(transport=None):
    """At startup, when ElevenLabs reads lessons: whether it takes the key, and the plan and credits left. Spends no
    credits. Returns the log line."""
    import os
    try:
        async with httpx.AsyncClient(timeout=20, follow_redirects=False, transport=transport) as client:
            response = await client.get(f'{ELEVEN_BASE}/user/subscription', headers={'xi-api-key': os.getenv('ELEVENLABS_API_KEY', '').strip()})
    except httpx.HTTPError as error:
        return f'elevenlabs check could not run: network {type(error).__name__}'
    if response.status_code >= 400:
        line = f'elevenlabs check failed {_eleven_why(response)}'
        if 'missing_permissions' in line:
            line += ' (the key cannot read the plan; speech is tried on the first lesson)'
        return line
    try:
        plan = response.json()
        tier = re.sub(r'[^A-Za-z0-9_.-]', '', str(plan.get('tier') or ''))[:40]
        left = int(plan.get('character_limit') or 0) - int(plan.get('character_count') or 0)
    except Exception:
        return 'elevenlabs check ok (plan unreadable)'
    return f'elevenlabs check ok tier={tier} credits_left={left}'


def _clean(samples):
    """Trim the silence round a sentence, fade its edges, bring it to one loudness and soften any peak."""
    import numpy as np
    s = np.asarray(samples, dtype=np.float32)
    loud = np.where(np.abs(s) > 0.012)[0]
    if not len(loud):
        return None
    s = s[max(0, loud[0] - int(.02 * SR)):min(len(s), loud[-1] + int(.05 * SR))].copy()
    edge = min(int(.012 * SR), len(s) // 2)
    if edge:
        s[:edge] *= np.linspace(0, 1, edge)
        s[-edge:] *= np.linspace(1, 0, edge)
    frame = int(.02 * SR)
    levels = np.array([np.sqrt(np.mean(s[i:i + frame] ** 2)) for i in range(0, max(1, len(s) - frame), frame)])
    voiced = levels[levels > .3 * levels.max()] if len(levels) and levels.max() > 0 else levels
    if len(voiced):
        s = s * (0.12 / (np.sqrt(np.mean(voiced ** 2)) + 1e-9))
    size = np.abs(s)
    return np.where(size > .7, np.sign(s) * (.7 + .27 * np.tanh((size - .7) / .27)), s).astype(np.float32)


def _pieces(samples, spans):
    """Cut a passage into its sentences, from just before each one starts to just after it ends, never past the middle
    of the quiet between two sentences. The passage is brought to one loudness as a whole, so the sentences keep how
    they rose and fell together. None when a sentence has no sound in it."""
    import numpy as np
    s = np.asarray(samples, dtype=np.float32)
    frame = int(.02 * SR)
    levels = np.array([np.sqrt(np.mean(s[i:i + frame] ** 2)) for i in range(0, max(1, len(s) - frame), frame)])
    if not len(levels) or levels.max() <= 0.003:
        return None
    voiced = levels[levels > .3 * levels.max()]
    gain = 0.12 / (np.sqrt(np.mean(voiced ** 2)) + 1e-9)
    out = []
    for index, (start, end) in enumerate(spans):
        low = start - .02 if index == 0 else max((spans[index - 1][1] + start) / 2, start - .15)
        high = end + .06 if index == len(spans) - 1 else min((end + spans[index + 1][0]) / 2, end + .15)
        piece = s[max(0, int(low * SR)):min(len(s), int(high * SR))] * gain
        if len(piece) < int(.05 * SR) or not np.any(np.abs(piece) > 0.012):
            return None
        edge = min(int(.012 * SR), len(piece) // 2)
        piece[:edge] *= np.linspace(0, 1, edge)
        piece[-edge:] *= np.linspace(1, 0, edge)
        size = np.abs(piece)
        out.append(np.where(size > .7, np.sign(piece) * (.7 + .27 * np.tanh((size - .7) / .27)), piece).astype(np.float32))
    return out


def _mp3(samples):
    import soundfile as sf
    out = io.BytesIO()
    # Constant 40 kbit/s mono: clear for speech, about 5 KB a second.
    sf.write(out, samples, SR, format='MP3', subtype='MPEG_LAYER_III', bitrate_mode='CONSTANT', compression_level=0.8)
    return out.getvalue()


# How many times one line is read before a silent recording stops the lesson.
SILENT_LINE_TRIES = 3


async def voice_lesson(lesson, voice, only=None, cache=None):
    """Record the clips of a checked lesson (all of them, or just the ids in `only`). Fills in each sentence's
    timing and returns {clip id: mp3 bytes}. With a silent voice the lesson is timed for words only and no
    sound is returned. `cache` ({(who, sentence): sound}, and {('passage', who, sentences): pieces} for a clip read
    as one passage) keeps what was recorded, so a rewrite of the same lesson records only what changed."""
    import numpy as np
    clips = {clip_id: clip for clip_id, clip in lesson['clips'].items() if only is None or clip_id in only}
    said = lambda sentence: aloud(sentence['t'])   # "3/7" on the screen is "three sevenths" to the voice (engine/say.py)
    wanted = {(clip['who'], said(sentence)) for clip in clips.values() for sentence in clip['s']}
    # The sentences either side of each line in its clip, the first time it comes, for a voice that reads better with them.
    around = {}
    for clip in clips.values():
        lines = [said(sentence) for sentence in clip['s']]
        for index, text in enumerate(lines):
            around.setdefault((clip['who'], text), (' '.join(lines[max(0, index - 2):index]), lines[index + 1] if index + 1 < len(lines) else ''))
    context = getattr(voice, 'takes_context', False)
    spoken = {}
    # A voice that can read a clip as one passage does so; a clip it cannot (or a voice that cannot) is read line by line.
    passages, by_clip = {}, getattr(voice, 'speak_clip', None)
    if by_clip is not None:
        async def passage(clip_id, clip):
            key = ('passage', clip['who'], tuple(said(sentence) for sentence in clip['s']))
            got = cache.get(key) if cache is not None else None
            if got is None:
                got = await by_clip([said(sentence) for sentence in clip['s']], clip['who'])
                if got is not None and cache is not None:
                    cache[key] = got
            if got is not None and len(got) == len(clip['s']):
                passages[clip_id] = got

        await asyncio.gather(*(passage(clip_id, clip) for clip_id, clip in clips.items()))
        wanted = {(clip['who'], said(sentence)) for clip_id, clip in clips.items() if clip_id not in passages for sentence in clip['s']}

    async def record(who, text):
        if cache is not None and cache.get((who, text)) is not None:
            spoken[(who, text)] = cache[(who, text)]
            return
        # Now and then the speech model sends back a line with no sound in it (about one lesson in twenty had one).
        # Reading that line again nearly always works, so it is read up to three times before the lesson gives up.
        cleaned = None
        for _ in range(SILENT_LINE_TRIES):
            raw = await (voice.speak(text, who, *around[(who, text)]) if context else voice.speak(text, who))
            if raw is None:
                break   # a voice that makes no sound at all: nothing to read again
            cleaned = _clean(raw)
            if cleaned is not None:
                break
        spoken[(who, text)] = cleaned
        if cache is not None and cleaned is not None:
            cache[(who, text)] = cleaned

    await asyncio.gather(*(record(who, text) for who, text in sorted(wanted)))
    if any(value is None for value in spoken.values()):
        if all(value is None for value in spoken.values()) and getattr(voice, 'name', '') == 'silent':
            silent_timing(lesson)
            return {}
        # Says why, with a count only: never a line of the lesson.
        raise VoiceError('voice_unavailable', f'{sum(value is None for value in spoken.values())} spoken line(s) came back silent')
    audio = {}
    for clip_id, clip in clips.items():
        parts, position = [np.zeros(int(.06 * SR), dtype=np.float32)], .06
        for index, sentence in enumerate(clip['s']):
            samples = passages[clip_id][index] if clip_id in passages else spoken[(clip['who'], said(sentence))]
            length = len(samples) / SR
            parts.append(samples)
            sentence['a'], sentence['b'] = round(position, 2), round(position + length, 2)
            position += length
            if index < len(clip['s']) - 1:
                gap = pause_after(sentence['t'])
                position += gap
                parts.append(np.zeros(int(gap * SR), dtype=np.float32))
        clip['d'] = round(position + .15, 2)
        full = np.concatenate(parts + [np.zeros(int(.15 * SR), dtype=np.float32)])
        # How open the mouth is, 25 times a second, as one digit each.
        step = int(.04 * SR)
        levels = np.array([np.sqrt(np.mean(full[i:i + step] ** 2)) for i in range(0, len(full), step)])
        clip['e'] = ''.join(str(int(round(x * 9))) for x in np.clip(levels / (np.percentile(levels, 95) + 1e-6), 0, 1))
        audio[clip_id] = _mp3(full)
    lesson['voiced'] = True
    return audio


def _tokens(text):
    """The words of a line with every number written one way: "forty-seven", "47" and "forty seven" all become 47.
    "one ten" stays two numbers."""
    out, value, base, last = [], None, None, None

    def push():
        nonlocal value, base, last
        if value is not None or base is not None:
            out.append(str((base or 0) + (value or 0)))
        value, base, last = None, None, None

    text = re.sub(r'(?<=\d),(?=\d{3}\b)', '', with_fractions(text).replace('-', ' '))   # "three thirty-fifths" and "3/35" are one number
    text = re.sub(r'(?<![\d.])\.(?=\d)', '0.', text)   # ".5" is 0.5
    # A listener writes "three times one is three" as "3 × 1 = 3" too. "Equals" and "is" are the same word here.
    text = re.sub(r'\bequals?\b|=', ' is ', re.sub(r'[×÷+]', lambda sign: f' {SIGN_WORDS[sign.group()]} ', text))
    for word in re.findall(r"\d+(?:\.\d+)?|[a-z']+|[.,;:!?]", text):
        if word in '.,;:!?':
            push()   # a number never runs on across a full stop or a comma: "forty. One quarter" is 40 and 1, not 41
        elif word[0].isdigit():
            push()
            out.append(word)
        elif word in TENS:
            if last in ('hundred', 'thousand'):
                value = (value or 0) + TENS[word]
            else:
                push()
                value = TENS[word]
            last = 'tens'
        elif word in WORDNUM:
            number = WORDNUM[word]
            if last in ('hundred', 'thousand') or (last == 'tens' and 0 < number < 10):
                value = (value or 0) + number
            else:
                push()
                value = number
            last = 'ones' if number < 10 else 'teen'
        elif word == 'hundred' and last == 'ones':
            value *= 100
            last = 'hundred'
        elif word == 'thousand' and value is not None and base is None:
            base, value, last = value * 1000, None, 'thousand'
        elif word == 'and' and last in ('hundred', 'thousand'):
            continue
        else:
            push()
            out.append(word)
    push()
    return _decimals(_money(out))


def _money(tokens):
    """Write money one way: "one dollar and twenty-five cents" is 1.25, and "125 dollars" is 125, as in "$1.25" and "$125"."""
    out, at = [], 0
    while at < len(tokens):
        token = tokens[at]
        if token.isdigit() and at + 1 < len(tokens) and tokens[at + 1] in ('dollar', 'dollars'):
            cents = at + 3 if at + 2 < len(tokens) and tokens[at + 2] == 'and' else at + 2
            if cents + 1 < len(tokens) and tokens[cents].isdigit() and len(tokens[cents]) <= 2 and tokens[cents + 1] in ('cent', 'cents'):
                out.append(f'{token}.{int(tokens[cents]):02d}')
                at = cents + 2
                continue
            out.append(token)
            at += 2
            continue
        out.append(token)
        at += 1
    return out


def _decimals(tokens):
    """Write every decimal one way, so "three point six zero", "3.60" and "3.6" are the same number, and so are
    "point five" and "0.5". A listener writes digits where a script has words."""
    out, at = [], 0
    while at < len(tokens):
        token = tokens[at]
        whole = token if token.isdigit() else None
        point = at + 1 if whole is not None else at
        if point < len(tokens) and tokens[point] == 'point' and point + 1 < len(tokens) and tokens[point + 1].isdigit() and len(tokens[point + 1]) == 1:
            end = point + 1
            while end < len(tokens) and tokens[end].isdigit() and len(tokens[end]) == 1:
                end += 1
            token, at = (whole or '0') + '.' + ''.join(tokens[point + 1:end]), end - 1
        if re.fullmatch(r'\d+\.\d+', token):
            token = token.rstrip('0').rstrip('.')
        out.append(token)
        at += 1
    return out


def _big_numbers(tokens):
    """Whole numbers of ten and up: the ones a voice is most likely to say as a different number (fifteen, fifty)."""
    return [token for token in tokens if token.isdigit() and int(token) >= 10]


def _rejoin(want, heard):
    """A listener can write words or numbers that were said apart as one: "one ten" comes back as 110, "two fives" as
    25, "take away" as "takeaway". Where a token heard is two or three tokens of the script side by side (all numbers
    or all words), and is not itself in the script, it is split back into them. The other way round too: two words
    heard side by side that the script writes as one ("cannot" heard as "can not") are put back together."""
    joined, wanted = {}, set(want)
    for i, first in enumerate(want):
        kind = str.isdigit if first.isdigit() else str.isalpha if first.isalpha() else None
        if kind is None:
            continue
        text = first
        for j in range(i + 1, min(i + 3, len(want))):
            if not kind(want[j]):
                break
            text += want[j]
            joined.setdefault(text, want[i:j + 1])
    split = []
    for token in heard:
        split.extend(joined[token] if token in joined and token not in wanted else [token])
    out, k = [], 0
    while k < len(split):
        pair = split[k] + split[k + 1] if k + 1 < len(split) else ''
        if pair.isalpha() and pair in wanted and not (split[k] in wanted and split[k + 1] in wanted):
            out.append(pair); k += 2
        else:
            out.append(split[k]); k += 1
    return out


def heard_right(script_text, heard_text):
    """How closely what was heard matches the script, from 0 to 1, word by word. A number counts as the same
    however it is written. A number of ten or more in the script that was not heard makes it 0: a lesson may
    be a little off in its small words, never in its numbers."""
    want = _tokens(script_text)
    heard = _rejoin(want, _tokens(heard_text))
    missing = list(_big_numbers(want))
    # A listener may write "one dollar and twenty-five cents" as "$1.25": the 25 is there, inside a decimal.
    inside = [part for token in heard if re.fullmatch(r'\d+\.\d+', token) for part in token.split('.')]
    for number in _big_numbers(heard) + _big_numbers(inside):
        if number in missing:
            missing.remove(number)
    if missing:
        return 0.0
    return difflib.SequenceMatcher(None, want, heard).ratio()


async def listen_back(lesson, audio, voice, *, threshold=.7):
    """Transcribe every clip and compare it with its script. Returns the clips that do not match:
    [(clip id, score, what was heard)]. An empty list also comes back when the voice cannot listen."""
    async def one(clip_id):
        want = ' '.join(aloud(sentence['t']) for sentence in lesson['clips'][clip_id]['s'])
        if not _tokens(want):
            return None   # no word or number in it: nothing to compare
        heard = await voice.hear(audio[clip_id])
        if heard is None:
            return None
        score = heard_right(want, heard)
        # One or two words leave nothing to compare word by word: a single slip of the ear would fail them.
        limit = threshold if len(_tokens(want)) >= 3 else .34
        return (clip_id, round(score, 2), heard.strip()[:200]) if score < limit else None

    results = await asyncio.gather(*(one(clip_id) for clip_id in audio))
    return [item for item in results if item]
