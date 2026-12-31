/* Sidekick game shell: capeshop. Cape Shop. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Madame Moth sews capes for very small superheroes, and tries hard not to eat them. The cape is REAL CLOTH: a net of points that hangs, swings,
   billows and can be poked, drawn square by square in the ink and watercolor of a fashion sketch. The child pulls the hem, presses Fly, and the hero jumps off the roof in it.
     wide: 4, cloth: 12           the bar is 4 wide. Pull the hem down until the cape has the 12 squares it takes to fly: 3 long.   trap: 8 (12 take away 4)
     wide: 6, trim: 20            20 of gold trim has to go all the way round: 4 long.                                              trap: 8 (forgot to halve)
     long: 5, cloth: 30           (or trim) the length is fixed, pull the cape wider instead.                                       trap: a number
   Two more, against Baron Goose. The trim (or the cloth) stays the same while the child pulls the corner, and both jump at once:
     race: 16, goose: [1, 7]      same trim as his, but more cloth floats longer. Every cape with more cloth than his wins.         trap: [7, 1] (his cape, turned)
     thrift: 12, goose: [2, 6]    the same cloth as his, with less trim.                                                            trap: [6, 2]
   Capes go up to 10 wide and 10 long.   Round keys: the ones above, goal (an emoji, what waits on the far roof); teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), badges (six emoji), sky ('peach', 'mint', 'lilac'), rounds (3 to 6). */
