"""Run durable upload/game processing: python -m backend.worker."""
import argparse
import asyncio
import json
from pathlib import Path
import secrets
import signal

from dotenv import load_dotenv

from backend.accounts.security import SecurityContext
from backend import log, processing
from backend.log import note


async def serve(security, *, once=False):
    stopped = asyncio.Event()
    loop = asyncio.get_running_loop()
    for name in (signal.SIGINT, signal.SIGTERM):
        try:
            loop.add_signal_handler(name, stopped.set)
        except NotImplementedError:
            pass
    worker_id = secrets.token_hex(16)
    poll = processing._number('SIDEKICK_WORKER_POLL_SECONDS', 2, 0.1, 30)
    while not stopped.is_set():
        try:
            done = await processing.run_once(security, worker_id=worker_id)
        except Exception:
            # Never log exception text: providers and documents are untrusted.
            if once:
                raise RuntimeError('Processing worker could not check its queue.') from None
            note('Processing worker could not check its queue; retrying.', 'error')
            done = False
        try:
            # Lessons keep their own small queue (one per upload). Build at most one between other jobs.
            from backend.lessons.config import LessonSettings
            if LessonSettings.from_env().enabled:
                from backend.lessons import jobs as lesson_jobs
                from backend.lessons import another
                done = bool(await another.drain(security.db, security.clock, limit=2)) or done   # a child is waiting for these, so they go first
                done = bool(await lesson_jobs.drain(security.db, security.clock, limit=1)) or done
        except Exception:
            note('Processing worker could not check the lesson queue; retrying.', 'error')
        if once:
            return
        if not done:
            try:
                await asyncio.wait_for(stopped.wait(), timeout=poll)
            except TimeoutError:
                pass


def main():
    parser = argparse.ArgumentParser(description='Process accepted work outside the web-server process.')
    parser.add_argument('--once', action='store_true', help='Process at most one job, then exit.')
    parser.add_argument('--health', action='store_true', help='Exit successfully when a worker heartbeat is current.')
    parser.add_argument('--status', action='store_true', help='Print redacted worker/queue status without contacting a provider.')
    args = parser.parse_args()
    load_dotenv(Path(__file__).resolve().parent / '.env')
    security = SecurityContext.from_env()
    security.db.assert_migrated()
    if args.health or args.status:
        result = processing.status(security)
        if args.status:
            print(json.dumps(result, sort_keys=True))
        if args.health and not result['workerReady']:
            raise SystemExit(1)
        return
    asyncio.run(serve(security, once=args.once))


if __name__ == '__main__':
    main()
