"""Deployment CLI around the application's tested consistent backup/restore engine."""
import argparse
from datetime import datetime, timezone
import json
from pathlib import Path
import sqlite3
import tempfile


def verify(snapshot):
    from backend.maintenance import restore
    with tempfile.TemporaryDirectory(prefix='sidekick-backup-check-') as temporary:
        restore(snapshot, Path(temporary) / 'verified')


def main():
    from backend.accounts import SecurityContext
    from backend.maintenance import backup, restore
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest='command', required=True)
    command = commands.add_parser('create')
    command.add_argument('--output', required=True, type=Path)
    command = commands.add_parser('verify')
    command.add_argument('snapshot', type=Path)
    command = commands.add_parser('restore')
    command.add_argument('snapshot', type=Path)
    command.add_argument('--destination', required=True, type=Path)
    args = parser.parse_args()
    try:
        if args.command == 'create':
            args.output.mkdir(parents=True, exist_ok=True, mode=0o700)
            args.output.chmod(0o700)
            timestamp = datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%S%fZ')
            snapshot = backup(SecurityContext.from_env(), args.output / ('sidekick-' + timestamp))
            verify(snapshot)
            print(f'Created and restore-verified snapshot: {snapshot.name}')
        elif args.command == 'verify':
            verify(args.snapshot)
            print('Snapshot passed its restore/integrity check.')
        else:
            restored = restore(args.snapshot, args.destination)
            # Adapt the maintenance format to this deployment's configured DB filename.
            (restored / 'database.sqlite3').rename(restored / 'sidekick.db')
            print('Restored snapshot into a new private deployment data directory.')
    except (OSError, ValueError, sqlite3.Error, json.JSONDecodeError):
        parser.exit(1, 'Snapshot operation failed. Check the paths, free space, and snapshot integrity. Existing data was not overwritten.\n')


if __name__ == '__main__':
    main()
