"""Transactional family allowances. Counts work, not provider-specific dollar spend."""
import contextvars
import functools
import json
import os
from dataclasses import dataclass

from backend.accounts.security import AccountError

_family = contextvars.ContextVar('sidekick_family_usage', default=None)


@dataclass(frozen=True)
class Limits:
    uploads: int
    model_calls: int
    game_builds: int
    storage_bytes: int
    pending: int

    @classmethod
    def from_env(cls, security):
        local = security.settings.app_env in {'development', 'test'}

        def setting(name, default, maximum):
            try:
                value = int(os.getenv(name, str(0 if local else default)))
                if not (0 if local else 1) <= value <= maximum:
                    raise ValueError
                return value
            except ValueError:
                raise AccountError('usage_configuration_error', 'Sidekick can’t read work right now. Please try again in a little while.', 503) from None

        return cls(setting('SIDEKICK_UPLOADS_PER_DAY', 20, 10000),
                   setting('SIDEKICK_MODEL_CALLS_PER_DAY', 300, 100000),
                   setting('SIDEKICK_GAME_BUILDS_PER_DAY', 5, 1000),
                   setting('SIDEKICK_STORAGE_MB_PER_FAMILY', 250, 100000) * 1024 * 1024,
                   setting('SIDEKICK_PENDING_UPLOADS_PER_FAMILY', 3, 1000))


def _day(security):
    from backend.gap.config import CONFIG
    return CONFIG.date(security.clock.now())


def allows(connection, security, account_id, kind, limit):
    """Whether one more of `kind` fits in today's allowance, without using any of it."""
    if not limit:
        return True
    row = connection.execute('SELECT amount FROM family_daily_usage WHERE account_id=? AND day=? AND kind=?',
                             (account_id, _day(security), kind)).fetchone()
    return not row or row[0] < limit


def consume(connection, security, account_id, kind, limit):
    if not limit:
        return
    day = _day(security)
    row = connection.execute('SELECT amount FROM family_daily_usage WHERE account_id=? AND day=? AND kind=?',
                             (account_id, day, kind)).fetchone()
    if row and row[0] >= limit:
        raise AccountError('daily_usage_limit', 'Your family has reached today’s processing limit. Please try again tomorrow.', 429)
    connection.execute('INSERT INTO family_daily_usage VALUES (?,?,?,1) ON CONFLICT(account_id,day,kind) DO UPDATE SET amount=amount+1',
                       (account_id, day, kind))
    connection.execute('DELETE FROM family_daily_usage WHERE day < date(?, ?)', (day, '-35 days'))


def check_upload(connection, security, account_id, added_bytes=0, *, reserve=False):
    limits = Limits.from_env(security)
    if limits.uploads:
        count = connection.execute("SELECT amount FROM family_daily_usage WHERE account_id=? AND day=? AND kind='uploads'",
                                   (account_id, _day(security))).fetchone()
        if count and count[0] >= limits.uploads:
            raise AccountError('daily_usage_limit', 'Your family has reached today’s upload limit. Please try again tomorrow.', 429)
    if limits.pending:
        count = connection.execute("SELECT COUNT(*) FROM homework_uploads u JOIN kid_profiles k ON k.id=u.kid_id WHERE k.account_id=? AND u.state IN ('pending','processing')", (account_id,)).fetchone()[0]
        if count >= limits.pending:
            raise AccountError('uploads_pending_limit', 'Your family already has work waiting to be read. Let that finish before uploading more.', 429)
    if limits.storage_bytes:
        from backend.gap.storage import file_path
        rows = connection.execute('SELECT u.id,u.file_ref,u.pages_json,u.stored_bytes FROM homework_uploads u JOIN kid_profiles k ON k.id=u.kid_id WHERE k.account_id=?', (account_id,)).fetchall()
        total = 0
        for row in rows:
            size = row['stored_bytes']
            if not size:
                for reference in {row['file_ref'], *json.loads(row['pages_json'])}:
                    try:
                        size += file_path(security, reference).stat().st_size
                    except FileNotFoundError:
                        pass
                connection.execute('UPDATE homework_uploads SET stored_bytes=? WHERE id=?', (size, row['id']))
            total += size
        if total + added_bytes > limits.storage_bytes:
            raise AccountError('storage_usage_limit', 'Your family’s work storage is full. A parent can delete older uploads to make room.', 429)
    if reserve:
        consume(connection, security, account_id, 'uploads', limits.uploads)


def metered_upload(function):
    @functools.wraps(function)
    async def wrapped(security, kid_id, *args, **kwargs):
        from backend.gap.homework import assert_scope
        with security.db.transaction() as connection:
            profile = assert_scope(security, connection, kid_id, kwargs.get('expected_session'))
            account_id = profile['account_id']
        token = _family.set((security, account_id))
        try:
            return await function(security, kid_id, *args, **kwargs)
        finally:
            _family.reset(token)
    return wrapped


def charge_model_call():
    family = _family.get()
    if family is None:
        return
    security, account_id = family
    with security.db.transaction() as connection:
        consume(connection, security, account_id, 'model_calls', Limits.from_env(security).model_calls)
