// What a piece writes on the board, as plain words: node kit/drawn.js [name ...]   (no names: every piece)
// For each piece: its sample at the start and after each action, and the end of each of its answer cases.
// A stacked fraction is written with a fraction slash (3⁄5), so it is not mistaken for a division typed with "/".
// Each element's words are kept apart with a bar, so words from two boxes are never read as one sum. Prints {"piece": ["words drawn", ...], ...}. Used by pipeline/drawncheck.py,
// which checks that every sum a piece writes is true.
// SIDEKICK_KIT_JS and SIDEKICK_KIT_CASES point it at another kit and another folder of cases (the new-piece gate uses these).
const fs = require('fs'), vm = require('vm'), path = require('path');
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(process.env.SIDEKICK_KIT_JS || path.join(__dirname, '..', 'player', 'pieces.js'), 'utf8') + `;this.__words = (h) => String(h).replace(/<span class="fr"><b>(\\d+)<\\/b><b>(\\d+)<\\/b><\\/span>/g, ' $1\u2044$2 ').replace(/<\\/?(?:b|i|em|strong|u)\\b[^>]*>/g, ' ').replace(/<[^>]+>/g, ' ¦ ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\\s+/g, ' ').trim();
this.__drawn = (name, cases) => { const P = PIECES[name], sm = (KIT.specs[name] || {}).sample || {}, out = [], run = (params, ops, taps, each) => { const s = P.init(JSON.parse(JSON.stringify(params || {}))); if (each) out.push(__words(P.draw(s)));
    (ops || []).forEach((a) => { if (!P.ops || !P.ops[a.op]) return; const b = Object.assign({}, a); delete b.op; P.ops[a.op](s, b); if (each) out.push(__words(P.draw(s))); }); (taps || []).forEach((t) => P.tap(s, t[0], t[1])); if (!each) out.push(__words(P.draw(s))); };
  try { run(sm.params, sm.ops, [], true); } catch (e) {}
  (cases || []).forEach((c) => { if (c.refused) return; try { run(c.params, c.ops, c.taps, false); } catch (e) {} });
  return out; };`, ctx, { timeout: 15000 });
const names = process.argv.slice(2).length ? process.argv.slice(2) : vm.runInContext('Object.keys(PIECES)', ctx), res = {};
names.forEach((n) => { let cases = []; try { cases = JSON.parse(fs.readFileSync(path.join(process.env.SIDEKICK_KIT_CASES || path.join(__dirname, 'cases'), n + '.json'), 'utf8')).cases || []; } catch (e) {}
  ctx.__n = n; ctx.__cs = cases; try { res[n] = Array.from(new Set(vm.runInContext('__drawn(__n, __cs)', ctx, { timeout: 10000 }))); } catch (e) { res[n] = []; } });
process.stdout.write(JSON.stringify(res));
