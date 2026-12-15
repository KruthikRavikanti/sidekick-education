"""Tools for writing the lesson library by hand: one checked lesson for every skill in the skill map.

  python -m backend.lessons.library.tool init            write tracker.csv: every skill, grade by grade, math then reading
  python -m backend.lessons.library.tool next [N]        the next N skills with no lesson yet
  python -m backend.lessons.library.tool brief ID [--kit] what the skill map says about one skill, its suggested pieces
                                                          (with --kit, their full kit entries)
  python -m backend.lessons.library.tool pieces A,B      full kit entries for these pieces
  python -m backend.lessons.library.tool check FILE...   checker, then the robot (three play-throughs) and a contact sheet
  python -m backend.lessons.library.tool done ID NOTE    mark a lesson reviewed and done
  python -m backend.lessons.library.tool stats           how far the library has got

Nothing here calls a model or touches a database. Lessons are written in library/<grade>/<subskill id>.json.
"""
import csv
import json
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
TRACKER = HERE / 'tracker.csv'
SHOTS = Path('/tmp/lib-shots')
FIELDS = ['n', 'subskill_id', 'grade', 'subject', 'domain', 'skill', 'subskill', 'status', 'file', 'check', 'robot', 'checked_at', 'note']
GRADES = ['K', '1', '2', '3', '4', '5', '6', '7', '8']
HIGH = [('Math', 'Algebra 1'), ('Reading/ELA', '9-10'), ('Math', 'Geometry'), ('Math', 'Algebra 2'), ('Reading/ELA', '11-12'), ('Math', 'Precalculus / advanced (+)')]


def folder(grade):
    return {'Algebra 1': 'alg1', 'Geometry': 'geo', 'Algebra 2': 'alg2', 'Precalculus / advanced (+)': 'precalc', '9-10': 'ela9-10', '11-12': 'ela11-12'}.get(grade, grade)


def rows():
    from backend.lessons.engine import intake
    return intake.skill_rows()


def read():
    with TRACKER.open(newline='', encoding='utf-8') as handle:
        return list(csv.DictReader(handle))


def write(entries):
    with TRACKER.open('w', newline='', encoding='utf-8') as handle:
        out = csv.DictWriter(handle, fieldnames=FIELDS)
        out.writeheader()
        out.writerows(entries)


def init(_args):
    if TRACKER.exists():
        print('tracker.csv already exists; not replaced')
        return
    table = rows()
    order = [(subject, grade) for grade in GRADES for subject in ('Math', 'Reading/ELA')] + HIGH
    entries = []
    for subject, grade in order:
        # Within a grade: the shared standards by skill id, then subskill id, so related skills sit together; Georgia-only skills last.
        picked = sorted((r for r in table.values() if r.get('subject') == subject and str(r.get('grade')) == grade),
                        key=lambda r: (str(r['subskill_id']).startswith('GA-'), str(r.get('skill_id') or ''), str(r.get('subskill_id'))))
        for r in picked:
            entries.append({'n': len(entries) + 1, 'subskill_id': r['subskill_id'], 'grade': grade, 'subject': subject, 'domain': r.get('domain') or '',
                            'skill': r.get('skill') or '', 'subskill': r.get('subskill') or '', 'status': 'todo',
                            'file': f"{folder(grade)}/{r['subskill_id']}.json", 'check': '', 'robot': '', 'checked_at': '', 'note': ''})
    write(entries)
    print(f'{len(entries)} skills written to tracker.csv')


def next_(args):
    count = int(args[0]) if args else 10
    for entry in [e for e in read() if e['status'] != 'done'][:count]:
        print(f"{entry['n']:>5} {entry['status']:8} {entry['subskill_id']:18} {entry['grade']:>4} {entry['subject'][:4]} | {entry['subskill']}")


def brief(args):
    from backend.lessons.engine.kit import coverage
    row = rows()[args[0]]
    keep = ['subskill_id', 'grade', 'subject', 'domain', 'skill', 'subskill', 'ccss_text', 'common_misconception', 'error_signature',
            'p1_q', 'p1_a', 'p2_q', 'p2_a', 'parent_explain', 'home_tip', 'builds_on_subskill', 'check_mode', 'pattern_tag']
    for key in keep:
        if row.get(key) not in (None, ''):
            print(f'{key}: {row[key]}')
    ready, planned = coverage.suggest(row)
    print('suggested pieces:', ', '.join(ready), ('| planned: ' + ', '.join(planned)) if planned else '')
    if '--kit' in args:
        pieces([','.join(ready)])


def pieces(args):
    from backend.lessons.engine.kit import catalog
    for name in [n for n in args[0].split(',') if n]:
        if name not in catalog.PIECES:
            print(f'(no piece called {name})')
            continue
        print('\n'.join(catalog._entry(name)))


