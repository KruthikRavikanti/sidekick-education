"""Settings for guided lessons.

Lessons are an extra beside games: when they are off, or a lesson cannot be built, the child's page works
exactly as before. Nothing here is on unless it is switched on.
"""
import os
from dataclasses import dataclass

from backend import provider
from backend.provider import model_for

PROMPT_VERSION = 'sidekick-lessons-v1'
MAX_REPAIRS = 3     # rewrites after the checks or the robot found a problem
MAX_REWRITES = 1    # rewrites after the second reader's polish notes; polish never drops a lesson
MAX_FIXES = 2       # rewrites after the second reader's must-fix notes (something untrue, a wrong key, or discouraging)
FRESH_STARTS = 1    # times the writer starts again from a blank page once the rewrites above have run out
MAX_ENTRY_ROUNDS = 2   # times the writer may ask to see more kit pieces in full
MAX_PIECE_ROUNDS = 3   # times the piece builder may try again after the new-piece gate sent its piece back


def _flag(name, default):
    return os.getenv(name, 'true' if default else 'false').strip().casefold() in {'1', 'true', 'yes', 'on'}


def _number(name, default, low, high):
    try:
        return min(max(float(os.getenv(name, str(default))), low), high)
    except ValueError:
        return float(default)


@dataclass(frozen=True)
class LessonSettings:
    enabled: bool
    autobuild: bool
    review: bool
    new_pieces: bool
    when_all_right: bool
    when_unanswered: bool
    subjects: frozenset
    model: str
    review_model: str
    timeout: float
    builds_per_day: int
    voice: str
    tts_model: str
    tts_voice: str
    tts_voice_trick: str
    stt_model: str
    eleven_model: str
    eleven_voice: str
    eleven_voice_trick: str

    @classmethod
    def from_env(cls):
        key = os.getenv('VISION_API_KEY', '').strip()
        eleven = os.getenv('ELEVENLABS_API_KEY', '').strip()
        voice = os.getenv('SIDEKICK_LESSON_VOICE', '').strip().casefold() or ('elevenlabs' if eleven else 'openai' if key else 'silent')
        return cls(
            # Off unless switched on. With it off, children see no lesson card and no lesson can be opened.
            enabled=_flag('SIDEKICK_LESSONS_ENABLED', False),
            # Build a lesson in the background after an upload is read. Off means lessons are only built from the command line.
            autobuild=_flag('SIDEKICK_LESSONS_AUTOBUILD', False),
            # A second model call reads the finished lesson before it is shown. Off skips that reader; the checks and the robot still run.
            review=_flag('SIDEKICK_LESSONS_REVIEW', True),
            # When no kit piece can picture the idea, build a new one, test it and add it to the kit (backend/lessons/newpiece.py).
            # Off keeps the old way: the request is kept for people and the page gets no lesson.
            new_pieces=_flag('SIDEKICK_LESSONS_NEW_PIECES', True),
            # A page with no miss to teach from still gets a lesson: one of the problems the child got right, taken one step
            # further (findings.use_right_answers). Off keeps the old way: such a page gets no lesson.
            when_all_right=_flag('SIDEKICK_LESSONS_WHEN_ALL_RIGHT', True),
            # A page with nothing answered that can be read (no miss, no right answer) still gets a lesson: one of its problems
            # worked out with the child from the start (findings.use_unanswered). Off keeps the old way: such a page gets no lesson.
            when_unanswered=_flag('SIDEKICK_LESSONS_WHEN_UNANSWERED', True),
            # Which subjects get lessons. Math answers are re-worked by code; reading answers cannot be, so reading is off until it is asked for.
            subjects=frozenset(item.strip().casefold() for item in os.getenv('SIDEKICK_LESSONS_SUBJECTS', 'math').split(',') if item.strip()),
            # The writer and the second reader, on whichever provider is answering (backend/provider.py names the settings).
            model=model_for('lessons'),
            # The second reader looks at pictures of the lesson, and is a different model from the writer by default,
            # which makes it a truly second opinion.
            review_model=model_for('lessons_review'),
            timeout=_number('LESSONS_TIMEOUT_SECONDS', os.getenv('GAMES_TIMEOUT_SECONDS', '300'), 30, 900),
            builds_per_day=int(_number('SIDEKICK_LESSON_BUILDS_PER_DAY', 5, 0, 1000)),
            # elevenlabs: ElevenLabs reads each line (ELEVENLABS_API_KEY), the default once that key is set. If ElevenLabs
            # cannot read a lesson's first line (a refused key, no credits left, too busy), that lesson is read by OpenAI instead.
            # openai: the speech model on the OpenAI-compatible account (VISION_API_KEY) reads each line, whichever provider
            # answers the other calls: Claude has no speech models. silent: no sound, the words show instead (tests and local work).
            # The listen-back always uses VISION_API_KEY.
            voice=voice if voice in {'elevenlabs', 'openai', 'silent'} else 'silent',
            tts_model=os.getenv('LESSON_TTS_MODEL', '').strip() or 'gpt-4o-mini-tts',
            tts_voice=os.getenv('LESSON_TTS_VOICE', '').strip() or 'marin',
            tts_voice_trick=os.getenv('LESSON_TTS_VOICE_TRICK', '').strip() or 'cedar',
            # The model that listens back to every clip. Empty skips the listen-back.
            stt_model=os.getenv('LESSON_STT_MODEL', 'gpt-transcribe').strip(),
            # The ElevenLabs model and the two voices: Sidekick, and the lime friend who shares a trick (voice ids from
            # ElevenLabs, "Copy voice ID"). Empty keeps the defaults in voice.py.
            eleven_model=os.getenv('LESSON_ELEVEN_MODEL', '').strip(),
            eleven_voice=os.getenv('LESSON_ELEVEN_VOICE', '').strip(),
            eleven_voice_trick=os.getenv('LESSON_ELEVEN_VOICE_TRICK', '').strip(),
        )


def model_configured():
    return provider.model_configured('lessons')
