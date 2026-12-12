"""Finish reading a test page and store a lesson for it, inside Playwright's private test database only.

The browser performs the real upload, authentication and session requests. This replaces only the
model: the page's skill decision is the same synthetic one the game tests use, and the lesson is one
of the hand-written test lessons shipped in backend/lessons/engine/lessons (its words are a stand-in:
it is about a different problem than the test page). It still goes through the real checker and the
real robot before it is stored, the way a written lesson does. No test endpoint, no production bypass.

Usage: lesson_fixture.py <database-url> <kid-id> <upload-id>
"""
import asyncio
import json
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))

from backend.accounts import SecurityContext, Settings
from backend.gap.homework import resume_upload
from backend.lessons import library
from backend.lessons.build import LessonResult
from backend.lessons.engine import checks
from backend.lessons.frame import kit_bundle
from backend.lessons.robot import failures, run_robot

from game_play_fixture import SyntheticDecisions

LESSON = Path(__file__).resolve().parents[2] / 'backend' / 'lessons' / 'engine' / 'lessons' / 'area-inside.json'


async def main():
    if len(sys.argv) != 4:
        raise RuntimeError('Provide a test database, child and upload.')
    database_url, kid_id, upload_id = sys.argv[1:4]
    database_path = Path(database_url.removeprefix('sqlite:///'))
    if (not database_url.startswith('sqlite:///') or not database_path.is_absolute()
            or not database_path.name.startswith('sidekick-e2e-') or not database_path.is_file()
            or database_path.is_symlink() or database_path.resolve().parent != Path(tempfile.gettempdir()).resolve()):
        raise RuntimeError('Only an existing isolated browser-test database is allowed.')
    security = SecurityContext(Settings(database_url=database_url, app_env='test', password_policy='dev',
                                       cookie_secure=False, trusted_origins=('http://localhost:3000',)))

    source = json.loads(LESSON.read_text(encoding='utf-8'))
    source.pop('kid', None)
    source['source']['title'] = 'Area practice'
    lesson = checks.normalise(source)
    errors, _ = checks.validate(lesson)
    assert errors == [], errors
    checks.silent_timing(lesson)
    bundle = kit_bundle(lesson)
    report = run_robot(lesson, bundle)
    assert report['passed'], failures(report)
    # The lesson is stored before the reading is finished, so the open page never sees a finished upload with no lesson
    # and stops looking. (In the app that moment is covered by the build being queued.)
    with security.db.transaction() as conn:
        built = LessonResult(outcome='built', lesson=lesson, bundle=bundle, report=report, voice='silent',
                             brief={'item': {'ref': 'stand-in'}, 'skill': {'subskill_id': source['skill']['id']}})
        lesson_id = library.save_lesson(conn, security.clock.now(), kid_id, upload_id, built, lesson_id=library.uid(), model='explicit-synthetic-lesson-test')

    def no_transcription(_image):
        raise AssertionError('The actual browser upload must already have transcribed the page.')

    result = await resume_upload(security, kid_id, upload_id, extractor=no_transcription, adapter=SyntheticDecisions())
    assert result['state'] == 'completed'
    print(json.dumps({'id': lesson_id, 'title': lesson['title'], 'parts': len(lesson['parts'])}))


if __name__ == '__main__':
    asyncio.run(main())
