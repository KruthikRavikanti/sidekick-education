// The two cards over a lesson's board, on a phone, and a hint that is tapped twice (test_lessons.py runs this).
//
//   node backend/tests/lesson_panels.mjs lesson.html
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';

const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] }), off = [];
const html = readFileSync(process.argv[2], 'utf8');
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })).newPage();
page.on('pageerror', (e) => off.push(e.message));
await page.route('**/*', (route) => route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html }));
await page.goto('https://lesson.sidekick.invalid/frame');
await page.waitForFunction(() => typeof S !== 'undefined' && S.L !== null);
await page.evaluate(() => document.getElementById('go').click());
await page.waitForTimeout(400);
const look = () => page.evaluate(() => ({ which: !document.getElementById('which').hidden, book: !document.getElementById('bookpanel').hidden,
  chip: document.getElementById('chip').getAttribute('aria-expanded'), bookbtn: document.getElementById('book').getAttribute('aria-expanded'), on: document.activeElement.id }));
const want = async (what, wanted) => { const now = await look(); Object.keys(wanted).forEach((k) => { if (now[k] !== wanted[k]) off.push(`${what}: ${k} is ${now[k]}, not ${wanted[k]}`); }); };
const open = async () => { await page.evaluate(() => document.getElementById('chip').click()); await want('the puzzle card opens', { which: true, chip: 'true', book: false, bookbtn: 'false' }); };

await open();
await page.evaluate(() => { window.tapped = 0; document.getElementById('board').addEventListener('click', () => { window.tapped += 1; }); });
const board = await page.locator('#board').boundingBox();
await page.touchscreen.tap(board.x + board.width / 2, board.y + board.height - 12);
await want('a tap on the board puts it away', { which: false, chip: 'false' });
if (!(await page.evaluate(() => window.tapped))) off.push('the tap that puts the card away does not reach the board');
await open();
await page.keyboard.press('Escape');
await want('Escape puts it away', { which: false, chip: 'false', on: 'chip' });
await open();
await page.evaluate(() => document.getElementById('book').click());
await want('the Trick book takes its place', { which: false, chip: 'false', book: true, bookbtn: 'true' });
await page.evaluate(() => startOver() || openPanel(''));
await open();
await page.evaluate(() => resetBoard());
await want('another part puts it away', { which: false, chip: 'false' });

const twice = await page.evaluate(async () => { const t = {}, out = [tappedTwice(t), tappedTwice(t)]; await new Promise((r) => setTimeout(r, 900)); return out.concat(tappedTwice(t)); });
if (JSON.stringify(twice) !== '[false,true,false]') off.push('two quick taps on Hint: ' + twice);

// 6/8 for 3/4 is worth the same: no miss, and the child writes it another way. 1/4 is a miss.
const typed = await page.evaluate(() => { const t = { type: 'number', ask: 'What is 1/4 + 2/4 = ?', right: '3/4' }, out = []; ask(t, S.token).then(() => out.push('done'), () => {}); submitNumber('6/8'); out.push([t._tries || 0, t._empty || 0]); submitNumber('1/4'); out.push([t._tries || 0, t._empty || 0]); submitNumber('3/4'); return new Promise((r) => setTimeout(() => r(out), 300)); });
if (JSON.stringify(typed) !== '[[0,1],[1,1],"done"]') off.push('typing an equal fraction: ' + JSON.stringify(typed));

// The finished steps are put away when the new problem at the end opens, and come back with the next part.
const steps = await page.evaluate(async () => { const seen = () => getComputedStyle(document.getElementById('plansteps')).visibility, nap = (ms) => new Promise((r) => setTimeout(r, ms)), out = []; resetBoard(); S.stepNow = 1; drawPlan(); await nap(600); out.push(seen());
  ask({ type: 'number', alone: true, ask: 'Area of a 6 by 4 rectangle = ?', right: 24 }, S.token).then(() => {}, () => {}); await nap(600); out.push(seen()); submitNumber('24'); resetBoard(); S.stepNow = 1; drawPlan(); await nap(600); out.push(seen()); return out; });
if (JSON.stringify(steps) !== '["visible","hidden","visible"]') off.push('the steps beside the last problem: ' + steps);
await browser.close();
console.log(JSON.stringify(off));
