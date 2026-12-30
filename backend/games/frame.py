"""Builds the one self-contained HTML document a generated game runs in.

The document carries the kit, the fonts and the game inline, so it never needs the
network. It is served with a Content-Security-Policy that includes `sandbox`, which
gives it an opaque origin: no cookies, no storage, no access to the Sidekick app.
"""
import base64
import hashlib
import json
import re
import secrets
from functools import lru_cache
from pathlib import Path

KIT_VERSION = 'kit-1'
ROOT = Path(__file__).resolve().parents[2]
KIT_DIR = Path(__file__).resolve().parent / 'kit'

_FETCH_POLICY = (
    "default-src 'none'; script-src 'nonce-{nonce}'; style-src 'unsafe-inline'; img-src data: blob:; "
    "font-src data:; media-src data: blob:; connect-src 'none'; frame-src 'none'; child-src 'none'; "
    "worker-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'"
)


def _data_uri(path, mime):
    return f'data:{mime};base64,' + base64.b64encode(path.read_bytes()).decode('ascii')


@lru_cache(maxsize=4)
def kit_assets(version=KIT_VERSION):
    if version != KIT_VERSION:
        raise ValueError('Unknown kit version')
    css = (KIT_DIR / 'kit.css').read_text(encoding='utf-8')
    css = css.replace('__SK_FONT_FREDOKA__', _data_uri(ROOT / 'public/fonts/fredoka-latin.woff2', 'font/woff2'))
    css = css.replace('__SK_FONT_NUNITO__', _data_uri(ROOT / 'public/fonts/nunito-latin.woff2', 'font/woff2'))
    css = css.replace('__SK_MASCOT__', _data_uri(ROOT / 'public/sidekick-mascot.svg', 'image/svg+xml'))
    # play.js adds the ready-made play patterns (Sidekick.play) on top of the kit's public API.
    return css, (KIT_DIR / 'kit.js').read_text(encoding='utf-8') + '\n' + (KIT_DIR / 'play.js').read_text(encoding='utf-8')


_SHELL_NAME = re.compile(r"""\bshell\s*:\s*['"]([a-z][a-z0-9_]{0,30})['"]""")


def shell_assets(code):
    """The game shells a game names (Sidekick.shell), with their shared core. Empty for every other game.

    A game that builds its own scene can borrow the shared pieces too: naming `Sidekick.shell.kit` loads them without a shell.
    """
    shells = KIT_DIR / 'shells'
    names = sorted({name for name in _SHELL_NAME.findall(code or '') if name not in ('core', 'look', 'pieces') and (shells / f'{name}.js').is_file()})
    borrows = 'Sidekick.shell.kit' in (code or '')
    if not borrows and (not names or 'Sidekick.shell' not in code):
        return ''
    source = {name: (shells / f'{name}.js').read_text(encoding='utf-8') for name in ['core', 'look', 'pieces', *names]}
    if not borrows and not any(re.search(r'\bK\.(?:fx|P)\b', source[name]) for name in names):
        source.pop('pieces')   # effects and painted things, only for a shell that uses them
    fonts = _sleek_fonts() if any('sleek:' in source[name] for name in names) else ''
    spares = _spares().get(_digest(code), '[]')
    return '\n'.join([fonts, _shell_art(source, names, code + spares), f'window.__SK_SPARES = {spares};', *source.values()])


def _digest(code):
    return hashlib.sha256(code.encode('utf-8')).hexdigest()


@lru_cache(maxsize=1)
def _spares():
    """The spare puzzles in spares.json, as {digest of the game's source: puzzles as JSON}.

    A spare is the opening example of a ready-made game whose own puzzles are all played by the child. It was written for
    that one game, so it goes only to a game with exactly that source, never to one the model wrote with the same title.
    """
    path, found = KIT_DIR / 'shells' / 'spares.json', {}
    for slug, puzzles in (json.loads(path.read_text(encoding='utf-8')) if path.is_file() else {}).items():
        game = ROOT / 'data' / 'games' / 'shells' / slug / 'game.js'
        if game.is_file():
            found[_digest(game.read_text(encoding='utf-8'))] = json.dumps(puzzles, ensure_ascii=False)
    return found


