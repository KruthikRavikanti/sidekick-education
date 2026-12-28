/* Sidekick game shell: dragon. Dragon Daycare. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   For measuring with a ruler and showing lengths on a line plot. Granny Ember looks after the baby dragons, and every baby lies down along the ruler. All drawn to scale.

     long: 5, start: 1              a baby dragon lies on the ruler with its nose at the 1 and its tail at the 6. The child pulls a bed out, inch by inch,
                                    as long as the dragon (5). The bed starts under the 0, so a bed that ends under the tail is too long.
                                    trap: the number at the tail.
     long: 3.5, start: 0, step: 0.5 the ruler has half-inch marks and the bed comes out in halves.
     plot: [3, 4, 4, 5, 4, 6]       the eggs open one by one. Every hatchling rolls out along the ruler like a party horn. The child reads where its tail ends
                                    and carries it to that number on the growth chart, where it curls up on the pile with an X on its blanket.
                                    In rounds 1 and 2 the ruler is the bottom of the chart, later the hatchlings lie on a ruler of their own.
                                    trap: the numbers the known slip uses, like [1, 2, 3, 4, 5, 6] (its place in line).

   Then it is bedtime and the child sees what the answer does. A bed that is right: snoring. Too long: a goose moves into the empty place and honks.
   Too short: the tail hangs out and the bed tips over. On the chart everybody who lies on another number wakes up and says how long he is.

   Round keys: long (up to 10) with start and step; or plot (5 to 8 lengths from 1 to 8); trap;
               teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6), toys (six emoji, the friend for the pillow), place ('castle' | 'camp'). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#33234a', place = 'castle';
  var HUES = ['#6cc76a', '#55b6ea', '#a98af0', '#f2776a', '#f5a23c', '#e87fb4', '#4cc4b0', '#d3b32f'], NAMES = ['Pip', 'Noodle', 'Dot', 'Waffle', 'Bean', 'Momo', 'Fizz', 'Tuck'], QUILT = ['#ff9a8b', '#ffd166', '#8fd6b4', '#8ec5f7', '#c9a7f5'];
  var plain = function (v) { var w = Math.floor(v); return v - w ? (w ? w + ' and a half' : 'a half') : String(w); }, halfs = function (v) { var w = Math.floor(v); return (w || !(v - w) ? w : '') + (v - w ? '½' : ''); };
  var upTo = function (n) { var l = [], i; for (i = 1; i <= n; i++) l.push(i); return l.join(', '); };

  /* ------------------------------------------------------------ Granny Ember, with her glasses and her hair in curlers */
  var granny = function (mood) {
    var g = P.grad(['#b9e6a0', '#6dbb74', '#37895f'], 'ball'), y = mood === 'yay', o = mood === 'oh', s = g.def;
    s += D.path('M18 104q2 -24 32 -24t32 24z', '#c86f9c') + D.path('M30 86q20 14 40 0l-3 14q-17 8 -34 0z', '#f6b9d3') + D.path('M27 28Q12 20 12 4 26 8 36 20z', '#ffe7b0', 'stroke="#c9995a" stroke-width="1.500"') + D.path('M73 28Q88 20 88 4 74 8 64 20z', '#ffe7b0', 'stroke="#c9995a" stroke-width="1.500"');
    s += D.path('M50 14q32 0 34 28 0 12 -8 18 2 24 -26 24t-26 -24q-8 -6 -8 -18 2 -28 34 -28z', g.url);
    [[34, 16], [50, 11], [66, 16]].forEach(function (q) { s += D.rect(q[0] - 8, q[1] - 6, 16, 11, '#f7a8c9', 5.5, 'stroke="#d9709f" stroke-width="1.200"') + D.path('M' + (q[0] - 4) + ' ' + (q[1] - 6) + 'v11M' + q[0] + ' ' + (q[1] - 6) + 'v11M' + (q[0] + 4) + ' ' + (q[1] - 6) + 'v11', 'none', 'stroke="#d9709f" stroke-width="1"'); });
    s += D.oval(50, 68, 23, 14, '#cdeeb4') + D.oval(42, 63, 2.6, 3.2, '#3d7a55') + D.oval(58, 63, 2.6, 3.2, '#3d7a55');
    s += y ? D.path('M29 44q6 -9 12 0M59 44q6 -9 12 0', 'none', 'stroke="' + INK + '" stroke-width="3.400"') : '<g class="lk-blink" style="transform-origin:50px 43px">' + [35, 65].map(function (x) { return D.oval(x, 43, o ? 8 : 6.6, o ? 9 : 7.4, '#fff') + D.circ(x, 44, 4, INK) + D.circ(x + 1.5, 42, 1.4, '#fff'); }).join('') + '</g>';
    s += '<g fill="rgba(255,255,255,.14)" stroke="#8a4f2a" stroke-width="2.400"><circle cx="35" cy="44" r="12.500"/><circle cx="65" cy="44" r="12.500"/><path d="M47.500 42q2.500 -2 5 0" fill="none"/></g>';
    return s + (y ? D.path('M38 72q12 5 24 0 -2 10 -12 10t-12 -10z', '#8c2f3c') : o ? D.oval(50, 75, 5, 5.5, '#8c2f3c') : D.path('M41 74q9 6 18 0', 'none', 'stroke="#3d7a55" stroke-width="3"')) + D.oval(27, 58, 5, 3.4, '#f58fa6', 'opacity=".55"') + D.oval(73, 58, 5, 3.4, '#f58fa6', 'opacity=".55"');
  };

  K.look('dragon', { world: 'none|none|0||wood|-3', host: '🐲', fx: 'snip', face: granny, art: function (p) {
    var T = p.T, s, i, g, h, y = 120, x;
    if (place === 'camp') {
      g = P.grad(['#13204f', '#26407c', '#55699f', '#e8a07a']); h = P.grad(['#5d9a5c', '#376b4c', '#234a3b']); s = g.def + h.def + D.rect(0, 0, 100, T, g.url); for (i = 0; i < 60; i++) s += D.circ(p.rnd() * 100, p.rnd() * 90, 0.2 + p.rnd() * 0.4, '#ffffff', 'opacity="' + (0.4 + p.rnd() * 0.6).toFixed(2) + '"');
      s += P.moon(16, 24, 5) + P.mountain(78, 122, 90, 46, '#41558c') + P.mountain(16, 122, 70, 36, '#4c6296'); for (i = 0; i < 12; i++) s += P.pine(i * 9.2 - 1, 123 + (i % 3), 0.95 + (i % 4) * 0.12, i % 2 ? '#22584b' : '#2b6a55');
      s += D.path('M0 121Q30 115 60 120T100 118V' + T + 'H0z', h.url) + P.grass(0, 126, 100, '#6fb26a', 40); for (i = 0; i < 7; i++) { x = 30 + i * 9; s += D.line(x - 9, 17 + (i % 2), x, 17 + ((i + 1) % 2), '#0f1a3e', 0.4) + P.glow(x, 20, 5, ['#ffd166', '#ff9a8b', '#8fd6b4'][i % 3], 0.6) + D.oval(x, 20, 1.6, 2.1, ['#ffd166', '#ff9a8b', '#8fd6b4'][i % 3]); }
      return s;
    }
    // the nursery in the castle, early evening
    g = P.grad(['#574a86', '#8573b3', '#c3a3c9', '#f0c9bd']); h = P.grad(['#c98f63', '#a06a48', '#7a4d38']); s = g.def + h.def + D.rect(0, 0, 100, T, g.url);
    for (i = 0; i < 26; i++) { x = p.rnd() * 92; s += D.rect(x, 4 + Math.floor(p.rnd() * 19) * 6, 7 + p.rnd() * 5, 4.4, '#ffffff', 1.2, 'opacity=".07"'); }
    var w = P.grad(['#1d2a66', '#3f5aa8', '#f2a58a']); s += w.def + D.path('M66 48V24Q66 12 80 12T94 24V48z', '#e9d3c0') + D.path('M68.500 46V25Q68.500 15 80 15T91.500 25V46z', w.url) + P.moon(77, 27, 4) + D.circ(86, 21, 0.6, '#fff') + D.circ(72, 21, 0.5, '#fff') + D.circ(87, 33, 0.5, '#fff') + D.path('M80 15V46M68.500 33H91.500', 'none', 'stroke="#e9d3c0" stroke-width="1.200"');
    // a mobile with a moon, stars and a cloud
    s += D.line(8, 13, 58, 13, '#4a3a70', 0.6) + [[12, 9, 0], [22, 13, 1], [33, 10, 2], [44, 14, 0], [54, 9, 1]].map(function (q) { return D.line(q[0], 13, q[0], 13 + q[1], '#4a3a70', 0.35) + (q[2] === 0 ? D.path('M0 -2.800L.8 -.9 2.800 -.8 1.200 .5 1.800 2.500 0 1.300 -1.800 2.500 -1.200 .5 -2.800 -.8 -.8 -.9z', '#ffe08a', 'transform="translate(' + q[0] + ' ' + (15 + q[1]) + ')"') : q[2] === 1 ? P.cloud(q[0], 15 + q[1], 0.42) : D.path('M1.500 -2.600a3 3 0 1 0 1.200 4.200 2.600 2.600 0 0 1 -1.200 -4.200z', '#fff1b8', 'transform="translate(' + q[0] + ' ' + (15.5 + q[1]) + ')"')); }).join('');
    s += D.rect(0, y, 100, T - y, h.url) + D.rect(0, y - 1.4, 100, 2, '#fbe3d2', 0, 'opacity=".55"'); for (i = 0; i < 6; i++) s += D.path('M0 ' + (y + 5 + i * 5.5) + 'H100', 'none', 'stroke="#5e3a28" stroke-width=".35" opacity=".45"');
    return s + D.oval(50, y + 15, 50, 11, '#e88fa5', 'opacity=".85"') + D.oval(50, y + 15, 45, 9, 'none', 'stroke="#fbd9d2" stroke-width=".8" stroke-dasharray="2 1.500"');
  } });

  /* ------------------------------------------------------------ a baby dragon that lies stretched out. Nose exactly at 0, tip of the tail exactly at L, feet on y 0 */
  var drake = function (L, c, mood, o) {
    o = o || {}; var k = Math.min(1, Math.max(0.56, L / 21)), dk = P.dark(c, 0.28), lt = P.light(c, 0.45), g = P.grad([P.light(c, 0.3), c, P.dark(c, 0.15)]), h = P.grad([P.light(c, 0.42), c, P.dark(c, 0.14)], 'ball'), xb = Math.max(8.4 * k, L - Math.max(5 * k, L * 0.26)), s = g.def + h.def, i, n, f = function (v) { return (Math.round(v * k * 100) / 100); }, ln = function (d, w) { return D.path(d, 'none', 'stroke="' + INK + '" stroke-width="' + f(w || 0.7) + '"'); };
    s += D.oval(L / 2, 0.2, L / 2, 0.9, 'rgba(30,16,40,.22)');
    var tail = function (up) { var m = (xb + L) / 2, e = L - f(2.4); return D.path('M' + f(4) + ' ' + f(-7.2) + 'Q' + (xb * 0.55) + ' ' + f(-8.6) + ' ' + xb + ' ' + f(-6) + 'Q' + m + ' ' + f(-4) + ' ' + e + ' ' + f(-2.6) + 'L' + e + ' ' + f(-1.5) + 'Q' + m + ' ' + f(-0.9) + ' ' + xb + ' ' + f(-0.5) + 'L' + f(5) + ' ' + f(-0.5) + 'z', g.url) + D.path('M' + (L - f(3)) + ' ' + f(-2) + 'L' + (L - f(3.4)) + ' ' + f(-4.6) + 'Q' + (L - f(1)) + ' ' + f(-3.6) + ' ' + L + ' ' + f(-2) + 'Q' + (L - f(1)) + ' ' + f(-0.6) + ' ' + (L - f(3.4)) + ' ' + f(0.2) + 'z', dk); };
    // spikes along the back, then the body
    n = Math.max(1, Math.floor((xb - f(9)) / f(3.3)) + 1); for (i = 0; i < n; i++) { var sx = f(9.4) + i * f(3.3), sy = f(-7.6) + Math.pow(i / Math.max(1, n), 2) * f(1.8); if (sx < L - f(4)) s += D.poly([[sx - f(1.3), sy + f(0.6)], [sx + f(0.3), sy - f(2)], [sx + f(1.5), sy + f(0.8)]], '#ffcf5c'); }
    [f(8), xb - f(0.8)].forEach(function (x) { if (x < L - f(3)) s += D.rect(x - f(1.2), f(-2.4), f(2.4), f(2.6), dk, f(1)); });
    s += tail() + D.path('M' + f(6) + ' ' + f(-0.6) + 'Q' + (xb * 0.6) + ' ' + f(-3.4) + ' ' + xb + ' ' + f(-0.7) + 'z', '#fff2c4', 'opacity=".85"');
    [f(10.4), xb - f(3.2)].forEach(function (x) { if (x < L - f(4) && x > f(6)) s += D.rect(x - f(1.2), f(-2), f(2.6), f(2.3), c, f(1), 'stroke="' + dk + '" stroke-width=".25"'); });
    if (L > 22) s += D.path('M' + f(12) + ' ' + f(-6.6) + 'q' + f(1.6) + ' ' + f(-5) + ' ' + f(6.6) + ' ' + f(-5.4) + 'q' + f(-1.6) + ' ' + f(1.4) + ' ' + f(-0.8) + ' ' + f(2.4) + 'q' + f(-1.4) + ' ' + f(0) + ' ' + f(-1.8) + ' ' + f(1.6) + 'q' + f(-1.6) + ' ' + f(0) + ' ' + f(-1.8) + ' ' + f(1.6) + 'z', lt, 'stroke="' + dk + '" stroke-width=".35"');
    if (o.cover) s += o.cover(L, k);
    // the head: horns, cheeks, a snout that ends at 0
    s += D.path('M' + f(3.4) + ' ' + f(-10.4) + 'l' + f(-0.2) + ' ' + f(-2.6) + 'l' + f(1.9) + ' ' + f(1.9) + 'zM' + f(7) + ' ' + f(-10.4) + 'l' + f(1.2) + ' ' + f(-2.4) + 'l' + f(0.8) + ' ' + f(2.8) + 'z', '#fff0c2') + D.circ(f(5.6), f(-6.6), f(4.7), h.url) + D.oval(f(2.9), f(-4.6), f(2.9), f(2.2), lt) + D.circ(f(1.3), f(-5.2), f(0.36), dk) + D.circ(f(2.5), f(-5.5), f(0.36), dk) + D.oval(f(7.4), f(-4.6), f(1.1), f(0.75), '#ff8fa6', 'opacity=".6"');
    var ey = function (r) { return [3.7, 7].map(function (x) { return D.circ(f(x), f(-8), f(r), '#ffffff') + D.circ(f(x - 0.15), f(-7.8), f(r * 0.55), INK) + D.circ(f(x + 0.3), f(-8.3), f(r * 0.2), '#ffffff'); }).join(''); };
    if (mood === 'sleep') s += ln('M' + f(2.4) + ' ' + f(-7.6) + 'q' + f(1.2) + ' ' + f(1) + ' ' + f(2.4) + ' 0M' + f(5.9) + ' ' + f(-7.6) + 'q' + f(1.2) + ' ' + f(1) + ' ' + f(2.4) + ' 0') + ln('M' + f(2.2) + ' ' + f(-3.4) + 'q' + f(1) + ' ' + f(0.6) + ' ' + f(2) + ' 0', 0.5);
    else if (mood === 'wow') s += ey(2) + D.oval(f(3), f(-3.6), f(0.9), f(1.1), INK);
    else if (mood === 'grump') s += ey(1.7) + ln('M' + f(2) + ' ' + f(-10) + 'l' + f(2.8) + ' ' + f(0.9) + 'M' + f(8.8) + ' ' + f(-10) + 'l' + f(-2.8) + ' ' + f(0.9), 0.8) + ln('M' + f(1.8) + ' ' + f(-3) + 'q' + f(1.2) + ' ' + f(-0.9) + ' ' + f(2.4) + ' 0', 0.6);
    else s += ey(1.7) + ln('M' + f(1.6) + ' ' + f(-3.8) + 'q' + f(1.5) + ' ' + f(1.2) + ' ' + f(3) + ' 0', 0.55);
    return s;
  };
  // the same baby, rolled up in a ball under a blanket with an X on it. 10 wide, 9 high, middle on 0, 0
  var ball = function (c, mood, tag) {
    var h = P.grad([P.light(c, 0.42), c, P.dark(c, 0.16)], 'ball'), dk = P.dark(c, 0.3), s = h.def + D.oval(0, 4.2, 4.9, 0.8, 'rgba(30,16,40,.25)'), ln = function (d, w) { return D.path(d, 'none', 'stroke="' + INK + '" stroke-width="' + (w || 0.55) + '"'); };
    s += D.poly([[0.4, -3.8], [1.6, -5.5], [2.6, -3.2]], '#ffcf5c') + D.poly([[2.6, -3.2], [4.4, -4.2], [4.2, -1.8]], '#ffcf5c') + D.oval(0.7, 0.3, 4.4, 4.1, h.url) + D.path('M4.600 2.200Q3.800 4.800 -1 4.300L-2.600 5 -2.400 3.200 -1 3.500Q2.400 3.700 3.400 1.600z', dk);
    if (mood === 'wow' || mood === 'grump') s += D.path('M-1.200 -2q.4 -3.200 3.600 -3.200 -1 1.200 -.6 2.200z', P.light(c, 0.45), 'stroke="' + dk + '" stroke-width=".3"');
    else s += D.path('M-.6 -3.100Q3.600 -4.600 5 -.4 5.300 3.300 2.200 4.200 -.8 3.900 -.6 -3.100z', '#fff6e2', 'stroke="' + dk + '" stroke-width=".35"') + D.path('M1 -1.500l2.900 3.600M3.900 -1.500l-2.900 3.600', 'none', 'stroke="#d8443a" stroke-width="1.050"');
    s += D.path('M-4 -3.100l-.3 -1.900 1.500 1.300zM-1.700 -3.400l.9 -1.700 .6 2z', '#fff0c2') + D.circ(-2.3, -0.6, 3, h.url) + D.oval(-3.7, 0.7, 1.7, 1.3, P.light(c, 0.45));
    if (mood === 'sleep') s += ln('M-4 -1.100q.7 .6 1.400 0M-1.900 -1.100q.7 .6 1.400 0'); else s += [-3.2, -1.1].map(function (x) { return D.circ(x, -1.4, mood === 'wow' ? 1.25 : 1.05, '#ffffff') + D.circ(x, -1.2, 0.6, INK); }).join('') + (mood === 'grump' ? ln('M-4.500 -2.900l1.700 .6M.1 -2.900l-1.500 .6') + ln('M-4.500 1q.7 -.6 1.400 0', 0.4) : mood === 'wow' ? D.oval(-3.7, 0.9, 0.5, 0.7, INK) : ln('M-4.500 .8q.8 .7 1.600 0', 0.4));
    if (tag != null) s += D.path('M-1.300 -5.600h2.600l-1.300 1.700z', '#ffffff') + D.rect(-3.1, -10.6, 6.2, 5.4, '#ffffff', 1.6, 'stroke="#d8443a" stroke-width=".5"') + K.txt(0, -6.4, tag, 4.4, '#33234a');
    return s;
  };
  // a goose. She takes every empty place in a bed
  var goose = function (honk) {
    return D.oval(0.5, 0, 5, 0.8, 'rgba(30,16,40,.22)') + D.path('M-1.400 0v-2M1.600 0v-2', 'none', 'stroke="#f08a24" stroke-width=".8"') + D.path('M-4.600 -4.600Q-4.200 -1.200 .6 -1.200T6.400 -5.800Q3 -5 1 -6.400L-1.400 -6.600 -1.800 -11.600 -4.600 -11.600z', '#ffffff', 'stroke="#c8d3de" stroke-width=".35"') + D.path('M0 -5q3.400 -.6 4.600 -.2 -1.600 2.600 -4 2.200z', '#e4ebf2') + D.circ(-3.2, -12, 2.1, '#ffffff', 'stroke="#c8d3de" stroke-width=".35"')
      + (honk ? D.path('M-4.600 -12.900l-4 -.8 3.600 2.100zM-4.900 -11.400l-3 1.900 4 -.6z', '#f08a24') : D.path('M-4.800 -12.500l-3.300 1 3.300 .6z', '#f08a24')) + D.circ(-3.6, -12.6, 0.55, INK) + D.path('M-1.400 -7.600q-1.800 .9 -3.300 0l.3 1.700q1.400 .7 2.900 0z', '#e4572e');
  };
  var egg = function (c, k, peek) {   // about 24 wide, stands on 0, 0. k: how often it was tickled
    var g = P.grad(['#fffdf3', '#ffe9c4', '#e9bf8f'], 'ball'), s = g.def + D.oval(0, 0, 10, 1.6, 'rgba(30,16,40,.28)');
    if (peek) s += P.at(1, -9.5, 1.5, ball(c, 'wow'));
    s += peek ? D.path('M-10 -11l3.200 -2.600 3.200 2.800 3.400 -3 3.400 3 3.400 -2.800 3.400 2.600Q10.500 0 0 0T-10 -11z', g.url) : D.path('M0 -27Q10.500 -22 10.500 -10.500T0 0T-10.500 -10.500T0 -27z', g.url);
    [[-5, -7, 1.9], [4.6, -5, 2.3], [5, -15.5, 1.7], [-3.4, -18.4, 1.9], [0, -3, 1.2]].forEach(function (q) { if (!peek || q[1] > -10) s += D.oval(q[0], q[1], q[2], q[2] * 0.85, c, 'opacity=".75"'); });
    if (!peek && k > 0) s += D.path('M-9.800 -13l3.600 -2.400 2.600 3 3.400 -3.200', 'none', 'stroke="#7a5236" stroke-width=".8"'); if (!peek && k > 1) s += D.path('M-.2 -15.600l3 3 3.400 -3.200 3.800 2.600M3 -12.600l.8 4', 'none', 'stroke="#7a5236" stroke-width=".8"');
    return s + (peek ? P.at(1.2, -21.6, 0.62, D.path('M-7 0l2.600 -2.600 2.800 2.400 2.800 -2.600 2.800 2.600 2.800 -2.400Q6 -9 0 -9.500 -6 -9 -7 0z', g.url)) : '');
  };

  var early = function (G) { return G.demo ? Math.max(0, G.r.plot.length - 3) : 0; };
  S.shell.add('dragon', function (spec) {
    place = spec.place === 'camp' ? 'camp' : 'castle';
    return K.build('dragon', spec, {
      picks: ['🧸', '🦆', '🐰', '🚂', '⭐', '🥕'], pickKey: 'toys', pickLabel: 'Take this friend to bed', lines: ['Pick a friend for the pillow!', 'Tickle the egg! Tap 3 times.'], intro: 'Pick a friend. Tickle the egg!',
      host: '🐲', hostLabel: 'Granny Ember, the dragon keeper', emoji: '🐲', done: 'All the babies are asleep!', last: 'Last nap. You can do it!', askSize: 4.3, finale: 3000, cheerAt: [50, 29],
      read: function (o, name) {
        if (Array.isArray(o.plot)) {
          var p = o.plot, t = o.trap, ok = function (l) { return Array.isArray(l) && l.length >= 1 && l.length <= 8 && l.every(function (v) { return v % 1 === 0 && v >= 1 && v <= 8; }); }, key = function (l) { var c = [0, 0, 0, 0, 0, 0, 0, 0]; l.forEach(function (v) { c[v - 1] += 1; }); return c.join(''); };
          if (!ok(p) || p.length < 5 || !ok(t) || key(p) === key(t)) fail('dragon', name + ' needs `plot`: 5 to 8 lengths from 1 to 8, and a `trap` list of taps that makes a different chart');
          return { plot: p, want: key(p), slip: p.map(function (v, i) { return t[i] == null ? v : t[i]; }) };
        }
        var step = o.step === 0.5 ? 0.5 : 1, start = o.start || 0, good = function (v) { return typeof v === 'number' && v > 0 && Math.round(v / step) * step === v; };
        if (!good(o.long) || o.long > 10 || start % 1 || start < 0 || start + o.long > 12 || !good(o.trap) || o.trap > 12 || o.trap === o.long) fail('dragon', name + ' needs `long` (on the ruler, up to 10), a whole `start`, and a `trap` length that is not the answer');
        return { long: o.long, start: start, step: step, trap: o.trap };
      },
      like: function (r) { return r.plot ? 'plot' : r.step < 1 ? 'half' : 'long'; },
      // in an example some babies are asleep already, so it stays short
      data: function (G) { return G.r.plot ? { at: G.r.plot.map(function (v, i) { return i < early(G) ? v : 0; }) } : { n: 0 }; },
      say: function (G) { return G.r.plot ? 'See where each tail ends. Carry the baby to that number on the chart.' : 'Pull the bed out. Make it as long as the dragon.'; },
      ask: function (G) { return G.r.plot ? 'Where does the tail end? Carry the baby to that number!' : NAMES[G.index % 8] + ' is sleepy! How long a bed, from nose to tail?'; }, action: 'Good night!',
      win: function (G) { var r = G.r; return r.plot ? 'Yes! One X for each hatchling, above its length.' : 'Yes! From ' + r.start + ' to ' + plain(r.start + r.long) + ' is ' + plain(r.long) + (r.long === 1 ? ' inch.' : ' inches.'); },
      why: function (G) { var r = G.r; return r.plot ? 'The numbers on the chart are lengths. A hatchling that is 4 long gets its X above the 4.' : r.start && r.trap === r.start + r.long ? 'The nose is not at 0. Count the inches from the nose to the tail.' : r.step < 1 ? 'A small mark is only half an inch. Two of them make a whole inch.' : 'Count the inches from the nose to the tail.'; },
      // `how` says what to do in the opening example; `lesson` teaches why, after two misses
      how: function (G) { var r = G.r; return r.plot ? ['See where the tail ends. That is how long it is.', { at: 1, say: 'Carry the baby to that number.' }] : r.step < 1 ? ['Pull the bed out. Whole inches first.', { at: 1, say: 'Then half an inch more. Nose to tail!' }] : ['Pull the bed out.', { at: 1, say: 'Make it as long as the dragon, nose to tail.' }]; },
      lesson: function (G) {
        var r = G.r, w = Math.floor(r.long), end = r.start + r.long; if (r.plot) { var p = r.plot, top = 0, many = 0; r.want.split('').forEach(function (c, k) { if (+c > many) { many = +c; top = k + 1; } }); var a = p[early(G)], b = p[early(G) + 1]; return ['This tail ends at ' + a + '. So this baby is ' + a + ' long.', { at: 1, say: 'Its X goes above the ' + a + '. This one is ' + b + ' long.' }, { at: p.length - early(G), say: 'Look, a pile! ' + many + ' babies are ' + top + ' long.' }]; }
        var jumps = upTo(w); if (r.step < 1) return [(r.start ? 'The nose is at ' + r.start + '. Start there. Whole inches: ' : 'Whole inches first: ') + jumps + '.', { at: 1, say: 'Then a little more, to the small mark. That is a half.' }, { at: 2, say: plain(r.long) + '! The small mark is not a whole inch.' }];
        return ['The tail is at ' + end + '. But the nose is not at 0!', { at: 1, say: 'So count the jumps from the nose: ' + jumps + '.' }, { at: 2, say: 'The first ' + (r.start === 1 ? 'inch is' : r.start + ' inches are') + ' empty: ' + end + ' − ' + r.start + ' = ' + r.long + '.' }];
      },
      steps: function (G, slip) {
        var r = G.r; if (r.plot) return (slip ? r.slip : r.plot).map(function (v, i) { return { drag: 'h' + i, to: 'c' + v }; }).slice(early(G));
        var v = slip ? r.trap : r.long, a = v % 1 ? Math.floor(v) : 1, to = function (n) { return { drag: 'foot', toXY: [8 + n * 7, 83] }; }; return a > 0 && a < v ? [to(a), to(v)] : [to(v)];
      },
      check: function (r, d) { return r.plot ? r.plot.every(function (v, i) { return d.at[i] === v; }) : d.n === r.long; }, trap: function (r, d) { return r.plot ? r.slip.every(function (v, i) { return d.at[i] === v; }) : d.n === r.trap; },
      ready: function (r, d) { return r.plot ? d.at.every(function (v) { return v > 0; }) : d.n > 0; },
      scene: function (X) { return X.r.plot ? chart(X) : bed(X); }
    });
  });

  // the opening step both kinds share: an egg that likes to be tickled
  var warm = function (X, c) {
    var st = X.stage, face = function (k) { return '<svg viewBox="-16 -34 32 36" style="pointer-events:none">' + egg(c, k, k === 3) + '</svg>'; }, first = K.view(X, 0, 22, 100, 102, 3, true);
    X.play({ html: face(0), w: 52, h: 58, x: 50, y: 66, label: 'A dragon egg', hand: [58, 72], onTap: function (k, sp) { sp.set({ html: face(k), w: 52, h: 58 }); sound(k === 3 ? 'toot' : 'tick'); fx.boom(st, k === 3 ? 'star' : 'dust', 50, 60, { n: 6 + k * 4 }); if (k === 3) fx.shake(st, 0.8); } });
    return function () { first.set(X.step() === 0 ? P.at(50, 92, 1.62, egg(c, 0)) : ''); };
  };
  var move = function (el, frames, ms, ease) { if (fx.calm || !el || !el.animate) return; el.animate(frames, { duration: ms, easing: ease || 'cubic-bezier(.35,.1,.4,1)' }); };

  /* ------------------------------------------------------------ one baby, one ruler, one bed */
  function bed(X) {
    var r = X.r, st = X.stage, d = X.d, U = 7, X0 = 8, RY = 51, BY = 84, c = HUES[X.index % 8], step = r.step, L = r.long * U, end = null, run = 0, tick = 0;
    var egg0 = warm(X, c), V = K.view(X, 0, 22, 100, 102, 3), B = K.view(X, 0, 22, 100, 102, 5), Z = K.view(X, 0, 22, 100, 102, 6), G2 = K.view(X, 0, 22, 100, 102, 7), VX = function (v) { return X0 + v * U; };
    var set = function (n, quiet) { n = Math.max(0, Math.min(12, Math.round(n / step) * step)); wake(); if (n === d.n) return; var up = n > d.n; d.n = n; d.moved = n > 0; if (!quiet) sound(up ? 'pop' : 'tick'); };
    var wake = function () { if (!end) return; run += 1; end = null; X.wave += 1; X.say(X.askFor()); };
    // the foot of the bed is a thing to grab. While it is pulled the bed grows under the finger
    var foot = X.g(st.sprite({ id: 'foot', drag: 'free', html: '', w: 11, h: 24, x: X0 + 3, y: BY - 1, z: 14, label: 'The foot of the bed. Pull it' })), held = false;
    foot.el.addEventListener('pointerdown', function () { if (st.locked) return; held = true; if (end) { wake(); X.draw(); } });
    foot.el.addEventListener('pointermove', function () { if (!foot.el.classList.contains('sk-held')) return; var was = d.n; set((foot.x - X0) / U); foot.x = Math.max(X0, Math.min(VX(12), foot.x)); foot.y = BY - 1; foot._place(false); if (was !== d.n) { fx.boom(st, 'dust', foot.x, BY + 7, { n: 3, size: 0.6 }); X.draw(); } });
    ['pointerup', 'pointercancel'].forEach(function (t) { foot.el.addEventListener(t, function () { held = false; }); });
    st.on('change', function () { if (X.started() && !X.won()) { held = false; X.draw(); } });
    // or put a finger anywhere on the bed line
    K.touch(st, { x: 2, y: BY - 12, w: 96, h: 20, z: 8, on: function () { return X.started() && !X.won(); }, value: function () { return d.n; }, want: function (x) { return Math.max(0, Math.min(12, Math.round((x - X0) / U / step) * step)); }, set: function (v) { set(v); X.say(X.askFor()); X.draw(); st.changed(); } });
    var key = function (id, t, x, dv, label) { return X.key(id, t, x, 11, false, label, function () { if (d.n + dv < 0 || d.n + dv > 12) { sound('no'); return; } set(d.n + dv); }, 4.6, 99, 9.6); };
    var k1 = key('shut', '◀', 27, -step, 'A shorter bed'), k2 = key('pull', '▶', 73, step, 'A longer bed'), read = K.readout(X, 50, 99, 32, 9.4);
    K.hot(X, 'baby', VX(r.start) + L / 2, RY - 5, L, 11, 'The baby dragon', function () { tick += 1; sound(tick % 3 ? 'pop' : 'toot'); if (tick % 3 === 0) fx.boom(st, 'smoke', VX(r.start), RY - 6, { n: 6 }); move(Z.sprite.el.firstChild, [{ transform: 'none' }, { transform: 'translate(.6cqw,-1cqw) rotate(1deg)' }, { transform: 'translate(-.6cqw,0) rotate(-1deg)' }, { transform: 'none' }], 300); });

    var boards = function (n) {   // head board at X0, a quilt square for every inch
      var s = '', i, w = P.grad(['#f0c38e', '#c98a52', '#9a6238']), q, x1 = VX(n); s += w.def + D.oval((X0 + x1) / 2, BY + 9.6, (x1 - X0) / 2 + 3, 1.3, 'rgba(30,16,40,.28)');
      if (place === 'castle') s += D.rect(X0 + 1, BY + 4, 2, 5.6, '#8a5634', 0.6) + D.rect(X0 - 3.6, BY - 10, 3.6, 20, w.url, 1.5) + D.circ(X0 - 1.8, BY - 10.6, 1.7, '#ffd166'); else s += D.rect(X0 - 2.4, BY + 4.6, 3, 4.6, '#7a4d38', 1);
      if (n > 0) s += D.rect(X0 - 0.4, BY + 3.6, x1 - X0 + 0.8, 2.6, place === 'castle' ? w.url : '#5a4a7a', 0.8);
      for (i = 0; i < n; i++) { q = Math.min(1, n - i) * U; s += D.rect(VX(i), BY - 2.6, q, 6.6, QUILT[i % 5], 0.9, 'stroke="#ffffff" stroke-width=".45"') + D.path('M' + (VX(i) + 0.9) + ' ' + (BY - 1.6) + 'h' + (q - 1.8), 'none', 'stroke="#ffffff" stroke-width=".3" stroke-dasharray=".8 .7" opacity=".9"') + (q < U ? K.txt(VX(i) + q / 2, BY + 2.3, '½', 3.5, INK) : K.txt(VX(i) + q / 2, BY + 2.3, i + 1, 3.7, INK)); }
      if (n >= 2) s += D.rect(X0 + 0.3, BY - 5, 7.4, 3.4, '#ffffff', 1.6, 'stroke="#d9c9e8" stroke-width=".35"');
      return s;
    };
    var footHtml = function () {
      var w = P.grad(['#f0c38e', '#c98a52', '#9a6238']), s = w.def; if (place === 'castle') s += D.rect(0, -8, 3.8, 18, w.url, 1.5) + D.circ(1.9, -8.8, 1.7, '#ffd166'); else s += D.circ(4.6, 3.2, 5, '#7b69a8', 'stroke="#4d3f78" stroke-width=".6"') + D.path('M1.400 3.200a3.200 3.200 0 1 1 3.200 3.200 2 2 0 1 1 0 -4.200', 'none', 'stroke="#e9dcff" stroke-width=".9"');
      if (!X.won() && !end) s += D.circ(place === 'castle' ? 3.4 : 4.6, place === 'castle' ? 0.4 : 3.2, 3.6, '#ffffff', 'stroke="#e8590c" stroke-width=".7"') + P.at(place === 'castle' ? 3.4 : 4.6, place === 'castle' ? 0.4 : 3.2, 1, D.path('M-.9 -1.500l-1.500 1.500 1.500 1.500M.9 -1.500l1.500 1.500 -1.500 1.500', 'none', 'stroke="#e8590c" stroke-width=".8"'));
      return '<svg viewBox="-5.500 -11 11 24">' + s + '</svg>';
    };
    var cover = function (len) { return D.path('M' + Math.min(9, len * 0.42) + ' -6.600Q' + len * 0.6 + ' -9.600 ' + (len - 2.4) + ' -4.400Q' + (len - 0.6) + ' -2 ' + (len - 0.6) + ' .4H' + Math.min(9, len * 0.42) + 'z', '#fff3da', 'stroke="#e0b98a" stroke-width=".4"') + D.path('M' + Math.min(10, len * 0.46) + ' -5Q' + len * 0.6 + ' -7.600 ' + (len - 3) + ' -3M' + Math.min(10, len * 0.46) + ' -2.200Q' + len * 0.6 + ' -4 ' + (len - 1.6) + ' -1', 'none', 'stroke="#ff9a8b" stroke-width=".8" stroke-dasharray="1.600 1.200"'); };
    // bedtime: the baby hops off the ruler, into the bed the child made
    var sleepTime = function (then) {
      run += 1; var my = run, off = d.n - r.long; end = { off: off, on: true }; X.draw(); sound('toot');
      move(Z.sprite.el.firstChild, [{ transform: 'translate(' + r.start * U + 'cqw,' + (RY - BY + 2.4) + 'cqw)' }, { transform: 'translate(' + r.start * U * 0.6 + 'cqw,' + (RY - BY - 5) + 'cqw) rotate(-3deg)', offset: 0.4 }, { transform: 'translate(0,0)', offset: 0.85 }, { transform: 'translate(0,-.8cqw)', offset: 0.93 }, { transform: 'none' }], 620);
      X.sk.after(560, function () { if (my !== run) return; sound('chop'); fx.boom(st, 'dust', X0 + L / 2, BY, { n: 8 }); });
      X.sk.after(900, function () {
        if (my !== run) return; end.done = true; if (off > 0) { sound('toot'); fx.shake(st, 0.7); } else if (off < 0) { sound('chop'); fx.shake(st, 1.4); } X.draw();
        if (off > 0) move(G2.sprite.el.firstChild, [{ transform: 'translate(40cqw,0)' }, { transform: 'translate(20cqw,-3cqw)' }, { transform: 'translate(8cqw,0)' }, { transform: 'translate(3cqw,-3cqw)' }, { transform: 'none' }], 620);
        if (off < 0) [B, Z].forEach(function (q) { var e = q.sprite.el.firstChild; if (e) { e.style.transformOrigin = VX(d.n) + '% 64%'; move(e, [{ transform: 'rotate(' + -tip + 'deg)' }, { transform: 'rotate(4deg)', offset: 0.6 }, { transform: 'none' }], 460, 'ease-in'); } });
        if (then) then();
      });
    }, tip = 9, geese = function (off) { return off >= 3 ? [0.8, 0.5, 0.2] : off >= 2 ? [0.75, 0.25] : [0.5]; };
    return {
      begin: function () { sound('toot'); move(Z.sprite.el.firstChild, [{ transform: 'translate(-60cqw,0)' }, { transform: 'translate(-20cqw,-3cqw)' }, { transform: 'translate(-6cqw,0)' }, { transform: 'none' }], 700); },
      draw: function () {
        egg0(); var on = X.started(), won = X.won(), s = '', i, help = X.teach >= 1 || X.help, n = d.n, y = RY, lie = !(end && end.on), xn = VX(r.start), xt = VX(r.start + r.long);
        // the ruler
        var g = P.grad(['#ffe9a8', '#ffd66e', '#e9b244']); s += g.def + D.rect(X0 - 4.4, y + 0.9, 12 * U + 8.8, 11.4, 'rgba(40,20,40,.25)', 1.6) + D.rect(X0 - 4.4, y, 12 * U + 8.8, 11.4, g.url, 1.6, 'stroke="#a8742a" stroke-width=".5"');
        for (i = 0; i <= 12; i++) { s += D.line(VX(i), y + 0.4, VX(i), y + 4.6, '#6b4418', 0.55) + K.txt(VX(i), y + 9.2, i, 4.1, '#5a3510'); if (step < 1 && i < 12) s += D.line(VX(i + 0.5), y + 0.4, VX(i + 0.5), y + 2.8, '#6b4418', 0.4); }
        if (help) s += D.line(xn, y - 15, xn, y + 1, '#e8590c', 0.7, 'stroke-dasharray="1.300 1.100"') + D.line(xt, y - 15, xt, y + 1, '#e8590c', 0.7, 'stroke-dasharray="1.300 1.100"');
        // hops from the nose to the tail, one for every inch
        if (X.teach >= 2 || X.help) for (i = 0; i < r.long; i++) { var w = Math.min(1, r.long - i) * U, a = xn + i * U; s += D.path('M' + a + ' ' + (y - 14.4) + 'q' + w / 2 + ' -7.400 ' + w + ' 0', 'none', 'stroke="#ffffff" stroke-width="1.500"') + D.path('M' + a + ' ' + (y - 14.4) + 'q' + w / 2 + ' -7.400 ' + w + ' 0', 'none', 'stroke="#e8590c" stroke-width=".8"') + D.text(a + w / 2, y - 19, w < U ? '½' : i + 1, 3.8, '#c2410c'); }
        if (!lie) s += D.rect(xn, y - 7, L, 6.4, 'rgba(255,255,255,.3)', 3, 'stroke="#ffffff" stroke-width=".5" stroke-dasharray="1.500 1.200"');
        // the line on which the bed can grow
        s += D.line(X0, BY + 10.6, VX(12), BY + 10.6, '#ffffff', 0.6, 'opacity=".45" stroke-dasharray=".1 ' + (U * step - 0.1) + '"'); if (n === 0 && on) s += D.arrow(X0 + 9, BY + 1, X0 + 24, BY + 1, '#ffffff', 1.3);
        V.set(s);
        var short = end && end.done && end.off < 0, rot = short ? 'transform="rotate(' + tip + ' ' + VX(n) + ' ' + (BY + 9) + ')"' : '';
        B.set('<g ' + rot + '>' + boards(n) + '</g>');
        var mood = !end ? 'happy' : !end.done ? 'wow' : end.off === 0 ? 'sleep' : end.off > 0 ? 'wow' : 'grump', body = drake(L, c, mood, end && end.done && end.off === 0 ? { cover: cover } : null);
        s = lie ? P.at(xn, RY + 0.2, 1, body) : '<g ' + rot + '>' + P.at(X0, BY - 2.4, 1, body) + '</g>';
        if (end && end.done && end.off === 0) s += D.pic(X.pick(), X0 + Math.min(13, L * 0.8), BY - 13, 8.5) + D.text(X0 + 4, BY - 17, 'z', 5, '#ffffff', 'middle', '#5a4a8a') + D.text(X0 + 0.5, BY - 22, 'z', 3.6, '#ffffff', 'middle', '#5a4a8a');
        if (short) s += D.text(Math.min(90, X0 + L + 1), BY + 1, 'Brr!', 5, '#ffffff', 'middle', '#3f6fc0');
        Z.set(s);
        s = ''; if (end && end.done && end.off > 0) { var gx = VX(r.long) + end.off * U / 2; s += D.rect(VX(r.long), BY - 3.4, end.off * U, 8, 'none', 1, 'stroke="#e03131" stroke-width=".9" stroke-dasharray="1.800 1.100"') + geese(end.off).map(function (q) { return P.at(Math.min(VX(r.long) + end.off * U * q + 1.6, 91), BY - 1.6, 1.15, goose(true)); }).join('') + D.text(Math.min(gx, 84), BY - 19, 'HONK!', 5.6, '#ffffff', 'middle', '#e8590c'); } G2.set(s);
        foot.set({ html: footHtml(), w: 11, h: 24 }); if (!held) foot.moveTo(VX(n) + (n || !on ? 0 : 1.5), BY - 1); foot.el.style.opacity = short ? 0.0 : ''; if (won) foot.lock();
        read.set(n ? halfs(n) + (n > 1 ? ' inches' : ' inch') : 'how long?', null, 4.7); if (won) { k1.hide(); k2.hide(); }
        X.go(n > 0 || won ? [50, 113.5, 72, 13] : null, 'Good night!');
      },
      point: function () { if (end || !(X.teach >= 2 || (X.teach >= 1 && !d.moved) || X.help)) return null; return d.n === r.long ? null : d.moved ? [d.n < r.long ? 74 : 28, 103] : [X0 + 3, BY + 2]; },
      miss: function () {
        var off = d.n - r.long, a = Math.abs(off); X.say('Hop into bed!');
        sleepTime(function () { X.say(off > 0 ? (X.solo ? 'Too long! ' + (off < 2 ? 'A goose' : 'Geese') + ' moved in.' : 'Too long! ' + halfs(a) + (a > 1 ? ' inches are' : ' inch is') + ' empty, and ' + (off < 2 ? 'a goose' : 'the geese') + ' moved in.') : X.solo ? 'Too short! The bed tips over.' : 'Too short! The tail hangs out, and the bed tips over.'); X.later(5200, function () { run += 1; end = null; X.say(X.askFor()); }); });
      },
      win: function () { X.say('Hop into bed!'); sleepTime(function () { fx.boom(st, 'ring', X0 + 2, BY - 12, { n: 3 }); fx.boom(st, 'star', X0 + L / 2, BY - 8, { n: 12 }); X.say(NAMES[X.index % 8] + ' fits! ' + halfs(r.long) + (r.long > 1 ? ' inches' : ' inch') + ', nose to tail.'); if (X.solo) fx.finale(X); }); }
    };
  }

  /* ------------------------------------------------------------ the growth chart: every baby on the pile above its length */
  function chart(X) {
    var r = X.r, st = X.stage, d = X.d, n = r.plot.length, U = 10.4, X0 = 6, AY = 66, MY = 87.6, own = X.index >= 2 && X.teach < 1, u = own ? 7.4 : U, mx = own ? 20 : X0, held = -1, flag = false, lights = false, piles = [], baby = [], shown = -1, i, tick = 0;
    var egg0 = warm(X, HUES[0]), V = K.view(X, 0, 22, 100, 102, 3), T = K.view(X, 0, 22, 100, 102, 30), cx = function (v) { return X0 + v * U; }, hue = function (k) { return HUES[(k + X.index) % 8]; };
    for (i = 0; i <= 8; i++) piles.push([]); d.at.forEach(function (v, k) { if (v) piles[v].push(k); });
    var cur = function () { return d.at.indexOf(0); };
    for (i = 1; i <= 8; i++) (function (v) { st.zone({ id: 'c' + v, x: cx(v) - U / 2 + 0.2, y: 26, w: U - 0.4, h: 47, look: 'ghost', showLabel: false, layout: 'free', label: 'The pile above ' + v, accepts: 'baby', onDrop: function (sp, z) {
      var k = sp.value; z._remove(sp); piles.forEach(function (l) { var q = l.indexOf(k); if (q >= 0) l.splice(q, 1); }); piles[v].push(k); d.at[k] = v; d.moved = true; held = -1; calm(); sound('pop'); fx.boom(st, 'dust', cx(v), spot(k)[1] + 4, { n: 6, size: 0.8 }); X.say(X.askFor()); X.draw(); var l = piles[v].length; if (l > 1) piles[v].forEach(function (q, j) { if (q !== k) move(baby[q].el.firstChild, [{ transform: 'none' }, { transform: 'scale(1.1,.86)' }, { transform: 'none' }], 260 + j * 40); }); } }); })(i);
    var spot = function (k) { var v = d.at[k], l = piles[v], h = Math.min(8, 34 / Math.max(1, l.length)); return [cx(v), AY - 4.8 - l.indexOf(k) * h]; };
    var calm = function () { if (flag) { flag = false; X.wave += 1; } };
    r.plot.forEach(function (len, k) {
      var sp = X.g(st.sprite({ id: 'h' + k, kind: 'baby', value: k, drag: true, html: '', w: 11, h: 10, x: 50, y: 98, z: 12, label: NAMES[k] + ', a baby dragon' })); baby.push(sp);
      // picked up, the baby rolls into a ball under the finger
      st.el.addEventListener('pointerdown', function (e) { if (st.locked || X.won() || !sp.el.contains(e.target) || (d.at[k] === 0 && k !== cur())) return; var p = st.toUnits(e.clientX, e.clientY); held = k; calm(); sound('tick'); sp.x = p.x; sp.y = p.y; dress(k); sp._place(true); }, true);
      ['pointerup', 'pointercancel'].forEach(function (t) { sp.el.addEventListener(t, function () { if (held === k) { held = -1; X.draw(); } }); });
    });
    var dress = function (k) {
      var v = d.at[k], len = r.plot[k], sp = baby[k], c = hue(k), on = held === k, lie = !v && !on, w = lie ? len * u : 11, h = lie ? 14 : 10, off = flag && v !== len, mood = on ? 'wow' : off ? 'grump' : v ? 'sleep' : 'happy', key = [lie, mood, on && (X.teach >= 1 || X.help || v), off && !X.solo].join();
      if (sp.__k !== key) { sp.__k = key; sp.set({ html: lie ? '<svg viewBox="0 -13.400 ' + w + ' 14" style="transform-origin:0 50%">' + drake(len * u, c, 'happy') + '</svg>' : '<svg viewBox="-5.500 -5 11 10">' + ball(c, mood, (on && (X.teach >= 1 || X.help || v)) || (off && !X.solo) ? len : null) + '</svg>', w: w, h: h }); }
    };
    return {
      begin: function () { shown = -1; },
      draw: function () {
        egg0(); var on = X.started(), won = X.won(), s = '', k = cur(), i, full = k < 0, help = X.teach >= 1 || X.help, g = P.grad(['#ffe9a8', '#ffd66e', '#e9b244']), pp = P.grad(['#fffaf0', '#fdeed6']);
        // the board with a column for every length, standing on the ruler
        s += g.def + pp.def + D.rect(2.6, 25.2, 95, 48.6, 'rgba(40,20,40,.28)', 3) + D.rect(2.6, 24.4, 95, 48.6, '#b0744a', 3) + D.rect(4.2, 26, 91.8, 41, pp.url, 1.8); for (i = 1; i <= 8; i++) { var lit = help && !full && !own && r.plot[k] === i && X.teach >= 2; s += D.rect(cx(i) - U / 2 + 0.5, 27, U - 1, 39, lit ? '#fff0a8' : i % 2 ? '#f6e2c6' : '#fbeed9', 1.6, lit ? 'class="k-glow"' : ''); }
        s += D.rect(X0 - 2.6, AY, 8 * U + 7.6, 7, g.url, 1.2, 'stroke="#a8742a" stroke-width=".5"'); for (i = 0; i <= 8; i++) s += D.line(cx(i), AY + 0.2, cx(i), AY + 2.2, '#6b4418', 0.6) + K.txt(cx(i), AY + 6.2, i, 4.3, '#5a3510');
        // where the next baby lies: under the chart, or on a ruler of its own
        if (on && !won) {
          if (!own) s += D.oval(mx + 4 * u, MY + 0.6, 4 * u + 5, 3.6, place === 'camp' ? '#4a7f55' : '#d97f98', 'opacity=".9"');
          if (own) { s += D.rect(mx - 3, MY, 8 * u + 6, 8, g.url, 1.2, 'stroke="#a8742a" stroke-width=".5"'); for (i = 0; i <= 8; i++) s += D.line(mx + i * u, MY + 0.2, mx + i * u, MY + 2.4, '#6b4418', 0.55) + K.txt(mx + i * u, MY + 6.8, i, 3.9, '#5a3510'); }
          else if (!full && held !== k) s += D.line(X0, 73.6, X0, MY, '#ffffff', 0.7, 'stroke-dasharray="1.200 1"') + D.line(cx(r.plot[k]), 73.8, cx(r.plot[k]), MY - 1, '#e8590c', 0.8, 'stroke-dasharray="1.300 1"') + (X.teach >= 1 || X.help ? D.circ(cx(r.plot[k]), AY + 4.6, 3.3, 'none', 'stroke="#e8590c" stroke-width=".8"') : '');
          // the nest with the eggs that wait
          var left = full ? 0 : n - k - 1, ny = own ? 107.5 : 105; if (left > 0) { for (i = 0; i < left; i++) s += P.at(50 + (i - (left - 1) / 2) * 7.4, ny - 2.4, 0.33, egg(hue(k + 1 + i), 0)); s += D.path('M' + (50 - left * 3.8 - 6) + ' ' + (ny - 4) + 'q' + (left * 3.8 + 6) + ' 9.600 ' + (left * 7.6 + 12) + ' 0q-1.500 7 -8 7h' + -(left * 7.6 - 4) + 'q-6.500 0 -8 -7z', '#b98146', 'stroke="#8a5a2b" stroke-width=".5"') + D.path('M' + (50 - left * 3.6 - 3) + ' ' + (ny - 0.6) + 'q' + (left * 3.6 + 3) + ' 4 ' + (left * 7.2 + 6) + ' 0', 'none', 'stroke="#e0b070" stroke-width=".7"'); }
        }
        V.set(s);
        r.plot.forEach(function (len, j) {
          var sp = baby[j], v = d.at[j]; if (held === j) { dress(j); return; } if (!v && j !== k || !on) { sp.hide(); return; } sp.show(); dress(j); if (won) sp.lock();
          if (v) { var p = spot(j); sp.moveTo(p[0], p[1]); sp.setHome(p[0], p[1]); sp.el.style.zIndex = 12 + piles[v].indexOf(j); }
          else { var fresh = shown !== j; sp.setHome(mx + len * u / 2, MY - 6.6); sp.moveTo(sp.homeX, sp.homeY, { jump: fresh }); if (fresh) { shown = j; sound('toot'); move(sp.el.firstChild, [{ transform: 'scale(.06,.7)' }, { transform: 'scale(1.1,.9)', offset: 0.6 }, { transform: 'scale(.95,1.05)', offset: 0.8 }, { transform: 'none' }], 520); fx.boom(st, 'confetti', mx + 2, MY - 6, { n: 6, size: 0.7 }); } }
        });
        s = ''; if (lights) { s += D.rect(0, 23.5, 100, 101, '#1b2260', 0, 'opacity=".3"'); d.at.forEach(function (v, j) { var p = spot(j); if (piles[v].indexOf(j) === piles[v].length - 1) s += D.text(p[0] - 1, p[1] - 6.4, 'z', 4.4, '#ffffff', 'middle', '#4a4090') + D.text(p[0] + 2.4, p[1] - 9.6, 'z', 3.2, '#ffffff', 'middle', '#4a4090'); }); } T.set(s);
        X.go(full || won ? [50, own ? 107 : 101, 72, own ? 13 : 14] : null, 'Good night!');
      },
      point: function () { var k = cur(); if (flag) return null; if (X.help) { for (var j = 0; j < n; j++) if (d.at[j] && d.at[j] !== r.plot[j]) return [spot(j)[0] + 1, spot(j)[1] + 2]; } return k < 0 || !(X.teach >= 2 || (X.teach >= 1 && !d.moved)) ? null : [mx + r.plot[k] * u * 0.6, MY - 3]; },
      miss: function () {
        flag = true; var bad = []; d.at.forEach(function (v, k) { if (v !== r.plot[k]) bad.push(k); }); var b = bad[0]; sound('toot'); bad.forEach(function (k, j) { X.sk.after(80 + j * 110, function () { baby[k].shake(); }); });
        X.say(X.solo ? (bad.length > 1 ? 'Some babies cannot sleep there.' : 'One baby cannot sleep there.') : NAMES[b] + ' woke up: "I am ' + r.plot[b] + ' long! Not ' + d.at[b] + '!"'); X.later(6000, function () { flag = false; X.say(X.askFor()); });
      },
      win: function () {
        var top = 0, many = 0; r.want.split('').forEach(function (c, k) { if (+c > many) { many = +c; top = k + 1; } }); lights = true; X.say('Shh! ' + many + ' babies are ' + top + ' long.');
        X.sk.after(1500, function () { var k = piles[top][piles[top].length - 1], p = spot(k); sound('chop'); fx.boom(st, 'ember', p[0] - 4, p[1], { n: 16 }); fx.note(st, Math.max(14, p[0] - 6), p[1] - 6, 'Achoo!', '#ffd166'); baby.forEach(function (q, j) { move(q.el.firstChild, [{ transform: 'none' }, { transform: 'translateY(-' + (3 + j % 3) + 'cqw) rotate(' + (j % 2 ? 9 : -9) + 'deg)' }, { transform: 'none' }], 420); }); if (X.solo) fx.finale(X); });
      }
    };
  }
})();
