#!/usr/bin/env python3
"""tools/m8/lesson.py [--look] slug... | all : the "Let's do one together" lesson in every round. It must reach the answer, and the round must be winnable after it."""
import os, subprocess, sys
from pathlib import Path
R = Path(__file__).resolve().parents[2]; sys.path.insert(0, str(R)); H = R / 'tools/m8'; G = R / 'data/games/shells'; (H / 'out').mkdir(exist_ok=True)
for l in (H / '.env').read_text().splitlines() if (H / '.env').is_file() else []: k, v = l.replace('export ', '').split('=', 1); os.environ[k] = v
from backend.games import frame
a = [x for x in sys.argv[1:] if not x.startswith('--')]; a = sorted(p.name for p in G.iterdir() if p.is_dir()) if a == ['all'] else a
for s in a:
    html, nonce = frame.build_document((G / s / 'game.js').read_text(encoding='utf-8'), '', seed=7)
    (H / f'out/{s}.html').write_text(html, encoding='utf-8'); (H / f'out/{s}.csp').write_text(frame.content_security_policy(nonce).replace("; frame-ancestors 'self'", ''))
sys.exit(subprocess.run(['node', 'lesson.mjs'] + [x for x in sys.argv[1:] if x.startswith('--')] + a, cwd=H).returncode)
