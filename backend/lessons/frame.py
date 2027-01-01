"""Builds the one self-contained page a lesson plays in.

The page carries the player, the few kit pieces this lesson uses, the lesson itself, its sound and the fonts
inline, so it never needs the network. Like a game, it is served with a Content-Security-Policy that includes
`sandbox`, which gives it an opaque origin: no cookies, no storage, no access to the Sidekick app. The lesson
is our own player playing data, so this is the last lock, not the only one (see engine/dev/kitedit.py).
"""
import base64
import json
import re
import secrets
from functools import lru_cache
from pathlib import Path

from .engine.kit import assemble

FRAME_VERSION = 'lesson-1'   # names the messages between the page and the app around it
ROOT = Path(__file__).resolve().parents[2]
PLAYER = Path(__file__).resolve().parent / 'engine' / 'player'

_FETCH_POLICY = (
    "default-src 'none'; script-src 'nonce-{nonce}'; style-src 'unsafe-inline'; img-src data: blob:; "
    "font-src data:; media-src data: blob:; connect-src 'none'; frame-src 'none'; child-src 'none'; "
    "worker-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'"
)


def content_security_policy(nonce, *, header=True):
    policy = _FETCH_POLICY.format(nonce=nonce)
    # `sandbox` and `frame-ancestors` only work as a response header, not in <meta>.
    return policy + "; sandbox allow-scripts; frame-ancestors 'self'" if header else policy


def frame_headers(nonce):
    return {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Security-Policy': content_security_policy(nonce),
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'no-referrer',
        'Cross-Origin-Resource-Policy': 'same-origin',
        'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), clipboard-read=(), clipboard-write=()',
        'Cache-Control': 'no-store',
    }


def _font(path, family, weights):
    data = base64.b64encode(path.read_bytes()).decode('ascii')
    return f"@font-face{{font-family:{family};src:url(data:font/woff2;base64,{data}) format('woff2');font-weight:{weights};font-display:swap}}"


@lru_cache(maxsize=1)
def _assets():
    """The parts of the page that are the same for every lesson: (template, styles, player script)."""
    template = (PLAYER / 'frame.template.html').read_text(encoding='utf-8')
    fonts = _font(ROOT / 'public/fonts/fredoka-latin.woff2', 'Fredoka', '300 700') + _font(ROOT / 'public/fonts/nunito-latin.woff2', 'Nunito', '200 1000')
    css = (PLAYER / 'app.css').read_text(encoding='utf-8')
    # The kit gallery is a lab page. In the app the player is handed an empty catalog.
    player = (PLAYER / 'player.js').read_text(encoding='utf-8').replace('/*CATALOG*/{}', '{}')
    return template, fonts, css, player


def _inline_script(source):
    """Keep a script from ending its own tag or opening an HTML comment."""
    return re.sub(r'</(script)', r'<\\/\1', source, flags=re.I).replace('<!--', '<\\!--')


def _inline_json(value):
    """JSON that is safe inside a <script>: no tag can close and no comment can open."""
    return json.dumps(value, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/').replace('<!--', '<\\!--').replace('\u2028', '\\u2028').replace('\u2029', '\\u2029')


def pieces_used(lesson):
    """The piece types a lesson puts on the board, in the order they first appear."""
    found = []

    def walk(value):
        if isinstance(value, dict):
            if value.get('op') == 'put' and isinstance(value.get('piece'), str) and value['piece'] not in found:
                found.append(value['piece'])
            for item in value.values():
                walk(item)
        elif isinstance(value, list):
            for item in value:
                walk(item)

    walk(lesson.get('parts', []))
    walk(lesson.get('clips', {}))
    return found


def kit_bundle(lesson):
    """The kit script for one lesson: the helpers and only the pieces it uses. Stored with the lesson, so the
    lesson a child plays is the one the robot played, whatever happens to the kit later."""
    return assemble.bundle(pieces_used(lesson) or None)


def build_document(lesson, bundle_js, audio=None, *, token=None, nonce=None, next_label=None, another=False):
    """Return (html, nonce) for a checked lesson. `audio` maps a clip id to its MP3 bytes; without it the
    lesson plays with words only. `another`: whether the page shows "Show me another way" (backend/lessons/another.py), which
    only works where the app around it can make one."""
    template, fonts, css, player = _assets()
    nonce = nonce or secrets.token_urlsafe(18)
    token = token or secrets.token_urlsafe(24)
    if not all(ch.isalnum() or ch in '-_' for ch in token) or not all(ch.isalnum() or ch in '-_' for ch in nonce):
        raise ValueError('Invalid frame token')
    sound = {clip: 'data:audio/mpeg;base64,' + base64.b64encode(data).decode('ascii') for clip, data in (audio or {}).items()}
    frame = {'kit': FRAME_VERSION, 'token': token, 'lesson': lesson, 'audio': sound, 'next': str(next_label)[:40] if next_label else None, 'another': bool(another)}
    title = ''.join(ch for ch in str(lesson.get('title') or 'Sidekick lesson') if ch.isalnum() or ch in " -:,!?'")[:80]
    html = template.replace('__TITLE__', title).replace('__CSP__', content_security_policy(nonce, header=False)).replace('__NONCE__', nonce)
    html = html.replace('/*FONTCSS*/', fonts).replace('/*PIECECSS*/', css)
    html = html.replace('/*PIECEJS*/', _inline_script(bundle_js)).replace('/*PLAYERJS*/', _inline_script(player))
    # The lesson goes in last, so nothing in it can be mistaken for one of the marks above.
    return html.replace('/*FRAME*/null', _inline_json(frame)), nonce
