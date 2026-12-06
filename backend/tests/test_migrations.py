"""Migrations that rebuild a table keep everything that points at it."""
import shutil
import sqlite3

import pytest

from backend.accounts.database import FOREIGN_KEYS_OFF, ROOT, Database

MIGRATIONS = ROOT / 'backend' / 'migrations'


def database_before(tmp_path, last):
    """A database migrated up to and including the migration file named `last`."""
    folder = tmp_path / 'migrations'
    folder.mkdir()
    for migration in sorted(MIGRATIONS.glob('*.sql')):
        if migration.name <= last:
            shutil.copy(migration, folder / migration.name)
    database = Database(f"sqlite:///{tmp_path / 'sidekick.db'}")
    database.migrate(directory=folder)
    return database


def test_grades_reach_12_and_every_childs_data_survives_the_rebuild(tmp_path):
    database = database_before(tmp_path, '013_homework_topics.sql')
    with database.transaction() as conn:
        conn.execute("INSERT INTO accounts(id,email,password_hash,created_at) VALUES('a1','parent@example.com','x',1)")
        conn.execute("INSERT INTO kid_profiles VALUES('k1','a1','Alex','3','fox',1)")
        # A child signed in on a device, and an upload of their work: both point at the profile.
        conn.execute("INSERT INTO sessions(token_digest,account_id,expires_at,mode,active_kid_profile_id,created_at) VALUES('t1','a1',9e9,'kid','k1',1)")
        conn.execute("INSERT INTO homework_uploads(id,kid_id,content_hash,file_ref,mime,pages_json,source,state,stage,created_at,updated_at) VALUES('u1','k1','h','f','image/png','[]','live','completed','completed',1,1)")
        with pytest.raises(sqlite3.IntegrityError):
            conn.execute("INSERT INTO kid_profiles VALUES('k2','a1','Maya','9','owl',1)")   # the old rule stopped at grade 5

    database.migrate()

    conn = database.connect()
    try:
        assert conn.execute('SELECT version FROM schema_migrations WHERE version=?', ('014_grades_k12.sql',)).fetchone()
        assert dict(conn.execute("SELECT * FROM kid_profiles WHERE id='k1'").fetchone()) == dict(id='k1', account_id='a1', first_name='Alex', grade='3', avatar_key='fox', created_at=1)
        assert conn.execute("SELECT active_kid_profile_id FROM sessions WHERE token_digest='t1'").fetchone()[0] == 'k1'
        assert conn.execute("SELECT kid_id FROM homework_uploads WHERE id='u1'").fetchone()[0] == 'k1'
        assert conn.execute('PRAGMA foreign_key_check').fetchall() == []
        assert conn.execute("SELECT 1 FROM sqlite_master WHERE type='index' AND name='kids_account' AND tbl_name='kid_profiles'").fetchone()
        assert conn.execute('PRAGMA foreign_keys').fetchone()[0] == 1   # every new connection still enforces them
        for grade in ('6', '9', '12'):
            conn.execute("INSERT INTO kid_profiles VALUES(?,?,?,?,?,?)", ('k' + grade, 'a1', 'Maya', grade, 'owl', 1))
        for grade in ('13', 'PK', 'Algebra 1'):
            with pytest.raises(sqlite3.IntegrityError):
                conn.execute("INSERT INTO kid_profiles VALUES(?,?,?,?,?,?)", ('bad' + grade, 'a1', 'Leo', grade, 'cat', 1))
        # References still work after the rename: removing a child still removes their work.
        conn.execute("DELETE FROM sessions WHERE token_digest='t1'")
        conn.execute("DELETE FROM kid_profiles WHERE id='k1'")
        assert conn.execute("SELECT COUNT(*) FROM homework_uploads").fetchone()[0] == 0
    finally:
        conn.close()
    database.migrate()   # running again changes nothing


def test_a_migration_that_needs_foreign_keys_off_rolls_back_if_it_would_orphan_rows(tmp_path):
    database = database_before(tmp_path, '014_grades_k12.sql')
    with database.transaction() as conn:
        conn.execute("INSERT INTO accounts(id,email,password_hash,created_at) VALUES('a1','parent@example.com','x',1)")
        conn.execute("INSERT INTO kid_profiles VALUES('k1','a1','Alex','3','fox',1)")
        conn.execute("INSERT INTO homework_uploads(id,kid_id,content_hash,file_ref,mime,pages_json,source,state,stage,created_at,updated_at) VALUES('u1','k1','h','f','image/png','[]','live','completed','completed',1,1)")
    folder = tmp_path / 'bad'
    folder.mkdir()
    # A broken rebuild that forgets to copy the rows.
    (folder / '999_bad.sql').write_text(FOREIGN_KEYS_OFF + "\nCREATE TABLE kid_profiles_new (id TEXT PRIMARY KEY);\nDROP TABLE kid_profiles;\nALTER TABLE kid_profiles_new RENAME TO kid_profiles")
    with pytest.raises(RuntimeError, match='pointing at nothing'):
        database.migrate(directory=folder)
    conn = database.connect()
    try:
        assert conn.execute("SELECT first_name FROM kid_profiles WHERE id='k1'").fetchone()[0] == 'Alex'
        assert conn.execute("SELECT COUNT(*) FROM homework_uploads").fetchone()[0] == 1
        assert not conn.execute("SELECT 1 FROM schema_migrations WHERE version='999_bad.sql'").fetchone()
    finally:
        conn.close()
