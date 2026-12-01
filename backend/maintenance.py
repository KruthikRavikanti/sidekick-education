"""Consistent SQLite/private-file backups and restores into a NEW directory only."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import sqlite3
import tempfile

from .accounts.security import SecurityContext
from .gap.storage import file_path


def _sha(path):
    digest = hashlib.sha256()
    with path.open('rb') as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b''):
            digest.update(chunk)
    return digest.hexdigest()


def _new_directory(destination):
    destination = Path(destination).expanduser().resolve()
    if destination.exists():
        raise ValueError('The output directory already exists; choose a new path.')
    destination.parent.mkdir(parents=True, exist_ok=True)
    temporary = Path(tempfile.mkdtemp(prefix='.sidekick-maintenance-', dir=destination.parent))
    temporary.chmod(0o700)
    return destination, temporary


def backup(security, destination):
    """Hold the database write lock while snapshotting all referenced private files."""
    security.db.assert_migrated()
    destination, temporary = _new_directory(destination)
    try:
        uploads = temporary / 'uploads'
        uploads.mkdir(mode=0o700)
        database = temporary / 'database.sqlite3'
        # A separate read connection can back up while this guard prevents application writes.
        with security.db.transaction() as guard:
            source = security.db.connect()
            target = sqlite3.connect(database)
            try:
                source.backup(target)
            finally:
                source.close()
                target.close()
            database.chmod(0o600)
            references = set()
            for row in guard.execute('SELECT file_ref,pages_json FROM homework_uploads'):
                references.update((row['file_ref'], *json.loads(row['pages_json'])))
            references.update(row[0] for row in guard.execute('SELECT file_ref FROM activity_recordings'))
            files = {}
            for reference in sorted(references):
                source_file = file_path(security, reference)
                if source_file.is_symlink() or not source_file.is_file():
                    raise ValueError('A referenced private file is missing; backup was not completed.')
                output = uploads / reference
                shutil.copyfile(source_file, output)
                output.chmod(0o600)
                files[reference] = _sha(output)
        manifest = {'version': 1, 'databaseSha256': _sha(database), 'files': files}
        path = temporary / 'manifest.json'
        path.write_text(json.dumps(manifest, sort_keys=True) + '\n')
        path.chmod(0o600)
        if destination.exists():
            raise ValueError('The output directory already exists; choose a new path.')
        temporary.rename(destination)
        return destination
    finally:
        if temporary.exists():
            shutil.rmtree(temporary)


def restore(source, destination):
    """Verify integrity before staging a complete replacement on a new, isolated path."""
    source = Path(source).expanduser().resolve()
    manifest_path = source / 'manifest.json'
    database = source / 'database.sqlite3'
    if (manifest_path.is_symlink() or database.is_symlink() or
            not manifest_path.is_file() or manifest_path.stat().st_size > 16 * 1024 * 1024):
        raise ValueError('This is not a valid Sidekick backup.')
    manifest = json.loads(manifest_path.read_text())
    if not isinstance(manifest, dict) or manifest.get('version') != 1 or not isinstance(manifest.get('files'), dict):
        raise ValueError('This backup format is unsupported.')
    if (source / 'uploads').is_symlink():
        raise ValueError('The backup upload directory must not be a symbolic link.')
    if not database.is_file() or _sha(database) != manifest.get('databaseSha256'):
        raise ValueError('The backup database failed its integrity check.')
    for reference, expected in manifest['files'].items():
        if not re.fullmatch(r'[a-f0-9]{48}', reference):
            raise ValueError('The backup has an invalid private-file reference.')
        path = source / 'uploads' / reference
        if path.is_symlink() or not path.is_file() or _sha(path) != expected:
            raise ValueError('A private file failed its integrity check.')
    connection = sqlite3.connect(f'{database.as_uri()}?mode=ro', uri=True)
    try:
        if connection.execute('PRAGMA integrity_check').fetchone()[0] != 'ok' or connection.execute('PRAGMA foreign_key_check').fetchall():
            raise ValueError('The backup database is inconsistent.')
        references = set()
        for reference, pages in connection.execute('SELECT file_ref,pages_json FROM homework_uploads'):
            references.update((reference, *json.loads(pages)))
        references.update(row[0] for row in connection.execute('SELECT file_ref FROM activity_recordings'))
        if references != set(manifest['files']):
            raise ValueError('The backup private-file manifest is incomplete.')
    finally:
        connection.close()
    destination, temporary = _new_directory(destination)
    try:
        shutil.copyfile(database, temporary / 'database.sqlite3')
        (temporary / 'database.sqlite3').chmod(0o600)
        (temporary / 'uploads').mkdir(mode=0o700)
        for reference in manifest['files']:
            path = temporary / 'uploads' / reference
            shutil.copyfile(source / 'uploads' / reference, path)
            path.chmod(0o600)
            if _sha(path) != manifest['files'][reference]:
                raise ValueError('A private file changed while the restore was staged.')
        if _sha(temporary / 'database.sqlite3') != manifest['databaseSha256']:
            raise ValueError('The database changed while the restore was staged.')
        with sqlite3.connect(temporary / 'database.sqlite3') as staged:
            if staged.execute('PRAGMA integrity_check').fetchone()[0] != 'ok' or staged.execute('PRAGMA foreign_key_check').fetchall():
                raise ValueError('The staged restore database is inconsistent.')
        temporary.rename(destination)
        return destination
    finally:
        if temporary.exists():
            shutil.rmtree(temporary)


def main():
    from dotenv import load_dotenv
    load_dotenv(Path(__file__).resolve().parent / '.env')
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest='command', required=True)
    save = commands.add_parser('backup')
    save.add_argument('--output', required=True)
    recover = commands.add_parser('restore')
    recover.add_argument('--backup', required=True)
    recover.add_argument('--output', required=True, help='New directory; existing data is never overwritten.')
    args = parser.parse_args()
    try:
        result = backup(SecurityContext.from_env(), args.output) if args.command == 'backup' else restore(args.backup, args.output)
    except (ValueError, OSError, sqlite3.Error, json.JSONDecodeError):
        parser.exit(1, 'Maintenance failed. Check the paths, available space, and backup integrity. Existing data was not replaced.\n')
    print(f'{args.command.capitalize()} complete: {result}')


if __name__ == '__main__':
    main()
