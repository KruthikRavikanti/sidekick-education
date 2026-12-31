"""The nightly copy: made, sent, read back and restored before an older one is let go."""
import asyncio
from datetime import datetime, timedelta, timezone
import shutil

import pytest

from backend import main, offsite
from backend.gap.storage import save_bytes


class Folder:
    """Stands in for the bucket."""
    def __init__(self, path):
        self.path, self.broken = path, False
        (path / 'families').mkdir(parents=True)

    def names(self):
        return sorted(f'families/{file.name}' for file in (self.path / 'families').iterdir())

    def put(self, path, name):
        shutil.copyfile(path, self.path / name)
        if self.broken:
            (self.path / name).write_bytes(b'cut off')

    def get(self, name, path):
        shutil.copyfile(self.path / name, path)

    def delete(self, name):
        (self.path / name).unlink()


@pytest.fixture
def storage(tmp_path, monkeypatch):
    monkeypatch.setattr(offsite, '_seen', {'since': None, 'newest': None})
    monkeypatch.setenv('SIDEKICK_KIT_DIR', str(tmp_path / 'kit'))
    return Folder(tmp_path / 'bucket')


def at(*when):
    return datetime(*when, tzinfo=timezone.utc)


def name_of(moment):
    return f'families/{moment.strftime(offsite.STAMP)}Z.tar.gz'


def test_a_copy_can_be_brought_back_with_its_pages_and_lesson_pieces(security_context, parent_client, storage, tmp_path):
    from backend.tests.account_helpers import create_child
    child = create_child(parent_client).json()
    reference = save_bytes(security_context, b'private-page')
    with security_context.db.transaction() as conn:
        conn.execute("INSERT INTO homework_uploads(id,kid_id,content_hash,file_ref,mime,pages_json,source,state,stage,created_at,updated_at) VALUES('upload',?,'hash',?,'image/png','[]','fixture','completed','completed',1,1)", (child['id'], reference))
    (tmp_path / 'kit' / 'pieces').mkdir(parents=True)
    (tmp_path / 'kit' / 'pieces' / 'clock.js').write_text('piece')
    offsite.look(security_context, storage)
    offsite.look(security_context, storage)   # tonight's is there already
    assert len(storage.names()) == 1
    name, restored = offsite.restore(storage, tmp_path / 'restored')
    assert name == storage.names()[0] == name_of(datetime.fromtimestamp(security_context.clock.now(), timezone.utc))
    assert (restored / 'uploads' / reference).read_bytes() == b'private-page'
    assert (restored / 'kit' / 'pieces' / 'clock.js').read_text() == 'piece'
    with pytest.raises(ValueError):   # never over something that exists
        offsite.restore(storage, tmp_path / 'restored')
    with pytest.raises(ValueError):
        offsite.restore(storage, tmp_path / 'other', 'families/2020-01-01T08-00-00Z.tar.gz')


def test_a_copy_that_arrives_damaged_does_not_count_and_nothing_older_is_deleted(security_context, storage):
    older = [name_of(datetime.fromtimestamp(security_context.clock.now(), timezone.utc) - timedelta(days=days)) for days in range(1, 40)]
    for name in older:
        (storage.path / name).write_bytes(b'')
    storage.broken = True
    with pytest.raises(ValueError):
        offsite.look(security_context, storage)
    assert storage.names() == sorted(older)
    storage.broken = False
    offsite.look(security_context, storage)
    assert len(storage.names()) < len(older)


def test_one_copy_a_night_and_a_server_that_was_off_catches_up():
    made = [name_of(at(2026, 12, 31, 8, 0, 5))]
    assert offsite.is_due([], at(2026, 12, 31, 20).timestamp())
    assert not offsite.is_due(made, at(2026, 12, 31, 20).timestamp())
    assert not offsite.is_due(made, at(2027, 1, 1, 7, 59).timestamp())
    assert offsite.is_due(made, at(2027, 1, 1, 8, 0).timestamp())
    assert offsite.is_due(made, at(2027, 1, 3, 2).timestamp())


def test_a_week_of_days_and_a_month_of_weeks_are_kept():
    nights = [at(2026, 12, 31, 8) - timedelta(days=days) for days in range(60)]
    gone = offsite.to_delete([name_of(night) for night in nights])
    kept = [night for night in nights if name_of(night) not in gone]
    assert kept[:7] == nights[:7]
    assert [night.date().isoformat() for night in kept[7:]] == ['2026-12-20', '2026-12-13']   # the Sundays before: four weeks in all
    assert nights[0] - kept[-1] < timedelta(days=28)
    # A server that was away for months keeps what it had.
    assert offsite.to_delete([name_of(at(2026, 3, 1, 8)), name_of(at(2026, 12, 31, 8))]) == []


def test_the_founders_are_told_when_the_newest_copy_is_old_or_the_disk_is_filling_up(security_context, storage, monkeypatch, clock):
    room = lambda used: monkeypatch.setattr(main.shutil, 'disk_usage', lambda path: shutil._ntuple_diskusage(100, used, 100 - used))
    room(50)
    assert main.needs_attention(security_context) == []   # backups that are not set up are not late
    monkeypatch.setitem(offsite._seen, 'since', clock.now())
    assert main.needs_attention(security_context) == []
    clock.advance(4 * offsite.LOOK_SECONDS)
    assert main.needs_attention(security_context) == ['backup']   # hours of looking, and not one copy
    offsite.look(security_context, storage)
    assert main.needs_attention(security_context) == []
    clock.advance(offsite.LATE_SECONDS + 1)
    room(81)
    assert main.needs_attention(security_context) == ['disk', 'backup']


def test_a_night_that_goes_wrong_is_tried_again_and_logged_without_its_text(security_context, storage, monkeypatch, capsys):
    monkeypatch.setattr(offsite, 'LOOK_SECONDS', .01)
    monkeypatch.setattr(offsite, 'FIRST_LOOK_SECONDS', .01)
    working, calls = storage.put, []

    def put(path, name):
        calls.append(name)
        if len(calls) == 1:
            raise OSError('secret-text')
        working(path, name)
    storage.put = put

    async def a_while():
        task = asyncio.create_task(offsite.nightly(security_context, storage))
        for _ in range(500):
            await asyncio.sleep(.01)
            if offsite._seen['newest']:
                break
        task.cancel()
    asyncio.run(a_while())
    log = ''.join(capsys.readouterr())
    assert len(storage.names()) == 1 and 'backup failed error=OSError' in log and 'backup made=families/' in log and 'secret-text' not in log


def test_half_of_the_settings_is_a_mistake_and_none_means_off(monkeypatch):
    for name in offsite.SETTINGS:
        monkeypatch.delenv(f'SIDEKICK_BACKUP_{name}', raising=False)
    assert offsite.Storage.from_env() is None
    monkeypatch.setenv('SIDEKICK_BACKUP_BUCKET', 'backups')
    with pytest.raises(ValueError):
        offsite.Storage.from_env()
