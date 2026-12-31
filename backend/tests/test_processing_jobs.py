"""Restart recovery, ownership and lease fencing for the persistent worker."""
import asyncio
from concurrent.futures import ThreadPoolExecutor
import json
import sqlite3

import pytest

from backend import processing
from backend.accounts.security import AccountError
from backend.gap.catalog import seed_catalog
from backend.gap.homework import delete_upload, persist_ingest
from backend.provider import ExtractionError
from backend.tests.account_helpers import create_child, mutate, picker, select_child, unlock
from backend.tests.test_gap_homework import FakeAdapter, extraction, image_bytes, session


@pytest.fixture
def pending(kid_client, security_context):
    seed_catalog(security_context.db)
    active = session(security_context)
    data = image_bytes('durable synthetic work')

    async def extractor(_image):
        return extraction()

    upload = asyncio.run(persist_ingest(security_context, active.active_kid_profile_id, data, 'image/png',
                                      extractor=extractor, expected_session=active, defer_processing=True))
    return security_context, active, upload, extractor


def queue(pending):
    security, active, upload, _ = pending
    return processing.enqueue_upload(security, active.active_kid_profile_id, upload['id'], expected_session=active)


def job(security, job_id):
    with security.db.transaction() as conn:
        row = conn.execute('SELECT * FROM processing_jobs WHERE id=?', (job_id,)).fetchone()
        return dict(row) if row else None


def test_mode_defaults_to_worker_outside_local_development(security_context, monkeypatch):
    from dataclasses import replace
    assert processing.processing_mode(security_context) == 'inline'
    security_context.settings = replace(security_context.settings, app_env='production', password_policy='strict',
                                        cookie_secure=True, trusted_origins=('https://www.sidekickedu.com',))
    assert processing.processing_mode(security_context) == 'worker'
    monkeypatch.setenv('SIDEKICK_PROCESSING_MODE', 'unknown')
    with pytest.raises(AccountError, match='processing_configuration_error'):
        processing.processing_mode(security_context)


def test_queue_is_idempotent_and_contains_no_session_credentials(pending):
    security, active, upload, _ = pending
    first = queue(pending)
    assert queue(pending) == first
    row = job(security, first)
    assert row['account_id'] == active.account_id and row['kid_id'] == active.active_kid_profile_id
    assert row['upload_id'] == upload['id'] and row['status'] == 'queued'
    assert active.token_digest not in json.dumps(row)
    assert not {'session_digest', 'session_token', 'code', 'payload'} & set(row)


def test_acceptance_rejects_a_different_child(pending, kid_client):
    security, active, upload, _ = pending
    with pytest.raises(AccountError):
        processing.enqueue_upload(security, 'not-this-child', upload['id'], expected_session=active)


def test_two_claimers_cannot_process_the_same_job(pending):
    security, _, _, _ = pending
    queue(pending)
    with ThreadPoolExecutor(max_workers=2) as pool:
        results = list(pool.map(lambda _: processing.claim_next(security), range(2)))
    assert sum(item is not None for item in results) == 1


def test_lease_expiry_recovers_restart_and_fences_old_writes(pending, clock):
    security, _, upload, _ = pending
    queue(pending)
    original = processing.claim_next(security)
    with security.db.transaction() as conn:
        conn.execute("UPDATE homework_uploads SET state='processing',lease_until=? WHERE id=?", (clock.now() + 600, upload['id']))
    assert processing.claim_next(security) is None
    clock.advance(processing.lease_seconds() + 1)
    replacement = processing.claim_next(security)
    assert replacement['id'] == original['id'] and replacement['lease_token'] != original['lease_token']
    assert replacement['attempts'] == 2
    old_database = processing._LeasedDatabase(security.db, original)
    with pytest.raises(processing.LeaseLost):
        with old_database.transaction():
            pytest.fail('An expired worker must not perform another write.')
    with security.db.transaction() as conn:
        assert conn.execute('SELECT lease_until FROM homework_uploads WHERE id=?', (upload['id'],)).fetchone()[0] < clock.now()


