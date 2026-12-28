#!/usr/bin/env python3
"""tools/m8/check.py slug... : everything a game must pass, in one command.
   words   titles, banned words, sentence length, no em dash, meta.json complete
   robot   scripts/game-robot.mjs on two seeds (72 checks each)
   play    pictures (tools/m8/out/<slug>.png), a miss and then a fix, 25 random taps a round, every hands-on area answers
   --quick robot on one seed and pictures only          --look pictures only"""
import json, os, re, subprocess, sys
from pathlib import Path
R = Path(__file__).resolve().parents[2]; sys.path.insert(0, str(R)); HERE = R / 'tools' / 'm8'
for line in (HERE / '.env').read_text().splitlines() if (HERE / '.env').is_file() else []:
    k, v = line.replace('export ', '').split('=', 1); os.environ[k] = v
from backend.games import checks, frame, robot
G = R / 'data' / 'games' / 'shells'
BANNED = re.compile(r"\b(gap|gaps|behind(?! (?:the|a|his|her|its|it|him)\b)|grade level|mistake pattern|wrong|incorrect|fail|failed|failure|stupid|dumb|bad job)\b", re.I)
SKILLS = {s['subskill_id']: s for s in json.load(open(R / 'data' / 'sidekick_skill_map_v2.json'))}

def words(slug):
    out, d = [], G / slug
    code, meta = (d / 'game.js').read_text(encoding='utf-8'), json.loads((d / 'meta.json').read_text(encoding='utf-8'))
    out += ['static: ' + x for x in checks.explain(code)]
    for k in ('subskillId', 'title', 'emoji', 'premise', 'idea', 'author', 'shell'):
        if not meta.get(k): out.append('meta.json has no ' + k)
    if meta.get('subskillId') not in SKILLS: out.append('unknown skill ' + str(meta.get('subskillId')))
    if meta.get('title') and meta['title'] not in code: out.append('the title in meta.json is not the title in game.js')
    if not 10 <= len(meta.get('premise', '')) <= 180: out.append('premise must be 10 to 180 characters')
    if '\u2014' in code + json.dumps(meta, ensure_ascii=False): out.append('no em dashes')
    shell = R / 'backend/games/kit/shells' / (meta.get('shell', '') + '.js')
    if not shell.is_file(): out.append('no such shell file ' + str(shell))
    else:
        src = shell.read_text(encoding='utf-8')
        if '\u2014' in src: out.append('no em dashes (shell)')
        for m in re.findall(r"'([^'\n]{12,})'|\"([^\"\n]{12,})\"", re.sub(r'/\*.*?\*/', '', src, flags=re.S)):
            t = m[0] or m[1]
            if re.search(r'[a-z] [a-z]', t) and '<' not in t and '{' not in t and BANNED.search(t): out.append('kind words: ' + t[:70])
        art = json.load(open(R / 'backend/games/kit/shells/art.json')); em = {e.replace('\uFE0F', '') for e in frame._EMOJI.findall(src + code)}
        no = sorted(e for e in em if e not in art and e not in '⚪▶◀⏲✖✔')
        if no: out.append('no drawn picture for: ' + ' '.join(no) + '  (python3 tools/m8/art.py has <emoji> finds others)')
    for t in re.findall(r"(?:ask|why|win|say|hint|premise|outro)\s*:\s*[\"']([^\"\n]*?)[\"']\s*[,}\n]", code):
        for s in re.split(r'(?<=[.!?])\s+', t):
            if len(s.split()) > (14 if meta['subskillId'][0] in 'K12345G' else 18): out.append(f'long sentence ({len(s.split())} words): {s[:80]}')
    return out

def bot(slug, seed):
    code = (G / slug / 'game.js').read_text(encoding='utf-8'); rep = robot.run_robot(code, '', seed=seed)
    return rep['passed'], [f"{c['name']}: {c['detail'][:230]}" for c in rep['checks'] if not c['ok']], rep['stats']

def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]; quick, look = '--quick' in sys.argv, '--look' in sys.argv; bad = 0
    work = HERE / 'out'; work.mkdir(exist_ok=True)
    for slug in args:
        lines = []
        try: lines += words(slug)
        except Exception as e: lines.append(f'words: {type(e).__name__} {e}')
        if not look:
            for seed in ([7] if quick else [1, 7]):
                try:
                    ok, fails, stats = bot(slug, seed); lines += [f'robot seed {seed}: {f}' for f in fails]
                    if ok and seed == 1 and stats.get('randomWins', 0) * 4 > stats.get('randomTrials', 1): lines.append(f"note: luck won {stats['randomWins']} of {stats['randomTrials']} solo rounds. Aim for fewer.")
                except Exception as e: lines.append(f'robot: {type(e).__name__} {str(e)[:300]}')
        html, nonce = frame.build_document((G / slug / 'game.js').read_text(encoding='utf-8'), '', seed=7)
        (work / f'{slug}.html').write_text(html, encoding='utf-8'); (work / f'{slug}.csp').write_text(frame.content_security_policy(nonce).replace("; frame-ancestors 'self'", ''))
        try:
            p = subprocess.run(['node', str(HERE / 'play.mjs'), slug, 'look' if (quick or look) else 'all'], capture_output=True, text=True, timeout=420, cwd=HERE); lines += [x for x in p.stdout.splitlines() if x.strip()]
            if p.returncode: lines.append('play: ' + p.stderr[-300:])
        except subprocess.TimeoutExpired: lines.append('play: took too long')
        real = [x for x in lines if not x.startswith('note:')]; bad += bool(real)
        print(('OK    ' if not real else 'FIX   ') + slug + ('' if not lines else '\n   ' + '\n   '.join(lines)), flush=True)
    print(f'{len(args) - bad} of {len(args)} clean. Pictures: tools/m8/out/<slug>.png'); sys.exit(1 if bad else 0)
main()
