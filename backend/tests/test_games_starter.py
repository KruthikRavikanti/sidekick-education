"""A fixed welcome game is separate from the upload's independently built lesson."""
import asyncio
import json

import pytest

from backend import main, processing
from backend.games import jobs, library, service
from backend.games.after_upload import after_upload
from backend.tests.account_helpers import create_child, mutate, picker, select_child, unlock
from backend.tests.test_gap_homework import FakeAdapter as GapAdapter, extraction, image_bytes, session
from backend.tests.test_games import FROG, PASSING, draft, family, games_on, key, review, store, upload  # noqa: F401
from backend.tests.test_games_practice import finish
from backend.tests.test_processing_jobs import pending  # noqa: F401


def read_upload(security, child, *, state='processing', source='live', skill='L.3.1-1'):
    upload_id = upload(security, child, skill)
    with security.db.transaction() as conn:
        conn.execute('UPDATE homework_uploads SET extraction_json=?,source=?,state=?,stage=? WHERE id=?',
                     (json.dumps(extraction().model_dump()), source, state, 'completed' if state == 'completed' else 'analysis', upload_id))
    return upload_id


def starter(client, upload_id):
    return client.get('/api/games/kid/starter', params={'uploadId': upload_id})


def start(client, upload_id, request_key=None, **extra):
    return mutate(client, 'POST', '/api/games/kid/starter/start',
                  json=dict(uploadId=upload_id, idempotencyKey=request_key or key(), **extra))


def writer_on(monkeypatch):
    monkeypatch.setenv('SIDEKICK_GAMES_ENABLED', 'true')
    monkeypatch.setenv('SIDEKICK_GAMES_AUTOGENERATE', 'true')
    monkeypatch.setenv('SIDEKICK_GAMES_NEW_EVERY_UPLOAD', 'true')
    monkeypatch.setenv('VISION_API_KEY', 'synthetic-key-never-sent')
    monkeypatch.setenv('VISION_MODEL', 'synthetic-model')


def test_starter_is_ready_before_unrelated_work_finishes_and_records_its_own_skill(family, security_context, games_on):
    child, client = family
    upload_id = read_upload(security_context, child)
    version = store(security_context, status='approved')
    view = starter(client, upload_id).json()
    assert view['state'] == 'ready' and view['game']['id'] == version
    assert view['targetSkill']['id'] == '3.NF.A.1-2'
    assert view['canRequest'] is False and view['forHomework'] is False
    assert client.get('/api/games/kid/suggestion', params={'uploadId': upload_id}).json()['reason'] == 'analysis_pending'
    run = start(client, upload_id).json()
    assert run['uploadId'] == upload_id and run['targetSkill']['id'] == '3.NF.A.1-2'
    assert starter(client, upload_id).json()['runId'] == run['id']
    assert client.get(f"/api/games/kid/runs/{run['id']}/frame").status_code == 200
    finish(client, run)
    assert picker(client).status_code == 200
    assert unlock(client).status_code == 200
    history = client.get(f"/api/games/parent/{child['id']}/history").json()['runs']
    assert history[0]['status'] == 'completed' and history[0]['targetSkill']['id'] == '3.NF.A.1-2'
    with security_context.db.transaction() as conn:
        assert conn.execute('SELECT COUNT(*) FROM learning_evidence WHERE kid_id=? AND subskill_id=?',
                            (child['id'], '3.NF.A.1-2')).fetchone()[0] == 0


def test_starter_retries_and_resumes_only_this_upload_with_separate_keys(family, security_context, games_on):
    child, client = family
    first_upload = read_upload(security_context, child)
    second_upload = read_upload(security_context, child)
    store(security_context, status='approved')
    request_key = key()
    first = start(client, first_upload, request_key).json()
    assert start(client, first_upload, request_key).json() == first
    assert start(client, first_upload).json() == first
    assert start(client, second_upload, request_key).status_code == 409
    second = start(client, second_upload).json()
    assert second['id'] != first['id'] and second['uploadId'] == second_upload
    # The ordinary start endpoint cannot retrieve a starter through a shared key.
    assert mutate(client, 'POST', '/api/games/kid/start', json={
        'uploadId': first_upload, 'idempotencyKey': request_key,
    }).status_code == 409
    with security_context.db.transaction() as conn:
        assert conn.execute('SELECT request_key FROM game_start_requests WHERE request_key=?', ('starter:' + request_key,)).fetchone()


@pytest.mark.parametrize('flag', ['SIDEKICK_GAMES_ENABLED', 'SIDEKICK_GAMES_PREMADE'])
def test_starter_respects_game_and_premade_flags(family, security_context, games_on, monkeypatch, flag):
    child, client = family
    upload_id = read_upload(security_context, child)
    store(security_context, status='approved')
    monkeypatch.setenv(flag, 'false')
    assert starter(client, upload_id).json()['state'] == 'off'
    assert start(client, upload_id).status_code == 409


