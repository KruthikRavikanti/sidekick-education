/* Sidekick game shell: blockzoo. Block Zoo. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   A wooden block animal is fast asleep, because its tummy is empty: a hollow box made of square rooms. The child takes a triangle block off the
   turntable, taps it to turn it, and drops it into the tummy by hand. One triangle (one eye) fills half a room, two make a square (two eyes and a
   smile). A block that does not fit that way goes bonk. With no hole left the animal wakes up, pops out its legs and trots off to the zoo.

     hole: 3, with: 'tri'      a tummy of 3 squares, triangle blocks only (it takes 6)
     hole: 3, with: 'sq'       square blocks only
     hole: 3, with: 'mix'      both blocks, and both must be used
     trap: { tri: 3 }          the blocks laid in the known slip (tri and sq counts)

   The slip in the picture: in every hole that is left a baby mouse moves in. The keeper is their mother, and she is not amused.
   A block in the tummy can be picked up again, moved, or dropped back on the shelf. Every animal keeps its own patchwork tummy and joins the zoo.
   Round keys: hole (1 to 6 squares), with ('tri', 'sq' or 'mix'), trap, teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6), animals (six emoji; 🐶 🐱 🐻 🦊 🐸 🐷 have a wooden head). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound;
  var COL = ['#ff7a9c', '#ffc02e', '#3fc7ae', '#9a7bea', '#ff9142', '#6cc24a'], BLUE = '#4a9fe8', FLOOR = 74, SHELF = 94, BROWN = '#7a4a26';
  var FUR = { '🐶': '#e0a463', '🐱': '#f5a94e', '🐻': '#b0764a', '🦊': '#f07f3c', '🐸': '#7fc858', '🐷': '#ff9fb6' }, CALL = { '🐶': 'WOOF!', '🐱': 'MEOW!', '🐻': 'ROAR!', '🦊': 'YIP YIP!', '🐸': 'RIBBIT!', '🐷': 'OINK!' }, NAME = { '🐶': 'dog', '🐱': 'cat', '🐻': 'bear', '🦊': 'fox', '🐸': 'frog', '🐷': 'pig' };

  /* ------------------------------------------------ the wooden toys */
  // corners of a room, clockwise from the bottom left. A triangle block with turn q has its square corner in corner q
  var corners = function (h) { return [[-h, h], [-h, -h], [h, -h], [h, h]]; };
  var three = function (h, q) { var p = corners(h); return [p[q], p[(q + 1) % 4], p[(q + 3) % 4]]; };
  var middle = function (C, q) { var p = three(C / 2, q); return [(p[0][0] + p[1][0] + p[2][0]) / 3, (p[0][1] + p[1][1] + p[2][1]) / 3]; };
  var tri = function (C, q, c, eye, more) {
    var p = three(C / 2 - 0.45, q), m = middle(C, q), g = P.grad([P.light(c, 0.3), c, P.dark(c, 0.1)]), low = function (k, dy) { return p.map(function (v) { return [m[0] + (v[0] - m[0]) * k, m[1] + (v[1] - m[1]) * k + dy]; }); };
    return '<g ' + (more || '') + '>' + g.def + D.poly(low(1, 0.55), P.dark(c, 0.42), 'stroke="' + P.dark(c, 0.42) + '" stroke-width=".7"') + D.poly(p, g.url, 'stroke="' + P.dark(c, 0.3) + '" stroke-width=".5"') + D.poly(low(0.7, 0), 'none', 'stroke="#ffffff" stroke-width=".55" opacity=".5"')
      + (eye ? D.circ(m[0], m[1], C * 0.105, '#ffffff') + D.circ(m[0] + C * 0.02, m[1] + C * 0.012, C * 0.058, '#2a1b33') + D.circ(m[0] + C * 0.045, m[1] - C * 0.022, C * 0.02, '#ffffff') : '') + '</g>';
  };
  var square = function (C, c, mood) { var h = C / 2 - 0.45, g = P.grad([P.light(c, 0.3), c, P.dark(c, 0.1)]); return g.def + D.rect(-h, -h + 0.55, 2 * h, 2 * h, P.dark(c, 0.42), 0.8) + D.rect(-h, -h, 2 * h, 2 * h, g.url, 0.8, 'stroke="' + P.dark(c, 0.3) + '" stroke-width=".5"') + D.rect(-h * 0.76, -h * 0.76, h * 1.52, h * 1.52, 'none', 0.6, 'stroke="#ffffff" stroke-width=".55" opacity=".5"') + (mood ? P.face(0, -C * 0.09, C / 12.5, mood) : ''); };
  // a little mouse, only the head and two paws: it peeks out of a hole, or it wears the keeper's cap
  var mouse = function (x, y, s, c, more) { c = c || '#a9b0c4'; return P.at(x, y, s, '<g ' + (more || '') + '>' + D.circ(-3, -2.9, 2.2, c) + D.circ(3, -2.9, 2.2, c) + D.circ(-3, -2.9, 1.25, '#ffc2d0') + D.circ(3, -2.9, 1.25, '#ffc2d0') + D.oval(0, 0, 3.7, 3.3, c) + D.oval(0, 1.3, 2.1, 1.5, '#ffffff', 'opacity=".55"') + D.circ(-1.4, -0.6, 0.62, '#241a33') + D.circ(1.4, -0.6, 0.62, '#241a33') + D.circ(-1.2, -0.85, 0.2, '#fff') + D.circ(1.6, -0.85, 0.2, '#fff') + D.circ(0, 0.75, 0.55, '#ff7a9c') + D.path('M-.9 1.7q.9 .8 1.8 0', 'none', 'stroke="#241a33" stroke-width=".35"') + D.path('M-2 1l-2.6 -.4M-2 1.5l-2.5 .5M2 1l2.600 -.4M2 1.5l2.5 .5', 'none', 'stroke="#6a7086" stroke-width=".22"') + D.oval(-2.2, 3.1, 0.9, 0.65, P.light(c, 0.25)) + D.oval(2.2, 3.1, 0.9, 0.65, P.light(c, 0.25)) + '</g>'); };
  // the heads: a rounded block with ears. 18 wide around 0, 0. mood: sleep, peek, wow, happy
  var head = function (e, mood) {
    var c = FUR[e]; if (!c) return D.pic(e, 0, 0, 19) + (mood === 'sleep' ? '' : ''); var a = P.grad([P.light(c, 0.4), c, P.dark(c, 0.18)], 'ball'), dk = P.dark(c, 0.3), lt = P.light(c, 0.62), s = a.def, eyes, two = function (x, y, r, col) { return D.circ(-x, y, r, col) + D.circ(x, y, r, col); };
    if (e === '🐻') s += two(6.8, -7.2, 3.1, dk) + two(6.8, -7.2, 1.7, lt); if (e === '🐱' || e === '🦊') s += D.poly([[-8.4, -3], [-8.6, -12.4], [-1.6, -7.4]], dk, 'stroke="' + dk + '" stroke-width="1"') + D.poly([[8.4, -3], [8.6, -12.4], [1.6, -7.4]], dk, 'stroke="' + dk + '" stroke-width="1"') + D.poly([[-7.4, -5], [-7.5, -10], [-3.6, -7.2]], '#ffd7c9') + D.poly([[7.4, -5], [7.5, -10], [3.6, -7.2]], '#ffd7c9');
    if (e === '🐷') s += D.poly([[-8, -4], [-9, -11], [-2.4, -7.6]], dk, 'stroke="' + dk + '" stroke-width="1.2"') + D.poly([[8, -4], [9, -11], [2.4, -7.6]], dk, 'stroke="' + dk + '" stroke-width="1.2"'); if (e === '🐸') s += two(4.8, -7.8, 3.7, a.url) + two(4.8, -7.8, 3.7, c);
    s += D.rect(-9, -7.2, 18, 16, P.dark(c, 0.42), 5) + D.rect(-9, -8, 18, 16, a.url, 5, 'stroke="' + dk + '" stroke-width=".5"') + D.rect(-6.4, -7, 12.8, 1.2, '#ffffff', 0.6, 'opacity=".35"');
    if (e === '🐶') s += D.path('M-8 -7.4q-5 .6 -4.600 8 .4 4.600 3 4.400 2.600 -.4 2.800 -5z', P.dark(c, 0.36)) + D.path('M8 -7.4q5 .6 4.600 8 -.4 4.600 -3 4.400 -2.600 -.4 -2.800 -5z', P.dark(c, 0.36)); if (e === '🐱') s += D.path('M-1.8 -7.6v2.6M0 -7.8v3.2M1.8 -7.6v2.6', 'none', 'stroke="' + dk + '" stroke-width=".9"');
    if (e === '🦊') s += D.path('M-8.7 2.500q5 -.5 8.700 4 3.700 -4.500 8.700 -4 -.2 5.400 -4.700 5.500h-8q-4.500 -.1 -4.700 -5.500z', '#fff6ea'); else if (e !== '🐸' && e !== '🐷') s += D.oval(0, 3.6, 5, 3.7, lt); if (e === '🐸') s += D.path('M-8.500 2.500q8.500 4 17 0l-.4 2.600q-1 2.700 -4 2.800h-8.200q-3 -.1 -4 -2.800z', P.light(c, 0.45));
    var ey = e === '🐸' ? -7.8 : -1.6, ex = e === '🐸' ? 4.8 : 3.9, arc = function (d) { return D.path('M' + (-ex - 1.5) + ' ' + ey + d + 'M' + (ex - 1.5) + ' ' + ey + d, 'none', 'stroke="#2a1b33" stroke-width=".95"'); };
    eyes = mood === 'sleep' ? arc('q1.500 1.700 3 0') : mood === 'happy' ? arc('q1.500 -2.200 3 0') : two(ex, ey, mood === 'wow' ? 2.3 : 1.9, '#ffffff') + two(ex, ey + 0.1, mood === 'wow' ? 1.15 : 1.1, '#2a1b33') + D.circ(-ex + 0.5, ey - 0.5, 0.4, '#fff') + D.circ(ex + 0.5, ey - 0.5, 0.4, '#fff'); if (mood === 'peek') eyes = D.path('M' + (-ex - 1.5) + ' ' + ey + 'q1.500 1.700 3 0', 'none', 'stroke="#2a1b33" stroke-width=".95"') + D.circ(ex, ey, 1.9, '#ffffff') + D.circ(ex, ey + 0.1, 1.1, '#2a1b33') + D.circ(ex + 0.4, ey - 0.4, 0.35, '#fff'); s += eyes + two(6.6, 2.2, 1.25, '#ff7a9c').replace(/\/>/g, ' opacity=".45"/>');
    if (e === '🐷') s += D.oval(0, 2.9, 4, 2.7, dk) + D.oval(0, 2.6, 4, 2.7, P.light(c, 0.2)) + two(1.4, 2.6, 0.75, '#b5475f'); else if (e !== '🐸') s += D.oval(0, 1.7, 1.7, 1.15, '#4a2c22') + D.oval(-0.4, 1.4, 0.5, 0.3, '#ffffff', 'opacity=".6"'); var my = e === '🐷' ? 6.4 : 4.2;
    return s + (mood === 'happy' ? D.path('M-2.4 ' + my + 'q2.400 .8 4.800 0 -.3 2.900 -2.400 2.900t-2.400 -2.900z', '#7d2634') : mood === 'wow' ? D.oval(0, my + 1.2, 1.2, 1.5, '#7d2634') : mood === 'sleep' ? D.oval(0, my + 0.9, 0.9, 0.75, '#7d2634') : D.path('M-1.700 ' + my + 'q1.700 1.500 3.400 0', 'none', 'stroke="#4a2c22" stroke-width=".7"'));
  };
  // how big a tummy of n rooms is and where it lies. It is as big as the blocks on the shelf
  var geo = function (n) { var C = [0, 19, 19, 18, 15.5, 16, 16][n], cols = n <= 4 ? n : 3, rows = Math.ceil(n / cols), x0 = 52.5 - cols * C / 2, y0 = FLOOR - 3.4 - rows * C; return { C: C, cols: cols, rows: rows, x0: x0, y0: y0, at: function (i) { return [x0 + (i % cols + 0.5) * C, y0 + (Math.floor(i / cols) + 0.5) * C]; } }; };
  // the whole animal, in stage units, lying on the floor. laid: the blocks in it (drawn here only once it is awake). legs: how far it stands up
  var beast = function (e, n, laid, mood, legs, more) {
    var g = geo(n), C = g.C, W = g.cols * C, H = g.rows * C, x = g.x0, y = g.y0, c = FUR[e] || '#d9a066', f = P.grad([P.light(c, 0.25), c, P.dark(c, 0.2)]), dk = P.dark(c, 0.3), s = f.def, i, a, up = legs || 0, tail = [x + W + 2.6, y + 4], foot = function (fx0, far) { return D.rect(fx0 - 2.6, y + H, 5.2, 3.4 + up, far ? dk : f.url, 1.6) + D.rect(fx0 - 3.8, y + H + 1.2 + up, 7, 3.2, far ? P.dark(c, 0.42) : P.light(c, 0.3), 1.6, 'stroke="' + dk + '" stroke-width=".4"'); };
    var t = { '🐶': 'M0 0q6 -1 5 -8', '🐱': 'M0 2q8 1 6 -6t2 -8', '🐻': '', '🦊': '', '🐸': '', '🐷': 'M0 1q5 1 4 -2.500t-3 -.5 3.500 2.500 4.500 -2' }[e];
    if (t) s += '<g transform="translate(' + tail[0] + ' ' + tail[1] + ')" ' + (up ? 'class="k-shake"' : '') + '>' + D.path(t, 'none', 'stroke="' + dk + '" stroke-width="' + (e === '🐷' ? 1.5 : 3) + '"') + '</g>'; if (e === '🐻') s += D.circ(tail[0] + 0.8, tail[1] + 3, 3, dk); if (e === '🦊') s += '<g transform="translate(' + (tail[0] - 0.6) + ' ' + (tail[1] + 3) + ')">' + D.path('M0 2q9 2 9 -7 0 -6 -4 -8 1 6 -2 8t-3 7z', dk) + D.path('M9 -5q0 -6 -4 -8 .6 3.600 -.2 5.600z', '#fff6ea') + '</g>';
    s += foot(x + W - 4, true) + (W > 24 ? foot(x + 5.4, true) : ''); s += D.rect(x - 3, y - 1.8, W + 6, H + 6, P.dark(c, 0.45), 4) + D.rect(x - 3, y - 3, W + 6, H + 6, f.url, 4, 'stroke="' + dk + '" stroke-width=".6"') + D.rect(x, y - 2.3, W, 0.9, '#ffffff', 0.45, 'opacity=".4"');
    s += foot(x + W - 0.6) + foot(x + 1.6); s += D.rect(x - 0.5, y - 0.5, W + 1, H + 1, '#5b3722', 1.2) + D.rect(x - 0.5, y - 0.5, W + 1, 1.6, 'rgba(20,8,0,.45)', 1);
    for (i = 0; i < g.cols * g.rows; i++) { a = [x + (i % g.cols) * C, y + Math.floor(i / g.cols) * C]; if (i >= n) { s += D.rect(a[0] - 0.4, a[1] - 0.2, C + 0.9, C + 0.7, f.url, 0.8) + D.path('M' + (a[0] + C / 2) + ' ' + (a[1] + C * 0.68) + 'q-5.500 -3.600 -3.500 -6.200 2 -2 3.500 .6 1.500 -2.600 3.500 -.6 2 2.600 -3.500 6.200z', '#ff7a9c'); continue; } s += D.rect(a[0] + 0.5, a[1] + 0.5, C - 1, C - 1, '#75492e', 0.8, 'stroke="#f3cf9c" stroke-width=".45" stroke-dasharray="1.500 1.200"'); }
    (laid || []).forEach(function (b) { var q = g.at(b.cell); s += '<g transform="translate(' + q[0] + ' ' + q[1] + ')">' + (b.k === 's' ? square(C, b.c, 'happy') : tri(C, b.q, b.c, false)) + '</g>'; }); if (laid) for (i = 0; i < n; i++) if (laid.filter(function (b) { return b.cell === i && b.k === 't'; }).length === 2) { a = g.at(i); s += P.face(a[0], a[1] - C * 0.09, C / 12.5, 'happy'); }
    var hy = up ? y + 1 : Math.max(y + C * 0.42, y + H - 11); s += '<g transform="translate(' + (x - 6.4) + ' ' + hy + ') scale(1.02)">' + head(e, mood) + '</g>';
    return '<g ' + (more || '') + '><g transform="translate(0 ' + -up + ')">' + s + '</g></g>';
  };
  // a small one, standing on (x, y), w wide
  var small = function (b, x, y, w, more, mood) { var g = geo(b.n), W = g.cols * g.C + 28, k = w / W; return P.at(x - 51 * k, y - (FLOOR + 1) * k, k, beast(b.e, b.n, b.laid, mood || 'happy', 5, more)); };

  // the place: a toy zoo built of blocks, and in front of it the shelf where the blocks lie
  K.look('blockzoo', { world: 'sky|none|0||wood|0', host: '🐭', fx: 'thud', face: function (m) {
    var g = P.grad(['#c9d0e2', '#a9b0c4', '#8b92aa'], 'ball'); return g.def + '<path d="M18 102q2-26 32-26t32 26z" fill="#3f8f6a"/><path d="M42 78l8 10 8-10z" fill="#ffd45c"/>' + D.circ(20, 32, 17, '#a9b0c4') + D.circ(80, 32, 17, '#a9b0c4') + D.circ(20, 32, 10, '#ffc2d0') + D.circ(80, 32, 10, '#ffc2d0') + D.oval(50, 54, 32, 29, g.url) + D.oval(50, 67, 17, 12, '#ffffff', 'opacity=".7"')
      + '<path d="M24 38q2-22 26-22t26 22z" fill="#3f8f6a"/><path d="M22 38q28-9 56 0l-2 5q-26-8-52 0z" fill="#2c6b4e"/><circle cx="50" cy="26" r="6" fill="#ffd45c"/>' + (m === 'yay' ? '<path d="M31 54q6-8 12 0M57 54q6-8 12 0" fill="none" stroke="#241a33" stroke-width="3.6" stroke-linecap="round"/>' : D.circ(37, 53, m === 'oh' ? 6.4 : 5.2, '#241a33') + D.circ(63, 53, m === 'oh' ? 6.4 : 5.2, '#241a33') + D.circ(39, 51, 1.9, '#fff') + D.circ(65, 51, 1.9, '#fff')) + D.oval(50, 63, 4.4, 3.4, '#ff7a9c')
      + (m === 'oh' ? D.oval(50, 74, 3.4, 4.4, '#7d2634') : m === 'yay' ? '<path d="M42 69q8 3 16 0-2 9-8 9t-8-9z" fill="#7d2634"/>' : '<path d="M43 69q7 6 14 0" fill="none" stroke="#241a33" stroke-width="2.6" stroke-linecap="round"/>') + '<path d="M30 64l-16-3M30 69l-15 4M70 64l16-3M70 69l15 4" stroke="#6a7086" stroke-width="1.4" stroke-linecap="round"/>';
  }, art: function (p) {
    var T = p.T, y = p.top, g = y + 49, q = P.grad(['#7fd0f5', '#c5ecfa', '#fff0cf']), w = P.grad(['#e9b97c', '#cf9355', '#a96b35']), m = P.grad(['#9ddc7c', '#7cc663']), s = q.def + w.def + m.def, i, wood = P.dark('#5fb04f', 0.1);
    s += D.rect(0, 0, 100, T, q.url) + D.circ(84, 17, 13, '#fff3b8', 'opacity=".5"') + D.circ(84, 17.7, 8, '#d99a1c') + D.circ(84, 17, 8, '#ffcf3f') + D.circ(84, 17, 5.6, 'none', 'stroke="#fff" stroke-width=".6" opacity=".6"');
    [[20, 14, 1], [55, 9, 0.8]].forEach(function (c) { s += P.at(c[0], c[1], c[2], D.path('M-9 3a5 5 0 0 1 5 -5 6.500 6.500 0 0 1 12 1 3.600 3.600 0 0 1 1.500 4z', '#ffffff') + D.path('M-9 3h18.500v1h-18.500z', '#d8e8f2')); });
    // hills are arch blocks, trees are triangle blocks on a stick
    s += D.path('M-6 ' + g + 'a22 20 0 0 1 44 0z', '#bfe6a4') + D.path('M30 ' + g + 'a26 15 0 0 1 52 0z', '#cdebb0') + D.path('M66 ' + g + 'a22 21 0 0 1 44 0z', '#b2df97') + D.path('M6 ' + g + 'a10 9 0 0 1 20 0z', '#a6d78b');
    [[7, 1], [93, 1.05], [80, 0.7], [21, 0.66]].forEach(function (t) { s += P.at(t[0], g + 1, t[1], D.rect(-1.4, -5, 2.8, 6, '#a8672f', 0.4) + [0, 1, 2].map(function (k) { var b = -4 - k * 5.4, h = 7.6 - k * 1.4; return D.poly([[-h, b + 0.7], [h, b + 0.7], [0, b - 7.2]], wood) + D.poly([[-h, b], [h, b], [0, b - 8]], ['#5fb04f', '#6fbf5c', '#83cf6c'][k], 'stroke="#ffffff" stroke-opacity=".25" stroke-width=".4"'); }).join('')); });
    for (i = 0; i < 17; i++) s += D.rect(i * 6.2 - 1, g - 6 + (i % 2) * 0.6, 3.8, 9, ['#fff6e2', '#ffe3a8'][i % 2], 1, 'stroke="#c98a4a" stroke-width=".35"'); s += D.rect(0, g - 3.6, 100, 1.5, '#ffffff') + D.rect(0, g - 2.300, 100, 0.4, '#c98a4a');
    s += D.rect(0, g + 1.6, 100, T, m.url) + D.oval(50, y + FLOOR + 1.6, 46, 6, '#6cb556', 'opacity=".55"'); for (i = 0; i < 16; i++) s += D.path('M' + ((i * 37) % 97 + 1) + ' ' + (g + 6 + (i * 23) % 26) + 'l.6 -1.800 .6 1.800 .7 -1.500 .4 1.500', 'none', 'stroke="#5ea84c" stroke-width=".4" opacity=".7"');
    // the shelf in front
    s += D.rect(0, y + 79.500, 100, T, w.url) + D.rect(0, y + 79.500, 100, 1.600, '#ffe0b0') + D.rect(0, y + 81.100, 100, 0.6, 'rgba(90,45,15,.3)'); for (i = 0; i < 9; i++) s += D.path('M' + (i * 13 - 6) + ' ' + (y + 85 + (i * 17) % 38) + 'q10 -1.400 23 0', 'none', 'stroke="#8a5426" stroke-width=".35" opacity=".4"');
    return s;
  } });

  S.shell.add('blockzoo', function (spec) {
    return K.build('blockzoo', spec, {
      picks: ['🐶', '🐱', '🐻', '🦊', '🐸', '🐷'], pickKey: 'animals', pickLabel: 'This block animal first', lines: ['Pick a block animal!', 'Shh! Fast asleep. Poke it 3 times!'], intro: 'Pick a block animal. Poke it!',
      host: '🐭', hostLabel: 'The zoo keeper, a mouse', emoji: '🧸', done: 'The whole zoo is awake!', last: 'Last animal. You can do it!', askSize: 4.4, cheerAt: [50, 60], height: 124, pickY: 104,
      star: function (G, j) { return G.PICKS[(G.memo.kind + j) % G.PICKS.length]; }, like: function (r) { return r.mode; },
      read: function (o, name) {
        var w = o.with || 'tri', t = o.trap || {}, tt = t.tri || 0, ts = t.sq || 0;
        if (!(o.hole >= 1 && o.hole <= 6) || o.hole % 1 || ['tri', 'sq', 'mix'].indexOf(w) < 0) fail('blockzoo', name + ' needs `hole` (1 to 6) and `with`: tri, sq or mix');
        if (tt + ts < 1 || tt + 2 * ts > 2 * o.hole || (w === 'tri' && ts) || (w === 'sq' && tt) || (tt + 2 * ts === 2 * o.hole && (w !== 'mix' || (tt && ts)))) fail('blockzoo', name + ' needs a `trap` ({ tri, sq }) that fits in the tummy and does not finish it');
        return { hole: o.hole, mode: w, trapT: tt, trapS: ts };
      },
      // laid: the blocks in the tummy, { k: 't' or 's', q: turn, cell, c: color, id }. q: how the triangle on the turntable is turned
      data: function () { return { tri: 0, sq: 0, laid: [], q: 0, made: 0 }; },
      say: function (G) { return G.r.mode === 'mix' ? 'Fill the tummy with both blocks. Tap a triangle to turn it.' : G.r.mode === 'sq' ? 'Drag squares into the tummy. Leave no holes.' : 'Drag a triangle into the tummy. Tap it to turn it.'; },
      ask: function (G) { var i = G.index % 5; return G.r.mode === 'mix' ? ['Fill the tummy. Use squares and triangles!', 'Fill it all! My babies love holes.', 'Use both blocks. Leave no holes!', 'A big tummy! Fill every bit.', 'Fill it with both blocks. No holes!'][i] : ['Fill the tummy. Leave no holes!', 'Fill it all! My babies love holes.', 'Three rooms! Fill every bit.', 'What a long tummy! Fill it up.', 'Fill the tummy. Leave no holes!'][i].replace('Three', ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'][G.r.hole]).replace('One rooms', 'One room'); },
      action: 'Wake up!',
      how: function (G) {
        var r = G.r; if (r.mode === 'sq') return ['Drag a square into each empty room.', 'No holes left? Then wake it up!'];
        return r.mode === 'mix' ? ['A square fills a whole room.', { at: r.hole - 1, say: 'A triangle fills half. Turn one to fit!' }] : ['Drag a triangle into the tummy.', { at: 1, say: 'Tap to turn. Fill the other half!' }];
      },
      lesson: function (G) {
        var r = G.r, n = r.hole; if (r.mode === 'sq') return ['One square fills one room.', { at: n, say: n + (n === 1 ? ' room, 1 square.' : ' rooms, ' + n + ' squares.') }];
        if (r.mode === 'mix') return ['One square fills one whole room.', { at: n - 1, say: 'One room is left. A triangle fills half of it.' }, { at: n, say: 'Turn its twin around. Together they are a square!' }];
        return ['One triangle fills only half a room.', { at: 1, say: 'See the hole? Turn one around, and it fits!' }, { at: 4, say: 'Two triangles make 1 square.' + (n > 1 ? ' Two for each room!' : '') }].concat(n > 1 ? [{ at: 2 * n + 4, say: n + ' rooms needed ' + 2 * n + ' triangles.' }] : []);
      },
      win: function (G) { var n = G.r.hole; return G.r.mode === 'sq' ? 'Yes! ' + n + ' squares, no holes.' : G.r.mode === 'mix' || n === 1 ? 'Yes! Two triangles make one square.' : 'Yes! ' + 2 * n + ' triangles made ' + n + ' squares.'; },
      why: function (G) { return G.r.mode === 'sq' ? 'Every room needs its own square.' : 'One triangle fills only half a room. Turn one more around and it fits.'; },
      steps: function (G, slip) {
        var r = G.r, g = geo(r.hole), s = slip ? r.trapS : r.mode === 'tri' ? 0 : r.mode === 'sq' ? r.hole : r.hole - 1, t = slip ? r.trapT : r.mode === 'sq' ? 0 : 2 * (r.hole - s), m = r.hole - s, out = [], i, put = function (k, c) { out.push({ drag: k, toXY: g.at(c) }); }, turn = function () { out.push({ tap: 'turn', times: 2 }); };
        for (i = 0; i < s; i++) put('sq', i); if (!t) return out;
        if (slip) { for (i = 0; i < Math.min(t, m); i++) put('tri', s + i); if (t > m) { turn(); for (i = 0; i < t - m; i++) put('tri', s + i); } return out; }
        put('tri', s); turn(); put('tri', s); if (m > 1) { for (i = 1; i < m; i++) put('tri', s + i); turn(); for (i = 1; i < m; i++) put('tri', s + i); } return out;
      },
      check: function (r, d) { return d.tri + 2 * d.sq === 2 * r.hole && (r.mode !== 'mix' || (d.tri > 0 && d.sq > 0)); },
      trap: function (r, d) { return d.tri === r.trapT && d.sq === r.trapS; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, M = X.memo, n = r.hole, g = geo(n), C = g.C, V = K.view(X, 0, -1, 100, 125, 3, true), top = K.view(X, 0, -1, 100, 125, 49, true), mix = r.mode === 'mix', cT = mix ? [27, SHELF] : [50, SHELF], cS = mix ? [75, SHELF] : [50, SHELF], R = C * 0.71 + 2;
        var me = function () { return X.PICKS[(M.kind + X.index) % X.PICKS.length]; }, mood = 'sleep', legs = 0, bad = false, gone = false, poked = 0, sprites = {}, click = null, grab = [0, 0], show = false, party = false; M.zoo = M.zoo || [];
        var full = function () { return d.tri + 2 * d.sq === 2 * n; }, inRoom = function (c, but) { return d.laid.filter(function (b) { return b.cell === c && b !== but; }); };
        var count = function () { d.tri = d.laid.filter(function (b) { return b.k === 't'; }).length; d.sq = d.laid.length - d.tri; d.moved = d.laid.length > 0; };
        // what a block would do in a room: 'yes', 'turn' (it does not fit that way), 'full'
        var fits = function (k, q, c, but) { var l = inRoom(c, but); if (!l.length) return 'yes'; if (k === 's') return l[0].k === 't' ? 'half' : 'full'; if (l.length > 1 || l[0].k === 's') return 'full'; return Math.abs(l[0].q - q) === 2 ? 'yes' : 'turn'; };
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 62, h: 34, x: 48, y: 60, label: 'The sleeping block animal', hand: [56, 66], onTap: function (k) { poked = k; sound(k === 3 ? 'toot' : 'pop'); fx.boom(st, 'bubble', 34, 52, { n: 4 + k * 2 }); fx.note(st, 40, 44, ['Zzz...', 'Snork!', 'ZZZZZ!'][k - 1], '#ffffff'); if (k === 3) X.sk.after(60, function () { X.say(X.askFor()); }); } });

        X.PICKS.forEach(function (e, i) { var b = st.sprites['pick' + (i + 1)]; if (b && FUR[e]) { var q = b.el.querySelector('.lk-pick'); if (q) q.innerHTML = '<svg viewBox="-13 -14 26 26" style="width:82%;height:82%;overflow:visible">' + head(e, 'happy') + '</svg>'; } });   // the buttons show the wooden heads

        /* ---------- hands: the zone is the whole zoo; the room is the one under the block */
        var html = function (k, q, c, eye, more) { return '<svg viewBox="' + [-C / 2, -C / 2, C, C].join(' ') + '" style="width:100%;height:100%">' + (k === 's' ? square(C, c, eye ? 'happy' : null) : tri(C, q, c, eye, more)) + '</svg>'; };
        var where = function (sp) { return [sp.x, sp.y]; };
        var bonk = function (sp, why, at) { sound('chop'); K.sound('no'); fx.boom(st, 'dust', at[0], at[1], { n: 8 }); fx.note(st, at[0], at[1] - 4, 'Bonk!', '#ffd63b'); X.say(why === 'turn' ? 'Bonk! Turn it around. Then it fits!' : why === 'half' ? 'Bonk! Half a room is taken.' : 'That room is full!'); if (why === 'turn') { show = true; X.sk.after(1600, function () { show = false; X.draw(); }); } mood = 'peek'; X.sk.after(700, function () { if (!X.won()) { mood = 'sleep'; X.draw(); } }); };
        // k: 't' or 's', at: the middle of the block. Returns true when it found a place
        var lay = function (k, q, c, at, but, sp) {
          var best = null, near = null, i; for (i = 0; i < n; i++) { var p = g.at(i), e = Math.hypot(p[0] - at[0], p[1] - at[1]), f = fits(k, q, i, but); if (!near || e < near.e) near = { i: i, e: e, f: f }; if (f === 'yes' && e < C * 0.62 && (!best || e < best.e)) best = { i: i, e: e }; }
          if (!best) { if (near.e < C * 0.95) bonk(sp, near.f === 'yes' ? 'turn' : near.f, g.at(near.i)); else if (Math.hypot(at[0] - g.x0 + 6, at[1] - g.y0 - g.rows * C + 11) < 13) { sound('toot'); fx.note(st, g.x0 - 4, g.y0, 'My nose!', '#ffffff'); mood = 'peek'; X.sk.after(800, function () { if (!X.won()) { mood = 'sleep'; X.draw(); } }); } else sound('air'); return false; }
          var b = but || { k: k, q: q, c: c, id: 'laid' + (d.made += 1) }, had = bad && inRoom(best.i, b).length < 2, was = inRoom(best.i, b).length; b.cell = best.i; if (!but) d.laid.push(b); count(); var m = g.at(best.i), t = k === 't' ? middle(C, q) : [0, 0];
          sound('chop'); fx.boom(st, 'dust', m[0], m[1] + C / 2, { n: 7 }); if (had) { K.sound('toot'); fx.note(st, m[0] + t[0], m[1] + t[1], 'Eek!', '#ffffff'); fx.fly(st, '', [m[0] + t[0], m[1] + t[1]], [m[0] < 50 ? -8 : 108, 70], { html: '<svg viewBox="-6 -6 12 12" style="width:100%">' + mouse(0, 0, 1) + '</svg>', size: 11, ms: 700, high: 16, spin: 360 }); }
          if (k === 't' && was) { K.sound('ding'); fx.boom(st, 'star', m[0], m[1], { n: 12 }); fx.note(st, m[0], m[1] - 5, X.solo ? 'Click!' : '1 square!', '#ffe27a'); } if (full()) { bad = false; mood = 'peek'; X.sk.after(160, function () { sound('yes'); }); } else if (k === 't') fx.note(st, m[0], m[1] - 5, was ? '' : 'half', '#ffffff'); return true;
        };
        // while a block is held, the room that would take it lights up
        var lit = K.view(X, 0, 25, 100, 55, 12), over = -1, spotFor = function (sp) { var k = sp.block ? sp.block.k : sp.put, q = sp.block ? sp.block.q : k === 't' ? d.q : 0, b = -1, e = C * 0.62, i, p; for (i = 0; i < n; i++) { p = g.at(i); if (Math.hypot(p[0] - sp.x, p[1] - sp.y) < e && fits(k, q, i, sp.block) === 'yes') { e = Math.hypot(p[0] - sp.x, p[1] - sp.y); b = i; } } if (b === over) return; over = b; p = b < 0 ? null : g.at(b); lit.set(!p ? '' : k === 's' ? D.rect(p[0] - C / 2 + 0.8, p[1] - C / 2 + 0.8, C - 1.6, C - 1.6, 'rgba(255,255,255,.35)', 1, 'stroke="#ffffff" stroke-width="1.200"') : D.poly(three(C / 2 - 1, q).map(function (v) { return [v[0] + p[0], v[1] + p[1]]; }), 'rgba(255,255,255,.35)', 'stroke="#ffffff" stroke-width="1.200"')); };
        var act = function (fn) { return function (sp, z) { if (sp.zoneRef) sp.zoneRef._remove(sp); if (X.won() || !X.started()) { sp.moveTo(sp.homeX, sp.homeY); return; } X.wave += 1; X.say(X.askFor()); fn(sp, z); X.draw(); }; };
        // the finger may hold a block by its edge: remember where, so the middle of the block counts. A tap on a room counts as that room
        var hold = function (sp) { sp.el.addEventListener('pointerdown', function (e) { var u = st.toUnits(e.clientX, e.clientY); grab = [sp.x - u.x, sp.y - u.y]; click = null; }, true); sp.el.addEventListener('pointermove', function () { if (sp.el.classList.contains('sk-held')) spotFor(sp); }); ['pointerup', 'pointercancel'].forEach(function (t) { sp.el.addEventListener(t, function () { over = -1; lit.set(''); }); }); return sp; };
        var zone = st.zone({ id: 'tummy', x: 1, y: 25, w: 98, h: 53, z: 2, look: 'ghost', layout: 'free', showLabel: false, label: 'The tummy', accepts: ['new', 'laid'], onDrop: act(function (sp) {
          var at = click || [sp.x + grab[0], sp.y + grab[1]], b = sp.block, i; if (sp.keyed) { at = null; for (i = 0; i < n && !at; i++) if (inRoom(i, b).length === 1 && fits(b ? b.k : sp.put, b ? b.q : d.q, i, b) === 'yes') at = g.at(i); for (i = 0; i < n && !at; i++) if (fits(b ? b.k : sp.put, b ? b.q : d.q, i, b) === 'yes') at = g.at(i); at = at || g.at(0); } click = null; sp.keyed = false;
          if (b) { lay(b.k, b.q, b.c, at, b, sp); var h = g.at(b.cell); sp.setHome(h[0], h[1]); sp.moveTo(h[0], h[1]); return; }
          var ok = lay(sp.put, sp.put === 't' ? d.q : 0, color(sp.put), at, null, sp); sp.moveTo(sp.homeX, sp.homeY, ok ? { jump: true } : null); if (ok) sp.fresh = true; }) });
        st.zone({ id: 'shelf', x: 0, y: 80, w: 100, h: 44, z: 2, look: 'ghost', layout: 'free', showLabel: false, label: 'The shelf', accepts: 'laid', onDrop: act(function (sp) { d.laid.splice(d.laid.indexOf(sp.block), 1); count(); sound('tick'); }) });
        [zone, st.zones.shelf].forEach(function (z) { z.el.style.setProperty('box-shadow', 'none', 'important'); z.el.style.setProperty('transform', 'none', 'important'); z.el.style.setProperty('animation', 'none', 'important'); });
        zone.el.addEventListener('click', function (e) { var u = st.toUnits(e.clientX, e.clientY); if (e.detail || e.clientX) click = [u.x, u.y]; if (!st.picked && X.started() && !X.won() && !st.locked) { sound('air'); (st.sprites.tri || st.sprites.sq).pop(); } }, true); zone.el.addEventListener('keydown', function () { if (st.picked) { st.picked.keyed = true; click = null; } }, true);
        var color = function (k) { return k === 's' ? BLUE : COL[(d.made + X.index * 2) % COL.length]; };
        var piece = function (id, k, at) { var sp = hold(X.g(st.sprite({ id: id, html: '', w: C, h: C, x: at[0], y: at[1], z: 14, drag: true, kind: 'new', label: k === 't' ? 'A triangle block. Tap to turn it, drag it into the tummy.' : 'A square block. Drag it into the tummy.' }))); sp.put = k; return sp; };
        var spin = function () { d.q = (d.q + 1) % 4; show = false; sound('tick'); var g0 = T.el.querySelector('svg'); X.draw(); g0 = T.el.querySelector('svg'); if (g0 && g0.animate && !fx.calm) g0.animate([{ transform: 'rotate(-90deg)' }, { transform: 'rotate(6deg)', offset: 0.8 }, { transform: 'none' }], { duration: 220, easing: 'ease-out' }); };
        var T = null, Q = null, down = null, ring = null;
        if (r.mode !== 'sq') { ring = K.hot(X, 'turn', cT[0], cT[1], R * 2, R * 2, 'Turn the triangle', function () { spin(); }, 8); T = piece('tri', 't', cT);
          T.el.addEventListener('pointerdown', function (e) { down = [e.clientX, e.clientY]; }); T.el.addEventListener('click', function (e) { if (st.locked || X.won() || !X.started()) return; if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 7) return; X.wave += 1; X.say(X.askFor()); if (st.picked !== T) st._pick(T); T.el.style.animation = 'none'; spin(); st.changed(); }); }
        if (r.mode !== 'tri') Q = piece('sq', 's', cS);
        var need = function () { // what to do next, for the hand and the glow: 'sq', 'tri', 'turn' or null, and the room
          var i, l; if (full()) return null; if (r.mode === 'sq' || (mix && d.sq < n - 1 && !d.laid.some(function (b) { return b.k === 't' && inRoom(b.cell).length === 1; }))) { for (i = 0; i < n; i++) if (!inRoom(i).length) return { go: 'sq', room: i }; }
          for (i = 0; i < n; i++) { l = inRoom(i); if (l.length === 1 && l[0].k === 't') return { go: d.q === (l[0].q + 2) % 4 ? 'tri' : 'turn', room: i, q: (l[0].q + 2) % 4 }; } for (i = 0; i < n; i++) if (!inRoom(i).length) return { go: 'tri', room: i, q: d.q }; return null; };
        var last = {}, put = function (sp, id, h) { if (last[id] === h) return; last[id] = h; sp.set({ html: h, w: C, h: C }); };
        var sync = function () { // one sprite for every block in the tummy, so each can be picked up again
          var seen = {}; d.laid.forEach(function (b) { var a = g.at(b.cell), sp = sprites[b.id], pair = inRoom(b.cell).length === 2; seen[b.id] = 1; if (!sp) { sp = sprites[b.id] = hold(X.g(st.sprite({ id: b.id, html: '', w: C, h: C, x: a[0], y: a[1], z: 11, drag: true, kind: 'laid', label: 'A block in the tummy' }))); sp.block = b; sp.el.style.pointerEvents = 'none'; }
            put(sp, b.id, html(b.k, b.q, b.c, !pair, '').replace('<g ', '<g style="pointer-events:auto" ')); if (gone) sp.hide(); if (sp.homeX !== a[0] || sp.homeY !== a[1]) { sp.setHome(a[0], a[1]); } });
          Object.keys(sprites).forEach(function (id) { if (!seen[id]) { sprites[id].remove(); delete sprites[id]; delete last[id]; } });
        };
        var arrow = function (a0, a1, rr, c, w) { var p = function (a) { return [cT[0] + rr * Math.cos(a), cT[1] + rr * Math.sin(a)]; }, a = p(a0), b = p(a1), t = a1 + Math.PI / 2; return D.path('M' + a[0].toFixed(2) + ' ' + a[1].toFixed(2) + 'A' + rr + ' ' + rr + ' 0 0 1 ' + b[0].toFixed(2) + ' ' + b[1].toFixed(2), 'none', 'stroke="' + c + '" stroke-width="' + w + '"') + D.poly([[b[0] + 2.6 * Math.cos(t), b[1] + 2.6 * Math.sin(t)], [b[0] + 1.9 * Math.cos(a1), b[1] + 1.9 * Math.sin(a1)], [b[0] - 1.9 * Math.cos(a1), b[1] - 1.9 * Math.sin(a1)]], c); };
        var table = function () { // the turntable: a wooden disc that shows with its arrows that it turns
          var a = P.grad(['#fff1cf', '#f3cf93', '#d9a55c'], 'ball'), hot = show || (need() && need().go === 'turn' && (X.teach || X.help)), c = hot ? '#e8590c' : '#c98a4a'; return a.def + D.oval(cT[0], cT[1] + 2, R + 1, R, 'rgba(70,30,5,.3)') + D.circ(cT[0], cT[1] + 1, R + 0.4, '#a66a2e') + D.circ(cT[0], cT[1], R, a.url, 'stroke="#a66a2e" stroke-width=".6"') + '<g ' + (hot ? 'class="k-glow"' : '') + '>' + arrow(-1.15, 0.02, R - 1.9, c, 1.5) + arrow(1.99, 3.16, R - 1.9, c, 1.5) + '</g>'; };
        var mat = function () { var h = C / 2 + 2.4; return D.rect(cS[0] - h, cS[1] - h + 1.6, 2 * h, 2 * h, 'rgba(70,30,5,.3)', 2.6) + D.rect(cS[0] - h, cS[1] - h, 2 * h, 2 * h, '#f3cf93', 2.6, 'stroke="#a66a2e" stroke-width=".6"') + D.rect(cS[0] - h + 1.2, cS[1] - h + 1.2, 2 * h - 2.4, 2 * h - 2.4, 'none', 2, 'stroke="#a66a2e" stroke-width=".5" stroke-dasharray="1.500 1.200" opacity=".7"'); };
        var LOT = [[13, 38.6], [87, 38.6], [36, 35.6], [66, 35.6]], parade = function () { return M.zoo.slice(0, Math.min(4, X.index)).map(function (b, i) { return small(b, LOT[i][0], LOT[i][1], 19 + b.n * 0.6, i % 2 ? '' : 'class="k-bob"'); }).join(''); };
        // the last picture: all of them on top of each other, the widest one at the bottom, and a mouse with a room of its own
        var pile = function () { var l = M.zoo.slice().sort(function (a, b) { var w = function (q) { return geo(q.n).cols * 10 + geo(q.n).rows; }; return w(b) - w(a); }), y = 113, s = D.oval(50, 113, 40, 4, 'rgba(50,90,30,.35)'), k = Math.min(0.62, 78 / l.reduce(function (t, b) { var q = geo(b.n); return t + q.rows * q.C + 10.5; }, 0)); l.forEach(function (b, i) { var q = geo(b.n); s += P.at(50 - 52.5 * k + (i % 2 ? 2 : -2), y - (FLOOR + 1.200) * k, k, beast(b.e, b.n, b.laid, 'happy', 5, 'class="k-bob" style="animation-delay:-' + i * 0.35 + 's"')); y -= (q.rows * q.C + 10.5) * k; }); return s + mouse(50, y - 2.6, 1.15, null, 'class="k-bob"'); };
        // after every win: the meadow. The new one dances in the middle, the others watch
        var dance = function () { var l = M.zoo.slice(0, -1), b = M.zoo[M.zoo.length - 1], k = Math.min(1.35, 88 / (g.cols * C + 28)), s = l.map(function (q, i) { return small(q, 50 + (i - (l.length - 1) / 2) * 24, 60 + (i % 2) * 2, 21 + q.n * 0.5, 'class="k-bob" style="animation-delay:-' + i * 0.5 + 's"'); }).join('');
          return s + D.oval(50, 106, 44, 5, 'rgba(50,90,30,.35)') + '<g class="k-bob" style="animation-duration:.9s">' + small(b, 50, 106, (g.cols * C + 28) * k, '') + '</g>' + mouse(91, 104, 1.5, null, 'class="k-bob"'); };
        return {
          picked: function () { mood = 'sleep'; },
          draw: function () {
            sync(); var nd = need(), hint = X.started() && !X.won() && (X.teach >= 2 || X.help) ? nd : null, s = '', u = '', i, a, go = X.started() && !X.won(), z = X.started() ? '' : 'class="k-bob"';
            if (party) { V.set(D.rect(0, 24, 100, 101, '#8fce74') + D.rect(0, 24, 100, 48, '#c5ecfa') + D.oval(50, 78, 82, 18, '#9ddc7c') + P.bunting(2, 27, 96, 12) + (X.index === X.total - 1 && M.zoo.length > 1 ? pile() : dance())); top.set(''); X.go([50, 117.6, 60, 9.800]); if (T) { T.hide(); ring.hide(); } if (Q) Q.hide(); return; }
            s += parade() + D.oval(g.x0 + g.cols * C / 2 - 3, FLOOR + 1.8, g.cols * C / 2 + 17, 2.4, 'rgba(40,80,25,.35)') + beast(me(), n, gone ? d.laid : null, mood, legs, legs ? 'class="k-bob"' : poked && !X.started() ? 'class="k-shake"' : '');
            if (mood === 'sleep') { a = [g.x0 - (g.rows > 1 ? 9 : 4), Math.max(g.y0 + C * 0.42, g.y0 + g.rows * C - 11) - (g.rows > 1 ? 13 : 10)], i = g.rows > 1 ? -1 : 1; u += '<g class="k-bob">' + D.text(a[0], a[1], 'z', 4, '#4a6fa5') + D.text(a[0] + 4 * i, a[1] - 3.5, 'z', 5.4, '#4a6fa5') + D.text(a[0] + 4 * i + 4, a[1] - 8.500, 'Z', 7, '#4a6fa5') + '</g>'; }
            if (go) { if (T && !(full() && d.tri)) s += table(); if (Q && !(full() && (d.tri || !mix))) s += mat(); if (mix && !(full() && d.tri)) s += P.plank(cT[0], SHELF - R - 0.6, 25, 5, 'triangle', 3.7) + P.plank(cS[0], SHELF - C / 2 - 4, 22, 5, 'square', 3.7); }
            // a pair of triangles is a square: two eyes and a smile. A hole after a try: somebody moved in
            if (!gone) for (i = 0; i < n; i++) { var l = inRoom(i); a = g.at(i); if (l.length === 2) u += P.face(a[0], a[1] - C * 0.09, C / 12.5, 'happy'); else if (bad && !(l[0] && l[0].k === 's')) { var m = l.length ? middle(C, (l[0].q + 2) % 4) : [0, 1]; u += mouse(a[0] + m[0], a[1] + m[1], C / (l.length ? 19 : 13), ['#a9b0c4', '#c9a98a', '#8f97b5'][i % 3], fx.calm ? '' : 'class="k-pop"'); } }
            if (hint && nd.room != null) { a = g.at(nd.room); u += (nd.go === 'sq' ? D.rect(a[0] - C / 2 + 1, a[1] - C / 2 + 1, C - 2, C - 2, 'rgba(255,240,160,.4)', 1, 'class="k-glow" stroke="#ffe27a" stroke-width="1.200"') : D.poly(three(C / 2 - 1.1, nd.q).map(function (p) { return [p[0] + a[0], p[1] + a[1]]; }), 'rgba(255,240,160,.4)', 'class="k-glow" stroke="#ffe27a" stroke-width="1.200"')); }
            V.set('<g ' + z + '>' + '</g>' + s); top.set(u);
            if (T) { put(T, 'tri', html('t', d.q, color('t'), true)); if (!go || (full() && d.tri)) { T.hide(); ring.hide(); } else { T.show(); ring.show(); } if (T.fresh) { T.fresh = false; T.pop(); } }
            if (Q) { put(Q, 'sq', html('s', 0, color('s'), true)); if (!go || (full() && (d.tri || !mix))) Q.hide(); else Q.show(); if (Q.fresh) { Q.fresh = false; Q.pop(); } }
            X.go(full() && go && (!mix || d.tri) ? [50, 97, 76, 20] : [50, 117.6, 60, 9.800], 'Wake up!');
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved) || show)) return null; var q = need(); return !q ? null : q.go === 'sq' ? [cS[0], cS[1] + 3] : q.go === 'turn' ? [cT[0] + R * 0.78, cT[1] - R * 0.1] : [cT[0] + middle(C, d.q)[0], cT[1] + middle(C, d.q)[1] + 2]; },
          miss: function () {
            var left = 0, i; bad = !full(); for (i = 0; i < n; i++) { var l = inRoom(i); if (!l.length || (l.length === 1 && l[0].k === 't')) left += 1; } mood = 'peek'; X.sk.after(1500, function () { if (!X.won()) { mood = 'sleep'; X.draw(); } }); fx.shake(st, 0.5); if (bad) X.sk.after(200, function () { K.sound('toot'); });
            X.say(!bad ? (d.tri ? 'Use both blocks, please!' : 'Triangles want to play too! Use both blocks.') : X.solo ? 'Squeak! Somebody moved in!' : left === 1 ? 'My baby moved in! Fill the hole.' : left + ' babies moved in! Fill the holes.'); X.later(5200, function () { X.say(X.askFor()); });
          },
          win: function () {
            var e = me(), b = { e: e, n: n, laid: JSON.parse(JSON.stringify(d.laid)) }; gone = true; bad = false; mood = 'wow'; legs = g.rows > 1 ? 6 : 9; sound('toot'); fx.punch(st, 50, 56); fx.boom(st, 'smoke', g.x0, FLOOR, { n: 8 }); fx.boom(st, 'smoke', g.x0 + g.cols * C, FLOOR, { n: 8 }); fx.note(st, 50, g.y0 - 8, CALL[e] || 'HELLO!', '#ffe27a'); X.say('No holes! Good morning' + (NAME[e] ? ', ' + NAME[e] : '') + '!');
            X.sk.after(700, function () { mood = 'happy'; fx.boom(st, 'confetti', 50, 60, { n: 40 }); M.zoo.push(b); hopTo(); });
          }
        };
        function hopTo() { X.draw(); X.sk.after(700, function () { party = true; fx.boom(st, 'smoke', 30, 90, { n: 16, size: 1.500 }); fx.boom(st, 'smoke', 70, 90, { n: 16, size: 1.500 }); X.draw(); }); if (X.index === X.total - 1 && !X.demo) { fx.finale(X); X.say('The whole zoo is awake!'); } }
      }
    });
  });
})();
