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
import secrets
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))

from backend.accounts import SecurityContext, Settings
from backend.gap.homework import resume_upload
from backend.lessons import another, library
from backend.lessons.build import LessonResult
from backend.lessons.engine import checks
from backend.lessons.frame import kit_bundle
from backend.lessons.robot import failures, run_robot

from game_play_fixture import SyntheticDecisions

LESSON = Path(__file__).resolve().parents[2] / 'backend' / 'lessons' / 'engine' / 'lessons' / 'area-inside.json'


# "Show me another way" for the last step of the lesson ("How many squares inside?"), written by hand: the way it is written on paper.
ANOTHER = {'facts': ['2 × 4 = 8'], 'parts': [{'steps': [
    {'do': [{'op': 'put', 'id': 'w', 'piece': 'write', 'at': 'full', 'lines': ['2 rows of 4'], 'size': 'big'}]},
    {'say': ['Here is a smaller one.', 'It has 2 rows, with 4 squares in each row.', {'t': 'Write 2 times 4.', 'do': [{'op': 'line', 'id': 'w', 'text': '2 × 4 = 8', 'when': .5}]},
             'That counts every square inside.', 'Now try yours the same way.']}]}]}


def store_another(conn, security, lesson, lesson_id, kid_id):
    """A ready explanation for that step, through the same checks as one a model writes."""
    part, step = next((p, s) for p, one in enumerate(lesson['parts']) for s, item in enumerate(one['steps']) if (item.get('turn') or {}).get('ask') == 'How many squares inside?')
    row = {'id': library.uid(), 'part': part, 'step': step, 'kind': another.kinds_for(lesson, part, step, lesson['skill']['id'])[0]}
    made, problems = another.check(another.prepare(ANOTHER, row), lesson['parts'][part]['steps'][step]['turn'], ['grid'], {})
    assert made, problems
    checks.silent_timing(made)
    now = security.clock.now()
    conn.execute("INSERT INTO lesson_another(id,lesson_id,kid_id,part,step,kind,status,script_json,kit_js,message_token,created_at,updated_at) VALUES (?,?,?,?,?,?,'ready',?,?,?,?,?)",
                 (row['id'], lesson_id, kid_id, part, step, row['kind'], library.encode(made), kit_bundle(made), secrets.token_urlsafe(24), now, now))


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
        store_another(conn, security, lesson, lesson_id, kid_id)

    def no_transcription(_image):
        raise AssertionError('The actual browser upload must already have transcribed the page.')

    result = await resume_upload(security, kid_id, upload_id, extractor=no_transcription, adapter=SyntheticDecisions())
    assert result['state'] == 'completed'
    print(json.dumps({'id': lesson_id, 'title': lesson['title'], 'parts': len(lesson['parts'])}))


if __name__ == '__main__':
    asyncio.run(main())
