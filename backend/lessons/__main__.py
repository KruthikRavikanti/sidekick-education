"""Local tools for guided lessons.

  python -m backend.lessons kit                 rebuild the kit's generated files from kit/pieces (needs Node)
  python -m backend.lessons check <lesson.json> run the checker on one lesson script
  python -m backend.lessons robot <lesson.json> check it, build its page and play it with the robot (--html, --shots)
  python -m backend.lessons verify              check and play every lesson script shipped in engine/lessons
  python -m backend.lessons smoke               build one lesson from a made-up page with the real model and voice; saves nothing
  python -m backend.lessons status              what is switched on, and how many lessons and jobs there are
  python -m backend.lessons drain               work through queued lesson builds (what the worker does)
  python -m backend.lessons ways                which pictures children ask to see another way most (counts only)
  python -m backend.lessons retire <piece>      take a piece the AI built out of the kit; lessons that already use it keep their own copy
  python -m backend.lessons recheck             play every stored lesson again and list the ones a child cannot finish; changes nothing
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
        keep = {}
        result = asyncio.run(smoke.run(page=page, keep=keep))
        print(json.dumps(result, ensure_ascii=False, indent=1), flush=True)
        if keep.get('lesson') and args.show:
            print('\n'.join(smoke.packed(keep['lesson'], page)) if args.show == 'packed' else smoke.outline(keep['lesson']), flush=True)
        if keep.get('lesson') and args.another:
            async def ways():
                async for told, made in smoke.another(keep['lesson'], page, turns=args.another):
                    print(json.dumps(told, ensure_ascii=False), flush=True)
                    if made and args.show:
                        print('\n'.join(smoke.packed(made, made['id'])) if args.show == 'packed' else smoke.outline(made), flush=True)
            asyncio.run(ways())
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


def _ways(args):
    from . import another
    with _security().db.transaction() as conn:
        rows = another.tally(conn, args.limit)
        made = {row['status']: row['n'] for row in conn.execute('SELECT status,COUNT(*) AS n FROM lesson_another GROUP BY status')}
    print('another way, by what became of it:', made or 'none asked for yet')
    for row in rows:
        print(f"{row['taps']:4} tap(s) in {row['lessons']} lesson(s)  {row['piece'] or '(no piece)':16} {row['skill']}")
    return 0


def _retire(args):
    """Says what the piece is, how many stored lessons use it, and takes it out of the kit unless --look is given."""
    from . import newpiece
    from .engine.kit import assemble, catalog
    catalog.refresh()
    piece = catalog.PIECES.get(args.piece)
    if not piece or not piece.get('built_on_server'):
        print(f'{args.piece}: no piece of that name was built on this server')
        return 1
    with _security().db.transaction() as conn:
        using = conn.execute('SELECT COUNT(*) FROM lessons WHERE lesson_json LIKE ?', (f'%"piece":"{args.piece}"%',)).fetchone()[0]
    print(f"{args.piece}: {piece['what']}\n  used for: {piece['use']}\n  actions: {', '.join(piece.get('ops') or {}) or '-'}\n  {using} stored lesson(s) use it")
    if args.file:
        print(assemble.index()[args.piece].read_text(encoding='utf-8'))
    if args.look:
        return 0
    done = newpiece.retire(args.piece, args.why or 'taken out by a person', by='person')
    print('taken out of the kit' if done else 'it was not in the kit')
    return 0 if done else 1


def _recheck(args):
    """Play stored lessons the way a child gets them (today's player, the lesson's own script and kit) and say which ones a
    child cannot finish. Reads the database and writes nothing to it. Says a lesson's id, day and title: no child, no page."""
    from . import library
    from .frame import build_document
    from .robot import RobotUnavailable, failures, play
    connection = _security().db.connect()
    try:
        connection.execute('PRAGMA query_only=ON')
        ids = [row['id'] for row in connection.execute('SELECT id FROM lessons ORDER BY created_at DESC')]
        ids = [found for found in ids if not args.only or found in args.only][:args.limit or None]
        stuck = 0
        for number, lesson_id in enumerate(ids, 1):
            row = connection.execute('SELECT id,title,lesson_json,kit_js,created_at FROM lessons WHERE id=?', (lesson_id,)).fetchone()
            if not row:
                continue   # deleted since the list was read
            html, nonce = build_document(library.decode(row['lesson_json'], {}), row['kit_js'], next_label='Keep going')
            try:
                report = play(html, nonce, modes=None if args.all else ('right', 'help'))
            except RobotUnavailable as error:
                print(f'the robot cannot run here: {error}')
                return 2
            # How a lesson looks is judged when it is built. Here only what stops a child counts, unless --all asks for the rest.
            off = [line for line in failures(report) if args.all or '_fits' not in line.split(':')[0]] if not report['passed'] else []
            stuck += bool(off)
            print(f"{'STUCK' if off else 'ok   '} {number}/{len(ids)} {row['id']} {time.strftime('%Y-%m-%d', time.gmtime(row['created_at']))} {row['title']}", *['\n      ' + line for line in off[:4]], flush=True)
        print(f'{len(ids)} stored lesson(s) played, {stuck} that a child cannot finish')
        return 1 if stuck else 0
    finally:
        connection.close()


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
    smoke.add_argument('--show', choices=['words', 'packed'], help='also print the lesson: in plain words, or packed so it can be played somewhere else')
    smoke.add_argument('--another', type=int, default=0, metavar='TURNS', help='also write every "Show me another way" for this many of its turns')
    smoke.set_defaults(run=_smoke)
    commands.add_parser('status').set_defaults(run=_status)
    drain = commands.add_parser('drain')
    drain.add_argument('--limit', type=int, default=10)
    drain.set_defaults(run=_drain)
    ways = commands.add_parser('ways')
    ways.add_argument('--limit', type=int, default=12)
    ways.set_defaults(run=_ways)
    retire = commands.add_parser('retire')
    retire.add_argument('piece')
    retire.add_argument('--why', default='')
    retire.add_argument('--look', action='store_true', help='only say what it is and how many lessons use it')
    retire.add_argument('--file', action='store_true', help='also print the piece file')
    retire.set_defaults(run=_retire)
    recheck = commands.add_parser('recheck')
    recheck.add_argument('--only', nargs='*', help='lesson ids')
    recheck.add_argument('--limit', type=int, default=0, help='only the newest this many')
    recheck.add_argument('--all', action='store_true', help='every check a new lesson gets, looks included')
    recheck.set_defaults(run=_recheck)
    args = parser.parse_args()
    load_dotenv(Path(__file__).resolve().parents[1] / '.env')
    sys.exit(args.run(args))


if __name__ == '__main__':
    main()
