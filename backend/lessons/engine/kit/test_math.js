// Checks that the pieces which work things out get the right answers.
//   node kit/test_math.js          (run python3 kit/assemble.py first)
const fs = require('fs'), vm = require('vm'), path = require('path');
const ctx = { console }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'player', 'pieces.js'), 'utf8') + ';this.P = PIECES; this.H = { gcd, lcm, isPrime, commas, money, cents, RAT, sup, HOLDS, VALUE };', ctx);
const P = ctx.P; let pass = 0; const fails = [];
const run = (name, params, ops) => { const s = P[name].init(JSON.parse(JSON.stringify(params || {}))); (ops || []).forEach((a) => { const b = Object.assign({}, a); delete b.op; P[name].ops[a.op](s, b); }); return { s, html: P[name].draw(s), text: P[name].draw(s).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ') }; };
const ok = (label, cond, got) => { if (cond) pass++; else fails.push(label + (got !== undefined ? ' -> got ' + JSON.stringify(got) : '')); };
const has = (label, r, str) => ok(label, r.text.indexOf(str) >= 0, r.text.slice(0, 300));
const refuses = (label, f) => { let threw = false; try { f(); } catch (e) { threw = true; } ok(label + ' is refused', threw); };
module.exports = { P, H: ctx.H, run, ok, has, refuses, done() { console.log(`math tests: ${pass} passed, ${fails.length} failed`); fails.forEach((f) => console.log('  FAIL', f)); process.exit(fails.length ? 1 : 0); } };
if (require.main === module) { fs.readdirSync(path.join(__dirname, 'tests')).filter((f) => f.endsWith('.js')).sort().forEach((f) => require(path.join(__dirname, 'tests', f))); module.exports.done(); }