@pytest.mark.parametrize('variant', ['missing', 'verified', 'retired', 'generated', 'different_source'])
def test_starter_never_bypasses_verification_or_substitutes_another_game(family, security_context, games_on, variant):
    child, client = family
    upload_id = read_upload(security_context, child)
    if variant != 'missing':
        store(security_context, status='retired' if variant == 'retired' else 'verified' if variant == 'verified' else 'approved',
              origin='model_generated' if variant == 'generated' else 'seed_example',
              code=FROG + '\n// Different game with the same title' if variant == 'different_source' else FROG)
    assert starter(client, upload_id).json()['reason'] == 'starter_unavailable'
    assert start(client, upload_id).status_code == 409


def test_starter_waits_for_extraction_but_not_grading_and_accepts_high_school_profile(family, security_context, games_on):
    child, client = family
    upload_id = read_upload(security_context, child)
    store(security_context, status='approved')
    with security_context.db.transaction() as conn:
        conn.execute("UPDATE kid_profiles SET grade='12' WHERE id=?", (child['id'],))
        conn.execute('UPDATE homework_uploads SET extraction_json=NULL WHERE id=?', (upload_id,))
    assert starter(client, upload_id).json()['reason'] == 'upload_pending'
    assert start(client, upload_id).status_code == 409
    with security_context.db.transaction() as conn:
        conn.execute('UPDATE homework_uploads SET extraction_json=? WHERE id=?', (json.dumps(extraction().model_dump()), upload_id))
    assert start(client, upload_id).status_code == 200


def test_starter_authentication_csrf_ownership_and_strict_requests(family, security_context, games_on, client_factory):
    child, client = family
    upload_id = read_upload(security_context, child)
    store(security_context, status='approved')
    assert starter(client_factory(), upload_id).status_code == 401
    assert client.post('/api/games/kid/starter/start', json={'uploadId': upload_id, 'idempotencyKey': key()}).status_code == 403
    assert start(client, upload_id, versionId='arbitrary').status_code == 400
    assert start(client, upload_id, 'starter:forged-key').status_code == 400
    assert starter(client, 'foreign-upload').status_code == 404
    assert start(client, 'foreign-upload').status_code == 404
    assert picker(client).status_code == 200
    assert starter(client, upload_id).status_code == 403
    assert unlock(client).status_code == 200
    assert starter(client, upload_id).status_code == 403
    sibling = create_child(client, name='Sibling').json()
    assert select_child(client, sibling['id']).status_code == 200
    assert starter(client, upload_id).status_code == 404
    assert start(client, upload_id).status_code == 404


def test_retiring_the_starter_blocks_even_an_idempotent_retry(family, security_context, games_on):
    child, client = family
    upload_id = read_upload(security_context, child)
    version = store(security_context, status='approved')
    request_key = key()
    assert start(client, upload_id, request_key).status_code == 200
    with security_context.db.transaction() as conn:
        conn.execute("UPDATE game_versions SET status='retired' WHERE id=?", (version,))
    assert start(client, upload_id, request_key).status_code == 409


def test_after_upload_queues_a_new_game_even_with_premade_ready_and_deduplicates(family, security_context, games_on, monkeypatch):
    child, _ = family
    writer_on(monkeypatch)
    upload_id = read_upload(security_context, child, state='completed', skill='3.NF.A.1-2')
    store(security_context, status='approved')
    security_context.clock.advance(2)
    with security_context.db.transaction() as conn:
        conn.execute('INSERT INTO homework_upload_requests VALUES (?,?,?,?,?)', (child['id'], key(), upload_id, key(), security_context.clock.now()))
    drains = []
    async def drain(*args): drains.append(args); return 0
    monkeypatch.setattr(jobs, 'drain', drain)
    active = session(security_context)
    first = asyncio.run(after_upload(security_context, child['id'], upload_id, active))
    assert first == {'queued': True, 'state': 'building'}
    assert asyncio.run(after_upload(security_context, child['id'], upload_id, active)) == {'queued': False, 'state': 'building'}
    assert len(drains) == 1
    with security_context.db.transaction() as conn:
        assert conn.execute('SELECT COUNT(*) FROM game_jobs').fetchone()[0] == 1
        assert conn.execute('SELECT COUNT(*) FROM game_versions').fetchone()[0] == 1


@pytest.mark.parametrize('case', ['fixture', 'writer_off', 'provider_unset', 'analysis_pending'])
def test_after_upload_skips_non_live_or_unready_work(family, security_context, games_on, monkeypatch, case):
    child, _ = family
    writer_on(monkeypatch)
    upload_id = read_upload(security_context, child, state='processing' if case == 'analysis_pending' else 'completed', source='fixture' if case == 'fixture' else 'live')
    if case == 'writer_off': monkeypatch.setenv('SIDEKICK_GAMES_NEW_EVERY_UPLOAD', 'false')
    if case == 'provider_unset': monkeypatch.setenv('VISION_API_KEY', '')
    asyncio.run(after_upload(security_context, child['id'], upload_id, session(security_context)))
    with security_context.db.transaction() as conn:
        assert conn.execute('SELECT COUNT(*) FROM game_jobs').fetchone()[0] == 0


