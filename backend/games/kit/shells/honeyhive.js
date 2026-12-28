/* Sidekick game shell: honeyhive. Honey Hive. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Bedtime in an old hollow tree. Every bee gets a bed. A comb has ten beds: when it is full it gets a blanket with a 10 on it and hangs with the tens.
   Ten combs are a hive of a hundred. Everything hums and breathes, and Mumble the bear sleeps next door, or tries to.
   Four jobs for the hands:
     kind: 'lead', n: 34, add: 5         wake a bee and lead a line of bees home: to the ones, not to the tens.           trap (made here): 84, 5 bees on ten hooks, and every one brings a whole comb
     kind: 'tuck', n: 36, add: 8         send 8 bees to bed. The comb is full at ten: pull the blanket over it.           trap: 3 tens and 14 ones, a wobbly pile on the comb
     kind: 'hum', n: 62                  Mumble needs 10 bees to hum him to sleep: pull one whole comb off its honey, then fix the number board.     trap (made here): the board says 61
     kind: 'move', n: 347, by: 100       a hive of a hundred moves in (by: 100) or away (by: -100). Balloons carry it. Then fix the board.  trap (made here): the board says 357; with slip: 'ones' it says 348
   Round keys: kind and its keys; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), caps (six emoji), sky ('meadow' | 'lantern' | 'autumn' | 'blossom'), rounds (3 to 6). */
