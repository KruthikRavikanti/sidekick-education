#!/usr/bin/env node
// Sidekick lesson robot.
//
// Plays one lesson page in a real headless browser, inside the same locked policy the app serves it with,
// and reports whether it may be shown to a child. It plays the lesson four times, fast and with no sound: once
// answering every turn the right way, once taking a slip first, once missing every turn until the lesson shows the
// answer, and once the right way on a small upright phone.
// It answers the way a child does: it presses what is on the screen, and on a board it only ever taps more things on.
// A lesson that only works when somebody first undoes what the lesson itself did is a lesson a child cannot finish.
// It proves that every run reaches the end, every turn accepts its own right answer and lets a child who keeps missing
// move on, nothing throws, nothing asks the network for anything, every piece stays on the board with words big enough
// to read, and the page tells the app when the lesson is done.
//
//   node scripts/lesson-robot.mjs --file lesson.html [--csp "<header>"] [--out dir] [--modes right,help]
//
// Prints one JSON report on stdout. Exit code 0 means a report was produced (read `passed`); any other
// exit code means the robot itself could not run.
import { chromium } from '@playwright/test';
import { readFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const args = Object.fromEntries(process.argv.slice(2).reduce((acc, value, index, all) => (value.startsWith('--') ? [...acc, [value.slice(2), all[index + 1] && !all[index + 1].startsWith('--') ? all[index + 1] : 'true']] : acc), []));
if (!args.file) { console.error('usage: lesson-robot.mjs --file lesson.html [--csp "<header>"] [--out dir]'); process.exit(2); }
const html = readFileSync(args.file, 'utf8');
const outDir = args.out || null;
const BUDGET_MS = Number(args.budget ?? 55000);   // for one play-through; four fit inside the caller's own limit
const URL_ = 'https://lesson.sidekick.invalid/frame?fast=1';
const DEFAULT_CSP = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; media-src data: blob:; connect-src 'none'; frame-src 'none'; child-src 'none'; worker-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; sandbox allow-scripts";
const report = { passed: false, runs: [], checks: [], screenshots: [] };
const check = (name, ok, detail = '') => { report.checks.push({ name, ok: !!ok, detail: String(detail).slice(0, 600) }); return !!ok; };

const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
// A browser that dies (out of memory on a small server) must not leave this script waiting for it.
let closing = false;
browser.on('disconnected', () => { if (!closing) { console.error('the browser closed before the lesson was played'); process.exit(3); } });
async function open(width, height) {
  const context = await browser.newContext({ viewport: { width, height }, serviceWorkers: 'block' });
  const page = await context.newPage();
  const trouble = { errors: [], requests: [], loads: 0 };
  await context.route('**/*', (route) => {
    const url = route.request().url();
    if (url === URL_ && trouble.loads === 0) { trouble.loads += 1; return route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', headers: { 'Content-Security-Policy': args.csp || DEFAULT_CSP }, body: html }); }
    trouble.requests.push(url.slice(0, 120)); return route.abort();
  });
  page.on('pageerror', (error) => trouble.errors.push('page: ' + String(error.message).slice(0, 200)));
  await page.addInitScript(() => { window.__msgs = []; window.addEventListener('message', (event) => { if (event.data && event.data.sidekick) window.__msgs.push(event.data); }); });
  await page.goto(URL_, { waitUntil: 'load', timeout: 15000 });
  return { context, page, trouble };
}
async function shot(page, name) {
  if (!outDir) return;
  mkdirSync(outDir, { recursive: true });
  const file = join(outDir, name + '.png');
  await page.screenshot({ path: file, type: 'png', scale: 'css' });
  report.screenshots.push(file);
}

async function playThrough(mode) {
  // 'phone' plays the right answers on a small upright phone, where the board becomes a stack.
  // 'help' misses every turn three times and then presses Show me.
  const { context, page, trouble } = await (mode === 'phone' ? open(360, 740) : open(1280, 800));
  const pictured = mode === 'right' || mode === 'phone';
  const run = { mode, ok: false, turns: 0, errors: [], fits: [], notes: [], smallestText: 99 };
  // What does not fit. On the phone, a piece's words coming out small is noted, not failed: the writer cannot give a piece
  // more room there (every zone is the full width), and the lesson is still fine on a tablet or a laptop.
  const measure = async () => {
    const found = await page.evaluate(() => ({ fits: __bot.fits().concat(__bot.shown()), smallest: __bot.smallest() }));
    run.smallestText = Math.min(run.smallestText, found.smallest);
    for (const line of found.fits) (mode === 'phone' && /very small|too small to read/.test(line) ? run.notes : run.fits).push(line);
  };
  try {
    const loaded = await page.waitForFunction(() => typeof S !== 'undefined' && S.L !== null, null, { timeout: 15000 }).then(() => true, () => false);
    if (!loaded) { run.errors.push(trouble.errors[0] || 'the page never loaded its lesson'); return run; }
    await page.waitForTimeout(300);
    const parts = await page.evaluate(() => S.L.parts.length);
    run.another = await page.evaluate(() => !!S.L.another);
    await page.evaluate(() => { void start(0); });
    const began = Date.now();
    let ended = false;
    while (Date.now() - began < BUDGET_MS) {
      const info = await page.evaluate(() => __bot.info());
      if (info.ended) { ended = true; break; }
      // A lesson that stopped with an error will never reach its end. Say so now instead of waiting.
      if (await page.evaluate(() => (window.__errors || []).some((line) => String(line).startsWith('lesson stopped')))) break;
      if (info.turn) {
        await page.waitForTimeout(outDir && pictured ? 650 : 60);
        await measure();
        // Looked at as the turn opens, on a laptop and on a phone: is it clear what to do?
        if (pictured) for (const line of await page.evaluate(() => (__bot.clear ? __bot.clear() : []))) run.fits.push(line);
        if (pictured) await shot(page, `${mode === 'phone' ? 'phone-' : ''}turn${run.turns + 1}`);
        // Only this same turn counts: a slip on a turn that takes any answer ends it, and the next turn may open at once.
        const open = () => page.evaluate((n) => !!S.turn && S.turnN === n, info.turn.n);
        const closes = async () => { for (let i = 0; i < 40 && (await open()); i++) await page.waitForTimeout(40); return !(await open()); };
        const which = `turn ${run.turns + 1} (${info.turn.type})`;
        const slips = mode === 'slip' ? 1 : mode === 'help' ? 3 : 0;
        for (let i = 0; i < slips && (await open()); i++) { await page.evaluate(() => { void __bot.wrong(); }); await page.waitForTimeout(120); }
        if (await open()) {
          if (mode === 'help' && info.turn.stops) {
            if (!(await page.evaluate(() => __bot.help()))) run.errors.push(`${which} never offers to show the answer`);
            else if (!(await closes())) run.errors.push(`${which} does not move on after showing the answer`);
          }
          if (await open()) {
            const said = await page.evaluate(() => String(__bot.right() || ''));
            if (said) run.errors.push(`${which}: a child cannot finish it: ${said}`);
            else if (!(await closes())) run.errors.push(`${which} did not accept its own right answer from a child who only taps`);
          }
        }
        if (await open()) break;   // nothing a child can do moves this lesson on
        run.turns += 1;
        await page.waitForTimeout(80);
      } else await page.waitForTimeout(50);
    }
    if (!ended && !run.errors.length) run.errors.push('the lesson did not reach its end');
    await measure();
    if (pictured) { await page.waitForTimeout(outDir ? 900 : 100); await shot(page, mode === 'phone' ? 'phone-end' : 'end'); }
    if (ended && mode === 'right') {
      const finish = await page.evaluate(() => (window.__msgs || []).filter((m) => m.type === 'finish').pop() || null);
      if (!finish || !finish.result || !Array.isArray(finish.result.turns) || finish.result.turns.length !== run.turns) run.errors.push('the page did not tell the app the lesson was finished');
      for (let i = 0; i < parts; i++) {
        await page.evaluate((n) => { void go(n); }, i);
        await page.waitForTimeout(180);
        await measure();
      }
    }
    // A drawing the player had to clean counts as an error: a piece must never draw what the player takes out.
    run.errors.push(...(await page.evaluate(() => (window.__errors || []).concat(window.__cleaned || []))), ...trouble.errors);
    if (trouble.requests.length) run.errors.push('the page asked the network for ' + trouble.requests[0]);
    run.errors = [...new Set(run.errors)].slice(0, 12);
    run.fits = [...new Set(run.fits)].slice(0, 12);
    run.notes = [...new Set(run.notes)].slice(0, 12);
    run.ok = ended && run.errors.length === 0;
    return run;
  } finally { await context.close(); }
}

try {
  for (const mode of ['right', 'slip', 'help', 'phone'].filter((one) => !args.modes || args.modes.split(',').includes(one))) {
    const run = await playThrough(mode);
    report.runs.push(run);
    check(`${mode}_path_plays`, run.ok, run.errors.join(' | '));
    check(`${mode}_path_fits`, run.fits.length === 0, run.fits.join(' | '));
  }
  // One step shown another way has no turn of its own: the child goes straight back to theirs.
  if (!report.runs[0].another) check('has_kid_turns', report.runs[0].turns >= 2, `${report.runs[0].turns} kid turn(s) were played; a lesson needs at least two`);
  report.passed = report.checks.every((item) => item.ok);
} catch (error) {
  check('robot_ran', false, String(error && error.message).split('\n')[0]);
} finally { closing = true; await browser.close(); }
console.log(JSON.stringify(report));
