"""A copy of the families' data, made every night and kept somewhere other than the server's own disk.

`backend/maintenance.py` makes a copy and knows how to check one. Here that copy is packed into one file and sent to private
storage (a Railway storage bucket, or any other S3-compatible one). Then it is read back from there and really restored, into
a folder that is thrown away. Only after that worked are older copies deleted.

What is kept: the newest copy of each of the last 7 days with one, and of each of the last 4 weeks with one. So something a
family deletes is gone from every copy after about four weeks. It is on when the SIDEKICK_BACKUP_* settings below are set.

    python -m backend.offsite list
    python -m backend.offsite take
    python -m backend.offsite restore --output NEW_DIRECTORY [--name families/2026-12-31T08-00-00Z.tar.gz]
"""
import argparse
import asyncio
from datetime import datetime, timezone
import hashlib
import os
from pathlib import Path
import re
import shutil
import tarfile
import tempfile
import time

from . import maintenance
from .log import note

SETTINGS = ('BUCKET', 'ENDPOINT', 'REGION', 'ACCESS_KEY_ID', 'SECRET_ACCESS_KEY')
NAME = re.compile(r'families/(\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2})Z\.tar\.gz')
STAMP = '%Y-%m-%dT%H-%M-%S'
HOUR = 8                 # in UTC: 3 or 4 in the morning in Georgia, when no child is working
DAYS, WEEKS = 7, 4
LOOK_SECONDS = 30 * 60   # how often to look whether tonight's copy is there yet. A copy that did not work is tried again then
FIRST_LOOK_SECONDS = 60
LATE_SECONDS = 36 * 3600
_seen = {'since': None, 'newest': None}   # when this server began to look, and the newest copy it knows of


class Storage:
    """The few things asked of the bucket."""
    def __init__(self, bucket, endpoint, region, access_key_id, secret_access_key):
        import boto3
        from botocore.config import Config
        self.bucket = bucket
        self.client = boto3.client('s3', endpoint_url=endpoint, region_name=region, aws_access_key_id=access_key_id,
                                   aws_secret_access_key=secret_access_key,
                                   config=Config(connect_timeout=15, read_timeout=120, retries={'max_attempts': 4, 'mode': 'standard'},
                                                 request_checksum_calculation='when_required', response_checksum_validation='when_required'))

    @classmethod
    def from_env(cls):
        """The storage the settings name, or None when backups are not set up. Half of the settings is a mistake, not a choice."""
        values = [os.getenv(f'SIDEKICK_BACKUP_{name}', '').strip() for name in SETTINGS]
        if not any(values):
            return None
        if not all(values):
            raise ValueError('Backups need all of ' + ', '.join(f'SIDEKICK_BACKUP_{name}' for name in SETTINGS))
        return cls(*values)

    def names(self):
        pages = self.client.get_paginator('list_objects_v2').paginate(Bucket=self.bucket, Prefix='families/')
        return sorted(item['Key'] for page in pages for item in page.get('Contents', []) if NAME.fullmatch(item['Key']))

    def put(self, path, name):
        self.client.upload_file(str(path), self.bucket, name)

    def get(self, name, path):
        self.client.download_file(self.bucket, name, str(path))

    def delete(self, name):
        self.client.delete_object(Bucket=self.bucket, Key=name)


def made_at(name):
    return datetime.strptime(NAME.fullmatch(name)[1], STAMP).replace(tzinfo=timezone.utc)


def is_due(names, now):
    """Whether tonight's copy still has to be made: there is none since the last time it was HOUR o'clock."""
    now = datetime.fromtimestamp(now, timezone.utc)
    last = now.replace(hour=HOUR, minute=0, second=0, microsecond=0)
    if last > now:
        last = datetime.fromtimestamp(last.timestamp() - 24 * 3600, timezone.utc)
    return not names or made_at(max(names)) < last


def to_delete(names):
    """The copies that are no longer needed. It counts days and weeks that have a copy, not days that passed, so a server that
    was away for a month never loses its last copies."""
    kept, days, weeks = set(), set(), set()
    for name in sorted(names, reverse=True):
        day, week = made_at(name).date(), made_at(name).isocalendar()[:2]
        if (day not in days and len(days) < DAYS) or (week not in weeks and len(weeks) < WEEKS):
            kept.add(name)
        if len(days) < DAYS:
            days.add(day)
        if len(weeks) < WEEKS:
            weeks.add(week)
    return [name for name in names if name not in kept]


