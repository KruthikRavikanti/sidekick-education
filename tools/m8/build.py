#!/usr/bin/env python3
"""tools/m8/build.py slug... : only make the page of a game (out/<slug>.html), for intro.mjs and songs.mjs"""
import sys; from pathlib import Path
R = Path(__file__).resolve().parents[2]; sys.path.insert(0, str(R)); from backend.games import frame
for s in sys.argv[1:]:
    h, n = frame.build_document((R / f'data/games/shells/{s}/game.js').read_text(encoding='utf-8'), '', seed=7); (R / f'tools/m8/out/{s}.html').write_text(h, encoding='utf-8'); (R / f'tools/m8/out/{s}.csp').write_text(frame.content_security_policy(n).replace("; frame-ancestors 'self'", ''))
