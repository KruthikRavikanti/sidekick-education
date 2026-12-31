import io
from concurrent.futures import ThreadPoolExecutor

from PIL import Image
import pytest

from backend.accounts.security import AccountError
from backend.gap.homework import persist_ingest
from backend.tests.account_helpers import create_child
from backend.usage import charge_model_call, consume, metered_upload


def png(color):
    output = io.BytesIO()
    Image.new('RGB', (100, 100), color).save(output, format='PNG')
    return output.getvalue()


@pytest.mark.asyncio
async def test_daily_upload_quota_preserves_idempotency_and_resets_by_day(security_context, parent_client, monkeypatch, clock):
    monkeypatch.setenv('SIDEKICK_UPLOADS_PER_DAY', '1')
    child = create_child(parent_client).json()
    async def ingest(color):
        return await persist_ingest(security_context, child['id'], png(color), 'image/png', extractor=None, defer_processing=True)
    first = await ingest('red')
    assert (await ingest('red'))['id'] == first['id']
    with pytest.raises(AccountError) as error:
        await ingest('blue')
    assert error.value.code == 'daily_usage_limit'
    clock.advance(24 * 3600)
    assert (await ingest('blue'))['id'] != first['id']


def test_concurrent_requests_cannot_overrun_family_allowance(security_context, parent_client):
    with security_context.db.transaction() as conn:
        account = conn.execute('SELECT id FROM accounts').fetchone()[0]
    def attempt(_):
        try:
            with security_context.db.transaction() as conn:
                consume(conn, security_context, account, 'game_builds', 1)
            return True
        except AccountError:
            return False
    with ThreadPoolExecutor(max_workers=5) as pool:
        assert sum(pool.map(attempt, range(5))) == 1


@pytest.mark.asyncio
async def test_model_meter_is_family_scoped_and_resets_after_failure(security_context, parent_client, monkeypatch):
    monkeypatch.setenv('SIDEKICK_MODEL_CALLS_PER_DAY', '1')
    child = create_child(parent_client).json()
    @metered_upload
    async def analyze(security, kid_id):
        charge_model_call()
        charge_model_call()
    with pytest.raises(AccountError) as error:
        await analyze(security_context, child['id'])
    assert error.value.code == 'daily_usage_limit'
    charge_model_call()  # No family context leaks into unrelated later requests.
    with security_context.db.transaction() as conn:
        assert conn.execute("SELECT amount FROM family_daily_usage WHERE kind='model_calls'").fetchone()[0] == 1


@pytest.mark.asyncio
async def test_pending_limit_applies_across_siblings(security_context, parent_client, monkeypatch):
    monkeypatch.setenv('SIDEKICK_PENDING_UPLOADS_PER_FAMILY', '1')
    children = [create_child(parent_client, name=name).json() for name in ('Alex','Maya')]
    await persist_ingest(security_context, children[0]['id'], png('red'), 'image/png', extractor=None, defer_processing=True)
    with pytest.raises(AccountError) as error:
        await persist_ingest(security_context, children[1]['id'], png('blue'), 'image/png', extractor=None, defer_processing=True)
    assert error.value.code == 'uploads_pending_limit'


@pytest.mark.asyncio
async def test_storage_limit_rejects_before_provider_and_cleans_temporary_files(security_context, parent_client, monkeypatch):
    from backend.gap.storage import private_root
    child = create_child(parent_client).json()
    first = await persist_ingest(security_context, child['id'], png('red'), 'image/png', extractor=None, defer_processing=True)
    with security_context.db.transaction() as conn:
        conn.execute('UPDATE homework_uploads SET stored_bytes=? WHERE id=?', (1024 * 1024, first['id']))
    monkeypatch.setenv('SIDEKICK_STORAGE_MB_PER_FAMILY', '1')
    before = set(private_root(security_context).iterdir())
    with pytest.raises(AccountError) as error:
        await persist_ingest(security_context, child['id'], png('blue'), 'image/png', extractor=None, defer_processing=True)
    assert error.value.code == 'storage_usage_limit'
    assert set(private_root(security_context).iterdir()) == before


def test_a_parent_sees_how_full_the_space_is_and_every_upload_can_be_reached(security_context, parent_client, monkeypatch):
    from backend.tests.account_helpers import unlock
    children = [create_child(parent_client, name=name).json() for name in ('Alex', 'Maya')]
    with security_context.db.transaction() as conn:
        for number in range(7):
            now = security_context.clock.now() + number
            conn.execute("INSERT INTO homework_uploads(id,kid_id,content_hash,file_ref,mime,pages_json,source,state,stage,created_at,updated_at,stored_bytes) VALUES(?,?,?,'opaque','image/png','[]','fixture','completed','completed',?,?,?)",
                         (f'u{number}', children[number == 6]['id'], f'h{number}', now, now, 120 * 1024))
    unlock(parent_client)
    look = lambda **query: parent_client.get(f"/api/learning/parent/{children[0]['id']}/uploads", params=query).json()
    assert look()['space'] is None and look()['total'] == 6   # no limit here
    monkeypatch.setenv('SIDEKICK_STORAGE_MB_PER_FAMILY', '1')
    few = look(limit=2)
    assert [item['id'] for item in few['uploads']] == ['u5', 'u4'] and few['total'] == 6
    assert .8 < few['space'] < .83   # both children's pages count
