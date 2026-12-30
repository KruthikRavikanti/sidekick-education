// The lesson's Sound button with a real recorded voice, in a real browser, on a phone and on a laptop (test_lessons.py runs this).
//
//   node backend/tests/lesson_sound.mjs lesson.html
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';

const html = readFileSync(process.argv[2], 'utf8');
const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
const out = [];
for (const [name, options] of [['phone', { viewport: { width: 374, height: 667 }, isMobile: true, hasTouch: true }], ['laptop', { viewport: { width: 1088, height: 760 } }]]) {
  const page = await (await browser.newContext(options)).newPage();
  await page.route('**/*', (route) => route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html }));
  await page.addInitScript(() => { window.__sent = []; window.addEventListener('message', (e) => { if (e.data && e.data.type === 'sound') window.__sent.push(e.data.on); }); });
  await page.goto('https://lesson.sidekick.invalid/frame');
  await page.waitForFunction(() => typeof S !== 'undefined' && S.L !== null);
  const press = (id) => (options.hasTouch ? page.locator(id).tap() : page.locator(id).click());
  const now = () => page.evaluate(() => ({ muted: audio.muted, playing: !audio.paused, sound: S.sound, pos: S.clip ? S.clip.pos : null, at: audio.currentTime, clip: S.clip && S.clip.id, button: $('snd').getAttribute('aria-pressed'), words: $('cc').getAttribute('aria-pressed'), shown: getComputedStyle($('cap')).visibility, cap: $('cap').textContent, sent: window.__sent.slice(), sub: $('psub').textContent }));
  const chime = () => page.evaluate(() => { let n = 0; const real = AC.createOscillator; AC.createOscillator = function () { n++; return real.call(AC); }; sfx.chime(); AC.createOscillator = real; return n; });
  const box = await page.locator('#snd').boundingBox();
  await press('#cc');   // the child had hidden the words
  await press('#go');
  await page.waitForFunction(() => S.clip && S.clip.pos > 0.3);
  const on = { ...(await now()), chimes: await chime() };
  await press('#snd');
  const off = { ...(await now()), chimes: await chime() };
  const clip = off.clip; await page.waitForTimeout(700);
  const later = await now();
  // Turned off, the lesson goes on by itself to the next line.
  await page.waitForFunction((id) => S.clip && S.clip.id !== id, clip, { timeout: 20000 });
  await page.waitForFunction(() => S.clip && S.clip.pos > 0.3);
  const mid = await now(); await press('#snd');
  const back = { ...(await now()), chimes: await chime() };
  // The voice that never started (the device refused it): a tap on Sound tries again, from where the line is.
  await page.waitForFunction(() => S.clip && S.clip.pos > 0.2); await page.evaluate(() => soundOff());
  const lost = { ...(await now()), toast: await page.locator('#toast').textContent() };
  await page.waitForTimeout(300); const silent = await now(); await press('#snd'); await page.waitForTimeout(400);
  const again = { ...(await now()), toastHidden: await page.locator('#toast').isHidden() };
  // Told by the app, before anything plays, as when the child turned the puzzles' sound off yesterday.
  await page.reload(); await page.waitForFunction(() => typeof S !== 'undefined' && S.L !== null);
  await page.evaluate(() => window.postMessage({ sidekick: FRAME.kit, type: 'sound', on: false }, '*')); await page.waitForTimeout(100);
  const told = await now();
  out.push({ name, box, on, off, later, mid, back, lost, silent, again, told, errors: await page.evaluate(() => window.__errors.slice()) });
}
await browser.close();
console.log(JSON.stringify(out));