def test_lost_enqueue_is_recovered_and_completed_without_a_browser(pending, kid_client):
    security, active, upload, extractor = pending
    # No queue entry was made: this models a process stopping just after storing bytes.
    assert picker(kid_client).status_code == 200
    assert asyncio.run(processing.run_once(security, worker_id='test-worker', extractor=extractor, adapter=FakeAdapter())) is True
    with security.db.transaction() as conn:
        assert conn.execute('SELECT state FROM homework_uploads WHERE id=?', (upload['id'],)).fetchone()[0] == 'completed'
        queued = conn.execute('SELECT * FROM processing_jobs WHERE upload_id=?', (upload['id'],)).fetchone()
        assert queued['status'] == 'done' and queued['account_id'] == active.account_id
    assert asyncio.run(processing.run_once(security, extractor=extractor, adapter=FakeAdapter())) is False


def test_provider_failure_retries_with_backoff_then_stops_at_budget(pending, clock, monkeypatch):
    security, _, upload, _ = pending
    job_id = queue(pending)
    monkeypatch.setenv('SIDEKICK_JOB_MAX_ATTEMPTS', '2')

    async def unavailable(_image):
        raise ExtractionError('provider_unavailable', 'Provider body must never enter a queue row.', 503)

    assert asyncio.run(processing.run_once(security, extractor=unavailable, adapter=FakeAdapter()))
    row = job(security, job_id)
    assert row['status'] == 'queued' and row['error_code'] == 'provider_unavailable'
    assert row['available_at'] > clock.now() and 'Provider body' not in json.dumps(row)
    assert asyncio.run(processing.run_once(security, extractor=unavailable, adapter=FakeAdapter())) is False
    clock.advance(31)
    assert asyncio.run(processing.run_once(security, extractor=unavailable, adapter=FakeAdapter()))
    assert job(security, job_id)['status'] == 'failed'
    with security.db.transaction() as conn:
        assert conn.execute('SELECT error_code FROM homework_uploads WHERE id=?', (upload['id'],)).fetchone()[0] == 'provider_unavailable'


def test_permanent_failure_needs_explicit_retry(pending):
    security, active, upload, extractor = pending
    job_id = queue(pending)

    async def unreadable(_image):
        raise ExtractionError('unreadable_page', 'Retake this page.', 422)

    asyncio.run(processing.run_once(security, extractor=unreadable, adapter=FakeAdapter()))
    assert job(security, job_id)['status'] == 'failed'
    assert asyncio.run(processing.run_once(security, extractor=extractor, adapter=FakeAdapter())) is False
    assert processing.enqueue_upload(security, active.active_kid_profile_id, upload['id'], expected_session=active, retry=True) == job_id
    assert job(security, job_id)['attempts'] == 0
    asyncio.run(processing.run_once(security, extractor=extractor, adapter=FakeAdapter()))
    assert job(security, job_id)['status'] == 'done'


def test_child_deletion_during_provider_work_cancels_all_following_writes(pending, kid_client):
    security, active, upload, _ = pending
    job_id = queue(pending)

    async def extractor(_image):
        assert picker(kid_client).status_code == 200
        assert unlock(kid_client).status_code == 200
        response = mutate(kid_client, 'DELETE', f'/api/parent/profiles/{active.active_kid_profile_id}')
        assert response.status_code == 200
        return extraction()

    assert asyncio.run(processing.run_once(security, extractor=extractor, adapter=FakeAdapter()))
    assert job(security, job_id) is None
    with security.db.transaction() as conn:
        assert conn.execute('SELECT COUNT(*) FROM homework_uploads WHERE id=?', (upload['id'],)).fetchone()[0] == 0
        assert conn.execute('SELECT COUNT(*) FROM learning_evidence WHERE kid_id=?', (active.active_kid_profile_id,)).fetchone()[0] == 0


def test_heartbeat_health_expires_and_reports_stuck_jobs(pending, clock):
    security, _, _, _ = pending
    queue(pending)
    claimed = processing.claim_next(security)
    processing.heartbeat(security, 'worker-one', job=claimed)
    assert processing.status(security)['workerReady'] is True
    assert processing.status(security)['running'] == 1
    clock.advance(61)
    assert processing.status(security)['workerReady'] is False
    clock.advance(60)
    assert processing.status(security)['expiredLeases'] == 1


