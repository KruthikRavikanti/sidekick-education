"""Private durable work for the single-database pilot, separate from request lifetimes.

Jobs contain internal ownership references only. They never persist browser credentials,
provider payloads, worksheet text, or an authentication bypass usable by an API caller.
"""
import asyncio
import contextlib
import os
import secrets
from dataclasses import dataclass

from backend.accounts.security import AccountError
from backend.provider import ExtractionError, extract_with_vision


def _number(name, default, minimum, maximum, *, integer=False):
    try:
        value = int(os.getenv(name, str(default))) if integer else float(os.getenv(name, str(default)))
        if not minimum <= value <= maximum:
            raise ValueError
        return value
    except (ValueError, TypeError):
        raise AccountError('processing_configuration_error', 'Background processing is not configured correctly.', 503) from None


def processing_mode(security):
    default = 'inline' if security.settings.app_env in {'development', 'test'} else 'worker'
    mode = os.getenv('SIDEKICK_PROCESSING_MODE', default).strip().casefold()
    if mode not in {'inline', 'worker'}:
        raise AccountError('processing_configuration_error', 'Background processing is not configured correctly.', 503)
    return mode


def lease_seconds():
    return _number('SIDEKICK_JOB_LEASE_SECONDS', 120, 30, 3600, integer=True)


def max_attempts():
    return _number('SIDEKICK_JOB_MAX_ATTEMPTS', 3, 1, 10, integer=True)


def enqueue_upload(security, kid_id, upload_id, *, expected_session=None, retry=False):
    """Accept one child-owned upload. Duplicate requests share its existing queue row."""
    from backend.gap.homework import _owned_upload
    now = security.clock.now()
    with security.db.transaction() as conn:
        upload = _owned_upload(security, conn, kid_id, upload_id, expected_session)
        profile = conn.execute('SELECT account_id FROM kid_profiles WHERE id=?', (kid_id,)).fetchone()
        if upload['state'] == 'completed' or upload['stage'] == 'deleting':
            return None
        existing = conn.execute('SELECT * FROM processing_jobs WHERE upload_id=?', (upload_id,)).fetchone()
        if existing:
            if retry and existing['status'] in {'failed', 'done'}:
                conn.execute("UPDATE processing_jobs SET status='queued',attempts=0,available_at=?,lease_token=NULL,lease_until=NULL,error_code=NULL,updated_at=? WHERE id=?", (now, now, existing['id']))
            return existing['id']
        job_id = secrets.token_hex(16)
        conn.execute("""INSERT INTO processing_jobs(id,kind,account_id,kid_id,upload_id,available_at,created_at,updated_at)
            VALUES (?,'upload',?,?,?,?,?,?)""", (job_id, profile['account_id'], kid_id, upload_id, now, now, now))
        return job_id


def synchronize_games(security):
    """Import queued builds produced by either the API or CLI; no child data is copied."""
    now = security.clock.now()
    with security.db.transaction() as conn:
        rows = conn.execute("SELECT id FROM game_jobs WHERE status='queued' OR (status='running' AND COALESCE(lease_until,0)<=?)", (now,)).fetchall()
        for row in rows:
            conn.execute("""INSERT OR IGNORE INTO processing_jobs(id,kind,game_job_id,available_at,created_at,updated_at)
                VALUES (?,'game',?,?,?,?)""", (secrets.token_hex(16), row['id'], now, now, now))


def synchronize_uploads(security):
    """Recover a crash between storing an upload and recording its queue entry."""
    now = security.clock.now()
    with security.db.transaction() as conn:
        rows = conn.execute("""SELECT u.id,u.kid_id,k.account_id FROM homework_uploads u
            JOIN kid_profiles k ON k.id=u.kid_id LEFT JOIN processing_jobs j ON j.upload_id=u.id
            WHERE j.id IS NULL AND u.stage!='deleting' AND
            (u.state='pending' OR (u.state='processing' AND COALESCE(u.lease_until,0)<=?))""", (now,)).fetchall()
        for row in rows:
            conn.execute("""INSERT OR IGNORE INTO processing_jobs(id,kind,account_id,kid_id,upload_id,available_at,created_at,updated_at)
                VALUES (?,'upload',?,?,?,?,?,?)""", (secrets.token_hex(16), row['account_id'], row['kid_id'], row['id'], now, now, now))


