"""Writes kit/HELPERS.md: every shared helper a piece may call, with its arguments, read from kit/helpers.js itself.
    python -m backend.lessons kit        (it is rewritten with the rest of the generated files)
Whoever writes a piece reads this file. Knowing only the helpers' names means guessing how they are called."""
import json, pathlib, re, subprocess
HERE = pathlib.Path(__file__).parent
TRIPS = """## Read this first

- `need(ok, message)` stops the piece with the message when `ok` is false. It returns nothing, so never write `const a = need(...)`.
- Put `esc(text)` round every word that comes from a setting before it goes into a drawing. `TX(...)` does it for you.
- Money: `money(cents)` writes whole cents as money (`money(50)` is "$0.50", `money(-125)` is "−$1.25") and `cents("$1.25")` reads it back as 125. Do not format money by hand.
- `frac("3/5")` is a stacked fraction for an HTML drawing. Inside an SVG use `RICH` or two `TX` lines.
- `WORDS` is the shared behaviour of the pieces that show a sentence as words to tap. It is not a function that splits text; for that write `String(t).trim().split(/\\s+/)`.
- `KIT` is only for `KIT.piece('name', { ... })`. For a fresh id (a clip path) use `UID('xx')`.
- The helpers and every piece are frozen. Keep anything that changes in the state object your `init()` returns.
- A piece may call another piece's own functions as `PIECES.name.fn(...)`, and its own the same way.
- The names below are taken. Do not use one for a variable of your own if you then set something on it (`list[0] = 1`): the gate reads that as changing a shared helper.
- Colours come from `C` (sun, orange, forest, soft, lime, cream, sand, tint) or the stylesheet's `var(--sun)` and friends. No borders, no shadows, no other colours.
"""
JS = r"""
const fs = require('fs'), vm = require('vm'); const src = fs.readFileSync(process.argv[process.argv.length - 1], 'utf8'); const ctx = {}; vm.createContext(ctx);
const names = (src.match(/^const (\w+)/gm) || []).map((s) => s.slice(6));
vm.runInContext(src + ';this.__h = {' + names.map((n) => n + ': ' + n).join(', ') + '};', ctx);
const sig = (f) => { const s = f.toString(), m = s.match(/^(?:function\s*\w*\s*)?\(([^)]*)\)/) || s.match(/^\w+\s*\(([^)]*)\)/) || s.match(/^(\w+)\s*=>/); return '(' + (m ? m[1].replace(/\s+/g, ' ').trim() : '') + ')'; };
const out = {}; names.forEach((n) => { const v = ctx.__h[n];
  if (typeof v === 'function') out[n] = { kind: 'fn', sig: sig(v) };
  else if (Array.isArray(v)) out[n] = { kind: 'list', len: v.length, first: v.slice(0, 5) };
  else if (v && typeof v === 'object') out[n] = { kind: 'obj', keys: Object.keys(v).map((k) => typeof v[k] === 'function' ? k + sig(v[k]) : k) };
  else out[n] = { kind: typeof v }; });
process.stdout.write(JSON.stringify(out));
"""
def build():
    src = (HERE / 'helpers.js').read_text()
    info = json.loads(subprocess.run(['node', '-e', JS, str(HERE / 'helpers.js')], capture_output=True, text=True, check=True).stdout)
    L = ['# Kit helpers', '', 'Made by `python -m backend.lessons kit` from `kit/helpers.js`. Do not edit by hand.', '', TRIPS, '## Every helper', '']
    lines = src.split('\n'); note = ''
    for i, line in enumerate(lines):
        m = re.match(r'/\*\s*(.*?)\s*(?:\*/)?$', line)
        if m and not line.startswith('const'):
            note = m.group(1); k = i
            while '*/' not in lines[k]: k += 1; note += ' ' + lines[k].strip().rstrip('*/').strip()
            L += ['', '**' + note.strip().rstrip('*/').strip() + '**', '']; continue
        m = re.match(r'const (\w+)', line)
        if not m or m.group(1) not in info or m.group(1) in ('PIECES', 'KIT', 'ICE'): continue
        n = m.group(1); d = info[n]; tail = re.search(r';\s*//\s*(.+)$', line); extra = '  ' + tail.group(1).strip() if tail else ''
        if d['kind'] == 'fn': L.append(f'- `{n}{d["sig"]}`{extra}')
        elif d['kind'] == 'obj':
            fns = [k for k in d['keys'] if '(' in k]; vals = [k for k in d['keys'] if '(' not in k]
            L.append(f'- `{n}`: ' + (', '.join(f'`{n}.{k}`' for k in fns[:24]) if fns else 'holds ' + ', '.join(vals[:14]) + (' ...' if len(vals) > 14 else '')) + extra)
        elif d['kind'] == 'list': L.append(f'- `{n}`: a list of {d["len"]} ({", ".join(map(str, d["first"]))}{" ..." if d["len"] > 5 else ""}){extra}')
        else: L.append(f'- `{n}`{extra}')
    (HERE / 'HELPERS.md').write_text('\n'.join(L) + '\n'); return len([x for x in L if x.startswith('- `')])
if __name__ == '__main__':
    print('kit/HELPERS.md:', build(), 'helpers')