def test_exhausted_crashed_job_reaches_terminal_state(pending, clock, monkeypatch):
    security, _, _, _ = pending
    monkeypatch.setenv('SIDEKICK_JOB_MAX_ATTEMPTS', '1')
    job_id = queue(pending)
    processing.claim_next(security)
    clock.advance(processing.lease_seconds() + 1)
    assert processing.claim_next(security) is None
    assert job(security, job_id)['status'] == 'failed'
    assert job(security, job_id)['error_code'] == 'retry_exhausted'


def test_worker_mode_upload_route_queues_without_calling_a_provider(kid_client, security_context, monkeypatch):
    monkeypatch.setenv('SIDEKICK_PROCESSING_MODE', 'worker')

    async def forbidden(_image):
        pytest.fail('An HTTP upload must not wait for a model in worker mode.')

    monkeypatch.setattr('backend.gap.uploads.extract_with_vision', forbidden)
    response = kid_client.post('/api/learning/kid/uploads', files={'file': ('worksheet.png', image_bytes(), 'image/png')})
    assert response.status_code == 200, response.text
    upload = response.json()
    assert upload['state'] == 'pending' and upload['extraction'] is None
    assert 'problems' not in upload
    with security_context.db.transaction() as conn:
        queued = conn.execute('SELECT * FROM processing_jobs WHERE upload_id=?', (upload['id'],)).fetchone()
        assert queued['status'] == 'queued'
    retried = mutate(kid_client, 'POST', f"/api/learning/kid/uploads/{upload['id']}/retry")
    assert retried.status_code == 200
    with security_context.db.transaction() as conn:
        assert conn.execute('SELECT COUNT(*) FROM processing_jobs WHERE upload_id=?', (upload['id'],)).fetchone()[0] == 1


def test_game_queue_is_reconciled_and_processed_by_the_worker(pending, monkeypatch):
    from backend.games import library, jobs
    security, _, _, _ = pending
    # Remove this fixture's pending upload so this iteration selects only the game.
    with security.db.transaction() as conn:
        conn.execute('DELETE FROM homework_uploads')
        game_id = library.enqueue(conn, '3.NF.A.1-2', security.clock.now())
    calls = []

    async def build(db, clock, accepted, adapter=None, robot=None):
        calls.append(accepted['id'])
        with db.transaction() as conn:
            library.close_job(conn, accepted['id'], clock.now(), failure={'code': 'not_verified', 'history': [{'stage': 'review', 'problems': ['Known content error.']}]})
        return None, {'code': 'not_verified'}

    monkeypatch.setattr(jobs, 'build_one', build)
    assert asyncio.run(processing.run_once(security)) is True
    assert calls == [game_id]
    with security.db.transaction() as conn:
        queue_row = conn.execute('SELECT * FROM processing_jobs WHERE game_job_id=?', (game_id,)).fetchone()
        game_row = conn.execute('SELECT * FROM game_jobs WHERE id=?', (game_id,)).fetchone()
        assert queue_row['status'] == 'failed' and queue_row['error_code'] == 'not_verified'
        assert json.loads(game_row['failure_json'])['history'][0]['stage'] == 'review'
    assert asyncio.run(processing.run_once(security)) is False


def test_game_provider_failure_is_retried_without_a_second_game_job(pending, monkeypatch, clock):
    from backend.games import library, jobs
    security, _, _, _ = pending
    with security.db.transaction() as conn:
        conn.execute('DELETE FROM homework_uploads')
        game_id = library.enqueue(conn, '3.NF.A.1-2', clock.now())

    async def unavailable(db, clock, accepted, adapter=None, robot=None):
        with db.transaction() as conn:
            library.close_job(conn, accepted['id'], clock.now(), failure={'code': 'provider_unavailable'})
        return None, {'code': 'provider_unavailable'}

    monkeypatch.setattr(jobs, 'build_one', unavailable)
    asyncio.run(processing.run_once(security))
    with security.db.transaction() as conn:
        assert conn.execute('SELECT status FROM game_jobs WHERE id=?', (game_id,)).fetchone()[0] == 'queued'
        queued = conn.execute('SELECT * FROM processing_jobs WHERE game_job_id=?', (game_id,)).fetchone()
        assert queued['status'] == 'queued' and queued['available_at'] > clock.now()
        assert conn.execute('SELECT COUNT(*) FROM game_jobs').fetchone()[0] == 1


