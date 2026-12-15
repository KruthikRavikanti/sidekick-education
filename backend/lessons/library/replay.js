// Replays every board action in each lesson against the kit, in document order, and reports refusals.
// Fast check after a kit change, without the browser:  node backend/lessons/library/replay.js backend/lessons/library/*/*.json
const fs = require('fs'), vm = require('vm'), path = require('path');
const ENG = path.join(__dirname, '..', 'engine');
const ctx = { console }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ENG, 'player', 'pieces.js'), 'utf8') + ';this.P = PIECES;', ctx);
const P = ctx.P; const files = process.argv.slice(2); let bad = 0;
for (const f of files) {
  const d = JSON.parse(fs.readFileSync(f, 'utf8')); const st = {}; const errs = new Set();
  const act = (o) => {
    try {
      if (o.op === 'put' && P[o.piece]) { const p = Object.assign({}, o); ['op', 'id', 'piece', 'at', 'when'].forEach((k) => delete p[k]); st[o.id] = { name: o.piece, s: P[o.piece].init(JSON.parse(JSON.stringify(p))) }; P[o.piece].draw(st[o.id].s); }
      else if (o.op === 'putaway') delete st[o.id];
      else if (st[o.id] && P[st[o.id].name].ops[o.op]) { const b = Object.assign({}, o); delete b.op; delete b.id; delete b.when; P[st[o.id].name].ops[o.op](st[o.id].s, b); P[st[o.id].name].draw(st[o.id].s); }
    } catch (e) { errs.add((o.piece || (st[o.id] || {}).name || '?') + '.' + o.op + ': ' + e.message.slice(0, 160)); }
  };
  const walk = (o) => { if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === 'object') { if (typeof o.op === 'string' && typeof o.id === 'string') act(o); Object.values(o).forEach(walk); } };
  walk(d);
  if (errs.size) { bad++; console.log('==', path.basename(f)); errs.forEach((e) => console.log('   ', e)); }
}
console.log(`replayed ${files.length} lessons, ${bad} with refusals`);
