"""The new-piece gate: what a piece written by a model must pass before it joins the kit. No person signs off
(decided Dec 11 and Dec 13, 2026), so the gate is the sign-off, and the lesson that uses the piece still goes through
the checker, the robot and the second reader like any other.

    check(name, text, cases, work) -> Verdict

1. name     two to 24 small letters and digits, and not a piece the kit already has: a built piece is always a new
            piece, so nothing a lesson already uses can change under it
2. safety   the file's code may only draw: no network, storage, timers, page access, outside links or images, random
            numbers or dates. The scan reads the code and what it draws separately (kit/codeonly.js), so a sample
            sentence that says "window" is not mistaken for code.
3. shape    one piece, registered under its own name; its description matches its code; it styles only its own
            classes; the kit still loads with it (the kit is frozen, so a piece that tries to change a helper,
            another piece or the kit itself stops with an error here)
4. piece    tried out with a clock running (a loop that never ends is caught and named); its own answer cases pass;
            every plain sum it writes on the board is worked out again with exact arithmetic; and in a real browser,
            under the lesson page's policy, it draws, steps, taps and adjusts with no errors, stays readable, and
            keeps every word inside its box and its drawing

The scan is a tripwire, not a sandbox. The other locks: the kit is frozen, the player cleans every drawing, and the
lesson page runs under a content security policy with no network at all.
"""
import json
import os
import re
import shutil
import subprocess
import tempfile
import time
from dataclasses import dataclass, field
from pathlib import Path

from . import assemble

HERE = Path(__file__).parent
ROOT = HERE.parents[3]
CHECK_SCRIPT = ROOT / 'scripts' / 'piece-check.mjs'
NAME = re.compile(r'[a-z][a-z0-9]{1,23}')
# Seconds each step may take. The usual times are about 1 (load), 1 (answers) and 5 (the browser).
LIMIT = {'scan': 20, 'load': 40, 'answers': 30, 'browser': 90}
MAX_FILE = 120_000   # characters; the biggest shipped piece is about 14,000
HELPERS = [n for n in re.findall(r'^const (\w+)', (HERE / 'helpers.js').read_text(), re.M) if n not in ('KIT', 'PIECES')]
# What the code may not do. Read from the file with its comments and the words inside its strings taken out.
CODE = [(r'\bfetch\s*\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon|importScripts|\bimport\s*\(|\brequire\s*\(', 'talks to the network or loads code'),
        (r'\beval\s*\(|\bFunction\s*\(|\bconstructor\b|setTimeout|setInterval|requestAnimationFrame|\basync\b|\bawait\b|\.then\s*\(', 'runs code later or builds code from text'),
        (r'localStorage|sessionStorage|indexedDB|\.cookie', 'stores things in the browser'),
        (r'\bdocument\b|\bwindow\b|globalThis|\bnavigator\b|\blocation\b|\b(?:parent|top|self|frames)\s*(?:\[|\.(?:document|location|window|postMessage|frames|opener)\b)|\bthis\s*\[', 'reaches outside its own drawing'),
        (r'Math\.random|\bDate\b|performance\.now', 'would draw differently each time'),
        (r'\bPIECES\s*\[|\bPIECES\.\w+(?:\.\w+)*\s*(?:=(?![=>])|[-+*/]=|\+\+|--)|\bKIT\b(?!\.piece\s*\()|\bdelete\s+PIECES|\bUIDN\b', 'changes another piece or the kit itself'),
        (r'\b(?:' + '|'.join(HELPERS) + r')(?:\s*\.\s*\w+|\s*\[[^\]]*\])+\s*(?:=(?![=>])|[-+*/]=|\+\+|--)', 'changes a shared helper (if this is a name of your own, pick one the kit does not use)'),
        (r'\bprototype\b|__proto__|\bObject\s*\.\s*(?:defineProperty|defineProperties|setPrototypeOf)|\bReflect\b|\bProxy\b', 'changes how the page itself works'),
        (r'\b(?:WORDFIT|INST|FRAME|CATALOG|ZONES)\b\s*(?:\.|\[|=(?!=))', 'reaches into the lesson player')]
# What the piece may not draw. Read from the words inside its strings, which is where its HTML, SVG and styles live.
DRAWN = [(r'<\s*(?:script|iframe|object|embed|link|img|video|audio|form|input|style|meta|base)\b|<(?:frame|image|source|track|textarea|select|foreignObject|animate\w*|set)\b|<\s*a\s|javascript:|(?<![\w-])on[a-z]{3,}\s*=', 'draws something that can run code, load a file or leave the lesson'),
         (r'https?:|//[a-z0-9.-]+\.[a-z]{2,}|@import|url\s*\((?!#)', 'points at an outside address'),
         (r'box-shadow\s*:(?!\s*0 [.\d]+(?:em|px) 0 )|text-shadow|\bborder\s*:\s*\d', 'breaks the look rules (no drop shadows, no borders)'),
         (r'(?i)\b(?:wrong|incorrect|fail(?:ed|s|ure)?|stupid|dumb|bad job)\b', 'uses a word Sidekick never says to a kid')]


