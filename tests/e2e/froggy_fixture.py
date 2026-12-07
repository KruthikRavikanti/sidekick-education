"""Controlled starter/game completion for the isolated Playwright database.

The upload, starter start, player, completion, and parent history use real APIs.
Only provider decisions and the finished model output are explicit stand-ins.
This script cannot operate on an application database.
"""
import asyncio
import json
import sys
import tempfile
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))

from backend.accounts import SecurityContext, Settings
from backend.games import library, prompts
from backend.gap.catalog import get_subskill
from backend.gap.homework import resume_upload
from game_play_fixture import REPORT, SyntheticDecisions


async def main():
    if len(sys.argv) not in {4, 5}:
        raise RuntimeError('Provide a test database, child, and seed or complete, plus an upload for complete.')
    database_url, kid_id, action = sys.argv[1:4]
    database = Path(database_url.removeprefix('sqlite:///'))
    if (not database_url.startswith('sqlite:///') or not database.is_absolute()
            or not database.name.startswith('sidekick-e2e-') or not database.is_file()
            or database.is_symlink() or database.resolve().parent != Path(tempfile.gettempdir()).resolve()):
        raise RuntimeError('Only an existing isolated browser-test database is allowed.')
    security = SecurityContext(Settings(database_url=database_url, app_env='test', password_policy='dev',
                                       cookie_secure=False, trusted_origins=('http://localhost:3000',)))
    with security.db.transaction() as conn:
        assert conn.execute('SELECT 1 FROM kid_profiles WHERE id=?', (kid_id,)).fetchone()
    if action == 'seed' and len(sys.argv) == 4:
        results = library.seed_examples(security.db, time.time(), robot=lambda code, css: REPORT,
                                        only=['froggys-bridge'], approve=True)
        assert len(results) == 1 and results[0]['result'] in {'added', 'unchanged'}
        print(json.dumps({'title': "Froggy's Bridge", 'skill': '3.NF.A.1-2'}))
        return
    if action != 'complete' or len(sys.argv) != 5:
        raise RuntimeError('Use seed or complete with an upload.')
    upload_id = sys.argv[4]
    with security.db.transaction() as conn:
        upload = conn.execute('SELECT extraction_json,source FROM homework_uploads WHERE id=? AND kid_id=?',
                              (upload_id, kid_id)).fetchone()
        assert upload and upload['extraction_json'] and upload['source'] == 'fixture'
        assert json.loads(upload['extraction_json'])['problems'][0]['question']['text'] == 'One mouse, two ___.'

    def no_transcription(_image):
        raise AssertionError('The browser upload already transcribed this page.')

    result = await resume_upload(security, kid_id, upload_id, extractor=no_transcription, adapter=SyntheticDecisions())
    assert result['state'] == 'completed'
    # Explicit synthetic model output uses a proven playable mechanic. The backend
    # tests exercise server-side dispatch/quotas; this fixture keeps browsers offline.
    game = next(item for item in prompts.load_examples() if item['slug'] == 'twin-ray-zoo')
    title = 'Word Lanterns'
    code = game['code'].replace(game['title'], title) + '\n// synthetic upload ' + upload_id
    with security.db.transaction() as conn:
        skill = get_subskill(conn, game['subskillId'])
        version_id, _ = library.save_version(conn, time.time(), skill, title=title, emoji='🏮',
            premise='Build the plural words to light the animal lanterns.', idea=game['idea'], code=code,
            css=game['css'], report=REPORT, review=None, origin='model_generated',
            model='explicit-synthetic-generated-game', status='approved')
    print(json.dumps({'id': version_id, 'title': title, 'skill': game['subskillId']}))


if __name__ == '__main__':
    asyncio.run(main())
