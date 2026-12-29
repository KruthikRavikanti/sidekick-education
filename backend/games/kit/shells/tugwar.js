/* Sidekick game shell: tugwar. Tug of War, with very long dogs. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Sausage dogs in striped sweaters pull a rope over a bubble bath. One stripe is 1, and a dog pulls as hard as it is long, so 3 + 4 is a 3 dog and a 4 dog
   in one line, and that line is exactly as long as one 7 dog. The = sign stands on the rope. It only stays up when both sides pull the same.
   When they do not, somebody has a bath, comes out fluffy with a pink bow, and shakes the water all over the screen.
   Four jobs for the hands:
     kind: 'same',  left: '5 + 2', start: '2', bench: [7, 5, 1, 4, 3], trap: 9    drag dogs to the right side until it pulls the same.       trap: the total of a 7 put next to the 2
     kind: 'judge', ropes: ['7 = 3 + 4', '4 + 1 = 5 + 2', '6 = 6'], trap: [1]     put a butterfly on every rope that will stay still.         trap: the ropes the slip would pick
     kind: 'grow',  eq: '4 + 5 = ? + 3', trap: 9                                  pull Noodle's tail: he is the missing number.              trap: his length with the slip
     kind: 'pack',  eq: '? × 5 = 10 + 5', trap: 2                                 whole dogs, all the same length: how many?                 trap: the number of dogs with the slip
   A side is a number, a sum ('5 + 2') or rows ('4 × 3' is 4 dogs of 3, one above the other. They line up when they pull).
   Round keys: kind and its keys, hide (judge: the dogs wait behind a hedge); teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), prizes (six emoji), sky ('park' | 'sunset' | 'snow' | 'night'), rounds (3 to 6). */
