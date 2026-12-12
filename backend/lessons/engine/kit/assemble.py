"""Assemble the kit: helpers + one file per piece -> player/pieces.js, and read back every piece's spec
and what its code really offers (through Node) -> specs.json. Any mismatch between a spec and its code stops the build.

    python -m backend.lessons kit        assemble, check and rewrite the generated files

specs.json is committed, because the app reads the kit from it without needing Node; a test fails when it is stale.
player/pieces.js (the whole kit as one script) is only for the kit's own tests and is not committed.
A lesson's page never carries the whole kit: bundle(names) is the helpers plus the pieces that lesson uses."""
import collections, json, pathlib, re, subprocess, sys
HERE = pathlib.Path(__file__).parent; ROOT = HERE.parent
TAIL = "\nif (typeof document !== 'undefined' && document.head) { const st = document.createElement('style'); st.textContent = KIT.css.join('\\n'); document.head.appendChild(st); }\n"
# The kit is one strict-mode script. The helpers are frozen before the first piece file runs, each piece is frozen as it
# registers, and the registry is frozen after the last one. So a piece that tries to change a helper, another piece or
# the kit itself stops with an error the piece check sees, in place of quietly changing how other pieces draw.
# (A piece's state is its own: init() returns a fresh object each time.)
HEAD = "'use strict';\n"
def ice_helpers(names):   # straight after the helpers, before any piece file runs
    return '\n[' + ', '.join(n for n in names if n not in ('KIT', 'PIECES')) + '].forEach((o) => ICE(o)); Object.freeze(KIT);\n'
ICE_ALL = '\nICE(PIECES); ICE(KIT);\n'   # after the last piece
LOAD_LIMIT = 30   # seconds for the kit to load and every sample to draw once; it takes about one
NEED = ('what', 'use', 'params', 'ops', 'sample', 'group')   # a version number is optional: kit/CHANGELOG.json keeps the history
BOARD_OPS = {'put', 'putaway', 'wipe', 'mark', 'caption', 'slip', 'trick', 'celebrate'}
RESERVED = {'op', 'id', 'piece', 'at', 'when'}

def css_sel(css): return [s.strip() for s in re.sub(r'\{[^}]*\}', '\n', css).replace(',', '\n').split('\n') if s.strip()]
def css_claims(css):
    """The class names a stylesheet claims for itself: the first class of each selector."""
    return {m.group(1) for m in (re.match(r'\.([A-Za-z_][\w-]*)', s) for s in css_sel(css)) if m}
def css_bare(css):
    """Class names styled on their own (".top", ".top b"), which would land on any element that carries them."""
    return {m.group(1) for m in (re.match(r'\.([A-Za-z_][\w-]*)(?![\w.-])', s) for s in css_sel(css)) if m}
def css_uses(css): return set(re.findall(r'\.([A-Za-z_][\w-]*)', '\n'.join(css_sel(css))))

SHARED = {'scard', 'pool', 'kslot', 'kpick', 'kt', 'kb', 'kl', 'kv', 'krow', 'kcol', 'fr', 'sm', 'smr', 'smb', 'sma', 'frm', 'frmg', 'frmb', 'frmo', 'frmq', 'frms', 'ktag', 'kpage', 'khot', 'kprt', 'kprn', 'kws', 'kw', 'kwhs', 'kwho', 'kwhl', 'kwx', 'knd', 'kndr', 'kndb', 'kndo', 'knote', 'kline', 'kstack', 'kwup', 'kwtall'}   # helpers and the organizer factory own these
OLD = {'tw', 'tx', 'tb', 'coin', 'one', 'fl'}   # the first pieces keep their styles in the player's stylesheet

def css_clashes(files, styles):
    """A style name belongs to one piece. Two pieces must not share one, a piece must not pick up one of the player's own,
    and every rule must start with a class. This is what lets the gate test one piece without re-testing the rest."""
    css = {f.stem: styles.get(f.stem, '') for f in files}   # read from the running kit, so it does not matter how the file spells its css
    claims = {n: css_claims(c) for n, c in css.items()}; uses = {n: css_uses(c) for n, c in css.items()}
    app = css_bare((ROOT / 'player' / 'app.css').read_text()); out = []
    for n in sorted(css):
        loose = [s for s in css_sel(css[n]) if not s.startswith('.')]   # "svg text" or "b" would restyle every other piece on the board
        if loose: out.append(f'{n}: the style rule "{loose[0][:40]}" does not start with a class, so it would reach other pieces; start every rule with one of this piece\'s own class names')
        for c in sorted(claims[n] - SHARED):
            other = sorted(m for m in css if m != n and c in uses[m])
            if other: out.append(f'style name ".{c}" belongs to {n} but {" and ".join(other)} use it too: one of them must rename it')
        for c in sorted((uses[n] & app) - SHARED - OLD): out.append(f'{n}: style name ".{c}" already belongs to the player; pick another')
    return out