def sheet(folder_path, out):
    from PIL import Image
    names = sorted(p.name for p in folder_path.glob('turn*.png')) + ['end.png']
    wide = [Image.open(folder_path / n) for n in names if (folder_path / n).exists()]
    phone = [Image.open(folder_path / n) for n in ('phone-turn1.png', 'phone-end.png') if (folder_path / n).exists()]
    w = 620
    tiles = [im.resize((w, int(im.size[1] * w / im.size[0]))) for im in wide]
    ph = [im.resize((int(im.size[0] * 388 / im.size[1]), 388)) for im in phone]
    cols = 2
    rows_ = (len(tiles) + cols - 1) // cols
    th = tiles[0].size[1] if tiles else 388
    width = cols * (w + 8) + sum(p.size[0] + 8 for p in ph)
    canvas = Image.new('RGB', (width, max(rows_ * (th + 8), 388)), 'white')
    for i, t in enumerate(tiles):
        canvas.paste(t, ((i % cols) * (w + 8), (i // cols) * (th + 8)))
    x = cols * (w + 8)
    for p in ph:
        canvas.paste(p, (x, 0))
        x += p.size[0] + 8
    # the Watch part, line by line, in a strip underneath (three across)
    watch = [Image.open(folder_path / n) for n in sorted(p.name for p in folder_path.glob('watch*.png'))]
    if watch:
        ww = (width - 16) // 3
        wt = [im.resize((ww, int(im.size[1] * ww / im.size[0]))) for im in watch]
        wh = wt[0].size[1]
        full = Image.new('RGB', (width, canvas.size[1] + 8 + ((len(wt) + 2) // 3) * (wh + 8)), (243, 236, 219))
        full.paste(canvas, (0, 0))
        for i, t in enumerate(wt):
            full.paste(t, ((i % 3) * (ww + 8), canvas.size[1] + 8 + (i // 3) * (wh + 8)))
        canvas = full
    canvas.save(out, quality=78)


def check(args):
    from backend.lessons import frame, robot
    from backend.lessons.engine import checks
    entries = {e['file']: e for e in read()}
    changed = False
    for path in args:
        path = Path(path)
        lesson = checks.normalise(json.loads(path.read_text(encoding='utf-8')))
        errors, warnings = checks.validate(lesson)
        checks.silent_timing(lesson)
        print(f'== {path.name}: {len(errors)} error(s), {len(warnings)} warning(s)')
        for line in errors:
            print('  error:', line)
        for line in warnings:
            print('  note:', line)
        result = 'fail' if errors else 'pass'
        played = ''
        if not errors:
            html, nonce = frame.build_document(lesson, frame.kit_bundle(lesson))
            shots = SHOTS / path.stem
            for old in shots.glob('*.png') if shots.exists() else []:
                old.unlink()
            report = robot.play(html, nonce, shots_dir=shots)
            played = 'pass' if report['passed'] else 'fail'
            print(f"  robot: {'PASSED' if report['passed'] else 'FAILED'} {len(report['checks'])} checks, page {len(html) // 1024} KB")
            for item in report['checks']:
                if item.get('ok') is not True:
                    print('  robot:', json.dumps(item, ensure_ascii=False)[:600])
            try:
                sheet(shots, SHOTS / f'{path.stem}.jpg')
                print(f'  sheet: {SHOTS / (path.stem + ".jpg")}')
            except Exception as exc:  # a missing picture is reported, not fatal
                print('  sheet: not made', type(exc).__name__)
        key = f'{path.parent.name}/{path.name}'
        if key in entries:
            entry = entries[key]
            entry['check'], entry['robot'], entry['checked_at'] = result, played, time.strftime('%Y-%m-%d %H:%M')
            if entry['status'] == 'todo':
                entry['status'] = 'drafted'
            changed = True
    if changed:
        write(list(entries.values()))


def done(args):
    entries = read()
    for entry in entries:
        if entry['subskill_id'] == args[0]:
            if entry['check'] != 'pass' or entry['robot'] != 'pass':
                print('not marked: the lesson has not passed the checker and the robot')
                return
            entry['status'], entry['note'] = 'done', ' '.join(args[1:])[:300]
    write(entries)


def stats(_args):
    entries = read()
    total = len(entries)
    by = {}
    for e in entries:
        key = (e['grade'], e['subject'])
        d, t = by.get(key, (0, 0))
        by[key] = (d + (e['status'] == 'done'), t + 1)
    print(f"done {sum(e['status'] == 'done' for e in entries)} of {total}")
    for (grade, subject), (d, t) in by.items():
        if d:
            print(f'  {grade:>10} {subject:12} {d}/{t}')


COMMANDS = {'init': init, 'next': next_, 'brief': brief, 'pieces': pieces, 'check': check, 'done': done, 'stats': stats}

if __name__ == '__main__':
    COMMANDS[sys.argv[1]](sys.argv[2:])
