#!/usr/bin/env python3
"""tools/m8/final.py K N : the last test. Plays share K of N of ALL games (old and new) from start to finish: check.py (two seeds, a miss and a fix, random taps) and lesson.py.
Results are kept in tools/m8/final/K.json, one stamp for each clean game, so a second run only plays what is not clean yet or was changed since.
   --list shows who still has open games   --todo K N lists the open ones of a share"""
import concurrent.futures as cf, hashlib, json, subprocess, sys
from pathlib import Path
R = Path(__file__).resolve().parents[2]; G = R / 'data/games/shells'; SH = R / 'backend/games/kit/shells'; OUT = Path(__file__).parent / 'final'; OUT.mkdir(exist_ok=True)
def stamp(d):
    sh = json.loads((d / 'meta.json').read_text())['shell']; h = hashlib.sha1()
    for p in (d / 'game.js', SH / f'{sh}.js'): h.update(p.read_bytes())
    return h.hexdigest()[:10]
allg = sorted(G.iterdir()); share = lambda k, n: allg[k - 1::n]
if '--list' in sys.argv:
    n = int(sys.argv[1]); tot = 0
    for k in range(1, n + 1):
        f = OUT / f'{k}.json'; ok = json.loads(f.read_text()) if f.is_file() else {}; left = [d.name for d in share(k, n) if ok.get(d.name) != stamp(d)]; tot += len(left); print(k, f'{len(share(k, n)) - len(left)} clean, {len(left)} open', ' '.join(left[:6]))
    print('open in all:', tot, 'of', len(allg)); sys.exit()
k, n = int(sys.argv[1]), int(sys.argv[2]); f = OUT / f'{k}.json'; ok = json.loads(f.read_text()) if f.is_file() else {}; todo = [d for d in share(k, n) if ok.get(d.name) != stamp(d)]
if '--todo' in sys.argv: print('\n'.join(d.name for d in todo)); sys.exit()
def one(d):
    s0 = stamp(d); out = []
    for tool in ('check.py', 'lesson.py'):
        for turn in range(2):   # a browser that hiccups gets one more try
            try: r = subprocess.run([sys.executable, str(Path(__file__).parent / tool), d.name], capture_output=True, text=True, timeout=420, cwd=R); t = r.stdout + r.stderr[-300:]
            except subprocess.TimeoutExpired: t = 'FIX   took longer than 7 minutes'
            good = f'OK    {d.name}' in t and 'FIX' not in t
            if good: break
        if not good: out.append(f'[{tool}] ' + ' | '.join(l.strip() for l in t.splitlines() if l.strip() and not l.startswith(('OK', '1 of', '0 of')))[:600])
    return d.name, s0, out
with cf.ThreadPoolExecutor(3) as ex:
    for i, (name, s0, out) in enumerate(ex.map(one, todo), 1):
        if out: ok.pop(name, None); print(f'FIX   {name}\n   ' + '\n   '.join(out), flush=True)
        else: ok[name] = s0; print(f'ok {i}/{len(todo)} {name}', flush=True)
        f.write_text(json.dumps(ok, indent=0, sort_keys=True))
print('open:', [d.name for d in share(k, n) if ok.get(d.name) != stamp(d)])
