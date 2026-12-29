#!/usr/bin/env python3
"""tools/m8/preview.py <out dir> : a playable page with every game made in a world that brings its own look (the new K to 8 math games).
One small file per world (its pictures, its shell and its games), one shared kit file, one page (play.html#<slug>) that puts a game together."""
import html, json, os, re, subprocess, sys
from pathlib import Path
from PIL import Image
R = Path(__file__).resolve().parents[2]; sys.path.insert(0, str(R)); HERE = R / 'tools/m8'
for line in (HERE / '.env').read_text().splitlines() if (HERE / '.env').is_file() else []: k, v = line.replace('export ', '').split('=', 1); os.environ[k] = v
from backend.games import frame
OUT = Path(sys.argv[1]); SH = R / 'backend/games/kit/shells'; G = R / 'data/games/shells'; TH = HERE / 'out/thumbs'
for d in ('w', 't'): (OUT / d).mkdir(parents=True, exist_ok=True)
TH.mkdir(parents=True, exist_ok=True)
SK = {s['subskill_id']: s for s in json.load(open(R / 'data/sidekick_skill_map_v2.json'))}
read = lambda p: Path(p).read_text(encoding='utf-8')
new = {p.stem for p in SH.glob('*.js') if p.stem not in ('core', 'look', 'pieces')}   # every world: the older ones have new hands too
who = {}
for l in read(HERE / 'plan.txt').splitlines():
    if not l.startswith('#'): b, sh, w = [t.strip() for t in l.split('|')[:3]]; who[sh] = (b, re.sub(r'\s*\(this world exists.*', '', w))
games = {}
for d in sorted(G.iterdir()):
    m = json.loads(read(d / 'meta.json'))
    if m['shell'] in new: games[d.name] = dict(m, code=read(d / 'game.js'))
css, kit = frame.kit_assets(); srcs = {n: read(SH / f'{n}.js') for n in ('core', 'look', 'pieces')}
(OUT / 'kit.css').write_text(css, encoding='utf-8')
(OUT / 'kit.js').write_text('\n'.join([kit.replace('__SK_MESSAGE_TOKEN__', 'preview'), frame._sleek_fonts(), *srcs.values()]), encoding='utf-8')
safe = lambda t: t.replace('</script', '<\\/script')
worlds = {}; import zlib; packs = {}; pack = lambda w: f'p{zlib.crc32(w.encode()) % 16:02d}'   # 16 files hold all the worlds, so an update is a short list
for slug, g in games.items(): worlds.setdefault(g['shell'], []).append(slug)
todo = []
for sh, slugs in worlds.items():
    src = read(SH / f'{sh}.js'); both = {**srcs, sh: src}; code = '\n'.join(games[s]['code'] for s in slugs)
    body = frame._shell_art(both, [sh], code) + '\nwindow.__WORLD=function(){\n' + src + '\n};\nwindow.__GAMES={' + ',\n'.join(json.dumps(s) + ':function(){\n' + games[s]['code'] + '\n}' for s in slugs) + '};\n'
    packs.setdefault(pack(sh), {})[sh] = safe(body)
    for s in slugs:
        stamp = TH / f'{s}.txt'; key = str(hash((src, games[s]['code'])) & 0xffffffff) if False else str(len(src)) + ':' + str(sum(map(ord, src)) + sum(map(ord, games[s]['code'])))
        if not (TH / f'{s}.jpg').is_file() or not stamp.is_file() or stamp.read_text() != key:
            page, nonce = frame.build_document(games[s]['code'], '', seed=7); (HERE / 'out' / f'{s}.html').write_text(page, encoding='utf-8'); (HERE / 'out' / f'{s}.csp').write_text(frame.content_security_policy(nonce).replace("; frame-ancestors 'self'", '')); todo.append(s); stamp.write_text(key)