@dataclass
class Verdict:
    ok: bool
    step: str = ''
    problems: list = field(default_factory=list)
    spec: dict | None = None
    code: dict | None = None
    room: dict | None = None
    notes: list = field(default_factory=list)
    seconds: float = 0.0


class Rejected(Exception):
    def __init__(self, step, problems):
        super().__init__(step)
        self.step, self.problems = step, [str(p)[:400] for p in problems if str(p).strip()][:12]


def _run(cmd, limit, env=None):
    """One step with a time limit -> (return code, output). The code is None when time ran out; the step and anything
    it started (a browser) is stopped then."""
    full = {key: value for key, value in os.environ.items() if key in {'PATH', 'HOME', 'NODE_PATH', 'PLAYWRIGHT_BROWSERS_PATH', 'LANG', 'TMPDIR'}}
    full.setdefault('NODE_PATH', str(ROOT / 'node_modules'))
    full.update(env or {})
    proc = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, cwd=str(ROOT), env=full, start_new_session=True)
    try:
        out, err = proc.communicate(timeout=limit)
        return proc.returncode, (out or '').strip(), (err or '').strip()
    except subprocess.TimeoutExpired:
        try:
            os.killpg(proc.pid, 9)
        except (ProcessLookupError, PermissionError):
            pass
        proc.communicate()
        return None, '', f'it was still running after {limit} seconds'


def _last_json(out):
    try:
        return json.loads(out.strip().splitlines()[-1])
    except (ValueError, IndexError):
        return None


def available():
    return bool(shutil.which('node')) and CHECK_SCRIPT.exists() and (ROOT / 'node_modules' / 'acorn').exists()


def scan(file):
    rc, out, err = _run(['node', '--max-old-space-size=512', str(HERE / 'codeonly.js'), str(file)], LIMIT['scan'])
    d = _last_json(out) if rc is not None else None
    if not d:
        return ['the file could not be read: ' + (err or out or 'no answer')[-200:]]
    if d.get('missing'):
        raise RuntimeError(d['why'])
    if not d.get('ok'):
        return [d.get('why', 'the file could not be read')]
    found = []
    for where, rules in ((d['code'], CODE), (d['words'], DRAWN)):
        for pattern, why in rules:
            m = re.search(pattern, where)
            if m:
                found.append(f'safety: the file {why} ("{m.group(0).strip()[:40]}")')
    return found


# Sums a piece writes on the board, worked out again. Only plain arithmetic with = or ≈ is checked: anything with a
# letter (x + 3 = 7), a unit, a ratio or a percent is left alone, and so is a comparison, which pieces draw as questions.
ARITH = r'0-9+\-−×÷*/(). ⁄'
def _plain(st):
    st = re.sub(r'(\d+)\s+(\d+)\s*⁄\s*(\d+)', r'(\1+\2/\3)', st)
    return re.sub(r'(\d+)\s*⁄\s*(\d+)', r'(\1/\2)', st)
def _whole_division(st):
    m = re.fullmatch(r'\s*(\d+)\s*÷\s*(\d+)\s*=\s*(\d+)\s*', st)
    return bool(m) and int(m.group(2)) > 0 and int(m.group(1)) // int(m.group(2)) == int(m.group(3))
def _side(side, left):
    s = re.sub(r'(?<=\d),(?=\d{3}(?!\d))', '', side.replace('$', ''))
    if re.fullmatch(f'[{ARITH}]+', s) and re.search(r'\d', s): return s.strip().rstrip('.').strip()
    if left:
        m = re.search(f'[{ARITH}]+$', s)
        if not m: return None
        e, before = m.group(0).strip(), s[:m.start()].rstrip()
        if not e or not re.match(r'[(\d]|[-−]\s*\d', e) or not re.search(r'(?:[A-Za-z]{2,}|[;!?:¦])$', before) or re.search(r'\d\s*:$', before): return None
        if re.search(r'\b(?:of|times|by|per|plus|minus|from|and|to|than|over|out)$', before): return None
        return e
    m = re.match(f'[{ARITH}]+', s)
    if not m: return None
    e, after = m.group(0).strip().rstrip('.').strip(), s[m.end():]
    if not e or not re.search(r'[\d)]$', e) or not re.match(r'\s*(?:[A-Za-z]{2,}|[,;!?¦]|$)', after): return None
    if re.match(r'\s*(?:x|times|per|of|percent|to|r|R|rem|remainder|left|with|and)\b', after): return None
    return e