def test_worker_health_command_requires_a_current_heartbeat(pending, monkeypatch, capsys):
    from backend import worker
    security, _, _, _ = pending
    monkeypatch.setattr(worker.SecurityContext, 'from_env', lambda: security)
    monkeypatch.setattr('sys.argv', ['worker', '--health'])
    with pytest.raises(SystemExit) as unhealthy:
        worker.main()
    assert unhealthy.value.code == 1
    processing.heartbeat(security, 'fixture-worker')
    worker.main()
    assert capsys.readouterr().out == ''


def test_fixture_jobs_never_use_the_live_model(kid_client, security_context, monkeypatch):
    from pathlib import Path
    from backend.main import extract_fixture
    active = session(security_context)
    source = Path(__file__).resolve().parents[2] / 'fixtures' / 'pages' / 'math-worksheet.png'
    data = source.read_bytes()
    upload = asyncio.run(persist_ingest(security_context, active.active_kid_profile_id, data, 'image/png',
                                      extractor=lambda _: extract_fixture(data), source='fixture',
                                      expected_session=active, defer_processing=True))
    accepted = processing.enqueue_upload(security_context, active.active_kid_profile_id, upload['id'], expected_session=active)

    def forbidden(*args, **kwargs):
        pytest.fail('Demonstration fixtures must not invoke or invent a live model.')

    monkeypatch.setattr(processing, 'extract_with_vision', forbidden)
    monkeypatch.setattr('backend.gap.homework.VisionAdapter', forbidden)
    assert asyncio.run(processing.run_once(security_context))
    assert job(security_context, accepted)['status'] == 'done'
    with security_context.db.transaction() as conn:
        saved = conn.execute('SELECT * FROM homework_uploads WHERE id=?', (upload['id'],)).fetchone()
        assert saved['stage'] == 'analysis_pending'
        assert json.loads(saved['extraction_json'])['source'] == 'fixture'
        assert conn.execute('SELECT COUNT(*) FROM learning_evidence WHERE kid_id=?', (active.active_kid_profile_id,)).fetchone()[0] == 0


def test_old_worker_cannot_open_a_catalog_write_connection(pending, clock):
    security, _, _, _ = pending
    queue(pending)
    accepted = processing.claim_next(security)
    database = processing._LeasedDatabase(security.db, accepted)
    with database.connect() as conn:
        assert conn.execute('SELECT 1 FROM catalog_subskills LIMIT 1').fetchone()
        with pytest.raises(sqlite3.OperationalError, match='readonly'):
            conn.execute('DELETE FROM catalog_subskills')
    clock.advance(processing.lease_seconds() + 1)
    processing.claim_next(security)
    with pytest.raises(processing.LeaseLost):
        database.connect()


@pytest.mark.asyncio
async def test_cancelling_a_worker_iteration_stops_its_provider_task(pending, clock):
    security, _, _, _ = pending
    job_id = queue(pending)
    started, cancelled = asyncio.Event(), asyncio.Event()

    async def waiting(_image):
        started.set()
        try:
            await asyncio.Event().wait()
        finally:
            cancelled.set()

    iteration = asyncio.create_task(processing.run_once(security, extractor=waiting, adapter=FakeAdapter()))
    await asyncio.wait_for(started.wait(), timeout=5)
    iteration.cancel()
    with pytest.raises(asyncio.CancelledError):
        await iteration
    assert cancelled.is_set()
    # The stopped process leaves its accepted job for recovery after its lease,
    # rather than continuing to run hidden tasks or dropping the work.
    assert job(security, job_id)['status'] == 'running'
    clock.advance(processing.lease_seconds() + 1)
    assert processing.claim_next(security)['id'] == job_id