def claim_next(security):
    """Claim atomically. A renewed lease fences a replaced worker out of every write."""
    now, duration, limit = security.clock.now(), lease_seconds(), max_attempts()
    with security.db.transaction() as conn:
        # A crash after the last allowed claim must reach a terminal state too.
        exhausted = conn.execute("SELECT * FROM processing_jobs WHERE status='running' AND COALESCE(lease_until,0)<=? AND attempts>=?", (now, limit)).fetchall()
        for item in exhausted:
            _set_terminal(conn, item, now, 'retry_exhausted')
        row = conn.execute("""SELECT * FROM processing_jobs WHERE attempts<? AND
            ((status='queued' AND available_at<=?) OR (status='running' AND COALESCE(lease_until,0)<=?))
            ORDER BY available_at,created_at,id LIMIT 1""", (limit, now, now)).fetchone()
        if not row:
            return None
        if row['kind'] == 'upload' and not conn.execute(
                'SELECT 1 FROM kid_profiles WHERE id=? AND account_id=?',
                (row['kid_id'], row['account_id'])).fetchone():
            _set_terminal(conn, row, now, 'ownership_changed')
            return None
        token = secrets.token_hex(24)
        if row['status'] == 'running' and row['kind'] == 'upload':
            # The old worker's queue lease expired. Existing pipeline checkpoints
            # are resumable, and its scoped DB wrapper now rejects further writes.
            conn.execute("UPDATE homework_uploads SET lease_until=? WHERE id=? AND state='processing'", (now - 1, row['upload_id']))
        conn.execute("UPDATE processing_jobs SET status='running',attempts=attempts+1,lease_token=?,lease_until=?,updated_at=? WHERE id=?", (token, now + duration, now, row['id']))
        if row['kind'] == 'game':
            conn.execute("UPDATE game_jobs SET status='running',lease_until=?,updated_at=? WHERE id=? AND status IN ('queued','running')", (now + duration, now, row['game_job_id']))
        return dict(conn.execute('SELECT * FROM processing_jobs WHERE id=?', (row['id'],)).fetchone())


def _set_terminal(conn, job, now, code):
    conn.execute("UPDATE processing_jobs SET status='failed',error_code=?,lease_token=NULL,lease_until=NULL,updated_at=? WHERE id=?", (code, now, job['id']))
    if job['kind'] == 'upload':
        conn.execute("""UPDATE homework_uploads SET state='failed',error_code=?,lease_token=NULL,lease_until=NULL,updated_at=?
            WHERE id=? AND kid_id=? AND state!='completed'
            AND EXISTS(SELECT 1 FROM kid_profiles WHERE id=? AND account_id=?)""",
            (code, now, job['upload_id'], job['kid_id'], job['kid_id'], job['account_id']))
    else:
        from backend.games.library import encode
        conn.execute("UPDATE game_jobs SET status='failed',failure_json=COALESCE(failure_json,?),lease_until=NULL,updated_at=? WHERE id=? AND status!='done'", (encode({'code': code}), now, job['game_job_id']))


class LeaseLost(AccountError):
    def __init__(self):
        super().__init__('processing_lease_lost', 'This job is no longer assigned to this worker.', 409)


def _assert_claim(conn, job):
    current = conn.execute('SELECT status,lease_token FROM processing_jobs WHERE id=?', (job['id'],)).fetchone()
    if not current or current['status'] != 'running' or current['lease_token'] != job['lease_token']:
        raise LeaseLost()


class _LeasedDatabase:
    def __init__(self, database, job):
        self.database, self.job = database, job
        self.path = database.path

    def connect(self):
        # Catalog retrieval uses a short direct connection rather than the
        # transaction helper. Expose it read-only so it cannot bypass fencing.
        connection = self.database.connect()
        try:
            _assert_claim(connection, self.job)
            connection.execute('PRAGMA query_only=ON')
            return connection
        except BaseException:
            connection.close()
            raise

    @contextlib.contextmanager
    def transaction(self):
        with self.database.transaction() as conn:
            _assert_claim(conn, self.job)
            if self.job['kind'] == 'upload' and not conn.execute(
                    'SELECT 1 FROM kid_profiles WHERE id=? AND account_id=?',
                    (self.job['kid_id'], self.job['account_id'])).fetchone():
                raise AccountError('not_found', 'The uploaded work is no longer available.', 404)
            yield conn


