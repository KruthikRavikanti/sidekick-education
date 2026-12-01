import json

import pytest

from backend.maintenance import backup, restore
from backend.gap.storage import save_bytes


def test_backup_restore_preserves_database_and_private_files(security_context, parent_client, tmp_path):
    from backend.tests.account_helpers import create_child
    child = create_child(parent_client).json()
    reference = save_bytes(security_context, b'private-page')
    with security_context.db.transaction() as conn:
        conn.execute("INSERT INTO homework_uploads(id,kid_id,content_hash,file_ref,mime,pages_json,source,state,stage,created_at,updated_at) VALUES('upload',?,'hash',?,'image/png','[]','fixture','completed','completed',1,1)", (child['id'], reference))
    saved = backup(security_context, tmp_path / 'backup')
    restored = restore(saved, tmp_path / 'restored')
    assert (restored / 'uploads' / reference).read_bytes() == b'private-page'
    assert (restored / 'database.sqlite3').stat().st_mode & 0o777 == 0o600
    assert restored.stat().st_mode & 0o777 == 0o700
    # Restore never overwrites either live data or a prior restore.
    with pytest.raises(ValueError):
        restore(saved, restored)


def test_corrupt_database_cannot_be_restored(security_context, tmp_path):
    saved = backup(security_context, tmp_path / 'backup')
    (saved / 'database.sqlite3').write_bytes(b'not-the-backup')
    with pytest.raises(ValueError):
        restore(saved, tmp_path / 'restored')
    assert not (tmp_path / 'restored').exists()


def test_unsafe_backup_file_names_are_rejected(security_context, tmp_path):
    saved = backup(security_context, tmp_path / 'backup')
    path = saved / 'manifest.json'
    manifest = json.loads(path.read_text())
    manifest['files'] = {'../outside': 'arbitrary'}
    path.write_text(json.dumps(manifest))
    with pytest.raises(ValueError):
        restore(saved, tmp_path / 'restored')