def test_owner_change_during_a_provider_call_cannot_write_to_another_family(pending):
    security, active, upload, _ = pending
    job_id = queue(pending)

    async def changed_owner(_image):
        # There is no profile-transfer API. Exercise the ownership boundary even
        # if a future administrative migration moves a profile during work.
        with security.db.transaction() as conn:
            conn.execute("INSERT INTO accounts(id,email,password_hash,created_at) VALUES('other-family','other@example.test','not-used',1)")
            conn.execute('UPDATE kid_profiles SET account_id=? WHERE id=?', ('other-family', active.active_kid_profile_id))
        return extraction()

    assert asyncio.run(processing.run_once(security, extractor=changed_owner, adapter=FakeAdapter()))
    assert job(security, job_id)['status'] == 'failed'
    with security.db.transaction() as conn:
        assert conn.execute('SELECT COUNT(*) FROM homework_pages WHERE upload_id=?', (upload['id'],)).fetchone()[0] == 0
        assert conn.execute('SELECT state FROM homework_uploads WHERE id=?', (upload['id'],)).fetchone()[0] == 'processing'


def test_waiting_for_an_existing_reader_does_not_consume_attempts_or_steal_its_lease(pending, clock):
    security, _, upload, _ = pending
    accepted = queue(pending)
    with security.db.transaction() as conn:
        conn.execute("UPDATE homework_uploads SET state='processing',lease_token='existing-reader',lease_until=? WHERE id=?", (clock.now() + 600, upload['id']))

    async def forbidden(_image):
        pytest.fail('A valid existing reader must finish before another model call.')

    assert asyncio.run(processing.run_once(security, extractor=forbidden, adapter=FakeAdapter()))
    row = job(security, accepted)
    assert row['status'] == 'queued' and row['attempts'] == 0 and row['error_code'] == 'upload_busy'
    with security.db.transaction() as conn:
        original = conn.execute('SELECT state,lease_token,lease_until FROM homework_uploads WHERE id=?', (upload['id'],)).fetchone()
        assert original['state'] == 'processing' and original['lease_token'] == 'existing-reader'
        assert original['lease_until'] == clock.now() + 600


def test_real_game_pipeline_still_waits_for_human_approval_in_worker_mode(pending):
    from backend.games import library
    from backend.tests.test_games import FakeAdapter as GameAdapter, PASSING, draft
    security, _, _, _ = pending
    with security.db.transaction() as conn:
        conn.execute('DELETE FROM homework_uploads')
        game_id = library.enqueue(conn, '3.NF.A.1-2', security.clock.now())
    writer = GameAdapter([draft()])
    assert asyncio.run(processing.run_once(security, game_adapter=writer, robot=lambda code, css: PASSING))
    with security.db.transaction() as conn:
        queued = conn.execute('SELECT status FROM processing_jobs WHERE game_job_id=?', (game_id,)).fetchone()
        generated = conn.execute('SELECT status,origin FROM game_versions').fetchone()
        assert queued['status'] == 'done'
        assert generated['status'] == 'verified' and generated['origin'] == 'model_generated'
        assert library.playable(conn, '3.NF.A.1-2', require_approval=True) is None


def test_a_superseded_game_writer_cannot_save_a_version(pending, clock):
    from backend.games import library
    from backend.tests.test_games import FakeAdapter as GameAdapter, PASSING, draft, review
    security, _, _, _ = pending
    with security.db.transaction() as conn:
        conn.execute('DELETE FROM homework_uploads')
        game_id = library.enqueue(conn, '3.NF.A.1-2', clock.now())

    class ReplacedWriter(GameAdapter):
        async def review(self, *args):
            clock.advance(processing.lease_seconds() + 1)
            assert processing.claim_next(security)['game_job_id'] == game_id
            return review()

    assert asyncio.run(processing.run_once(security, game_adapter=ReplacedWriter([draft()]), robot=lambda code, css: PASSING))
    with security.db.transaction() as conn:
        assert conn.execute('SELECT COUNT(*) FROM game_versions').fetchone()[0] == 0
        queued = conn.execute('SELECT status,attempts FROM processing_jobs WHERE game_job_id=?', (game_id,)).fetchone()
        assert queued['status'] == 'running' and queued['attempts'] == 2


def seen(security, active, upload):
    """What the family's list says about one upload, which is the same as its own page says."""
    from backend.gap.homework import list_uploads, upload_view
    row = next(item for item in list_uploads(security, active.active_kid_profile_id, active)['uploads'] if item['id'] == upload['id'])
    page = upload_view(security, active.active_kid_profile_id, upload['id'], expected_session=active)
    assert row['working'] == page['working'] and row['error'] == page['error']
    return row


