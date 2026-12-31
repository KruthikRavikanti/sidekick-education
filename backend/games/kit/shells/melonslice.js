/* Sidekick game shell: melonslice. Melon Ninja. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   A melon market at sunset. The child swipes to slice, and the picture tells whether the shares are fair. Five things to do, one per round kind:
     cut: 'box', n: 2         swipe the box melon into 2 equal shares. The guests sit on springs: equal shares keep them level.
     cut: 'round', n: 4       the same with a round melon and 4 guests
     fix: 'box', n: 2, at: [2]        chalk lines are there but not fair. Slide them. at: eighths of the melon, left to right.
     feed: 'quarter', cut: 'round'    slice, then tap one share for Momo. feed: half, fourth, quarter. The order is only a word.
     than: 2, want: 'smaller', cut: 'round'     the melon press: set the number of shares (1 to 8) so that one share is smaller (or 'bigger')
                              than one of `than` shares of the same melon. The two shares go on a scale.
     than: 4, want: 'both'    two presses: Pip gets a smaller share than Tutu, Bo a bigger one.
     whole: 3, cut: 'round', tray: [3, 3, 4, 3], start: 0      put thirds back together until the melon is whole. tray: the slices that lie ready.
     big: 24, small: 12, off: [[1, 2], [1, 2]]      two long melons, 24 and 12 units. Cut 1/2 off the big one and 1/2 off the small one.
     piece: 6, of: 3          this piece is 1/3 of a melon. Stretch the melon to the size it had (18 units).
   Round keys: one of the above; teach, ask, why, win, say, hint or hints, tag. The trap is built in: the slip of each kind (unequal shares,
   any piece called a half, more shares thought bigger, one slice called the whole, the same length cut off both).
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), sky ('sunset', 'morning', 'night', 'pink', 'jungle'),
               flavors (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, SKY = 'sunset';
  var SKIES = { sunset: ['#ff6f61', '#ffa36b', '#ffe08a', '#fff0b8', '#e2553f'], morning: ['#54b7f0', '#a7e1f5', '#fff3c9', '#ffd44d', '#3f9a5c'], night: ['#1d2160', '#5a3b8f', '#e07aa8', '#ffeec2', '#2b2464'], pink: ['#c04c9b', '#ff8fb1', '#ffd9c0', '#fff4e0', '#8b2f74'], jungle: ['#0f8f7e', '#7fd8a4', '#f4f7b0', '#ffe66b', '#0b5f52'] };

  K.look('melonslice', { world: 'sky|none|0||wood|2', host: '🦝', fx: 'splash',
    face: function (m) {
      var eye = function (x) { return m === 'yay' ? '<path d="M' + (x - 6) + ' 52q6 -8 12 0" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/>' : '<circle cx="' + x + '" cy="50" r="' + (m === 'oh' ? 7.600 : 6.400) + '" fill="#fff"/><circle cx="' + (x + 0.8) + '" cy="50.600" r="4" fill="#20242e"/><circle cx="' + (x + 2.200) + '" cy="48.600" r="1.500" fill="#fff"/>'; };
      return '<path d="M16 102q2 -25 34 -25t34 25z" fill="#2d3350"/><path d="M34 82l16 14 16 -14" fill="none" stroke="#ff4358" stroke-width="5"/><path d="M80 34q14 -6 18 4 -8 2 -15 1zM81 38q12 4 12 14 -8 -3 -14 -11z" fill="#ff4358"/><path d="M22 40Q14 12 22 8q12 3 18 16zM78 40Q86 12 78 8q-12 3 -18 16z" fill="#7d8796"/><path d="M25 32q-3 -13 0 -17 7 3 10 10zM75 32q3 -13 0 -17 -7 3 -10 10z" fill="#f7c6cf"/>'
        + '<ellipse cx="50" cy="52" rx="36" ry="32" fill="#9aa5b3"/><path d="M50 24q-9 12 -8 26l8 10 8 -10q1 -14 -8 -26z" fill="#c9d1da"/><path d="M14 52q16 -14 34 0 -6 16 -22 15 -10 -3 -12 -15zM86 52q-16 -14 -34 0 6 16 22 15 10 -3 12 -15z" fill="#3b4354"/><ellipse cx="50" cy="68" rx="16.500" ry="13" fill="#f5f7f9"/>'
        + '<path d="M15 41q35 -20 70 0l-1.500 -9q-33 -18 -67 0z" fill="#ff4358"/><circle cx="50" cy="28.500" r="5.200" fill="#3cb45c"/><circle cx="50" cy="28.500" r="3.700" fill="#ff8b8f"/><path d="M48.600 27.200v1.600M51.400 27.200v1.600M50 29.600v1.400" stroke="#3a1420" stroke-width="1"/>' + eye(34) + eye(66) + '<ellipse cx="50" cy="61" rx="4.800" ry="3.400" fill="#2b2230"/>'
        + (m === 'yay' ? '<path d="M40 67q10 4 20 0 -2 12 -10 12t-10 -12z" fill="#8c2f3c"/><path d="M45 76q5 -4 10 0 -2 3 -5 3t-5 -3z" fill="#ff8fa3"/>' : m === 'oh' ? '<ellipse cx="50" cy="73" rx="4" ry="5" fill="#8c2f3c"/>' : '<path d="M42 69q8 6 16 0" fill="none" stroke="#2b2230" stroke-width="2.600" stroke-linecap="round"/>');
    },
    art: function (p) {
    var c = SKIES[SKY] || SKIES.sunset, T = p.T, g = P.grad([c[0], c[1], c[2]]), y = p.top + 74, i, s = g.def + '<rect width="100" height="' + T + '" fill="' + g.url + '"/>', sun = P.grad([c[3], P.mix(c[3], c[1], 0.45)]), wood = P.grad(['#c98549', '#8a4f2a']), hill = P.grad([P.mix(c[4], c[2], 0.25), c[4]]);
    for (i = 0; i < 14; i++) s += '<path d="M50 ' + (p.top + 24) + 'L' + (50 + 130 * Math.cos(i / 14 * 6.283)) + ' ' + (p.top + 24 + 130 * Math.sin(i / 14 * 6.283)) + 'L' + (50 + 130 * Math.cos((i + 0.5) / 14 * 6.283)) + ' ' + (p.top + 24 + 130 * Math.sin((i + 0.5) / 14 * 6.283)) + 'z" fill="' + c[3] + '" opacity=".16"/>';
    s += sun.def + D.circ(50, p.top + 26, 37, c[3], 'opacity=".25"') + D.circ(50, p.top + 26, 31, sun.url);
    if (SKY === 'night') for (i = 0; i < 40; i++) s += D.circ(p.rnd() * 100, p.rnd() * (y - 30), 0.2 + p.rnd() * 0.4, '#fff', 'opacity=".8"');
    s += P.cloud(9, p.top + 6, 1, P.mix('#ffffff', c[1], 0.25)) + P.cloud(93, p.top + 14, 0.8, P.mix('#ffffff', c[1], 0.35));
    s += hill.def + D.path('M0 ' + (y - 8) + 'Q22 ' + (y - 24) + ' 46 ' + (y - 9) + 'T100 ' + (y - 14) + 'V' + T + 'H0Z', hill.url);
    // the melon field on the hill
    [[6, -12], [15, -14], [25, -13], [78, -12], [88, -13], [96, -12]].forEach(function (q, k) { s += D.oval(q[0], y + q[1] + 1.3, 3, 0.8, 'rgba(0,0,0,.18)') + D.oval(q[0], y + q[1], 2.9, 2.2, '#3c9a4b') + D.path('M' + (q[0] - 1.4) + ' ' + (y + q[1] - 1.7) + 'q-1 1.8 0 3.4M' + q[0] + ' ' + (y + q[1] - 2) + 'v4M' + (q[0] + 1.4) + ' ' + (y + q[1] - 1.7) + 'q1 1.8 0 3.4', 'none', 'stroke="#1c6a34" stroke-width=".5"'); });
    // bamboo at both sides
    [[2.4, 1], [7.4, 0.8], [97.6, 1], [92.8, 0.8]].forEach(function (b, k) { var w = 3.4 * b[1], col = k % 2 ? '#5fa84a' : '#79c257', bx = b[0]; for (i = 0; i < 8; i++) { var by = y + 2 - i * 13.5; s += D.rect(bx - w / 2, by - 13, w, 13, col, 0.8) + D.rect(bx - w / 2 + 0.5, by - 12.4, 0.7, 11.6, '#ffffff', 0.3, 'opacity=".35"') + D.rect(bx - w / 2 - 0.3, by - 0.9, w + 0.6, 1.2, P.dark(col, 0.25), 0.5); if (i % 3 === k % 3) s += D.path('M' + bx + ' ' + (by - 9) + 'q' + (bx < 50 ? 6 : -6) + ' -6 ' + (bx < 50 ? 10 : -10) + ' -1q' + (bx < 50 ? -5 : 5) + ' 2 ' + (bx < 50 ? -10 : 10) + ' 1z', '#4b9a3f'); } });
    // the market deck
    s += wood.def + D.rect(0, y, 100, T - y, wood.url) + D.rect(0, y, 100, 1.6, '#e8b27a'); for (i = 1; i < 7; i++) s += D.line(0, y + i * 7.4, 100, y + i * 7.4, '#6b3a1c', 0.4, 'opacity=".55"'); for (i = 0; i < 16; i++) s += D.line(p.rnd() * 100, y + 3 + p.rnd() * 44, p.rnd() * 6 + p.rnd() * 94, y + 3 + p.rnd() * 44, '#000', 0, 'opacity="0"');
    return s + P.bunting(0, p.top - 3, 100, 12, ['#ff5d73', '#ffd23f', '#3bceac', '#ff9f43', '#4d9de0']);
  } });

  /* ---------------------------------------------------------------- melons: the skin, the white, the flesh, light flesh, the seeds */
  var FLAVOR = [['#1f7f3d', '#e9f7c4', '#ff4358', '#ff8b8f', '#3a1420'], ['#e8730c', '#fff1cf', '#ff9b21', '#ffc766', '#8a3d05'], ['#7a4c26', '#f1f8cf', '#7cc42f', '#b8e35d', '#1d2a10'], ['#e0aa00', '#fffbd2', '#ffdf3d', '#fff08a', '#9a7400'], ['#b3123f', '#ffe3e6', '#ff4f8b', '#ff93b8', '#ffe27a'], ['#4a2a86', '#efe2ff', '#a24ddb', '#cf95f2', '#2a1248']];
  var TAU = Math.PI * 2, GUEST = [['#4cc9f0', 0], ['#ffb02e', 2], ['#b388eb', 1], ['#3bceac', 3]], WORD = { 1: 'whole', 2: 'half', 3: 'third', 4: 'fourth', 5: 'fifth', 6: 'sixth', 8: 'eighth' }, MANY = { 2: 'halves', 3: 'thirds', 4: 'fourths', 6: 'sixths', 8: 'eighths' }, SEQ = [1, 2, 3, 4, 5, 6, 8], U = 3.5, X0 = 8;
  var cutTo = function (poly, a, b, c) { var out = [], i, n = poly.length; for (i = 0; i < n; i++) { var p = poly[i], q = poly[(i + 1) % n], dp = a * p[0] + b * p[1] - c, dq = a * q[0] + b * q[1] - c; if (dp >= -1e-9) out.push(p); if ((dp > 1e-9 && dq < -1e-9) || (dp < -1e-9 && dq > 1e-9)) { var k = dp / (dp - dq); out.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]); } } return out; };
  var area = function (p) { var s = 0, i, n = p.length; for (i = 0; i < n; i++) { var q = p[(i + 1) % n]; s += p[i][0] * q[1] - q[0] * p[i][1]; } return Math.abs(s) / 2; }, mid = function (p) { var x = 0, y = 0, a = 0, i, n = p.length; for (i = 0; i < n; i++) { var q = p[(i + 1) % n], c = p[i][0] * q[1] - q[0] * p[i][1]; a += c; x += (p[i][0] + q[0]) * c; y += (p[i][1] + q[1]) * c; } return a ? [x / (3 * a), y / (3 * a)] : [0, 0]; };
  var size = function (shape) { return shape === 'box' ? [64, 38] : shape === 'box2' ? [50, 34] : [46, 46]; };
  var outline = function (shape, w, h) { var i, o = []; if (shape !== 'round') return [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]; for (i = 0; i < 72; i++) o.push([w / 2 * Math.cos(i / 72 * TAU), h / 2 * Math.sin(i / 72 * TAU)]); return o; };
  // a cut is ['v', eighths], ['h', eighths] or ['d', 1 or -1] (corner to corner)
  var lineOf = function (c, w, h) { if (c[0] === 'v') return [1, 0, (c[1] / 8 - 0.5) * w]; if (c[0] === 'h') return [0, 1, (c[1] / 8 - 0.5) * h]; return [c[1] * h, w, 0]; };
  var slices = function (shape, cuts) { var s = size(shape), list = [outline(shape, s[0], s[1])]; (cuts || []).forEach(function (c) { var l = lineOf(c, s[0], s[1]), out = []; list.forEach(function (p) { [cutTo(p, l[0], l[1], l[2]), cutTo(p, -l[0], -l[1], -l[2])].forEach(function (q) { if (q.length > 2 && area(q) > 0.5) out.push(q); }); }); list = out; }); return list; };
  var fair = function (list) { var a = list.map(area), m = Math.max.apply(null, a), n = Math.min.apply(null, a); return m - n < m * 0.02; };
  var GOOD = { 2: [[['v', 4]], [['h', 4]], [['d', 1]], [['d', -1]]], 4: [[['v', 4], ['h', 4]], [['d', 1], ['d', -1]], [['v', 2], ['v', 4], ['v', 6]], [['h', 2], ['h', 4], ['h', 6]]] };
  var same = function (a, b) { return a[0] === b[0] && a[1] === b[1]; }, has = function (l, c) { return l.some(function (x) { return same(x, c); }); };
  var nextCut = function (n, cuts, shape) { var sets = GOOD[n].filter(function (q) { return shape !== 'round' || !(q.length === 3); }).filter(function (q) { return cuts.every(function (c) { return has(q, c); }); }); if (!sets.length) return null; return sets[0].filter(function (c) { return !has(cuts, c); })[0] || null; };
  var shareOf = function (shape, n, k) { var s = size(shape), i, o = [[0, 0]], a0; if (shape !== 'round') return [[-s[0] / 2 + k * s[0] / n, -s[1] / 2], [-s[0] / 2 + (k + 1) * s[0] / n, -s[1] / 2], [-s[0] / 2 + (k + 1) * s[0] / n, s[1] / 2], [-s[0] / 2 + k * s[0] / n, s[1] / 2]]; if (n === 1) return outline(shape, s[0], s[1]); a0 = -TAU / 4 + k * TAU / n; for (i = 0; i <= 24; i++) o.push([s[0] / 2 * Math.cos(a0 + i / 24 * TAU / n), s[0] / 2 * Math.sin(a0 + i / 24 * TAU / n)]); return o; };
  var dOf = function (p) { return 'M' + p.map(function (q) { return (Math.round(q[0] * 100) / 100) + ' ' + (Math.round(q[1] * 100) / 100); }).join('L') + 'Z'; };
  var serial = 0;

  S.shell.add('melonslice', function (spec) {
    SKY = SKIES[spec.sky] ? spec.sky : 'sunset';
    var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; };
    return K.build('melonslice', spec, {
      picks: ['🍉', '🍊', '🥝', '🍋', '🍓', '🍇'], pickKey: 'flavors', pickLabel: 'Slice this kind of melon', lines: ['Pick a melon flavor!', 'Chop the flying melon 3 times!'], intro: 'Pick a flavor. Then chop the flying melon!',
      host: '🦝', hostLabel: 'The melon ninja', emoji: '🍉', done: 'Melon party!', last: 'Last melon. Show your best chop!', askSize: 4.6, cheerAt: [50, 34], height: function (G) { return { fix: 112, two: 114, grow: 114 }[G.r.kind] || 124; },
      read: function (o, name) {
        var bad = function (m) { fail('melonslice', name + ' ' + m); }, shape = o.cut || o.fix || 'round'; if (shape !== 'box' && shape !== 'round') bad('needs the shape box or round');
        if (o.whole) { var tray = o.tray || []; if (!int(o.whole, 2, 8) || tray.length > 7 || tray.filter(function (v) { return v === o.whole; }).length + (o.start || 0) < o.whole + (tray.length < 7 ? 1 : 0)) bad('needs `whole` (2 to 8) and a `tray` of up to 7 slices with at least one to spare'); return { kind: 'whole', shape: shape, n: o.whole, tray: tray, start: o.start || 0 }; }
        if (o.than) { if (SEQ.indexOf(o.than) < 1 || ['smaller', 'bigger', 'both'].indexOf(o.want) < 0) bad('needs `than` and `want` smaller, bigger or both'); if (o.want === 'both' && o.than < 3) bad('needs `than` 3 or more for both'); return { kind: 'size', shape: shape, than: o.than, want: o.want }; }
        if (o.off) { if (!int(o.big, 4, 24) || !int(o.small, 3, 24)) bad('needs `big` and `small`'); var A = o.big * o.off[0][0] / o.off[0][1], B = o.small * o.off[1][0] / o.off[1][1]; if (A % 1 || B % 1 || A === B) bad('needs shares that are whole units and not the same'); return { kind: 'two', shape: 'box', big: o.big, small: o.small, off: o.off, A: A, B: B }; }
        if (o.piece) { if (!int(o.piece * o.of, 4, 24)) bad('needs a `piece` and `of` with a whole of 24 units at most'); return { kind: 'grow', shape: 'box', piece: o.piece, of: o.of, W: o.piece * o.of }; }
        if (o.feed) { var n = { half: 2, fourth: 4, quarter: 4 }[o.feed]; if (!n) bad('needs `feed`: half, fourth or quarter'); return { kind: 'feed', shape: shape === 'box' ? 'box2' : shape, n: n, word: o.feed }; }
        if (o.n !== 2 && o.n !== 4) bad('needs `n`: 2 or 4');
        if (o.fix) { if (!Array.isArray(o.at) || o.at.length !== o.n - 1) bad('needs `at` with ' + (o.n - 1) + ' chalk lines'); return { kind: 'fix', shape: shape, n: o.n, at: o.at }; }
        return { kind: 'cut', shape: shape, n: o.n };
      },
      job: function (r) { return r.kind === 'cut' || r.kind === 'fix' ? r.shape + r.n : JSON.stringify(r); },   // sliding wrong lines and slicing end in the same shares
      data: function (G) { var r = G.r; return r.kind === 'fix' ? { cuts: r.at.map(function (v) { return ['v', v]; }) } : r.kind === 'feed' ? { cuts: [], fed: -1 } : r.kind === 'whole' ? { p: [r.n, r.n, r.n, r.n].slice(0, r.start) } : r.kind === 'size' ? (r.want === 'both' ? { a: r.than, b: r.than } : { n: r.than }) : r.kind === 'two' ? { a: 1, b: 1 } : r.kind === 'grow' ? { w: r.piece } : { cuts: [] }; },
      say: function (G) { return { cut: 'Swipe across the melon to slice it!', fix: 'Slide the chalk line to a fair place!', feed: 'Slice the melon, then tap a share to feed Momo!', size: 'Press more shares or fewer, then weigh one!', whole: 'Drag the slices onto the plate!', two: 'Slide the chalk line on each melon, then chop!', grow: 'Pull the melon longer!' }[G.r.kind]; },
      ask: function (G) {
        var r = G.r; if (r.kind === 'cut') return 'Slice it into ' + r.n + ' equal shares!'; if (r.kind === 'fix') return 'Is this fair? Make ' + r.n + ' equal shares!';
        if (r.kind === 'feed') return G.teach >= 1 ? 'Slice ' + (r.word === 'half' ? 'halves' : r.word + 's') + '. Feed Momo one ' + r.word + '!' : 'Momo wants ' + (r.word === 'half' ? 'half' : 'a ' + r.word) + ' of the melon!';
        if (r.want === 'both') return 'Pip: a smaller share than Tutu. Bo: a bigger one!'; if (r.kind === 'size') return 'Make a share that is ' + r.want.toUpperCase() + ' than Tutu\'s!'; if (r.kind === 'whole') return (r.start ? 'Add ' : 'Use ') + (r.tray.some(function (v) { return v !== r.n; }) ? 'only ' : '') + MANY[r.n] + ' to make 1 whole melon!';
        if (r.kind === 'two') { var f = r.off, t = function (q) { return '{' + q[0] + '/' + q[1] + '}'; }; return f[0].join() === f[1].join() ? 'Cut ' + t(f[0]) + ' off each melon!' : 'Cut ' + t(f[0]) + ' off the big one, ' + t(f[1]) + ' off the small one!'; }
        return 'This is {1/' + r.of + '} of a melon. Make the whole melon!';
      },
      action: function (G) { return { cut: 'Share it!', fix: 'Share it!', feed: 'Gulp!', size: 'Chop and weigh!', whole: 'Roll it!', two: 'Chop!', grow: 'Chop!' }[G.r.kind]; },
      win: function (G) {
        var r = G.r; if (r.kind === 'cut' || r.kind === 'fix') return 'Fair! ' + r.n + ' equal shares are called ' + MANY[r.n] + '.';
        if (r.kind === 'feed') return r.word === 'half' ? 'Yum! 2 equal shares: each one is a half.' : 'Yum! 4 equal shares: each is a fourth. A quarter is the same.';
        if (r.want === 'both') return 'Yes! More shares: smaller. Fewer shares: bigger.'; if (r.kind === 'size') return r.want === 'smaller' ? 'Yes! More equal shares make each share smaller.' : 'Yes! Fewer equal shares make each share bigger.';
        if (r.kind === 'whole') return 'Whole again! ' + r.n + ' ' + MANY[r.n] + ' make 1 whole.';
        if (r.kind === 'two') return r.off[0].join() === r.off[1].join() ? 'Yes! Same fraction, but a bigger melon gives a bigger share.' : 'Yes! {' + r.off[1].join('/') + '} of a small melon can be less than {' + r.off[0].join('/') + '} of a big one.';
        return 'Yes! {1/' + r.of + '} is one of ' + r.of + ' equal parts, so the whole is ' + r.of + ' of them.';
      },
      why: function (G) { var r = G.r; return { cut: 'Count is right, but the shares are not equal. Look at the springs!', fix: 'The shares are not equal yet. Look at the springs!', feed: r.word === 'half' ? 'A half is one of 2 EQUAL shares. Slice through the middle!' : 'A ' + r.word + ' is one of 4 equal shares. Make 4, all the same size!', size: 'More shares means each share gets smaller. Look at the scale!', whole: 'That is only a part. Keep going until the melon closes!', two: 'Each melon has its own half way. Fold each one in your head!', grow: 'Lay ' + r.of + ' of these pieces in a row. That is the whole!' }[r.kind]; },
      how: function (G) {
        var r = G.r; if (r.kind === 'cut') return ['One swipe is one slice. Go all the way across.', { at: 1, say: 'Every spring must stay level: equal shares!' }]; if (r.kind === 'fix') return ['The white line shows where the slice will be.', 'Pull it until both sides are equal.'];
        if (r.kind === 'feed') return ['The bubble says how much Momo wants.', 'Slice equal shares first. Then tap one for him.']; if (r.want === 'both') return ['Each plate has its own melon press.', 'More shares, smaller share. Fewer shares, bigger share.']; if (r.kind === 'size') return ['The bright piece is one share of your melon.', 'Press more or fewer and watch it change.'];
        if (r.kind === 'whole') return ['Each slice is ' + (r.n === 2 ? 'a half' : 'a ' + WORD[r.n]) + ' of the melon.', 'Drag slices to the plate until it closes.']; if (r.kind === 'two') return ['Two melons, two sizes. Each has its own line.', 'Pull a line to where the share ends.']; return ['The small piece is 1 of ' + r.of + ' equal parts.', 'Pull the lower melon as long as the whole one.'];
      },
      lesson: function (G) {
        var r = G.r, w = r.n && WORD[r.n], m = r.n && MANY[r.n];
        if (r.kind === 'cut' || r.kind === 'feed') { var head = r.kind === 'feed' ? (r.word === 'quarter' ? 'A quarter is a fourth: 1 of 4 equal shares.' : 'A ' + r.word + ' is 1 of ' + r.n + ' equal shares.') : r.n + ' equal shares: all the same size.', end = r.kind === 'feed' ? 'All equal! One of them is a ' + r.word + '.' : r.n + ' guests, ' + r.n + ' shares, all the same.'; return r.n === 2 ? [head, 'Slice right through the middle.', { at: 2, say: end }] : [head, 'First slice the middle. That makes 2 halves.', { at: 1, say: 'Slice across the middle. Each half splits: now 4.' }, { at: 2, say: end }]; }
        if (r.kind === 'fix') return ['Fair means every share is the same size.', r.n === 2 ? 'The left share is small. Move the line to the middle.' : 'Middle line in the middle. Then halve each side.', 'Now all ' + r.n + ' shares are equal: ' + m + '.'];
        if (r.want === 'both') return ['Tutu cut ' + r.than + ' shares.', 'Pip wants less. More shares make each one smaller.', { at: 1, say: 'Bo wants more. Fewer shares make each one bigger.' }];
        if (r.kind === 'size') return ['Tutu shares one melon with ' + r.than + '.', r.want === 'smaller' ? 'Share the same melon with more: each gets less.' : 'Share the same melon with fewer: each gets more.', 'So ' + (r.want === 'smaller' ? 'more shares, smaller share.' : 'fewer shares, bigger share.')];
        if (r.kind === 'whole') return ['One ' + w + ' is 1 of ' + r.n + ' equal parts.', 'Each slice fills one part. Count them on.', { at: r.n - r.start, say: r.n + ' ' + m + '. The melon is closed: 1 whole!' }];
        if (r.kind === 'two') return ['Cut each melon in its own equal parts.', 'Big melon: ' + r.off[0][1] + ' equal parts. One is this long.', { at: 1, say: 'Small melon: ' + r.off[1][1] + ' equal parts. Each one is shorter.' }];
        return ['This piece is 1 of ' + r.of + ' equal parts.', 'So the whole melon has ' + r.of + ' of these pieces.', 'Lay ' + r.of + ' in a row. That long was the melon!'];
      },
      steps: function (G, slip) {
        var r = G.r, s = size(r.shape), cy = 51, cx = r.kind === 'feed' ? 34 : 50, out = [], cut = function (c) { var vx = cx + (c[1] / 8 - 0.5) * s[0], hy = cy + (c[1] / 8 - 0.5) * s[1]; out.push(c[0] === 'v' ? { drag: 'chop', toXY: [vx, cy - s[1] / 2 - 1], show: [vx, cy - s[1] / 2 - 4, vx, cy + s[1] / 2 + 4] } : { drag: 'chop', toXY: [cx - s[0] / 2 - 1, hy], show: [cx - s[0] / 2 - 4, hy, cx + s[0] / 2 + 4, hy] }); };
        if (r.kind === 'cut') { if (!slip) (r.n === 2 ? [['v', 4]] : [['v', 4], ['h', 4]]).forEach(cut); else (r.n === 2 ? [['v', 2]] : [['v', 2], ['h', 4]]).forEach(cut); return out; }
        if (r.kind === 'feed') { cut(slip && r.n === 2 ? ['v', 2] : ['v', 4]); if (r.n === 4 && !slip) cut(['h', 4]); out.push({ tap: 'momo' }); return out; }
        if (r.kind === 'fix') { var to = slip ? (r.n === 2 ? [3] : [1, 4, 6]) : (r.n === 2 ? [4] : [2, 4, 6]); to.forEach(function (v, i) { if (v !== r.at[i] || slip) out.push({ drag: 'line' + i, toXY: [cx + (v / 8 - 0.5) * s[0], cy + 6] }); }); return out; }
        if (r.want === 'both') return slip ? [{ tap: 'lessA' }, { tap: 'moreB' }] : [{ tap: 'moreA' }, { tap: 'lessB' }]; if (r.kind === 'size') { var i0 = SEQ.indexOf(r.than), up = (r.want === 'smaller') !== !!slip; return [{ tap: up ? 'more' : 'fewer', times: r.want === 'bigger' && !slip ? Math.min(1, i0) : 1 }]; }
        if (r.kind === 'whole') { var need = slip ? Math.max(1, r.n - 1 - r.start) : r.n - r.start; r.tray.forEach(function (v, i) { if (v === r.n && need > 0) { need -= 1; out.push({ drag: 's' + i, to: 'plate' }); } }); return out; }
        if (r.kind === 'two') { var a = slip ? r.B : r.A, b = r.B; return [{ drag: 'kA', toXY: [X0 + a * U, 40] }, { drag: 'kB', toXY: [X0 + b * U, 70] }]; }
        return [{ drag: 'kW', toXY: [X0 + (slip ? (r.of === 2 ? r.piece * 3 : r.piece * 2) : r.W) * U, 68] }];
      },
      check: function (r, d) {
        if (r.kind === 'cut' || r.kind === 'fix') { var l = slices(r.shape, d.cuts); return l.length === r.n && fair(l); }
        if (r.kind === 'feed') { var q = slices(r.shape, d.cuts); return d.fed >= 0 && q.length === r.n && fair(q); }
        if (r.want === 'both') return d.a > r.than && d.b < r.than && d.b > 1; if (r.kind === 'size') return d.n > 1 && (r.want === 'smaller' ? d.n > r.than : d.n < r.than);
        if (r.kind === 'whole') return d.p.length === r.n && d.p.every(function (v) { return v === r.n; });
        if (r.kind === 'two') return d.a === r.A && d.b === r.B; return d.w === r.W;
      },
      trap: function (r, d) {
        var l; if (r.kind === 'cut' || r.kind === 'fix') { l = slices(r.shape, d.cuts); return l.length === r.n && !fair(l); }
        if (r.kind === 'feed') { l = slices(r.shape, d.cuts); return d.fed >= 0 && l.length > 1 && !(l.length === r.n && fair(l)); }
        if (r.want === 'both') return d.a < r.than && d.b > r.than; if (r.kind === 'size') return r.want === 'smaller' ? d.n < r.than : d.n > r.than;
        if (r.kind === 'whole') return d.p.length > 0 && d.p.length < r.n; if (r.kind === 'two') return d.a === d.b; return d.w !== r.W;
      },
      ready: function (r, d) { return r.kind === 'cut' ? d.cuts.length > 0 : r.kind === 'feed' ? d.fed >= 0 : r.kind === 'whole' ? d.p.length > r.start : !!d.moved; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, id = 'ml' + (serial += 1), V = K.view(X, 0, 24, 100, 78, 3, true), pal = function () { return FLAVOR[X.memo.kind % 6]; }, served = false, fresh = 0, slash = null, ghost = null, sz = size(r.shape), cx = r.kind === 'feed' ? 34 : 50, cy = 51, W0 = null;
        var juice = function (x, y, n) { fx.boom(st, 'splash', x, y, { n: n || 22, colors: [pal()[2], pal()[3], '#ffffff'] }); fx.boom(st, 'splash', x, y, { n: 7, size: 0.7, colors: [pal()[4]] }); };
        X.play({ html: '<div style="width:100%;height:100%;display:grid;place-items:center" class="k-bob"><svg viewBox="-26 -26 52 52" style="width:100%">' + D.circ(0, 0, 23, '#1f7f3d') + D.path('M-14 -18q-7 18 0 36M-5 -22q-5 22 0 44M5 -22q5 22 0 44M14 -18q7 18 0 36', 'none', 'stroke="#7fd36a" stroke-width="2.6"') + D.oval(-9, -11, 4, 6, '#fff', 'opacity=".35" transform="rotate(35 -9 -11)"') + '</svg></div>', w: 40, h: 40, x: 50, y: 52, label: 'A flying melon', onTap: function (n, sp) { sound('chop'); juice(50, 52, 14 + n * 12); fx.punch(st, 50, 52, 1.04 + n * 0.02); sp.spin(); if (n === 3) { fx.boom(st, 'star', 50, 52, { n: 18 }); fx.shake(st, 1.2); } } });
        /* one melon, seen cut open: painted once a draw, then used by every slice */
        var melon = function (shape, w, h, name) {
          var c = pal(), g = '<radialGradient id="' + name + 'g" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="' + c[3] + '"/><stop offset=".55" stop-color="' + c[2] + '"/><stop offset="1" stop-color="' + P.dark(c[2], 0.08) + '"/></radialGradient>', s, i, seeds = '';
          if (shape !== 'round') { s = D.rect(-w / 2, -h / 2, w, h, c[0], 1.6) + D.rect(-w / 2 + 1.5, -h / 2 + 1.5, w - 3, h - 3, c[1], 1.4) + D.rect(-w / 2 + 2.7, -h / 2 + 2.7, w - 5.4, h - 5.4, 'url(#' + name + 'g)', 1.2); var nx = Math.max(2, Math.round(w / 6.4)), ny = h < 16 ? 1 : 2; for (i = 0; i < nx * ny; i++) { var sx = -w / 2 + (i % nx + 0.5) * w / nx, sy = ny === 1 ? 0 : (Math.floor(i / nx) ? 1 : -1) * h * 0.2 + (i % 2 ? 1.4 : -1.4); seeds += '<ellipse cx="' + sx.toFixed(2) + '" cy="' + sy.toFixed(2) + '" rx=".62" ry="1.15" fill="' + c[4] + '" transform="rotate(' + (i % 2 ? 24 : -18) + ' ' + sx.toFixed(2) + ' ' + sy.toFixed(2) + ')"/>'; } }
          else { var R = w / 2; s = D.circ(0, 0, R, c[0]) + D.circ(0, 0, R - 1.5, c[1]) + D.circ(0, 0, R - 2.8, 'url(#' + name + 'g)'); for (i = 0; i < 16; i++) seeds += '<ellipse cx="0" cy="' + (-R * (i % 2 ? 0.6 : 0.42)).toFixed(2) + '" rx=".66" ry="1.25" fill="' + c[4] + '" transform="rotate(' + (i * 22.5 + 11) + ')"/>'; }
          return g + '<g id="' + name + '">' + s + seeds + '</g>';
        };
        var css = '<style>@keyframes mlgo{from{transform:var(--from)}}@keyframes mlcut{0%{stroke-dashoffset:100}45%{stroke-dashoffset:0;opacity:1}100%{stroke-dashoffset:0;opacity:0}}</style>', nclip = 0;
        // one slice of the melon `name`: poly in melon units, moved to (x, y) and scaled
        var slice = function (name, poly, x, y, k, o) { o = o || {}; nclip += 1; var c = id + 'c' + nclip, dd = dOf(poly); return '<clipPath id="' + c + '"><path d="' + dd + '"/></clipPath><g style="transform:translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px) scale(' + k + ')' + (o.rot ? ' rotate(' + o.rot + 'deg)' : '') + ';' + (o.from ? '--from:translate(' + o.from[0].toFixed(2) + 'px,' + o.from[1].toFixed(2) + 'px) scale(' + (o.from[2] || 1) + ');animation:mlgo ' + (o.ms || 600) + 'ms ' + (o.wait || 0) + 'ms cubic-bezier(.3,.9,.4,1.1) backwards' : '') + '" ' + (o.more || '') + '><g clip-path="url(#' + c + ')"><use href="#' + name + '"/></g><path d="' + dd + '" fill="none" stroke="' + P.dark(pal()[0], 0.25) + '" stroke-width="' + (0.5 / k).toFixed(2) + '" stroke-linejoin="round"/></g>'; };
        var chalk = function (x1, y1, x2, y2, on) { return D.line(x1, y1, x2, y2, '#5a2b12', on ? 1.7 : 1.4, 'opacity=".5"') + D.line(x1, y1, x2, y2, '#fffdf2', on ? 1.1 : 0.9, 'stroke-dasharray="2.2 1.8"' + (on === 2 ? ' class="k-glow"' : '')); };
        var board = function (x, y, w, h) { return D.rect(x - w / 2, y - h / 2 + 1.6, w, h, 'rgba(60,25,8,.45)', 5) + D.rect(x - w / 2, y - h / 2, w, h, '#e6b579', 5) + D.rect(x - w / 2 + 1.2, y - h / 2 + 1.2, w - 2.4, h - 2.4, '#f3cd98', 4) + D.path('M' + (x - w * 0.36) + ' ' + (y - h * 0.3) + 'q' + w * 0.3 + ' 3 ' + w * 0.7 + ' 0M' + (x - w * 0.4) + ' ' + (y + h * 0.34) + 'q' + w * 0.36 + ' -3 ' + w * 0.8 + ' 0', 'none', 'stroke="#dba765" stroke-width=".6"'); };
        var plate = function (x, y, w) { return D.oval(x, y + 0.9, w, w * 0.2, 'rgba(60,25,8,.35)') + D.oval(x, y, w, w * 0.2, '#ffffff') + D.oval(x, y - 0.2, w * 0.74, w * 0.13, '#e8eef5'); };
        var tag = function (x, y, t, s, c) { return D.text(x, y, t, s || 4, c || '#7a1f3d', 'middle', '#fffaf0'); };
        var live = function () { return X.started() && !X.won() && !X.busy; };

        /* ---- slicing: swipe across the melon, or carry the chop hand to its edge */
        var chopAt = function (c) {
          if (has(d.cuts, c)) { sound('tick'); return; } if (d.cuts.length >= 6) { sound('no'); X.say('So many slices! Take a new melon.'); return; }
          if (d.fed >= 0) d.fed = -1; served = false; d.cuts = d.cuts.concat([c]); d.moved = true; fresh = 1; sound('chop'); juice(cx, cy, 20); fx.punch(st, cx, cy, 1.03);
          var n = slices(r.shape, d.cuts).length; slash = fx.calm ? null : c; fx.note(st, cx, cy + 2, n + ' pieces', '#fff3b0');
        };
        var snapDrop = function (x, y) { var nx = (x - cx) / sz[0], ny = (y - cy) / sz[1], e = function (v) { return Math.max(1, Math.min(7, Math.round((v + 0.5) * 8))); }; return Math.abs(nx) > 0.75 || Math.abs(ny) > 0.85 ? null : Math.abs(ny) >= Math.abs(nx) ? ['v', e(nx)] : ['h', e(ny)]; };
        var swipe = function (a, b) {
          var dx = b[0] - a[0], dy = b[1] - a[1], len = Math.sqrt(dx * dx + dy * dy), t = ((cx - a[0]) * dx + (cy - a[1]) * dy) / (len * len || 1), nx = a[0] + dx * t - cx, ny = a[1] + dy * t - cy; if (len < 9) return 'tap';
          if (Math.sqrt(nx * nx + ny * ny) > sz[1] * 0.62) return 'far'; if (len < sz[1] * 0.36) return 'short';
          var ang = Math.abs(Math.atan2(dy, dx)) * 180 / Math.PI, e = function (v) { return Math.max(1, Math.min(7, Math.round((v + 0.5) * 8))); }; if (ang > 90) ang = 180 - ang;
          if (ang > 66) return ['v', e((a[0] + dx * ((cy - a[1]) / (dy || 1)) - cx) / sz[0])]; if (ang < (r.shape === 'round' ? 24 : 17)) return ['h', e((a[1] + dy * ((cx - a[0]) / (dx || 1)) - cy) / sz[1])]; return ['d', dx * dy > 0 ? -1 : 1];
        };
        var hitPiece = function (x, y) { var l = slices(r.shape, d.cuts), best = -1; l.forEach(function (p, i) { var c = mid(p), px = x - cx - c[0] * 0.12, py = y - cy - c[1] * 0.12, inside = false, j, k = p.length - 1; for (j = 0; j < p.length; k = j++) if ((p[j][1] > py) !== (p[k][1] > py) && px < (p[k][0] - p[j][0]) * (py - p[j][1]) / (p[k][1] - p[j][1]) + p[j][0]) inside = !inside; if (inside) best = i; }); return best; };
        var feed = function (i) { var l = slices(r.shape, d.cuts); if (l.length < 2) { sound('no'); X.say('Slice the melon first!'); return; } if (d.fed === i) { d.fed = -1; sound('tick'); return; } d.fed = i; d.moved = true; served = false; fresh = 2; sound('pop'); };
        if (r.kind === 'cut' || r.kind === 'feed') {
          st.zone({ id: 'board', x: 6, y: 25, w: 88, h: 60, look: 'ghost', showLabel: false, label: 'The melon', layout: 'free', accepts: 'chop', z: 2, onDrop: function (sp) { var c = snapDrop(sp.x, sp.y); ghost = null; if (sp.zoneRef) sp.zoneRef._remove(sp); sp.moveTo(sp.homeX, sp.homeY, { jump: true }); sp.pop(); if (!live()) return; X.wave += 1; X.say(X.askFor()); if (c) chopAt(c); else sound('no'); X.draw(); } }).el.style.opacity = 0;
          var hand = X.g(st.sprite({ id: 'chop', html: '<svg viewBox="0 0 20 20" style="width:100%">' + D.circ(10, 10, 9.4, '#fff7e6', 'stroke="#e2553f" stroke-width="1.2"') + '<g transform="translate(10.4 10.6) scale(.74)">' + D.path('M-5 7q-2 -5 -1 -10q.6 -2 2 -1.4v-3.8q.3 -1.6 1.7 -1.4t1.4 1.6v-.6q.4 -1.4 1.7 -1.2t1.3 1.6v.9q.6 -1.1 1.7 -.8t1 1.6v8q0 4 -3 6z', '#f7b98b', 'stroke="#8a4a22" stroke-width=".7"') + D.rect(-5.6, 5.2, 11, 3.8, '#e2553f', 1.2) + '</g></svg>', w: 17, h: 17, x: 17, y: 110, z: 10, drag: true, zone: undefined, kind: 'chop', label: 'The chop hand. Drag it to the edge of the melon.' }));
          hand.el.addEventListener('pointermove', function () { if (!hand.el.classList.contains('sk-held')) return; var c = snapDrop(hand.x, hand.y), was = ghost && ghost.join(); ghost = c; if ((c && c.join()) !== was) X.draw(); });
          X.key('fresh', 'New melon', 79, 34, false, 'Take a fresh melon', function () { if (!d.cuts.length) { sound('no'); return; } d.cuts = []; if (r.kind === 'feed') d.fed = -1; d.moved = false; served = false; sound('toot'); fx.fly(st, '🍉', [104, 90], [cx, cy], { size: 14, ms: 360, high: 24 }); }, 4.4, 110); if (r.kind === 'feed') st.sprites.fresh.moveTo(46, 110, { jump: true });
          var from = null, last = null, el = K.touch(st, { x: 4, y: 24, w: r.kind === 'feed' ? 60 : 92, h: 60, z: 11, on: live, start: function (p) { from = p; last = p; } });
          if (el) { var at = function (e) { var b = st.el.getBoundingClientRect(), u = b.width / 100; return [(e.clientX - b.left) / u, (e.clientY - b.top) / u]; };
            el.addEventListener('pointermove', function (e) { if (!from) return; var p = at(e); if (Math.abs(p[0] - last[0]) + Math.abs(p[1] - last[1]) > 3) { last = p; fx.boom(st, 'spark', p[0], p[1], { n: 3, size: 0.5, colors: ['#ffffff', pal()[3]] }); } });
            el.addEventListener('pointerup', function (e) { if (!from || !live()) { from = null; return; } var a = from, b = at(e), c = swipe(a, b); from = null; X.wave += 1; X.say(X.askFor()); if (c === 'tap') { if (r.kind === 'feed') { var i = hitPiece(b[0], b[1]); if (i >= 0) feed(i); else X.stage.sprites.momo.el.click(); } else { sound('tick'); fx.boom(st, 'spark', b[0], b[1], { n: 6 }); X.say('Swipe all the way across!'); } } else if (c === 'far') { sound('toot'); X.say(b[1] > 78 || a[1] > 78 || r.kind === 'feed' && b[0] > 62 ? 'Hey! I am not a melon!' : 'Whoosh! Swipe over the melon.'); } else if (c === 'short') { sound('no'); X.say('Swipe all the way across!'); } else { d.moved = true; chopAt(c); } X.draw(); st.changed(); });
            el.addEventListener('pointercancel', function () { from = null; }); }
          if (r.kind === 'feed') K.hot(X, 'momo', 82, 84, 30, 38, 'Momo. Tap to feed one share', function () { feed(d.fed >= 0 ? (d.fed + 1) % slices(r.shape, d.cuts).length : 0); }, 12);
        }
        /* ---- sliding knobs on chalk lines */
        var knob = function (kid, x, y, lab, set, get) {
          var face = '<svg viewBox="0 0 24 24" style="width:100%"><circle cx="12" cy="12" r="10.6" fill="#fff" stroke="#e2553f" stroke-width="2"/><path d="M9 8l-4 4 4 4M15 8l4 4-4 4" fill="none" stroke="#e2553f" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>', sp = X.g(st.sprite({ id: kid, html: face, w: 11, h: 11, x: x, y: y, z: 10, drag: true, kind: 'knob', label: lab }));
          var go = function (px, done) { if (!live()) return; var was = get(); set(px); if (get() !== was) { sound('tick'); d.moved = true; served = false; X.draw(); } if (done) { d.moved = true; X.wave += 1; X.say(X.askFor()); X.draw(); } };
          sp.el.addEventListener('pointermove', function () { if (sp.el.classList.contains('sk-held')) go(sp.x); }); sp.drop = function () { go(sp.x, true); }; return sp;
        }, knobs = {};
        if (r.kind === 'fix' || r.kind === 'two' || r.kind === 'grow') st.zone({ id: 'board', x: 2, y: 25, w: 96, h: 74, look: 'ghost', showLabel: false, label: 'The melon', layout: 'free', accepts: 'knob', z: 2, onDrop: function (sp) { if (sp.zoneRef) sp.zoneRef._remove(sp); sp.drop(); } }).el.style.opacity = 0;
        if (r.kind === 'fix') r.at.forEach(function (v, i) { knobs['line' + i] = knob('line' + i, 50, 76, 'Chalk line ' + (i + 1) + '. Slide it.', function (px) { var lo = i ? d.cuts[i - 1][1] + 1 : 1, hi = i < r.n - 2 ? d.cuts[i + 1][1] - 1 : 7, c = d.cuts.slice(); c[i] = ['v', Math.max(lo, Math.min(hi, Math.round(((px - cx) / sz[0] + 0.5) * 8)))]; d.cuts = c; }, function () { return d.cuts[i][1]; }); });
        var bar = function (key, top) { return function (px) { d[key] = Math.max(1, Math.min(top, Math.round((px - X0) / U))); }; };
        if (r.kind === 'two') { knobs.kA = knob('kA', 50, 52, 'The chalk line on the big melon', bar('a', r.big - 1), function () { return d.a; }); knobs.kB = knob('kB', 50, 82, 'The chalk line on the small melon', bar('b', r.small - 1), function () { return d.b; }); }
        if (r.kind === 'grow') knobs.kW = knob('kW', 50, 81, 'The end of the melon. Pull it.', bar('w', 24), function () { return d.w; });
        /* ---- the press */
        if (r.want === 'both') [['A', 'a', 17, 'Pip'], ['B', 'b', 83, 'Bo']].forEach(function (q) {
          var mv = function (dv) { return function () { var i = SEQ.indexOf(d[q[1]]) + dv; if (i < 0 || i >= SEQ.length) { sound('no'); return; } d[q[1]] = SEQ[i]; d.moved = true; served = false; sound(dv > 0 ? 'pop' : 'tick'); }; };
          X.key('less' + q[0], '−', q[2] - 7.6, 14, false, q[3] + ': fewer shares', mv(-1), 6.4, 110); X.key('more' + q[0], '+', q[2] + 7.6, 14, true, q[3] + ': more shares', mv(1), 6.4, 110);
          K.touch(st, { x: q[2] - 15, y: 29, w: 30, h: 38, z: 11, on: live, scrub: { x: ['less' + q[0], 'more' + q[0]], y: ['less' + q[0], 'more' + q[0]] }, per: 6, tap: function (x, y) { return Math.abs(x - q[2]) < 14 && Math.abs(y - 47) < 14 ? 'more' + q[0] : null; } });
        });
        if (r.kind === 'size' && r.want !== 'both') {
          var turn = function (dv) { return function () { var i = SEQ.indexOf(d.n) + dv; if (i < 0 || i >= SEQ.length) { sound('no'); return; } d.n = SEQ[i]; d.moved = d.n !== r.than; served = false; fresh = 1; sound(dv > 0 ? 'pop' : 'tick'); }; };
          X.key('fewer', '− Fewer', 26, 38, false, 'Fewer shares', turn(-1), 5, 110); X.key('more', '+ More', 74, 38, true, 'More shares', turn(1), 5, 110);
          K.touch(st, { x: 52, y: 28, w: 46, h: 44, z: 11, on: live, scrub: { x: ['fewer', 'more'], y: ['fewer', 'more'] }, per: 7, tap: function (x, y) { return Math.abs(x - 74.5) < 18 && Math.abs(y - 47) < 17 ? 'more' : null; } });
        }
        /* ---- the plate that wants to be a whole melon */
        var tray = [];
        if (r.kind === 'whole') {
          st.zone({ id: 'plate', x: 22, y: 26, w: 56, h: 50, look: 'ghost', showLabel: false, label: 'The plate', layout: 'free', accepts: 'slice', z: 2, onDrop: function (sp) { sp.zoneRef._remove(sp); sp.hide(); sp.gone = true; if (!live()) return; d.p = d.p.concat([sp.value]); d.moved = true; served = false; fresh = 1; X.wave += 1; X.say(X.askFor()); sound('pop'); juice(50, 47, 8); fx.note(st, 50, 38, d.p.length + (d.p.every(function (v) { return v === r.n; }) ? ' ' + (d.p.length > 1 ? MANY[r.n] : WORD[r.n]) : ''), '#fff3b0'); X.draw(); } }).el.style.opacity = 0;
          r.tray.forEach(function (v, i) { var n = r.tray.length, sp = X.g(st.sprite({ id: 's' + i, html: '', w: 13, h: 15, x: 50 + (i - (n - 1) / 2) * 13.4, y: 93, z: 10, drag: true, kind: 'slice', value: v, label: 'One ' + WORD[v] })); tray.push(sp); });
          X.key('back', 'Take one off', 50, 40, false, 'Take the last slice off the plate', function () { if (d.p.length <= r.start) { sound('no'); return; } var v = d.p[d.p.length - 1]; d.p = d.p.slice(0, -1); d.moved = d.p.length > r.start; served = false; sound('tick'); var q = tray.filter(function (t) { return t.gone && t.value === v; }).pop(); if (q) { q.gone = false; q.show(); q.moveTo(q.homeX, q.homeY, { jump: true }); q.pop(); } }, 4.4, 111.5, 11);
        }
        // the row of lanterns: one lights up for each melon done
        var lanterns = function () { var s = D.path('M0 25.5Q50 33 100 25.5', 'none', 'stroke="#5a2b12" stroke-width=".5"'), i, n = X.total, lit = X.index + (X.won() ? 1 : 0), c = ['#ff5d73', '#ffb02e', '#3bceac', '#4d9de0', '#b388eb', '#ff9f43']; for (i = 0; i < n; i++) { var x = 8 + i * 84 / (n - 1), y = 25.5 + 7.5 * (1 - Math.pow((x - 50) / 50, 2)) * 0.5, on = i < lit; s += '<g ' + (on && i === lit - 1 && X.won() && !fx.calm ? 'class="k-pop"' : '') + '>' + (on ? P.glow(x, y + 2.6, 6.5, c[i % 6], 0.8) : '') + D.rect(x - 1, y - 0.4, 2, 0.9, '#5a2b12') + D.oval(x, y + 2.6, 2.5, 2.3, on ? c[i % 6] : 'rgba(255,255,255,.5)', 'stroke="#5a2b12" stroke-width=".25"') + (on ? D.oval(x - 0.6, y + 2, 0.7, 1.1, '#fff', 'opacity=".6"') : '') + '</g>'; } return s; };
        // guests on springs. share: the part of the whole each one got (0 none)
        var guests = function (list, n) {
          list = list.slice().sort(function (a, b) { return mid(a)[0] - mid(b)[0] || mid(a)[1] - mid(b)[1]; });   // the left share goes to the left guest
          var s = '', i, tot = list.reduce(function (a, p) { return a + area(p); }, 0), xs = n === 2 ? [30, 70] : [15, 38.4, 61.6, 85], wide = Math.max.apply(null, list.map(function (p) { var v = p.map(function (q) { return q[0]; }); return Math.max.apply(null, v) - Math.min.apply(null, v); })), fitK = Math.min(n === 2 ? 0.62 : 0.6, (n === 2 ? 38 : 22) / wide);
          for (i = 0; i < n; i++) {
            var got = served || X.won() ? (list[i] ? area(list[i]) / tot : 0) : null, dy = got == null ? 0 : Math.max(-6, Math.min(6, (got * n - 1) * 6)), base = 95 + dy, mood = got == null ? 'happy' : got === 0 ? 'sad' : got * n > 1.05 ? 'wow' : got * n < 0.95 ? 'sad' : 'happy', g = GUEST[i], j, z = '';
            for (j = 0; j < 4; j++) z += (j ? 'L' : 'M') + (xs[i] + (j % 2 ? 3 : -3)) + ' ' + (base + 0.6 + (101 - base - 0.6) * j / 3).toFixed(2);
            s += D.path(z, 'none', 'stroke="#f4f7ff" stroke-width="1"') + D.rect(xs[i] - 6.4, base - 0.4, 12.8, 1.8, '#e2553f', 0.9) + P.monster(xs[i], base - 0.2, 0.86, g[0], mood, g[1]);
            if (list[i] && got != null) { var c = mid(list[i]), k = fitK, ys = list[i].map(function (q) { return q[1]; }), py = base - (g[1] === 1 ? 21 : 17.5) - (Math.max.apply(null, ys) - c[1]) * k; s += slice(id, list[i], xs[i] - c[0] * k, py - c[1] * k, k, { from: [cx, cy, 1], wait: i * 90, more: '' }); }
          }
          if (served && list.length > n) for (i = n; i < list.length; i++) { var c2 = mid(list[i]); s += slice(id, list[i], 50 + (i - n) * 8 - c2[0] * 0.5, 96 - c2[1] * 0.5, 0.5, { from: [cx, cy, 1], rot: 20 + i * 40 }); }
          return s;
        };
        // a balance: t from -1 (left heavy) to 1 (right heavy)
        var scale = function (y, t) { var a = t * 9, L = 27, rad = a * Math.PI / 180, lx = 50 - L * Math.cos(rad), ly = y - L * Math.sin(rad), rx = 50 + L * Math.cos(rad), ry = y + L * Math.sin(rad), pan = function (x, yy) { return D.path('M' + x.toFixed(2) + ' ' + yy.toFixed(2) + 'l-9 7.4M' + x.toFixed(2) + ' ' + yy.toFixed(2) + 'l9 7.4', 'none', 'stroke="#7a4a2a" stroke-width=".5"') + D.path('M' + (x - 11).toFixed(2) + ' ' + (yy + 7.2).toFixed(2) + 'h22q-3 4.4 -11 4.4t-11 -4.4z', '#ffd23f', 'stroke="#a8740c" stroke-width=".5"'); }; return { s: D.poly([[47.6, 102], [52.4, 102], [50.9, y], [49.1, y]], '#9a5a2c') + D.rect(42, 100.6, 16, 2, '#7a4522', 1) + D.line(lx, ly, rx, ry, '#7a4522', 1.7) + D.circ(50, y, 1.9, '#ffd23f', 'stroke="#a8740c" stroke-width=".5"') + pan(lx, ly) + pan(rx, ry), L: [lx, ly + 7], R: [rx, ry + 7] }; };

        // Momo: mostly a mouth. mood: wait, full, yum, bleh
        var momo = function (x, y, mood, bite) {
          var g = P.grad(['#ffb199', '#ff7a59', '#d9482f'], 'ball'), o = g.def + D.oval(x, y + 0.6, 17, 2.2, 'rgba(40,15,5,.35)'), eye = function (ex) { return mood === 'yum' ? D.path('M' + (ex - 3) + ' ' + (y - 29) + 'q3 -4 6 0', 'none', 'stroke="#3a1420" stroke-width="1.3"') : D.circ(ex, y - 29.6, 4.1, '#fff') + D.circ(ex - (mood === 'bleh' ? -1.2 : 1.4), y - 29.2 + (mood === 'bleh' ? -1 : 0.4), 2.1, '#3a1420') + D.circ(ex - (mood === 'bleh' ? -1.8 : 0.8), y - 30, 0.7, '#fff'); };
          o += D.path('M' + (x - 9) + ' ' + (y - 36) + 'q-1 -6 -5 -7q0 5 1 10zM' + (x + 9) + ' ' + (y - 36) + 'q1 -6 5 -7q0 5 -1 10z', '#ffe27a') + D.path('M' + (x - 15) + ' ' + y + 'q-5 -39 15 -39t15 39q-3.8 3 -7.5 0t-7.5 0 -7.5 0 -7.5 0z', g.url) + eye(x - 5.4) + eye(x + 5.4) + D.circ(x - 12, y - 22, 2.2, '#ff4f6d', 'opacity=".45"') + D.circ(x + 12, y - 22, 2.2, '#ff4f6d', 'opacity=".45"');
          if (mood === 'yum') return '<g class="k-bob" style="animation-duration:.5s">' + o + D.path('M' + (x - 9) + ' ' + (y - 16) + 'q4.5 6 9 0t9 0', 'none', 'stroke="#7a1430" stroke-width="1.7"') + '</g>' + (bite || '');
          o += D.oval(x, y - 13.4, 11.4, mood === 'full' ? 8.6 : 9.4, '#5a0f2c') + D.oval(x, y - 7.4, 6.6, 3, '#ff6f91') + D.rect(x - 5.6, y - 22.4, 4.4, 4.2, '#fff', 1) + D.rect(x + 1.2, y - 22.4, 4.4, 4.2, '#fff', 1);
          if (mood === 'bleh') o += D.path('M' + (x - 4) + ' ' + (y - 8) + 'q0 11 4.4 11t4.4 -11z', '#ff6f91') + D.line(x + 0.2, y - 7, x + 0.2, y - 1, '#d9446a', 0.7);
          return o + (bite || '');
        };

        return {
          draw: function () {
            var s = css + '<defs>', out = lanterns(), i, won = X.won(), step = X.step(), shown = served || won; nclip = 0; s += melon(r.shape, sz[0], sz[1], id) + (r.kind === 'two' ? melon('box', r.big * U, 15, id + 'a') + melon('box', r.small * U, 15, id + 'b') : r.kind === 'grow' ? melon('box', d.w * U, 15, id + 'a') + melon('box', r.piece * U, 15, id + 'b') : '') + '</defs>';
            if (step < 2) { V.set(s + out); return; }
            if (r.kind === 'cut' || r.kind === 'fix' || r.kind === 'feed') {
              var list = slices(r.shape, d.cuts), hint = null; if (r.kind !== 'fix' && (X.teach >= 2 || X.help) && !shown) hint = nextCut(r.n, d.cuts, r.shape);
              if (r.kind !== 'feed') out += (shown ? '' : board(cx, cy, sz[0] + 10, sz[1] + 7)) + guests(list, r.n); else out += board(cx, cy, 56, 53);
              if (r.kind === 'fix' && !shown) { out += slice(id, outline(r.shape, sz[0], sz[1]), cx, cy, 1); d.cuts.forEach(function (c) { var x = cx + (c[1] / 8 - 0.5) * sz[0]; out += chalk(x, cy - sz[1] / 2 - 3, x, cy + sz[1] / 2 + 3, 1); }); }
              else if (!shown || r.kind === 'feed') list.forEach(function (p, k) {
                if (r.kind === 'feed' && k === d.fed) return; var c = mid(p), f = list.length > 1 ? 0.12 : 0; out += slice(id, p, cx + c[0] * f, cy + c[1] * f, 1, fresh === 1 ? { from: [cx, cy, 1], ms: 260 } : {});
              });
              if (r.kind === 'feed') {
                var fed = d.fed >= 0 && list[d.fed], ok = fed && list.length === r.n && fair(list), mood = won ? 'yum' : served ? 'bleh' : fed ? 'full' : 'wait', bite = '';
                if (fed) { var q = mid(fed), kk = list.length > 2 ? 0.66 : 0.52, ex = 82, ey = served && !won ? 95 : 88; if (!won) bite = slice(id, fed, ex - q[0] * kk, ey - q[1] * kk, kk, fresh === 2 ? { from: [cx, cy, 1], ms: 420 } : {}); else bite = '<g class="k-pop" style="animation-direction:reverse;animation-fill-mode:forwards;animation-duration:.5s">' + slice(id, fed, ex - q[0] * kk, ey - q[1] * kk, kk, {}) + '</g>'; }
                out += momo(82, 102, mood, bite) + D.path('M70.500 52h23q3 0 3 3v5q0 3 -3 3h-8l-3 3.6 -1.4 -3.6h-10.600q-3 0 -3 -3v-5q0 -3 3 -3z', '#ffffff', 'stroke="#e2553f" stroke-width=".7"') + K.txt(82, 59.300, r.word === 'half' ? 'half' : 'a ' + r.word, 4.9, '#7a1f3d');
                if (X.teach >= 1 && !shown && list.length === r.n && fair(list) || won) list.forEach(function (p, k) { if (k === d.fed) return; var c = mid(p); out += tag(cx + c[0] * 1.12, cy + c[1] * 1.12 + 1.6, r.word, 4.4); });
                if (served && !ok) out += tag(cx, 82, r.n + ' equal shares, please!', 4);
              } else if (!shown && list.length === r.n && fair(list) && X.teach >= 2) list.forEach(function (p) { var c = mid(p); out += tag(cx + c[0] * 1.12, cy + c[1] * 1.12 + 1.6, WORD[r.n], 4.4); });
              if (won && r.kind !== 'feed') out += tag(50, 46, r.n + ' ' + MANY[r.n], 7.4, '#b3123f');
              var show = ghost || hint; if (show && !shown) { var L = show, hx = cx + (L[1] / 8 - 0.5) * sz[0], hy = cy + (L[1] / 8 - 0.5) * sz[1]; if (L[0] === 'v') out += chalk(hx, cy - sz[1] / 2 - 3, hx, cy + sz[1] / 2 + 3, ghost ? 1 : 2); else if (L[0] === 'h') out += chalk(cx - sz[0] / 2 - 3, hy, cx + sz[0] / 2 + 3, hy, ghost ? 1 : 2); else out += chalk(cx - sz[0] / 2, cy + L[1] * sz[1] / 2, cx + sz[0] / 2, cy - L[1] * sz[1] / 2, ghost ? 1 : 2); }
              if (slash) { var Z = slash, zx = cx + (Z[1] / 8 - 0.5) * sz[0], zy = cy + (Z[1] / 8 - 0.5) * sz[1], q4 = Z[0] === 'v' ? [zx, cy - sz[1] / 2 - 9, zx, cy + sz[1] / 2 + 9] : Z[0] === 'h' ? [cx - sz[0] / 2 - 9, zy, cx + sz[0] / 2 + 9, zy] : [cx - sz[0] * 0.6, cy + Z[1] * sz[1] * 0.6, cx + sz[0] * 0.6, cy - Z[1] * sz[1] * 0.6]; [[4.2, pal()[3]], [1.7, '#ffffff']].forEach(function (w) { out += '<path pathLength="100" d="M' + q4[0].toFixed(2) + ' ' + q4[1].toFixed(2) + 'L' + q4[2].toFixed(2) + ' ' + q4[3].toFixed(2) + '" stroke="' + w[1] + '" stroke-width="' + w[0] + '" stroke-linecap="round" stroke-dasharray="100" style="animation:mlcut .42s ease-out forwards"/>'; }); slash = null; }
              if (r.kind === 'fix') d.cuts.forEach(function (c, k) { var sp = knobs['line' + k]; if (shown) sp.hide(); else { if (X.started()) sp.show(); if (!sp.el.classList.contains('sk-held')) sp.moveTo(cx + (c[1] / 8 - 0.5) * sz[0], cy + sz[1] / 2 + 6, { jump: true }); } });
            }
            if (r.kind === 'size') {
              var two = r.want === 'both', heavy = shown && !two ? Math.max(-1, Math.min(1, (1 / d.n - 1 / r.than) * 7)) : 0, mel = function (x, n, only, m) { var o = '', k; for (k = 0; k < n; k++) { var p = shareOf(r.shape, n, k), c = mid(p), f = n > 1 ? 0.1 : 0; if (shown && k === 0) continue; o += '<g opacity="' + (only && k ? 0.4 : 1) + '">' + slice(id, p, x + c[0] * f * m, 47 + c[1] * f * m, m, {}) + '</g>'; } return o; };
              if (two) [[17, d.a, 'Pip', '#ff7a59', 0, 0.62], [50, r.than, 'Tutu', '#3bceac', 1, 0.66], [83, d.b, 'Bo', '#b388eb', 3, 0.95]].forEach(function (q, k) {
                var m = r.shape === 'box' ? 0.42 : 0.6, x = q[0], dy = shown ? Math.max(-7, Math.min(7, (r.than / q[1] - 1) * 11)) : 0, base = 95 + dy, z = '', j, ok2 = k === 1 || (k ? q[1] < r.than && q[1] > 1 : q[1] > r.than), p = shareOf(r.shape, q[1], 0), c = mid(p), top = base - [0, 20, 14][q[4] === 0 ? 2 : q[4] === 1 ? 1 : 2] * q[5];
                out += D.rect(x - 15.4, 29, 30.8, 37, k === 1 ? 'rgba(255,250,240,.82)' : 'rgba(255,250,240,.96)', 3.6, k === 1 ? '' : 'stroke="#e2553f" stroke-width=".8"') + mel(x, q[1], k === 1, m) + P.plank(x, 66, 27, 6.4, q[2] + ': ' + q[1], 4.2);
                for (j = 0; j < 4; j++) z += (j ? 'L' : 'M') + (x + (j % 2 ? 3 : -3)) + ' ' + (base + 0.6 + (102 - base - 0.6) * j / 3).toFixed(2);
                out += D.path(z, 'none', 'stroke="#f4f7ff" stroke-width="1"') + D.rect(x - 6.4, base - 0.4, 12.8, 1.8, '#e2553f', 0.9) + P.monster(x, base - 0.2, q[5], q[3], !shown ? 'happy' : ok2 ? 'happy' : 'sad', q[4]);
                if (shown) out += slice(id, p, x - c[0] * m * 0.7 + (k === 0 ? 9.5 : k === 1 ? 9 : -11), base - 6 - c[1] * m * 0.7, m * 0.7, { from: [x, 47, 0.8], wait: k * 140 });
              }); else {
                var b = scale(80, heavy), mm = r.shape === 'box' ? 0.62 : 0.72;
                out += D.rect(4, 29, 43, 37, 'rgba(255,250,240,.82)', 4) + D.rect(53, 29, 43, 37, 'rgba(255,250,240,.96)', 4, 'stroke="#e2553f" stroke-width=".8"') + mel(25.5, r.than, true, mm) + mel(74.5, d.n, false, mm);
                out += P.plank(25.5, 67, 37, 6.6, 'Tutu: ' + r.than + ' shares', 3.9) + P.plank(74.5, 67, 37, 6.6, d.n === 1 ? 'You: 1 whole' : 'You: ' + d.n + ' shares', 3.9) + b.s;
                [[r.than, b.L, 25.5], [d.n, b.R, 74.5]].forEach(function (q, k) { var p = shareOf(r.shape, q[0], 0), c = mid(p), m = r.shape === 'box' ? 0.36 : 0.44, bot = Math.max.apply(null, p.map(function (e) { return e[1]; })); if (shown) out += slice(id, p, q[1][0] - c[0] * m, q[1][1] + 1.4 - bot * m, m, { from: [q[2], 47, mm], wait: k * 160 }); });
                out += P.monster(8, 102, 0.74, '#3bceac', won ? 'happy' : 'wow', 1) + P.monster(92, 102, 0.74, '#ff7a59', won ? 'happy' : served ? 'sad' : 'wow', 0);
              }
            }
            if (r.kind === 'whole') {
              var ang = 0, full = d.p.reduce(function (a, v) { return a + 1 / v; }, 0), tight = d.p.length === r.n && full > 0.999 && full < 1.001, w2 = sz[0], h2 = sz[1];
              out += plate(50, 73, 32) + (r.shape === 'box' ? D.rect(50 - w2 / 2, 47 - h2 / 2, w2, h2, 'rgba(255,253,242,.75)', 1.6, 'stroke="#7a4a2a" stroke-width=".7" stroke-dasharray="2 1.6"') : D.circ(50, 47, w2 / 2, 'rgba(255,253,242,.75)', 'stroke="#7a4a2a" stroke-width=".7" stroke-dasharray="2 1.6"'));
              if ((X.teach >= 2 || X.help) && !won) for (i = 0; i < r.n; i++) out += r.shape === 'box' ? (i ? D.line(50 - w2 / 2 + i * w2 / r.n, 47 - h2 / 2, 50 - w2 / 2 + i * w2 / r.n, 47 + h2 / 2, '#b98a5a', 0.5, 'stroke-dasharray="1.6 1.4"') : '') : D.line(50, 47, 50 + w2 / 2 * Math.sin(i / r.n * TAU), 47 - w2 / 2 * Math.cos(i / r.n * TAU), '#b98a5a', 0.5, 'stroke-dasharray="1.6 1.4"');
              d.p.forEach(function (v, k) { var over = ang + 1 / v > 1.001, p = shareOf(r.shape, v, 0), o = { rot: r.shape === 'box' ? 0 : ang * 360 }, x = 50 + (r.shape === 'box' ? ang * w2 : 0), y = 47; if (over) { x += r.shape === 'box' ? -8 : 0; y -= 6; o.rot = (o.rot || 0) + 8; } if (fresh === 1 && k === d.p.length - 1) o.from = [x, y + 20, 1.1]; o.ms = 300; out += '<g' + (won ? ' class="k-spin" style="animation:kspin 1.3s ease-in-out 1;transform-origin:50px 47px;transform-box:view-box"' : '') + '>' + slice(id, p, x, y, 1, o) + '</g>'; ang += 1 / v; });
              if (won) out += '<g class="k-pop" style="animation-delay:1.1s">' + P.face(50, 45, 2.6, 'happy') + '</g>';
              else if (d.p.length) out += P.plank(50, 80, tight && X.teach >= 1 ? 44 : 28, 6.6, d.p.every(function (v) { return v === r.n; }) ? d.p.length + ' ' + (d.p.length > 1 ? MANY[r.n] : WORD[r.n]) + (tight && X.teach >= 1 ? ' = 1 whole' : '') : 'Mixed slices!', 4.2);
              if (served && full < 0.999) for (i = 0; i < 5; i++) out += '<path class="k-bob" d="M' + (44 + i * 3) + ' ' + (68 + (i % 2) * 2) + 'q-1 2.4 0 3.2t1.6 0 0 -3.2z" fill="' + pal()[2] + '"/>';
              tray.forEach(function (sp) { if (sp.gone) return; var p = shareOf(r.shape, sp.value, 0), c = mid(p), m = r.shape === 'box' ? 0.42 : r.n === 2 ? 0.4 : 0.5; sp.set({ html: '<svg viewBox="-7 -8 14 16" style="width:100%;height:100%;overflow:visible"><defs>' + melon(r.shape, sz[0], sz[1], id + 't' + sp.id) + '</defs>' + slice(id + 't' + sp.id, p, -c[0] * m, -c[1] * m - 1, m, {}) + (r.shape === 'round' || sp.value > 2 ? '' : '') + '</svg>', w: 13, h: 15 }); });
            }
            if (r.kind === 'two') {
              [[r.big, d.a, 40, id + 'a', r.off[0], 'kA'], [r.small, d.b, 70, id + 'b', r.off[1], 'kB']].forEach(function (q, row) {
                var Lw = q[0] * U, cut = q[1] * U, y = q[2], half = function (x0, x1) { return [[x0 - Lw / 2, -7.5], [x1 - Lw / 2, -7.5], [x1 - Lw / 2, 7.5], [x0 - Lw / 2, 7.5]]; }, sp = knobs[q[5]], tick, n = q[4][1];
                out += D.rect(X0 - 2, y - 9.4, Lw + (shown ? 7 : 4), 18.8, 'rgba(255,250,240,.72)', 3);
                if (shown) out += slice(q[3], half(0, cut), X0 + Lw / 2, y, 1, {}) + slice(q[3], half(cut, Lw), X0 + Lw / 2 + 3.4, y, 1, { from: [X0 + Lw / 2, y, 1] }) + (q[1] === (row ? r.B : r.A) ? D.rect(X0 + cut / 2 - 3.2, y - 5.6, 6.4, 11.2, '#fffaf0', 1.6) + D.frac(X0 + cut / 2, y - 0.4, q[4][0], q[4][1], 4.4, '#7a1f3d') : D.text(X0 + cut / 2, y + 2, '?', 5.4, '#7a1f3d', 'middle', '#fffaf0'));
                else out += slice(q[3], half(0, Lw), X0 + Lw / 2, y, 1, {}) + chalk(X0 + cut, y - 10, X0 + cut, y + 10, 1);
                if ((X.teach >= 2 || X.help || shown) && n) for (tick = 1; tick < n; tick++) out += D.path('M' + (X0 + tick * Lw / n) + ' ' + (y - 10.6) + 'l-1.4 -2.4h2.8z', '#e2553f');
                if (shown) sp.hide(); else { if (X.started()) sp.show(); if (!sp.el.classList.contains('sk-held')) sp.moveTo(X0 + cut, y + 11.6, { jump: true }); }
              });
              if (shown) out += D.line(X0 + r.A * 0 + d.a * U, 50, X0 + d.a * U, 88, '#5a2b12', 0.4, 'stroke-dasharray="1.4 1.4"') + D.line(X0 + d.b * U, 80, X0 + d.b * U, 88, '#5a2b12', 0.4, 'stroke-dasharray="1.4 1.4"');
              out += P.plank(X0 + r.big * U - 13, 54, 24, 5.6, 'big melon', 3.5) + P.plank(X0 + r.small * U + 18, 70, 26, 5.6, 'small melon', 3.5); out += P.monster(80, 111, 1.4, '#ff7a59', won ? 'happy' : served ? 'wow' : 'happy', 0) + P.monster(57, 111, 0.6, '#3bceac', won ? 'happy' : served ? 'wow' : 'happy', 1);
            }
            if (r.kind === 'grow') {
              var pw = r.piece * U, ww = d.w * U, box = function (x0, x1, Lw) { return [[x0 - Lw / 2, -7.5], [x1 - Lw / 2, -7.5], [x1 - Lw / 2, 7.5], [x0 - Lw / 2, 7.5]]; }, kw = knobs.kW;
              out += D.rect(X0 + pw + 3, 37.6, 9, 12, '#fffaf0', 2, 'stroke="#e2553f" stroke-width=".7"') + D.frac(X0 + pw + 7.5, 43, 1, r.of, 4.8, '#7a1f3d') + slice(id + 'b', box(0, pw, pw), X0 + pw / 2, 43.4, 1, {}) + D.rect(X0 - 2, 58.6, 88, 18.8, 'rgba(255,250,240,.6)', 3);
              if (shown) { var cnt = Math.floor(d.w / r.piece + 0.001), rest = d.w - cnt * r.piece; for (i = 0; i < cnt; i++) out += slice(id + 'a', box(i * pw, (i + 1) * pw, ww), X0 + ww / 2 + i * 0.7, 68, 1, { from: [X0 + ww / 2, 68, 1] }) + D.text(X0 + (i + 0.5) * pw + i * 0.7, 70, i + 1, 5.4, '#7a1f3d', 'middle', '#fffaf0'); if (rest) out += slice(id + 'a', box(cnt * pw, ww, ww), X0 + ww / 2 + cnt * 0.7, 68, 1, { from: [X0 + ww / 2, 68, 1] }) + D.text(X0 + cnt * pw + rest * U / 2 + cnt * 0.7, 70, '?', 5, '#7a1f3d', 'middle', '#fffaf0'); }
              else { out += slice(id + 'a', box(0, ww, ww), X0 + ww / 2, 68, 1, {}); if (X.teach >= 1 || X.help) for (i = 1; i * r.piece <= d.w; i++) if (i * r.piece < d.w) out += chalk(X0 + i * pw, 60, X0 + i * pw, 76, 1); }
              if (shown) kw.hide(); else { if (X.started()) kw.show(); if (!kw.el.classList.contains('sk-held')) kw.moveTo(X0 + ww, 81, { jump: true }); }
              out += D.line(X0, 43.4 + 8.4, X0, 60, '#5a2b12', 0.35, 'stroke-dasharray="1.2 1.2"') + D.line(X0 + pw, 43.4 + 8.4, X0 + pw, 60, '#5a2b12', 0.35, 'stroke-dasharray="1.2 1.2"') + P.monster(82, 111, 1.3, '#b388eb', won ? 'happy' : served ? 'wow' : 'happy', 2);
            }
            V.set(s + out); fresh = 0;
          },
          point: function () {
            if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || served) return null;
            if (r.kind === 'cut' || r.kind === 'feed') { var c = nextCut(r.n, d.cuts, r.shape), l = slices(r.shape, d.cuts); if (r.kind === 'feed' && l.length === r.n && fair(l)) return d.fed < 0 ? [cx - 6, cy - 2] : null; if (!c) return l.length === r.n && fair(l) ? null : [82, 116]; return c[0] === 'v' ? [cx + 2 + (c[1] / 8 - 0.5) * sz[0], cy - sz[1] / 2 + 4] : [cx - sz[0] / 2 + 4, cy + 6 + (c[1] / 8 - 0.5) * sz[1]]; }
            if (r.kind === 'fix') { var g = r.n === 2 ? [4] : [2, 4, 6], k = d.cuts.findIndex(function (q, i) { return q[1] !== g[i]; }); return k < 0 ? null : [cx + (d.cuts[k][1] / 8 - 0.5) * sz[0] + 2, cy + sz[1] / 2 + 12]; }
            if (r.want === 'both') return d.a <= r.than ? [26, 117] : d.b >= r.than ? [77, 117] : null; if (r.kind === 'size') return (r.want === 'smaller' ? d.n > r.than : d.n < r.than && d.n > 1) ? null : r.want === 'smaller' || d.n === 1 ? [78, 117] : [30, 117];
            if (r.kind === 'whole') { if (d.p.length === r.n) return null; var t = tray.filter(function (q) { return !q.gone && q.value === r.n; })[0]; return t ? [t.homeX + 2, t.homeY + 7] : null; }
            if (r.kind === 'two') return d.a !== r.A ? [X0 + d.a * U + 2, 58] : d.b !== r.B ? [X0 + d.b * U + 2, 88] : null; return d.w === r.W ? null : [X0 + d.w * U + 2, 87];
          },
          miss: function () {
            served = true; var l = d.cuts ? slices(r.shape, d.cuts) : [], line = 'Hmm! Try again.'; fx.shake(st, 0.8);
            if (r.kind === 'cut' || r.kind === 'fix') line = l.length < r.n ? 'Somebody got no melon!' : l.length > r.n ? 'Too many pieces! They roll away.' : 'Boing! Not fair. One share is bigger.';
            if (r.kind === 'feed') { line = l.length > 1 && fair(l) ? 'Burp! That was ' + (l.length < r.n ? 'too big' : 'too small') + ' for ' + (r.word === 'half' ? 'a half.' : 'a ' + r.word + '.') : 'Hey! These pieces are not equal.'; fx.boom(st, 'splash', 80, 86, { n: 18, colors: [pal()[4], pal()[2]] }); sound('toot'); }
            if (r.want === 'both') line = d.a <= r.than ? 'Boing! Pip\'s share is not smaller.' : d.b === 1 ? 'Bo took a whole melon! Slice it.' : 'Boing! Bo\'s share is not bigger.'; else if (r.kind === 'size') line = d.n === 1 ? 'The whole melon? You have to share!' : d.n === r.than ? 'The scale is flat. Same size!' : r.want === 'smaller' ? 'Clonk! Your share is bigger.' : 'Up it goes! Your share is smaller.';
            if (r.kind === 'whole') { var f = d.p.reduce(function (a, v) { return a + 1 / v; }, 0); line = d.p.some(function (v) { return v !== r.n; }) ? 'Two kinds of slices! Use only ' + MANY[r.n] + '.' : f < 1 ? 'Drip, drip! The melon is still open.' : 'Pop! That is more than one melon.'; juice(50, 70, 16); }
            if (r.kind === 'two') line = d.a === d.b ? 'Same length! But the melons are not the same size.' : d.a !== r.A ? 'Look at the big melon. Is that fair?' : 'Look at the small melon. Is that fair?'; if (r.kind === 'grow') line = d.w < r.W ? 'Too short! More pieces were there.' : 'Too long! That is one big melon.';
            X.say(line); X.later(4600, function () { served = false; X.say(X.askFor()); });
          },
          win: function () {
            served = true; X.memo.done = X.index + 1; sound('chop'); juice(50, 52, 30); X.sk.after(420, function () { [18, 50, 82].forEach(function (x, k) { fx.boom(st, 'confetti', x, 98, { n: 16, colors: [pal()[2], pal()[3], '#ffd23f', '#3bceac'] }); }); });
            if (r.kind === 'whole') X.sk.after(1100, function () { fx.boom(st, 'ring', 50, 50, { size: 2 }); fx.boom(st, 'star', 50, 50, { n: 20 }); sound('ding'); });
            if (r.kind === 'feed') X.sk.after(700, function () { sound('toot'); fx.boom(st, 'splash', 80, 86, { n: 22, colors: [pal()[4]] }); X.say('Buuurp! Momo says thank you.'); });
            X.say({ cut: 'All level! Everybody got the same.', fix: 'All level! Now it is fair.', feed: 'Gulp!', size: r.want === 'both' ? 'Small, middle, big!' : r.want === 'smaller' ? 'Yes! A smaller share.' : 'Yes! A bigger share.', whole: 'It rolls! One whole melon.', two: r.off && r.off[0].join() === r.off[1].join() ? 'Same fraction. Two different sizes!' : 'Look which share is longer!', grow: 'That is the whole melon!' }[r.kind]);
            if (X.index === X.total - 1) fx.finale(X, ['#ff4358', '#ffd23f', '#3bceac']);
          }
        };
      }
    });
  });
})();