_OWNERS = None
def owners():
    """Names a piece file sets up for other pieces to use (ICO in pictures.js, SHAPES in polygon.js): {name: the piece that owns it}."""
    global _OWNERS
    if _OWNERS is None:
        _OWNERS = {n: f.stem for f in sorted((HERE / 'pieces').glob('*.js')) for n in re.findall(r'^(?:const|let|var|function\*?|class)\s+(\w+)', f.read_text(), re.M)}
    return _OWNERS

def leans_on(name):
    """The other pieces this piece needs: the ones it calls (PIECES.<other>) and the ones whose shared names it uses.
    A bundle that holds a piece holds these too."""
    text = (HERE / 'pieces' / f'{name}.js').read_text()
    called = {m for m in re.findall(r'\bPIECES\.(\w+)\b', text) if m != name and (HERE / 'pieces' / f'{m}.js').exists()}
    shared = {owner for n, owner in owners().items() if owner != name and re.search(r'\b' + re.escape(n) + r'\b', text)}
    return sorted(called | shared)

def bundle(names=None):
    """The kit as one script: the helpers, then the pieces, frozen. With a list of names, only those pieces and
    the pieces they call: that is what one lesson's page carries, so it stays small."""
    if names is None: files = sorted((HERE / 'pieces').glob('*.js'))
    else:
        helpers_text = (HERE / 'helpers.js').read_text()
        # The helpers themselves use names a piece file sets up (the picture set in pictures.js), so every bundle holds those pieces.
        want, todo = set(), list(names) + sorted({owner for n, owner in owners().items() if re.search(r'\b' + re.escape(n) + r'\b', helpers_text)})
        while todo:
            n = todo.pop()
            if n in want: continue
            if not (HERE / 'pieces' / f'{n}.js').exists(): raise KeyError(f'there is no piece called "{n}"')
            want.add(n); todo += leans_on(n)
        files = [HERE / 'pieces' / f'{n}.js' for n in sorted(want)]
    helpers = (HERE / 'helpers.js').read_text(); shared = re.findall(r'^const (\w+)', helpers, re.M)
    return HEAD + helpers + ice_helpers(shared) + '\n'.join(f.read_text() for f in files) + TAIL + ICE_ALL

def assemble(strict=True):
    files = sorted((HERE / 'pieces').glob('*.js'))
    js = bundle()
    (ROOT / 'player' / 'pieces.js').write_text(js)
    try: out = subprocess.run(['node', '--max-old-space-size=512', str(HERE / 'dump.js'), str(ROOT / 'player' / 'pieces.js')], capture_output=True, text=True, timeout=LOAD_LIMIT)
    except subprocess.TimeoutExpired: raise SystemExit(f'the kit does not finish loading: after {LOAD_LIMIT} seconds a piece was still running (a loop that never ends?)')
    if out.returncode: raise SystemExit('the kit does not load: ' + ('a piece used far more memory than a drawing needs (over 512 MB) and was stopped' if 'out of memory' in out.stderr or 'Allocation failed' in out.stderr or 'AllocateRaw' in out.stderr else '\n' + out.stderr[-1500:]))
    data = json.loads(out.stdout); problems = []
    for f in files:
        if f.stem not in data['specs']: problems.append(f'{f.name}: the file must register a piece called "{f.stem}"')
    for name in sorted(set(data['specs']) - {f.stem for f in files}): problems.append(f'a piece called "{name}" is in the kit but there is no file kit/pieces/{name}.js: one file holds one piece, named like the file')
    for name, spec in data['specs'].items():
        code = data['code'][name]
        for k in NEED:
            if k not in spec: problems.append(f'{name}: spec has no "{k}"')
        if set(spec.get('ops', {})) != set(code['ops']): problems.append(f'{name}: spec and code disagree on actions: {sorted(set(spec.get("ops", {})) ^ set(code["ops"]))}')
        if set(code['ops']) & BOARD_OPS: problems.append(f'{name}: action name(s) {sorted(set(code["ops"]) & BOARD_OPS)} belong to the board; pick another name')
        if set(spec.get('params', {})) & RESERVED: problems.append(f'{name}: setting name(s) {sorted(set(spec["params"]) & RESERVED)} are reserved')
        if code['drawn'] != 'ok': problems.append(f'{name}: {code["drawn"]}')
        if not isinstance(spec.get('sample', {}).get('ops'), list): problems.append(f'{name}: sample needs a list of actions')
        if spec.get('taps') and not (code['tap'] and code['picked']): problems.append(f'{name}: spec lists taps but the code has no tap and picked')
    problems += css_clashes(files, data.get('styles', {}))
    if problems and strict: raise SystemExit('kit problems:\n  ' + '\n  '.join(problems))
    data.pop('styles', None)
    (HERE / 'specs.json').write_text(json.dumps(data, ensure_ascii=False))
    return data, problems

if __name__ == '__main__':
    data, problems = assemble(strict=False)
    print(f"kit assembled: {len(data['specs'])} pieces, {sum(len(c['ops']) for c in data['code'].values())} piece actions, {len(problems)} problem(s)")
    for p in problems: print('  ', p)
    sys.exit(1 if problems else 0)
