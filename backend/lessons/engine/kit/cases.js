// Answer cases written as data, so a piece can arrive with its own tests and nothing but the piece's drawing code is run.
//   node kit/cases.js            runs every file in kit/cases/*.json against the assembled kit (player/pieces.js)
// A file is {"piece": "share", "cases": [ ... ]}. One case:
//   {"name": "8 shared by 5", "params": {...}, "ops": [{"op": "all"}], "taps": [["pieces", 2]],
//    "has": ["1 3 5 in each bowl"], "lacks": ["left over"], "picked": {"pieces": [2]}, "refused": false}
// "has" and "lacks" are looked for in the drawn words (tags taken out, so the fraction 3/5 reads "3 5").
// "refused": true means the piece must refuse these settings or actions.
// SIDEKICK_KIT_JS and SIDEKICK_KIT_CASES point it at another kit and another folder of cases (the new-piece gate uses these).
const fs = require('fs'), vm = require('vm'), path = require('path');
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(process.env.SIDEKICK_KIT_JS || path.join(__dirname, '..', 'player', 'pieces.js'), 'utf8') + `;this.__run = (name, c) => { const P = PIECES[name]; if (!P) return { err: 'no piece called ' + name };
  try { const s = P.init(JSON.parse(JSON.stringify(c.params || {}))); (c.ops || []).forEach((a) => { const b = Object.assign({}, a); delete b.op; if (!P.ops[a.op]) throw new Error('no action ' + a.op); P.ops[a.op](s, b); });
    (c.taps || []).forEach((t) => P.tap(s, t[0], t[1])); const picked = {}; Object.keys(c.picked || {}).forEach((g) => { picked[g] = P.picked(s, g).slice().sort((a, b) => a - b); });
    return { text: P.draw(s).replace(/<[^>]+>/g, ' ').replace(/\\s+/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&'), picked: JSON.stringify(picked) }; } catch (e) { return { threw: String(e.message) }; } };`, ctx);
const dir = process.env.SIDEKICK_KIT_CASES || path.join(__dirname, 'cases'); let pass = 0; const fails = [];
(fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort() : []).forEach((f) => {
  let d; try { d = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch (e) { fails.push(f + ': not valid JSON'); return; }
  (d.cases || []).forEach((c) => { ctx.__p = d.piece; ctx.__c = c; let r; try { r = vm.runInContext('__run(__p, __c)', ctx, { timeout: 3000 }); } catch (e) { r = { err: 'did not finish in 3 seconds (a loop that never ends?)' }; }
    const tag = d.piece + ': ' + c.name, bad = [];
    if (r.err) bad.push(r.err);
    else if (c.refused) { if (!r.threw) bad.push('should have been refused'); }
    else if (r.threw) bad.push('was refused: ' + r.threw);
    else { (c.has || []).forEach((t) => { if (r.text.indexOf(t) < 0) bad.push('does not show "' + t + '" (it shows: ' + r.text.slice(0, 160) + ')'); }); (c.lacks || []).forEach((t) => { if (r.text.indexOf(t) >= 0) bad.push('shows "' + t + '"'); });
      if (c.picked) { const want = {}; Object.keys(c.picked).forEach((g) => { want[g] = c.picked[g].slice().sort((a, b) => a - b); }); if (JSON.stringify(want) !== r.picked) bad.push('picked ' + r.picked + ', wanted ' + JSON.stringify(want)); } }
    if (bad.length) fails.push(tag + ': ' + bad.join('; ')); else pass++; }); });
console.log(`answer cases: ${pass} passed, ${fails.length} failed`); fails.forEach((f) => console.log('  FAIL', f)); process.exit(fails.length ? 1 : 0);
