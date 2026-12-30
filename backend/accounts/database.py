"""SQLite transactions serialize PIN counters and child limits across workers."""
import sqlite3
from contextlib import contextmanager
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
# The first line of a migration that must run with foreign keys off (see Database._migrate_without_foreign_keys).
FOREIGN_KEYS_OFF = "-- sidekick: foreign keys off"


class Database:
    def __init__(self, url: str):
        if not url.startswith("sqlite:///"):
            raise ValueError("This local prototype supports sqlite:/// DATABASE_URL values")
        path = Path(url.removeprefix("sqlite:///"))
        self.path = path if path.is_absolute() else ROOT / path

    def connect(self):
        connection = sqlite3.connect(self.path, timeout=15, isolation_level=None)
        connection.row_factory = sqlite3.Row
        connection.execute("PRAGMA foreign_keys=ON")
        connection.execute("PRAGMA busy_timeout=15000")
        return connection

    @contextmanager
    def transaction(self):
        connection = self.connect()
        try:
            connection.execute("BEGIN IMMEDIATE")
            yield connection
            connection.commit()
        except BaseException:
            connection.rollback()
            raise
        finally:
            connection.close()

    def assert_migrated(self):
        # A family reads this one. For whoever runs the server: npm run db:migrate has not been run.
        if not self.path.is_file():
            from .security import AccountError
            raise AccountError('database_not_ready', 'Sidekick is getting ready. Please try again in a minute.', 503)
        try:
            connection = self.connect()
            try:
                applied = {row[0] for row in connection.execute("SELECT version FROM schema_migrations")}
                required = {path.name for path in (ROOT / "backend" / "migrations").glob("*.sql")}
                ready = required.issubset(applied)
            finally:
                connection.close()
            if not ready:
                raise sqlite3.OperationalError()
        except sqlite3.OperationalError:
            from .security import AccountError
            raise AccountError('database_not_ready', 'Sidekick is getting ready. Please try again in a minute.', 503) from None

    def migrate(self, directory=None):
        self.path.parent.mkdir(parents=True, exist_ok=True)
        connection = self.connect()
        try:
            self.path.chmod(0o600)
            connection.execute("PRAGMA journal_mode=WAL")
            connection.execute("CREATE TABLE IF NOT EXISTS schema_migrations (version TEXT PRIMARY KEY)")
        finally:
            connection.close()
        for migration in sorted((directory or ROOT / "backend" / "migrations").glob("*.sql")):
            text = migration.read_text()
            if text.startswith(FOREIGN_KEYS_OFF):
                self._migrate_without_foreign_keys(migration.name, text)
                continue
            with self.transaction() as connection:
                if connection.execute("SELECT 1 FROM schema_migrations WHERE version=?", (migration.name,)).fetchone():
                    continue
                # Each migration contains plain SQL DDL, not external application input.
                for statement in text.split(";"):
                    if statement.strip():
                        connection.execute(statement)
                connection.execute("INSERT INTO schema_migrations VALUES (?)", (migration.name,))

    @staticmethod
    def _copy_to(connection, path):
        """The database as it is now, readable by its owner only. It holds real families' work, so delete it once nobody needs it."""
        path.touch(mode=0o600)
        path.chmod(0o600)
        copy = sqlite3.connect(path)
        try:
            connection.backup(copy)
        finally:
            copy.close()

    def _migrate_without_foreign_keys(self, name, text):
        """Run a migration that rebuilds a table other tables point at.

        SQLite cannot change a CHECK in place, so such a table is copied, dropped and renamed. With foreign keys
        on, dropping it would first delete every row that points at it (a child's uploads, evidence and games), and
        SQLite only lets foreign keys be switched off outside a transaction. So they are switched off for this one
        connection, the migration refuses to run if SQLite kept them on, and it rolls back if any row is left
        pointing at nothing that was not already. Once families use the app, the whole file is copied first.
        """
        connection = self.connect()
        try:
            connection.execute("PRAGMA foreign_keys=OFF")
            if connection.execute("PRAGMA foreign_keys").fetchone()[0] != 0:
                raise RuntimeError(f"{name} needs foreign keys off, and SQLite kept them on. Nothing was changed.")
            done = connection.execute("SELECT 1 FROM schema_migrations WHERE version=?", (name,)).fetchone()
            if not done and connection.execute("SELECT 1 FROM accounts LIMIT 1").fetchone():
                self._copy_to(connection, self.path.with_name(f"{self.path.stem}-before-{name.removesuffix('.sql')}{self.path.suffix}"))
            connection.execute("BEGIN IMMEDIATE")
            try:
                if connection.execute("SELECT 1 FROM schema_migrations WHERE version=?", (name,)).fetchone():
                    connection.rollback()
                    return
                before = len(connection.execute("PRAGMA foreign_key_check").fetchall())
                for statement in text.split(";"):
                    if statement.strip():
                        connection.execute(statement)
                after = len(connection.execute("PRAGMA foreign_key_check").fetchall())
                if after > before:
                    raise RuntimeError(f"{name} would leave {after - before} rows pointing at nothing. Nothing was changed.")
                connection.execute("INSERT INTO schema_migrations VALUES (?)", (name,))
                connection.commit()
            except BaseException:
                connection.rollback()
                raise
        finally:
            connection.close()
