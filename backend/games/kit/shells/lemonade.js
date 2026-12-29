/* Sidekick game shell: lemonade. Lemonade Stand. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   The child stands at the counter. Thirsty animals wait, a cup in front of each one, and every cup takes the same number of lemons.
   A finger sweeps lemons out of the crate (rows of ten), for ALL the cups together. Pour! The jug walks down the row and fills cup after cup,
   and everybody tastes: just right is sweet, too few is water, too many is SOUR.
     order: [[3, 2]]                 3 cups, 2 lemons in each: sweep out 6.                                   trap: 5 (3 and 2 added)
     order: [[3, 2], [1, 4]]         3 cups with 2 lemons and 1 lemon treat with 4: sweep out 10.             trap: 6 (stops after the cups)
     order: [[3, 4]], paid: 20       the crate holds 20 lemons. The cups need 12. The goat gets the rest, 8.  trap: 12 (gives the goat the cups' lemons)
                                     (`have` says the same as `paid`)
   Teaching fades. teach 2 (round 1): the lemons hop straight into the cups, so a full row can be seen. teach 1: the cups show an empty ring for every lemon
   they take. After that only the number on the tag. After a miss the rings are back.
   Round keys: order (1 or 2 lines of [how many 1 to 8, lemons in each 1 to 9]), paid or have, trap, teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), place ('yard' or 'beach'), treats (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, PI = Math.PI;
  var INK = '#4a2f12', LEMON = '#ffd92e', DEEP = '#f0a81c', TOP = 66, spot = 'yard';
  var f2 = function (v) { return Math.round(v * 100) / 100; }, lim = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var NAMES = { '🍪': ['cookie', 'cookies'], '🧁': ['cupcake', 'cupcakes'], '🥐': ['croissant', 'croissants'], '🍦': ['ice cream', 'ice creams'], '🍬': ['candy', 'candies'], '🥧': ['pie', 'pies'] };
  var KIN = ['pigs', 'frogs', 'bears', 'bunnies', 'cats', 'ducks'], KINPIC = ['🐷', '🐸', '🐻', '🐰', '🐱', '🦆'];

  K.look('lemonade', { world: 'sky|none|0||bubble|5', host: '🧑‍🌾', fx: 'splash', art: function (p) {
    var t = p.top, H = p.T, wood = P.grad(['#f3cd97', '#e2ad6c', '#cf9250']), s = wood.def, i, sea = spot === 'beach';
    // what the seller sees over the counter
    if (sea) { s += P.water(0, t + 40, 100, 16, '#3fb4d8') + P.boat(24, t + 42, 0.8, '#ff7a59') + P.boat(70, t + 40.5, 0.45, '#8c6bd1') + D.path('M0 ' + (t + 55) + 'q25 -4 50 -1.500t50 -1.500v20h-100z', '#f8e2a8') + D.path('M4 ' + (t + 66) + 'q3 -20 1 -31', 'none', 'stroke="#a8703c" stroke-width="2.200"') + [-155, -120, -80, -45, -10].map(function (a) { return D.path('M5 ' + (t + 35) + 'q8 -7 15 1q-8 -2 -15 -1z', '#4fae5a', 'transform="rotate(' + a + ' 5 ' + (t + 35) + ')"'); }).join(''); }
    else { s += p.hill(t + 46, 9, '#a6dd8c', 0.6, t + 70) + P.house(82, t + 45, 0.85, '#fff0d2', '#ef7f5a') + P.tree(10, t + 50, 1.25, '#6cbf57') + [[5, 34], [12, 31], [14, 38], [7, 40]].map(function (q) { return D.oval(q[0], t + q[1], 1.3, 1.6, LEMON); }).join('') + p.hill(t + 52, 4, '#86cc6e', 2.4, t + 70); for (i = 0; i < 17; i++) s += D.path('M' + f2(i * 6.2 - 1) + ' ' + (t + 66) + 'v-13l1.700 -2 1.700 2v13z', '#ffffff', 'opacity=".95"'); s += D.rect(0, t + 55.5, 100, 1.5, '#ffffff') + D.rect(0, t + 61, 100, 1.5, '#ffffff'); }
    // the counter, with a checked cloth
    s += D.rect(0, t + TOP, 100, H, wood.url) + D.rect(0, t + TOP, 100, 1.2, '#ffe9c4'); for (i = 1; i < 6; i++) s += D.line(0, t + TOP + i * 10.5, 100, t + TOP + i * 10.5, 'rgba(120,70,20,.16)', 0.4);
    // the posts, and the awning over everything
    [0, 97.4].forEach(function (x) { s += D.rect(x, t + 20, 2.6, 47, '#fffaf0') + D.rect(x + (x ? 0 : 1.9), t + 20, 0.7, 47, 'rgba(90,50,10,.18)'); });
    for (i = 0; i < 10; i++) { var c = i % 2 ? '#fffdf2' : sea ? '#5fc6d6' : '#ffd23f'; s += D.rect(i * 10, 0, 10.05, t + 23.4, c) + D.path('M' + i * 10 + ' ' + (t + 23.2) + 'h10.050v1.600a5.020 4 0 0 1 -10.050 0z', c); }
    s += '<rect x="0" y="' + (t + 14) + '" width="100" height="9.600" fill="rgba(90,50,10,.07)"/>' + D.rect(0, t + 23, 100, 0.5, 'rgba(90,50,10,.12)');
    return s;
  } });

  var lemonOf = function (u) { return function (x, y, s, rot, look) { return '<g transform="translate(' + f2(x) + ' ' + f2(y) + ') rotate(' + (rot || 0) + ') scale(' + f2(s || 1) + ')"><path d="M-4.700 0q.8 -.5 1.300 -1.300Q-2 -3 0 -3t3.400 1.700q.5 .8 1.300 1.300 -.8 .5 -1.300 1.300Q2 3 0 3t-3.400 -1.700q-.5 -.8 -1.300 -1.300z" fill="' + u + '" stroke="#d98f12" stroke-width=".35"/><ellipse cx="-1" cy="-1.600" rx="1.400" ry=".55" fill="#ffffff" opacity=".8"/>' + (look ? '<circle cx="-1.100" cy=".1" r=".42" fill="' + INK + '"/><circle cx="1.100" cy=".1" r=".42" fill="' + INK + '"/>' + (look === 'wow' ? '<circle cx="0" cy="1.350" r=".5" fill="' + INK + '"/>' : '<path d="M-.7 1q.7 .8 1.400 0" fill="none" stroke="' + INK + '" stroke-width=".35" stroke-linecap="round"/>') : '') + '</g>'; }; };
  var slice = function (x, y, r, on) { return on ? D.circ(x, y, r, DEEP) + D.circ(x, y, r * 0.82, '#fff6bf') + D.circ(x, y, r * 0.68, LEMON) + D.path('M' + f2(x - r * 0.62) + ' ' + f2(y) + 'h' + f2(r * 1.24) + 'M' + f2(x) + ' ' + f2(y - r * 0.62) + 'v' + f2(r * 1.24), 'none', 'stroke="#fff6bf" stroke-width="' + f2(r * 0.18) + '"') : D.circ(x, y, r * 0.86, 'rgba(255,255,255,.75)', 'stroke="#c98a2c" stroke-width=".35" stroke-dasharray=".7 .5"'); };

  // ---- the guests. A head of about 13 wide, its middle at (x, y). mood: wait, sip, sweet, water, sour, none, chew
  var LOOK = { pigs: ['#ffb3c1', '#f58ba0'], frogs: ['#8bd06a', '#5faa48'], bears: ['#c98f5a', '#9c6534'], bunnies: ['#f4ece4', '#ffb9c6'], cats: ['#f6b26b', '#d98a3c'], ducks: ['#ffe066', '#f0b429'], goat: ['#fbf7ef', '#cdbfa8'] }, SHIRT = ['#4d9de0', '#ff7a59', '#8c6bd1', '#2fae8f', '#e4572e', '#f2a900', '#3b7dd8', '#d1579b'];
  var head = function (kin, x, y, s, mood, i, look) {
    var c = LOOK[kin], g = P.grad([P.light(c[0], 0.35), c[0], P.dark(c[0], 0.14)], 'ball'), o = '', sour = mood === 'sour', ey = kin === 'frogs' ? -4.6 : -0.8, dx = kin === 'frogs' ? 3.2 : 2.4, my = kin === 'pigs' || kin === 'bears' || kin === 'cats' || kin === 'goat' ? 3.9 : 2.8, L = look || 0;
    if (kin === 'pigs') o += D.poly([[-5.6, -3], [-6, -8], [-1.6, -5.6]], c[1], 'stroke="' + c[1] + '" stroke-width=".8"') + D.poly([[5.6, -3], [6, -8], [1.6, -5.6]], c[1], 'stroke="' + c[1] + '" stroke-width=".8"');
    if (kin === 'cats') o += D.poly([[-5.8, -2], [-5.6, -8.6], [-1, -5.4]], c[0]) + D.poly([[5.8, -2], [5.6, -8.6], [1, -5.4]], c[0]) + D.poly([[-4.8, -4], [-4.7, -7], [-2.4, -5.4]], '#ffc3b5') + D.poly([[4.8, -4], [4.7, -7], [2.4, -5.4]], '#ffc3b5');
    if (kin === 'bears') o += D.circ(-4.8, -4.8, 2.4, c[1]) + D.circ(4.8, -4.8, 2.4, c[1]) + D.circ(-4.8, -4.8, 1.2, '#f0c79a') + D.circ(4.8, -4.8, 1.2, '#f0c79a');
    if (kin === 'bunnies') o += D.oval(-2.6, -9, 1.7, 5, c[0], 'transform="rotate(-9 -2.6 -5)"') + D.oval(2.6, -9, 1.7, 5, c[0], 'transform="rotate(' + (i % 2 ? 9 : 26) + ' 2.6 -5)"') + D.oval(-2.6, -9, 0.8, 3.6, c[1], 'transform="rotate(-9 -2.6 -5)"') + D.oval(2.6, -9, 0.8, 3.6, c[1], 'transform="rotate(' + (i % 2 ? 9 : 26) + ' 2.6 -5)"');
    if (kin === 'frogs') o += D.circ(-3.2, -4.6, 2.6, c[0]) + D.circ(3.2, -4.6, 2.6, c[0]);
    if (kin === 'ducks') o += D.path('M-1.500 -5.500q-.6 -3 1.200 -3.600 -.3 1.500 .8 1.500 1.400 -.6 1.500 .4 -.4 1.800 -1.500 2z', c[1]);
    if (kin === 'goat') o += D.path('M-3 -5q-3.500 -3 -2.600 -7 2 3.600 5 5z', '#b59a78') + D.path('M3 -5q3.500 -3 2.600 -7 -2 3.600 -5 5z', '#b59a78') + D.path('M-5.800 -3.400q-4.600 -.4 -5 2.200 3 1.400 5.400 .2z', c[0], 'stroke="' + c[1] + '" stroke-width=".4"') + D.path('M5.800 -3.400q4.600 -.4 5 2.200 -3 1.400 -5.400 .2z', c[0], 'stroke="' + c[1] + '" stroke-width=".4"') + D.path('M-1.800 6h3.600q0 4.600 -2 5.200 -1.600 -.8 -1.600 -5.200z', c[1]);
    o += D.oval(0, 0.4, 6.6, 6.2, g.url); if (kin === 'cats') o += D.path('M0 -5.600v2.400M-1.700 -5.300l.3 2M1.700 -5.300l-.3 2', 'none', 'stroke="' + c[1] + '" stroke-width=".7"');
    if (sour) o += D.oval(0, 0.4, 6.6, 6.2, '#e9ff5a', 'opacity=".45"');
    if (kin === 'pigs') o += D.oval(0, 1.7, 2.5, 1.7, c[1]) + D.circ(-0.8, 1.7, 0.42, '#b9566c') + D.circ(0.8, 1.7, 0.42, '#b9566c'); if (kin === 'bears' || kin === 'cats' || kin === 'goat') o += D.oval(0, 3, 3.1, 2.4, '#fff3df') + D.oval(0, 1.6, 0.9, 0.6, INK);
    // eyes
    [-dx, dx].forEach(function (q) { var a = q < 0 ? 1 : -1; o += (kin === 'frogs' ? D.circ(q, ey, 1.7, '#ffffff') : '') + (sour ? D.path('M' + f2(q - a * 1.2) + ' ' + f2(ey - 1.1) + 'l' + a * 2.2 + ' 1.100l' + -a * 2.2 + ' 1.100', 'none', 'stroke="' + INK + '" stroke-width=".8"') : mood === 'sweet' ? D.path('M' + f2(q - 1.3) + ' ' + f2(ey + 0.4) + 'q1.300 -1.900 2.600 0', 'none', 'stroke="' + INK + '" stroke-width=".8"') : mood === 'sip' ? D.path('M' + f2(q - 1.2) + ' ' + f2(ey) + 'h2.400', 'none', 'stroke="' + INK + '" stroke-width=".7"') : D.circ(q + L * 0.5, ey, 1.05, INK) + D.circ(q + L * 0.5 + 0.3, ey - 0.35, 0.35, '#ffffff')); });
    if (mood === 'water' || mood === 'none') o += D.path('M-3.800 ' + (ey - 1.5) + 'l2.200 -.9M3.800 ' + (ey - 1.5) + 'l-2.200 -.9', 'none', 'stroke="' + INK + '" stroke-width=".55"');
    // the mouth says how it tastes
    if (kin === 'ducks') o += mood === 'sweet' ? D.path('M-2.800 1.600h5.600q-.4 3.800 -2.800 3.800t-2.800 -3.800z', '#ff9f43') + D.path('M-1.900 2.500h3.800q-.4 1.900 -1.900 1.900t-1.900 -1.900z', '#b3432f') : sour ? D.circ(0, 2.6, 1.1, '#ff9f43') : D.oval(0, 2.4, 2.8, 1.3, '#ff9f43') + D.line(-2.2, 2.4, 2.2, 2.4, '#c96f1d', 0.4);
    else o += sour ? D.circ(0, my, 0.95, '#a8402f') + D.path('M-1.900 ' + (my - 0.9) + 'l.9 .5M1.900 ' + (my - 0.9) + 'l-.9 .5M-1.900 ' + (my + 0.9) + 'l.9 -.5M1.900 ' + (my + 0.9) + 'l-.9 -.5', 'none', 'stroke="' + INK + '" stroke-width=".4"') : mood === 'sweet' ? D.path('M-2.300 ' + (my - 0.7) + 'h4.600q-.3 2.900 -2.300 2.900t-2.300 -2.900z', '#a8402f') : mood === 'water' ? D.path('M-2 ' + (my + 0.2) + 'q1 -1 2 0t2 0', 'none', 'stroke="' + INK + '" stroke-width=".6"') + D.path('M-.2 ' + (my + 0.2) + 'h2v1.500q-1 1.300 -2 0z', '#ff8d8a') : mood === 'none' ? D.path('M-1.700 ' + (my + 1) + 'q1.700 -1.600 3.400 0', 'none', 'stroke="' + INK + '" stroke-width=".6"') : mood === 'chew' ? D.oval(0, my, 1.9, 1.2, '#a8402f') : mood === 'sip' ? D.circ(0, my, 0.7, '#a8402f') : D.path('M-1.600 ' + my + 'q1.600 1.500 3.200 0', 'none', 'stroke="' + INK + '" stroke-width=".6"');
    if (mood !== 'water') o += D.oval(-4.6, 2, 1, 0.65, '#ff8fa0', 'opacity=".5"') + D.oval(4.6, 2, 1, 0.65, '#ff8fa0', 'opacity=".5"');
    if (sour) o += D.path('M-8 -4.500l-2 -1M-8.400 -1.500h-2.200M8 -4.500l2 -1M8.400 -1.500h2.200', 'none', 'stroke="' + DEEP + '" stroke-width=".8"');
    var shirt = SHIRT[(i * 3 + 1) % SHIRT.length], body = kin === 'goat' ? '' : D.path('M-6.500 22q-.4 -15 6.500 -15t6.500 15z', shirt) + D.path('M-1.600 7.400q1.600 1.700 3.200 0', 'none', 'stroke="#ffffff" stroke-width=".8" opacity=".7"');
    return '<g transform="translate(' + f2(x) + ' ' + f2(y) + ') scale(' + f2(s) + ')">' + g.def + body + '<g transform="scale(' + (sour ? '.86 1.100' : '1 1') + ')">' + o + '</g></g>';
  };
  // a glass (or a little pot under a treat) that takes p lemons and has n in it. rings: show an empty ring for every lemon it takes
  var cup = function (x, w, q, n, rings) {
    var h = q.treat ? 7.6 : 13.6, y = TOP + 1.4, t = y - h, cols = q.p <= 3 ? 1 : q.p <= 6 ? 2 : 3, rows = Math.ceil(q.p / cols), r = Math.min(1.9, (w - 1.8) / cols / 2.15, (h - 1.6) / rows / 2.1), i, s = D.oval(x, y + 0.2, w * 0.56, 0.9, 'rgba(70,35,5,.25)'), lv = Math.min(1, n / q.p) * (h - 1.6), id = 'lm' + (cup.n = (cup.n || 0) + 1);
    if (q.treat) s += D.pic(q.treat, x, t - 3.2, Math.min(8.4, w * 1.05));
    s += '<clipPath id="' + id + '"><path d="M' + f2(x - w / 2) + ' ' + f2(t) + 'h' + f2(w) + 'l-.8 ' + f2(h) + 'h' + f2(1.6 - w) + 'z"/></clipPath>' + D.path('M' + f2(x - w / 2) + ' ' + f2(t) + 'h' + f2(w) + 'l-.8 ' + f2(h) + 'h' + f2(1.6 - w) + 'z', q.treat ? '#ffe3ea' : 'rgba(235,250,255,.8)') + (n ? '<g clip-path="url(#' + id + ')">' + D.rect(x - w / 2, y - 0.6 - lv, w, lv + 1, '#ffef8a') + D.rect(x - w / 2, y - 0.6 - lv, w, 0.7, '#fffbd6') + '</g>' : '');
    for (i = 0; i < q.p; i++) if (i < n || rings) { var row = Math.floor(i / cols), inRow = Math.min(cols, q.p - row * cols); s += slice(x + (i % cols - (inRow - 1) / 2) * r * 2.15, y - 1 - r - row * r * 2.1, r, i < n); }
    s += D.path('M' + f2(x - w / 2) + ' ' + f2(t) + 'h' + f2(w) + 'l-.8 ' + f2(h) + 'h' + f2(1.6 - w) + 'z', 'none', 'stroke="' + (q.treat ? '#e58aa2' : '#8fb9c9') + '" stroke-width=".55"') + D.line(x - w / 2 + 1, t + 1.6, x - w / 2 + 1.4, t + h - 2, '#ffffff', 0.6, 'opacity=".85"');
    if (n > q.p) s += D.path('M' + f2(x - w / 2 - 0.4) + ' ' + f2(t - 0.4) + 'q' + f2(w / 2) + ' -4 ' + f2(w + 0.8) + ' 0v5q-1 1.500 -1.800 0v-3h' + f2(1.8 - w) + 'v6q-1 1.500 -1.600 0z', '#ffef8a', 'stroke="' + DEEP + '" stroke-width=".4"');
    return s;
  };
  var jug = function (x, y, s, k, t, tilt) {   // stands on (x, y), 17 wide, 21 tall
    var id = 'lj' + (jug.n = (jug.n || 0) + 1), h = Math.max(0, Math.min(1, k)) * 17, glass = 'M-7 -20.500h12.500l1 2.500 -.8 1.500q1.600 8 1.200 15 -.1 1.500 -1.600 1.500h-11q-1.500 0 -1.600 -1.500 -.4 -8 1 -15z';
    return '<g transform="translate(' + f2(x) + ' ' + f2(y) + ') rotate(' + f2(tilt || 0) + ' 0 -11) scale(' + s + ')">' + D.oval(-0.5, 0.2, tilt ? 0 : 8, 1, 'rgba(70,35,5,.25)') + D.path('M6.200 -16q6.500 0 5.600 6.500 -.8 5 -5.400 5', 'none', 'stroke="#9cc7d6" stroke-width="1.800"') + '<clipPath id="' + id + '"><path d="' + glass + '"/></clipPath>' + D.path(glass, 'rgba(235,250,255,.82)') + (h ? '<g clip-path="url(#' + id + ')">' + D.rect(-10, -1 - h, 20, h + 2, '#ffe96b') + D.rect(-10, -1 - h, 20, 0.9, '#fffbd6') + '</g>' + (h > 5 ? slice(-3.4, -h + 1.2, 1.9, true) : '') : '') + D.path(glass, 'none', 'stroke="#8fb9c9" stroke-width=".7"') + D.line(-5.6, -17, -6.2, -5, '#ffffff', 0.9, 'opacity=".9"') + (t == null ? '' : D.rect(-5.4, -11.6, 10.4, 7.4, '#fffdf4', 1.6, 'stroke="' + INK + '" stroke-width=".45"') + K.txt(-0.2, -6, t, 5.6, INK)) + '</g>';
  };
  var roll = function (X, ms, step, done) { if (fx.calm) { step(1); if (done) done(); return; } var t0 = null, tick = function (t) { if (!X.stage.el.isConnected) return; if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / ms); if (step(k) === false) return; if (k < 1) window.requestAnimationFrame(tick); else if (done) done(); }; window.requestAnimationFrame(tick); };

  S.shell.add('lemonade', function (spec) {
    spot = spec.place === 'beach' ? 'beach' : 'yard';
    var int = function (v) { return typeof v === 'number' && v % 1 === 0; }, two = (Array.isArray(spec.rounds) ? spec.rounds : []).some(function (o) { return (o.alt || [o]).some(function (q) { return Array.isArray(q.order) && q.order.length > 1; }); }), fold = !two && !spec.treats;
    var treat = function (G, n) { var q = NAMES[G.PICKS[G.memo.kind]] || ['treat', 'treats']; return q[n === 1 ? 0 : 1]; }, by = function (p, n) { for (var l = [], i = 1; i <= n; i++) l.push(i * p); return l.join(', '); }, lem = function (n) { return n + (n === 1 ? ' lemon' : ' lemons'); };
    return K.build('lemonade', spec, {
      picks: fold ? KINPIC : ['🍪', '🧁', '🥐', '🍦', '🍬', '🥧'], pickKey: 'treats', pickLabel: fold ? 'These guests come first' : 'Sell this treat too', lines: [fold ? 'Who is thirsty first?' : 'Pick a treat to sell too!', 'Squeeze the lemon! Tap 3 times.'], intro: fold ? 'Pick your first guests. Squeeze a lemon!' : 'Pick a treat to sell. Squeeze a lemon!',
      host: '🧑‍🌾', hostLabel: 'The neighbor', emoji: '🍋', done: 'Sold out! What a day.', last: 'Last order, all by yourself!', askSize: 4.2, cheerAt: [50, 31], star: function () { return '🍋'; },
      like: function (r) { return r.kind; },
      read: function (o, name) {
        var l = o.order, have = o.have == null ? o.paid : o.have;
        if (!Array.isArray(l) || l.length < 1 || l.length > 2 || !l.every(function (q) { return Array.isArray(q) && int(q[0]) && q[0] >= 1 && q[0] <= 8 && int(q[1]) && q[1] >= 1 && q[1] <= 9; })) fail('lemonade', name + ' needs `order`: 1 or 2 lines of [how many (1 to 8), lemons in each (1 to 9)]');
        var total = l.reduce(function (a, q) { return a + q[0] * q[1]; }, 0), ans = have != null ? have - total : total;
        if ((have != null && (!int(have) || have <= total)) || ans > 99 || !int(o.trap) || o.trap < 1 || o.trap > 99 || o.trap === ans || (have != null && (o.trap > have || have > 99))) fail('lemonade', name + ' needs an answer up to 99 (with `paid` more than the order takes) and a `trap` that is not the answer');
        return { order: l, total: total, have: have == null ? 0 : have, ans: ans, trap: o.trap, kind: have != null ? 'left' : l.length > 1 ? 'two' : 'one' };
      },
      data: function () { return { n: 0 }; },
      say: function (G) { return G.r.kind === 'left' ? 'Give the goat the lemons the cups do not need.' : G.r.kind === 'two' ? 'Sweep out lemons for the whole order. Then pour!' : 'Sweep out lemons for all the cups. Then pour!'; },
      ask: function (G) {
        var r = G.r, a = r.order[0], b = r.order[1], cups = a[0] === 1 ? '1 cup takes ' + lem(a[1]) : a[0] + ' cups take ' + lem(a[1]) + ' each', more = b ? (b[0] === 1 ? ' The ' + treat(G, 1) + ' takes ' + b[1] + '.' : ' The ' + b[0] + ' ' + treat(G, 2) + ' take ' + b[1] + ' each.') : '';
        return r.have ? 'We have ' + lem(r.have) + '. ' + cups.replace(' lemons', '') + '.' + more + ' The goat gets the rest!' : b ? cups + '.' + more : cups + '. How many in all?';
      },
      action: 'Pour!',
      win: function (G) { var r = G.r, l = r.order.map(function (q) { return q[0] + ' × ' + q[1]; }).join(' + '); return r.have ? 'The cups take ' + l + ' = ' + r.total + '. ' + r.have + ' − ' + r.total + ' = ' + r.ans + ' for the goat.' : l + ' = ' + r.total + ' lemons.'; },
      why: function (G) { var r = G.r; return r.have ? 'First find what the cups need. The goat gets what is left.' : r.order.length > 1 ? 'The order has two parts. Get lemons for both.' : 'Every cup takes ' + r.order[0][1] + '. Count that once for every cup.'; },
      how: function (G) {
        var r = G.r, a = r.order[0], b = r.order[1]; if (r.have) return ['The cups need ' + r.total + ' of the lemons.', { at: 1, say: 'The rest go to the goat. It loves sour!' }]; var e = plan(r, cupsOf(r)).ends, z = e[e.length - 1];
        return ['Every cup takes ' + lem(a[1]) + '. Sweep them out!', { at: e[0], say: 'One cup is full. Go on!' }, { at: z, say: b ? 'The ' + treat(G, b[0]) + ' too! ' + r.total + ' in all.' : a[0] + ' cups with ' + a[1] + '. That is ' + r.total + '.' }];
      },
      lesson: function (G) {
        var r = G.r, a = r.order[0], b = r.order[1], c = a[0] * a[1], e = plan(r, cupsOf(r)).ends, z = e[e.length - 1];
        if (r.have) return ['Job one: what do the cups need? ' + r.order.map(function (q) { return q[0] + ' × ' + q[1]; }).join(' + ') + ' = ' + r.total + '.', { at: 0, say: 'Job two: ' + r.have + ' take away ' + r.total + ' is ' + r.ans + '.' }, { at: 9, say: r.ans + ' for the goat. The cups keep their ' + r.total + '!' }];
        if (b) return ['Two jobs! First the ' + a[0] + ' cups: ' + a[0] + ' × ' + a[1] + ' = ' + c + '.', { at: e[a[0] - 1], say: 'Not done yet! The ' + treat(G, b[0]) + ': ' + b[0] + ' × ' + b[1] + ' = ' + b[0] * b[1] + '.' }, { at: z, say: 'Now all together: ' + c + ' + ' + b[0] * b[1] + ' = ' + r.total + ' lemons.' }];
        return ['Every one of the ' + a[0] + ' cups takes ' + a[1] + '. Not just one!', { at: e[0], say: 'One cup is full. Count by ' + a[1] + ' for the next ones!' }, { at: z, say: by(a[1], a[0]) + '. That is ' + a[0] + ' × ' + a[1] + '.' }];
      },
      // one sweep of the finger for every cup (two when it goes round the corner into the next row), then on to the next cup
      steps: function (G, slip) { var r = G.r; return plan(r, slip || r.have ? [slip ? r.trap : r.ans] : cupsOf(r)).list; },
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; }, ready: function (r, d) { return d.n > 0; },
      scene: function (X) { return scene(X, { fold: fold, by: by, lem: lem, treat: treat }); }
    });
  });
  // the crate: rows of ten. More than 40 lemons: a row of sacks of ten, and then two rows of loose ones
  var cupsOf = function (r) { var l = []; r.order.forEach(function (q) { for (var i = 0; i < q[0]; i++) l.push(q[1]); }); return l; };
  var roomOf = function (r) { return r.have || Math.max(20, Math.ceil((Math.max(r.ans, r.trap) + 3) / 10) * 10); }, bagsOf = function (r) { var c = roomOf(r); return c > 40 ? Math.floor((c - 11) / 10) : 0; };
  var crateOf = function (r) {
    var cap = roomOf(r), bags = bagsOf(r), rows = Math.ceil((cap - bags * 10) / 10) + (bags ? 1 : 0), rh = Math.min(11, 29 / rows), y0 = 91.5 - rows * rh / 2, l = [], i;
    for (i = 0; i < bags; i++) l.push({ v: 10, x: 50 + (i - (bags - 1) / 2) * Math.min(13, 92 / bags), y: y0 + rh / 2, row: 0, out: false });
    for (i = 0; i < cap - bags * 10; i++) l.push({ v: 1, x: 6.3 + 9.71 * (i % 10), y: y0 + rh * (Math.floor(i / 10) + 0.5 + (bags ? 1 : 0)), row: Math.floor(i / 10) + 1, out: false, turn: [-14, 8, -4, 16, -9, 3, 12][(i * 5 + Math.floor(i / 10)) % 7] });
    return { cap: cap, bags: bags, rows: rows, rh: rh, y0: y0, all: l };
  };
  // the sweeps that take out these groups, one group after the other. ends[k]: how many sweeps until group k is out
  var plan = function (r, groups) {
    var C = crateOf(r), n = C.bags, at = 0, list = [], ends = [], v = groups.reduce(function (a, b) { return a + b; }, 0);
    if (n) { var q = Math.min(n, Math.floor(v / 10)); if (q) list.push({ drag: 'sack', toXY: [C.all[q - 1].x, C.all[q - 1].y] }); v -= q * 10; groups = v ? [v] : []; ends = cupsOf(r).map(function () { return list.length; }); }
    groups.forEach(function (g) { while (g > 0) { var k = Math.min(g, 10 - at % 10), e = C.all[n + at + k - 1]; if (!e) break; list.push({ drag: 'lemon', toXY: [e.x, e.y] }); at += k; g -= k; } if (!n) ends.push(list.length); });
    return { list: list, ends: ends };
  };

  var scene = function (X, U) {
    var r = X.r, st = X.stage, d = X.d, memo = X.memo, left = r.kind === 'left', live = X.teach >= 2 && !left, kin = KIN[U.fold ? (memo.kind + X.index) % 6 : (X.index + 1) % 6], act = null, ids = 0, taps = 0, squish = 0, wow = -1, box = crateOf(r), bags = box.bags, cap = box.cap, rows = box.rows, rh = box.rh, cy0 = box.y0, all1 = box.all, i; memo.party = memo.party || [];
    var V = K.view(X, 0, 25, 100, 53, 3, true), C = K.view(X, 0, 72, 100, 38, 4), rings = function () { return X.teach >= 1 || X.help || X.won() || !!act; };
    X.play({ html: '<div style="width:100%;height:100%"></div>', w: 60, h: 46, x: 50, y: 84, label: 'The lemon', hand: [58, 90], onTap: function (n) { taps = n; fx.boom(st, 'splash', 50, 78, { n: 14 + n * 8, colors: ['#ffe45c', '#fff6bf', '#ffd23f'] }); sound('chop'); roll(X, 360, function (k) { squish = Math.sin(k * PI); if (X.step() === 1) X.draw(); }); } });

    // ---- who stands where
    var items = []; r.order.forEach(function (q, row) { for (i = 0; i < q[0]; i++) items.push({ p: q[1], row: row, treat: row ? X.pick() : '' }); });
    var N = items.length, x0 = live ? 4 : 23, wide = 96.5 - x0, slot = Math.min(16.5, wide / (N + (r.order.length > 1 ? 0.35 : 0))), all = slot * (N + (r.order.length > 1 ? 0.35 : 0)), sc = Math.min(1.12, slot / 13.6), cw = Math.min(11.5, slot * 0.74);
    items.forEach(function (q, k) { q.x = x0 + (wide - all) / 2 + slot * (k + 0.5 + (q.row ? 0.35 : 0)); });
    // how n lemons run into the cups: each takes what it needs, the last one gets what is too much
    var share = function (n) { var out = items.map(function (q) { var g = Math.min(q.p, n); n -= g; return g; }); if (n > 0) out[N - 1] += n; return out; };

    // ---- the crate: rows of ten lemons, all of them real
    var goal = function (q) { if (left) return [11, 56]; if (!live) return [11, 47]; var f = share(d.n), k; for (k = 0; k < N; k++) if (f[k] < items[k].p) return [items[k].x, 58]; return [items[N - 1].x, 54]; };
    var stop = function () { ids += 1; act = null; };
    var toss = function (q) {   // a lemon hops out of the crate, or back into it
      if (act) stop(); q.out = !q.out; d.moved = true; if (q.out) { var to = goal(q); if (!X.demo || !fx.calm) fx.fly(st, '🍋', [q.x, q.y], to, { size: q.v > 1 ? 9 : 6, ms: 380, high: 14 }); d.n += q.v; sound('pop'); if (live) { var f = share(d.n), k = f.reduce(function (a, v, z) { return v >= items[z].p ? z : a; }, -1); if (k >= 0 && d.n <= r.total && f[k] === items[k].p && (k === N - 1 || !f[k + 1])) { sound('ding'); fx.note(st, items[k].x, 50, String(d.n), '#ffffff'); } } } else { d.n -= q.v; sound('tick'); }
    };
    var nextOf = function (v, outs) { var l = all1.filter(function (q) { return q.v === v && q.out === !!outs; }); return outs ? l[l.length - 1] : l[0]; };
    // a see-through handle sits on the next lemon: for the keyboard, for the robot, and for the hand that shows how
    var hand = function (id, v, label) {
      var sp = X.g(st.sprite({ id: id, html: '<div class="lk-hot"></div>', w: 9.6, h: 9.6, x: 50, y: 90, z: 5, drag: 'free', label: label })), go = false;
      sp.el.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && !st.locked && X.started() && !X.won()) { var q = nextOf(v); if (q) { toss(q); X.wave += 1; X.say(X.askFor()); st._pick(null); X.draw(); st.changed(); } } });
      sp.el.addEventListener('pointerdown', function (e) { if (st.locked || !X.started() || X.won()) return; var q = st.toUnits(e.clientX, e.clientY); go = true; begin([q.x, q.y]); sweep(q.x, q.y); });
      sp.el.addEventListener('pointermove', function (e) { if (go) { var q = st.toUnits(e.clientX, e.clientY); sweep(q.x, q.y); } }); ['pointerup', 'pointercancel'].forEach(function (t) { sp.el.addEventListener(t, function () { go = false; }); }); return sp;
    };
    var one = hand('lemon', 1, 'Take a lemon out of the crate'), bag = bags ? hand('sack', 10, 'Take a sack of ten lemons') : null; st.on('change', function () { if (X.started()) seat(); });
    var seat = function () { [[one, 1], [bag, 10]].forEach(function (a) { var q = a[0] && nextOf(a[1]); if (q && (a[0].x !== q.x || a[0].y !== q.y)) { a[0].moveTo(q.x, q.y, { jump: true }); a[0].setHome(q.x, q.y); } }); };
    var back = K.hot(X, 'back', 94, 113.6, 9.6, 9.6, 'Put one lemon back', function () { var q = nextOf(1, true) || nextOf(10, true); if (!q) { sound('no'); return; } toss(q); });
    back.set({ html: '<div class="lk-key" style="font-size:5cqw;border-radius:50%"><span>↩</span></div>', w: 10.5, h: 10.5 });
    // the finger sweeps over the crate: every lemon it touches hops out. Start on an empty place, and they go back in
    var was = null, mode = true, seen = null, cell = function (x, y) { var best = null, e = 1e9; all1.forEach(function (q) { var a = Math.abs(q.x - x) / (q.v > 1 ? 6.5 : 4.86), b = Math.abs(q.y - y) / (rh / 2), m = Math.max(a, b); if (m < e) { e = m; best = q; } }); return e <= 1.04 ? best : null; };
    var hit = false, touchOne = function (x, y) { var q = cell(x, y); if (!q || q === seen) return; seen = q; if (q.out === mode) return; toss(q); hit = true; };
    var begin = function (p) { var q = cell(p[0], p[1]); mode = q ? !q.out : true; was = null; seen = null; };
    var sweep = function (x, y) { hit = false; var a = was || [x, y], n = Math.max(1, Math.ceil(Math.max(Math.abs(x - a[0]), Math.abs(y - a[1])) / 2.5)), k; for (k = 1; k <= n; k++) touchOne(a[0] + (x - a[0]) * k / n, a[1] + (y - a[1]) * k / n); was = [x, y]; if (hit) { X.wave += 1; X.say(X.askFor()); X.draw(); st.changed(); } };
    K.touch(st, { x: 0, y: cy0 - 1, w: 100, h: rows * rh + 2, z: 12, on: function () { return X.started() && !X.won(); }, start: begin, value: function () { return -1; }, want: function (x, y) { sweep(x, y); return null; }, set: function () {} });

    // ---- pour, then taste. Everything the child sees comes from what they swept out
    var play = function (end) {
      var id = (ids += 1), n = left ? r.have - d.n : d.n, f = share(n), t = 0, at = function (ms, fn) { t += ms; X.sk.after(t, function () { if (id !== ids || !act) return; fn(); X.draw(); }); };
      act = { fill: live ? f.slice() : items.map(function () { return 0; }), mood: items.map(function () { return 'wait'; }), jug: live ? null : { x: 11, y: 71, n: n }, pour: -1, hop: 0 };
      if (left) { all1.forEach(function (q) { if (!q.out) fx.fly(st, '🍋', [q.x, q.y], [11, 60], { size: 5, ms: 420 }); }); act.gone = true; at(500, function () {}); }
      if (!live) f.forEach(function (g, k) { if (!g) return; at(k ? 120 : 200, function () { act.pour = k; act.jug.x = items[k].x + 3; act.jug.y = 53; sound('air'); }); var tick = Math.min(75, 420 / g); for (var z = 1; z <= g; z++) (function (z) { at(tick, function () { act.fill[k] = z; act.jug.n -= 1; if (z % 2) sound('tick'); }); })(z); });
      if (!live) at(220, function () { act.pour = -1; act.jug.x = 11; act.jug.y = 71; });
      items.forEach(function (q, k) { at(k ? Math.min(200, 900 / N) : 260, function () { act.mood[k] = 'sip'; }); });
      at(380, function () { act.mood = f.map(function (g, k) { return g === items[k].p ? 'sweet' : g > items[k].p ? 'sour' : g ? 'water' : 'none'; }); end(f); });
    };
    var row = function () {
      var s = '', f = act ? act.fill : live ? share(d.n) : items.map(function () { return 0; }), won = X.won();
      // everybody who had a cup stays for the party
      memo.party.slice(-6).forEach(function (q, k) { var gx = 8 + k * 14 + (k % 2) * 3; s += '<g class="k-bob" style="animation-delay:-' + k * 0.4 + 's">' + head(q, gx, 34.5, 0.42, 'sweet', k) + head(q, gx + 5.6, 35, 0.42, 'sweet', k + 1) + '</g>'; });
      items.forEach(function (q, k) { var m = act ? act.mood[k] : 'wait', hop = act && act.hop && m === 'sweet' ? Math.abs(Math.sin(act.hop * PI * 3 + k * 0.7)) * 3 : 0; var z = act && act.zap && m === 'sour' ? act.zap : 0; s += head(kin, q.x + (z ? Math.sin(z * 60) * 1.1 * (1 - z) : 0), 45.5 - hop + (k % 2) * 0.8 - (z ? Math.sin(Math.min(1, z * 1.6) * PI) * 7 : 0), sc * (m === 'sour' ? 1.2 : 0.98), m, k, act ? act.zap && m === 'sweet' ? 1 : 0 : left ? -1 : live ? 0 : -1); });
      s += D.rect(0, TOP, 100, 13, '#e8b877') + D.rect(0, TOP, 100, 1.1, '#ffe9c4');
      items.forEach(function (q, k) { s += cup(q.x, cw, q, f[k], rings()); var tw = Math.min(10.4, slot - 0.8), big = tw > 8; s += D.rect(q.x - tw / 2, TOP + 2.6, tw, 6.2, '#fffdf4', 1.2, 'stroke="' + (q.row ? '#e58aa2' : DEEP) + '" stroke-width=".55"') + K.txt(f2(q.x - (big ? 1.9 : 0)), TOP + 7.3, q.p, 4.8, INK) + (big ? slice(q.x + 2.1, TOP + 5.7, 1.7, true) : ''); });
      if (left && act && act.gone) { var full = d.n > r.ans, tell = act.mood.some(function (m) { return m !== 'wait' && m !== 'sip'; }); s += head('goat', 11.5, 45, 1.15, !tell ? 'chew' : full ? 'sip' : d.n < r.ans ? 'none' : 'sweet', 0, 0); if (tell && full) s += D.rect(17, 30.5, 17, 6.4, '#ffffff', 3.2, 'stroke="' + INK + '" stroke-width=".4"') + D.poly([[19, 36.4], [22, 36.4], [17.6, 39.6]], '#ffffff') + K.txt(25.5, 35.1, 'Burp!', 4, INK); }
      if (act && act.jug && act.pour >= 0) { var q = items[act.pour], jx = q.x + 6.5; s += D.path('M' + f2(q.x + 0.4) + ' 45q-1.200 1 -1 ' + f2(TOP - 5 - (q.treat ? 0 : 2) - 45), 'none', 'stroke="#ffe45c" stroke-width="1.700"') + jug(jx, 54, 0.72, act.jug.n / cap, act.jug.n, -58); }
      else if (!live && (!left || act && act.gone)) s += jug(11.5, 71.5, 1, (act && act.jug ? act.jug.n : d.n) / cap * 1.2, act && act.jug ? act.jug.n : d.n, 0);
      if (left && !(act && act.gone)) { var m2 = wow > 0 ? 'chew' : 'wait'; s += head('goat', 12, 53, 1.35, m2, 0, d.n ? 0 : 1) + D.path('M3 71q9 -12 18 0z', '#8c6bd1') + D.rect(5.5, 64.4, 13, 7.6, '#fffdf4', 1.6, 'stroke="' + INK + '" stroke-width=".45"') + K.txt(12, 70, d.n, 5.6, INK); }
      if (won && act && act.hop) s += D.rect(lim(items[0].x - 1, 12, 80), 31.6, 17, 6.4, '#ffffff', 3.2, 'stroke="' + INK + '" stroke-width=".4"') + D.poly([[lim(items[0].x - 1, 12, 80) + 4, 37.6], [lim(items[0].x - 1, 12, 80) + 7, 37.6], [items[0].x + 2, 40.4]], '#ffffff') + K.txt(f2(lim(items[0].x - 1, 12, 80) + 8.5), 36.2, ['Mmm!', 'Burp!', 'Slurp!', 'Yum!'][X.index % 4], 4, INK);
      return s;
    };
    var crate = function () {
      var lg = P.grad(['#fff27a', LEMON, DEEP]), wd = P.grad(['#d9a262', '#b87a3c']), lemon = lemonOf(lg.url), y1 = cy0 - 2, h = rows * rh + 4, s = lg.def + wd.def, k, gone = act && act.gone;
      s += D.rect(0.8, y1 + 1.2, 98.4, h + 0.6, 'rgba(70,35,5,.3)', 2) + D.rect(0.8, y1, 98.4, h, wd.url, 2) + D.rect(2, y1 + 1.4, 96, h - 2.8, '#7a4a22', 1.2);
      for (k = 1; k < rows; k++) s += D.line(2.4, cy0 + k * rh, 97.6, cy0 + k * rh, '#a06a34', 0.7); s += D.line(50, cy0 + (bags ? rh : 0) - 0.4, 50, cy0 + rows * rh + 0.4, '#a06a34', 0.6);
      var need = left && (X.teach >= 2 || X.help) ? r.total : 0, L = all1.length, w = Math.min(1, rh / 8.4);
      all1.forEach(function (q, k) {
        if (need && L - 1 - k < need) s += D.rect(q.x - 4.55, q.y - rh / 2 + 0.5, 9.1, rh - 1, Math.floor((L - 1 - k) / r.order[0][1]) % 2 ? '#8fd3e6' : '#ffb7c6', 1, 'opacity=".85"');
        if (q.v > 1) { if (!q.out && !gone) s += D.path('M' + f2(q.x - 4.6) + ' ' + f2(q.y + rh / 2 - 0.6) + 'q-1.500 -6 2.600 -' + f2(rh - 2.4) + 'l-1 -1.400h6l-1 1.400q4.100 ' + f2(rh * 0.3) + ' 2.600 ' + f2(rh - 2.4) + 'z', '#e9d3a4', 'stroke="#a57b3c" stroke-width=".5"') + K.txt(f2(q.x), f2(q.y + 2.6), '10', 4.6, INK); else s += D.oval(q.x, q.y + 1, 4.4, 1.6, 'rgba(40,20,5,.3)'); return; }
        if (q.out || gone) s += D.oval(q.x, q.y + 0.6, 3.1, 1.7 * w, 'rgba(40,20,5,.35)'); else s += lemon(q.x, q.y, Math.min(1, rh / 7.2), q.turn, (k + X.index) % 11 === 3 ? 'wow' : 'ok');
      });
      if (live && d.n) s += D.rect(1.6, 111.6, 19, 7.6, '#fffdf4', 1.6, 'stroke="' + INK + '" stroke-width=".45"') + K.txt(f2(9.6), 117.1, d.n, 5.4, INK) + slice(15.8, 115.4, 2.1, true);
      return s;
    };
    var warm = function () { var n = X.step() === 1 ? taps : 0, q = squish, m = X.step() === 1 && n ? 'sour' : 'wait', lg = P.grad(['#fff27a', LEMON, DEEP]), s = ''; [22, 50, 78].forEach(function (x, k) { s += head(KIN[(memo.kind * (U.fold ? 1 : 0) + k) % 6], x, 44 - (m === 'sour' ? q * 2 : 0), 1.05, k < n ? 'sour' : 'wait', k, k - 1 ? (k ? -1 : 1) : 0); }); return s + D.rect(0, TOP, 100, 13, '#e8b877') + D.rect(0, TOP, 100, 1.1, '#ffe9c4') + lg.def; };
    var warm2 = function () { var lg = P.grad(['#fff27a', LEMON, DEEP]), n = X.step() === 1 ? taps : 0, q = squish; return lg.def + D.oval(50, 104, 26, 2.4, 'rgba(70,35,5,.25)') + D.path('M27 92q1 11 9 11h28q8 0 9 -11z', '#dff4fb', 'stroke="#8fb9c9" stroke-width=".7"') + D.path('M' + (29 + 0) + ' ' + (100 - n * 2.4) + 'h42q-2 ' + (2 + n * 0.2) + ' -6 ' + (3 + n * 2) + 'h-30q-4 -1 -6 -' + (3 + n * 2) + 'z', '#ffe96b') + D.oval(50, 92, 23, 3, '#c9e9f4', 'stroke="#8fb9c9" stroke-width=".7"') + '<g transform="translate(50 ' + f2(84 + q * 3) + ') scale(' + f2(4.4 * (1 + q * 0.16)) + ' ' + f2(3.6 * (1 - q * 0.3)) + ')">' + lemonOf(lg.url)(0, 0, 1, 0, q > 0.1 ? 'wow' : 'ok') + '</g>'; };
    return {
      draw: function () {
        if (!X.started()) { V.set(warm()); C.sprite.show(); C.set(warm2()); X.go(null); return; }
        X.go(X.demo ? null : [50, 115.4, 56, 12], 'Pour!'); V.set(row()); C.set(crate());
        seat();
        if (d.n && !X.won()) back.show(); else back.hide();
      },
      point: function () { if (act || !(X.teach >= 2 || X.teach >= 1 && !d.moved) || d.n >= r.ans) return null; var q = nextOf(1); return q ? [q.x, q.y] : null; },
      miss: function () {
        X.say(left ? 'The goat has ' + d.n + '. Pour the rest!' : 'Everybody, taste!');
        play(function (f) {
          var short = 0, over = Math.max(0, f[N - 1] - items[N - 1].p), dry = 0, part = 0; items.forEach(function (q, k) { if (f[k] < q.p) { short += 1; if (!f[k]) dry += 1; else part = f[k]; } }); fx.shake(st, 0.7); sound('no');
          if (over) { var id = ids; roll(X, 1500, function (k) { if (id !== ids || !act) return false; act.zap = Math.max(0.01, k); X.draw(); }); X.sk.after(300, function () { fx.boom(st, 'star', items[N - 1].x, 40, { n: 12 }); sound('toot'); }); fx.boom(st, 'splash', items[N - 1].x, 54, { n: 24, colors: ['#ffe45c', '#fff6bf', '#ffd23f'] }); X.say(X.solo ? 'SOUR! Too many lemons in the jug.' : 'SOUR! ' + U.lem(over) + ' too many' + (left ? ' for the cups.' : '.')); }
          else { var t0 = items.filter(function (q, k) { return !f[k]; }), sweet = t0.length && t0.every(function (q) { return q.row; }); X.say(X.solo ? 'Water! Too few lemons in the jug.' : sweet && !part ? 'The ' + U.treat(X.G, t0.length) + ' got no lemon at all!' : dry && !part ? dry + (dry === 1 ? ' cup stays empty!' : ' cups stay empty!') : 'Bleh, water! ' + (dry ? 'And ' + dry + (dry === 1 ? ' got' : ' got') + ' nothing.' : 'That one got only ' + part + '.')); }
        });
        X.later(8200, function () { stop(); X.say(X.askFor()); });
      },
      win: function () {
        var end = X.index === X.total - 1, a = r.order[0]; X.say(left ? d.n + ' for the goat. Now pour the rest!' : 'Everybody, taste!');
        play(function () {
          sound('ding'); memo.party.push(kin); fx.boom(st, 'confetti', 55, 62, { n: 40, colors: ['#ffd23f', '#ffffff', '#ff9f43', '#7cc36a'] }); fx.punch(st, 55, 50, 1.05);
          X.say(end ? 'The best lemonade in town!' : left ? 'Not one lemon is left. Perfect!' : r.kind === 'one' && a[0] > 1 ? U.by(a[1], a[0]) + '! Sweet!' : a[0] * a[1] + ' and ' + (r.total - a[0] * a[1]) + '. Sweet!'); var id = ids; roll(X, 2400, function (k) { if (id !== ids || !act) return false; act.hop = Math.max(0.01, k); X.draw(); }); if (end) fx.finale(X, ['#ffd23f', '#ffffff', '#ff9f43', '#7cc36a']);
        });
      }
    };
  };
})();
