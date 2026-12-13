// Tries one piece outside a browser, with a clock running: node kit/tryout.js <name>
// It draws the sample, steps through the sample's actions, turns each knob, taps the first thing that can be tapped
// and fills the first blank. Its one job is to catch a piece that never finishes, and to say where it got stuck.
// Prints {"ok": true} or {"ok": false, "why": "..."}.
// SIDEKICK_KIT_JS points it at another assembled kit (the new-piece gate uses this).
const fs = require('fs'), vm = require('vm'), path = require('path');
const name = process.argv[2], LIMIT = 5000, ctx = { BOARD: ['put', 'putaway', 'wipe', 'mark', 'caption', 'slip', 'trick', 'celebrate'] }; vm.createContext(ctx);   // BOARD: actions the board does, which a sample may also use
const say = (o) => { process.stdout.write(JSON.stringify(o)); process.exit(0); };
try { vm.runInContext(fs.readFileSync(process.env.SIDEKICK_KIT_JS || path.join(__dirname, '..', 'player', 'pieces.js'), 'utf8') + `;this.__try = (name) => { const P = PIECES[name], sp = KIT.specs[name], sm = sp.sample || {}, fresh = () => P.init(JSON.parse(JSON.stringify(sm.params || {})));
  __at = 'starting up (init)'; let s = fresh(); __at = 'drawing its sample'; let html = P.draw(s); P.width(s);
  (sm.ops || []).forEach((a) => { if (!P.ops || !P.ops[a.op]) { if (BOARD.indexOf(a.op) < 0) throw new Error('the sample uses an action the piece does not have: "' + a.op + '"'); return; } const b = Object.assign({}, a); delete b.op; __at = 'the action "' + a.op + '"'; P.ops[a.op](s, b); __at = 'drawing after the action "' + a.op + '"'; html = P.draw(s); });
  if (P.knobs) { const n = P.knobs(s).length; for (let k = 0; k < n; k++) { const t = fresh(), kn = P.knobs(t)[k]; if (!kn) continue; __at = 'the knob "' + kn.t + '"'; try { kn.f(); kn.f(); } catch (e) {} __at = 'drawing after the knob "' + kn.t + '"'; P.draw(t); if (P.value) { __at = 'reading its value'; P.value(t); } } }
  [html, P.draw(fresh())].forEach((h) => { const m = /data-tap="([^":]+):(\\d+)"/.exec(h); if (m && P.tap) { const t = fresh(); __at = 'a tap on "' + m[1] + '"'; try { P.tap(t, m[1], +m[2]); if (P.picked) P.picked(t, m[1]); } catch (e) {} __at = 'drawing after a tap'; P.draw(t); }
    const f = /data-slot="([^"]+)"/.exec(h); if (f && P.fill) { const t = fresh(); __at = 'filling the blank "' + f[1] + '"'; try { P.fill(t, f[1], '7'); } catch (e) {} __at = 'drawing after a blank is filled'; P.draw(t); } });
  return 'ok'; };`, ctx, { timeout: 15000 }); } catch (e) { say({ ok: false, why: 'the kit did not load: ' + String(e && e.message).slice(0, 200) }); }
ctx.__name = name; ctx.__at = '';
try { vm.runInContext('__try(__name)', ctx, { timeout: LIMIT }); say({ ok: true }); }
catch (e) { if (e && e.code === 'ERR_SCRIPT_EXECUTION_TIMEOUT') say({ ok: false, why: 'the piece never finished ' + ctx.__at + ' (stopped after ' + LIMIT / 1000 + ' seconds). A piece must draw at once; look for a loop that never ends.' }); say({ ok: false, why: 'the sample stops with an error at ' + (ctx.__at || 'the start') + ': ' + String(e && e.message).slice(0, 200) }); }
