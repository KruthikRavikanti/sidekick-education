/* Sidekick game shell: sheepdog. Sheepdog Rope. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Biscuit, a huge shaggy sheepdog, runs a rope round the sheep in a mountain meadow. The rope is the way round, the grass is what is inside.
     rope: 20, square: true          pull one corner. All four sides use the rope: 5 each.                        trap: 10 (shares it over two sides)
     rope: 30, two: 10               two sides are 10. Pull the wall: the other two are 5 each.                   trap: 10 (does not split what is left)
     rope: 24, tri: [9, 8]           a pen with three sides, on a hinge. The third side is 7.                     trap: 15 (takes away only one side)
     rope: 16, goal: 12              the rope stays 16. Pull the pen wider and it gets lower. Make 12 squares.    trap: 1 (how wide the trap pen is)
     rope: 16, goal: 'most'          or 'least': the most or the least grass one rope can hold.                   trap: 2
     grass: 12, goal: 'short'        the grass stays 12 squares and the rope changes. Find the shortest rope.     trap: 1
     pen: [9, 6]                     order rope and grass for this pen: 30 round, 54 inside.                      trap: swapped (54 and 30)
     long: 8, grass: 48              a hidden side in the fog: 8 long, 48 squares. It is 6 wide.                  trap: 16 (uses the rope rule)
     long: 8, rope: 24               8 long, 24 of rope. It is 4 wide.                                            trap: 3 (uses the grass rule)
   Round keys: one of the lines above, unit ('feet', 'meters'...); teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), sky ('morning', 'noon', 'sunset', 'fog'), hats (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, sky = 'morning', serial = 0;
  var SKIES = { morning: ['#74c7ee', '#cfeefa', '#a7b8e2', '#8bcf6a', '#5fae4b'], noon: ['#3f9fe0', '#aee3f7', '#93a8dc', '#a4d65e', '#6fb544'], sunset: ['#f08a6a', '#ffd9a0', '#b58cc0', '#b9c659', '#7fa03f'], fog: ['#7f93c9', '#dfe6f2', '#a5b2d4', '#8fc49a', '#5d9c78'] };

  K.look('sheepdog', { world: 'sky|none|0||wood|4', host: '🐶', fx: 'whoosh', face: function (m) { serial += 1; return '<clipPath id="sdf' + serial + '"><rect x="-14" y="-20" width="128" height="118" rx="24"/></clipPath><g clip-path="url(#sdf' + serial + ')">' + dog(50, 52, 3.700, m === 'oh' ? 'wow' : m === 'yay' ? 'happy' : 'calm') + '</g>'; }, art: function (p) {
    var c = SKIES[sky] || SKIES.morning, T = p.T, y = p.top + 44, g = P.grad([c[0], c[1]]), h1 = P.grad([P.light(c[3], 0.25), c[3]]), h2 = P.grad([c[3], c[4]]), s = g.def + h1.def + h2.def, i;
    s += '<rect width="100" height="' + T + '" fill="' + g.url + '"/>' + P.sun(86, p.top - 9, 4.600) + P.cloud(20, p.top - 5, 1, '#ffffff', 'opacity=".9"') + P.cloud(60, p.top - 2, 0.7, '#ffffff', 'opacity=".8"');
    s += P.mountain(16, y, 60, 46, c[2]) + P.mountain(80, y, 70, 54, c[2]) + P.mountain(47, y, 50, 34, P.dark(c[2], 0.12));
    s += D.path('M0 ' + (y - 4) + 'Q22 ' + (y - 13) + ' 48 ' + (y - 5) + 'T100 ' + (y - 9) + 'V' + T + 'H0Z', h1.url) + p.pic('🛖', 9, y - 10, 8); [22, 27, 88, 94].forEach(function (x, k) { s += P.pine(x, y - 6 - (k % 2), 0.55 + (k % 2) * 0.12, P.dark(c[4], 0.25)); });
    s += D.path('M0 ' + (y + 4) + 'Q40 ' + (y - 6) + ' 100 ' + (y + 5) + 'V' + T + 'H0Z', h2.url); if (sky === 'fog') s += '<g opacity=".55">' + P.cloud(14, y + 2, 2.600) + P.cloud(52, y + 6, 2.800) + P.cloud(90, y + 1, 2.600) + '</g>';
    if (p.H < 100) return s + sheep(14, 50, 1.300) + sheep(87, 52, 1.500) + sheep(72, 44, 0.9) + dog(48, 34, 1.950, 'happy') + D.path('M22 46q26 20 54 -2', 'none', 'stroke="#8a5a20" stroke-width="3.400"') + D.path('M22 46q26 20 54 -2', 'none', 'stroke="#f2c063" stroke-width="2.200" stroke-dasharray="2.400 .7"') + '<style>.lk-cover .lk-ch{display:none!important}</style>';
    for (i = 0; i < 9; i++) s += P.flower(3 + p.rnd() * 94, T - 2 - p.rnd() * 6, 0.45, ['#ff7aa2', '#ffffff', '#ffd23f', '#b388eb'][i % 4]); return s + P.grass(0, T - 1, 100, P.dark(c[4], 0.15), 44);
  } });

  // a sheep. x, y is the middle. mood: happy, wow, sad
  var sheep = function (x, y, s, mood, more) {
    var o = '<path d="M-2.400 4v3.600M2.400 4v3.600" stroke="#4a3b57" stroke-width="1.100" stroke-linecap="round"/>', i; for (i = 0; i < 9; i++) { var a = i / 9 * 6.283; o += D.circ(4.200 * Math.cos(a), 3.300 * Math.sin(a), 2.300, i % 2 ? '#fffaf0' : '#f1e6d6'); } o += D.oval(0, 0, 4.600, 3.800, '#fffaf0');
    o += D.oval(-3.400, -1.600, 1.500, 0.8, '#4a3b57', 'transform="rotate(-24 -3.400 -1.600)"') + D.oval(3.400, -1.600, 1.500, 0.8, '#4a3b57', 'transform="rotate(24 3.400 -1.600)"') + D.oval(0, 0.3, 2.500, 3.200, '#4a3b57') + D.circ(-0.95, -0.4, 0.7, '#ffffff') + D.circ(0.95, -0.4, 0.7, '#ffffff') + D.circ(-0.85, mood === 'sad' ? -0.1 : -0.4, 0.34, '#1f1530') + D.circ(1.050, mood === 'sad' ? -0.1 : -0.4, 0.34, '#1f1530') + D.circ(0, -2.900, 1.500, '#fffaf0') + D.circ(-1.300, -2.500, 1.100, '#fffaf0') + D.circ(1.300, -2.500, 1.100, '#fffaf0');
    o += mood === 'wow' ? D.oval(0, 1.900, 0.6, 0.8, '#ffb7c5') : mood === 'sad' ? D.path('M-.9 2.200q.9 -.8 1.800 0', 'none', 'stroke="#ffb7c5" stroke-width=".4"') : D.path('M-.9 1.600q.9 .9 1.800 0', 'none', 'stroke="#ffb7c5" stroke-width=".45"'); return P.at(x, y, s, more ? '<g ' + more + '>' + o + '</g>' : o);
  };
  // Biscuit. x, y is the middle of his head. His hair hides his eyes, until something surprises him
  var dog = function (x, y, s, mood, hat, more) {
    var W = '#fffdf8', G = '#8d9bb5', a = P.grad(['#ffffff', W, '#dfe3ee'], 'ball'), b = P.grad([P.light(G, 0.3), G, P.dark(G, 0.15)], 'ball'), o = a.def + b.def, i, k, up = mood === 'wow';
    for (i = 0; i < 12; i++) { k = i / 12 * 6.283; o += D.circ(9.500 * Math.cos(k), 18 + 8 * Math.sin(k), 5, Math.sin(k) < 0.2 && Math.cos(k) > -0.2 || i > 9 ? b.url : a.url); } o += D.oval(0, 18, 10.500, 9, a.url) + D.oval(-5.500, 28, 4, 2.600, a.url) + D.oval(5.500, 28, 4, 2.600, a.url) + D.path('M-6.500 28.400v1.600M-4.500 28.400v1.600M4.500 28.400v1.600M6.500 28.400v1.600', 'none', 'stroke="#b9c0d2" stroke-width=".5"');
    for (i = 0; i < 4; i++) { o += D.circ(-9.400 - (i % 2) * 0.8, -3 + i * 2.800, 3, b.url) + D.circ(9.400 + (i % 2) * 0.8, -3 + i * 2.800, 3, b.url); } for (i = 0; i < 11; i++) { k = i / 11 * 6.283; o += D.circ(7 * Math.cos(k), 6 * Math.sin(k) + 0.4, 4, a.url); } o += D.oval(0, 0, 9, 8, a.url);
    o += D.path('M-5 11.500q5 3.600 10 0', 'none', 'stroke="#e4572e" stroke-width="2"') + D.circ(0, 14, 1.700, '#ffd23f', 'stroke="#c98a12" stroke-width=".4"');
    o += D.oval(-3, 5, 3.600, 2.900, '#ffffff') + D.oval(3, 5, 3.600, 2.900, '#ffffff') + D.path('M-2.600 1.600q2.600 -1.400 5.200 0 .2 2.400 -2.600 3 -2.800 -.6 -2.600 -3z', '#2b2438') + D.oval(-0.9, 2, 0.8, 0.4, '#8b84a0') + (up ? D.oval(0, 8, 1.700, 2, '#7a3550') : D.path('M-3 6.400q3 2.200 6 0', 'none', 'stroke="#5b4a63" stroke-width=".7"') + (mood === 'calm' ? '' : D.path('M-1.600 7.200h3.200v2.400q-1.600 2 -3.200 0z', '#ff7f96')));
    if (up) o += D.circ(-3.600, -2.400, 2.600, '#ffffff', 'stroke="#c9cede" stroke-width=".3"') + D.circ(3.600, -2.400, 2.600, '#ffffff', 'stroke="#c9cede" stroke-width=".3"') + D.circ(-3.300, -2.200, 1.200, '#2b2438') + D.circ(3.300, -2.200, 1.200, '#2b2438') + D.circ(-2.900, -2.700, 0.4, '#ffffff') + D.circ(3.700, -2.700, 0.4, '#ffffff');
    for (i = -3; i <= 3; i++) { var ln = up ? -13.500 - (3 - Math.abs(i)) * 0.8 : 1.600 - Math.abs(i) * 0.7; o += D.path('M' + (i * 2.100 - 1.900) + ' -6.600Q' + (i * 2.500 - 2) + ' ' + (ln - 3) + ' ' + i * 2.600 + ' ' + ln + 'Q' + (i * 2.500 + 1.900) + ' ' + (ln - 3) + ' ' + (i * 2.100 + 1.900) + ' -6.600z', i % 2 ? '#eef1f8' : '#ffffff', 'stroke="#c4cbdc" stroke-width=".35"'); }
    o += D.circ(-4.600, -6.600, 3, a.url) + D.circ(4.600, -6.600, 3, a.url) + D.circ(-1.600, -7.800, 3.200, a.url) + D.circ(1.800, -7.700, 3.200, a.url); return P.at(x, y, s, more ? '<g ' + more + '>' + o + '</g>' : o) + (hat ? D.pic(hat, x, y - (up ? 14 : 11) * s, 8.500 * s) : '');
  };
  var pile = function (x, y, n) { var s = '', i, k = Math.min(16, n); for (i = 0; i < k; i++) { var r = Math.floor((Math.sqrt(8 * i + 1) - 1) / 2), c = i - r * (r + 1) / 2; s += D.circ(x + (c - r / 2) * 2.400, y - (5 - r) * 1.700, 1.300, i % 2 ? '#9bd15a' : '#7cbf3f', 'stroke="#4f8f2a" stroke-width=".3"'); } return s; };

  S.shell.add('sheepdog', function (spec) {
    sky = spec.sky || 'morning';
    return K.build('sheepdog', spec, {
      picks: ['🎩', '👑', '🧢', '🎀', '🌻', '🎓'], pickKey: 'hats', pickLabel: 'Put this hat on Biscuit', lines: ['Pick a hat for Biscuit!', 'Where are his eyes? Tap him 3 times!'], intro: 'Pick a hat for Biscuit. Then tap him!',
      host: '🐶', hostLabel: 'Biscuit the sheepdog', emoji: '🐑', done: 'Every sheep is safe!', last: 'Last pen. You can do it!', askSize: 4.300, cheerAt: [44, 31],
      read: function (o, name) {
        var bad = function (t) { fail('sheepdog', name + ' ' + t); }, int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, r = { trap: o.trap, unit: o.unit || 'feet', lo: 1 };
        if (o.pen) { r.kind = 'both'; r.l = o.pen[0]; r.w = o.pen[1]; if (!int(r.l, 2, 14) || !int(r.w, 2, 9)) bad('needs `pen: [long, wide]`, up to 14 by 9'); r.round = 2 * (r.l + r.w); r.inside = r.l * r.w; if (r.round === r.inside) bad('needs a pen whose rope and grass are different numbers'); return r; }
        if (o.long) { r.kind = 'hide'; r.h = o.long; r.rope = o.rope; r.grass = o.grass; r.ans = o.grass ? o.grass / o.long : o.rope / 2 - o.long; r.hi = Math.max(r.ans, o.trap) + 2; }
        else if (o.goal) {
          r.kind = 'same'; r.rope = o.rope; r.grass = o.grass; r.goal = o.goal; r.list = []; var i, half = o.rope / 2; if (o.rope) for (i = 1; i < half; i++) r.list.push([i, half - i]); else for (i = 1; i <= o.grass; i++) if (o.grass % i === 0) r.list.push([i, o.grass / i]);
          var f = r.list.map(function (q) { return o.rope ? q[0] * q[1] : 2 * (q[0] + q[1]); }), want = o.goal === 'most' || o.goal === 'long' ? Math.max.apply(null, f) : o.goal === 'least' || o.goal === 'short' ? Math.min.apply(null, f) : o.goal; r.want = want; r.f = f; r.ans = f.indexOf(want); r.start = o.start ? r.list.map(function (q) { return q[0]; }).indexOf(o.start) : f.length - 1; if (r.start < 0) bad('needs a `start` width this pen can have'); r.trapAt = r.list.map(function (q) { return q[0]; }).indexOf(o.trap); if (r.ans < 0 || r.trapAt < 0 || f[r.trapAt] === want) bad('needs a `goal` this rope or grass can make, and a `trap` width that makes something else'); if (f[r.start] === want) r.start = r.trapAt; r.lo = 0; r.hi = f.length - 1; return r;
        } else if (o.square) { r.kind = 'side'; r.shape = 'square'; r.rope = o.rope; r.ans = o.rope / 4; r.known = []; r.times = 4; }
        else if (o.two) { r.kind = 'side'; r.shape = 'rect'; r.rope = o.rope; r.h = o.two; r.ans = o.rope / 2 - o.two; r.known = [o.two, o.two]; r.times = 2; }
        else if (o.tri) { r.kind = 'side'; r.shape = 'tri'; r.rope = o.rope; r.a = o.tri[0]; r.b = o.tri[1]; r.ans = o.rope - r.a - r.b; r.known = [r.a, r.b]; r.times = 1; r.lo = Math.abs(r.a - r.b) + 1; }
        else bad('needs one of pen, long, goal, square, two, tri');
        if (r.kind === 'side') r.hi = r.shape === 'tri' ? r.a + r.b - 1 : Math.max(r.ans, o.trap) + 1;
        r.from = (r.shape === 'tri' ? [5, 6, 4, 10] : [3, 2, 4, 6]).filter(function (v) { return v !== r.ans && v !== o.trap && v >= r.lo && v <= r.hi; })[0]; if (!int(r.ans, r.lo, 20) || !int(o.trap, r.lo, 20) || o.trap === r.ans || r.hi < Math.max(r.ans, o.trap)) bad('needs a whole-number side and a different `trap`, both from ' + r.lo + ' to 20'); return r;
      },
      data: function (G) { var r = G.r; return r.kind === 'both' ? { r: 0, g: 0, on: 0 } : { n: r.kind === 'same' ? r.start : r.from }; },
      say: function (G) { var r = G.r; return r.kind === 'both' ? 'Slide the rope sign and the grass sign.' : r.kind === 'same' ? (r.rope ? 'Pull the wall. The rope never gets longer!' : 'Pull the wall. The grass stays the same!') : 'Pull the wall to the right size.'; },
      ask: function (G) {
        var r = G.r, U = r.unit || 'feet'; if (r.kind === 'both') return 'This pen is ' + r.l + ' ' + r.unit + ' by ' + r.w + ' ' + r.unit + '. Order the rope and the grass!';
        if (r.kind === 'hide') return r.grass ? r.grass + ' square ' + U + ' of grass. One side is ' + r.h + ' ' + U + '. Find the other!' : r.rope + ' ' + U + ' of rope go round. One side is ' + r.h + ' ' + U + '. Find the other!';
        if (r.kind === 'same') return r.goal === 'most' ? 'Same rope! Which pen has the most grass?' : r.goal === 'least' ? 'Same rope! Which pen has the least grass?' : r.goal === 'short' ? r.grass + ' squares of grass. Use the shortest rope!' : r.goal === 'long' ? r.grass + ' squares of grass. Use the longest rope!' : 'Same rope! Make room for ' + r.goal + ' sheep, one on each square.';
        return r.shape === 'square' ? 'Biscuit has ' + r.rope + ' ' + U + ' of rope. Make a square pen!' : r.shape === 'rect' ? r.rope + ' ' + U + ' of rope. Two sides are ' + r.h + ' ' + U + '. Find the other two!' : r.rope + ' ' + U + ' of rope. Two sides are ' + r.a + ' and ' + r.b + ' ' + U + '. Find the third!';
      },
      action: 'Go, Biscuit!',
      win: function (G) { var r = G.r; return r.kind === 'both' ? 'Rope: ' + r.l + ' + ' + r.w + ' + ' + r.l + ' + ' + r.w + ' = ' + r.round + '. Grass: ' + r.l + ' × ' + r.w + ' = ' + r.inside + '.' : r.kind === 'hide' ? (r.grass ? r.h + ' × ' + r.ans + ' = ' + r.grass + '.' : r.h + ' + ' + r.ans + ' + ' + r.h + ' + ' + r.ans + ' = ' + r.rope + '.') : r.kind === 'same' ? (r.rope ? r.list[r.ans].slice().sort(function (a, b) { return a - b; }).join(' × ') + ' = ' + r.want + ' squares, with the same rope.' : 'The same grass, but only ' + r.want + ' of rope!') : r.shape === 'square' ? r.rope + ' ÷ 4 = ' + r.ans + '. Each side is ' + r.ans + ' ' + (r.unit || 'feet') + '.' : r.shape === 'rect' ? r.h + ' + ' + r.h + ' + ' + r.ans + ' + ' + r.ans + ' = ' + r.rope + '.' : r.a + ' + ' + r.b + ' + ' + r.ans + ' = ' + r.rope + '.'; },
      why: function (G) { var r = G.r; return r.kind === 'both' ? 'Rope goes round the outside. Grass fills the squares inside.' : r.kind === 'hide' ? (r.grass ? 'Grass is inside, so think: ' + r.h + ' times what is ' + r.grass + '?' : 'Rope goes round all four sides. It is not the squares inside.') : r.kind === 'same' ? (r.rope ? 'The rope is the same, but the grass is not!' : 'The grass is the same, but the rope is not!') : r.shape === 'square' ? 'A square has four sides. Share the rope over all four.' : r.shape === 'rect' ? 'What is left is for two sides. Split it!' : 'Take away both sides you know, not just one.'; },
      // what to do, for "Watch one first!"
      how: function (G) { var r = G.r; return r.kind === 'both' ? ['The rope goes round the pen. Set it first.', { at: 1 + Math.floor(r.round / 10) + r.round % 10, say: 'Then the grass: all the squares inside.' }] : r.kind === 'same' ? ['Pull the wall. The pen changes.', { at: 1, say: r.rope ? 'The rope stays the same. The grass does not!' : 'The grass stays the same. The rope does not!' }] : r.kind === 'hide' ? ['Fog hides one side. The sign has a clue.', { at: 1, say: 'Pull the wall to your answer.' }] : ['This rope goes all the way round.', { at: 1, say: 'Pull the wall until the sides use it all up.' }]; },
      // what a tutor would say, line by line, in "Let's do one together"
      lesson: function (G) {
        var r = G.r, q, h, taps = function (v) { return Math.floor(v / 10) + v % 10; }; if (r.kind === 'both') return ['The rope goes round. ' + r.l + ' and ' + r.w + ' is ' + (r.l + r.w) + '. Twice that is ' + r.round + '.', { at: 1 + taps(r.round), say: 'The grass is inside: ' + r.l + ' times ' + r.w + ' is ' + r.inside + '.' }];
        if (r.kind === 'hide') return r.grass ? ['The grass is inside, in rows.', r.h + ' times ' + r.ans + ' is ' + r.grass + '.', 'So the other side is ' + r.ans + '.'] : ['The rope goes round all four sides.', r.h + ' and ' + r.h + ' use up ' + 2 * r.h + '. That leaves ' + 2 * r.ans + '.', 'Two sides share it, so ' + r.ans + ' each.'];
        if (r.kind === 'same') { q = r.list[r.ans]; if (r.grass) return ['All these pens hold ' + r.grass + ' squares.', 'A long thin pen needs ' + r.f[0] + ' of rope.', q[0] + ' by ' + q[1] + ' needs only ' + r.want + '. That is the shortest!']; h = r.rope / 2; return ['Long and wide always make ' + h + ' here.', r.goal === 'least' ? 'A fat pen holds a lot: ' + r.list[Math.floor((h - 1) / 2)].join(' times ') + ' is ' + r.f[Math.floor((h - 1) / 2)] + '.' : '1 times ' + (h - 1) + ' is only ' + (h - 1) + '.', q[0] + ' times ' + q[1] + ' is ' + r.want + '.' + (r.goal === 'most' ? ' The square holds most!' : r.goal === 'least' ? ' Thin holds the least!' : '')]; }
        return r.shape === 'square' ? ['A square has 4 sides, all the same.', 'Share the rope: ' + r.rope + ' shared by 4 is ' + r.ans + '.'] : r.shape === 'rect' ? [r.h + ' and ' + r.h + ' use up ' + 2 * r.h + ' of the rope.', r.rope + ' take away ' + 2 * r.h + ' leaves ' + 2 * r.ans + '.', 'Two sides share it, so ' + r.ans + ' each.'] : [r.a + ' and ' + r.b + ' use up ' + (r.a + r.b) + ' of the rope.', r.rope + ' take away ' + (r.a + r.b) + ' leaves ' + r.ans + '.'];
      },
      steps: function (G, slip) {
        var r = G.r, d = [], put = function (v) { if (Math.floor(v / 10)) d.push({ tap: 'up10', times: Math.floor(v / 10) }); if (v % 10) d.push({ tap: 'up1', times: v % 10 }); };
        if (r.kind === 'both') { d.push({ tap: 'tab0' }); put(slip ? r.inside : r.round); d.push({ tap: 'tab1' }); put(slip ? r.round : r.inside); return d; }
        var to = r.kind === 'same' ? (slip ? r.trapAt : r.ans) : slip ? r.trap : r.ans, k = to - (r.kind === 'same' ? r.start : r.from); if (k) d.push({ tap: k > 0 ? 'more' : 'less', times: Math.abs(k) }); else d = to < r.hi ? [{ tap: 'more' }, { tap: 'less' }] : [{ tap: 'less' }, { tap: 'more' }]; return d;
      },
      check: function (r, d) { return r.kind === 'both' ? d.r === r.round && d.g === r.inside : r.kind === 'same' ? r.f[d.n] === r.want : d.n === r.ans; }, trap: function (r, d) { return r.kind === 'both' ? d.r === r.inside && d.g === r.round : r.kind === 'same' ? d.n === r.trapAt : d.n === r.trap; },
      ready: function (r, d) { return r.kind === 'both' ? d.r > 0 && d.g > 0 : d.moved; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 26, 100, 74, 3, true), taps = 0, go = false, pr = 0, mood = 'calm', x0 = r.kind === 'both' ? 8 : 13, by = r.kind === 'same' || r.kind === 'hide' ? 81.500 : 85, u, half = r.kind === 'same' && r.rope ? r.rope / 2 - 1 : 0; X.memo.flock = X.memo.flock || 0;
        u = r.kind === 'both' ? Math.min(60 / r.l, 46 / r.w, 7) : r.kind === 'same' ? (r.rope ? Math.min(60 / half, 47 / half) : Math.min(60 / r.grass, 47 / r.grass)) : r.shape === 'square' ? 47 / r.hi : r.shape === 'tri' ? Math.min(62 / (r.a + r.b * 0.75), 46 / r.b, 5) : Math.min(60 / r.hi, 46 / r.h, 7);
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 66, h: 60, x: 50, y: 60, label: 'Biscuit the sheepdog', hand: [60, 66], onTap: function (n) { taps = n; sound('toot'); fx.boom(st, 'smoke', 50, 42, { n: 6 + n * 5, colors: ['#ffffff', '#dfe3ee'] }); if (n === 3) { fx.boom(st, 'star', 50, 46, { n: 26 }); fx.shake(st, 1); } } });
        var tx = r.shape === 'tri' ? x0 + r.b * 0.75 * u : 0, live = function () { return X.started() && !X.won(); }, clip = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, show = function () { return X.teach >= 1 || X.help || X.won() || go; }, rest = function () { go = false; pr = 0; mood = 'calm'; };
        // the size of the pen now: [wide, tall]
        var size = function () { return r.kind === 'both' ? [r.l, r.w] : r.kind === 'same' ? r.list[d.n] : r.shape === 'square' ? [d.n, d.n] : [d.n, r.h]; };
        var apex = function () { var c = (r.a * r.a + r.b * r.b - d.n * d.n) / (2 * r.a * r.b), th = Math.acos(clip(c, -1, 1)); return [tx + Math.cos(th) * r.b * u, by - Math.sin(th) * r.b * u]; };
        var path = function () { if (r.shape === 'tri') return [[tx, by], [tx + r.a * u, by], apex()]; var q = size(); return [[x0, by], [x0 + q[0] * u, by], [x0 + q[0] * u, by - q[1] * u], [x0, by - q[1] * u]]; };
        // move
        var step = function (dv) { return function () { var v = d.n + dv; if (v < r.lo || v > r.hi) { sound('no'); return; } d.n = v; d.moved = true; rest(); sound(dv > 0 ? 'pop' : 'tick'); }; };
        if (r.kind !== 'both') { X.key('less', '◀ narrower', 27, 42, false, 'Make it one smaller', step(-1), 4.600, 108); X.key('more', 'wider ▶', 73, 42, true, 'Make it one bigger', step(1), 4.600, 108);
          K.touch(st, { x: 5, y: 28, w: 78, h: 62, z: 11, dir: 'h', on: live, at: function () { if (go) return null; if (r.shape === 'tri') return apex(); var q = size(); return [x0 + q[0] * u, by - q[1] * u * (r.shape === 'square' ? 1 : 0.5)]; }, value: function () { return d.n; },
            want: function (x, y) { if (r.shape === 'tri') { var th = Math.atan2(Math.max(1, by - y), x - tx); return clip(Math.round(Math.sqrt(r.a * r.a + r.b * r.b - 2 * r.a * r.b * Math.cos(th))), r.lo, r.hi); } var w = (x - x0) / u; if (r.kind === 'same') { var best = 0; r.list.forEach(function (q, i) { if (Math.abs(q[0] - w) < Math.abs(r.list[best][0] - w)) best = i; }); return best; } if (r.shape === 'square') w = Math.max(w, (by - y) / u); return clip(Math.round(w), r.lo, r.hi); },
            set: function (v) { X.wave += 1; d.n = v; d.moved = true; rest(); sound('pop'); X.say(X.askFor()); X.draw(); st.changed(); } });
        } else {
          var bump = function (dv) { return function () { var k = d.on ? 'g' : 'r', v = clip(d[k] + dv, 0, 150); if (v === d[k]) { sound('no'); return; } d[k] = v; d.moved = true; rest(); sound(Math.abs(dv) > 1 ? 'pop' : 'tick'); }; };
          X.key('down10', '− 10', 13, 21, false, '10 less', bump(-10), 4.600, 109); X.key('down1', '− 1', 37, 21, false, '1 less', bump(-1), 4.600, 109); X.key('up1', '+ 1', 63, 21, false, '1 more', bump(1), 4.600, 109); X.key('up10', '+ 10', 87, 21, false, '10 more', bump(10), 4.600, 109);
          [0, 1].forEach(function (i) { K.hot(X, 'tab' + i, 26.500 + i * 47, 95.500, 44, 12, i ? 'The grass order' : 'The rope order', function () { d.on = i; sound('tick'); }); var from = 0, px0 = 0;
            K.touch(st, { x: 4.500 + i * 47, y: 89.500, w: 44, h: 12, z: 11, relative: true, on: live, start: function (p) { d.on = i; from = d[i ? 'g' : 'r']; px0 = p[0]; X.draw(); }, value: function () { return d[i ? 'g' : 'r']; }, want: function (x) { var k = (x - px0) / 1.500; return clip(from + Math.round(k), 0, 150); }, set: function (v) { X.wave += 1; d[i ? 'g' : 'r'] = v; d.moved = true; rest(); sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } }); });
        }
        // -------- pictures
        var rope = function (pts, len, c) { // the rope, len units long, laid along the outline. A second lap goes a little outside the first
          var out = '', n = pts.length, i = 0, lap = 0, left = len * u, at = pts[0], cx = pts.reduce(function (a, q) { return a + q[0]; }, 0) / n, cy = pts.reduce(function (a, q) { return a + q[1]; }, 0) / n, off = function (q) { var k = lap * 1.700; return [q[0] + (q[0] > cx ? k : -k), q[1] + (q[1] > cy ? k : -k)]; }, dd = 'M' + pts[0][0] + ' ' + pts[0][1];
          while (left > 0.01 && lap < 4) { var a = pts[i % n], b = pts[(i + 1) % n], sd = Math.hypot(b[0] - a[0], b[1] - a[1]); if (sd < 0.01) break; var k = Math.min(1, left / sd), A = off(a), B = off(b); at = [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k]; dd += (lap && i % n === 0 ? 'L' + A[0] + ' ' + A[1] : '') + 'L' + at[0] + ' ' + at[1]; left -= sd; i += 1; if (i % n === 0) lap += 1; }
          out = D.path(dd, 'none', 'stroke="#7a4a14" stroke-width="2.200"') + D.path(dd, 'none', 'stroke="' + (c || '#f2c063') + '" stroke-width="1.400" stroke-dasharray="1.800 .5"'); return [out, at];
        };
        var field = function (q, fill, dirt, plain) { // grass squares, filled row by row from the bottom
          var s = D.rect(x0, by - q[1] * u, q[0] * u, q[1] * u, dirt ? '#c79a63' : '#b5e07a', 0.6), i, j, k = 0; if (plain) return s; for (j = 0; j < q[1]; j++) for (i = 0; i < q[0]; i++) { if (k < fill) s += D.rect(x0 + i * u + 0.15, by - (j + 1) * u + 0.15, u - 0.3, u - 0.3, (i + j) % 2 ? '#a5dc6a' : '#c3ea8d', 0.6) + (u > 3.800 && (i * 3 + j * 5) % 4 === 0 ? D.path('M' + (x0 + (i + 0.4) * u) + ' ' + (by - (j + 0.25) * u) + 'q.2 -1.400 .8 -1.600q-.1 .9 -.2 1.600', '#6fb544') : ''); else s += D.rect(x0 + i * u + 0.15, by - (j + 1) * u + 0.15, u - 0.3, u - 0.3, 'rgba(255,255,255,.12)', 0.4, dirt ? 'stroke="#a87c48" stroke-width=".25"' : ''); k += 1; } return s;
        };
        var posts = function (pts) { return pts.map(function (q) { return D.rect(q[0] - 0.9, q[1] - 4, 1.800, 5, '#ffffff', 0.8, 'stroke="#a98a62" stroke-width=".4"'); }).join(''); };
        var label = function (x, y, t, c, size) { return D.text(x, y, t, size || 4.800, c || '#3b2a14', 'middle', '#ffffff'); };
        var flock = function (n, q, mood, walkers) { var s = '', i, k = Math.min(n, 12), cols = Math.max(1, Math.min(k, Math.floor(q[0] * u / 9.500))), rows = Math.max(1, Math.floor(q[1] * u / 9)); k = Math.min(k, cols * rows); for (i = 0; i < k; i++) s += sheep(x0 + (i % cols + 0.5) * q[0] * u / cols, by - (Math.floor(i / cols) + 0.5) * q[1] * u / Math.ceil(k / cols), Math.min(0.85, q[1] * u / 10, q[0] * u / 10), mood, 'class="k-bob" style="animation-delay:-' + i * 0.4 + 's"'); return s; };
        var drawSide = function () {
          var s = '', pts = path(), per = r.known.reduce(function (a, b) { return a + b; }, 0) + r.times * d.n, q = r.shape === 'tri' ? 0 : size(), len = Math.min(r.rope, 9999) * (go ? pr : 0), R, mine = '#c2255c', kn = '#3b2a14';
          if (q) s += field(q, 999); else s += D.poly(pts, '#b5e07a', 'stroke="#9bd15a" stroke-width=".6"'); s += D.poly(pts, 'none', 'stroke="#ffffff" stroke-width="1.200" stroke-dasharray="1.800 1.400" opacity=".95"');
          var cen = pts.reduce(function (a, p) { return [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length]; }, [0, 0]), room = q ? Math.min(q[0], q[1]) * u : d.n * u * 0.5; s += sheep(cen[0], cen[1], clip(room / 13, 0.35, 1.150), go && r.rope < per && pr >= 1 ? 'wow' : 'happy', 'class="k-bob"');
          if (go) { R = rope(pts, len); s += R[0] + posts(pts) + dog(R[1][0], R[1][1] - 5, 0.36, mood === 'calm' ? 'happy' : mood); if (pr >= 1 && r.rope < per) s += sheep(R[1][0] + (r.shape === 'tri' ? -9 : -8), Math.min(by + 1, R[1][1] + 6), 0.62, 'happy', 'class="k-bob"'); } else s += posts(pts);
          if (r.shape === 'tri') { var A = pts[0], B = pts[1], C = pts[2], out = function (a, b, k) { var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, vx = mx - cen[0], vy = my - cen[1], l = Math.hypot(vx, vy) || 1; return [mx + vx / l * k, my + vy / l * k + 1.600]; }, m = out(A, B, 4.500), n = out(A, C, 5), o = out(B, C, 5.500); s += label(m[0], m[1], r.a) + label(n[0], n[1], r.b) + label(o[0], o[1], d.n, mine, 5.600); }
          else if (r.shape === 'square') s += label(x0 + q[0] * u / 2, by + 5.200, d.n, mine, 5.600) + label(x0 - 5, by - q[1] * u / 2 + 1.800, d.n, mine, 5.600) + label(x0 + q[0] * u / 2, by - q[1] * u - 2.400, d.n, mine) + label(x0 + q[0] * u + 5, by - q[1] * u / 2 + 1.800 + 6, d.n, mine);
          else s += label(x0 - 5, by - q[1] * u / 2 + 1.800, r.h) + label(x0 + q[0] * u + 6, by - q[1] * u / 2 + 1.800 + (go ? 0 : 7), r.h) + label(x0 + q[0] * u / 2, by + 5.200, d.n, mine, 5.600) + label(x0 + q[0] * u / 2, by - q[1] * u - 2.400, d.n, mine, 5.600);
          // the same rope pulled straight, cut up into the sides
          var L = 76, X0 = 16, y = 95.500, v = L / Math.max(r.rope, show() ? per : 0), bx = X0, i, bits = r.known.map(function (k) { return [k, '#4d9de0']; }); for (i = 0; i < r.times; i++) bits.push([d.n, '#e8508a']); s += D.text(3, y + 1.500, 'rope', 4, '#3b2a14', 'start', '#ffffff') + D.rect(X0, y - 2.200, r.rope * v, 4.400, '#f2c063', 2, 'stroke="#7a4a14" stroke-width=".7"') + label(X0 + r.rope * v + (show() && per > r.rope ? 0 : 0) - 0.5, y - 3.400, r.rope, '#7a4a14', 4);
          if (show()) bits.forEach(function (b) { var w = b[0] * v; s += D.rect(bx + 0.2, y - 2, Math.max(0.6, w - 0.4), 4, bx + w > X0 + r.rope * v + 0.1 ? '#ff2e63' : b[1], 1, 'opacity=".92"') + (w > 4 ? K.txt(bx + w / 2, y + 1.400, b[0], 3.600, '#ffffff') : ''); bx += w; }); return s;
        };
        var drawSame = function () {
          var s = '', q = size(), a = q[0] * q[1], p2 = 2 * (q[0] + q[1]), pts = path(), known = show(), i; s += field(q, 999); if (go && r.rope && pr >= 1) { var n = Math.min(a, typeof r.goal === 'number' ? r.goal : a), k = 0, x, y; for (y = 0; y < q[1]; y++) for (x = 0; x < q[0]; x++) if (k++ < n) s += sheep(x0 + (x + 0.5) * u, by - (y + 0.5) * u, u / 13.500); } else if (typeof r.goal !== 'number') s += flock(3, q); else if (known) for (i = 0; i < Math.min(a, r.goal); i++) s += sheep(x0 + (i % q[0] + 0.5) * u, by - (Math.floor(i / q[0]) + 0.5) * u, u / 13.500);
          if (go && typeof r.goal === 'number' && a < r.goal && pr >= 1) for (i = 0; i < Math.min(5, r.goal - a); i++) s += sheep(75 - i * 7, 78 - i % 2, 0.62, 'sad', 'class="k-bob"');
          s += rope(pts, p2)[0] + posts(pts) + label(x0 + q[0] * u / 2, by + 5.200, q[0], '#c2255c', 5.400) + label(x0 - 5, by - q[1] * u / 2 + 1.800, q[1], '#c2255c', 5.400);
          sign.set('rope ' + (r.rope || known ? p2 : '?') + ' &nbsp;·&nbsp; grass ' + (r.grass || known ? a : q[0] + ' × ' + q[1]), r.rope ? 'the rope stays ' + r.rope + ', the grass changes' : 'the grass stays ' + r.grass + ', the rope changes', 4.900); return s;
        };
        var drawBoth = function () {
          var s = '', q = [r.l, r.w], pts = path(), lv = X.teach >= 1 || X.help || go || X.won(), L = lv ? (go ? d.r * pr : d.r) : 0, G = lv ? (go ? Math.round(d.g * pr) : d.g) : 0, R; s += field(q, G, true) + D.poly(pts, 'none', 'stroke="#ffffff" stroke-width=".9" stroke-dasharray="1.800 1.400"'); if (G >= r.inside || X.won()) s += flock(4, q); R = rope(pts, L); s += (L ? R[0] : '') + posts(pts) + dog(L ? R[1][0] : x0, (L ? R[1][1] : by) - 5, 0.36, mood === 'calm' ? 'happy' : mood);
          if (G > r.inside) s += pile(80, by + 1, G - r.inside); s += label(x0 + r.l * u / 2, by - r.w * u - 3.400, r.l + ' ' + r.unit, '#3b2a14', 4.400) + '<g transform="rotate(-90 ' + (x0 + r.l * u + 5.500) + ' ' + (by - r.w * u / 2) + ')">' + label(x0 + r.l * u + 5.500, by - r.w * u / 2 + 1.500, r.w + ' ' + r.unit, '#3b2a14', 4.400) + '</g>';
          [0, 1].forEach(function (i) { var on = d.on === i && !X.won(), cx = 26.500 + i * 47, c = i ? '#4f9a34' : '#b9772a'; s += D.rect(cx - 22, 89.500, 44, 12, on ? '#fffdf2' : 'rgba(255,253,242,.72)', 3, 'stroke="' + (on ? '#ff8a3d' : c) + '" stroke-width="' + (on ? 1.300 : 0.7) + '"') + (i ? D.rect(cx - 20, 92, 7, 7, '#a5dc6a', 1, 'stroke="#4f9a34" stroke-width=".8"') + D.path('M' + (cx - 16.500) + ' 97.500q-.6 -3 1.400 -3.800', 'none', 'stroke="#4f9a34" stroke-width=".9"') : D.circ(cx - 16.500, 95.500, 3.400, 'none', 'stroke="#7a4a14" stroke-width="2"') + D.circ(cx - 16.500, 95.500, 3.400, 'none', 'stroke="#f2c063" stroke-width="1.200" stroke-dasharray="1.200 .4"')) + K.txt(cx + 4, 95.200, (i ? 'grass ' : 'rope ') + (i ? d.g : d.r), 4.800, '#3b2a14') + K.txt(cx + 4, 99.600, i ? 'square ' + r.unit : r.unit, 3.200, '#7a5a3a'); }); return s;
        };
        var drawHide = function () {
          var s = '', q = size(), a = q[0] * q[1], p2 = 2 * (q[0] + q[1]), pts = path(), R, known = show(), fog = !go && !X.won(); s += field(q, r.grass ? (go ? Math.round(r.grass * pr) : 0) : 999, !!r.grass, !!r.grass && !known); if (r.rope && !fog) s += flock(3, q); s += D.poly(pts, 'none', 'stroke="#ffffff" stroke-width="1" stroke-dasharray="1.800 1.400"');
          if (r.rope && go) { R = rope(pts, r.rope * pr); s += R[0] + posts(pts) + dog(R[1][0], R[1][1] - 5, 0.36, mood === 'calm' ? 'happy' : mood); } else s += posts(pts); if (r.grass && go && pr >= 1 && r.grass > a) s += pile(80, by + 1, r.grass - a);
          if (fog) [0.8, 0.5, 0.2].forEach(function (k, i) { s += '<g opacity=".78" class="k-bob" style="animation-delay:-' + i * 0.8 + 's">' + P.cloud(x0 + q[0] * u * (0.45 + i % 2 * 0.14), by - q[1] * u * k + 2, clip(q[0] * u / 17, 0.55, 2.400)) + '</g>'; });
          s += label(x0 - 5, by - q[1] * u / 2 + 1.800, r.h, '#3b2a14', 5.400) + label(x0 + q[0] * u / 2, by + 5.200, d.n, '#c2255c', 5.800); sign.set(r.grass ? 'grass: ' + r.grass + ' square ' + (r.unit || 'feet') : 'rope: ' + r.rope + ' ' + r.unit, known ? (r.grass ? r.h + ' × ' + d.n + ' = ' + a : r.h + ' + ' + d.n + ' + ' + r.h + ' + ' + d.n + ' = ' + p2) : 'your side: ' + d.n, 4.600); return s;
        };
        var sign = K.readout(X, 47, 95.500, 74, 11);
        // Biscuit runs and the rope or the grass follows, bit by bit
        var run = function (then) { var mine = X.wave, i = 0, n = 14, f = function () { if (mine !== X.wave) return; i += 1; pr = i / n; if (i % 3 === 0) sound('tick'); X.draw(); if (i < n) X.sk.after(70, f); else if (then) { then(); X.draw(); } }; go = true; pr = 0; f(); };
        return {
          draw: function () {
            var s = '', i; if (r.kind === 'side' || r.kind === 'both' || !X.started()) sign.sprite.hide(); else sign.sprite.show();
            if (!X.started()) { V.set(sheep(16, 84, 1.200, taps ? 'wow' : 'happy') + sheep(86, 82, 1.300, taps > 1 ? 'wow' : 'happy') + dog(50, 56, 1.750 + taps * 0.03, taps === 3 || taps === 2 ? 'wow' : 'happy', X.step() === 1 ? X.pick() : '')); return; }
            for (i = 0; i < X.memo.flock; i++) s += sheep(58 + i * 3.500, 37 + (i % 2) * 0.9, 0.4, 'happy', 'class="k-bob" style="animation-delay:-' + i * 0.3 + 's"');
            s += { side: drawSide, same: drawSame, both: drawBoth, hide: drawHide }[r.kind](); s += dog(89, 62, 0.85, go ? (mood === 'calm' ? 'happy' : mood) : 'calm', X.pick()); V.set(s);
          },
          point: function () {
            if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || go) return null; if (r.kind === 'both') { var k = d.r !== r.round ? 0 : 1, v = k ? r.inside - d.g : r.round - d.r; return v === 0 ? null : d.on !== k ? [30 + k * 47, 99] : [v >= 10 ? 90 : v > 0 ? 66 : v <= -10 ? 16 : 40, 116]; }
            var to = r.kind === 'same' ? (r.f[d.n] === r.want ? d.n : r.ans) : r.ans; return d.n === to ? null : d.n < to ? [76, 115] : [30, 115];
          },
          miss: function () {
            var t = '', q, a, per; X.wave += 1; run(function () { fx.shake(st, 1.200); mood = 'wow'; sound('no'); });
            if (r.kind === 'side') { per = r.known.reduce(function (x, y) { return x + y; }, 0) + r.times * d.n; t = per > r.rope ? 'The rope ran out! A sheep walks away.' : 'Too much rope left! The pen is too small.'; }
            else if (r.kind === 'same') { q = size(); a = q[0] * q[1]; t = typeof r.goal === 'number' ? (a < r.goal ? 'Only ' + a + ' squares. ' + (r.goal - a) + ' sheep have no grass!' : 'That is ' + a + ' squares. Too big!') : r.goal === 'most' ? 'Hmm, ' + a + ' squares. Can one rope hold more?' : r.goal === 'least' ? 'Hmm, ' + a + ' squares. Can it be less?' : 'That rope is ' + 2 * (q[0] + q[1]) + ' long. Can it be shorter?'; }
            else if (r.kind === 'both') t = d.r === r.inside && d.g === r.round ? 'Swapped! Biscuit is all tangled up!' : d.r !== r.round && d.g !== r.inside ? 'Look at the rope and the grass again.' : d.r !== r.round ? (d.r < r.round ? 'The grass fits! The rope is too short.' : 'The grass fits! The rope is too long.') : d.g < r.inside ? 'The rope fits! Some ground is bare.' : 'The rope fits! Grass is left over.';
            else { q = size(); a = q[0] * q[1]; per = 2 * (q[0] + q[1]); t = r.grass ? (a > r.grass ? 'Bare ground! The grass ran out.' : 'Grass left over! The pen is too small.') : per > r.rope ? 'The rope ran out! It does not close.' : 'Too much rope! The pen is too small.'; }
            X.say(t); X.later(5400, function () { rest(); X.say(X.askFor()); });
          },
          win: function () {
            mood = 'happy'; X.memo.flock = Math.min(8, X.memo.flock + 2); run(null); X.say(r.kind === 'same' ? 'Yum! That is a lot to know about one rope.'.replace('That is a lot to know about one rope', r.rope ? 'One rope, many pens' : 'Same grass, less rope') : r.kind === 'both' ? 'Woof! Rope round, grass inside!' : 'Woof! The rope closes just right!'.replace('The rope closes just right', r.kind === 'hide' && r.grass ? 'Every square is green' : 'The rope closes just right'));
            X.sk.after(1000, function () { fx.punch(st, 44, 62, 1.060); fx.boom(st, 'petal', 40, 60, { n: 34, colors: ['#ffffff', '#ff7aa2', '#ffd23f', '#b388eb'] }); fx.boom(st, 'confetti', 60, 84, { n: 40, colors: ['#ffffff', '#ffd23f', '#4d9de0', '#e8508a'] }); }); if (X.index === X.total - 1) fx.finale(X, ['#ffd23f', '#ffffff', '#4d9de0']);
          }
        };
      }
    });
  });
})();
