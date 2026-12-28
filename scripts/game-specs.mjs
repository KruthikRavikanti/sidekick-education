// Reads every game in data/games/shells without a browser and prints its rounds as data: { slug: { shell, title, rounds, ... } }. Used by backend/games/shelf.py.
import { readdirSync, readFileSync } from 'node:fs';
const G = 'data/games/shells/', out = {}; for (const slug of readdirSync(G)) { let cap = null; const any = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => '' : any), apply: (t, s, a) => (Array.isArray(a[0]) ? a[0][0] : any) });
  const S = new Proxy({ shell: (s) => s, game: (s) => { cap = s; } }, { get: (t, k) => t[k] || any }); try { new Function('Sidekick', readFileSync(G + slug + '/game.js', 'utf8'))(S); out[slug] = JSON.parse(JSON.stringify(cap, (k, v) => (typeof v === 'function' ? '(function)' : v))); } catch (e) { console.error('no', slug, e.message); } }
process.stdout.write(JSON.stringify(out));
