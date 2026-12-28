#!/usr/bin/env python3
"""tools/m8/art.py find <word> [word...]   drawn pictures (emoji) whose name has any of the words
   tools/m8/art.py has <emoji...>            which of these have a drawn picture
   tools/m8/art.py all                       every picture, one line"""
import json, sys
from pathlib import Path
N = json.load(open(Path(__file__).with_name('pictures.json'))); a = sys.argv[1:]
if a[:1] == ['find']: print('  '.join(f'{e} {n}' for e, n in N.items() if any(w.lower() in n.lower() for w in a[1:])))
elif a[:1] == ['has']: print('  '.join(f"{e} {'yes' if e.replace(chr(0xFE0F), '') in N else 'NO'}" for e in a[1:]))
else: print(''.join(N))