@dataclass(frozen=True)
class _WorkerAuthority:
    account_id: str
    kid_id: str
    mode: str = 'parent'


class _OwnedProcessingSecurity:
    """Internal authority for accepted work, rechecked after every provider call.

    This is not a browser session. Switching profiles or closing a browser does
    not discard accepted work. Deleting/moving its owner or reclaiming its lease
    does stop processing, including evidence writes inside the existing pipeline.
    """
    def __init__(self, security, job):
        self.security = security
        self.db = _LeasedDatabase(security.db, job)
        self.authority = _WorkerAuthority(job['account_id'], job['kid_id'])

    def __getattr__(self, name):
        return getattr(self.security, name)

    def assert_active(self, conn, authority, mode=None):
        if authority is not self.authority or not conn.execute(
                'SELECT 1 FROM kid_profiles WHERE id=? AND account_id=?',
                (authority.kid_id, authority.account_id)).fetchone():
            raise AccountError('not_found', 'The uploaded work is no longer available.', 404)
        return {'mode': 'parent', 'active_kid_profile_id': None}


def heartbeat(security, worker_id, *, job=None):
    now = security.clock.now()
    with security.db.transaction() as conn:
        conn.execute('INSERT INTO processing_workers VALUES (?,?,?) ON CONFLICT(id) DO UPDATE SET heartbeat_at=excluded.heartbeat_at', (worker_id, now, now))
        conn.execute('DELETE FROM processing_workers WHERE heartbeat_at<?', (now - 86400,))
        if job:
            _assert_claim(conn, job)
            if job['kind'] == 'upload' and not conn.execute(
                    'SELECT 1 FROM kid_profiles WHERE id=? AND account_id=?',
                    (job['kid_id'], job['account_id'])).fetchone():
                raise AccountError('not_found', 'The uploaded work is no longer available.', 404)
            until = now + lease_seconds()
            conn.execute('UPDATE processing_jobs SET lease_until=?,updated_at=? WHERE id=?', (until, now, job['id']))
            if job['kind'] == 'game':
                conn.execute("UPDATE game_jobs SET lease_until=?,updated_at=? WHERE id=? AND status='running'", (until, now, job['game_job_id']))


def _complete(security, job, error=None, *, transient=False):
    now = security.clock.now()
    with security.db.transaction() as conn:
        _assert_claim(conn, job)
        if error == 'upload_busy':
            # A legacy synchronous reader may still own this exact upload.
            # Waiting for it is not a provider attempt and must not invalidate
            # its lease or exhaust this job's automatic retry allowance.
            conn.execute("UPDATE processing_jobs SET status='queued',attempts=MAX(0,attempts-1),available_at=?,lease_token=NULL,lease_until=NULL,error_code=?,updated_at=? WHERE id=?", (now + 30, error, now, job['id']))
        elif error and transient and job['attempts'] < max_attempts():
            delay = min(600, _number('SIDEKICK_JOB_RETRY_SECONDS', 30, 1, 600) * (2 ** (job['attempts'] - 1)))
            conn.execute("UPDATE processing_jobs SET status='queued',available_at=?,lease_token=NULL,lease_until=NULL,error_code=?,updated_at=? WHERE id=?", (now + delay, error, now, job['id']))
            if job['kind'] == 'game':
                conn.execute("UPDATE game_jobs SET status='queued',lease_until=NULL,updated_at=? WHERE id=? AND status!='done'", (now, job['game_job_id']))
        elif error:
            _set_terminal(conn, job, now, error)
        else:
            conn.execute("UPDATE processing_jobs SET status='done',lease_token=NULL,lease_until=NULL,error_code=NULL,updated_at=? WHERE id=?", (now, job['id']))


_TRANSIENT = {'provider_timeout', 'provider_unavailable', 'processing_failed', 'upload_busy', 'robot_unavailable'}


