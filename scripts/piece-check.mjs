// The new-piece gate's browser check (backend/lessons/engine/kit/gate.py). It opens a lesson page whose kit holds the
// candidate piece, under the page's real policy, and draws the piece the way the player does: its sample, after each of
// its sample actions, and the end of each answer case. Anything off is listed in plain words for the piece builder:
//   - an error on the page, or something the player had to take out of a drawing for safety
//   - the same state drawn twice giving two different pictures
//   - a tap that does not answer to picked(), a knob that throws, knobs with no value
//   - drawing nothing, or words too small to read even with the whole board
//   - words out of their box or cut off at the edge of the drawing, after the player has tried to fit them
// It also measures how much room the piece needs (which zones it fits) and keeps a photo of its sample.
//   node scripts/piece-check.mjs --file page.html --csp "<policy>" --piece name --cases cases.json [--photo out.png]
// Prints {"problems": [...], "room": {...}}.
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';

const args = {}; for (let i = 2; i < process.argv.length; i += 2) args[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
const html = readFileSync(args.file, 'utf8'), cases = JSON.parse(readFileSync(args.cases, 'utf8')), URL_ = 'https://lesson.sidekick.invalid/';
const ZONES = { left: [350, 400], right: [650, 304], full: [1040, 304] };   // the board's three zones, in board pixels
const out = { problems: [], room: null };
const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
let closing = false;
browser.on('disconnected', () => { if (!closing) { console.error('the browser closed before the piece was checked'); process.exit(3); } });
try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
  const page = await context.newPage(), errors = [];
  await context.route('**/*', (route) => route.request().url() === URL_ ? route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', headers: { 'Content-Security-Policy': args.csp }, body: html }) : route.abort());
  page.on('pageerror', (error) => errors.push('the page stopped with an error: ' + String(error.message).slice(0, 240)));
  await page.goto(URL_, { waitUntil: 'load', timeout: 15000 });
  const loaded = await page.waitForFunction(() => typeof S !== 'undefined' && S.L !== null && typeof PIECES !== 'undefined', null, { timeout: 15000 }).then(() => true, () => false);
  if (!loaded) out.problems.push(errors[0] || 'the page never loaded with this piece in its kit');
  else {
    await page.evaluate(() => document.fonts && document.fonts.ready);
    const found = await page.evaluate(({ name, cases, ZONES }) => {
      const problems = [], P = PIECES[name], sp = (KIT.specs || {})[name] || {}, sm = sp.sample || {}, clone = (o) => JSON.parse(JSON.stringify(o === undefined ? {} : o));
      if (!P) return { problems: ['the piece "' + name + '" is not in the kit on the page'], room: null };
      const box = document.createElement('div'); box.style.cssText = 'position:fixed;left:0;top:0;width:1040px;height:304px;background:#054a29;z-index:99'; document.body.appendChild(box);
      const say = (where, line) => problems.push(where + ': ' + line);
      let room = { w: 0, h: 0, text: 99 };
      const look = (where, s) => {
        const a = P.draw(s), b = P.draw(s); if (a !== b) say(where, 'drawing the same state twice gives two different pictures');
        const inst = { id: name, type: name, P, s, marks: {}, el: document.createElement('div'), pi: document.createElement('div') };
        inst.el.className = 'pc'; inst.el.style.cssText = 'position:absolute;inset:0;opacity:1'; inst.pi.className = 'pi'; inst.el.appendChild(inst.pi); box.replaceChildren(inst.el);
        drawInst(inst, true); inst.dirty = null; fitInst(inst);
        const w = inst.pi.offsetWidth, h = inst.pi.offsetHeight;
        if (w < 4 || h < 4) say(where, 'the piece drew nothing');
        const t = smallText(Object.assign({}, inst, { k: 1 }));
        room = { w: Math.max(room.w, w), h: Math.max(room.h, h), text: Math.min(room.text, t) };
        WORDFIT.out(inst).forEach((line) => say(where, line.replace(/^\S+ \(\S+\): /, '')));
        return inst;
      };
      let inst = null;
      try {
        const s = P.init(clone(sm.params)); inst = look('its sample', s);
        (sm.ops || []).forEach((a, k) => { if (!P.ops || !P.ops[a.op]) return; const b = clone(a); delete b.op; try { P.ops[a.op](s, b); inst = look('its sample after action ' + (k + 1) + ' (' + a.op + ')', s); } catch (e) { say('its sample action ' + (k + 1) + ' (' + a.op + ')', String(e.message).slice(0, 200)); } });
      } catch (e) { say('its sample', String(e.message).slice(0, 200)); }
      (cases || []).forEach((c, i) => {
        if (c.refused) return; const where = 'answer case "' + String(c.name || i + 1).slice(0, 40) + '"';
        try { const s = P.init(clone(c.params)); (c.ops || []).forEach((a) => { const b = clone(a); delete b.op; P.ops[a.op](s, b); }); (c.taps || []).forEach((t) => P.tap(s, t[0], t[1])); look(where, s); } catch (e) { say(where, String(e.message).slice(0, 200)); }
      });
      try {   // taps and knobs, on the sample as it starts
        const s = P.init(clone(sm.params));
        if (P.tap) { const d = document.createElement('div'); d.innerHTML = P.draw(s); const seen = {}; d.querySelectorAll('[data-tap]').forEach((e) => { const g = e.dataset.tap.split(':'); if (seen[g[0]]) return; seen[g[0]] = 1; P.tap(s, g[0], +g[1]); P.draw(s); if (!P.picked || !Array.isArray(P.picked(s, g[0]))) say('a tap on "' + g[0] + '"', 'picked() must give back a list of what is picked'); }); }
        if (P.knobs) { const ks = P.knobs(s); if (!ks.length) say('its knobs', 'knobs() gives back no knobs'); ks.forEach((k) => { k.f(); P.draw(s); }); if (!P.value) say('its knobs', 'a piece with knobs needs value()'); else P.value(s); }
      } catch (e) { say('a tap or a knob', String(e.message).slice(0, 200)); }
      const fit = {}; Object.keys(ZONES).forEach((z) => { const [W, H] = ZONES[z], k = Math.min(1.4, W / Math.max(1, room.w), H / Math.max(1, room.h)); fit[z] = k >= .5 && room.text * k >= 11; });
      if (room.w && !fit.full) problems.push(`its words are too small to read even with the whole board (it is ${room.w} by ${room.h} and its smallest words are ${room.text.toFixed(0)}px): make it smaller or its words bigger`);
      (window.__cleaned || []).forEach((line) => problems.push(line));
      return { problems, room: { w: room.w, h: room.h, text: Math.round(room.text * 10) / 10, ...fit } };
    }, { name: args.piece, cases, ZONES });
    out.problems.push(...found.problems); out.room = found.room;
    if (args.photo) {
      await page.evaluate(({ name }) => { const P = PIECES[name], sm = ((KIT.specs || {})[name] || {}).sample || {}; const s = P.init(JSON.parse(JSON.stringify(sm.params || {}))); (sm.ops || []).forEach((a) => { if (!P.ops || !P.ops[a.op]) return; const b = Object.assign({}, a); delete b.op; try { P.ops[a.op](s, b); } catch (e) {} }); const box = document.body.lastElementChild, inst = { id: name, type: name, P, s, marks: {}, el: document.createElement('div'), pi: document.createElement('div') }; inst.el.className = 'pc'; inst.el.style.cssText = 'position:absolute;inset:0;opacity:1'; inst.pi.className = 'pi'; inst.el.appendChild(inst.pi); box.replaceChildren(inst.el); drawInst(inst, true); fitInst(inst); }, { name: args.piece });
      await page.waitForTimeout(200);
      await page.screenshot({ path: args.photo, clip: { x: 0, y: 0, width: 1040, height: 304 } });
    }
  }
  out.problems.push(...errors);
  out.problems = [...new Set(out.problems)].slice(0, 12);
  await context.close();
} catch (error) {
  out.problems.push('the piece could not be checked in a browser: ' + String(error && error.message).split('\n')[0].slice(0, 200));
} finally { closing = true; await browser.close(); }
console.log(JSON.stringify(out));
