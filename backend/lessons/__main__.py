"""Local tools for guided lessons.

  python -m backend.lessons kit                 rebuild the kit's generated files from kit/pieces (needs Node)
  python -m backend.lessons check <lesson.json> run the checker on one lesson script
  python -m backend.lessons robot <lesson.json> check it, build its page and play it with the robot (--html, --shots)
  python -m backend.lessons verify              check and play every lesson script shipped in engine/lessons
  python -m backend.lessons smoke               build one lesson from a made-up page with the real model and voice; saves nothing
  python -m backend.lessons status              what is switched on, and how many lessons and jobs there are
  python -m backend.lessons drain               work through queued lesson builds (what the worker does)
"""
import argparse
import asyncio
import json
import sys
import time
from pathlib import Path

from dotenv import load_dotenv

ENGINE = Path(__file__).resolve().parent / 'engine'


class _Clock:
    def now(self):
        return time.time()


def _load(path):
    from .engine import checks
    lesson = checks.normalise(json.loads(Path(path).read_text(encoding='utf-8')))
    errors, warnings = checks.validate(lesson)
    checks.silent_timing(lesson)
    return lesson, errors, warnings


def _kit(_args):
    from .engine.kit import assemble
    data, problems = assemble.assemble(strict=False)
    print(f"kit assembled: {len(data['specs'])} pieces, {sum(len(c['ops']) for c in data['code'].values())} piece actions, {len(problems)} problem(s)")
    for problem in problems:
        print('  ', problem)
    from .engine.kit import helpersdoc
    print('kit/HELPERS.md:', helpersdoc.build(), 'helpers')
    return 1 if problems else 0


def _check(args):
    _, errors, warnings = _load(args.path)
    for line in errors:
        print('  error:', line)
    for line in warnings:
        print('  note:', line)
    print('PASSED' if not errors else f'FAILED {len(errors)} error(s)')
    return 1 if errors else 0


def _robot(args):
    from .frame import build_document, kit_bundle
    from .robot import failures, play
    lesson, errors, _ = _load(args.path)
    if errors:
        for line in errors:
            print('  error:', line)
        return 1
    html, nonce = build_document(lesson, kit_bundle(lesson), next_label='Keep going')
    if args.html:
        Path(args.html).write_text(html, encoding='utf-8')
    report = play(html, nonce, shots_dir=args.shots)
    print(('PASSED' if report['passed'] else 'FAILED') + f" {len(report['checks'])} checks, page {len(html) // 1024} KB")
    for line in failures(report) if not report['passed'] else []:
        print('  -', line)
    return 0 if report['passed'] else 1


def _verify(args):
    from .frame import build_document, kit_bundle
    from .robot import failures, play
    bad = 0
    for path in sorted((ENGINE / 'lessons').glob('*.json')):
        if args.only and path.stem not in args.only:
            continue
        lesson, errors, _ = _load(path)
        if not errors:
            html, nonce = build_document(lesson, kit_bundle(lesson), next_label='Keep going')
            report = play(html, nonce)
            errors = [] if report['passed'] else failures(report)
        bad += bool(errors)
        print(('ok    ' if not errors else 'FAILED'), path.stem, *(['\n    ' + '\n    '.join(errors[:6])] if errors else []))
    return 1 if bad else 0


def _smoke(args):
    import os
    from . import smoke
    if args.voice:
        os.environ['SIDEKICK_LESSON_VOICE'] = args.voice
    pages = list(smoke.PAGES) if args.page == 'all' else [args.page]
    bad = 0
    for page in pages:
        result = asyncio.run(smoke.run(page=page))
        print(json.dumps(result, ensure_ascii=False, indent=1))
        bad += result.get('status') != 'built'
    return 1 if bad else 0


def _security():
    from backend.accounts.security import SecurityContext
    security = SecurityContext.from_env()
    security.db.assert_migrated()
    return security


def _status(_args):
    from . import service
    print(json.dumps(service.health(_security()), indent=1, sort_keys=True))
    return 0


def _drain(args):
    from . import jobs
    security = _security()
    done = asyncio.run(jobs.drain(security.db, security.clock, limit=args.limit))
    print(f'{done} lesson build(s) run')
    return 0


def main():
    parser = argparse.ArgumentParser(description='Guided lessons: kit, checks, robot and builds.')
    commands = parser.add_subparsers(dest='command', required=True)
    commands.add_parser('kit').set_defaults(run=_kit)
    check = commands.add_parser('check')
    check.add_argument('path')
    check.set_defaults(run=_check)
    robot = commands.add_parser('robot')
    robot.add_argument('path')
    robot.add_argument('--html', help='also write the built page here')
    robot.add_argument('--shots', help='folder for pictures of every kid turn')
    robot.set_defaults(run=_robot)
    verify = commands.add_parser('verify')
    verify.add_argument('--only', nargs='*')
    verify.set_defaults(run=_verify)
    smoke = commands.add_parser('smoke')
    smoke.add_argument('--voice', choices=['openai', 'silent'])
    smoke.add_argument('--page', default='subtraction', help='one of the made-up pages, or all')
    smoke.set_defaults(run=_smoke)
    commands.add_parser('status').set_defaults(run=_status)
    drain = commands.add_parser('drain')
    drain.add_argument('--limit', type=int, default=10)
    drain.set_defaults(run=_drain)
    args = parser.parse_args()
    load_dotenv(Path(__file__).resolve().parents[1] / '.env')
    sys.exit(args.run(args))


if __name__ == '__main__':
    main()
