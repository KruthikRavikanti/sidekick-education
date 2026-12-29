/* Sidekick game shell: corners. Corner Tear. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   A desk at night. Tear the three corners off any paper triangle, lay them point to point, and they make a straight line: 180 degrees.
   Here the straight line is a ROAD between two piles of books, and an origami owl on a skateboard tries it out. Three corners that make 180
   are a flat road and a trick at the end. Too little: the road tips down and the owl rolls into the hole. Too much: it is a ramp, and off she flies.

   The child does it all by hand. Rounds 1 and 2: rip the known corners off the paper and lay them on the road, then swing the green corner open
   (it says its degrees) until it fills what is left. From round 3 on the known corners stay on the paper: the child works out the green one from
   the numbers, swings it open, presses Ride, and the others fly in. After a miss everything lies on the road, so the slip can be seen and mended.
   Every triangle that worked hangs on the wall as a half circle, big ones and tiny ones.

     two: [60, 70]            two corners are known. The third is 50.            trap: 130
     right: 30                a right triangle: a square corner and 30. The third is 60.     trap: 150
     iso: 40                  the top is 40 and the two base corners match. Each is 70. Both green corners open together.      trap: 140
     big: true / small: true  draw the triangle large or small (the sum does not change)

     Round keys: two [left, right], right, or iso; big, small; trap (all multiples of 5); teach, ask, why, win, say,
                 hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no ripping first), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, WALL = [];
  var PAPER = ['#ffd6e4', '#ffe0b8', '#fff2b0', '#d8f5d0', '#cfe9ff', '#e6dbff'], RED = '#ff5b6b', BLUE = '#3f9dff', GREEN = '#37c26b';
  var CX = 50, RY = 83, R = 24;   // the point where the corners meet, the height of the road, the size of a corner on the road
  var rad = function (v) { return v * Math.PI / 180; }, f2 = function (v) { return Math.round(v * 100) / 100; };

  /* a torn corner: its point at (x, y), from direction a to b (degrees on the screen, 0 is right, 90 is down), r long, with a ragged white edge */
  function corner(x, y, a, b, r, fill, tag, o) {
    o = o || {}; if (b - a < 0.4) return ''; var n = Math.max(2, Math.ceil((b - a) / 7)), rim = [], face = [], i, t, w, m = (a + b) / 2, s;
    for (i = 0; i <= n; i++) { t = rad(a + (b - a) * i / n); w = i % 2 ? 0.5 : -0.3; rim.push([x + (r + 0.7 + w) * Math.cos(t), y + (r + 0.7 + w) * Math.sin(t)]); face.push([x + (r - 0.5 + w) * Math.cos(t), y + (r - 0.5 + w) * Math.sin(t)]); }
    s = D.poly([[x, y]].concat(rim), '#fffdf6', 'stroke="rgba(20,10,40,.28)" stroke-width=".3"') + D.poly([[x, y]].concat(face), fill) + D.poly([[x, y], face[0], face[Math.max(1, Math.round(n / 3))]], '#ffffff', 'opacity=".16"');
    if (tag) { var q = Math.min(0.76, Math.max(0.5, 0.86 - (b - a) / 300)) * r, z = o.size || Math.min(6, Math.max(4.4, (b - a) / 5.5)); s += D.text(x + q * Math.cos(rad(m)), y + q * Math.sin(rad(m)) + z * 0.35, tag, z, '#ffffff', 'middle', P.dark(fill, 0.45)); }
    return s;
  }
  // angles on the road are counted from the left end, down and round to the right end: 0 is left, 180 is right. This makes them screen directions
  var onRoad = function (from, to, fill, tag, o) { return corner(CX, RY, 180 - to, 180 - from, (o && o.r) || R, fill, tag, o); };

  /* ---------------------------------------------------------------- the owl, folded from paper. m: idle, ride, yay, oh. The wheels stand on (0, 0) */
  function owlBody(m, still) {
    var c = '#8f6bf0', d1 = '#6a47cf', d2 = '#4c2fa3', l = '#b79cff', up = m === 'yay' ? 5 : m === 'oh' ? 6 : m === 'ride' ? 2.6 : 0, eye = function (x) { return D.circ(x, -11.6, 2.7, '#fff') + D.circ(x, -11.6, 2.7, 'none', 'stroke="#ffc93d" stroke-width=".7"') + (m === 'yay' ? D.path('M' + (x - 1.5) + ' -11.300q1.500 -2 3 0', 'none', 'stroke="#241447" stroke-width=".8"') : m === 'oh' ? D.path('M' + (x - 1.2) + ' -12.800l2.400 2.400M' + (x + 1.2) + ' -12.800l-2.400 2.400', 'none', 'stroke="#241447" stroke-width=".7"') : D.circ(x + 0.6, -11.4, 1.4, '#241447') + D.circ(x + 1, -11.9, 0.45, '#fff')); };
    var wide = still ? 8.4 : 12.5;
    return D.poly([[-4.6, -9], [-wide, -7 - up], [-4.4, -3.4]], d1) + D.poly([[-4.6, -9], [-wide, -7 - up], [-7, -6.4]], l) + D.poly([[4.6, -9], [wide, -7 - up], [4.4, -3.4]], d2) + D.poly([[4.6, -9], [wide, -7 - up], [7, -6.4]], c)
      + D.poly([[-5.6, -11], [0, -2], [5.6, -11], [0, -14]], c) + D.poly([[-5.6, -11], [0, -2], [0, -8]], d1) + D.poly([[5.6, -11], [0, -2], [0, -8]], d2) + D.poly([[-2.6, -7.4], [0, -2.4], [2.6, -7.4], [0, -9]], '#efe6ff') + D.path('M-1.400 -6.600l1.400 1.200 1.400 -1.200M-.900 -4.800l.900 .800 .900 -.800', 'none', 'stroke="#b79cff" stroke-width=".45"')
      + D.poly([[-6.6, -18], [-6.4, -10.6], [0, -13.6]], d1) + D.poly([[6.6, -18], [6.4, -10.6], [0, -13.6]], d2) + D.poly([[-6.6, -18], [0, -13.6], [0, -15.4]], l) + D.poly([[6.6, -18], [0, -13.6], [0, -15.4]], c) + D.poly([[-6.4, -11], [0, -14.4], [6.4, -11], [0, -7.6]], l) + eye(-3) + eye(3) + D.poly([[-1.1, -10.2], [1.1, -10.2], [0, -7.8]], '#ff9f2e');
  }
  function owl(x, y, turn, m, k) { return '<g transform="translate(' + f2(x) + ' ' + f2(y) + ') rotate(' + f2(turn || 0) + ') scale(' + (k || 1) + ')">' + D.circ(-4.2, -1.1, 1.15, '#ffd23f') + D.circ(4.2, -1.1, 1.15, '#ffd23f') + D.circ(-4.2, -1.1, 0.4, '#7a4a10') + D.circ(4.2, -1.1, 0.4, '#7a4a10') + D.path('M-8.600 -3.700q1 1.500 3 1.500h11.200q2 0 3 -1.500', 'none', 'stroke="#ff4f7b" stroke-width="1.300"') + '<g transform="translate(0 -1)">' + owlBody(m) + '</g></g>'; }

  K.look('corners', { world: 'wall:#2c2a5a:panelnight|none|0||pluck|-2', host: '🦉', fx: 'whoosh',
    face: function (m) { return '<g transform="translate(50 112) scale(5.6)">' + owlBody(m === 'oh' ? 'oh' : m === 'yay' ? 'yay' : 'idle', true) + '</g>'; },
    art: function (p) {
      var T = p.T, y = p.top, i, j, s, wall = P.grad(['#241f52', '#3d3578', '#5a4a96']), mat = P.grad(['#2b8f80', '#1b6a5f']), desk = P.grad(['#7b4a34', '#4a2a22']), lamp = '<radialGradient id="' + p.uid + 'l" cx=".5" cy=".3" r=".7"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".55"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient>';
      s = wall.def + mat.def + desk.def + '<defs>' + lamp + '</defs>' + D.rect(0, 0, 100, T, wall.url);
      // the string of lights and the wall of half circles: one for every triangle that worked
      s += D.path('M-2 ' + (y - 14.4) + 'q14 5 26 0t26 0 26 0 26 0', 'none', 'stroke="#171338" stroke-width=".5"'); for (i = 0; i < 12; i++) s += D.circ(4 + i * 8.6, y - 13 + (i % 3 === 1 ? 1.4 : 0.4), 2.4, ['#ffd23f', '#ff7aa2', '#7ae0ff', '#a6f07a'][i % 4], 'opacity=".22"') + D.circ(4 + i * 8.6, y - 13 + (i % 3 === 1 ? 1.4 : 0.4), 0.9, ['#ffe27a', '#ff9dbb', '#a5ecff', '#c4ff9d'][i % 4]);
      for (i = 0; i < 5; i++) { var x = 9 + i * 13.4, q = WALL[i], yy = y - 1.4; if (!q) { s += D.path('M' + (x - 5.6) + ' ' + yy + 'a5.600 5.600 0 0 1 11.200 0z', 'rgba(255,255,255,.07)', 'stroke="rgba(255,255,255,.32)" stroke-width=".35" stroke-dasharray="1 .9"'); continue; } var a = 180; q.forEach(function (w, k) { s += corner(x, yy, a, a + w[0], 5.8, w[1], w[0] + '°', { size: 2.5 }); a += w[0]; }); s += D.rect(x - 6.6, yy, 13.2, 0.8, '#ffd98a', 0.3) + D.circ(x, yy - 6.6, 0.6, '#ff4f7b'); }
      // the desk and the cutting mat
      s += D.rect(0, y + 24, 100, T, desk.url) + D.rect(2, y + 25.4, 96, 40.600, 'rgba(10,5,25,.35)', 2.4) + D.rect(2, y + 24.6, 96, 40.400, mat.url, 2.4) + D.rect(3.4, y + 26, 93.2, 37.600, 'none', 1.4, 'stroke="#7fd6c4" stroke-width=".35" opacity=".7"');
      for (i = 1; i < 19; i++) s += D.line(3.4 + i * 4.9, y + 26, 3.4 + i * 4.9, y + 63.6, '#9be5d6', i % 5 ? 0.15 : 0.35, 'opacity=".45"'); for (j = 1; j < 8; j++) s += D.line(3.4, y + 26 + j * 4.7, 96.6, y + 26 + j * 4.7, '#9be5d6', j % 4 ? 0.15 : 0.35, 'opacity=".45"'); s += D.line(3.4, y + 63.6, 41, y + 26, '#9be5d6', 0.25, 'opacity=".4"') + D.line(96.6, y + 63.6, 59, y + 26, '#9be5d6', 0.25, 'opacity=".4"');
      s += '<ellipse cx="50" cy="' + (y + 40) + '" rx="60" ry="42" fill="url(#' + p.uid + 'l)"/>';
      // the hole between the books
      s += D.rect(0, y + RY, 100, T, '#2a1717') + D.rect(18, y + RY, 64, 60, '#1c0f14') + D.oval(50, y + RY + 38, 36, 9, '#3a2020');
      return s;
    } });

  // two piles of books. The road runs from the top of one to the top of the other
  function books() {
    var s = '', pile = function (x, w, list) { var y = RY; list.forEach(function (b, i) { var h = b[1], g = P.grad([P.light(b[0], 0.18), P.dark(b[0], 0.16)]); s += g.def + D.rect(x + b[2], y, w, h, g.url, 1) + D.rect(x + b[2], y, w, 0.9, '#ffffff', 0.4, 'opacity=".3"') + (x < 50 ? D.rect(x + b[2] + w - 1.8, y + 1.2, 1.8, h - 2.4, '#fff3dc') : D.rect(x + b[2], y + 1.2, 1.8, h - 2.4, '#fff3dc')) + (b[3] ? K.txt(x < 50 ? 12 : 88.6, y + h * 0.5 + b[4] * 0.36, b[3], b[4], '#ffffff') : ''); y += h; }); };
    pile(-6, 32, [['#e4577f', 11, 0, 'FLY!', 4.6], ['#3f8fd2', 14, -1.6, '', 4], ['#f2a11f', 16, 0.6, '', 4]]); pile(74, 32, [['#2f9e74', 11, 0, 'flat: 180°', 3.7], ['#8e5bd0', 14, 1.6, '', 4], ['#e63946', 16, -0.4, '', 4]]); return s;
  }

  S.shell.add('corners', function (spec) {
    WALL = [];
    var RIP = [['Rip!', 'Rip!', 'Rip off all 3 corners! Tap.'], ['Tap again! Rip!'], ['One more! Rip!'], ['The road is flat! Every triangle does that.']];
    var needOf = function (r) { return r.kind === 'iso' ? 1 : 2; }, startOf = function (r, road) { return r.kind === 'iso' ? (road ? 90 + r.T / 2 : 180) : road ? r.L + r.R : 0; };
    // where the free edge of the green corner ends, for a corner of n degrees
    var gripAt = function (r, n, road) { var t = r.kind === 'iso' && !road ? 180 - n : startOf(r, road) + n; return [CX - (R + 1) * Math.cos(rad(t)), RY + (R + 1) * Math.sin(rad(t))]; };
    return K.build('corners', spec, {
      picks: PAPER.map(function (c) { return '<svg viewBox="0 0 20 20" style="width:9cqw;height:9cqw;display:block">' + D.poly([[2, 17], [18, 17], [8, 3]], c, 'stroke="#5b3f8f" stroke-width="1"') + '</svg>'; }), pickKey: 'papers', pickLabel: 'Use this paper', pickY: 74, lines: ['Pick your paper!', RIP[0][2]], intro: 'Pick a paper. Rip off its corners!', playTaps: 4,
      host: '🦉', hostLabel: 'The paper owl', emoji: '📐', done: 'Every road is flat!', last: 'Last triangle. You can do it!', askSize: 4.3, cheerAt: [50, 30], finale: 3400, star: function () { return '📐'; },
      read: function (o, name) {
        var ang = function (v) { return typeof v === 'number' && v % 5 === 0 && v >= 10 && v <= 160; }, L, Rr, T, kind, ans;
        if (Array.isArray(o.two)) { kind = 'two'; L = o.two[0]; Rr = o.two[1]; T = 180 - L - Rr; ans = T; if (!ang(L) || !ang(Rr) || !ang(T)) fail('corners', name + ': `two` needs two corners that leave a third of 10 or more'); }
        else if (o.right != null) { kind = 'right'; L = 90; Rr = o.right; T = 90 - Rr; ans = T; if (!ang(Rr) || !ang(T)) fail('corners', name + ': `right` is the other known corner, 10 to 80'); }
        else { kind = 'iso'; T = o.iso; L = Rr = (180 - T) / 2; ans = L; if (!ang(T) || !ang(L)) fail('corners', name + ' needs `two`, `right` or `iso` (a top corner that leaves two matching corners)'); }
        if (!ang(o.trap) || o.trap === ans) fail('corners', name + ' needs a `trap` (a multiple of 5) that is not the answer');
        return { kind: kind, L: L, R: Rr, T: T, ans: ans, trap: o.trap, size: o.big ? 0.98 : o.small ? 0.42 : 0.86, note: o.big ? 'a giant triangle' : o.small ? 'a tiny triangle' : '' };
      },
      data: function () { return { n: 0, laid: 0 }; },
      say: function (G) { return G.teach >= 1 ? 'Tear off the corners you know. Lay them on the road.' : 'Swing the green corner open. Then ride!'; },
      ask: function (G) { var r = G.r; return G.teach >= 2 ? 'The owl wants a flat road. How big is the green corner?' : r.kind === 'two' ? 'Corners of ' + r.L + '° and ' + r.R + '°. How big is the green one?' : r.kind === 'right' ? 'A square corner and ' + r.R + '°. How big is the green one?' : 'The top is ' + r.T + '°. The green ones match. How big is each?'; },
      action: 'Ride!',
      how: function (G) { var r = G.r, n = needOf(r); return ['Tear off a corner. Lay it on the road.', { at: n, say: r.kind === 'iso' ? 'Both green corners swing together. Make the road flat!' : 'Swing the green corner until the road is flat.' }]; },
      lesson: function (G) {
        var r = G.r, used = r.kind === 'iso' ? r.T : r.L + r.R, left = 180 - used;
        if (r.kind === 'iso') return ['All 3 corners make a flat road: 180. The top is ' + r.T + '.', { at: 1, say: '180 − ' + r.T + ' leaves ' + left + ' for the two green corners. Half of it is ' + r.ans + ' each.' }];
        return [r.kind === 'right' ? 'All 3 corners make 180. The little square is 90.' : 'All 3 corners make a flat road. That is 180.', { at: 1, say: r.L + ' and ' + r.R + ' use up ' + used + ' of the 180.' }, { at: 2, say: '180 − ' + used + ' = ' + left + '. That fills the road.' }];
      },
      win: function (G) { var r = G.r; return 'Yes! ' + r.L + ' + ' + r.T + ' + ' + r.R + ' = 180.'; },
      why: function (G) { var r = G.r; return r.kind === 'right' ? 'The square corner is 90 already. The other two share the other 90.' : r.kind === 'iso' ? 'Take the top away from 180. The two green corners SHARE what is left.' : r.trap === r.L + r.R ? 'That is the two you know, added. The third is what is LEFT to 180.' : 'Big or small, the three corners always make 180.'; },
      steps: function (G, slip) {
        var r = G.r, X = G.X, road = G.teach >= 1 || !!(X && X.help), out = [], i; if (G.teach >= 1 && !(X && X.d.laid >= needOf(r))) for (i = 0; i < needOf(r); i++) out.push({ drag: 'c' + (i + 1), to: 'road' });
        return out.concat([{ drag: 'flap', toXY: gripAt(r, slip ? r.trap : r.ans, road) }]);
      },
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; },
      ready: function (r, d) { return d.n > 0; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, G = X.G, need = needOf(r), V = K.view(X, 0, 24, 100, 100, 3, true), E = K.view(X, 0, 24, 100, 100, 6, true), run = 0, act = 0, q = 1, bird = null, torn = [false, false], fresh = -1, ripped = 0, flew = [];
        G.X = X; if (X.help) d.laid = need;
        var paper = function () { return PAPER[X.memo.kind % 6]; }, live = function () { return X.started() && !X.won() && !X.busy; }, road = function () { return X.teach >= 1 || X.help; }, open = function () { return live() && (!road() || d.laid >= need); };
        var tween = function (ms, fn, done) { var me = (run += 1), t0 = null, go; if (fx.calm) { fn(1); if (done) done(); return; } go = function (t) { if (me !== run || !V.sprite.el.isConnected) return; if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(go); else if (done) done(); }; window.requestAnimationFrame(go); };
        var stop = function () { run += 1; act = 0; q = 1; bird = null; };
        /* ---- the paper triangle: its three points, and for every corner where it opens to */
        var shape = function (L, Rr, k) {
          var tl = Math.tan(rad(Math.min(L, 89.9))), tr = Math.tan(rad(Rr)), w = 72 * k, h = w * tl * tr / (tl + tr), top = 30 * (0.35 + 0.65 * k); if (h > top) { w *= top / h; h = top; }
          var x0 = 50 - w / 2, yb = 45.2 + h / 2, ax = L >= 90 ? x0 : x0 + w * tr / (tl + tr), A = [x0, yb], B = [x0 + w, yb], C = [ax, yb - h], len = function (p, z) { return Math.hypot(p[0] - z[0], p[1] - z[1]); }, c = Math.min(9.5, 0.36 * Math.min(len(A, B), len(B, C), len(A, C)));
          return { L: { p: A, a: -L, b: 0 }, R: { p: B, a: 180, b: 180 + Rr }, T: { p: C, a: Rr, b: 180 - L }, c: c, ps: [A, B, C] };
        };
        var F = shape(r.L, r.R, r.size), known = r.kind === 'iso' ? ['T'] : ['L', 'R'], tint = r.kind === 'iso' ? { T: RED, L: GREEN, R: GREEN } : { L: RED, R: BLUE, T: GREEN }, deg = { L: r.L, R: r.R, T: r.T };
        // draws a triangle; gone: the names of the corners that are off; mark: what is written in each
        var triangle = function (F1, tint1, gone, mark, square) {
          var out = [], names = ['L', 'R', 'T'], s, i, cut = []; names.forEach(function (n) { var c = F1[n], e = F1.c + 0.6, u = function (t, k) { return [c.p[0] + e * k * Math.cos(rad(t)), c.p[1] + e * k * Math.sin(rad(t))]; }; if (gone.indexOf(n) < 0) out.push([n, [c.p]]); else { var m = (c.a + c.b) / 2, pts = n === 'L' ? [u(c.a, 1), u(m - (m - c.a) * 0.4, 0.86), u(m, 0.98), u(m + (c.b - m) * 0.4, 0.84), u(c.b, 1)] : [u(c.b, 1), u(m + (c.b - m) * 0.4, 0.86), u(m, 0.98), u(m - (m - c.a) * 0.4, 0.84), u(c.a, 1)]; if (n === 'R') pts.reverse(); out.push([n, pts]); cut.push(pts); } });
          // order around the triangle: left, then up over the top, then right
          var by = {}; out.forEach(function (o) { by[o[0]] = o[1]; }); var tp = by.T.length > 1 ? by.T : by.T, all = (by.L.length > 1 ? by.L.slice().reverse() : by.L).concat(tp, by.R.length > 1 ? by.R.slice().reverse() : by.R), id = 'cn' + X.index;
          s = D.poly(all.map(function (z) { return [z[0] + 0.7, z[1] + 1.2]; }), 'rgba(8,20,30,.35)') + D.poly(all, paper(), 'stroke="' + P.dark(paper(), 0.3) + '" stroke-width=".4"') + '<clipPath id="' + id + '"><path d="M' + all.map(function (z) { return f2(z[0]) + ' ' + f2(z[1]); }).join('L') + 'Z"/></clipPath><g clip-path="url(#' + id + ')">'; for (i = 0; i < 12; i++) s += D.line(0, 26 + i * 3.6, 100, 26 + i * 3.6, P.dark(paper(), 0.18), 0.22, 'opacity=".6"'); s += '</g>';
          cut.forEach(function (pts) { s += D.path('M' + pts.map(function (z) { return f2(z[0]) + ' ' + f2(z[1]); }).join('L'), 'none', 'stroke="#ffffff" stroke-width="1"'); });
          names.forEach(function (n) { if (gone.indexOf(n) >= 0) return; var c = F1[n], m = rad((c.a + c.b) / 2), away = -4.6; if (square && n === 'L') { s += D.rect(c.p[0], c.p[1] - 5, 5, 5, tint1[n], 0, 'stroke="#fff" stroke-width=".5"'); if (mark[n]) s += D.text(c.p[0] - 5, c.p[1] + 1.4, mark[n], 4.6, '#3a2140', 'middle', '#ffffff'); return; } s += corner(c.p[0], c.p[1], c.a, c.b, F1.c * 0.8, tint1[n]); if (mark[n]) s += D.text(c.p[0] + away * Math.cos(m), c.p[1] + away * Math.sin(m) + 1.6, mark[n], mark[n] === '?' ? 5.4 : 4.6, mark[n] === '?' ? '#137a3b' : '#3a2140', 'middle', '#ffffff'); }); return s;
        };

        /* ---- the warm-up: three taps rip off three corners, and they make a flat road */
        var F0 = shape(50, 70, 0.95), T0 = { L: RED, R: BLUE, T: GREEN }, to0 = { L: [0, 50], R: [50, 120], T: [120, 180] };
        var fly = function (F1, n, k, from, to, tag) { var c = F1[n], e = k * k * (3 - 2 * k), a1 = 180 - to, turn = a1 - c.a; while (turn > 180) turn -= 360; while (turn < -180) turn += 360; var x = c.p[0] + (CX - c.p[0]) * e, y = c.p[1] + (RY - c.p[1]) * e - Math.sin(k * Math.PI) * 6, a = c.a + turn * e; return corner(x, y, a, a + (c.b - c.a), F1.c + (R - F1.c) * e, (F1 === F0 ? T0 : tint)[n], tag); };
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 60, h: 40, x: 50, y: 45, label: 'The paper. Tap to rip off a corner.', hand: [58, 52], onTap: function (n, sp) {
          if (n <= 3) { ripped = n; sound('chop'); fx.boom(st, 'dust', [F0.L, F0.R, F0.T][n - 1].p[0], [F0.L, F0.R, F0.T][n - 1].p[1], { n: 10, colors: ['#ffffff', paper()] }); tween(520, function (k) { flew[n - 1] = k; paint(); }, function () { sound('pop'); if (n < 3) return; sound('ding'); tween(1500, function (k) { bird = [10 + 80 * k, RY - Math.max(0, Math.sin((k - 0.7) / 0.3 * Math.PI)) * 11 * (k > 0.7 ? 1 : 0), k > 0.7 ? 360 * (k - 0.7) / 0.3 : 0, k > 0.7 ? 'yay' : 'ride']; paint(); }); });
            for (var z = 0; z < n - 1; z++) flew[z] = 1; X.say(RIP[n][0]); if (n === 3) sp.set({ html: '<div style="width:100%;height:100%;display:grid;place-items:center"><div style="width:44cqw;height:12cqw">' + K.tile('My turn! ▶', true, 5) + '</div></div>', w: 60, h: 40 }); }
        } });

        /* ---- tear: the corners you know are pieces of paper to pull off */
        var zone = null, bits = known.map(function (n, i) {
          var c = F[n], m = rad((c.a + c.b) / 2), box = Math.max(11, Math.min(14, F.c * 1.3)), off = Math.min(box / 2 - 1, F.c * 0.5), px = c.p[0] + off * Math.cos(m), py = c.p[1] + off * Math.sin(m), v = box / 2;
          var sp = st.sprite({ id: 'c' + (i + 1), html: '<svg viewBox="' + [px - v, py - v, box, box].map(f2).join(' ') + '" style="width:100%;height:100%;overflow:visible;pointer-events:none">' + (r.kind === 'right' && n === 'L' ? corner(c.p[0], c.p[1], c.a, c.b, F.c, tint[n]) + D.path('M' + (c.p[0] + 3.6) + ' ' + c.p[1] + 'v-3.600h-3.600', 'none', 'stroke="#fff" stroke-width=".6"') : corner(c.p[0], c.p[1], c.a, c.b, F.c, tint[n])) + '</svg>', w: box, h: box, x: px, y: py, z: 10, drag: true, hidden: true, kind: 'corner', label: 'The corner of ' + deg[n] + ' degrees. Tear it off.' });
          sp.el.addEventListener('pointermove', function () { if (sp.el.classList.contains('sk-held') && !torn[i]) { torn[i] = true; sound('chop'); fx.boom(st, 'dust', sp.homeX, sp.homeY, { n: 10, colors: ['#ffffff', paper()] }); X.draw(); } }); ['pointerup', 'pointercancel'].forEach(function (t) { sp.el.addEventListener(t, function () { if (torn[i] && !sp.on) { torn[i] = false; X.draw(); } }); }); return sp;
        });
        zone = st.zone({ id: 'road', x: 14, y: 70, w: 72, h: 46, look: 'ghost', showLabel: false, label: 'The road', layout: 'free', accepts: 'corner', z: 2, onDrop: function (sp) { zone._remove(sp); var i = bits.indexOf(sp); if (!live() || sp.on) return; sp.on = true; torn[i] = true; sp.hide(); d.laid += 1; fresh = i; X.wave += 1; sound(d.laid >= need ? 'ding' : 'pop'); X.say(d.laid >= need ? (r.kind === 'iso' ? 'Now swing the green ones! Both move.' : 'Now swing the green one!') : 'Good! Now the other one you know.'); X.draw(); fresh = -1; } }); zone.el.style.opacity = 0;

        /* ---- swing: the green corner opens as far as the finger pulls it */
        var GRIP = '<svg viewBox="0 0 24 24" style="width:100%;height:100%;pointer-events:none"><circle cx="12" cy="12.800" r="10.400" fill="rgba(10,5,30,.35)"/><circle cx="12" cy="12" r="10.400" fill="#fff" stroke="#1f9a50" stroke-width="2"/><path d="M8.600 16.600a5.600 5.600 0 1 0 -1 -7M7 5.600v4.400h4.400" fill="none" stroke="#1f9a50" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        var flap = X.g(st.sprite({ id: 'flap', html: GRIP, w: 10.4, h: 10.4, x: 30, y: 90, z: 12, drag: true, kind: 'flap', label: 'The edge of the green corner. Swing it. Arrow keys work too.' }));
        var cap = function () { return r.kind === 'iso' ? (road() ? Math.floor((355 - r.T) / 10) * 5 : 175) : road() ? Math.min(175, 335 - r.L - r.R) : 175; };
        var want = function (px, py) { var t = Math.atan2(py - RY, CX - px) * 180 / Math.PI, a0 = startOf(r, road()), v, m = cap(); if (Math.hypot(px - CX, py - RY) < 5) return null; if (r.kind === 'iso' && !road()) v = 180 - t; else v = t - a0; while (v < -(360 - m) / 2) v += 360; while (v > m + (360 - m) / 2) v -= 360; return Math.max(5, Math.min(m, Math.round(v / 5) * 5)); };
        var put = function (v, done) { if (v == null || !open()) return; if (act) stop(); if (v !== d.n) { d.n = v; X.wave += 1; sound(road() && X.teach >= 2 && sum() === 180 ? 'ding' : 'tick'); X.say(X.askFor()); } d.moved = true; X.draw(); if (done) st.changed(); };
        var sum = function () { return r.kind === 'iso' ? r.T + 2 * d.n : r.L + r.R + d.n; };
        var seat = function () { var g = gripAt(r, Math.max(d.n, 12), road()); if (!flap.el.classList.contains('sk-held')) flap.moveTo(g[0], g[1], { jump: true }); flap.setHome(g[0], g[1]); if (open() && !act) flap.show(); else flap.hide(); };
        flap.el.addEventListener('pointermove', function () { if (!flap.el.classList.contains('sk-held')) return; put(want(flap.x, flap.y)); var g = gripAt(r, Math.max(d.n, 5), road()); flap.x = g[0]; flap.y = g[1]; flap._place(false); });
        flap.el.addEventListener('pointerup', function () { seat(); st.changed(); });
        flap.el.addEventListener('keydown', function (e) { var dv = e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -5 : e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 5 : 0; if (!dv) return; e.preventDefault(); put(Math.max(5, Math.min(cap(), d.n + dv)), true); });
        K.touch(st, { x: 15, y: 54, w: 70, h: 58, z: 11, dir: 'turn', on: function () { return open(); }, value: function () { return act ? -1 : d.n; }, want: want, set: function (v) { put(v, true); } });

        /* ---- the road, the green corner and the owl: drawn again for every frame of a ride */
        var paint = function () {
          var s = '', step = X.step(), k, g = Math.max(d.n, 12), lab = d.n ? d.n + '°' : '?', q1 = q * q * (3 - 2 * q);
          if (step < 2) {
            if (step === 1) { ['L', 'R', 'T'].forEach(function (n, i) { if (i < ripped) s += fly(F0, n, flew[i] == null ? 1 : flew[i], to0[n][0], to0[n][1], flew[i] < 1 ? '' : [50, 70, 60][i] + '°'); }); if (ripped === 3 && flew[2] >= 1) s += D.line(CX - R, RY, CX + R, RY, '#ffe27a', 1.6, 'class="k-glow"'); }
            s += owl(bird ? bird[0] : 10, bird ? bird[1] : RY, bird ? bird[2] : 0, bird ? bird[3] : 'idle', 0.92); E.set(s); return;
          }
          var way = road(), a0 = startOf(r, true), all = act > 0;
          // the straight line the road should be
          s += D.line(CX - R, RY, CX + R, RY, '#ffe9a8', 0.5, 'stroke-dasharray="1.800 1.500" opacity=".85"');
          if (all || way) known.forEach(function (n, i) { if (!all && i !== fresh && !(bits[i].on || X.help)) return; var from = r.kind === 'iso' ? 90 - r.T / 2 : i ? r.L : 0, to = from + deg[n], fl = all && q < 1 && !(bits[i].on || X.help); s += fl ? fly(F, n, q, from, to, '') : '<g' + (i === fresh && !fx.calm ? ' class="k-grow" style="transform-box:view-box;transform-origin:50px ' + RY + 'px"' : '') + '>' + onRoad(from, to, tint[n], deg[n] + '°') + '</g>'; });
          if (all || open() || X.won()) {
            if (r.kind === 'iso') {   // two matching corners: the same on both sides
              var o1 = way || all ? 90 + r.T / 2 : 180 - g, w1 = way || all ? o1 + g : 180; if (all && !way && q < 1) { o1 = (180 - d.n) + (90 + r.T / 2 - 180 + d.n) * q1; w1 = o1 + d.n; } s += onRoad(o1, w1, GREEN, lab) + onRoad(180 - w1, 180 - o1, GREEN, lab);
            } else { var o2 = way ? a0 : all ? a0 * q1 : 0; s += onRoad(o2, o2 + g, GREEN, lab); }
            if (!d.n && !all) s += '<g class="k-bob">' + D.text(CX, RY - 4, r.kind === 'iso' ? 'swing us open' : 'swing me open', 4.4, '#c9ffd9', 'middle', '#123a26') + '</g>';
          }
          if (X.won() && act >= 3) s += D.line(CX - R, RY, CX + R, RY, '#ffe27a', 1.4) + D.text(43, RY - 5.6, r.L + '° + ' + r.T + '° + ' + r.R + '° = 180°', 5.6, '#ffe27a', 'middle', '#3a1d14');
          s += owl(bird ? bird[0] : 10, bird ? bird[1] : RY, bird ? bird[2] : 0, bird ? bird[3] : 'idle', 0.92); E.set(s);
        };
        var draw = function () {
          var s = books(), step = X.step(), won = X.won(), gone = [], mark = {};
          if (step < 2) { var off = ['L', 'R', 'T'].slice(0, ripped); s += triangle(F0, T0, off, { L: '', R: '', T: '' }); V.set(s); paint(); return; }
          var rest = st.sprites.play; if (rest && rest.y !== 15) { rest.el.style.setProperty('--w', 10); rest.el.style.setProperty('--h', 10); rest.moveTo(50, 15, { jump: true }); }   // the paper of the warm-up is out of the way
          known.forEach(function (n, i) { if (torn[i] || bits[i].on || (X.help && (road() || act)) || act) gone.push(n); mark[n] = r.kind === 'right' && n === 'L' ? '' : deg[n] + '°'; }); ['L', 'R', 'T'].forEach(function (n) { if (known.indexOf(n) < 0) mark[n] = won ? deg[n] + '°' : '?'; });
          s += triangle(F, tint, gone, mark, r.kind === 'right'); if (r.note) s += D.text(50, 64.4, r.note, 4, '#ffffff', 'middle', '#14544a');
          V.set(s);
          bits.forEach(function (sp, i) { var on = road() && !sp.on && !X.help && live() && !act; if (on) sp.show(); else if (!sp.el.classList.contains('sk-held')) sp.hide(); }); seat(); paint(); if (X.started()) X.go([50, 118.6, 46, 10.2], 'Ride!'); if (X.demo && st.game) st.game.checkButton.disabled = !d.n;   // in a lesson the hand presses the same button
        };
        /* ---- the ride. What the three corners make is the road the owl gets */
        var ride = function (done) {
          var flat = sum() - 180, iso = r.kind === 'iso', dl = iso ? flat / 2 : flat, fast = X.help || X.teach >= 1; act = 1; q = fast ? 1 : 0; draw(); if (!fast) sound('chop');
          var roll = function () {
            act = 2; var cs = Math.cos(rad(dl)), sn = Math.sin(rad(dl)), ex = CX + R * cs, ey = RY - R * sn, how = flat === 0 ? 'ride' : dl < 0 ? 'pit' : iso || dl >= 80 ? 'bump' : 'fly', ms = { ride: 2100, pit: 1700, bump: 1300, fly: 2200 }[how], hit = false;
            X.sk.after(60, function () { sound('toot'); });
            tween(ms, function (k) {
              var x, y = RY, t = 0, m = 'ride', p, air = 0;
              if (how === 'ride') { x = 10 + 80 * k; if (k > 0.72) { p = (k - 0.72) / 0.28; y = RY - Math.sin(p * Math.PI) * 13; t = 360 * p; m = 'yay'; air = 1; } }
              else if (how === 'bump') { var wall = iso ? CX - R * Math.max(0.3, cs) - 8 : 42; p = k < 0.6 ? k / 0.6 : 1; x = 10 + (wall - 10) * p * p; if (k >= 0.6) { p = (k - 0.6) / 0.4; x = wall - (wall - 15) * p; t = -70 * Math.sin(p * Math.PI * 0.7); y = RY - Math.sin(p * Math.PI) * 9; m = 'oh'; air = 1; if (!hit) { hit = true; sound('chop'); fx.shake(st, 1); fx.boom(st, 'star', wall + 6, RY - 9, { n: 12 }); } } }
              else if (how === 'pit' && iso) { if (k < 0.45) x = 10 + 13 * k / 0.45; else { p = (k - 0.45) / 0.55; x = 23 + 8 * p; y = RY + 26 * p * p; t = 130 * p; m = 'oh'; air = 1; } }
              else if (k < 0.45) { p = k / 0.45; x = 10 + 40 * p; }
              else if (how === 'pit') { p = (k - 0.45) / 0.55; var a = Math.min(1, p / 0.6); x = CX + (Math.max(ex, CX + 3) - CX) * a; y = RY + (ey - RY) * a; t = -dl * a; m = 'oh'; if (p > 0.6) { var b = (p - 0.6) / 0.4; x += 3 * b; y = Math.min(RY + 24, y) + (RY + 25 - Math.min(RY + 24, y)) * b * b; t += 100 * b; air = b; } }
              else { p = (k - 0.45) / 0.55; if (p < 0.3) { x = CX + (ex - CX) * p / 0.3; y = RY + (ey - RY) * p / 0.3; t = -dl * Math.min(1, p / 0.08); } else { var c = (p - 0.3) / 0.7; x = ex + (88 - ex) * c; y = ey + (RY - ey) * c - Math.sin(c * Math.PI) * Math.min(24, 14 + dl * 0.2); t = -dl + (180 + dl + 360) * c; m = c < 0.9 ? 'yay' : 'oh'; air = Math.min(1, c * 5); } }
              bird = [x - 8 * Math.sin(rad(t)) * air, y - 8 * (1 - Math.cos(rad(t))) * air, t, m]; paint();
            }, function () { act = 3; done(how); });
          };
          if (fast) roll(); else tween(900, function (k) { q = k; paint(); }, function () { sound('pop'); roll(); });
        };
        return {
          begin: function () { stop(); },
          draw: draw,
          point: function () { if (act || !(X.teach >= 2 || X.help || (X.teach >= 1 && !d.n))) return null; if (road() && d.laid < need) { var sp = bits.filter(function (b) { return !b.on; })[0]; return sp ? [sp.homeX, sp.homeY] : null; } return d.n === r.ans ? null : [flap.x, flap.y]; },
          miss: function () {
            var total = sum(); X.say('Here she goes ...'); ride(function (how) {
              sound('no'); fx.boom(st, 'star', bird[0], bird[1] - 6, { n: 12 }); if (how !== 'bump') fx.shake(st, 0.8); draw();
              X.say(total < 180 ? 'Only ' + total + '°. There is a hole! Flat is 180°.' : 'That makes ' + total + '°. Too much! Flat is 180°.');
              X.later(4800, function () { stop(); d.laid = need; X.say(X.askFor()); });
            });
          },
          win: function () {
            X.say('Here she goes ...'); ride(function () {
              bird = [90, RY, 0, 'yay']; X.say('A perfectly flat road: 180°!'); sound('ding'); draw(); fx.boom(st, 'confetti', 88, RY - 6, { n: 26 }); if (!X.demo) WALL[X.index] = r.kind === 'iso' ? [[r.L, GREEN], [r.T, RED], [r.R, GREEN]] : [[r.L, RED], [r.R, BLUE], [r.T, GREEN]];
              if (X.index === X.total - 1 && !X.demo) fx.finale(X);
            });
          }
        };
      }
    });
  });
})();