def test_game_queue_failure_does_not_change_completed_work(family, security_context, games_on, monkeypatch, caplog):
    child, _ = family
    writer_on(monkeypatch)
    upload_id = read_upload(security_context, child, state='completed')
    def unavailable(*args): raise RuntimeError('private provider payload')
    monkeypatch.setattr(service, 'request_build', unavailable)
    assert asyncio.run(after_upload(security_context, child['id'], upload_id, session(security_context)))['state'] == 'unavailable'
    with security_context.db.transaction() as conn:
        assert conn.execute('SELECT state FROM homework_uploads WHERE id=?', (upload_id,)).fetchone()[0] == 'completed'
    assert 'private provider payload' not in caplog.text


def test_normal_extract_autoqueues_without_a_suggestion_or_request_call(kid_client, security_context, monkeypatch):
    from backend.gap.catalog import seed_catalog
    seed_catalog(security_context.db)
    writer_on(monkeypatch)
    monkeypatch.setenv('SIDEKICK_FIXTURE_MODE', 'false')
    monkeypatch.setattr(main, 'extract_with_vision', lambda _image: extraction())
    monkeypatch.setitem(main.app.state._state, 'gap_adapter', GapAdapter())
    drains = []
    async def drain(*args): drains.append(args); return 0
    monkeypatch.setattr(jobs, 'drain', drain)
    response = kid_client.post('/api/extract', files={'file': ('work.png', image_bytes(), 'image/png')})
    assert response.status_code == 200, response.text
    upload_id = response.headers['x-sidekick-upload-id']
    with security_context.db.transaction() as conn:
        assert conn.execute('SELECT state FROM homework_uploads WHERE id=?', (upload_id,)).fetchone()[0] == 'completed'
        assert conn.execute('SELECT COUNT(*) FROM game_jobs').fetchone()[0] == 1
    assert len(drains) == 1


def test_completed_same_page_reupload_still_queues_its_own_new_game(kid_client, security_context, monkeypatch):
    from backend.gap.catalog import get_subskill, seed_catalog
    seed_catalog(security_context.db)
    writer_on(monkeypatch)
    monkeypatch.setenv('SIDEKICK_FIXTURE_MODE', 'false')
    monkeypatch.setattr(main, 'extract_with_vision', lambda _image: extraction())
    monkeypatch.setitem(main.app.state._state, 'gap_adapter', GapAdapter())
    drains = []
    async def drain(*args): drains.append(args); return 0
    monkeypatch.setattr(jobs, 'drain', drain)
    data = image_bytes('same page sent again')
    first = kid_client.post('/api/extract', files={'file': ('work.png', data, 'image/png')})
    assert first.status_code == 200
    security_context.clock.advance(1)
    with security_context.db.transaction() as conn:
        job = conn.execute('SELECT * FROM game_jobs').fetchone()
        version, _ = library.save_version(conn, security_context.clock.now(), get_subskill(conn, job['subskill_id']),
            title='New game for this page', emoji='🐸', premise='Build a bridge to the berry.', idea='Planks are unit fractions.',
            code=FROG + '\n// A synthetic generated game', css='', report=PASSING, review=None,
            origin='model_generated', model='synthetic', status='approved')
        library.close_job(conn, job['id'], security_context.clock.now(), version_id=version)
    security_context.clock.advance(2)
    second = kid_client.post('/api/extract', files={'file': ('work.png', data, 'image/png')})
    assert second.status_code == 200
    assert first.headers['x-sidekick-upload-id'] == second.headers['x-sidekick-upload-id']
    with security_context.db.transaction() as conn:
        assert conn.execute('SELECT COUNT(*) FROM game_jobs').fetchone()[0] == 2
        assert conn.execute("SELECT COUNT(*) FROM game_jobs WHERE status='queued'").fetchone()[0] == 1
    assert len(drains) == 2


def test_worker_queues_the_new_game_after_browser_has_left(pending, kid_client, monkeypatch):
    writer_on(monkeypatch)
    monkeypatch.setenv('SIDEKICK_PROCESSING_MODE', 'worker')
    security, active, uploaded, extractor = pending
    assert picker(kid_client).status_code == 200
    assert asyncio.run(processing.run_once(security, extractor=extractor, adapter=GapAdapter()))
    with security.db.transaction() as conn:
        assert conn.execute('SELECT state FROM homework_uploads WHERE id=?', (uploaded['id'],)).fetchone()[0] == 'completed'
        assert conn.execute("SELECT COUNT(*) FROM game_jobs WHERE status='queued'").fetchone()[0] == 1
        assert conn.execute("SELECT COUNT(*) FROM processing_jobs WHERE kind='game' AND status='queued'").fetchone()[0] == 1
