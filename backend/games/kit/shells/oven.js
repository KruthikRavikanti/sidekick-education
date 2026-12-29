/* Sidekick game shell: oven. Bakery Oven: a brick oven, a sleepy dough and somebody who gets a ride. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   "How far from this to that", made with the hands. Too little and raw dough crawls out of the oven, too much and a brick lands on the floor.

   kind 'time' (the default). Dough goes in at one time, a customer comes at another. The child turns the long hand of the bakery clock, and
     Muffin the cat hangs on the end of it. Every 5 minutes lays one more piece of ribbon round the clock (a new color after each full hour).
     With help the egg timer counts along and the dough rises under the finger. Later the egg waits: turn the hand, count, wind the egg yourself.
       Round keys: in 'h:mm', out 'h:mm' (on a five, up to 115 minutes apart), trap (minutes; default: the times taken away like plain numbers).
   kind 'number'. The oven is hot, the recipe wants it hotter. Heat is wood: a log is 100, a stick is 10, a twig is 1. The wood for the whole recipe
     lies there. What the oven has already is fed to Chip the beaver, and what is left goes in the fire. Not enough twigs? Saw a stick into ten.
       Round keys: from, to (whole numbers under 1000), trap (what is left in the known slip; default: the smaller digit from the larger in every place).

   Round keys: also teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, kind, play (false: no warm-up), max, friends (six emoji: who comes for bread), rounds (3 to 6),
               words { a, b, unit, low, high }: the names of the two numbers, the unit, and what too little and too much are called.
   The last round is the solo bake and may be { alt: [...] }. */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, sound = K.sound, str = K.str, hm = K.hm, toMin = K.toMin, RAD = Math.PI / 180;
  var INK = '#3b2415', RIB = ['#ff8a1f', '#e0407f', '#7a55d8'], TEAL = '#1f8f86', NUM = false;
  var f2 = function (v) { return Math.round(v * 100) / 100; }, lim = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, ease = function (k) { return k * k * (3 - 2 * k); };

  /* ---------------------------------------------------------------- the bakery: everything that never moves */
  var bricks = function (x0, y0, x1, y1, inside) { var s = '', y, x, i = 0, r = 7; for (y = y0; y < y1; y += 4.4, i++) for (x = x0 - (i % 2 ? 4.2 : 0); x < x1; x += 8.4) { r = (r * 73 + 41) % 101; if (!inside(x + 4, y + 2)) continue; s += D.rect(x + 0.35, y + 0.35, 7.7, 3.7, ['#cf6a4c', '#c45a3f', '#d97b58', '#b94f38'][r % 4], 0.8); } return s; };
  // the oven stands on (x, y), w wide and h tall, with a round mouth
  var ovenArt = function (x, y, w, h, m) {
    var body = 'M' + (x - w / 2) + ' ' + y + 'V' + (y - h * 0.55) + 'Q' + (x - w / 2) + ' ' + (y - h) + ' ' + x + ' ' + (y - h) + 'T' + (x + w / 2) + ' ' + (y - h * 0.55) + 'V' + y + 'z', g = P.grad(['#a8432f', '#8f3626']), id = 'ov' + Math.round(x * 10);
    var arch = function (k) { var a = m.w / 2 + k; return 'M' + (m.x - a) + ' ' + m.y + 'V' + (m.y - m.h * 0.45) + 'Q' + (m.x - a) + ' ' + (m.y - m.h - k) + ' ' + m.x + ' ' + (m.y - m.h - k) + 'T' + (m.x + a) + ' ' + (m.y - m.h * 0.45) + 'V' + m.y + 'z'; };
    return g.def + D.oval(x, y + 0.4, w * 0.55, 1.8, 'rgba(40,20,10,.25)') + D.path(body, g.url) + '<clipPath id="' + id + '"><path d="' + body + '"/></clipPath><g clip-path="url(#' + id + ')">' + bricks(x - w / 2, y - h, x + w / 2, y, function () { return true; }) + D.path(body, 'none', 'stroke="rgba(60,20,10,.35)" stroke-width="3"') + '</g>'
      + D.path(arch(3.4), '#f3d6b2', 'stroke="#c99a6c" stroke-width=".5"') + D.path(arch(0), '#2a1512') + D.rect(m.x - m.w / 2 - 5, m.y - 0.6, m.w + 10, 3.4, '#f3d6b2', 1.2, 'stroke="#c99a6c" stroke-width=".5"');
  };
  K.look('oven', { world: 'wall:#cfeae0:none|none|0||bell|5', host: '🧑‍🍳', fx: 'bell', art: function (p) {
    var t = p.top, H = p.T, g = P.grad(['#d9f0e6', '#b4dcd0']), s = g.def + D.rect(0, 0, 100, H, g.url), i, x, y;
    for (i = 0; i < 13; i++) s += D.rect(i * 8 + 1.2, 0, 3.2, H, '#ffffff', 0, 'opacity=".16"');
    s += D.path('M20 0q1 7 0 11M50 0q-1 6 0 9M80 0q1 7 0 11', 'none', 'stroke="#8a6a4a" stroke-width=".7"') + [[20, 13], [50, 11], [80, 13]].map(function (q) { return D.oval(q[0], q[1], 5, 1.3, '#a9713f') + D.path('M' + (q[0] - 5) + ' ' + q[1] + 'q5 8 10 0z', '#c98a4b') + D.path('M' + (q[0] - 3.2) + ' ' + (q[1] - 0.4) + 'l2.4 -6M' + (q[0] - 0.4) + ' ' + (q[1] - 0.4) + 'l.6 -7M' + (q[0] + 2.4) + ' ' + (q[1] - 0.4) + 'l-.6 -5', 'none', 'stroke="#e8a243" stroke-width="2.2"'); }).join('');
    if (H < 110) return s;
    if (NUM) { // the yard side: a floor full of wood
      g = P.grad(['#e9c795', '#cf9f63']); s += D.rect(0, t + 73, 100, 60, g.url) + g.def; for (y = t + 82; y < H; y += 9) s += D.line(0, y, 100, y, '#a97a45', 0.4, 'opacity=".45"'); s += D.rect(0, t + 72.2, 100, 1.6, '#8a5f37');
      return s + ovenArt(23, t + 74, 44, 46, { x: 23, y: t + 68, w: 27, h: 25 });
    }
    // white tiles low on the wall, a wooden counter for the egg
    for (y = t + 78, i = 0; y < H; y += 6, i++) for (x = (i % 2 ? -5 : 0); x < 100; x += 10) s += D.rect(x + 0.4, y + 0.4, 9.2, 5.2, '#f7fbf7', 0.9, 'opacity=".75"');
    // the shop window: a path comes down the hill to the sill
    var sky = P.grad(['#ffd9c0', '#fff0d2']), hill = P.grad(['#a9d98a', '#7cbf6b']); s += sky.def + hill.def + D.rect(62, t + 30, 36, 45, '#8a5a34', 1.6) + D.rect(64, t + 32, 32, 41, sky.url, 0.6) + P.sun(71, t + 41, 3.4, '#ffd97a') + '<clipPath id="ovw"><rect x="64" y="' + (t + 32) + '" width="32" height="41"/></clipPath><g clip-path="url(#ovw)">' + D.oval(68, t + 58, 18, 9, '#c4e6a8') + D.path('M60 ' + (t + 80) + 'V' + (t + 56) + 'Q78 ' + (t + 44) + ' 100 ' + (t + 52) + 'V' + (t + 80) + 'z', hill.url) + P.pine(68, t + 56, 0.5) + P.pine(94.5, t + 55, 0.42) + P.house(90.5, t + 51.6, 0.36, '#fff3dc', '#e4572e') + D.path('M88 ' + (t + 51) + 'Q93 ' + (t + 58) + ' 84 ' + (t + 62) + 'T72 ' + (t + 80) + 'h16Q80 ' + (t + 70) + ' 90 ' + (t + 63) + 'T90 ' + (t + 51) + 'z', '#f6e0b4') + '</g>';
    s += D.rect(0, t + 119, 100, 40, '#b97a48') + D.rect(0, t + 119, 100, 1.4, '#e2ab74');
    return s + ovenArt(29, t + 125, 56, 47, { x: 29, y: t + 114, w: 36, h: 23 });
  } });
  var awning = function () { var i, s = ''; for (i = 0; i < 6; i++) s += D.path('M' + (61.6 + i * 6.13) + ' 26h6.13v6.4q-3.06 3 -6.13 0z', i % 2 ? '#fffaf0' : '#e2553f'); return s + D.rect(61, 25, 38, 1.8, '#8a5a34', 0.8); };

  /* ---------------------------------------------------------------- the dough. p: 0 raw, 1 golden, more is burnt */
  var crust = function (p) { var L = [[0, '#fcefd4'], [0.6, '#f8dea6'], [1, '#e9a344'], [1.2, '#9c5525'], [1.5, '#3d2e2b']], i; for (i = 1; i < L.length; i++) if (p <= L[i][0]) return P.mix(L[i - 1][1], L[i][1], lim((p - L[i - 1][0]) / (L[i][0] - L[i - 1][0]), 0, 1)); return L[4][1]; };
  var loaf = function (x, y, s, p, more, wow) {
    var c = crust(p), h = p < 1 ? 5 + 5.6 * p : 10.6 - Math.min(2, (p - 1) * 4), w = p < 1 ? 7.6 + 1.2 * p : 8.8, g = P.grad([P.light(c, 0.28), c, P.dark(c, 0.16)]), i, eye = p > 1.12 ? '#ffb08a' : '#4a2412', e = '', fy = -h * 0.44;
    var b = g.def + D.oval(0, 0.5, w, 1.1, 'rgba(40,18,8,.28)') + D.path('M' + -w + ' 0Q' + (-w - 1.8) + ' ' + f2(-h * 0.6) + ' ' + f2(-w * 0.7) + ' ' + f2(-h * 0.88) + 'Q0 ' + f2(-h * 1.26) + ' ' + f2(w * 0.7) + ' ' + f2(-h * 0.88) + 'Q' + (w + 1.8) + ' ' + f2(-h * 0.6) + ' ' + w + ' 0Q0 1.300 ' + -w + ' 0z', g.url);
    if (p > 0.5) for (i = -1; i < 2; i++) b += D.path('M' + f2(i * 4.4 - 1.5) + ' ' + f2(-h * 0.97 + Math.abs(i) * 0.7) + 'q1.700 .3 2.900 1.900', 'none', 'stroke="' + (p > 1.12 ? '#6b4a40' : P.light(c, 0.6)) + '" stroke-width=".9"');
    b += D.path('M' + f2(-w * 0.8) + ' ' + f2(-h * 0.55) + 'q.8 -2 2.600 -2.500', 'none', 'stroke="#ffffff" stroke-width=".9" opacity="' + (p > 1.12 ? 0.15 : 0.6) + '"');
    if (wow) e = D.circ(-2.6, fy, 1.5, '#ffffff') + D.circ(2.6, fy, 1.5, '#ffffff') + D.circ(-2.5, fy + 0.1, 0.8, eye) + D.circ(2.7, fy + 0.1, 0.8, eye) + D.oval(0, fy + 2.6, 0.9, 1.1, eye);
    else if (p < 0.9) e = D.path('M-3.700 ' + f2(fy) + 'q1.100 1 2.200 0M1.500 ' + f2(fy) + 'q1.100 1 2.200 0M-.8 ' + f2(fy + 1.9) + 'q.8 .7 1.600 0', 'none', 'stroke="' + eye + '" stroke-width=".7"');
    else if (p <= 1.12) e = D.path('M-3.900 ' + f2(fy + 0.3) + 'q1.200 -2 2.400 0M1.500 ' + f2(fy + 0.3) + 'q1.200 -2 2.400 0', 'none', 'stroke="' + eye + '" stroke-width=".8"') + D.path('M-1.600 ' + f2(fy + 1.3) + 'q1.600 2.600 3.200 0z', '#8a2f22') + D.circ(-4.8, fy + 1.4, 0.9, '#ff8d6b', 'opacity=".7"') + D.circ(4.8, fy + 1.4, 0.9, '#ff8d6b', 'opacity=".7"');
    else e = D.path('M-3.800 ' + f2(fy - 0.9) + 'l2 2m0 -2l-2 2M1.800 ' + f2(fy - 0.9) + 'l2 2m0 -2l-2 2M-2 ' + f2(fy + 2.6) + 'q.7 -1 1.400 0t1.400 0 1.400 0', 'none', 'stroke="' + eye + '" stroke-width=".7"');
    return P.at(x, y, s, b + e, more);
  };
  var flames = function (x, y, w, t, k) { var i, s = '', h; for (i = 0; i < 5; i++) { h = (4.5 + 2.4 * Math.sin(t * 9 + i * 2.1)) * k; var px = x - w / 2 + w * (i + 0.5) / 5; s += D.path('M' + f2(px - 2.4) + ' ' + y + 'q-.6 ' + f2(-h * 0.7) + ' 2.400 ' + f2(-h * 1.5) + 'q3 ' + f2(h * 0.8) + ' 2.400 ' + f2(h * 1.5) + 'z', '#ff7a1f') + D.path('M' + f2(px - 1.2) + ' ' + y + 'q0 ' + f2(-h * 0.4) + ' 1.200 ' + f2(-h * 0.8) + 'q1.300 ' + f2(h * 0.4) + ' 1.200 ' + f2(h * 0.8) + 'z', '#ffd84a'); } return s; };
  // what is in the oven, and what comes out of it. E.out: raw, burnt, gold; E.k: how far that scene has played
  var hearth = function (m, s, p, E, to) {
    var o = E.out, k = E.k, z = P.glow(m.x, m.y - 4, m.w * 0.62, '#ff9a3c', o === 'raw' ? 0.35 : 0.9) + flames(m.x, m.y - 0.4, m.w - 4, E.t, o === 'raw' ? 0.35 : o === 'burnt' ? 1.5 : E.sim != null ? 1.25 : 0.8), i;
    if (!o) return z + loaf(m.x, m.y, s, p);
    if (o === 'raw') { // the dough was still asleep: it pours over the edge like slime
      var L = 8.6 * ease(k), w = 9 * s, c = '#fcefd4', y = m.y; z += loaf(m.x, m.y, s, 0.1, '') + D.path('M' + (m.x - w) + ' ' + (y - 0.6) + 'q' + w + ' -4 ' + w * 2 + ' 0q1.600 ' + f2(L * 0.55) + ' -.6 ' + f2(L * 0.62) + 'q-1.800 .4 -2.400 -1.600q-1.400 0 -1.800 ' + f2(L * 0.5) + 'q-.6 2 -2.800 1.800q-2.400 0 -2.600 -2.400q-1.800 -.6 -2.600 ' + f2(L * 0.35) + 'q-1.200 2.200 -3 .6q-1.600 -2 -1.600 -4.200q-1.600 -.2 -2 1.200q-1.800 1.200 -2.600 -1z', c, 'stroke="#e6cb98" stroke-width=".5"') + (k > 0.4 ? D.path('M' + (m.x - 4) + ' ' + (y + 1.6) + 'q1.200 1 2.400 0M' + (m.x + 1.4) + ' ' + (y + 1.6) + 'q1.200 1 2.400 0M' + (m.x - 1) + ' ' + (y + 3.6) + 'q.9 .8 1.800 0', 'none', 'stroke="#4a2412" stroke-width=".8"') + D.text(m.x + 13, y - 9 - 3 * k, 'z', 5, '#5b7fa3') + D.text(m.x + 17, y - 14 - 3 * k, 'z', 4, '#5b7fa3') : ''); return z; }
    if (o === 'burnt') { // a brick: it drops out and lands with a clonk
      var fall = k < 0.35 ? 0 : Math.min(1, (k - 0.35) / 0.3), yy = m.y + fall * fall * m.drop, tilt = fall ? -9 * fall : 0; z += '<g transform="rotate(' + f2(tilt) + ' ' + m.x + ' ' + f2(yy) + ')">' + loaf(m.x, yy, s * (1 + 0.12 * fall), 1.6) + '</g>'; for (i = 0; i < 3; i++) z += D.path('M' + (m.x - 6 + i * 6) + ' ' + f2(yy - 12 * s) + 'q-2 -2.500 0 -5t0 -5', 'none', 'stroke="#5b5560" stroke-width="1.6" opacity=".55"');
      if (fall === 1) z += D.path('M' + (m.x - 15) + ' ' + (yy - 1) + 'l-4 -2M' + (m.x - 14) + ' ' + (yy - 5) + 'l-3.500 -3.500M' + (m.x + 15) + ' ' + (yy - 1) + 'l4 -2M' + (m.x + 14) + ' ' + (yy - 5) + 'l3.500 -3.500', 'none', 'stroke="' + INK + '" stroke-width="1"') + '<g transform="rotate(-8 ' + (m.x + 9) + ' ' + (yy - 17) + ')">' + D.text(m.x + 9, yy - 16, 'CLONK', 6.5, '#d8443a', 'middle', '#ffffff') + '</g>'; return z; }
    var q = ease(lim((k - 0.15) / 0.6, 0, 1)), gx = m.x + (to[0] - m.x) * q, gy = m.y + (to[1] - m.y) * q - Math.sin(q * Math.PI) * to[2]; E.gold = '<g transform="rotate(' + f2(q < 1 ? q * 360 : 0) + ' ' + f2(gx) + ' ' + f2(gy - 5) + ')">' + loaf(gx, gy, s + (to[3] - s) * q, 1) + '</g>'; return z;
  };

  /* ---------------------------------------------------------------- the clock, the cat who rides on it, the egg */
  var at = function (cx, cy, r, m) { var a = m * 6 * RAD; return [cx + r * Math.sin(a), cy - r * Math.cos(a)]; };
  var ring = function (cx, cy, r, m0, m1, c, w) { if (m1 - m0 < 0.02) return ''; if (m1 - m0 >= 59.5) return D.circ(cx, cy, r, 'none', 'stroke="' + c + '" stroke-width="' + w + '"'); var a = at(cx, cy, r, m0), b = at(cx, cy, r, m1); return D.path('M' + f2(a[0]) + ' ' + f2(a[1]) + 'A' + r + ' ' + r + ' 0 ' + (m1 - m0 > 30 ? 1 : 0) + ' 1 ' + f2(b[0]) + ' ' + f2(b[1]), 'none', 'style="stroke-linecap:butt" stroke="' + c + '" stroke-width="' + w + '"'); };
  // minutes from a to a + n, cut at every full hour: [[from, to, which hour], ...]
  var cuts = function (a, n) { var out = [], s = a, e = a + n, j = 0; while (s < e - 0.01) { var q = Math.min(e, (Math.floor(s / 60 + 1e-6) + 1) * 60); out.push([s, q, j]); s = q; j += 1; } return out; };
  var cat = function (x, y, m, mood, t) {
    var a = ((m % 60) + 60) % 60 * 6, up = a <= 55 || a >= 305, F = '#f28c38', Dk = '#c5601f', W = '#ffe6c8', sad = mood === 'grump', o = '';
    var head = function (hy, wide) { return D.poly([[-2.9, hy - 1.4], [-2.6, hy - 4.6], [-0.4, hy - 2.6]], F) + D.poly([[2.9, hy - 1.4], [2.6, hy - 4.6], [0.4, hy - 2.6]], F) + D.poly([[-2.3, hy - 2.2], [-2.2, hy - 3.7], [-1.1, hy - 2.7]], '#ffb3a0') + D.poly([[2.3, hy - 2.2], [2.2, hy - 3.7], [1.1, hy - 2.7]], '#ffb3a0') + D.oval(0, hy, 3.3, 2.9, F) + D.oval(0, hy + 1.2, 1.9, 1.3, W) + D.path('M-.8 ' + (hy - 2.8) + 'v1.100M.8 ' + (hy - 2.8) + 'v1.100', 'none', 'stroke="' + Dk + '" stroke-width=".6"')
      + (wide ? D.circ(-1.35, hy - 0.4, 1.05, '#ffffff') + D.circ(1.35, hy - 0.4, 1.05, '#ffffff') + D.circ(-1.3, hy - 0.4, 0.45, '#22160f') + D.circ(1.4, hy - 0.4, 0.45, '#22160f') + D.oval(0, hy + 1.6, 0.6, 0.8, '#7a2f2a') : sad ? D.path('M-2.200 ' + (hy - 0.9) + 'l1.500 .7M2.200 ' + (hy - 0.9) + 'l-1.500 .7M-.8 ' + (hy + 1.7) + 'q.8 -.8 1.600 0', 'none', 'stroke="#22160f" stroke-width=".6"') : D.path('M-2.200 ' + (hy - 0.3) + 'q.8 -1.100 1.600 0M.6 ' + (hy - 0.3) + 'q.8 -1.100 1.600 0M-.8 ' + (hy + 1.2) + 'q.4 .7 .8 0q.4 .7 .8 0', 'none', 'stroke="#22160f" stroke-width=".55"')) + D.path('M-2.600 ' + (hy + 1) + 'l-2.200 -.3M2.600 ' + (hy + 1) + 'l2.200 -.3', 'none', 'stroke="#ffffff" stroke-width=".3"'); };
    if (up) { var tilt = (a > 180 ? a - 360 : a) * 0.75; o = D.path('M2.400 -1.400q4.400 .6 4 -3.600', 'none', 'stroke="' + F + '" stroke-width="1.500"') + D.oval(0, -3, 3.3, 3.3, F) + D.oval(0, -2.4, 1.9, 2.3, W) + D.oval(-1.7, -0.3, 1.2, 0.8, F) + D.oval(1.7, -0.3, 1.2, 0.8, F) + head(-7.6, false); return '<g transform="translate(' + f2(x) + ' ' + f2(y) + ') rotate(' + f2(tilt) + ')">' + o + '</g>'; }
    // hanging on: the lower the hand, the longer the cat
    var L = 2.2 + 6.2 * (1 - Math.cos(a * RAD)) / 2, sw = fx.calm ? 0 : Math.sin(t * 5) * 5, y0 = 6.2;
    o = D.path('M.9 ' + f2(y0 + L) + 'q3.600 .8 3 3.800', 'none', 'stroke="' + F + '" stroke-width="1.300"') + D.path('M-1.300 ' + f2(y0 + L - 0.6) + 'l-.5 3.200M1.200 ' + f2(y0 + L - 0.6) + 'l.6 2.800', 'none', 'stroke="' + F + '" stroke-width="1.600"') + D.rect(-2.4, y0 - 1, 4.8, L + 1.8, F, 2.2) + D.rect(-1.3, y0 + 0.4, 2.6, Math.max(1, L - 0.4), W, 1.3) + D.path('M-2.300 ' + f2(y0 + 1.6) + 'h1M2.300 ' + f2(y0 + 1.6) + 'h-1M-2.300 ' + f2(y0 + 3.4) + 'h1M2.300 ' + f2(y0 + 3.4) + 'h-1', 'none', 'stroke="' + Dk + '" stroke-width=".7"')
      + head(4.6, !sad) + D.path('M-1.300 0q-2.200 1.800 -1.900 4.800M1.300 0q2.200 1.800 1.900 4.800', 'none', 'stroke="' + F + '" stroke-width="1.500"') + D.circ(-1.2, 0, 0.95, W) + D.circ(1.2, 0, 0.95, W);
    return '<g transform="translate(' + f2(x) + ' ' + f2(y) + ') rotate(' + f2(sw) + ')">' + o + '</g>';
  };
  var CX = 30, CY = 52.5, CR = 17.6, EX = 79, EY = 99;
  // the bakery clock. t: the time now, a: where it started, n: minutes gone, o: { want, sign, mood }
  var clock = function (a, n, o, t) {
    var g = P.grad(['#b5713c', '#7d4620']), s = g.def + D.circ(CX + 0.5, CY + 1.2, CR + 2, 'rgba(40,20,10,.25)') + D.circ(CX, CY, CR + 2, g.url) + D.circ(CX, CY, CR + 0.2, '#fffaf0'), i, q, r, c = cuts(a, n), m = a + n, l;
    for (i = 0; i < 12; i++) { q = at(CX, CY, CR - 0.6, i * 5); r = at(CX, CY, CR - 4, i * 5); s += D.line(q[0], q[1], r[0], r[1], '#c9b79c', 0.55); }
    if (o.want != null) { q = at(CX, CY, CR + 0.4, o.want); r = at(CX, CY, CR - 4.8, o.want); s += '<g class="k-glow">' + D.line(q[0], q[1], r[0], r[1], '#21a366', 1.9) + '</g>'; }
    c.forEach(function (k) { var R = CR - 1.7 - (k[2] % 3) * 2.5; s += ring(CX, CY, R, k[0], k[1], RIB[k[2] % 3], 2.3); for (l = k[0] + 5; l < k[1] - 0.1; l += 5) { q = at(CX, CY, R - 1.15, l); r = at(CX, CY, R + 1.15, l); s += D.line(q[0], q[1], r[0], r[1], '#fffaf0', 0.5); } });
    for (i = 1; i <= 12; i++) { q = at(CX, CY, 9.5, i * 5); s += K.txt(f2(q[0]), f2(q[1] + 1.45), i, 4.1, INK); }
    q = at(CX, CY, 6.6, m / 12); s += D.line(CX, CY, q[0], q[1], '#d8443a', 1.7); q = at(CX, CY, CR + 1.6, m); s += D.line(CX, CY, q[0], q[1], '#2268c4', 1.15) + D.circ(CX, CY, 1.3, INK) + D.circ(q[0], q[1], 1.2, '#2268c4');
    return s + cat(q[0], q[1], m, o.mood, t);
  };
  // the egg timer. n: minutes on it, col: null or the ribbon's pieces, chick: 0 to 1, how far it has hatched
  var egg = function (n, pieces, chick, sub, glow) {
    var g = P.grad(['#ffffff', '#fdf1df', '#e8cfae'], 'ball'), c = P.grad(['#5bb8d6', '#2f8bb0']), s = D.oval(EX, 121.4, 13, 1.5, 'rgba(40,20,10,.3)') + g.def + c.def, i, q, r, top = -5 * chick, m = 0;
    var EGG = 'M' + (EX - 15) + ' ' + EY + 'q0 -20 15 -20t15 20q0 15.500 -15 15.500t-15 -15.500z', crack = 'M' + (EX - 16) + ' 88l4 -2.400 4 3 4 -3.200 4 3.200 4 -3.200 4 3 4 -2.600 4 2.200';
    if (chick > 0) s += '<g transform="translate(' + EX + ' ' + f2(93 - 11 * chick) + ') scale(.86)">' + D.oval(0, 0, 7.5, 7, '#ffd23f') + D.circ(0, -7.4, 5.6, '#ffdc5c') + D.path('M-1 -12.800q-1 -2.600 .6 -3.200M1 -12.800q.2 -2.600 2 -2.600', 'none', 'stroke="#f7a51c" stroke-width=".8"') + D.circ(-2, -8, 0.8, INK) + D.circ(2, -8, 0.8, INK) + D.poly([[-1.6, -6.4], [1.6, -6.4], [0, -4.2]], '#ff8a1f') + D.poly([[-1, -5.8], [1, -5.8], [0, -5]], '#a83a1f') + D.oval(-7.5, -1, 1.8, 3.6, '#f7bd2b', 'transform="rotate(40 -7.500 -1)"') + D.oval(7.5, -1, 1.8, 3.6, '#f7bd2b', 'transform="rotate(-40 7.500 -1)"') + '</g>';
    s += '<clipPath id="ovb"><path d="' + crack + 'V130H' + (EX - 16) + 'z"/></clipPath><clipPath id="ovt"><path d="' + crack + 'V60H' + (EX - 16) + 'z"/></clipPath>' + '<g clip-path="url(#ovb)">' + D.path(EGG, g.url, 'stroke="#d3b48c" stroke-width=".5"') + '</g>';
    s += '<g transform="translate(' + f2(chick * 13) + ' ' + f2(top) + ') rotate(' + f2(chick * 62) + ' ' + EX + ' 84)"><g clip-path="url(#ovt)">' + D.path(EGG, g.url, 'stroke="#d3b48c" stroke-width=".5"') + D.circ(EX - 5, 83, 1.1, '#e9b48a') + D.circ(EX + 6, 84.6, 0.8, '#e9b48a') + D.circ(EX + 1, 81.2, 0.7, '#e9b48a') + '</g></g>';
    s += D.path('M' + (EX - 9) + ' 111q9 6.500 18 0l-3 9.600q-6 1.600 -12 0z', c.url) + D.oval(EX, 120.4, 7.4, 1.3, '#2f8bb0');
    s += D.circ(EX, EY, 12, '#ffffff', 'stroke="#d3b48c" stroke-width=".6"') + D.circ(EX, EY, 10.2, 'none', 'stroke="#efe3cf" stroke-width="2.600"');
    (pieces || cuts(0, n).map(function (k) { return [k[0], k[1], k[2] ? RIB[2] : TEAL]; })).forEach(function (k) { s += ring(EX, EY, k[3] || 10.2, k[0], k[1], k[2], 2.6); });
    for (i = 0; i < 12; i++) { q = at(EX, EY, 11.5, i * 5); r = at(EX, EY, i % 3 ? 10.4 : 8.9, i * 5); s += D.line(q[0], q[1], r[0], r[1], '#a98d6a', i % 3 ? 0.35 : 0.6); }
    q = at(EX, EY, 10.2, n); s += D.circ(q[0], q[1], 2.1, '#ffffff', 'stroke="' + INK + '" stroke-width=".7"' + (glow ? ' class="k-glow"' : '')) + K.txt(EX, EY + (sub ? 1.4 : 2), n, String(n).length > 2 ? 7.6 : 8.6, INK) + (sub || K.txt(EX, EY + 6, 'minutes', 3, '#7d6248'));
    if (glow) s += '<g class="k-glow">' + D.path('M' + (EX - 9) + ' ' + (EY - 15) + 'A17.500 17.500 0 0 1 ' + (EX + 12.6) + ' ' + (EY - 12.2), 'none', 'stroke="#ff8a1f" stroke-width="1.700"') + D.poly([[EX + 16, EY - 8.6], [EX + 10.6, EY - 10.4], [EX + 14.4, EY - 14.6]], '#ff8a1f') + '</g>';
    return s;
  };
  // who comes for bread: far away on the path (q 0) or right at the sill (q 1)
  var guest = function (e, q, more, bob) { var x = 89 - 9 * q, y = 52 + 24 * q, s = 0.24 + 1.06 * q, c = P.grad(['#5b7fd0', '#3d5cab']); return '<clipPath id="ovg"><rect x="64" y="32" width="32" height="41"/></clipPath><g clip-path="url(#ovg)"><g transform="translate(' + f2(x) + ' ' + f2(y - (bob || 0)) + ') scale(' + f2(s) + ')" ' + (more || '') + '>' + c.def + D.path('M-7.500 1q-.5 -9.500 7.500 -9.500t7.500 9.500z', c.url) + D.line(-2.6, 0, -2.6, 3.6, '#3a2a22', 1.6) + D.line(2.6, 0, 2.6, 3.6, '#3a2a22', 1.6) + D.pic(e, 0, -12.5, 14) + '</g></g>'; };

  /* ---------------------------------------------------------------- Chip the beaver and his wood */
  var beaver = function (x, y, fat, open, sign, sub, E) {
    var c = P.grad(['#a8703f', '#8a5429'], 'ball'), o = c.def + D.oval(0, 0.6, 12 + fat, 1.8, 'rgba(40,20,10,.28)'), i;
    o += '<g transform="rotate(' + f2(Math.sin(E.t * 4) * 4 * (open ? 1 : 0.3)) + ' 9 -3)">' + D.path('M8 -3q8 -13 11 -9.500t-6 12.500q-3 1.500 -5 -3z', '#5d3a1f') + D.path('M11 -5l5 -5M12.500 -3l4.500 -4.500M10.500 -7l5 5.500M13 -9.500l4 4', 'none', 'stroke="#7d5230" stroke-width=".5"') + '</g>';
    o += D.oval(-4.6, -0.6, 3.6, 1.5, '#5d3a1f') + D.oval(4.6, -0.6, 3.6, 1.5, '#5d3a1f') + D.oval(0, -9.6, 9.6 + fat, 9.6, c.url) + D.oval(0, -8.4, 7 + fat, 7.4, '#e3bd8d');
    o += D.circ(-6.4, -28.4, 2.3, '#8a5429') + D.circ(6.4, -28.4, 2.3, '#8a5429') + D.circ(-6.4, -28.2, 1.1, '#e3a98d') + D.circ(6.4, -28.2, 1.1, '#e3a98d') + D.oval(0, -22.8, 9, 7.8, c.url) + D.path('M-7 -16.600q7 4 14 0l-1 3q-6 2.400 -12 0z', '#e2553f') + D.poly([[2, -14.4], [6.6, -10], [1.4, -10.6]], '#c6402c');
    o += D.circ(-3.5, -25, 1.5, '#ffffff') + D.circ(3.5, -25, 1.5, '#ffffff') + D.circ(-3.2, -24.8, 0.8, '#22160f') + D.circ(3.2, -24.8, 0.8, '#22160f') + D.oval(-2.7, -20.2, 3.3, 2.6, '#d9ab78') + D.oval(2.7, -20.2, 3.3, 2.6, '#d9ab78') + D.oval(0, -22.4, 1.9, 1.3, '#2e1b10');
    o += open ? D.oval(0, -17.4, 3.4, 2.8, '#5a1f1a') + D.rect(-1.9, -19.6, 1.8, 2.8, '#fffdf4', 0.4) + D.rect(0.1, -19.6, 1.8, 2.8, '#fffdf4', 0.4) : D.rect(-1.9, -18.6, 1.8, 2.8, '#fffdf4', 0.4, 'stroke="#d3b48c" stroke-width=".2"') + D.rect(0.1, -18.6, 1.8, 2.8, '#fffdf4', 0.4, 'stroke="#d3b48c" stroke-width=".2"');
    if (sign != null) o += D.rect(-9.4, -12.4, 18.8, 9.6, '#fff7e2', 1.4, 'stroke="#8a5a34" stroke-width=".7"') + K.txt(0, sub ? -6.5 : -5.2, sign, sub ? 6 : 7, INK) + (sub ? K.txt(0, -3.7, sub, 2.7, '#8a5a34') : '') + D.oval(-9.6, -7.6, 1.8, 2.2, '#8a5429') + D.oval(9.6, -7.6, 1.8, 2.2, '#8a5429');
    return P.at(x, y, 1.12, o);
  };
  var WHO = ['H', 'T', 'O'], WORTH = [100, 10, 1], NAME = ['log', 'stick', 'twig'], BX = [2, 34.6, 67.2], BW = 30.8;
  var wood = function (k, x, y, s) { // drawn around its middle
    if (k === 0) { var g = P.grad(['#b67a45', '#8f5729', '#6f4220']); return P.at(x, y, s || 1, g.def + D.rect(-4.7, -3, 9.4, 6, g.url, 2.2) + D.path('M-1 -1.800h4M0 1.600h3.500', 'none', 'stroke="#5f3718" stroke-width=".4"') + D.oval(-3.7, 0, 1.6, 3, '#f0cf9c', 'stroke="#8f5729" stroke-width=".4"') + D.oval(-3.7, 0, 0.8, 1.6, 'none', 'stroke="#c99a62" stroke-width=".4"') + D.text(1.4, 1.2, '100', 3.2, '#ffffff', 'middle', '#6f4220')); }
    if (k === 1) return P.at(x, y, s || 1, D.rect(-1.75, -3.7, 3.5, 7.4, '#c08549', 1.3, 'stroke="#8f5729" stroke-width=".45"') + D.rect(-1.2, -2, 0.8, 5, '#d9a469', 0.4) + D.oval(0, -3, 1.5, 0.8, '#f4d9ad', 'stroke="#8f5729" stroke-width=".3"') + D.line(0.7, -0.6, 0.7, 1.8, '#8f5729', 0.35));
    return P.at(x, y, s || 1, D.path('M-.2 3.700Q.6 .5 -.1 -2.900', 'none', 'stroke="#9a6a3a" stroke-width="1.200"') + D.oval(1.3, -2.5, 1.7, 0.95, '#6cc05a', 'transform="rotate(-35 1.300 -2.500)"') + D.oval(-1.35, -0.6, 1.5, 0.8, '#4f9d42', 'transform="rotate(30 -1.350 -.6)"'));
  };
  var LOG = 1.46;   // logs are big as long as six are enough
  var spot = function (k, i) { if (k === 0) return LOG > 1 ? [BX[0] + 8 + (i % 2) * 14.8, 109.6 - Math.floor(i / 2) * 10] : [BX[0] + 5.4 + (i % 3) * 10, 110.8 - Math.floor(i / 3) * 7.4]; return [BX[k] + 3.9 + (i % 5) * 5.75, 110.4 - Math.floor(i / 5) * 8.1]; };

  var run = function (X, E, ms, step, done) { var mine = (E.tok += 1); if (fx.calm) { step(1); if (done) done(); return; } var t0 = null, tick = function (t) { if (mine !== E.tok || !X.stage.el.isConnected) return; if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / ms); step(k); X.paint(); if (k < 1) window.requestAnimationFrame(tick); else if (done) done(); }; window.requestAnimationFrame(tick); };
  // a finger on the picture. o: x, y, w, h, z, down(p), move(p), up(p)
  var pad = function (X, o) {
    var fresh = false, on = false, last = null, el = K.touch(X.stage, { x: o.x, y: o.y, w: o.w, h: o.h, z: o.z || 11, on: function () { return X.started() && !X.won() && (!o.on || o.on()); }, value: function () { return null; }, start: function () { fresh = true; on = true; }, want: function (x, y) { last = [x, y]; if (fresh) { fresh = false; o.down(last); } else if (on) o.move(last); return null; } });
    ['pointerup', 'pointercancel'].forEach(function (t) { el.addEventListener(t, function () { if (!on) return; on = false; if (o.up) o.up(last); }); }); return el;
  };

  /* ---------------------------------------------------------------- the two ways to play */
  var tapN = function (id, n) { var out = []; while (n > 0) { out.push({ tap: id, times: Math.min(20, n) }); n -= 20; } return out; };
  var PALS = ['🐻', '🐰', '🦊', '🐸', '🐼', '🐷'], CALL = { '🐻': 'Bear', '🐰': 'Bunny', '🦊': 'Fox', '🐸': 'Frog', '🐼': 'Panda', '🐷': 'Pig' };
  var digits = function (a, b) { var out = 0, p = 1; while (a > 0 || b > 0) { out += Math.abs(a % 10 - b % 10) * p; a = Math.floor(a / 10); b = Math.floor(b / 10); p *= 10; } return out; };
  var places = function (v) { return [Math.floor(v / 100), Math.floor(v / 10) % 10, v % 10]; }, sum = function (l) { return l[0] * 100 + l[1] * 10 + l[2]; };

  S.shell.add('oven', function (spec) {
    NUM = spec.kind === 'number';
    var W = spec.words || {}, MAX = +(spec.max || (NUM ? 999 : 120)), UNIT = str(W.unit || (NUM ? 'degrees' : 'minutes'));
    var plain = function (a, b) { var n = function (t) { return (Math.floor(t / 60) || 12) * 100 + t % 60; }; return n(b) - n(a); };
    var who = function (G) { return CALL[G.PICKS[G.memo.kind]] || 'Somebody'; };
    // what to do with the wood so that `goal` is left: saw first where there is not enough
    var chores = function (r, goal, bunch) { var l = places(r.b), g = places(goal), out = [], k, saw = function (i) { if (i < 0) return; if (!l[i]) saw(i - 1); l[i] -= 1; l[i + 1] += 10; out.push({ drag: 'saw', to: 'saw' + WHO[i] }); }, n; for (k = 2; k >= 0; k--) { if (l[k] < g[k]) saw(k - 1); n = l[k] - g[k]; l[k] = g[k]; if (bunch) { if (n) out.push({ drag: 'give' + WHO[k], to: 'chip' }); } else while (n-- > 0) out.push({ drag: 'give' + WHO[k], to: 'chip' }); } return out; };
    var time = {
      say: function (G) { return G.teach >= 1 ? 'Turn the long hand until it is time to open the oven.' : 'Turn the long hand. Then wind the egg: how many minutes?'; },
      ask: function (G) { return 'In at ' + hm(G.r.a) + '. ' + who(G) + ' comes at ' + hm(G.r.b) + '. How many minutes?'; },
      win: function (G) { var r = G.r, c = cuts(r.a, r.ans).map(function (q) { return q[1] - q[0]; }); return c.length > 1 ? 'Golden! ' + c[0] + ' minutes to ' + hm(r.a + c[0]) + ', then ' + (r.ans - c[0]) + ' more. That is ' + r.ans + '.' : 'Golden! From ' + hm(r.a) + ' to ' + hm(r.b) + ' is ' + r.ans + ' minutes.'; },
      why: function (G) { var r = G.r, c = cuts(r.a, r.ans).map(function (q) { return q[1] - q[0]; }); return c.length > 1 ? 'Clock times are not plain numbers. ' + c[0] + ' minutes to ' + hm(r.a + c[0]) + ', then ' + (r.ans - c[0]) + ' more.' : 'Count the jumps of five from ' + hm(r.a) + ' to ' + hm(r.b) + '.'; },
      how: function (G) { return ['The dough goes in at ' + hm(G.r.a) + '. Turn the long hand.', { at: 1, say: 'The egg counts the minutes. Stop at ' + hm(G.r.b) + '.' }]; },
      lesson: function (G) { var r = G.r, c = cuts(r.a, r.ans).map(function (q) { return q[1] - q[0]; }), n = Math.ceil(c[0] / 25); return c.length > 1 ? ['First to the full hour. ' + hm(r.a) + ' to ' + hm(r.a + c[0]) + ' is ' + c[0] + '.', { at: n, say: 'Now on to ' + hm(r.b) + '. That is ' + (r.ans - c[0]) + ' more.' }, { at: 99, say: c[0] + ' and ' + (r.ans - c[0]) + ' make ' + r.ans + ' minutes.' }] : ['Every number on the clock is a jump of 5 minutes.', { at: 99, say: 'From ' + hm(r.a) + ' to ' + hm(r.b) + ': ' + r.ans / 5 + ' jumps, ' + r.ans + ' minutes.' }]; },
      steps: function (G, slip) {
        var r = G.r, out = [], m; if (!G.demo) return tapN('more', (slip ? r.trap : r.ans) / 5);
        cuts(r.a, r.ans).forEach(function (q) { m = q[0]; while (m < q[1]) { m = Math.min(q[1], m + 25); var p = at(CX, CY, CR + 1.6, m); out.push({ drag: 'hand', toXY: [f2(p[0]), f2(p[1])] }); } }); return out;
      }
    };
    var heat = {
      say: function (G) { return 'Feed ' + G.r.a + ' to Chip. The oven has that much heat already. ' + (G.teach >= 2 ? 'What is left goes in the fire.' : 'Not enough? Saw a big one into ten.'); },
      ask: function (G) { return 'The recipe needs ' + G.r.b + '. The oven is at ' + G.r.a + '. How much more?'; },
      win: function (G) { return 'Just right! ' + G.r.b + ' − ' + G.r.a + ' = ' + G.r.ans + ' ' + UNIT + '.'; },
      why: function (G) { return 'Not enough to feed Chip? Never swap the numbers. Saw a big one into ten.'; },
      how: null, lesson: null,   // the steps carry their own words
      steps: function (G, slip) {
        var r = G.r, list = chores(r, slip ? r.trap : r.ans, G.demo), a = places(r.a), l = places(r.b), said = { wait: 200, say: 'The oven has ' + r.a + ' already. So Chip eats ' + r.a + '.' }; if (!G.demo) return list;
        return [said].concat(list.map(function (s) { var k, line = ''; if (s.drag === 'saw') { k = WHO.indexOf(s.to.slice(3)); l[k] -= 1; l[k + 1] += 10; line = (l[k + 1] - 10 ? 'Only ' + (l[k + 1] - 10) + ' ' : 'No ') + NAME[k + 1] + (l[k + 1] - 10 === 1 ? '' : 's') + '. Saw a ' + NAME[k] + ': ten more!'; } else { k = WHO.indexOf(s.drag.slice(4)); line = 'Chip gets ' + a[k] + ' ' + NAME[k] + (a[k] === 1 ? '' : 's') + '. ' + (l[k] - a[k]) + ' left.'; } return Object.assign({ say: line }, s); }), list.some(function (s) { return s.drag === 'saw'; }) ? [{ wait: 200, say: r.b + ' − ' + r.a + ' leaves ' + r.ans + ' for the fire.' }] : []);
      }
    };
    var M = NUM ? heat : time;
    return K.build('oven', spec, {
      picks: PALS, pickKey: 'friends', pickLabel: 'This one comes for bread', lines: ['Who comes for bread today?', 'Knead the dough. Tap it 3 times!'], intro: 'Pick who comes for bread. Then knead the dough!', emoji: '🥖', host: '🧑‍🍳', hostLabel: 'The baker', done: 'The bakery is sold out!', last: 'Last bake. You can do it!', askSize: 4.1, cheerAt: [50, 30], finale: 3600, action: 'Bake!',
      read: function (o, name) {
        var a = NUM ? +o.from : toMin(o['in']), b = NUM ? +o.to : toMin(o.out), min = NUM ? 1 : 5, fits = function (v) { return Math.abs(v / min - Math.round(v / min)) < 1e-9; };
        if (a == null || b == null || isNaN(a) || isNaN(b) || !fits(a) || !fits(b)) K.fail('oven', name + ' needs ' + (NUM ? '`from` and `to`, two whole numbers' : '`in` and `out` as times on a five, like "2:50"'));
        var ans = NUM ? b - a : (b - a + 720) % 720, trap = o.trap == null ? (NUM ? digits(a, b) : plain(a, b)) : +o.trap;
        if (!(ans >= 2 * min) || ans > MAX - min || (NUM && (a < 0 || b > 999))) K.fail('oven', name + ' has an answer of ' + ans + ', which cannot be set or is over ' + (MAX - min));
        if (!(trap > 0) || trap > (NUM ? b - 1 : MAX) || !fits(trap) || trap === ans) K.fail('oven', name + ' needs a `trap` that can be made and is not the answer (got ' + trap + ')');
        return { a: a, b: b, ans: ans, trap: trap, kind: NUM ? 'number' : 'time' };
      },
      like: function (r) { return NUM ? 'n' + (places(r.b)[2] < places(r.a)[2] || places(r.b)[1] < places(r.a)[1] ? 1 : 0) : 't'; },
      data: function (G) { return NUM ? { left: places(G.r.b), ate: [] } : { n: 0, h: 0 }; },
      say: M.say, ask: M.ask, win: M.win, why: M.why, how: M.how, lesson: M.lesson, steps: M.steps,
      check: function (r, d) { return (NUM ? sum(d.left) : d.n) === r.ans; }, trap: function (r, d) { return (NUM ? sum(d.left) : d.n) === r.trap; }, ready: function (r, d) { return NUM ? d.ate.length > 0 : d.n > 0; },
      scene: function (X) { return NUM ? woodScene(X, W) : clockScene(X); }
    });
  });

  // what both scenes share: the warm-up, the fire, and how a bake comes out
  var kitchen = function (X, m, s, to) {
    var E = { t: 0, tok: 0, sim: null, out: null, k: 0, taps: 0, squash: 0 }, st = X.stage;
    X.play({ html: '<div style="width:100%;height:100%"></div>', w: 60, h: 46, x: 50, y: 66, label: 'The dough', hand: [62, 74], onTap: function (n) { E.taps = n; fx.boom(st, 'dust', 50, 82, { n: 10, colors: ['#ffffff', '#fff6e2'] }); fx.shake(st, 0.4); run(X, E, 420, function (k) { E.squash = Math.sin(k * Math.PI * 3) * (1 - k); }); } });
    E.knead = function () { var q = E.squash * 0.3, up = X.step() === 1 ? E.taps : 0; return D.rect(-2, 82, 104, 50, '#c98a4b') + D.rect(-2, 82, 104, 2.2, '#edc08c') + D.line(4, 99, 60, 99, '#a86f38', 0.4) + D.line(38, 114, 98, 114, '#a86f38', 0.4) + D.oval(50, 83, 25, 1.6, '#ffffff', 'opacity=".75"') + D.pic(X.pick(), 16, 72, 14, X.step() ? '' : 'opacity="0"') + '<g transform="translate(50 82) scale(' + f2(1 + q) + ' ' + f2(1 - q) + ')">' + loaf(0, 0, 2.5 + up * 0.35, up * 0.2, '', E.squash !== 0) + '</g>'; };
    E.fresh = function () { E.tok += 1; E.sim = null; E.out = null; E.k = 0; E.gold = ''; E.chick = 0; };
    // the bake: time (or heat) runs from 0 to `n`, then the oven opens
    E.bake = function (n, ans, ms, tick, then) {
      E.fresh(); E.sim = 0; var last = -1; run(X, E, ms, function (k) { E.sim = n * ease(k); E.t = k * ms / 1000; var q = Math.floor(k * 12); if (q !== last) { last = q; if (tick) tick(k); } }, function () {
        E.sim = n; E.out = n < ans ? 'raw' : n > ans ? 'burnt' : 'gold'; sound(E.out === 'gold' ? 'yes' : 'ding'); var clonk = false;
        if (E.out === 'burnt') fx.boom(st, 'smoke', m.x, m.y - 14, { n: 22, colors: ['#5b5560', '#7d7682', '#a39ca8'], size: 1.2 }); if (E.out === 'raw') sound('toot');
        run(X, E, E.out === 'gold' ? 1100 : 1400, function (k) { E.k = k; E.t = ms / 1000 + k; if (E.out === 'burnt' && k > 0.65 && !clonk) { clonk = true; sound('chop'); fx.shake(st, 1.5); fx.boom(st, 'dust', m.x, m.y + m.drop, { n: 16 }); } }, function () { if (E.out === 'gold') { fx.boom(st, 'confetti', to[0], to[1] - 8, { n: 40 }); fx.boom(st, 'spark', to[0], to[1] - 6, { n: 16 }); if (X.index === X.total - 1 && !X.demo) fx.finale(X, ['#ffd36b', '#ff8a1f', '#e0407f', '#ffffff']); } X.draw(); });
        then(E.out); X.draw();
      });
    };
    E.done = function (n, ans) { return n < ans ? 0.78 * n / ans : n === ans ? 1 : 1.25 + (n - ans) / ans * 0.6; };
    return E;
  };

  var clockScene = function (X) {
    var r = X.r, d = X.d, st = X.stage, mouth = { x: 29, y: 114, w: 36, drop: 7 }, E = kitchen(X, mouth, 1.5, [72, 73.4, 24, 0.92]), V = K.view(X, 0, 24, 100, 100, 3, true), F = K.view(X, 0, 24, 100, 100, 12, true), acc = 0, mood = '', was = null, linked = function () { return X.teach >= 1 || X.help; };
    F.sprite.el.style.zIndex = 9;
    var put = function (key, v, sum0) { v = lim(v, 0, 115); if (v === d[key]) return false; var up = v > d[key], hour = Math.floor((r.a + v) / 60) !== Math.floor((r.a + d[key]) / 60); d[key] = v; if (linked()) { d.n = d.h = v; } d.moved = d.n > 0; mood = ''; sound(hour && key === 'h' ? 'ding' : up ? 'pop' : 'tick'); if (hour && up && key === 'h' && linked()) X.say('A new hour: ' + hm(Math.floor((r.a + v) / 60) * 60) + '!'); else if (sum0) X.say(sum0); else X.say(X.askFor()); return true; };
    var touchIt = function () { if (E.sim != null || E.out) E.fresh(); X.wave += 1; };
    // turning: the finger goes round, and the hand (or the egg) goes with it
    var dialPad = function (cx, cy, rad, key) {
      var prev = null, ang = function (p) { return Math.hypot(p[0] - cx, p[1] - cy) < 4 ? null : Math.atan2(p[0] - cx, cy - p[1]) / RAD; };
      return { down: function (p) { touchIt(); prev = ang(p); acc = d[key]; if (d.h === 0 && key === 'h') mood = 'look'; X.draw(); }, move: function (p) { var a = ang(p); if (a == null) return; if (prev == null) { prev = a; return; } var q = a - prev; q = ((q + 540) % 360) - 180; prev = a; acc = lim(acc + q / 6, -4, 118); if (acc < -2 && key === 'h' && mood !== 'grump') { mood = 'grump'; sound('no'); X.say('Muffin says: time only goes forward!'); X.draw(); } if (put(key, Math.round(acc / 5) * 5, key === 'h' && !linked() ? 'Count the minutes. Then wind the egg!' : '')) { X.draw(); st.changed(); } }, up: function () { acc = d[key]; } };
    };
    var A = dialPad(CX, CY, CR, 'h'), B = dialPad(EX, EY, 12, 'n');
    pad(X, { x: CX - 27, y: 26, w: 54, h: 57, down: A.down, move: A.move, up: A.up }); pad(X, { x: EX - 16, y: 83, w: 32, h: 27, down: B.down, move: B.move, up: B.up });
    // the end of the long hand is a real thing too, for the lesson's hand
    var tip = X.g(st.sprite({ id: 'hand', html: '<div class="lk-hot"></div>', w: 10, h: 10, x: CX, y: CY - CR, z: 10, drag: 'free', label: 'The end of the long hand' })); tip.el.style.pointerEvents = 'none';
    var units = function (e) { var b = st.el.getBoundingClientRect(), u = b.width / 100; return [(e.clientX - b.left) / u, (e.clientY - b.top) / u]; }, held = false;
    tip.el.addEventListener('pointerdown', function (e) { if (X.won() || st.locked) return; held = true; A.down(units(e)); }); tip.el.addEventListener('pointermove', function (e) { if (held) A.move(units(e)); }); ['pointerup', 'pointercancel'].forEach(function (t) { tip.el.addEventListener(t, function () { held = false; A.up(); X.sk.after(20, seat); }); });
    var seat = function () { var q = at(CX, CY, CR + 1.6, r.a + d.h); tip.moveTo(q[0], q[1], { jump: true }); };
    var wind = function (dv) { return function () { touchIt(); if (!put('n', d.n + dv, '')) sound('no'); }; };
    K.hot(X, 'back', 63.4, 117, 11, 11, '5 minutes back', wind(-5)); K.hot(X, 'more', 94.4, 117, 11, 11, '5 minutes more', wind(5));
    var knob = function (x, t, c) { return D.circ(x, 117.8, 4.9, 'rgba(40,20,10,.3)') + D.circ(x, 117, 4.9, c) + D.circ(x, 116.6, 3.9, '#fff7e2') + K.txt(x, 118.4, t, 4.6, INK); };
    var pal = function () { return X.pick(); };
    X.paint = function () {
      if (!X.started()) { V.set(E.knead()); F.set(''); return; }
      var busy = E.sim != null, n = busy ? E.sim : d.h, won = X.won(), q = linked() || busy ? Math.min(1, n / r.ans) : 0, i, z = '', late = busy && E.out === 'burnt', c = cuts(r.a, busy ? E.sim : d.h), show = linked() || won || (busy && E.out), left = busy ? Math.max(0, d.n - E.sim) : d.n;
      z += guest(pal(), q, late ? 'class="k-shake"' : won && E.out ? 'class="k-bob"' : '', busy && !E.out && !fx.calm ? Math.abs(Math.sin(E.t * 14)) * 1.2 * (1 - q) : 0) + D.rect(60.6, 72.6, 38.8, 3.6, '#a9693a', 1) + D.rect(60.6, 72.6, 38.8, 1.1, '#d99a62', 0.5) + awning();
      z += D.line(70, 33, 70, 36, '#8a5a34', 0.4) + D.line(90, 33, 90, 36, '#8a5a34', 0.4) + P.plank(80, 39, 27, 7.6, hm(r.b), 5.6); if (late) z += '<g class="k-pop">' + D.text(91, 53, '!', 9, '#d8443a', 'middle', '#ffffff') + '</g>';
      for (i = 0; i < X.index; i++) z += loaf(65.6 + i * 6.6, 73.4, 0.34, 1);
      z += hearth(mouth, 1.5, busy ? E.done(E.sim, r.ans) : linked() ? E.done(d.h, r.ans) : 0, E, [72, 73.4, 24, 0.92]);
      z += P.plank(11.5, 31, 20, 7.4, 'in ' + hm(r.a), 4) + clock(r.a, n, { want: X.teach >= 2 || (X.help && !won) ? r.b : null, mood: mood }, E.t);
      if (X.teach >= 1 || X.help || busy) z += D.rect(CX - 6.4, CY + 2.9, 12.8, 5.2, '#fffaf0', 1.6, 'stroke="#c9b79c" stroke-width=".5"') + K.txt(CX, CY + 6.9, hm(r.a + Math.round(n / 5) * 5), 4, '#2268c4');
      // the egg counts in the ribbon's own colors when it counts along
      var acc0 = 0, pieces = null, sub = ''; if (show && !(busy && !E.out)) { var cc = cuts(r.a, d.n); pieces = cc.map(function (k) { var a0 = acc0; acc0 += k[1] - k[0]; return [a0, Math.min(a0 + 59.99, acc0), RIB[k[2] % 3], 10.2]; }); if (acc0 > 60) pieces.push([60, acc0, RIB[(cc.length - 1) % 3], 10.2]); if (cc.length > 1) { sub = '<text x="' + EX + '" y="' + (EY + 6.2) + '" font-size="' + (cc.length > 2 ? 2.8 : 3.5) + '" font-weight="700" text-anchor="middle" font-family="Fredoka,sans-serif">' + cc.map(function (k, j) { return '<tspan fill="' + INK + '">' + (j ? '+' : '') + '</tspan><tspan fill="' + RIB[j % 3] + '">' + (k[1] - k[0]) + '</tspan>'; }).join('') + '</text>'; } }
      z += D.rect(55, 121.4, 46, 4, '#9a6238') + (linked() && !X.help ? '' : knob(63.4, '−5', '#5bb8d6') + knob(94.4, '+5', '#ff8a1f')) + egg(E.out ? d.n : Math.round(left / 5) * 5, pieces, E.out ? Math.min(1, 0.35 + E.k * 2.4) : 0, sub, !busy && !linked() && !d.n && (d.h > 0 || X.index === 2));
      if (E.out && E.k > 0.2) z += '<g class="k-pop">' + D.text(EX - 13.5, 78, E.out === 'gold' ? 'Ding!' : 'Peep!', 6, '#d8443a', 'middle', '#ffffff') + '</g>';
      V.set(z); F.set(E.gold && E.out === 'gold' ? E.gold : '');
      if (!busy) seat();
    };
    return {
      draw: function () { X.paint(); }, begin: function () { E.fresh(); },
      point: function () { if (E.sim != null) return null; if (!linked()) return d.h > 0 && !d.n ? [EX + 8, EY - 8] : null; if (X.teach === 1 && d.moved && !X.help) return null; if (d.h === r.ans) return null; var q = at(CX, CY, CR - 2, r.a + d.h); return [q[0], q[1]]; },
      miss: function () { var n = d.n; X.say('Shh. It is baking.'); E.bake(n, r.ans, 600 + n * 13, function () { sound('tick'); }, function (o) { X.say(o === 'raw' ? 'Ring at ' + hm(r.a + n) + '. Too soon! The dough is still asleep.' : 'Ring at ' + hm(r.a + n) + '. Too late! That bread is a brick.'); }); if (!fx.calm) X.later(7400 + n * 13, function () { d.h = d.n = Math.min(d.n, 115); E.fresh(); X.say(X.askFor()); }); else d.h = d.n; },
      win: function () { d.h = d.n; X.say('Shh. It is baking.'); E.bake(d.n, r.ans, 600 + d.n * 12, function () { sound('tick'); }, function () { X.say('Ding! Golden, and ' + (CALL[pal()] || 'your guest') + ' is right on time.'); }); }
    };
  };

  var woodScene = function (X, W) {
    var r = X.r, d = X.d, st = X.stage, mouth = { x: 23, y: 68, w: 27, drop: 9 }, E = kitchen(X, mouth, 1.12, [40, 77, 16, 1.5]), V = K.view(X, 0, 24, 100, 100, 3, true), F = K.view(X, 0, 24, 100, 100, 12, true), hold = null, glow = -1, fly = 0, chew = 0, want = places(r.a), easy = places(r.b).every(function (v, k) { return v >= want[k]; }), saws = 0; LOG = r.b < 700 ? 1.46 : 1;
    F.sprite.el.style.zIndex = 24; var A = str(W.a || 'now'), B = str(W.b || 'recipe'), top = Math.max(300, Math.ceil(Math.max(r.b, r.a + 100) / 100) * 100 + 100), ty = function (v) { return 67 - 36 * lim(v / top, 0, 1); };
    var help = function () { return X.teach >= 1 || X.help; }, touchIt = function () { if (E.sim != null || E.out) E.fresh(); X.wave += 1; glow = -1; }, got = function (k) { return d.ate.filter(function (q) { return q === k; }).length; };
    var crunch = function (n) { chew = 1; var i; for (i = 0; i < Math.min(6, n); i++) X.sk.after(90 * i, function () { sound('chop'); fx.boom(st, 'dust', 82, 50, { n: 5, colors: ['#c08549', '#f0cf9c', '#8f5729'] }); }); X.sk.after(90 * Math.min(6, n) + 260, function () { chew = 0; X.paint(); }); };
    var give = function (k, n) { n = Math.min(n, d.left[k]); if (n < 1) return; touchIt(); d.left[k] -= n; while (n-- > 0) d.ate.push(k); d.moved = true; crunch(3); fx.note(st, 82, 40, '−' + WORTH[k] * (d.ate.length - before(k)), '#d8443a'); var over = sum(d.left) < r.ans; X.say(over && help() ? 'Burp! Too much. Tap Chip, he gives it back.' : X.askFor()); };
    var before = function (k) { var i = d.ate.length; while (i > 0 && d.ate[i - 1] === k) i -= 1; return i; };
    // the pile: sweep over pieces of one kind to pick up a bunch, carry it to Chip
    var box = function (p) { var k; for (k = 0; k < 3; k++) if (p[0] >= BX[k] - 0.5 && p[0] <= BX[k] + BW + 0.5 && p[1] >= 78 && p[1] <= 116) return k; return -1; };
    var grab = function (p, k, reach) { var i, q, best = -1, bd = reach; for (i = 0; i < d.left[k]; i++) { if (hold && hold.ids.indexOf(i) >= 0) continue; q = spot(k, i); var e = Math.hypot((q[0] - p[0]) * (k ? 1 : 0.62), (q[1] - p[1]) * (k ? 0.72 : 1)); if (e < bd) { bd = e; best = i; } } return best; };
    var down = function (p) { touchIt(); var k = box(p), i = k < 0 ? -1 : grab(p, k, k ? 4.2 : 6); if (i < 0) { glow = k; if (k >= 0) { K.nope(st, p[0], p[1]); } hold = null; X.draw(); return; } hold = { k: k, ids: [i], at: p, from: p, far: 0 }; sound('pop'); X.draw(); };
    var move = function (p) { if (!hold) return; var a = hold.at, i, j, n = box(a) === hold.k && box(p) === hold.k ? Math.ceil(Math.hypot(p[0] - a[0], p[1] - a[1]) / 1.4) : 0; for (j = 1; j <= n; j++) { i = grab([a[0] + (p[0] - a[0]) * j / n, a[1] + (p[1] - a[1]) * j / n], hold.k, hold.k ? 2 : 3.4); if (i >= 0) { hold.ids.push(i); sound('pop'); } } hold.at = p; hold.far = Math.max(hold.far, Math.hypot(p[0] - hold.from[0], p[1] - hold.from[1])); X.paint(); };
    var up = function () { if (!hold) return; var h = hold; hold = null; if (h.at[1] < 76 && h.at[0] > 46) give(h.k, h.ids.length); else { sound('tick'); if (h.far < 4) X.say('Carry it up to Chip!'); } X.draw(); st.changed(); };
    pad(X, { x: 1, y: 78, w: 98, h: 38, down: down, move: move, up: up });
    st.zone({ id: 'chip', x: 66, y: 33, w: 32, h: 41, layout: 'free', accepts: function (sp) { return /^give/.test(sp.id); }, showLabel: false, label: 'Chip the beaver', onDrop: function (sp) { give(WHO.indexOf(sp.id.slice(4)), bunch(WHO.indexOf(sp.id.slice(4)))); hold = null; sp.home(); X.draw(); } });
    // sawing: one big one becomes ten small ones
    var saw = function (k) { touchIt(); if (!d.left[k]) { sound('no'); X.say('No ' + NAME[k] + ' here to saw.'); return; } if (d.left[k + 1] > 9) { sound('no'); X.say('There are plenty of ' + NAME[k + 1] + 's already.'); return; } d.left[k] -= 1; d.left[k + 1] += 10; d.moved = true; saws += 1; [0, 110, 220].forEach(function (ms) { X.sk.after(ms, function () { sound('chop'); }); }); fx.boom(st, 'dust', BX[k] + 15, 98, { n: 24, colors: ['#f0cf9c', '#ffe9c4', '#c08549'], size: 1.2 }); fx.shake(st, 0.6); fx.note(st, BX[k + 1] + 15, 90, '+10', '#1f8f86'); X.say('1 ' + NAME[k] + ' is 10 ' + NAME[k + 1] + 's!'); };
    [0, 1].forEach(function (k) { st.zone({ id: 'saw' + WHO[k], x: BX[k], y: 79, w: BW, h: 36, layout: 'free', accepts: function (sp) { return sp.id === 'saw'; }, showLabel: false, label: 'Saw a ' + NAME[k], onDrop: function (sp) { if (!X.won()) saw(k); sp.home(); X.draw(); } }); });
    ['chip', 'sawH', 'sawT'].forEach(function (id) { var e = st.zones[id].el; e.style.background = 'none'; e.style.border = '0'; e.style.boxShadow = 'none'; });
    var tool = X.g(st.sprite({ id: 'saw', emoji: '🪚', size: 11, x: 58.5, y: 69, z: 13, drag: true, label: 'The saw' }));
    // for the lesson's hand and for keyboards: the next piece of every kind, as a thing that can be carried
    var bunch = function (k) { return X.demo ? Math.max(1, Math.min(d.left[k], want[k] - got(k))) : 1; }, grips = WHO.map(function (w, k) { var sp = X.g(st.sprite({ id: 'give' + w, html: '', w: 9.6, h: 9.6, x: BX[k] + 6, y: 105, z: 12, drag: true, label: 'One ' + NAME[k] + ' for Chip' })); sp.el.style.pointerEvents = 'none'; sp.el.addEventListener('pointerdown', function () { if (X.won()) return; touchIt(); var i, n = bunch(k), ids = []; for (i = 0; i < n; i++) ids.push(d.left[k] - 1 - i); hold = { k: k, ids: ids, at: spot(k, Math.max(0, d.left[k] - 1)), ghost: sp, far: 9 }; X.draw(); }); sp.el.addEventListener('pointermove', function () { if (hold && hold.ghost) { hold.at = [sp.x, sp.y]; X.paint(); } }); sp.el.addEventListener('pointerup', function () { if (hold && hold.ghost) { hold = null; X.sk.after(30, function () { X.draw(); }); } }); return sp; });
    K.hot(X, 'burp', 82, 54, 30, 38, 'Chip gives the last piece back', function () { touchIt(); if (!d.ate.length) { sound('no'); X.say('Chip is hungry! Bring him ' + r.a + '.'); return; } var k = d.ate.pop(); d.left[k] += 1; d.moved = d.ate.length > 0; sound('toot'); fx.boom(st, 'bubble', 82, 50, { n: 8 }); X.say('Burp! One ' + NAME[k] + ' back.'); });
    var pile = function (k) { var i, q, s = '', n = d.left[k]; for (i = 0; i < n; i++) { if (hold && hold.k === k && hold.ids.indexOf(i) >= 0) continue; q = spot(k, i); s += wood(k, q[0], q[1], k ? 1 : LOG); } return s; };
    X.paint = function () {
      if (!X.started()) { V.set(E.knead()); F.set(''); return; }
      var busy = E.sim != null, won = X.won(), temp = busy ? r.a + E.sim : r.a, z = '', k, i, left = sum(d.left), fire = busy, done = busy ? E.done(E.sim, r.ans) : 0, full = (r.b - left) / Math.max(1, r.a);
      z += hearth(mouth, 1.12, done, E, [40, 77, 16, 1.5]);
      // the thermometer: where the oven is, and where the recipe wants it
      var ink = temp > r.b ? '#d8443a' : '#ff6b2c'; z += D.rect(47.6, 28.6, 5.6, 40, '#ffffff', 2.8, 'stroke="#8a5a34" stroke-width=".6"') + D.circ(50.4, 69.4, 4.2, '#ffffff', 'stroke="#8a5a34" stroke-width=".6"') + D.rect(49, ty(temp), 2.8, 68 - ty(temp), ink, 1.4) + D.circ(50.4, 69.4, 3, ink); for (i = 1; i < top / 100; i++) z += D.line(47.8, ty(i * 100), 49, ty(i * 100), '#8a5a34', 0.4);
      z += D.line(47.8, ty(r.b), 54.6, ty(r.b), '#21a366', 1) + D.rect(54, ty(r.b) - 4.6, 14, 8.2, '#21a366', 1.4) + K.txt(61, ty(r.b) - 0.4, r.b, 4.2, '#ffffff') + K.txt(61, ty(r.b) + 2.6, B.toLowerCase(), 2.7, '#ffffff'); if (!busy) z += D.line(47.8, ty(r.a), 54.6, ty(r.a), ink, 1) + D.rect(54, ty(r.a) - 3.4, 14, 8.2, ink, 1.4) + K.txt(61, ty(r.a) + 0.8, r.a, 4.2, '#ffffff') + K.txt(61, ty(r.a) + 3.8, A.toLowerCase(), 2.7, '#ffffff'); else if (Math.round(temp) !== r.b) { var ly = temp > r.b ? Math.min(ty(temp) - 3, ty(r.b) - 12) : Math.max(ty(temp) - 3, ty(r.b) + 4.2); z += D.rect(54, ly, 14, 6.8, '#3b2415', 1.4) + K.txt(61, ly + 5, Math.round(temp), 4.8, '#ffd45c'); }
      z += beaver(83.5, 73.4, Math.min(4.4, full * 2), chew || (hold && hold.at[1] < 74), r.a, d.ate.length && !X.help ? null : 'feed me', E);
      // the wood
      for (k = 0; k < 3; k++) { var w = want[k], g = got(k); z += D.rect(BX[k], 79, BW, 36.6, 'rgba(90,52,22,.16)', 2.4, 'stroke="' + (glow === k ? '#ff8a1f' : '#a9713f') + '" stroke-width="' + (glow === k ? 1.2 : 0.7) + '"') + (won ? '' : pile(k)) + P.plank(BX[k] + BW / 2, 119.6, BW - 1, 7, NAME[k] + ' = ' + WORTH[k], 4.3); if (help() && !won) { var ok = g === w; z += D.rect(BX[k] + 3.4, 75.2, BW - 6.8, 5.8, ok ? '#21a366' : '#fff7e2', 2.9, 'stroke="' + (ok ? '#187a4c' : '#8a5a34') + '" stroke-width=".5"') + K.txt(BX[k] + BW / 2, 79.4, ok ? (w ? 'Chip has ' + g : 'Chip wants 0') : 'fed ' + g + ' of ' + w + (g > w ? '!' : ''), 3.5, ok ? '#ffffff' : INK); } }
      if (won) z += (E.out ? '<g class="k-pop">' + D.pic(X.pick(), 17, 99, 19) + '</g>' : '') + D.rect(31, 92, 63, 13, '#fff7e2', 3, 'stroke="#8a5a34" stroke-width=".8"') + K.txt(62.5, 101, r.b + ' − ' + r.a + ' = ' + r.ans, 6.6, INK);
      V.set(z); var h = ''; if (hold && (hold.far > 1 || hold.ids.length > 1)) { var n = hold.ids.length, cx = lim(hold.at[0], 9, 91), cy = hold.at[1] - (hold.ghost ? 0 : 4); for (i = 0; i < n; i++) h += wood(hold.k, cx + (hold.k ? (i % 5 - Math.min(4, n - 1) / 2) * 3.5 : (i % 2) * 5 - (n > 1 ? 2.5 : 0)), cy - Math.floor(i / (hold.k ? 5 : 2)) * 5, hold.k ? 1.05 : 1.3); h += D.rect(cx - 7, cy - 17 - Math.floor((n - 1) / 5) * 3, 14, 7, INK, 3.4) + K.txt(cx, cy - 11.8 - Math.floor((n - 1) / 5) * 3, n + ' × ' + WORTH[hold.k], 4.3, '#ffd45c'); } F.set(h + (E.out === 'gold' ? E.gold : ''));
      tool.el.style.visibility = won || busy || (easy && !X.help && sum(d.left) >= r.ans) ? 'hidden' : '';
      if (!hold) grips.forEach(function (sp, j) { var q = spot(j, Math.max(0, d.left[j] - 1)); q = [lim(q[0], 6, 94), q[1]]; sp.setHome(q[0], q[1]); if (Math.abs(sp.x - q[0]) + Math.abs(sp.y - q[1]) > 0.05) sp.moveTo(q[0], q[1], { jump: true }); });
    };
    var stoke = function (then) { var l = d.left, n = 0; E.fresh(); [0, 1, 2].forEach(function (k) { for (var i = 0; i < Math.min(l[k], 4); i++) (function (q, ms) { X.sk.after(ms, function () { fx.fly(st, '', q, [23, 62], { html: '<svg viewBox="-6 -6 12 12" style="width:100%;height:100%">' + wood(k, 0, 0) + '</svg>', size: 11, high: 16, ms: 460, then: function () { fx.boom(st, 'ember', 23, 60, { n: 5 }); } }); }); })(spot(k, i), 70 * n++); }); X.sk.after(fx.calm ? 0 : 70 * n + 320, then); };
    return {
      draw: function () { X.paint(); }, begin: function () { E.fresh(); },
      point: function () { if (E.sim != null || hold) return null; if (X.teach === 1 && d.moved && !X.help) return null; if (!help()) return null; var k, q; if (sum(d.left) < r.ans) return [82, 56]; for (k = 2; k >= 0; k--) if (got(k) < want[k]) { if (d.left[k] < want[k] - got(k)) return [58.5, 72]; q = spot(k, d.left[k] - 1); return [q[0], q[1] + 2]; } return null; },
      miss: function () { var n = sum(d.left), mine = X.wave; X.say('In goes the wood!'); stoke(function () { if (mine !== X.wave) return; E.bake(n, r.ans, 1500, function () { sound('tick'); }, function (o) { X.say((o === 'raw' ? str(W.low || 'Not hot enough!') : str(W.high || 'Too hot!')) + ' It got to ' + (r.a + n) + '. ' + (o === 'raw' ? 'Chip ate too much.' : 'Chip is still hungry.')); }); }); if (!fx.calm) X.later(9000, function () { E.fresh(); X.say(X.askFor()); }); },
      win: function () { var mine = X.wave; X.say('In goes the wood!'); stoke(function () { if (mine !== X.wave) return; E.bake(r.ans, r.ans, 1300, function () { sound('tick'); }, function () { X.say('Ding! ' + r.b + ' exactly. Golden!'); }); }); }
    };
  };
})();
