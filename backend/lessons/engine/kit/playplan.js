// For every built piece: what a lesson can do with it at its sample state (sort, adjust, tap, fill a blank).
const fs = require('fs'), vm = require('vm');
const ctx = { console }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(require('path').join(__dirname, '..', 'player', 'pieces.js'), 'utf8') + ';this.P = PIECES; this.SP = KIT.specs;', ctx);
const P = ctx.P, SP = ctx.SP, out = [], clone = (o) => JSON.parse(JSON.stringify(o));
const apply = (p, s, a) => { if (!p.ops[a.op]) return; const b = Object.assign({}, a); delete b.op; p.ops[a.op](s, b); };   // a board action in a sample (mark, caption) is left to the player
Object.keys(P).sort().forEach((n) => { const p = P[n], sm = SP[n].sample || {}, params = clone(sm.params || {}), ops = clone(sm.ops || []), plan = { piece: n, params, pre: [], turns: [], notes: [] };
  try { const s0 = p.init(clone(params)); let sort = null;
    if (p.ops && p.ops.drop && s0.pool && s0.pool.length) { const map = {}; ops.filter((a) => a.op === 'drop').forEach((a) => { map[String(a.card)] = a.bin; }); if (s0.pool.every((c) => map[c] !== undefined)) sort = map; else plan.notes.push('sort skipped: the sample does not drop every card'); }
    const s = p.init(clone(params)); ops.forEach((a) => apply(p, s, a)); plan.pre = sort ? ops.filter((a) => a.op !== 'drop') : ops; if (sort) plan.turns.push({ kind: 'sort', right: sort });
    let html = p.draw(s), slots = (html.match(/data-slot="([^"]+)"/g) || []).map((x) => x.slice(11, -1));
    if (!slots.length && p.fill && p.ops.ask) { try { const t = clone(s); p.ops.ask(t, {}); const h2 = p.draw(t), sl = (h2.match(/data-slot="([^"]+)"/g) || []).map((x) => x.slice(11, -1)); if (sl.length) { p.ops.ask(s, {}); plan.pre.push({ op: 'ask' }); html = h2; slots = sl; } } catch (e) { plan.notes.push('ask needs settings: ' + e.message); } }
    if (p.knobs && p.value) { const v0 = String(p.value(s)); let right = null; for (let k = 0; k < p.knobs(s).length && right === null; k++) { const t = clone(s); p.knobs(t)[k].f(); if (String(p.value(t)) !== v0) right = p.value(t); } if (right !== null) plan.turns.push({ kind: 'adjust', right }); else plan.notes.push('no knob changes the value at the sample state'); }
    const taps = (html.match(/data-tap="([^"]+)"/g) || []).map((x) => x.slice(10, -1)); if (p.tap && taps.length && SP[n].taps) { const g = taps[0].split(':')[0]; plan.turns.push({ kind: 'tap', group: g, right: [+taps[0].split(':')[1]] }); } else if (p.tap) plan.notes.push('nothing to tap at the sample state');
    if (p.fill && slots.length) { const okv = ['yes', '>', '7', 'a'].filter((v) => { try { p.fill(clone(s), slots[0], v); return true; } catch (e) { return false; } }); if (okv.length) plan.turns.push({ kind: 'word', slot: slots[0], value: okv[0], other: okv[1] || 'no' }); else plan.notes.push('the blank takes none of the test words'); } else if (p.fill) plan.notes.push('no blank at the sample state');
  } catch (e) { plan.notes.push('ERROR ' + e.message); }
  out.push(plan); });
console.log(JSON.stringify(out));
