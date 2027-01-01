/* The lesson player. Plays any lesson.json: parts -> steps (do, say, wait, turn). Pieces come from pieces.js. */
const CATALOG = /*CATALOG*/{};
const $ = (id) => document.getElementById(id);
const QS = new URLSearchParams(location.search);
/* Inside the Sidekick app the page is handed one lesson, its sound and a token (see backend/lessons/frame.py).
   It then talks to the app page around it with messages, and never loads anything from the network. */
const FRAME = window.__SK_LESSON || null;
function post(type, more) { if (!FRAME) return; try { window.parent.postMessage(Object.assign({ sidekick: FRAME.kit, token: FRAME.token, type }, more || {}), '*'); } catch (e) {} }
const FAST = QS.has('fast');
const GROUP = { blocks: 'ones', counters: 'items', numberline: 'ticks', bars: 'b0', grid: 'cells', text: 'words', coins: 'coins' };
/* The tap group for a turn: the one the turn names, else the piece's usual one, else the first group the piece draws. */
function grpOf(t, inst) { if (t && t.group) return t.group; if (GROUP[inst.type]) return GROUP[inst.type]; const e = inst.pi.querySelector('[data-tap]'); return e ? e.dataset.tap.split(':')[0] : 'items'; }
const ZONES = { left: 'zL', right: 'zR', full: 'zF' };
const CANCEL = { cancel: true };
const S = { L: null, base: '', avail: 0, log: [], t0: 0, beat: 0, from: 0, asking: false, findOn: false, stepNow: 0, stepsDone: false, actN: 0, sw: 0, started: false, playing: false, ended: false, sound: !FAST, muted: false, slow: false, token: 0, sayN: 0, turn: null, resolve: null, reject: null, clip: null, last: null, prompt: null, touched: false, scale: 1, instant: false, tricks: 0, plan: [] };
window.__errors = [];
const fail = (m) => { window.__errors.push(String(m)); if (window.console) console.error('[lesson] ' + m); };
window.addEventListener('error', (e) => fail('script error: ' + e.message));
const tg = (el, c, on) => el.classList.toggle(c, !!on);
const rate = () => FAST ? 30 : S.slow ? .82 : 1;

/* ---------- fractions ---------- */
/* Children know a fraction as a top over a bottom, so every fraction a child reads is stacked: the problem, the question, the
   answers, the steps, what the friend says, and the words on the pieces. The script and the code keep writing 3/7, and the voice
   says "three sevenths". A date (12/25/2026), a unit (miles/hour) and a word with a slash in it stay as they are written. */
const STACK = (() => {
  const SIDE = '(\\d{0,3}\u221a\\d{1,3}|\\d{0,3}\u03c0|\\d{1,4}|[A-Za-z?])', RE = new RegExp('(^|[^\\w./\u221a\u03c0])' + SIDE + '/' + SIDE + '(?![\\w/\u03c0]|\\.\\d)', 'g'), NS = 'http://www.w3.org/2000/svg';
  const dated = (before, n, d) => /\b(date|dated|due|since|until|jan|feb|mar|apr|may|june?|july?|aug|sept?|oct|nov|dec)[a-z]*\.?\s*:?\s*$/i.test(before) && +n >= 1 && +n <= 12 && +d >= 1 && +d <= 31;
  /* "is 3/7 more?" -> ["is ", {n: "3", d: "7"}, " more?"], or null when there is no fraction in it. */
  function split(text) {
    const t = String(text), out = []; let at = 0, m, any = false; RE.lastIndex = 0;
    while ((m = RE.exec(t))) {
      const from = m.index + m[1].length, whole = m[2] + '/' + m[3]; RE.lastIndex = from + whole.length;
      if (!/[\d?π]/.test(m[2] + m[3]) || (/[a-z]/i.test(m[2]) && /[a-z]/i.test(m[3])) || dated(t.slice(0, from), m[2], m[3])) continue;
      if (from > at) out.push(t.slice(at, from)); out.push({ n: m[2], d: m[3] }); at = from + whole.length; any = true;
    }
    if (!any) return null; if (at < t.length) out.push(t.slice(at)); return out;
  }
  function one(f) { const e = document.createElement('span'); e.className = 'fr'; e.setAttribute('role', 'img'); e.setAttribute('aria-label', f.n + '/' + f.d); [f.n, f.d].forEach((v) => { const b = document.createElement('b'); b.textContent = v; e.appendChild(b); }); return e; }
  function nodes(parts) { const w = document.createElement('span'); w.className = 'fx'; parts.forEach((p) => w.appendChild(typeof p === 'string' ? document.createTextNode(p) : one(p))); return w; }
  /* Write words into an element, with any fraction in them stacked. */
  function put(el, text) { const t = text === undefined || text === null ? '' : String(text), parts = split(t); if (parts) el.replaceChildren(nodes(parts)); else el.textContent = t; return el; }
  /* The same for words a piece drew itself: HTML first, then words inside a drawing. */
  function html(pi) {
    const walk = document.createTreeWalker(pi, NodeFilter.SHOW_TEXT), todo = []; let n;
    while ((n = walk.nextNode())) if (n.textContent.indexOf('/') >= 0 && !n.parentElement.closest('svg, .fr')) todo.push(n);
    todo.forEach((node) => { const parts = split(node.textContent); if (parts) node.replaceWith(nodes(parts)); });
  }
  /* The words of one label in a drawing as runs, each with its own look, or null when there is no fraction in it or it is set on
     lines of its own. Words stay whole across runs only inside one run: "3/4" is never split between two. */
  function runs(t) {
    if (t.textContent.indexOf('/') < 0) return null;
    const out = []; let any = false, drop = 0;
    for (const n of Array.from(t.childNodes)) {
      if (n.nodeType !== 3 && (n.tagName !== 'tspan' || n.children.length || n.hasAttribute('x') || n.hasAttribute('y'))) return null;
      const e = n.nodeType === 3 ? t : n, c = getComputedStyle(e), fs = parseFloat(c.fontSize) || 16, dy = n.nodeType === 3 ? '' : n.getAttribute('dy') || '';
      drop += /em$/.test(dy) ? parseFloat(dy) * fs : parseFloat(dy) || 0;
      const parts = split(n.textContent); if (parts) any = true;
      out.push({ parts: parts || [n.textContent], fs, fill: c.fill, cls: e.getAttribute('class') || t.getAttribute('class') || '', drop });
    }
    return any ? out : null;
  }
  /* Every part of the label becomes its own word, the line between top and bottom is drawn, and the group stands where the label
     stood. `box` is the shape the label sits on, if any. The fraction is made to fit it: a little smaller, then with its words on a
     line of their own ("Small" over "2 3/4"). What still does not fit is marked, and the board then tries just outside the box. */
  function svg(t, box) {
    const all = runs(t); if (!all) return null;
    const c = getComputedStyle(t), fs0 = parseFloat(c.fontSize) || 16, anchor = c.textAnchor || 'start', num = (k) => parseFloat(t.getAttribute(k)) || 0, x = num('x') + num('dx'), y = num('y') + num('dy'), style = t.getAttribute('style');
    const mid0 = /middle|central/.test(t.getAttribute('dominant-baseline') || c.dominantBaseline || '') ? y : y - fs0 * .35, label = t.textContent, attrs = Array.from(t.attributes), cls = t.getAttribute('class');
    let now = t;
    /* `s`: how much smaller. `two`: the words on the first line, the number on the second. */
    function build(s, two) {
      const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'stackf'); g.setAttribute('role', 'img'); g.setAttribute('aria-label', label);
      attrs.forEach((a) => { if (a.name.indexOf('data-') === 0 || a.name === 'transform' || a.name === 'opacity') g.setAttribute(a.name, a.value); });
      const word = (r, text, size) => { const e = document.createElementNS(NS, 'text'); if (style) e.setAttribute('style', style); if (r.cls || cls) e.setAttribute('class', r.cls || cls); e.style.fill = r.fill; e.style.fontSize = size.toFixed(1) + 'px'; e.style.textAnchor = 'start'; e.style.dominantBaseline = 'alphabetic'; e.style.whiteSpace = 'pre'; e.textContent = text; g.appendChild(e); return e; };
      now.replaceWith(g); now = g;
      let rows = [all.map((r) => ({ ...r, parts: r.parts.slice() }))];
      if (two) { const r = rows[0][0], m = typeof r.parts[0] === 'string' && /^(.*\S)\s+(\d*\s*)$/.exec(r.parts[0]); if (!m) return null; r.parts[0] = m[2]; rows = [[{ ...r, parts: [m[1]] }], rows[0]]; }
      const fs = fs0 * s, line1 = two ? fs * 1.02 : 0, room = box ? box.height - 3 - line1 : 1e9, k = Math.min(.8, (room - fs * .27) / (fs * 1.44)), tall = fs * (1.44 * k + .27), top = two ? (box ? box.y + (box.height - line1 - tall) / 2 : mid0 - (line1 + tall) / 2) : 0;
      let wide = 0;
      rows.forEach((row, at) => {
        const mid = !two ? mid0 : at === 0 ? top + line1 * .5 : top + line1 + tall / 2; let w = 0; const laid = [];
        row.forEach((r) => r.parts.forEach((p) => {
          const size = r.fs * s, drop = r.drop * s; if (p === '') return;
          if (typeof p === 'string') { const e = word(r, p, size), len = e.getComputedTextLength(); laid.push([e, w, mid + fs * .35 + drop]); w += len; return; }
          const fsz = size * k, a = word(r, p.n, fsz), b = word(r, p.d, fsz), la = a.getComputedTextLength(), lb = b.getComputedTextLength(), len = Math.max(la, lb) + fsz * .24, gap = size * .135;
          laid.push([a, w + (len - la) / 2, mid + drop - gap]); laid.push([b, w + (len - lb) / 2, mid + drop + gap + fsz * .72]);
          const line = document.createElementNS(NS, 'line'); line.style.stroke = r.fill; line.setAttribute('stroke-width', Math.max(1.3, size * .07).toFixed(1)); line.setAttribute('stroke-linecap', 'round'); line.setAttribute('y1', (mid + drop).toFixed(1)); line.setAttribute('y2', (mid + drop).toFixed(1)); g.appendChild(line); laid.push([line, w, len]); w += len;
        }));
        const left = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x; wide = Math.max(wide, w);
        laid.forEach(([e, from, v]) => { if (e.tagName === 'line') { e.setAttribute('x1', (left + from + 1).toFixed(1)); e.setAttribute('x2', (left + from + v - 1).toFixed(1)); } else { e.setAttribute('x', (left + from).toFixed(1)); e.setAttribute('y', v.toFixed(1)); } });
      });
      return { g, fits: !box || (k >= .55 && wide <= box.width - 3) };
    }
    for (const [s, two] of box ? [[1], [.9], [.8], [1, true], [.9, true], [.8, true], [.72, true]] : [[1]]) { const made = build(s, two); if (made && made.fits) return made.g; }
    const last = build(.9).g; last.setAttribute('data-misfit', '1'); return last;
  }
  /* Any fraction still written with a slash where a child can read it (the robot stops a lesson with one). */
  function slashes(root) {
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), out = []; let n;
    while ((n = walk.nextNode())) { const e = n.parentElement; if (n.textContent.indexOf('/') < 0 || !split(n.textContent) || e.closest('[hidden], script, style, #chiplab, #whichfrom, #lookfrom, #sliplab, .lb') || !e.getClientRects().length) continue; out.push(n.textContent.replace(/\s+/g, ' ').trim().slice(0, 40)); }
    return [...new Set(out)];
  }
  return { split, put, html, svg, runs, slashes };
})();
const words = STACK.put;

/* ---------- sound ---------- */
const audio = new Audio(); audio.preload = 'auto';
let URLS = {}, AC = null;
function tone(f, len, type, gain, when) {
  try { if (!AC || FAST || S.muted) return; const t = AC.currentTime + (when || 0), o = AC.createOscillator(), g = AC.createGain(); o.type = type || 'sine'; o.frequency.value = f; g.gain.setValueAtTime(gain || .08, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + len + .02); } catch (e) {}
}
const sfx = { pop: () => tone(520, .09, 'triangle', .09), back: () => tone(360, .09, 'triangle', .07), bonk: () => tone(170, .18, 'triangle', .09), chime: () => { tone(660, .2, 'sine', .1); tone(880, .2, 'sine', .1, .13); tone(1320, .4, 'sine', .09, .26); }, slap: () => tone(240, .12, 'square', .04) };
function silentClip() {
  const n = 800, buf = new ArrayBuffer(44 + n), v = new DataView(buf), put = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  put(0, 'RIFF'); v.setUint32(4, 36 + n, true); put(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); put(36, 'data'); v.setUint32(40, n, true);
  for (let i = 0; i < n; i++) v.setUint8(44 + i, 128);
  return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
}
function toast(msg) { $('toast').textContent = msg; $('toast').hidden = false; }
function showWords(on) { $('cc').setAttribute('aria-pressed', on); tg($('board'), 'nocc', !on); }
/* The voice did not start on this device. The words carry the lesson, and a tap on Sound tries the voice again. */
function soundOff() { if (!S.sound) return; S.sound = false; try { audio.pause(); } catch (e) {} showWords(true); drawSound(); if (!FAST) toast('The sound didn\u2019t start, so here are the words. Tap Sound to try again.'); }
/* The kid's Sound button. Off silences the voice and the chimes and turns the words on. The voice keeps playing where
   nobody hears it, so the lesson keeps its time, and it is there at the right word when the sound comes back on. */
function drawSound() { $('snd').setAttribute('aria-pressed', !S.muted && (S.sound || !canVoice())); const sub = String((S.L || {}).sub || ''); $('psub').textContent = S.muted ? (sub.replace(/\s*turn (your|the) sound on\.?/i, '') + ' Sound is off, so the words will show.').trim() : sub; }
function canVoice() { return !FAST && !!S.L && S.L.voiced !== false; }
function setMuted(off) {
  if (off && !S.muted) S.hadWords = $('cc').getAttribute('aria-pressed') === 'true';
  if (off) showWords(true); else if (S.muted && S.hadWords === false) showWords(false);
  S.muted = off; audio.muted = off; if (!off) $('toast').hidden = true;
  if (!off && !S.sound && canVoice()) { S.sound = true; if (S.clip) playVoice(S.clip); }   // it had not started: this tap may be what the device was waiting for
  drawSound();
}
/* Play a line's recording from where the line is now. */
function playVoice(clip) {
  if (FRAME && !URLS[clip.id]) return soundOff();
  clip.seek = clip.pos > 0; audio.muted = S.muted; audio.src = URLS[clip.id] || (S.base + 'audio/' + clip.id + '.mp3'); audio.playbackRate = rate();
  if (clip.seek) { const there = () => { if (S.clip !== clip || !clip.seek) return; try { audio.currentTime = clip.pos; } catch (e) {} clip.seek = false; }; if (audio.readyState > 0) there(); else audio.addEventListener('loadedmetadata', there, { once: true }); }
  if (S.playing) { const p = audio.play(); if (p && p.catch) p.catch(() => { if (S.clip === clip) soundOff(); }); }
}

/* ---------- the board ---------- */
/* A piece's drawing is cleaned before it reaches the page: anything that could run code, load a file or leave the
   lesson is taken out. Pieces are checked for this when they join the kit (pipeline/kitedit.py); this is the second
   lock on the same door. The drawing is parsed inside a <template>, where nothing loads or runs, and only then moved in. */
