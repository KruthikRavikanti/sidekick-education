"""Collects the testers' verdict files into shells/verdicts.json ({slug: FAB, GOOD or MID}), which the shelf uses to prefer the games people like."""
import json
from pathlib import Path
R = Path(__file__).resolve().parents[2]; out = {}; real = {p.name for p in (R / 'data/games/shells').iterdir()}
for f in sorted((R / 'tools/m8/final').glob('verdict-*.txt')):
    for line in f.read_text().splitlines():
        a = [x.strip() for x in line.split('|')]
        if len(a) > 1 and a[0] in real and a[1] in ('FAB', 'GOOD', 'MID'): out[a[0]] = a[1]
(R / 'backend/games/kit/shells/verdicts.json').write_text(json.dumps(dict(sorted(out.items())), indent=0) + '\n'); v = list(out.values()); print(len(v), {k: v.count(k) for k in ('FAB', 'GOOD', 'MID')})