(function () {
  'use strict';
  var root = typeof window !== 'undefined' ? window : globalThis, S = root.Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, sound = K.sound, PI = Math.PI, INK = '#2b2340', GOLD = '#f2a900', no = function (t) { K.fail('capeshop', t); };
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, lim = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, f = function (v) { return Math.round(v * 100) / 100; };
  var bare = false, SKIES = { peach: ['#ffd9c2', '#ffb9b0', '#c9a7e0'], mint: ['#d6f3e6', '#a9ddd8', '#8fb4e6'], lilac: ['#e6dbff', '#c7b2f2', '#f5b3cf'] }, sky = 'peach';
  var CAPE = ['#ff6b5e', '#1fa79d', '#8a68e0', '#2f86f0', '#ef4f93'];
  // ink: a pencil line drawn twice, a little off, the way a fashion sketch is
  var ink = function (d, w, fill, o) { return D.path(d, fill || 'none', 'stroke="' + INK + '" stroke-width="' + (w || 0.5) + '" ' + (o || '')) + D.path(d, 'none', 'stroke="' + INK + '" stroke-width="' + (w || 0.5) * 0.5 + '" opacity=".45" transform="translate(.35 -.28)"'); };
  var say = function (x, y, t, s, c, a) { return K.txt(x, y, t, s, c || INK, a); };

  // ---- Madame Moth. 0 0 100 100
  var moth = function (m) {
    var w = P.grad(['#fbe7ff', '#d9b8ee'], 'ball'), b = P.grad(['#fff6ea', '#e9cfe9'], 'ball'), s = w.def + b.def;
    s += ink('M42 62Q14 40 6 58t16 32q14 4 22 -12zM58 62Q86 40 94 58t-16 32q-14 4 -22 -12z', 1.6, w.url) + D.circ(20, 68, 7, '#ff9fb0') + D.circ(80, 68, 7, '#ff9fb0') + D.circ(20, 68, 3, INK) + D.circ(80, 68, 3, INK);
    s += ink('M40 26q-6 -14 -20 -16M60 26q6 -14 20 -16', 1.8) + D.path('M34 17l-5 5M29 13l-6 4M25 11l-5 1M66 17l5 5M71 13l6 4M75 11l5 1', 'none', 'stroke="' + INK + '" stroke-width="1.500"');
    s += ink('M50 22q26 0 26 25t-26 27 -26 -27 26 -25z', 1.6, b.url) + D.path('M31 70q19 14 38 0l3 6q-22 15 -44 0z', '#ffd23f', 'stroke="' + INK + '" stroke-width="1.300"') + D.path('M37 75v4M43 77.500v4M50 78.500v4M57 77.500v4M63 75v4', 'none', 'stroke="' + INK + '" stroke-width="1"');
    var eye = function (x) { return D.circ(x, 45, 10, '#ffffff', 'stroke="#e5484d" stroke-width="2.600"') + (m === 'yay' ? D.path('M' + (x - 5) + ' 47q5 -7 10 0', 'none', 'stroke="' + INK + '" stroke-width="2.600"') : D.circ(x + (m === 'oh' ? 2 : 0.6), 46, m === 'oh' ? 3.4 : 4.8, INK) + D.circ(x + 2.2, 43.6, 1.6, '#ffffff')); };
    s += eye(38) + eye(62) + D.path('M48 44q2 -2 4 0', 'none', 'stroke="#e5484d" stroke-width="2.200"') + D.circ(28, 58, 3.6, '#ffb3b8', 'opacity=".8"') + D.circ(72, 58, 3.6, '#ffb3b8', 'opacity=".8"');
    // caught with a thread hanging out of her mouth
    return s + (m === 'oh' ? D.oval(50, 62, 3.4, 3, '#7a2f3f') + D.path('M51 63q8 6 3 14t4 12', 'none', 'stroke="#ff6b5e" stroke-width="1.800"') : m === 'yay' ? D.path('M42 58q8 3 16 0 -2 9 -8 9t-8 -9z', '#7a2f3f') : D.path('M44 60q6 5 12 0', 'none', 'stroke="' + INK + '" stroke-width="2"'));
  };

  K.look('capeshop', { world: 'none|none|0||wood|2', host: '🧵', fx: 'whoosh', face: moth, art: function (p) {
    var H = p.T, t = p.top, c = SKIES[sky], g = P.grad(['#fffaf1', '#ffeede']), w = P.grad(c), s = g.def + w.def + D.rect(0, 0, 100, H, g.url), i, x;
    s += P.glow(12, t + 4, 34, '#ffb3a8', 0.5) + P.glow(92, t + 20, 34, '#a9e2da', 0.55) + P.glow(50, t + 104, 50, '#ffd98a', 0.45);
    // the big arched window over the city
    s += '<g opacity=".9">' + D.path('M19 ' + (t + 90) + 'V' + (t + 44) + 'Q19 ' + (t + 26) + ' 50 ' + (t + 26) + 'T81 ' + (t + 44) + 'V' + (t + 90) + 'z', w.url, 'opacity=".62"') + '</g>'; for (i = 0, x = 20; i < 9; i++) { var k = [16, 26, 12, 21, 30, 15, 24, 18, 11][i]; s += D.rect(x, t + 90 - k, 6.6, k, '#ffffff', 0, 'opacity=".34"') + D.path('M' + x + ' ' + (t + 90) + 'v-' + k + 'h6.600v' + k, 'none', 'stroke="' + INK + '" stroke-width=".25" opacity=".4"'); x += 6.8; }
    s += ink('M19 ' + (t + 90) + 'V' + (t + 44) + 'Q19 ' + (t + 26) + ' 50 ' + (t + 26) + 'T81 ' + (t + 44) + 'V' + (t + 90), 0.7) + ink('M16 ' + (t + 91) + 'H84', 0.9) + '<g opacity=".35">' + ink('M50 ' + (t + 26) + 'V' + (t + 90) + 'M19 ' + (t + 52) + 'H81', 0.4) + '</g>';
    // the floor, a dress form on the left, rolls of cloth on the right
    s += D.rect(0, t + 95.5, 100, H, '#f3cfa4', 0, 'opacity=".55"') + ink('M0 ' + (t + 95.5) + 'H100', 0.5) + '<g opacity=".4">' + ink('M0 ' + (t + 99.5) + 'H100M22 ' + (t + 95.5) + 'v4M61 ' + (t + 95.5) + 'v4M40 ' + (t + 99.5) + 'V' + H + 'M80 ' + (t + 99.5) + 'V' + H, 0.3) + '</g>';
    if (!bare) s += ink('M8 ' + (t + 95) + 'V' + (t + 84) + 'M3.500 ' + (t + 95) + 'h9', 0.6) + D.path('M5.600 ' + (t + 68) + 'q-3.200 1 -2.800 5 .4 3 1.200 4.500 -1.400 3.500 -1.600 7h11.200q-.2 -3.500 -1.600 -7 .8 -1.500 1.200 -4.500 .4 -4 -2.800 -5l-1 -2.500h-2.800z', '#ffd7cf') + ink('M5.600 ' + (t + 68) + 'q-3.200 1 -2.800 5 .4 3 1.200 4.500 -1.400 3.500 -1.600 7h11.200q-.2 -3.500 -1.600 -7 .8 -1.500 1.200 -4.500 .4 -4 -2.800 -5l-1 -2.500h-2.800z', 0.45) + '<g opacity=".5">' + ink('M8 ' + (t + 66) + 'v18.500', 0.25) + '</g>';
    [['#ff8f85', 0], ['#7fd0c7', 3.2], ['#b79df0', 6.4]].forEach(function (a, j) { s += D.rect(83, t + 85.4 + a[1], 15, 3, a[0], 1.5, 'stroke="' + INK + '" stroke-width=".4"') + D.circ(84.6, t + 86.9 + a[1], 1, '#fffaf1', 'stroke="' + INK + '" stroke-width=".3"'); });
    for (i = 0; i < 7; i++) s += D.circ(4 + i * 15.6, t + 119.5 + (i % 2) * 2, 1.2, ['#ff8f85', '#7fd0c7', '#ffd23f', '#b79df0'][i % 4], 'stroke="' + INK + '" stroke-width=".3"') + D.circ(3.7 + i * 15.6, t + 119.5 + (i % 2) * 2, 0.2, INK) + D.circ(4.3 + i * 15.6, t + 119.5 + (i % 2) * 2, 0.2, INK);
    return s;
  } });

  // ---- the heroes. The bar they hold is at (0, 0): head above it, body below it, feet at y 19
  var HERO = [['Captain Nap', '#e8b27a', '#fff1dc'], ['Doctor Quack', '#ffd94f', '#fff3b8'], ['Miss Hop', '#fbf3f4', '#ffd9e0'], ['Major Ribbit', '#8fd06a', '#dff3bf'], ['Sir Purr', '#a9b3c9', '#eef1f8'], ['Tiny', '#b98058', '#f0d3b4'], ['Baron Goose', '#f3f4f7', '#d5dae4']];
  var head = function (h, m, c) {
    var a = HERO[h], g = P.grad([P.light(a[1], 0.3), a[1], P.dark(a[1], 0.1)], 'ball'), s = g.def, i, st = 'stroke="' + INK + '" stroke-width=".45"', both = function (fn) { return fn(-1) + fn(1); };
    if (h === 0 || h === 5) s += both(function (q) { return D.circ(q * 5.2, -12.4, 2.6, g.url, st) + D.circ(q * 5.2, -12.4, 1.3, h ? a[2] : '#ffb3a8'); });
    if (h === 2) s += both(function (q) { return '<g transform="rotate(' + q * 12 + ' ' + q * 3 + ' -12)">' + D.oval(q * 3, -15.6, 1.9, 5, g.url, st) + D.oval(q * 3, -15.2, 0.9, 3.4, '#ffb3c1') + '</g>'; });
    if (h === 4) s += both(function (q) { return D.path('M' + q * 6.4 + ' -9.500l' + q * 0.4 + ' -7.200 ' + q * -5 + ' 2.800z', g.url, st) + D.path('M' + q * 5.7 + ' -11.500l' + q * 0.2 + ' -3 ' + q * -2.200 + ' 1.200z', '#ffb3c1'); });
    if (h === 3) s += both(function (q) { return D.circ(q * 3.6, -13, 2.7, g.url, st); });
    if (h === 1) s += ink('M0 -14q-1.500 -2.500 .5 -4M.4 -14q1 -2 2.600 -2.200', 0.5);
    s += h === 6 ? D.path('M-2.600 2q-.6 -6 .2 -9 -2.600 -1.600 -2.600 -4.600a5 5 0 0 1 10 0q0 3 -2.600 4.600 .8 3 .2 9z', g.url, st) : D.oval(0, -7.4, 7.6, 7, g.url, st);
    if (h === 0) s += D.oval(-4.4, -4.8, 2.9, 2.5, a[2]) + D.oval(4.4, -4.8, 2.9, 2.5, a[2]); if (h === 5 || h === 4) s += D.oval(0, -4.600, 3.4, 2.5, a[2]);
    // the mask, the eyes
    var ey = h === 3 ? -9 : h === 6 ? -12.2 : -8.4, ex = h === 6 ? 2 : 3, ms = h === 6 ? 0.68 : 1;
    if (h === 6) s += D.circ(2, ey, 2, '#ffffff', 'stroke="' + GOLD + '" stroke-width=".5"') + D.circ(-2, ey, 0.8, INK) + D.circ(2, ey, 0.8, INK) + D.line(3.6, ey + 1, 4.4, ey + 6, GOLD, 0.3);
    else { s += D.path('M-6.600 ' + (ey - 0.6) + 'q1.600 -3 5 -1.600 1.600 .8 3.200 0 3.400 -1.400 5 1.600 -.6 3.400 -3.400 3.200 -2.200 -.2 -3.200 -1.400 -1 1.200 -3.200 1.400 -2.800 .2 -3.400 -3.200z', c || '#8a68e0', st);
      s += both(function (q) { return m === 'zzz' ? D.path('M' + (q * ex - 1.5) + ' ' + (ey + 0.2) + 'q1.500 1.300 3 0', 'none', 'stroke="#fff" stroke-width=".7"') : m === 'yay' ? D.path('M' + (q * ex - 1.5) + ' ' + (ey + 0.6) + 'q1.500 -2 3 0', 'none', 'stroke="#fff" stroke-width=".9"') : D.oval(q * ex, ey, m === 'oh' ? 1.9 : 1.55, m === 'oh' ? 2 : 1.6, '#ffffff') + D.circ(q * ex, ey + 0.1, m === 'oh' ? 0.6 : 0.95, INK) + (m === 'oh' ? '' : D.circ(q * ex + 0.4, ey - 0.4, 0.32, '#ffffff')); }); }
    // nose and mouth
    var my = h === 6 ? -9.6 : -4.4; if (h === 1) s += D.path('M-3.800 ' + (my - 0.8) + 'q3.800 -1.800 7.600 0 -.8 2.600 -3.800 2.600t-3.800 -2.600z', '#ff9a3c', st) + (m === 'oh' ? D.oval(0, my + 1, 1.8, 1.2, '#a33b2a') : D.path('M-3.500 ' + (my - 0.5) + 'q3.500 1.200 7 0', 'none', 'stroke="' + INK + '" stroke-width=".35"')); else if (h === 6) s += D.path('M-1.900 ' + my + 'h3.800l-1.900 3.400z', '#ff9a3c', st);
    else { if (h !== 3) s += D.path('M-1 ' + (my - 1.2) + 'h2l-1 1.100z', h === 2 || h === 4 || h === 0 ? '#ff7f92' : INK); s += m === 'oh' ? D.oval(0, my + 1.2, 1.2, 1.4, '#7a2f3f') : m === 'yay' ? D.path('M-2.200 ' + my + 'q2.200 .8 4.400 0 -.4 2.600 -2.200 2.600t-2.200 -2.600z', '#7a2f3f') : D.path('M' + (h === 3 ? -4 : -1.8) + ' ' + (my + 0.2) + 'q' + (h === 3 ? '4 2.600 8' : '1.800 1.400 3.600') + ' 0', 'none', 'stroke="' + INK + '" stroke-width=".5"'); if (h === 0 || h === 2) s += D.rect(-0.7, my + 0.9, 1.4, 1.3, '#ffffff', 0.3, 'stroke="' + INK + '" stroke-width=".25"'); }
    if (h === 4) s += ink('M-5 -5l-3.600 -.6M-5 -4.200l-3.600 .6M5 -5l3.600 -.6M5 -4.200l3.600 .6', 0.25); return s;
  };
  var body = function (h, kick) { var a = HERO[h], g = P.grad([P.light(a[1], 0.2), a[1], P.dark(a[1], 0.14)]), st = 'stroke="' + INK + '" stroke-width=".45"', k = kick || 0; return g.def + D.oval(-3, 18 + k, 2.7, 1.7, h === 1 || h === 6 ? '#ff9a3c' : a[1], st) + D.oval(3, 18 - k, 2.7, 1.7, h === 1 || h === 6 ? '#ff9a3c' : a[1], st) + D.path('M-5 0q-2.600 10 -1.600 14.500 1.200 3 6.600 3t6.600 -3q1 -4.500 -1.600 -14.500z', g.url, st) + D.oval(0, 11, 4, 5, a[2]); };
  var paws = function (h) { var st = 'stroke="' + INK + '" stroke-width=".4"'; return D.oval(-4.4, 0.2, 1.6, 1.3, HERO[h][1], st) + D.oval(4.4, 0.2, 1.6, 1.3, HERO[h][1], st); };

  // ---- the cloth: a net of (w + 1) × (l + 1) points in space. The top row hangs on the bar
  function Cloth(w, l, u, c) { this.u = u; this.color(c); this.make(w, l); this.t = Math.random() * 9; this.gone = 0; }
  Cloth.prototype = {
    color: function (c) { var i, a = []; if (c === this.c) return; this.c = c; for (i = 0; i < 7; i++) { var v = (i - 4) / 4; a.push([v < 0 ? P.mix(c, '#2a1450', -v * 0.42) : P.mix(c, '#ffffff', v * 0.4), v < 0 ? P.mix(P.light(c, 0.34), '#2a1450', -v * 0.42) : P.mix(P.light(c, 0.34), '#ffffff', v * 0.4)]); } this.tone = a; },
    make: function (w, l) {
      var o = this.p ? { w: this.w, l: this.l, p: this.p } : null, u = this.u, n = (w + 1) * (l + 1), p = new Float32Array(n * 3), i, j, a = 0;
      for (j = 0; j <= l; j++) for (i = 0; i <= w; i++) { var x = (i - w / 2) * u, y = j * u, z = 0; if (o) { var jj = Math.min(j, o.l), ii = Math.round(i / w * o.w), b = (jj * (o.w + 1) + ii) * 3; x += (o.p[b] - (ii - o.w / 2) * u) * 0.8; y = o.p[b + 1] + (j - jj) * u * 0.3; z = o.p[b + 2] + (j - jj) * 0.4; if (!j) { x = (i - w / 2) * u; y = 0; z = 0; } } p[a++] = x; p[a++] = y; p[a++] = z; }
      this.w = w; this.l = l; this.p = p; this.q = new Float32Array(p);
    },
    flat: function () { this.p = null; this.make(this.w, this.l); return this; },
    poke: function (x, y, k) { var q = this.q, p = this.p, i; for (i = 0; i < p.length; i += 3) { var d = Math.hypot(p[i] - x, p[i + 1] - y) / this.u; if (d < 2.6) q[i + 2] += k * (1 - d / 2.6); } },
    gust: function (k) { var i, w = this.w + 1; for (i = w * 3; i < this.p.length; i += 3) this.q[i + 2] -= k * Math.floor(i / 3 / w) / this.l * (0.7 + 0.3 * Math.sin(i)); },
    step: function (dt, e) {
      var p = this.p, q = this.q, w = this.w + 1, l = this.l + 1, u = this.u, i, j, k, a, it, t = this.t += dt, dd = dt * dt;
      for (j = 1; j < l; j++) for (i = 0; i < w; i++) { a = (j * w + i) * 3; var r = j / this.l, n = Math.sin(t * 2.9 + i * 0.5 - j * 0.8) + 0.6 * Math.sin(t * 5.1 - i * 0.7 - j * 0.5), acc = [e.x + e.f * 0.25 * Math.sin(t * 2.2 + j * 0.6), e.y, e.f * n * (0.3 + r) + (e.z || 0) * r]; for (k = 0; k < 3; k++) { var v = lim((p[a + k] - q[a + k]) * (e.d || 0.982), -2.4, 2.4), x = p[a + k]; p[a + k] = x + v + acc[k] * dd; q[a + k] = x; } if (e.floor && p[a + 1] > e.floor) { p[a + 1] = e.floor; p[a + 2] += 0.12; q[a] = p[a]; } }
      var tie = function (a, b, len, s) { a *= 3; b *= 3; var x = p[b] - p[a], y = p[b + 1] - p[a + 1], z = p[b + 2] - p[a + 2], d = Math.sqrt(x * x + y * y + z * z) || 0.01, m = (d - len) / d * s, A = a >= w * 3, B = b >= w * 3, ka = A ? (B ? 0.5 : 1) : 0, kb = B ? (A ? 0.5 : 1) : 0; p[a] += x * m * ka; p[a + 1] += y * m * ka; p[a + 2] += z * m * ka; p[b] -= x * m * kb; p[b + 1] -= y * m * kb; p[b + 2] -= z * m * kb; }, dg = u * 1.41421;
      for (it = 0; it < 9; it++) for (j = 0; j < l; j++) for (i = 0; i < w; i++) { a = j * w + i; if (j < l - 1) tie(a, a + w, u, 1); if (j && i < w - 1) tie(a, a + 1, u, 1); if (it % 3 === 0 && j < l - 1 && i < w - 1) { tie(a, a + w + 1, dg, 0.35); tie(a + 1, a + w, dg, 0.35); } }
      // on the stool the cloth smooths itself out again, so the squares can always be counted
      if (e.s) for (j = 1; j < l; j++) for (i = 0; i < w; i++) { a = (j * w + i) * 3; var to = [(i - this.w / 2) * u, j * u, 0]; for (k = 0; k < 3; k++) { var h = (to[k] - p[a + k]) * e.s; p[a + k] += h; q[a + k] += h; } }
    },
    at: function (i, j) { var a = (j * (this.w + 1) + i) * 3, z = this.p[a + 2], m = 1 + z * 0.008; return [this.p[a] * m, this.p[a + 1] * m - z * 0.1]; },
    // the edge as single steps, clockwise from the top left corner
    rim: function () { var o = [], w = this.w, l = this.l, i; for (i = 0; i <= w; i++) o.push([i, 0]); for (i = 1; i <= l; i++) o.push([w, i]); for (i = w - 1; i >= 0; i--) o.push([i, l]); for (i = l - 1; i >= 0; i--) o.push([0, i]); return o; },
    // o: trim (steps of gold sewn on, or null for a plain hem), fray (show the open edge)
    draw: function (o) {
      var w = this.w, l = this.l, p = this.p, W = w + 1, i, j, s = '', by = {}, grid = '', N = w * l, me = this, Q = [], pt = function (a) { return f(a[0]) + ' ' + f(a[1]); }; for (j = 0; j <= l; j++) for (i = 0; i <= w; i++) Q.push(this.at(i, j));
      for (j = 0; j < l; j++) for (i = 0; i < w; i++) {
        if (N - (j * w + (j % 2 ? i : w - 1 - i)) <= this.gone) continue; var a = j * W + i, A = a * 3, B = (a + W + 1) * 3, C = (a + 1) * 3, E = (a + W) * 3, x1 = p[B] - p[A], y1 = p[B + 1] - p[A + 1], z1 = p[B + 2] - p[A + 2], x2 = p[E] - p[C], y2 = p[E + 1] - p[C + 1], z2 = p[E + 2] - p[C + 2], nx = y1 * z2 - z1 * y2, ny = z1 * x2 - x1 * z2, nz = x1 * y2 - y1 * x2, d = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1, lum = Math.abs((nx * -0.42 + ny * -0.5 + nz * 0.76) / d), lv = lim(Math.round(4 + (lum - 0.76) * 9), 0, 6), key = this.tone[lv][(i + j) % 2], d1 = 'M' + pt(Q[a]) + 'L' + pt(Q[a + 1]) + 'L' + pt(Q[a + W + 1]) + 'L' + pt(Q[a + W]) + 'z';
        by[key] = (by[key] || '') + d1; grid += d1;
      }
      for (i in by) s += '<path d="' + by[i] + '" fill="' + i + '" stroke="' + i + '" stroke-width=".25"/>'; s += '<path d="' + grid + '" fill="none" stroke="' + P.dark(this.c, 0.45) + '" stroke-width=".28" stroke-linejoin="round"/>';
      if (!this.gone) { var R = this.rim(), T = o.trim == null ? 0 : Math.min(o.trim, R.length - 1), e = ['', ''], all = ''; for (i = 0; i < R.length - 1; i++) { var h = 'M' + pt(me.at(R[i][0], R[i][1])) + 'L' + pt(me.at(R[i + 1][0], R[i + 1][1])); if (i < T) e[i % 2] += h; else all += h; }
        if (all) s += '<path d="' + all + '" fill="none" stroke="' + (o.fray ? '#e5203a' : INK) + '" stroke-width="' + (o.fray ? 1 : 0.55) + '" stroke-linecap="round"' + (o.fray ? ' stroke-dasharray=".7 1.500"' : '') + '/>';
        if (T) s += '<path d="' + e[0] + e[1] + '" fill="none" stroke="' + INK + '" stroke-width="2.100" stroke-linecap="round"/><path d="' + e[0] + '" fill="none" stroke="#ffc928" stroke-width="1.500" stroke-linecap="round"/><path d="' + e[1] + '" fill="none" stroke="#fff0a8" stroke-width="1.500" stroke-linecap="round"/>'; }
      return s;
    },
    // where the badge goes: the middle of the cloth, leaning the way the cloth leans
    badge: function () { var w = this.w, l = this.l, i = Math.floor(w / 2), j = Math.floor(l / 2), a = this.at(0, j), b = this.at(w, j), c = this.at(i, 0), e = this.at(i, l), g = w % 2 ? [(this.at(i, j)[0] + this.at(i + 1, j)[0]) / 2, (this.at(i, j)[1] + this.at(i + 1, j)[1]) / 2] : this.at(i, j), h = this.at(i, Math.min(l, j + 1)), y = l % 2 ? (g[1] + h[1]) / 2 : g[1], x = l % 2 ? (g[0] + h[0]) / 2 : g[0], u = this.u; return this.gone ? 'scale(0)' : 'matrix(' + [f((b[0] - a[0]) / w / u), f((b[1] - a[1]) / w / u), f((e[0] - c[0]) / l / u), f((e[1] - c[1]) / l / u), f(x), f(y)].join(' ') + ')'; }
  };

  // why a cape does not beat the goose's, said about this very cape
  var losing = function (r, c) {
    var g = r.goose, area = function (q) { return q[0] * q[1]; }, edge = function (q) { return 2 * (q[0] + q[1]); };
    if (c[0] === g[0] && c[1] === g[1]) return 'That is the same cape as his. Change it!';
    if (c[0] === g[1] && c[1] === g[0]) return r.kind === 'race' ? 'That is his cape, turned around. Make it more like a square.' : 'That is his cape, turned around. It takes the same trim.';
    return r.kind === 'race' ? 'Same trim, but only ' + area(c) + ' squares. He has ' + area(g) + '. Make it more like a square.' : 'Same cloth, but it takes ' + edge(c) + ' of trim. His takes ' + edge(g) + '. Make it more like a square.';
  };

  S.shell.add('capeshop', function (spec) {
    sky = SKIES[spec.sky] ? spec.sky : 'peach'; bare = (spec.rounds || []).some(function (o) { return o && (o.race || o.thrift); }); var x4 = function (a, b) { return a + ' × ' + b; };
    return K.build('capeshop', spec, {
      picks: ['⭐', '⚡', '🌙', '🍩', '🧀', '🐾'], pickKey: 'badges', pickLabel: 'Sew on this badge', lines: ['Pick a badge for the capes!', 'Shake out the cloth! Tap 3 times.'], intro: 'Pick a badge for the capes! Then shake out the cloth.', host: '🧵', hostLabel: 'Madame Moth', emoji: '🧵', done: 'Every hero flew. I only ate one button.', last: 'Last cape. No help this time.', askSize: 4.2, cheerAt: [50, 32], finale: 3600,
      read: function (o, nm) {
        var r = { goal: o.goal || '🥧' }, vs = o.race != null ? 'race' : o.thrift != null ? 'thrift' : '';
        if (vs) {
          var g = o.goose, t = o.trap; if (!Array.isArray(g) || !Array.isArray(t)) no(nm + ' needs `goose` and `trap`, each [wide, long]');
          r.kind = vs; r.goose = g; r.have = o[vs]; r.slip = t; r.set = []; var a; for (a = 1; a <= 10; a++) { var b = vs === 'race' ? r.have / 2 - a : r.have / a; if (int(b, 1, 10)) r.set.push([a, b]); }
          var fit = function (c) { return vs === 'race' ? 2 * (c[0] + c[1]) === r.have : c[0] * c[1] === r.have; }; if (!fit(g) || !fit(t)) no(nm + ': the goose cape and the trap must use the same ' + (vs === 'race' ? 'trim' : 'cloth')); r.good = function (c) { return vs === 'race' ? c[0] * c[1] > g[0] * g[1] : c[0] + c[1] < g[0] + g[1]; };
          r.wins = r.set.filter(r.good); if (!r.wins.length || r.good(t) || r.set.length < 3) no(nm + ': some cape must win, the trap must not'); r.best = r.wins.slice().sort(function (p, q) { return vs === 'race' ? q[0] * q[1] - p[0] * p[1] : p[0] + p[1] - q[0] - q[1]; })[0]; r.idx = function (c) { for (var i = 0; i < r.set.length; i++) if (r.set[i][0] === c[0] && r.set[i][1] === c[1]) return i; return -1; };
          r.start = 0; if (r.idx(t) < 0 || r.idx(g) < 0) no(nm + ': capes go up to 10 by 10'); return r;
        }
        r.by = o.wide != null ? 'long' : 'wide'; r.kind = o.cloth != null ? 'cloth' : 'trim'; r.side = o.wide != null ? o.wide : o.long; r.need = o[r.kind]; r.ans = r.kind === 'cloth' ? r.need / r.side : r.need / 2 - r.side; r.slip = o.trap;
        if (!int(r.side, 2, 10) || !int(r.ans, 2, 10) || !int(r.slip, 1, 10) || r.slip === r.ans) no(nm + ' needs `wide` or `long` (2 to 10), `cloth` or `trim`, and a `trap`. The answer is ' + r.ans); return r;
      },
      data: function (G) { return { n: G.r.set ? G.r.start : 1 }; },
      say: function (G) { var r = G.r; return r.kind === 'race' ? 'Pull the corner, then press Fly!' : r.kind === 'thrift' ? 'Pull the corner, then press Fly!' : r.by === 'long' ? 'Pull the cape down, then press Fly!' : 'Pull the cape wider, then press Fly!'; },
      ask: function (G) { var r = G.r; return r.kind === 'race' ? 'Same trim as the goose. Use more cloth than him!' : r.kind === 'thrift' ? 'Same cloth as the goose. Use less trim than him!' : r.kind === 'cloth' ? 'It takes ' + r.need + ' squares of cloth to fly.' : r.need + ' of gold trim must go all the way round.'; },
      action: 'Fly!',
      win: function (G) { var r = G.r, w = r.by === 'long' ? r.side : r.ans, l = r.by === 'long' ? r.ans : r.side, g = r.goose; return r.kind === 'race' ? 'The same trim, ' + r.have + '. But more squares of cloth!' : r.kind === 'thrift' ? 'The same ' + r.have + ' squares, and less trim.' : r.kind === 'cloth' ? x4(w, l) + ' = ' + r.need + ' squares.' : w + ' + ' + l + ' + ' + w + ' + ' + l + ' = ' + r.need + '. All the way round!'; },
      why: function (G) { var r = G.r; return r.set ? losing(r, r.slip) : r.kind === 'cloth' ? 'Think in rows. Each ' + (r.by === 'long' ? 'row' : 'column') + ' has ' + r.side + ' squares.' : 'The trim goes on all 4 sides. ' + r.side + ' is there two times.'; },
      how: function (G) { var r = G.r; return r.set ? ['The gold edge is the trim. The squares are the cloth.', r.kind === 'race' ? 'Pull the corner. More squares, same trim!' : 'Pull the corner. Same squares, less trim!'] : [r.kind === 'cloth' ? 'The cape needs ' + r.need + ' squares to fly.' : 'The gold trim goes on every side: ' + r.need + ' in all.', 'Pull ' + (r.by === 'long' ? 'down. Each pull adds a row of ' : 'it wider. Each pull adds a column of ') + r.side + '.']; },
      lesson: function (G) {
        var r = G.r, g = r.goose, b = r.best; if (r.kind === 'race') return ['His cape: ' + x4(g[0], g[1]) + ' = ' + g[0] * g[1] + ' squares.', 'Long and thin has few squares. Pull it fatter.', x4(b[0], b[1]) + ' = ' + b[0] * b[1] + ' squares. The trim is still ' + r.have + '!'];
        if (r.kind === 'thrift') return ['His trim: ' + g[0] + ' + ' + g[1] + ' + ' + g[0] + ' + ' + g[1] + ' = ' + 2 * (g[0] + g[1]) + '.', 'Long and thin has a lot of edge. Make it more square.', x4(b[0], b[1]) + ' = ' + r.have + ' squares, and only ' + 2 * (b[0] + b[1]) + ' of trim.'];
        var one = r.by === 'long' ? 'row' : 'column'; if (r.kind === 'cloth') return ['One ' + one + ' is ' + r.side + ' squares. Two are ' + 2 * r.side + '.', 'How many ' + one + 's make ' + r.need + '? ' + x4(r.side, r.ans) + ' = ' + r.need + '.'];
        return [(r.by === 'long' ? 'Top and bottom take ' : 'Both sides take ') + r.side + ' + ' + r.side + ' = ' + 2 * r.side + '.', r.need + ' − ' + 2 * r.side + ' = ' + 2 * r.ans + ' is left for ' + (r.by === 'long' ? 'the two sides.' : 'top and bottom.'), 'Half of ' + 2 * r.ans + ' is ' + r.ans + '. So ' + r.ans + ' ' + r.by + '.'];
      },
      steps: function (G, slip) { var r = G.r, v = r.set ? r.idx(slip ? r.slip : r.best) - r.start : (slip ? r.slip : r.ans) - 1; return !v ? [{ tap: 'more' }, { tap: 'less' }] : [{ tap: v > 0 ? 'more' : 'less', times: Math.abs(v) }]; },
      check: function (r, d) { return r.set ? r.good(r.set[d.n]) : d.n === r.ans; }, trap: function (r, d) { return d.n === (r.set ? r.idx(r.slip) : r.slip); }, tell: function (G, d) { return G.r.set && d.n !== G.r.idx(G.r.slip) ? losing(G.r, G.r.set[d.n]) : null; },
      scene: function (X) { return scene(X); }
    });
  });

  var scene = function (X) {
    var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 25, 100, 74, 3, true), CX = 50, Y0 = 46, vs = !!r.set, big = vs ? Math.max.apply(null, r.set.map(function (c) { return Math.max(c[0], c[1]); })) : 10, U = vs ? Math.min(6.4, 50 / big) : 5.1, h = X.index % 6, col = CAPE[X.index % 5], mood = 'idle', show = null, last = 0, refs = null, live = function () { return X.started() && !X.won() && !show; };
    var dims = function () { return X.started() ? vs ? r.set[d.n] : r.by === 'long' ? [r.side, d.n] : [d.n, r.side] : [7, 6]; }, a0 = dims(), cape = new Cloth(a0[0], a0[1], X.started() ? U : 5.6, col), help = function () { return X.teach >= 1 || X.help || X.won(); };
    X.memo.wall = X.memo.wall || [];
    X.play({ html: '<div style="width:100%;height:100%"></div>', w: 62, h: 60, x: 50, y: 64, label: 'The cloth', hand: [60, 76], onTap: function (n) { cape.gust(1.6 + n * 0.5); mood = n > 2 ? 'yay' : 'oh'; fx.boom(st, 'dust', 50, 70, { n: 8 + n * 5, colors: ['#ffffff', '#ffe3b8', '#ffd0c8'] }); } });

    var change = function (v) { var top = vs ? r.set.length - 1 : 10, lo = vs ? 0 : 1; if (v < lo || v > top) { sound('no'); return false; } var up = v > d.n; d.n = v; d.moved = true; mood = 'idle'; sound(up ? 'pop' : 'tick'); var c = dims(); cape.make(c[0], c[1]); cape.gust((up ? 0.05 : -0.05) * Math.min(6, c[1])); return true; };
    var words = vs || r.by === 'wide' ? ['◀ thinner', 'wider ▶'] : ['▲ shorter', 'longer ▼'];
    X.key('less', words[0], 27, 38, false, 'One ' + (vs ? 'step thinner' : r.by === 'long' ? 'row less' : 'column less'), function () { change(d.n - 1); }, 4.6, 107); X.key('more', words[1], 73, 38, false, 'One ' + (vs ? 'step wider' : r.by === 'long' ? 'row more' : 'column more'), function () { change(d.n + 1); }, 4.6, 107);
    var JOKE = ['Zzz. Is it flying time?', 'My other cape is a towel.', 'Does this come with pockets?', 'I practiced on the couch.', 'The moth looked at my cape. Hungry.'], jk = X.index;
    K.hot(X, 'hero', 50, 37, 18, 15, 'The hero', function () { mood = mood === 'yay' ? 'oh' : 'yay'; sound('ding'); X.say(JOKE[jk++ % 5]); }, 11);
    // take hold of the cape itself, or of its handle, and pull. Next to it there is only air. A finger on the cloth also makes a dent that ripples away
    var grip = function () { var c = dims(); return vs ? [CX + c[0] * U / 2 + 1.6, Y0 + c[1] * U + 1.6] : r.by === 'long' ? [CX, Y0 + c[1] * U + 2.6] : [CX + c[0] * U / 2 + 2.6, Y0 + c[1] * U / 2]; }, held = null;
    var onCape = function (x, y) { var c = dims(), g = grip(); return Math.hypot(x - g[0], y - g[1]) < 7 || (Math.abs(x - CX) < c[0] * U / 2 + 2 && y > Y0 - 3 && y < Y0 + c[1] * U + 2); };
    K.touch(st, { x: 12, y: 44.6, w: 72, h: 55, z: 8, dir: vs || r.by === 'wide' ? 'h' : 'v', on: live, relative: true, at: grip, value: function () { return d.n; },
      start: function (q) { held = onCape(q[0], q[1]) ? { x: q[0], y: q[1], c: dims() } : null; if (held) { cape.poke(q[0] - CX, q[1] - Y0, 1.4); sound('tick'); } else fx.boom(st, 'dust', q[0], q[1], { n: 4, size: 0.7, colors: ['#ffffff', '#fff3e2'] }); },
      want: function (x, y) { if (!held) return null; cape.poke(x - CX, y - Y0, 0.25); if (!vs) return lim(r.by === 'long' ? held.c[1] + Math.round((y - held.y) / U) : held.c[0] + Math.round((x - held.x) * 2 / U), 1, 10); var w = held.c[0] + (x - held.x) * 2 / U, b = 0; r.set.forEach(function (c, i) { if (Math.abs(c[0] - w) < Math.abs(r.set[b][0] - w)) b = i; }); return b; },
      set: function (v) { if (change(v)) { X.say(X.askFor()); X.draw(); st.changed(); } } });

    // ---- the workshop: the hero on the stool, the cape on the bar, tape measures along both sides
    var tag = function (x, y, t, c, w) { w = w || t.length * 2.3 + 3; return D.rect(x - w / 2, y - 3.1, w, 6.2, c || '#ffffff', 1.6, 'stroke="' + INK + '" stroke-width=".45"') + say(x, y + 1.5, t, 4.1); };
    var tape = function (x, y, n, u, down) { var s = down ? D.rect(x - 1.6, y, 3.2, n * u, '#ffe27a', 0.4, 'stroke="' + INK + '" stroke-width=".35"') : D.rect(x, y - 1.6, n * u, 3.2, '#ffe27a', 0.4, 'stroke="' + INK + '" stroke-width=".35"'), i; for (i = 1; i < n; i++) s += down ? D.line(x - 1.4, y + i * u, x + 0.8, y + i * u, INK, 0.4) : D.line(x + i * u, y - 1.4, x + i * u, y + 0.8, INK, 0.4); return s; };
    var spool = function (x, y, s, n) { return P.at(x, y, s, D.rect(-5, -5.4, 10, 2, '#c98a52', 0.7, 'stroke="' + INK + '" stroke-width=".4"') + D.rect(-4, -3.4, 8, 6.8, '#ffc928', 0.6, 'stroke="' + INK + '" stroke-width=".4"') + D.path('M-4 -1.700h8M-4 0h8M-4 1.700h8', 'none', 'stroke="#d98c00" stroke-width=".35"') + D.rect(-5, 3.4, 10, 2, '#c98a52', 0.7, 'stroke="' + INK + '" stroke-width=".4"')); };
    var mini = function (x, y, w, l, u, c, gold) { var s = '', i, j; for (j = 0; j < l; j++) for (i = 0; i < w; i++) s += D.rect(x - w * u / 2 + i * u, y + j * u, u, u, (i + j) % 2 ? P.light(c, 0.34) : c); return s + D.rect(x - w * u / 2, y, w * u, l * u, 'none', 0, 'stroke="' + (gold ? '#ffc928' : INK) + '" stroke-width="' + (gold ? 0.9 : 0.4) + '"'); };
    var wall = function () { var s = '', i, xs = [7.5, 18.5, 29.5, 70.5, 81.5]; for (i = 0; i < X.total; i++) { var q = X.memo.wall[i], x = xs[i]; if (q) { s += D.rect(x - 4.6, 26.6, 9.2, 11.4, '#ffffff', 0.6, 'stroke="' + INK + '" stroke-width=".35"') + D.circ(x, 27, 0.7, '#e5484d'); var k = Math.min(0.72, 5.6 / Math.max(q[1], q[2])); s += P.at(x, 32.6, 0.3, head(q[0], 'yay', q[3])) + mini(x, 32.4, q[1], q[2], Math.min(k, 5 / q[2]), q[3], true); } } return s; };
    var goal = function () {
      var c = dims(), s = '', n = c[0] * c[1], t = 2 * (c[0] + c[1]), see = help(), x = 88.6, y = 45;
      if (vs) { var g = r.goose, gu = Math.min(2.6, 14.4 / Math.max(g[0], g[1])), line = function (x, y, a, v, col2) { return say(x - 8, y, a, 3.5, col2, 'start') + say(x + 8, y, v, 5, INK, 'end'); }; s += D.rect(78.4, 41, 20.4, 46, '#fffdf6', 1.6, 'stroke="' + INK + '" stroke-width=".45"') + P.at(x, 57.4, 0.6, head(6, 'idle')) + say(x, 45.2, 'Goose', 3.5, '#6a6480') + mini(x, 58.6, g[0], g[1], gu, '#8c93a8', true) + line(x, 79, 'cloth', g[0] * g[1], '#6a6480') + line(x, 85, 'trim', 2 * (g[0] + g[1]), '#b87400');
        return s + D.rect(1.2, 62, 20.4, 18, '#fffdf6', 1.6, 'stroke="' + INK + '" stroke-width=".45"') + say(11.4, 66.4, 'You', 3.5, '#6a6480') + line(11.4, 72.2, 'cloth', see || r.kind === 'thrift' ? n : '?', '#6a6480') + line(11.4, 78, 'trim', see || r.kind === 'race' ? t : '?', '#b87400'); }
      s += D.rect(79, 41, 19.4, 40, '#fffdf6', 1.6, 'stroke="' + INK + '" stroke-width=".45"'); var now = r.kind === 'cloth' ? n : t, ok = now === r.need;
      if (r.kind === 'cloth') s += say(x, 45.6, 'to fly', 3.5, '#6a6480') + mini(x, 48, 2, 2, 4, col) + say(x, 64, r.need, 8.4) + say(x, 68.4, 'squares', 3.6); else s += say(x, 45.6, 'gold trim', 3.5, '#6a6480') + spool(x, 52.6, 0.9) + say(x, 65.4, r.need, 8.4) + say(x, 69.4, 'all round', 3.4);
      return s + D.line(81, 71.400, 96.4, 71.400, INK, 0.3, 'opacity=".4"') + say(x, 77.8, see ? 'now ' + now : 'now ?', 4.4, see ? (ok ? '#0f8a5f' : now > r.need ? '#d6341f' : INK) : '#8a84a0');
    };
    var shop = function () {
      var c = dims(), w = c[0], l = c[1], x0 = CX - w * U / 2, x1 = CX + w * U / 2, y1 = Y0 + l * U, s = wall(), i, two = X.teach >= 2 || X.help, on = X.started();
      s += ink('M44 ' + (Y0 + 19.5) + 'L41 98M56 ' + (Y0 + 19.5) + 'L59 98M42.500 82H57.500', 0.8) + D.rect(41, Y0 + 18.6, 18, 2.6, '#c98a52', 1, 'stroke="' + INK + '" stroke-width=".45"');
      s += figure('A', h, cape, col, mood, 'translate(' + CX + ' ' + Y0 + ')'); if (!on) return s;
      // the measures: across the bar, and down the left side
      s += tape(x0, Y0 - 0.2, w, U) + paws(h).replace(/^/, '<g transform="translate(' + CX + ' ' + Y0 + ')">') + '</g>' + tape(x0 - 4.4, Y0, l, U, true);
      s += tag(Math.min(x1 + 8, vs ? 70 : 71), Y0 - 4.6, w + ' wide', r.by === 'wide' || vs ? '#ffe27a' : '#ffffff', 14.5) + tag(Math.max(9, x0 - 12.4), lim(Y0 + l * U / 2, Y0 + 8, 56), l + ' long', r.by === 'long' || vs ? '#ffe27a' : '#ffffff', 14.5);
      // helping: the running total beside every row, or how much trim each side takes
      if (two && r.kind === 'cloth') for (i = 1; i <= (r.by === 'long' ? l : w); i++) s += r.by === 'long' ? D.text(x1 + 3.6, Y0 + i * U - 1.2, i * w, 3.4, i * w > r.need ? '#d6341f' : INK, 'middle', '#fffaf1') : D.text(x0 + i * U - U / 2, y1 + 4.4, i * l, 3.2, i * l > r.need ? '#d6341f' : INK, 'middle', '#fffaf1');
      if (two && (r.kind === 'trim' || vs)) s += D.text(x0 + Math.max(2, w * U * 0.2), y1 + 5, w, 4.2, '#b87400', 'middle', '#fffaf1') + (vs && w < 3 ? '' : D.text(x1 + 4, Y0 + l * U * 0.62 + 2, l, 4.2, '#b87400', 'middle', '#fffaf1'));
      return s + goal();
    };
    // one flying figure: body, bar, cloth, badge, paws, head. The cloth and the badge are redrawn on every frame
    var figure = function (id, who, cl, c, m, tr, kick) { return '<g data-k="f' + id + '" transform="' + tr + '">' + body(who, kick) + D.rect(-cl.w * cl.u / 2 - 1.2, -0.9, cl.w * cl.u + 2.4, 1.8, '#c98a52', 0.9, 'stroke="' + INK + '" stroke-width=".4"') + '<g data-k="c' + id + '">' + cl.draw(edge(id)) + '</g><g data-k="b' + id + '" transform="' + cl.badge() + '">' + (who === 6 ? '' : D.pic(X.pick(), 0, 0, Math.min(9, cl.w * cl.u * 0.6, cl.l * cl.u * 0.8))) + '</g>' + paws(who) + '<g data-k="h' + id + '">' + head(who, m, c) + '</g></g>'; };
    var edge = function (id) { var c = dims(), full = 2 * (c[0] + c[1]); if (id === 'G') return { trim: 99 }; if (!X.started() || r.kind === 'cloth') return {}; if (vs) return { trim: full }; var sewn = show ? show.sewn == null ? r.need : show.sewn : help() ? r.need : 0; return { trim: sewn, fray: sewn > 0 }; };
    var wire = function () { refs = {}; Array.prototype.forEach.call(V.sprite.el.querySelectorAll('[data-k]'), function (e) { refs[e.getAttribute('data-k')] = e; }); };
    var put = function (svg) { V.set(svg); wire(); };
    var redo = function (id, cl) { if (!refs || !refs['c' + id]) return; refs['c' + id].innerHTML = cl.draw(edge(id)); refs['b' + id].setAttribute('transform', cl.badge()); };

    // ---- the city at dusk: two roofs, a fountain between them, a moon that is good for sitting on
    var city = function (pie) {
      var c = SKIES[sky], g = P.grad([c[2], c[1], c[0]]), s = g.def + D.rect(0, 25, 100, 74, g.url) + P.glow(84, 38, 22, '#fff6d8', 0.8) + D.circ(84, 38, 7, '#fffbe9', 'stroke="' + INK + '" stroke-width=".4"') + D.circ(82, 36.6, 1.3, '#f0e2bd') + D.circ(86.4, 40, 1.8, '#f0e2bd'), i, x = -2, k;
      s += P.cloud(28, 34, 0.9, '#ffffff', 'opacity=".75"') + P.cloud(58, 41, 0.65, '#ffffff', 'opacity=".6"'); for (i = 0; i < 15; i++) { k = 14 + (i * 37 + 11) % 23; s += D.rect(x, 99 - k, 6.6, k, '#ffffff', 0, 'opacity=".32"') + D.path('M' + x + ' 99v-' + k + 'h6.600v' + k, 'none', 'stroke="' + INK + '" stroke-width=".3" opacity=".45"') + D.path('M' + (x + 1.6) + ' ' + (102 - k) + 'h1M' + (x + 4) + ' ' + (102 - k) + 'h1M' + (x + 1.6) + ' ' + (106 - k) + 'h1', 'none', 'stroke="' + INK + '" stroke-width=".7" opacity=".3"'); x += 7; }
      if (!pie) return s;
      s += D.rect(-1, 62, 25, 40, '#ffb0a3', 0) + ink('M-1 62H25V100M-1 64.500H25', 0.55) + D.rect(4, 70, 6, 8, '#fff3c9', 0.5, 'stroke="' + INK + '" stroke-width=".4"') + D.rect(14, 70, 6, 8, '#fff3c9', 0.5, 'stroke="' + INK + '" stroke-width=".4"') + say(12, 86.500, 'CAPES', 4.4) + ink('M22.500 62V43', 0.7) + D.path('M22.500 43.400l-7 2.300 7 2.300z', '#ff6b5e', 'stroke="' + INK + '" stroke-width=".35"');
      s += D.rect(74, 70, 28, 34, '#9fdcd2', 0) + ink('M74 100V70H101M74 72.500H101', 0.55) + D.rect(79, 78, 6, 8, '#fff3c9', 0.5, 'stroke="' + INK + '" stroke-width=".4"') + D.rect(90, 78, 6, 8, '#fff3c9', 0.5, 'stroke="' + INK + '" stroke-width=".4"') + D.pic(r.goal, 94, 65.6, 9);
      return s + ink('M38 99q-1.500 -7 -4 -8.500h29q-2.500 1.500 -4 8.500z', 0.6, '#e8e3f2') + D.oval(48.5, 90.6, 14.4, 2.6, '#7cc8ea', 'stroke="' + INK + '" stroke-width=".5"') + ink('M46 90V84q2.500 -1.600 5 0V90', 0.5, '#e8e3f2') + '<g data-k="jet">' + D.path('M48.500 83q-1 -4 -5 -3M48.500 83q1 -4 5 -3M48.500 83v-5', 'none', 'stroke="#ffffff" stroke-width="1" opacity=".9"') + '</g><g data-k="rope"></g>';
    };
    var bez = function (a, k) { var m = 1 - k; return [0, 1].map(function (i) { return m * m * m * a[0][i] + 3 * m * m * k * a[1][i] + 3 * m * k * k * a[2][i] + k * k * k * a[3][i]; }); }, ez = function (k) { return k * k * (3 - 2 * k); }, part = function (k, a, b) { return lim((k - a) / (b - a), 0, 1); };
    // the show. kind: win, small, big, open (the trim ran out), tail (trim left over)
    var SKY = [[12.5, 50.6], [36, 28], [62, 33], [84, 58.6]], DROP = [[12.5, 50.6], [27, 26], [46, 40], [48, 92]], MOON = [[12.5, 50.6], [32, 70], [56, 46], [84, 42]];
    var pose = function (kind, k) {
      var q = ez(k), p, a = 0, s0 = Math.min(0.6, 24 / Math.max(cape.w * U, 24) * 0.9), s = s0;
      if (kind === 'win') { p = bez(SKY, q); a = 78 * ez(part(k, 0.08, 0.3)) * (1 - ez(part(k, 0.74, 0.96))); }
      else if (kind === 'small') { p = bez(DROP, k * k * 0.6 + k * 0.4); a = 165 * ez(part(k, 0.25, 0.95)); }
      else if (kind === 'big') { p = bez(MOON, q); a = -18 * Math.sin(k * 14) * (1 - k); s = s0 * (1 - 0.6 * q); }
      else if (kind === 'open') { var cut = 0.5; if (k < cut) { p = bez(SKY, ez(k / cut) * 0.5); a = 78 * ez(part(k, 0.05, 0.2)); } else { var o = bez(SKY, 0.5), z = part(k, cut + 0.08, 1); p = [o[0] + (48 - o[0]) * z, o[1] + (92 - o[1]) * z * z]; a = 78 + 92 * z; } }
      else { var c2 = 0.42, A = [22.5, 43]; if (k < c2) { p = bez(SKY, ez(k / c2) * 0.42); a = 78 * ez(part(k, 0.05, 0.2)); } else { var e = part(k, c2, 1), th = 1.35 * Math.cos(e * 11) * Math.pow(1 - e, 1.4) + 0.62; p = [A[0] + Math.sin(th) * 24, A[1] + Math.cos(th) * 24]; a = 180 - th * 57.3 * 0.4; } } return [p[0], p[1] + (kind === 'win' || kind === 'tail' || kind === 'open' ? (0.6 - s0) * 18.6 * (1 - ez(part(k, 0.05, 0.3)) + ez(part(k, 0.75, 1)) * (kind === 'win' ? 1 : 0)) : (0.6 - s0) * 18.6 * (1 - part(k, 0, 0.3))), a, s];
    };
    var ENV = { rest: { x: 0, y: 40, f: 26, d: 0.97, s: 0.1 }, land: { x: 0, y: 70, f: 8, d: 0.96 }, fly: { x: 0, y: 150, f: 330 }, fall: { x: 0, y: -260, f: 90 }, lift: { x: 0, y: -330, f: 70, d: 0.95 }, down: { x: 0, y: 90, f: 5, d: 0.95, floor: 19.4 } };
    var tr = function (q) { return 'translate(' + f(q[0]) + ' ' + f(q[1]) + ') rotate(' + f(q[2]) + ') scale(' + f(q[3]) + ')'; };
    var frame = function (k) {
      var kind = show.kind; show.k = k;
      if (vs) { ['A', 'G'].forEach(function (id) { var c = id === 'A' ? cape : show.goose, at = drop(id, k); refs['f' + id].setAttribute('transform', tr(at)); redo(id, c); }); return; }
      var q = pose(kind, k); if (kind === 'open') { cape.gone = Math.floor(cape.w * cape.l * part(k, 0.16, 0.52)); if (cape.gone && Math.random() < 0.5) fx.boom(st, 'dust', q[0], q[1], { n: 2, colors: [col, P.light(col, 0.4)] }); } refs.fA.setAttribute('transform', tr(q)); redo('A', cape);
      if (kind === 'tail') { var a = q[2] * PI / 180, e = cape.at(0, 0), ex = q[0] + (e[0] * Math.cos(a) - e[1] * Math.sin(a)) * q[3], ey = q[1] + (e[0] * Math.sin(a) + e[1] * Math.cos(a)) * q[3], sag = (1 - part(k, 0.2, 0.42)) * 9; refs.rope.innerHTML = D.path('M22.500 43Q' + f((22.5 + ex) / 2) + ' ' + f((43 + ey) / 2 + sag) + ' ' + f(ex) + ' ' + f(ey), 'none', 'stroke="' + INK + '" stroke-width="1.500"') + D.path('M22.500 43Q' + f((22.5 + ex) / 2) + ' ' + f((43 + ey) / 2 + sag) + ' ' + f(ex) + ' ' + f(ey), 'none', 'stroke="#ffc928" stroke-width="1"'); }
    };
    // two capes, one jump: more cloth, more air, a slower fall
    var fall = function (n) { return lim(0.3 + n * 0.028, 0.36, 1); }, drop = function (id, k) { var c = dims(), mine = c[0] * c[1], his = vs ? r.goose[0] * r.goose[1] : 1, m = Math.max(mine, his), t = (id === 'A' ? mine : his) / m, sc = show && show.s || 0.5; if (t < 1) t = Math.min(t, 0.84); var z = part(k, 0.06, 0.06 + 0.9 * (0.42 + 0.58 * t) * (t < 1 ? 1 : 1.0)), x = id === 'A' ? 32 : 72; return [x + Math.sin(k * 9 + (id === 'A' ? 0 : 2)) * 1.6 * (1 - z), (show && show.y || 46) + (92.6 - 18.6 * sc - (show && show.y || 46)) * z, Math.sin(k * 7 + (id === 'A' ? 0 : 1)) * 5 * (1 - z), sc, z]; };
    var landed = function (id) { return show && drop(id, show.k)[4] >= 0.999; };
    var fly = function (kind, ms, done) {
      show = { kind: kind, k: 0, t: 0, ms: ms }; X.hand.hide(); mood = kind === 'win' ? 'yay' : 'oh'; if (st.sprites.hero) st.sprites.hero.hide();
      if (vs) { var g = r.goose, m = Math.max(cape.w, cape.l, g[0], g[1]); show.goose = new Cloth(g[0], g[1], U, '#8c93a8'); show.s = Math.min(0.62, 24 / (m * U)); show.y = Math.max(46, 34 + m * U * show.s); var c = dims(), floor = D.rect(0, 92.6, 100, 7, '#f3cfa4') + ink('M0 92.600H100', 0.6) + D.oval(32, 92.8, 11, 2.2, '#ff9fb0', 'stroke="' + INK + '" stroke-width=".45"') + D.oval(72, 92.8, 11, 2.2, '#b9bfd0', 'stroke="' + INK + '" stroke-width=".45"');
        put(city(false) + floor + figure('G', 6, show.goose, '#8c93a8', 'idle', tr(drop('G', 0))) + figure('A', h, cape, col, 'idle', tr(drop('A', 0))) + D.rect(18, 26.2, 28, 5.6, '#fffdf6', 1.4, 'stroke="' + INK + '" stroke-width=".4"') + say(32, 30.4, c[0] * c[1] + ' squares', 3.9) + D.rect(58, 26.2, 28, 5.6, '#fffdf6', 1.4, 'stroke="' + INK + '" stroke-width=".4"') + say(72, 30.4, g[0] * g[1] + ' squares', 3.9) + say(32, 98, 'you: trim ' + 2 * (c[0] + c[1]), 3.6) + say(72, 98, 'goose: trim ' + 2 * (g[0] + g[1]), 3.6)); }
      else put(city(true) + figure('A', h, cape, col, mood, tr(pose(kind, 0)), 0));
      show.done = done; if (fx.calm) { for (var i = 0; i < 3; i++) cape.step(0.016, ENV.rest); frame(1); end(); }
    };
    var end = function () { if (show && show.done) { var q = show.done; show.done = null; q(); } };
    var home = function () { show = null; cape.gone = 0; mood = 'idle'; if (st.sprites.hero) st.sprites.hero.show(); X.draw(); };
    // the loop: the cloth never stands still
    var tick = function (now) {
      if (!st.el.isConnected) return; var dt = last ? Math.min(0.034, (now - last) / 1000) : 0.016, e = ENV.rest, k; last = now;
      if (show && show.done) { show.t += dt * 1000; k = Math.min(1, show.t / show.ms); if (vs) e = ENV.lift; else e = show.kind === 'big' ? ENV.lift : (show.kind === 'small' && k > 0.3) || (show.kind === 'open' && k > 0.5) ? ENV.fall : k > 0.06 && k < 0.86 ? ENV.fly : ENV.land; } else if (show && !vs) e = ENV.land;
      var n = dt > 0.02 ? 2 : 1, i; for (i = 0; i < n; i++) { cape.step(0.0165, vs && landed('A') ? ENV.down : e); if (show && show.goose) show.goose.step(0.0165, landed('G') ? ENV.down : e); }
      if (show && show.done) { frame(k); if (vs) ['A', 'G'].forEach(function (id) { if (landed(id) && !show['on' + id]) { show['on' + id] = true; var x = id === 'A' ? 32 : 72; sound(id === 'A' ? 'ding' : 'chop'); fx.boom(st, 'dust', x, 91, { n: 16 }); if (id === 'G' && !landed('A')) X.say('PLONK. The goose is down. You still float!'); if (id === 'A' && !landed('G')) X.say('You are down, and he still floats.'); } }); if (k >= 1) end(); }
      else if (show) { if (vs) { redo('A', cape); redo('G', show.goose); } else redo('A', cape); } else redo('A', cape);
      root.requestAnimationFrame(tick);
    };
    if (!fx.calm) root.requestAnimationFrame(tick);

    var splash = function () { fx.boom(st, 'splash', 48, 90, { n: 46, size: 1.4 }); sound('toot'); fx.shake(st, 1.2); if (refs.fA) refs.fA.setAttribute('transform', 'translate(48.500 90) scale(.5)'); if (refs.cA) { refs.cA.innerHTML = ''; refs.bA.setAttribute('transform', 'scale(0)'); } V.sprite.el.querySelector('svg').insertAdjacentHTML('beforeend', ''); show.wet = true; soak(); };
    var soak = function () { put(city(true) + '<g transform="translate(48.500 90.500) scale(.56)">' + head(h, 'oh', col) + D.pic('🐟', 1, -17, 7) + '</g>' + D.path('M35 91q13.500 4.600 27 0v1.500q-13.500 4 -27 0z', '#a5dcf4')); };
    var paint = function () { if (!show) put(shop()); };
    return {
      begin: function () { cape = new Cloth(dims()[0], dims()[1], U, col); mood = 'idle'; },
      draw: function () { if (X.step() === 0) mood = 'zzz'; else if (X.step() === 1 && mood === 'zzz') mood = 'idle'; if (!show) { var c = dims(); if (fx.calm && X.started()) cape.flat(); if (c[0] !== cape.w || c[1] !== cape.l) cape.make(c[0], c[1]); paint(); } },
      point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved) || X.help)) return null; var v = vs ? (r.good(r.set[d.n]) ? 0 : r.idx(r.best) - d.n) : r.ans - d.n; return !v ? null : [v > 0 ? 76 : 30, 113]; },
      miss: function () {
        var c = dims(), n = c[0] * c[1], t = 2 * (c[0] + c[1]), kind, line;
        if (vs) { X.say('Three, two, one, jump!'); fly('race', 3000, function () { X.say(r.kind === 'race' ? (n === r.goose[0] * r.goose[1] ? 'A tie! Same trim, same cloth.' : 'He had more cloth. Find more squares!') : t === 2 * (r.goose[0] + r.goose[1]) ? 'Same cloth, same trim. No gold left over.' : 'That took even more trim. Make it fatter.'); X.later(3000, function () { home(); X.say(X.askFor()); }); }); return; }
        if (r.kind === 'cloth') { kind = n < r.need ? 'small' : 'big'; line = n < r.need ? 'Plop! ' + n + ' squares. Not enough cloth.' : n + ' squares! Too much wind. Hello, moon.'; } else { kind = t > r.need ? 'open' : 'tail'; line = t > r.need ? 'The trim ran out, and the cape came apart!' : (r.need - t) + ' of trim left over. It got stuck!'; }
        X.say(kind === 'small' ? 'Here we go...' : 'Up we go! Oh.'); fly(kind, kind === 'tail' ? 3600 : 2700, function () { X.say(line); if (kind === 'small' || kind === 'open') splash(); else fx.boom(st, 'star', kind === 'big' ? 84 : 40, kind === 'big' ? 32 : 60, { n: 14 }); X.later(3300, function () { home(); X.say(X.askFor()); }); });
      },
      win: function () {
        var c = dims(), end1 = X.index === X.total - 1; X.memo.wall[X.index] = [h, c[0], c[1], col]; X.say(vs ? 'Three, two, one, jump!' : 'Here we go!');
        fly('win', vs ? 3400 : 2900, function () {
          var x = vs ? 32 : 84, y = vs ? 80 : 56; sound('yes'); fx.boom(st, 'confetti', x, y, { n: 60 }); fx.boom(st, 'star', x, y - 8, { n: 20 }); fx.punch(st, x, y, 1.08); if (refs.hA) refs.hA.innerHTML = head(h, 'yay', col);
          X.say(end1 ? 'That was the best cape I never ate.' : vs ? (r.kind === 'race' ? 'More cloth, more air. The goose is not pleased.' : 'Same cloth, same float. And gold left for a bow tie!') : [HERO[h][0] + ' has landed!', 'What a cape! I did not eat any of it.', 'Perfect. I may have licked it.', 'It flew! The scissors are clapping.'][X.index % 4]); if (end1) fx.finale(X, CAPE.concat(['#ffc928']));
        });
      }
    };
  };
})();