def _digest(path):
    with open(path, 'rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


def _unpack(packed, folder):
    with tarfile.open(packed) as archive:
        archive.extractall(folder, filter='data')
    return folder / 'copy'


def take(security, storage):
    """Make one copy, send it, read it back and restore it. Returns its name. Anything that goes wrong raises, and then the
    older copies stay as they are."""
    from .lessons.engine.kit import assemble
    name = f'families/{datetime.fromtimestamp(security.clock.now(), timezone.utc).strftime(STAMP)}Z.tar.gz'
    with tempfile.TemporaryDirectory(prefix='sidekick-backup-') as folder:
        folder = Path(folder)
        copy = maintenance.backup(security, folder / 'copy')
        pieces = assemble.extra_dir()   # lesson pieces built on this server, which are in no other place either
        if pieces and pieces.is_dir():
            shutil.copytree(pieces, copy / 'kit')
        packed, back = folder / 'copy.tar.gz', folder / 'back.tar.gz'
        with tarfile.open(packed, 'w:gz', compresslevel=1) as archive:
            archive.add(copy, arcname='copy')
        shutil.rmtree(copy)
        storage.put(packed, name)
        try:
            storage.get(name, back)
            if _digest(back) != _digest(packed):
                raise ValueError('The copy in storage is not the copy that was sent.')
            packed.unlink()
            maintenance.restore(_unpack(back, folder / 'unpacked'), folder / 'restored')
        except BaseException:
            storage.delete(name)   # it must never count as tonight's copy
            raise
    return name


def restore(storage, destination, name=None):
    """Bring a copy (the newest one, unless named) back into a NEW directory. Nothing that exists is ever replaced."""
    names = storage.names()
    name = name or (names[-1] if names else None)
    if name not in names:
        raise ValueError('There is no such backup in storage.')
    with tempfile.TemporaryDirectory(prefix='sidekick-restore-') as folder:
        folder = Path(folder)
        storage.get(name, folder / 'back.tar.gz')
        copy = _unpack(folder / 'back.tar.gz', folder / 'unpacked')
        restored = maintenance.restore(copy, destination)
        if (copy / 'kit').is_dir():
            shutil.copytree(copy / 'kit', restored / 'kit')
    return name, restored


def look(security, storage):
    """Make tonight's copy if it is not there yet, then delete the copies that are no longer needed."""
    names = storage.names()
    if is_due(names, security.clock.now()):
        started = time.monotonic()
        names.append(take(security, storage))
        print(f'backup made={names[-1]} seconds={time.monotonic() - started:.0f} checked=restored', flush=True)
        for name in to_delete(names):
            storage.delete(name)
            print(f'backup deleted={name}', flush=True)
    _seen['newest'] = made_at(max(names)).timestamp()


async def nightly(security, storage):
    _seen['since'] = security.clock.now()
    wait = FIRST_LOOK_SECONDS
    while True:
        await asyncio.sleep(wait)
        wait = LOOK_SECONDS
        try:
            await asyncio.to_thread(look, security, storage)
        except Exception as error:   # the next look may work. Its text is never logged
            note(f'backup failed error={type(error).__name__}', 'error')


def is_late(now):
    """Whether someone should be told: this server makes backups, and the newest one it knows of is a day and a half old."""
    if _seen['since'] is None:
        return False
    if _seen['newest'] is None:   # a server that just started has not looked yet
        return now - _seen['since'] > 3 * LOOK_SECONDS
    return now - _seen['newest'] > LATE_SECONDS


def main():
    from dotenv import load_dotenv
    from .accounts.security import SecurityContext
    load_dotenv(Path(__file__).resolve().parent / '.env')
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    commands = parser.add_subparsers(dest='command', required=True)
    commands.add_parser('list')
    commands.add_parser('take')
    recover = commands.add_parser('restore')
    recover.add_argument('--output', required=True, help='New directory; existing data is never overwritten.')
    recover.add_argument('--name', help='One of the names from "list". The newest one if left out.')
    args = parser.parse_args()
    storage = Storage.from_env()
    if storage is None:
        parser.exit(1, 'Backups are not set up here: see SIDEKICK_BACKUP_* in backend/.env.example.\n')
    if args.command == 'list':
        print('\n'.join(storage.names()) or 'No backups yet.')
    elif args.command == 'take':
        print('Backup complete:', take(SecurityContext.from_env(), storage))
    else:
        print('Restored %s into %s' % restore(storage, args.output, args.name))


if __name__ == '__main__':
    main()
