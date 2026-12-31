// Deals every game in data/games/shells the way a child gets it, on the first play and on later ones, without a browser, and prints what is not right:
//   giveaway   the opening example ends on the very sentence of a round of that play, or is the same puzzle, also when it is told in other words
//              (checked on many more first plays, so on every round the game can deal)
//   repeat     a later play whose last round is one the child has just had, or with no new puzzle at all
//   words      a line a child would read with a leftover in it: braces, NaN, a code name, "1 rows", ",,", a long dash
//   ownFrame   games that do not use the shared deal, so their puzzles never change
// Used by backend/tests/test_game_deals.py. By hand: node scripts/game-deals.mjs [slug ...]
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import vm from 'node:vm';
const SHELLS = 'backend/games/kit/shells/', GAMES = 'data/games/shells/', SEEDS = [1, 2024, 777777777], MANY = Array.from({ length: 8 }, (_, i) => i * 7919 + 5), PLAYS = [0, 1, 2];
const cache = {}, file = (n) => (cache[n] ??= new vm.Script(readFileSync(SHELLS + n + '.js', 'utf8'), { filename: n + '.js' }));
const SPARES = JSON.parse(readFileSync(SHELLS + 'spares.json', 'utf8')), problems = [], noExample = {}, sameAgain = [], ownFrame = [];
const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };   // the same draws as kit.js

