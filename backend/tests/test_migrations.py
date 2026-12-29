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


def test_lessons_survive_when_they_can_also_come_from_practice_puzzles(tmp_path):
    database = database_before(tmp_path, '017_blocked_logins.sql')
    with database.transaction() as conn:
        conn.execute("INSERT INTO accounts(id,email,password_hash,created_at) VALUES('a1','parent@example.com','x',1)")
        conn.execute("INSERT INTO kid_profiles VALUES('k1','a1','Alex','3','fox',1)")
        conn.execute("INSERT INTO homework_uploads(id,kid_id,content_hash,file_ref,mime,pages_json,source,state,stage,created_at,updated_at) VALUES('u1','k1','h','f','image/png','[]','live','completed','completed',1,1)")
        conn.execute("INSERT INTO lessons VALUES('l1','k1','u1','p1','3.NF.A.1-2','Halves','{}','js','lesson-1','token','m','v1','silent','{}',NULL,2)")
        conn.execute("INSERT INTO lesson_audio VALUES('l1','c1',x'00ff')")
        conn.execute("INSERT INTO lesson_jobs(id,kid_id,upload_id,status,lesson_id,created_at,updated_at) VALUES('j1','k1','u1','done','l1',1,2)")
        conn.execute("INSERT INTO lesson_views VALUES('v1','l1','k1','key',1,9,'[]',3)")
        conn.execute("INSERT INTO lesson_kit_requests VALUES('r1','u1','3.NF.A.1-2','{}',2)")
        before = {table: [dict(row) for row in conn.execute(f'SELECT * FROM {table}')] for table in ('lessons', 'lesson_audio', 'lesson_jobs', 'lesson_views', 'lesson_kit_requests')}

    database.migrate()

    # The file as it was is kept beside it, for the owner only, in case anything has to be put back.
    kept = database.path.with_name(f'{database.path.stem}-before-018_practice_tests{database.path.suffix}')
    assert kept.stat().st_mode & 0o777 == 0o600
    old = sqlite3.connect(kept)
    try:
        assert old.execute('SELECT upload_id FROM lessons').fetchall() == [('u1',)]
        assert not old.execute("SELECT 1 FROM schema_migrations WHERE version='018_practice_tests.sql'").fetchone()
    finally:
        old.close()

    conn = database.connect()
    try:
        assert conn.execute("SELECT 1 FROM schema_migrations WHERE version='018_practice_tests.sql'").fetchone()
        for table, rows in before.items():
            after = [dict(row) for row in conn.execute(f'SELECT * FROM {table}')]
            assert [{key: row[key] for key in rows[0]} for row in after] == rows, table
        assert conn.execute('PRAGMA foreign_key_check').fetchall() == []
        conn.execute("INSERT INTO practice_tests(id,kid_id,kind,grade,topic_id,set_number,state,plan_json,created_at) VALUES('t1','k1','topic','3','3.NF.A.1',1,'finished','{}',4)")
        conn.execute("INSERT INTO lesson_jobs(id,kid_id,practice_test_id,status,created_at,updated_at) VALUES('j2','k1','t1','queued',4,4)")
        for pair in ("'u1','t1'", 'NULL,NULL'):   # from an upload or from practice, never both and never neither
            with pytest.raises(sqlite3.IntegrityError):
                conn.execute(f"INSERT INTO lesson_jobs(id,kid_id,upload_id,practice_test_id,status,created_at,updated_at) VALUES('j3','k1',{pair},'queued',4,4)")
        conn.execute("INSERT INTO practice_tests(id,kid_id,kind,grade,topic_id,set_number,state,plan_json,created_at) VALUES('t2','k1','topic','3','3.NF.A.1',1,'open','{}',4)")
        with pytest.raises(sqlite3.IntegrityError):   # one unfinished set of the child's own at a time
            conn.execute("INSERT INTO practice_tests(id,kid_id,kind,grade,topic_id,set_number,state,plan_json,created_at) VALUES('t3','k1','topic','3','3.NF.A.1',1,'open','{}',4)")
        # Deleting still cascades: the upload takes its lesson, and the child takes everything.
        conn.execute("DELETE FROM homework_uploads WHERE id='u1'")
        assert [conn.execute(f'SELECT COUNT(*) FROM {table}').fetchone()[0] for table in before] == [0, 0, 1, 0, 0]
        conn.execute("DELETE FROM kid_profiles WHERE id='k1'")
        assert conn.execute('SELECT COUNT(*) FROM practice_tests').fetchone()[0] == 0 and conn.execute('SELECT COUNT(*) FROM lesson_jobs').fetchone()[0] == 0
    finally:
        conn.close()
