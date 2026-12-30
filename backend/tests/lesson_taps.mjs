// Every kit piece a child can tap, played the way a child plays it, in the real lesson player (test_lessons.py runs this).
//
// Each piece goes on the board with something on it picked already: what its own sample picks, or else its first thing, as an
// earlier turn would leave it. Then a turn asks for something new. Prints one JSON list of what went off: {piece, group, what}.
//
//   node backend/tests/lesson_taps.mjs lesson.html [piece ...]      (a page built with the whole kit; no names: every piece)
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';

const html = readFileSync(process.argv[2], 'utf8');
const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
await page.route('**/*', (route) => route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html }));
await page.goto('https://lesson.sidekick.invalid/frame?fast=1');
await page.waitForFunction(() => typeof S !== 'undefined' && S.L !== null);
const out = await page.evaluate(async (only) => {
  const off = [], tried = { pieces: 0, groups: 0, held: [], one: [] }, copy = (v) => JSON.parse(JSON.stringify(v)), sorted = (v) => v.slice().sort((a, b) => a - b).join();
  const nap = (ms) => new Promise((r) => setTimeout(r, ms));
  S.playing = true; S.started = true;
  for (const name of Object.keys(PIECES).sort()) { if (only.length && only.indexOf(name) < 0) continue;
    const P = PIECES[name]; if (!P.tap || !P.picked || (P.ops && P.ops.link)) continue;   // the pairs piece is for match turns
    tried.pieces++;
    const sample = KIT.specs[name].sample || {};
    // The piece as its sample leaves it, or as it starts when the sample ends with nothing to tap.
    const place = (withOps) => { resetBoard(); act([{ op: 'put', id: 'p', piece: name, at: 'full', ...copy(sample.params || {}) }]); if (withOps) (sample.ops || []).forEach((a) => { if (P.ops && P.ops[a.op]) { try { act1({ ...copy(a), id: 'p' }, 1); } catch (e) { /* a step of the sample that needs the one before */ } } }); layout(); return INST.p; };
    const groupsOf = (i) => { const g = []; i.pi.querySelectorAll('[data-tap]').forEach((e) => { const k = e.dataset.tap.split(':')[0]; if (g.indexOf(k) < 0) g.push(k); }); return g; };
    let withOps = true, groups = groupsOf(place(true)); if (!groups.length) { withOps = false; groups = groupsOf(place(false)); }
    for (const group of groups) {
      const start = () => { const i = place(withOps), t = { on: 'p', group }; let spots = tapSpots(t, i); if (spots.length && !pickedNow(t, i).length) { P.tap(i.s, group, spots[0]); drawInst(i); } layout(); return i; };
      const t0 = { on: 'p', group }, first = start(), pre = pickedNow(t0, first), free = tapSpots(t0, first).filter((v) => pre.indexOf(v) < 0);
      if (!pre.length || !free.length) continue;
      tried.groups++; if (withOps && pre.length > 1) tried.held.push(name);
      const press = (v) => { const e = INST.p.pi.querySelector('[data-tap="' + group + ':' + v + '"]'); if (e) e.dispatchEvent(new MouseEvent('click', { bubbles: true })); };
      const check = () => Array.from($('card').querySelectorAll('.ans.dark')).filter((b) => b.textContent === 'Check').forEach((b) => b.click());
      const play = async (what, turn, kid) => {
        start(); const t = { type: 'tap', on: 'p', group, ask: 'Tap it.', ...turn }; let ended = false;
        ask(t, S.token).then(() => { ended = true; }, () => {});
        if ($('cnt')) { const m = /^(\d+) of (\d+)$/.exec($('cnt').textContent); if (!m || +m[1] >= +m[2]) off.push({ piece: name, group, what: what + ': the count starts at "' + $('cnt').textContent + '"' }); }
        await kid(t); for (let k = 0; k < 400 && !ended; k++) await nap(10);   // a busy machine can hold a frame back for a while
        if (!ended) { off.push({ piece: name, group, what: what + ': not accepted, picked ' + pickedNow(t, INST.p) + ' (before ' + t._pre + ', asked ' + JSON.stringify(turn) + ')' }); if (S.reject) S.reject(CANCEL); S.turn = null; S.resolve = S.reject = null; cardHide(); return null; }
        const end = sorted(pickedNow(t, INST.p));
        // Jumping to a later part must leave the same board as playing the turn.
        start(); const jump = { type: 'tap', on: 'p', group, ...turn }; S.instant = true; applyRight(jump); S.instant = false;
        if (turn.right && sorted(pickedNow(jump, INST.p)) !== end) off.push({ piece: name, group, what: what + ': played it ends with ' + end + ', jumped to it has ' + sorted(pickedNow(jump, INST.p)) });
        return end;
      };
      // A piece that holds one pick at a time can only be asked for one thing.
      const probe = start(); P.tap(probe.s, group, free[0]); const single = P.picked(probe.s, group).length <= 1; if (single) tried.one.push(name);
      const want = single ? free.slice(0, 1) : free.slice(0, 2);
      await play('only the new ones', { right: want }, () => { want.forEach(press); check(); });
      if (!single) {
        await play('the whole board', { right: pre.concat(want) }, () => { want.forEach(press); check(); });
        await play('untap and tap again', { right: want }, () => { press(pre[0]); want.forEach(press); press(want[0]); press(want[0]); press(pre[0]); check(); });
        await play('untap one of the lesson’s', { right: want }, () => { press(pre[0]); want.forEach(press); check(); });
        if (free.length > want.length) await play('a miss, then right', { right: want }, async () => { press(free[want.length]); check(); await nap(30); want.forEach(press); check(); });
      }
      await play('count', { count: want.length }, () => { want.forEach(press); });
      await play('three misses, then Show me', { right: want }, () => { check(); check(); check(); const b = $('card').querySelector('.showme'); if (b) b.click(); });
    }
  }
  resetBoard();
  return { off, tried, errors: window.__errors.slice(0, 20) };
}, process.argv.slice(3));
await browser.close();
console.log(JSON.stringify(out));