async def _run_upload(security, job, extractor=None, adapter=None):
    from backend.gap.homework import resume_upload
    from backend.gap.storage import read_bytes
    scoped = _OwnedProcessingSecurity(security, job)
    with scoped.db.transaction() as conn:
        upload = conn.execute('SELECT source,file_ref FROM homework_uploads WHERE id=? AND kid_id=?', (job['upload_id'], job['kid_id'])).fetchone()
        if not upload:
            raise AccountError('not_found', 'The uploaded work is no longer available.', 404)
    if extractor is None:
        if upload['source'] == 'fixture':
            from backend.main import extract_fixture
            original = read_bytes(scoped, upload['file_ref'])
            extractor = lambda _page: extract_fixture(original)
        else:
            extractor = extract_with_vision
    # Fixture mode must never fabricate analysis or invoke the real provider.
    if upload['source'] == 'fixture' and adapter is None:
        adapter = False
    result = await resume_upload(scoped, job['kid_id'], job['upload_id'], extractor=extractor,
                                 adapter=adapter, expected_session=scoped.authority)
    if result['state'] == 'failed':
        return result.get('error', {}).get('code') or 'processing_failed'
    if result['state'] == 'completed':
        from backend.games.after_upload import after_upload
        await after_upload(scoped, job['kid_id'], job['upload_id'], scoped.authority, durable=True)
    return None


async def _run_game(security, job, adapter=None, robot=None):
    from backend.games import jobs
    database = _LeasedDatabase(security.db, job)
    with database.transaction() as conn:
        game_job = conn.execute('SELECT * FROM game_jobs WHERE id=?', (job['game_job_id'],)).fetchone()
        if not game_job or game_job['status'] == 'done':
            return None
    _, failure = await jobs.build_one(database, security.clock, game_job, adapter=adapter, robot=robot)
    return failure.get('code', 'processing_failed') if failure else None


async def run_once(security, *, worker_id=None, extractor=None, adapter=None, game_adapter=None, robot=None):
    """Run at most one accepted job. Optional adapters are explicit test boundaries."""
    worker_id = worker_id or secrets.token_hex(16)
    heartbeat(security, worker_id)
    synchronize_uploads(security)
    synchronize_games(security)
    job = claim_next(security)
    if not job:
        return False
    heartbeat(security, worker_id, job=job)
    stopped = asyncio.Event()

    async def pulse():
        while not stopped.is_set():
            try:
                await asyncio.wait_for(stopped.wait(), timeout=min(15, lease_seconds() / 3))
            except TimeoutError:
                heartbeat(security, worker_id, job=job)

    heartbeat_task = asyncio.create_task(pulse())
    processing_task = None
    try:
        action = _run_upload(security, job, extractor, adapter) if job['kind'] == 'upload' else _run_game(security, job, game_adapter, robot)
        processing_task = asyncio.create_task(action)
        done, _ = await asyncio.wait({processing_task, heartbeat_task}, return_when=asyncio.FIRST_COMPLETED)
        if heartbeat_task in done:
            processing_task.cancel()
            with contextlib.suppress(asyncio.CancelledError, Exception):
                await processing_task
            # A failed heartbeat must not silently keep a long-running provider
            # call alive after ownership/lease has been taken away.
            heartbeat_task.result()
        error = await processing_task
        _complete(security, job, error, transient=error in _TRANSIENT)
    except LeaseLost:
        pass
    except (ExtractionError, AccountError) as exc:
        with contextlib.suppress(LeaseLost):
            _complete(security, job, exc.code, transient=exc.code in _TRANSIENT)
    except Exception:
        with contextlib.suppress(LeaseLost):
            _complete(security, job, 'processing_failed', transient=True)
    finally:
        stopped.set()
        heartbeat_task.cancel()
        with contextlib.suppress(asyncio.CancelledError, Exception):
            await heartbeat_task
        if processing_task is not None and not processing_task.done():
            processing_task.cancel()
            with contextlib.suppress(asyncio.CancelledError, Exception):
                await processing_task
    return True


def status(security):
    now = security.clock.now()
    stale = _number('SIDEKICK_WORKER_STALE_SECONDS', 60, 15, 3600)
    with security.db.transaction() as conn:
        last = conn.execute('SELECT MAX(heartbeat_at) FROM processing_workers').fetchone()[0]
        counts = {row['status']: row['count'] for row in conn.execute('SELECT status,COUNT(*) AS count FROM processing_jobs GROUP BY status')}
        expired = conn.execute("SELECT COUNT(*) FROM processing_jobs WHERE status='running' AND COALESCE(lease_until,0)<=?", (now,)).fetchone()[0]
    return {'mode': processing_mode(security), 'workerReady': last is not None and 0 <= now - last < stale,
            'queued': counts.get('queued', 0), 'running': counts.get('running', 0),
            'failed': counts.get('failed', 0), 'expiredLeases': expired}