def statements(text):
    from ..checks import MIXED
    out = []
    for chunk in text.split('¦'):
        if '%' in chunk: continue
        parts = re.split(r'(=|≈)', chunk)
        for i in range(1, len(parts) - 1, 2):
            if re.search(r'[<>≤≥≠]\s*$', parts[i - 1]) or re.match(r'\s*[<>=]', parts[i + 1]): continue
            L, R = _side(parts[i - 1], True), _side(parts[i + 1], False)
            if L is None or R is None: continue
            if any(re.search(r'\d\s+\d', re.sub(r'\d+\s+\d+\s*⁄\s*\d+', 'M', X)) and not MIXED.search(X) for X in (L, R)): continue
            out.append(f'{L} {parts[i]} {R}')
    return out


def check(name, text, cases, work, *, photo=None):
    """Run the gate on one candidate piece in the folder `work`. Nothing in the kit is changed."""
    started = time.monotonic()
    try:
        verdict = _gate(name, text, cases, Path(work), photo)
    except Rejected as rejected:
        verdict = Verdict(False, rejected.step, rejected.problems)
    verdict.seconds = round(time.monotonic() - started, 1)
    return verdict


def _gate(name, text, cases, work, photo):
    from ..checks import check_fact
    from ..kit import catalog
    # 1. name
    if not isinstance(name, str) or not NAME.fullmatch(name):
        raise Rejected('name', [f'a piece is named with 2 to 24 small letters and digits, starting with a letter ("{str(name)[:30]}" is not)'])
    if name in assemble.index() or (name in catalog.PIECES and catalog.PIECES[name].get('status') == 'ready'):
        raise Rejected('name', [f'the kit already has a piece called "{name}": a built piece is always a new piece, so pick a new name'])
    if not isinstance(text, str) or not text.strip():
        raise Rejected('shape', ['the piece file is empty'])
    if len(text) > MAX_FILE:
        raise Rejected('shape', [f'the piece file is {len(text)} characters; keep it under {MAX_FILE}'])
    if not isinstance(cases, list) or not cases or not all(isinstance(c, dict) and isinstance(c.get('name'), str) for c in cases):
        raise Rejected('shape', ['bring answer cases: a list of at least one {"name", "params", "ops", "taps", "has", "lacks", "picked", "refused"}'])
    work.mkdir(parents=True, exist_ok=True)
    file = work / f'{name}.js'
    file.write_text(text, encoding='utf-8')
    # 2. safety
    found = scan(file)
    if found:
        raise Rejected('safety', found)
    # 3. shape
    registered = re.findall(r"""KIT\.piece\(\s*['"`](\w+)['"`]""", text)
    if registered != [name]:
        raise Rejected('shape', [f"the file must hold exactly one piece, registered as KIT.piece('{name}', ...); " + (f'it registers {registered}' if registered else 'no KIT.piece(...) call was found')])
    kit_js = work / 'kit.js'
    kit_js.write_text(assemble.bundle(None, also=[file]), encoding='utf-8')
    rc, out, err = _run(['node', '--max-old-space-size=512', str(HERE / 'dump.js'), str(kit_js)], LIMIT['load'])
    if rc is None:
        raise Rejected('shape', [f'the kit did not finish loading with this piece ({err}). A piece must draw at once; look for a loop that never ends.'])
    data = _last_json(out) if rc == 0 else None
    if not data or name not in (data.get('specs') or {}):
        raise Rejected('shape', ['the kit does not load with this piece: ' + (err or out or 'no answer')[-400:]])
    spec, code, problems, notes = data['specs'][name], data['code'][name], [], []
    for key in assemble.NEED:
        if key not in spec: problems.append(f'the spec has no "{key}"')
    if set(spec.get('ops', {})) != set(code['ops']): problems.append(f'the spec and the code disagree on actions: {sorted(set(spec.get("ops", {})) ^ set(code["ops"]))}')
    if set(code['ops']) & assemble.BOARD_OPS: problems.append(f'action name(s) {sorted(set(code["ops"]) & assemble.BOARD_OPS)} belong to the board; pick another name')
    if set(spec.get('params', {})) & assemble.RESERVED: problems.append(f'setting name(s) {sorted(set(spec["params"]) & assemble.RESERVED)} are reserved')
    if code['drawn'] != 'ok': problems.append(str(code['drawn']))
    if not isinstance((spec.get('sample') or {}).get('ops'), list): problems.append('the sample needs a list of actions')
    elif len(spec['sample']['ops']) < min(2, len(spec.get('ops') or {})): problems.append('the sample must step through at least two actions: it is what the piece check runs')
    if spec.get('taps') and not (code['tap'] and code['picked']): problems.append('the spec lists taps but the code has no tap and picked')
    if not (isinstance(spec.get('what'), str) and len(spec['what']) > 15 and isinstance(spec.get('use'), str) and len(spec['use']) > 15):
        problems.append('"what" and "use" must say plainly what the piece is and when to use it: the lesson writer picks pieces by these two lines')
    clashes = assemble.css_clashes(list(assemble.index(also=[file]).values()), data.get('styles', {}))
    problems += [c for c in clashes if re.search(r'\b' + re.escape(name) + r'\b', c)]
    if spec.get('group') not in catalog.GROUPS:
        notes.append(f'the group "{spec.get("group")}" is not one of the kit\'s groups, so the piece is filed under General')
    if problems:
        raise Rejected('shape', problems)
    # 4. the piece itself
    env = {'SIDEKICK_KIT_JS': str(kit_js)}
    rc, out, err = _run(['node', '--max-old-space-size=512', str(HERE / 'tryout.js'), name], LIMIT['answers'], env)
    tried = _last_json(out) if rc is not None else {'ok': False, 'why': f'trying the piece out did not finish ({err}). A piece must draw at once; look for a loop that never ends.'}
    if not tried or not tried.get('ok'):
        raise Rejected('piece', [(tried or {}).get('why') or 'the piece could not be tried out: ' + (err or out)[-300:]])
    (work / 'cases').mkdir(exist_ok=True)
    (work / 'cases' / f'{name}.json').write_text(json.dumps({'piece': name, 'cases': cases}, ensure_ascii=False), encoding='utf-8')
    env['SIDEKICK_KIT_CASES'] = str(work / 'cases')
    rc, out, err = _run(['node', '--max-old-space-size=512', str(HERE / 'cases.js')], LIMIT['answers'], env)
    if rc is None:
        raise Rejected('piece', [f'its answer cases did not finish ({err})'])
    if rc:
        raise Rejected('piece', ['an answer case does not pass:'] + [line for line in (out + '\n' + err).splitlines() if line.strip()][-8:])
    if not spec.get('untrue'):
        rc, out, err = _run(['node', '--max-old-space-size=512', str(HERE / 'drawn.js'), name], LIMIT['answers'], env)
        drawn = _last_json(out) if rc == 0 else None
        if drawn is None:
            raise Rejected('piece', ['what the piece writes could not be read back: ' + (err or out or 'no answer')[-200:]])
        bad = []
        for words in drawn.get(name, []):
            for st in statements(words):
                if not _whole_division(st) and check_fact(_plain(st)) is False:
                    bad.append(f'it writes "{st}", which is not true')
        if bad:
            raise Rejected('piece', ['a sum the piece writes on the board is not true (worked out again with exact arithmetic):'] + sorted(set(bad))[:6]
                           + ['if the piece shows an untrue sum on purpose (a find-the-mistake card), say so in its spec: untrue: "why"'])
    room, found = browser_check(name, kit_js, cases, work, photo)
    if found:
        raise Rejected('piece', found)
    return Verdict(True, 'accepted', [], spec, code, room, notes)


