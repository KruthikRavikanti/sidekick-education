/* Sidekick game shell: recycle. Clean-Up Crew: the picnic is over and the bins are hungry (grades 2 to 5). It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Two or three bins are characters: the lid is a mouth with eyes that follow what the child carries. Every piece is carried by hand to the bin it belongs in. "Munch!" makes the bins eat
   piece by piece. What does not belong is spat back onto the blanket. A fed bin burps a seed, a bit of litter is gone and a plant or an animal comes back.
     bins: ['Less than {1/2}', 'More than {1/2}'], items: [['{3/8}', 0], ['{4/7}', 1], ...], trap: ['{4/7}', 0]       leftovers in round dishes. The number is on the lid: 3 of 8 slices are left.
     peek: 'pie' (on a round or on the game)        a plate with a red line at half: put a dish on it, the lid comes off and the slices are laid round, one by one. Not in the last round, until a miss.
     bins: ['Even', 'Odd'], items: [['14', 0], ['7', 1], ...], trap: ['14', 1]        any other rule. 2 or 3 bins, 4 to 8 pieces with short labels, and trap is one piece in a bin where it does not belong.
   In round 1 (teach 2) the dishes are open, so the slices can be seen. Later the lids are on. Tapping the sign changes the place: park, beach or pond.
   Round keys: bins, items, trap, peek, teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, peek, hats (six emoji), play (false: no warm-up), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, sound = K.sound, str = K.str, TAU = Math.PI * 2, INK = '#3a2418', RED = '#e23b3b', RIM = 105, spot = 0;
  var no = function (t) { K.fail('recycle', t); }, lim = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, fracOf = function (t) { var m = /^\{(\d+)\/(\d+)\}$/.exec(str(t)); return m && +m[2] >= 2 && +m[2] <= 16 && +m[1] >= 1 && +m[1] <= +m[2] ? [+m[1], +m[2]] : null; };
  var PLACES = [
    { name: 'Park', friends: ['🦆', '🌷', '🐿️', '🦋', '🐇', '🐞'] }, { name: 'Beach', friends: ['🦀', '🐚', '🐢', '🦩', '🐬', '⭐'] }, { name: 'Pond', friends: ['🐸', '🪷', '🐟', '🦢', '🐌', '🦆'] }
  ], LITTER = ['🥤', '🥫', '📰', '🧃', '👟', '🛞'], SPOTS = [[31, 34], [70, 33], [85, 38], [72, 48], [91, 49], [31, 49]];

  // ------------------------------------------------------------ Rocky the ranger, the food and the dishes
  var head = function (m, hat) {
    var f = '#8f99ad', d = '#3b4254', l = '#eef1f6'; return D.circ(-4.4, -4.6, 2.1, d) + D.circ(4.4, -4.6, 2.1, d) + D.circ(-4.4, -4.4, 1.1, '#f3b6c0') + D.circ(4.4, -4.4, 1.1, '#f3b6c0') + D.path('M-6.400 -.6q-.2 -6 6.400 -6t6.400 6q1.400 2.600 -.6 4.200 -2.600 2.600 -5.800 2.600t-5.800 -2.600q-2 -1.600 -.6 -4.200z', f) + D.path('M0 -1.600q-3.600 -2.800 -6.300 .6 -.8 2.600 1.500 3.300 2.900 .6 4.800 -2.200 1.900 2.800 4.800 2.200 2.300 -.7 1.500 -3.300 -2.700 -3.400 -6.300 -.6z', d) + D.path('M-1.300 -6.500q1.300 -.5 2.600 0l-.6 5.300h-1.400z', d, 'opacity=".45"') + D.path('M-3.400 2.300q3.400 -2.600 6.800 0 .4 3.500 -3.400 3.700 -3.800 -.2 -3.400 -3.700z', l) + D.path('M-5.600 -3.100q1.800 -1.700 3.700 -.9M5.600 -3.100q-1.800 -1.700 -3.700 -.9', 'none', 'stroke="' + l + '" stroke-width=".8"')
      + (m === 'sleep' ? D.path('M-3.900 .2q1.100 1 2.200 0M1.700 .2q1.100 1 2.200 0', 'none', 'stroke="#fff" stroke-width=".6"') : D.circ(-2.8, 0, 1.35, '#ffffff') + D.circ(2.8, 0, 1.35, '#ffffff') + D.circ(-2.5, 0.1, m === 'wow' ? 0.5 : 0.75, '#191420') + D.circ(3.1, 0.1, m === 'wow' ? 0.5 : 0.75, '#191420') + D.circ(-2.3, -0.2, 0.25, '#fff') + D.circ(3.3, -0.2, 0.25, '#fff')) + D.oval(0, 2.3, 1, 0.7, '#191420')
      + (m === 'wow' ? D.oval(0, 4.4, 0.8, 1, '#7a2f2a') : m === 'yay' ? D.path('M-1.900 3.700q1.900 .6 3.800 0 -.4 2.200 -1.900 2.200t-1.900 -2.200z', '#7a2f2a') : D.path('M-1.500 3.900q1.500 1.200 3 0', 'none', 'stroke="#191420" stroke-width=".5"')) + (hat ? D.pic(hat, 0, -8.2, 8) : '');
  };
  var coon = function (x, y, s, m, hat, arms) {
    var f = '#8f99ad', d = '#3b4254'; return P.at(x, y, s, D.oval(0, 0, 7, 1.2, 'rgba(40,20,10,.22)') + D.path('M4 -3q7 1 7.600 -6.500', 'none', 'stroke="' + f + '" stroke-width="4"') + D.path('M4 -3q7 1 7.600 -6.500', 'none', 'stroke="' + d + '" stroke-width="4" stroke-dasharray="1.600 2.200" stroke-dashoffset="1"').replace(/stroke-linecap="round"/, 'stroke-linecap="butt"') + D.oval(-2.6, -0.8, 2, 1.1, d) + D.oval(2.6, -0.8, 2, 1.1, d) + D.path('M-4.600 -1.200q-1.400 -9 4.600 -9t4.600 9q-4.600 1.600 -9.200 0z', f) + D.oval(0, -4.2, 2.9, 3.4, '#dfe4ec') + D.path('M-4.200 -9.200h8.400l-1 1.900h-6.400z', '#ff8a2a') + (arms === 'up' ? D.line(-3.8, -7, -7.4, -11, d, 1.7) + D.line(3.8, -7, 7.4, -11, d, 1.7) : D.line(-3.8, -7, -5.4, -3.4, d, 1.7) + D.line(3.8, -7, 5.4, -3.4, d, 1.7)) + '<g transform="translate(0 -13.500)">' + head(m, hat) + '</g>');
  };
  var FOOD = [['#d98a36', '#ffd458', '#e2533c'], ['#c98242', '#8b6be0', '#5a3fb8'], ['#ff9cc0', '#fff0f5', '#ff5d8f'], ['#3f9d55', '#ff7070', '#4a2020'], ['#e5a21f', '#ffe27a', '#d8961c'], ['#a8672f', '#dfa361', '#5a3218']];
  // a of b equal slices on a plate, laid round from the top. o: k (how many are laid so far), half (the red line), nums (count them)
  var pie = function (x, y, r, a, b, food, o) {
    o = o || {}; var num = '', c = FOOD[food % 6], s = D.circ(x, y + r * 0.08, r * 1.14, 'rgba(60,30,10,.25)') + D.circ(x, y, r * 1.14, '#ffffff') + D.circ(x, y, r * 1.02, '#e8eef7'), i, p = function (k, q) { var t = k / b * TAU; return [x + Math.sin(t) * r * q, y - Math.cos(t) * r * q]; }, n = o.k == null ? a : Math.min(a, o.k), z = function (q) { return q[0].toFixed(2) + ' ' + q[1].toFixed(2); };
    var cut = function (i, q0, col) { return D.path('M' + x + ' ' + y + 'L' + z(p(i, q0)) + 'A' + (r * q0).toFixed(2) + ' ' + (r * q0).toFixed(2) + ' 0 ' + (b === 1 ? 1 : 0) + ' 1 ' + z(p(i + 1, q0)) + 'Z', col); };
    for (i = 0; i < n; i++) { var m = p(i + 0.5, 0.62), m2 = p(i + 0.25, 0.36), m3 = p(i + 0.72, 0.78); s += '<g' + (o.k != null && i === n - 1 ? ' class="k-pop"' : '') + '>' + cut(i, 1, c[0]) + cut(i, 0.86, c[1]) + D.circ(m2[0], m2[1], r * 0.05, c[2]) + D.circ(m3[0], m3[1], r * (b > 9 ? 0.045 : 0.065), c[2]) + (o.nums ? '' : D.circ(m[0], m[1], r * (b > 9 ? 0.06 : 0.09), c[2])) + '</g>'; if (o.nums) num += D.text(m[0], m[1] + r * 0.1, i + 1, r * (b > 9 ? 0.25 : 0.31), INK, 'middle', '#ffffff'); }
    for (i = 0; i < b; i++) { var e = p(i, 1); s += D.line(x, y, e[0], e[1], i < n || (i === n && n < b) ? P.dark(c[0], 0.25) : '#b8c4d6', r * (i <= n ? 0.045 : 0.03)); }
    return s + (o.half ? D.line(x, y - r * 1.16, x, y + r * 1.16, '#ffffff', r * 0.17) + D.line(x, y - r * 1.16, x, y + r * 1.16, RED, r * 0.1) : '') + num;
  };
  var label = function (x, y, t, size, w, c) { var f = fracOf(t); if (f) return D.frac(x, y - size * 0.18, f[0], f[1], size, c || INK); t = t.replace(/\{(\d+)\/(\d+)\}/g, '$1/$2'); return K.txt(x, y + Math.min(size, w / (Math.max(1, t.length) * 0.58)) * 0.36, t, Math.min(size, w / (Math.max(1, t.length) * 0.58)).toFixed(2), c || INK); };
  // a piece in a box 14 by 14 (18 when the dish is open and its tag hangs under it)
  var dish = function (t, i, open) {
    var f = fracOf(t), c = FOOD[i % 6]; if (f && open) return pie(7, 6.4, 5.5, f[0], f[1], i) + D.rect(2.6, 11.2, 8.8, 6.8, '#ffffff', 1.3, 'stroke="' + c[0] + '" stroke-width=".5"') + D.frac(7, 14, f[0], f[1], 2.95, INK);
    if (f) { var s = D.circ(7, 7.5, 6.6, 'rgba(60,30,10,.28)') + D.circ(7, 7, 6.5, '#c9d2df') + D.circ(7, 7, 6.1, 'none', 'stroke="#ffffff" stroke-width=".9" stroke-dasharray=".7 .8"') + D.circ(7, 7, 5.4, c[1]) + D.circ(7, 7, 5.4, 'none', 'stroke="' + c[0] + '" stroke-width=".8"'); return s + D.circ(7, 7, 4.5, '#ffffff', 'opacity=".96"') + D.frac(7, 6.4, f[0], f[1], 4, INK); }
    var col = ['#ff9f5a', '#6ec3f4', '#8fd28f', '#ff8f8f', '#b79be8', '#ffd45c', '#7fd6c8', '#f0a6d0'][i % 8], g = P.grad([P.light(col, 0.3), col]), k = i % 3; return g.def + D.oval(7, 13.4, 5.6, 0.9, 'rgba(60,30,10,.25)')
      + (k === 0 ? D.rect(1.6, 1, 10.8, 12.2, g.url, 1.6) + D.oval(7, 1.6, 5.4, 1.1, P.light(col, 0.6)) + D.rect(1.6, 11.4, 10.8, 1, P.dark(col, 0.2)) : k === 1 ? D.path('M2 2.600l3 -1.600 4 .8 3 -.4 1 4 -.6 4 .8 3 -4 1 -4 -.4 -4 .2 .6 -4 -.8 -3z', g.url) + D.path('M3.600 3l2 1.400M10.400 2.600l-1.400 1.800M3 11l2 -1.200', 'none', 'stroke="' + P.dark(col, 0.2) + '" stroke-width=".4"') : D.path('M2 3.400l1.400 -2.400h7.200l1.400 2.400v9.800h-10z', g.url) + D.line(2, 3.4, 12, 3.4, P.dark(col, 0.2), 0.4)) + D.rect(1, 4.2, 12, 6.4, '#ffffff', 1.2, 'stroke="' + P.dark(col, 0.15) + '" stroke-width=".3"') + label(7, 7.4, t, 5, 11);
  };

  // ------------------------------------------------------------ the place, dull at first and bright at the end
  var land = function (n) {
    var s = '', i, g, T = 126; if (n === 1) { s += P.water(0, 33, 100, 12, '#35a4dc'); g = P.grad(['#fbe6a9', '#f0cf86']); s += g.def + D.path('M0 41Q30 37 60 41T100 39V' + T + 'H0z', g.url); for (i = 0; i < 40; i++) s += D.circ((i * 37.7) % 100, 44 + (i * 23.3) % 76, 0.35, i % 2 ? '#fff6d8' : '#d9b263'); return s + D.path('M95 48q-3 -10 -9 -17', 'none', 'stroke="#a8713c" stroke-width="1.800"') + [[-12, -2], [-8, -7], [0, -9], [8, -5], [6, 3], [-8, 4]].map(function (q) { return D.path('M86 31q' + q[0] * 0.5 + ' ' + (q[1] - 3) * 0.6 + ' ' + q[0] + ' ' + q[1], 'none', 'stroke="#3f9d55" stroke-width="2.200"'); }).join('') + D.pic('⛵', 60, 34, 7) + P.sun(8, 28, 0.1); }
    s += D.path('M0 38Q22 27 48 34T100 30V' + T + 'H0z', '#b5dd9a'); g = P.grad(['#9ad67c', '#7cc163', '#64ad54']);
    if (n === 2) { s += P.pine(8, 41, 0.75) + P.pine(17, 39, 0.6) + P.pine(94, 39, 0.8) + g.def + D.path('M0 40Q30 35 60 39T100 37V' + T + 'H0z', g.url) + D.oval(50, 47, 52, 9.5, '#8fcbe8') + D.oval(50, 46.4, 50, 8.6, '#6bbbe6') + D.path('M10 45q3 -1.500 6 0t6 0M74 50q3 -1.500 6 0t6 0', 'none', 'stroke="#ffffff" stroke-width=".6" opacity=".8"') + [3, 6, 96].map(function (x) { return D.line(x, 57, x + 1, 44, '#4d9a4a', 0.8) + D.oval(x + 1, 44, 0.9, 2.2, '#8a5a34'); }).join(''); return s; }
    return s + P.house(84, 40, 0.75, '#fff0d8', '#e4714f') + P.tree(62, 39, 0.7) + P.tree(97, 41, 0.95, '#58a94b') + P.tree(5, 40, 0.95) + P.bush(38, 40, 0.6) + g.def + D.path('M0 41Q28 35 58 40T100 38V' + T + 'H0z', g.url) + D.path('M78 40q-6 7 4 14t18 5v-9q-10 -1 -13 -10z', '#f1dfb8') + P.grass(0, 56, 100, '#5a9f4a', 34) + P.grass(0, 80, 100, '#4f9444', 30);
  };
  var blanket = function () { var s = D.path('M4 57.500h92l3 20.500h-98z', '#ffffff') + D.path('M4 57.500h92l3 20.500h-98z', 'none', 'stroke="#d3413b" stroke-width=".8"'), i; for (i = 0; i < 12; i++) if (i % 2) s += D.poly([[4 + i * 7.67, 57.5], [4 + (i + 1) * 7.67, 57.5], [1 + (i + 1) * 8.17, 78], [1 + i * 8.17, 78]], '#ee6a5e', 'opacity=".5"'); for (i = 0; i < 4; i++) if (i % 2) s += D.poly([[4 - i * 0.75, 57.5 + i * 5.1], [96 + i * 0.75, 57.5 + i * 5.1], [96.75 + i * 0.75, 62.6 + i * 5.1], [3.25 - i * 0.75, 62.6 + i * 5.1]], '#ee6a5e', 'opacity=".5"'); return D.path('M3 79h95l1.500 1.200h-98z', 'rgba(40,60,20,.25)') + s; };
  // a bin: the can, its mouth (drawn under the pieces) and the lid with the eyes (over them). o is how far it is open
  var can = function (b, c) { var g = P.grad([P.light(c, 0.25), c, P.dark(c, 0.18)], 'flat'), x = b.x, w = b.w, i, s = g.def + D.oval(x, 123, w * 0.5, 1.6, 'rgba(30,50,15,.3)') + D.path('M' + (x - w / 2 + 1.5) + ' ' + (RIM - 18.5 * b.o) + 'h' + (w - 3) + 'V' + (RIM + 4) + 'h' + -(w - 3) + 'z', '#5b1f2a') + D.oval(x, RIM + 1, w * 0.3, 5.2, '#ff7f8f'); s += D.path('M' + (x - w / 2) + ' ' + RIM + 'h' + w + 'l-2.400 18h' + -(w - 4.8) + 'z', g.url); for (i = 1; i < 6; i++) s += D.line(x - w / 2 + i * w / 6, RIM + 2.5, x - w / 2 + 0.9 + i * (w - 1.8) / 6, 121.5, P.dark(c, 0.22), 0.5, 'opacity=".5"'); return s; };
  var lid = function (b, c, m, look) {
    var x = b.x, w = b.w, y = RIM - 18.5 * b.o, i, big = b.big || 1, n = Math.round(w / 6), s = '', g = P.grad([P.light(c, 0.35), c]);
    for (i = 0; i < n; i++) { var tx = x - w / 2 + 3 + i * (w - 6) / (n - 1); s += D.poly([[tx - 1.5, RIM + 0.6], [tx + 1.5, RIM + 0.6], [tx, RIM - 2.4]], '#ffffff') + D.poly([[tx - 1.5, y], [tx + 1.5, y], [tx, y + 2.4]], '#ffffff'); }
    s += D.rect(x - w / 2 - 1, RIM - 0.4, w + 2, 2.8, P.light(c, 0.3), 1.4) + g.def + D.path('M' + (x - w / 2 - 1.2) + ' ' + (y + 0.8) + 'q1 -6.600 9 -7.200h' + (w - 15.6) + 'q8 .6 9 7.200z', g.url) + D.rect(x - w / 2 - 1.6, y - 0.6, w + 3.2, 2.4, P.dark(c, 0.2), 1.2) + D.rect(x - 4, y - 8, 8, 2, P.dark(c, 0.25), 1);
    [-1, 1].forEach(function (k) { var ex = x + k * 6.4 * big, ey = y - 7.4, r = 3.5 * big, dx = 0, dy = 0.6, q; if (look) { q = Math.atan2(look[1] - ey, look[0] - ex); dx = Math.cos(q) * r * 0.42; dy = Math.sin(q) * r * 0.42; } s += D.circ(ex, ey, r + 0.5, P.dark(c, 0.3)); if (m === 'sleep' || m === 'full') s += D.circ(ex, ey, r, P.light(c, 0.2)) + D.path('M' + (ex - r * 0.65) + ' ' + ey + 'q' + r * 0.65 + ' ' + (m === 'full' ? -r : r * 0.8) + ' ' + r * 1.3 + ' 0', 'none', 'stroke="' + INK + '" stroke-width=".9"'); else if (m === 'sick') s += D.circ(ex, ey, r, '#d9f0b0') + D.path('M' + (ex - r * 0.5) + ' ' + (ey - r * 0.5) + 'l' + r + ' ' + r + 'm0 ' + -r + 'l' + -r + ' ' + r, 'none', 'stroke="' + INK + '" stroke-width=".9"'); else s += D.circ(ex, ey, r, '#ffffff') + D.circ(ex + dx, ey + dy, r * 0.5, '#1f1420') + D.circ(ex + dx + r * 0.16, ey + dy - r * 0.18, r * 0.16, '#ffffff'); });
    return '<g' + (m === 'sick' ? ' class="k-shake"' : '') + '>' + s + '</g>';
  };

  K.look('recycle', { world: 'sky|none|40||wood|0', host: '🦝', face: function (m) { return '<g transform="translate(50 56) scale(6.200)">' + head(m === 'idle' ? '' : m === 'yay' ? 'yay' : 'wow') + '</g>' + D.path('M17 24q33 -22 66 0l-3 -7q-30 -20 -60 0z', '#ff8a2a') + D.path('M14 25q36 -20 72 0', 'none', 'stroke="#c95f12" stroke-width="5"'); },
    art: function (p) { return '<g transform="translate(0 ' + p.top + ')">' + land(spot) + '</g>'; } });

  // ------------------------------------------------------------ reading a round
  var read = function (o, nm, spec) {
    if (!Array.isArray(o.bins) || o.bins.length < 2 || o.bins.length > 3) no(nm + ' needs 2 or 3 `bins`'); if (!Array.isArray(o.items) || o.items.length < 4 || o.items.length > 8) no(nm + ' needs 4 to 8 `items`');
    var it = o.items.map(function (q) { if (!Array.isArray(q) || q.length !== 2 || typeof q[1] !== 'number' || q[1] % 1 || q[1] < 0 || q[1] >= o.bins.length) no(nm + ' has an item that is not [label, bin number]'); return { t: str(q[0]), b: q[1], f: fracOf(q[0]) }; });
    if (it.some(function (q, i) { return it.some(function (z, j) { return j < i && z.t === q.t; }); })) no(nm + ' has two items with the same label'); o.bins.forEach(function (b, k) { if (!it.some(function (q) { return q.b === k; })) no(nm + ' has an empty bin: "' + b + '"'); });
    var t = o.trap, i = Array.isArray(t) ? it.map(function (q) { return q.t; }).indexOf(str(t[0])) : -1; if (i < 0 || typeof t[1] !== 'number' || t[1] % 1 || t[1] < 0 || t[1] >= o.bins.length || t[1] === it[i].b) no(nm + ' needs a `trap`: [an item label, a bin it does not belong in]');
    var food = it.every(function (q) { return q.f; }); return { it: it, bins: o.bins.map(str), slip: i, to: t[1], food: food, peek: food && (o.peek || spec.peek) === 'pie', half: food && o.bins.length === 2 && o.bins.every(function (b) { return /\{1\/2\}/.test(b); }), last: /last round/.test(nm) };
  };
  var halfOf = function (b) { return Math.floor(b / 2) + (b % 2 ? ' and a half' : ''); }, less = function (f) { return 2 * f[0] < f[1]; }, right = function (r) { return r.it.map(function (q) { return q.b; }); }, slipped = function (r) { return r.it.map(function (q, i) { return i === r.slip ? r.to : q.b; }); };
  // a lesson and the opening example need only one piece for each bin
  var few = function (G) { var r = G.r; if (G.demo && r.it.length > r.bins.length) { r.it = r.bins.map(function (t, b) { return r.it.filter(function (q) { return q.b === b; })[0]; }); r.slip = 0; r.to = 1; } return r; };

  S.shell.add('recycle', function (spec) {
    spot = 0; return K.build('recycle', spec, {
      picks: ['🎩', '👑', '🍄', '🧢', '🎀', '🍳'], pickKey: 'hats', pickLabel: 'Give Rocky this hat', lines: ['Pick a hat for Rocky the ranger!', 'Wake the bins! Knock 3 times.'], intro: 'Pick a hat for Rocky. Then wake the bins!', host: '🦝', hostLabel: 'Rocky the ranger', emoji: '♻️', done: 'Everything is clean!', last: 'Last picnic. You can do it!', askSize: 4.4, cheerAt: [50, 30],
      like: function (r) { return r.half ? 'half' : 'sort' + r.bins.length; }, read: read,
      data: function (G) { few(G); return { at: G.r.it.map(function () { return -1; }) }; },
      say: function (G) { return G.r.food ? 'Carry every dish to the bin that wants it!' : 'Carry every piece to its bin!'; }, action: 'Munch!',
      ask: function (G) { return G.r.half ? (G.teach >= 2 ? 'The picnic is over! Which leftovers are less than half?' : G.solo ? 'So many leftovers! Less than half, or more?' : 'The lids are on. Less than half, or more than half?') : 'The bins are hungry! What goes where?'; },
      win: function () { return 'All eaten! Every piece was in its bin.'; }, why: function () { return 'One piece is in a bin where it does not belong. Look at it again.'; },
      how: function (G) { var r = few(G), a = r.it[0], b = r.it[1]; return r.half && r.peek ? ['Not sure? Put it on the plate.', { at: 1, say: a.t + ' stops before the red line. Less than half!' }, { at: 2, say: b.t + ' goes past the line. The other bin!' }] : ['Pick one up and carry it.', { at: 1, say: 'Read the sign on the bin. Drop it in!' }]; },
      lesson: function (G) {
        var r = few(G), a = r.it[0], b = r.it[1]; if (!r.half) return [str(G.o.why || 'Read the sign on each bin first.'), { at: 1, say: 'Now the next one. What does the sign say?' }]; var tell = function (q) { return 'Half of ' + q.f[1] + ' is ' + halfOf(q.f[1]) + '. Here are ' + q.f[0] + '. That is ' + (less(q.f) ? 'less!' : 'more!'); };
        return ['Is ' + a.t + ' less or more than half?', { at: r.peek ? 1 : 0, say: tell(a) }, { at: r.peek ? 2 : 1, say: 'Now ' + b.t + '. ' + tell(b) }, { at: r.peek ? 3 : 2, say: 'Halve the bottom number. Then look at the top!' }];
      },
      steps: function (G, slip) { var r = few(G); return (G.demo && r.half && r.peek ? [{ drag: 'i0', to: 'peek' }] : []).concat((slip ? slipped(r) : right(r)).map(function (b, i) { return { drag: 'i' + i, to: 'bin' + b }; })); },
      check: function (r, d) { return d.at.join() === right(r).join(); }, trap: function (r, d) { return d.at.join() === slipped(r).join(); }, ready: function (r, d) { return d.at.every(function (b) { return b >= 0; }); },
      scene: function (X) { return scene(X); }
    });
  });

  var COLORS = ['#3fb68b', '#ff8f3f', '#5b9be8'], PX = 50, PY = 42, PR = 11;
  var scene = function (X) {
    var r = X.r, d = X.d, st = X.stage, n = r.it.length, nb = r.bins.length, plate = function () { return r.peek && (!X.solo || X.help); }, V0 = K.view(X, 0, 24, 100, 100, 2, true), V = K.view(X, 0, 24, 100, 100, 3, true), VT = K.view(X, 0, 24, 100, 100, 49, true), open = r.food && X.teach >= 2, W = Math.min(14, 90 / n - 0.7), H = open ? W * 18 / 14 : W, knocks = 0, bang = 0;
    var B = r.bins.map(function (t, b) { var w = nb === 2 ? 44 : 29.5; return { x: nb === 2 ? [25.5, 74.5][b] : [17.5, 50, 82.5][b], w: w, o: 0.5, big: r.half ? [0.85, 1.2][b] : nb === 3 ? 0.85 : 1, mood: '' }; }), E = { peek: -1, laid: 0, held: null, eat: null, gone: {}, sick: -1, run: false, seed: false, show: null };
    var ord = X.solo ? S.shuffle(r.it.map(function (q, i) { return i; })) : K.mix(r.it.map(function (q, i) { return i; }), r.it.map(function (q) { return q.t; }).join()), seatOf = function (i) { var k = ord.indexOf(i); return [50 + (k - (n - 1) / 2) * (W + 0.9), 67.6 + (k % 2 ? 0.9 : -0.9)]; };
    // ---- the pieces: carried by hand, from the blanket to the plate or into a mouth, and out again
    var face = function (i) { return '<svg viewBox="0 0 14 ' + (open ? 18 : 14) + '" style="width:100%;height:100%;overflow:visible">' + dish(r.it[i].t, i, open) + '</svg>'; };
    var sps = r.it.map(function (q, i) { var p = seatOf(i), sp = X.g(st.sprite({ id: 'i' + i, kind: 'piece', value: i, drag: true, w: Math.max(9.6, W), h: Math.max(9.6, H), x: p[0], y: p[1], z: 10, html: face(i), label: 'A piece marked ' + q.t }));
      sp.el.addEventListener('pointermove', function () { if (!sp.el.classList.contains('sk-held')) return; if (E.run) stop(); E.held = i; tops(); }); ['pointerup', 'pointercancel'].forEach(function (t) { sp.el.addEventListener(t, function () { E.held = null; tops(); }); }); return sp; });
    // where the pieces in one mouth sit: a row, closer together when there are many
    var seat = function () {
      B.forEach(function (b, k) { var mine = d.at.map(function (v, i) { return v === k ? i : -1; }).filter(function (i) { return i >= 0; }), m = mine.length, step = Math.min(W + 0.3, (b.w - 3.4 - W) / Math.max(1, m - 1)); mine.forEach(function (i, j) { place(sps[i], b.x + (j - (m - 1) / 2) * step, 95.5 - (open ? 1.5 : 0) + (step < W * 0.8 ? (j % 2 ? 2.4 : -1.6) : 0)); }); });
      sps.forEach(function (sp, i) { var p; if (d.at[i] >= 0) return; p = E.peek === i ? [PX, PY] : seatOf(i); place(sp, p[0], p[1]); });
    }, place = function (sp, x, y) { sp.setHome(x, y); if (!sp.zoneRef && !sp.el.classList.contains('sk-held') && (sp.x !== x || sp.y !== y)) sp.moveTo(x, y); };
    var put = function (i, k) { stop(); if (E.peek === i) E.peek = -1; d.at[i] = k; d.moved = true; if (k >= 0) { sound('pop'); fx.boom(st, 'dust', B[k].x, 101, { n: 6 }); } else sound('tick'); };
    var look = function (i) { stop(); d.at[i] = -1; E.peek = i; E.laid = 0; var f = r.it[i].f, mine = X.wave, go = function () { if (mine !== X.wave || E.peek !== i || X.won()) return; E.laid += 1; sound(2 * E.laid > f[1] && 2 * (E.laid - 1) <= f[1] ? 'ding' : 'tick'); X.draw(); if (E.laid < f[0]) X.sk.after(130, go); }; X.sk.after(200, go); };
    var zone = function (id, x, y, w, h, name, fn, ok) { st.zone({ id: id, x: x, y: y, w: w, h: h, look: 'ghost', showLabel: false, label: name, layout: 'free', accepts: ok || 'piece', z: 4, onDrop: function (sp) { E.held = null; X.act(function () { fn(sp.value); })(sp); seat(); sp.home(); } }).el.style.opacity = 0; };
    zone('belt', 1, 57, 98, 20, 'The blanket', function (i) { put(i, -1); }); B.forEach(function (b, k) { zone('bin' + k, b.x - b.w / 2, 80, b.w, 43, r.bins[k], function (i) { put(i, k); }); }); if (r.peek) zone('peek', PX - 14, PY - 12.5, 28, 26, 'The plate', function (i) { if (plate()) look(i); else put(i, -1); });
    B.forEach(function (b, k) { X.g(st.label({ text: r.bins[k], x: b.x, y: 114.6, size: nb === 3 ? 3.4 : 4.4, card: true, z: 5, color: INK })); });
    // the sign: the child's own choice of place. And Rocky, who likes to be poked
    var sign = st.sprite({ id: 'sign', html: '', w: 15, h: 10, x: 9.5, y: 30.5, z: 6, label: 'Change the place', tap: function (sp) { spot = (spot + 1) % 3; sound('ding'); sp.pop(); back(); X.draw(); } }), poke = X.g(st.sprite({ id: 'rocky', html: '<div style="width:100%;height:100%"></div>', w: 15, h: 17, x: 16, y: 47, z: 6, label: 'Rocky', tap: function () { if (E.boo) return; E.boo = true; sound('toot'); X.draw(); X.sk.after(900, function () { E.boo = false; X.draw(); }); } }));
    var back = function () { sign.set({ html: '<svg viewBox="0 0 15 10" style="width:100%;height:100%">' + D.line(4, 5, 4, 10, '#8a5a34', 1) + D.line(11, 5, 11, 10, '#8a5a34', 1) + P.plank(7.5, 4, 14.6, 6.6, PLACES[spot].name, 3.5) + '</svg>', w: 15, h: 10 }); };
    X.play({ html: '<div style="width:100%;height:100%"></div>', w: 90, h: 44, x: 50, y: 76, label: 'The sleeping bins', hand: [58, 92], onTap: function (k) { knocks = k; bang = 1; sound('chop'); fx.shake(st, 0.5 + k * 0.3); fx.boom(st, 'dust', 50, 62, { n: 10 }); X.sk.after(170, function () { bang = 0; X.draw(); }); } });

    // ---- the meal
    var stop = function () { if (!E.run) return; E.run = false; X.wave += 1; spit(true); E.eat = null; E.sick = -1; E.show = null; B.forEach(function (b) { b.mood = ''; }); X.say(X.askFor()); }, off = [];
    var spit = function (quick) { off.forEach(function (i) { var k = d.at[i], p; if (k < 0) return; d.at[i] = -1; p = seatOf(i); if (!quick) { sps[i].el.style.opacity = 0; fx.boom(st, 'splash', B[k].x, 94, { n: 14, size: 0.8, colors: ['#c9f27a', '#a5d84a', '#ffffff'] }); fx.fly(st, '', [B[k].x, 92], p, { html: face(i), size: W, high: 26, ms: 700, spin: 540, then: function () { sps[i].el.style.opacity = 1; sps[i].shake(); sound('tick'); } }); } }); off = []; seat(); };
    var meal = function (won) {
      var list = r.it.map(function (q, i) { return i; }).sort(function (a, b) { return d.at[a] - d.at[b] || a - b; }), mine, j = 0, slow = r.food ? 430 : 260; off = won ? [] : list.filter(function (i) { return d.at[i] !== r.it[i].b; }); E.peek = -1; E.run = true; X.wave += 1; mine = X.wave;
      var alive = function () { return mine === X.wave; }, bite = function () {
        if (!alive()) return; if (j >= list.length) { X.sk.after(won ? 150 : 100, end); X.draw(); return; } var i = list[j], k = d.at[i], bad = off.indexOf(i) >= 0; j += 1; E.eat = i; B[k].o = 0.35; sound('chop'); if (won) { E.gone[i] = true; fx.boom(st, 'dust', B[k].x, 100, { n: 7, colors: [FOOD[i % 6][1], FOOD[i % 6][0], '#ffffff'] }); } if (bad && E.sick < 0) { E.sick = k; } X.draw(); X.sk.after(140, function () { if (!alive()) return; B[k].o = 1; X.draw(); }); X.sk.after(slow, bite);
      }, end = function () {
        if (!alive()) return; if (won) { party(); return; } var i = off[0], q = r.it[i], k = d.at[i]; E.eat = null; E.show = i; off.forEach(function (o) { B[d.at[o]].mood = 'sick'; }); sound('no');
        X.say(r.half ? (k === 1 ? 'Is that all? ' + q.t + ' is less than half!' : 'Urgh, too much! ' + q.t + ' is more than half!') : 'Bleh! ' + q.t + ' does not belong in there!'); X.draw(); X.sk.after(1000, function () { if (!alive()) return; spit(); X.draw(); st.changed(); }); X.sk.after(4600, function () { if (!alive()) return; E.run = false; E.show = null; B.forEach(function (b) { b.mood = ''; }); X.say(X.askFor()); X.draw(); });
      }; bite();
    };
    // fed bins burp a seed, and something comes back to life
    var party = function () {
      var end = X.index === X.total - 1, p = SPOTS[X.index % 6]; B.forEach(function (b, k) { b.mood = 'full'; b.o = 0.12; }); E.eat = null; E.burp = true; sound('toot'); fx.shake(st, 0.7); fx.boom(st, 'smoke', B[nb - 1].x, 92, { n: 9, size: 0.8, colors: ['#e9ffc9', '#ffffff'] }); X.say(end ? 'Buuurp! The whole ' + PLACES[spot].name.toLowerCase() + ' is clean!' : ['Buuurp! Oh, excuse me.', 'Buuurp! That one had seeds in it.', 'Buuurp! Look what grows there!', 'Buuurp! Two happy bins.'][X.index % 4]); X.draw();
      if (X.demo) return; fx.fly(st, '🌱', [B[nb - 1].x, 90], p, { size: 7, high: 20, ms: 800, spin: 360, then: function () { E.seed = true; sound('yes'); fx.boom(st, 'star', p[0], p[1], { n: 16 }); fx.boom(st, 'petal', p[0], p[1], { n: 12 }); X.draw(); } }); if (end) X.sk.after(1200, function () { fx.finale(X, ['#ffd23f', '#ff8f3f', '#3fb68b', '#ff5d73', '#ffffff']); });
    };

    var tops = function () { // lids and eyes: they follow what the child is carrying
      if (!X.started()) return; var h = E.held != null ? sps[E.held] : null, s = ''; B.forEach(function (b, k) { if (!E.run && !X.won()) { var near = h && Math.abs(h.x - b.x) < b.w / 2 + 3 && h.y > 74; b.o = d.at.indexOf(k) >= 0 ? 1 : near ? 1 : h ? 0.65 : 0.42; } s += lid(b, COLORS[k], b.mood, h ? [h.x, h.y] : E.show != null || E.eat != null || E.peek >= 0 ? [PX, PY] : null); }); if (E.burp) s += D.text(B[nb - 1].x - 3, 80, 'Burp!', 6.4, '#ffffff', 'middle', INK); VT.set(s); V.set(mid());
    };
    var mid = function () {
      var s = '', i, k = E.eat != null ? E.eat : E.show, won = X.won(), done = X.index + (E.seed ? 1 : 0), L = PLACES[spot].friends;
      for (i = 0; i < X.total; i++) s += i < done ? D.pic(L[i % 6], SPOTS[i][0], SPOTS[i][1], 8.5, won ? 'class="k-bob" style="animation-duration:.6s"' : '') : '<g transform="rotate(' + (i % 2 ? 22 : -20) + ' ' + SPOTS[i][0] + ' ' + SPOTS[i][1] + ')">' + D.pic(LITTER[i % 6], SPOTS[i][0], SPOTS[i][1], 6.4) + '</g>';
      if (plate()) { var pk = k != null ? k : E.peek, q = pk >= 0 && pk != null ? r.it[pk].f : null; s += D.oval(PX, PY + PR + 2.4, PR * 1.25, 2.2, 'rgba(40,60,20,.25)') + (q ? pie(PX, PY, PR, q[0], q[1], pk, { half: true, nums: true, k: pk === E.peek && k == null ? E.laid : q[0] }) : D.circ(PX, PY + 0.9, PR * 1.14, 'rgba(60,30,10,.25)') + D.circ(PX, PY, PR * 1.14, '#ffffff') + D.circ(PX, PY, PR * 0.94, '#eaf0f8') + D.line(PX, PY - PR * 1.16, PX, PY + PR * 1.16, RED, 1.1, 'stroke-dasharray="2.200 1.800"')) + D.rect(PX - 5.5, PY + PR + 0.6, 11, 5, RED, 1.4) + K.txt(PX, PY + PR + 4.3, 'half', 3.9, '#ffffff'); if (q) s += D.rect(PX + PR * 0.95, PY - 5, 9.4, 10.6, '#ffffff', 1.4, 'stroke="' + RED + '" stroke-width=".6"') + D.frac(PX + PR * 0.95 + 4.7, PY - 0.6, q[0], q[1], 4.4, INK); }
      else if (k != null && r.food) s += pie(PX, PY, PR, r.it[k].f[0], r.it[k].f[1], k, { half: r.half, nums: true });
      s += coon(16, 55.5, 0.92, won || E.boo ? 'yay' : E.run && E.show != null ? 'wow' : '', X.pick(), won || E.boo ? 'up' : ''); B.forEach(function (b, j) { s += can(b, COLORS[j]); }); return s;
    };
    // the warm-up: two bins, fast asleep
    var asleep = function () { var up = knocks >= 3, s = ''; [[27, 38], [73, 44]].forEach(function (q, k) { var b = { x: q[0], w: q[1], o: up ? 0.9 : bang ? 0.35 : 0.08, big: k ? 1.2 : 0.9 }; s += '<g transform="translate(0 -24)">' + can(b, COLORS[k]) + lid(b, COLORS[k], up ? '' : 'sleep', null) + '</g>' + (up ? '' : D.text(q[0] + 13, 61 - k * 3, 'z', 7, '#ffffff', 'middle', INK) + D.text(q[0] + 18, 56 - k * 3, 'z', 5, '#ffffff', 'middle', INK)); }); return s + (X.step() > 0 ? coon(50, 57, 0.95, bang ? 'wow' : 'yay', X.pick(), bang ? 'up' : '') : coon(50, 57, 0.95, '', null, '')); };
    back();
    return {
      draw: function () {
        var dull = X.demo ? 0 : 0.34 * (1 - (X.index + (E.seed ? 1 : 0)) / X.total); V0.set(land(spot) + (dull ? '<defs><linearGradient id="dull" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a6a4a" stop-opacity="0"/><stop offset=".22" stop-color="#7a6a4a"/></linearGradient></defs>' + D.rect(-1, 24, 102, 101, 'url(#dull)', 0, 'opacity="' + dull.toFixed(2) + '"') : '') + (X.started() ? blanket() : '') + (E.seed && X.index === X.total - 1 ? [['#ff5d73', 46], ['#ffb02e', 43], ['#ffe45c', 40], ['#5fd08a', 37], ['#5b9be8', 34]].map(function (q) { return D.path('M' + (50 - q[1]) + ' 56A' + q[1] + ' ' + q[1] * 0.62 + ' 0 0 1 ' + (50 + q[1]) + ' 56', 'none', 'stroke="' + q[0] + '" stroke-width="3" opacity=".75"'); }).join('') : ''));
        if (!X.started()) { V.set(asleep()); return; } X.go([50, 67.5, 74, 14], 'Munch!'); seat(); sps.forEach(function (sp, i) { if (E.gone[i] && X.won()) sp.el.style.opacity = 0; else if (E.peek === i) sp.el.style.opacity = 0; else if (!X.won() && sp.el.style.opacity === '0' && !E.run) sp.el.style.opacity = 1; }); tops();
      },
      point: function () { if (E.run || (X.teach < 1 && !X.help) || (X.teach === 1 && d.moved && !X.help)) return null; var i; for (i = 0; i < n; i++) { var a = ord[i]; if (d.at[a] !== r.it[a].b) { if (E.peek === a) return [B[r.it[a].b].x + 4, 104]; return d.at[a] >= 0 ? [sps[a].homeX + 3, sps[a].homeY + 5] : [seatOf(a)[0] + 3, seatOf(a)[1] + 6]; } } return null; },
      miss: function () { meal(false); }, win: function () { meal(true); }
    };
  };
})();
