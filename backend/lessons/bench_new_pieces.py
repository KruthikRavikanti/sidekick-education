"""A cold test of building a missing kit piece with the real lesson model. Made-up data only.

    python -m backend.lessons.bench_new_pieces

Part A: three kit requests straight to the piece builder and the gate (rounds, seconds, pass or not).
Part B: one whole lesson build from a made-up ribbon problem, where the writer's first answer is a kit request,
        then the real builder, gate, writer, robot and second reader (no voice).
Prints one JSON line per result; the photos are written under the scratch kit folder.
"""
import asyncio, base64, io, json, os, sys, tempfile, time
from pathlib import Path

work = Path(tempfile.mkdtemp(prefix='bench-pieces-'))
os.environ['SIDEKICK_KIT_DIR'] = str(work / 'kit')

from backend.lessons import build, newpiece, voice                           # noqa: E402
from backend.lessons.engine.kit import catalog, coverage                     # noqa: E402
from backend.lessons.writer import ModelLessonAdapter                       # noqa: E402

REQUESTS = [
    {'kind': 'new action', 'piece': 'tape', 'need': 'The bar model needs a "cut" action that slides one labelled piece off the end of the bar, so the kid sees it taken away and the rest left behind.', 'why_nothing_fits': 'tape can relabel a piece but cannot show it being taken away'},
    {'kind': 'new piece', 'piece': '', 'need': 'A piggy bank: coins (pennies, nickels, dimes, quarters) drop in one at a time and the total in cents shows under it. The kid taps a coin to drop it in.', 'why_nothing_fits': 'coins shows a set of coins but nothing is added up as it goes in'},
    {'kind': 'new piece', 'piece': '', 'need': 'A stack of books whose heights are mixed numbers of inches (like 1 3/4), stacked one on another, with the total height written beside the stack as each book is added.', 'why_nothing_fits': 'no piece stacks lengths upward and adds mixed numbers as it goes'},
]


def out(**line):
    print('BENCH ' + json.dumps(line, ensure_ascii=False), flush=True)


def photo(tag, path):
    """A small JPEG of a picture, printed in pieces so the log can carry it (made-up data only)."""
    from PIL import Image
    im = Image.open(path).convert('RGB'); im.thumbnail((720, 720))
    buf = io.BytesIO(); im.save(buf, 'JPEG', quality=60); text = base64.b64encode(buf.getvalue()).decode()
    parts = [text[i:i + 3000] for i in range(0, len(text), 3000)]
    for i, part in enumerate(parts):
        print(f'BENCHPHOTO {tag} {i + 1}/{len(parts)} {part}', flush=True)


async def part_a(adapter):
    brief = {'skill': {'name': 'Add and subtract mixed numbers'}, 'item': {'problem': 'made-up test problem', 'slip': ''}, 'pieces': {'suggested': ['tape']}}
    for request in REQUESTS:
        started = time.monotonic()
        made = await newpiece.make(request, brief, adapter)
        out(part='A', request=request['need'][:60], piece=made.name, rounds=made.rounds, model_calls=made.model_calls, seconds=round(time.monotonic() - started),
            sent_back=[h['problems'][:3] for h in made.history])


class FirstAsksForAPiece:
    """The real adapter, except that the writer's first answer is a kit request, so the new-piece path always runs."""
    def __init__(self, real):
        self.real, self.model, self.first = real, real.model, True

    def __getattr__(self, name):
        return getattr(self.real, name)

    async def write(self, brief, kit_md):
        if self.first:
            self.first = False
            return {'kit_request': {'kind': 'new action', 'piece': 'tape', 'need': 'The ribbon bar needs a "cut" action that takes the small and the large piece off the end of the ribbon, one at a time, so the kid sees what is left.', 'why_nothing_fits': 'tape can relabel a piece but cannot show it being cut off'}}
        return await self.real.write(brief, kit_md)


async def part_b(adapter):
    rows = json.loads(coverage.SKILLMAP.read_text())
    skill = next(r['subskill_id'] for r in rows if str(r.get('grade')) == '5' and 'word problem' in str(r.get('subskill', '')).lower() and 'fraction' in str(r.get('subskill', '')).lower())
    item = {'n': '10', 'ref': 'p10', 'problem': '10. A ribbon is 12 1/2 feet long. Maya cuts off a small piece that is 2 3/4 feet and a large piece that is 4 3/8 feet. How much ribbon is left?',
            'choices': [], 'context': [], 'kid_answer': '5 1/8', 'kid_work': '', 'answer': '', 'check': '', 'slip': '', 'subskill_id': skill, 'marked': 'not right',
            'confidence': 'clear', 'unsure': '', 'ask': True, 'hold': False}
    found = {'kid': {'grade': '5'}, 'page': {'title': 'Fractions practice', 'subject': 'Math'}, 'private': [], 'items': [item]}
    started = time.monotonic()
    result = await build.build_lesson(found, FirstAsksForAPiece(adapter), voice.SilentVoice(), review=True, lesson_id='bench', new_pieces=True)
    pieces = sorted({a.get('piece') for p in (result.lesson or {}).get('parts', []) for s in p.get('steps', []) for a in (s.get('do') or []) if isinstance(a, dict) and a.get('piece')})
    if result.ok:
        from backend.lessons.robot import run_robot
        shots = work / 'shots'
        await asyncio.to_thread(run_robot, result.lesson, result.bundle, shots_dir=shots)
        for f in sorted(shots.glob('turn*.png'))[:3] + sorted(shots.glob('phone-turn*.png'))[:1]:
            photo('lesson-' + f.stem, f)
        out(part='B-script', parts=[{'name': p.get('name'), 'say': [x if isinstance(x, str) else x.get('t') for s in p.get('steps', []) for x in (s.get('say') if isinstance(s.get('say'), list) else [s.get('say')] if s.get('say') else [])][:6],
                                     'turn': next((s['turn'].get('ask') for s in p.get('steps', []) if s.get('turn')), None)} for p in result.lesson.get('parts', [])])
    out(part='B', outcome=result.outcome, new_piece=result.new_piece, used_new_piece=bool(result.new_piece and result.new_piece in pieces), pieces=pieces,
        model_calls=result.model_calls, robot_runs=result.robot_runs, seconds=round(time.monotonic() - started),
        stages=[h['stage'] for h in result.history], sent_back=[h['problems'][:3] for h in result.history][:6],
        review=(result.review or {}).get('notes'))


async def main():
    adapter = ModelLessonAdapter()
    out(start=True, model=adapter.model, kit=len([p for p in catalog.PIECES.values() if p['status'] == 'ready']), folder=str(work))
    await part_a(adapter)
    await part_b(adapter)
    for f in sorted((work / 'kit' / 'photos').glob('*.png')):
        photo('piece-' + f.stem, f)
    log = work / 'kit' / 'CHANGELOG.json'
    out(changelog=json.loads(log.read_text()) if log.exists() else [])
    out(done=True, built=sorted(p.stem for p in (work / 'kit' / 'pieces').glob('*.js')))


if __name__ == '__main__':
    asyncio.run(main())
