// Plays the last round of one game document in a real browser and prints what the child is told. Used by backend/tests/test_game_deals.py.
//   node scripts/game-last-round.mjs --file game.html --misses 3 [--stop]     misses, then a right answer (or, with --stop, the Finish button)
import { chromium } from '@playwright/test';
import { resolve } from 'node:path';
const arg = (name) => { const at = process.argv.indexOf('--' + name); return at < 0 ? null : process.argv[at + 1] || true; };
const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
const page = await (await browser.newContext({ viewport: { width: 375, height: 667 }, reducedMotion: 'reduce' })).newPage(), errors = []; page.on('pageerror', (e) => errors.push(e.message));
await page.goto('file://' + resolve(String(arg('file')))); await page.waitForFunction(() => window.__SK && window.__SK.manifest());
const tap = async (id) => { await page.locator(`[data-sk-id="${id}"]`).first().click(); await page.waitForTimeout(40); };
const play = async (kind) => { for (const step of await page.evaluate((k) => window.__SK.steps(k, 0), kind)) for (const a of await page.evaluate((s) => window.__SK.plan(s), step)) { if (a.type === 'click') await page.mouse.click(a.at.x, a.at.y); await page.waitForTimeout(20); } };
await tap('sk-start'); await page.evaluate(() => window.__SK.goto(window.__SK.manifest().rounds.length - 1));
for (let i = 0; i < Number(arg('misses') || 0); i++) { await play('mistake'); await tap('sk-check'); }
const seen = await page.evaluate(() => ({ line: window.__SK.state().feedback, check: !!document.querySelector('[data-sk-id="sk-check"]').offsetParent, stop: !!(document.querySelector('[data-sk-id="sk-stop"]') || {}).offsetParent }));
if (process.argv.includes('--stop')) await tap('sk-stop'); else { await play('solution'); await tap('sk-check'); await tap('sk-check'); }
await page.waitForTimeout(80); const card = (await page.locator('.sk-card:not([hidden])').last().innerText()).replace(/\s*\n+\s*/g, ' / ');
process.stdout.write(JSON.stringify({ ...seen, card, solo: await page.evaluate(() => window.__SK.state().result.solo), errors })); await browser.close();