function load(slug, shell, source, seed, play, change) {
  let def = null, spec = null; const R = rng(seed), init = { seed, play, first: play ? seed : null };
  const any = () => new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => '' : k === 'width' || k === 'height' ? 1 : any()), apply: () => any(), set: () => true });
  const S = { version: 'kit-1', init, rand: R, int: (a, b) => a + Math.floor(R() * (b - a + 1)), pick: (l) => l[Math.floor(R() * l.length)], game: (d) => { def = d; },
    shuffle: (l) => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; } };
  const page = vm.createContext({ __SK_INIT: init, __SK_SPARES: SPARES[slug] || [], console, setTimeout, clearTimeout, setInterval, clearInterval, Sidekick: S }); page.window = page; page.globalThis = page;
  for (const name of ['core', 'look', 'pieces']) file(name).runInContext(page); page.document = any(); file(shell).runInContext(page);
  const make = S.shell, wrap = (s) => { spec = change ? change(s) : { ...s }; return make(change ? spec : s); }; S.shell = Object.assign(wrap, make);
  new vm.Script(source, { filename: slug }).runInContext(page); return { def, spec };
}
const flat = (v, out = []) => { if (typeof v === 'string') out.push(v); else if (Array.isArray(v)) v.forEach((x) => flat(x, out)); else if (v && typeof v === 'object' && v.say) flat(v.say, out); return out; };
const call = (f) => (typeof f === 'function' ? f() : f), told = (r) => flat([r.say, r.win, call(r.askNow), call(r.how), call(r.lines), call(r.hints), (r.mistakes || []).map((m) => m.say)]);
const FRACTION = /\{\s*[^{}/]{1,12}\/[^{}/]{1,12}\s*\}/g, THINGS = 'steps|tens|ones|hundreds|tenths|hundredths|rows|columns|squares|tiles|dots|cubes|coins|hours|minutes|inches|feet|miles|cups|groups|jumps|blocks|boxes|parts|pieces|eighths|cookies|balls|bees|eggs|plates';
const JUNK = [['braces', /\{\{|\}\}|\$\{|\{[a-z]+\}/i], ['code', /undefined|\bNaN\b|\bnull\b|\[object|Infinity|=>|[a-z]+_[a-z]+/], ['tag', /&[a-z]+;|<\/?[a-z]/], ['marks', /(?<!\.)\.\.(?!\.)|,,|!!|\?\?|!\.|\?\.(?!\S)|,\.|\s[,.](?:\s|$)/], ['dash', /\u2014|--/], ['one', new RegExp(`(?<![\\d.,/−-])(?<!\\d,? )(?<!\\d (?:and|or) )\\b1 (?:${THINGS})\\b`)]];
const TEXT = /^(why|win|say|hint|hints|tag|teach|teachMe|trap)$/, face = (o) => JSON.stringify(Object.keys(o).filter((k) => !TEXT.test(k)).sort().map((k) => [k, o[k]]));
const only = process.argv.slice(2);
for (const slug of only.length ? only : readdirSync(GAMES).sort()) {
  if (!existsSync(`${GAMES}${slug}/meta.json`)) continue; const { shell } = JSON.parse(readFileSync(`${GAMES}${slug}/meta.json`, 'utf8')), source = readFileSync(`${GAMES}${slug}/game.js`, 'utf8'), seen = new Set();
  const bad = (kind, more) => { if (!seen.has(kind + more)) { seen.add(kind + more); problems.push([kind, slug, more]); } };
  for (const seed of SEEDS) { let before = null;
    for (const play of PLAYS) { try {
      const { def, spec } = load(slug, shell, source, seed, play), used = def.used || [], last = used.length - 1; if (!def.used && !ownFrame.includes(slug)) ownFrame.push(slug); for (const r of def.rounds) for (const t of told(r)) for (const [kind, re] of JUNK) if (re.test(t)) bad('words', `${kind}: ${t}`);
      const D = def.demo && def.demo(0, true); if (!D) (noExample[slug] ??= []).includes(play) || noExample[slug].push(play);
      else {
        for (const t of told(D)) for (const [kind, re] of JUNK) if (re.test(t)) bad('words', `${kind}: ${t}`);
        // the last round keeps its winning line to itself, so the line is read from the same puzzle put at the start of a game
        const wins = def.rounds.map((r) => r.win); if (used.length > 2) wins[last] = load(slug, shell, source, seed, play, (s) => ({ ...s, hint: s.hint || '?', example: used[last], rounds: [used[last], used[0], used[last]] })).def.rounds[0].win;
        wins.forEach((w, i) => { if (w && w === D.win && /\d/.test(w)) bad('giveaway', `play ${play + 1}, round ${i + 1}: ${w}`); }); if (D.from) used.forEach((o, i) => { if (face(o) === face(D.from)) bad('giveaway', `play ${play + 1}, round ${i + 1} is the example itself`); });
      }
      const now = used.map(face); if (before && now.length) { if (now[last] === before[last]) { if (now.join() === before.join()) { if (!sameAgain.includes(slug)) sameAgain.push(slug); } else bad('repeat', `play ${play + 1} ends on the round of play ${play}`); } } before = now;
    } catch (error) { bad('broken', `play ${play + 1}: ${error.message}`); } } }
}
for (const slug of only.length ? only : readdirSync(GAMES).sort()) {   // the example against the rounds, by what each comes down to (`job` in core.js)
  if (!existsSync(`${GAMES}${slug}/meta.json`)) continue; const { shell } = JSON.parse(readFileSync(`${GAMES}${slug}/meta.json`, 'utf8')), source = readFileSync(`${GAMES}${slug}/game.js`, 'utf8'), told = new Set();
  for (const seed of MANY) for (const play of PLAYS) { try {
    const { def } = load(slug, shell, source, seed, play), D = def.job && def.demo && def.demo(0, true), key = D && D.from && def.job(D.from);
    if (key) def.used.forEach((o, i) => { if (def.job(o) === key) told.add(`round ${i + 1} asks for what the example shows: ${o.ask || key}`); });
    const jobs = def.job ? def.used.map(def.job) : []; if (jobs.length && play === 0 && jobs.slice(0, -1).includes(jobs[jobs.length - 1])) told.add(`the last round is one the child has just done: ${def.used[jobs.length - 1].ask}`);
  } catch { /* told above as broken */ } }
  for (const line of told) problems.push(['giveaway', slug, line]);
}
const orphans = Object.keys(SPARES).filter((slug) => !existsSync(`${GAMES}${slug}/game.js`)); for (const slug of orphans) problems.push(['orphan', slug, 'spares.json names a game that is not here']);
process.stdout.write(JSON.stringify({ problems, noExample, sameAgain, ownFrame }));