def test_a_family_reads_what_happened_and_is_not_asked_to_fix_our_side(pending, clock, monkeypatch):
    monkeypatch.setenv('SIDEKICK_JOB_MAX_ATTEMPTS', '2')
    security, active, upload, _ = pending
    queue(pending)
    assert seen(security, active, upload)['working'] is True

    async def down(_image):
        raise ExtractionError('provider_unavailable', 'Provider body must never reach a family.', 503)

    async def blurry(_image):
        raise ExtractionError('unreadable_page', 'internal', 422)

    asyncio.run(processing.run_once(security, extractor=down, adapter=FakeAdapter()))
    row = seen(security, active, upload)
    # Another try is on its way, so there is nothing for the parent to do and the page keeps looking.
    assert row['working'] is True and row['error']['canRetry'] is False and 'you don’t need to do anything' in row['error']['message']
    clock.advance(3600)
    asyncio.run(processing.run_once(security, extractor=down, adapter=FakeAdapter()))
    row = seen(security, active, upload)
    assert row['working'] is False and row['error']['canRetry'] is True and 'on our end' in row['error']['message'] and 'Provider body' not in row['error']['message']
    processing.enqueue_upload(security, active.active_kid_profile_id, upload['id'], expected_session=active, retry=True)
    assert seen(security, active, upload)['working'] is True
    asyncio.run(processing.run_once(security, extractor=blurry, adapter=FakeAdapter()))
    row = seen(security, active, upload)
    # The same blurry photo would only be blurry again.
    assert row['working'] is False and row['error']['canRetry'] is False and 'Take a new photo in bright light' in row['error']['message']


def test_every_code_an_upload_can_stop_with_has_words_for_a_family():
    from backend.gap.upload_status import upload_status
    codes = ['unreadable_page', 'invalid_image', 'empty_file', 'invalid_pdf', 'pdf_timeout', 'encrypted_pdf', 'pdf_page_limit', 'pdf_pixel_limit', 'file_too_large',
             'unsupported_file', 'file_not_found', 'invalid_extraction', 'daily_usage_limit', 'provider_timeout', 'provider_unavailable', 'provider_not_configured',
             'configuration_error', 'processing_failed', 'retry_exhausted', 'something_new', None]
    said = {}
    for code in codes:
        for read in (None, '{}'):
            told = upload_status({'state': 'failed', 'stage': 'extraction', 'source': 'live', 'error_code': code, 'extraction_json': read})
            words = told['error']['message']
            assert told['working'] is False and words.endswith('.') and not any(bad in words.lower() for bad in ('error', 'failed', 'invalid', 'worksheet', '_', '{'))
            said[code, read] = words
    assert said['unreadable_page', None] != said['provider_unavailable', None] != said['invalid_image', None]
    assert said['provider_unavailable', '{}'].startswith('We read this page')


def test_a_phone_that_lost_its_connection_finds_the_page_it_sent(kid_client, security_context, monkeypatch):
    monkeypatch.setenv('SIDEKICK_PROCESSING_MODE', 'worker')
    seed_catalog(security_context.db)
    sent = mutate(kid_client, 'POST', '/api/learning/kid/uploads', files={'file': ('page.png', image_bytes('sent once'), 'image/png')}, headers={'Idempotency-Key': 'phone-key'})
    assert sent.status_code == 200, sent.text
    found = kid_client.get('/api/learning/kid/uploads/sent/phone-key').json()
    assert found['id'] == sent.json()['id'] and found['working'] is True and 'problems' not in found
    missing = kid_client.get('/api/learning/kid/uploads/sent/never-arrived')
    assert missing.status_code == 404 and missing.json()['error']['message'] == 'That page has not arrived yet.'

    async def down(_image):
        raise ExtractionError('provider_not_configured', 'internal', 503)

    asyncio.run(processing.run_once(security_context, extractor=down, adapter=FakeAdapter()))
    assert kid_client.get('/api/learning/kid/uploads/sent/phone-key').json()['error']['canRetry'] is True
    # Tapping Read my work on the same page again is another try.
    again = mutate(kid_client, 'POST', '/api/learning/kid/uploads', files={'file': ('page.png', image_bytes('sent once'), 'image/png')}, headers={'Idempotency-Key': 'second-tap'}).json()
    assert again['id'] == found['id'] and again['working'] is True