(function () {
  'use strict';
  var root = typeof window !== 'undefined' ? window : globalThis, S = root.Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, SKY = 'meadow', serial = 0;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, n2 = function (v) { return Math.round(v * 100) / 100; }, INK = '#4a2c1a';
  var LOOKS = {
    meadow: { sky: ['#5b4b9a', '#e58fa0', '#ffd7a0'], ground: ['#6cb06a', '#2f6f50'], tuft: '#2a6247', leaf: '#5aa65a', bark: '#8a5c3c' },
    lantern: { sky: ['#1b2456', '#46449a', '#b98ac2'], ground: ['#3f7f86', '#1d4552'], tuft: '#19404b', leaf: '#33806f', bark: '#6b4a4a' },
    autumn: { sky: ['#4a2f6b', '#c2607c', '#ffbd80'], ground: ['#c08347', '#7a4a2a'], tuft: '#8f5a30', leaf: '#e58a35', bark: '#7d4f36' },
    blossom: { sky: ['#5f73cf', '#eeb1d4', '#ffe6cc'], ground: ['#b4dc9c', '#6fae80'], tuft: '#8cc48a', leaf: '#f29bbb', bark: '#8d6250' }
  };

  /* ------------------------------------------------------------ bees, beds, hives and a bear */
  // a bee, middle of the body at (0, 0), about 10 wide. mood: fly, sleep, wow, yay
  var bee = function (mood, cap) {
    var g = P.grad(['#fff0a0', '#ffc928', '#f29b1d'], 'ball'), id = 'hb' + (serial += 1), s = g.def, wing = function (d) { return '<g transform="translate(' + d * 1.1 + ' -2.500) scale(' + d + ' 1)"><g class="' + (mood === 'sleep' ? '' : 'hh-wing') + '"><path d="M0 0Q1 -4.600 3.800 -4.200T3.400 .2Q1.600 1.200 0 0z" fill="#e9f8ff" opacity=".92" stroke="#a9d6ee" stroke-width=".25"/></g></g>'; }, st = 'stroke="' + INK + '" stroke-width=".42"';
    s += wing(-1) + wing(1) + '<clipPath id="' + id + '"><ellipse cx="0" cy="0" rx="3.700" ry="3.300"/></clipPath>' + D.oval(0, 0, 3.7, 3.3, g.url) + '<g clip-path="url(#' + id + ')">' + D.path('M-4 1.100Q0 2.300 4 1.100V2.300Q0 3.500 -4 2.300z', INK) + '</g>' + D.path('M-1.300 -3q-.5 -1.700 -1.700 -1.900M1.300 -3q.5 -1.700 1.700 -1.900', 'none', 'stroke="' + INK + '" stroke-width=".4"') + D.circ(-3, -4.9, 0.5, INK) + D.circ(3, -4.9, 0.5, INK);
    s += mood === 'sleep' ? D.path('M-2.200 -.7q.8 .8 1.500 0M.7 -.7q.8 .8 1.500 0', 'none', st) : mood === 'yay' ? D.path('M-2.200 -.3q.8 -1.200 1.500 0M.7 -.3q.8 -1.200 1.500 0', 'none', st) : D.oval(-1.4, -0.7, 0.55, mood === 'wow' ? 0.95 : 0.72, INK) + D.oval(1.4, -0.7, 0.55, mood === 'wow' ? 0.95 : 0.72, INK) + D.circ(-1.2, -1, 0.2, '#ffffff') + D.circ(1.6, -1, 0.2, '#ffffff');
    s += D.oval(-2.5, 0.35, 0.6, 0.4, '#ff8f70', 'opacity=".7"') + D.oval(2.5, 0.35, 0.6, 0.4, '#ff8f70', 'opacity=".7"') + (mood === 'wow' ? D.oval(0, 0.55, 0.4, 0.5, INK) : mood === 'yay' ? D.path('M-.8 .2q.8 1.200 1.600 0z', INK) : D.path('M-.6 .3q.6 .5 1.200 0', 'none', 'stroke="' + INK + '" stroke-width=".32"'));
    return s + (cap ? D.path('M-2 -2.700Q0 -4.600 2 -2.700L4.600 -5.400z', cap) + D.circ(4.7, -5.5, 0.7, '#ffffff') + D.path('M-2.300 -2.500Q0 -4 2.300 -2.500', 'none', 'stroke="#ffffff" stroke-width=".8"') : '');
  };
  var CAPS = ['#ff8fa8', '#7fb8f0', '#9ad48a', '#c9a0ee'], QUILT = [['#ff9aa8', '#ffd0d6'], ['#7fb8f0', '#cfe6ff'], ['#8fd09a', '#dcf5da'], ['#c3a0ee', '#ebdcff'], ['#ffb36a', '#ffe2bd']];
  // ten beds, two by five. r is the size of a cell, the middle of the comb is (0, 0)
  var bed = function (r, i) { var w = 1.732 * r, row = Math.floor(i / 2); return [((i % 2) - 0.5) * w + (row % 2 ? 0.25 : -0.25) * w, (row - 2) * 1.5 * r]; };
  var hex = function (x, y, r, c, more) { var p = [], k; for (k = 0; k < 6; k++) { var a = Math.PI / 180 * (60 * k - 90); p.push([x + r * Math.cos(a), y + r * Math.sin(a)]); } return D.poly(p, c, more); };
  var face = function (x, y, r, i, up) { return P.at(x, y, r / 2.4, D.circ(0, 0.2, 1.72, '#ffd447') + D.path('M-1.500 1Q0 1.700 1.500 1v.5Q0 2.100 -1.300 1.500z', '#5a3420') + (up ? D.circ(-0.65, -0.1, 0.32, INK) + D.circ(0.65, -0.1, 0.32, INK) + D.oval(0, 0.65, 0.22, 0.28, INK) : D.path('M-1 0q.4 .45 .8 0M.3 0q.4 .45 .8 0', 'none', 'stroke="' + INK + '" stroke-width=".3"')) + D.oval(-1.2, 0.6, 0.3, 0.2, '#ff8f70') + D.oval(1.2, 0.6, 0.3, 0.2, '#ff8f70') + D.path('M-1.300 -1Q0 -2.300 1.300 -1z', CAPS[i % 4]) + D.circ(0, -1.9, 0.35, '#ffffff')); };
  // o: quilt (a color number, or none), pull (0 to 1: how far the blanket is down), up (everybody is awake), fresh (from this bed on they have just come)
  var comb = function (r, n, o) {
    o = o || {}; var s = '', i, q, g = P.grad(['#ffd772', '#f0a22e']); s += g.def; for (i = 0; i < 10; i++) { q = bed(r, i); s += hex(q[0], q[1], r * 1.22, g.url, 'stroke="#d98a1e" stroke-width="' + n2(r * 0.14) + '"'); }
    for (i = 0; i < 10; i++) { q = bed(r, i); s += hex(q[0], q[1], r * 0.84, i < n ? '#a8641a' : '#7a4513', i < n && o.fresh != null && i >= o.fresh ? 'stroke="#fff6c8" stroke-width="' + n2(r * 0.2) + '"' : '') + (i < n ? (o.last === i && !fx.calm ? '<g class="k-pop">' + face(q[0], q[1], r * 0.98, i, o.up) + '</g>' : face(q[0], q[1], r * 0.98, i, o.up)) : D.path('M' + n2(q[0] - r * 0.5) + ' ' + n2(q[1] + r * 0.3) + 'h' + n2(r), 'none', 'stroke="#c98a3c" stroke-width="' + n2(r * 0.22) + '" opacity=".5"')); }
    if (o.quilt == null) return s; var c = QUILT[o.quilt % 5], y0 = -1.7 * r, y1 = 4.3 * r, x0 = 2.45 * r, k = o.pull == null ? 1 : o.pull, yb = n2(y0 + r * 0.9 + (y1 - y0 - r * 0.9) * k), X0 = n2(x0);
    s += D.path('M-' + X0 + ' ' + n2(y0) + 'Q0 ' + n2(y0 - r * 0.7) + ' ' + X0 + ' ' + n2(y0) + 'V' + yb + 'Q0 ' + n2(yb + r * 0.7) + ' -' + X0 + ' ' + yb + 'z', c[0], 'stroke="' + P.dark(c[0], 0.2) + '" stroke-width="' + n2(r * 0.12) + '"') + D.path('M-' + X0 + ' ' + n2(y0) + 'Q0 ' + n2(y0 - r * 0.7) + ' ' + X0 + ' ' + n2(y0) + 'v' + n2(r * 0.8) + 'Q0 ' + n2(y0 + r * 0.1) + ' -' + X0 + ' ' + n2(y0 + r * 0.8) + 'z', '#ffffff', 'opacity=".9"');
    if (k > 0.95) { for (i = 4; i < 10; i++) { q = bed(r, i); s += hex(q[0], q[1] + r * 0.5, r * 0.6, c[1], 'opacity=".5"'); } s += K.txt(0, n2(r * 2.3), '10', n2(r * 2.5), P.dark(c[0], 0.62)); } return s;
  };
  // a hive of a hundred: ten rings of straw, and each ring is a ten
  var hive = function (k) { var s = '', i, W = [2.2, 3.6, 4.5, 5.1, 5.5, 5.8, 6, 6, 5.9, 5.6]; s += D.oval(0, 0.4, 6.4, 0.9, 'rgba(40,20,10,.2)'); for (i = 0; i < 10; i++) s += D.rect(-W[i], -13.6 + i * 1.36, W[i] * 2, 1.5, i % 2 ? '#f6c251' : '#ffdb7c', 0.75, 'stroke="#c98322" stroke-width=".18"'); return P.at(0, 0, k, s + D.path('M-1.900 0v-2.400q0 -2 1.900 -2t1.900 2v2.400z', '#6b3b16') + D.path('M-1.200 -14q0 -1.600 1.200 -1.600t1.200 1.600', 'none', 'stroke="#8a5526" stroke-width=".8"') + D.circ(0, -7.4, 3, '#fffaf0', 'stroke="#c98322" stroke-width=".4"') + K.txt(0, -6.2, '100', 3.3, '#5a3210')); };
  // Mumble. The middle of his face is (0, 0), about 32 wide. mood: sleep, awake, wow, yay
  var bear = function (mood) {
    var g = P.grad(['#b98457', '#94603a', '#744525'], 'ball'), i = '#2f1a12', s = g.def, e = function (d) { return D.circ(d * 12, -11, 5.4, '#94603a') + D.circ(d * 12, -11, 3, '#d9a27a'); }, st = 'stroke="' + i + '" stroke-width="1.100"'; s += e(-1) + e(1) + D.oval(0, 0, 16, 14.5, g.url) + D.oval(0, 5, 7.6, 5.6, '#e3b891') + D.oval(0, 2.2, 2.8, 2, i) + D.oval(-0.7, 1.6, 0.8, 0.5, '#ffffff', 'opacity=".7"');
    if (mood === 'sleep') s += D.path('M-9 -2q2.600 2.200 5 0M4 -2q2.600 2.200 5 0', 'none', st) + D.oval(0, 7.4, 1.6, 1.3, '#7a3a2c'); else if (mood === 'yay') s += D.path('M-9 -1.500q2.500 -3.400 5 0M4 -1.500q2.500 -3.400 5 0', 'none', st) + D.path('M-3 6q3 3.600 6 0z', i);
    else { var w = mood === 'wow'; s += [-6.4, 6.4].map(function (x) { return D.circ(x, -2.4, w ? 3.7 : 3.1, '#ffffff') + D.circ(x + 0.2, -2.2, w ? 1.1 : 1.5, i); }).join('') + (w ? D.oval(0, 7.8, 1.9, 2.3, i) : D.path('M-9.800 -4.200q3.400 -2.400 6.600 -.6M9.800 -4.200q-3.400 -2.400 -6.600 -.6', '#94603a') + D.path('M-9.600 .8q3 1.600 6 0M9.600 .8q-3 1.600 -6 0', 'none', 'stroke="#5f3a22" stroke-width=".7"') + D.path('M-2.400 7.600q1.200 -1.200 2.400 0t2.400 0', 'none', 'stroke="' + i + '" stroke-width=".8"')); }
    return s + D.oval(-10.6, 3.2, 2.2, 1.4, '#ff9d86', 'opacity=".55"') + D.oval(10.6, 3.2, 2.2, 1.4, '#ff9d86', 'opacity=".55"') + D.path('M-13 -8.600Q0 -18 13 -8.600Q16 -22 25 -14Q16 -16 14 -7z', '#6f8fe0') + D.path('M-13.600 -7.600Q0 -16.600 13.600 -7.600', 'none', 'stroke="#ffffff" stroke-width="3.400"') + D.circ(25.4, -13, 2.6, '#ffffff');
  };
  var STYLE = '<style>.hh-wing{animation:hhw .13s linear infinite alternate}@keyframes hhw{from{transform:rotate(-9deg)}to{transform:rotate(17deg)}}.hh-br{transform-box:fill-box;transform-origin:50% 0;animation:hhb 3.200s ease-in-out infinite}@keyframes hhb{50%{transform:scale(1.022,1.035)}}.hh-z{animation:hhz 3.600s ease-out infinite;opacity:0}@keyframes hhz{10%{opacity:1}80%{opacity:.8}100%{opacity:0;transform:translate(3px,-9px)}}@media (prefers-reduced-motion:reduce){.hh-wing,.hh-br,.hh-z{animation:none}.hh-z{opacity:1}}</style>';
  var zzz = function (x, y, s, d) { return [0, 1, 2].map(function (i) { return '<g class="hh-z" style="animation-delay:' + (d + i * 1.1) + 's">' + K.txt(x + i * s * 0.7, y - i * s * 0.8, 'z', s * (0.7 + i * 0.25), '#fffaf0') + '</g>'; }).join(''); };
  var picOf = function (inner, w, h, vb) { return '<svg viewBox="' + (vb || [-w / 2, -h / 2, w, h].join(' ')) + '" style="width:100%;height:100%;overflow:visible">' + STYLE + inner + '</svg>'; };

  /* ------------------------------------------------------------ the place: an old hollow tree in the evening */
  K.look('honeyhive', { world: 'dusk|none|0||bell|-2', host: '🐝', fx: 'bell', face: function (m) {
    return P.at(50, 58, 9.4, bee(m === 'yay' ? 'yay' : m === 'oh' ? 'wow' : 'fly', '#ff8fa8')) + STYLE;
  }, art: function (p) {
    var c = LOOKS[SKY] || LOOKS.meadow, T = p.T, y = p.top + 80, g = P.grad(c.sky), h = P.grad(c.ground), b = P.grad([P.dark(c.bark, 0.3), P.light(c.bark, 0.12), c.bark, P.dark(c.bark, 0.35)], 'flat'), s = g.def + h.def + b.def, i, x, hero = p.H < 100;
    s += '<rect width="100" height="' + T + '" fill="' + g.url + '"/>'; for (i = 0; i < 34; i++) s += D.circ(p.rnd() * 100, p.rnd() * 40, 0.15 + p.rnd() * 0.4, '#ffffff', 'opacity="' + n2(0.4 + p.rnd() * 0.6) + '"'); s += P.glow(82, 14, 22, '#fff1c1', 0.45) + P.moon(82, 14, 5) + P.cloud(20, 17, 0.8, P.light(c.sky[1], 0.4), 'opacity=".6"') + P.cloud(48, 9, 0.55, P.light(c.sky[1], 0.4), 'opacity=".5"');
    if (hero) {
      s += D.path('M0 52Q30 44 60 50T100 47V' + T + 'H0Z', h.url) + P.grass(0, 53, 100, c.tuft, 40) + [[8, 33, 13], [94, 31, 15]].map(function (q) { return D.rect(q[0] - 3, q[1], 6, 24, b.url) + D.circ(q[0], q[1], q[2], c.leaf) + D.circ(q[0] - q[2] * 0.5, q[1] + 3, q[2] * 0.6, P.dark(c.leaf, 0.12)) + D.circ(q[0] + q[2] * 0.3, q[1] - q[2] * 0.3, q[2] * 0.55, P.light(c.leaf, 0.16)); }).join('');
      return s + STYLE + D.path('M14 9q36 5 72 0', 'none', 'stroke="#8a5526" stroke-width="1.600"') + P.at(28, 23, 1, comb(2.8, 10, { quilt: 1 })) + P.at(50, 24, 1, comb(2.8, 10, {})) + P.at(72, 23, 1, comb(2.8, 10, { quilt: 0 })) + P.at(15, 41, 0.9, bee('fly')) + P.at(84, 45, 0.8, bee('sleep', '#7fb8f0')) + P.at(50, 50, 0.62, bear('sleep')) + zzz(64, 40, 4.4, 0) + '<style>.lk-cover .lk-ch{display:none!important}</style>';
    }
    // the trunk that holds the rooms, its roots, its leaves
    s += D.path('M0 ' + (y - 6) + 'Q30 ' + (y - 14) + ' 60 ' + (y - 8) + 'T100 ' + (y - 10) + 'V' + T + 'H0Z', P.dark(c.ground[0], 0.18)) + D.path('M3 ' + (p.top + 24) + 'Q-1 ' + (p.top + 58) + ' -8 ' + (y + 9) + 'Q50 ' + (y + 1) + ' 108 ' + (y + 9) + 'Q101 ' + (p.top + 58) + ' 97 ' + (p.top + 24) + 'z', b.url);
    for (i = 0; i < 16; i++) { x = 3 + i * 6.2; s += D.path('M' + n2(x) + ' ' + (p.top + 28) + 'q' + n2(p.rnd() * 3 - 1.5) + ' 26 ' + n2((x - 50) * 0.05) + ' 56', 'none', 'stroke="' + P.dark(c.bark, 0.4) + '" stroke-width=".6" opacity=".35"'); }
    for (i = 0; i < 15; i++) { x = i * 7.4 - 2; s += D.circ(x, p.top + 24 + (i * 5 % 4), 6.6 + (i * 3 % 4) * 0.6, i % 3 ? c.leaf : P.dark(c.leaf, 0.14)); } for (i = 0; i < 26; i++) s += D.circ(p.rnd() * 100, p.top + 19 + p.rnd() * 9, 1.3, P.light(c.leaf, 0.22), 'opacity=".8"');
    s += D.path('M0 ' + (y + 5) + 'Q26 ' + (y + 1) + ' 52 ' + (y + 5) + 'T100 ' + (y + 3) + 'V' + T + 'H0Z', h.url) + P.grass(0, y + 6, 100, c.tuft, 44); for (i = 0; i < 16; i++) s += P.grass(p.rnd() * 96, y + 12 + p.rnd() * (T - y - 14), 4, c.tuft, 3);
    return s + P.grass(0, T - 1, 100, c.tuft, 40);
  } });

  // a warm room in the tree, with its name over the door
  var room = function (x, w, name, y0, h, lit) { var g = P.grad(['#4a2a16', '#7d4a20', '#a5672c']); y0 = y0 || 37; h = h || 42; return g.def + D.rect(x - 0.9, y0 - 0.9, w + 1.8, h + 1.8, '#3a200f', 6.4) + D.rect(x, y0, w, h, g.url, 5.6) + P.glow(x + w / 2, y0 + h * 0.5, w * 0.6, '#ffc36b', lit || 0.5) + D.path('M' + n2(x + 4) + ' ' + n2(y0 + h - 1.8) + 'q' + n2(w / 2 - 4) + ' 1.500 ' + n2(w - 8) + ' 0', 'none', 'stroke="#ffd58a" stroke-width=".7" opacity=".5"') + P.plank(x + w / 2, y0 + 0.4, name.length * 2.3 + 8, 6, name, 4.2); };
  // flip cards for a number. list: the digits (or '' for an empty card). hot: which card just changed
  var cards = function (cx, y, list, colors, tap) { var w = tap ? 11.4 : 9, H = tap ? 6 : 5.2, s = '', x = cx - (list.length * (w + 1) - 1) / 2; s += D.rect(x - 2, y - H - 1.8, list.length * (w + 1) + 3, H * 2 + 3.6, '#5a351b', 3) + D.rect(x - 1.3, y - H - 1.1, list.length * (w + 1) + 1.6, H * 2 + 2.2, '#7d4c28', 2.4); list.forEach(function (t, i) { var odd = String(t).length > 1, X = x + i * (w + 1); s += '<g class="' + (tap && tap.last === i && !fx.calm ? 'k-pop' : '') + '">' + D.rect(X, y - H, w, H * 2, odd ? '#ffd0c4' : colors[i], 1.6) + D.rect(X, y - H, w, H - 0.1, 'rgba(255,255,255,.45)', 1.6) + D.line(X + 0.4, y, X + w - 0.4, y, 'rgba(90,50,20,.35)', 0.3) + K.txt(X + w / 2, y + (tap ? 2.4 : odd ? 2 : 2.9), t, odd ? 5.6 : 8.2, odd ? '#c22f1c' : '#4a2408') + (tap ? D.path('M' + n2(X + w / 2 - 1.3) + ' ' + n2(y + H - (tap.sg > 0 ? 1.1 : 2.2)) + 'l1.300 ' + (tap.sg > 0 ? '-1.200' : '1.200') + ' 1.300 ' + (tap.sg > 0 ? '1.200' : '-1.200'), 'none', 'stroke="#b0541e" stroke-width=".8"') : '') + '</g>'; }); return s; };
  // a board the child sets, and it counts like a real counter: the ones card is 1 more or less (sg), the tens card 10, the hundreds card 100. at(i): where card i is
  var board = function (X, cx, y, sg, names, touched) { var d = X.d, L = d.b.length, B = { last: -1, sg: sg, turn: function (i, by) { var v = num(d.b) + by * Math.pow(10, L - 1 - i), t; if (v < 0 || v >= Math.pow(10, L)) return false; t = String(v); while (t.length < L) t = '0' + t; d.b = digits(t); B.last = i; return true; }, at: function (i) { return [cx - (d.b.length * 12.4 - 1) / 2 + i * 12.4 + 5.7, y]; } }; d.b.forEach(function (v, i) { var q = B.at(i); K.hot(X, 'card' + i, q[0], q[1], 11.4, 12.4, 'The ' + names[i] + ' card', function () { if (!B.turn(i, sg)) { sound('no'); return; } sound('tick'); fx.boom(X.stage, 'dust', q[0], q[1] - 6, { n: 5, size: 0.6 }); touched(i); }, 12); }); B.faces = function () { var on = false; return d.b.map(function (v, i) { on = on || v > 0 || i === d.b.length - 1; return on ? v : ''; }); }; B.draw = function (colors) { var f = B.faces(), s = cards(cx, y, f, colors, B); B.last = -1; return s; }; return B; };
  var num = function (b) { return b.reduce(function (a, v) { return a * 10 + v; }, 0); }, digits = function (n) { return String(n).split('').map(Number); };
  var TENS = '#ffc6cf', ONES = '#ffe38f', HUNS = '#ffd08a';
  // the night gets deeper from round to round
  var night = function (X) { var k = X.index, s = '', i; for (i = 0; i < k * 3; i++) s += D.circ((i * 37 + 9) % 97, 27 + (i * 13) % 7, 0.5, '#fff6c8', 'class="k-glow" style="animation-delay:-' + (i * 0.3).toFixed(1) + 's"'); return s; };
  var tensAt = function (i, n) { return n > 5 ? [8.9 + (i % 5) * 11.6, 51 + Math.floor(i / 5) * 18.6] : [9 + i * 11.6, 58.5]; }, ONE = [82, 58.5], rad = function (n) { return n > 5 ? 2.05 : 2.35; };
  // the tens room: n combs with blankets, and hooks that wait for more. o: size (how many the room is made for), fresh (number of old ones), up (awake), skip(i)
  var tens = function (n, o) { var s = '', i, q, m, R; o = o || {}; m = Math.max(n, o.size || 0); R = rad(m); for (i = 0; i < (m > 5 ? 10 : 5); i++) { q = tensAt(i, m); s += D.path('M' + n2(q[0]) + ' ' + n2(q[1] - R * 4 - 3.4) + 'v2q0 1.300 -1.300 1.300', 'none', 'stroke="#e0b060" stroke-width=".7" opacity="' + (i < n ? 1 : 0.6) + '"'); } for (i = 0; i < n; i++) { if (o.skip && o.skip(i)) continue; q = tensAt(i, m); s += P.at(q[0], q[1], 1, '<g class="' + (o.fresh != null && i >= o.fresh && !fx.calm && o.pop ? 'k-pop' : 'hh-br') + '" style="animation-delay:' + (o.pop && i >= o.fresh ? (i - o.fresh) * 0.05 : -(i * 0.43)).toFixed(2) + 's">' + comb(R, 10, { quilt: o.up || o.wake === 't' + i ? null : i, up: o.up || o.wake === 't' + i }) + '</g>'); } return s; };
  // the night light the child picked, on a string
  var light = function (X, x, y) { return D.line(x, 38, x, y - 3, '#e0b060', 0.4) + P.glow(x, y, 8, '#fff1b0', 0.6) + D.pic(X.pick(), x, y, X.poked === 'l' ? 8.4 : 6.4, X.poked === 'l' ? 'class="k-spin" style="animation-duration:.7s"' : 'class="k-bob"'); };
  // pillows in the air
  var pillows = function (st, x, y) { ['#ffffff', '#ffd6de', '#d6e8ff', '#fff2c4', '#ffffff'].forEach(function (c, i) { fx.fly(st, '', [x, y], [8 + i * 21, 118], { html: '<svg viewBox="-6 -5 12 10" style="width:100%"><path d="M-5 -3.600q5 1.400 10 0q-1 3.600 0 7.200q-5 -1.400 -10 0q1 -3.600 0 -7.200z" fill="' + c + '" stroke="#c9b6a8" stroke-width=".4"/></svg>', size: 11, ms: 900 + i * 140, high: 40, spin: 300 + i * 90 }); }); };
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, word = function (n, t) { return n + ' ' + t + (n === 1 ? '' : 's'); };
  var later = function (X, ms, fn) { X.later(ms, function () { if (fn) fn(); X.say(X.askFor()); }); };
  // runs every frame while the scene is there
  var frames = function (el, fn) { var raf = root.requestAnimationFrame, last = 0, go = function (t) { if (!el.isConnected) return; var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t; fn(dt, t); raf(go); }; if (raf && !fx.calm) raf(go); };

  /* ------------------------------------------------------------ the four games */
  var MODES = {
    // lead a line of bees home. To the ones!
    lead: {
      read: function (o, nm) { var t = Math.floor(o.n / 10), n = o.n % 10; if (!int(o.n, 10, 99) || !int(o.add, 1, 8) || n + o.add > 9 || t + o.add > 9) fail('honeyhive', nm + ' needs `n` (10 to 99) and `add` (1 to 8): no new ten here, and the slip has to fit too'); return { n: o.n, add: o.add, t: t, o: n, ans: o.n + o.add, trap: o.n + 10 * o.add }; },
      data: function () { return { t: 0, o: 0 }; },
      say: function () { return 'Drag a bee home. Touch more bees and they follow you!'; },
      ask: function (G) { return word(G.r.n, 'bee') + ' sleep here. ' + G.r.add + ' more come home. How many now?'; },
      action: 'Good night!',
      win: function (G) { var r = G.r; return r.n + ' + ' + r.add + ' = ' + r.ans + '. Only the ones changed. The tens slept on!'; },
      why: function (G) { var r = G.r; return 'Every hook on the tens side holds a whole comb of 10! ' + r.add + ' single bees belong with the ones.'; },
      how: function (G) { var r = G.r; return ['Drag a bee. Touch another one and it follows.', { at: r.add, say: r.add + ' single bees go to the ones room.' }]; },
      lesson: function (G) { var r = G.r; return [r.n + ' is ' + word(r.t, 'ten') + ' and ' + word(r.o, 'one') + '. A blanket means 10 bees.', { at: 1, say: r.add + (r.add === 1 ? ' single bee is 1 one.' : ' single bees are ' + r.add + ' ones.') + ' So they go to the ones.' }, { at: r.add, say: r.o + ' and ' + r.add + ' is ' + (r.o + r.add) + '. The tens stay ' + r.t + '. That is ' + r.ans + '!' }]; },
      steps: function (G, slip) { var o = [], i; for (i = 0; i < G.r.add; i++) o.push({ drag: 'bee' + i, to: slip ? 'tens' : 'ones' }); return o; },
      check: function (r, d) { return !d.t && d.o === r.add; }, trap: function (r, d) { return !d.o && d.t === r.add; }, ready: function (r, d) { return d.t + d.o > 0; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 26, 100, 98, 3, true), look = '', hist = [], spot = function (i) { return tensAt(i, r.t + d.t); }, helper = function () { return X.teach >= 1 || X.help; }, home = [[11, 98], [30, 99], [49, 98], [68, 99], [20, 115], [39, 116], [58, 115], [77, 116]], held = -1, line = [], trail = [], pops = 0;
        var still = function () { look = ''; }, B = home.map(function (h, i) { var sp = X.g(st.sprite({ id: 'bee' + i, html: picOf('<g class="k-bob" style="animation-delay:-' + (i * 0.31).toFixed(2) + 's">' + bee('fly') + '</g>', 11, 11), w: 11, h: 11, x: h[0], y: h[1], z: 14, drag: true, kind: 'bee', value: i, label: 'A bee that wants to go to bed' }));
          sp.el.addEventListener('pointerdown', function () { if (st.locked || X.won() || !X.started()) return; held = i; line = []; trail = []; }); return sp; });
        var free = function () { var l = line; line = []; held = -1; l.forEach(function (k) { if (hist.every(function (q) { return q.who.indexOf(k) < 0; })) B[k].home(); }); };
        // the bees that follow the leader: they join when the finger touches them, and keep their place in the line
        st.el.addEventListener('pointermove', function (e) { if (held < 0) return; if (!e.buttons && e.pointerType === 'mouse') { free(); return; } var p = st.toUnits(e.clientX, e.clientY); trail.unshift([p.x, p.y]); if (trail.length > 260) trail.pop(); B.forEach(function (b, k) { if (k === held || line.indexOf(k) >= 0 || b.el.classList.contains('sk-hidden')) return; if (Math.hypot(home[k][0] - p.x, home[k][1] - p.y) < 5.4) { line.push(k); sound('pop'); fx.note(st, p.x, p.y - 8, line.length + 1, '#fff2b0'); } }); });
        ['pointerup', 'pointercancel'].forEach(function (t) { st.el.addEventListener(t, function () { if (held >= 0) root.setTimeout(free, 0); }); });
        frames(V.sprite.el, function (dt, t) { if (held < 0 || !line.length) return; line.forEach(function (k, i) { var need = (i + 1) * 7.4, far = 0, j, at = trail[trail.length - 1] || home[k]; for (j = 1; j < trail.length; j++) { far += Math.hypot(trail[j][0] - trail[j - 1][0], trail[j][1] - trail[j - 1][1]); if (far >= need) { at = trail[j]; break; } } var b = B[k], q = 1 - Math.exp(-dt * 13); b.moveTo(b.x + (at[0] - b.x) * q, b.y + (at[1] + Math.sin(t / 130 + i * 1.3) * 1.3 - b.y) * q, { jump: true }); }); });
        var bring = function (sp, where) {
          var who = [sp.value].concat(line), room = where === 'o' ? 10 - r.o - d.o : 10 - r.t - d.t; line = []; held = -1; still(); X.wave += 1;
          who.slice(room).forEach(function (k) { B[k].home(); }); who = who.slice(0, Math.max(0, room)); if (!who.length) { sp.home(); sound('no'); X.say(where === 'o' ? 'All ten beds are full!' : 'No more hooks here!'); X.draw(); return; }
          hist.push({ who: who, where: where }); who.forEach(function (k, j) { if (B[k].zoneRef) B[k].zoneRef._remove(B[k]); B[k].hide(); X.sk.after(j * 90, function () { sound('pop'); }); }); d[where] += who.length; d.moved = true; pops = who.length;
          if (where === 'o') fx.boom(st, 'spark', ONE[0], ONE[1], { n: 12 }); else { fx.boom(st, 'ring', spot(r.t + d.t - 1)[0], spot(r.t + d.t - 1)[1], { colors: ['#ffe6a0'] }); X.say(who.length > 1 ? who.length + ' bees, ' + who.length + ' hooks! Each one calls 9 friends.' : 'One hook, one whole comb! 9 friends come too.'); }
          if (helper()) fx.note(st, where === 'o' ? ONE[0] : 32, 40, where === 'o' ? '+' + who.length : '+' + who.length * 10, '#ffffff'); if (where === 'o') X.say(X.askFor()); X.draw();
        };
        st.zone({ id: 'tens', x: 1, y: 35, w: 61.5, h: 45, look: 'ghost', layout: 'free', accepts: 'bee', label: 'The tens room', showLabel: false, onDrop: function (sp) { bring(sp, 't'); } }); st.zone({ id: 'ones', x: 65, y: 35, w: 34, h: 45, look: 'ghost', layout: 'free', accepts: 'bee', label: 'The ones room', showLabel: false, onDrop: function (sp) { bring(sp, 'o'); } });
        X.key('back', '↩', 92, 13, false, 'Send the last bees out again', function () { still(); if (!hist.length) { sound('no'); return; } var q = hist.pop(); d[q.where] -= q.who.length; d.moved = d.t + d.o > 0; sound('tick'); q.who.forEach(function (k) { B[k].show(); B[k].home(); }); pops = 0; }, 5, 98, 11);
        poke(X, function () { return [r.t + d.t, r.o + d.o]; }, 'to');
        return {
          draw: function () {
            if (!X.started()) return; var t = r.t + d.t, o = r.o + d.o, s = STYLE + night(X), on = helper() || look || X.won(), up = look === 'loud', c = LOOKS[SKY];
            s += '<g ' + (up ? 'class="k-shake"' : '') + '>' + room(1.5, 61, 'tens') + tens(t, { fresh: r.t, pop: pops && d.t > 0, up: up, wake: X.poked }) + '</g>' + room(66, 32.5, 'ones') + light(X, 71, 46) + P.at(ONE[0], ONE[1], 1, '<g class="hh-br">' + comb(rad(t), o, { fresh: r.o, last: pops && d.o ? o - 1 : -1, up: up || X.poked === 'o' }) + '</g>');
            s += cards(64, 84, d.moved && !on ? ['?', '?'] : [t, o], [TENS, ONES]); if (X.won()) s += zzz(46, 42, 5, 0) + zzz(90, 46, 5, 1.2);
            home.forEach(function (h, i) { s += P.at(h[0], h[1] + 10.500, 0.9, P.flower(0, 0, 1, ['#ff9fb8', '#ffffff', '#ffd1a8', '#cbb2ff'][i % 4])); });
            s += D.oval(92, 121, 7, 1, 'rgba(10,20,30,.25)') + P.at(92, 115.500, 0.38, bear(up ? 'wow' : 'sleep')) + (up ? '' : zzz(95, 109, 3.4, 0.5)); pops = 0; V.set(s);
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || look) return null; if (d.t || d.o > r.add) return [94, 103]; if (d.o === r.add) return null; for (var i = 0; i < 8; i++) if (!B[i].el.classList.contains('sk-hidden')) return [home[i][0] + 2, home[i][1] + 5]; return null; },
          miss: function () { var v = r.n + d.t * 10 + d.o; look = d.t ? 'loud' : 'soft'; if (d.t) { fx.shake(st, 1.6); pillows(st, 32, 60); fx.boom(st, 'smoke', 92, 108, { n: 8 }); X.say(v + ' bees? Pillow fight! Nobody can sleep.'); } else X.say(d.o < r.add ? 'Only ' + word(d.o, 'bee') + ' came home. Somebody is still out!' : 'That is ' + d.o + ' bees. One too many wants a bed!'); later(X, 5000, still); },
          win: function () { X.say('Everybody has a bed. Listen, they hum!'); [0, 1, 2].forEach(function (k) { X.sk.after(300 + k * 520, function () { fx.boom(st, 'ring', k === 1 ? 32 : ONE[0], 58, { colors: ['#ffe9a8'], size: 1.7 }); sound(k === 2 ? 'ding' : 'tick'); }); }); }
        };
      }
    },
    // the comb is full at ten: a blanket, and off it goes to the tens
    tuck: {
      read: function (o, nm) { var t = Math.floor(o.n / 10), n = o.n % 10; if (!int(o.n, 11, 88) || !n || !int(o.add, 1, 9) || n + o.add < 10) fail('honeyhive', nm + ' needs `n` (with some ones) and `add` that together make a new ten'); return { n: o.n, add: o.add, t: t, o: n, need: 10 - n, ans: o.n + o.add, trap: n + o.add }; },
      data: function (G) { return { t: G.r.t, o: G.r.o, left: G.r.add }; },
      say: function () { return 'Touch every bee that is still up. When the comb is full, pull the blanket over it!'; },
      ask: function (G) { return word(G.r.n, 'bee') + ' are in bed. ' + G.r.add + ' more are still up. Tuck them all in!'; },
      action: 'Good night!',
      win: function (G) { var r = G.r, o = r.ans % 10; return r.n + ' + ' + r.add + ' = ' + r.ans + '. ' + r.need + ' bees filled the comb. ' + (o ? o + ' started a new one.' : 'None were left.'); },
      why: function (G) { var r = G.r; return 'A comb has ten beds, and ' + r.trap + ' bees sit on it! Ten ones make a new ten. Pull the blanket.'; },
      how: function (G) { var r = G.r; return ['Touch a bee and it flies to bed.', { at: r.need, say: 'Ten beds are full. Pull the blanket: a new ten!' }]; },
      lesson: function (G) { var r = G.r, l = r.add - r.need, a = ['The comb has ten beds. ' + r.o + (r.o === 1 ? ' is' : ' are') + ' full, so ' + r.need + (r.need === 1 ? ' is' : ' are') + ' free.', { at: r.need, say: r.need + ' bees fill it. Ten ones! Blanket on, and it hangs with the tens.' }]; a.push({ at: r.add + 1, say: l ? l + (l === 1 ? ' bee is' : ' bees are') + ' left for a new comb. ' + (r.t + 1) + ' tens and ' + word(l, 'one') + ' is ' + r.ans + '.' : 'No bee is left. ' + (r.t + 1) + ' tens and 0 ones is ' + r.ans + '.' }); return a; },
      steps: function (G, slip) { var r = G.r; return slip ? [{ tap: 'buzz', times: r.add }] : [{ tap: 'buzz', times: r.need }, { tap: 'seal' }].concat(r.add > r.need ? [{ tap: 'buzz', times: r.add - r.need }] : []); },
      check: function (r, d) { return !d.left && d.t === r.t + 1 && d.o === r.ans % 10; }, trap: function (r, d) { return !d.left && d.t === r.t && d.o === r.trap; }, ready: function (r, d) { return d.left < r.add; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 26, 100, 98, 3, true), M = K.view(X, 0, 26, 100, 98, 6, true), look = '', last = -1, pull = 0, grab = false, fly = null, helper = function () { return X.teach >= 1 || X.help; }, size = r.t + 1, R = rad(size), heap = function (i) { var k = i - 10, row = k < 4 ? 0 : k < 7 ? 1 : 2, c = k - [0, 4, 7][row], n = [4, 3, 2][row]; return [ONE[0] + (c - (n - 1) / 2) * 4.2, ONE[1] - R * 4.6 - 2.4 - row * 3.4]; }, to = function (i) { if (i > 9) return heap(i); var q = bed(R, i); return [ONE[0] + q[0], ONE[1] + q[1]]; };
        K.hot(X, 'buzz', 20, 104, 9.6, 9.6, 'A bee that is still up', function () { if (!d.left) { sound('no'); X.say('Everybody is in. Good night!'); return; } look = ''; last = d.o; d.o += 1; d.left -= 1; d.moved = true; sound('pop'); fx.fly(st, '', F.at || [20, 104], to(last), { html: picOf(bee('fly'), 11, 11), size: 9, ms: 420, high: 9 }); if (helper()) fx.note(st, ONE[0], ONE[1] - 15, d.o, '#fff2b0'); if (d.o === 10) { sound('ding'); X.say('Ten! The comb is full. Pull the blanket over it.'); fx.boom(st, 'ring', ONE[0], ONE[1], { colors: ['#ffe6a0'], size: 1.3 }); } else if (d.o > 10) X.say(helper() ? 'No bed for this one! Pull the blanket first.' : 'Oof! No bed for this one.'); });
        var F = K.flock(X, 'buzz', [3, 92, 62, 30], r.add, { r: 6.4 });
        var seal = X.key('seal', 'Blanket on!', 82, 32, true, 'Pull the blanket over a full comb', function () {
          if (d.o < 10) { sound('no'); X.say('Not yet! ' + word(10 - d.o, 'bed') + (d.o === 9 ? ' is' : ' are') + ' still empty.'); pull = 0; return; } look = ''; d.o -= 10; d.t += 1; last = -1; pull = 0; grab = false; if (B) B.style.pointerEvents = 'none'; sound('ding'); sound('toot'); fx.boom(st, 'spark', ONE[0], ONE[1], { n: 20 }); if (!fx.calm) { fly = { k: 0, i: d.t - 1 }; } fx.note(st, 38, 52, 'a new ten!', '#ffffff');
        }, 4.4, 98.8, 11.4);
        // the blanket itself: take its edge and pull it down. Let go too early and it rolls up again
        var B = K.touch(st, { x: 68, y: 40, w: 28, h: 38, z: 9, on: function () { return X.started() && !X.won() && d.o >= 10; }, relative: true, value: function () { return pull; }, start: function (p) { grab = Math.abs(p[0] - ONE[0]) < 9 && p[1] < ONE[1] - R * 4 + 13 + pull * 18; if (!grab) K.nope(st, p[0], p[1]); else sound('tick'); }, want: function (x, y) { if (!grab) return NaN; var k = clamp((y - (ONE[1] - R * 2.4)) / (R * 6), 0, 1); if (k > 0.93) { grab = false; var sp = st.sprites.seal; if (sp) sp.el.click(); return NaN; } return k; }, set: function (v) { pull = v; paint(); } });
        if (B) ['pointerup', 'pointercancel'].forEach(function (t) { B.addEventListener(t, function () { if (grab) { grab = false; sound('tick'); } if (fx.calm) { pull = 0; paint(); } }); });
        // what moves by itself: the blanket that rolls up, the comb that slides over, the pile that wobbles
        var paint = function () {
          if (!X.started()) return; var s = STYLE, i, full = d.o >= 10, loud = look === 'pile', q; if (fly) { var a = ONE, b = tensAt(fly.i, size), k = fly.k < 0.25 ? 0 : (fly.k - 0.25) / 0.75, e = k * k * (3 - 2 * k); s += P.at(a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e - Math.sin(e * Math.PI) * 7, 1 + Math.sin(Math.min(1, fly.k * 4) * Math.PI) * 0.08, comb(R, 10, { quilt: fly.i })); }
          if (!fly || fly.k > 0.5) s += P.at(ONE[0], ONE[1], 1, '<g class="' + (full ? '' : 'hh-br') + '">' + comb(R, Math.min(10, d.o), { fresh: d.t === r.t ? r.o : 0, last: last < 10 ? last : -1, up: loud || X.poked === 'o', quilt: full ? d.t : null, pull: full ? pull : null }) + '</g>');
          if (full) { var yb = ONE[1] - R * 0.8 + R * 5.1 * pull + 1; s += '<g class="' + (pull ? '' : 'k-glow') + '">' + D.circ(ONE[0], yb, 2.5, '#fffaf0', 'stroke="#e8623c" stroke-width=".6"') + D.path('M' + n2(ONE[0] - 1.1) + ' ' + n2(yb - 0.5) + 'l1.100 1.200 1.100 -1.200', 'none', 'stroke="#e8623c" stroke-width=".7"') + '</g>'; }
          for (i = 10; i < d.o; i++) { q = heap(i); if (loud) q = [ONE[0] + (i - 10 - (d.o - 11) / 2) * 6.4, 76]; s += P.at(q[0], q[1], 0.5, '<g class="' + (loud ? 'k-shake' : 'k-bob') + '" style="animation-duration:' + (loud ? 0.5 : 0.8 + (i % 3) * 0.2) + 's">' + bee('wow') + '</g>'); } last = -1; M.set(s);
        };
        frames(V.sprite.el, function (dt) { if (pull && !grab) { pull = Math.max(0, pull - dt * 4); paint(); } if (fly) { fly.k += dt / 0.95; if (fly.k >= 1) { fly = null; sound('pop'); fx.boom(st, 'dust', tensAt(d.t - 1, size)[0], 50, { n: 7, size: 0.7, colors: ['#ffe6a0', '#ffffff'] }); X.draw(); } paint(); } });
        poke(X, function () { return [d.t, d.o, size]; }, 'to');
        return {
          draw: function () {
            if (!X.started()) return; F.sync(d.left); var s = STYLE + night(X), on = helper() || look || X.won(), full = d.o >= 10, sum;
            s += room(1.5, 61, 'tens') + tens(d.t, { size: size, wake: X.poked, skip: function (i) { return fly && i === fly.i; } }) + room(66, 32.5, 'ones') + light(X, 71, 46) + cards(64, 84, d.moved && !on ? ['?', '?'] : [d.t, d.o], [TENS, ONES]);
            sum = d.t > r.t ? (d.t * 10) + (d.o ? ' + ' + d.o + ' = ' + (d.t * 10 + d.o) : '') : r.n + ' + ' + (d.o - r.o) + ' = ' + (r.t * 10 + d.o); if (on && d.moved) s += P.plank(27, 84, sum.length * 2.7 + 8, 8, sum, 5);
            // the lamp that keeps them up, and the bees around it
            s += P.glow(34, 106, 26, '#ffd77a', d.left ? 0.6 : 0.2) + P.lamp(34, 122, 1.15, d.left > 0); if (d.left) F.list().slice(0, d.left).forEach(function (a) { s += P.at(a[0], a[1], 0.92, '<g class="k-bob" style="animation-duration:' + (0.9 + (a[2] % 4) * 0.2) + 's;animation-delay:-' + (a[2] * 0.37).toFixed(2) + 's">' + bee('fly') + '</g>'); });
            s += D.oval(86, 121, 8, 1, 'rgba(10,20,30,.25)') + P.at(86, 114.500, 0.42, bear(look === 'pile' ? 'wow' : 'sleep')) + (look === 'pile' ? '' : zzz(90, 107, 3.4, 0.5)); if (X.won()) s += zzz(46, 42, 5, 0); if (full && !X.won()) seal.show(); else seal.hide(); V.set(s); paint();
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || look) return null; if (d.o >= 10) return X.teach >= 2 ? [ONE[0] + 2, ONE[1] - 2] : [86, 105]; if (!d.left) return null; var a = F.list()[0]; return a ? [a[0] + 2, a[1] + 5] : null; },
          miss: function () { if (d.left) { look = 'some'; X.say(word(d.left, 'bee') + (d.left === 1 ? ' is' : ' are') + ' still dancing around the lamp!'); } else { look = 'pile'; X.say(d.o - 10 ? 'Timber! Still ' + r.ans + ' bees, but ' + (d.o - 10) + ' of them have no bed.' : 'Ten in one comb, and no blanket. Brrr!'); fx.shake(st, 1.3); fx.boom(st, 'dust', ONE[0], 76, { n: 14 }); } later(X, 5000, function () { look = ''; }); },
          win: function () { X.say(r.ans + ' bees, all tucked in. Hmmmmm...'); [0, 1, 2].forEach(function (k) { X.sk.after(300 + k * 520, function () { fx.boom(st, 'ring', k === 1 ? ONE[0] : 32, 58, { colors: ['#ffe9a8'], size: 1.7 }); sound(k === 2 ? 'ding' : 'tick'); }); }); }
        };
      }
    },
    // ten bees less: one whole comb comes off its honey
    hum: {
      read: function (o, nm) { var t = Math.floor(o.n / 10); if (!int(o.n, 10, 99)) fail('honeyhive', nm + ' needs `n` (10 to 99)'); return { n: o.n, t: t, o: o.n % 10, ans: o.n - 10, trap: o.n - 1 }; },
      data: function (G) { return { t: 0, o: 0, b: digits(G.r.n) }; },
      say: function () { return 'Bring Mumble 10 bees. Then tap the number board until it is right!'; },
      ask: function (G) { return word(G.r.n, 'bee') + ' are home. 10 go down to hum. How many stay?'; },
      action: 'Hum!',
      win: function (G) { var r = G.r; return '10 less than ' + r.n + ' is ' + r.ans + '. One ten left, and the ' + (r.o === 1 ? 'one' : 'ones') + ' did not move.'; },
      why: function (G) { var r = G.r; return 'The board says ' + r.trap + ', that is only 1 less. Look at the beds: ' + word(r.t - 1, 'ten') + ' and ' + word(r.o, 'one') + '!'; },
      how: function (G) { return ['A comb with a blanket is 10 bees. Pull it down to Mumble.', { at: 1, say: 'One whole ten is gone. Tap the tens card on the board.' }]; },
      lesson: function (G) { var r = G.r; return [r.n + ' is ' + word(r.t, 'ten') + ' and ' + word(r.o, 'one') + '. 10 less means one ten less.', { at: 1, say: 'One comb goes. ' + (r.t === 1 ? 'No tens are left.' : r.t + ' tens become ' + (r.t - 1) + '.') }, { at: 2, say: 'Only the tens card turns. The ' + r.o + (r.o === 1 ? ' one stays.' : ' ones stay.') + ' That is ' + r.ans + '!' }]; },
      steps: function (G, slip) { return [{ drag: 'comb' + (G.r.t - 1), to: 'bear' }, { tap: slip ? 'card1' : 'card0' }]; },
      check: function (r, d) { return d.t === 1 && !d.o && num(d.b) === r.ans; }, trap: function (r, d) { return d.t === 1 && !d.o && num(d.b) === r.trap; }, ready: function (r, d) { return d.t + d.o > 0; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 26, 100, 98, 3, true), Z = K.view(X, 0, 26, 100, 98, 13, true), look = '', hist = [], R = rad(r.t), helper = function () { return X.teach >= 1 || X.help; }, CH = R * 8 + 3.4, snapped = {}, N = board(X, 83.5, 92, -1, ['tens', 'ones'], function (i) { look = ''; hist.push('c' + i); d.moved = true; });
        var left = function () { return [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(function (i) { return i < r.t && hist.indexOf(i) < 0; }); }, openOne = function () { var l = left(); return !r.o && d.o ? l[l.length - 1] : -1; };
        var html = function (i, o) { return picOf('<g class="hh-br" style="animation-delay:-' + (i * 0.43).toFixed(2) + 's">' + comb(R, o ? 10 - d.o : 10, { quilt: o ? null : i }) + '</g>', R * 5, CH); };
        var C = [], i; for (i = 0; i < r.t; i++) { var q = tensAt(i, r.t); C.push(X.g(st.sprite({ id: 'comb' + i, html: html(i), w: Math.max(9.8, R * 5), h: CH, x: q[0], y: q[1], z: 14, drag: true, kind: 'ten', value: i, label: 'A comb with 10 bees' }))); }
        var one = X.g(st.sprite({ id: 'one', html: picOf('<g class="k-bob">' + bee('sleep', '#9ad48a') + '</g>', 11, 11), w: 11, h: 11, x: 90, y: 70, z: 15, drag: true, kind: 'one', label: 'One single bee' })), nest = function () { var l = left(), q; if (r.o) return [ONE[0] + 9.5, ONE[1] + 13]; q = l.length ? tensAt(l[l.length - 1], r.t) : [50, 60]; return [q[0] + 3, q[1] + R * 4 + 1]; };
        var loose = function () { return r.o > d.o && !X.won(); }, seat = function () { var ok = loose(); if (ok) { var q = nest(); one.setHome(q[0], q[1]); one.moveTo(q[0], q[1]); if (X.started()) one.show(); } else one.hide(); };
        st.zone({ id: 'bear', x: 1, y: 82, w: 67, h: 40, look: 'ghost', layout: 'free', label: 'Mumble\'s bed', showLabel: false, onDrop: function (sp) {
          look = ''; X.wave += 1; if (sp.kind === 'ten') { sp.home(); sp.hide(); hist.push(sp.value); d.t += 1; sound('toot'); fx.boom(st, 'star', 36, 92, { n: 12 }); fx.note(st, 36, 84, '10 bees!', '#fff2b0'); } else { hist.push(-1); d.o += 1; sound('tick'); fx.note(st, 36, 84, '1 bee', '#fff2b0'); sp.home(); } d.moved = true; seat(); X.say(X.askFor()); X.draw();
        } });
        X.key('back', '↩', 83.5, 24, false, 'Undo the last one', function () { look = ''; if (!hist.length) { sound('no'); return; } var q = hist.pop(); if (q === 'c0' || q === 'c1') { N.turn(+q.charAt(1), 1); } else if (q < 0) d.o -= 1; else { d.t -= 1; C[q].show(); } d.moved = hist.length > 0; sound('tick'); seat(); }, 5, 110, 11);
        poke(X, function () { return [0, r.o ? r.o - d.o : 0]; }, 'o');
        // honey is sticky: it stretches, and it pulls back until it snaps
        frames(V.sprite.el, function (dt, t) {
          var s = '', any = false; C.concat([one]).forEach(function (sp, k) { if (sp.el.classList.contains('sk-hidden')) return; var hx = sp.homeX, hy = sp.homeY, l = Math.hypot(sp.x - hx, sp.y - hy), held = sp.el.classList.contains('sk-held'); if (l < 1.5 || !held) { snapped[k] = false; return; } if (snapped[k]) return; if (l > 24) { snapped[k] = true; sound('pop'); fx.boom(st, 'splash', (hx + sp.x) / 2, (hy + sp.y) / 2, { n: 16, size: 0.7, colors: ['#ffc928', '#ffe38f', '#f29b1d'] }); fx.note(st, sp.x, sp.y - 14, 'plop!', '#ffe38f'); return; }
            any = true; var w = sp === one ? 1.2 : R * 2, top = sp === one ? 0 : R * 4; [-1, 0, 1].forEach(function (c) { var x1 = hx + c * w, y1 = hy - top, x2 = sp.x + c * w * 0.7, y2 = sp.y - top * 0.95, th = Math.max(0.5, 2.6 - l * 0.085); s += D.path('M' + n2(x1 - th) + ' ' + n2(y1) + 'Q' + n2((x1 + x2) / 2 - th * 0.2) + ' ' + n2((y1 + y2) / 2 + 2) + ' ' + n2(x2 - th * 0.7) + ' ' + n2(y2) + 'h' + n2(th * 1.4) + 'Q' + n2((x1 + x2) / 2 + th * 0.2) + ' ' + n2((y1 + y2) / 2 + 2) + ' ' + n2(x1 + th) + ' ' + n2(y1) + 'z', '#ffc42e', 'stroke="#e08e18" stroke-width=".25"'); }); });
          Z.set(any ? s : '');
        });
        seat();
        var BX = 36, note = function (x, y, s, d1) { return '<g class="hh-z" style="animation-delay:' + d1 + 's;animation-duration:2.200s">' + D.circ(x, y, s, '#fff2b0') + D.path('M' + n2(x + s * 0.8) + ' ' + y + 'v' + n2(-s * 4) + 'l' + n2(s * 1.6) + ' ' + n2(s * 0.9), 'none', 'stroke="#fff2b0" stroke-width="' + n2(s * 0.5) + '"') + '</g>'; };
        return {
          draw: function () {
            if (!X.started()) return; var l = left(), o1 = openOne(), t = l.length - (o1 >= 0 ? 1 : 0), o = r.o ? r.o - d.o : d.o ? 10 - d.o : 0, s = STYLE + night(X), on = helper() || look || X.won(), n = d.t * 10 + d.o, k, slept = X.won(), mood = slept ? 'sleep' : look === 'band' || look === 'board' ? 'wow' : 'awake';
            C.forEach(function (sp, i) { var op = i === o1; if (sp.__op !== op + '' + d.o) { sp.__op = op + '' + d.o; sp.set({ html: html(i, op), w: Math.max(9.8, R * 5), h: CH }); } });
            s += room(1.5, 61, 'tens') + tens(0, { size: r.t }) + room(66, 32.5, 'ones') + light(X, 71, 46) + (r.o ? P.at(ONE[0], ONE[1], 1, '<g class="hh-br">' + comb(R, r.o - d.o - (loose() ? 1 : 0), { up: X.poked === 'o' }) + '</g>') : P.at(ONE[0], ONE[1], 1, comb(R, 0, {}))) ;
            // Mumble in his bed, with everybody who came to hum
            s += '<g transform="translate(' + (BX - 50) + ' 0)">' + D.rect(17, 90, 66, 20, '#7a4722', 4) + D.rect(19, 92, 62, 18, '#945b30', 3) + D.oval(50, 105, 27, 8.5, '#fffaf0') + D.oval(50, 104, 24, 7, '#e8eefb') + '<g class="' + (look === 'band' ? 'k-shake' : 'hh-br') + '">' + P.at(50, 104.500, 0.78, bear(mood)) + '</g>'; for (k = 0; k < 5; k++) s += D.rect(19 + k * 12.4, 113, 12.5, 12, QUILT[k % 5][k % 2], 0) + D.circ(25.2 + k * 12.4, 119, 2, QUILT[(k + 2) % 5][0], 'opacity=".5"'); s += D.rect(18, 111, 64, 3.400, '#ffffff', 1.600) + D.rect(15.4, 97, 4, 27, '#7a4722', 1.600) + D.rect(80.6, 97, 4, 27, '#7a4722', 1.600) + '</g>';
            for (k = 0; k < Math.min(n, 30); k++) { var a = k < 10 ? k : k % 10, ring = Math.floor(k / 10), an = Math.PI * (1.04 + 0.92 * (Math.min(n, 10) === 1 ? 0.5 : a / (Math.min(n, 10) - 1))), rx = 30 + ring * 3, ry = 19 + ring * 6, bx = BX + Math.cos(an) * rx, by = 106 + Math.sin(an) * ry; s += P.at(clamp(bx, 4, 68), by, 0.62, '<g class="k-bob" style="animation-duration:' + (slept ? 2.6 : 0.9) + 's;animation-delay:-' + (k * 0.21).toFixed(2) + 's">' + bee(slept ? 'sleep' : look === 'band' ? 'wow' : 'yay', CAPS[k % 4]) + '</g>'); if (k % 3 === 0 && !slept) s += note(clamp(bx + 4, 6, 68), by - 4, 0.9, k * 0.2); }
            if (slept) s += zzz(BX + 16, 95, 6, 0); if (look === 'tiny') s += D.text(BX + 6, 92, 'bz.', 4, '#5a3210', 'middle', '#fffaf0'); s += N.draw([TENS, ONES]); V.set(s);
          },
          begin: function () { seat(); },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || look) return null; if (d.o || d.t > 1 || num(d.b) !== r.n && num(d.b) !== r.ans) return [86, 115]; if (d.t) return num(d.b) === r.ans ? null : [N.at(0)[0] + 2, N.at(0)[1] + 5]; var q = tensAt(r.t - 1, r.t); return [q[0] + 2, q[1] + 5]; },
          miss: function () { var n = d.t * 10 + d.o; if (n === 10) { look = 'board'; X.say(num(d.b) === r.n ? 'The board still says ' + r.n + '. But 10 bees left!' : 'The board says ' + num(d.b) + '. Go and count the beds!'); fx.shake(st, 0.8); later(X, 5000, function () { look = ''; }); return; } look = n < 10 ? 'tiny' : 'band'; X.say(n === 1 ? 'Bz. One bee? Mumble cannot even hear it!' : n < 10 ? 'Only ' + n + ' bees. That is no lullaby!' : n + ' bees? That is a rock band! Mumble is wide awake.'); if (n > 10) fx.shake(st, 1.8); else fx.boom(st, 'dust', 42, 92, { n: 5, size: 0.6 }); later(X, 5000, function () { look = ''; }); },
          win: function () { one.hide(); X.say('Hmmmmm. Mumble is asleep! ' + word(r.ans, 'bee') + (r.ans === 1 ? ' stays' : ' stay') + ' home.'); [0, 1, 2, 3].forEach(function (k) { X.sk.after(200 + k * 460, function () { fx.boom(st, 'ring', 36, 100, { colors: ['#fff2b0'], size: 1.3 + k * 0.3 }); sound(k === 3 ? 'ding' : 'tick'); }); }); }
        };
      }
    },
    // a whole hive of a hundred, by balloon
    move: {
      read: function (o, nm) {
        var h = Math.floor(o.n / 100), t = Math.floor(o.n / 10) % 10, n = o.n % 10, sg = o.by === 100 ? 1 : o.by === -100 ? -1 : 0; if (!int(o.n, 100, 999) || !sg || (sg > 0 && h > 8)) fail('honeyhive', nm + ' needs `n` (100 to 999) and `by` 100 or -100'); var slip = o.slip || 'tens', k = slip === 'ones' ? 'o' : 't'; if ((k === 't' ? t : n) + sg < 0 || (k === 't' ? t : n) + sg > 9) fail('honeyhive', nm + ': the slip "' + slip + '" does not fit this number');
        return { n: o.n, sg: sg, h: h, t: t, o: n, ans: o.n + 100 * sg, slip: k, trap: o.n + sg * (k === 't' ? 10 : 1) };
      },
      data: function (G) { return { h: 0, t: 0, o: 0, b: digits(G.r.n) }; },
      say: function (G) { return (G.r.sg > 0 ? 'Which balloon brings one hundred? Drag it to the tree.' : 'Drag one hundred bees into the basket.') + ' Then tap the number board until it is right!'; },
      ask: function (G) { var r = G.r; return word(r.n, 'bee') + ' are home. 100 ' + (r.sg > 0 ? 'more move in' : 'move away') + '. How many now?'; },
      action: 'Up, up!',
      win: function (G) { var r = G.r; return r.n + (r.sg > 0 ? ' + ' : ' − ') + '100 = ' + r.ans + '. One hive of a hundred ' + (r.sg > 0 ? 'more' : 'less') + '. Tens and ones stay the same.'; },
      why: function (G) { var r = G.r, a = r.h + r.sg; return 'The board says ' + r.trap + '. But only a hive moved! Now there ' + (a === 1 ? 'is 1 hive' : 'are ' + (a || 'no') + ' hives') + ', and the ' + (r.slip === 't' ? 'tens' : 'ones') + ' stayed the same.'; },
      how: function (G) { return G.r.sg > 0 ? ['A hive is 100 bees, a comb is 10, a bee is 1.', { at: 1, say: 'One more hive! Now tap the hundreds card.' }] : ['A hive is 100 bees, a comb is 10, a bee is 1.', { at: 1, say: 'One hive less! Now tap the hundreds card.' }]; },
      lesson: function (G) { var r = G.r, a = r.h + r.sg; return [r.n + ' is ' + word(r.h, 'hundred') + ', ' + word(r.t, 'ten') + ' and ' + word(r.o, 'one') + '.', { at: 1, say: '100 ' + (r.sg > 0 ? 'more' : 'less') + ' is one whole hive ' + (r.sg > 0 ? 'more' : 'less') + '. ' + (a ? word(r.h, 'hundred') + (r.h === 1 ? ' becomes ' : ' become ') + a + '.' : 'No hundreds are left.') }, { at: 2, say: 'Only the hundreds card turns. Tens and ones stay. That is ' + r.ans + '!' }]; },
      steps: function (G, slip) { return [{ drag: 'hive', to: 'home' }, { tap: slip ? (G.r.slip === 't' ? 'card1' : 'card2') : 'card0' }]; },
      check: function (r, d) { return d.h === r.sg && !d.t && !d.o && num(d.b) === r.ans; }, trap: function (r, d) { return d.h === r.sg && !d.t && !d.o && num(d.b) === r.trap; }, ready: function (r, d) { return !!(d.h || d.t || d.o); },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 26, 100, 98, 3, true), look = '', hist = [], rise = 0, helper = function () { return X.teach >= 1 || X.help; }, plus = r.sg > 0, HK = 0.76, CR = 1.18, N = board(X, 50, 84, r.sg, ['hundreds', 'tens', 'ones'], function (i) { look = ''; hist.push('c' + i); d.moved = true; });
        var hiveAt = function (i) { return [8.8 + (i % 3) * 12.4, 52 + Math.floor(i / 3) * 12.8]; }, combAt = function (i) { return [48 + (i % 4) * 7, 47.6 + Math.floor(i / 4) * 11.4]; }, O1 = [87.2, 58.500];
        var balloon = function (c, body, tag) { var g = P.grad([P.light(c, 0.55), c, P.dark(c, 0.2)], 'ball'); return g.def + '<g class="k-bob" style="animation-duration:3s">' + D.path('M-3.400 -7.600L-2.600 .6M3.400 -7.600L2.600 .6M0 -7V.6', 'none', 'stroke="#fffaf0" stroke-width=".4"') + D.oval(0, -13, 7.6, 7.8, g.url) + D.path('M-3.500 -19.800q-3.600 7 -.9 13.600M3.500 -19.800q3.600 7 .9 13.600', 'none', 'stroke="' + P.light(c, 0.5) + '" stroke-width=".8" opacity=".7"') + D.oval(-3, -16, 1.4, 2.2, '#ffffff', 'opacity=".5"') + K.txt(0, -11, tag, 6, '#ffffff') + body + '</g>'; };
        var bits = { hive: P.at(0, 11.200, 1, hive(HK)), comb: P.at(0, 5.6, 1, comb(CR, 10, { quilt: 0 })), bee: P.at(0, 3.4, 0.8, bee('fly', '#7fb8f0')) }, tag = { hive: 100, comb: 10, bee: 1 }, key = { hive: 'h', comb: 't', bee: 'o' }, SP = {};
        // plus: three balloons with somebody in them. minus: the last hive, the last comb and the last bee can go
        var now = function () { return { h: r.h + d.h, t: r.t + d.t, o: r.o + d.o }; }, place = function () { if (plus) return; var n = now(), at = { hive: n.h && hiveAt(n.h - 1), comb: n.t && combAt(n.t - 1), bee: n.o && [O1[0] + 6, O1[1] + 13] }; ['hive', 'comb', 'bee'].forEach(function (k) { var q = at[k], sp = SP[k]; if (!q) { sp.hide(); return; } var y = k === 'hive' ? q[1] - 5.4 : q[1]; sp.setHome(q[0], y); sp.moveTo(q[0], y); if (X.started()) sp.show(); }); };
        ['hive', 'comb', 'bee'].forEach(function (k, i) {
          var c = ['#f28a3c', '#ff7f97', '#7a8ff0'][i]; SP[k] = X.g(st.sprite({ id: k, html: plus ? picOf(balloon(c, bits[k], tag[k]), 20, 33.4, '-10 -21.500 20 33.400') : k === 'hive' ? picOf(hive(HK), 10.6, 12.4, '-5.300 -11.600 10.600 12.400') : k === 'comb' ? picOf(comb(CR, 10, { quilt: Math.max(0, r.t - 1) }), 9.8, 11.4) : picOf('<g class="k-bob">' + bee('sleep', '#7fb8f0') + '</g>', 10.5, 10.5), w: plus ? 17 : k === 'hive' ? 10.6 : k === 'comb' ? 9.8 : 10.5, h: plus ? 28.4 : k === 'hive' ? 12.4 : k === 'comb' ? 11.4 : 10.5, x: plus ? 14 + i * 26 : 10 + i * 30, y: plus ? 108.6 : 60, z: 14, drag: true, kind: k, value: tag[k], label: k === 'hive' ? 'A hive with 100 bees' : k === 'comb' ? 'A comb with 10 bees' : 'One bee' }));
        });
        var go = function (sp) { var k = sp.kind, f = key[k]; look = ''; X.wave += 1; sp.home(); if ((plus && now()[f] >= 9) || Math.abs(d[f]) >= 4) { sound('no'); X.say(plus ? 'That room is full!' : 'The basket is full!'); return; } d[f] += r.sg; hist.push(f); d.moved = true; sound(k === 'hive' ? 'toot' : 'pop'); var n = now(), at = f === 'h' ? hiveAt(n.h - (plus ? 1 : 0)) : f === 't' ? combAt(n.t - (plus ? 1 : 0)) : O1; if (plus) { fx.boom(st, 'dust', at[0], at[1], { n: 9, colors: ['#ffffff', '#ffe6a0'] }); fx.note(st, at[0], at[1] - 10, '+' + sp.value, '#fff2b0'); } else { fx.boom(st, 'dust', 50, 104, { n: 9, colors: ['#ffffff', '#ffe6a0'] }); fx.note(st, 50, 94, '−' + sp.value, '#fff2b0'); } place(); X.say(X.askFor()); X.draw(); };
        st.zone(plus ? { id: 'home', x: 1, y: 35, w: 98, h: 45, look: 'ghost', layout: 'free', label: 'The tree', showLabel: false, onDrop: go } : { id: 'home', x: 14, y: 88, w: 68, h: 35, look: 'ghost', layout: 'free', label: 'The basket', showLabel: false, onDrop: go });
        X.key('back', '↩', 92.500, 13, false, 'Undo the last one', function () { look = ''; if (!hist.length) { sound('no'); return; } var q = hist.pop(); if (q.length > 1) { N.turn(+q.charAt(1), -r.sg); } else d[q] -= r.sg; d.moved = hist.length > 0; sound('tick'); place(); }, 5, 97, 11);
        K.touch(st, { x: 1.5, y: 37, w: 39.5, h: 42, z: 7, on: function () { return X.started() && !X.won(); }, tap: function (x, y) { var n = now(), i, q; for (i = 0; i < n.h; i++) { q = hiveAt(i); if (Math.abs(x - q[0]) < 5.500 && y < q[1] + 1 && y > q[1] - 12) { sound('toot'); fx.note(st, q[0], q[1] - 11, 'hmmmmm', '#fff2b0'); stir(X, 'h' + i); return undefined; } } return null; } });
        K.touch(st, { x: 74.6, y: 37, w: 24, h: 42, z: 7, on: function () { return X.started() && !X.won(); }, tap: function (x, y) { if (Math.abs(x - O1[0]) < 6 && Math.abs(y - O1[1]) < 9.500) { sound('tick'); fx.note(st, O1[0], O1[1] - 9, now().o ? 'bzz?' : 'no one home', '#fff2b0'); stir(X, 'o'); return undefined; } if (Math.abs(x - 80) < 4 && Math.abs(y - 45.5) < 5) { sound('ding'); stir(X, 'l'); return undefined; } return null; } });
        place();
        frames(V.sprite.el, function (dt) { if (!plus && X.won() && rise < 60) { rise += dt * (4 + rise); X.draw(); } });
        return {
          draw: function () {
            if (!X.started()) return; var n = now(), s = STYLE + night(X), on = helper() || look || X.won(), i, q, lone = !plus && !X.won(), moved = d.h === r.sg && !d.t && !d.o;
            s += room(1.5, 39.5, 'hundreds') + room(43.6, 28.4, 'tens') + room(74.6, 24, 'ones'); for (i = 0; i < 9; i++) { q = hiveAt(i); if (i % 3 === 0) s += D.rect(3.4, q[1], 35.6, 1, '#c98a3c', 0.5); if (i < n.h - (lone ? 1 : 0)) s += P.at(q[0], q[1], 1, X.poked === 'h' + i ? '<g class="k-shake">' + hive(HK) + P.at(0, -1.6, 0.42, bee('wow', '#ff8fa8')) + '</g>' : '<g class="hh-br" style="animation-delay:-' + (i * 0.4).toFixed(1) + 's">' + hive(HK) + '</g>'); }
            for (i = 0; i < n.t - (lone ? 1 : 0); i++) { q = combAt(i); s += P.at(q[0], q[1], 1, comb(CR, 10, { quilt: i })); } s += P.at(O1[0], O1[1], 1, '<g class="hh-br">' + comb(1.95, n.o - (lone && n.o ? 1 : 0), { fresh: plus ? r.o : null, up: X.poked === 'o' }) + '</g>') + light(X, 80, 45.500);
            s += N.draw([HUNS, TENS, ONES]);
            if (!plus) { // the basket under two balloons
              var b = '', w = P.grad(['#d9a05c', '#a86a35']), y = 116 - rise; b += w.def + D.path('M22 ' + (y - 6) + 'L22.500 ' + (y - 22) + 'M78 ' + (y - 6) + 'L77.700 ' + (y - 22), 'none', 'stroke="#fffaf0" stroke-width=".7"') + [[22.5, '#ff7f97'], [77.7, '#7a8ff0']].map(function (v) { var g = P.grad([P.light(v[1], 0.55), v[1], P.dark(v[1], 0.2)], 'ball'); return g.def + '<g class="k-bob" style="animation-duration:3s">' + D.oval(v[0], y - 25, 7, 7.600, g.url) + D.oval(v[0] - 2.600, y - 28, 1.300, 2, '#ffffff', 'opacity=".5"') + '</g>'; }).join('');
              for (i = 0; i < -d.h; i++) b += P.at(50 + (i - (-d.h - 1) / 2) * 11, y - 5.6, 1, hive(HK)); for (i = 0; i < -d.t; i++) b += P.at(38 - i * 6, y - 9, 1, comb(CR, 10, { quilt: i })); for (i = 0; i < -d.o; i++) b += P.at(63 + i * 5, y - 9, 0.7, bee(look ? 'wow' : 'yay', CAPS[i % 4]));
              b += D.path('M19 ' + (y - 6) + 'h62l-3.500 12h-55z', w.url, 'stroke="#7a4722" stroke-width=".6"') + D.path('M20 ' + (y - 2) + 'h60M21.500 ' + (y + 2) + 'h57', 'none', 'stroke="#7a4722" stroke-width=".5" opacity=".6"') + D.rect(17.500, y - 7.400, 65, 2.600, '#e6b36f', 1.300, 'stroke="#7a4722" stroke-width=".5"') + P.plank(50, y + 1.400, 30, 5.600, moved && on ? '100 bees' : 'needs 100', 4); s += '<g class="' + (look === 'off' ? 'k-shake' : '') + '">' + b + '</g>';
            } else if (X.won()) s += D.text(50, 101, '100 new friends!', 6, '#5a2f6b', 'middle', '#fffaf0') + P.at(50, 114, 0.55, bear('yay')) + D.oval(50, 122.4, 9, 1, 'rgba(10,20,30,.2)'); V.set(s);
          },
          begin: function () { place(); },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || look) return null; var here = d.h === r.sg && !d.t && !d.o, v = num(d.b), q = N.at(0); if (d.t || d.o || (d.h && !here) || (v !== r.n && v !== r.ans)) return [94, 102]; if (here) return v === r.ans ? null : [q[0] + 2, q[1] + 5]; var sp = SP.hive; return [sp.x + 2, sp.y + (plus ? 9 : 4)]; },
          miss: function () { var v = Math.abs(d.h * 100 + d.t * 10 + d.o); if (v === 100) { look = 'board'; X.say(num(d.b) === r.n ? 'The board still says ' + r.n + '. But a whole hive moved!' : 'The board says ' + num(d.b) + '. Count the hives, combs and bees!'); fx.shake(st, 0.8); later(X, 5000, function () { look = ''; }); return; } look = 'off'; if (plus) { X.say(v < 100 ? 'Only ' + v + ' came? We baked 100 cakes!' : v + ' came! We only have 100 cakes.'); [0, 1, 2, 3, 4, 5].forEach(function (i) { fx.fly(st, '🧁', [10 + i * 16, 30], [14 + i * 14, 119], { size: 9, ms: 700 + i * 130, high: 6, spin: 200 }); }); } else { X.say(v < 100 ? 'Only ' + v + (v === 1 ? ' bee' : ' bees') + ' in the basket. ' + (100 - v) + ' seats are empty!' : v + ' bees! The basket will not go up.'); fx.shake(st, 1.2); } later(X, 5000, function () { look = ''; }); },
          win: function () { SP.hive.hide(); SP.comb.hide(); SP.bee.hide(); if (plus) { fx.fly(st, '', [14, 100], [30, -16], { html: picOf(balloon('#f28a3c', '', 'bye'), 20, 33.4, '-10 -21.500 20 33.400'), size: 26, ms: 1500, high: 4 }); } X.say(plus ? 'Welcome! Now ' + r.ans + ' bees live here.' : 'Bye bye, hundred! ' + r.ans + ' bees stay.'); [0, 1, 2].forEach(function (k) { X.sk.after(300 + k * 450, function () { fx.boom(st, 'ring', 20, 58, { colors: ['#ffe9a8'], size: 1.500 }); sound(k === 2 ? 'ding' : 'tick'); }); }); }
        };
      }
    }
  };
  // a poke for fun: whoever is poked wakes up for a moment, grumbles, and sleeps on. rooms: 't' (the tens room), 'o' (the ones room)
  function stir(X, what) { X.poked = what; X.draw(); X.sk.after(1300, function () { if (X.poked === what) { X.poked = null; X.draw(); } }); }
  function poke(X, now, rooms) {
    [['t', 1.5, 61], ['o', 66, 32.5]].forEach(function (q) { if (rooms.indexOf(q[0]) < 0) return; K.touch(X.stage, { x: q[1], y: 37, w: q[2], h: 42, z: 7, on: function () { return X.started() && !X.won(); }, tap: function (x, y) {
      var n = now(), i, c; if (q[0] === 't') { for (i = 0; i < n[0]; i++) { c = tensAt(i, Math.max(n[0], n[2] || 0)); if (Math.abs(x - c[0]) < 5.8 && Math.abs(y - c[1]) < 9.8) { sound('toot'); fx.note(X.stage, c[0], c[1] - 8, ['shh!', 'hey!', 'huh?'][i % 3], '#fff2b0'); stir(X, 't' + i); return undefined; } } return null; }
      if (Math.abs(x - 71) < 4 && Math.abs(y - 46) < 5) { sound('ding'); fx.boom(X.stage, 'spark', 71, 46, { n: 14 }); stir(X, 'l'); return undefined; }
      if (Math.abs(x - ONE[0]) < 6.8 && y > ONE[1] - 15 && y < ONE[1] + 11) { sound('tick'); fx.note(X.stage, ONE[0], ONE[1] - 10, n[1] ? 'bzz?' : 'no one home', '#fff2b0'); stir(X, 'o'); return undefined; } return null; } }); });
  }

  var CHARMS = ['🌙', '⭐', '🌸', '🍯', '🍀', '🎀'];
  S.shell.add('honeyhive', function (spec) {
    SKY = LOOKS[spec.sky] ? spec.sky : 'meadow';
    var via = function (name) { return function (G, slip) { var v = MODES[G.r.kind][name]; return typeof v === 'function' ? v(G, slip) : v; }; };
    return K.build('honeyhive', spec, {
      picks: CHARMS, pickKey: 'caps', pickLabel: 'Hang this over the beds', lines: ['What shines over the beds?', 'Tickle Mumble 3 times!'], intro: 'Pick a night light. Then tickle the bear!',
      host: '🐝', hostLabel: 'Hum the queen bee', emoji: '🐝', done: 'Good night, hive!', last: 'Last lights. You can do it!', askSize: 4.4, cheerAt: [50, 31],
      read: function (o, name) { if (!MODES[o.kind]) fail('honeyhive', name + ' needs `kind`: ' + Object.keys(MODES).join(', ')); var r = MODES[o.kind].read(o, name); r.kind = o.kind; return r; },
      data: via('data'), say: via('say'), ask: via('ask'), win: via('win'), why: via('why'), how: via('how'), lesson: via('lesson'), steps: via('steps'), action: via('action'),
      check: function (r, d) { return MODES[r.kind].check(r, d); }, trap: function (r, d) { return MODES[r.kind].trap(r, d); }, ready: function (r, d) { var f = MODES[r.kind].ready; return f ? f(r, d) : !!d.moved; },
      scene: function (X) {
        var st = X.stage, W = K.view(X, 0, 26, 100, 98, 4, true), n = 0, h, draw, win;
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 44, h: 34, x: 50, y: 76, label: 'Mumble the bear', hand: [60, 84], onTap: function (k) { n = k; fx.boom(st, 'star', 50, 60, { n: 6 + k * 5 }); fx.note(st, 74, 58, ['hm?', 'hihi!', 'HAHAHA!'][k - 1], '#ffffff'); if (k > 1) fx.shake(st, k * 0.5); } });
        h = MODES[X.r.kind].scene(X); fx.weather(st, SKY === 'autumn' ? 'leaves' : SKY === 'blossom' ? 'petals' : 'fireflies', { rate: 0.4, z: 2 }); draw = h.draw; win = h.win;
        h.draw = function () {
          if (X.started()) { W.set(''); draw(); return; } var up = X.step() === 1;
          W.set(STYLE + room(12, 76, 'good night', 38, 54, 0.8) + (up ? D.pic(X.pick(), 26, 52, 9, 'class="k-bob"') + D.pic(X.pick(), 74, 52, 9, 'class="k-bob"') : '') + '<g class="' + (n ? 'k-shake' : 'hh-br') + '">' + P.at(50, 76, 1.05, bear(n > 1 ? 'yay' : n ? 'wow' : 'sleep')) + '</g>' + D.path('M16 90q34 -9 68 0v4q-34 4 -68 0z', '#ff9aa8') + D.path('M16 90q34 -9 68 0v1.800q-34 -8 -68 0z', '#ffffff') + (n ? '' : zzz(70, 60, 6, 0)) + P.at(30, 71, 0.8, bee(n ? 'wow' : 'sleep', '#7fb8f0')) + P.at(74, 73, 0.8, bee(n > 1 ? 'yay' : 'sleep', '#9ad48a')));
        };
        h.win = function () { win(); if (X.index === X.total - 1) X.sk.after(1700, function () { fx.finale(X, ['#ffe38f', '#ff9aa8', '#b9a0ff']); }); };
        return h;
      }
    });
  });
})();
