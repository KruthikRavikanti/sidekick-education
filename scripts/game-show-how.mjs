// "Show me how" (kit.js) in many games at once: every round is shown step by step in a real browser and has to end on the right answer.
//   node scripts/game-show-how.mjs <folder with one built page per game, name.html> [times faster than a child sees it: 3]
// Much faster than that and the next move starts while a piece is still sliding into place.
// Prints one JSON list of what did not work. Used by backend/tests/test_games.py on a few games; run it on all of them after a change to the kit.
import { chromium } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';
const dir = process.argv[2], files = readdirSync(dir).filter((f) => f.endsWith('.html')).sort(), bad = [], browser = await chromium.launch(); let shown = 0;
const page = await browser.newPage({ viewport: { width: 390, height: 1400 } }), errors = []; page.on('pageerror', (e) => errors.push(e.message));
await page.route('**/*', (route) => route.fulfill({ contentType: 'text/html', body: readFileSync(`${dir}/${decodeURIComponent(new URL(route.request().url()).pathname.slice(1))}`, 'utf8') }));
for (const file of files) { errors.length = 0; try {
  await page.goto(`https://game.sidekick.invalid/${encodeURIComponent(file)}`);
  const said = await page.evaluate(async (speed) => { const out = [], SK = window.__SK, nap = (ms) => new Promise((r) => setTimeout(r, ms)); SK.show.speed = speed;
    const g = SK.game(), total = SK.manifest().rounds.length; for (let i = 0; i < total; i++) { SK.goto(i); await nap(30); const mine = g.record, own = g.round;
      mine.attempts = 5; g.offerHow(); if (!g.showMe) { out.push([i, own.phase, 'nothing to show']); continue; }
      if (g.hintButton.hidden || !/Show me how/.test(g.hintButton.textContent)) { out.push([i, own.phase, 'no button']); continue; }
      g.hintButton.click(); const T = g.teaching; for (let k = 0; k < 3000 && g.teaching === T && !T.done && !g.failed; k++) await nap(20);
      if (g.failed) { out.push([i, own.phase, 'stopped: ' + g.failed]); break; }
      if (!T || !T.done) { out.push([i, own.phase, 'never ended']); if (T) T.end(); continue; } if (!T.ok) out.push([i, own.phase, 'did not reach the answer']);
      if (own.phase === 'solo' && T.stage && g.round === own) out.push([i, 'solo', 'gave the last round away']);
      g.checkButton.click(); await nap(20); if (g.teaching || g.round !== own || g.record !== mine || mine.solved || mine.attempts !== 5) out.push([i, own.phase, 'the round did not come back as it was']);
      if (document.querySelector('.sk-hand, .sk-cover')) out.push([i, own.phase, 'the hand stayed']); }
    return { out, total }; }, Number(process.argv[3]) || 3);
  shown += said.total; for (const line of said.out) bad.push([file.replace('.html', ''), ...line]); for (const e of errors) bad.push([file.replace('.html', ''), 'error', e]);
} catch (error) { bad.push([file.replace('.html', ''), 'broken', String(error.message).slice(0, 200)]); } }
await browser.close(); process.stdout.write(JSON.stringify({ games: files.length, rounds: shown, bad }));