_EMOJI = re.compile('[\U0001F000-\U0001FAFF\u2300-\u23FF\u2600-\u27BF\u2B00-\u2BFF](?:\uFE0F?\u200D[\U0001F000-\U0001FAFF\u2600-\u27BF])*')


@lru_cache(maxsize=1)
def _art():
    path = KIT_DIR / 'shells' / 'art.json'
    return json.loads(path.read_text(encoding='utf-8')) if path.is_file() else {}


@lru_cache(maxsize=1)
def _sleek_fonts():
    """Lexend (SIL Open Font License) for the grown-up look. Only a game in a sleek world carries it."""
    files = {weight: ROOT / 'public' / 'fonts' / f'lexend-latin-{weight}.woff2' for weight in (400, 500, 600, 700)}
    return 'window.__SK_SLEEK_FONTS = ' + json.dumps({w: base64.b64encode(p.read_bytes()).decode('ascii') for w, p in files.items() if p.is_file()}) + ';'


def _shell_art(source, names, code):
    """The drawn pictures (art.json) for the emoji this game can show, and no others, so a game stays small."""
    worlds = '\n'.join(line for line in source['look'].splitlines() for name in names if line.startswith(f'    {name}: '))
    seen = set(_EMOJI.findall('\n'.join([source['core'], worlds, code, *(source[name] for name in names)])))
    art = {key: _art()[key] for key in sorted({emoji.replace('\uFE0F', '') for emoji in seen}) if key in _art()}
    return 'window.__SK_SHELL_ART = ' + json.dumps(art, ensure_ascii=False) + ';'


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


def _inline_script(source):
    """Keep a script from ending its own tag or opening an HTML comment, whatever the checks let through."""
    return re.sub(r'</(script)', r'<\\/\1', source, flags=re.I).replace('<!--', '<\\!--')


def build_document(code, css='', *, seed=None, title='Sidekick game', kit_version=KIT_VERSION, nonce=None, token=None, play=0, first_seed=None):
    """Return (html, nonce). `code` and `css` must already have passed checks.static_issues.

    `play` counts the times this child finished this game before, and `first_seed` is the seed of the first of those runs.
    A ready-made world deals its puzzles from them, so playing again is not the same rounds (core.js, `deal`).
    """
    kit_css, kit_js = kit_assets(kit_version)
    extra = shell_assets(code)
    if extra:
        kit_js = kit_js + '\n' + extra
    nonce = nonce or secrets.token_urlsafe(18)
    token = token or secrets.token_urlsafe(24)
    if not all(ch.isalnum() or ch in '-_' for ch in token):
        raise ValueError('Invalid message token')
    kit_js = kit_js.replace('__SK_MESSAGE_TOKEN__', token)
    if '<' in (css or ''):
        # Markup has no place in a stylesheet, and '</style>' would let it out of its tag.
        raise ValueError('Invalid game stylesheet')
    init = json.dumps({'seed': int(seed) if seed is not None else None, 'kit': kit_version, 'play': int(play), 'first': int(first_seed) if first_seed is not None else None})
    safe_title = ''.join(ch for ch in str(title) if ch.isalnum() or ch in ' -:,!?\'')[:80]
    html = (
        '<!doctype html>\n<html lang="en"><head><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width, initial-scale=1">'
        f'<meta http-equiv="Content-Security-Policy" content="{content_security_policy(nonce, header=False)}">'
        f'<title>{safe_title}</title>\n<style>{kit_css}</style>\n<style>{css or ""}</style></head>\n'
        '<body><div id="sk-root"></div>\n'
        f'<script nonce="{nonce}">window.__SK_INIT={init};</script>\n'
        f'<script nonce="{nonce}">{_inline_script(kit_js)}</script>\n'
        f'<script nonce="{nonce}">\n{_inline_script(code)}\n</script>\n</body></html>\n'
    )
    return html, nonce