if todo: half = (len(todo) + 1) // 2; ps = [subprocess.Popen(['node', 'thumb.mjs', 'out', 'out/thumbs', *part], cwd=HERE) for part in (todo[:half], todo[half:]) if part]; [p.wait() for p in ps]
for f in [*(OUT / 'w').glob('*'), *(OUT / 't').glob('*')]: f.unlink()
spot = {}
for k, ws in packs.items():
    (OUT / 'w' / f'{k}.js').write_text('window.__PACK={' + ',\n'.join(f'{json.dumps(w)}:function(){{\n{b}\n}}' for w, b in ws.items()) + '};\n', encoding='utf-8')
    cols = max(len(worlds[w]) for w in ws); S = Image.new('RGB', (240 * cols, 238 * len(ws)), '#cbd5e1')
    for j, w in enumerate(ws):
        for i, s in enumerate(worlds[w]):
            if (TH / f'{s}.jpg').is_file(): S.paste(Image.open(TH / f'{s}.jpg').convert('RGB').resize((240, 238), Image.LANCZOS), (240 * i, 238 * j))
            spot[s] = (k, i, j, cols, len(ws))
    S.save(OUT / 't' / f'{k}.webp', quality=78, method=5)
(OUT / 'play.html').write_text('''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Sidekick game</title><link rel="stylesheet" href="kit.css"><style>html,body{margin:0;background:transparent}body{padding:4px}</style></head><body><div id="sk-root"></div><script>
(function(){var p=decodeURIComponent(location.hash.slice(1)).split('/'),world=p[0],slug=p[1];window.__SK_INIT={"seed":Math.floor(Math.random()*900000)+1,"kit":"kit-1"};
function load(src,then){var s=document.createElement('script');s.src=src;s.onload=then;s.onerror=function(){document.getElementById('sk-root').textContent='This game did not load. Try again.'};document.body.appendChild(s)}
if(/^p\\d\\d$/.test(p[2]))load('w/'+p[2]+'.js',function(){window.__PACK[world]();load('kit.js',function(){window.__WORLD();window.__GAMES[slug]()})})})();
</script></body></html>''', encoding='utf-8')
grade = lambda s: str(SK[s]['grade']) if SK[s]['subject'] == 'Math' else 'Reading'; order = ['K', '1', '2', '3', '4', '5', '6', '7', '8', 'Reading']; E = html.escape
data = {s: [g['title'], ('Kindergarten' if str(SK[g['subskillId']]['grade']) == 'K' else 'Grade ' + str(SK[g['subskillId']]['grade'])), SK[g['subskillId']]['subskill'], g['shell'], grade(g['subskillId']), pack(g['shell'])] for s, g in games.items()}
def tile(s):
    g = games[s]; fam, _, name = g['title'].partition(': '); k, i, j, c, n = spot[s]; d = data[s]
    return f'<button class="tile" type="button" data-g="{s}" aria-pressed="false"><i class="pic" style="background-image:url(t/{k}.webp);background-size:{c * 100}% {n * 100}%;background-position:{(100 * i / (c - 1)) if c > 1 else 0:.3f}% {(100 * j / (n - 1)) if n > 1 else 0:.3f}%"></i><b>{E(fam)}</b><span>{E(name)}</span><small>{E(d[2])}</small></button>'
panels = tabs = ''
have = [g for g in order if any(d[4] == g for d in data.values())]
for g in have:
    ss = sorted((s for s in games if data[s][4] == g), key=lambda s: (list(who).index(games[s]['shell']) if games[s]['shell'] in who else 999, s))
    tabs += f'<button type="button" data-c="{g}" aria-pressed="false">{g if g in ("K", "Reading") else "Grade " + g} <i>{len(ss)}</i></button>'; panels += f'<section class="grid" data-p="{g}" hidden>' + ''.join(map(tile, ss)) + '</section>'
page = read(HERE / 'preview.html').replace('%%TABS%%', tabs).replace('%%PANELS%%', panels).replace('%%N%%', str(len(games))).replace('%%W%%', str(len(worlds))).replace('%%DATA%%', json.dumps({s: d for s, d in data.items()}, ensure_ascii=False).replace('</', '<\\/'))
(OUT / 'index.html').write_text(page, encoding='utf-8')
print(len(games), 'games', len(worlds), 'worlds', round(sum(f.stat().st_size for f in OUT.rglob('*') if f.is_file()) / 1e6, 1), 'MB', sum(1 for f in OUT.rglob('*') if f.is_file()), 'files')
