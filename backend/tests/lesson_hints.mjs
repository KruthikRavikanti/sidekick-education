// The help on a child's turn, pressed the way a stuck child presses it, in the real lesson player (test_lessons.py runs this).
//
// On every turn of a lesson: Check before doing anything is not a miss, each press of Hint does or says something new, Start over
// puts the board back as it was, and after all that the turn still takes its right answer. A second time through, pressing Hint
// alone gets a child to the end. Prints one JSON list of what went off.
//
//   node backend/tests/lesson_hints.mjs lesson.html [lesson.html ...]
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';

const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
const off = [], seen = { turns: 0, types: [] };
for (const file of process.argv.slice(2)) {
  const html = readFileSync(file, 'utf8');
  for (const mode of ['over', 'hints']) {
    const page = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage(), errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route('**/*', (route) => route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html }));
    await page.goto('https://lesson.sidekick.invalid/frame?fast=1');
    await page.waitForFunction(() => typeof S !== 'undefined' && S.L !== null);
    await page.evaluate(() => { document.getElementById('go').click(); });
    const out = await page.evaluate(async (way) => {
      const off = [], types = []; let turns = 0;
      const nap = (ms) => new Promise((r) => setTimeout(r, ms));
      const boardNow = () => JSON.stringify(Object.keys(INST).map((k) => INST[k].s)), cardNow = () => $('card').textContent;
      const looks = () => $('cap').textContent + document.querySelectorAll('.litup').length + '/' + document.querySelectorAll('.gone2').length + boardNow() + $('card').querySelectorAll('.used,.sel').length;
      for (let n = 0; n < 4000 && !__bot.info().ended; n++) {
        const t = S.turn; if (!t || !t._start) { await nap(10); continue; }
        await nap(30); turns++; if (types.indexOf(t.type) < 0) types.push(t.type);
        const where = 'turn ' + turns + ' (' + t.type + ')', open = () => S.turn === t && !t._shown, hint = () => $('card').querySelector('.hint');
        const closes = async () => { for (let k = 0; k < 300 && S.turn === t; k++) await nap(10); return S.turn !== t; };
        if (way === 'over' && mustAnswer(t)) {
          const check = Array.from($('card').querySelectorAll('.ans.dark')).filter((b) => b.textContent === 'Check')[0];
          const board = boardNow(), card = cardNow();
          if (check && t.type !== 'adjust') { check.click(); await nap(20); if (t._tries) off.push(where + ': Check with nothing done counts as a miss'); if (!open()) { off.push(where + ': Check with nothing done ends it'); continue; } }
          for (let k = 0; k < 2 && open() && hint() && hint().textContent !== 'Show me'; k++) { const was = looks(); hint().click(); await nap(30); if (open() && looks() === was) off.push(where + ': press ' + (k + 1) + ' of Hint changes nothing'); }
          if (!open()) { await closes(); continue; }
          if ($('over').hidden) off.push(where + ': no way to start over'); $('over').click(); await nap(30);
          if (boardNow() !== board) off.push(where + ': Start over leaves the board changed'); if (cardNow() !== card) off.push(where + ': Start over leaves the card changed, "' + card + '" is now "' + cardNow() + '"');
          if (document.querySelectorAll('.litup,.gone2').length) off.push(where + ': Start over leaves something lit or faded');
        }
        if (way === 'hints' && mustAnswer(t)) { let k = 0; for (; k < 4 && open(); k++) { if (hint()) hint().click(); await nap(30); } if (!(await closes())) { off.push(where + ': pressing Hint never gets a child on'); break; } continue; }
        const said = String(__bot.right() || ''); if (said) off.push(where + ': ' + said); if (!(await closes())) { off.push(where + ': the right answer is not taken after help'); break; }
      }
      if (!__bot.info().ended) off.push('the lesson did not reach its end'); return { off, turns, types, errors: window.__errors || [] };
    }, mode);
    seen.turns += out.turns; out.types.forEach((k) => { if (seen.types.indexOf(k) < 0) seen.types.push(k); });
    out.off.concat(out.errors, errors).forEach((what) => off.push(file.split('/').pop() + ' ' + mode + ': ' + what)); await page.close();
  }
}
await browser.close();
console.log(JSON.stringify(process.env.SEEN ? { off, seen } : off));
