#!/usr/bin/env python3
"""tools/m8/skill.py <skill id...>   what a skill is, its known slip, and sample questions
   tools/m8/skill.py me <Name>       your worlds, with every skill in them, and which games exist already"""
import json, sys
from pathlib import Path
R = Path(__file__).resolve().parents[2]; M = {s['subskill_id']: s for s in json.load(open(R / 'data/sidekick_skill_map_v2.json'))}
def show(k):
    s = M[k]; print(f"  {k} (grade {s['grade']}) {s['subskill']}\n      part of: {s['skill']}\n      known slip: {s['common_misconception']}" + (f"  [{s['error_signature']}]" if s.get('error_signature') else '') + f"\n      like: {s.get('p1_q')} -> {s.get('p1_a')}   |   {s.get('p2_q')} -> {s.get('p2_a')}")
have = {}
for m in (R / 'data/games/shells').glob('*/meta.json'): d = json.load(open(m)); have.setdefault(d['subskillId'], []).append(d['shell'] + ':' + m.parent.name)
if sys.argv[1:2] == ['me']:
    for l in open(Path(__file__).with_name('team.txt')):
        n, taste, weak = [t.strip() for t in l.split('|')]
        if n.lower() == sys.argv[2].lower(): print(f'You are {n}. Your taste: {taste}. Let it show in your worlds. Your weak side: {weak}.')
    for l in open(Path(__file__).with_name('plan.txt')):
        if l.startswith('#'): continue
        b, sh, w, h, sk = [t.strip() for t in l.split('|')]
        if b.lower() != sys.argv[2].lower(): continue
        print(f'\n=== {w}   (shell file: {sh}.js)\n{h}')
        for k in sk.split():
            show(k); mine = [x for x in have.get(k, []) if x.startswith(sh + ':')]
            if mine: print('      DONE: ' + ', '.join(mine))
elif sys.argv[1:2] == ['one']:
    for k, m in M.items():
        if m['subject'] == 'Math' and str(m['grade']) in sys.argv[2:] and len(have.get(k, [])) == 1: print(f"  {k}  {m['subskill']}  (has {have[k][0]})")
else:
    for k in sys.argv[1:]: show(k)