(function () {
  'use strict';
  var root = typeof window !== 'undefined' ? window : globalThis, S = root.Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, SKY = 'park', serial = 0, doc = root.document;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, n2 = function (v) { return Math.round(v * 100) / 100; };
  var LOOKS = {
    park: { sky: ['#6fc9f2', '#bfeafb', '#fff6d6'], far: '#a7dcb0', near: '#7ccb7c', grass: ['#8fd86f', '#4fa850'], tuft: '#3f9444', hz: 44, fence: '#fff7ea', tree: '#5fb04f', dock: ['#e0a868', '#c98c4c'] },
    sunset: { sky: ['#8f6bd1', '#ff9f8e', '#ffe2a6'], far: '#c98bb0', near: '#a86a9c', grass: ['#9ac45e', '#5b8f47'], tuft: '#4b7d3d', hz: 40, fence: '', tree: '#7a9a45', dock: ['#d99a63', '#b8774a'] },
    snow: { sky: ['#7f9fe8', '#c6d7fb', '#ffe6ee'], far: '#c3cdf0', near: '#dfe6fb', grass: ['#ffffff', '#cdd9f5'], tuft: '#b9c8ec', hz: 44, fence: '#c98f6a', tree: '#5d8f94', dock: ['#c98f5e', '#a9713f'] },
    night: { sky: ['#1d2459', '#41408f', '#a46fb0'], far: '#39437f', near: '#2d4f6e', grass: ['#3f8a63', '#22583f'], tuft: '#1d4a38', hz: 42, fence: '', tree: '#2f6b5c', dock: ['#c78a5a', '#9a6240'] }
  };

  /* ------------------------------------------------------------ the dogs. Front at (0, 0) on the ground, looking left, exactly n * u long */
  var FUR = [['#c98850', '#f3d3a6', '#8a5227'], ['#6b4a3c', '#d99a5b', '#4a2f26'], ['#e9b872', '#fff0d2', '#c98a44'], ['#b9643a', '#f5cfa5', '#7f3f20'], ['#8f8794', '#e6dfe6', '#5f5868']];
  var WOOL = [['#ff8a5c', '#ffe9c9'], ['#ff9ec4', '#ffe0ee'], ['#ff6f7d', '#ffd6d6'], ['#3fae9d', '#c8f1e4'], ['#9468d8', '#e3d2fb'], ['#ffb01f', '#fff0bd'], ['#3a8be0', '#cfe7ff'], ['#e5533c', '#ffdcbc'], ['#58a641', '#def4bf'], ['#d6458d', '#ffd2e8'], ['#3557a8', '#ffdf85']];
  function dog(n, u, o) {
    o = o || {}; var h = o.h || 1, f = FUR[o.noodle ? 0 : n % 5], w = WOOL[o.noodle ? 0 : Math.min(10, n)], W = Math.max(n * u, 2.6 * h), L = 2.7 * h, T = 6.6 * h, top = -(L + T), id = 'dg' + (serial += 1), s = '', i, j, m = o.mood || 'idle', q = function (v) { return n2(v * h); }, g = P.grad([P.light(f[0], 0.25), f[0], P.dark(f[0], 0.14)]);
    var leg = function (x, back) { return D.rect(x - q(0.85), -L - q(0.6), q(1.7), L + q(0.5), back ? P.dark(f[0], 0.16) : f[0], q(0.8)) + D.oval(x - q(0.35), -q(0.35), q(1.25), q(0.62), back ? P.dark(f[1], 0.12) : f[1]); }, lx = W < q(5.4) ? [W * 0.28, W * 0.28 + q(1), W * 0.72, W * 0.72 + q(1)] : [q(1.5), q(2.9), W - q(2.7), W - q(1.3)];
    s += g.def + D.oval(W / 2, 0, W / 2 + q(0.6), q(0.6), 'rgba(40,20,40,.16)') + '<g class="tw-tail">' + D.path('M' + n2(W - q(0.7)) + ' ' + n2(top + q(1.6)) + 'q' + q(2.4) + ' ' + q(-0.8) + ' ' + q(1.3) + ' ' + q(-4.6), 'none', 'stroke="' + f[0] + '" stroke-width="' + q(1.25) + '"') + '</g>' + leg(lx[1], true) + leg(lx[3], true);
    if (o.wet) { // after the bath: very clean, very fluffy, not amused
      var p = Math.max(2, Math.round(W / q(2.4))); for (i = 0; i <= p; i++) for (j = 0; j < 2; j++) s += D.circ(q(1) + (W - q(2)) * i / p, top + q(2 + j * 2.9), q(2.6 + (i * 7 + j * 3) % 3 * 0.25), j ? P.dark(P.light(f[0], 0.62), 0.05) : P.light(f[0], 0.68)); s += leg(lx[0]) + leg(lx[2]);
    } else {
      s += leg(lx[0]) + leg(lx[2]) + '<clipPath id="' + id + '"><rect x="0" y="' + n2(top) + '" width="' + n2(W) + '" height="' + n2(T) + '" rx="' + n2(Math.min(q(2.6), W / 2)) + '"/></clipPath><g clip-path="url(#' + id + ')">' + D.rect(0, top, W, T, g.url);
      for (i = 0; i < n; i++) s += D.rect(i * u, top, u + 0.05, T, w[i % 2]);
      var cols = Math.max(1, Math.round(u / q(1.35))), kn = '', cw = u / cols; for (i = 0; i < n * cols; i++) for (j = 0; j < 5; j++) kn += 'M' + n2((i + 0.12) * cw) + ' ' + n2(top + T * (j + 0.18) / 5) + 'l' + n2(cw * 0.38) + ' ' + n2(T * 0.11) + 'l' + n2(cw * 0.38) + ' ' + n2(-T * 0.11);
      if (kn) s += D.path(kn, 'none', 'stroke="#5b2a1a" stroke-width="' + q(0.16) + '" opacity=".22"'); for (i = 1; i < n; i++) s += D.line(i * u, top, i * u, top + T, P.dark(w[0], 0.3), 0.18, 'opacity=".5"');
      s += D.rect(0, top, W, q(1.5), '#ffffff', 0, 'opacity=".22"') + D.rect(0, -L - q(1), W, q(1), P.dark(w[0], 0.25), 0, 'opacity=".5"') + '</g>';
    }
    var hx = q(1.5), hy = top - q(1.5), hg = P.grad([P.light(f[0], 0.4), f[0], P.dark(f[0], 0.12)], 'ball'), hs = hg.def, ink = '#2b1a1a', ex = [hx - q(1.75), hx + q(0.75)], ey = hy - q(0.75), st = 'stroke="' + ink + '" stroke-width="' + q(0.42) + '"', at = function (x, y) { return n2(x) + ' ' + n2(y); };
    hs += D.path('M' + at(hx - q(2.3), hy - q(2.4)) + 'q' + q(-2.4) + ' ' + q(0.4) + ' ' + q(-1.5) + ' ' + q(3.6), 'none', 'stroke="' + (o.wet ? P.light(f[2], 0.35) : f[2]) + '" stroke-width="' + q(1.5) + '"');
    if (o.wet) for (i = 0; i < 7; i++) hs += D.circ(hx + Math.cos(i * 0.9 + 2.6) * q(2.7), hy + Math.sin(i * 0.9 + 2.6) * q(2.7), q(1.5), P.light(f[0], 0.68));
    hs += D.circ(hx, hy, q(3.3), o.wet ? P.light(f[0], 0.55) : hg.url) + D.oval(hx - q(2.3), hy + q(1.1), q(2.3), q(1.6), f[1]) + D.oval(hx - q(4.1), hy + q(0.3), q(0.95), q(0.75), ink) + D.oval(hx - q(4.3), hy + q(0.05), q(0.3), q(0.2), '#ffffff', 'opacity=".8"');
    if (m === 'pull') hs += D.path('M' + at(ex[0] - q(0.7), ey - q(0.6)) + 'l' + q(1.3) + ' ' + q(0.6) + 'l' + q(-1.3) + ' ' + q(0.6) + 'M' + at(ex[1] + q(0.7), ey - q(0.6)) + 'l' + q(-1.3) + ' ' + q(0.6) + 'l' + q(1.3) + ' ' + q(0.6), 'none', st) + D.oval(hx + q(1.3), hy + q(1.1), q(0.9), q(0.65), '#ff8f8f', 'opacity=".8"');
    else if (m === 'yay' || m === 'sleep') { var e = m === 'yay' ? [0.3, -1.3] : [-0.2, 1.1]; hs += D.path('M' + at(ex[0] - q(0.7), ey + q(e[0])) + 'q' + q(0.7) + ' ' + q(e[1]) + ' ' + q(1.4) + ' 0M' + at(ex[1] - q(0.7), ey + q(e[0])) + 'q' + q(0.7) + ' ' + q(e[1]) + ' ' + q(1.4) + ' 0', 'none', st) + D.oval(hx + q(1.3), hy + q(1.1), q(0.9), q(0.65), '#ff9a9a', 'opacity=".6"'); }
    else { var big = m === 'wow'; ex.forEach(function (x) { hs += D.oval(x, ey, q(0.72), q(big ? 1.1 : 0.9), big ? '#ffffff' : ink) + (big ? D.circ(x, ey, q(0.4), ink) : D.circ(x + q(0.2), ey - q(0.32), q(0.28), '#ffffff')) + (o.wet ? D.rect(x - q(0.95), ey - q(1.2), q(1.9), q(1.05), P.light(f[0], 0.4), 0.2) : ''); }); }
    hs += o.wet ? D.path('M' + at(hx - q(3.3), hy + q(2.1)) + 'q' + q(0.6) + ' ' + q(-0.8) + ' ' + q(1.2) + ' 0t' + q(1.2) + ' 0', 'none', st) : m === 'yay' ? D.path('M' + at(hx - q(3.4), hy + q(1.7)) + 'q' + q(1.2) + ' ' + q(1.6) + ' ' + q(2.6) + ' ' + q(0.1), ink) + D.oval(hx - q(2.2), hy + q(2.7), q(0.7), q(0.9), '#ff7a90') : D.path('M' + at(hx - q(3.5), hy + q(1.7)) + 'q' + q(1.3) + ' ' + q(1) + ' ' + q(2.6) + ' ' + q(-0.2), 'none', st);
    hs += D.path('M' + at(hx + q(1.5), hy - q(2.7)) + 'q' + q(3.1) + ' ' + q(0.1) + ' ' + q(3) + ' ' + q(4.4) + 'q' + q(-0.2) + ' ' + q(2.6) + ' ' + q(-1.7) + ' ' + q(2.2) + 'q' + q(-1.5) + ' ' + q(-0.5) + ' ' + q(-1.1) + ' ' + q(-3) + 'q' + q(-0.1) + ' ' + q(-2.4) + ' ' + q(-0.2) + ' ' + q(-3.6) + 'z', o.wet ? P.light(f[2], 0.35) : f[2]);
    if (o.wet) hs += D.path('M' + at(hx + q(0.2), hy - q(3.4)) + 'l' + q(-1.9) + ' ' + q(-1.4) + 'v' + q(2.6) + 'zl' + q(1.9) + ' ' + q(-1.4) + 'v' + q(2.6) + 'z', '#ff6fa5') + D.circ(hx + q(0.2), hy - q(3.4), q(0.55), '#ffd23f');
    if (o.noodle && !o.wet) hs += D.rect(hx - q(1.4), hy + q(2.7), q(3.6), q(1.1), '#e63946', q(0.5)) + D.circ(hx - q(0.5), hy + q(4), q(0.75), '#ffd23f');
    // the name tag: how long the dog is, and how hard it pulls
    if (o.tag !== false && !o.wet) { var r = q(n > 1 || o.noodle ? 2.3 : 1.9), tx = o.noodle && n > 2 ? W * 0.42 : n > 2 ? W / 2 + Math.min(q(2), W * 0.06) : Math.max(W / 2, q(1.9)), ty = top + T * 0.55; if (n < 3) ty = top + T * 0.72; s += '<g transform="translate(' + at(tx, ty) + ') scale(' + (o.left ? -1 : 1) + ' 1)">' + D.circ(0, 0, r, '#fffdf4', 'stroke="' + P.dark(w[0], 0.35) + '" stroke-width="' + q(0.42) + '"') + K.txt(0, n2(r * 0.52), n, n2(r * (n > 9 ? 1.25 : 1.6)), '#3b2a4a') + '</g>'; }
    return s + '<g class="tw-head">' + hs + '</g>';
  }
  var topOf = function (h) { return -9.3 * h; };

  // the bath. y is where the dogs stand, k the size
  var bath = function (y, k, front) {
    var a = P.grad(['#ffe3ef', '#ff9fc6', '#e8709f']), g = P.grad(['#ffe9a0', '#e0a52c']), s = '', i, w = 8.4 * k, q = function (v) { return n2(v * k); };
    if (!front) return D.oval(50, y - q(1), w, q(2), '#e8709f') + D.oval(50, y - q(0.9), w * 0.9, q(1.5), '#bfeaf7');
    s += a.def + g.def + [-1, 1].map(function (d) { return D.path('M' + n2(50 + d * w * 0.55) + ' ' + n2(y + q(5.6)) + 'q' + n2(d * w * 0.24) + ' ' + q(0.2) + ' ' + n2(d * w * 0.2) + ' ' + q(2.6), 'none', 'stroke="' + g.url + '" stroke-width="' + q(1.5) + '"'); }).join('');
    s += D.path('M' + n2(50 - w) + ' ' + n2(y - q(1)) + 'q' + q(0.3) + ' ' + q(7.4) + ' ' + q(4.4) + ' ' + q(7.4) + 'h' + n2(w * 2 - q(8.8)) + 'q' + q(4.1) + ' 0 ' + q(4.4) + ' ' + q(-7.4) + 'z', a.url) + D.path('M' + n2(50 - w * 0.8) + ' ' + n2(y + q(1.4)) + 'q' + q(0.5) + ' ' + q(3) + ' ' + q(1.6) + ' ' + q(3.8), 'none', 'stroke="#ffffff" stroke-width="' + q(0.7) + '" opacity=".7"') + D.rect(50 - w - q(0.8), y - q(1.9), w * 2 + q(1.6), q(1.8), '#fff0f6', q(0.9)) + D.rect(50 - w - q(0.8), y - q(0.6), w * 2 + q(1.6), q(0.5), '#e8709f', q(0.2), 'opacity=".5"');
    for (i = 0; i < 9; i++) s += D.circ(50 - w * 0.9 + w * 1.8 * i / 8, y - q(1.7 + (i * 5 % 4) * 0.45), q(1.35 + (i * 3 % 4) * 0.28), i % 3 === 1 ? '#e8f7ff' : '#ffffff', 'stroke="#cfe9f7" stroke-width="' + q(0.16) + '"');
    return s;
  };
  // the flag with the = sign. It stands on the rope at (0, 0); len: how high
  var flag = function (len, r) { var a = P.grad(['#ffffff', '#ffeec4']); return a.def + D.line(0, 0, 0, -len, '#8a5a3a', r * 0.24, 'class="tw-pole"') + D.circ(0, 0, r * 0.26, '#8a5a3a') + '<g class="tw-disc" transform="translate(0 ' + n2(-len) + ')">' + D.circ(0, n2(r * 0.12), r * 1.02, '#b0452e') + D.circ(0, 0, r, a.url, 'stroke="#e8623c" stroke-width="' + n2(r * 0.2) + '"') + D.rect(-r * 0.5, -r * 0.36, r, r * 0.24, '#5a2a4a', r * 0.1) + D.rect(-r * 0.5, r * 0.12, r, r * 0.24, '#5a2a4a', r * 0.1) + '</g>'; };
  var fly = function (k, shut) { var c = [['#ff8fc0', '#ffd0e6'], ['#7fb2ff', '#d6e6ff'], ['#ffb84a', '#fff0c4'], ['#8fd6a0', '#e0f8dc'], ['#b79bff', '#ebe0ff']][k % 5], w = function (d) { return '<g transform="scale(' + d + ' 1)"><g class="' + (shut ? '' : 'tw-wing') + '"><path d="M.2 0Q1.200 -5.400 4.800 -4.400T4.200 .2Q2 1 .2 0z" fill="' + c[0] + '"/><path d="M.2 .2Q3 .2 3.600 2.200T.4 1.800z" fill="' + c[0] + '"/><circle cx="3.300" cy="-2.300" r="1" fill="' + c[1] + '"/><circle cx="2.200" cy="1.500" r=".55" fill="' + c[1] + '"/></g></g>'; }; return w(1) + w(-1) + D.rect(-0.45, -2, 0.9, 4.4, '#4a3459', 0.45) + D.path('M0 -1.8q-.4 -1.600 -1.500 -2.100M0 -1.800q.4 -1.600 1.500 -2.100', 'none', 'stroke="#4a3459" stroke-width=".25"'); };
  var STYLE = '<style>.tw-tail{transform-box:fill-box;transform-origin:15% 100%;animation:twt .5s ease-in-out infinite alternate}@keyframes twt{from{transform:rotate(-9deg)}to{transform:rotate(15deg)}}.tw-wing{animation:tww .34s ease-in-out infinite alternate}@keyframes tww{from{transform:scaleX(1)}to{transform:scaleX(.35)}}@media (prefers-reduced-motion:reduce){.tw-tail,.tw-wing{animation:none}}</style>';

  /* ------------------------------------------------------------ the place */
  var FENCE = 44;
  K.look('tugwar', { world: 'sky|none|0||wood|0', host: '🐶', fx: 'whoosh', face: function (m) {
    var up = m === 'yay', oh = m === 'oh', i = '#2b1a1a', s = P.grad(['#e0a56c', '#c98850', '#a96a38'], 'ball'); return s.def + D.path('M26 40Q6 44 10 72t18 8q6 -14 4 -34z', '#8a5227', up ? 'transform="rotate(16 26 40)"' : '') + D.path('M74 40Q94 44 90 72t-18 8q-6 -14 -4 -34z', '#8a5227', up ? 'transform="rotate(-16 74 40)"' : '') + D.oval(50, 48, 30, 31, s.url) + D.oval(50, 64, 20, 15, '#f3d3a6') + D.oval(50, 55, 7, 5, i) + D.oval(48, 53.4, 2, 1.2, '#ffffff', 'opacity=".8"')
      + (up ? D.path('M31 43q6 -8 12 0M57 43q6 -8 12 0', 'none', 'stroke="' + i + '" stroke-width="3.600"') + D.path('M39 65q11 12 22 0z', i) + D.oval(50, 72, 5, 6, '#ff7a90') : oh ? D.circ(37, 41, 6.4, '#ffffff') + D.circ(63, 41, 6.4, '#ffffff') + D.circ(37, 41, 2.8, i) + D.circ(63, 41, 2.8, i) + D.oval(50, 70, 4, 5, i) : D.oval(37, 42, 4.4, 5.6, i) + D.oval(63, 42, 4.4, 5.6, i) + D.circ(38.6, 40, 1.7, '#ffffff') + D.circ(64.6, 40, 1.7, '#ffffff') + D.path('M50 60v4M40 65q5 5 10 0 5 5 10 0', 'none', 'stroke="' + i + '" stroke-width="2.400"')) + D.path('M28 78q22 14 44 0l3 8q-25 15 -50 0z', '#e63946') + D.circ(50, 89, 5, '#ffd23f');
  }, art: function (p) {
    var c = LOOKS[SKY] || LOOKS.park, T = p.T, y = p.top + c.hz, g = P.grad(c.sky), h = P.grad(c.grass), s = g.def + h.def, i, x, night = SKY === 'night', snow = SKY === 'snow', hero = p.H < 100; if (hero) y = 44;
    s += '<rect width="100" height="' + T + '" fill="' + g.url + '"/>'; if (night) { for (i = 0; i < 44; i++) s += D.circ(p.rnd() * 100, p.rnd() * (y - 8), 0.15 + p.rnd() * 0.4, '#ffffff', 'opacity="' + n2(0.4 + p.rnd() * 0.6) + '"'); s += P.moon(84, 15, 5); } else s += P.sun(14, 14, SKY === 'sunset' ? 6 : 4.6, SKY === 'sunset' ? '#ffcf5a' : null) + P.cloud(44, 15, 0.9, '#ffffff', 'opacity=".9"') + P.cloud(76, 24, 0.7, '#ffffff', 'opacity=".75"');
    s += D.path('M0 ' + y + 'V' + (y - 14) + 'Q18 ' + (y - 27) + ' 40 ' + (y - 15) + 'T78 ' + (y - 17) + 'T100 ' + (y - 15) + 'V' + y + 'z', c.far) + D.path('M0 ' + y + 'V' + (y - 6) + 'Q24 ' + (y - 17) + ' 50 ' + (y - 8) + 'T100 ' + (y - 9) + 'V' + y + 'z', c.near);
    [[5, 1.1], [16, 0.8], [84, 0.85], [96, 1.15]].forEach(function (t) { s += snow ? P.pine(t[0], y - 1, t[1], c.tree) + D.path('M' + (t[0] - 2.4) + ' ' + n2(y - 1 - 12.4 * t[1]) + 'l2.400 -4.400 2.400 4.400z', '#ffffff', 'opacity=".9"') : P.tree(t[0], y - 1, t[1], c.tree); });
    // the fence the cats sit on
    if (c.fence) { for (i = 0; i < 17; i++) { x = i * 6.1 - 1; s += D.path('M' + n2(x) + ' ' + (y + 3) + 'v-7.600l2.300 -2 2.300 2v7.600z', c.fence, 'stroke="' + P.dark(c.fence, 0.16) + '" stroke-width=".35"'); if (snow) s += D.oval(x + 2.3, y - 6, 2.2, 0.9, '#ffffff'); } s += D.rect(0, y - 2.6, 100, 1.5, P.dark(c.fence, 0.06)) + D.rect(0, y + 0.4, 100, 1.5, P.dark(c.fence, 0.06)); }
    s += D.path('M0 ' + (y + 2.4) + 'Q30 ' + (y + 0.6) + ' 60 ' + (y + 2.6) + 'T100 ' + (y + 1.6) + 'V' + T + 'H0Z', h.url) + P.grass(0, y + 3.6, 100, c.tuft, 44);
    for (i = 0; i < 26; i++) { x = p.rnd() * 100; var z = y + 8 + p.rnd() * (T - y - 12); s += snow ? D.oval(x, z, 1.5 + p.rnd() * 3, 0.4 + p.rnd() * 0.4, '#b9c8ec', 'opacity=".5"') : i % 5 === 0 ? P.flower(x, z, 0.42, ['#ff9fb8', '#ffffff', '#ffd23f', '#cbb2ff'][i % 4]) : P.grass(x, z, 3, c.tuft, 2); }
    if (night) for (i = 0; i < 9; i++) { x = 3 + i * 11.8; var b = y - (hero ? 21 : 15) + Math.sin(i / 8 * Math.PI) * 5; s += (i < 8 ? D.path('M' + n2(x) + ' ' + n2(b) + 'q5.900 2.600 11.800 ' + n2(y - (hero ? 21 : 15) + Math.sin((i + 1) / 8 * Math.PI) * 5 - b), 'none', 'stroke="#141a40" stroke-width=".4"') : '') + P.glow(x, b + 1.6, 5, ['#ffd27a', '#ff9fb8', '#9fe3ff'][i % 3], 0.7) + D.circ(x, b + 1.6, 1.1, '#fff6cf'); } else if (SKY === 'sunset') s += P.bunting(0, y - (hero ? 26 : 15), 100, 12);
    s += P.grass(0, T - 1, 100, c.tuft, 40);
    if (hero) { s += STYLE + D.rect(0, 53, 42, 3, c.dock[0]) + D.rect(58, 53, 42, 3, c.dock[0]) + D.path('M-2 44.400Q24 44 50 44.600T102 44.400', 'none', 'stroke="#f2d7a0" stroke-width="1"') + bath(53, 1, false) + P.at(41, 53, 1, '<g transform="scale(-1 1)">' + dog(9, 4.6, { mood: 'pull', left: true }) + '</g>') + P.at(59, 53, 1, dog(5, 4.6, { mood: 'pull' })) + P.at(82, 53, 1, dog(4, 4.6, { mood: 'yay' })) + P.at(50, 44.6, 1, flag(11, 5)) + bath(53, 1, true) + P.at(51, 26, 1.1, fly(1)) + '<style>.lk-cover .lk-ch{display:none!important}</style>'; }
    return s;
  } });

  /* ------------------------------------------------------------ sums: '5 + 2', '4 × 3', '?' */
  var parse = function (t, where) { t = String(t).replace(/\s*x\s*/g, ' × ').trim(); var m = /^(\?|\d+) × (\?|\d+)$/.exec(t), num = function (v) { return v === '?' ? null : +v; }; if (m) return { rows: true, a: num(m[1]), b: num(m[2]) }; var l = t.split(/\s*\+\s*/); if (!l.length || l.some(function (v) { return !/^(\?|\d+)$/.test(v); })) fail('tugwar', where + ' cannot read "' + t + '"'); return { list: l.map(num) }; };
  var fill = function (e, n) { var f = function (v) { return v == null ? n : v; }; return e.rows ? { rows: true, a: f(e.a), b: f(e.b) } : { list: e.list.map(f) }; };
  var worth = function (e) { return e.rows ? e.a * e.b : e.list.reduce(function (a, b) { return a + b; }, 0); };
  var show = function (e) { var f = function (v) { return v == null ? '?' : String(v); }; return e.rows ? f(e.a) + '\u00a0×\u00a0' + f(e.b) : e.list.length ? e.list.map(f).join('\u00a0+\u00a0') : '?'; };   // the spaces never break a line
  var lengths = function (e) { if (!e.rows) return e.list.slice(); var o = [], i; for (i = 0; i < e.a; i++) o.push(e.b); return o; };
  var sides = function (t, where) { var s = String(t).split('='); if (s.length !== 2) fail('tugwar', where + ' needs one = in "' + t + '"'); return [parse(s[0], where), parse(s[1], where)]; };
  // the dogs of one side, nearest to the middle first. who(i): something extra for number i
  var team = function (e, side, who) { var l = lengths(e).map(function (n, i) { var g = { n: n, side: side, key: (side < 0 ? 'l' : 'r') + i, i: i }, w = who && who(i); if (w) for (var k in w) g[k] = w[k]; return g; }); return side < 0 ? l.reverse() : l; };

  /* ------------------------------------------------------------ one rope with two teams. It breathes, leans, slides and splashes */
  var arena = function (X, o) {
    var st = X.stage, V = K.view(X, 0, 26, 100, 98, o.z || 5, true), A = { y: o.y, h: o.h, u: o.u, eq: o.eq, k: o.k || o.h, r: o.r || 5, rowH: o.rowH || 9, dogs: [], shift: 0, goal: 0, from: 0, phase: 'rest', t0: 0, tense: 0, fall: 0, lined: false, wet: 0, token: 0, boing: 0, jolt: 0, lean: 0, hedge: 0, hd: 0, mid: 0, eqy: o.eq }, at = {}, node = {}, now = 0;
    var g0 = A.g0 = 9 * A.k + 0.4, cal = fx.calm;
    A.svg = function () { return V.sprite; };
    A.set = function (list) {
      var stacked = !A.lined, off = { l: 0, r: 0 }, row = { l: 0, r: 0 }, used = {}; A.dogs = list;
      list.forEach(function (g) { var s = g.side < 0 ? 'l' : 'r', q = at[g.key], tx = g.row != null && stacked ? 0 : off[s], ty = g.row != null && stacked ? g.row * A.rowH : 0; used[g.key] = 1; if (!q) q = at[g.key] = { x: tx + (g.enter || 0), y: ty, tx: tx, ty: ty }; q.tx = tx; q.ty = ty; if (cal) { q.x = tx; q.y = ty; } g.p = q; off[s] += g.n * A.u; row[s] += 1; }); Object.keys(at).forEach(function (k) { if (!used[k]) delete at[k]; });
      var tall = list.reduce(function (a, g) { return Math.max(a, g.p.ty); }, 0); A.midTo = tall / 2; A.eqTo = A.lined && o.eqLine ? o.eqLine : A.eq; if (cal || !node.r1) { A.mid = A.midTo; A.eqy = A.eqTo; } if (cal) A.hd = A.hedge;
      var s = STYLE + (o.under || '') + bath(A.y, A.k, false) + '<g class="tw-hold">' + list.map(function (g) { var wet = A.wet && g.side === A.wet; return '<g class="tw-dog">' + dog(g.n, A.u, { h: A.h, mood: A.mood ? A.mood(g) : g.mood, wet: wet, noodle: g.noodle, left: g.side < 0 }) + '</g>'; }).join('') + '</g>';
      s += D.path('', 'none', 'class="tw-r1" stroke="#a8743a" stroke-width="' + n2(1.25 * A.h) + '"') + D.path('', 'none', 'class="tw-r2" stroke="#f6dfae" stroke-width="' + n2(0.8 * A.h) + '" stroke-dasharray="' + n2(1.1 * A.h) + ' ' + n2(1.2 * A.h) + '"') + '<g class="tw-flag">' + flag(A.y + topOf(A.h) - A.eq, A.r) + '</g>' + bath(A.y, A.k, true) + (o.over || '') + (o.pom && !(A.wet && A.wet === o.pom) ? pom(list, A.h, A.u) : '') + (A.extra || '');
      V.set(s); var el = V.sprite.el; node = { dogs: [].slice.call(el.querySelectorAll('.tw-dog')), r1: el.querySelector('.tw-r1'), r2: el.querySelector('.tw-r2'), flag: el.querySelector('.tw-flag'), pole: el.querySelector('.tw-pole'), disc: el.querySelector('.tw-disc'), pom: el.querySelector('.tw-pom'), hedge: el.querySelector('.tw-hedge') }; A.paint();
    };
    // where a dog is now: [x of its nose end, y, drop into the bath 0 to 1, turn]
    var pose = function (g, i) {
      var q = g.p, W = g.n * A.u, x = 50 + g.side * (g0 + q.x) + A.shift, f = g.side * (x - 50), pulled = A.shift * g.side < -0.5, k = pulled ? clamp((g0 + 2 - f - Math.min(W, 10) / 2) / (g0 + 1), 0, 1) : 0, a = 0;
      var up = A.wet === g.side ? (cal ? 1 : clamp((now - A.wetAt) / 360, 0, 1)) : 0; if (pulled) a = -Math.sin(k * Math.PI) * 13 * (1 - up); else if (A.fall && A.shift * g.side > 0.5) a = A.fall * Math.min(30, 150 / Math.max(4, W)); if (A.jolt) a += Math.sin(now / 22 + i) * 7 * A.jolt * (A.wet === g.side ? 1 : 0.15);
      return { x: x, y: A.y - q.y + k * (6.4 - 4.6 * up) * A.k, a: a, W: W };
    };
    A.paint = function () {
      if (!node.r1) return; var L = [], R = [], mx = -0.8 * A.h, my = topOf(A.h) + 0.3 * A.h, live = !cal;
      A.dogs.forEach(function (g, i) {
        var p = pose(g, i), el = node.dogs[i], sk = -A.tense * 9 + (live ? A.tense * Math.sin(now / 55 + i * 2) * 1.6 : 0), sy = 1 + (live ? Math.sin(now / 420 + i * 1.3) * 0.014 : 0), sx = g.noodle && A.boing ? 1 + Math.sin(now / 38) * 0.07 * A.boing : 1; if (!el) return;
        el.setAttribute('transform', 'translate(' + n2(p.x) + ' ' + n2(p.y) + ') scale(' + g.side + ' 1) rotate(' + n2(p.a) + ' ' + n2(p.W) + ' 0) skewX(' + n2(sk) + ') scale(' + n2(sx) + ' ' + sy.toFixed(3) + ')');
        if (g.noodle && node.pom) { node.pom.setAttribute('transform', el.getAttribute('transform')); }
        var rad = p.a * Math.PI / 180, dx = mx + my * Math.tan(sk * Math.PI / 180) - p.W, m = [p.W + dx * Math.cos(rad) - my * Math.sin(rad), dx * Math.sin(rad) + my * Math.cos(rad)]; (g.side < 0 ? L : R).push([p.x + g.side * m[0], p.y + m[1], g.p.y]);
      });
      var still = A.phase === 'still', cx = 50 + A.shift, near = function (l) { return l.length ? l.reduce(function (a, q) { return a + q[1] + (A.lined ? 0 : 0); }, 0) / l.length : A.y + topOf(A.h); }, stacked = L.some(function (q) { return q[2] > 1; }) || R.some(function (q) { return q[2] > 1; }), sag = (1 - A.tense) * 3 * A.h + (live && still ? Math.sin(now / 26) * 0.22 : 0), cy = A.y + topOf(A.h) + 0.3 * A.h - A.mid + sag + (A.fall ? A.fall * 3 * A.h : 0), d = '', len = cy - A.eqy;
      var arm = function (l, side) { if (!l.length) return 'M' + n2(cx) + ' ' + n2(cy) + 'Q' + n2(cx + side * g0 * 0.7) + ' ' + n2(cy + 2) + ' ' + n2(50 + side * (g0 + 3)) + ' ' + n2(A.y - 0.8) + 'q' + n2(side * 5) + ' -1.600 ' + n2(side * 10) + ' .1t' + n2(side * 5) + ' -.4'; if (stacked) return l.map(function (q) { return 'M' + n2(cx) + ' ' + n2(cy) + 'Q' + n2(cx + side * g0 * 0.45) + ' ' + n2(q[1] + sag) + ' ' + n2(q[0]) + ' ' + n2(q[1]) + 'l' + n2(side * 3) + ' .4'; }).join(''); return 'M' + n2(cx) + ' ' + n2(cy) + 'Q' + n2((cx + l[0][0]) / 2) + ' ' + n2((cy + l[0][1]) / 2 + sag * 0.6) + ' ' + n2(l[0][0]) + ' ' + n2(l[0][1]) + l.slice(1).map(function (q) { return 'L' + n2(q[0]) + ' ' + n2(q[1]); }).join('') + 'q' + n2(side * 1.6 * A.h) + ' 0 ' + n2(side * 2.4 * A.h) + ' ' + n2(1.8 * A.h); };
      d = arm(L, -1) + arm(R, 1); node.r1.setAttribute('d', d); node.r2.setAttribute('d', d);
      node.pole.setAttribute('y2', n2(-len)); node.disc.setAttribute('transform', 'translate(0 ' + n2(-len) + ')'); node.flag.setAttribute('opacity', n2(clamp(2.4 - A.fall * 2.4, 0, 1))); if (node.hedge) { node.hedge.setAttribute('transform', 'translate(0 ' + n2(A.hd * 13 * A.h) + ')'); node.hedge.setAttribute('opacity', n2(1 - A.hd)); } node.flag.setAttribute('transform', 'translate(' + n2(cx) + ' ' + n2(cy) + ') rotate(' + n2(A.lean * 2.6 + (A.fall ? -Math.sign(A.goal) * 88 * A.fall : 0) + (live && !still && !A.fall ? Math.sin(now / 500 + A.y) * 1.6 : 0)) + ')');
      if (A.onPaint) A.onPaint(L, R);
    };
    A.rest = function () { A.token += 1; A.phase = 'rest'; A.shift = 0; A.goal = 0; A.tense = 0; A.fall = 0; A.wet = 0; A.jolt = 0; A.lined = false; A.hedge = 0; if (cal) A.paint(); };
    // pull! diff is right take away left. done(sign) runs when it is over
    A.pull = function (diff, wait, done, line) {
      A.rest(); var t = A.token += 1, on = function (ms, fn) { if (cal) { if (t === A.token) fn(); return; } X.sk.after(wait + ms, function () { if (t === A.token) fn(); }); }, s = Math.sign(diff), lose = A.dogs.filter(function (g) { return g.side === -s; })[0], W0 = lose ? Math.min(lose.n * A.u, 26) : 6;
      if (line) A.lined = true; A.hedge = 1; if (A.again) A.again(); var lag = line ? 900 : 0;
      on(lag + 40, function () { A.phase = 'hold'; sound('tick'); if (A.again) A.again(); });
      if (!s) { on(lag + 900, function () { A.phase = 'still'; A.tense = 1; A.lean = 0; if (A.again) A.again(); done(0); }); return; }
      on(lag + 800, function () { A.phase = 'go'; A.from = now; A.goal = s * clamp(g0 + W0 / 2, 13, 23); if (cal) { A.shift = A.goal; A.fall = 1; } sound('chop'); });
      on(lag + 1330, function () { fx.boom(st, 'splash', 50, A.y - 2, { n: 46, size: 1.3 * A.k + 0.2, colors: ['#ffffff', '#d7f5ff', '#8fdcff', '#ffd6e8'] }); fx.boom(st, 'bubble', 50, A.y - 4, { n: 16, size: 1.2 }); fx.shake(st, 1.4); sound('no'); });
      on(lag + 1560, function () { A.phase = 'over'; A.wet = -s; A.wetAt = now; if (A.again) A.again(); done(s); });
      on(lag + 2300, function () { A.jolt = 1; sound('air'); lens(st); fx.boom(st, 'splash', 50, A.y - 8, { n: 34, size: 1.4 }); });
    };
    A.step = function (dt, t) {
      now = t; var hold = A.phase === 'hold' || A.phase === 'still' || A.phase === 'go'; A.tense += ((hold ? 1 : A.phase === 'over' ? 0 : A.live ? 0.55 : 0) - A.tense) * Math.min(1, dt * 7);
      if (A.phase === 'go' || A.phase === 'over') { var k = clamp((t - A.from) / 700, 0, 1); A.shift = A.goal * k * k; A.fall = clamp((t - A.from - 420) / 380, 0, 1); } else if (A.phase === 'rest') { var to = A.live ? clamp((A.diff || 0) * 1.1, -6, 6) : 0; A.shift += (to - A.shift) * Math.min(1, dt * 5); A.lean += (A.shift * 0.55 - A.lean) * Math.min(1, dt * 6); } else if (A.phase === 'hold') { A.shift = A.shift * 0.9 + Math.sin(t / 70) * 0.22; A.lean = Math.sin(t / 60) * 1.4; } else { A.shift *= 0.8; A.lean *= 0.8; }
      var es = Math.min(1, dt * 5); A.mid += (A.midTo - A.mid) * es; A.eqy += (A.eqTo - A.eqy) * es; A.hd += (A.hedge - A.hd) * Math.min(1, dt * 9); A.boing = Math.max(0, A.boing - dt * 2.2); A.jolt = Math.max(0, A.jolt - dt * 0.75); Object.keys(at).forEach(function (q) { q = at[q]; var e = Math.min(1, dt * 9); q.x += (q.tx - q.x) * e; q.y += (q.ty - q.y) * Math.min(1, dt * 5); }); A.paint();
    };
    return A;
  };
  // Noodle's tail goes up behind the next dog and ends in a big pom-pom: that is what a finger pulls
  function pom(list, h, u) { var g = list.filter(function (q) { return q.noodle; })[0], W, i, s, q = function (v) { return n2(v * h); }; if (!g) return ''; W = Math.max(g.n * u, 2.6 * h); s = D.path('M' + n2(W - q(0.6)) + ' ' + q(-8) + 'q' + q(1.6) + ' ' + q(-3) + ' ' + q(0.5) + ' ' + q(-8), 'none', 'stroke="#c98850" stroke-width="' + q(1.1) + '"') + D.circ(W, q(-17), q(2.9), '#c22f3c'); for (i = 0; i < 9; i++) s += D.circ(W + Math.cos(i * 0.7) * q(2.3), q(-17) + Math.sin(i * 0.7) * q(2.3), q(1.05), i % 2 ? '#ff5d6c' : '#e63946'); return '<g class="tw-pom">' + s + D.circ(W, q(-17), q(2.2), '#ff7a86') + D.path('M' + n2(W - q(0.7)) + ' ' + q(-18) + 'l' + q(-1) + ' ' + q(1) + ' ' + q(1) + ' ' + q(1) + 'M' + n2(W + q(0.7)) + ' ' + q(-18) + 'l' + q(1) + ' ' + q(1) + ' ' + q(-1) + ' ' + q(1), 'none', 'stroke="#ffffff" stroke-width="' + q(0.6) + '"') + '</g>'; }
  // the water a wet dog shakes on the camera
  function lens(st) {
    if (fx.calm || !st.el || !st.el.animate) return; var el = doc.createElement('div'), s = '', i, r = Math.random; el.style.cssText = 'inset:0;z-index:42;pointer-events:none'; for (i = 0; i < 15; i++) { var x = 6 + r() * 88, y = 28 + r() * 84, z = 1.6 + r() * 3.6; s += D.path('M' + n2(x) + ' ' + n2(y - z) + 'q' + n2(z * 1.2) + ' ' + n2(z * 0.8) + ' ' + n2(z * 0.9) + ' ' + n2(z * 1.7) + 't' + n2(-z * 0.9) + ' ' + n2(z * 0.9) + ' ' + n2(-z * 0.9) + ' ' + n2(-z * 0.9) + ' ' + n2(z * 0.9) + ' ' + n2(-z * 1.7) + 'z', 'rgba(190,232,250,.72)', 'stroke="#ffffff" stroke-width=".4"') + D.oval(x - z * 0.3, y + z * 0.1, z * 0.18, z * 0.4, '#ffffff'); }
    el.innerHTML = '<svg viewBox="0 0 100 ' + st.H + '" style="width:100%;height:100%">' + s + '</svg>'; st.el.appendChild(el); el.animate([{ opacity: 0, transform: 'scale(1.3)' }, { opacity: 1, transform: 'none', offset: 0.1 }, { opacity: 1, transform: 'translateY(1.500cqw)', offset: 0.6 }, { opacity: 0, transform: 'translateY(9cqw)' }], { duration: 2000 }).onfinish = function () { el.remove(); };
  }
  // runs every rope of a scene, about 60 times a second, and stops by itself when the scene is gone
  var run = function (X, list) { var last = 0, raf = root.requestAnimationFrame, go = function (t) { if (!list[0].svg().el.isConnected) return; var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t; list.forEach(function (A) { A.step(dt, t); }); raf(go); }; if (raf && !fx.calm) raf(go); };

  /* ------------------------------------------------------------ pieces of the picture */
  var sign = function (x, y, t, size, w, soft) { t = String(t); size = size || 6; w = w || Math.max(11, t.length * size * 0.56 + 6); return soft ? D.rect(x - w / 2, y - size * 0.72, w, size * 1.44, '#fffaf0', size * 0.5, 'stroke="#e8623c" stroke-width=".6"') + K.txt(x, y + size * 0.35, t, size, '#4a2a3a') : P.plank(x, y, w, size * 1.6, t, size); };
  var docks = function (y, u, g0, rowsL, rowsR, rowH, h) {
    var c = (LOOKS[SKY] || LOOKS.park).dock, s = '', side, i, r, n = Math.ceil((50 - g0) / u); for (side = -1; side < 2; side += 2) for (r = 0; r < Math.max(1, side < 0 ? rowsL : rowsR); r++) { var yy = y - r * rowH, x0 = 50 + side * g0; if (!r) s += D.rect(side < 0 ? 0 : x0, yy + 2.6 * h, 50 - g0, 1.8 * h, P.dark(c[1], 0.3)); for (i = 0; i < n; i++) { var a = side < 0 ? x0 - (i + 1) * u : x0 + i * u; s += D.rect(a, yy, u - 0.18, (r ? 1.5 : 3) * h, i % 2 ? c[1] : c[0], 0.3); } }
    return s;
  };
  // '4 rows of 3' written next to the rows
  var names = function (e, side, u, g0, y, rowH) { if (!e.rows || !e.a) return ''; var x = 50 + side * (g0 + e.b * u + 4.4), t = y - (e.a - 1) * rowH - rowH * 0.76, b = y - 0.4, w = side * 1.4; return D.path('M' + n2(x - w) + ' ' + n2(t) + 'h' + n2(w) + 'V' + n2(b) + 'h' + n2(-w), 'none', 'stroke="#fff6dc" stroke-width=".8"') + K.txt(x + side * 1.8, (t + b) / 2 - 0.6, e.a + (e.a === 1 ? ' row' : ' rows'), 4.6, '#fff6dc', side < 0 ? 'end' : 'start') + K.txt(x + side * 1.8, (t + b) / 2 + 4.4, 'of ' + e.b, 4.6, '#fff6dc', side < 0 ? 'end' : 'start'); };
  var CATS = [[90, '🐱'], [9, '🐱'], [73, '🐱'], [27, '🐱'], [50, '🐱']];
  var cats = function (X, mood, mad) { if (!(LOOKS[SKY] || LOOKS.park).fence) return ''; var s = '', i, e = { rest: '🐱', splash: '😹', win: '😻', hold: '🙀' }[mood] || '🐱'; for (i = 0; i <= Math.min(4, X.index); i++) s += D.pic(i === mad ? '😾' : e, CATS[i][0], FENCE - 6.6, 8.4, mood === 'rest' ? '' : 'class="k-bob" style="animation-duration:.5s;animation-delay:-' + i * 0.13 + 's"') + D.oval(CATS[i][0] - 2.2, FENCE - 2.6, 1, 0.75, '#ffc83d') + D.oval(CATS[i][0] + 2.2, FENCE - 2.6, 1, 0.75, '#ffc83d'); return s; };
  // friends that landed in earlier rounds and stay
  var naps = function (X, spots) { var s = '', i; for (i = 0; i < Math.min(spots.length, X.memo.naps || 0); i++) s += P.at(spots[i][0], spots[i][1], 0.62, fly(i + 1)); return s; };
  // what a finger can do for fun: dogs bark, cats grumble, the bath pops
  var fun = function (X, A, extra) { var S0 = { mad: -1 }; S0.tap = function (x, y) { var i, hit = extra && extra(x, y); if (hit) return hit; for (i = 0; i <= Math.min(4, X.index); i++) if (!X.nocats && Math.abs(CATS[i][0] - x) < 5.5 && Math.abs(FENCE - 6 - y) < 5.5) { S0.mad = i; sound('no'); fx.note(X.stage, CATS[i][0], FENCE - 10, 'hiss!', '#ffd9a0'); X.sk.after(900, function () { S0.mad = -1; X.draw(); }); X.draw(); return undefined; }
    for (i = 0; i < A.length; i++) { var a = A[i], g; if (Math.abs(x - 50) < 9 * a.k && Math.abs(y - a.y - 1) < 7 * a.k) { sound('pop'); fx.boom(X.stage, 'bubble', x, y - 2, { n: 9 }); return undefined; } if (Math.abs(x - 50) < 7 && Math.abs(y - a.eq) < a.r + 2) { sound('ding'); a.lean = 9; return undefined; } g = a.dogs.filter(function (g) { var s = g.side * (x - 50) - a.g0 - g.p.x, y1 = a.y - g.p.y; return s > -3 && s < g.n * a.u + 1 && y > y1 - 15 * a.h && y < y1 + 2; })[0]; if (g) { sound('toot'); a.jolt = Math.max(a.jolt, 0.5); fx.note(X.stage, 50 + g.side * (a.g0 + g.p.x + g.n * a.u / 2), a.y - g.p.y - 15 * a.h, g.n > 6 ? 'WOOOOF!' : g.n > 2 ? 'woof!' : 'yip!', '#ffffff'); return undefined; } } return null; }; return S0; };
  var nap = function (X, to, k, then) { fx.fly(X.stage, '', [108, 30], to, { html: '<svg viewBox="-6 -6 12 12" style="width:100%">' + STYLE + fly(k) + '</svg>', size: 11, ms: 1100, high: 12, then: then }); };
  // both sides pull the same, so both sides get the same prize
  var prize = function (X, y) { [22, 78].forEach(function (x, i) { X.sk.after(250 + i * 200, function () { fx.fly(X.stage, X.pick(), [50, y - 34], [x, y - 12], { size: 11, ms: 700, high: 12, spin: 360, then: function () { sound('pop'); fx.boom(X.stage, 'star', x, y - 12, { n: 9 }); } }); }); }); };
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; };

  /* ------------------------------------------------------------ the four games */
  var MODES = {
    // drag dogs onto the rope until the right side pulls the same
    same: {
      read: function (o, nm) {
        var l = parse(o.left, nm), s = o.start ? parse(o.start, nm) : { list: [] }, r = { left: l, start: s, bench: o.bench, total: worth(l), base: worth(s), trap: o.trap }; if (!Array.isArray(o.bench) || o.bench.length < 4 || o.bench.length > 6 || !o.bench.every(function (v) { return int(v, 1, 10); })) fail('tugwar', nm + ' needs `bench`: 4 to 6 dogs');
        r.good = K.subset(o.bench, r.total - r.base); r.bad = K.subset(o.bench, r.trap - r.base); if (!r.good) fail('tugwar', nm + ': the bench cannot make ' + r.total); if (!r.bad || r.trap === r.total) fail('tugwar', nm + ' needs a `trap`: another total the bench can make'); r.u = Math.min(3.9, 40.4 / Math.max(r.total, r.trap)); return r;
      },
      data: function () { return { t: [] }; },
      say: function () { return 'Drag dogs to the rope until both sides pull the same!'; },
      ask: function (G) { return 'The left side pulls ' + show(G.r.left) + '. Make your side pull the same!'; },
      action: 'Pull!',
      win: function (G) { return 'Not a wiggle! Both sides pull ' + G.r.total + '. That is what = means.'; },
      why: function (G) { var r = G.r; return r.base ? 'The ' + show(r.start) + ' pulls too! ' + r.base + ' and ' + (r.trap - r.base) + ' make ' + r.trap + '. You need ' + r.total + '.' : r.trap + ' comes next when you count. But = means the same amount!'; },
      how: function (G) { var r = G.r; return ['Every stripe is 1 pull. Count ' + r.total + ' stripes on the left.', { at: r.good.length, say: 'Now your side has ' + r.total + ' stripes too.' }]; },
      lesson: function (G) { var r = G.r, l = ['The = sign means the same amount on both sides.', 'Left: ' + (r.left.list.length > 1 ? show(r.left) + ' is ' : 'the dog has ') + r.total + ' stripes.' + (r.base ? ' You have ' + r.base + ' already.' : '')]; return l.concat([{ at: r.good.length, say: 'Now both sides have ' + r.total + '. The rope stays still!' }]); },
      steps: function (G, slip) { return (slip ? G.r.bad : G.r.good).map(function (i) { return { drag: 'dog' + i, to: 'rope' }; }); },
      check: function (r, d) { return MODES.same.sum(r, d) === r.total; }, trap: function (r, d) { return MODES.same.sum(r, d) === r.trap; }, ready: function (r, d) { return d.t.length > 0; },
      sum: function (r, d) { return d.t.reduce(function (a, i) { return a + r.bench[i]; }, r.base); },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, Y = 74.5, EQ = 50.5, H = 1.2, state = 'rest', landed = false, V = K.view(X, 0, 26, 100, 98, 3, true), A = arena(X, { y: Y, h: H, k: 1.1, u: r.u, eq: EQ }), helper = function () { return X.teach >= 1 || X.help; };
        var still = function () { if (state === 'rest') return; state = 'rest'; A.rest(); };
        var total = function () { return MODES.same.sum(r, d); };
        A.mood = function (g) { return X.won() ? (landed ? 'yay' : 'pull') : A.phase === 'over' ? 'wow' : A.phase !== 'rest' ? 'pull' : 'idle'; }; A.again = function () { X.draw(); };
        // the dogs that wait, in rows
        var spots = [], rows = [[]], wd = 0; r.bench.forEach(function (n, i) { var w = Math.max(10, n * r.u + 3); if (wd + w > 92 && rows[rows.length - 1].length) { rows.push([]); wd = 0; } rows[rows.length - 1].push(i); wd += w + 3; });
        rows.forEach(function (row, q) { var sum = row.reduce(function (a, i) { return a + Math.max(10, r.bench[i] * r.u + 3) + 3; }, -3), x = 50 - sum / 2; row.forEach(function (i) { var w = Math.max(10, r.bench[i] * r.u + 3); spots[i] = [x + w / 2, (rows.length > 1 ? 94.8 : 104) + q * 18.2, w]; x += w + 3; }); });
        var put = function (i) { still(); var at = d.t.indexOf(i); if (at >= 0) { d.t.splice(at, 1); sound('tick'); } else { if (total() + r.bench[i] > 13) { sound('no'); X.say('The rope is full! Send a dog home first.'); return; } d.t.push(i); sound('pop'); fx.boom(st, 'dust', 60 + (total() - r.bench[i] / 2) * r.u, Y, { n: 8, size: 0.8 }); if (helper()) fx.note(st, 76, 58, total(), '#fff2b0'); } d.moved = d.t.length > 0; };
        st.zone({ id: 'rope', x: 54, y: 46, w: 45, h: 36, look: 'ghost', layout: 'free', label: 'Your side of the rope', showLabel: false, onDrop: function (sp) { sp.home(); if (d.t.indexOf(sp.value) < 0) put(sp.value); X.say(X.askFor()); X.draw(); } });
        var box = function (n, gone) { var w = Math.max(10, n * r.u + 3); return '<svg viewBox="' + [-(w - n * r.u) / 2, -17.4, w, 18.2].join(' ') + '" style="width:100%;height:100%;overflow:visible">' + STYLE + (gone ? D.rect(0, -11, n * r.u, 10.6, 'rgba(255,255,255,.28)', 2.4, 'stroke="#fffaf0" stroke-width=".6" stroke-dasharray="1.600 1.200"') + K.txt(n * r.u / 2, -3.8, n, 4.6, '#fffaf0') : dog(n, r.u, { h: H })) + '</svg>'; };
        var dn = null, slid = false, B = r.bench.map(function (n, i) { var sp = X.g(st.sprite({ id: 'dog' + i, html: box(n), w: spots[i][2], h: 18.2, x: spots[i][0], y: spots[i][1], z: 14, drag: true, value: i, kind: 'dog', label: 'A dog that pulls ' + n, tap: function () { if (st.picked) st._pick(null); if (slid || X.won() || !X.started()) return; X.wave += 1; put(i); X.say(X.askFor()); X.draw(); } })); sp.el.addEventListener('pointerdown', function (e) { dn = [e.clientX, e.clientY]; slid = false; }); sp.el.addEventListener('pointermove', function (e) { if (dn && Math.abs(e.clientX - dn[0]) + Math.abs(e.clientY - dn[1]) > 7) slid = true; }); sp.el.addEventListener('pointerup', function () { dn = null; root.setTimeout(function () { slid = false; }, 60); }); return sp; });
        var F = fun(X, [A], function (x, y) { if (x < 54 || Math.abs(y - Y + 7) > 9) return null; var q = A.dogs.filter(function (g) { var s = x - 50 - A.g0 - g.p.x; return g.who != null && s > -2 && s < g.n * r.u + 1; })[0]; return q ? 'dog' + q.who : null; });
        K.touch(st, { x: 1, y: 30, w: 98, h: 52, z: 7, on: function () { return X.started() && !X.won(); }, tap: F.tap }); run(X, [A]);
        var was = [];
        return {
          draw: function () {
            if (!X.started()) return; var sum = total(), mine = r.start.list.concat(d.t.map(function (i) { return r.bench[i]; })), done = X.won() || A.phase === 'over'; A.live = helper(); A.diff = sum - r.total;
            V.set(cats(X, X.won() ? 'win' : A.phase === 'over' ? 'splash' : A.phase === 'rest' ? 'rest' : 'hold', F.mad) + docks(Y, r.u, A.g0, 1, 1, 9, 1.1) + sign(24, EQ, show(r.left), 6.4) + sign(76, EQ, mine.length ? mine.join(' + ') : '?', mine.length > 3 ? 5.2 : 6.4) + (done || helper() ? sign(24, Y + 7.4, 'pulls ' + r.total, 4.2, 0, true) + sign(76, Y + 7.4, 'pulls ' + sum, 4.2, 0, true) : '') + naps(X, [[8, 47], [93, 46.5], [38, 47], [64, 47]]));
            A.set(team(r.left, -1).concat(team({ list: mine }, 1, function (i) { var k = i - r.start.list.length; return k < 0 ? { key: 's' + i } : { key: 'd' + d.t[k], who: d.t[k], enter: 9 }; })));
            B.forEach(function (sp, i) { var gone = d.t.indexOf(i) >= 0; if (was[i] !== gone) { was[i] = gone; sp.set({ html: box(r.bench[i], gone), w: spots[i][2], h: 18.2 }); } });
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || state !== 'rest') return null; var sum = total(), i; if (sum === r.total) return null; i = sum < r.total ? r.good.filter(function (k) { return d.t.indexOf(k) < 0; })[0] : d.t[d.t.length - 1]; return i == null ? null : [spots[i][0] + 2, spots[i][1] + 5]; },
          miss: function () { var sum = total(); state = 'pull'; X.say(sum > r.total ? 'Your side pulls ' + sum + '. Way too strong!' : 'Your side pulls only ' + sum + '. Hold on!'); A.pull(sum - r.total, 0, function (s) { X.say(s > 0 ? 'Splash! The left side gets a bath.' : 'Splash! Your side gets a bath.'); X.draw(); }); X.later(5400, function () { still(); X.say(X.askFor()); }); },
          win: function () { state = 'win'; X.say('Shh! Both sides pull ' + r.total + '. It stays so still...'); A.pull(0, 0, function () { nap(X, [50, EQ - 8.4], X.index + 1, function () { landed = true; A.extra = P.at(50, EQ - 8.4, 1, fly(X.index + 1, true)); sound('ding'); fx.boom(st, 'petal', 50, EQ - 6, { n: 26 }); fx.boom(st, 'ring', 50, EQ, { colors: ['#fff2b0'], size: 1.3 }); X.say('A butterfly can nap on it! A prize for both sides.'); X.draw(); prize(X, Y); }); }); X.memo.naps = (X.memo.naps || 0) + 1; }
        };
      }
    },
    // which ropes will stay still? A butterfly on each of those
    judge: {
      read: function (o, nm) {
        if (!Array.isArray(o.ropes) || o.ropes.length !== 3) fail('tugwar', nm + ' needs three `ropes`'); var r = { hide: !!o.hide, ropes: o.ropes.map(function (t) { var q = sides(t, nm); return { text: show(q[0]) + '\u00a0=\u00a0' + show(q[1]), l: q[0], r: q[1], a: worth(q[0]), b: worth(q[1]) }; }) };
        r.yes = r.ropes.map(function (q) { return q.a === q.b; }); if (!r.yes.some(Boolean)) fail('tugwar', nm + ': one rope at least must stay still'); if (!Array.isArray(o.trap) || !o.trap.length || !o.trap.every(function (v) { return int(v, 0, 2); })) fail('tugwar', nm + ' needs `trap`: the ropes (0 to 2) that the slip picks'); r.trap = r.ropes.map(function (q, i) { return o.trap.indexOf(i) >= 0; }); if (r.trap.join() === r.yes.join()) fail('tugwar', nm + ': the trap is the answer');
        r.u = Math.min(3.9, 41 / Math.max.apply(null, r.ropes.map(function (q) { return Math.max(q.a, q.b); }))); return r;
      },
      data: function () { return { b: [false, false, false] }; },
      say: function () { return 'Put a butterfly on every rope that will stay still!'; },
      ask: function (G) { return G.r.hide ? 'The dogs hide! Read the signs. Which ropes will stay still?' : 'Butterflies nap on still ropes. Where do both sides pull the same?'; },
      action: 'Pull!',
      win: function (G) { var y = G.r.ropes.filter(function (q, i) { return G.r.yes[i]; }).map(function (q) { return q.text; }); return (y.length > 1 ? y.slice(0, -1).join(', ') + ' and ' + y[y.length - 1] + ' are true!' : y[0] + ' is true!') + ' Both sides are the same.'; },
      why: function (G) { var r = G.r, over = r.ropes.filter(function (q, i) { return r.trap[i] && !r.yes[i]; })[0], miss = r.ropes.filter(function (q, i) { return !r.trap[i] && r.yes[i]; })[0], q = over || miss, big = function (e, v) { return e.rows || e.list.length > 1 ? show(e) + ' is ' + v : show(e) + ' is just ' + v; }; return over ? big(q.l, q.a) + '. ' + big(q.r, q.b) + '. Not the same!' : 'Look at ' + q.text + '. Both sides pull ' + q.a + ', so it is true!'; },
      how: function (G) { var y = G.r.yes.indexOf(true), q = G.r.ropes[y]; return ['Look at both sides of a rope. Are they as long?', { at: 1, say: q.text + '. Both sides pull ' + q.a + '. A butterfly can nap there!' }]; },
      lesson: function (G) { var r = G.r, no = r.ropes.filter(function (q, i) { return !r.yes[i]; })[0], y = r.ropes.filter(function (q, i) { return r.yes[i]; }), l = ['Count each side by itself. Then look: is it the same amount?', { at: 1, say: 'Look, ' + y[0].text + '. That is ' + y[0].a + ' and ' + y[0].b + '. The same, so it is true!' }]; if (y[1]) l.push({ at: 2, say: 'Now ' + y[1].text + '. That is ' + y[1].a + ' and ' + y[1].b + '. True as well!' }); if (no) l.push({ at: y.length, say: 'But ' + no.text + ' is ' + no.a + ' and ' + no.b + '. Not the same. No nap there!' }); return l; },
      steps: function (G, slip) { var k = 0, o = []; (slip ? G.r.trap : G.r.yes).forEach(function (v, i) { if (v) o.push({ drag: 'fly' + k++, to: 'lane' + i }); }); return o; },
      check: function (r, d) { return d.b.join() === r.yes.join(); }, trap: function (r, d) { return d.b.join() === r.trap.join(); }, ready: function (r, d) { return d.b.some(Boolean); },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, H = 0.8, Y = [48, 71.4, 94.8], EQ = Y.map(function (y) { return y - 16; }), V = K.view(X, 0, 26, 100, 98, 3, true), busy = false, seen = [null, null, null], shown = false, home = [[26, 112], [50, 113], [74, 112]], helper = function () { return !r.hide || X.help; };
        X.nocats = true;
        var hedge = function (y) { var s = '<g class="tw-hedge">', g = P.grad(['#7cc46a', '#3f8f4a']), side, i; s += g.def; for (side = -1; side < 2; side += 2) { var x0 = side < 0 ? -1 : 57.4, d1 = 'M' + x0 + ' ' + (y + 0.6) + 'V' + (y - 9.6); for (i = 0; i < 7; i++) d1 += 'q3.100 -3.600 6.200 0'; s += [0, 1, 2].map(function (k) { return D.path('M' + (x0 + 9 + k * 12) + ' ' + (y - 9.6) + 'q-1 -4 .8 -5.200 2 .8 1.900 5.200z', '#8a5227'); }).join('') + D.path(d1 + 'V' + (y + 0.6) + 'z', g.url); for (i = 0; i < 18; i++) s += D.path('M' + n2(x0 + 2 + (i * 7.7) % 40) + ' ' + n2(y - 8 + (i * 3.7) % 7) + 'q.9 -.9 1.800 0', 'none', 'stroke="#2f7a3f" stroke-width=".5" opacity=".6"'); s += K.txt(x0 + 21.500, y - 2.300, '?', 7, '#f4ffe6') + D.circ(x0 + 7, y - 6, 0.9, '#ffd6e8') + D.circ(x0 + 34, y - 4, 0.9, '#ffd6e8') + D.circ(x0 + 29, y - 8, 0.8, '#ffffff'); } return s + '</g>'; };
        var A = r.ropes.map(function (q, i) { var a = arena(X, { y: Y[i], h: H, k: 0.66, u: r.u, r: 3.9, eq: EQ[i], over: r.hide ? hedge(Y[i]) : '' }); a.again = function () { X.draw(); }; a.mood = function () { return a.phase === 'over' ? 'wow' : a.phase === 'still' ? 'yay' : a.phase === 'rest' ? 'idle' : 'pull'; }; return a; });
        var perch = function (i) { return [59, EQ[i] - 0.4]; };
        var calm = function () { if (!busy && !shown) return; busy = false; shown = false; seen = [null, null, null]; A.forEach(function (a) { a.rest(); }); B.forEach(function (sp) { if (sp.zone) { var p = perch(+sp.zone.slice(4)); sp.moveTo(p[0], p[1]); } }); };
        var read = function () { d.b = [0, 1, 2].map(function (i) { return st.zones['lane' + i].count > 0; }); d.moved = d.b.some(Boolean); };
        r.ropes.forEach(function (q, i) { st.zone({ id: 'lane' + i, x: 1, y: Y[i] - 21, w: 98, h: 21.4, look: 'ghost', layout: 'free', capacity: 1, accepts: 'fly', label: 'The rope ' + q.text, showLabel: false, onDrop: function (sp) { calm(); var p = perch(i); sp.moveTo(p[0], p[1]); read(); sound('ding'); fx.boom(st, 'spark', p[0], p[1], { n: 9 }); X.wave += 1; X.say(X.askFor()); X.draw(); } }); });
        var back = function (sp, k) { if (sp.zoneRef) sp.zoneRef._remove(sp); sp.moveTo(home[k][0], home[k][1]); };
        var dn = null, slid = false, B = home.map(function (h, k) { var sp = X.g(st.sprite({ id: 'fly' + k, html: '<svg viewBox="-6 -6 12 12" style="width:100%;height:100%;overflow:visible">' + STYLE + fly(k) + '</svg>', w: 11, h: 11, x: h[0], y: h[1], z: 14, drag: true, kind: 'fly', label: 'A sleepy butterfly', tap: function (me) { if (st.picked) st._pick(null); if (slid || X.won() || !X.started()) return; if (!me.zone) { me.shake(); X.say('Drag me to a rope that stays still!'); return; } X.wave += 1; calm(); back(me, k); read(); sound('tick'); X.say(X.askFor()); X.draw(); } }));
          sp.el.addEventListener('pointerdown', function (e) { dn = [e.clientX, e.clientY]; slid = false; }); sp.el.addEventListener('pointermove', function (e) { if (dn && Math.abs(e.clientX - dn[0]) + Math.abs(e.clientY - dn[1]) > 7) slid = true; }); sp.el.addEventListener('pointerup', function () { dn = null; root.setTimeout(function () { slid = false; }, 60); }); return sp; });
        // the = sign itself: tap it to call a butterfly or to send it away
        r.ropes.forEach(function (q, i) { K.hot(X, 'flag' + i, 50, EQ[i], 10, 9.6, 'The = sign of ' + q.text, function () { calm(); var z = st.zones['lane' + i], sp = z.sprites[0]; if (sp) { back(sp, B.indexOf(sp)); sound('tick'); } else { sp = B.filter(function (b) { return !b.zone; })[0]; if (!sp) { sound('no'); return; } sp.place('lane' + i); var p = perch(i); sp.moveTo(p[0], p[1]); sound('ding'); } read(); }, 9); });
        var F = fun(X, A); K.touch(st, { x: 1, y: 27, w: 98, h: 72, z: 7, on: function () { return X.started() && !X.won(); }, tap: F.tap }); run(X, A);
        // all three ropes, one after the other
        var go = function (won) {
          calm(); busy = true; shown = true; r.ropes.forEach(function (q, i) { A[i].pull(q.b - q.a, i * 1250, function (s) { seen[i] = s; X.say(s ? 'Splash! ' + show(q.l) + ' is not the same as ' + show(q.r) + '.' : 'Shh! ' + q.text + ' is so still.'); var sp = st.zones['lane' + i].sprites[0], p = perch(i); if (s) { if (sp) { sp.moveTo(50 - s * 30, p[1] + 2); sp.shake(); sound('no'); } } else { sound('ding'); if (sp) { sp.set({ html: '<svg viewBox="-6 -6 12 12" style="width:100%;height:100%;overflow:visible">' + STYLE + fly(B.indexOf(sp), true) + '</svg>', w: 11, h: 11 }); fx.boom(st, 'petal', p[0], p[1], { n: 12 }); } } X.draw(); }); });
          return fx.calm ? 0 : 1250 * 2 + 1500;
        };
        return {
          draw: function () {
            if (!X.started()) return; var s = '', c = LOOKS[SKY] || LOOKS.sunset, open = helper() || shown || X.won();
            r.ropes.forEach(function (q, i) { var a = A[i], y = Y[i], on = seen[i] !== null; a.hedge = open ? 1 : 0; if (i) s += D.rect(0, y - 21.4, 100, 0.7, c.tuft, 0, 'opacity=".25"');
              s += docks(y, r.u, a.g0, 1, 1, 9, H) + sign(on ? 22 : 24, EQ[i], show(q.l), 5) + sign(on ? 78 : 76, EQ[i], show(q.r), 5) + (on ? sign(5.6, EQ[i], q.a, 4, 8.6, true) + sign(94.4, EQ[i], q.b, 4, 8.6, true) : '');
              a.extra = ''; if (seen[i] === 0 && !d.b[i]) a.extra = '<g class="k-glow">' + P.at(59, EQ[i] - 0.4, 0.9, '<g opacity=".5">' + fly(3) + '</g>') + '</g>' + sign(50, Y[i] - 0.4, 'free bed!', 3.6, 18, true);
              a.set(team(q.l, -1).concat(team(q.r, 1))); });
            // the flowers where the butterflies wait, and the ones that nap already
            home.forEach(function (h, k) { s += D.path('M' + h[0] + ' 121q-1 -4 0 -7', 'none', 'stroke="#4d9a4a" stroke-width="1"') + P.at(h[0], 121, 1.1, P.flower(0, 0, 1, ['#ff8fc0', '#7fb2ff', '#ffb84a'][k])); });
            s += naps(X, [[8, 108], [92, 109], [14, 118], [87, 119]]); V.set(s);
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || busy) return null; var i, k; for (i = 0; i < 3; i++) if (d.b[i] && !r.yes[i]) return [52, EQ[i] - 2]; for (i = 0; i < 3; i++) if (r.yes[i] && !d.b[i]) { for (k = 0; k < 3; k++) if (!B[k].zone) return [home[k][0] + 2, home[k][1] + 4]; } return null; },
          miss: function () { var ms = go(false); X.later(ms, function () { var over = r.ropes.filter(function (q, i) { return d.b[i] && !r.yes[i]; }).length; X.say(over ? 'A butterfly got splashed. It wants a still rope!' : 'One still rope has no butterfly yet.'); }); X.later(ms + 3600, function () { calm(); X.say(X.askFor()); }); },
          win: function () { X.say('Here we go...'); X.sk.after(go(true) + 200, function () { X.say('Every butterfly has a quiet bed!'); fx.boom(st, 'petal', 50, 60, { n: 40, size: 1.3 }); prize(X, 74); }); X.memo.naps = (X.memo.naps || 0) + 1; }
        };
      }
    },
    // Noodle is the missing number: pull his tail
    grow: {
      read: function (o, nm) {
        var q = sides(o.eq, nm), un = function (e) { return e.rows ? (e.a == null ? 9 : 0) + (e.b == null ? 9 : 0) : e.list.filter(function (v) { return v == null; }).length; }, ul = un(q[0]), ur = un(q[1]); if (ul + ur !== 1) fail('tugwar', nm + ' needs one ? in `eq`, in a sum'); var side = ul ? 0 : 1, me = q[side], other = worth(q[1 - side]), rest = worth(fill(me, 0)), r = { q: q, side: side, total: other, rest: rest, ans: other - rest, trap: o.trap, rows: !!(q[0].rows || q[1].rows) };
        if (r.ans < 0 || !int(o.trap, 0, 20) || o.trap === r.ans) fail('tugwar', nm + ' needs a `trap`: another length for Noodle'); r.cap = r.rows ? 20 : Math.max(12 - rest, r.trap, r.ans + 2); r.start = [3, 2, 4, 1].filter(function (v) { return v !== r.ans && v !== r.trap; })[0]; r.u = r.rows ? Math.min(3.4, 36.4 / Math.max(r.ans, r.trap, 12)) : Math.min(3.8, 37.5 / Math.max(r.total, r.trap + rest)); return r;
      },
      data: function (G) { return { n: G.r.start }; },
      say: function () { return 'Pull Noodle\'s tail until both sides pull the same!'; },
      ask: function (G) { return show(G.r.q[0]) + ' = ' + show(G.r.q[1]) + '. How long must Noodle be?'; },
      action: 'Pull!',
      win: function (G) { var r = G.r; return show(fill(r.q[0], r.ans)) + ' = ' + show(fill(r.q[1], r.ans)) + '. Both sides pull ' + r.total + '!'; },
      why: function (G) { var r = G.r, q = r.q[1 - r.side], o = show(q); return r.trap === r.total && r.rest ? o + ' is ' + r.total + '. But Noodle has a ' + r.rest + ' helping him! ' + r.trap + ' + ' + r.rest + ' is ' + (r.trap + r.rest) + '.' : (r.rest ? r.trap + ' + ' + r.rest + ' is ' + (r.trap + r.rest) : 'Noodle pulls only ' + r.trap) + '. The whole other side' + (q.rows || q.list.length > 1 ? ', ' + o + ',' : '') + ' pulls ' + r.total + '.'; },
      how: function (G) { var r = G.r; return ['Noodle is the ? dog. Pull his tail to make him longer.', { at: Math.max(1, Math.abs(r.ans - r.start)), say: 'Now both sides have ' + r.total + ' stripes. Stop!' }]; },
      lesson: function (G) { var r = G.r, o = r.q[1 - r.side], up = Math.abs(r.ans - r.start), single = !o.rows && o.list.length === 1; return [(single ? 'The other side pulls ' : show(o) + ' makes ') + r.total + '. So Noodle\'s side must pull ' + r.total + ' too.', { at: Math.min(1, up), say: r.rest ? 'He has ' + r.rest + ' next to him already. What is missing?' : 'He is all alone there. So he needs all ' + r.total + '.' }, { at: up, say: r.ans + (r.rest ? ' + ' + r.rest : '') + ' = ' + r.total + '. Both sides are the same!' }]; },
      steps: function (G, slip) { var v = (slip ? G.r.trap : G.r.ans) - G.r.start; return [{ tap: v > 0 ? 'long' : 'short', times: Math.abs(v) }]; },
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, big = !r.rows, nr = Math.max(lengths(fill(r.q[0], 1)).length, lengths(fill(r.q[1], 1)).length), Y = big ? 87 : 93, RH = Math.min(13, 48 / nr), H = big ? 1.35 : RH / 13.8, EQ = big ? 55.5 : 38, state = 'rest', landed = false, V = K.view(X, 0, 26, 100, 98, 3, true), A = arena(X, { y: Y, h: H, k: big ? 1.15 : 0.9, u: r.u, eq: EQ, eqLine: big ? 0 : Y - 30, rowH: RH, pom: big ? (r.side ? 1 : -1) : 0 }), helper = function () { return X.teach >= 1 || X.help; }, sg = r.side ? 1 : -1, held = false; X.nocats = !big;
        var still = function () { if (state === 'rest') return; state = 'rest'; A.rest(); }, sum = function () { return d.n + r.rest; };
        A.mood = function (g) { return X.won() ? (landed ? 'yay' : 'pull') : A.phase === 'over' ? 'wow' : A.phase !== 'rest' ? 'pull' : g.noodle && held ? 'wow' : 'idle'; }; A.again = function () { X.draw(); };
        var put = function (e, side) { var n = lengths(e).length; return team(e, side, function (i) { var g = {}; if (r.rows) g.row = n - 1 - i; if (side === sg && !r.q[r.side].rows && r.q[r.side].list[i] == null) { g.noodle = true; g.key = 'noodle'; } return g; }); };
        var me = function () { return A.dogs.filter(function (g) { return g.noodle; })[0]; }, tail = function () { var g = me(); return g ? [50 + sg * (A.g0 + g.p.tx + (big ? Math.max(d.n * r.u, 2.6 * H) : d.n * r.u + 1.2)) + A.shift, big ? Y - 17 * H : Y - g.p.ty - 4.2 * H] : null; };
        var add = function (v) { return function () { still(); if (d.n + v < 0 || d.n + v > r.cap) { sound('no'); X.say(v > 0 ? 'Eep! That is as long as he gets.' : 'There is no shorter dog than that!'); return; } d.n += v; d.moved = true; A.boing = 1; sound(v > 0 ? 'pop' : 'tick'); if (helper()) { var t = tail(); if (t) fx.note(st, clamp(t[0], 8, 92), t[1] - (big ? 6 : 9 * H), d.n, '#fff2b0'); } }; };
        X.key('short', '◀ shorter', 27, 38, false, 'Noodle gets one stripe shorter', add(-1), 4.6, 111, 11.6); X.key('long', 'longer ▶', 73, 38, true, 'Noodle gets one stripe longer', add(1), 4.6, 111, 11.6);
        var n0 = 0, x0 = 0, grab = K.touch(st, { x: r.side ? 52 : 1, y: big ? 59 : 47, w: 47, h: big ? 30 : 47, z: 9, dir: 'h', relative: true, on: function () { return X.started() && !X.won() && !A.lined; }, value: function () { return d.n; }, inc: 'long', dec: 'short',
          at: big ? null : function () { return A.phase === 'rest' ? tail() : null; },
          start: function (p) { var t = tail(), g = me(), s = g && sg * (p[0] - 50) - A.g0 - g.p.tx; held = !!t && (big ? Math.hypot(p[0] - t[0], p[1] - t[1]) < 8.5 || (p[1] > Y - 11 * H && s > -3 && s < d.n * r.u) : Math.abs(p[1] - t[1]) < 8 && (Math.abs(p[0] - t[0]) < 8 || (s > -3 && s < d.n * r.u + 3))); n0 = d.n; x0 = p[0]; if (!held) { if (F.tap(p[0], p[1]) === null) K.nope(st, p[0], p[1]); } else X.draw(); },
          want: function (x) { return held ? clamp(n0 + Math.round(sg * (x - x0) / r.u), 0, r.cap) : NaN; } });
        if (grab) ['pointerup', 'pointercancel'].forEach(function (t) { grab.addEventListener(t, function () { if (held) { held = false; A.boing = 1.4; X.draw(); } }); });
        var F = fun(X, [A]); K.touch(st, { x: 1, y: 28, w: 98, h: Y - 26, z: 7, on: function () { return X.started() && !X.won(); }, tap: F.tap }); run(X, [A]);
        return {
          draw: function () {
            if (!X.started()) return; var L = fill(r.q[0], d.n), R = fill(r.q[1], d.n), sl = worth(L), sr = worth(R), done = X.won() || A.phase === 'over', first = !d.moved && !X.won(), eq = A.lined ? Y - 30 : EQ, line = A.lined; A.live = helper() && !r.rows; A.diff = sr - sl;
            V.set((big ? cats(X, X.won() ? 'win' : A.phase === 'over' ? 'splash' : A.phase === 'rest' ? 'rest' : 'hold', F.mad) : '') + docks(Y, r.u, A.g0, line ? 1 : r.rows ? lengths(L).length : 1, line ? 1 : r.rows ? lengths(R).length : 1, RH, big ? 1.2 : 0.8) + sign(24, eq, first ? show(r.q[0]) : show(L), big ? 6.4 : 5.8) + sign(76, eq, first ? show(r.q[1]) : show(R), big ? 6.4 : 5.8) + (done || (helper() && X.teach !== 1) ? sign(20, Y + (big ? 7.6 : 6.4), 'pulls ' + sl, 4.2, 0, true) + sign(80, Y + (big ? 7.6 : 6.4), 'pulls ' + sr, 4.2, 0, true) : '') + naps(X, big ? [[8, 47], [93, 46.5], [38, 47], [64, 47]] : [[94, 50], [5, 50], [95, 61], [4, 61]]) + (line || big ? '' : names(L, -1, r.u, A.g0, Y, RH) + names(R, 1, r.u, A.g0, Y, RH)));
            A.set(put(L, -1).concat(put(R, 1)));
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || state !== 'rest' || d.n === r.ans) return null; var t = tail(); if (!d.moved && t) return [t[0] + 2, t[1] + 6]; return d.n < r.ans ? [76, 116] : [30, 116]; },
          miss: function () { var df = sum() - r.total; state = 'pull'; X.say('Noodle\'s side pulls ' + sum() + '. The other side pulls ' + r.total + '.'); A.pull(df * sg, 0, function () { X.say(df > 0 ? 'Splash! Noodle is too long.' : 'Splash! Noodle needs more stripes.'); X.draw(); }, r.rows); X.later(r.rows && !fx.calm ? 6400 : 5400, function () { still(); X.say(X.askFor()); }); },
          win: function () { state = 'win'; X.say(r.rows ? 'Everybody in line! Let us see...' : 'Shh! ' + r.total + ' and ' + r.total + '. It stays so still...'); A.pull(0, 0, function () { var y = A.lined && !big ? Y - 30 : EQ; nap(X, [50, y - 8.4], X.index + 1, function () { landed = true; A.extra = P.at(50, y - 8.4, 1, fly(X.index + 1, true)); sound('ding'); fx.boom(st, 'petal', 50, y - 6, { n: 26 }); X.say('Good dog, Noodle! Exactly ' + r.ans + '.'); X.draw(); prize(X, Y); }); }, r.rows); X.memo.naps = (X.memo.naps || 0) + 1; }
        };
      }
    },
    // whole dogs, all the same length: how many of them?
    pack: {
      read: function (o, nm) {
        var q = sides(o.eq, nm), side = q[0].rows && q[0].a == null ? 0 : q[1].rows && q[1].a == null ? 1 : -1; if (side < 0) fail('tugwar', nm + ' needs `eq` with "? × b" on one side'); var b = q[side].b, t = worth(q[1 - side]), r = { q: q, side: side, b: b, total: t, ans: t / b, trap: o.trap, rows: true }; if (!int(r.ans, 1, 5)) fail('tugwar', nm + ': 1 to 5 whole dogs, please'); if (!int(o.trap, 1, 5) || o.trap === r.ans) fail('tugwar', nm + ' needs a `trap`: another number of dogs (1 to 5)'); r.u = Math.min(3.2, 36.4 / Math.max(t, r.trap * b)); return r;
      },
      data: function () { return { n: 0 }; },
      say: function (G) { return 'Drag in dogs of ' + G.r.b + ' until both sides pull the same!'; },
      ask: function (G) { return show(G.r.q[0]) + ' = ' + show(G.r.q[1]) + '. How many dogs of ' + G.r.b + '?'; },
      action: 'Pull!',
      win: function (G) { var r = G.r; return show(fill(r.q[0], r.ans)) + ' = ' + show(fill(r.q[1], r.ans)) + '. Both sides pull ' + r.total + '!'; },
      why: function (G) { var r = G.r, o = show(r.q[1 - r.side]); return 'That is only ' + r.trap * r.b + '. Look at the whole other side: ' + o + ' is ' + r.total + '.'; },
      how: function (G) { var r = G.r; return ['Each new dog has ' + r.b + ' stripes. Drag one in.', { at: r.ans, say: r.ans + ' dogs of ' + r.b + ' make ' + r.total + '. Stop!' }]; },
      lesson: function (G) { var r = G.r, l = [], i; for (i = 1; i <= r.ans; i++) l.push(i * r.b); return ['The other side is ' + show(r.q[1 - r.side]) + '. That is ' + r.total + '.', { at: 1, say: 'Count by ' + r.b + 's: ' + l.join(', ') + '.' }, { at: r.ans, say: r.ans + ' × ' + r.b + ' is ' + r.total + ' too. Two sums, the same amount!' }]; },
      steps: function (G, slip) { var o = [], i; for (i = 0; i < (slip ? G.r.trap : G.r.ans); i++) o.push({ drag: 'more', to: 'rope' }); return o; },
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; }, ready: function (r, d) { return d.n > 0; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, most = Math.min(5, Math.max(r.ans, r.trap) + 1), Y = 92, RH = Math.min(13, 47 / Math.max(most, lengths(r.q[1 - r.side]).length)), H = RH / 13.8, EQ = 38, state = 'rest', landed = false, sg = r.side ? 1 : -1, V = K.view(X, 0, 26, 100, 98, 3, true), A = arena(X, { y: Y, h: H, k: 0.9, u: r.u, eq: EQ, eqLine: Y - 30, rowH: RH }), helper = function () { return X.teach >= 1 || X.help; }; X.nocats = true;
        var still = function () { if (state === 'rest') return; state = 'rest'; A.rest(); };
        A.mood = function () { return X.won() ? (landed ? 'yay' : 'pull') : A.phase === 'over' ? 'wow' : A.phase !== 'rest' ? 'pull' : 'idle'; }; A.again = function () { X.draw(); };
        var add = function () { still(); if (d.n >= most) { sound('no'); X.say('Those are all the dogs I have!'); return; } d.n += 1; d.moved = true; sound('pop'); fx.boom(st, 'dust', 50 + sg * (A.g0 + r.b * r.u / 2), Y - (d.n - 1) * RH, { n: 9, size: 0.8 }); if (helper()) fx.note(st, 50 + sg * 36, Y - (d.n - 0.5) * RH, d.n * r.b, '#fff2b0'); };
        st.zone({ id: 'rope', x: r.side ? 52 : 1, y: 44, w: 47, h: 53, look: 'ghost', layout: 'free', label: 'The team that needs dogs', showLabel: false, onDrop: function (sp) { sp.home(); X.wave += 1; add(); X.say(X.askFor()); X.draw(); } });
        var w = Math.max(14, r.b * r.u + 6), dn = null, slid = false, sp = X.g(st.sprite({ id: 'more', html: '<svg viewBox="' + [-(w - r.b * r.u) / 2, -11.8, w, 12.4].join(' ') + '" style="width:100%;height:100%;overflow:visible">' + STYLE + dog(r.b, r.u, { h: Math.min(0.84, H) }) + '</svg>', w: w, h: 12.4, x: 38, y: 110.500, z: 14, drag: true, kind: 'dog', label: 'One more dog that pulls ' + r.b, tap: function () { if (st.picked) st._pick(null); if (slid || X.won() || !X.started()) return; X.wave += 1; add(); X.say(X.askFor()); X.draw(); } }));
        sp.el.addEventListener('pointerdown', function (e) { dn = [e.clientX, e.clientY]; slid = false; }); sp.el.addEventListener('pointermove', function (e) { if (dn && Math.abs(e.clientX - dn[0]) + Math.abs(e.clientY - dn[1]) > 7) slid = true; }); sp.el.addEventListener('pointerup', function () { dn = null; root.setTimeout(function () { slid = false; }, 60); });
        X.key('less', '↩', 82, 18, false, 'Send one dog home', function () { still(); if (!d.n) { sound('no'); return; } d.n -= 1; d.moved = d.n > 0; sound('tick'); }, 5, 110.500, 11);
        var put = function (e, side) { var l = lengths(e).length; return team(e, side, function (i) { return side === sg ? { key: 'p' + i, row: i, enter: 10 } : { row: l - 1 - i }; }); };
        var F = fun(X, [A], function (x, y) { var g = A.dogs.filter(function (g) { return g.side === sg && sg * (x - 50) > A.g0 - 2 && sg * (x - 50) < A.g0 + r.b * r.u + 2 && y < Y - g.p.y + 1 && y > Y - g.p.y - RH; })[0]; return g ? 'less' : null; }); K.touch(st, { x: 1, y: 28, w: 98, h: 70, z: 7, on: function () { return X.started() && !X.won(); }, tap: F.tap }); run(X, [A]);
        return {
          draw: function () {
            if (!X.started()) return; var L = fill(r.q[0], d.n), R = fill(r.q[1], d.n), sl = worth(L), sr = worth(R), done = X.won() || A.phase === 'over', eq = A.lined ? Y - 30 : EQ, line = A.lined, no = !d.n;
            V.set(docks(Y, r.u, A.g0, line ? 1 : Math.max(1, lengths(L).length), line ? 1 : Math.max(1, lengths(R).length), RH, 0.8) + sign(24, eq, no ? show(r.q[0]) : show(L), 5.8) + sign(76, eq, no ? show(r.q[1]) : show(R), 5.8) + (done || (helper() && X.teach !== 1) ? sign(20, Y + 6.4, 'pulls ' + sl, 4.2, 0, true) + sign(80, Y + 6.4, 'pulls ' + sr, 4.2, 0, true) : '') + P.house(11, 119, 1.05, '#ffe3b8', '#e4572e', true) + D.oval(38, 117, 16, 1.500, 'rgba(255,255,255,.28)') + D.text(38, 122, 'drag one in', 3.8, '#3b2a4a') + (no ? D.rect(sg < 0 ? 50 - A.g0 - r.b * r.u : 50 + A.g0, Y - 10 * H, r.b * r.u, 9.6 * H, 'rgba(255,255,255,.14)', 2, 'stroke="#fff6dc" stroke-width=".6" stroke-dasharray="1.600 1.200"') + K.txt(50 + sg * (A.g0 + r.b * r.u / 2), Y - 1.800, '?', 5.500, '#fff6dc') : line ? '' : names(L, -1, r.u, A.g0, Y, RH) + names(R, 1, r.u, A.g0, Y, RH)) + naps(X, [[6, 104], [94, 101], [8, 116], [93, 119]]));
            A.set(put(L, -1).concat(put(R, 1)));
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || state !== 'rest' || d.n === r.ans) return null; return d.n < r.ans ? [40, 114] : [85, 115]; },
          miss: function () { var v = d.n * r.b, df = v - r.total; state = 'pull'; X.say('Everybody in line! ' + v + ' against ' + r.total + '.'); A.pull(df * sg, 0, function () { X.say(df > 0 ? 'Splash! Too many dogs.' : 'Splash! Not enough dogs.'); X.draw(); }, true); X.later(fx.calm ? 5400 : 6400, function () { still(); X.say(X.askFor()); }); },
          win: function () { state = 'win'; X.say('Everybody in line! Let us see...'); A.pull(0, 0, function () { var y = Y - 30; nap(X, [50, y - 8.4], X.index + 1, function () { landed = true; A.extra = P.at(50, y - 8.4, 1, fly(X.index + 1, true)); sound('ding'); fx.boom(st, 'petal', 50, y - 6, { n: 26 }); X.say('Exactly as long! ' + r.total + ' and ' + r.total + '.'); X.draw(); prize(X, Y); }); }, true); X.memo.naps = (X.memo.naps || 0) + 1; }
        };
      }
    }
  };

  var STAR = ['🦴', '🎾', '🎀', '👑', '🌻', '⭐'];
  S.shell.add('tugwar', function (spec) {
    SKY = LOOKS[spec.sky] ? spec.sky : 'park';
    var via = function (name) { return function (G, slip) { var v = MODES[G.r.kind][name]; return typeof v === 'function' ? v(G, slip) : v; }; };
    var cfg = {
      picks: STAR, pickKey: 'prizes', pickLabel: 'The winners get this', lines: ['What do the winners get?', 'Pull Noodle\'s tail 3 times!'], intro: 'Pick a prize. Then pull a tail!',
      host: '🐶', hostLabel: 'Noodle the very long dog', emoji: '🐶', done: 'Not one wiggle!', last: 'Last rope. You can do it!', askSize: 4.5, cheerAt: [50, 31],
      read: function (o, name) { if (!MODES[o.kind]) fail('tugwar', name + ' needs `kind`: ' + Object.keys(MODES).join(', ')); var r = MODES[o.kind].read(o, name); r.kind = o.kind; return r; },
      data: via('data'), say: via('say'), ask: via('ask'), win: via('win'), why: via('why'), how: via('how'), lesson: via('lesson'), steps: via('steps'), action: via('action'),
      check: function (r, d) { return MODES[r.kind].check(r, d); }, trap: function (r, d) { return MODES[r.kind].trap(r, d); }, ready: function (r, d) { var f = MODES[r.kind].ready; return f ? f(r, d) : !!d.moved; },
      scene: function (X) {
        var st = X.stage, W = K.view(X, 0, 26, 100, 98, 4, true), tugs = 0, h, draw, win;
        // the warm-up: Noodle gets longer with every pull, until his tail comes back in on the other side
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 34, h: 30, x: 74, y: 76, label: 'Noodle the long dog', hand: [66, 84], onTap: function (n) { tugs = n; fx.boom(st, 'star', 74, 66, { n: 6 + n * 5 }); fx.note(st, 70, 54, ['longer!', 'looonger!', 'loooooong!'][n - 1], '#ffffff'); } });
        h = MODES[X.r.kind].scene(X); var last = X.r.kind === 'judge' ? 4400 : X.r.rows ? 3900 : 2800; cfg.finale = last + 500; fx.weather(st, SKY === 'snow' ? 'snow' : 'bubbles', { rate: SKY === 'snow' ? 0.5 : 0.35, z: 2 }); draw = h.draw; win = h.win;
        h.draw = function () {
          if (X.started()) { W.set(''); draw(); return; } var big = X.step() === 1, n = [3, 6, 9, 13][tugs];
          W.set(STYLE + cats(X, 'rest', -1) + D.rect(-4, 88, 108, 4, (LOOKS[SKY] || LOOKS.park).dock[0], 0.6) + D.rect(-4, 91.4, 108, 2, P.dark((LOOKS[SKY] || LOOKS.park).dock[1], 0.3)) + '<g class="k-bob">' + P.at(big ? 62 - n * 4.4 * (n > 9 ? 0.72 : 1) : 26, 88, 1, dog(big ? n : 9, big ? 7.4 : 6.4, { h: 2.1, noodle: true, tag: false, mood: tugs > 2 ? 'wow' : tugs ? 'yay' : 'idle' })) + '</g>' + (tugs > 2 ? P.at(-28, 88, 1, dog(4, 7.4, { h: 2.1, noodle: true, tag: false }).replace(/<g class="tw-head">.*$/, '')) : '') + (X.step() ? D.pic(X.pick(), 84, 43, 10, 'class="k-bob"') : ''));
        };
        h.win = function () { win(); if (X.index === X.total - 1) X.sk.after(last, function () { fx.finale(X, ['#ff8fc0', '#7fd6ff', '#ffd23f']); [0, 1, 2, 3, 4].forEach(function (k) { fx.fly(st, '', [12 + k * 19, 50], [20 + k * 15, 20 - k % 2 * 10], { html: '<svg viewBox="-6 -6 12 12" style="width:100%">' + STYLE + fly(k) + '</svg>', size: 12, ms: 1800, high: 10 }); }); }); };
        return h;
      }
    };
    return K.build('tugwar', spec, cfg);
  });
})();
