/* Sidekick game shell: fizzlab. Fizz Lab. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   A glass house full of tubes, taps and bubbles. How high the fizz stands is the fraction, drawn to scale. Five jobs:
     pour: [1, 2], into: 4, trap: 1          fill the second tube, marked in fourths, as high as the first. trap: how many marks the slip pours.
                                             flat: true lays both tubes down on a number line. wrap: true hides the first tube in paper.
     whole: 2, d: 4, trap: 2                 fill that many whole glasses, one fourth at a time: 8/4.   d: 1 to 6. trap: how many pours
     set: [8, 4], trap: 4                    put out just enough glasses for 8/4 of fizz.               trap: how many glasses
     rank: [[1, 8], [1, 2], [1, 4]]          wrapped tubes: line them up from low to high. The slip orders them by the number that differs.
     beat: [1, 4], trap: 8                   cut the other tube so that the same number of parts stands higher.   trap: into how many parts
     crate: [2, 3], of: 12, trap: 9          pack 12 bottles with the same mix. trap: how many loose fruit bottles the slip adds to one pack.
     crate: [3, 4], fruit: 9, trap: 6        the same, but the number of fruit bottles is given.
     cut: [2, 3], by: 2, trap: 5             cut every part in 2, then clip the ribbon where the fizz stands: 4/6.  trap: the mark the slip picks
   Round keys: one of the seven above; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, air ('mint', 'peach', 'lilac', 'aqua', 'rose'), fruits (six emoji), play (false: no warm-up), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, air = 'mint', uid = 0, INK = '#28454f';
  var AIRS = { mint: ['#bfe9df', '#e9f8ef', '#fdf6dd', '#8fbfae'], peach: ['#ffd9c0', '#fff0de', '#fffbe8', '#dba889'], lilac: ['#d9d0f6', '#f0ebfd', '#fff4f0', '#a99bd0'], aqua: ['#b9e0f5', '#e3f4fc', '#fdf8e4', '#86b3cc'], rose: ['#fbcfdc', '#fdeaf0', '#fff8ea', '#d59bb0'] };
  var FIZZ = ['#ff5d7e', '#5b7df2', '#f7b912', '#63bf45', '#ff8a34', '#a15fe0'];

  // Doctor Quack, a rubber duck with lab goggles: her face for the cover and the card, and the whole duck, swimming, about 12 wide, standing on (x, y)
  var duckFace = function (m) {
    var g = P.grad(['#fff3a0', '#ffd23f', '#f3a81c'], 'ball'), eye = function (x) { return m === 'yay' ? '<path d="M' + (x - 7) + ' 49q7 -10 14 0" fill="none" stroke="#3b2a12" stroke-width="4" stroke-linecap="round"/>' : D.circ(x, 47, m === 'oh' ? 8 : 6.6, '#3b2a12') + D.circ(x + 2.4, 44.4, 2.4, '#ffffff'); };
    return g.def + '<path d="M22 100q2 -22 28 -22t28 22z" fill="#f7fbff"/><path d="M50 80l-9 8 9 12 9 -12z" fill="#dfeaf2"/>' + D.path('M44 13q-4 -11 6 -10 0 -5 7 -1 -1 6 -5 11z', '#f3a81c') + D.circ(50, 48, 36, g.url) + D.oval(25, 60, 6, 4, '#ff9f6b', 'opacity=".55"') + D.oval(75, 60, 6, 4, '#ff9f6b', 'opacity=".55"') + eye(36) + eye(64)
      + (m === 'yay' ? '<path d="M35 60q15 -7 30 0 -2 17 -15 17t-15 -17z" fill="#ff8a2b"/><path d="M40 63q10 -3 20 0 -2 9 -10 9t-10 -9z" fill="#a83a1c"/>' : m === 'oh' ? D.oval(50, 66, 11, 9, '#ff8a2b') + D.oval(50, 67, 5.5, 5, '#a83a1c') : '<path d="M34 62q16 -9 32 0 -4 11 -16 11t-16 -11z" fill="#ff8a2b"/><path d="M36 63q14 4 28 0" fill="none" stroke="#c9561a" stroke-width="1.8"/>')
      + '<path d="M15 32q35 -14 70 0" fill="none" stroke="#28454f" stroke-width="5"/><g fill="#bfeaf5" stroke="#28454f" stroke-width="3.4"><circle cx="36" cy="25" r="11"/><circle cx="64" cy="25" r="11"/></g><path d="M30 22q3 -4 7 -4M58 22q3 -4 7 -4" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
  };
  var quack = function (x, y, s, mood) { var g = P.grad(['#fff3a0', '#ffd23f', '#f0a21a']); return P.at(x, y, s || 1, g.def + '<path d="M-6.4 -3.6q-.8 4.200 3.400 4.200h5q4.200 0 4.200 -4 0 -1.600 -1.200 -2.600h-5.200q-2 0 -2.600 1.200 -1.800 -.2 -3.600 -1.800z" fill="' + g.url + '" stroke="#d98a12" stroke-width=".3"/><path d="M-3.400 -3.200q3 2.600 6 .2" fill="none" stroke="#d98a12" stroke-width=".5" stroke-linecap="round"/>' + D.circ(2.6, -7.6, 3.3, g.url, 'stroke="#d98a12" stroke-width=".3"') + (mood === 'oh' ? D.oval(6.8, -6.6, 1.3, 1.2, '#ff8a2b') + D.oval(7, -6.6, 0.6, 0.6, '#a83a1c') : '<path d="M5.500 -7.600q2.600 -.6 2.900 .5 -.6 1.200 -2.900 1z" fill="#ff8a2b"/>') + (mood === 'yay' ? '<path d="M2.700 -7.600q.8 -1.200 1.700 0" fill="none" stroke="#3b2a12" stroke-width=".5" stroke-linecap="round"/>' : D.circ(3.6, -7.900, mood === 'oh' ? 0.85 : 0.65, '#3b2a12') + D.circ(3.85, -8.150, 0.24, '#ffffff')) + '<path d="M-.5 -9.200l5.800 -1" stroke="#28454f" stroke-width=".7"/>' + D.circ(4, -10.200, 1.3, '#bfeaf5', 'stroke="#28454f" stroke-width=".45"')); };

  K.look('fizzlab', { world: 'sky|none|0||bubble|4', host: '🦆', fx: 'splash', face: function (m) { return duckFace(m); }, art: function (p) {
    var c = AIRS[air], T = p.T, y = p.top + 97, g = P.grad([c[0], c[1], c[2]]), s = g.def + D.rect(0, 0, 100, T, g.url), i, w, cu = P.grad(['#f3b58a', '#c9764a', '#8f4a2b'], 'flat'), b = P.grad(['#fffdf8', '#e9dfd2', '#cdbca8']);
    // the glass house: soft hills outside, sun, arched panes
    s += P.glow(80, p.top + 4, 50, '#fff3b8', 0.9) + D.path('M0 ' + (y - 14) + 'Q24 ' + (y - 34) + ' 50 ' + (y - 18) + 'T100 ' + (y - 26) + 'V' + y + 'H0Z', P.mix(c[3], '#ffffff', 0.5)) + D.path('M0 ' + (y - 5) + 'Q30 ' + (y - 20) + ' 60 ' + (y - 8) + 'T100 ' + (y - 12) + 'V' + y + 'H0Z', P.mix(c[3], '#ffffff', 0.25));
    s += '<g fill="none" stroke="#ffffff" stroke-width="1.3" opacity=".9"><path d="M-2 ' + (p.top + 14) + 'Q50 ' + (-p.top - 8) + ' 102 ' + (p.top + 14) + '"/><path d="M-2 ' + (p.top + 28) + 'H102"/>'; for (i = 1; i < 5; i++) s += '<path d="M' + i * 20 + ' 0V' + y + '"/>'; s += '</g><g stroke="' + c[3] + '" stroke-width=".25" opacity=".7">'; for (i = 1; i < 5; i++) s += '<path d="M' + (i * 20 + 0.8) + ' 0V' + y + '"/>'; s += '</g>';
    s += '<g fill="#ffffff" opacity=".22"><path d="M8 ' + p.top + 'l14 0 -26 ' + (y - p.top) + ' -14 0z"/><path d="M52 ' + p.top + 'l7 0 -26 ' + (y - p.top) + ' -7 0z"/><path d="M92 ' + p.top + 'l12 0 -26 ' + (y - p.top) + ' -12 0z"/></g>';
    // vines and copper pipes at the edges
    s += cu.def + D.rect(-1, p.top + 30, 3.2, y - p.top - 30, cu.url) + D.rect(97.8, p.top + 24, 3.2, y - p.top - 24, cu.url); [p.top + 40, p.top + 66].forEach(function (z, k) { s += D.rect(k ? 96.6 : -1.4, z, 4.8, 3, '#d98a5b', 0.8) + D.circ(k ? 98 : 2, z - 6, 1.6, '#e7a679', 'stroke="#8f4a2b" stroke-width=".4"'); });
    for (i = 0; i < 7; i++) { w = p.rnd() * 6; s += '<path d="M' + (2 + i * 2.4 + w) + ' ' + (p.top - 26) + 'q3 ' + (8 + i) + ' 0 ' + (16 + i * 2) + '" fill="none" stroke="#6fae76" stroke-width=".6"/>' + D.oval(2 + i * 2.4 + w, p.top - 8 + i * 2, 1.6, 2.6, i % 2 ? '#8ecb84' : '#6fb678', 'transform="rotate(' + (i * 40) + ' ' + (2 + i * 2.4 + w) + ' ' + (p.top - 8 + i * 2) + ')"'); }
    // a few drifting bubbles
    for (i = 0; i < 18; i++) { w = 0.8 + p.rnd() * 2.6; s += D.circ(p.rnd() * 100, p.top + p.rnd() * 90, w, 'rgba(255,255,255,.28)', 'stroke="#ffffff" stroke-width=".3" opacity=".8"'); }
    // the marble bench
    s += b.def + D.rect(0, y, 100, T - y, b.url) + D.rect(0, y, 100, 1.5, '#ffffff') + D.rect(0, y + 17.6, 100, 0.8, 'rgba(120,90,60,.22)'); for (i = 0; i < 7; i++) s += '<path d="M' + (p.rnd() * 90).toFixed(1) + ' ' + (y + 3 + p.rnd() * 22).toFixed(1) + 'q8 ' + (p.rnd() * 6 - 3).toFixed(1) + ' 15 1t13 -2" fill="none" stroke="#b9a893" stroke-width=".35" opacity=".55"/>';
    return s;
  } });

  /* ---------------------------------------------------------------- glass */
  // tube: x center, y bottom. o: d parts (marks), lv 0 to 1, c, cuts (list of heights 0 to 1, in place of d), wrap (label on paper), flat (lies down: x is the left end, y the middle, w thick, h long)
  var tube = function (x, y, w, h, o) {
    uid += 1; var id = 'ft' + uid, c = o.c, g = P.grad([P.light(c, 0.5), c, P.dark(c, 0.12)], 'flat'), s = g.def, i, lv = Math.max(0, Math.min(1, o.lv || 0)), top = y - h * lv, l = x - w / 2, marks = o.cuts || [], k;
    if (!o.cuts) for (i = 1; i < (o.d || 1); i++) marks.push(i / o.d);
    s += D.oval(x, y + 1.2, w * 0.62, 1.7, 'rgba(60,50,40,.22)') + '<clipPath id="' + id + '"><rect x="' + l.toFixed(2) + '" y="' + (y - h).toFixed(2) + '" width="' + w + '" height="' + h + '" rx="2"/></clipPath>' + D.rect(l, y - h - 2, w, h + 2, 'rgba(255,255,255,.42)', 2.2) + '<g clip-path="url(#' + id + ')">';
    if (lv > 0) { s += D.rect(l, top, w, h * lv + 1, g.url); if (o.still !== true) for (i = 0; i < 7; i++) { var bx = l + w * (0.14 + 0.72 * ((i * 37) % 100) / 100), r = 0.45 + (i % 3) * 0.3, t = 1.6 + (i % 4) * 0.6; s += '<circle cx="' + bx.toFixed(1) + '" cy="' + (y - 1).toFixed(1) + '" r="' + r + '" fill="#ffffff" opacity=".75">' + (fx.calm ? '' : '<animate attributeName="cy" from="' + (y - 0.6).toFixed(1) + '" to="' + (top + 0.6).toFixed(1) + '" dur="' + t + 's" begin="-' + (i * 0.37).toFixed(2) + 's" repeatCount="indefinite"/>') + '</circle>'; } s += D.rect(l, top, w, 1.1, P.light(c, 0.7)); }
    s += '</g>'; if (lv > 0 && lv < 0.995) for (i = 0; i < Math.round(w / 2.4); i++) s += D.circ(l + 1.3 + i * 2.4, top + (i % 2) * 0.3, 1.05, '#ffffff', 'opacity=".9"');
    marks.forEach(function (m) { k = y - h * m; s += D.line(l + 0.6, k, l + w - 0.6, k, 'rgba(255,255,255,.95)', 0.9) + D.line(l + 0.6, k + 0.45, l + w - 0.6, k + 0.45, P.dark(c, 0.35), 0.35, 'opacity=".75"'); });
    s += D.rect(l, y - h - 2, w, h + 2, 'none', 2.2, 'stroke="#ffffff" stroke-width="1.5"') + D.rect(l - 0.7, y - h - 2.7, w + 1.4, h + 3.4, 'none', 2.8, 'stroke="#7fa7b3" stroke-width=".4"') + D.rect(l + w * 0.12, y - h + 1.5, w * 0.1, h - 5, '#ffffff', 1, 'opacity=".5"') + D.oval(x, y - h - 2, w / 2 + 1, 1.5, 'rgba(255,255,255,.65)', 'stroke="#7fa7b3" stroke-width=".35"');
    if (o.wrap) { var pg = P.grad(['#fffaf0', '#f0e2c8']); s += pg.def + D.rect(l - 0.9, y - h + 1, w + 1.8, h - 2.4, pg.url, 1.2, 'stroke="#d8c3a0" stroke-width=".5"') + D.line(l - 0.9, y - h * 0.86, l + w + 0.9, y - h * 0.86, c, 1.1) + D.line(l - 0.9, y - h * 0.14, l + w + 0.9, y - h * 0.14, c, 1.1) + D.path('M' + (x - 2.6) + ' ' + (y - h * 0.86 - 1.6) + 'q2.6 2.4 0 3.200M' + (x + 2.6) + ' ' + (y - h * 0.86 - 1.6) + 'q-2.6 2.4 0 3.200', 'none', 'stroke="' + c + '" stroke-width="1.1"'); }
    return s;
  };
  var lying = function (x, y, w, h, o) { return '<g transform="translate(' + x + ' ' + y + ') rotate(90)">' + tube(0, 0, w, h, o) + '</g>'; };
  var plate = function (x, y, a, b, size, c) { var w = size * (String(a).length > 1 || String(b).length > 1 ? 1.9 : 1.5); return D.rect(x - w / 2, y - size * 1.34, w, size * 2.72, 'rgba(255,255,255,.94)', 1.8, 'stroke="' + (c || '#c9764a') + '" stroke-width=".7"') + D.frac(x, y, a, b, size, INK); };
  var bottle = function (x, y, s, c, full, more) { var g = P.grad([P.light(c, 0.45), c, P.dark(c, 0.15)], 'flat'); return P.at(x, y, s, g.def + D.oval(0, 0.2, 3.3, 0.8, 'rgba(50,40,30,.25)') + '<path d="M-1.2 -11h2.4v2.6q2 1 2 3.200v4.400q0 .8 -.8 .8h-4.800q-.8 0 -.8 -.8v-4.400q0 -2.200 2 -3.200z" fill="' + (full ? g.url : 'rgba(255,255,255,.72)') + '" stroke="' + (full ? P.dark(c, 0.3) : '#88a9b5') + '" stroke-width=".5"/>' + D.rect(-1.5, -12.4, 3, 1.9, '#c9764a', 0.5) + D.rect(-2.4, -5.4, 0.8, 3.6, '#ffffff', 0.4, 'opacity=".7"'), more); };
  var badge = function (x, y, t, size, c) { var w = String(t).length * size * 0.58 + 5; return D.rect(x - w / 2, y - size * 0.82, w, size * 1.6, c || INK, size * 0.7) + K.txt(x, y + size * 0.36, t, size, '#ffffff'); };
  var gcd = function (a, b) { return b ? gcd(b, a % b) : a; }, WORD = { 2: 'halves', 3: 'thirds', 4: 'fourths', 5: 'fifths', 6: 'sixths', 8: 'eighths', 1: 'wholes' }, ONE = { 2: 'half', 3: 'third', 4: 'fourth', 5: 'fifth', 6: 'sixth', 8: 'eighth' };

  S.shell.add('fizzlab', function (spec) {
    air = AIRS[spec.air] ? spec.air : 'mint';
    var isF = function (f) { return Array.isArray(f) && f[0] >= 0 && f[1] >= 1 && f[1] <= 12 && f[0] % 1 === 0 && f[1] % 1 === 0; };
    return K.build('fizzlab', spec, {
      picks: ['🍓', '🫐', '🍋', '🍏', '🍊', '🍇'], pickKey: 'fruits', pickLabel: 'Fizz with this taste', lines: ['Pick a taste for your fizz!', 'Tap the tube 3 times!'], intro: 'Pick a taste. Then shake up some fizz!',
      host: '🦆', hostLabel: 'Doctor Quack', emoji: '🧪', done: 'The shelf is full of fizz!', last: 'Last one in the lab. You can do it!', askSize: 4.5, cheerAt: [50, 33],
      read: function (o, name) {
        var kinds = ['pour', 'whole', 'set', 'rank', 'beat', 'crate', 'cut'], kind = kinds.filter(function (k) { return o[k] != null; })[0], r = { kind: kind }, no = function (t) { fail('fizzlab', name + ' ' + t); }, f = o[kind]; if (!kind) no('needs one of ' + kinds.join(', '));
        if (kind === 'pour') { if (!isF(f) || !(o.into >= 2 && o.into <= 12) || f[0] * o.into % f[1]) no('needs `pour` [n, d] and `into`, so that the height lands on a mark'); r.n = f[0]; r.d = f[1]; r.d2 = o.into; r.ans = f[0] * o.into / f[1]; r.cap = r.d2; r.flat = !!o.flat; r.wrap = !!o.wrap; }
        else if (kind === 'whole') { r.w = f; r.d = o.d; if (!(f >= 1 && f <= 4) || !(o.d >= 1 && o.d <= 6)) no('needs `whole` (1 to 4) and `d` (1 to 6)'); r.ans = f * o.d; r.cap = r.ans + (f < 4 ? o.d : 0); r.seats = Math.min(4, f + 1); }
        else if (kind === 'set') { if (!isF(f) || f[0] % f[1] || f[0] / f[1] > 4) no('needs `set` [n, d] that makes 1 to 4 wholes'); r.n = f[0]; r.d = f[1]; r.ans = f[0] / f[1]; r.cap = 4; }
        else if (kind === 'rank') { if (!Array.isArray(f) || f.length < 3 || f.length > 4 || !f.every(isF)) no('needs `rank`: three or four fractions'); r.list = f; var v = function (i) { return f[i][0] / f[i][1]; }, ix = f.map(function (q, i) { return i; }); r.order = ix.slice().sort(function (a, b) { return v(a) - v(b); }); r.slip = ix.slice().sort(function (a, b) { return (f[a][0] + f[a][1]) - (f[b][0] + f[b][1]); }); if (o.trap) r.slip = o.trap; if (String(r.slip) === String(r.order)) { r.slip = r.order.slice().reverse(); } if (String(r.order) === String(ix)) no('starts in the right order'); if (String(r.slip) === String(ix)) no('starts in the order of the slip'); return r; }
        else if (kind === 'beat') { if (!isF(f) || !(o.trap > f[1] && o.trap <= 10) || f[1] < 3) no('needs `beat` [n, d] with d 3 or more, and a `trap` of more parts'); r.n = f[0]; r.d = f[1]; r.trap = o.trap; return r; }
        else if (kind === 'crate') { r.n = f[0]; r.d = f[1]; r.of = o.of || 0; r.fruit = o.fruit || 0; if (!isF(f) || !(r.of || r.fruit) || (r.of && r.of % f[1]) || (r.fruit && r.fruit % f[0])) no('needs `crate` [n, d] and `of` or `fruit`'); r.packs = r.of ? r.of / f[1] : r.fruit / f[0]; r.total = r.packs * f[1]; r.ones = r.packs * f[0]; r.trap = o.trap; if (r.total > 16 || r.packs < 2 || !(r.trap > 0) || r.d + r.trap > r.total + r.d) no(': the crate holds 16 at most, and `trap` is a number of loose bottles'); return r; }
        else { r.n = f[0]; r.d = f[1]; r.by = o.by; if (!isF(f) || !(o.by >= 2 && o.by <= 4) || f[1] * o.by > 12) no('needs `cut` [n, d] and `by` (2 to 4), 12 parts at most'); r.d2 = r.d * r.by; r.ans = r.n * r.by; r.cap = r.d2; }
        r.trap = o.trap; if (!(r.trap >= 1 && r.trap <= r.cap && r.trap % 1 === 0) || r.trap === r.ans) no('needs a `trap` from 1 to ' + r.cap + ' that is not the answer'); return r;
      },
      data: function (G) { var r = G.r; return r.kind === 'rank' ? { order: r.list.map(function (q, i) { return i; }) } : r.kind === 'beat' ? { k: r.d } : r.kind === 'crate' ? { list: [] } : r.kind === 'cut' ? { cut: r.d > 0 ? Array(r.d).fill(0) : [], n: 0 } : r.kind === 'set' ? { n: 0 } : { n: 0 }; },
      say: function (G) { var r = G.r; return { pour: r.wrap ? 'Pour as high as the wrapped tube!' : 'Pull the fizz up to the same height!', whole: r.d === 1 ? 'Every pour is one whole glass!' : 'Every pour is one ' + ONE[r.d] + ' of a glass!', set: 'Put out just enough glasses!', rank: 'Drag the tubes so the duck can hop up!', beat: 'Cut the tube into fewer parts, or more!', crate: 'Drag packs and bottles into the crate!', cut: 'Swipe every part to cut it!' }[r.kind]; },
      ask: function (G) {
        var r = G.r, F = function (a, b) { return '{' + a + '/' + b + '}'; };
        return { pour: function () { return 'Fill it to match ' + F(r.n, r.d) + '!'; }, whole: function () { return 'Fill ' + (r.w === 1 ? 'just 1 whole glass!' : r.w + ' whole glasses!'); }, set: function () { return 'How many glasses will ' + F(r.n, r.d) + ' fill?'; }, rank: function () { return 'Line them up from low to high!'; },
          beat: function () { return 'Make ' + r.n + (r.n > 1 ? ' parts' : ' part') + ' stand higher than ' + F(r.n, r.d) + '!'; }, crate: function () { return r.of ? 'Pack ' + r.of + ' bottles. Keep ' + F(r.n, r.d) + ' fruit!' : 'Pack ' + r.fruit + ' fruit bottles. Keep ' + F(r.n, r.d) + ' fruit!'; }, cut: function () { return 'Cut each part of ' + F(r.n, r.d) + ' in ' + r.by + '. Where is the fizz now?'; } }[r.kind]();
      },
      action: function (G) { return { pour: 'Swim, duck!', whole: 'Pop the cork!', set: 'Pour it!', rank: 'Unwrap!', beat: 'Fizz it!', crate: 'Shake it!', cut: 'Test it!' }[G.r.kind]; },
      win: function (G) { var r = G.r, k = r.kind; return k === 'pour' ? r.n + '/' + r.d + ' and ' + r.ans + '/' + r.d2 + (r.flat ? ' land on the same point!' : ' are the same height!') : k === 'whole' ? r.ans + '/' + r.d + ' = ' + r.w + '. ' + (r.d === 1 ? 'Each glass is one whole.' : r.d + ' ' + WORD[r.d] + ' make 1 whole.') : k === 'set' ? r.n + '/' + r.d + ' = ' + r.ans + '. Every ' + r.d + (r.d === 1 ? ' whole' : ' ' + WORD[r.d]) + ' fill 1 glass.' : k === 'rank' ? 'Perfect steps, from low to high!' : k === 'beat' ? 'Fewer cuts make bigger parts!' : k === 'crate' ? r.n + '/' + r.d + ' = ' + r.ones + '/' + r.total + '. Top and bottom both times ' + r.packs + '!' : r.n + '/' + r.d + ' = ' + r.ans + '/' + r.d2 + '. More parts, same fizz!'; },
      why: function (G) { var r = G.r, k = r.kind; return k === 'pour' ? 'Look at how high it is, not at how big the numbers are.' : k === 'whole' ? (r.d === 1 ? 'One pour fills one glass. How many glasses?' : 'It takes ' + r.d + ' ' + WORD[r.d] + ' to fill one whole glass.') : k === 'set' ? (r.d === 1 ? 'Each pour fills one whole glass.' : r.d + ' ' + WORD[r.d] + ' fill 1 glass. How many times can you do that?') : k === 'rank' ? (r.list[0][0] === r.list[1][0] ? 'More cuts make smaller parts. A big bottom number is small parts.' : 'Same size parts. More parts stand higher.') : k === 'beat' ? 'More cuts make each part smaller. Try fewer cuts!' : k === 'crate' ? 'Loose bottles change the mix. Add whole packs!' : 'You cut the parts. Did you pour in more fizz?'; },
      steps: function (G, slip) {
        var r = G.r, k = r.kind, v = slip ? r.trap : r.ans, out = [], i; if (k === 'pour' || k === 'whole' || k === 'set') return [{ tap: 'more', times: v }];
        if (k === 'beat') return slip ? [{ tap: 'more', times: v - r.d }] : [{ tap: 'less', times: 1 }];
        if (k === 'crate') return slip ? [{ tap: 'pack' }, { tap: 'fruit', times: r.trap }] : [{ tap: 'pack', times: r.packs }];
        if (k === 'cut') { for (i = 0; i < r.d; i++) out.push({ tap: 'p' + i }); return out.concat([{ tap: 'more', times: v }]); }
        var cur = r.list.map(function (q, j) { return j; }), want = slip ? r.slip : r.order; want.forEach(function (id, at) { var from = cur.indexOf(id); if (from !== at) { out.push({ tap: 't' + from }, { tap: 't' + at }); cur[from] = cur[at]; cur[at] = id; } }); return out;
      },
      check: function (r, d) { var k = r.kind; return k === 'rank' ? String(d.order) === String(r.order) : k === 'beat' ? d.k < r.d : k === 'crate' ? d.list.length === r.total && d.list.filter(Boolean).length === r.ones : d.n === r.ans && (k !== 'cut' || d.cut.every(Boolean)); },
      trap: function (r, d) { var k = r.kind; return k === 'rank' ? String(d.order) === String(r.slip) : k === 'beat' ? d.k === r.trap : k === 'crate' ? d.list.length === r.d + r.trap && d.list.filter(Boolean).length === r.n + r.trap : d.n === r.trap && (k !== 'cut' || d.cut.every(Boolean)); },
      ready: function (r, d) { return d.moved && (r.kind !== 'cut' || d.cut.every(Boolean)); },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, kind = r.kind, V = K.view(X, 0, 24, 100, 100, 3, true), shakes = 0, hold = null, sel = null, run = 0, shown = false, anim = null, beatOn = 0, duck = null, guide = function () { return X.teach >= 2 || X.help; }, col = function () { return FIZZ[X.memo.kind]; };
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 40, h: 66, x: 50, y: 64, label: 'A tube of fizz', hand: [58, 76], onTap: function (n) { shakes = n; fx.boom(st, 'bubble', 50, 88 - n * 14, { n: 8 + n * 6 }); if (n === 3) { fx.boom(st, 'splash', 50, 36, { n: 40, colors: [col(), P.light(col(), 0.5), '#ffffff'] }); fx.punch(st, 50, 60, 1.06); } } });
        var live = function () { return X.started() && !X.won(); }, press = function (id) { var sp = st.sprites[id]; if (sp) sp.el.click(); }, touched = function () { shown = false; run += 1; anim = null; duck = null; };
        var play = function (ms, fn, then) { var mine = run += 1, n = fx.calm ? 1 : Math.max(1, Math.round(ms / 36)), i = 0, go = function () { if (mine !== run) return; i += 1; fn(i / n); paint(); if (i < n) X.sk.after(36, go); else if (then) X.sk.after(20, function () { if (mine === run) then(); }); }; go(); };
        var splash = function (x, y, n) { fx.boom(st, 'splash', x, y, { n: n || 14, size: 0.8, colors: [col(), P.light(col(), 0.5), '#ffffff'] }); };
        // hands for the jobs that are not a simple pull: down, move, up
        var hands = function (x, y, w, h, move, up) { var e = K.touch(st, { x: x, y: y, w: w, h: h, z: 12, on: live, relative: true, value: function () { return 0; }, set: function () {}, start: function (p) { hold = { x0: p[0], y0: p[1], x: p[0], y: p[1], far: false }; move(hold); }, want: function (px, py) { var o = hold; if (!o) return 0; o.x = px; o.y = py; if (Math.hypot(px - o.x0, py - o.y0) > 3) o.far = true; if (o.far) { X.hand.hide(); move(o); paint(); } return 0; } }); if (e) ['pointerup', 'pointercancel'].forEach(function (ev) { e.addEventListener(ev, function () { var o = hold; hold = null; if (!o || !live()) return; X.wave += 1; up(o); X.draw(); st.changed(); }); }); };
        var steps = function (key, lo, hi, dv, say) { return function () { touched(); var v = d[key] + dv; if (v < lo || v > hi) { sound('no'); return; } d[key] = v; d.moved = key === 'k' ? v !== r.d : v > 0; sound(dv > 0 ? 'pop' : 'tick'); if (say) say(v); }; };
        // where things stand
        var H = 56, base = 92, LX = r.wrap ? 30 : 30, RX = 70, W = 19;

        if (kind === 'pour') {
          X.key('less', '−', 26, 34, false, 'Let one part out', steps('n', 0, r.d2, -1), 7, 107); X.key('more', '+ Pour', 70, 44, true, 'Pour one part in', steps('n', 0, r.d2, 1), 5, 107);
          if (r.flat) K.touch(st, { x: 8, y: 66, w: 84, h: 24, z: 8, dir: 'h', on: live, at: function () { return [14 + 72 * d.n / r.d2, 77]; }, value: function () { return d.n; }, want: function (px) { return Math.max(0, Math.min(r.d2, Math.round((px - 14) / 72 * r.d2))); }, inc: 'more', dec: 'less' });
          else K.touch(st, { x: RX - 14, y: 28, w: 28, h: 70, z: 8, dir: 'v', on: live, at: function () { return shown ? null : [RX, base - H * d.n / r.d2]; }, value: function () { return d.n; }, want: function (px, py) { return Math.max(0, Math.min(r.d2, Math.round((base - py) / H * r.d2))); }, inc: 'more', dec: 'less' });
        }
        // glasses in a row: whole and set
        var gx = function (i, n) { return 50 + (i - (n - 1) / 2) * 22.500; }, GH = 38, GB = 93;
        if (kind === 'whole') { X.key('less', '−', 26, 34, false, 'Take one pour back', steps('n', 0, r.cap, -1), 7, 107); X.key('more', '+ Pour', 70, 44, true, 'Pour one more', steps('n', 0, r.cap, 1, function (v) { var i = Math.ceil(v / r.d) - 1, x = gx(i, r.seats); splash(x, GB - GH * ((v - 1) % r.d + 1) / r.d, 8); if (v % r.d === 0) { sound('ding'); fx.boom(st, 'ring', x, GB - GH / 2, { colors: ['#ffffff'], size: 1.1 }); } }), 5, 107); K.touch(st, { x: 6, y: 48, w: 88, h: 48, z: 8, on: live, tap: function () { return 'more'; }, scrub: { y: ['less', 'more'] }, per: 8 }); }
        if (kind === 'set') { X.key('less', '− Glass', 27, 40, false, 'Take a glass away', steps('n', 0, 4, -1), 4.8, 107); X.key('more', '+ Glass', 73, 40, true, 'Put out one more glass', steps('n', 0, 4, 1), 4.8, 107); K.touch(st, { x: 6, y: 58, w: 88, h: 38, z: 8, on: live, tap: function () { return 'more'; }, scrub: { x: ['less', 'more'] }, per: 14 }); }
        if (kind === 'rank') {
          var RB = 101, RH = 56, N = r.list.length, slot = function (i) { return 50 + (i - (N - 1) / 2) * (N > 3 ? 23 : 28); }, at = function (x) { return Math.max(0, Math.min(N - 1, Math.round((x - 50) / (N > 3 ? 23 : 28) + (N - 1) / 2))); };
          d.order.forEach(function (q, i) { K.hot(X, 't' + i, slot(i), 71, N > 3 ? 20 : 24, 62, 'Tube in place ' + (i + 1), function () { touched(); if (sel == null) { sel = i; sound('tick'); return; } if (sel !== i) { var o = d.order.slice(), t = o[sel]; o[sel] = o[i]; o[i] = t; d.order = o; d.moved = true; sound('pop'); } sel = null; }); });
          hands(4, 30, 92, 74, function (o) { if (o.i == null) o.i = at(o.x0); var j = at(o.x); if (j !== o.j) { o.j = j; if (o.far) sound('tick'); } }, function (o) { if (!o.far) { press('t' + o.i); return; } sel = null; touched(); if (o.j !== o.i) { var l = d.order.slice(), t = l.splice(o.i, 1)[0]; l.splice(o.j, 0, t); d.order = l; d.moved = true; sound('pop'); } });
        }
        if (kind === 'beat') { X.key('less', 'Fewer cuts', 27, 44, false, 'One cut less', steps('k', 2, 10, -1), 4.6, 107); X.key('more', 'More cuts', 73, 44, false, 'One cut more', steps('k', 2, 10, 1), 4.6, 107); K.touch(st, { x: RX - 16, y: 28, w: 32, h: 70, z: 8, on: live, scrub: { y: ['less', 'more'] }, per: 7, tap: function (px, py) { return py < 62 ? 'more' : 'less'; } }); }
        if (kind === 'crate') {
          var put = function (list) { return function () { touched(); if (d.list.length + list.length > (r.packs + 1) * r.d) { sound('no'); X.say('The crate is full!'); return; } d.list = d.list.concat(list); d.moved = true; sound('pop'); if (list.length > 1) fx.shake(st, 0.4); if (guide() && d.list.length % r.d === 0 && d.list.filter(Boolean).length * r.d === d.list.length * r.n) sound('ding'); }; }, pk = []; for (var z = 0; z < r.d; z++) pk.push(z < r.n ? 1 : 0);
          X.key('pack', '', 21, 36, true, 'Add one pack: ' + r.n + ' fruit, ' + (r.d - r.n) + ' plain', put(pk), 4, 107); X.key('fruit', '', 48.5, 15, false, 'Add one fruit bottle', put([1]), 4, 107); X.key('plain', '', 65.5, 15, false, 'Add one plain bottle', put([0]), 4, 107);
          X.key('undo', '↩', 85, 18, false, 'Take the last ones out', function () { touched(); if (!d.list.length) { sound('no'); return; } var cut = d.list.length % r.d === 0 && d.list.slice(-r.d).join() === pk.join() ? r.d : 1; d.list = d.list.slice(0, -cut); d.moved = d.list.length > 0; sound('tick'); }, 6, 107);
          var which = function (x) { return x < 40 ? 'pack' : x < 57 ? 'fruit' : x < 74 ? 'plain' : ''; };
          hands(3, 100.5, 71, 13.5, function (o) { if (!o.id) o.id = which(o.x0); }, function (o) { if (!o.id) return; if (!o.far || o.y < 98) press(o.id); else sound('tick'); }); K.touch(st, { x: 4, y: 28, w: 62, h: 68, z: 8, on: live, tap: function () { return 'pack'; } });
        }
        if (kind === 'cut') {
          var CX = 34, CW = 30, per = H / r.d; for (var q = 0; q < r.d; q++) (function (i) { K.hot(X, 'p' + i, CX, base - (i + 0.5) * per, CW, Math.min(per, 14), 'Part ' + (i + 1), function () { touched(); if (d.cut[i]) { sound('tick'); return; } d.cut = d.cut.map(function (v, j) { return j === i ? 1 : v; }); sound('chop'); fx.boom(st, 'spark', CX, base - (i + 0.5) * per, { n: 10, colors: ['#ffffff', col()] }); if (d.cut.every(Boolean)) { sound('ding'); X.say('Now slide the ribbon to the fizz!'); X.later(3200, function () { X.say(X.askFor()); }); } }); })(q);
          var rib = function (dv) { return function () { touched(); if (!d.cut.every(Boolean)) { sound('no'); X.say('Cut every part first!'); return; } var v = d.n + dv; if (v < 0 || v > r.d2) { sound('no'); return; } d.n = v; d.moved = v > 0; sound('tick'); }; };
          X.key('less', '▼', 27, 30, false, 'Ribbon down one mark', rib(-1), 6, 107); X.key('more', '▲ Ribbon', 70, 44, true, 'Ribbon up one mark', rib(1), 4.8, 107);
          hands(CX - CW / 2 - 6, 30, CW + 12, 66, function (o) { var i = Math.floor((base - o.y) / per); if (i >= 0 && i < r.d && !d.cut[i] && o.far && o.last !== i) { o.last = i; press('p' + i); } }, function (o) { var i = Math.floor((base - o.y0) / per); if (!o.far && i >= 0 && i < r.d) press('p' + i); else if (!o.far) sound('tick'); });
          K.touch(st, { x: 56, y: 28, w: 40, h: 70, z: 8, dir: 'v', on: function () { return live() && d.cut.every(Boolean); }, at: function () { return [62, base - H * d.n / r.d2]; }, value: function () { return d.n; }, want: function (px, py) { return Math.max(0, Math.min(r.d2, Math.round((base - py) / H * r.d2))); }, inc: 'more', dec: 'less' });
        }
        // a poke makes the duck quack
        var at0 = kind === 'pour' && !r.flat && !r.wrap || kind === 'beat' ? [LX, base - H * r.n / r.d - 5] : kind === 'rank' ? [12, 109] : null;
        if (at0) K.hot(X, 'duck', at0[0], at0[1], 14, 11, 'Doctor Quack', function () { sound('toot'); fx.note(st, at0[0] + 8, at0[1] - 5, ['Quack!', 'Science!', 'Bubbles!'][Math.floor(Math.random() * 3)], '#ffffff'); fx.boom(st, 'bubble', at0[0], at0[1], { n: 6 }); });
        X.sk.every(950, function () { beatOn = 1 - beatOn; if (live() && !hold && (kind === 'rank' || kind === 'cut') && (guide() || X.teach) && !X.solo) X.draw(); });

        var paint = function () {
          var s = '', i, won = X.won(), c = col(), g = guide(), see = shown || won, x, shelf = X.memo.done || [];
          shelf.forEach(function (it, j) { if (it) s += bottle(12 + j * 19, 122.6, 0.74, it.c, true); });
          if (X.step() < 2) { var lv = [0.2, 0.45, 0.7, 1][shakes]; s += tube(50, 94, 26, 58, { d: 4, lv: X.step() === 0 ? 0.35 : lv, c: X.step() === 0 ? '#8fd6e6' : c }) + (X.step() === 0 ? '' : D.pic(X.pick(), 50, 94 - 58 * lv - 3, 11, 'class="k-bob"')); V.set(s); return; }
          if (kind === 'pour') {
            var lvR = anim && anim.lv != null ? anim.lv : d.n / r.d2, paper = r.wrap && !see;
            if (r.flat) {
              s += lying(14, 48, 13, 72, { d: r.d, lv: r.n / r.d, c: c }) + lying(14, 77, 13, 72, { d: r.d2, lv: lvR, c: c }) + plate(92.4, 48, r.n, r.d, 4.6, c) + plate(92.4, 77, d.n, r.d2, 4.6, c); [57.6, 87].forEach(function (y) { s += D.numline(14, y, 72, 0, 1, { step: 1 / (y < 70 ? r.d : r.d2), every: y < 70 ? r.d : r.d2, size: 4, color: INK }); }); x = 14 + 72 * r.n / r.d; if (g || see) s += D.line(x, 41, x, 86, '#ffffff', 1.2, 'stroke-dasharray="2 1.6"') + D.line(x, 41, x, 86, INK, 0.4, 'stroke-dasharray="2 1.6"');
            } else {
              s += D.rect(LX - 14, base + 0.6, 28, 3, '#c9764a', 1) + D.rect(RX - 14, base + 0.6, 28, 3, '#c9764a', 1) + tube(LX, base, W, H, { d: r.d, lv: r.n / r.d, c: c, wrap: paper }) + tube(RX, base, W, H, { d: r.d2, lv: lvR, c: c });
              if (paper) s += D.frac(LX, base - H / 2, r.n, r.d, 9, INK); else s += plate(LX - 17.4, base - H / 2, r.n, r.d, 6.2, c); s += plate(RX + 17.4, base - H / 2, d.n, r.d2, 6.2, c);
              // the copper tap over the second tube, and the glass bridge for the duck
              s += D.path('M100 27.500H78q-6 0 -6 3.500', 'none', 'stroke="#c9764a" stroke-width="2.6"') + D.path('M100 26.900H78q-6 0 -6 3.500', 'none', 'stroke="#f3b58a" stroke-width=".7"'); x = base - H * r.n / r.d; if ((g && !paper) || see) s += D.line(LX - W / 2, x, RX + W / 2, x, '#ffffff', 1.3, 'stroke-dasharray="2.2 1.6"') + D.line(LX - W / 2, x, RX + W / 2, x, INK, 0.45, 'stroke-dasharray="2.2 1.6"');
              if (!paper) s += duck ? quack(duck[0], duck[1], 1.05, duck[2]) : '<g class="k-bob">' + quack(won ? RX : LX, x, 1.05, won ? 'yay' : '') + '</g>';
            }
            if (won) s += badge(50, 33, r.n + '/' + r.d + ' = ' + r.ans + '/' + r.d2, 6.4, P.dark(c, 0.35)); else if (g && !paper && !duck) s += r.flat ? badge(x, 63, 'same point?', 3.900, INK) : badge(50, x + 5, 'same?', 3.900, INK);
          }
          if (kind === 'whole' || kind === 'set') {
            var seats = kind === 'whole' ? r.seats : d.n, amt = kind === 'whole' ? d.n : anim ? anim.n : 0; if (kind === 'whole' && (g || X.teach >= 1)) for (i = 0; i < r.w; i++) s += D.rect(gx(i, seats) - 10.400, GB - GH - 5, 20.800, GH + 7, 'rgba(255,255,255,.3)', 3, 'stroke="#ffffff" stroke-width=".7" stroke-dasharray="2 1.6"');
            for (i = 0; i < seats; i++) { var part = Math.max(0, Math.min(1, amt / r.d - i)); s += tube(gx(i, seats), GB, 17.500, GH, { d: r.d, lv: part, c: c }); if (part >= 0.999) s += D.rect(gx(i, seats) - 9.400, GB - GH / 2 - 4, 18.800, 8, P.dark(c, 0.35), 2.400) + K.txt(gx(i, seats), GB - GH / 2 + 1.500, '1 whole', 4.300, '#ffffff'); }
            if (kind === 'whole') s += plate(50, 36.500, d.n, r.d, 6.600, c) + (won ? badge(74, 36.500, '= ' + r.w, 6.6, P.dark(c, 0.35)) : '');
            else { var rest = r.n - amt; s += tube(50, 48, 34, 17, { d: 1, lv: 0.9 * rest / r.n, c: c }) + D.path('M67 34q8 0 8 9', 'none', 'stroke="#c9764a" stroke-width="2.400"') + plate(50, 38.600, r.n, r.d, 5.400, c); if (!d.n && !anim) s += D.rect(36, GB - 32, 28, 30, 'rgba(255,255,255,.3)', 3, 'stroke="#ffffff" stroke-width=".8" stroke-dasharray="2 1.6"') + K.txt(50, GB - 13, '?', 12, INK); if (won) s += badge(86, 38, '= ' + r.ans, 6, P.dark(c, 0.35)); }
          }
          if (kind === 'rank') {
            var TW = N > 3 ? 15.5 : 18, open = see ? (anim ? anim.k : 1) : 0, order = d.order.slice(), ghost = null; if (hold && hold.far && hold.i != null) { ghost = order.splice(hold.i, 1)[0]; order.splice(hold.j, 0, -1); }
            s += D.rect(4, RB + 0.6, 92, 3, '#c9764a', 1) + (open ? '' : D.arrow(26, 32.500, 72, 32.500, '#ffffff', 2) + D.arrow(26, 32.500, 72, 32.500, INK, 0.9) + badge(14, 32.500, 'low', 4.6, P.dark(c, 0.35)) + badge(86, 32.500, 'high', 4.6, P.dark(c, 0.35)));
            var one = function (id, px, py, up) { var f = r.list[id], v = f[0] / f[1], o = tube(px, py, TW, RH, { d: f[1], lv: v * open, c: c, wrap: open === 0 }); return o + (open ? plate(px, py - RH - 10, f[0], f[1], 5.2, c) : D.frac(px, py - RH / 2, f[0], f[1], N > 3 ? 8.4 : 9.6, INK)) + (up ? D.rect(px - TW / 2 - 1.6, py - RH - 4, TW + 3.2, RH + 5, 'none', 3, 'stroke="#ffb02e" stroke-width="1.4"') : ''); };
            order.forEach(function (id, j) { if (id < 0) { s += D.rect(slot(j) - TW / 2, RB - RH, TW, RH, 'rgba(255,255,255,.35)', 2.4, 'stroke="#ffffff" stroke-width=".9" stroke-dasharray="2.2 1.6"'); return; } s += one(id, slot(j), RB, sel === j); }); if (ghost != null) s += one(ghost, hold.x, Math.min(RB - 3, hold.y + RH / 2), true); if (g && !see && !ghost) d.order.forEach(function (id, j) { var f = r.list[id]; for (i = 1; i < f[1]; i++) s += D.line(slot(j) + TW / 2 + 1.4, RB - RH * i / f[1], slot(j) + TW / 2 + 3.4, RB - RH * i / f[1], INK, 0.5); s += D.rect(slot(j) + TW / 2 + 1.6, RB - RH * f[0] / f[1], 1.6, RH * f[0] / f[1], c, 0.6); });
            if (duck) s += quack(duck[0], duck[1], N > 3 ? 0.9 : 1, won ? 'yay' : duck[2]); else if (!see) s += '<g class="k-bob">' + quack(12, 113.500, 1.15, '') + '</g>' + D.oval(12, 114.300, 9, 1.300, 'rgba(120,90,60,.25)');
          }
          if (kind === 'beat') {
            var full = g || see || X.teach >= 1; s += D.rect(LX - 14, base + 0.6, 28, 3, '#c9764a', 1) + D.rect(RX - 14, base + 0.6, 28, 3, '#c9764a', 1) + tube(LX, base, W, H, { d: r.d, lv: r.n / r.d, c: c }) + tube(RX, base, W, H, { d: d.k, lv: (full ? 1 : 0) * r.n / d.k, c: c }) + plate(LX - 17.4, base - H / 2, r.n, r.d, 6.2, c) + plate(RX + 17.4, base - H / 2, r.n, d.k, 6.2, c);
            if (!full) for (i = 0; i < r.n; i++) s += D.rect(RX - W / 2 + 1, base - H * (i + 1) / d.k + 0.8, W - 2, H / d.k - 1.6, c, 0.8, 'opacity=".22"'); x = base - H * r.n / r.d; s += D.line(LX - W / 2, x, RX + W / 2, x, '#ffffff', 1.3, 'stroke-dasharray="2.2 1.6"') + D.line(LX - W / 2, x, RX + W / 2, x, INK, 0.45, 'stroke-dasharray="2.2 1.6"') + (see ? '' : D.pic('✂', RX + W / 2 + 6, base - H / d.k, 9, 'class="k-bob"')) + '<g ' + (duck ? '' : 'class="k-bob"') + '>' + quack(duck ? duck[0] : won ? RX : LX, duck ? duck[1] : won ? base - H * r.n / d.k : x, 1.05, duck ? duck[2] : won ? 'yay' : '') + '</g>';
          }
          if (kind === 'crate') {
            var rows = r.packs + 1, per2 = r.d, cw = 58 / per2, ch = Math.min(17, 62 / rows), bs = Math.min(1.25, ch / 13.6, cw / 8), ones = d.list.filter(Boolean).length, tot = d.list.length, y0 = 95, sh = anim ? Math.sin(anim.k * 25) * (1 - anim.k) * 2 : 0;
            var cg = P.grad(['#e2ad76', '#b9773f']); s += cg.def + '<g transform="translate(' + sh.toFixed(2) + ' 0)">' + D.rect(4, 30, 63, 67, '#8a5a34', 2) + D.rect(6, 32, 59, 63, '#f6e3c6', 1.2); for (i = 1; i < rows; i++) s += D.rect(6, y0 - i * ch - 0.6, 59, 1.2, cg.url);
            for (i = 0; i < rows * per2; i++) { x = 6.5 + (i % per2 + 0.5) * cw; var by = y0 - Math.floor(i / per2) * ch - 0.8; if (i < tot) s += bottle(x, by, bs, d.list[i] ? c : '#a9cfe0', !!d.list[i], i === tot - 1 && !see ? 'class="k-pop"' : ''); else if (r.of && i < r.of) s += D.oval(x, by - 0.6, 3 * bs, 1.1 * bs, 'rgba(120,80,40,.24)'); }
            s += D.rect(4, 30, 63, 67, 'none', 2, 'stroke="' + '#8a5a34' + '" stroke-width="2"') + '</g>';
            // the taste tube: how much of the crate is fruit. The line is the recipe
            s += tube(82, 88, 17, 44, { d: 1, lv: tot && (g || see || X.teach) ? ones / tot : 0, c: c }) + D.line(71, 88 - 44 * r.n / r.d, 93, 88 - 44 * r.n / r.d, INK, 0.9) + D.poly([[70.500, 88 - 44 * r.n / r.d - 1.600], [70.500, 88 - 44 * r.n / r.d + 1.600], [73, 88 - 44 * r.n / r.d]], INK) + plate(90, 34, r.of ? (see || g ? ones : '?') : ones, r.of ? tot : (see || g ? tot : '?'), 4.6, c) + K.txt(84.500, 33, 'fruit', 3.900, INK, 'end') + K.txt(84.500, 39.200, 'all', 3.900, INK, 'end') + K.txt(82, 94, r.n + '/' + r.d + ' fruit', 3.9, INK);
            if (won) s += badge(35.5, 27.4, r.n + '/' + r.d + ' = ' + r.ones + '/' + r.total, 5.4, P.dark(c, 0.35));
          }
          if (kind === 'cut') {
            var cuts = [], all = d.cut.every(Boolean), fog = all && !g && !see && X.teach < 2, jj; for (i = 0; i < r.d; i++) { if (i) cuts.push(i / r.d); if (d.cut[i]) for (jj = 1; jj < r.by; jj++) cuts.push((i + jj / r.by) / r.d); }
            s += D.rect(CX - 20, base + 0.6, 40, 3, '#c9764a', 1) + tube(CX, base, CW, H, { cuts: cuts, lv: r.n / r.d, c: c }); for (i = 1; i < r.d; i++) s += D.line(CX - CW / 2 - 2.4, base - H * i / r.d, CX - CW / 2, base - H * i / r.d, INK, 0.9);
            if (fog) { s += '<g opacity=".97">' + D.rect(CX - CW / 2 - 0.4, base - H - 1.4, CW + 0.8, H + 1.6, '#eef5f6', 2); for (i = 0; i < 12; i++) s += D.circ(CX - 11 + (i * 29) % 23, base - 5 - (i * 17) % 48, 5, '#ffffff', 'opacity=".6"'); s += '</g>'; cuts.forEach(function (m) { s += D.line(CX - CW / 2 + 0.6, base - H * m, CX + CW / 2 - 0.6, base - H * m, '#9db7be', 0.7); }); s += K.txt(CX, 97.600, '', 1); }
            if (!all) for (i = 0; i < r.d; i++) if (!d.cut[i]) for (jj = 1; jj < r.by; jj++) s += D.line(CX - CW / 2, base - H * (i + jj / r.by) / r.d, CX + CW / 2, base - H * (i + jj / r.by) / r.d, INK, 0.5, 'stroke-dasharray="1.4 1.4" opacity=".7"'); if (!all) s += D.pic('✂', CX + CW / 2 + 5, base - H * (d.cut.indexOf(0) + 0.5) / r.d, 9, 'class="k-bob"');
            var yR = base - H * d.n / r.d2; if (all) s += D.rect(CX - CW / 2 - 3, yR - 0.9, 47, 1.8, '#e8467c', 0.6) + D.poly([[CX - CW / 2 - 3, yR - 0.9], [CX - CW / 2 - 7, yR - 2.6], [CX - CW / 2 - 5.6, yR], [CX - CW / 2 - 7, yR + 2.6], [CX - CW / 2 - 3, yR + 0.9]], '#c22d62');
            s += K.txt(82, 33, 'before', 4.200, INK) + plate(82, 44.500, r.n, r.d, 6.4, c) + D.arrow(82, 55.500, 82, 61, INK, 0.9) + K.txt(82, 67, 'now', 4.200, INK) + plate(82, 78.500, all ? d.n : '?', r.d2, 6.4, '#e8467c'); if (won) s += badge(CX, 29.500, 'same fizz!', 4.6, P.dark(c, 0.35));
          }
          if (kind === 'crate') { // faces of the keys, drawn over them by a second view
            var ks = ''; for (i = 0; i < r.d; i++) ks += bottle(21 + (i - (r.d - 1) / 2) * Math.min(7, 30 / r.d), 112, Math.min(0.82, 4.4 / r.d + 0.1), i < r.n ? c : '#a9cfe0', i < r.n); ks += bottle(48.5, 112, 0.82, c, true) + bottle(65.5, 112, 0.82, '#a9cfe0', false); if (hold && hold.far && hold.id) { if (hold.id === 'pack') for (i = 0; i < r.d; i++) ks += bottle(hold.x + (i - (r.d - 1) / 2) * 7, hold.y + 5, 1, i < r.n ? c : '#a9cfe0', i < r.n); else ks += bottle(hold.x, hold.y + 5, 1.1, hold.id === 'fruit' ? c : '#a9cfe0', hold.id === 'fruit'); } V2.set(ks);
          } else if (V2) V2.set('');
          V.set(s);
        }, V2 = kind === 'crate' ? K.view(X, 0, 24, 100, 100, 11) : null;
        var swim = function (path, ms, then) { play(ms, function (q) { var t = q * (path.length - 1), i = Math.min(path.length - 2, Math.floor(t)), f = t - i; duck = [path[i][0] + (path[i + 1][0] - path[i][0]) * f, path[i][1] + (path[i + 1][1] - path[i][1]) * f - (path.hop ? Math.sin(f * Math.PI) * 7 : 0), X.won() ? 'yay' : i > 0 && !path.hop ? 'oh' : path[i + 1][1] > path[i][1] + 1 ? 'oh' : '']; }, then); };
        return {
          draw: paint,
          point: function () {
            var g = guide(); if (hold || !(g || X.teach) || X.solo || (!g && d.moved)) return null;
            if (kind === 'pour' || kind === 'whole' || kind === 'set') return d.n < r.ans ? [74, 114] : d.n > r.ans ? [30, 114] : null;
            if (kind === 'beat') return d.k >= r.d ? [30, 114] : null;
            if (kind === 'rank') { if (shown) return null; var i, to = -1; for (i = 0; i < d.order.length; i++) if (d.order[i] !== r.order[i]) { to = i; break; } if (to < 0) return null; var from = d.order.indexOf(r.order[to]); return [slot(sel != null ? (sel === from ? to : from) : beatOn ? to : from) + 2, 84]; }
            if (kind === 'crate') { var ones = d.list.filter(Boolean).length, ok = ones * r.d === d.list.length * r.n && d.list.length % r.d === 0; return d.list.length > r.total || !ok ? [87, 114] : d.list.length < r.total ? [24, 114] : null; }
            var nxt = d.cut.indexOf(0); if (nxt >= 0) return [CX + (beatOn ? 8 : -4), base - (nxt + 0.5) * per + 3]; return d.n < r.ans ? [74, 114] : d.n > r.ans ? [30, 114] : null;
          },
          miss: function () {
            shown = true; var back = function (ms) { X.later(ms || 4400, function () { shown = false; duck = null; anim = null; X.say(X.askFor()); }); }, y1, y2;
            if (kind === 'pour' && !r.flat) { y1 = base - H * r.n / r.d; y2 = base - H * d.n / r.d2; if (d.n < r.ans) { X.say('Splash! The other fizz is lower.'); swim([[LX, y1], [50, y1], [60, y1], [RX, y2]], 1100, function () { splash(RX, y2, 26); sound('no'); }); } else { X.say('Bonk! The other fizz is too high.'); swim([[LX, y1], [50, y1], [57, y1], [51, y1]], 1000, function () { fx.shake(st, 1); sound('no'); }); } back(); return; }
            if (kind === 'pour') { X.say('They do not end at the same point.'); fx.shake(st, 0.8); back(); return; }
            if (kind === 'whole') { X.say(d.n < r.ans ? 'Not full yet. Count the ' + (WORD[r.d] || 'parts') + ' in one glass.' : 'Too much! One glass more than we need.'); fx.shake(st, 0.8); splash(50, 50, 14); back(); return; }
            if (kind === 'set') { X.say(d.n < r.ans ? 'Splash! It needs more glasses.' : 'Some glasses are still empty!'); play(1200, function (q) { anim = { n: Math.min(r.n, d.n * r.d) * q }; }, function () { if (d.n < r.ans) { splash(50, 70, 46); fx.shake(st, 1.2); } else sound('no'); }); X.later(5200, function () { shown = false; anim = null; X.say(X.askFor()); }); return; }
            if (kind === 'rank') { X.say('Whoops! The duck needs steps that go up.'); var tops = d.order.map(function (id, j) { var f = r.list[id]; return [slot(j), RB - RH * f[0] / f[1]]; }); tops.hop = true; play(600, function (q) { anim = { k: q }; }, function () { anim = null; swim(tops, 1500, function () { splash(tops[tops.length - 1][0], tops[tops.length - 1][1], 20); sound('no'); }); }); X.later(6200, function () { shown = false; duck = null; X.say(X.askFor()); }); return; }
            if (kind === 'beat') { X.say(d.k === r.d ? 'Just the same height. Change the cuts!' : 'Lower! More cuts make smaller parts.'); y1 = base - H * r.n / r.d; y2 = base - H * r.n / d.k; swim([[LX, y1], [50, y1], [60, y1], [RX, y2]], 1100, function () { splash(RX, y2, 24); sound('no'); }); back(); return; }
            if (kind === 'crate') { var ones = d.list.filter(Boolean).length; X.say(ones * r.d === d.list.length * r.n ? (d.list.length < r.total ? 'Good mix! It needs more bottles.' : 'Good mix, but that is too many bottles.') : ones * r.d > d.list.length * r.n ? 'Too fruity! Look, the mix went up.' : 'Too plain! Look, the mix went down.'); play(700, function (q) { anim = { k: q }; }, function () { anim = null; sound('no'); }); X.later(4600, function () { shown = false; X.say(X.askFor()); }); return; }
            X.say(d.n > r.ans ? 'Look! The fizz did not go up at all.' : 'Look! The fizz did not go down at all.'); fx.shake(st, 0.7); back();
          },
          win: function () {
            shown = true; hold = null; sel = null; var c = col(), cs = [c, P.light(c, 0.5), '#ffffff', '#ffe08a'], done = (X.memo.done || []).slice(), y1; while (done.length <= X.index) done.push(null); done[X.index] = { c: c }; X.memo.done = done;
            var party = function () { fx.boom(st, 'bubble', 50, 90, { n: 20 }); fx.boom(st, 'splash', 50, 50, { n: 30, colors: cs }); fx.boom(st, 'star', 50, 58, { n: 16, colors: cs }); sound('ding'); if (X.index === X.total - 1) fx.finale(X, cs); };
            X.say({ pour: r.flat ? 'The same point! Cheers!' : 'The duck swims straight across!', whole: 'Pop! Full to the top!', set: 'Not a drop left over!', rank: 'Hop, hop, hop! Up the stairs!', beat: 'Up goes the duck!', crate: 'Mmm! It tastes just the same.', cut: 'The fizz never moved!' }[kind]);
            if (kind === 'pour' && !r.flat) { y1 = base - H * r.n / r.d; swim([[LX, y1], [RX, y1]], 1000, function () { duck = null; paint(); party(); }); }
            else if (kind === 'beat') { y1 = base - H * r.n / r.d; var y3 = base - H * r.n / d.k, pth = [[LX, y1], [RX, y3]]; pth.hop = true; swim(pth, 800, function () { duck = null; paint(); party(); }); }
            else if (kind === 'set') play(1300, function (q) { anim = { n: r.n * q }; }, party); else if (kind === 'rank') { var tops = d.order.map(function (id, j) { var f = r.list[id]; return [slot(j), RB - RH * f[0] / f[1]]; }); tops.hop = true; play(600, function (q) { anim = { k: q }; }, function () { anim = null; swim(tops, 1300, party); }); }
            else if (kind === 'crate') play(600, function (q) { anim = { k: q }; }, function () { anim = null; paint(); party(); }); else party();
          }
        };
      }
    });
  });
})();
