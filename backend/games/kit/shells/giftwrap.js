/* Sidekick game shell: giftwrap. Gift Wrap, for surface area. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   A gift shop at night. The gifts are alive and want to stay a surprise: eyes look out of every bare side of the box. The child pulls a pair of scissors over
   patterned paper, so many squares across and so many down, and snip: the sheet flies up and folds itself onto a side that it fits. Every side has a twin on
   the far side of the box, so the child turns the box with a finger to find what is still bare. A sheet that fits nowhere belongs to the shop cat.

     box: [4, 3, 2]        long, wide, tall. Six sheets hide it: 12 + 12 + 8 + 8 + 6 + 6 = 52 squares. A real turning 3D box, drawn to scale.
     trap: 24              the squares of paper the known slip uses (here how much fits inside: two sheets of 12). 26 would be the three sides that can be seen

   A miss plays out: the box turns to a bare side and the gift sticks its head out ("My back is cold!"). Every wrapped gift waits on the shelf, and at the end
   they all jump out. Teaching fades: round 1 lays the box out flat with the size of every side on it, and it folds itself up at the end. In round 2 the box is
   closed, with squares drawn on it and an empty place on the slip for every twin. From round 3 on there is only the box and its three lengths.

   Round keys: box [long, wide, tall] (1 to 6 each, needing up to 99 squares), trap; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6), papers (six emoji). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, PI = Math.PI;
  var PINK = '#ff5f8f', GOLD = '#ffd166', PAIR = ['#ff6f9c', '#35b8c4', '#ffbe3d'], KRAFT = '#c79660', INK = '#2a1420', CREAM = '#fff6e6';
  var MX = 7.5, MY = 80.5, MS = 39;   // the paper on the counter: its corner and its size

  K.look('giftwrap', { sound: 'bell|2', fx: 'coin', host: '🎁', sleek: { bg: ['#27335e', '#1a2145'], acc: PINK, acc2: GOLD, light: false, pattern: 'none', crew: { style: 'bun', gear: 'glasses', skin: '#e2ab82', hair: '#4a2418', top: '#35b8c4' } }, art: function (p) {
    // a shop window at night with snow outside, warm lamps, shelves full of rolls, and a long wooden counter
    var y = p.top, H = p.T, w = P.grad(['#2c3a6b', '#33427a', '#4a4a86']), c = P.grad(['#a9653c', '#8a4c2e', '#5f3024']), n = P.grad(['#0f1838', '#22336b', '#46609c']), s = w.def + c.def + n.def + D.rect(0, 0, 100, H, w.url), i, x;
    for (i = 0; i < 13; i++) s += D.rect(i * 8, 0, 4, y + 46, '#ffffff', 0, 'opacity=".025"');
    s += D.rect(5, y + 24, 66, 24, '#6b3b2c', 2) + D.rect(6.500, y + 1, 63, 45, n.url, 1.500); for (i = 0; i < 46; i++) s += D.circ(8 + p.rnd() * 60, y + 2 + p.rnd() * 40, 0.25 + p.rnd() * 0.5, '#ffffff', 'opacity="' + (0.35 + p.rnd() * 0.6).toFixed(2) + '"');
    for (i = 0; i < 9; i++) { x = 7 + i * 7; s += D.rect(x, y + 34 - (i * 5) % 11, 6, 14 + (i * 5) % 11, '#131d42') + (i % 2 ? D.rect(x + 1.4, y + 37, 1.2, 1.6, '#ffd98a') + D.rect(x + 3.4, y + 40, 1.2, 1.6, '#ffd98a') : D.rect(x + 3, y + 38, 1.2, 1.6, '#ffd98a')); }
    s += D.rect(37, y + 1, 1.6, 46, '#6b3b2c') + D.rect(4, y - 0.5, 68, 2, '#8a5238', 0.6) + D.rect(4, y + 45.500, 68, 2.200, '#8a5238', 0.6);
    for (i = 0; i < 11; i++) s += D.circ(3 + i * 9.4, y - 5.5 + Math.abs(Math.sin(i * 1.7)) * 2.4, 2.600, ['#ffd98a', '#ff9fbd', '#8fe3ea'][i % 3], 'opacity=".25"') + D.circ(3 + i * 9.4, y - 5.5 + Math.abs(Math.sin(i * 1.7)) * 2.4, 0.95, ['#ffe9b8', '#ffc4d6', '#c8f4f6'][i % 3]);
    s += P.glow(40, y + 26, 46, '#ffd9a0', 0.35);
    s += D.rect(0, y + 60, 100, H, c.url) + D.rect(0, y + 59, 100, 2.200, '#d08a5a') + D.rect(0, y + 61.200, 100, 1, 'rgba(40,12,8,.35)'); for (i = 0; i < 8; i++) s += D.path('M0 ' + (y + 67 + i * 8) + 'q26 ' + (i % 2 ? 1.6 : -1.6) + ' 54 0t46 0', 'none', 'stroke="#3d1a14" stroke-width=".4" opacity=".4"');
    return s;
  } });

  /* ---------------------------------------------------------------- the box: six sides on hinges. t: 0 lies flat, 1 is closed. The middle side is the top, the others fold down.
     sides 0 top, 1 front, 2 right, 3 back, 4 left, 5 bottom. o: a corner, U and V: its two directions, a and b: how many squares along them */
  var TWIN = [5, 3, 4, 1, 2, 0], PAIROF = [0, 1, 2, 1, 2, 0];
  var sides = function (l, w, h, t) {
    var q = t * PI / 2, c = Math.cos(q), s = Math.sin(q), c2 = Math.cos(2 * q), s2 = Math.sin(2 * q);
    return [{ o: [-l / 2, 0, -w / 2], U: [1, 0, 0], V: [0, 0, 1], a: l, b: w }, { o: [-l / 2, 0, w / 2], U: [1, 0, 0], V: [0, -s, c], a: l, b: h }, { o: [l / 2, 0, -w / 2], U: [c, -s, 0], V: [0, 0, 1], a: h, b: w },
      { o: [-l / 2, -h * s, -w / 2 - h * c], U: [1, 0, 0], V: [0, s, c], a: l, b: h }, { o: [-l / 2 - h * c, -h * s, -w / 2], U: [c, s, 0], V: [0, 0, 1], a: h, b: w }, { o: [l / 2 + h * c, -h * s, -w / 2], U: [c2, -s2, 0], V: [0, 0, 1], a: l, b: w }];
  };
  // the eye: turn and tilt in degrees, u: one square in the picture, x and y: the middle. Gives [across, down, near]
  var eye = function (turn, tilt, u, x, y, mid) { var a = turn * PI / 180, e = tilt * PI / 180, ca = Math.cos(a), sa = Math.sin(a), ce = Math.cos(e), se = Math.sin(e), f = function (p, dir) { var X = p[0] - (dir ? 0 : mid[0]), Y = p[1] - (dir ? 0 : mid[1]), Z = p[2] - (dir ? 0 : mid[2]), x1 = X * ca + Z * sa, z1 = Z * ca - X * sa; return [(dir ? 0 : x) + x1 * u, (dir ? 0 : y) + (z1 * se - Y * ce) * u, Y * se + z1 * ce]; }; f.u = u; return f; };
  var n2 = function (v) { return Math.round(v * 1000) / 1000; };
  // the pattern on one square of paper, by which paper was picked
  var motif = function (k, x, y) {
    var c = '#ffffff', m = 'M' + n2(x) + ' ' + n2(y);
    if (k === 0) return '<path d="' + m + 'l-.28 -.17v.34zl.28 -.17v.34z" fill="' + c + '"/><circle cx="' + x + '" cy="' + y + '" r=".08" fill="' + GOLD + '"/>';
    if (k === 1) return '<path d="M' + x + ' ' + (y - 0.3) + 'l.09 .2 .21 .02 -.16 .15 .05 .22 -.19 -.12 -.19 .12 .05 -.22 -.16 -.15 .21 -.02z" fill="#fff3b0"/>';
    if (k === 2) return [0, 1, 2, 3, 4].map(function (i) { return '<circle cx="' + n2(x + Math.sin(i * 1.2566) * 0.17) + '" cy="' + n2(y - Math.cos(i * 1.2566) * 0.17) + '" r=".115" fill="' + c + '"/>'; }).join('') + '<circle cx="' + x + '" cy="' + y + '" r=".09" fill="' + GOLD + '"/>';
    if (k === 3) return '<circle cx="' + x + '" cy="' + y + '" r=".25" fill="#e63946"/><path d="M' + x + ' ' + n2(y - 0.25) + 'v.5" stroke="' + INK + '" stroke-width=".05"/><circle cx="' + n2(x - 0.12) + '" cy="' + n2(y + 0.03) + '" r=".05" fill="' + INK + '"/><circle cx="' + n2(x + 0.12) + '" cy="' + n2(y + 0.03) + '" r=".05" fill="' + INK + '"/><path d="M' + n2(x - 0.16) + ' ' + n2(y - 0.18) + 'a.17 .14 0 0 1 .32 0z" fill="' + INK + '"/>';
    if (k === 4) return '<circle cx="' + x + '" cy="' + y + '" r=".25" fill="' + c + '"/><path d="' + m + 'm0 -.02a.07 .07 0 0 1 .1 .07a.13 .13 0 0 1 -.24 -.02a.18 .18 0 0 1 .34 -.07" fill="none" stroke="#e63972" stroke-width=".07"/>';
    return ['#ffffff', '#ffe066', '#7bd3f7'].map(function (q, i) { var r = 0.29 - i * 0.08; return '<path d="M' + n2(x - r) + ' ' + n2(y + 0.13) + 'a' + n2(r) + ' ' + n2(r) + ' 0 0 1 ' + n2(2 * r) + ' 0" fill="none" stroke="' + q + '" stroke-width=".07"/>'; }).join('');
  };
  var lines = function (a, b, c, w) { var s = '', i; for (i = 1; i < a; i++) s += 'M' + i + ' 0V' + b; for (i = 1; i < b; i++) s += 'M0 ' + i + 'H' + a; return s ? '<path d="' + s + '" stroke="' + c + '" stroke-width="' + w + '" fill="none"/>' : ''; };
  // a sheet of paper, a by b squares, one square is 1 unit
  var keep = {}, sheet = function (a, b, c, k) { var id = [a, b, c, k].join(), s, i, j; if (keep[id]) return keep[id]; s = '<rect width="' + a + '" height="' + b + '" fill="' + c + '"/>'; for (i = 0; i < a; i++) for (j = 0; j < b; j++) s += motif(k, i + 0.5, j + 0.5); return (keep[id] = s + lines(a, b, 'rgba(255,255,255,.75)', 0.035)); };

  // the shop cat, on every scrap it ever got
  var cat = function (x, y, s, m, bed) {
    var i, o = ''; for (i = 0; i < Math.min(9, bed); i++) o += '<rect x="' + (-8 + (i * 5) % 11) + '" y="' + (-1.6 - Math.floor(i / 3) * 1.1) + '" width="6" height="2.600" rx=".4" fill="' + PAIR[i % 3] + '" transform="rotate(' + ((i * 37) % 24 - 12) + ')"/>'; var up = bed ? 1 + Math.floor((Math.min(9, bed) - 1) / 3) * 1.1 : 0;
    return P.at(x, y, s, D.oval(0, 0.6, 9, 1.500, 'rgba(20,6,10,.35)') + o + '<g transform="translate(0 ' + -up + ')"><path class="k-bob" d="M7 -1.500q4 -.5 3.500 -4.500 -.2 -1.500 -1.400 -1.200 .6 3.200 -2.600 3.400z" fill="#e8893a"/><path d="M-7.500 0q-1.500 -8.500 6 -8.500t9 5.500q.6 3 -1 3z" fill="#f29a4a"/><path d="M1 -8q1.500 2 1 3.500M4 -6.800q1.400 1.800 .9 3" stroke="#c96a22" stroke-width=".8" fill="none" stroke-linecap="round"/><path d="M-9.600 -9l-.6 -4 3 1.800h2.800l3 -1.800 -.6 4z" fill="#f29a4a"/><ellipse cx="-5.500" cy="-7.400" rx="4.600" ry="3.900" fill="#f8ab5e"/>'
      + (m === 'wow' ? D.circ(-7.200, -8, 1.100, '#fff') + D.circ(-3.900, -8, 1.100, '#fff') + D.circ(-7.200, -7.900, 0.6, INK) + D.circ(-3.900, -7.900, 0.6, INK) : '<path d="M-8.200 -7.800q1 .9 2 0M-4.900 -7.800q1 .9 2 0" stroke="' + INK + '" stroke-width=".55" fill="none" stroke-linecap="round"/>') + '<path d="M-6 -6.500h1l-.5 .6z" fill="#d6455f"/><path d="M-6.700 -5.500q.6 .6 1.200 0 .6 .6 1.200 0" stroke="' + INK + '" stroke-width=".35" fill="none"/></g>');
  };
  var bow = function (x, y, s) { return P.at(x, y, s, '<path d="M0 0L-3 4.500 -1.200 4.200 -.4 5.500z M0 0L3 4.500 1.200 4.200 .4 5.500z" fill="#d99a2b"/><path d="M0 0C-3 -5 -8 -4 -7 -.5 -6.300 2 -2.500 1.500 0 0C3 -5 8 -4 7 -.5 6.300 2 2.500 1.500 0 0z" fill="' + GOLD + '" stroke="#d99a2b" stroke-width=".4"/><path d="M-1.500 -.6C-3.500 -2.600 -5.600 -2.400 -5.600 -.9M1.500 -.6C3.500 -2.600 5.600 -2.400 5.600 -.9" fill="none" stroke="#d99a2b" stroke-width=".5"/><circle r="1.500" fill="#ffe08a" stroke="#d99a2b" stroke-width=".4"/>'); };

  // who is in the box, and what is said about it
  var WHO = [['🐧', 'penguin'], ['🦔', 'hedgehog'], ['🦒', 'giraffe'], ['🐙', 'octopus'], ['🦭', 'seal'], ['🦉', 'owl']];
  var COLD = ['It is raining in!', 'Hey! I can see you.', 'There is a breeze on this side!', 'My back is cold!', 'Who opened a window?', 'My feet are cold!'];
  var lim = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  S.shell.add('giftwrap', function (spec) {
    var who = function (G) { return WHO[G.index % WHO.length]; }, a_ = function (w) { return (/^[aeiou]/.test(w) ? 'an ' : 'a ') + w; };
    var size = function (r, f) { return [[r.l, r.w], [r.l, r.h], [r.h, r.w], [r.l, r.h], [r.h, r.w], [r.l, r.w]][f]; };
    // sheets that use exactly v squares, as a child with the slip would cut them: whole sides if that works out, else any sheets
    var cutsFor = function (r, v) {
      var m, i, sum, best = null, out = [], a, b, top, M = r.M; for (m = 1; m < 63; m++) { sum = 0; for (i = 0; i < 6; i++) if (m & (1 << i)) sum += size(r, i)[0] * size(r, i)[1]; if (sum === v && (best === null || m < best)) best = m; }
      if (best !== null) { for (i = 0; i < 6; i++) if (best & (1 << i)) out.push(size(r, i)); return out; }
      while (v > 0) { top = null; for (a = M; a > 0; a--) for (b = a; b > 0; b--) { var fits = [0, 1, 2].some(function (f) { var s = size(r, f); return (s[0] === a && s[1] === b) || (s[0] === b && s[1] === a); }); if (a * b <= v && (!top || a * b - (fits ? 0.5 : 0) > top[2])) top = [a, b, a * b - (fits ? 0.5 : 0)]; } out.push([top[0], top[1]]); v -= top[0] * top[1]; } return out;
    };
    return K.build('giftwrap', spec, {
      picks: ['🎀', '⭐', '🌸', '🐞', '🍭', '🌈'], pickKey: 'papers', pickLabel: 'Use this wrapping paper', lines: ['Pick your wrapping paper!', 'Open the box! Tap 3 times.'], intro: 'Pick the paper. Open the box!',
      hostLabel: 'The gift wrapper', emoji: '🎁', done: 'Every gift is a surprise!', last: 'Last gift. It is wiggling already.', askSize: 4.1, height: 124, cheerAt: [40, 30], finale: 3400,
      read: function (o, name) {
        var b = o.box, int = function (v, a, c) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= c; };
        if (!Array.isArray(b) || b.length !== 3 || !b.every(function (v) { return int(v, 1, 6); })) fail('giftwrap', name + ' needs `box`: [long, wide, tall], 1 to 6 each');
        var l = b[0], w = b[1], h = b[2], sa = 2 * (l * w + l * h + w * h);
        if (sa > 99 || !int(o.trap, 1, 99) || o.trap === sa) fail('giftwrap', name + ' needs a box that takes up to 99 squares, and a `trap` that is not the answer');
        return { l: l, w: w, h: h, ans: sa, trap: o.trap, vol: l * w * h, M: Math.min(6, Math.max(4, l, w, h) + (Math.max(l, w, h) > 3 ? 1 : 0)) };
      },
      // n: squares of paper used. on: which sides are covered. In an example the three near sides are done and the hand cuts their twins
      data: function (G) { return G.demo ? { n: G.r.ans / 2, on: [1, 1, 1, 0, 0, 0] } : { n: 0, on: [0, 0, 0, 0, 0, 0] }; },
      say: function (G) { return 'Pull the scissors over the paper. Each sheet flies to a side it fits. No side may stay bare.'; },
      ask: function (G) { var r = G.r, w = who(G)[1]; return G.teach >= 2 ? 'Shh! ' + a_(w).charAt(0).toUpperCase() + a_(w).slice(1) + ' is a surprise gift. Cut a sheet for every side.' : 'Hide the ' + w + '! The box is ' + r.l + '\u00a0long, ' + r.w + '\u00a0wide, ' + r.h + '\u00a0tall.'; },
      action: function (G) { return G.teach >= 2 ? 'Fold it!' : 'Tie the bow!'; },
      // the example that opens the game: what to do, and what the parts are
      how: function (G) { var r = G.r; return ['Every side has a twin. This one is ' + r.l + ' by ' + r.h + '.', { at: 1, say: 'Same size again for the next twin.' }]; },
      // what a tutor would say while the hand plays the same kind of round
      lesson: function (G) {
        var r = G.r, a = r.l * r.w, b = r.l * r.h, c = r.w * r.h, half = r.ans / 2;
        return [(a === b && b === c ? 'Three sides are done: 3 × ' + a + ' = ' : 'Three sides are done: ' + a + ' + ' + b + ' + ' + c + ' = ') + half + '.', { at: 1, say: 'Each one has a twin on the far side.' }, { at: 3, say: 'Twice ' + half + ' is ' + r.ans + '. Now nothing is bare!' }];
      },
      win: function (G) { var r = G.r; return 'Yes! 2 × (' + r.l * r.w + ' + ' + r.l * r.h + ' + ' + r.w * r.h + ') = ' + r.ans + ' squares.'; },
      why: function (G) { var r = G.r; return r.trap === r.vol ? 'That is how much fits INSIDE the box. Paper covers the outside: all 6 sides.' : 'A box has 6 sides. The back, the bottom and the far side need paper too.'; },
      steps: function (G, slip) {
        var r = G.r, cell = MS / r.M, list = slip ? cutsFor(r, r.trap) : (G.demo ? [3, 4, 5] : [0, 1, 2, 3, 4, 5]).map(function (f) { return size(r, f); });
        return list.map(function (q) { return { drag: 'snip', toXY: [Math.round((MX + q[0] * cell) * 100) / 100, Math.round((MY + q[1] * cell) * 100) / 100] }; });
      },
      check: function (r, d) { return d.on.every(Boolean); }, trap: function (r, d) { return d.n === r.trap && !d.on.every(Boolean); },
      ready: function (r, d) { return d.moved; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, M = X.memo, G = X.G, me = who(G), flat = X.teach >= 2, cell = MS / r.M, mood = 'sleep', cut = null, wait = {}, tied = false, pop = -1, party = false, spun = false, held = false, away = false, tok = 0, hop = 0;
        M.gifts = M.gifts || []; M.bed = M.bed || 0;
        var VB = K.view(X, 0, 24, 100, 52, 4, true), V = K.view(X, 0, 24, 100, 100, 3, true), F = K.view(X, 0, 24, 100, 100, 6, true);
        var uFlat = Math.min(74 / (2 * r.h + 2 * r.l), 41 / (2 * r.h + r.w), 8.5), far = Math.hypot(r.l, r.w), uBox = Math.min(48 / far, 41 / (r.h * 0.89 + far * 0.46), 9.5);
        var yBox = 68.5 - (r.h / 2 * 0.89 + far / 2 * 0.4) * uBox;
        // where the box is now: t folded, turn and tilt of the eye
        var opened = !X.gate || X.step() === 2, now = { t: flat && opened ? 0 : 1, turn: flat && opened ? 0 : -33, tilt: flat && opened ? 80 : 27 };
        var view = function (q) { var k = q.t; return eye(q.turn, q.tilt, uFlat + (uBox - uFlat) * k, 41 + 3 * k, 50 + (yBox - 50) * k, [r.l / 2 * (1 - k), -r.h / 2 * Math.sin(k * PI / 2), 0]); };
        var ink = function () { return M.kind || 0; };
        var box = function (q, C, on, o) {
          var L = sides(r.l, r.w, r.h, q.t), s = '', list = L.map(function (f, i) { var U = C(f.U, true), W = C(f.V, true), O = C(f.o), m = C([f.o[0] + (f.U[0] * f.a + f.V[0] * f.b) / 2, f.o[1] + (f.U[1] * f.a + f.V[1] * f.b) / 2, f.o[2] + (f.U[2] * f.a + f.V[2] * f.b) / 2]), N = [f.V[1] * f.U[2] - f.V[2] * f.U[1], f.V[2] * f.U[0] - f.V[0] * f.U[2], f.V[0] * f.U[1] - f.V[1] * f.U[0]], n = C(N, true); return { i: i, f: f, U: U, W: W, O: O, m: m, n: [n[0] / C.u, n[1] / C.u, n[2]] }; });
          list.sort(function (a, b) { return a.m[2] - b.m[2]; }).forEach(function (e) {
            if (e.n[2] < 0.01) return; var f = e.f, a = f.a, b = f.b, i = e.i, c = PAIR[PAIROF[i]], shade = lim(0.36 - (e.n[2] * 0.36 - e.n[0] * 0.14 - e.n[1] * 0.2), 0, 0.27), g, fresh = o.fresh === i;
            g = on[i] ? sheet(a, b, c, ink()) : '<rect width="' + a + '" height="' + b + '" fill="' + KRAFT + '"/>' + (o.grid ? lines(a, b, 'rgba(70,34,12,.55)', 0.03) : '');
            if (o.tied) { var bw = 2.7 / C.u, h1 = '<rect x="0" y="' + n2(b / 2 - bw / 2) + '" width="' + a + '" height="' + n2(bw) + '" fill="' + GOLD + '"/>', v1 = '<rect x="' + n2(a / 2 - bw / 2) + '" y="0" width="' + n2(bw) + '" height="' + b + '" fill="' + GOLD + '"/>'; g += i === 0 || i === 5 ? h1 + v1 : i === 1 || i === 3 ? v1 : h1; }
            g += '<rect width="' + a + '" height="' + b + '" fill="#1c0a2a" opacity="' + n2(shade) + '"/><rect width="' + a + '" height="' + b + '" fill="none" stroke="' + (on[i] ? 'rgba(255,255,255,.9)' : '#6b3d1c') + '" stroke-width="' + n2(0.5 / C.u) + '"/>';
            // eyes and words stand upright, whichever way the side hangs
            var ways = [[e.U, e.W, a, b], [[-e.W[0], -e.W[1]], e.U, b, a], [[-e.U[0], -e.U[1]], [-e.W[0], -e.W[1]], a, b], [e.W, [-e.U[0], -e.U[1]], b, a]], w = flat && q.t < 0.5 ? ways[0] : ways.sort(function (p, z) { return z[1][1] - p[1][1]; })[0], k = '';
            if (!on[i] && o.eyes) { var rr = Math.min(w[2], w[3]) * 0.32, rx = Math.min(w[2] * 0.4, rr * 1.9), er = rr * 0.52, ex = rx * 0.45; k = '<ellipse rx="' + n2(rx) + '" ry="' + n2(rr) + '" fill="' + INK + '"/>' + (pop === i ? '' : '<g class="lk-blink">' + [-1, 1].map(function (z) { return '<circle cx="' + n2(z * ex) + '" r="' + n2(er) + '" fill="#fff"/><circle cx="' + n2(z * ex + (o.look || 0) * er * 0.35) + '" cy="' + n2(er * 0.25) + '" r="' + n2(er * 0.5) + '" fill="#1b1020"/>'; }).join('') + '</g>'); }
            if (o.names) { var tx = on[i] ? a * b : w[2] + ' × ' + w[3], fs = Math.min(0.95, w[2] / (String(tx).length * 0.62), w[3] * 0.62); k = on[i] ? '<circle r="' + n2(Math.min(fs * 0.78, 0.44)) + '" fill="#fff"/>' + K.txt(0, n2(Math.min(fs, 0.56) * 0.35), tx, n2(Math.min(fs * 0.95, 0.54)), INK) : K.txt(0, n2(fs * 0.36), tx, n2(fs), '#4a2408'); }
            if (k) g += '</g><g transform="matrix(' + [w[0][0], w[0][1], w[1][0], w[1][1], e.m[0], e.m[1]].map(n2).join(' ') + ')">' + k;
            s += '<g' + (fresh && !fx.calm ? ' class="k-pop"' : '') + '><g transform="matrix(' + [e.U[0], e.U[1], e.W[0], e.W[1], e.O[0], e.O[1]].map(n2).join(' ') + ')">' + g + '</g></g>';
          });
          return s;
        };
        // the three lengths, each beside an edge that can be seen
        var sizes = function (C) {
          var l = r.l / 2, w = r.w / 2, h = r.h, put = function (a, b, t, side) { var p = C(a), q = C(b), x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2; return side ? D.text(x + 2.4, y + 1.4, t, 4, GOLD, 'start', '#1a2145') : D.text(x + (x < C.x ? -3.5 : 3.5), y + 4.8, t, 4, GOLD, x < C.x ? 'end' : 'start', '#1a2145'); };
          var low = function (list) { return list.sort(function (a, b) { return C(b[0])[1] + C(b[1])[1] - C(a[0])[1] - C(a[1])[1]; })[0]; }, right = function (list) { return list.sort(function (a, b) { return C(b[0])[0] + C(b[1])[0] - C(a[0])[0] - C(a[1])[0]; })[0]; }; C.x = C([0, -h / 2, 0])[0];
          var el = low([[[-l, 0, w], [l, 0, w]], [[-l, -h, w], [l, -h, w]], [[-l, 0, -w], [l, 0, -w]], [[-l, -h, -w], [l, -h, -w]]]), ew = low([[[l, 0, -w], [l, 0, w]], [[l, -h, -w], [l, -h, w]], [[-l, 0, -w], [-l, 0, w]], [[-l, -h, -w], [-l, -h, w]]]), eh = right([[[l, 0, w], [l, -h, w]], [[l, 0, -w], [l, -h, -w]], [[-l, 0, w], [-l, -h, w]], [[-l, 0, -w], [-l, -h, -w]]]);
          return put(el[0], el[1], r.l + ' long') + put(ew[0], ew[1], r.w + ' wide') + put(eh[0], eh[1], r.h + ' tall', true);
        };
        var paint = function (fresh) { // only the box and its table: this runs while it turns
          if (party) { VB.set(''); return; } var s = '', C = view(now), k = now.t, on = d.on.map(function (v, i) { return v && !wait[i]; }), grid = X.teach >= 1 || X.help || X.won();
          if (k > 0.5 && now.tilt > 3) { var ty = C([0, -r.h, 0])[1], rx = Math.max(17, far * uBox * 0.62), ry = rx * Math.sin(now.tilt * PI / 180); s += '<g opacity="' + n2((k - 0.5) * 2 * lim((now.tilt - 3) / 10, 0, 1)) + '">' + D.oval(44, ty + 1.8, rx, ry, '#3d1f2a') + D.oval(44, ty, rx, ry, '#fff3df') + D.oval(44, ty, rx - 2, Math.max(0.4, ry - 1.2), '#ffe2bd') + '</g>'; }
          if (X.step() === 1) s += '<g transform="translate(0 ' + -hop + ')">' + box(now, C, on, { grid: true, eyes: k > 0.9 }) + '</g>';
          else if (X.step() === 0) s += box(now, C, on, { grid: false, eyes: true });
          else s += '<g transform="translate(0 ' + -hop + ')">' + box(now, C, on, { grid: grid, eyes: k > 0.6 && !tied, names: flat && k < 0.4, tied: tied, fresh: fresh, look: cut ? -0.6 : 0 }) + '</g>';
          if (tied && k > 0.95) { var b0 = C([0, 0, 0]); s += '<g class="k-pop">' + bow(b0[0], b0[1] - 0.8 - hop, 1.25) + '</g>'; }
          if (X.step() === 2 && k > 0.95 && !tied) s += sizes(C);
          if (pop >= 0) { var f = sides(r.l, r.w, r.h, k)[pop], m = C([f.o[0] + (f.U[0] * f.a + f.V[0] * f.b) / 2, f.o[1] + (f.U[1] * f.a + f.V[1] * f.b) / 2, f.o[2] + (f.U[2] * f.a + f.V[2] * f.b) / 2]); s += '<g class="k-pop">' + D.pic(me[0], lim(m[0], 14, 80), lim(m[1] - 3, 34, 62), 19, 'class="k-shake"') + '</g>'; }
          if (X.step() === 2 && k > 0.95 && !spun && !X.won() && pop < 0 && X.teach >= 1) s += '<g class="k-glow">' + D.path('M24 70.500q20 5.500 40 0', 'none', 'stroke="' + PINK + '" stroke-width="1.300"') + D.poly([[21, 69.300], [25.500, 68.600], [24.500, 72.500]], PINK) + D.poly([[67, 69.300], [62.500, 68.600], [63.500, 72.500]], PINK) + '</g>';
          VB.set(s);
        };
        // turn, tilt and fold, softly
        var glide = function (to, ms, done) {
          var from = { t: now.t, turn: now.turn, tilt: now.tilt }, mine = (tok += 1), t0 = Date.now(), end = to.turn == null ? from.turn : to.turn; if (to.turn != null) { while (end - from.turn > 180) end -= 360; while (end - from.turn < -180) end += 360; } if (to.spin) end += to.spin;
          var set = function (k) { now.t = from.t + ((to.t == null ? from.t : to.t) - from.t) * k; now.turn = from.turn + (end - from.turn) * k; now.tilt = from.tilt + ((to.tilt == null ? from.tilt : to.tilt) - from.tilt) * k; }; if (fx.calm || !ms) { set(1); paint(); if (done) done(); return; }
          var go = function () { if (mine !== tok || !st.el.isConnected) return; var k = Math.min(1, (Date.now() - t0) / ms), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(2 - 2 * k, 2) / 2; set(e); paint(); if (k < 1) window.requestAnimationFrame(go); else if (done) done(); }; go();
        };
        var LOOK = [[-33, 40], [-18, 24], [-66, 24], [158, 24], [66, 24], [-33, -34]];   // how to turn so that side f can be seen well
        var facing = function (f) { var e = sides(r.l, r.w, r.h, now.t)[f], C = view(now), N = [e.V[1] * e.U[2] - e.V[2] * e.U[1], e.V[2] * e.U[0] - e.V[0] * e.U[2], e.V[0] * e.U[1] - e.V[1] * e.U[0]]; return C(N, true)[2]; };
        var middle = function (f, q) { var e = sides(r.l, r.w, r.h, q.t)[f]; return view(q)([e.o[0] + (e.U[0] * e.a + e.V[0] * e.b) / 2, e.o[1] + (e.U[1] * e.a + e.V[1] * e.b) / 2, e.o[2] + (e.U[2] * e.a + e.V[2] * e.b) / 2]); };

        // snip: a sheet a across and b down flies to a side that it fits, one that can be seen first. Else the cat has it
        var snip = X.act(function () {
          var a = cut[0], b = cut[1], at = [MX + a * cell / 2, MY + b * cell / 2], fits = [0, 1, 2, 3, 4, 5].filter(function (f) { var s = size(r, f); return !d.on[f] && ((s[0] === a && s[1] === b) || (s[0] === b && s[1] === a)); }), f, w0 = Math.max(a, b) * cell, big; cut = null; if (flat && now.t > 0.5) glide({ t: 0, turn: 0, tilt: 80 }, 0); pop = -1; away = false; d.n += a * b; d.moved = true; sound('chop');
          var pic = function (c) { return '<svg viewBox="0 0 ' + a + ' ' + b + '" style="width:100%;height:100%;overflow:visible">' + sheet(a, b, c, ink()) + '</svg>'; };
          if (!fits.length) { M.bed += 1; mood = 'wow'; fx.fly(st, '', at, [89, 66], { html: pic('#b9a6d9'), size: w0 * 0.8, ms: 620, high: 14, spin: 1, then: function () { sound('air'); fx.boom(st, 'dust', 89, 70, { n: 9, colors: ['#ffffff', '#ffd6e4'] }); X.draw(); } }); X.say([a + ' by ' + b + ' fits no bare side. The cat says thank you.', 'No side is ' + a + ' by ' + b + '. The cat has it now.'][M.bed % 2]); X.later(2600, function () { mood = 'sleep'; X.say(X.askFor()); }); return; }
          f = flat ? fits[0] : fits.sort(function (p, q) { return facing(q) - facing(p); })[0]; d.on[f] = 1; wait[f] = true; mood = 'sleep';
          var to = { t: now.t, turn: now.turn, tilt: now.tilt }, land = function () { delete wait[f]; paint(f); X.draw(true); sound('ding'); var m = middle(f, now); fx.boom(st, 'star', m[0], m[1], { n: 10, size: 0.8 }); if (d.on[TWIN[f]] && !fx.calm) fx.note(st, m[0], m[1] - 8, 'twin!', GOLD); else if (!flat && !fx.calm) fx.note(st, m[0], m[1] - 8, ['mmf!', 'hihi', 'cozy!'][f % 3], '#ffffff'); };
          if (!flat && facing(f) < 0.42) { to.turn = LOOK[f][0]; to.tilt = LOOK[f][1]; glide({ turn: to.turn, tilt: to.tilt }, 560); } big = middle(f, to);
          fx.fly(st, '', at, [big[0], big[1]], { html: pic(PAIR[PAIROF[f]]), size: w0, ms: 640, high: 6, then: land }); if (fx.calm) paint();
        });

        /* ---------- hands: the scissors on the paper, and the box itself */
        var zone = st.zone({ id: 'mat', x: MX - 7, y: MY - 7, w: MS + 14, h: MS + 11, look: 'ghost', layout: 'free', label: 'The wrapping paper', showLabel: false, accepts: 'snip', z: 2, onDrop: function (sp) { var p = [sp.x, sp.y]; if (sp.zoneRef) sp.zoneRef._remove(sp); held = false; sp.moveTo(sp.homeX, sp.homeY, { jump: true }); let_go(p); } }); zone.el.style.opacity = 0;
        var grid = function (p) { return [lim(Math.round((p[0] - MX) / cell), 0, r.M), lim(Math.round((p[1] - MY) / cell), 0, r.M)]; };
        var show = function (p) { var q = grid(p), was = cut ? cut.join() : ''; cut = q[0] && q[1] ? q : null; X.hand.hide(); if ((cut ? cut.join() : '') !== was) { if (cut) sound('tick'); slip(); } };
        var let_go = function (p) { if (X.won() || !X.started()) return; show(p); if (cut) snip(sc); else slip(); };
        var sc = X.g(st.sprite({ id: 'snip', html: '<svg viewBox="0 0 11 11" style="width:100%;height:100%;overflow:visible;cursor:grab"><g transform="translate(5.500 5.500) rotate(45)"><path d="M0 -.6L9 -1.800q1.400 .3 .4 1L0 1zM0 .6L9 1.800q1.400 -.3 .4 -1L0 -1z" fill="#e9eef6" stroke="#7d879c" stroke-width=".3"/><circle cx="-3.200" cy="-2.300" r="2.100" fill="none" stroke="' + PINK + '" stroke-width="1.300"/><circle cx="-3.200" cy="2.300" r="2.100" fill="none" stroke="' + PINK + '" stroke-width="1.300"/><circle r=".6" fill="#7d879c"/></g></svg>', w: 11, h: 11, x: MX, y: MY, z: 14, drag: true, kind: 'snip', label: 'The scissors. Arrow keys choose the size, Enter cuts' }));
        var unit = function (e) { var b = st.el.getBoundingClientRect(), u = b.width / 100; return [(e.clientX - b.left) / u, (e.clientY - b.top) / u]; }, live = function () { return X.started() && !X.won() && !st.locked; };
        sc.el.addEventListener('pointermove', function (e) { if (sc.el.classList.contains('sk-held')) { held = true; show(unit(e)); } }); ['pointerup', 'pointercancel'].forEach(function (t) { sc.el.addEventListener(t, function () { sk_after(); }); }); var sk_after = function () { X.sk.after(30, function () { if (held && !sc.el.classList.contains('sk-held')) { held = false; cut = null; slip(); } }); };
        sc.el.addEventListener('keydown', function (e) { if (!live()) return; var k = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key]; if (k) { e.preventDefault(); e.stopImmediatePropagation(); var c = cut || [1, 1]; cut = [lim(c[0] + (cut ? k[0] : 0), 1, r.M), lim(c[1] + (cut ? k[1] : 0), 1, r.M)]; slip(); } else if (cut && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopImmediatePropagation(); st._pick(null); snip(sc); st.changed(); } }, true);
        // a layer of our own: a finger may also start anywhere on the paper, or turn the box
        var layer = function (x, y, w, h, o) {
          var el = document.createElement('div'), down = null; el.className = 'lk-touch'; el.setAttribute('aria-hidden', 'true'); el.style.cssText = 'left:calc(' + x + '*1cqw);top:calc(' + y + '*1cqw);width:calc(' + w + '*1cqw);height:calc(' + h + '*1cqw);z-index:8'; st.el.appendChild(el);
          el.addEventListener('pointerdown', function (e) { if (!live()) return; e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (q) { /* fine */ } down = unit(e); o.down(down); }); el.addEventListener('pointermove', function (e) { if (down) o.move(unit(e), down); }); el.addEventListener('pointerup', function (e) { if (!down) return; var a = down; down = null; o.up(unit(e), a); }); el.addEventListener('pointercancel', function () { down = null; cut = null; slip(); }); el.on = function (v) { el.style.pointerEvents = v ? 'auto' : 'none'; }; return el;
        };
        var paper = layer(MX, MY, MS, MS, { down: function (p) { show([p[0] + cell / 2, p[1] + cell / 2]); sc.moveTo(p[0], p[1], { jump: true }); }, move: function (p) { sc.moveTo(lim(p[0], MX, MX + MS), lim(p[1], MY, MY + MS), { jump: true }); show(p); }, up: function (p, a) { sc.moveTo(MX, MY); if (Math.hypot(p[0] - a[0], p[1] - a[1]) < 2.5) { cut = null; slip(); X.say('Pull from the corner, across and down.'); return; } let_go(p); st.changed(); } });
        var g0 = null, table = layer(6, 27, 74, 47, { down: function () { tok += 1; g0 = [now.turn, now.tilt]; }, move: function (p, a) { now.turn = g0[0] + (p[0] - a[0]) * 2.6; now.tilt = lim(g0[1] + (p[1] - a[1]) * 1.8, -50, 46); if (!spun && Math.abs(p[0] - a[0]) > 6) spun = true; if (pop >= 0) { pop = -1; } paint(); }, up: function (p, a) { if (Math.hypot(p[0] - a[0], p[1] - a[1]) < 2) { if (p[1] > 66) { quarter(); return; } sound('pop'); fx.note(st, p[0], p[1] - 5, ['Shh!', 'Ooh?', 'Not yet!'][Math.floor(p[0]) % 3], '#ffffff'); hop = 2; paint(); X.sk.after(140, function () { hop = 0; paint(); }); } } });
        var quarter = function () { spun = true; pop = -1; glide({ turn: now.turn + 90, tilt: now.tilt < 0 ? 27 : now.tilt }, 420); sound('tick'); }, turnKey = flat ? null : K.hot(X, 'turn', 44, 71, 24, 9.6, 'Turn the box', quarter, 9); if (turnKey) turnKey.el.style.pointerEvents = 'none';
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 46, h: 42, x: 44, y: 52, label: 'The box', hand: [52, 62], onTap: function (n) { sound('chop'); hop = 0; fx.boom(st, 'dust', 44, 66, { n: 10, colors: ['#ffe2bd', '#ffffff'] }); glide(flat ? { t: 1 - n / 3, turn: -33 * (1 - n / 3), tilt: 27 + 53 * n / 3 } : { spin: 120, turn: now.turn }, 420, function () { if (n > 2) X.draw(); }); if (!fx.calm) fx.note(st, 60, 36, ['Hey!', 'Hello?', 'I am a surprise!'][n - 1], '#ffffff'); } });

        /* ---------- pictures */
        // the slip of paper: what has been cut, twin beside twin, and all the squares together
        var bill = function () {
          var s = D.path('M53 76.500h44v28.500l-2.200 1.600 -2.200 -1.600 -2.200 1.600 -2.200 -1.600 -2.200 1.600 -2.200 -1.600 -2.200 1.600 -2.200 -1.600 -2.200 1.600 -2.200 -1.600 -2.200 1.600 -2.200 -1.600 -2.200 1.600 -2.200 -1.600 -2.200 1.600 -2.200 -1.600 -2.200 1.600 -2.200 -1.600 -2.200 1.600 -2.200 -1.600z', CREAM), y = 78.2, all = X.teach >= 2 || X.help, n = 0, twins = X.teach >= 1 || X.help;
          [0, 1, 2].forEach(function (p) {
            var fs = [[0, 5], [1, 3], [2, 4]][p], z = size(r, fs[0]), done = fs.filter(function (f) { return d.on[f]; }), A = z[0] * z[1], q; if (!done.length && !all) return; n += done.length * A;
            if (done.length || flat || X.won()) s += K.txt(61.500, y + 5, z[0] + ' × ' + z[1], 4, '#6b4a3a');
            for (q = 0; q < 2; q++) if (q < done.length) s += '<g' + (!fx.calm && wait[done[q]] ? ' class="k-pop"' : '') + '>' + D.rect(70 + q * 13.5, y, 11.500, 6.400, PAIR[p], 1) + K.txt(75.75 + q * 13.5, y + 4.900, A, 4.6, '#ffffff') + '</g>'; else if (all || (twins && done.length)) s += D.rect(70.3 + q * 13.5, y + 0.3, 10.900, 5.800, 'none', 1, 'stroke="' + PAIR[p] + '" stroke-width=".6" stroke-dasharray="1.400 1.100"');
            y += 7.3;
          });
          return s + D.line(56, 100.200, 94, 100.200, '#d9c2ad', 0.4) + K.txt(75, 104.6, d.n - n > 0 ? n + ' squares, ' + (d.n - n) + ' for the cat' : n + (n === 1 ? ' square' : ' squares'), d.n - n > 0 ? 3.3 : 4.2, INK);
        };
        var shelf = function () { var s = D.rect(77, 38.600, 22, 1.500, '#8a5238', 0.5) + D.rect(77, 40.100, 22, 0.6, 'rgba(20,6,10,.4)'); M.gifts.forEach(function (g, i) { s += parcel(80 + i * 5.4, 38.6, g, 5); }); return s; };
        // a finished gift, small, true to its shape
        var parcel = function (x, y, g, big) { var m = Math.max(g.l + g.w * 0.45, g.h + g.w * 0.3), u = big / m, w = g.l * u, h = g.h * u, k = g.w * u * 0.45, e = g.w * u * 0.3, x0 = x - (w + k) / 2; return D.rect(x0, y - h, w, h, PAIR[1]) + D.poly([[x0, y - h], [x0 + k, y - h - e], [x0 + w + k, y - h - e], [x0 + w, y - h]], PAIR[0]) + D.poly([[x0 + w, y - h], [x0 + w + k, y - h - e], [x0 + w + k, y - e], [x0 + w, y]], P.dark(PAIR[2], 0.12)) + D.rect(x0 + w / 2 - big * 0.05, y - h, big * 0.1, h, GOLD) + bow(x0 + (w + k) / 2, y - h - e / 2 - big * 0.04, big / 17); };
        var guest = function () { return flat && !tied && now.t < 0.5 && !away && X.step() === 2 ? '<g class="k-bob">' + D.pic(me[0], 89, 51.5, 13) + '</g>' + (X.won() ? '' : D.rect(79.500, 40.8, 19, 4.4, 'rgba(255,246,230,.95)', 2.2) + K.txt(89, 44, 'my box?', 3.2, INK)) : ''; };
        var matSvg = function () {
          var s = P.grad([P.dark(PINK, 0.1), '#ffb3c8', PINK, P.dark(PINK, 0.35)]), o = s.def, i; o += D.rect(MX - 3.5, MY - 5.5, MS + 7, MS + 9, 'rgba(20,6,10,.28)', 2);
          o += '<g transform="translate(' + MX + ' ' + MY + ') scale(' + cell + ')">' + sheet(r.M, r.M, '#8f7fc4', ink()) + '</g>' + D.rect(MX - 4, MY - 5, MS + 8, 4.600, s.url, 2.300) + D.circ(MX + MS + 3.2, MY - 2.700, 1.300, '#fff3df');
          for (i = 1; i <= r.M; i++) o += D.text(MX + i * cell, MY - 1.2, i, 3.8, '#ffffff', 'middle', '#8f2f52') + D.text(MX - 2.6, MY + i * cell + 1.3, i, 3.8, '#ffffff', 'middle', '#5f3024'); return o;
        };
        // the sheet under the scissors
        var slip = function () {
          var s = ''; if (cut && X.step() === 2 && !X.won()) { var a = cut[0], b = cut[1], w = a * cell, h = b * cell, t = a + ' × ' + b, fs = Math.min(6.4, w / (t.length * 0.55)); s = D.rect(MX, MY, MS, MS, 'rgba(26,18,50,.5)') + '<g transform="translate(' + MX + ' ' + MY + ') scale(' + cell + ')">' + sheet(a, b, PINK, ink()) + '</g>' + D.rect(MX, MY, w, h, 'none', 0, 'stroke="#fff" stroke-width=".9" stroke-dasharray="2 1.300"') + D.text(MX + w / 2, MY + h / 2 + (h > 11 ? 0.4 : 2), t, fs, INK, 'middle', '#ffffff') + (h > 11 ? D.text(MX + w / 2, MY + h / 2 + 6.2, a * b, 5.4, '#c2255c', 'middle', '#ffffff') : ''); }
          else if (X.step() === 2 && !X.won() && (X.teach >= 2 || (X.teach && !d.moved)) && !X.demo) { var f = next(); if (f != null && !held) { var q = size(r, f); s = '<g class="k-glow">' + D.arrow(MX + 7, MY + 7 * q[1] / q[0], MX + q[0] * cell, MY + q[1] * cell, '#ffffff', 1.2, 'opacity=".95"') + D.rect(MX, MY, q[0] * cell, q[1] * cell, 'none', 0, 'stroke="#ffffff" stroke-width=".7" stroke-dasharray="1.600 1.400"') + '</g>'; } }
          F.set(s);
        };
        var next = function () { for (var i = 0; i < 6; i++) if (!d.on[i]) return i; return null; };
        var draw = function (soft) {
          var play = X.step() === 2, on = live(); if (party) { V.set(surprise()); F.set(''); VB.set(''); sc.hide(); paper.on(false); table.on(false); X.go([50, 115, 44, 12]); return; }
          V.set(shelf() + guest() + cat(89, 72.5, 0.85, mood, M.bed) + (play ? matSvg() + bill() : '')); if (soft !== true) paint(); slip();
          if (on) sc.show(); else sc.hide(); paper.on(on); table.on(on && !flat);
          X.go(play ? [75, 115.5, 44, 12] : null, flat ? 'Fold it!' : 'Tie the bow!');
        };
        // the end: all the gifts have waited long enough
        var surprise = function () { var n = M.gifts.length, s = D.rect(0, 24, 100, 100, 'rgba(20,14,48,.55)'), i; for (i = 0; i < n; i++) { var g = M.gifts[i], x = 50 + (i - (n - 1) / 2) * Math.min(20, 92 / n), y = i % 2 ? 98 : 82; s += P.glow(x, y - 14, 14, '#ffe9b0', 0.6) + '<g class="k-pop" style="animation-delay:' + i * 0.16 + 's">' + D.pic(g.who, x, y - 17, 19, 'class="k-bob"') + '</g>' + parcel(x, y, g, 15) + D.rect(x - 7.500, y + 1.600, 15, 5.400, CREAM, 1.400) + K.txt(x, y + 5.6, g.n, 4.2, '#c2255c'); } return s + D.text(50, 36, 'Surprise!', 11, '#ffffff', 'middle', PINK); };
        return {
          draw: draw, begin: function () { if (flat) { now = { t: 0, turn: 0, tilt: 80 }; } else now = { t: 1, turn: -33, tilt: 27 }; tok += 1; },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; return next() == null ? null : [MX + 1, MY + 2]; },
          miss: function () {
            var bare = [3, 5, 4, 2, 1, 0].filter(function (f) { return !d.on[f]; })[0]; mood = 'wow'; if (bare == null) return; sound('air'); away = true;
            var peek = function () { pop = bare; paint(); fx.boom(st, 'star', 44, 44, { n: 12 }); X.say('“' + COLD[bare] + '”' + (X.solo ? '' : ' Every side needs paper.')); };
            if (flat) { glide({ t: 1, turn: LOOK[bare][0], tilt: LOOK[bare][1] }, 760, peek); } else glide({ turn: LOOK[bare][0], tilt: LOOK[bare][1] }, 620, peek);
            X.later(3300, function () { pop = -1; away = false; mood = 'sleep'; X.say(X.askFor()); if (flat) glide({ t: 0, turn: 0, tilt: 80 }, 500); });
          },
          win: function () {
            var lines = ['“Mmmf!” That means thank you.', '“Perfect. Nobody can see me.”', '“So cozy. Wake me on my big day.”', '“Mmf mmf.” What a surprise this will be!', '“Do not shake the box, please.”']; wait = {}; mood = 'wow';
            var tie = function () { tied = true; paint(); sound('ding'); X.draw(); fx.boom(st, 'confetti', 44, 40, { n: 44 }); hop = 4; paint(); X.sk.after(160, function () { hop = 0; paint(); }); };
            if (flat) glide({ t: 1, turn: -33, tilt: 27 }, 900, tie); else glide({ turn: -33, tilt: 27, spin: 360 }, 800, tie); X.say(lines[X.index % lines.length]);
            if (X.demo) return; var g = { l: r.l, w: r.w, h: r.h, n: r.ans, who: me[0] };
            X.sk.after(1500, function () { M.gifts.push(g); X.draw(true); if (X.index === X.total - 1) X.sk.after(700, function () { party = true; sound('toot'); X.draw(); fx.finale(X); }); });
          }
        };
      }
    });
  });
})();
