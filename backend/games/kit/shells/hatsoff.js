/* Sidekick game shell: hatsoff. Hats Off: five fine animals, from a mouse to an elephant, must walk through five castle doors with ALL their hats on. It sits on core.js, look.js, pieces.js.
   Every animal is one place of a number: the mouse has the ones, the cat the tens, the pig the hundreds, the bear the thousands, the elephant the ten thousands. Ten hats of one size
   are worth ONE hat of the next size. The child pushes each door up, one step for each hat (0 to 9), and the doors write the answer on the board under the sum. Then it is played out,
   from the right: a door too low, and hats go BONK and fly off. A door too high, and a pigeon moves in.
     kind: 'plus', a: 4576, b: 2851       hats rain down: a and then b. Ten in one place pop into one big hat next door. trap: that hat is forgotten everywhere, 6,327
                                          done: true, also for 'minus': the goat has set the doors already, with just that mistake. The child mends them. done: 'right': all doors are right
     kind: 'minus', a: 6004, b: 1958      the goat eats b of the a hats. Somebody has too few: a bigger hat is opened. trap: a 0 that gets ten and gives one on keeps ten, 4,156
     kind: 'lend', a: 4003                only the opening: the mouse needs ten more, how many has everybody then? 3, 9, 9 (and 13). The ones may not be 9, the tens must be 0. trap: 3, 10, 10
   Numbers: 100 to 99,999, answers too. In 'minus' the trap must differ from the answer: some 0 must lend.
                                          plain: true, also for 'minus': nothing to carry and nobody to lend. trap: carrying all the same, or a 0 that turns into 9
   Round keys: kind, a, b, done, plain; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), flags (six emoji), time ('day' | 'dusk'), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#3b2a3f', TIME = 'day';
  var f2 = function (v) { return Math.round(v * 100) / 100; }, clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, com = function (n) { return String(n).replace(/\B(?=(\d{3})+$)/g, ','); };
  var PLACE = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands'], WHO = ['mouse', 'cat', 'pig', 'bear', 'elephant'], HAT = ['#ff5d73', '#3fa7e0', '#48b884', '#9b6ee0', '#f2a91e'];
  // the columns: x of place i, the ground, the top of a head, and how high one hat is
  var CX = function (i) { return 89.5 - i * 18.6; }, FLOOR = 103, HEAD = 87, STEP = 3.35, TOP = 50.5, DW = 14.6;
  var digits = function (n, w) { var o = [], i; for (i = 0; i < w; i++) { o.push(n % 10); n = Math.floor(n / 10); } return o; }, number = function (l) { return l.reduce(function (s, v, i) { return s + v * Math.pow(10, i); }, 0); };

  // ---------------------------------------------------------------- hats and heads
  var hat = function (x, y, i, h, more) { // the brim lies on (x, y)
    var c = HAT[i], d = P.dark(c, 0.3), w = 3.1 + i * 0.28; h = h || STEP;
    return '<g ' + (more || '') + '>' + D.rect(x - w, y - h - 0.7, w * 2, h + 0.5, c, 0.9, 'stroke="' + d + '" stroke-width=".35"') + D.rect(x - w, y - h * 0.5 - 0.5, w * 2, h * 0.32, P.light(c, 0.55)) + D.oval(x, y - 0.2, w * 1.55, 0.78, c, 'stroke="' + d + '" stroke-width=".35"') + D.rect(x - w + 0.7, y - h, 0.8, h * 0.8, '#ffffff', 0.3, 'opacity=".35"') + '</g>';
  };
  var tower = function (x, y, i, n) { var g = Math.min(STEP, 36 / Math.max(1, n)), s = '', k; for (k = 0; k < n; k++) s += hat(x, y - k * g, i, g); return s; };
  // one gentleman or lady, 16 high, feet on (x, FLOOR). mood: calm, yay, bonk, coo
  var FURS = ['#b9b4c7', '#f0a35a', '#f7a8b8', '#a9744a', '#92a7c4'], COAT = ['#7b4bb3', '#2f7f86', '#3d5a9e', '#8f3f55', '#4b5d3a'];
  var animal = function (i, x, y, mood, s) {
    var c = FURS[i], d = P.dark(c, 0.28), ln = 'stroke="' + d + '" stroke-width=".4"', l = P.light(c, 0.5), b = D.oval(0, 0, 5.8, 0.9, 'rgba(30,15,40,.28)') + D.oval(-2, -0.5, 1.9, 0.8, INK) + D.oval(2, -0.5, 1.9, 0.8, INK) + D.path('M-4.600 -1q-.8 -6.500 2 -7.600h5.200q2.800 1.100 2 7.600z', COAT[i], 'stroke="' + P.dark(COAT[i], 0.3) + '" stroke-width=".4"') + D.poly([[-1.7, -8.6], [1.7, -8.6], [0, -4.6]], '#ffffff') + D.path('M0 -7.600l-1.900 -1v2zM0 -7.600l1.900 -1v2z', HAT[i]) + D.circ(0, -3.4, 0.4, '#ffd45c') + D.circ(0, -2, 0.4, '#ffd45c');
    var ear = [D.circ(-4.6, -14.4, 2.5, c, ln) + D.circ(4.6, -14.4, 2.5, c, ln) + D.circ(-4.6, -14.4, 1.5, '#ffc3d0') + D.circ(4.6, -14.4, 1.5, '#ffc3d0'), D.poly([[-4.6, -13], [-5, -17.6], [-1.6, -15.6]], c, ln) + D.poly([[4.6, -13], [5, -17.6], [1.6, -15.6]], c, ln), D.poly([[-4.6, -13.4], [-5.8, -16.6], [-1.8, -15.4]], d) + D.poly([[4.6, -13.4], [5.8, -16.6], [1.8, -15.4]], d), D.circ(-3.9, -14.8, 1.7, c, ln) + D.circ(3.9, -14.8, 1.7, c, ln) + D.circ(-3.9, -14.8, 0.9, l) + D.circ(3.9, -14.8, 0.9, l), D.oval(-5.4, -11.8, 2.7, 3.6, c, ln) + D.oval(5.4, -11.8, 2.7, 3.6, c, ln) + D.oval(-5.4, -11.8, 1.6, 2.4, l) + D.oval(5.4, -11.8, 1.6, 2.4, l)][i];
    b += ear + D.oval(0, -12.2, 4.7, 4, c, ln);
    [-1.75, 1.75].forEach(function (q) { b += mood === 'yay' ? D.path('M' + (q - 0.9) + ' -12.500q.9 -1.500 1.800 0', 'none', 'stroke="' + INK + '" stroke-width=".55"') : mood === 'bonk' ? D.path('M' + (q - 0.7) + ' -13.500l1.400 1.400m0 -1.400l-1.400 1.400', 'none', 'stroke="' + INK + '" stroke-width=".55"') : D.circ(q, -12.8, 1.15, '#ffffff') + D.circ(q, mood === 'coo' ? -13.3 : -12.7, 0.62, INK); });
    var smile = mood === 'bonk' ? D.oval(0, -9.7, 0.7, 0.8, '#8a2f4a') : D.path('M-1.100 -10.200q1.100 1.200 2.200 0', 'none', 'stroke="' + INK + '" stroke-width=".45"');
    if (i === 4) b += D.path('M0 -12q-.4 3 -.2 5.600 .3 1.800 2 1.400', 'none', 'stroke="' + d + '" stroke-width="2.700"') + D.path('M0 -12q-.4 3 -.2 5.600 .3 1.800 2 1.400', 'none', 'stroke="' + c + '" stroke-width="2"') + D.path('M-2.500 -9.300l-.6 1.700M2.500 -9.300l.6 1.700', 'none', 'stroke="#ffffff" stroke-width=".8"');
    else if (i === 2) b += D.oval(0, -11.2, 1.7, 1.2, '#f2879d', 'stroke="' + d + '" stroke-width=".3"') + D.circ(-0.6, -11.2, 0.35, INK) + D.circ(0.6, -11.2, 0.35, INK) + '<g transform="translate(0 .7)">' + smile + '</g>';
    else b += (i === 3 ? D.oval(0, -10.6, 2, 1.5, l) : '') + D.oval(0, -11.4, 0.8, 0.55, i === 1 ? '#e8607f' : INK) + smile + (i < 2 ? D.path('M-2.600 -10.800l-2.800 -.4M-2.600 -10.200l-2.600 .5M2.600 -10.800l2.800 -.4M2.600 -10.200l2.600 .5', 'none', 'stroke="' + INK + '" stroke-width=".22"') : '');
    return P.at(x, y, s || 1, b);
  };
  var pigeon = function (x, y, s) { return P.at(x, y, s, D.path('M-4.500 -2l-3.500 -.5 1.500 2z', '#7d8aa8') + D.oval(0, -2.4, 4.6, 2.5, '#9aa7c4', 'stroke="#67738f" stroke-width=".35"') + D.oval(-0.8, -2.5, 2.7, 1.4, '#7d8aa8') + D.circ(3.7, -5.2, 1.9, '#7f8fb8', 'stroke="#67738f" stroke-width=".35"') + D.path('M2.300 -3.600q1.500 1 2.800 -.2', 'none', 'stroke="#5fc3a8" stroke-width=".9"') + D.poly([[5.4, -5.4], [7.2, -4.9], [5.4, -4.4]], '#f2a93b') + D.circ(4.1, -5.5, 0.7, '#ffffff') + D.circ(4.2, -5.5, 0.35, '#c93a3a') + D.path('M-.6 0v1M1 0v1', 'none', 'stroke="#f07a5a" stroke-width=".4"')); };
  var goat = function (x, y, s, chew, h) { return P.at(x, y, s, D.oval(0, 0, 8, 1.1, 'rgba(30,15,40,.28)') + D.rect(-5.6, -4.5, 1.4, 4.5, '#d9d0c4') + D.rect(-2.8, -4.5, 1.4, 4.5, '#efe8dd') + D.rect(2, -4.5, 1.4, 4.5, '#d9d0c4') + D.rect(4.2, -4.5, 1.4, 4.5, '#efe8dd') + D.oval(-0.5, -6.8, 7, 3.7, '#fbf6ee', 'stroke="#b9ab98" stroke-width=".45"') + D.path('M-7 -8.500q-2 -1 -1.500 -3', 'none', 'stroke="#efe8dd" stroke-width="1.500"') + D.path('M5.500 -14q-1.500 -4 -4.500 -3.500M7.600 -14.200q0 -4 -2.600 -4.800', 'none', 'stroke="#a08a68" stroke-width="1.200"') + D.oval(7.2, -11.4, 2.6, 3.6, '#fbf6ee', 'stroke="#b9ab98" stroke-width=".45" transform="rotate(-24 7.200 -11.400)"') + D.path('M7.300 -7.700l.4 2.700 1.400 -2.300z', '#e3d9c9') + D.path('M4.400 -13l-3 .8 2.600 1z', '#efe0d0') + D.circ(7, -12.6, 0.95, '#ffd45c') + D.rect(6.4, -12.8, 1.2, 0.45, INK) + (chew ? '<g transform="translate(9.500 -7.500) rotate(24) scale(.6)">' + hat(0, 0, h || 0) + '</g>' : D.path('M8 -8.800q.9 .3 1.500 -.4', 'none', 'stroke="' + INK + '" stroke-width=".4"'))); };

  K.look('hatsoff', { world: 'none|none|0||wood|4', host: '🎩', fx: 'coin',
    face: function (mood) { return '<circle cx="50" cy="50" r="47" fill="#ffe2b0"/>' + '<g transform="translate(50 92) scale(4.300)">' + animal(2, 0, 0, mood === 'yay' ? 'yay' : mood === 'oh' ? 'bonk' : 'calm') + hat(0, -15.8, 2, 3.4) + '</g>'; },
    art: function (p) {
      var T = p.T, t = p.top, dusk = TIME === 'dusk', sky = P.grad(dusk ? ['#5b4a9a', '#c06fa8', '#ffb38a'] : ['#7cc6ee', '#c6ebf7', '#fff3d6']), wall = P.grad(dusk ? ['#b79bc0', '#9a7fae'] : ['#f0d9b8', '#dcbd94']), s = sky.def + wall.def + D.rect(0, 0, 100, T, sky.url), i, j, y0 = t + 25, y1 = t + FLOOR - 1, e = dusk ? '#83699a' : '#c4a27a';
      s += P.cloud(14, t - 3, 0.8) + P.cloud(46, t - 5, 0.6); s += D.rect(0, y0, 100, y1 - y0, wall.url); for (i = 0; i < 8; i++) s += D.rect(i * 13.3 + 0.6, y0 - 5, 7.6, 6, wall.url, 0.6);
      for (j = 0; j < 13; j++) for (i = 0; i < 9; i++) if ((i * 7 + j * 5) % 4 !== 1) s += D.rect(i * 12.6 - (j % 2 ? 6 : 0), y0 + 1.5 + j * 6.1, 11.6, 5.3, e, 1, 'opacity="' + f2(0.10 + ((i * 3 + j) % 3) * 0.05) + '"');
      s += D.rect(0, y1, 100, T - y1, dusk ? '#6a5a78' : '#b8a48c'); for (i = 0; i < 24; i++) s += D.oval((i * 13.7) % 104, y1 + 3 + (i * 5) % Math.max(4, T - y1 - 4), 4, 1.3, dusk ? '#7d6b8c' : '#cbb99f');
      return s;
    } });

  // ================================================================ what happens, step by step. Every kind of round makes its own list
  var plan = function (r) {
    var A = r.A.slice(), B = r.B, ev = [], i, q, j;
    if (r.kind === 'plus') { var c = 0; for (i = 0; i < r.w; i++) { var s = A[i] + B[i] + c; ev.push({ t: 'pile', i: i, n: s }); c = s > 9 ? 1 : 0; if (c) ev.push({ t: 'pack', i: i, n: s - 10 }); ev.push({ t: 'walk', i: i }); } return ev; }
    ev.push({ t: 'all' }); for (i = 0; i < r.w; i++) { if (A[i] < B[i] || (r.kind === 'lend' && !i)) { for (j = i + 1; A[j] === 0;) j++; for (q = j; q > i; q--) { A[q] -= 1; A[q - 1] += 10; ev.push({ t: 'open', i: q, n: A[q], m: A[q - 1] }); } } if (r.kind === 'lend') break; if (B[i]) ev.push({ t: 'eat', i: i, n: A[i] - B[i], by: B[i] }); A[i] -= B[i]; ev.push({ t: 'walk', i: i }); }
    if (r.kind === 'lend') for (i = r.w - 1; i > 0; i--) ev.push({ t: 'walk', i: i }); return ev;
  };
  // the small numbers above the sum, like on paper: the carried 1, or what a place has after the opening
  var marks = function (r) { var m = [], i; if (r.kind === 'plus') { var c = 0; for (i = 0; i < r.w; i++) { if (c) m[i] = 1; c = r.A[i] + r.B[i] + c > 9 ? 1 : 0; } return m; } plan(r).forEach(function (e) { if (e.t === 'open') { m[e.i] = e.n; m[e.i - 1] = e.m; } }); return m; };
  // what the mistake makes
  var slip = function (r) {
    var A = r.A.slice(), out = [], i, j, q; if (r.kind === 'plus') return A.map(function (a, k) { return (a + r.B[k]) % 10; });
    for (i = 0; i < r.w; i++) { if (A[i] < r.B[i] || (r.kind === 'lend' && !i)) { for (j = i + 1; A[j] === 0;) j++; A[j] -= 1; for (q = j - 1; q > i; q--) A[q] = 10; A[i] += 10; } if (r.kind === 'lend') break; out.push(A[i] - r.B[i]); } return r.kind === 'lend' ? A : out;
  };
  var same = function (r, n, l) { return l.every(function (v, i) { return r.kind === 'lend' && !i ? true : (n[i] || 0) === v; }); };

  var play = function (X) {
    var r = X.r, d = X.d, st = X.stage, B1 = K.view(X, 0, 24, 100, 26, 6), W = K.view(X, 0, 47, 100, 60, 3), F = K.view(X, 0, 78, 100, 40, 5), ph = 'build', on = [], res = [], got = [], chew = false, eats = 0, MAX = r.kind === 'lend' ? 10 : 9, first = r.kind === 'lend' ? 1 : 0;
    var lint = function (v) { return HEAD - v * STEP - 0.9; };
    var board = function () {
      var s = D.rect(2, 25, 96, 24, '#7a4a2a', 1.6) + D.rect(3.2, 26.1, 93.6, 21.8, '#2f5d50', 1), i, x, m = (X.help || X.demo) && ph === 'build' ? marks(r) : got, w = '#ffffff', lead = function (l, k) { for (var q = r.w - 1; q > k; q--) if (l[q]) return false; return !l[k] && k > 0; };
      for (i = 0; i < r.w; i++) {
        x = CX(i); var cut = m[i] != null && r.kind !== 'plus'; if (m[i] != null) s += K.txt(x + (r.kind === 'plus' ? 0 : 1), 30.2, m[i], 4.4, '#ffd45c');
        if (!lead(r.A, i)) s += K.txt(x, r.kind !== 'lend' ? 35.6 : 38.4, r.A[i], 5.8, cut ? '#9fc3b6' : w) + (cut ? D.line(x - 2.2, r.kind !== 'lend' ? 35.6 : 38.4, x + 2.2, (r.kind !== 'lend' ? 35.6 : 38.4) - 4.2, '#ffd45c', 0.6) : ''); if (r.kind !== 'lend' && !lead(r.B, i)) s += K.txt(x, 41, r.B[i], 5.8, w);
        if (r.kind === 'lend' && !i) s += K.txt(x, 47, ph === 'end' ? r.A[0] + 10 : r.A[0] + ' + 10', ph === 'end' ? 5.6 : 3.7, '#bfe6d8'); else s += D.rect(x - 4.2, 42.8, 8.4, 5, res[i] ? res[i] === 'ok' ? '#48b884' : '#ff7a6b' : '#3f7565', 0.8) + K.txt(x, 47, d.n[i] || 0, 5.6, '#ffe9a8');
      }
      [3].forEach(function (k) { if (r.w > k) { x = (CX(k) + CX(k - 1)) / 2; if (r.a >= 1000) s += K.txt(x, r.kind !== 'lend' ? 36 : 38.8, ',', 5, w); if (r.kind !== 'lend' && r.b >= 1000) s += K.txt(x, 41.4, ',', 5, w); } });
      s += D.line(CX(r.w - 1) - 6, 42.1, 96, 42.1, w, 0.45); if (r.kind !== 'lend') s += K.txt(r.w > 4 ? 6.2 : CX(r.w - 1) - 7.5, 41, r.kind === 'plus' ? '+' : '−', 6, w); B1.set(s);
    };
    var wall = function () {
      var s = '', i, k, x, y; for (i = 0; i < r.w; i++) {
        x = CX(i); if (i < first) continue; y = lint(d.n[i] || 0); s += D.rect(x - DW / 2 - 1.4, TOP - 0.6, DW + 2.8, FLOOR - TOP + 0.6, '#8d6a48', 1) + D.rect(x - DW / 2, TOP, DW, FLOOR - TOP, '#4a2f45') + D.rect(x - DW / 2, TOP, DW, FLOOR - TOP, '#ffd45c', 0, 'opacity=".10"');
        for (k = 1; k <= MAX; k++) s += D.line(x - DW / 2, HEAD - k * STEP - 0.9, x - DW / 2 + (k === 5 || k === 10 ? 2.4 : 1.3), HEAD - k * STEP - 0.9, '#ffe9a8', 0.4, 'opacity=".75"');
        s += D.rect(x - DW / 2, TOP, DW, y - TOP, res[i] === 'bonk' ? '#c96f4a' : '#b9793f') + [-0.25, 0.25].map(function (q) { return D.line(x + DW * q, TOP + 0.4, x + DW * q, y - 0.8, '#94592a', 0.4); }).join('') + D.rect(x - DW / 2, y - 2, DW, 2, HAT[i], 0.5, 'stroke="' + P.dark(HAT[i], 0.3) + '" stroke-width=".35"') + D.rect(x - 2.6, y - 1.4, 5.2, 0.8, '#ffffff', 0.4, 'opacity=".75"');
      } W.set(s);
    };
    var floor = function () {
      var s = '', i, x, n, lit = (X.memo.carpet || 0) / X.total; s += D.rect(0, FLOOR - 0.4, 100, 4.6, '#a83248') + D.rect(0, FLOOR, 100, 3.8, '#d9455f') + D.rect(100 * lit, FLOOR - 0.6, 100 - 100 * lit, 5, TIME === 'dusk' ? '#6a5a78' : '#b8a48c') + (lit < 1 ? D.circ(100 * lit + (lit ? 0 : -9), FLOOR + 1.8, 2.7, '#a83248') + D.circ(100 * lit + (lit ? 0 : -9), FLOOR + 1.8, 1.4, '#d9455f') : '');
      for (i = r.w - 1; i >= 0; i--) {
        x = CX(i); n = on[i] || 0; if (res[i] === 'coo') { var room = d.n[i] - n; s += pigeon(x, HEAD - n * STEP - 1.3, Math.min(1, room * 0.25 + 0.5)); if (room > 3) s += pigeon(x + 1, HEAD - n * STEP - 9, 0.8); }
        s += animal(i, x, FLOOR, res[i] === 'ok' || (ph === 'end' && i < first) ? 'yay' : res[i] || 'calm') + tower(x, HEAD + 0.3, i, n);
        s += D.rect(x - 8.6, 108.6, 17.2, 5.4, '#fffaf0', 1.6, 'stroke="' + HAT[i] + '" stroke-width=".6"') + (i === 4 ? K.txt(x, 111, 'ten', 2.5, INK) + K.txt(x, 113.3, 'thousands', 2.5, INK) : K.txt(x, 112.4, PLACE[i], i === 3 ? 2.9 : 3.3, INK)); if (i < first && ph === 'build') s += D.rect(x - 8.8, 65.6, 17.6, 10, '#fffaf0', 2, 'stroke="' + INK + '" stroke-width=".5"') + D.poly([[x - 2, 75], [x + 2, 75], [x, 78.5]], '#fffaf0') + K.txt(x, 70, 'ten more,', 3.1, INK) + K.txt(x, 73.8, 'please!', 3.1, INK);
      }
      if (r.w < 5 && r.kind !== 'minus') s += P.at(12, FLOOR, 1, D.rect(-3.5, -5, 7, 5, '#c4664a', 0.8) + fluffBush()); if (r.kind === 'minus' && (chew || r.w < 5)) s += goat(chew ? CX(eats) - 4 : 11, chew ? 114 : FLOOR, 1, chew, eats);
      F.set(s);
    };
    var fluffBush = function () { return D.circ(0, -10, 5.4, '#5fae6b') + D.circ(-2, -11.5, 2.4, '#83c98a') + D.circ(0, -17, 3.6, '#5fae6b') + D.circ(-1.2, -18, 1.5, '#83c98a'); };
    var paint = function () { board(); wall(); floor(); }, back = function () { ph = 'build'; on = []; res = []; got = []; chew = false; };
    var real = r.ans, walk = function (i) { var n = on[i], h = d.n[i] || 0; if (n > h) { res[i] = 'bonk'; on[i] = h; if (!fx.calm) for (var k = 0; k < Math.min(4, n - h); k++) fx.fly(st, '', [CX(i), HEAD - (h + k) * STEP], [clamp(CX(i) + (k % 2 ? 14 : -14), 6, 94), 100 + k * 2], { html: '<svg viewBox="-6 -5 12 7" style="width:100%">' + hat(0, 0, i) + '</svg>', size: 9, high: 16, ms: 620, spin: 400 }); sound('chop'); fx.boom(st, 'star', CX(i), lint(h), { n: 9 }); fx.shake(st, 0.5); } else if (n < h) { res[i] = 'coo'; sound('no'); fx.boom(st, 'dust', CX(i), lint(h) + 4, { n: 8, colors: ['#9aa7c4', '#ffffff'] }); } else { res[i] = 'ok'; sound('pop'); fx.boom(st, 'spark', CX(i), HEAD - n * STEP, { n: 7 }); } };
    var act = function (e) {
      var i = e.i, big = function (from, to, k) { if (fx.calm) return; fx.fly(st, '', [CX(from), 58], [CX(to), HEAD - (on[to] || 0) * STEP - 3], { html: '<svg viewBox="-7 -6 14 8" style="width:100%">' + hat(0, 0, k, 4) + '</svg>', size: 13, high: 9, ms: 430 }); };
      if (e.t === 'all') { on = r.A.slice(); sound('tick'); } else if (e.t === 'pile') { on[i] = e.n; sound('tick'); fx.boom(st, 'dust', CX(i), HEAD - 6, { n: 6 }); }
      else if (e.t === 'pack') { on[i] = e.n; got[i + 1] = 1; big(i, i + 1, i + 1); on[i + 1] = (on[i + 1] || 0) + 1; sound('ding'); fx.boom(st, 'confetti', CX(i), 62, { n: 14 }); }
      else if (e.t === 'open') { on[i] = e.n; on[i - 1] = e.m; got[i] = e.n; got[i - 1] = e.m; big(i, i - 1, i); sound('ding'); fx.boom(st, 'confetti', CX(i - 1), 60, { n: 14 }); }
      else if (e.t === 'eat') { on[i] = e.n; chew = true; eats = i; sound('chop'); fx.boom(st, 'dust', CX(i), HEAD - e.n * STEP - 4, { n: 9, colors: [HAT[i], '#ffffff'] }); }
      else { chew = false; walk(i); }
    };
    var go = function (then) {
      var ev = plan(r), k = 0; back(); ph = 'run'; X.busy = true; if (fx.calm) { ev.forEach(act); ph = 'end'; X.busy = false; paint(); then(); return; }
      paint(); var next = function () { if (!st.el.isConnected || ph !== 'run') return; if (k >= ev.length) { ph = 'end'; X.busy = false; paint(); then(); return; } var e = ev[k]; k += 1; act(e); paint(); X.sk.after({ all: 500, pile: 380, pack: 520, open: 720, eat: 380, walk: 330 }[e.t], next); }; X.sk.after(250, next);
    };
    // a tap is one step more, and after 9 the door is down again
    var up1 = function (i) { var v = (d.n[i] || 0) + 1; return v > MAX ? 0 : v; };
    var x0 = null, y1 = 0, n1 = 0, went = false, set = function (i, v) { v = clamp(v, 0, MAX); if (ph !== 'build') { back(); X.wave += 1; X.say(X.askFor()); } if ((d.n[i] || 0) === v) return; d.n[i] = v; d.moved = true; sound(v % 5 ? 'tick' : 'pop'); };
    for (var c = first; c < r.w; c++) (function (i) { K.hot(X, 'd' + i, CX(i), 80, 9.6, 9.6, 'The door of the ' + WHO[i] + ' (' + PLACE[i] + '), one step up', function () { set(i, up1(i)); }); K.hot(X, 'f' + i, CX(i), 80, 9.6, 9.6, 'The door of the ' + WHO[i] + ' (' + PLACE[i] + '), five steps up', function () { set(i, (d.n[i] || 0) + 5); }, 9); })(c);
    var hand = K.touch(st, { relative: true, x: 0, y: TOP - 1, w: 100, h: FLOOR - TOP + 2, z: 12, dir: 'v', on: function () { return X.started() && !X.won() && !X.busy && !X.demo; }, start: function (p) { var i = Math.round((CX(0) - p[0]) / 18.6); y1 = p[1]; went = false; n1 = d.n[i] || 0; x0 = i >= first && i < r.w && Math.abs(CX(i) - p[0]) < 9 ? i : null; if (x0 === null) K.nope(st, p[0], p[1]); },
      value: function () { return x0 === null ? 0 : ph !== 'build' ? -1 : d.n[x0] || 0; }, want: function (x, y) { if (x0 === null || (!went && Math.abs(y1 - y) < STEP * 0.6)) return null; went = true; return clamp(n1 + Math.round((y1 - y) / STEP), 0, MAX); }, set: function (v) { set(x0, v); X.draw(); st.changed(); } });
    if (hand) hand.addEventListener('pointerup', function () { if (x0 === null || went || !X.started() || X.won() || X.busy) return; set(x0, up1(x0)); X.draw(); st.changed(); });
    return {
      draw: function () { for (var i = first; i < r.w; i++) [['d', 1], ['f', 5]].forEach(function (q) { var sp = st.sprites[q[0] + i], y = lint(Math.min(MAX, (d.n[i] || 0) + q[1])); if (sp && Math.abs(sp.y - y) > 0.1) sp.moveTo(CX(i), y, { jump: true }); }); paint(); },
      miss: function () { go(function () { var low = res.indexOf('bonk') >= 0, high = res.indexOf('coo') >= 0; X.say(low ? 'BONK! That door is too low for all the hats.' : high ? 'There is room left over. A pigeon moves in!' : X.askFor()); X.later(4600, function () { back(); X.say(X.askFor()); }); }); },
      win: function () { X.memo.carpet = (X.memo.carpet || 0) + 1; go(function () { fx.boom(st, 'confetti', 50, 100, { n: 50 }); sound('ding'); }); },
      point: function () { return ph === 'build' && X.teach >= 1 && !d.moved ? [CX(first) + 2, 92] : null; }
    };
  };

  // ================================================================ the rounds
  var carry1 = function (r) { for (var i = 0; i < r.w; i++) if (r.A[i] + r.B[i] > 9) return i; return -1; }, lender = function (r) { var l = plan(r).filter(function (e) { return e.t === 'open'; }); return l; };
  var presses = function (i, n, demo) { var o = []; if (!demo) return n ? [{ tap: 'd' + i, times: n }] : o; for (; n > 4; n -= 5) o.push({ tap: 'f' + i }); for (; n > 0; n -= 1) o.push({ tap: 'd' + i }); return o; }, taps = function (n) { return Math.floor(n / 5) + n % 5; };   // one step for each press, because the button moves up with the door. Five at once only in the lesson: a finger's tap is always one step
  var KIND = {
    plus: { say: 'Push each door up. One hat needs one step.', action: 'Rain hats!',
      ask: function (r) { return r.done ? 'The goat set the doors for ' + com(r.a) + ' + ' + com(r.b) + '. Check every door!' : 'The wind drops ' + com(r.a) + ' hats, then ' + com(r.b) + '. How high is each door?'; },
      win: function (r) { return com(r.a) + ' + ' + com(r.b) + ' = ' + com(r.sum) + '. Every hat came through!'; },
      why: function (r) { if (r.plain) return 'No place has ten hats. So nobody passes one on.'; var i = carry1(r); return r.A[i] + ' + ' + r.B[i] + ' = ' + (r.A[i] + r.B[i]) + '. Ten of them make ONE hat for the ' + WHO[i + 1] + '. Count it too!'; },
      how: function () { return ['Push a door up. One step is one hat.', { at: 2, say: 'Ten hats make ONE big hat for the neighbor.' }]; },
      lesson: function (r) { if (r.plain) return ['Go place by place, from the right.', { at: 2, say: 'Ten or more? Never here. So nothing is passed on.' }]; var i = carry1(r), n = 0, k; for (k = 0; k <= i; k++) n += taps(r.D[k]); return ['The ' + PLACE[i] + ': ' + r.A[i] + ' + ' + r.B[i] + ' = ' + (r.A[i] + r.B[i]) + '. Only ' + (r.A[i] + r.B[i] - 10) + ' stay.', { at: Math.max(1, n - 1), say: 'The other ten make ONE big hat for the ' + WHO[i + 1] + '.' }, { at: n + 1, say: 'So the ' + PLACE[i + 1] + ' are ' + r.A[i + 1] + ' + ' + r.B[i + 1] + ' + 1 = ' + (r.A[i + 1] + r.B[i + 1] + 1) + '.' }]; } },
    minus: { say: 'Push each door up for the hats that stay.', action: 'Let the goat in!',
      ask: function (r) { return r.done ? 'The goat set the doors for ' + com(r.a) + ' − ' + com(r.b) + '. Check every door!' : com(r.a) + ' hats. The goat eats ' + com(r.b) + '. Set the doors for the rest!'; },
      win: function (r) { return com(r.a) + ' − ' + com(r.b) + ' = ' + com(r.sum) + '. The goat is full!'; },
      why: function (r) { if (r.plain) return 'Nobody needs more hats here. So the 0 stays 0.'; return 'A 0 gets ten hats and passes ONE on. So it keeps 9, not 10.'; },
      how: function () { return ['Push a door up. One step is one hat that stays.', { at: 2, say: 'Too few hats? Open ONE bigger hat: ten come out.' }]; },
      lesson: function (r) { if (r.plain) return ['Go place by place, from the right.', { at: 2, say: 'Everybody has enough. No big hat is opened.' }]; var l = lender(r), j = l[0].i, k = l.filter(function (e, q) { return q < 1 || e.i === l[q - 1].i - 1; }), low = k[k.length - 1].i - 1; return ['The ' + WHO[low] + ' has only ' + r.A[low] + '. The next one with hats is the ' + WHO[j] + '.', { at: 2, say: r.A[j] + ' becomes ' + (r.A[j] - 1) + '. Every 0 on the way gets ten, gives one, keeps 9.' }, { at: 4, say: 'Now the ' + PLACE[low] + ': ' + (r.A[low] + 10) + ' − ' + r.B[low] + ' = ' + r.D[low] + '.' }]; } },
    lend: { say: 'Push each door up for the hats that each one has THEN.', action: 'Open a big hat!',
      ask: function (r) { return 'Open ONE big hat for the mouse. How many has everybody then?'; },
      win: function (r) { return r.D.slice(1).reverse().join(', ') + ' and ' + (r.A[0] + 10) + ': that is still ' + com(r.a) + '!'; },
      why: function () { return 'A 0 gets ten hats and passes ONE on. So it keeps 9, not 10.'; },
      how: function (r) { return ['The ' + WHO[r.w - 1] + ' opens one hat. Ten smaller ones come out.', { at: 2, say: 'They go down the row, and one is passed on each time.' }]; },
      lesson: function (r) { var j = r.w - 1; return ['Only the ' + WHO[j] + ' has hats. One is opened: ' + r.A[j] + ' becomes ' + (r.A[j] - 1) + '.', { at: Math.max(1, taps(r.D[j])), say: 'The ' + WHO[j - 1] + ' gets ten and passes ONE on. 9 stay.' }, { at: taps(r.D[j]) + 5, say: 'At the end the mouse has ten more.' }]; } }
  };
  Object.keys(KIND).forEach(function (k) { KIND[k].tell = function (r, d) { if (same(r, d.n, r.T)) return null; for (var i = k === 'lend' ? 1 : 0; i < r.w; i++) if ((d.n[i] || 0) !== r.D[i]) return k === 'plus' ? 'Look at the ' + PLACE[i] + ' again: ' + r.A[i] + ' + ' + r.B[i] + (marks(r)[i] ? ' and the big hat.' : '.') : k === 'minus' ? 'Look at the ' + PLACE[i] + ' again. How many are there before the goat comes?' : 'Look at the ' + WHO[i] + ' again. What comes in, and what goes on?'; return null; }; });

  S.shell.add('hatsoff', function (spec) {
    TIME = spec.time === 'dusk' ? 'dusk' : 'day'; var on = function (key) { return function (G) { var f = KIND[G.r.kind][key]; return typeof f === 'function' ? f(G.r) : f; }; };
    return K.build('hatsoff', spec, {
      picks: ['🎩', '🧢', '👑', '🎓', '🎀', '🧣'], pickKey: 'flags', pickLabel: 'Try this hat', lines: ['Pick your favorite hat!', 'Tap the goat 3 times!'], intro: 'Pick a hat. Then feed the goat!',
      host: '🎩', hostLabel: 'The hat parade', emoji: '🎩', done: 'What a parade!', last: 'The last parade. You can do it!', askSize: 4, cheerAt: [50, 30], height: 117,
      read: function (o, name) {
        var no = function (t) { fail('hatsoff', name + ' ' + t); }, k = o.kind, whole = function (v) { return typeof v === 'number' && v % 1 === 0 && v > 0 && v < 100000; }; if (!KIND[k]) no('needs `kind`: plus, minus or lend'); if (!whole(o.a) || o.a < 100 || (k !== 'lend' && !whole(o.b))) no('needs `a` (100 to 99999)' + (k === 'lend' ? '' : ' and `b`'));
        var r = { kind: k, a: o.a, b: k === 'lend' ? 0 : o.b }; r.sum = k === 'plus' ? r.a + r.b : r.a - r.b; if (r.sum < 1 || r.sum > 99999) no('has an answer below 1 or over 99,999'); r.w = String(Math.max(r.a, r.sum)).length; r.A = digits(r.a, r.w); r.B = k === 'lend' ? null : digits(r.b, r.w);
        if (k === 'lend') { if (r.A[0] > 8 || r.A[1] !== 0 || r.A.slice(1, -1).some(function (v) { return v; })) no('needs a number like 4003: zeros between the first and the last digit'); r.B = digits(0, r.w); r.D = r.A.slice(); r.D[0] += 10; for (var i = 1; i < r.w - 1; i++) r.D[i] = 9; r.D[r.w - 1] -= 1; } else r.D = digits(r.sum, r.w);
        r.T = slip(r); if (o.plain && k !== 'lend') { r.plain = true; if (r.A.some(function (v, i) { return k === 'plus' ? v + (r.B[i] || 0) > 9 : v < (r.B[i] || 0); })) no('is `plain`, so no place may have too many hats or too few'); r.T = k === 'plus' ? r.D.map(function (v, i) { return i && v < 9 ? v + 1 : v; }) : r.D.map(function (v, i) { return Math.max(0, Math.min(9, v - (i && r.A[i - 1] === 0 ? 1 : 0) + (r.A[i] === 0 ? 10 : 0))); }); } if (same(r, r.T, r.D)) no('has nothing to ' + (k === 'plus' ? 'carry' : 'open across a 0')); r.done = k !== 'lend' && o.done || ''; r.S = r.done === 'right' ? r.D : r.T; return r;
      },
      data: function (G) { return { n: G.r.A.map(function (v, i) { return G.r.done && !G.demo ? G.r.S[i] || 0 : 0; }) }; }, like: function (r) { return r.kind; },
      say: on('say'), ask: on('ask'), action: on('action'), win: on('win'), why: on('why'), how: on('how'), lesson: on('lesson'), tell: function (G, d) { return KIND[G.r.kind].tell(G.r, d); },
      steps: function (G, bad) { var r = G.r, l = bad ? r.T : r.D, out = [], i, k; if (r.done && !G.demo) { for (i = 0; i < r.w; i++) { k = ((l[i] || 0) - (r.S[i] || 0) + 10) % 10; if (k) out.push({ tap: 'd' + i, times: k }); } if (!out.length) out.push({ tap: 'd0', times: 10 }); return out; } if (r.kind === 'lend') for (i = r.w - 1; i > 0; i--) out = out.concat(presses(i, l[i], G.demo)); else for (i = 0; i < r.w; i++) out = out.concat(presses(i, l[i], G.demo)); return out; },
      check: function (r, d) { return same(r, d.n, r.D) && (r.done !== 'right' || !!(d.moved || d.went)); }, trap: function (r, d) { return same(r, d.n, r.T); }, ready: function (r, d) { return d.moved || !!r.done; },
      scene: function (X) { if (X.r.done === 'right' && !X.demo) { var D0 = X.d, see = function (e) { if (!X.stage.el.isConnected) { document.removeEventListener('click', see, true); return; } if (e.target.closest && e.target.closest('.sk-check')) D0.went = true; }; document.addEventListener('click', see, true); } if ((X.r.done) && !X.demo) X.sk.after(80, function () { if (X.started() && !X.won()) X.stage.changed(); });
        var n = 0, E = play(X);
        // the warm-up: a goat, three taps, three hats
        var toy = function () { return '<svg viewBox="-30 -34 60 62" style="width:100%;height:100%;overflow:visible;pointer-events:none">' + goat(-3, 24, 2.7, n > 0 && n < 3, n) + (n === 3 ? '<g transform="translate(13 -21) scale(2)">' + hat(0, 0, 4, 4) + '</g>' : '') + [0, 1, 2].slice(n).map(function (k) { return '<g transform="translate(' + (18 + (k % 2) * 6) + ' ' + (26 - k * 6) + ') scale(1.700)">' + hat(0, 0, k) + '</g>'; }).join('') + '</svg>'; };
        var wait = K.view(X, 20, 32, 60, 62, 5, true), shown = function () { wait.set(X.step() === 0 ? '<g transform="translate(50 66)">' + toy().replace(/^<svg[^>]*>|<\/svg>$/g, '') + '</g>' : ''); }; shown();
        X.play({ html: toy(), w: 60, h: 62, x: 50, y: 64, hand: [58, 84], label: 'A hungry goat', onTap: function (k, sp) { n = Math.min(3, k); sp.set({ html: toy(), w: 60, h: 62 }); sound('chop'); fx.boom(X.stage, 'confetti', 66, 58, { n: 12 }); } });
        var toySp = X.stage.sprites.play;
        return { draw: function () { if (X.step() === 2) E.draw(); }, point: E.point, miss: E.miss, picked: function () { shown(); if (toySp) toySp.set({ html: toy(), w: 60, h: 62 }); }, win: function () { E.win(); if (X.index === X.total - 1 && !X.demo) X.sk.after(5200, function () { fx.finale(X, HAT); }); } };
      }
    });
  });
})();
