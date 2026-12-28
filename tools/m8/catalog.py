#!/usr/bin/env python3
"""tools/m8/catalog.py : writes backend/games/kit/shells/WORLDS.md, the list of every game world with its own look: what it is, its grades, its skills and its games."""
import json, re
from pathlib import Path
R = Path(__file__).resolve().parents[2]; SH = R / 'backend/games/kit/shells'; G = R / 'data/games/shells'
SK = {s['subskill_id']: s for s in json.load(open(R / 'data/sidekick_skill_map_v2.json'))}; order = ['K', '1', '2', '3', '4', '5', '6', '7', '8']
games = {}
for d in sorted(G.iterdir()):
    m = json.loads((d / 'meta.json').read_text(encoding='utf-8')); games.setdefault(m['shell'], []).append((d.name, m))
rows = []
for f in sorted(SH.glob('*.js')):
    if f.stem in ('core', 'look', 'pieces') or not re.search(r'\bK\.look\(', f.read_text(encoding='utf-8')) or f.stem not in games: continue
    head = f.read_text(encoding='utf-8').split('*/')[0].replace('/*', ''); text = ' '.join(head.split()); text = re.sub(r'^Sidekick game shell:\s*\w+\.\s*', '', text); text = re.sub(r'\.js\b', '_js', text); text = ' '.join(x for x in re.split(r'(?<=[.!?])\s+', text) if not re.search(r'core_js|look_js|KIT\.md|"Game shells"', x)).replace('_js', '.js')
    if len(text) < 60: text = (text + ' ' + games[f.stem][0][1]['premise']).strip()
    line = ' '.join(re.split(r'(?<=[.!?])\s+', text)[:3])[:330]; gs = games[f.stem]; gr = sorted({str(SK[m['subskillId']]['grade']) for _, m in gs}, key=order.index)
    rows.append((order.index(gr[0]), f.stem, gr, line, gs))
rows.sort(key=lambda r: (r[0], r[1])); n = sum(len(r[4]) for r in rows)
out = ['# The game worlds', '', f'{len(rows)} worlds, {n} games, kindergarten to grade 8. Written by `tools/m8/catalog.py`; do not edit by hand.', '',
       'Each world is one file here. Its opening comment lists every key a game can fill in, with examples and limits. The app\'s game writer', 'gets the worlds that fit the skill at hand by itself (`prompts.worlds_for`), so this list is for people.', '']
for _, sh, gr, line, gs in rows:
    out += [f"## {gs[0][1]['title'].split(':')[0]} (`{sh}`), " + ('grade ' if len(gr) == 1 else 'grades ') + ', '.join(gr), '', line, ''] + [f"- {m['title'].split(': ', 1)[-1]}: {SK[m['subskillId']]['subskill']} (`{m['subskillId']}`)" for _, m in gs] + ['']
(SH / 'WORLDS.md').write_text('\n'.join(out), encoding='utf-8'); print(len(rows), 'worlds', n, 'games', len('\n'.join(out)) // 1000, 'KB')