def browser_check(name, kit_js, cases, work, photo=None):
    """Draw the piece in a real lesson page under its policy. -> (room, problems)."""
    from ... import frame
    from ...robot import ONE_BROWSER
    from ..checks import normalise, silent_timing
    host = json.loads((HERE.parent / 'lessons' / 'frac-compare.json').read_text())   # any lesson will do: the piece is drawn beside it, not in it
    lesson = normalise(host)
    silent_timing(lesson)
    bundle = assemble.bundle(sorted(set(frame.pieces_used(lesson)) | {name}), also=[work / f'{name}.js'])
    html, nonce = frame.build_document(lesson, bundle, next_label='Keep going')
    page = work / 'page.html'
    page.write_text(html, encoding='utf-8')
    (work / 'cases.json').write_text(json.dumps(cases, ensure_ascii=False), encoding='utf-8')
    policy = frame.content_security_policy(nonce).replace("; frame-ancestors 'self'", '')
    command = ['node', str(CHECK_SCRIPT), '--file', str(page), '--csp', policy, '--piece', name, '--cases', str(work / 'cases.json')]
    if photo:
        command += ['--photo', str(photo)]
    with ONE_BROWSER:
        rc, out, err = _run(command, LIMIT['browser'])
    if rc is None:
        return None, [f'drawing the piece in a browser did not finish ({err}). A piece must draw at once; look for a loop that never ends.']
    found = _last_json(out) if rc == 0 else None
    if found is None:
        raise RuntimeError('the browser check gave no answer: ' + (err or out)[-300:])
    return found.get('room'), [str(p) for p in found.get('problems') or []]