const UNSAFE_TAGS = 'script,iframe,frame,object,embed,link,img,image,video,audio,source,track,form,input,textarea,select,style,meta,base,a,foreignObject,animate,set,animateTransform,animateMotion';
function cleanDrawing(html, name) {
  const t = document.createElement('template'); t.innerHTML = String(html); const cut = [];
  t.content.querySelectorAll(UNSAFE_TAGS).forEach((e) => { cut.push('<' + e.tagName.toLowerCase() + '>'); e.remove(); });
  t.content.querySelectorAll('*').forEach((e) => Array.from(e.attributes).forEach((a) => { const n = a.name.toLowerCase(), v = a.value.replace(/\s+/g, '').toLowerCase();
    if (n.indexOf('on') === 0 || ((n === 'href' || n === 'xlink:href' || n === 'src' || n === 'srcset' || n === 'action' || n === 'formaction') && v.charAt(0) !== '#') || /javascript:|expression\(|url\((?!["']?#)/.test(v)) { cut.push(a.name); e.removeAttribute(a.name); } }));
  if (cut.length) (window.__cleaned = window.__cleaned || []).push((name || 'a piece') + ': the player took out ' + cut.slice(0, 4).join(', ') + ' for safety');
  return t.content;
}
let INST = {};
/* What stands next to the problem, in the chip over the board and on the big banner: a number alone says nothing, so it says
   whose it is. "?" (still to find) needs no word. */
function drawSaid() {
  const src = (S.L || {}).source || {}, fixed = $('chip').classList.contains('fixed'), mine = src.open || S.asking ? '' : 'You said';
  $('chipsaid').textContent = fixed ? 'Answer' : mine; $('slipsaid').textContent = mine; words($('whichsaid'), src.open ? '' : 'You said ' + kidAnswer(src) + '.');
}
function drawInst(inst, first) {
  const pi = inst.pi;
  if (!inst.dirty) { const old = {}, had = new Set(); if (!first) pi.querySelectorAll('[data-k]').forEach((e) => { had.add(e.dataset.k); if (!S.instant) old[e.dataset.k] = e.getBoundingClientRect(); }); inst.dirty = { old, had, first: !!first }; }
  pi.style.width = inst.P.width(inst.s) + 'px';
  pi.replaceChildren(cleanDrawing(inst.P.draw(inst.s), inst.type));
  Object.keys(inst.marks).forEach((part) => pi.querySelectorAll('[data-part~="' + part + '"]').forEach((e) => e.classList.add('mk-' + inst.marks[part])));
  STACK.html(pi); WORDFIT.fit(pi); showMarks(inst);
}
/* Words that do not fit. A label sits on a box when a rect, circle or ellipse drawn before it in the same group holds its middle.
   WORDFIT.fit makes a label that spills out of its box fit, in this order: a little smaller (never under 80% of its size or 12px),
   then on two lines, then just outside the box where nothing else is drawn. Words that run past the edge of their drawing, where
   the drawing cuts them off, are made a little smaller, or the drawing grows to hold them. WORDFIT.out lists whatever still does
   not fit, and the robot stops a lesson with any of it, so a child never sees "mall 2 3/" in place of "Small 2 3/4".
   Boxes are measured in the drawing's own units, so this comes out the same on every screen. */
const WORDFIT = (() => {   // one name on the page, so a piece can never clash with these
  const SH = { rect: 1, circle: 1, ellipse: 1 }, NS = 'http://www.w3.org/2000/svg';
  const paint = (v) => v && v !== 'none' && v !== 'transparent' && !/rgba\([^)]*,\s*0\)$/.test(v);
  const seen = (e) => { const c = getComputedStyle(e); return c.display !== 'none' && c.visibility !== 'hidden' && +c.opacity > 0 && (paint(c.fill) && +c.fillOpacity > 0 || paint(c.stroke) && parseFloat(c.strokeWidth) > 0); };
  const size = (t) => parseFloat(getComputedStyle(t).fontSize) || 16;
  // The shape a label is written on: the nearest shape drawn before it, in the same group, that holds the label's middle.
  function boxOf(t, tb) {
    if (t.getAttribute('transform')) return null;
    const cx = tb.x + tb.width / 2, cy = tb.y + tb.height / 2;
    for (let e = t.previousElementSibling, n = 0; e && n < 8; e = e.previousElementSibling, n++) {   // its box is drawn just before it
      if (!SH[e.tagName] || e.getAttribute('transform') || !seen(e)) continue;
      const b = e.getBBox();
      if (b.width > 4 && b.height > 4 && cx >= b.x && cx <= b.x + b.width && cy >= b.y && cy <= b.y + b.height) return { b, e };
    }
    return null;
  }
  // A line's box runs above the capitals and below the letters; this is the part the letters really fill.
  const INK = [.03, .24, .03, .14];
  function spills(t, b) { const tb = t.getBBox(), fs = size(t); return tb.x + fs * INK[0] < b.x - 1 || tb.x + tb.width - fs * INK[2] > b.x + b.width + 1 || tb.y + fs * INK[1] < b.y - 1 || tb.y + tb.height - fs * INK[3] > b.y + b.height + 1; }
  // The same, on the screen and in the drawing's units, for words that may be turned or moved by a transform.
  function inked(t) { const r = t.getBoundingClientRect(), m = t.getScreenCTM(), k = m ? Math.hypot(m.a, m.b) : 1, fs = size(t) * k; return { left: r.left + fs * INK[0], top: r.top + fs * INK[1], right: r.right - fs * INK[2], bottom: r.bottom - fs * INK[3] }; }
  function past(t) { const svg = t.ownerSVGElement, v = svg.getBoundingClientRect(), r = inked(t); return r.left < v.left - 1 || r.right > v.right + 1 || r.top < v.top - 1 || r.bottom > v.bottom + 1; }
  // Grow a drawing just enough to hold these words, keeping its scale: the piece is then fitted to the board as usual.
  function grow(t) {
    const svg = t.ownerSVGElement, m = svg.getScreenCTM(); if (!m) return;
    let vb = svg.viewBox && svg.viewBox.baseVal;
    if (!vb || !vb.width) {   // a drawing made without a viewBox: give it one the size it is drawn at, so it can grow
      const w = parseFloat(svg.getAttribute('width')), h = parseFloat(svg.getAttribute('height'));
      if (!(w > 0 && h > 0) || /%/.test(svg.getAttribute('width') + svg.getAttribute('height'))) return;
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`); vb = svg.viewBox.baseVal;
    }
    const inv = m.inverse(), r = inked(t), p = svg.createSVGPoint(), xs = [], ys = [];
    [[r.left, r.top], [r.right, r.top], [r.left, r.bottom], [r.right, r.bottom]].forEach(([x, y]) => { p.x = x; p.y = y; const q = p.matrixTransform(inv); xs.push(q.x); ys.push(q.y); });
    const x0 = Math.min(vb.x, Math.min(...xs) - 4), y0 = Math.min(vb.y, Math.min(...ys) - 4), x1 = Math.max(vb.x + vb.width, Math.max(...xs) + 4), y1 = Math.max(vb.y + vb.height, Math.max(...ys) + 4);
    if (x0 === vb.x && y0 === vb.y && x1 === vb.x + vb.width && y1 === vb.y + vb.height) return;
    const k = (parseFloat(svg.getAttribute('width')) || vb.width) / vb.width;
    svg.setAttribute('viewBox', [x0, y0, x1 - x0, y1 - y0].map((v) => +v.toFixed(1)).join(' '));
    svg.setAttribute('width', ((x1 - x0) * k).toFixed(1)); svg.setAttribute('height', ((y1 - y0) * k).toFixed(1));
  }
  function lines2(t, words, at, x) { t.textContent = ''; return [words.slice(0, at), words.slice(at)].map((w) => { const s = document.createElementNS(NS, 'tspan'); s.setAttribute('x', x); s.textContent = w.join(' '); t.appendChild(s); return s; }); }
  function fitInBox(t, tb, box) {
    const b = box.b, fs = size(t), floor = Math.max(12, fs * .8), text = t.textContent, x = t.getAttribute('x'), y = t.getAttribute('y'), room = b.width - 8;
    const back = () => { t.textContent = text; t.style.fontSize = ''; t.style.fill = ''; t.style.textAnchor = ''; if (x !== null) t.setAttribute('x', x); if (y !== null) t.setAttribute('y', y); };
    // 1. A little smaller.
    if (fs * room / tb.width >= floor) { t.style.fontSize = (fs * room / tb.width).toFixed(1) + 'px'; if (!spills(t, b)) return; back(); }
    // 2. Two lines, split where the longer line is shortest.
    const words = text.trim().split(/\s+/), num = (v) => v !== null && /^-?[\d.]+$/.test(v);
    if (words.length > 1 && num(x) && num(y) && !t.children.length && !t.getAttribute('dy')) {
      let best = null;
      for (let at = 1; at < words.length; at++) { const w = Math.max(...lines2(t, words, at, x).map((s) => s.getComputedTextLength())); if (!best || w < best.w) best = { at, w }; }
      const s = Math.min(fs, fs * room / best.w, (b.height - 6) / 1.75), mid = tb.y + tb.height / 2 - fs * .05;
      if (s >= floor) {
        const gap = s * 1.02, ln = lines2(t, words, best.at, x); t.style.fontSize = s.toFixed(1) + 'px';
        ln[0].setAttribute('y', (mid - gap / 2 + s * .35).toFixed(1)); ln[1].setAttribute('y', (mid + gap / 2 + s * .35).toFixed(1));
        if (!spills(t, b)) return;
      }
      back();
    }
    // 3. Just outside its box, under it or over it, where nothing else is drawn. The drawing grows if it has to.
    if (!num(x) || !num(y) || t.children.length) return;
    const svg = t.ownerSVGElement, others = Array.from(svg.querySelectorAll('text, rect, circle, ellipse, path, line, polyline, polygon')).filter((o) => o !== t && o !== box.e && seen(o)).map((o) => o.getBoundingClientRect()).filter((r) => r.width || r.height);
    for (const yb of [b.y + b.height + fs * .95, b.y - fs * .3]) {
      t.setAttribute('x', (b.x + b.width / 2).toFixed(1)); t.setAttribute('y', yb.toFixed(1)); t.style.textAnchor = 'middle'; t.style.fill = '#f3ecdb';
      const r = inked(t), under = (o) => o.left <= r.left && o.right >= r.right && o.top <= r.top && o.bottom >= r.bottom;   // a panel behind it is fine
      if (others.some((o) => !under(o) && !(o.right <= r.left - 2 || o.left >= r.right + 2 || o.bottom <= r.top - 2 || o.top >= r.bottom + 2))) continue;
      if (past(t)) grow(t);
      return;
    }
    back();
  }
  // A stacked fraction that its box has no room for goes just under the box or just over it, where nothing else is drawn.
  function stackOut(g, box) {
    const svg = g.ownerSVGElement, b = box.b, bb = g.getBBox(), had = g.getAttribute('transform'); if (had) return;
    const others = Array.from(svg.querySelectorAll('text, rect, circle, ellipse, path, line, polyline, polygon')).filter((o) => !g.contains(o) && o !== box.e && seen(o)).map((o) => o.getBoundingClientRect()).filter((r) => r.width || r.height);
    for (const y of [b.y + b.height + 4, b.y - bb.height - 4]) {
      g.setAttribute('transform', `translate(${(b.x + b.width / 2 - bb.x - bb.width / 2).toFixed(1)} ${(y - bb.y).toFixed(1)})`);
      const r = g.getBoundingClientRect(), under = (o) => o.left <= r.left && o.right >= r.right && o.top <= r.top && o.bottom >= r.bottom;
      if (others.some((o) => !under(o) && !(o.right <= r.left - 1 || o.left >= r.right + 1 || o.bottom <= r.top - 1 || o.top >= r.bottom + 1))) continue;
      g.querySelectorAll('text').forEach((e) => { e.style.fill = '#f3ecdb'; }); g.querySelectorAll('line').forEach((e) => { e.style.stroke = '#f3ecdb'; }); g.removeAttribute('data-misfit'); return;
    }
    g.removeAttribute('transform');
  }
  function fitToEdge(t) {
    const fs = size(t), had = t.style.fontSize;
    for (const k of [.95, .9, .85, .8]) { if (fs * k < 12) break; t.style.fontSize = (fs * k).toFixed(1) + 'px'; if (!past(t)) return; }
    t.style.fontSize = had; grow(t);
  }
  function fit(pi) {
    // A piece put in a part of the board that is not showing yet cannot be measured: layout() fits it once it shows.
    if (!pi.isConnected || !pi.getClientRects().length) { pi.dataset.refit = '1'; return; }
    delete pi.dataset.refit;
    pi.querySelectorAll('svg text').forEach((t) => {
      try { if (!STACK.runs(t)) return; const tb = t.getBBox(); if (!tb.width) return; const box = boxOf(t, tb), g = STACK.svg(t, box && box.b); if (g && box && g.dataset.misfit) stackOut(g, box); if (g && past(g)) grow(g); } catch (e) { /* left as it was drawn */ }
    });
    pi.querySelectorAll('svg text').forEach((t) => {
      try {
        if (t.closest('.stackf')) return;   // the parts of a stacked fraction are fitted together, above
        if (!t.textContent.trim()) return; const tb = t.getBBox(); if (!tb.width) return;
        const box = boxOf(t, tb); if (box && spills(t, box.b)) fitInBox(t, tb, box);
        if (past(t)) { if (box) grow(t); else fitToEdge(t); }
      } catch (e) { /* words that cannot be measured are left as they were drawn */ }
    });
    // Words in a piece drawn with HTML (a label in a column of its own): a little smaller, then a box as wide as its
    // longest word, so the words wrap between words and never spill over what is next to them.
    // Boxes of the same kind (the label of every bar) get the same fix, so the bars still line up.
    const kinds = new Map();
    pi.querySelectorAll('*').forEach((e) => { if (spillsHtml(e)) kinds.set(e.tagName + '.' + (e.getAttribute('class') || ''), e); });
    kinds.forEach((one) => {
      const all = Array.from(pi.querySelectorAll(one.tagName)).filter((e) => (e.getAttribute('class') || '') === (one.getAttribute('class') || '') && !e.closest('svg'));
      const fs = all.map((e) => parseFloat(getComputedStyle(e).fontSize) || 16), none = () => !all.some(spillsHtml);
      const size = (k) => all.forEach((e, i) => { e.style.fontSize = k === 1 ? '' : Math.max(12, fs[i] * k).toFixed(1) + 'px'; });
      const room = () => { all.forEach((e) => { e.style.minWidth = 'min-content'; }); const w = Math.max(...all.map((e) => e.offsetWidth)); all.forEach((e) => { e.style.minWidth = w + 'px'; }); };
      for (const k of [.92, .85, .8]) { size(k); if (none()) return; }
      size(1); room(); if (none()) return;
      size(.8); room(); if (none()) return;
      size(1); all.forEach((e) => { e.style.minWidth = ''; });
    });
    const w = Array.from(pi.children).reduce((m, c) => Math.max(m, c.tagName === 'svg' ? parseFloat(c.getAttribute('width')) || 0 : 0), 0);
    if (w > parseFloat(pi.style.width || 0)) pi.style.width = Math.ceil(w) + 'px';
  }
  // An HTML box (not inline) whose own words are wider than it: they run over the box's edge, or under its neighbour.
  // Only its own words count: a tag a piece hangs on a word (a label over it) may be wider than the word on purpose.
  function spillsHtml(e) {
    if (e.closest('svg')) return false;
    const texts = Array.from(e.childNodes).filter((n) => n.nodeType === 3 && n.textContent.trim()); if (!texts.length) return false;
    const c = getComputedStyle(e); if (c.display === 'inline' || c.display === 'none' || c.visibility === 'hidden' || !e.clientWidth) return false;
    const b = e.getBoundingClientRect(), r = document.createRange();
    return texts.some((n) => { r.selectNodeContents(n); return Array.from(r.getClientRects()).some((t) => t.width && (t.left < b.left - 1 || t.right > b.right + 1)); });
  }
  function out(i) {
    const found = [], who = i.id + ' (' + i.type + ')', said = (e) => '"' + e.textContent.replace(/\s+/g, ' ').trim().slice(0, 40) + '"';
    i.pi.querySelectorAll('svg .stackf').forEach((g) => { if (g.dataset.misfit) found.push(who + ': the fraction "' + g.getAttribute('aria-label') + '" does not fit in its box: give the piece more room, or show fewer parts'); else if (past(g)) found.push(who + ': the fraction "' + g.getAttribute('aria-label') + '" runs past the edge of the drawing and is cut off'); });
    i.pi.querySelectorAll('svg text').forEach((t) => {
      if (!t.textContent.trim() || !seen(t) || t.closest('.stackf')) return; const tb = t.getBBox(); if (!tb.width) return;
      const box = boxOf(t, tb);
      if (box && spills(t, box.b)) found.push(who + ': the words ' + said(t) + ' do not fit in their box, even made smaller, put on two lines or moved next to the box: use fewer words there');
      else if (past(t)) found.push(who + ': the words ' + said(t) + ' run past the edge of the drawing and are cut off: use fewer words there');
    });
    i.pi.querySelectorAll('*').forEach((e) => { if (spillsHtml(e)) found.push(who + ': the words ' + said(e) + ' are wider than their box and run over what is next to them: use fewer words there'); });
    // Words in a piece drawn with HTML, inside something that hides what does not fit.
    i.pi.querySelectorAll('*').forEach((e) => {
      if (e.closest('svg') || !Array.from(e.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim())) return;
      const c = getComputedStyle(e); if (c.display === 'none' || c.visibility === 'hidden') return;
      for (let p = e; p && p !== i.pi; p = p.parentElement) { const pc = getComputedStyle(p); if ((pc.overflowX !== 'visible' && p.scrollWidth > p.clientWidth + 1) || (pc.overflowY !== 'visible' && p.scrollHeight > p.clientHeight + 1)) { found.push(who + ': the words ' + said(e) + ' are cut off: use fewer words there'); return; } }
    });
    return [...new Set(found)];
  }
  return { fit, out };
})();
function smallText(i) { let m = 99; i.pi.querySelectorAll('text, span, div, b, p, button').forEach((e) => { if (!Array.from(e.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim())) return; if (!e.getBoundingClientRect().width) return; const f = parseFloat(getComputedStyle(e).fontSize) * (i.k || 1); if (f < m) m = f; }); return m; }
function fitInst(inst) {
  const cap = inst.cap ? 40 : 0, w = inst.el.clientWidth, h = inst.el.clientHeight - cap, pw = inst.pi.offsetWidth || 1, ph = inst.pi.offsetHeight || 1;
  inst.k = Math.min(1.4, w / pw, h / ph);
  inst.pi.style.transform = 'translate(-50%,calc(-50% - ' + cap / 2 + 'px)) scale(' + inst.k + ')';
}
function flip(inst, outer) {
  const d = inst.dirty; inst.dirty = null;
  if (!d || d.first || S.instant) return;
  let n = 0;
  inst.pi.querySelectorAll('[data-k]').forEach((e) => {
    const k = e.dataset.k;
    if (!d.had.has(k)) { e.classList.add('new'); e.style.setProperty('--i', Math.min(12, n++)); return; }
    const o = d.old[k]; if (!o || e.classList.contains('sx') || getComputedStyle(e).transform !== 'none') return;   // a part that turns or shifts itself (a clock hand) is left alone
    const r = e.getBoundingClientRect(), dx = o.left - r.left, dy = o.top - r.top;
    if (Math.abs(dx) + Math.abs(dy) < 2) return;
    const f = e.ownerSVGElement ? (e.getScreenCTM() || { a: 1 }).a : (outer || 1) * (inst.k || 1);
    e.style.transition = 'none'; e.style.transform = 'translate(' + dx / f + 'px,' + dy / f + 'px)'; e.getBoundingClientRect();
    e.style.transition = 'transform .55s cubic-bezier(.3,.9,.3,1)'; e.style.transform = '';
  });
}
function layout() {
  const any = (z) => $(z).children.length > 0;
  tg($('scene'), 'full', any('zF')); tg($('scene'), 'noL', !any('zL') && !any('zF'));
  ['zL', 'zR', 'zF'].forEach((z) => {
    const zone = $(z), L = Object.values(INST).filter((i) => i.el.parentNode === zone), narrow = $('board').classList.contains('narrow'); if (!L.length) return;
    // Written work that gets longer line by line may use more of a phone's height, so its numbers don't shrink with every line.
    const only = L.length === 1 && narrow && L[0].P.tall ? L[0].pi : null; zone.style.height = only ? Math.round(Math.max(290, Math.min(L[0].P.tall, 12 + only.offsetHeight * Math.min(1.25, zone.clientWidth / (only.offsetWidth || 1))))) + 'px' : '';
    const W = zone.clientWidth, H = zone.clientHeight, n = L.length, g = 12 * (n - 1);
    const col = Math.min.apply(null, L.map((i) => Math.min(W / i.pi.offsetWidth, (H - g) / n / i.pi.offsetHeight)));
    const row = Math.min.apply(null, L.map((i) => Math.min((W - g) / n / i.pi.offsetWidth, H / i.pi.offsetHeight)));
    zone.style.flexDirection = row > col ? 'row' : 'column';
  });
  Object.values(INST).forEach((i) => { if (i.pi.dataset.refit) WORDFIT.fit(i.pi); });
  Object.values(INST).forEach(fitInst);
  Object.values(INST).forEach((i) => flip(i, S.scale));
  trimHow();
  // On a narrow screen the board is a stack, and it grows when a piece lands in a zone that was empty.
  // Keep the room under it in step, or the stack would slide under the friend who is talking.
  if ($('board').classList.contains('narrow')) { const h = Math.ceil($('scene').offsetHeight * (S.scale || 1)) + 'px', box = $('box'); if (box.style.height !== h) { box.style.height = h; post('resize', { height: Math.ceil(document.querySelector('.wrap').getBoundingClientRect().height) }); } }
}
const LIT = { glow: 1, sun: 1, ring: 1 };   // marks that light something up; dim stays until it is turned off
function act1(a, batch) {
  if (a.op === 'put') {
    need(PIECES[a.piece], 'there is no piece called "' + a.piece + '"'); need(a.id && !INST[a.id], 'piece id missing or used twice: ' + a.id);
    const P = PIECES[a.piece], inst = { id: a.id, type: a.piece, P, s: P.init(a), marks: {}, el: document.createElement('div'), pi: document.createElement('div') };
    inst.el.className = 'pc' + (S.instant || FAST ? '' : ' in'); inst.el.dataset.id = a.id; inst.pi.className = 'pi'; inst.el.appendChild(inst.pi);
    $(ZONES[a.at] || 'zR').appendChild(inst.el); INST[a.id] = inst; drawInst(inst, true); return;
  }
  if (a.op === 'slip') {
    // "ask" is the introduction: the problem with a "?" where the answer goes, also once pinned, until "big" or "fixed"
    // shows the child's own answer.
    if (a.show === 'ask') { S.asking = true; S.findOn = true; drawPlan(); } else if (a.show === 'big' || a.show === 'fixed') S.asking = false;
    if (S.L.source) { const said = S.asking ? '?' : kidAnswer(S.L.source); words($('slipans'), said); if (a.show === 'fixed') words($('chipans'), S.L.source.answer); else if (a.show !== 'pin') words($('chipans'), said); }
    const big = a.show === 'big' || a.show === 'ask';
    $('slip').className = 'slip fk ' + (big ? 'big' : '') + (S.asking ? ' asking' : ''); tg($('scene'), 'slipbig', big); fitSlip();   // pieces already up fade back behind the problem
    tg($('chip'), 'has', a.show === 'pin' || a.show === 'fixed'); tg($('chip'), 'fixed', a.show === 'fixed'); tg($('chip'), 'asking', S.asking); drawSaid(); return;
  }
  if (a.op === 'trick') {
    if (a.show === 'keep') { if (!S.instant) flySticker(); $('sticker').className = 'sticker fk kept'; S.tricks = 1; $('bookn').textContent = 1; words($('booktext'), S.L.trick || ''); tg($('scene'), 'dimmed', false); if (!S.instant) { flash($('book'), 'bump', 500); sfx.pop(); } }
    else { $('sticker').className = 'sticker fk ' + (a.show === false ? '' : 'show'); tg($('scene'), 'dimmed', a.show !== false); if (a.show !== false && !S.instant) sfx.slap(); }
    return;
  }
  if (a.op === 'now') { S.findOn = true; S.stepNow = +a.step || 0; drawPlan(); return; }
  if (a.op === 'celebrate') { if ((S.L.steps || []).length && S.stepNow) { S.stepsDone = true; drawPlan(); } if (!S.instant && !FAST) { burst(); sfx.chime(); } return; }
  if (a.op === 'wipe') { Object.keys(INST).forEach((id) => { INST[id].el.remove(); }); INST = {}; return; }
  const inst = INST[a.id]; need(inst, 'there is no piece with id "' + a.id + '" on the board');
  if (a.op === 'putaway') { inst.el.remove(); delete INST[a.id]; return; }
  if (a.op === 'caption') { inst.cap = a.text ? String(a.text) : ''; let c = inst.el.querySelector(':scope > .pcap'); if (!inst.cap) { if (c) c.remove(); return; } if (!c) { c = document.createElement('div'); c.className = 'pcap fk'; inst.el.appendChild(c); } words(c, inst.cap); return; }
  if (a.op === 'mark') {
    // The board lights one thing at a time: a mark that lights something up turns off what an earlier sentence lit, on every piece.
    if (LIT[a.style]) Object.values(INST).forEach((o) => { let gone = false; Object.keys(o.marks).forEach((part) => { if (LIT[o.marks[part]] && (o.lit || {})[part] !== batch) { delete o.marks[part]; gone = true; } }); if (gone && o !== inst) drawInst(o); });
    inst.lit = inst.lit || {};
    if (!a.style || a.style === 'off') { delete inst.marks[a.part]; delete inst.lit[a.part]; } else { inst.marks[a.part] = a.style; if (LIT[a.style]) inst.lit[a.part] = batch; else delete inst.lit[a.part]; }
    drawInst(inst); return;
  }
  need(inst.P.ops && inst.P.ops[a.op], 'the ' + inst.type + ' piece has no action "' + a.op + '"');
  inst.P.ops[a.op](inst.s, a); drawInst(inst);
}
function act(list) { const batch = ++S.actN; (list || []).forEach((a) => { try { act1(a, batch); } catch (e) { fail('action ' + JSON.stringify(a) + ' -> ' + e.message); } }); layout(); }
// A new part starts with nothing lit up: what the last part pointed at is done.
function clearLit() { Object.values(INST).forEach((o) => { let gone = false; Object.keys(o.marks).forEach((part) => { if (LIT[o.marks[part]]) { delete o.marks[part]; gone = true; } }); if (gone) drawInst(o); }); }
/* The plan above the board: what we are finding (from the introduction on), then the steps, the one being done lit up. */
function drawPlan() {
  const L = S.L || {}, find = (L.source || {}).find || '', steps = Array.isArray(L.steps) ? L.steps : [];
  words($('findtext'), find); tg($('planfind'), 'on', !!(S.findOn && find));
  const ol = $('plansteps'), on = !!(S.stepNow && steps.length); tg(ol, 'on', on); ol.innerHTML = '';
  steps.forEach((text, i) => { const n = i + 1, done = on && (S.stepsDone || n < S.stepNow), now = on && !done && n === S.stepNow, li = document.createElement('li'); li.className = done ? 'done' : now ? 'now' : ''; if (now) li.setAttribute('aria-current', 'step'); li.innerHTML = '<b aria-hidden="true"></b><span></span>'; if (done) li.firstChild.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>'; else li.firstChild.textContent = n; words(li.lastChild, text); ol.appendChild(li); });
}
function flash(el, cls, ms) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); setTimeout(() => el.classList.remove(cls), ms); }
function burst() {
  const cols = ['#f79256', '#ffd45c', '#b7ce63', '#fff9f0'];
  for (let i = 0; i < 30; i++) { const n = document.createElement('i'), a = Math.random() * Math.PI * 2, r = 110 + Math.random() * 220; n.className = 'bit'; n.style.background = cols[i % 4]; n.style.setProperty('--dx', Math.round(Math.cos(a) * r) + 'px'); n.style.setProperty('--dy', Math.round(Math.sin(a) * r - 60) + 'px'); n.style.setProperty('--r', Math.round(Math.random() * 540 - 270) + 'deg'); $('scene').appendChild(n); setTimeout(() => n.remove(), 1200); }
}
function flySticker() { const a = $('sticker').getBoundingClientRect(), b = $('book').getBoundingClientRect(), s = S.scale || 1; $('sticker').style.setProperty('--fx', Math.round(((b.left + b.width / 2) - (a.left + a.width / 2)) / s) + 'px'); $('sticker').style.setProperty('--fy', Math.round(((b.top + b.height / 2) - (a.top + a.height / 2)) / s) + 'px'); }
function resetBoard() {
  openPanel('');
  Object.keys(INST).forEach((id) => INST[id].el.remove()); INST = {};
  $('slip').className = 'slip fk'; $('chip').className = 'chip'; $('sticker').className = 'sticker fk'; tg($('scene'), 'dimmed', false); tg($('scene'), 'slipbig', false);
  S.tricks = 0; $('bookn').textContent = 0; $('booktext').textContent = 'Your tricks will show up here.';
  document.querySelectorAll('.bit').forEach((n) => n.remove()); $('toast').hidden = true; cardHide();
  S.asking = false; S.findOn = false; S.stepNow = 0; S.stepsDone = false; tg($('plan'), 'away', false); drawPlan();
  if (S.L && S.L.source) { words($('chipans'), kidAnswer(S.L.source)); words($('slipans'), kidAnswer(S.L.source)); }
  drawSaid();
}

/* ---------- voice, mouth and words ---------- */
let mouthNow = 0;
function setSpeaker(who) { tg($('head'), 'lime', who === 'l'); tg($('cap'), 'lime', who === 'l'); }
function drawMouth(who, v) {
  const k = who === 'l' ? 'L' : 'O', x = who === 'l' ? 74 : 70, open = v > .07, h = 4 + v * 26;
  $('mo' + k).setAttribute('visibility', open ? 'visible' : 'hidden'); $('sm' + k).setAttribute('visibility', open ? 'hidden' : 'visible');
  if (open) $('mo' + k).setAttribute('d', 'M' + x + ' 126h60a30 ' + h.toFixed(1) + ' 0 0 1-60 0z');
  const t = $('tg' + k); t.setAttribute('visibility', open && h > 15 ? 'visible' : 'hidden'); t.setAttribute('cy', (126 + h * .7).toFixed(1)); t.setAttribute('ry', (h * .2).toFixed(1));
}
const level = (c, pos) => { const i = Math.floor(pos / .04); return !c.e || i < 0 || i >= c.e.length ? (c.e ? 0 : .5 + .4 * Math.sin(pos * 18)) : (+c.e[i]) / 9; };
/* Say a line. With `from`, start at that sentence: what the board does in the ones before it is done at once. */
function say(id, tk, from) {
  return new Promise((res, rej) => {
    const c = S.L.clips[id]; if (!c) { fail('no voice clip called ' + id); return res(); }
    const my = ++S.sayN, todo = [];
    c.s.forEach((sen) => (sen.do || []).forEach((a) => todo.push({ at: sen.a + (a.when || 0) * (sen.b - sen.a), a })));
    todo.sort((p, q) => p.at - q.at);
    setSpeaker(c.who); S.last = id;
    let part = from || 0; words($('cap'), c.s[part].t);
    const clip = { id, pos: part ? c.s[part].a : 0, restart: false }; S.clip = clip;
    let ended = false, last = performance.now(), stuck = 0, lastPos = -1;
    if (S.sound) playVoice(clip);
    $('head').classList.add('talking');
    const tick = (now) => {
      if (my !== S.sayN) return tk !== S.token ? rej(CANCEL) : res();
      if (tk !== S.token) { try { audio.pause(); } catch (e) {} return rej(CANCEL); }
      const dt = Math.min(.1, (now - last) / 1000); last = now;
      if (clip.restart) { clip.restart = false; clip.pos = 0; clip.seek = false; if (S.sound) { try { audio.currentTime = 0; if (S.playing) audio.play().catch(() => {}); } catch (e) {} } }
      if (S.sound && clip.seek) { if (S.playing) { clip.pos += dt * rate(); stuck += dt; if (stuck > 2.5) soundOff(); if (clip.pos >= c.d) ended = true; } }
      else if (S.sound) { clip.pos = audio.currentTime; if (audio.ended || clip.pos >= c.d - .02) ended = true; if (S.playing) { if (clip.pos === lastPos) { stuck += dt; if (stuck > 2.5) soundOff(); } else stuck = 0; lastPos = clip.pos; } }
      else if (S.playing) { clip.pos += dt * rate(); if (clip.pos >= c.d) ended = true; }
      const fire = []; while (todo.length && (ended || clip.pos >= todo[0].at)) fire.push(todo.shift().a);
      if (fire.length) act(fire);
      let np = 0; for (let i = 0; i < c.s.length; i++) if (clip.pos >= c.s[i].a - .12) np = i;
      if (np !== part) { part = np; words($('cap'), c.s[part].t); }
      mouthNow += ((S.playing && !ended ? level(c, clip.pos) : 0) - mouthNow) * .5; drawMouth(c.who, mouthNow);
      if (ended) { drawMouth(c.who, 0); mouthNow = 0; $('head').classList.remove('talking'); if (S.clip === clip) S.clip = null; return res(); }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}
function wait(ms, tk) {
  return new Promise((res, rej) => {
    let left = ms, last = performance.now();
    const tick = (now) => { if (tk !== S.token) return rej(CANCEL); const dt = Math.min(100, now - last); last = now; if (S.playing) left -= dt * rate(); if (left <= 0) return res(); requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  });
}
function sayExtra(id) { if (id && S.L.clips[id]) say(id, S.token).catch(() => {}); }

/* ---------- the kid's turn ---------- */
function rightSet(t, inst) {
  if (t.right !== undefined && Array.isArray(t.right)) return t.right;
  if (t.value !== undefined) return [].concat(t.value).map((v) => inst.P.indexOf(inst.s, v));
  if (t.match !== undefined) return [].concat(t.match).reduce((L, m) => L.concat(inst.P.find(inst.s, m)), []);
  return null;
}
/* What was already picked when the turn began is the lesson's, not the kid's: rows it shaded, pieces it took away, a word from
   an earlier turn. A kid is asked for something new, so only what they add is compared, beside the board as a whole. */
const notIn = (a, b) => a.filter((v) => b.indexOf(v) < 0), samePicks = (a, b) => a.length === b.length && !notIn(a, b).length;
function wanted(t, i) { const want = rightSet(t, i); return want && want.map(Number).filter((v, k, all) => all.indexOf(v) === k); }
function pickedNow(t, i) { return i.P.picked(i.s, grpOf(t, i)).slice(); }
function tapSpots(t, i) { const g = grpOf(t, i) + ':', out = []; i.pi.querySelectorAll('[data-tap^="' + g + '"]').forEach((e) => { const v = +e.dataset.tap.slice(g.length); if (out.indexOf(v) < 0) out.push(v); }); return out; }
function beginTap(t) {
  const i = INST[t.on]; if (t.type !== 'tap' || !i) return;
  t._pre = pickedNow(t, i); t._all = false; t._need = t.count;
  if (t.count) { const room = notIn(tapSpots(t, i), t._pre).length; if (room < t.count) { if (t._pre.length < t.count) t._all = true; else t._need = room; } }   // too few left to tap that many new ones: the count was meant for all of them together, or stops at what there is
}
function tapCount(t) { const i = INST[t.on]; if (!i) return 0; const now = pickedNow(t, i); return (t._all ? now : notIn(now, t._pre || [])).length; }
function countText(t) { return Math.min(tapCount(t), t._need) + ' of ' + t._need; }
/* The board once a tap turn is done, however the kid got there: what was picked before, and what the turn asks for. A turn that
   asks for less than what was there (tap them off) ends with just that. */
function tapGoal(t, i) {
  const pre = t._pre || [], want = wanted(t, i), got = pickedNow(t, i);
  if (want) return notIn(want, pre).length ? pre.concat(notIn(want, pre)) : want;
  const goal = pre.concat(notIn(got, pre)), left = tapSpots(t, i), have = () => t._all ? goal.length : goal.length - pre.length;
  left.forEach((v) => { if (have() < t._need && goal.indexOf(v) < 0) goal.push(v); });
  return goal;
}
function setPicked(t, i, goal, must) {
  const g = grpOf(t, i), was = JSON.stringify(i.s), now = () => i.P.picked(i.s, g), spots = tapSpots(t, i); goal = goal.filter((v) => spots.indexOf(v) >= 0 || now().indexOf(v) >= 0);
  notIn(now(), goal).forEach((v) => i.P.tap(i.s, g, v)); notIn(goal, now()).forEach((v) => i.P.tap(i.s, g, v));
  if (must && notIn(must, now()).length) { i.s = JSON.parse(was); notIn(now(), must).forEach((v) => i.P.tap(i.s, g, v)); notIn(must, now()).forEach((v) => i.P.tap(i.s, g, v)); }   // a piece that holds one pick at a time keeps the kid's
  drawInst(i);
}
function tapDone(t, i) { setPicked(t, i, tapGoal(t, i), wanted(t, i) || notIn(pickedNow(t, i), t._pre || [])); layout(); }
function cardHide() { $('card').className = 'card'; $('card').innerHTML = ''; document.querySelectorAll('.pc.tapon').forEach((e) => e.classList.remove('tapon')); }
function lab(el, text) { const m = /^icon:(\w+)$/.exec(String(text)); if (m) { el.innerHTML = ICO(m[1], 44); el.setAttribute('aria-label', m[1]); el.classList.add('haspic'); } else words(el, text); return el; }
function btn(cls, text, fn, label) { const b = document.createElement('button'); b.className = cls; words(b, text); if (label) b.setAttribute('aria-label', label); b.addEventListener('click', fn); return b; }
function cardShow(t) {
  const c = $('card'); c.innerHTML = ''; c.className = 'card on';
  if (t.alone) tg($('plan'), 'away', true);   // the finished steps would give the new problem away
  const q = document.createElement('span'); q.className = 'q fk' + (t.type === 'sort' ? ' sr' : ''); words(q, t.ask); c.appendChild(q); howLine(t, q);
  requestAnimationFrame(() => fitCard(q, c));
  if (t.type === 'choose') t.options.forEach((o) => { if (o.hear) { const h = btn('hear', '', () => { S.touched = true; sayExtra(o.hear); }, 'Hear it'); h.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="#f3ecdb"/><path d="M16 8.5a5 5 0 0 1 0 7" fill="none" stroke="#f3ecdb" stroke-width="2" stroke-linecap="round"/></svg>'; c.appendChild(h); } const b = lab(btn('ans', '', () => choose(o.id)), o.t); b.dataset.o = o.id; c.appendChild(b); });
  if (t.type === 'number') {
    if (t.tiles) { const w = document.createElement('span'); w.className = 'tiles2'; t.tiles.forEach((v) => { const b = btn('ntile fk', ((t.commas && typeof v === 'number') ? String(v).replace(/^(-?\d+)/, (m) => m.replace(/\B(?=(\d{3})+(?!\d))/g, ',')) : String(v)).replace(/^-(?=\d)/, '−'), () => {}); b.dataset.v = v; wireTile(b); w.appendChild(b); }); c.appendChild(w); }
    else if (fracTurn(t)) fracCard(t, c);
    else { const out = document.createElement('span'); out.className = 'cnt fk'; out.id = 'typed'; out.textContent = '?'; c.appendChild(out); const right = String(t.right); padFor(t, c, '1234567890' + String(t.keys || '').replace(/\//g, ''), right, (d) => { t._typed = ((t._typed || '') + d).slice(0, Math.max(7, right.length)); out.textContent = t._typed; }, () => { t._typed = ''; out.textContent = '?'; }); c.appendChild(btn('ans dark', 'Check', () => submitNumber(t._typed || ''))); }
  }
  if (t.type === 'tap') { const i = INST[t.on]; if (i) i.el.classList.add('tapon'); if (t.count) { const n = document.createElement('span'); n.className = 'cnt fk'; n.id = 'cnt'; n.textContent = countText(t); c.appendChild(n); } else c.appendChild(btn('ans dark', 'Check', checkTap)); }
  if (t.type === 'order') { t._seq = []; const w = document.createElement('span'); w.className = 'tiles2'; t.items.forEach((v, i) => { const b = btn('ntile fk word', '', () => { if (t._seq.indexOf(i) >= 0) return; t._seq.push(i); b.dataset.n = t._seq.length; b.classList.add('used'); S.touched = true; sfx.pop(); if (t._seq.length === t.items.length) submitOrder(t._seq.slice()); }); b.dataset.i = i; lab(b, String(v)); w.appendChild(b); }); c.appendChild(w); }
  if (t.type === 'pick') { t._on = {}; const w = document.createElement('span'); w.className = 'tiles2'; t.options.forEach((o) => { const b = btn('ans tog', '', () => { S.touched = true; t._on[o.id] = !t._on[o.id]; b.classList.toggle('sel', !!t._on[o.id]); sfx.pop(); }); b.dataset.o = o.id; lab(b, o.t); w.appendChild(b); }); c.appendChild(w); c.appendChild(btn('ans dark', 'Check', checkPick)); }
  if (t.type === 'word') { const w = document.createElement('span'); w.className = 'tiles2'; t.tiles.forEach((v) => { const b = lab(btn('ntile fk word', '', () => {}), String(v)); b.dataset.v = v; wireTile(b); w.appendChild(b); }); c.appendChild(w); }
  if (t.type === 'sort') sortCard(t);
  if (t.type === 'match') { const i = INST[t.on]; if (i) i.el.classList.add('tapon'); const n = document.createElement('span'); n.className = 'cnt fk'; n.id = 'cnt'; n.textContent = matchCount(t) + ' of ' + Object.keys(t.right).length; c.appendChild(n); }
  if (t.type === 'adjust') { const i = INST[t.on]; if (i && i.P.knobs) { const w = document.createElement('span'); w.className = 'tiles2'; i.P.knobs(i.s).forEach((k, ki) => { if (t.knobs && t.knobs.indexOf(ki) < 0) return; const b = btn('ans', k.t, () => { S.touched = true; i.P.knobs(i.s)[ki].f(); drawInst(i); layout(); sfx.pop(); if (t._help) aimKnob(t); }); b.dataset.knob = ki; w.appendChild(b); }); c.appendChild(w); } c.appendChild(btn('ans dark', 'Check', checkAdjust)); }
  if (t.hint || mustAnswer(t)) c.appendChild(btn('hint', 'Hint', () => moreHelp(t)));
  if ((t._tries || 0) >= HELP_AFTER) offerHelp(t);
  fitSort();   // measured again now that the Hint button is on the card
}
/* The number keys. A right answer is never a key short, and a sign makes the two rows longer, never a third one. */
function padFor(t, c, keys, right, press, clear) {
  const pad = document.createElement('span'); pad.className = 'pad';
  keys.concat(right).split('').filter((d, k, all) => all.indexOf(d) === k).forEach((d) => { const b = btn('key fk' + (d === ' ' ? ' wide' : ''), d === ' ' ? 'Space' : d, () => { S.touched = true; press(d); }, d === ' ' ? 'Space' : 'Number ' + d); b.dataset.d = d; pad.appendChild(b); });
  pad.appendChild(btn('key fk wide', 'Clear', () => { S.touched = true; clear(); }));
  const cells = [...pad.children].reduce((n, b) => n + (b.classList.contains('wide') ? 2 : 1), 0); pad.style.setProperty('--cols', Math.max(6, Math.ceil(cells / 2))); c.appendChild(pad);
}
/* An answer that is a fraction is given the way it is written on paper: a box for the top, a box for the bottom, and one in front
   for the whole number when there is one. The kid taps a box and then the numbers. No slash anywhere. */
const FRACTION_ANSWER = /^(-?)(?:(\d+) +)?(\d+)\/(\d+)$/;
function fracTurn(t) { return t.type === 'number' && !t.tiles && FRACTION_ANSWER.test(String(t.right).trim()); }
function fracWant(t) { const m = FRACTION_ANSWER.exec(String(t.right).trim()); return m[2] === undefined ? { n: m[1] + m[3], d: m[4] } : { w: m[1] + m[2], n: m[3], d: m[4] }; }
const BOX_NAME = { w: 'Whole number', n: 'Top number', d: 'Bottom number' };
function fracText(t) { const b = t._box; return (b.w !== undefined ? b.w + ' ' : '') + b.n + '/' + b.d; }
function fracDraw(t) { $('card').querySelectorAll('.fbox').forEach((e) => { const k = e.dataset.b, v = t._box[k]; e.textContent = v; tg(e, 'at', t._at === k); tg(e, 'set', v !== ''); e.setAttribute('aria-pressed', t._at === k); e.setAttribute('aria-label', BOX_NAME[k] + (v ? ': ' + v : ', empty')); }); }
function fracClear(t) { const w = fracWant(t); t._box = {}; Object.keys(w).forEach((k) => { t._box[k] = ''; }); t._at = Object.keys(w)[0]; }
function fracCard(t, c) {
  const want = fracWant(t), box = (k) => { const b = btn('fbox fk', '', () => { S.touched = true; t._at = k; fracDraw(t); sfx.pop(); }); b.dataset.b = k; return b; };
  if (!t._box) fracClear(t); c.classList.add('frac'); tg(c, 'whole', want.w !== undefined);
  const w = document.createElement('span'), f = document.createElement('span'); w.className = 'fans'; f.className = 'fstack'; if (want.w !== undefined) w.appendChild(box('w'));
  f.appendChild(box('n')); f.appendChild(document.createElement('i')); f.appendChild(box('d')); w.appendChild(f); c.appendChild(w);
  padFor(t, c, '1234567890', (want.w || want.n).charAt(0) === '-' ? '-' : '', (d) => { t._box[t._at] = (t._box[t._at] + d).slice(0, 4); fracDraw(t); }, () => { fracClear(t); fracDraw(t); });
  c.appendChild(btn('ans dark', 'Check', () => {
    const empty = Object.keys(t._box).filter((k) => t._box[k] === '');
    if (empty.length === Object.keys(t._box).length) return notStarted(HELP_SAYS.typeFirst);
    if (empty.length) { t._at = empty[0]; fracDraw(t); return notStarted(HELP_SAYS[empty[0] === 'd' ? 'bottomFirst' : empty[0] === 'n' ? 'topFirst' : 'wholeFirst']); }
    submitNumber(fracText(t));
  }));
  fracDraw(t);
}
function typedClear(t) { t._typed = ''; if (fracTurn(t)) { fracClear(t); fracDraw(t); } else if ($('typed')) $('typed').textContent = '?'; }
/* No turn keeps a kid for good. After a few misses, or a good while on one turn, the Hint button turns into Show me: the
   answer goes up on the board and on the card, and the lesson goes on. */
const HELP_AFTER = 3, HELP_WAIT = 60000;
function mustAnswer(t) { return t.type !== 'choose' || !!t.must; }   // a think-first question moves on with any answer
function offerHelp(t) {
  const c = $('card'); if (S.turn !== t || !mustAnswer(t) || t._shown || c.querySelector('.showme')) return;
  const b = btn('hint showme', 'Show me', () => { if (!tappedTwice(t)) showMe(t); }), h = c.querySelector('.hint'); if (h) h.replaceWith(b); else c.appendChild(b);
  const q = c.querySelector('.q'); if (q && !q.classList.contains('sr') && (q.clientWidth < 104 || c.scrollWidth > c.clientWidth + 4)) c.classList.add('tight');
  fitSort();
}
/* ---------- help on the board: hints that do something, and starting a turn over ---------- */
/* Each press of the Hint button helps a little more. First the lesson's own hint, and the board shows where to look (or a few
   answers that do not fit go away). Then one bit of the work is done together. Then the button is Show me. Nothing here counts
   as a miss. t._mark is what is lit and what is faded on a piece; it is put back every time the piece is drawn again. */
const HELP_SAYS = { sameAmount: 'That is the same amount. Now write it the way the card asks.', point: 'Look at what lights up.', less: 'I took away some that don\u2019t fit.', one: 'I did one. Now you do the rest.', half: 'I got it started. Now you finish it.', over: 'Fresh start. You\u2019ve got this!', tapFirst: 'Tap on the board first. Then press Check.', pickFirst: 'Pick at least one first. Then press Check.', typeFirst: 'Tap the numbers first. Then press Check.', topFirst: 'The top box is still empty.', bottomFirst: 'The bottom box is still empty.', wholeFirst: 'The box in front is still empty.' };
function tell(text) { stopTalking(); setSpeaker('o'); words($('cap'), text); }
const half = (list) => list.slice(0, Math.ceil(list.length / 2)), onCard = (q) => Array.from($('card').querySelectorAll(q)).filter((b) => !b.classList.contains('gone2'));
const fade = (list) => list.forEach((b) => { b.classList.add('gone2'); b.classList.remove('sel', 'litup'); b.disabled = true; }), light = (list) => { $('card').querySelectorAll('.litup').forEach((b) => b.classList.remove('litup')); list.forEach((b) => b && b.classList.add('litup')); };
function showMarks(inst) {
  const t = S.turn, m = t && t._mark; if (!m || t.on !== inst.id) return;
  const at = (k) => inst.pi.querySelectorAll('[data-tap="' + k + '"]'), g = m.g, on = t.type === 'tap' ? inst.P.picked(inst.s, g).map((v) => g + ':' + v) : [];
  notIn(m.lit, on).forEach((k) => at(k).forEach((e) => e.classList.add('litup'))); m.dim.forEach((k) => at(k).forEach((e) => e.classList.add('gone2')));
}
/* What is still to do in this turn, as a list, so a hint can do the first one. */
function left(t) {
  const i = INST[t.on];
  if (t.type === 'tap') return i ? notIn(tapGoal(t, i), pickedNow(t, i)) : [];
  if (t.type === 'match') return i ? Object.keys(t.right).filter((l) => i.s.links[l] === undefined) : [];
  if (t.type === 'sort') return i ? i.s.pool.slice() : [];
  if (t.type === 'adjust') return i ? knobPath(i, t.right, t.knobs) || [] : [];
  if (t.type === 'order') return t.right.slice((t._seq || []).length);
  if (t.type === 'pick') return t.right.filter((k) => !(t._on || {})[k]);
  if (fracTurn(t)) { const w = fracWant(t); return Object.keys(w).filter((k) => t._box[k] !== w[k]); }
  if (t.type === 'number' && !t.tiles) return String(t.right).split('').slice((t._typed || '').length);
  return wrongs(t);   // choose, word and number tiles: what is left are the answers that do not fit
}
function wrongs(t) { return t.type === 'choose' ? onCard('.ans[data-o]').filter((b) => b.dataset.o !== String(t.right)) : onCard('.ntile[data-v]').filter((b) => b.dataset.v !== String(t.right)); }
function aimKnob(t) { const path = left(t); light([path.length ? onCard('.ans[data-knob="' + path[0] + '"]')[0] : onCard('.ans.dark')[0]]); }
/* The first press: where to look. Says what the board did, or '' when the words of the hint are all there is. */
function pointOut(t) {
  const i = INST[t.on], c = $('card');
  if (t.type === 'tap' && i) {
    const g = grpOf(t, i), want = wanted(t, i), extra = want ? notIn(pickedNow(t, i), (t._pre || []).concat(want)) : []; if (extra.length) { extra.forEach((v) => i.P.tap(i.s, g, v)); }
    const todo = left(t), rest = notIn(tapSpots(t, i), pickedNow(t, i)), off = want ? notIn(rest, todo) : [], key = (v) => g + ':' + v;
    t._mark = { g, lit: off.length ? [] : (want ? todo : rest).map(key), dim: half(off).map(key) }; drawInst(i); layout();
    return off.length ? 'less' : 'point';
  }
  if (t.type === 'match' && i) { const l = left(t)[0]; if (l === undefined) return ''; t._mark = { g: '', lit: ['left:' + l, 'right:' + t.right[l]], dim: [] }; drawInst(i); layout(); return 'point'; }
  if (t.type === 'sort' && i) { light([c.querySelectorAll('.sortui .ans')[t.right[i.s.pool[0]]]]); return 'point'; }
  if (t.type === 'adjust') { aimKnob(t); return 'point'; }
  if (t.type === 'order') { again(t); light([onCard('.ntile[data-i="' + t.right[0] + '"]')[0]]); return 'point'; }
  if (t.type === 'pick') { const off = onCard('.tog').filter((b) => t.right.map(String).indexOf(b.dataset.o) < 0); half(off).forEach((b) => { t._on[b.dataset.o] = false; }); fade(half(off)); return off.length ? 'less' : ''; }
  if (t.type === 'number' && !t.tiles) { const off = onCard('.key[data-d]').filter((b) => String(t.right).indexOf(b.dataset.d) < 0); fade(half(off)); return off.length ? 'less' : ''; }
  const off = wrongs(t); if (off.length > 1) fade(half(off)); return off.length > 1 ? 'less' : '';
}
/* The second press: one bit of the work, done where the child can see it. */
function doOne(t) {
  const i = INST[t.on], todo = left(t);
  if (t.type === 'tap') { const g = grpOf(t, i); t._mark = { g, lit: todo.map((v) => g + ':' + v), dim: ((t._mark || {}).dim || []) }; drawInst(i); layout(); return handTo(i.pi.querySelector('[data-tap="' + g + ':' + todo[0] + '"]'), () => { if (S.turn !== t || t._shown || pickedNow(t, i).indexOf(todo[0]) >= 0) return; i.P.tap(i.s, g, todo[0]); drawInst(i); layout(); if ($('cnt')) $('cnt').textContent = countText(t); }), 'one'; }
  if (t.type === 'match') { const l = todo[0]; act([{ op: 'link', id: t.on, l: +l, r: +t.right[l] }]); if ($('cnt')) $('cnt').textContent = matchCount(t) + ' of ' + Object.keys(t.right).length; const n = left(t)[0]; t._mark = n === undefined ? null : { g: '', lit: ['left:' + n, 'right:' + t.right[n]], dim: [] }; drawInst(i); layout(); sfx.pop(); return 'one'; }
  if (t.type === 'sort') { act([{ op: 'drop', id: t.on, card: todo[0], bin: t.right[todo[0]] }]); sortCard(t); sfx.pop(); return 'one'; }
  if (t.type === 'adjust') { const real = i.P.knobs(i.s); todo.slice(0, Math.max(1, Math.floor(todo.length / 2))).forEach((k) => real[k].f()); drawInst(i); layout(); sfx.pop(); aimKnob(t); return 'half'; }
  if (t.type === 'order') { again(t); const b = onCard('.ntile[data-i="' + t.right[0] + '"]')[0]; handTo(b, () => { if (S.turn === t && !t._shown && b && !b.classList.contains('used')) b.click(); }); return 'one'; }
  if (t.type === 'pick') { const b = onCard('.tog[data-o="' + todo[0] + '"]')[0]; handTo(b, () => { if (S.turn === t && !t._shown && b && !t._on[todo[0]]) b.click(); }); return 'one'; }
  if (fracTurn(t)) { const w = fracWant(t), k = todo[0]; t._box[k] = w[k]; t._at = left(t)[0] || k; fracDraw(t); sfx.pop(); return 'half'; }
  if (t.type === 'number' && !t.tiles) { t._typed = String(t.right).charAt(0); $('typed').textContent = t._typed; sfx.pop(); return 'half'; }
  fade(wrongs(t).slice(1)); return 'less';
}
/* Children tap twice. The second of two quick taps is not another wish for help, or it would show the answer. */
const TWICE_MS = 800;
function tappedTwice(t) { const now = performance.now(), twice = !FAST && now - (t._helpedAt || -TWICE_MS) < TWICE_MS; if (!twice) t._helpedAt = now; return twice; }
function moreHelp(t) {
  if (S.turn !== t || t._shown || tappedTwice(t)) return; S.touched = true; t._hints = (t._hints || 0) + 1;
  if (!mustAnswer(t)) return sayExtra(t.hint);
  t._help = (t._help || 0) + 1;
  if (t._help === 1) { const did = pointOut(t); if (t.hint && S.L.clips[t.hint]) sayExtra(t.hint); else if (did) tell(HELP_SAYS[did]); }
  else if (t._help === 2 && left(t).length > 1) tell(HELP_SAYS[doOne(t)]);
  else return showMe(t);
  if (left(t).length < 2 || t._help > 1) return offerHelp(t);   // one thing left to do is the answer: from here the button shows it
  const h = $('card').querySelector('.hint'); if (h) h.textContent = 'More help'; fitSort();
}
/* A little hand that goes to the place and taps it, so the child sees where and how. */
function handTo(el, then) {
  if (!el || FAST || S.instant) { then(); return; }
  const b = $('board').getBoundingClientRect(), e = el.getBoundingClientRect(), h = document.createElement('div'), tk = S.token; h.className = 'tapper'; h.setAttribute('aria-hidden', 'true');
  h.innerHTML = '<svg viewBox="0 0 24 24" width="46" height="46" fill="#fff9f0" stroke="#054a29" stroke-width="1.6" stroke-linejoin="round"><path d="M9 11V4.6a1.6 1.6 0 0 1 3.2 0V10l5 .9a2.3 2.3 0 0 1 1.9 2.6l-.7 4.6A3.4 3.4 0 0 1 15 21h-3.3a3.4 3.4 0 0 1-2.7-1.3l-3.6-4.7a1.5 1.5 0 0 1 2.2-2z"/></svg>';
  h.style.left = (e.left + e.width / 2 - b.left - 18) + 'px'; h.style.top = (e.top + e.height / 2 - b.top - 6) + 'px'; $('board').appendChild(h);
  setTimeout(() => { if (tk === S.token) { sfx.pop(); then(); } }, 650); setTimeout(() => h.remove(), 1250);
}
/* The cards of an "in order" turn, all back on the table. */
function again(t) { if (t.type !== 'order') return; t._seq = []; onCard('.ntile').forEach((b) => { b.classList.remove('used'); delete b.dataset.n; }); }
/* The board as it is when a turn begins, so the turn can start over: every piece, whatever the child did to it. */
function keepStart(t) { t._start = {}; Object.keys(INST).forEach((id) => { t._start[id] = JSON.stringify(INST[id].s); }); }
function startOver() {
  const t = S.turn; if (!t || t._shown || !t._start) return; openPanel(''); S.touched = true; stopTalking();
  t._mark = null; t._help = 0; t._typed = ''; t._box = null;
  Object.keys(t._start).forEach((id) => { const i = INST[id]; if (i) { i.s = JSON.parse(t._start[id]); drawInst(i); } });
  beginTap(t); cardShow(t); layout(); sfx.back(); if (S.prompt && S.L.clips[S.prompt]) sayExtra(S.prompt); else tell(HELP_SAYS.over);   // the question is said again too
}
/* What to do with the hands, under the question. A card gives one direction, never two: when the question itself already says what to
   do ("Tap the sign to do first"), nothing is added under it. */
const DIRECTS = /^(now |next |first,? |then )?(tap|pick|choose|find|drag|sort|match|put|type|write|fill|press|move|slide|count|add|take|make|show|split|share|multiply|times|divide|subtract|circle|color|colour|shade|order|build|draw|trade|round|line|finish|work|do|use|set|turn|give|name|read|look|cut|cross|group|mark|label|place|start|try|solve|simplify|check|change|keep|open|jump|hop|land|drop|join|break|cover|measure|compare|spell|underline)\b/i;
const HOW = { tap: 'Tap on the board, then press Check.', number: 'Tap the numbers, then press Check.', word: 'Tap the one that fits.', order: 'Tap them in order.', pick: 'Tap every one that fits, then press Check.', match: 'Tap one, then tap its partner.', adjust: 'Use the buttons, then press Check.' };
function howLine(t, q) {
  const how = t.type === 'tap' && t.count ? 'Tap on the board.' : t.type === 'number' && t.tiles ? HOW.word : HOW[t.type]; if (!how || DIRECTS.test(String(t.ask || '').trim())) return;
  const e = document.createElement('small'); e.className = 'how'; e.textContent = how; q.appendChild(e);
  requestAnimationFrame(() => requestAnimationFrame(trimHow));
}
/* The line above is only help, so it goes as soon as the card has no room for it: when the card opens, and when the board changes shape
   or the letters arrive later. */
function trimHow() {
  const c = $('card'), q = c.querySelector('.q'), e = q && q.querySelector('.how'); if (!e) return;
  if (q.classList.contains('sm') || c.classList.contains('tight') || q.scrollHeight > q.clientHeight + 1 || q.scrollWidth > q.clientWidth + 1) { e.remove(); q.classList.remove('sm'); c.classList.remove('tight'); fitCard(q, c); }
}
function fitCard(q, c) { if (q.scrollHeight > 58) q.classList.add('sm'); if (!q.classList.contains('sr') && (q.scrollWidth > q.clientWidth + 2 || q.scrollHeight > q.clientHeight + 3 || q.clientWidth < 104)) c.classList.add('tight'); }
function stopTalking() { S.sayN++; S.clip = null; try { audio.pause(); } catch (e) {} $('head').classList.remove('talking'); mouthNow = 0; drawMouth('o', 0); drawMouth('l', 0); }
async function showMe(t) {
  if (S.turn !== t || t._shown) return; t._shown = true; S.touched = true; stopTalking(); setSpeaker('o');
  t._mark = null; const tk = S.token, c = $('card'); applyRight(t); sfx.pop();
  const said = (v) => { const e = document.createElement('span'); e.className = 'ntile fk word now'; return lab(e, String(v)); }, name = (id) => { const o = t.options.filter((v) => String(v.id) === String(id))[0]; return o ? o.t : id; };
  const show = t.type === 'choose' ? [name(t.right)] : t.type === 'number' || t.type === 'word' ? [t.right] : t.type === 'order' ? t.right.map((k) => t.items[k]) : t.type === 'pick' ? t.right.map(name) : [];
  document.querySelectorAll('.pc.tapon').forEach((e) => e.classList.remove('tapon'));
  c.innerHTML = ''; c.className = 'card on'; const q = document.createElement('span'); q.className = 'q fk'; q.textContent = show.length ? 'Here it is:' : 'Look at the board.'; c.appendChild(q);
  if (show.length) { const w = document.createElement('span'); w.className = 'tiles2'; show.forEach((v) => w.appendChild(said(v))); c.appendChild(w); }
  $('cap').textContent = 'Here it is. Let\u2019s keep going.';
  try { await wait(2200, tk); } catch (e) { return; }   // the kid went to another part
  if (S.turn === t) done(t.type === 'choose' ? t.right : true);
}
/* What a line says about the turn just done, without the praise at its start ("You did it all by yourself!") when the kid was
   shown the answer: the sentence to start from, or -1 when all of it is praise. */
function plainFrom(c) { let k = c.s.length; while (k > 0 && !/!|\byou/i.test(c.s[k - 1].t)) k--; return k < c.s.length ? k : -1; }
function sortCard(t) {
  const inst = INST[t.on], c = $('card'); c.querySelectorAll('.sortui').forEach((e) => e.remove());
  const card = inst && inst.s.pool[0]; if (card === undefined) return done(true);
  const w = document.createElement('span'); w.className = 'sortui tiles2';
  const tag = document.createElement('span'); tag.className = 'ntile fk word now'; lab(tag, card); w.appendChild(tag);
  inst.s.bins.forEach((b, i) => w.appendChild(btn('ans', b.label, () => submitSort(card, i))));
  c.insertBefore(w, c.querySelector('.hint'));
  fitSort();
}
function fitSort() { const c = $('card'), w = c.querySelector('.sortui'); if (w && (c.scrollWidth > c.clientWidth + 4 || c.scrollHeight > c.clientHeight + 4)) w.classList.add('swrap'); }   // many or long box names: the card goes on its own row and the buttons get smaller
function matchCount(t) { const i = INST[t.on]; return i ? Object.keys(i.s.links || {}).length : 0; }
function matchTry(l, r) { const t = S.turn, i = t && INST[t.on]; if (!t || t.type !== 'match' || !i) return; if (String(t.right[l]) !== String(r) && !(i.s.R && i.s.R[r] === i.s.R[t.right[l]] && Object.keys(i.s.links).every((k) => i.s.links[k] !== +r))) return notYet(t);   /* two partners that read the same are the same */ act([{ op: 'link', id: t.on, l: +l, r: +r }]); sfx.pop(); if ($('cnt')) $('cnt').textContent = matchCount(t) + ' of ' + Object.keys(t.right).length; if (matchCount(t) >= Object.keys(t.right).length) { const tk = S.token; setTimeout(() => { if (tk === S.token && S.turn === t) { sfx.chime(); done(true); } }, 500 / rate()); } }
function checkPick() { const t = S.turn; if (!t || t.type !== 'pick') return; const got = Object.keys(t._on || {}).filter((k) => t._on[k]).sort(), want = t.right.map(String).sort(); if (!got.length && want.length) return notStarted(HELP_SAYS.pickFirst); if (got.join('|') === want.join('|')) { sfx.chime(); return done(got); } notYet(t); const extra = notIn(got, want); if (extra.length) setTimeout(() => { if (S.turn !== t || t._shown) return; extra.forEach((k) => { t._on[k] = false; }); $('card').querySelectorAll('.tog').forEach((b) => b.classList.toggle('sel', !!t._on[b.dataset.o])); sfx.back(); }, FAST ? 10 : 600); }   // as on a board: what does not belong hops off, what does stays on
function checkAdjust() { const t = S.turn, i = t && INST[t.on]; if (!t || t.type !== 'adjust' || !i) return; if (String(i.P.value(i.s)) === String(t.right)) { sfx.chime(); done(true); } else notYet(t); }
/* The knob presses that bring a piece to a value, as knob numbers, or null (used when jumping to a later part, by Show me and by
   the robot). `only` keeps to the knobs a turn offers. */
function knobPath(inst, right, only) {
  const P = inst.P, want = String(right), val = (st) => String(P.value(st)), many = (k, n) => Array(n).fill(k); if (val(inst.s) === want) return [];
  const all = P.knobs(inst.s).map((k, ki) => ki).filter((ki) => !only || only.indexOf(ki) >= 0);
  for (const a of all) for (const b of [-1].concat(all)) { if (b === a) continue; for (let i = 0; i <= 40; i++) { const st = JSON.parse(JSON.stringify(inst.s)), ks = P.knobs(st); for (let x = 0; x < i; x++) ks[a].f(); for (let j = 0; j <= (b < 0 ? 0 : 40); j++) { if (val(st) === want) return many(a, i).concat(b < 0 ? [] : many(b, j)); if (b >= 0) ks[b].f(); } } }
  return null;
}
function solveKnobs(inst, right) { const path = knobPath(inst, right); if (!path) return false; const real = inst.P.knobs(inst.s); path.forEach((k) => real[k].f()); return true; }
/* Check was pressed before anything was done: say how, and leave the tries alone. */
function notStarted(text) { const t = S.turn; S.touched = true; t._empty = (t._empty || 0) + 1; flash($('card'), 'shake', 420); tell(text); if (t._empty >= HELP_AFTER) offerHelp(t); }   // not a miss, but a child who keeps pressing Check is stuck too
function notYet(t) { if (t._shown) return; S.touched = true; t._tries = (t._tries || 0) + 1; flash($('card'), 'shake', 420); sfx.bonk(); sayExtra(t.not_yet); if (t._tries >= HELP_AFTER) offerHelp(t); }
function done(v) { if (S.resolve) S.resolve(v); }
function choose(id) { const t = S.turn; if (!t || t.type !== 'choose') return; if (t.must && id !== t.right) return notYet(t); sfx.pop(); done(id); }
function worth(v) { const m = /^\s*(-?)(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)\s*$/.exec(String(v)); if (m) return +m[4] ? Math.round((m[1] ? -1 : 1) * ((+m[2] || 0) + m[3] / m[4]) * 1e6) / 1e6 : null; return String(v).trim() === '' || isNaN(Number(v)) ? null : Math.round(Number(v) * 1e6) / 1e6; }
function submitNumber(v) {
  const t = S.turn; if (!t || (t.type !== 'number' && t.type !== 'word')) return false;
  if (t.type === 'number' && !t.tiles && String(v).trim() === '') { notStarted(HELP_SAYS.typeFirst); return false; }
  const same = String(v).trim() === String(t.right) || (t.type === 'number' && !t.tiles && String(v).trim() !== '' && Number(v) === Number(t.right));   // typed 0.50 for 0.5
  // 6/8 for 3/4 is worth the same, so it is no miss: the child only writes it another way
  if (!same && t.type === 'number' && !t.tiles && worth(v) !== null && worth(v) === worth(t.right)) { typedClear(t); notStarted(HELP_SAYS.sameAmount); return false; }
  if (!same) { typedClear(t); notYet(t); return false; }
  if (t.into && INST[t.into.id]) { try { const i = INST[t.into.id]; i.P.fill(i.s, t.into.slot, t.right); drawInst(i); layout(); } catch (e) { fail('turn into: ' + e.message); } }
  sfx.chime(); done(v); return true;
}
function checkTap() {
  const t = S.turn, i = t && INST[t.on]; if (!t || t.type !== 'tap' || !i) return;
  const want = wanted(t, i) || [], got = pickedNow(t, i), pre = t._pre || [], fresh = notIn(want, pre);
  if (samePicks(got, want) || (fresh.length && samePicks(notIn(got, pre), fresh))) { tapDone(t, i); sfx.chime(); done(got); return; }
  if (fresh.length && samePicks(got, pre)) return notStarted(HELP_SAYS.tapFirst);
  { const mine = notIn(got, pre); if (t.value !== undefined && mine.length === 1 && i.P.also && i.P.also(i.s, t.value).indexOf(mine[0]) >= 0) { sfx.chime(); done(got); return; } }   // two signs that could both go first: the kid's own pick stays
  notYet(t); if (!fresh.length) return;
  // What does not belong hops off again and what does stays on, so the next try starts from there. A kid never has to guess that their last try is still in the way.
  setTimeout(() => { if (S.turn !== t || t._shown) return; const extra = notIn(pickedNow(t, i), pre.concat(want)); if (!extra.length) return; const g = grpOf(t, i); extra.forEach((v) => i.P.tap(i.s, g, v)); drawInst(i); layout(); sfx.back(); }, FAST ? 10 : 600);
}
function submitOrder(seq) {
  const t = S.turn; if (!t || t.type !== 'order') return;
  if (seq.map((k) => String(t.items[k])).join('|') !== t.right.map((k) => String(t.items[k])).join('|')) { /* two cards that read the same are the same */ notYet(t); return setTimeout(() => { if (S.turn === t && !t._shown) cardShow(t); }, FAST ? 10 : 700); }
  if (t.into) act([{ op: 'set', id: t.into.id, tiles: t.right.map((k) => t.items[k]) }]);
  sfx.chime(); done(seq);
}
function submitSort(card, bin) { const t = S.turn; if (!t || t.type !== 'sort') return; if (t.right[card] !== bin) return notYet(t); sfx.pop(); act([{ op: 'drop', id: t.on, card, bin }]); sortCard(t); }
/* A finger is wider than a small word or a thin slice: a tap that lands just beside something to tap counts for it. */
const SLOP = 12;
function nearTap(e) {
  const t = S.turn, i = t && (t.type === 'tap' || t.type === 'match') && INST[t.on]; if (!i || !i.el.contains(e.target) || !(e.clientX || e.clientY)) return null;
  const g = t.type === 'tap' ? grpOf(t, i) + ':' : ''; let best = null;
  i.pi.querySelectorAll('[data-tap^="' + g + '"]').forEach((el) => { const r = el.getBoundingClientRect(), d = Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom)); if (d <= SLOP && (!best || d < best.d)) best = { el, d }; });
  return best && best.el;
}
/* How big each thing to tap really is for a finger, in pixels on this screen: its own size and the free room round it. */
function fingerRoom(rects, k) {
  const r = rects[k], side = (gap) => Math.max(0, Math.min(SLOP, gap / 2)); let l = SLOP * 2, rt = SLOP * 2, u = SLOP * 2, d = SLOP * 2;
  rects.forEach((o, j) => { if (j === k) return; if (o.top < r.bottom && o.bottom > r.top) { if (o.right <= r.left + 1) l = Math.min(l, r.left - o.right); if (o.left >= r.right - 1) rt = Math.min(rt, o.left - r.right); } if (o.left < r.right && o.right > r.left) { if (o.bottom <= r.top + 1) u = Math.min(u, r.top - o.bottom); if (o.top >= r.bottom - 1) d = Math.min(d, o.top - r.bottom); } });
  return Math.min(r.width + side(l) + side(rt), r.height + side(u) + side(d));
}
/* A sentence in a paragraph can't have room round it: it is as tall as a line of reading, and long enough to hit. */
function running(el) { return !el.ownerSVGElement && /^inline/.test(getComputedStyle(el).display) && el.textContent.trim().split(/\s+/).length > 2; }
document.addEventListener('click', (e) => {
  const el = (e.target.closest && e.target.closest('[data-tap]')) || nearTap(e); if (!el) return;
  const pc = el.closest('.pc'), t = S.turn;
  if (pc && t && t.type === 'match' && pc.dataset.id === t.on) { const mi = INST[t.on], mb = el.dataset.tap.split(':'), mx = +mb[1]; S.touched = true; if (mb[0] === 'left') { if (mi.s.links[mx] !== undefined) return; mi.P.tap(mi.s, 'left', mx); drawInst(mi); layout(); sfx.pop(); return; } if (mi.s.sel === null || mi.s.sel === undefined) return; return matchTry(mi.s.sel, mx); }
  if (!pc || !t || t.type !== 'tap' || pc.dataset.id !== t.on) return;
  const inst = INST[t.on], bits = el.dataset.tap.split(':'), g = grpOf(t, inst), idx = +bits[1];
  if (bits[0] !== g || t._shown || (t._mark && t._mark.dim.indexOf(el.dataset.tap) >= 0)) return;
  const on = inst.P.picked(inst.s, g).indexOf(idx) >= 0;
  if (t.count && !on && tapCount(t) >= t._need) return;
  S.touched = true; inst.P.tap(inst.s, g, idx); drawInst(inst); layout(); (on ? sfx.back : sfx.pop)();
  if (t.count) { if ($('cnt')) $('cnt').textContent = countText(t); if (tapCount(t) >= t._need) { const tk = S.token; setTimeout(() => { if (tk === S.token && S.turn === t && !t._shown && tapCount(t) >= t._need) { tapDone(t, inst); done(true); } }, 650 / rate()); } }
});
let drag = null;
const cardScale = () => $('card').parentNode === $('scene') ? (S.scale || 1) : 1;   // how much the turn card is scaled: with the board, or not at all when it sits under it
function wireTile(tile) {
  const slotEl = () => { const t = S.turn; return t && t.into && INST[t.into.id] ? INST[t.into.id].pi.querySelector('[data-slot="' + t.into.slot + '"]') : null; };
  const go = () => { const t = S.turn, target = slotEl(); if (!t || (t.type !== 'number' && t.type !== 'word')) return; if (String(tile.dataset.v) !== String(t.right)) { tile.style.transform = ''; flash(tile, 'shake', 420); return notYet(t); }
    if (target && !FAST) { const a = tile.getBoundingClientRect(), b = target.getBoundingClientRect(), s = cardScale(); tile.style.transition = 'transform .35s ease-in'; tile.style.transform = 'translate(' + ((b.left + b.width / 2 - a.left - a.width / 2) / s) + 'px,' + ((b.top + b.height / 2 - a.top - a.height / 2) / s) + 'px) scale(1.2)'; setTimeout(() => { if (S.turn === t) submitNumber(t.right); }, 360); } else submitNumber(t.right); };
  tile.addEventListener('pointerdown', (e) => { drag = { el: tile, x: e.clientX, y: e.clientY, moved: false }; tile.style.transition = ''; try { tile.setPointerCapture(e.pointerId); } catch (err) {} });
  tile.addEventListener('pointermove', (e) => { if (!drag || drag.el !== tile) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y, s = cardScale(); if (Math.hypot(dx, dy) > 6) drag.moved = true; if (drag.moved) tile.style.transform = 'translate(' + dx / s + 'px,' + dy / s + 'px) scale(1.1)'; });
  tile.addEventListener('pointerup', (e) => { if (!drag || drag.el !== tile) return; const moved = drag.moved; drag = null; const tEl = slotEl(), r = tEl ? tEl.getBoundingClientRect() : null, pad = 40; const over = r && e.clientX > r.left - pad && e.clientX < r.right + pad && e.clientY > r.top - pad && e.clientY < r.bottom + pad; if (!moved || over || !r) { if (!moved) tile.style.transform = ''; go(); } else { tile.style.transition = 'transform .25s'; tile.style.transform = ''; } });
  tile.addEventListener('pointercancel', () => { if (drag && drag.el === tile) { drag = null; tile.style.transform = ''; } });
  tile.addEventListener('click', (e) => { if (e.detail === 0) go(); });
}
function applyRight(t) {
  try {
    if ((t.type === 'number' || t.type === 'word') && t.into && INST[t.into.id]) { const i = INST[t.into.id]; i.P.fill(i.s, t.into.slot, t.right); drawInst(i); }
    if (t.type === 'match' && INST[t.on]) { const i = INST[t.on]; Object.keys(t.right).forEach((l) => { i.s.links[l] = t.right[l]; }); i.s.sel = null; drawInst(i); }
    if (t.type === 'adjust' && INST[t.on]) { if (!solveKnobs(INST[t.on], t.right)) fail('adjust turn: the knobs cannot reach ' + t.right); drawInst(INST[t.on]); }
    if (t.type === 'tap' && INST[t.on]) {
      if (S.turn !== t) beginTap(t);   // jumping to a later part: this turn was never asked on this board
      tapDone(t, INST[t.on]);
    }
    if (t.type === 'order' && t.into) act1({ op: 'set', id: t.into.id, tiles: t.right.map((k) => t.items[k]) });
    if (t.type === 'sort') Object.keys(t.right).forEach((card) => { if (INST[t.on].s.pool.indexOf(card) >= 0) act1({ op: 'drop', id: t.on, card, bin: t.right[card] }); });
  } catch (e) { fail('could not apply the right answer of a turn: ' + e.message); }
  layout();
}
function ask(t, tk) {
  if (tk !== S.token) return Promise.reject(CANCEL);
  return new Promise((res, rej) => {
    S.turn = t; S.turnN = (S.turnN || 0) + 1; S.prompt = S.last; S.touched = false; t._tries = t._empty = 0; t._typed = ''; t._box = null; t._waiting = false; t._another = t._seen = 0; t._shown = false; t._help = t._hints = 0; t._helpedAt = undefined; t._mark = null; keepStart(t); beginTap(t);
    S.resolve = (v) => { S.turn = null; S.resolve = S.reject = null; cardHide(); res(v); };
    S.reject = rej; cardShow(t);
    if (!FAST) setTimeout(() => { if (tk === S.token && S.turn === t && !S.touched && !S.clip && S.playing) { sayExtra('idle'); const h = $('card').querySelector('.hint'); if (h) h.classList.add('call'); } }, 11000);
    if (!FAST) setTimeout(() => { if (tk === S.token) offerHelp(t); }, HELP_WAIT);
    if (t.count && t.type === 'tap' && t._need < 1) wait(1200, tk).then(() => { if (S.turn === t) done(true); }).catch(() => {});   // nothing is left to tap
  });
}
async function doTurn(t, x) {
  const v = await x.ask(t);
  const missed = t.type === 'choose' && t.right !== undefined && t.right !== null && String(v) !== String(t.right);   // an opening question goes on whatever is picked
  S.log.push({ type: t.type, tries: t._shown || missed ? Math.max(1, t._tries || 0) : t._tries || 0, hints: Math.min(t._hints || 0, 200), ...(t.alone ? { alone: true } : {}), ...(t._another ? { another: Math.min(t._another, 20) } : {}) }); S.helped = !!t._shown || (!!t.alone && S.helped);   // the end card says "you fixed it" only when the child gave the last answer of their own problem, and the new one after it
  act(t.then);
  await x.wait(450);
  const reply = t.type === 'choose' && t.reply && t.reply[v] ? t.reply[v] : t.after;
  if (!reply) return;
  if (!t._shown) return x.say(reply);
  const c = S.L.clips[reply], from = c ? plainFrom(c) : -1; if (from >= 0) await x.say(reply, from); else actSaid(reply);
}

/* ---------- another way to see it ---------- */
/* A kid who does not get this step can ask to see it another way. The app around the lesson makes it (and shows a friendly wait), lays
   it over this page and then comes back here, so nothing about the step is lost and nothing counts as a miss. `seen` is how many
   other ways this kid has watched on this step, so the next one is different again. */
function canAnother(t) { return !!(FRAME && FRAME.another && t && !t.alone && !t._shown && mustAnswer(t)); }
function askAnother() {
  const t = S.turn; if (!canAnother(t) || t._waiting) return; S.touched = true; stopTalking(); openPanel(''); t._waiting = true; t._another = (t._another || 0) + 1;
  const on = INST[t.on] || INST[(t.into || {}).id] || Object.values(INST)[0];
  post('another', { result: { part: S.beat, ask: String(t.ask || '').slice(0, 200), piece: on ? on.type : '', seen: t._seen || 0 } });
}
/* Back from the other way. `how`: "seen" (it was watched), "left" (the kid came back before it was ready), "none" (it could not be made). */
function backFromAnother(how) {
  const t = S.turn; if (!t || !t._waiting) return; t._waiting = false; S.touched = true;
  if (how === 'seen') t._seen = (t._seen || 0) + 1;
  tell(how === 'none' ? 'I couldn\u2019t make one this time. Try the Hint button.' : how === 'seen' ? 'Now try your step. You\u2019ve got this!' : 'Back to your step. You\u2019ve got this!');
}

/* ---------- running a lesson ---------- */
const PART_BEAT = 650;   // a breath between parts, so a new part feels like a new step
async function runPart(i, x, first) {
  clearLit();
  if (!first) await x.wait(PART_BEAT);
  for (const st of S.L.parts[i].steps) {
    if (st.do) act(st.do); else if (st.say) await x.say(st.say); else if (st.wait) await x.wait(st.wait); else if (st.turn) await doTurn(st.turn, x);
  }
}
function actSaid(id) { const c = S.L.clips[id]; if (c) c.s.forEach((sen) => act(sen.do || [])); }   // one sentence at a time, the way it plays
function instantTo(n) {
  S.instant = true; resetBoard();
  for (let i = 0; i < n; i++) { clearLit(); S.L.parts[i].steps.forEach((st) => {
    if (st.do) act(st.do); else if (st.say) actSaid(st.say);
    else if (st.turn) { const t = st.turn; applyRight(t); act(t.then); const r = t.type === 'choose' && t.reply ? t.reply[t.right] : t.after; if (r) actSaid(r); }
  }); }
  S.instant = false; layout();
}
async function go(n) {
  const tk = ++S.token; S.sayN++; try { audio.pause(); } catch (e) {}
  if (S.reject) { const r = S.reject; S.resolve = S.reject = null; r(CANCEL); }
  S.turn = null; S.ended = false; S.playing = true; S.clip = null; S.helped = false; mouthNow = 0;
  drawMouth('o', 0); drawMouth('l', 0); setSpeaker('o'); $('cap').textContent = ''; $('head').classList.remove('talking');
  instantTo(n);
  const quiet = (p) => { p.catch(() => {}); return p; };
  const x = { say: (id, from) => quiet(say(id, tk, from)), wait: (ms) => quiet(wait(ms, tk)), ask: (t) => quiet(ask(t, tk)) };
  if (n === 0) { S.log = []; S.t0 = performance.now(); }
  if (n === 0 || n > afterIntro()) S.from = n;   // a skipped introduction still counts as watching from the start
  try { for (let i = n; i < S.L.parts.length; i++) { S.beat = i; S.sw = 0; await runPart(i, x, i === n); } S.ended = true; endCard(); post('finish', { result: { turns: S.log.slice(0, 40), ms: Math.round(performance.now() - S.t0), whole: S.from === 0 } }); }
  catch (e) { if (e !== CANCEL) { fail('lesson stopped: ' + (e && e.message)); post('error'); throw e; } }
}
// The first part after the introduction (0 when the lesson has none: older lessons and the library).
function afterIntro() { const P = (S.L && S.L.parts) || []; let i = 0; while (i < P.length && P[i].intro) i++; return i < P.length ? i : 0; }
function skipIntro() { const n = afterIntro(); if (n && S.started && !S.ended && S.L.parts[S.beat] && S.L.parts[S.beat].intro) { post('event', { event: { kind: 'skip_intro' } }); go(n); } }
function endCard() { const shown = S.helped, c = $('card'); c.innerHTML = ''; c.className = 'card on done'; const q = document.createElement('span'); q.className = 'q fk'; words(q, S.L.another ? 'Ready for your step?' : shown ? 'All done! You stuck with it.' : S.L.end || 'You did it!'); c.appendChild(q); c.appendChild(btn('ans', 'Watch again', () => go(0))); if (S.L.next) c.appendChild(btn('ans dark', S.L.next, () => { if (FRAME) post('next'); else toast('In the app, this button opens the matching game.'); })); requestAnimationFrame(() => fitCard(q, c)); }
function start(n) {
  if (S.started || !S.L) return; hushLook(); S.started = true; $('board').classList.add('started'); document.body.classList.remove('looking'); roomToLook();
  try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; }
  let begun = false; const begin = () => { if (begun) return; begun = true; post('event', { event: { kind: 'start' } }); go(n || 0); };   // the app brings the whole lesson into view
  if (!S.sound) return begin();
  try { audio.src = silentClip(); const p = audio.play(); if (p && p.then) p.then(begin).catch(() => { soundOff(); begin(); }); else begin(); } catch (e) { soundOff(); begin(); }
  setTimeout(() => { if (!begun) { soundOff(); begin(); } }, 5000);
}

/* ---------- controls ---------- */
const ICON = {
  play: '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l13-7.5a1 1 0 0 0 0-1.72l-13-7.5A1 1 0 0 0 7 4.5z"/></svg>',
  pause: '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"><path d="M8 5v14M16 5v14"/></svg>',
  replay: '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v5h5"/></svg>', turn: 'Your turn!'
};
const LABEL = { play: 'Play', pause: 'Pause', replay: 'Watch again', turn: 'It is your turn. Press to hear it again.' };
let ppMode = '', segs = [];
function setPlaying(on) { S.playing = on; if (S.sound && S.clip) { try { if (on) audio.play().catch(() => {}); else audio.pause(); } catch (e) {} } }
$('pp').addEventListener('click', () => { if (!S.L) return; if (!S.started) return start(0); if (S.ended) return go(0); if (S.turn) { S.touched = true; if (S.prompt) sayExtra(S.prompt); return; } setPlaying(!S.playing); });
$('go').addEventListener('click', () => start(0));
$('again').addEventListener('click', () => { if (!S.started) return; if (S.clip) S.clip.restart = true; else if (S.turn && S.last) sayExtra(S.last); });
$('cc').addEventListener('click', () => showWords($('cc').getAttribute('aria-pressed') !== 'true'));
$('snd').addEventListener('click', () => { setMuted($('snd').getAttribute('aria-pressed') === 'true'); post('sound', { on: !S.muted }); });   // the app keeps the choice for the next lesson and for the puzzles
$('slow').addEventListener('click', () => { S.slow = !S.slow; $('slow').setAttribute('aria-pressed', S.slow); try { audio.playbackRate = rate(); } catch (e) {} });
$('skipintro').addEventListener('click', skipIntro);
$('over').addEventListener('click', startOver);
$('another').addEventListener('click', askAnother);
/* The two cards over the board: the problem this is about, and the Trick book. One at a time, and a tap anywhere else puts it
   away. That tap still does what it was for, so nothing is stopped here. */
const PANELS = { chip: 'which', book: 'bookpanel' };
function openPanel(button) { Object.keys(PANELS).forEach((b) => { const on = b === button; $(PANELS[b]).hidden = !on; $(b).setAttribute('aria-expanded', on); }); }
Object.keys(PANELS).forEach((b) => $(b).addEventListener('click', () => openPanel($(PANELS[b]).hidden ? b : '')));
document.addEventListener('pointerdown', (e) => { if (!e.target.closest || !e.target.closest('#which,#bookpanel,#chip,#book')) openPanel(''); });
document.addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; const b = Object.keys(PANELS).filter((k) => !$(PANELS[k]).hidden)[0]; if (b) { openPanel(''); $(b).focus(); } });
let uiLast = performance.now();
function ui(now) {
  const dt = Math.min(.1, (now - uiLast) / 1000); uiLast = now;
  if (S.started && S.playing && !S.turn && !S.ended) S.sw += dt * rate();
  segs.forEach((el, i) => { const done = S.ended || i < S.beat, cur = !S.ended && i === S.beat && S.started; el.firstChild.firstChild.style.width = (done ? 100 : cur ? Math.min(96, S.sw / (S.plan[i] || 1) * 100) : 0) + '%'; tg(el, 'done', done); });
  const intro = !!(S.started && !S.ended && S.L && S.L.parts[S.beat] && S.L.parts[S.beat].intro);
  if ($('skipintro').hidden === intro) { $('skipintro').hidden = !intro; tg($('board'), 'inintro', intro); }
  const mine = !!(S.turn && !S.turn._shown && mustAnswer(S.turn)); if ($('over').hidden === mine) $('over').hidden = !mine;
  const other = mine && canAnother(S.turn); if ($('another').hidden === other) { $('another').hidden = !other; tg(document.querySelector('.talk'), 'two', other); }
  const mode = !S.started ? 'play' : S.ended ? 'replay' : S.turn ? 'turn' : S.playing ? 'pause' : 'play';
  if (mode !== ppMode) { ppMode = mode; $('pp').innerHTML = ICON[mode]; $('pp').setAttribute('aria-label', LABEL[mode]); tg($('pp'), 'turn', mode === 'turn'); }
  requestAnimationFrame(ui);
}
/* The child's own problem, shown big on the board at the start. It wraps, and its words get smaller, until it fits
   the board's width with room to spare; a long problem must never run off the sides. On a phone, where the board is
   short until pieces arrive, the board grows to hold the banner while it shows, then goes back. */
function fitSlip() {
  const sl = $('slip'), sc = $('scene'), q = sl && sl.querySelector('.q'); if (!sl || !sc || !q || !sc.clientWidth) return;
  const narrow = $('board').classList.contains('narrow'), big = sl.classList.contains('big'), had = sc.style.minHeight;
  sc.style.minHeight = '';
  sl.style.whiteSpace = 'normal'; sl.style.maxWidth = Math.floor(sc.clientWidth * .86) + 'px'; sl.style.width = 'max-content'; sl.style.textAlign = 'center';
  const tall = narrow ? 420 : sc.clientHeight;
  for (const px of [54, 48, 42, 38, 34, 30, 27, 24]) {
    q.style.fontSize = px + 'px';
    if (sl.offsetHeight <= tall * .82 && sl.scrollWidth <= sl.clientWidth + 1 && q.scrollWidth <= q.clientWidth + 1) break;
  }
  if (big && sl.offsetHeight > sc.clientHeight * .86) sc.style.minHeight = Math.ceil(sl.offsetHeight / .86) + 'px';
  if (sc.style.minHeight !== had && narrow && S.L) layout();
}
function fit() {
  if ($('lessonview').hidden) return;
  $('board').style.minHeight = ''; fitSlip();
  const narrow = $('board').clientWidth < 660, scene = $('scene'), box = $('box');
  tg($('board'), 'narrow', narrow);
  // The turn card: inside the board on a wide screen, under it at its real size on a narrow one.
  { const card = $('card'); if (narrow && card.parentNode === scene) $('board').insertBefore(card, document.querySelector('.talk')); else if (!narrow && card.parentNode !== scene) scene.insertBefore(card, $('slip')); }
  let s = Math.min(1, box.clientWidth / (narrow ? 600 : 1040));
  const apply = () => { S.scale = s; scene.style.transform = 'scale(' + s + ')'; box.style.height = ''; box.style.height = Math.ceil(scene.offsetHeight * s) + 'px'; };
  apply();
  tg(document.body, 'short', false);
  if (!narrow) {
    const room = () => (FRAME ? (S.avail || 1e5) : window.innerHeight) - (document.querySelector('.wrap').offsetHeight - box.offsetHeight);   // in the app, the page around the lesson says how tall it may be
    if (room() < scene.offsetHeight * s * .9) tg(document.body, 'short', true);   // a short window: trim the page around the board before shrinking the board
    const r = room(); if (r < scene.offsetHeight * s) { s = Math.max(.6, Math.min(s, r / scene.offsetHeight)); apply(); }
  }
  layout(); roomToLook();
  post('resize', { height: Math.ceil(document.querySelector('.wrap').getBoundingClientRect().height) });
}
window.addEventListener('resize', fit);
// The board is wider inside than it looks (it is drawn big and scaled down). Nothing may slide it: a browser will scroll
// even a clipped box to show a button that takes focus, so any such scroll is put straight back.
['board', 'box'].forEach((id) => $(id).addEventListener('scroll', (e) => { if (e.target.scrollLeft || e.target.scrollTop) { e.target.scrollLeft = 0; e.target.scrollTop = 0; } }));

/* ---------- loading a lesson, the hub and the kit gallery ---------- */
// What sits where the child's answer goes: their answer, or a "?" to work out when the page has none for this problem.
function kidAnswer(source) { return source.kid_answer || (source.open ? '?' : ''); }

/* No long dash in anything a child reads, also in a lesson written before the checker looked at these lines. */
function noDash(L) {
  const fix = (o, k) => { if (o && typeof o[k] === 'string') o[k] = o[k].replace(/\s*\u2014\s*/g, ', '); };
  ['title', 'sub', 'trick', 'end'].forEach((k) => fix(L, k)); ['label', 'title'].forEach((k) => fix(L.source, k));
  L.parts.forEach((p) => { fix(p, 'name'); p.steps.forEach((st) => { if (st.turn) { fix(st.turn, 'ask'); (st.turn.options || []).forEach((o) => fix(o, 't')); } }); });
}
/* Before the lesson plays, its start screen looks back: which problem this is, what the child said, and what went wrong
   (lookback.py works it out). Without one, the start screen is the lesson's name and a friend. */
function drawLook(L) {
  const r = L.recap, on = !!(r && r.problem), put = (id, text) => { words($(id), text || ''); $(id).hidden = !text; };
  $('look').hidden = !on; tg($('poster'), 'back', on); tg(document.body, 'looking', on); if (!on) return;
  put('lookfrom', [L.source.label, r.from].filter(Boolean).join(', ')); put('lookq', r.problem); tg($('lookq'), 'long', r.problem.length > 110);
  $('lookpic').hidden = !r.picture; if (r.picture) $('lookpic').src = r.picture;
  const c = $('lookchoices'); c.innerHTML = ''; c.hidden = !(r.choices || []).length; (r.choices || []).forEach((v) => { const e = document.createElement('span'); words(e, v); c.appendChild(e); });
  $('looksaid').hidden = !r.said; words($('lookans'), r.said || ''); put('looksteps', (r.steps || []).length ? 'Your steps: ' + r.steps.join(', then ') : ''); put('lookwhat', r.what);
  $('looksay').hidden = !window.speechSynthesis; roomToLook();
}
/* On a phone the look back can be taller than the board: until the lesson starts, the board grows to show all of it. */
function roomToLook() { const p = $('poster'), b = $('board'); b.style.minHeight = ''; if (!S.started && p.classList.contains('back') && p.scrollHeight > b.clientHeight + 1) b.style.minHeight = p.scrollHeight + 'px'; }
$('lookpic').addEventListener('load', roomToLook); if (document.fonts) document.fonts.ready.then(roomToLook);
const hushLook = () => { try { window.speechSynthesis.cancel(); } catch (e) { /* no voice on this device */ } };
$('looksay').addEventListener('click', () => { const r = S.L.recap; hushLook(); const u = new SpeechSynthesisUtterance([r.problem, r.said && 'You said ' + r.said + '.', r.what].filter(Boolean).join(' ')); u.rate = .92; window.speechSynthesis.speak(u); });
function loadLesson(L, base) {
  noDash(L); tg(document.body, 'mini', L.another); if (L.another) $('go').lastChild.textContent = 'Show me';
  S.L = L; S.base = base; S.started = S.ended = false; S.token++; S.beat = 0; URLS = {};
  $('board').classList.remove('started'); $('ptitle').textContent = L.title || 'Lesson'; $('psub').textContent = L.sub || '';
  tg($('chip'), 'none', !L.source); tg(document.body, 'got', !!(L.source && L.source.right)); tg(document.body, 'from-start', !!(L.source && L.source.open)); if (L.source) { $('chiplab').textContent = L.source.label || ''; words($('chipq'), L.source.problem || ''); words($('chipans'), kidAnswer(L.source)); $('sliplab').textContent = (L.source.title || '').toUpperCase(); words($('slipq'), L.source.problem || ''); words($('slipans'), kidAnswer(L.source)); }
  if (L.source) { $('whichfrom').textContent = [L.source.label, (L.recap || {}).from].filter(Boolean).join(', '); words($('whichq'), L.source.problem || ''); } $('which').hidden = true;
  drawLook(L);
  words($('sticktext'), L.trick || '');
  $('plan').hidden = !((L.source && L.source.find) || (Array.isArray(L.steps) && L.steps.length));   // its room is kept from the start, so the board never jumps
  $('segs').innerHTML = ''; segs = L.parts.map((p, i) => { const b = document.createElement('button'); b.className = 'seg' + (p.kid ? ' kid' : ''); b.innerHTML = '<span class="bar"><i></i></span><span class="lb"></span>'; b.lastChild.textContent = p.name; b.setAttribute('aria-label', 'Go to part ' + (i + 1) + ': ' + p.name); b.addEventListener('click', () => { if (!S.started) start(i); else go(i); }); $('segs').appendChild(b); return b; });
  const dur = (id) => (L.clips[id] ? L.clips[id].d : 0);
  S.plan = L.parts.map((p) => p.steps.reduce((t, st) => t + (st.say ? dur(st.say) : st.wait ? st.wait / 1000 : st.turn ? .45 + dur(st.turn.after || (st.turn.reply || {})[st.turn.right]) : 0), 0));
  S.sound = !FAST && L.voiced !== false;
  if (S.sound && FRAME) URLS = FRAME.audio || {};   // in the app the sound comes inside the page
  else if (S.sound) Object.keys(L.clips).forEach((id) => { fetch(base + 'audio/' + id + '.mp3').then((r) => r.ok ? r.blob() : null).then((b) => { if (b) URLS[id] = URL.createObjectURL(b); }).catch(() => {}); });
  drawSound(); resetBoard(); fit();
}
async function openLesson(id) {
  $('hub').hidden = true; $('kitview').hidden = true; $('lessonview').hidden = false;
  try { const base = 'lessons/' + id + '/', L = await getJSON(base + 'lesson.json'); if (!L) throw new Error('not found'); loadLesson(L, base); if (QS.has('auto')) start(0); }
  catch (e) { fail('could not load lesson ' + id + ': ' + e.message); toast('That lesson could not be loaded.'); }
}
async function openHub() {
  $('lessonview').hidden = true; $('kitview').hidden = true; $('hub').hidden = false; S.token++; try { audio.pause(); } catch (e) {}
  try { const list = (await getJSON('lessons/index.json')) || [], box = $('hublist'); box.innerHTML = '';
    const head = (t, d) => { const h = document.createElement('div'); h.className = 'hsec'; h.innerHTML = '<b class="fk"></b><span></span>'; h.children[0].textContent = t; h.children[1].textContent = d; box.appendChild(h); };
    const card = (l) => { const a = document.createElement('a'); a.className = 'hcard'; a.href = '#l-' + l.id; a.innerHTML = '<small></small><b class="fk"></b><span></span>'; a.children[0].textContent = l.tag || ''; a.children[1].textContent = l.title; a.children[2].textContent = l.sub || ''; box.appendChild(a); };
    const mine = list.filter((l) => !l.example), ex = list.filter((l) => l.example);
    head('From an upload', 'Written fresh by the pipeline from a page you send.');
    mine.forEach(card);
    if (!mine.length) { const e = document.createElement('p'); e.className = 'hempty'; e.textContent = 'None yet. One appears here when the pipeline builds it from an upload.'; box.appendChild(e); }
    if (ex.length) { head('Examples', ex.length + ' lessons written by hand to try the player and the kit. The lesson writer never sees them.'); ex.forEach(card); } }
  catch (e) { fail('could not load the lesson list'); }
}
let DEMO = [];
const PACK = /*PACK*/null;
async function getJSON(url) { if (PACK && PACK[url]) return JSON.parse(JSON.stringify(PACK[url])); try { const r = await fetch(url); return r.ok ? await r.json() : null; } catch (e) { return null; } }
function openKit() {
  $('lessonview').hidden = true; $('hub').hidden = true; $('kitview').hidden = false; S.token++; try { audio.pause(); } catch (e) {}
  const box = $('kitlist'); box.innerHTML = ''; DEMO = [];
  const P0 = Object.keys(CATALOG.pieces).map((n) => CATALOG.pieces[n]), nav = document.createElement('div'); nav.className = 'knav';
  const info = document.createElement('p'); info.className = 'kcount'; info.textContent = P0.filter((c) => c.status === 'ready').length + ' pieces built, ' + P0.filter((c) => c.status !== 'ready').length + ' not built yet. Jump to a group:'; nav.appendChild(info);
  const find = document.createElement('input'); find.className = 'kfind'; find.type = 'search'; find.placeholder = 'Find a piece'; find.setAttribute('aria-label', 'Find a piece');
  find.addEventListener('input', () => { const q = find.value.trim().toLowerCase(); box.querySelectorAll('.kcard').forEach((c) => { c.hidden = !!q && (c.dataset.find || '').indexOf(q) < 0; }); box.querySelectorAll('.kgroup').forEach((h) => { let n = h.nextElementSibling, any = false; while (n && !n.classList.contains('kgroup')) { if (!n.hidden) any = true; n = n.nextElementSibling; } h.hidden = !any; }); });
  box.appendChild(nav);
  const rank = (n) => (CATALOG.pieces[n].status === 'ready' ? '0' + (CATALOG.pieces[n].group || 'General') : '1') + n; let lastG = null;
  Object.keys(CATALOG.pieces).sort((a, b) => rank(a) < rank(b) ? -1 : 1).forEach((name) => {
    const c = CATALOG.pieces[name], card = document.createElement('div'); card.className = 'kcard'; card.dataset.piece = name; card.dataset.find = (name + ' ' + (c.what || '') + ' ' + (c.use || '')).toLowerCase();
    const g = c.status === 'ready' ? (c.group || 'General') : 'Planned'; if (g !== lastG) { lastG = g; const hd = document.createElement('h3'); hd.className = 'kgroup fk'; hd.textContent = g; box.appendChild(hd); nav.appendChild(btn('kjump', g, () => hd.scrollIntoView({ behavior: 'smooth', block: 'start' }))); }
    card.innerHTML = '<div class="khead"><b class="fk"></b><em></em></div><p></p>';
    card.querySelector('b').textContent = name; card.querySelector('em').textContent = c.status === 'ready' ? 'built' : 'planned'; card.querySelector('em').className = c.status; card.querySelector('p').textContent = c.what;
    if (c.status === 'ready' && PIECES[name]) {
      const demo = document.createElement('div'); demo.className = 'demo'; const mk = () => { const inst = { id: name, type: name, P: PIECES[name], s: PIECES[name].init(c.sample.params), marks: {}, el: document.createElement('div'), pi: document.createElement('div'), step: 0 }; inst.el.className = 'pc'; inst.pi.className = 'pi'; inst.el.appendChild(inst.pi); demo.innerHTML = ''; demo.appendChild(inst.el); drawInst(inst, true); inst.dirty = null; fitInst(inst); return inst; };
      card.appendChild(demo); let inst = null; setTimeout(() => { inst = mk(); DEMO.push(inst); }, 0);
      card.appendChild(btn('ans dark', 'Next step', () => { const ops = c.sample.ops || []; if (!inst) return; if (inst.step >= ops.length) { inst = mk(); return; } const a = ops[inst.step++]; try { if (a.op === 'mark') inst.marks[a.part] = a.style; else inst.P.ops[a.op](inst.s, a); drawInst(inst); fitInst(inst); flip(inst, 1); } catch (e) { fail('kit sample ' + name + ': ' + e.message); } }));
    }
    box.appendChild(card);
  });
  nav.appendChild(find);
}
function route() { const h = location.hash.replace('#', ''); if (h === 'kit') openKit(); else if (h.indexOf('l-') === 0) openLesson(h.slice(2)); else openHub(); }
if (!FRAME) window.addEventListener('hashchange', route);
document.querySelectorAll('[data-home]').forEach((b) => b.addEventListener('click', () => { location.hash = ''; }));

/* ---------- the robot's door (used by the pipeline's check, not by kids) ---------- */
window.__bot = {
  info() { const t = S.turn; return { started: S.started, ended: S.ended, part: S.beat, turn: t ? { type: t.type, must: !!t.must, stops: mustAnswer(t), counts: !!t.count, tries: t._tries || 0, n: S.turnN } : null, errors: window.__errors.slice(), pieces: Object.keys(INST) }; },
  /* Answer the way a child does: press what is on the screen, and on a board only ever tap more things on. Returns what stands
     in a child's way, or '' (whether the turn then moved on is for the robot to see). */
  right() {
    const t = S.turn, c = $('card'), i = t && INST[t.on]; if (!t) return '';
    const press = (e) => e.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })), at = (q) => c.querySelector(q), by = (q, k, v) => Array.from(c.querySelectorAll(q)).filter((e) => e.dataset[k] === String(v))[0];
    const check = () => { const b = Array.from(c.querySelectorAll('.ans.dark')).filter((e) => e.textContent === 'Check')[0]; if (!b) return 'there is no Check button'; press(b); return ''; };
    if (t.type === 'choose') { const b = by('.ans', 'o', t.right !== undefined ? t.right : t.options[0].id); if (!b) return 'the right option is not on the card'; press(b); return ''; }
    if (t.type === 'word' || (t.type === 'number' && t.tiles)) { const b = by('.ntile', 'v', t.right); if (!b) return 'the right tile (' + t.right + ') is not on the card'; press(b); return ''; }
    if (fracTurn(t)) { const w = fracWant(t); for (const k of Object.keys(w)) { const b = by('.fbox', 'b', k); if (!b) return 'there is no box for the ' + BOX_NAME[k].toLowerCase(); press(b); for (const d of w[k]) { const key = by('.key', 'd', d); if (!key) return 'the keypad has no "' + d + '" key'; press(key); } } return check(); }
    if (t.type === 'number') { for (const d of String(t.right)) { const k = by('.key', 'd', d); if (!k) return 'the keypad has no "' + d + '" key, so ' + t.right + ' cannot be typed'; press(k); } return check(); }
    if (t.type === 'pick') { for (const k of t.right) { const b = by('.tog', 'o', k); if (!b) return 'the right option "' + k + '" is not on the card'; if (!(t._on || {})[k]) press(b); } return check(); }
    if (t.type === 'order') { for (const k of t.right) { const b = by('.ntile', 'i', k); if (!b) return 'card ' + k + ' of the right order is not on the card'; press(b); } return t.right.length === t.items.length ? '' : 'the right order leaves out some of the cards'; }
    if (!i) return 'the piece it is about is not on the board';
    if (t.type === 'sort') { let n = 0; while (S.turn === t && i.s.pool.length && n++ < 50) { const card = i.s.pool[0], b = c.querySelectorAll('.sortui .ans')[t.right[card]]; if (!b) return 'there is no box for the card "' + card + '"'; press(b); if (i.s.pool[0] === card && S.turn === t) return 'its right box does not take the card "' + card + '"'; } return ''; }
    if (t.type === 'match') { for (const l of Object.keys(t.right)) { for (const q of ['left:' + l, 'right:' + t.right[l]]) { const e = i.pi.querySelector('[data-tap="' + q + '"]'); if (!e) return 'there is no card ' + q + ' to tap'; press(e); } } return ''; }
    if (t.type === 'adjust') { const path = knobPath(i, t.right, t.knobs); if (!path) return 'its buttons cannot reach ' + t.right; for (const k of path) { const b = by('.ans', 'knob', k); if (!b) return 'a button it needs is not on the card'; press(b); } return check(); }
    const g = grpOf(t, i), pre = t._pre, want = wanted(t, i), tap = (v) => { const e = i.pi.querySelector('[data-tap="' + g + ':' + v + '"]'); if (!e) return false; press(e); return true; };
    if (t.count) { if (t._need < 1) return 'everything it could ask to tap is already picked before the child\u2019s turn'; let n = 0; while (S.turn === t && tapCount(t) < t._need && n++ < 200) { const v = notIn(tapSpots(t, i), pickedNow(t, i))[0]; if (v === undefined || !tap(v)) return 'there are not enough things to tap (' + countText(t) + ')'; } return ''; }
    if (!want || !want.length) return 'nothing on the board fits what it asks to tap';
    const fresh = notIn(want, pre); if (!fresh.length) return samePicks(want, pre) ? 'its answer is already picked before the child\u2019s turn' : 'it can only be done by tapping things off, which no child would guess';
    for (const v of notIn(fresh, pickedNow(t, i))) if (!tap(v)) return 'there is nothing on the board to tap for part of its answer (' + v + ')';
    return check();
  },
  /* What helps a child who keeps missing: the Show me button, there after a few misses or a few presses of Hint. Presses it
     and says whether it was there. */
  help() { const t = S.turn; if (t && t.type === 'tap' && t.count) offerHelp(t); for (let k = 0; k < 3 && S.turn === t && !$('card').querySelector('.showme'); k++) { const h = $('card').querySelector('.hint'); if (h) h.click(); } const b = $('card').querySelector('.showme'); if (!b) return false; b.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); return true; },
  wrong() { const t = S.turn; if (!t) return; if (t.type === 'match') { const l = Object.keys(t.right)[0], n = INST[t.on].s.R.length; return matchTry(l, (+t.right[l] + 1) % n); } if (t.type === 'adjust') { const i = INST[t.on]; i.P.knobs(i.s)[0].f(); if (String(i.P.value(i.s)) === String(t.right)) i.P.knobs(i.s)[0].f(); drawInst(i); layout(); return checkAdjust(); } if (t.type === 'choose') { const o = t.options.filter((v) => v.id !== t.right)[0]; return o && choose(t.slip || o.id); } if (t.type === 'number') return submitNumber(t.slip !== undefined ? t.slip : Number(t.right) + 1); if (t.type === 'word') return submitNumber(t.tiles.filter((v) => String(v) !== String(t.right))[0]); if (t.type === 'pick') { t._on = {}; const o = t.options.filter((v) => t.right.map(String).indexOf(String(v.id)) < 0)[0]; t._on[o ? o.id : t.right[0]] = true; return checkPick(); } if (t.type === 'order') return submitOrder(t.right.slice().reverse()); if (t.type === 'sort') { const c = INST[t.on].s.pool[0]; return submitSort(c, (t.right[c] + 1) % INST[t.on].s.bins.length); } if (t.type === 'tap' && !t.count) { const i = INST[t.on], g = grpOf(t, i), want = rightSet(t, i) || []; const total = i.pi.querySelectorAll('[data-tap^="' + g + ':"]').length; let k = 0; while (k < total && want.indexOf(k) >= 0) k++; const v = k < total ? k : notIn(want, t._pre || [])[0]; if (v !== undefined) i.P.tap(i.s, g, v); drawInst(i); layout(); return checkTap(); } },
  /* The smallest words on any piece, in real pixels on this screen. */
  smallest() { let m = 99; Object.values(INST).forEach((i) => { m = Math.min(m, smallText(i) * (S.scale || 1)); }); return Math.round(m * 10) / 10; },
  /* What a child could not see or reach: the board cut off, or the turn card under the friend who is talking. */
  shown() { const out = [], sc = $('scene').getBoundingClientRect(), bd = $('board').getBoundingClientRect(), bx = $('box').getBoundingClientRect(), c = $('card'), tk = document.querySelector('.talk').getBoundingClientRect();
    if (sc.bottom > bx.bottom + 3) out.push('the board runs ' + Math.round(sc.bottom - bx.bottom) + 'px under the caption');
    if (sc.left < bd.left - 3 || sc.right > bd.right + 3) out.push('the board is cut off at the side');
    if (c.classList.contains('on')) { const r = c.getBoundingClientRect(); if (r.bottom > tk.top + 3 && r.top < tk.bottom - 3) out.push('the turn card is under the caption'); if (r.left < bd.left - 3 || r.right > bd.right + 3) out.push('the turn card is cut off at the side'); if (r.height * 1 < 30) out.push('the turn card is too small to tap (' + Math.round(r.height) + 'px tall)'); }
    // The big banner with the child's problem is shown only for a moment, so its size is measured whatever it is showing:
    // its box does not change when it grows in, only how it is drawn.
    { const sl = $('slip'), q = sl && sl.querySelector('.q'), scn = $('scene'), narrow = $('board').classList.contains('narrow');
      if (sl && q && q.textContent.trim() && (sl.offsetWidth > scn.clientWidth * .95 || q.scrollWidth > q.clientWidth + 1 || sl.offsetHeight > (narrow ? 420 : scn.clientHeight) * .9)) out.push('the problem on the big banner does not fit on the board: keep source.problem to the numbers and a few words'); }
    document.querySelectorAll('#segs .lb').forEach((e) => { if (e.scrollWidth > e.clientWidth + 1) out.push('the part name "' + e.textContent + '" is cut off: use a shorter name'); });
    return out; },
  /* Is it clear what to do? Looked at when a turn opens, before the kid has touched anything: no fraction with a slash, nothing to
     tap that is too small for a finger, nothing that already looks picked or lit up, and one direction on the card. */
  clear() {
    const out = [], t = S.turn, i = t && INST[t.on], LIT_UP = '.mk-glow,.mk-sun,.mk-ring'; STACK.slashes(document.querySelector('.wrap')).forEach((v) => out.push('a fraction is written with a slash where a child reads it: "' + v + '"'));
    if (!t || t._shown || t.type !== 'tap' || !i) return out;
    const g = grpOf(t, i), all = tapSpots(t, i), open = notIn(all, t._pre || []), at = (root, v) => root.querySelector('[data-tap="' + g + ':' + v + '"]'), small = [];
    const rects = all.map((v) => at(i.pi, v).getBoundingClientRect()); all.forEach((v, k) => { if (open.indexOf(v) < 0) return; const px = fingerRoom(rects, k); if (px < (running(at(i.pi, v)) ? 12 : 22)) small.push(Math.round(px)); });
    if (small.length) out.push(small.length + ' of the things to tap on "' + t.on + '" are too small for a finger (' + Math.min(...small) + 'px): ask for it with buttons or a number turn instead, or use a piece with fewer parts');
    const lit = open.filter((v) => { const e = at(i.pi, v), m = e.closest(LIT_UP); return m && i.pi.contains(m) && open.some((w) => !m.contains(at(i.pi, w)) && !(at(i.pi, w).closest(LIT_UP))); });
    if (lit.length) out.push('something to tap on "' + t.on + '" is already lit up when the turn starts, so there is nothing to think about: turn that mark off before the turn');
    /* What does a picked one look like? Anything not picked that looks the same way reads as picked already. */
    try {
      const look = (e) => { const o = {}; Array.from(e.attributes).forEach((a) => { if (!/^(data-|x|y|cx|cy|d|width|height|transform|points|style|aria-|tabindex)/.test(a.name) && a.name !== 'class') o[a.name] = a.value; }); (e.getAttribute('class') || '').split(/\s+/).filter(Boolean).forEach((c) => { o['.' + c] = '1'; }); return o; };
      const draw = (s) => { const b = document.createElement('template'); b.innerHTML = i.P.draw(s); return b.content; }, now = draw(i.s), v = open[0];
      if (v !== undefined) { const st = JSON.parse(JSON.stringify(i.s)); i.P.tap(st, g, v); const a = look(at(now, v)), b = look(at(draw(st), v)), changed = Object.keys(b).filter((k) => a[k] !== b[k]), same = changed.length ? open.slice(1).filter((w) => { const o = look(at(now, w)); return changed.every((k) => o[k] === b[k]); }) : []; if (same.length) out.push(same.length + ' of the things to tap on "' + t.on + '" look picked before the child taps anything'); }
    } catch (e) { /* a piece that cannot be tapped this way is judged by the other checks */ }
    return out;
  },
  /* A card is fitted a moment after it opens. Measured before that, a good lesson would be sent back for words that fit: so fit it first. */
  fits() { const open = $('card').querySelector('.q'); if (open) fitCard(open, $('card')); trimHow(); const out = [], script = JSON.stringify(S.L); Object.values(INST).forEach((i) => { out.push(...WORDFIT.out(i)); const words = i.pi.textContent || '', odd = /\bNaN\b|\[object |\bInfinity\b/.exec(words) || (/undefined/.test(words) && !/undefined/.test(script) ? ['undefined'] : null); if (odd) out.push(i.id + ' (' + i.type + ') shows "' + odd[0].trim() + '", which means a setting or an action was left out or has the wrong form'); const a = i.pi.getBoundingClientRect(), b = $('scene').getBoundingClientRect(); if (a.left < b.left - 3 || a.right > b.right + 3 || a.top < b.top - 3 || a.bottom > b.bottom + 3) out.push(i.id + ' sticks out of the board'); if ((i.k || 1) < .5) out.push(i.id + ' (' + i.type + ') is drawn very small (' + (i.k || 0).toFixed(2) + '): give it more room, such as at full'); else { const m = smallText(i); if (m < 11) out.push(i.id + ' (' + i.type + ') has words too small to read (' + m.toFixed(1) + 'px): give it more room, such as at full'); } }); const c = $('card'), q = c.querySelector('.q'); if (c.scrollWidth > c.clientWidth + 4 || c.scrollHeight > c.clientHeight + 4) out.push('the turn card is too full'); if (q && !q.classList.contains('sr') && (q.scrollHeight > q.clientHeight + 3 || q.scrollWidth > q.clientWidth + 3)) out.push('the words on the card do not fit: "' + q.innerText.replace(/\s+/g, ' ').trim().slice(0, 90) + '" (' + (S.turn ? S.turn.type + ' turn' : 'the last card, "end"') + '): use fewer words'); return out; }
};
requestAnimationFrame(ui);
if (FRAME) {
  /* One lesson, handed over by the app. The page around it may say how tall the lesson can be. */
  window.addEventListener('message', (e) => { const d = e.data; if (!d || d.sidekick !== FRAME.kit || e.source !== window.parent) return; if (d.type === 'fit' && isFinite(d.height)) { S.avail = Math.max(320, +d.height); fit(); } if (d.type === 'sound' && typeof d.on === 'boolean' && d.on === S.muted) setMuted(!d.on); if (d.type === 'back') backFromAnother(String(d.how || '')); });
  const L0 = FRAME.lesson; if (FRAME.next) L0.next = FRAME.next; else delete L0.next;
  loadLesson(L0, ''); post('ready'); setInterval(() => post('beat'), 1000);
  // The page around the lesson gives it exactly the height it needs, so say so whenever that changes (a turn card opening on a phone).
  if (window.ResizeObserver) { let last = 0; new ResizeObserver(() => { const h = Math.ceil(document.querySelector('.wrap').getBoundingClientRect().height); if (Math.abs(h - last) > 1) { last = h; post('resize', { height: h }); } }).observe(document.querySelector('.wrap')); }
  if (QS.has('auto')) start(0);
} else route();
// Labels are fitted with the real letters, so fit them again once the fonts are in.
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { const was = S.instant; S.instant = true; Object.values(INST).forEach((i) => drawInst(i)); S.instant = was; if (S.L) layout(); fit(); });
