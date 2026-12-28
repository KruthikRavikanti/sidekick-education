/* Sidekick game shell: jelly. Jelly Tower, for volume as base × height. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   A party in an igloo kitchen. Penguin loves to bounce, and only a jelly that is exactly as big as its mold bounces well.
   The child sweeps a finger over the pan to fill it with cubes for ONE layer, then taps the mold: every tap pours the whole pan in once.
   So the hands do base × height: how big is a layer, and how many layers. Then the mold is lifted off and the jelly stands there in 3D.
     base: [3, 2], tall: 4          a 3 by 2 base, 4 layers: 24 cubes.                    trap: 9  (added the sides)
     area: 7, tall: 3               an odd base that covers 7 squares: 21.                trap: 10
     tri: [4, 3], tall: 5           a triangle base (half of 4 × 3 = 6): 30.              trap: 60
     cyl: 2, tall: 3                a round mold, radius 2. Every drop in the pan is worth π: 4 drops, 3 times, is π × 12.
                                    Add across: true to label it "4 across" instead.      trap: 48
   Round 1 has a glass mold, so every pour is seen as a layer. Then the molds are tin: no peeking until the lift. After a miss the mold is glass again.
   A miss plays out. Too little: the jelly is a low one and Penguin drops past it onto the plate. Too much: the extra jelly bursts out and lands on Penguin.
   Every jelly that bounces is kept. At the end they stand in a row and Penguin bounces over all of them.
   Round keys: tall (1 to 9) with one of base [long, wide], area, tri [base, height] or cyl (radius);
               across; trap; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), rounds (3 to 6), flavors (six emoji). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, PI = Math.PI;
  var HEX = ['#ff5f74', '#ffc928', '#9d7bf0', '#ff9a3d', '#4fa8f5', '#6fd06a'], TIN = '#d98a58', SK = 0.46;   // SK: how far the third side leans back
  var n2 = function (v) { return Math.round(v * 100) / 100; }, lim = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* ---------------------------------------------------------------- the place: an igloo kitchen on a party day */
  K.look('jelly', { world: 'sky|none|0||bubble|4', host: '🐧', fx: 'splash', face: function (mood) { return '<g transform="translate(50 101) scale(5.2)">' + penguin(mood === 'yay' ? 'happy' : mood === 'oh' ? 'wow' : 'calm', { up: mood === 'yay' ? 1 : 0 }) + '</g>'; }, art: function (p) {
    var t = p.top, T = p.T, g = P.grad(['#cfe9f7', '#eaf7fd']), sky = P.grad(['#b9c8f7', '#f3cfe6', '#ffe6cf']), cl = P.grad(['#fff9f4', '#ffe9e2']), s = g.def + sky.def + cl.def + '<rect width="100" height="' + T + '" fill="' + g.url + '"/>', y, x, k, i;
    for (y = 0, k = 0; y < t + 84; y += 9.5, k++) for (x = k % 2 ? -8 : 0; x < 100; x += 16) s += D.rect(x + 0.4, y + 0.4, 15.2, 8.7, p.rnd() < 0.5 ? '#ffffff' : '#bfe0f2', 2, 'opacity="' + (0.25 + p.rnd() * 0.3).toFixed(2) + '"');
    // the round window: evening light on the snow
    s += '<path d="M17 ' + (t + 84) + 'V' + (t + 52) + 'a33 27 0 0 1 66 0V' + (t + 84) + 'z" fill="' + sky.url + '" stroke="#ffffff" stroke-width="3"/>' + P.sun(33, t + 43, 4.2, '#ffd98a') + '<path d="M18.500 ' + (t + 76) + 'q12 -9 24 -4t22 -3 17 1V' + (t + 84) + 'h-63z" fill="#ffffff" opacity=".9"/><path d="M18.500 ' + (t + 80) + 'q20 -5 34 -2t29 -2V' + (t + 84) + 'h-63z" fill="#dcecf8"/>';
    s += '<path d="M17 ' + (t + 84) + 'V' + (t + 52) + 'a33 27 0 0 1 66 0V' + (t + 84) + '" fill="none" stroke="#a9cfe6" stroke-width=".7"/>' + P.bunting(0, t + 24.5, 50, 6, ['#ff8fa3', '#ffd166', '#8ecdf7', '#b9e28c']) + P.bunting(50, t + 24.5, 50, 6, ['#c9a7f5', '#ff8fa3', '#ffd166', '#8ecdf7']);
    // the table, seen from above, with a checked cloth
    s += D.rect(0, t + 82, 100, T, cl.url) + D.rect(0, t + 81.6, 100, 1, '#ffffff'); for (i = 0; i < 9; i++) s += D.rect(i * 12 + 1, t + 82.6, 6, T, '#ff9d8f', 0, 'opacity=".2"'); for (i = 0; i < 6; i++) s += D.rect(0, t + 84.5 + i * 8.4, 100, 4.2, '#ff9d8f', 0, 'opacity=".2"');
    return s + '<rect y="' + (t + 82.6) + '" width="100" height="5" fill="#7a3b2a" opacity=".07"/>';
  } });

  /* ---------------------------------------------------------------- Penguin. Feet at 0, 0, about 11 wide and 17 tall */
  function penguin(mood, o) {
    o = o || {}; var b = P.grad(['#53628f', '#36426b']), w = -20 - (o.up || 0) * 95, e = mood === 'wow' || mood === 'ouch' ? 1.25 : 1;
    var eye = mood === 'happy' ? '<path d="M-3 -11q1.100 -1.500 2.200 0M.8 -11q1.100 -1.500 2.200 0" fill="none" stroke="#1f2747" stroke-width=".6" stroke-linecap="round"/>' : mood === 'ouch' ? '<path d="M-2.700 -12l1.500 1.500M-1.200 -12l-1.500 1.500M1.200 -12l1.500 1.500M2.700 -12l-1.500 1.500" stroke="#1f2747" stroke-width=".55" stroke-linecap="round"/>' : D.circ(-1.9, -11.2, 0.95 * e, '#1f2747') + D.circ(1.9, -11.2, 0.95 * e, '#1f2747') + D.circ(-1.6, -11.6, 0.32, '#ffffff') + D.circ(2.2, -11.6, 0.32, '#ffffff');
    return b.def + '<g transform="rotate(' + -w + ' -4.300 -8.600)"><path d="M-4.300 -9.200q-2.400 2.600 -1.700 6.400 1.900 -.5 2.700 -4.700z" fill="#2f3a61"/></g><g transform="rotate(' + w + ' 4.300 -8.600)"><path d="M4.300 -9.200q2.400 2.600 1.700 6.400 -1.900 -.5 -2.700 -4.700z" fill="#2f3a61"/></g>'
      + D.oval(-2, -0.3, 1.9, 0.9, '#ff9f3f') + D.oval(2, -0.3, 1.9, 0.9, '#ff9f3f') + '<path d="M-4.600 -1q-1.800 -13.600 4.600 -14.400 6.400 .8 4.600 14.400 -4.600 1.700 -9.200 0z" fill="' + b.url + '"/><path d="M-3.300 -1.100q-.9 -5.200 .5 -7.400 -1.300 -1 -1.100 -2.900 .3 -2 2.200 -2 1.200 0 1.700 1 .5 -1 1.700 -1 1.900 0 2.200 2 .2 1.900 -1.100 2.900 1.400 2.200 .5 7.400 -3.300 1.100 -6.600 0z" fill="#ffffff"/>'
      + eye + D.circ(-3.1, -9.3, 0.7, '#ff9fb0', 'opacity=".8"') + D.circ(3.1, -9.3, 0.7, '#ff9fb0', 'opacity=".8"') + (mood === 'happy' || mood === 'wow' ? '<path d="M-1.300 -10q1.300 -.8 2.600 0 -.2 2.200 -1.300 2.300 -1.100 -.1 -1.300 -2.300z" fill="#ffb347"/><path d="M-.8 -9.200q.8 -.4 1.600 0 -.2 1 -.8 1.050 -.6 -.05 -.8 -1.050z" fill="#c2413a"/>' : '<path d="M-1.300 -9.900q1.300 -.9 2.600 0 -.5 1.500 -1.300 1.600 -.8 -.1 -1.300 -1.600z" fill="#ffb347"/>')
      + (o.jelly ? '' : '<path d="M-3 -14.600q-2.300 -.2 -2.100 -2 .3 -1.800 2.300 -1.500 .9 -1.900 2.800 -1.900t2.800 1.900q2 -.3 2.300 1.500 .2 1.800 -2.100 2z" fill="#ffffff" stroke="#c8d6ea" stroke-width=".3"/><rect x="-3.100" y="-15" width="6.200" height="1.500" rx=".6" fill="#ff8f7a"/>');
  }
  // a blob of jelly on somebody's head
  var blob = function (c) { return '<path d="M-5.200 -10.500q-.8 -9.500 5.200 -9.900 6 .4 5.200 9.900 -.6 2.600 -1.500 .4 -.7 -1.500 -1.500 .8 -.8 2.300 -1.700 -.3 -.9 -1.700 -1.700 .4 -.8 2 -1.600 -.3 -1 -2 -2.400 -1z" fill="' + c + '" opacity=".82"/><path d="M-3 -17.500q.6 -1.500 2 -1.700" fill="none" stroke="#ffffff" stroke-width=".7" stroke-linecap="round" opacity=".9"/>'; };

  /* ---------------------------------------------------------------- shapes in 3D: x to the right, z leaning back, h up */
  var plan = function (r) {   // the squares under an odd base: full rows at the back, the rest in front, so the step is seen
    var c = [], i, j, cols, rows; if (r.kind === 'rect') { for (j = 0; j < r.a[1]; j++) for (i = 0; i < r.a[0]; i++) c.push([i, j]); return { cells: c, w: r.a[0], d: r.a[1] }; }
    if (r.kind === 'tri') return { w: r.a[0], d: r.a[1] }; if (r.kind === 'cyl') return { w: 2 * r.R, d: 2 * r.R };
    cols = r.B <= 6 ? 3 : r.B <= 12 ? 4 : 5; rows = Math.ceil(r.B / cols); for (i = 0; i < r.B; i++) c.push([i % cols, rows - 1 - Math.floor(i / cols)]); return { cells: c, w: Math.min(cols, r.B), d: rows };
  };
  // draw(shape, frame, amount, skin). frame: { x, y, u, bend(h), q }  the left front corner of the base, the size of one unit, the wobble, the squash
  //   amount: how many cubes are in it (it may end in the middle of a layer)       skin: { f, r, t, line, op, cuts, lw }
  var solid = function (r, F, n, skin) {
    var u = F.u, q = F.q || 1, bend = F.bend || function () { return 0; }, op = skin.op == null ? 1 : skin.op, lw = skin.lw || 0.3, s = '', i, h, H = n / r.B, Q = r.plan, fat = skin.fat || 0;
    var pt = function (x, z, y) { return [F.x + (x + SK * z) * u + bend(y), F.y - SK * z * u - y * u * q]; }, face = function (pts, c, more) { return D.poly(pts, c, 'fill-opacity="' + op + '" stroke="' + skin.line + '" stroke-width="' + lw + '" stroke-opacity="' + (skin.lo == null ? 1 : skin.lo) + '" ' + (more || '')); };
    if (n <= 0) return '';
    if (Q.cells) {
      var full = Math.floor(n / r.B + 1e-9), rest = Math.round(n - full * r.B), at = {}, top = function (x, z) { var v = at[x + ',' + z]; return v == null ? 0 : v; }; Q.cells.forEach(function (c, k) { var place = r.kind === 'rect' ? k : k; at[c[0] + ',' + c[1]] = full + (place < rest ? 1 : 0); });
      Q.cells.slice().sort(function (a, b) { return b[1] - a[1] || a[0] - b[0]; }).forEach(function (c) {
        var x = c[0], z = c[1], t = top(x, z), a = top(x, z - 1), b = top(x + 1, z);
        var wall = function (from, c2, make) { if (skin.cuts === false) { if (t > from) { var up = [], dn = []; for (h = from; h <= t; h++) { up.push(make(0, h)); dn.unshift(make(1, h)); } s += face(up.concat(dn), c2); } } else for (h = from; h < t; h++) s += face([make(0, h), make(1, h), make(1, h + 1), make(0, h + 1)], c2); };
        wall(b, skin.r, function (e, y) { return pt(x + 1, z + e, y); }); wall(a, skin.f, function (e, y) { return pt(x + e, z, y); });
        if (t > 0) s += face([pt(x, z, t), pt(x + 1, z, t), pt(x + 1, z + 1, t), pt(x, z + 1, t)], skin.t);
      }); return s;
    }
    var lv = [], st = Math.max(1, Math.ceil(H * 2)); for (i = 0; i <= st; i++) lv.push(H * i / st);
    if (r.kind === 'tri') {
      var A = [0, 0], B = [Q.w, Q.d], C = [0, Q.d], side = lv.map(function (y) { return pt(A[0], A[1], y); }).concat(lv.slice().reverse().map(function (y) { return pt(B[0], B[1], y); }));
      s += face(side, skin.f) + face([pt(0, 0, H), pt(B[0], B[1], H), pt(C[0], C[1], H)], skin.t); if (skin.cuts !== false) for (h = 1; h < H; h++) { var p1 = pt(0, 0, h), p2 = pt(B[0], B[1], h); s += D.line(p1[0], p1[1], p2[0], p2[1], skin.line, lw, 'opacity=".8"'); } return s;
    }
    var R = r.R, mid = function (y) { return pt(R * 1.18, R, y); }, rx = (R + fat) * u, ry = rx * SK, l = lv.map(function (y) { var m = mid(y); return [m[0] - rx, m[1]]; }), rr = lv.map(function (y) { var m = mid(y); return [m[0] + rx, m[1]]; }), d = '';
    l.slice().reverse().forEach(function (p, k) { d += (k ? 'L' : 'M') + n2(p[0]) + ' ' + n2(p[1]); }); d += 'A' + n2(rx) + ' ' + n2(ry) + ' 0 0 0 ' + n2(rr[0][0]) + ' ' + n2(rr[0][1]); rr.forEach(function (p) { d += 'L' + n2(p[0]) + ' ' + n2(p[1]); }); var m1 = mid(H);
    s += D.path(d + 'z', skin.side || skin.f, 'fill-opacity="' + op + '" stroke="' + skin.line + '" stroke-width="' + lw + '" stroke-opacity="' + (skin.lo == null ? 1 : skin.lo) + '"');
    if (skin.cuts !== false) for (h = 1; h < H; h++) { var m2 = mid(h); s += D.path('M' + n2(m2[0] - rx) + ' ' + n2(m2[1]) + 'A' + n2(rx) + ' ' + n2(ry) + ' 0 0 0 ' + n2(m2[0] + rx) + ' ' + n2(m2[1]), 'none', 'stroke="' + skin.line + '" stroke-width="' + lw + '" opacity=".8"'); }
    return s + D.oval(m1[0], m1[1], rx, ry, skin.t, 'fill-opacity="' + op + '" stroke="' + skin.line + '" stroke-width="' + lw + '" stroke-opacity="' + (skin.lo == null ? 1 : skin.lo) + '"');
  };
  // how big a shape can stand in a place w wide and h high with its middle at x, and where its left side then is
  var fit = function (r, x, w, h, most) { var Q = r.plan, cyl = r.kind === 'cyl', wide = cyl ? 2 * r.R : Q.w + SK * Q.d, u = Math.min(most || 99, w / wide, h / (r.tall + SK * Q.d)); return { u: u, wide: wide, left: x - wide * u / 2, x: cyl ? x - u * r.R * (1.18 + SK) : x - wide * u / 2 }; };
  // where the middle of the front is (for the face), and the middle of the top (for Penguin)
  var spotOf = function (r, F, y, top) { var Q = r.plan, q = F.q || 1, b = F.bend ? F.bend(y) : 0, x, z; if (r.kind === 'cyl') { x = Q.w / 2 * 1.18 + (top ? SK * Q.d / 2 : 0); z = top ? Q.d / 2 : -0.05 * Q.d; if (!top) x += SK * Q.d / 2; } else if (r.kind === 'tri') { x = top ? Q.w * 0.36 : Q.w / 2; z = top ? Q.d * 0.7 : Q.d / 2; } else { x = Q.w / 2; z = top ? Q.d / 2 : 0; if (!top && r.kind === 'area') { var c = Q.cells[Q.cells.length - 1]; x = (c[0] + 1) / 2; z = c[1]; } } return [F.x + (x + SK * z) * F.u + b, F.y - SK * z * F.u - y * F.u * q]; };
  var jelly = function (c) { var a = P.grad([P.light(c, 0.42), c, P.dark(c, 0.16)], 'flat'), f = P.grad([P.light(c, 0.24), c, P.dark(c, 0.05)]), g = P.grad([P.dark(c, 0.1), P.dark(c, 0.24)]), t = P.grad([P.light(c, 0.36), P.light(c, 0.56)]); return { def: a.def + f.def + g.def + t.def, skin: { f: f.url, r: g.url, t: t.url, side: a.url, line: P.light(c, 0.66), op: 0.92, lw: 0.28 } }; };
  // a whole jelly with a face that wobbles
  var alive = function (r, F, n, c, mood, low) {
    var j = jelly(c), H = n / r.B, s = j.def + solid(r, F, n, j.skin), full = Math.floor(n / r.B + 1e-9) || H, m = spotOf(r, F, full * (low ? 0.36 : full < 1.6 ? 0.45 : 0.58)), k = lim(F.u * Math.min(r.kind === 'area' ? 2 : r.plan.w, full * 2.6) / 13, 0.32, low ? 0.9 : 1.5);
    if (r.kind === 'cyl') s += D.line(F.x + F.u * r.R * 0.32 + (F.bend ? F.bend(H * 0.8) : 0), F.y - F.u * (SK * r.R * 0.7 + H * 0.8), F.x + F.u * r.R * 0.32 + (F.bend ? F.bend(H * 0.35) : 0), F.y - F.u * (SK * r.R * 0.7 + H * 0.35), '#ffffff', 1.1, 'opacity=".6"');
    return s + D.oval(m[0] - 4 * k, m[1] + 2.3 * k, 1.2 * k, 0.8 * k, '#ffffff', 'opacity=".35"') + D.oval(m[0] + 4 * k, m[1] + 2.3 * k, 1.2 * k, 0.8 * k, '#ffffff', 'opacity=".35"') + P.face(m[0], m[1], k * 0.92, mood);
  };
  // the mold: tin (no peeking) or glass. lift moves it up, hum squashes it for a gulp
  var mold = function (r, F, glass, grid) {
    var c = r.tall * r.B, a = P.grad(r.kind === 'cyl' ? ['#c2703f', '#f2b07a', '#ffe3c4', '#ee9f66', '#c87442', '#eda069', '#a4562c'] : r.kind === 'tri' ? ['#d9864f', '#ffe3c4', '#ee9f66', '#c2703f', '#f2b07a', '#b9683a'] : ['#c87442', '#ffdcb8', '#ee9f66', '#c2703f'], 'flat'), b = P.grad(['#8f4623', '#d08250', '#a9592f', '#7d3b1c'], 'flat'), tp = P.grad(['#ffe9d2', '#f2b684']), Q = r.plan, u = F.u, s = a.def + b.def + tp.def, i, j, pt = function (x, z, y) { return [F.x + (x + SK * z) * u, F.y - SK * z * u - y * u * (F.q || 1)]; }, L = function (p, q, col, w, more) { return D.line(p[0], p[1], q[0], q[1], col, w, more); };
    if (glass) s += solid(r, F, c, { f: '#ffffff', r: '#cfe6f5', t: '#ffffff', side: '#ffffff', line: '#7ea4c6', op: 0.16, lw: 0.4 });
    else s += solid(r, F, c, { f: a.url, r: b.url, t: '#f8cda2', side: a.url, line: '#8a4522', op: 1, lw: 0.35, cuts: false, lo: r.plan.cells ? 0.25 : 0.7 });
    // the squares of the base, scratched into the lid
    if (grid && !glass || r.kind === 'area') { if (Q.cells) Q.cells.forEach(function (q) { s += D.poly([pt(q[0], q[1], r.tall), pt(q[0] + 1, q[1], r.tall), pt(q[0] + 1, q[1] + 1, r.tall), pt(q[0], q[1] + 1, r.tall)], 'none', 'stroke="' + (glass ? '#7ea4c6' : '#8a4522') + '" stroke-width=".4"'); }); }
    if (r.kind === 'tri') {   // the other half of the box, so the half is seen
      var k = [pt(0, 0, r.tall), pt(Q.w, 0, r.tall), pt(Q.w, Q.d, r.tall)]; s += D.poly(k, 'none', 'stroke="#7a4a2a" stroke-width=".45" stroke-dasharray="1.3 1.1" opacity=".75"');
      if (grid) { for (i = 1; i < Q.w; i++) s += L(pt(i, 0, r.tall), pt(i, Q.d, r.tall), '#7a4a2a', 0.25, 'opacity=".45"'); for (j = 1; j < Q.d; j++) s += L(pt(0, j, r.tall), pt(Q.w, j, r.tall), '#7a4a2a', 0.25, 'opacity=".45"'); }
    }
    if (r.kind === 'cyl') { var m = [F.x + u * (r.R * 1.18 + SK * r.R), F.y - u * (SK * r.R + r.tall * (F.q || 1))]; s += L(r.across ? [m[0] - r.R * u, m[1]] : m, [m[0] + r.R * u, m[1]], '#c92a4f', 0.8) + D.circ(m[0], m[1], 0.8, '#c92a4f'); }
    return s;
  };
  // the numbers on the mold
  var tags = function (r, F) {
    var Q = r.plan, u = F.u, T = function (x, y, t, c, anc, size) { return D.text(x, y, t, size || 5, c, anc, '#ffffff'); }, hy = F.y - r.tall * u, red = '#c92a4f', blue = '#1c6fc4', s = '', x0 = F.left - 2.4, mid;
    s += D.line(x0, F.y, x0, hy, blue, 0.6) + D.line(x0 - 1.1, F.y, x0 + 1.1, F.y, blue, 0.6) + D.line(x0 - 1.1, hy, x0 + 1.1, hy, blue, 0.6) + T(x0 - 1.6, (F.y + hy) / 2 + 1.8, r.tall + ' tall', blue, 'end', 4.2);
    if (r.kind === 'rect') s += T(F.x + Q.w * u / 2, F.y + 5.4, r.a[0], red) + T(F.x + (Q.w + SK * Q.d / 2) * u + 1.6, F.y - SK * Q.d * u / 2 + 3, r.a[1], red, 'start');
    else if (r.kind === 'tri') s += T(F.x + (Q.w / 2 + SK * Q.d) * u, hy - SK * Q.d * u - 1.4, r.a[0], red) + T(F.x + SK * Q.d * u / 2 - 1.2, hy - SK * Q.d * u / 2 - 0.4, r.a[1], red, 'end');
    else if (r.kind === 'cyl') { mid = [F.x + u * r.R * (1.18 + SK), hy - u * SK * r.R]; s += T(r.across ? mid[0] : mid[0] + r.R * u / 2, mid[1] - 1.3, r.across ? 2 * r.R + ' across' : 'r = ' + r.R, red, 'middle', 4); }
    else s += T(F.x + (Q.w + SK * Q.d) * u / 2, hy - SK * Q.d * u - 1.6, r.B + ' squares', red, 'middle', 4.2);
    return s;
  };

  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; };
  // a run of pictures. It ends at once when the device asks for less motion
  var run = function (X, ms, step, done) { if (fx.calm) { step(1); if (done) done(); return; } var t0 = null, tick = function (t) { if (!X.stage.el.isConnected) return; if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / ms); if (step(k) === false) return; if (k < 1) window.requestAnimationFrame(tick); else if (done) done(); }; window.requestAnimationFrame(tick); };
  // the pan and how often: how a child would make this many cubes
  var pours = function (r, n) { var c = r.pan, k; if (n === 2 * r.ans && 2 * r.B <= c) return [2 * r.B, r.tall]; if (n === 4 * r.ans && 4 * r.B <= c) return [4 * r.B, r.tall]; for (k = Math.min(c, n); k > 0; k--) if (n % k === 0 && n / k <= 9) return [k, n / k]; return null; };

  S.shell.add('jelly', function (spec) {
    return K.build('jelly', spec, {
      picks: ['🍓', '🍋', '🍇', '🍊', '🫐', '🥝'], pickKey: 'flavors', pickLabel: 'Make this flavor', lines: ['Pick your jelly flavor!', 'Penguin loves to bounce! Tap 3 times.'], intro: 'Pick a flavor. Bounce on the jelly!',
      host: '🐧', hostLabel: 'Penguin, who bounces', emoji: '🍮', done: 'Boing, boing, boing!', last: 'Last mold. You can do it!', askSize: 4.1, cheerAt: [22, 31], finale: 4600, star: function (G, k) { return G.PICKS[(G.memo.kind + k) % G.PICKS.length]; },
      read: function (o, name) {
        var kind = o.base ? 'rect' : o.tri ? 'tri' : o.cyl != null ? 'cyl' : 'area', B, a = o.base || o.tri || [], r;
        if (!int(o.tall, 1, 9)) fail('jelly', name + ' needs `tall` (1 to 9)');
        if (kind === 'rect') { if (!int(a[0], 1, 7) || !int(a[1], 1, 5)) fail('jelly', name + ': `base` is [long, wide]'); B = a[0] * a[1]; }
        else if (kind === 'tri') { if (!int(a[0], 1, 8) || !int(a[1], 1, 6) || (a[0] * a[1]) % 2) fail('jelly', name + ': `tri` is [base, height] with an even product'); B = a[0] * a[1] / 2; }
        else if (kind === 'cyl') { if (!int(o.cyl, 1, 5)) fail('jelly', name + ': `cyl` is a radius from 1 to 5'); B = o.cyl * o.cyl; }
        else { if (!int(o.area, 2, 20)) fail('jelly', name + ' needs `base`, `tri`, `cyl` or `area`'); B = o.area; }
        if (B * o.tall > 99 || !int(o.trap, 1, 199) || o.trap === B * o.tall) fail('jelly', name + ' needs a volume up to 99 and a `trap` that is not the answer');
        r = { kind: kind, a: a, R: o.cyl || 0, across: !!o.across, B: B, tall: o.tall, ans: B * o.tall, trap: o.trap, pan: kind === 'cyl' || B > 20 ? 40 : 20 }; r.plan = plan(r); return r;
      },
      like: function (r) { return r.kind; },
      data: function () { return { p: 0, n: 0, list: [] }; },
      say: function (G) { return (G.r.kind === 'cyl' ? 'Each drop is worth π. ' : '') + 'Fill the pan for one layer. Then tap the mold, once for every layer.'; },
      ask: function (G) { var r = G.r, a = r.a, t = r.tall + ' tall'; return r.kind === 'rect' ? 'My mold is ' + a[0] + ' by ' + a[1] + ', and ' + t + '. Fill it so I can bounce!' : r.kind === 'tri' ? 'A cake slice mold: half of ' + a[0] + ' by ' + a[1] + ', and ' + t + '. Fill it!' : r.kind === 'cyl' ? 'A round mold, ' + (r.across ? 2 * r.R + ' across' : 'radius ' + r.R) + ', ' + t + '. How many π fill it?' : 'The base has ' + r.B + ' squares. It is ' + t + '. Fill it up!'; },
      action: 'Lift it!',
      win: function (G) { var r = G.r, a = r.a, pi = r.kind === 'cyl' ? 'π × ' : ''; return 'Yes! ' + (r.kind === 'rect' ? a[0] + ' × ' + a[1] + ' = ' + r.B + ' in a layer. ' : r.kind === 'tri' ? 'Half of ' + a[0] + ' × ' + a[1] + ' is ' + r.B + ' in a layer. ' : r.kind === 'cyl' ? 'A layer is π × ' + r.R + ' × ' + r.R + '. ' : '') + pi + r.B + ' × ' + r.tall + ' = ' + pi + r.ans + '.'; },
      why: function (G) { var r = G.r, a = r.a; return r.kind === 'rect' && r.trap === a[0] + a[1] + r.tall ? 'Do not add the sides. One layer is ' + a[0] + ' × ' + a[1] + ' cubes, and there are ' + r.tall + ' layers.' : r.kind === 'tri' ? 'The base is a triangle: HALF of ' + a[0] + ' × ' + a[1] + '. Then times the layers.' : r.kind === 'cyl' ? (r.trap === 4 * r.ans ? 'Use the radius, not the whole way across: π × r × r, times the layers.' : 'A layer is the whole round top: π × r × r. Then times the layers.') : 'Every layer has as many cubes as the base. Multiply by the layers.'; },
      // the opening example (how: what to do) and "Let's do one together" (lesson: why it works)
      how: function (G) { var r = G.r, cyl = r.kind === 'cyl'; return [cyl ? 'One layer is π × ' + r.R + ' × ' + r.R + '. Put ' + r.B + ' drops in the pan.' : 'The base has ' + r.B + ' squares. Fill the pan with ' + r.B + ' cubes.', { at: 1, say: 'Tap the mold ' + r.tall + ' times, once for every layer.' }]; },
      lesson: function (G) {
        var r = G.r, a = r.a, B = r.B, cyl = r.kind === 'cyl';
        return [cyl ? (r.across ? 'It is ' + 2 * r.R + ' across. Half of that is the radius: ' + r.R + '. ' + r.R + ' × ' + r.R + ' = ' + B + '.' : 'The radius is ' + r.R + '. One layer is π × ' + r.R + ' × ' + r.R + ', so π × ' + B + '.') : r.kind === 'tri' ? a[0] + ' × ' + a[1] + ' is ' + 2 * B + '. The triangle is only half: ' + B + '.' : r.kind === 'rect' ? 'The base is ' + a[0] + ' × ' + a[1] + '. So one layer is ' + B + ' cubes.' : 'The base has ' + B + ' squares. So one layer is ' + B + ' cubes.',
          { at: 1, say: 'It is ' + r.tall + ' tall, so pour that layer ' + r.tall + ' times.' }, { at: 1 + r.tall, say: r.tall + ' × ' + B + ' = ' + r.ans + (cyl ? '. So π × ' + r.ans + '.' : ' cubes. Full to the top!') }];
      },
      steps: function (G, slip) {
        var r = G.r, w = slip ? pours(r, r.trap) : [r.B, r.tall], out = [], left; if (w) return [{ tap: 'c' + w[0] }, { tap: 'mold', times: w[1] }];
        for (left = r.trap; left > 0; left -= w) { w = Math.min(r.pan, left); out.push({ tap: 'c' + w }, { tap: 'mold' }); } return out;
      },
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; }, ready: function (r, d) { return d.n > 0; },
      scene: function (X) { return scene(X); }
    });
  });

  function scene(X) {
    var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 24, 100, 70, 3, true), Pn = K.view(X, 0, 88, 100, 36, 4), Q = r.plan, act = null, gulp = 0, jig = 0, warm = 0, hop = 0, fresh = 0, col = function () { return HEX[(X.memo.kind + X.index) % HEX.length]; };   // every round has its own flavor, so the row at the end is a rainbow
    var G0 = fit(r, 51.5, r.kind === 'cyl' ? 38 : 43, 35, 8.4), wide = G0.wide, u = G0.u, PLATE = 80.5, F0 = { u: u, x: G0.x, y: PLATE - 1.6, left: G0.left }, frame = function (o) { return Object.assign({}, F0, o); }, fullH = r.tall * u + SK * Q.d * u, inX = Math.min(74, F0.left + wide * u + 1.5), inY = F0.y - r.tall * u - 2;
    var glass = function () { return X.teach >= 2 || X.help; }, unit = r.kind === 'cyl' ? 'π × ' : '', COL = 10, rows = r.pan / COL, ch = rows > 2 ? 5.4 : 9.2, cw = 9.2, px = 4, py = rows > 2 ? 98.4 : 99;
    var cell = function (k) { return [px + ((k - 1) % COL + 0.5) * cw, py + (Math.floor((k - 1) / COL) + 0.5) * ch]; };
    var bounceAt = function (k, A, h0) { return { bend: function (h) { return A * Math.sin(k * 17 - h * 0.55) * Math.pow(h / Math.max(1, h0 || r.tall), 1.3) * (1 - k); } }; };

    // ---- the warm-up: Penguin on a little round jelly
    X.play({ html: '<div style="width:100%;height:100%"></div>', w: 58, h: 54, x: 50, y: 62, label: 'Bounce!', hand: [60, 74], onTap: function (n) { warm = n; var mine = warm; fx.note(st, 50, 34, ['Boing!', 'BOING!', 'BOOOING!'][Math.min(2, n - 1)], '#ffe066'); fx.boom(st, 'bubble', 50, 66, { n: 6 + n * 4 }); run(X, 760, function (k) { if (mine !== warm || X.step() !== 1) return false; hop = k; V.set(toy()); }); } });
    var toy = function () {
      var R = { kind: 'cyl', R: 2, B: 4, plan: { w: 4, d: 4 } }, k = hop, up = warm ? Math.abs(Math.sin(k * PI)) * (7 + warm * 4) * (k < 1 ? 1 : 0) : 0, sq = warm && k < 1 ? 1 - 0.2 * Math.max(0, Math.cos(k * PI * 2)) * (1 - k * 0.4) : 1, F = { u: 8.4, x: 50 - 8.4 * 2 * (1.18 + SK), y: 77, q: sq, bend: warm && k < 1 ? function (h) { return 1.5 * Math.sin(k * 18 - h) * h * 0.5 * (1 - k); } : null }, top = spotOf(R, F, 2, true);
      return D.oval(50, 79, 25, 5, 'rgba(90,40,30,.16)') + D.oval(50, 77.4, 24, 5, '#ffffff', 'stroke="#d9e2ee" stroke-width=".6"') + alive(R, F, 8, col(), k < 1 && warm ? 'wow' : 'happy') + P.at(top[0], top[1] - up + 0.6, 1.15, penguin(warm ? 'happy' : 'calm', { up: warm && k < 1 ? 1 : 0 }));
    };

    // ---- the pan: sweep to fill it, up to twenty cubes (or forty drops for a round mold)
    var setPan = function (v) { if (X.won() || v === d.p) return; stop(); fresh = v > d.p ? d.p : 99; d.p = v; sound('tick'); };
    for (var i = 1; i <= r.pan; i++) (function (i) { var c = cell(i); K.hot(X, 'c' + i, c[0], c[1], 9.6, 9.6, 'Fill the pan up to ' + i, function () { setPan(i); }, 9); })(i);
    var start = null, tray = K.touch(st, { x: px, y: py, w: cw * COL, h: ch * rows, z: 11, on: function () { return X.started() && !X.won(); }, value: function () { return d.p; },
      start: function () { start = d.p; }, want: function (x, y) { if (y < py - 4) return null; return lim(Math.floor((x - px) / cw), 0, COL - 1) + 1 + COL * lim(Math.floor((y - py) / ch), 0, rows - 1); },
      set: function (v) { X.wave += 1; X.say(X.askFor()); setPan(v); X.draw(); st.changed(); } });
    // carrying the pan up to the mold pours it too: a pan that was full already stays as full as it was
    if (tray) tray.addEventListener('pointerup', function (e) { var b = st.el.getBoundingClientRect(), y = (e.clientY - b.top) / (b.width / 100), was = start; start = null; if (y > py - 10 || was == null || X.won()) return; if (was > 0) d.p = was; X.draw(); if (st.sprites.mold) st.sprites.mold.el.click(); });

    // ---- the mold: every tap pours the pan in once
    var pour = function () {
      if (!d.p) { sound('no'); X.say('The pan is empty. Fill it for one layer!'); fx.shake(st, 0.5); return; }
      if (d.list.length >= 9 || d.n + d.p > 199) { sound('no'); X.say('That is a lot of jelly. Lift it and look!'); return; }
      stop(); d.list.push(d.p); d.n += d.p; d.moved = true; fresh = 0; sound(d.list.length % 4 ? 'pop' : 'ding'); var mine = X.wave, add = d.p, kk = Math.min(10, d.p);
      if (!fx.calm) { var svg = '<svg viewBox="-14 -9 28 18" style="width:100%;height:100%;overflow:visible">' + D.rect(-13, -2, 26, 6.4, '#8fa3bd', 2) + (function () { var s = '', i; for (i = 0; i < kk; i++) s += D.rect(-11.5 + i * 2.3, -4.4, 2.1, 5, col(), 0.6, 'stroke="#ffffff" stroke-width=".25"'); return s; })() + D.rect(-13.6, -1.4, 27.2, 6, '#a9bad0', 2, 'stroke="#6f84a0" stroke-width=".5"') + '</svg>'; fx.fly(st, '', [50, py + 6], [inX - 4, inY - 5], { html: svg, size: 26, ms: 360, high: 10, spin: -58, then: function () { if (mine !== X.wave && X.won()) return; fx.boom(st, 'splash', inX - 6, inY + 2, { n: 10, size: 0.6, colors: [col(), P.light(col(), 0.5), '#ffffff'] }); fx.note(st, inX - 8, inY - 6, '+' + add, '#fff3b0'); run(X, 420, function (k) { gulp = Math.sin(k * PI * 2) * (1 - k); if (act || X.won()) return false; V.set(view()); }, function () { gulp = 0; }); } }); }
    };
    K.hot(X, 'mold', 51.5, F0.y - fullH / 2, Math.max(34, wide * u + 6), Math.max(30, fullH + 6), 'Pour the pan into the mold', pour, 10);
    // the empty pans stand on the left. Tap them to take the last pour back out
    K.hot(X, 'back', 8.5, 66, 14, 30, 'Take the last pour out again', function () { if (!d.list.length) { sound('no'); return; } stop(); d.n -= d.list.pop(); d.moved = d.n > 0; sound('tick'); }, 9);

    // ---- what happens when the mold comes off
    var stop = function () { if (act && !X.won()) { d.n = 0; d.list = []; d.moved = false; } act = null; };
    var show = function (kind) {
      var me = act = { kind: kind, t: 0 }, n = d.n, H = Math.min(n / r.B, r.tall * 1.5), said = 0; sound('toot');
      run(X, kind === 'win' ? 3000 : 2700, function (k) {
        if (act !== me) return false; me.t = k; V.set(view());
        var ms = k * (kind === 'win' ? 3000 : 2700);
        if (said < 1 && ms > 420) { said = 1; sound('chop'); fx.boom(st, 'bubble', 50, 70, { n: 10 }); if (kind === 'over') { var s, i, c = [col(), P.light(col(), 0.4), P.dark(col(), 0.1)]; fx.shake(st, 1.2); for (s = 0; s < 3; s++) fx.boom(st, 'splash', 40 + s * 12, F0.y - fullH + 2, { n: 26, size: 1.5, colors: c }); for (i = 0; i < 9; i++) fx.fly(st, '', [50, F0.y - fullH], [8 + (i * 37) % 84, 80 + (i % 3) * 3], { html: '<svg viewBox="0 0 10 10">' + P.cube(1, 4, 5, col()) + '</svg>', size: 6, ms: 620 + i * 60, high: 16 + (i % 4) * 5, spin: 200 }); } }
        if (said < 2 && ms > 1150) { said = 2; sound(kind === 'win' ? 'pop' : 'no'); if (kind === 'win') { fx.note(st, 50, 34, 'Boing!', '#ffe066'); fx.boom(st, 'spark', 50, F0.y - fullH, { n: 18 }); } if (kind === 'low') { fx.shake(st, 1); fx.boom(st, 'star', 85, 80, { n: 10, size: 0.8 }); fx.note(st, 84, 62, 'Bonk!', '#ffffff'); } }
        if (said < 3 && kind === 'win' && ms > 1900) { said = 3; sound('pop'); fx.note(st, 54, 32, 'BOING!', '#ffe066'); }
      }, function () { if (act === me) { me.t = 1; me.still = true; V.set(view()); } });
    };
    // a finished jelly can be poked: it wobbles and giggles
    st.el.addEventListener('click', function (e) { if (!X.won() || !act || !act.still || act.kind !== 'win') return; var b = st.el.getBoundingClientRect(), v = b.width / 100, x = (e.clientX - b.left) / v, y = (e.clientY - b.top) / v; if (x < F0.left - 3 || x > F0.left + wide * u + 3 || y < F0.y - fullH - 14 || y > F0.y + 2) return; sound('pop'); fx.note(st, x, y - 6, ['Hee hee!', 'Wobble!', 'That tickles!'][(pokes += 1) % 3], '#ffffff'); run(X, 900, function (k) { if (!act || act.kind !== 'win') return false; jig = 1 - k; V.set(view()); }); });
    var pokes = 0, pile = function () { return X.memo.shelf || (X.memo.shelf = []); };
    // the last round ends with every jelly of the day in a row, and Penguin bounces over all of them
    var parade = function () {
      var L = pile().slice(-6), m = L.length, at = function (i) { return m < 2 ? 50 : 11 + i * 78 / (m - 1); }, me = act = { kind: 'parade', t: 0 }, was = -1, small = L.map(function (o, i) { var g = fit(o.r, at(i), 80 / Math.max(3, m), 27); return { r: o.r, c: o.c, F: { u: g.u, x: g.x, y: 78 }, w: g.wide * g.u }; }), hits = small.map(function () { return -9; });
      fx.finale(X); X.go(null); run(X, 5200, function (k) {
        if (act !== me) return false; var pos = k < 0.98 ? k * (m * 2 - 2) : m * 2 - 2, i0 = Math.floor(pos), f = pos - i0, ix = function (j) { j = lim(j, 0, 2 * m - 2); return j < m ? j : 2 * m - 2 - j; }, a = ix(i0), b = ix(i0 + 1), s = D.oval(50, 79.6, 52, 4, 'rgba(90,40,30,.12)'), y = function (i) { return spotOf(small[i].r, small[i].F, small[i].r.tall, true); };
        if (i0 !== was) { was = i0; hits[a] = k; if (k > 0) { sound('pop'); fx.boom(st, 'bubble', y(a)[0], y(a)[1], { n: 5 }); } }
        small.forEach(function (o, i) { var e = (k - hits[i]) * 5.2, on = e >= 0 && e < 1.4; s += D.oval(at(i), 78.4, o.w * 0.6 + 1, 2, '#ffffff', 'stroke="#d9e2ee" stroke-width=".4"') + alive(o.r, Object.assign({}, o.F, on ? { q: 1 - 0.22 * Math.cos(e * 9) * Math.max(0, 1 - e / 1.4), bend: function (h) { return 0.9 * Math.sin(e * 16 - h * 0.6) * h / o.r.tall * (1 - e / 1.4); } } : {}), o.r.ans, o.c, 'happy'); });
        var p1 = y(a), p2 = y(b), hop1 = k < 1 ? Math.sin(f * PI) * 15 : 0; s += P.at(p1[0] + (p2[0] - p1[0]) * f, p1[1] + (p2[1] - p1[1]) * f - hop1 + 0.4, 0.95, penguin('happy', { up: hop1 > 2 ? 1 : 0 })); V.set(s);
      });
    };

    // ---- the picture
    var view = function () {
      if (X.step() < 2) return toy(); if (act && act.kind === 'parade') return '';
      var s = '', c = col(), gl = glass(), k = act ? act.t : 0, T = act ? k * (act.kind === 'win' ? 3000 : 2700) : 0, lift = act ? lim((T - 60) / 480, 0, 1) : 0, H = d.n / r.B, i, px0, home = [88.5, 83.5];
      s += D.oval(50, PLATE + 1.4, 34, 4.4, 'rgba(90,40,30,.14)') + D.oval(50, PLATE, 33, 4.6, '#ffffff', 'stroke="#cfdbe8" stroke-width=".6"') + D.oval(50, PLATE - 0.4, 28, 3.4, '#eef4fa');
      // the used pans, one on top of the other: every pour is one of them
      if (!act || act.kind !== 'win') { d.list.forEach(function (v, j) { var y = 80.6 - j * 3.9; s += D.rect(1.6, y - 3.2, 13, 3.5, '#a9bad0', 1.2, 'stroke="#6f84a0" stroke-width=".4"') + D.rect(2.4, y - 2.9, 11.4, 0.8, '#ffffff', 0.4, 'opacity=".6"') + K.txt(8.1, y - 0.1, v, 3.3, '#26364f'); if (j === d.list.length - 1 && !act) s += D.circ(2.9, y - 1.6, 2.2, '#ffffff', 'stroke="#6f84a0" stroke-width=".4"') + K.txt(2.9, y - 0.5, '↩', 3.2, '#26364f'); }); if (d.n) s += D.text(8.4, 80.6 - d.list.length * 3.9 - 1.6, (unit || '= ') + d.n, unit ? 4.2 : 5, '#26364f', 'middle', '#ffffff'); }
      if (!act) {
        var F = frame({ q: 1 + gulp * 0.05 }), j = jelly(c), lv = Math.min(d.n, r.ans);
        if (gl) { if (Q.cells) Q.cells.forEach(function (q) { var a = function (x, z) { return [F.x + (x + SK * z) * u, F.y - SK * z * u]; }; s += D.poly([a(q[0], q[1]), a(q[0] + 1, q[1]), a(q[0] + 1, q[1] + 1), a(q[0], q[1] + 1)], '#ffffff', 'fill-opacity=".5" stroke="#8fb0cc" stroke-width=".35"'); }); s += j.def + solid(r, F, lv, j.skin); if (d.n > r.ans) s += D.oval(51.5, F.y - fullH + 3, wide * u * 0.42, 5, c, 'opacity=".9"') + D.path('M' + (F0.left + 2) + ' ' + (F.y - r.tall * u) + 'q-1 9 1.500 9t1.500 -7z', c); }
        s += mold(r, F, gl, X.teach >= 1); s += tags(r, F0);
        if (gl && d.n) { if (d.n === r.ans) s += D.text(r.plan.cells ? F.x + (r.kind === 'area' ? 1.5 : Q.w / 2) * u : 51.5, F.y - r.tall * u / 2 + 2, 'Full!', 6.4, '#ffffff', 'middle', P.dark(c, 0.45)); else if (d.n < r.ans && H % 1 === 0) s += ''; }
        s += D.oval(home[0], home[1] + 0.2, 6.4, 1.3, 'rgba(90,40,30,.18)') + P.at(home[0], home[1], 1.2, penguin(gulp > 0.2 ? 'wow' : d.n ? 'happy' : 'calm', { up: gulp > 0.2 ? 0.6 : 0 }));
        return s;
      }
      // the mold goes up; what is under it stands there and wobbles
      var e = lim((T - 300) / 1100, 0, 1), shown = act.kind === 'over' ? r.ans : d.n, top, y, x, up = 0, sq = 1, mood = act.kind === 'win' ? 'happy' : act.kind === 'low' ? 'wow' : 'wow', b1 = 0, o = {}, pm = 'happy', t1;
      if (act.kind === 'win') { t1 = T - 1150; if (t1 > 0) { b1 = t1 < 750 ? t1 / 750 : t1 < 1350 ? (t1 - 750) / 600 : lim((t1 - 1350) / 420, 0, 1); up = Math.sin(b1 * PI) * (t1 < 750 ? 10 : t1 < 1350 ? 7 : 3); sq = 1 - 0.17 * Math.max(0, Math.cos(b1 * PI * 2)) * lim(1.6 - t1 / 1300, 0, 1); } }
      var FF = frame({ q: sq, bend: function (h) { var A = act.kind === 'win' && T > 1150 ? lim(1 - (T - 1150) / 1800, 0, 1) * 2 : 1 - e; return 2.1 * A * Math.sin(T / 62 - h * 0.55) * Math.pow(h / r.tall, 1.3) + jig * 2 * Math.sin(jig * 20 - h * 0.6) * h / r.tall; } });
      if (act.kind === 'low') s += solid(r, frame({}), r.ans, { f: '#ffffff', r: '#ffffff', t: '#ffffff', side: '#ffffff', line: '#5b7fa6', op: 0.16, lw: 0.4, lo: 0.7, cuts: false });
      s += alive(r, FF, shown, c, mood, act.kind === 'over');
      if (act.kind === 'over' && T > 420) s += over(c, lim((T - 420) / 500, 0, 1));
      if (lift < 1) s += P.at(0, -lift * lift * 62, 1, mold(r, frame({}), gl, X.teach >= 1), 'opacity="' + n2(1 - lift * lift) + '"');
      s += tagsLater(T);
      // Penguin
      top = spotOf(r, FF, Math.min(d.n, r.ans) / r.B, true);
      if (act.kind === 'win') { var j0 = lim((T - 480) / 670, 0, 1); x = home[0] + (top[0] - home[0]) * j0; y = home[1] + (top[1] + 0.8 - home[1]) * j0 - Math.sin(j0 * PI) * 13 - up; if (T >= 1150) { x = top[0]; y = top[1] + 0.8 - up; } o = { up: up > 1 || (j0 > 0 && j0 < 1) ? 1 : 0.25 }; pm = 'happy'; }
      else if (act.kind === 'low') { var j1 = lim((T - 520) / 620, 0, 1); x = home[0] - Math.sin(j1 * PI) * 16; y = home[1] - Math.sin(j1 * PI) * 30; o = { up: j1 > 0 && j1 < 1 ? 1 : 0 }; pm = j1 < 1 ? 'happy' : 'ouch'; if (j1 >= 1) return s + D.oval(home[0], home[1] + 0.4, 8, 1.4, 'rgba(90,40,30,.2)') + '<g transform="translate(' + (home[0] + 8) + ' ' + (home[1] - 3.4) + ') rotate(-90) scale(1.2)">' + penguin('ouch', { up: 0.7 }) + '</g>' + D.pic('⭐', home[0] - 8, home[1] - 10, 4.4) + D.pic('⭐', home[0] - 2, home[1] - 13, 3.4); }
      else { x = home[0]; y = home[1]; pm = T > 1000 ? 'wow' : 'calm'; o = { jelly: T > 1000 }; }
      if (act.kind !== 'win' || T < 480) s += D.oval(home[0], home[1] + 0.2, 6.4, 1.3, 'rgba(90,40,30,.18)'); s += P.at(x, y, act.kind === 'win' ? 1.2 - 0.15 * lim((T - 480) / 600, 0, 1) : 1.2, penguin(pm, o) + (act.kind === 'over' && T > 1000 ? blob(c) : ''));
      return s;
    };
    // too much: a cap of jelly on top that runs down the front in drops, and a puddle on the plate
    var over = function (c, k) {
      var mid = 51.5, half = wide * u / 2 + 1.4, a = mid - half, b = mid + half, yF = F0.y - r.tall * u + (r.kind === 'cyl' ? 1 : 1.6), yB = F0.y - r.tall * u - SK * Q.d * u, big = lim((d.n - r.ans) / 6, 2.5, 9), m = 7, w = 2 * half / m, i, L = [5, 10, 4, 8, 3.5, 9, 5], cap = Math.min(1, r.tall * u * 0.5 / 10) * k, s = '';
      s = 'M' + n2(a) + ' ' + n2(yF) + 'C' + n2(a - 1) + ' ' + n2(yB - big * k) + ' ' + n2(mid - half * 0.6) + ' ' + n2(yB - big * 1.5 * k) + ' ' + n2(mid) + ' ' + n2(yB - big * 1.5 * k) + 'S' + n2(b + 1) + ' ' + n2(yB - big * k) + ' ' + n2(b) + ' ' + n2(yF); for (i = 0; i < m; i++) { var x = b - i * w, l = L[i] * cap; s += 'c' + n2(-w * 0.05) + ' ' + n2(l * 1.3) + ' ' + n2(-w * 0.95) + ' ' + n2(l * 1.3) + ' ' + n2(-w) + ' 0'; }
      return D.oval(50, PLATE + 1.4, 34 + big * k, 5 * k, c, 'opacity=".5"') + D.path(s + 'z', c, 'opacity=".94"') + D.path('M' + n2(mid - half * 0.6) + ' ' + n2(yB - big * 0.7 * k) + 'q' + n2(half * 0.3) + ' ' + n2(-big * 0.5) + ' ' + n2(half * 0.7) + ' ' + n2(-big * 0.45), 'none', 'stroke="#ffffff" stroke-width="1.2" opacity=".7"');
    };
    // after a miss the empty part is measured, to scale
    var tagsLater = function (T) { if (act.kind !== 'low' || T < 1200) return ''; var h1 = F0.y - d.n / r.B * u, h2 = F0.y - r.tall * u, x = F0.left - 2.4; return D.line(x, h1, x, h2, '#c92a4f', 0.7) + D.line(x - 1.2, h1, x + 1.2, h1, '#c92a4f', 0.7) + D.line(x - 1.2, h2, x + 1.2, h2, '#c92a4f', 0.7) + D.text(x - 2, (h1 + h2) / 2 + 1.4, 'empty', 4, '#c92a4f', 'end', '#ffffff'); };
    var pan = function () {
      var g = P.grad(['#c3d0e0', '#93a7c0']), s = g.def, i, w = cw * COL, h = ch * rows, c = col(), lt = P.light(c, 0.45), dk = P.dark(c, 0.2), pi = r.kind === 'cyl', b = P.grad([lt, c, dk]);
      s += D.rect(px - 2.2, py - 1.2, w + 4.4, h + 4.4, 'rgba(90,40,30,.16)', 3.6) + D.rect(px - 2.2, py - 2.2, w + 4.4, h + 4.4, g.url, 3.6, 'stroke="#6f84a0" stroke-width=".5"') + D.rect(px - 0.6, py - 0.6, w + 1.2, h + 1.2, '#7288a5', 2) + b.def;
      for (i = 1; i <= r.pan; i++) { var q = cell(i), x = q[0] - cw / 2, y = q[1] - ch / 2, on = i <= d.p, pop = on && i > fresh && !fx.calm ? 'class="k-pop" style="animation-delay:' + n2(Math.min(0.3, (i - fresh) * 0.02)) + 's"' : '';
        if (!on) s += D.rect(x + 0.5, y + 0.5, cw - 1, ch - 1, '#8a9fba', 1.2);
        else if (pi) s += '<g ' + pop + '>' + D.oval(q[0], q[1], cw * 0.42, ch * 0.44, b.url) + D.oval(q[0] - 1.4, q[1] - ch * 0.2, 1.1, 0.5, '#ffffff', 'opacity=".7"') + K.txt(q[0], q[1] + 1.4, 'π', 4, '#ffffff') + '</g>';
        else s += '<g ' + pop + '>' + D.rect(x + 0.4, y + 0.4, cw - 0.8, ch - 0.8, dk, 1.6) + D.rect(x + 0.4, y + 0.4, cw - 0.8, ch - 2.2, b.url, 1.6) + D.rect(x + 1.5, y + 1.3, cw - 3, 1.1, '#ffffff', 0.5, 'opacity=".65"') + '</g>'; }
      s += P.plank(50, py - 5.6, 46, 6.4, d.p ? 'one pour: ' + unit + d.p : 'one layer = ' + unit + '?', 4.2); return s;
    };

    return {
      picked: function () { V.set(view()); },
      begin: function () { if (tray) tray.style.pointerEvents = 'auto'; V.set(view()); },
      draw: function () { X.go(X.started() && !(X.won() && X.demo) && !(act && act.kind === 'parade') ? [86, 40, 25, 11] : null, 'Lift it!'); if (act && !act.still && act.kind === 'parade') return; if (!act || act.still || act.t === 0) V.set(view()); Pn.set(pan()); },
      point: function () { if (act || !(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; if (d.n >= r.ans) return d.n > r.ans ? [13, 70] : null; if (d.p !== r.B) return cell(r.B); return [53.5, F0.y - r.tall * u / 2]; },
      miss: function () { var low = d.n < r.ans; show(low ? 'low' : 'over'); X.say(low ? 'Too low! Only ' + unit + d.n + '. The top is empty.' : 'Too much! ' + unit + (d.n - r.ans) + ' came out the top.'); X.later(5200, function () { stop(); X.say(X.askFor()); }); },
      win: function () { d.p = d.p || 0; if (!X.demo) pile().push({ r: r, c: col() }); show('win'); X.say('Boing! ' + (r.kind === 'cyl' ? 'π × ' + r.ans : r.ans + ' cubes') + ', full to the top!'); if (!X.demo && X.index === X.total - 1) X.sk.after(3100, parade); }
    };
  }
})();
