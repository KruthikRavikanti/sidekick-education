// Tries every piece with only its own small bundle (the helpers, the piece, and the pieces it leans on), the way one
// lesson's page carries it:   node kit/alone.js <folder of <piece>.js bundles>
// A piece that needs something its bundle does not hold (a name another piece file sets up) is caught here, before a
// lesson that uses it reaches the robot. It draws the sample, steps through its actions, turns each knob, taps and fills.
// Prints {"tried": n, "failed": {"piece": "why", ...}}.
const fs = require('fs'), vm = require('vm'), path = require('path');
const dir = process.argv[2], failed = {}; let tried = 0;
const BODY = `;this.__try = (name) => { const P = PIECES[name], sp = KIT.specs[name], sm = sp.sample || {}, fresh = () => P.init(JSON.parse(JSON.stringify(sm.params || {})));
  const soft = (f) => { try { f(); } catch (e) { if (e && e.name === 'ReferenceError') throw e; } };   // a piece may refuse a tap or a knob, but it may not be missing a name
  __at = 'starting up (init)'; let s = fresh(); __at = 'drawing its sample'; let html = P.draw(s); P.width(s);
  (sm.ops || []).forEach((a) => { if (!P.ops || !P.ops[a.op]) return; const b = Object.assign({}, a); delete b.op; __at = 'the action "' + a.op + '"'; P.ops[a.op](s, b); html = P.draw(s); });
  if (P.knobs) { const n = P.knobs(s).length; for (let k = 0; k < n; k++) { const t = fresh(), kn = P.knobs(t)[k]; if (!kn) continue; __at = 'the knob "' + kn.t + '"'; soft(() => { kn.f(); kn.f(); }); P.draw(t); if (P.value) P.value(t); } }
  [html, P.draw(fresh())].forEach((h) => { const m = /data-tap="([^":]+):(\\d+)"/.exec(h); if (m && P.tap) { const t = fresh(); __at = 'a tap on "' + m[1] + '"'; soft(() => { P.tap(t, m[1], +m[2]); if (P.picked) P.picked(t, m[1]); }); P.draw(t); }
    const f = /data-slot="([^"]+)"/.exec(h); if (f && P.fill) { const t = fresh(); __at = 'filling the blank "' + f[1] + '"'; soft(() => P.fill(t, f[1], '7')); P.draw(t); } });
  return 'ok'; };`;
fs.readdirSync(dir).filter((f) => f.endsWith('.js')).sort().forEach((file) => {
  const name = path.basename(file, '.js'), ctx = { __at: '', __name: name }; vm.createContext(ctx); tried += 1;
  try { vm.runInContext(fs.readFileSync(path.join(dir, file), 'utf8') + BODY, ctx, { timeout: 15000 }); vm.runInContext('__try(__name)', ctx, { timeout: 5000 }); }
  catch (e) { failed[name] = 'at ' + (ctx.__at || 'loading') + ': ' + String(e && e.message).slice(0, 160); }
});
process.stdout.write(JSON.stringify({ tried, failed }));
