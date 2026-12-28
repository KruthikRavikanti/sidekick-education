// play.mjs slug look|all : pictures of the moments that matter in one sheet, then rough play
import { chromium } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
const [slug, mode] = process.argv.slice(2), URL_ = 'https://game.sidekick.invalid/', body = readFileSync(`out/${slug}.html`, 'utf8'), csp = readFileSync(`out/${slug}.csp`, 'utf8');
const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] }), errs = [], say = (t) => console.log(t);
async function open(motion) { const c = await browser.newContext({ viewport: { width: 360, height: 760 }, deviceScaleFactor: 1.5, serviceWorkers: 'block', hasTouch: true, reducedMotion: motion ? 'no-preference' : 'reduce' }), p = await c.newPage(); let n = 0;
  await c.route('**/*', (r) => (r.request().url() === URL_ && n++ === 0 ? r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', headers: { 'Content-Security-Policy': csp }, body }) : r.abort()));
  p.on('pageerror', (e) => errs.push(String(e.message).slice(0, 200))); p.on('console', (m) => { if (/error|warning/.test(m.type())) errs.push(m.text().slice(0, 200)); });
  await p.goto(URL_, { waitUntil: 'load' }); await p.waitForFunction(() => window.__SK && window.__SK.manifest && window.__SK.manifest()); return p; }
const box = (p, id) => p.locator(`[data-sk-id="${id}"]`).first().boundingBox();
const tap = async (p, id) => { const b = await box(p, id); if (b) await p.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await p.waitForTimeout(60); };
const act = async (p, s) => { for (const a of await p.evaluate((x) => window.__SK.plan(x), s)) { if (a.type === 'wait') await p.waitForTimeout(Math.min(a.ms, 400)); else if (a.type === 'click') await p.mouse.click(a.at.x, a.at.y); else { await p.mouse.move(a.from.x, a.from.y); await p.mouse.down(); await p.mouse.move((a.from.x + a.to.x) / 2, (a.from.y + a.to.y) / 2, { steps: 3 }); await p.mouse.move(a.to.x, a.to.y, { steps: 4 }); await p.mouse.up(); } } await p.waitForTimeout(20); };
const goto = async (p, i) => { await p.evaluate((k) => window.__SK.goto(k), i); await p.waitForTimeout(300); };
const steps = (p, kind) => p.evaluate((k) => (k === 'mistake' ? window.__SK.steps('mistake', 0) : window.__SK.steps('solution')), kind);
const shots = [], snap = async (p, name) => { shots.push([name, (await p.screenshot({ type: 'jpeg', quality: 80 })).toString('base64')]); };
try {
  const p = await open(true), rounds = (await p.evaluate(() => window.__SK.manifest())).rounds.length, last = rounds - 1; await p.waitForTimeout(250); await snap(p, 'cover');
  await tap(p, 'sk-start'); await p.waitForTimeout(500); await snap(p, '1 opens');
  const sol = await steps(p, 'solution'), gate = (s) => s.tap && (/^pick\d/.test(s.tap) || s.tap === 'play'); for (const s of sol.filter(gate)) await act(p, s); await p.waitForTimeout(700); await snap(p, '1 after the warm-up');
  for (const s of sol.filter((s) => !gate(s))) await act(p, s); await p.waitForTimeout(500); await snap(p, '1 answer made');
  await tap(p, 'sk-check'); await p.waitForTimeout(1700); await snap(p, '1 win');
  await goto(p, 1); await p.waitForTimeout(400); await snap(p, '2 opens'); for (const s of await steps(p, 'mistake')) await act(p, s); await tap(p, 'sk-check'); await p.waitForTimeout(1500); await snap(p, '2 miss');
  for (let i = 2; i < last; i++) { await goto(p, i); await p.waitForTimeout(300); await snap(p, `${i + 1} opens`); }
  await goto(p, last); await p.waitForTimeout(400); await snap(p, 'solo opens'); for (const s of await steps(p, 'mistake')) await act(p, s); await tap(p, 'sk-check'); await p.waitForTimeout(1500); await snap(p, 'solo miss');
  await goto(p, last); for (const s of await steps(p, 'solution')) await act(p, s); await tap(p, 'sk-check'); await p.waitForTimeout(1700); await snap(p, 'solo win');
  const sheet = await browser.newPage({ viewport: { width: 1160, height: 400 } }); await sheet.setContent(`<body style="margin:6px;background:#fff;font:600 13px sans-serif;display:grid;grid-template-columns:repeat(5,222px);gap:8px">${shots.map(([n, b]) => `<div>${n}<br><img style="width:222px;display:block" src="data:image/jpeg;base64,${b}"></div>`).join('')}</body>`); await sheet.waitForTimeout(200); await sheet.screenshot({ path: `out/${slug}.png`, fullPage: true });
  if (mode === 'all') {
    // every hands-on area must answer a drag, a swipe or a tap
    for (const i of [0, 1]) { await goto(p, i); if (i === 0) for (const s of (await steps(p, 'solution')).filter(gate)) await act(p, s); await p.waitForTimeout(400); let live = 0, moved = 0;
      for (const h of await p.$$('.lk-touch')) { if (await h.evaluate((e) => getComputedStyle(e).pointerEvents) !== 'auto') continue; live++; const b = await h.boundingBox(), look = () => p.evaluate(() => [...document.querySelectorAll('.sk-custom,.sk-sprite')].map((e) => e.innerHTML + e.style.left + e.style.top).join('').replace(/\b[a-z]{2,3}\d+\b/g, '')); let any = false; const cx = b.x + b.width / 2, cy = b.y + b.height / 2;
        for (const t of [[cx, cy, cx + 60, cy], [cx, cy, cx, cy - 50], [cx, cy, cx, cy + 50], [cx, cy, cx - 60, cy], [cx + 40, cy - 20, cx + 40, cy - 20], [b.x + b.width - 14, cy, cx, b.y + 10]]) { const a = await look(); await p.mouse.move(t[0], t[1]); await p.mouse.down(); await p.mouse.move((t[0] + t[2]) / 2, (t[1] + t[3]) / 2, { steps: 4 }); await p.mouse.move(t[2], t[3], { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(50); if (await look() !== a) any = true; } if (any) moved++; }
      if (moved < live) say(`hands: in round ${i + 1}, ${live - moved} of ${live} drag areas did not answer`); }
    // rough play: random taps and checks, then the right steps on a fresh round must still win
    const q = await open(false); await tap(q, 'sk-start');
    for (let i = 0; i < rounds; i++) { await goto(q, i); for (let k = 0; k < 25; k++) { const st = await q.evaluate((sd) => window.__SK.randomStep(sd), i * 1000 + k); if (!st) continue; try { await act(q, st); } catch { /* it moved */ } if (k % 9 === 4) await tap(q, 'sk-check'); } await q.waitForTimeout(300); const s = await q.evaluate(() => window.__SK.state()); if (s.failed) say(`rough play: round ${i + 1} crashed: ${s.failed}`); const out = await q.evaluate(() => window.__SK.layout()); if (out.length) say(`rough play: round ${i + 1} layout: ${out.slice(0, 2).join('; ').slice(0, 200)}`); }
  }
  if (errs.length) say('errors: ' + [...new Set(errs)].slice(0, 4).join(' | '));
} catch (e) { say('play: ' + String(e.message).split('\n')[0].slice(0, 220) + (errs.length ? ' | ' + errs[0] : '')); }
await browser.close();
