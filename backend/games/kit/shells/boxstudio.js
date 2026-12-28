/* Sidekick game shell: boxstudio. Box Studio, a packaging workshop that ships very odd things (grades 6 and 7). It sits on core.js, look.js, pieces.js.
   Everything is real geometry: a small camera turns 3D points into the picture, so nets fold, cubes stack and prisms print to scale.
   The game key `bench` picks what the hands do:
     bench: "fold"    A flat net on the cutting mat. Drag the loose pieces onto matching edges, then fold it. It closes or it does not.
                      { solid: "box", u: 11, o: [34, 86], fixed: [[1, 0, 1, 1], ...], loose: [{ s: [1, 1], home: [82, 84] }], solve: [[0, 2.5, 1.5]], trap: [[0, 1.5, 4.5]] }
                      u: one unit in the picture, o: where net point (0, 0) is, fixed: [x, y, w, h] or a list of corners. loose: s: [w, h] or tri: [base, height];
                      at: [x, y] if it starts on the net. solve and trap: [piece, x, y] with the middle of the piece in net units. solid: box, pyramid or wedge
     bench: "pack"    Fill a box with little cubes. { box: [2.5, 1, 1], sizes: [1, 0.5], s: 0.5, trap: [1, 2, 1, 1] }   trap: cube size and how many each way
     bench: "foam"    Pump foam into a box until it is exactly full. { box: [2.5, 4, 0.5], trap: 4.25, cap: 12 }        in cubic units, steps of 1/4
     bench: "print"   Turn the shape until the right face is down, then print it layer by layer. { base: "tri", len: 10, trap: [0, 4] }   trap: which face is down, layers
                      vol: 60 asks for a volume instead of showing the length. bases: tri L trap house hex slant
   Round keys: the ones above; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  bench, title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), cargo (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, nice = K.nice;
  var RED = '#e4472b', TEAL = '#0f8b8d', KRAFT = '#e2b27a', MAT = '#17695f', PAPER = '#fffaf0', SKINS = ['#e4572e', '#0f8b8d', '#e09f1f', '#5b5bd6', '#2b9348', '#c2387a'];

  var T = K.look('boxstudio', { sound: 'wood|0', fx: 'thud', host: '📦', sleek: { bg: ['#f7ecd9', '#e8cd9f'], acc: RED, acc2: TEAL, light: true, pattern: 'none', crew: { style: 'bun', gear: 'glasses', skin: '#e2ab82', hair: '#3b2419', top: TEAL } }, art: function (p) {
    // a bright workshop: peg board, a shelf of finished parcels, a wooden bench with a green cutting mat
    var s = '', y = p.top, H = p.T, i, j, w = P.grad(['#fbf3e4', '#f1dfc0']), b = P.grad(['#d9a468', '#b67d42']), m = P.grad(['#1c786c', '#125a51']);
    s += w.def + b.def + m.def + '<rect width="100" height="' + H + '" fill="' + w.url + '"/>';
    for (i = 0; i < 25; i++) for (j = 0; j < 10; j++) s += D.circ(2 + i * 4, y - 14 + j * 4, 0.42, '#d9c196');
    s += D.rect(2, y - 1, 70, 2, '#a8713c', 0.6) + D.rect(2, y + 1, 70, 0.7, '#7a4d24', 0.3);
    [[8, 9, 8, '#e2b27a'], [18, 11, 12, '#d79a5b'], [30, 8, 7, '#f0c793'], [39, 10, 10, '#cf8f50']].forEach(function (q) { s += P.crate(q[0], y - 1, q[1], q[2], q[3]); });
    s += p.pic('🌵', 50, y - 5.6, 8.6) + p.pic('✂️', 60, y - 5.2, 8) + p.pic('📏', 83, y - 8, 11);
    s += D.rect(0, y + 24, 100, H, b.url); for (i = 0; i < 7; i++) s += D.path('M0 ' + (y + 30 + i * 14) + 'q30 ' + (i % 2 ? 2 : -2) + ' 60 0t40 0', 'none', 'stroke="#8d5a2b" stroke-width=".4" opacity=".4"');
    s += D.rect(2, y + 25.4, 96, 73.4, 'rgba(60,30,8,.28)', 3) + D.rect(2, y + 24.6, 96, 73.4, m.url, 3, 'stroke="#0d443d" stroke-width=".6"');
    for (i = 1; i < 16; i++) s += D.line(2 + i * 6, y + 25, 2 + i * 6, y + 97.6, 'rgba(255,255,255,' + (i % 4 ? '.09' : '.2') + ')', 0.25); for (i = 1; i < 12; i++) s += D.line(2.4, y + 24.6 + i * 6, 97.6, y + 24.6 + i * 6, 'rgba(255,255,255,' + (i % 4 ? '.09' : '.2') + ')', 0.25);
    return s;
  } });

  /* ---------------------------------------------------------------- a small camera. a: turn, e: how high the eye is (90 looks straight down), both in degrees */
  function cam(a, e, s, cx, cy) { a *= Math.PI / 180; e *= Math.PI / 180; var ca = Math.cos(a), sa = Math.sin(a), ce = Math.cos(e), se = Math.sin(e), f = function (p) { var d = p[0] * sa + p[1] * ca; return [cx + (p[0] * ca - p[1] * sa) * s, cy - (p[2] * ce + d * se) * s, d * ce - p[2] * se]; }; f.s = s; return f; }
  // the biggest camera that shows all the points inside the frame x0, y0, x1, y1
  function fit(a, e, pts, x0, y0, x1, y1, most) { var c = cam(a, e, 1, 0, 0), q = pts.map(c), xs = q.map(function (p) { return p[0]; }), ys = q.map(function (p) { return p[1]; }), lx = Math.min.apply(null, xs), hx = Math.max.apply(null, xs), ly = Math.min.apply(null, ys), hy = Math.max.apply(null, ys), s = Math.min((x1 - x0) / (hx - lx), (y1 - y0) / (hy - ly), most || 99); return cam(a, e, s, (x0 + x1) / 2 - (lx + hx) / 2 * s, (y0 + y1) / 2 - (ly + hy) / 2 * s); }
  var sub = function (a, b) { return [a[0] - b[0], a[1] - b[1], (a[2] || 0) - (b[2] || 0)]; }, cross = function (a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; };
  function light(pts, c) { var n = cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])), l = Math.hypot(n[0], n[1], n[2]) || 1, k = Math.abs(n[0] * 0.32 + n[1] * 0.5 - n[2] * 0.95) / l; return k > 0.7 ? P.light(c, (k - 0.7) * 0.7) : P.mix(c, '#2a1206', (0.7 - k) * 0.62); }
  var P2 = function (C, pts) { return pts.map(function (p) { var q = C(p); return [q[0], q[1]]; }); };
  // faces: [{ p: 3D corners, c: color, more }] painted from the far one to the near one
  function paint(C, faces) { return faces.map(function (f) { var d = 0; f.p.forEach(function (p) { d += C(p)[2]; }); return { f: f, d: d / f.p.length + (f.up || 0) }; }).sort(function (a, b) { return b.d - a.d; }).map(function (q) { return D.poly(P2(C, q.f.p), q.f.flat ? q.f.c : light(q.f.p, q.f.c), q.f.more || 'stroke="rgba(60,28,8,.45)" stroke-width=".35"'); }).join(''); }
  function seg3(C, a, b, c, w, more) { var p = C(a), q = C(b); return D.line(p[0], p[1], q[0], q[1], c, w, more); }
  var corners = function (l, w, h) { return [[0, 0, 0], [l, 0, 0], [l, w, 0], [0, w, 0], [0, 0, h], [l, 0, h], [l, w, h], [0, w, h]]; };
  // an open glass box: the far walls first, the near edges later. ticks: lines at every whole unit
  function glass(C, l, w, h, near) {
    var s = '', i, k = corners(l, w, h), e = 'rgba(255,255,255,.95)', t = 'rgba(255,255,255,.4)';
    if (!near) { s += D.poly(P2(C, [k[0], k[1], k[2], k[3]]), 'rgba(255,255,255,.2)') + D.poly(P2(C, [k[3], k[2], k[6], k[7]]), 'rgba(255,255,255,.12)') + D.poly(P2(C, [k[0], k[3], k[7], k[4]]), 'rgba(255,255,255,.08)'); for (i = 1; i < l; i++) s += seg3(C, [i, 0, 0], [i, w, 0], t, 0.35) + seg3(C, [i, w, 0], [i, w, h], t, 0.35); for (i = 1; i < w; i++) s += seg3(C, [0, i, 0], [l, i, 0], t, 0.35) + seg3(C, [0, i, 0], [0, i, h], t, 0.35); for (i = 1; i < h; i++) s += seg3(C, [0, w, i], [l, w, i], t, 0.35) + seg3(C, [0, 0, i], [0, w, i], t, 0.35); [[3, 0], [3, 2], [3, 7]].forEach(function (q) { s += seg3(C, k[q[0]], k[q[1]], e, 0.4, 'opacity=".55"'); }); }
    else [[0, 1], [1, 2], [0, 4], [1, 5], [2, 6], [4, 5], [5, 6], [6, 7], [7, 4]].forEach(function (q) { s += seg3(C, k[q[0]], k[q[1]], e, 0.7); });
    return s;
  }
  var FR = { 0.25: '¼', 0.5: '½', 0.75: '¾', 0.333333: '⅓', 0.666667: '⅔', 0.166667: '⅙' }, num = function (v) { var w = Math.floor(v + 1e-6), f = nice(v - w); return f < 1e-4 ? String(w) : (w || '') + (FR[f] || String(f).slice(1)); };
  function tween(X, ms, step, end) { if (fx.calm) { step(1); if (end) end(); return; } var w = X.wave, t0 = Date.now(); (function go() { if (X.wave !== w) return; var k = Math.min(1, (Date.now() - t0) / ms); step(k); if (k < 1) X.sk.after(30, go); else if (end) end(); })(); }
  var ease = function (k) { return k < 0.5 ? 2 * k * k : 1 - Math.pow(2 - 2 * k, 2) / 2; }, tag = function (x, y, t, size, c, bg) { var w = String(t).length * size * 0.62 + 3.4; return D.rect(x - w / 2, y - size * 0.95, w, size * 1.7, bg || PAPER, 1.4, 'stroke="' + (c || TEAL) + '" stroke-width=".5"') + K.txt(x, y + size * 0.26, t, size, c || TEAL); };

  /* ---------------------------------------------------------------- nets. A face is a list of flat corners */
  var rect = function (x, y, w, h) { return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; }, area = function (p) { var a = 0, i, q; for (i = 0; i < p.length; i++) { q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return a / 2; }, mid = function (p) { var x = 0, y = 0; p.forEach(function (q) { x += q[0]; y += q[1]; }); return [x / p.length, y / p.length]; };
  var ccw = function (p) { return area(p) < 0 ? p.slice().reverse() : p; }, edges = function (p) { return p.map(function (a, i) { return [a, p[(i + 1) % p.length]]; }); }, len = function (e) { return Math.hypot(e[1][0] - e[0][0], e[1][1] - e[0][1]); };
  var out = function (e) { var l = len(e); return [(e[1][1] - e[0][1]) / l, -(e[1][0] - e[0][0]) / l]; };   // outward, for a face that runs counterclockwise
  function meet(e, g) { var l = len(e), u = [(e[1][0] - e[0][0]) / l, (e[1][1] - e[0][1]) / l], n = out(e), h = function (p) { return Math.abs((p[0] - e[0][0]) * n[0] + (p[1] - e[0][1]) * n[1]); }, t = function (p) { return (p[0] - e[0][0]) * u[0] + (p[1] - e[0][1]) * u[1]; }; if (h(g[0]) > 0.01 || h(g[1]) > 0.01) return 0; var a = t(g[0]), b = t(g[1]); return Math.max(0, Math.min(l, Math.max(a, b)) - Math.max(0, Math.min(a, b))); }
  function inside(p, q) { return edges(q).every(function (e) { var n = out(e); return (p[0] - e[0][0]) * n[0] + (p[1] - e[0][1]) * n[1] < -0.02; }); }
  function clash(a, b) { var f = function (p, q) { var m = mid(p); return [m].concat(p.map(function (c) { return [c[0] + (m[0] - c[0]) * 0.1, c[1] + (m[1] - c[1]) * 0.1]; })).some(function (c) { return inside(c, q); }); }; return f(a, b) || f(b, a); }
  // how far a flap turns: a box a quarter turn, a pyramid until the tips meet, a wedge a third of a turn between its long faces
  function bend(r, a, b) { return r.solid === 'pyramid' ? Math.acos(-r.base / 2 / r.slant) : r.solid === 'wedge' && a.length === 4 && b.length === 4 && Math.abs(len(edges(a)[0]) - len(edges(a)[1])) > 0.01 && Math.abs(len(edges(b)[0]) - len(edges(b)[1])) > 0.01 ? Math.PI * 2 / 3 : Math.PI / 2; }
  // folds the net by k (0 flat, 1 all the way) and returns the corners of every face in space. A face that touches nothing stays on the mat
  function fold(r, faces, k) {
    var done = [function (p) { return p; }], order = [0], seen = { 0: 1 }, i;
    while (order.length) { var a = order.shift(), hit = function (b) { var best = null; edges(faces[a]).forEach(function (e) { edges(faces[b]).forEach(function (g) { var m = meet(e, g); if (m > 0.01 && (!best || m > best.m)) best = { m: m, e: e }; }); }); return best; }; for (i = 1; i < faces.length; i++) if (!seen[i]) { var h = hit(i); if (h) { seen[i] = 1; order.push(i); done[i] = (function (e, up, th) { var l = len(e), u = [(e[1][0] - e[0][0]) / l, (e[1][1] - e[0][1]) / l], n = out(e), c = Math.cos(th), s = Math.sin(th); return function (p) { var t = (p[0] - e[0][0]) * u[0] + (p[1] - e[0][1]) * u[1], q = (p[0] - e[0][0]) * n[0] + (p[1] - e[0][1]) * n[1], z = p[2] || 0, d = q * c - z * s; return up([e[0][0] + u[0] * t + n[0] * d, e[0][1] + u[1] * t + n[1] * d, q * s + z * c]); }; })(h.e, done[a], bend(r, faces[a], faces[i]) * k); } } }
    return faces.map(function (f, j) { return done[j] ? f.map(function (p) { return done[j]([p[0], p[1], 0]); }) : null; });
  }
  // a folded net is a solid when every edge is shared by exactly two faces
  function closed(r, faces) { var n = {}, f3 = fold(r, faces, 1), key = function (p) { return p.map(function (v) { return Math.round(v * 46.7 + 0.137) || 0; }).join(); }; if (f3.some(function (f) { return !f; })) return false; f3.forEach(function (f) { f.forEach(function (p, i) { var q = [key(p), key(f[(i + 1) % f.length])].sort().join('|'); n[q] = (n[q] || 0) + 1; }); }); return Object.keys(n).every(function (q) { return n[q] === 2; }); }
  var all = function (r, d) { return r.fixed.concat(d.at.filter(Boolean)); };
  function shape(L) { return L.tri ? [[-L.tri[0] / 2, -L.tri[1] / 3], [L.tri[0] / 2, -L.tri[1] / 3], [0, L.tri[1] * 2 / 3]] : rect(-L.s[0] / 2, -L.s[1] / 2, L.s[0], L.s[1]); }
  // every place where piece i can hang: on a free edge of the same length, without lying on another piece
  function spots(r, d, i) {
    var L = r.loose[i], base = r.fixed.concat(d.at.filter(function (f, j) { return f && j !== i; })), got = [], ways = L.tri ? [[L.tri[0], L.tri[1]]] : L.s[0] === L.s[1] ? [[L.s[0], L.s[1]]] : [[L.s[0], L.s[1]], [L.s[1], L.s[0]]];
    base.forEach(function (f, a) { edges(f).forEach(function (e) { if (base.some(function (g, b) { return b !== a && edges(g).some(function (z) { return meet(e, z) > 0.01; }); })) return; ways.forEach(function (w) { if (Math.abs(len(e) - w[0]) > 0.01) return; var n = out(e), t = [n[0] * w[1], n[1] * w[1]], q = ccw(L.tri ? [e[0], e[1], [(e[0][0] + e[1][0]) / 2 + t[0], (e[0][1] + e[1][1]) / 2 + t[1]]] : [e[0], e[1], [e[1][0] + t[0], e[1][1] + t[1]], [e[0][0] + t[0], e[0][1] + t[1]]]); if (!base.some(function (g) { return clash(q, g); })) got.push(q); }); }); });
    return got;
  }
  var near = function (m, x, y) { return Math.hypot(m[0] - x, m[1] - y); }, placed = function (d, list) { return d.at.every(function (f, i) { var w = list.filter(function (q) { return q[0] === i; })[0]; return w ? !!f && near(mid(f), w[1], w[2]) < 0.12 : !f; }); };

  var BENCH = {};
  /* ================================================================ bench 1: fold */
  BENCH.fold = {
    read: function (o, nm) {
      if (!/^(box|pyramid|wedge)$/.test(o.solid) || !Array.isArray(o.fixed) || !Array.isArray(o.loose) || !Array.isArray(o.solve) || !Array.isArray(o.trap)) fail('boxstudio', nm + ' needs solid, fixed, loose, solve and trap');
      var r = { solid: o.solid, u: o.u || 11, o: o.o || [30, 86], fixed: o.fixed.map(function (f) { return ccw(typeof f[0] === 'number' ? rect(f[0], f[1], f[2], f[3]) : f); }), loose: o.loose, solve: o.solve, trap: o.trap, base: o.base || 2, slant: o.slant || 1.7, all: !!o.all }, d = { at: o.loose.map(function (L) { return L.at ? rect(L.at[0] - L.s[0] / 2, L.at[1] - L.s[1] / 2, L.s[0], L.s[1]) : null; }) }, from = d.at.slice();
      r.from = from; var put = function (list) { var q = { at: from.slice() }; list.forEach(function (m) { var c = spots(r, q, m[0]).filter(function (f) { return near(mid(f), m[1], m[2]) < 0.12; })[0]; if (!c) fail('boxstudio', nm + ': piece ' + m[0] + ' has no edge to hang on at ' + m[1] + ', ' + m[2]); q.at[m[0]] = c; }); return q; };
      var a = put(o.solve), b = put(o.trap); if (!closed(r, all(r, a))) fail('boxstudio', nm + ': solve does not fold into a closed shape'); if (closed(r, all(r, b))) fail('boxstudio', nm + ': trap closes, so it is not a slip'); r.trapAt = b.at.map(function (f) { return f && mid(f); }); return r;
    },
    data: function (r) { return { at: r.from.slice() }; },
    say: function () { return 'Drag a loose piece to an edge of the net. Then fold it up.'; },
    ask: function () { return 'Finish the net so it folds shut.'; },
    action: 'Fold it',
    how: function () { return ['The pale piece is loose. Hang it on an edge of the net.', { at: 1, say: 'Then it all folds up, and every side has to close.' }]; },
    lesson: function (r) { return r.solid === 'pyramid' ? ['The square floor has 4 edges.', 'So it needs 4 triangles, one hanging on each edge.', { at: 2, say: 'They all lean in and meet at one tip.' }] : r.solid === 'wedge' ? ['A triangular prism has 3 rectangles and 2 triangles.', { at: 1, say: 'The rectangles wrap around it, and a triangle closes each end.' }] : ['Pick a floor. Every other piece folds up from it.', { at: 1, say: 'A box has 6 sides, and each piece needs a side of its own.' }]; },
    win: function (r) { return r.solid === 'pyramid' ? 'One square floor and 4 triangles meet at the tip.' : r.solid === 'wedge' ? '3 rectangles and 2 triangles. That is 5 faces, all closed.' : '6 faces, and each one lands on its own side.'; },
    why: function (r) { return r.solid === 'box' ? 'Six pieces are not enough. Each one has to land on its own side.' : 'Count the faces of the solid. Each flap has to match its edge and its side.'; },
    steps: function (r, slip) { return (slip ? r.trap : r.solve).map(function (m) { return { drag: 'pc' + m[0], toXY: [r.o[0] + m[1] * r.u, r.o[1] - m[2] * r.u] }; }); },
    check: function (r, d) { return closed(r, all(r, d)); },
    trap: function (r, d) { return d.at.every(function (f, i) { var m = r.trapAt[i]; return m ? !!f && near(mid(f), m[0], m[1]) < 0.12 : !f; }); },
    scene: function (X, M, V) {
      var r = X.r, d = X.d, st = X.stage, k = 0, bad = [], pcs = [], skin = SKINS[X.index % SKINS.length], grow = null, yaw = 0, yaw0 = 0, full = X.teach >= 1, home = function (f) { return mid(f); };
      var sx = function (x) { return r.o[0] + x * r.u; }, sy = function (y) { return r.o[1] - y * r.u; };
      var zone = st.zone({ id: 'mat', x: 2, y: 25, w: 96, h: 73, look: 'ghost', layout: 'free', label: 'The cutting mat', showLabel: false, onDrop: function (sp) { if (X.won()) return; drop(+sp.id.slice(2), sp.x, sp.y); } });
      var face = function (i) { var f = d.at[i] || shape(r.loose[i]), xs = f.map(function (p) { return p[0]; }), ys = f.map(function (p) { return p[1]; }), x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys), w = Math.max(9.8, (x1 - x0) * r.u), h = Math.max(9.8, (y1 - y0) * r.u), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; return { f: f, w: w, h: h, x: d.at[i] ? sx(cx) : r.loose[i].home[0], y: d.at[i] ? sy(cy) : r.loose[i].home[1], svg: '<svg viewBox="' + [-w / 2 - 0.6, -h / 2 - 0.6, w + 1.2, h + 1.2].join(' ') + '" style="width:100%;height:100%;display:block;overflow:visible">' + D.poly(f.map(function (p) { return [(p[0] - cx) * r.u + 0.5, -(p[1] - cy) * r.u + 0.9]; }), 'rgba(0,0,0,.28)') + D.poly(f.map(function (p) { return [(p[0] - cx) * r.u, -(p[1] - cy) * r.u]; }), d.at[i] ? '#f0c793' : '#ffe0b0', 'stroke="' + (d.at[i] ? '#9a6231' : '#ffffff') + '" stroke-width=".6"' + (d.at[i] ? ' stroke-dasharray="1.600 1"' : '')) + '</svg>' }; };
      var drop = function (i, x, y) { var nx = (x - r.o[0]) / r.u, ny = (r.o[1] - y) / r.u, best = null, bd = 99; spots(r, d, i).forEach(function (f) { var q = near(mid(f), nx, ny); if (q < bd) { bd = q; best = f; } }); X.wave += 1; k = 0; bad = []; grow = null; if (best && bd < 1.5 + 6 / r.u) { d.at[i] = best; d.moved = true; sound('pop'); fx.boom(st, 'dust', x, y, { n: 8, colors: ['#ffe0b0', '#ffffff'] }); X.say(X.askFor()); } else { d.at[i] = null; sound('no'); X.say(best ? 'Bring it right up to an edge.' : 'No free edge fits that piece.'); } d.moved = d.moved || d.at.some(function (f, j) { return !!f !== !!r.from[j]; }); X.draw(); };
      r.loose.forEach(function (L, i) { var q = face(i); pcs.push(X.g(st.sprite({ id: 'pc' + i, html: q.svg, w: q.w, h: q.h, x: q.x, y: q.y, z: 12, drag: true, zone: 'mat', label: 'Loose piece ' + (i + 1) }))); });
      K.touch(st, { x: 10, y: 100, w: 80, h: 13, z: 8, dir: 'h', on: function () { return X.started() && !X.won() && !X.busy; }, at: function () { return [18 + k * 64, 106.5]; }, value: function () { return Math.round(k * 20); }, want: function (px) { return Math.max(0, Math.min(full || X.help ? 20 : 10, Math.round((px - 18) / 64 * 20))); }, set: function (v) { X.wave += 1; k = v / 20; bad = []; if (v % 3 === 0) sound('tick'); X.draw(); } });
      K.touch(st, { x: 4, y: 34, w: 92, h: 56, z: 16, relative: true, on: function () { return X.started() && !X.won() && k > 0.02; }, start: function (p) { yaw0 = yaw + p[0] * 2.4; }, value: function () { return NaN; }, want: function (px) { yaw = yaw0 - px * 2.4; X.draw(); return null; } });
      var spin = function (to, ms, end) { var a = k; tween(X, ms, function (q) { k = a + (to - a) * ease(q); X.draw(); }, end); };
      // which faces land on the same side
      var twice = function () { var f3 = fold(r, all(r, d), 1), c = f3.map(function (f) { if (!f) return null; var m = [0, 0, 0]; f.forEach(function (p) { m[0] += p[0]; m[1] += p[1]; m[2] += p[2]; }); return m.map(function (v) { return v / f.length; }); }), o = []; c.forEach(function (a, i) { c.forEach(function (b, j) { if (i < j && a && b && Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 0.2) o.push(i, j); }); }); return o; };
      return {
        nudge: function (dx) { yaw -= dx * 2.4; X.draw(); }, round: true,
        idle: function () { zone.el.style.pointerEvents = 'none'; }, begin: function () { zone.el.style.pointerEvents = ''; },
        draw: function () {
          var s = '', faces = all(r, d), flat = k < 0.01, won = X.won(), f3 = fold(r, faces, k), i;
          pcs.forEach(function (sp, j) { var q = face(j); if (flat) { sp.set({ html: q.svg, w: q.w, h: q.h }); sp.moveTo(q.x, q.y); sp.setHome(q.x, q.y); sp.show(); } else sp.hide(); });
          if (grow === null) { var f1 = fold(r, faces, 1), all1 = []; f1.forEach(function (f) { if (f) all1 = all1.concat(f); }); grow = Math.min(2.2, fit(-34, 32, all1, 24, 34, 76, 86).s / r.u); }
          var u2 = r.u * (1 + (grow - 1) * k), C = cam((yaw - 34) * k, 90 - 58 * k, u2, 0, 0), pts = []; f3.forEach(function (f) { if (f) f.forEach(function (p) { pts.push(C(p)); }); }); var bx = pts.map(function (p) { return p[0]; }), by = pts.map(function (p) { return p[1]; }), mx = (Math.min.apply(null, bx) + Math.max.apply(null, bx)) / 2, my = (Math.min.apply(null, by) + Math.max.apply(null, by)) / 2;
          var C2 = cam((yaw - 34) * k, 90 - 58 * k, u2, r.o[0] + (50 - mx - r.o[0]) * k, r.o[1] + (61 - my - r.o[1]) * k), root = mid(r.fixed[0]), item = C2([root[0], root[1], 0.02]);
          if (!flat) s += D.oval(50, 61 + (Math.max.apply(null, by) - Math.min.apply(null, by)) / 2, 22, 3.4, 'rgba(0,30,26,' + (0.35 * k).toFixed(2) + ')');
          var list = f3.map(function (f, j) { if (!f) return null; var q = P2(C2, f), up = area(q.map(function (p) { return [p[0], -p[1]]; })) > 0, hot = bad.indexOf(j) >= 0; return { p: f, c: hot ? '#ff5a3c' : up ? '#f0c793' : skin, up: j === 0 && k > 0.05 ? 50 : 0, more: 'stroke="' + (up ? '#9a6231' : P.dark(skin, 0.35)) + '" stroke-width=".55"' + (flat ? ' stroke-dasharray="1.600 1"' : '') }; }).filter(Boolean);
          if (flat) { r.fixed.forEach(function (f) { s += D.poly(f.map(function (q) { return [sx(q[0]) + 0.8, sy(q[1]) + 1.3]; }), 'rgba(0,30,26,.4)'); }); s += paint(C2, list.slice(0, r.fixed.length)) + r.fixed.map(function (f) { var m = mid(f); return D.poly(f.map(function (q) { return [sx(q[0] + (m[0] - q[0]) * 0.12), sy(q[1] + (m[1] - q[1]) * 0.12)]; }), 'none', 'stroke="#ffffff" stroke-width=".4" opacity=".45"'); }).join(''); }
          else { s += paint(C2, list.slice(0, 1)) + (k < 0.98 ? D.pic(X.pick(), item[0], item[1] - 3 * k, Math.min(9, r.u * 0.8)) : '') + paint(C2, list.slice(1).map(function (f) { f.up = 0; return f; })); }
          if (flat && X.started()) { s += D.pic(X.pick(), item[0], item[1] - 1.2, Math.min(8.4, r.u * 0.66)); if (X.teach >= 1 || X.help) s += K.txt(sx(root[0]), sy(root[1]) + Math.min(9, r.u * 0.42), 'floor', 3, '#7a4a20'); r.loose.forEach(function (L, j) { if (!d.at[j]) s += D.rect(L.home[0] - face(j).w / 2 - 1.6, L.home[1] - face(j).h / 2 - 1.6, face(j).w + 3.2, face(j).h + 3.2, 'none', 2, 'stroke="rgba(255,255,255,.55)" stroke-width=".4" stroke-dasharray="1.400 1.200"'); }); }
          // the count of faces, and the fold slider
          if (X.started()) { if (k > 0.3) s += K.txt(94, 95.2, '↻ drag to spin it', 3.3, '#d7f2ec', 'end'); s += D.rect(4, 90.6, 27, 6.6, 'rgba(8,48,42,.75)', 1.8) + K.txt(17.5, 95.2, faces.length + ' faces on', 3.6, '#ffffff'); }
          if (X.started() && !won) { var end = full || X.help ? 1 : 0.5; s += D.rect(10, 100.4, 80, 12.2, PAPER, 6, 'stroke="#c99a63" stroke-width=".5"') + D.line(18, 106.5, 82, 106.5, '#e3cfae', 2) + D.line(18, 106.5, 18 + 64 * k, 106.5, RED, 2) + (end < 1 ? D.line(50, 104, 50, 109, '#b98d58', 0.7) : '') + K.txt(33 + (k > 0.15 && k < 0.5 ? 30 : 0), 103.9, k < 0.5 || end < 1 ? (end < 1 ? 'fold half way to peek' : 'slide to fold') : '', 3.1, '#8a6233', 'start'); }
          V.set(s);
        },
        point: function () { if (!(X.teach >= 2 || X.help || (X.teach >= 1 && !d.moved)) || k > 0) return null; for (var i = 0; i < r.solve.length; i++) { var m = r.solve[i], f = d.at[m[0]]; if (closed(r, all(r, d))) return null; if (!f || near(mid(f), m[1], m[2]) > 0.12) return [pcs[m[0]].x, pcs[m[0]].y]; } return null; },
        miss: function () { spin(1, 1300, function () { bad = twice(); X.draw(); fx.shake(st, 1.1); sound('no'); fx.fly(st, X.pick(), [50, 58], [84, 88], { size: 11, high: 26, ms: 800, spin: 400 }); X.say(bad.length ? 'Two pieces fight for one side, and another side is open.' : 'A hole! ' + 'The cargo fell right out.'); }); X.later(5600, function () { bad = []; spin(0, 500); X.say(X.askFor()); }); },
        win: function () { spin(1, 1200, function () { M.ship(); fx.boom(st, 'dust', 50, 78, { n: 18 }); }); X.say(X.index === X.total - 1 ? 'Sealed. The studio is out of tape.' : 'It closes! Ship it.'); }
      };
    }
  };

  /* ================================================================ bench 2: pack */
  BENCH.pack = {
    read: function (o, nm) { var b = o.box, s = o.s, n; if (!Array.isArray(b) || b.length !== 3 || !(s > 0) || !Array.isArray(o.sizes) || !Array.isArray(o.trap)) fail('boxstudio', nm + ' needs box, sizes, s and trap'); n = b.map(function (v) { return Math.round(v / s); }); if (b.some(function (v, i) { return Math.abs(n[i] * s - v) > 1e-3; }) || n[0] * n[1] * n[2] > 60) fail('boxstudio', nm + ': the box must fill with whole rows of cubes, 60 at most'); return { b: b, s: s, si: o.sizes.indexOf(s), sizes: o.sizes, n: n, trap: o.trap, ti: o.sizes.indexOf(o.trap[0]), names: o.names || ['long', 'deep', 'tall'] }; },
    data: function (r) { return { si: 0, n: [0, 0, 0] }; },
    say: function () { return 'Pick a cube size. Then add cubes along, back and up.'; },
    ask: function (r) { return 'Fill the ' + r.b.map(num).join(' by ') + ' box. No empty space, nothing sticking out.'; },
    action: 'Close the lid',
    how: function (r) { return [r.si ? 'First pick a cube that fits evenly. These are ' + num(r.s) + ' wide.' : 'These little cubes are ' + num(r.s) + ' wide.', { at: r.si ? 1 : 0, say: 'Along, back, up: each press adds one more row.' }]; },
    lesson: function (r) { var c = r.n[0] * r.n[1] * r.n[2]; return [r.sizes.length > 1 ? 'A cube must fit evenly along ' + r.b.map(num).join(', ') + '. A ' + num(r.s) + ' cube does.' : 'Each cube is ' + num(r.s) + ' wide. ' + r.n[0] + ' of them fit along the edge.', r.n[0] + ' along, ' + r.n[1] + ' back and ' + r.n[2] + ' up.', r.n.join(' × ') + ' = ' + c + ' cubes, and no empty space.']; },
    win: function (r) { var c = r.n[0] * r.n[1] * r.n[2], e = Math.round(1 / r.s); return r.n.join(' × ') + ' = ' + c + ' cubes. It takes ' + e * e * e + ' of them to make one whole cube.'; },
    why: function (r) { return 'Cubes do not have to be whole. A ' + num(r.s) + ' cube fits where a whole one cannot.'; },
    steps: function (r, slip) { var n = slip ? r.trap.slice(1) : r.n, si = slip ? r.ti : r.si, o = []; if (si) o.push({ tap: 'size' + si }); ['along', 'back', 'up'].forEach(function (k, i) { if (i === 0 && n[0]) o.push({ tap: k, times: n[0] }); else if (n[i] > 1) o.push({ tap: k, times: n[i] - 1 }); }); return o; },
    check: function (r, d) { return d.si === r.si && d.n.join() === r.n.join(); }, trap: function (r, d) { return d.si === r.ti && d.n.join() === r.trap.slice(1).join(); }, ready: function (r, d) { return d.n[0] > 0; },
    scene: function (X, M, V) {
      var r = X.r, d = X.d, st = X.stage, b = r.b, turnTo = function (a) { return fit(a, 27, corners(b[0], b[1], b[2] * 1.08), 14, 41, 88, 82, 27); }, yaw = -32, yaw0 = 0, C = turnTo(yaw), ax = 0, lid = 0, drops = 0, AXC = ['#ff8a4c', '#ffd166', '#7ee0d2'];
      var s = function () { return r.sizes[d.si]; }, cap = function (i) { return Math.floor(b[i] / s() + 1e-6) + 1; }, tot = function () { return d.n[0] * d.n[1] * d.n[2]; };
      r.sizes.forEach(function (v, i) { K.hot(X, 'size' + i, 47 + i * 17, 32, 15, 11, 'Cubes ' + num(v) + ' wide', function () { if (d.si === i) return; d.si = i; d.n = [0, 0, 0]; d.moved = true; lid = 0; sound('ding'); }); });
      var add = function (i) { return function () { lid = 0; if (!tot()) { d.n = [1, 1, 1]; if (i) d.n[i] = Math.min(2, cap(i)); } else if (d.n[i] >= cap(i)) { sound('no'); X.say('It is already sticking out.'); return; } else d.n[i] += 1; d.moved = true; ax = i; drops += 1; sound(d.n[i] * s() > b[i] + 1e-6 ? 'no' : 'pop'); }; };
      X.key('along', '+ along', 15, 24, false, 'More cubes along', add(0), 4, 107); X.key('back', '+ back', 40, 23, false, 'More cubes going back', add(1), 4, 107); X.key('up', '+ up', 63, 20, false, 'More cubes up', add(2), 4, 107); X.key('empty', '↩ empty', 86, 23, false, 'Empty the box', function () { d.n = [0, 0, 0]; lid = 0; sound('tick'); }, 4, 107);
      // the three edges can be dragged too: the finger takes the nearest one
      var o3 = [[0, 0, 0], [b[0], 0, 0], [0, 0, 0]], v3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], tip = function (i) { var q = d.n[i] * s(), p = o3[i], v = v3[i]; return C([p[0] + v[0] * q, p[1] + v[1] * q, p[2] + v[2] * q]); };
      K.touch(st, { x: 4, y: 41, w: 92, h: 51, z: 8, on: function () { return X.started() && !X.won() && !X.busy; }, start: function (p) { var bd = 1e9; [0, 1, 2].forEach(function (i) { var q = tip(i), z = Math.hypot(q[0] - p[0], q[1] - p[1]); if (z < bd) { bd = z; ax = i; } }); if (bd > 11) { ax = 3; yaw0 = yaw + p[0] * 0.9; } }, value: function () { return ax === 3 ? NaN : ax * 100 + d.n[ax]; }, want: function (x, y) { if (ax === 3) { yaw = Math.max(-62, Math.min(-10, yaw0 - x * 0.9)); C = turnTo(yaw); X.draw(); return null; } var a = C(o3[ax]), e = C([o3[ax][0] + v3[ax][0], o3[ax][1] + v3[ax][1], o3[ax][2] + v3[ax][2]]), dx = e[0] - a[0], dy = e[1] - a[1], q = ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy); return ax * 100 + Math.max(0, Math.min(cap(ax), Math.round(q / s()))); }, set: function (v) { var n = v % 100; if (!n) d.n = [0, 0, 0]; else { d.n = d.n.map(function (q) { return q || 1; }); d.n[ax] = n; } d.moved = true; lid = 0; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
      return {
        nudge: function (dx, to) { yaw = to == null ? Math.max(-70, Math.min(-6, yaw - dx * 0.9)) : to; C = turnTo(yaw); X.draw(); return yaw; },
        draw: function () {
          var o = '', i, x, y, z, e = s(), n = d.n, c = SKINS[d.si % SKINS.length === 0 ? 2 : d.si === 1 ? 0 : 3], won = X.won(), show = X.teach >= 2 || X.help || won, k = corners(b[0], b[1], b[2]);
          o += K.txt(9, 33.6, 'cube size', 3.8, '#ffffff', 'start'); r.sizes.forEach(function (v, j) { var on = j === d.si, w = Math.max(2.6, 7 * v), cx = 47 + j * 17; o += D.rect(cx - 7.6, 26.8, 15.2, 10.6, on ? PAPER : 'rgba(255,255,255,.14)', 2, 'stroke="' + (on ? RED : 'rgba(255,255,255,.5)') + '" stroke-width=".6"') + P.cube(cx - 3.8 - w / 2, 32.6 - w / 2 + 0.6, w, SKINS[j === 0 ? 2 : j === 1 ? 0 : 3]) + K.txt(cx + 4, 33.8, num(v), 4.6, on ? '#14181f' : '#ffffff'); });
          o += glass(C, b[0], b[1], b[2]);
          // the cubes, far ones first. Only the sides that can be seen are drawn
          var F = []; for (y = n[1] - 1; y >= 0; y--) for (x = 0; x < n[0]; x++) for (z = 0; z < n[2]; z++) { var a = [x * e, y * e, z * e], q = [a[0] + e, a[1] + e, a[2] + e], over = q[0] > b[0] + 1e-6 || q[1] > b[1] + 1e-6 || q[2] > b[2] + 1e-6, col = over ? '#ff3b30' : (x + y + z) % 2 ? P.light(c, 0.16) : c, mo = 'stroke="' + P.dark(col, 0.38) + '" stroke-width=".3"'; if (y === 0) F.push([[a, [q[0], a[1], a[2]], [q[0], a[1], q[2]], [a[0], a[1], q[2]]], col, mo]); if (x === n[0] - 1) F.push([[[q[0], a[1], a[2]], [q[0], q[1], a[2]], q, [q[0], a[1], q[2]]], col, mo]); if (z === n[2] - 1) F.push([[[a[0], a[1], q[2]], [q[0], a[1], q[2]], q, [a[0], q[1], q[2]]], col, mo]); }
          o += F.map(function (f) { return D.poly(P2(C, f[0]), light(f[0], f[1]), f[2]); }).join('');
          // the strip that is still empty, once a row is as long as it can be
          if (tot() && show && !won) [0, 1, 2].forEach(function (i) { var u = n[i] * e, left = nice(b[i] - u); if (left > 1e-3 && left < e - 1e-3) { var A = [0, 0, 0], B = [Math.min(b[0], n[0] * e), Math.min(b[1], n[1] * e), Math.min(b[2], n[2] * e)]; A[i] = u; B[i] = b[i]; var fr = i === 1 ? [[B[0], A[1], 0], [B[0], B[1], 0], [B[0], B[1], B[2]], [B[0], A[1], B[2]]] : i === 0 ? [[A[0], 0, 0], [B[0], 0, 0], [B[0], 0, B[2]], [A[0], 0, B[2]]] : [[0, 0, A[2]], [B[0], 0, A[2]], [B[0], 0, B[2]], [0, 0, B[2]]]; var m = C(mid3(fr)); o += D.poly(P2(C, fr), 'rgba(255,236,150,.5)', 'stroke="#ffe066" stroke-width=".5" stroke-dasharray="1.200 .9"') + D.text(m[0], m[1] + 1.4, num(left), 4, '#ffffff', 'middle', '#0d443d'); } });
          o += glass(C, b[0], b[1], b[2], true);
          if (won) { var t = b[2] + 0.02; o += D.poly(P2(C, [[0, 0, t], [b[0], 0, t], [b[0], b[1], t], [0, b[1], t]]), 'rgba(226,178,122,.94)', 'stroke="#9a6231" stroke-width=".5"') + D.poly(P2(C, [[0, b[1] * 0.42, t], [b[0], b[1] * 0.42, t], [b[0], b[1] * 0.58, t], [0, b[1] * 0.58, t]]), RED); }
          // the three edges carry their lengths, and a grip where the row ends
          [[0, [b[0] / 2, 0, 0], 0, 5.6], [1, [b[0], b[1] / 2, 0], 6, 4], [2, [0, 0, b[2] / 2], -6.4, 1.4]].forEach(function (q) { var p = C(q[1]); o += tag(p[0] + q[2], p[1] + q[3], num(b[q[0]]), 4.2, '#14181f', AXC[q[0]]); });
          if (X.started() && !won) [0, 1, 2].forEach(function (i) { var p = tip(i); o += D.circ(p[0], p[1], 2.5, AXC[i], 'stroke="#ffffff" stroke-width=".7"') + (i === ax && X.teach >= 1 ? D.circ(p[0], p[1], 3.6, 'none', 'class="k-glow" stroke="#ffffff" stroke-width=".5"') : ''); });
          if (tot()) o += tag(50, 93.6, n.join(' × ') + (show ? ' = ' + tot() : '') + (tot() === 1 ? ' cube' : ' cubes'), 4.6, '#14181f');
          V.set(o);
        },
        point: function () { if (!(X.teach >= 2 || X.help || (X.teach >= 1 && !d.moved))) return null; if (d.si !== r.si) return [47 + r.si * 17, 35]; for (var i = 0; i < 3; i++) if (d.n[i] !== r.n[i]) return d.n[i] > r.n[i] ? [88, 112] : [[17, 42, 65][i], 112]; return null; },
        miss: function () { var e = s(), over = d.n.some(function (n, i) { return n * e > b[i] + 1e-6; }), less = d.n.some(function (n, i) { return n * e < b[i] - 1e-6; }), odd = b.some(function (v) { return Math.abs(v / e - Math.round(v / e)) > 1e-3; }); fx.shake(st, 1); X.say(over ? 'The lid will not close. Something sticks out.' : odd ? 'A thin strip is empty. This cube is too big for it.' : less ? 'It rattles! There is room for more.' : 'Almost. Count along every edge.'); fx.boom(st, over ? 'star' : 'dust', 50, 62, { n: 12 }); X.later(4600, function () { X.say(X.askFor()); }); },
        win: function () { M.ship(); fx.boom(st, 'confetti', 50, 60, { n: 40, colors: SKINS }); fx.punch(st, 50, 64, 1.08); X.say(X.index === X.total - 1 ? 'Packed so tight it hums.' : 'Full to every corner!'); }
      };
    }
  };
  function mid3(f) { var m = [0, 0, 0]; f.forEach(function (p) { m[0] += p[0]; m[1] += p[1]; m[2] += p[2]; }); return m.map(function (v) { return v / f.length; }); }

  /* ================================================================ bench 3: foam */
  BENCH.foam = {
    read: function (o, nm) { var b = o.box, v, cap = o.cap || 12; if (!Array.isArray(b) || b.length !== 3) fail('boxstudio', nm + ' needs box: [long, wide, tall]'); v = nice(b[0] * b[1] * b[2]); var ok = function (q) { return q >= 0 && q <= cap && Math.abs(q * 4 - Math.round(q * 4)) < 1e-6; }; if (!ok(v) || !ok(o.trap) || o.trap === v) fail('boxstudio', nm + ': the volume ' + v + ' and trap must be steps of 1/4 up to ' + cap); return { b: b, v: v, trap: o.trap, cap: cap }; },
    data: function () { return { n: 0 }; },
    say: function () { return 'Slide the pump to choose how much foam. Then fill the box.'; },
    ask: function (r) { return 'How many cubic units of foam fill a ' + r.b.map(num).join(' × ') + ' box?'; },
    action: 'Pump it',
    how: function () { return ['The tube holds your foam. Each big mark is 1 cubic unit.', 'Fill it with just as much as the box can hold.']; },
    lesson: function (r) { var f = num(nice(r.b[0] * r.b[1])); return ['First the floor: ' + num(r.b[0]) + ' × ' + num(r.b[1]) + ' = ' + f + ' squares.', 'The box is ' + num(r.b[2]) + ' tall, so we need ' + f + ' × ' + num(r.b[2]) + '.', 'That is ' + num(r.v) + ' cubic units of foam.']; },
    win: function (r) { return 'Floor ' + num(r.b[0]) + ' × ' + num(r.b[1]) + ' = ' + num(nice(r.b[0] * r.b[1])) + '. Times ' + num(r.b[2]) + ' tall is ' + num(r.v) + ' cubic units.'; },
    why: function () { return 'The part pieces have to be multiplied too. Find the whole floor first, then times the height.'; },
    steps: function (r, slip) { var v = slip ? r.trap : r.v, a = Math.floor(v + 1e-9), q = Math.round((v - a) * 4), o = []; if (a) o.push({ tap: 'more1', times: a }); if (q) o.push({ tap: 'more', times: q }); return o; },
    check: function (r, d) { return d.n === r.v; }, trap: function (r, d) { return d.n === r.trap; },
    scene: function (X, M, V) {
      var r = X.r, d = X.d, st = X.stage, b = r.b, turnTo = function (a) { return fit(a, 27, corners(b[0], b[1], b[2]), 41, 45, 92, 85, 24); }, yaw = -32, yaw0 = 0, C = turnTo(yaw), lv = 0, y0 = 90, y1 = 38, gy = function (v) { return y0 - (y0 - y1) * v / r.cap; };
      var step = function (dv) { return function () { var v = nice(d.n + dv); if (v < 0 || v > r.cap) { sound('no'); return; } d.n = v; d.moved = true; lv = 0; sound(Math.abs(dv) < 1 ? 'tick' : 'pop'); }; };
      X.key('less1', '− 1', 14, 21, false, 'One less', step(-1), 4.6, 107); X.key('less', '− ¼', 38, 21, false, 'A quarter less', step(-0.25), 4.6, 107); X.key('more', '+ ¼', 62, 21, false, 'A quarter more', step(0.25), 4.6, 107); X.key('more1', '+ 1', 86, 21, false, 'One more', step(1), 4.6, 107);
      K.touch(st, { x: 4, y: 34, w: 24, h: 62, z: 8, dir: 'v', on: function () { return X.started() && !X.won() && !X.busy; }, at: function () { return [14, gy(d.n)]; }, value: function () { return d.n; }, want: function (x, y) { return Math.max(0, Math.min(r.cap, Math.round((y0 - y) / (y0 - y1) * r.cap * 4) / 4)); }, set: function (v) { d.n = v; d.moved = true; lv = 0; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
      K.touch(st, { x: 32, y: 42, w: 64, h: 52, z: 7, relative: true, on: function () { return X.started() && !X.won(); }, start: function (p) { yaw0 = yaw + p[0] * 0.9; }, value: function () { return NaN; }, want: function (px) { yaw = Math.max(-62, Math.min(-10, yaw0 - px * 0.9)); C = turnTo(yaw); X.draw(); return null; } });
      var pump = function (end) { tween(X, 1200, function (q) { lv = q * d.n / (b[0] * b[1]); X.draw(); }, end); };
      return {
        nudge: function (dx, to) { yaw = to == null ? Math.max(-70, Math.min(-6, yaw - dx * 0.9)) : to; C = turnTo(yaw); X.draw(); return yaw; },
        draw: function () {
          var o = '', i, j, h = Math.min(b[2], lv), won = X.won(), show = X.teach >= 2 || X.help || won, over = Math.max(0, lv - b[2]), g = P.grad(['#ffd9ec', '#ff9ccb', '#f06aa8'], 'flat'), run = lv > 0;
          // the pump: a tall tube marked in cubic units
          o += g.def + D.path('M14 ' + (y0 + 3) + 'q0 4 6 4h14', 'none', 'stroke="#c9d6d3" stroke-width="2.600"') + D.rect(8, y1 - 3, 12, y0 - y1 + 5, 'rgba(255,255,255,.22)', 3, 'stroke="#ffffff" stroke-width=".7"') + D.rect(9, gy(run ? Math.max(0, d.n - lv * b[0] * b[1]) : d.n), 10, y0 + 1 - gy(run ? Math.max(0, d.n - lv * b[0] * b[1]) : d.n), g.url, 1.6);
          for (i = 0; i <= r.cap; i++) o += D.line(20, gy(i), i % 2 ? 21.6 : 23, gy(i), '#ffffff', 0.5) + (i % 2 ? '' : K.txt(24, gy(i) + 1.2, i, 3.3, '#ffffff', 'start')); o += K.txt(5, 32, 'cubic units', 3.4, '#ffffff', 'start');
          // the box. Whole squares of the floor are lighter than the part ones
          o += glass(C, b[0], b[1], b[2]); if (!run) for (i = 0; i < b[0]; i++) for (j = 0; j < b[1]; j++) { var x1 = Math.min(b[0], i + 1), z1 = Math.min(b[1], j + 1), part = x1 - i < 1 || z1 - j < 1; o += D.poly(P2(C, [[i, j, 0], [x1, j, 0], [x1, z1, 0], [i, z1, 0]]), part ? 'rgba(255,209,102,.72)' : 'rgba(255,255,255,.42)', 'stroke="#ffffff" stroke-width=".4"'); }
          if (h > 0) { var f = [{ p: [[0, 0, 0], [b[0], 0, 0], [b[0], 0, h], [0, 0, h]], c: '#ff8fc4' }, { p: [[b[0], 0, 0], [b[0], b[1], 0], [b[0], b[1], h], [b[0], 0, h]], c: '#ff8fc4' }, { p: [[0, 0, h], [b[0], 0, h], [b[0], b[1], h], [0, b[1], h]], c: '#ffb3d8' }]; o += paint(C, f.map(function (q) { q.more = 'stroke="#ffd9ec" stroke-width=".3"'; return q; })); for (i = 1; i < b[0]; i++) o += seg3(C, [i, 0, 0], [i, 0, h], 'rgba(255,255,255,.5)', 0.3); for (i = 1; i < b[1]; i++) o += seg3(C, [b[0], i, 0], [b[0], i, h], 'rgba(255,255,255,.5)', 0.3); }
          o += glass(C, b[0], b[1], b[2], true);
          if (over > 0.001) { var m = C([b[0] / 2, b[1] / 2, b[2]]), big = Math.min(2.3, 0.8 + over / b[2] * 0.7); o += P.cloud(m[0] - 5 * big, m[1] + 1, big * 1.1, '#ffb3d8') + P.cloud(m[0] + 6 * big, m[1] + 2.4, big, '#ff9ccb') + P.cloud(m[0], m[1] - 2, big * 1.4, '#ffc4e0') + P.face(m[0], m[1] - 3.4 * big, big * 0.8, 'wow'); }
          if (won && lv >= b[2] - 1e-6) o += P.face(C([b[0] / 2, 0, b[2] / 2])[0], C([b[0] / 2, 0, b[2] / 2])[1] - 0.6, Math.min(1, b[2] * C.s / 9), 'happy', '#7a1f4d');
          [[[b[0] / 2, 0, 0], -2, 5.6, b[0], '#ff8a4c'], [[b[0], b[1] / 2, 0], 6, 4.4, b[1], '#ffd166'], [[0, 0, b[2] / 2], -5.6, 1.4, b[2], '#7ee0d2']].forEach(function (q) { var p = C(q[0]); o += tag(p[0] + q[1], p[1] + q[2], num(q[3]), 4.2, '#14181f', q[4]); });
          if (X.started()) { o += D.rect(34, 27, 60, 12.6, PAPER, 2.4, 'stroke="#c99a63" stroke-width=".5"') + K.txt(64, show ? 32.4 : 35.2, num(d.n) + (d.n === 1 ? ' cubic unit' : ' cubic units'), show ? 4.6 : 5.6, '#14181f') + (show ? K.txt(64, 37.4, 'floor ' + num(b[0]) + ' × ' + num(b[1]) + ' = ' + num(nice(b[0] * b[1])) + ',  ' + num(b[2]) + ' tall', 3.4, TEAL) : ''); }
          V.set(o);
        },
        point: function () { if (!(X.teach >= 2 || X.help || (X.teach >= 1 && !d.moved)) || d.n === r.v || lv > 0) return null; var up = d.n < r.v, big = Math.abs(d.n - r.v) >= 1; return [up ? (big ? 88 : 64) : big ? 16 : 40, 112]; },
        miss: function () { var over = d.n > r.v; pump(function () { fx.shake(st, over ? 2 : 0.9); if (over) { fx.boom(st, 'splash', 64, 56, { n: 40, colors: ['#ffb3d8', '#ff9ccb', '#ffffff'], size: 1.3 }); sound('no'); } }); X.say(over ? 'Foam attack! That is too much.' : 'It stops short of the top. More foam.'); X.later(5200, function () { lv = 0; X.say(X.askFor()); }); },
        win: function () { pump(function () { M.ship(); fx.boom(st, 'bubble', 64, 60, { n: 22 }); fx.boom(st, 'confetti', 64, 62, { n: 34, colors: ['#ff9ccb', '#ffd166', '#7ee0d2'] }); }); X.say(X.index === X.total - 1 ? 'Level to the last bubble. Perfect.' : 'Right to the brim!'); }
      };
    }
  };

  /* ================================================================ bench 4: print */
  var BASE = { tri: { p: [[0, 0], [6, 0], [0, 4]], a: 12 }, L: { p: [[0, 0], [4, 0], [4, 2], [2, 2], [2, 3], [0, 3]], a: 10 }, trap: { p: [[0, 0], [6, 0], [5, 3], [1, 3]], a: 15 }, house: { p: [[0, 0], [4, 0], [4, 3], [2, 5], [0, 3]], a: 16 }, hex: { p: [[1, 0], [3, 0], [4, 2], [3, 4], [1, 4], [0, 2]], a: 12 }, slant: { p: [[0, 0], [4, 0], [5, 3], [1, 3]], a: 12 } };
  BENCH.print = {
    read: function (o, nm) { var B = BASE[o.base], L = o.len; if (!B || !(L >= 2 && L <= 12) || !Array.isArray(o.trap) || o.trap[0] === 1 && o.trap[1] === L) fail('boxstudio', nm + ' needs base (' + Object.keys(BASE).join(', ') + '), len (2 to 12) and trap: [face down, layers]'); if (Math.abs(Math.abs(area(B.p)) - B.a) > 1e-6) fail('boxstudio', 'base ' + o.base + ' has a different area'); var ys = B.p.map(function (p) { return p[1]; }), side = B.p.filter(function (p) { return p[1] === 0; }).map(function (p) { return p[0]; }); return { p: B.p, a: B.a, L: L, trap: o.trap, tall: Math.max.apply(null, ys), side: Math.max.apply(null, side) - Math.min.apply(null, side), x0: Math.min.apply(null, side), vol: o.vol || 0 }; },
    data: function () { return { f: 0, n: 0 }; },
    say: function () { return 'Turn the shape until every layer would look the same. Then print the layers.'; },
    ask: function (r) { return r.vol ? 'This prism uses ' + r.vol + ' cubic cm. How tall is it?' : 'Print this solid prism. Every layer is 1 cm thick.'; },
    action: 'Finish the print',
    how: function () { return ['The yellow sheet shows one layer. Turn the shape so it never changes.', { at: 1, say: 'Now each press prints one more layer, 1 cm thick.' }]; },
    lesson: function (r) { return ['The two ends have the same shape. That shape is the base.', 'Stand it on the base. One layer is ' + r.a + ' cubic cm.', r.vol ? r.vol + ' ÷ ' + r.a + ' = ' + r.L + ', so it takes ' + r.L + ' layers.' : r.L + ' layers: ' + r.a + ' × ' + r.L + ' = ' + r.a * r.L + ' cubic cm.']; },
    win: function (r) { return 'Base ' + r.a + ' × ' + r.L + ' layers = ' + r.a * r.L + ' cubic cm.'; },
    why: function (r) { return 'That face is a side. The base is the end shape that stays the same all the way through.'; },
    steps: function (r, slip) { var f = slip ? r.trap[0] : 1, n = slip ? r.trap[1] : r.L, o = []; if (f) o.push({ tap: 'turn' }); if (n) o.push({ tap: 'more', times: n }); return o; },
    check: function (r, d) { return d.f === 1 && d.n === r.L; }, trap: function (r, d) { return d.f === r.trap[0] && d.n === r.trap[1]; }, ready: function (r, d) { return d.n > 0; },
    scene: function (X, M, V) {
      var r = X.r, d = X.d, st = X.stage, turn = 0, heat = 0, H = r.vol ? 9 : Math.max(r.L, 6);
      // both ways to stand: 0 on a long side, 1 on the end. One size for both, so the turn is only a turn
      var P0 = function (p, z) { return [p[0], z, p[1]]; }, P1 = function (p, z) { return [p[0], -p[1], z]; }, far = [], foot = r.p.map(function (p) { return [p[0], -p[1]]; }).reverse(); r.p.forEach(function (p) { [0, r.L].forEach(function (z) { far.push(P0(p, z)); }); [0, H].forEach(function (z) { far.push(P1(p, z)); }); }); var s0 = fit(-34, 24, far, 14, 42, 88, 88, 7).s, l0 = r.p.reduce(function (l, p) { return l.concat([P0(p, 0), P0(p, r.L)]); }, []), l1 = r.p.reduce(function (l, p) { return l.concat([P1(p, 0), P1(p, H)]); }, []), most = 12, yaw = -34, C0, C1, see = function (a) { yaw = a; C0 = fit(a, 24, l0, 14, 44, 86, 88, s0); C1 = fit(a, 24, l1, 14, 43, 86, 88, s0); }; see(yaw);
      var lay = function () { return function (p) { var a = C0(p), b = C1(p); return [a[0] + (b[0] - a[0]) * turn, a[1] + (b[1] - a[1]) * turn, a[2]]; }; }, zTop = function (n) { return d.f ? C1([r.p[0][0], -r.p[0][1], n]) : C0([r.x0, 0, n]); };
      // the shape part way through its quarter turn
      var PQ = function (p, l) { var t = turn * Math.PI / 2; return [p[0], l * Math.cos(t) - p[1] * Math.sin(t), p[1] * Math.cos(t) + l * Math.sin(t)]; };
      // where a flat cut at height h meets the shape: from x to x
      var cut = function (h) { var xs = []; edges(r.p).forEach(function (e) { var a = e[0], b = e[1]; if (a[1] !== b[1] && (a[1] - h) * (b[1] - h) <= 0) xs.push(a[0] + (b[0] - a[0]) * (h - a[1]) / (b[1] - a[1])); }); return [Math.min.apply(null, xs), Math.max.apply(null, xs)]; };
      var born = Date.now(), beat = function () { if (X.won()) return; if (X.started() && !d.n && (turn === 0 || turn === 1)) X.draw(); X.sk.after(70, beat); }; if (!fx.calm) X.sk.after(400, beat);
      X.key('turn', '↻ Turn', 18, 29, true, 'Turn the shape onto another face', function () { d.f = 1 - d.f; d.n = 0; d.moved = true; heat = 0; sound('toot'); var a = turn, b = d.f; tween(X, 420, function (q) { turn = a + (b - a) * ease(q); X.draw(); }, function () { fx.boom(st, 'dust', 50, 84, { n: 10 }); }); }, 4.4, 107); X.key('less', '− layer', 50, 28, false, 'One layer less', function () { if (!d.n) { sound('no'); return; } d.n -= 1; heat = 0; sound('tick'); }, 4.2, 107); X.key('more', '+ layer', 82, 28, false, 'One layer more', function () { if (d.n >= most) { sound('no'); return; } d.n += 1; d.moved = true; heat = 0; sound('pop'); var q = zTop(d.n); fx.boom(st, 'ember', q[0] + 8, q[1], { n: 5, colors: ['#ffd166', '#ff8a4c'] }); }, 4.2, 107);
      K.touch(st, { x: 8, y: 34, w: 84, h: 58, z: 8, dir: 'v', on: function () { return X.started() && !X.won() && !X.busy; }, at: function () { var c = lay(), pts = (d.f ? foot : [[r.x0, 0], [r.x0 + r.side, 0]]).map(function (p) { return c([p[0], p[1], d.n]); }).sort(function (a, b) { return a[0] - b[0]; }); return [Math.max(8, pts[0][0] - 6), pts[0][1]]; }, value: function () { return d.n; }, relative: true, start: function (p) { this.y0 = p[1]; this.x0 = p[0]; this.a0 = yaw; this.n0 = d.n; this.how = ''; }, want: function (x, y) { var a = zTop(0), b = zTop(1), dx = Math.abs(x - this.x0), dy = Math.abs(y - this.y0); if (!this.how) { if (Math.max(dx, dy) < 2) return null; this.how = dx > dy ? 'spin' : 'layers'; } if (this.how === 'spin') { see(Math.max(-72, Math.min(-12, this.a0 - (x - this.x0) * 0.9))); X.draw(); return null; } return Math.max(0, Math.min(most, this.n0 + Math.round((this.y0 - y) / Math.max(2.4, a[1] - b[1])))); }, set: function (v) { d.n = v; d.moved = true; heat = 0; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
      return {
        nudge: function (dx, to) { see(to == null ? Math.max(-76, Math.min(-8, yaw - dx * 0.9)) : to); X.draw(); return yaw; },
        draw: function () {
          if (turn !== d.f && (fx.calm || d.n)) turn = d.f; var o = '', i, c = lay(), won = X.won(), show = X.teach >= 2 || X.help || won, n = d.n, L = d.f && r.vol && !won ? H : r.L, still = turn === d.f;
          // the printer: a bed, two posts and a nozzle that rides on top of the last layer
          var fl = d.f ? foot : [[r.x0, 0], [r.x0 + r.side, 0], [r.x0 + r.side, r.L], [r.x0, r.L]], fl3 = fl.map(function (p) { return [p[0], p[1], 0]; }), nz = c([mid(fl)[0], mid(fl)[1], n]);
          o += D.rect(5, 90.4, 90, 4.4, '#22313a', 1.4) + D.rect(5, 90.4, 90, 1, '#5b7583', 0.5) + D.rect(6, 34.4, 2.6, 56.4, '#3a4c57', 1) + D.rect(91.4, 34.4, 2.6, 56.4, '#3a4c57', 1);
          var bar = Math.max(35.4, Math.min(86, nz[1] - 12)); if (n || won) o += D.rect(6, bar, 88, 2.2, '#6d8996', 0.8) + D.rect(nz[0] - 3.4, bar - 1.4, 6.8, 5.2, RED, 1) + D.poly([[nz[0] - 1.8, bar + 3.8], [nz[0] + 1.8, bar + 3.8], [nz[0], bar + 7.4]], '#ffd166');
          // the order, as a piece of glass. Its two ends are the base
          var G = [{ p: r.p.map(function (p) { return PQ(p, 0); }), c: '#7ee0d2', o: 0.5 }, { p: r.p.map(function (p) { return PQ(p, L); }), c: '#7ee0d2', o: 0.35 }]; edges(r.p).forEach(function (e) { G.push({ p: [PQ(e[0], 0), PQ(e[1], 0), PQ(e[1], L), PQ(e[0], L)], c: '#d9f3ff', o: 0.17 }); });
          var glassy = function (w) { return G.map(function (f) { return D.poly(P2(c, f.p), f.c, 'fill-opacity="' + (n || won ? 0.05 : f.o) + '" stroke="#ffffff" stroke-width="' + w + '"' + (n ? ' stroke-dasharray="1.600 1.100"' : '')); }).join(''); };
          if (!n) o += D.poly(P2(c, fl3), 'rgba(0,30,26,.35)') + glassy(0.6);
          // before printing, a scanner shows what each layer would look like
          if (!n && still && X.started()) { var ph = fx.calm ? 0.5 : ((Date.now() - born) % 2400) / 2400, q3; if (d.f) q3 = foot.map(function (p) { return [p[0], p[1], ph * L]; }); else { var h = Math.max(0.05, Math.min(r.tall - 0.05, ph * r.tall)), w = cut(h); q3 = [[w[0], 0, h], [w[1], 0, h], [w[1], r.L, h], [w[0], r.L, h]]; } o += D.poly(P2(c, q3), 'rgba(255,209,102,.78)', 'stroke="#fff3c4" stroke-width=".6"'); }
          if (n) {
            var F = [], cc = !d.f && heat ? '#ff3b30' : '#ff8a4c';
            for (i = 0; i < fl.length; i++) { var a = fl[i], b = fl[(i + 1) % fl.length]; F.push({ p: [[a[0], a[1], 0], [b[0], b[1], 0], [b[0], b[1], n], [a[0], a[1], n]], c: cc, more: 'stroke="#a8441a" stroke-width=".35"' }); }
            var N = F.filter(function (f) { return area(P2(c, f.p).map(function (p) { return [p[0], -p[1]]; })) > 0; }); o += paint(c, N); N.forEach(function (f) { for (i = 1; i < n; i++) o += seg3(c, [f.p[0][0], f.p[0][1], i], [f.p[1][0], f.p[1][1], i], 'rgba(120,45,12,.5)', 0.3); }); o += D.poly(P2(c, fl.map(function (p) { return [p[0], p[1], n]; })), '#ffb27f', 'stroke="#a8441a" stroke-width=".4"');
            if (!won) o += glassy(0.6);
          }
          // names: what is on the bed, how many layers, how long the order is
          if (X.started() && still) {
            var fa = d.f ? r.a : r.side * r.L, vol = r.vol && d.f ? n + ' layers = ' + fa * n + ' cubic cm' : won || show && n ? fa + ' × ' + n + ' layers' : n + (n === 1 ? ' layer' : ' layers'); if (won) vol = r.a + ' × ' + r.L + ' = ' + r.a * r.L + ' cubic cm';
            o += D.rect(4, 26.6, 44, 6.6, 'rgba(8,48,42,.85)', 1.8) + K.txt(26, 31.2, 'on the bed: ' + fa + ' sq cm', 3.5, '#ffe9a8') + D.rect(50, 26.6, 46, 6.6, won ? '#0f9d63' : 'rgba(8,48,42,.85)', 1.8) + K.txt(73, 31.2, vol, Math.min(3.6, 42 / vol.length / 0.56), '#ffffff');
            if (!r.vol || won) { var pa = c(PQ(r.p[1], 0)), pb = c(PQ(r.p[1], r.L)); o += tag(Math.min(88, (pa[0] + pb[0]) / 2 + 7), (pa[1] + pb[1]) / 2 + (d.f ? 1 : 3.6), r.L + ' cm', 3.8, '#14181f', '#ffd166'); }
            if (!d.f && !n) { var ec = c(mid3(r.p.map(function (p) { return P0(p, 0); }))); o += tag(ec[0], ec[1] + 0.8, r.a + ' sq cm', 3.4, '#14181f', '#7ee0d2'); }
          }
          V.set(o);
        },
        point: function () { if (!(X.teach >= 2 || X.help || (X.teach >= 1 && !d.moved))) return null; if (d.f !== 1) return [22, 112]; return d.n < r.L ? [84, 112] : d.n > r.L ? [52, 112] : null; },
        miss: function () { heat = 1; fx.shake(st, 1); X.say(!d.f ? 'The layers stick out. That side changes as it goes up.' : d.n < r.L ? (r.vol ? 'Not enough plastic yet. Keep printing.' : 'Too short. The order is taller.') : 'Too tall! It hit the lamp.'); if (d.f && d.n > r.L) fx.boom(st, 'spark', 50, 38, { n: 16 }); X.later(4800, function () { heat = 0; X.say(X.askFor()); }); },
        win: function () { M.ship(); fx.boom(st, 'firework', 50, 50, { colors: ['#ffd166', '#ff8a4c', '#ffffff'] }); fx.punch(st, 50, 62, 1.08); X.say(X.index === X.total - 1 ? 'Printed, packed and gone.' : 'Every layer the same. Clean print!'); }
      };
    }
  };

  S.shell.add('boxstudio', function (spec) {
    var W = BENCH[spec.bench]; if (!W) fail('boxstudio', 'needs bench: ' + Object.keys(BENCH).join(', '));
    var on = function (f) { return typeof f === 'function' ? function (G) { return f(G.r); } : f; };
    var NET = { solid: 'box' }, CROSS = [rect(1, 1, 1, 1), rect(1, 0, 1, 1), rect(0, 1, 1, 1), rect(2, 1, 1, 1), rect(1, 2, 1, 1), rect(1, 3, 1, 1)];
    return K.build('boxstudio', spec, {
      picks: ['🌵', '🧦', '🧀', '🦆', '🥁', '🪩'], pickKey: 'cargo', pickLabel: 'Ship this', lines: ['Pick what we ship today.', 'Three taps to box it up.'], intro: 'Pick what we ship today. Then box it up!', host: '📦', hostLabel: 'The studio boss', emoji: '📦', done: 'Every order is out the door.', last: 'Last order of the day. No help this time.', askSize: 4, cheerAt: [50, 40],
      read: W.read, data: function (G) { return W.data(G.r); }, say: on(W.say), ask: on(W.ask), action: on(W.action), win: on(W.win), why: on(W.why), lesson: on(W.lesson), how: on(W.how), steps: function (G, slip) { return W.steps(G.r, slip); }, check: W.check, trap: W.trap, ready: W.ready,
      scene: function (X) {
        var st = X.stage, V = K.view(X, 0, 0, 100, 124, 3, true), k = 0, SH = K.view(X, 0, -1, 74, 9.4, 5, true), M = { ship: function () { sound('toot'); } };
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 76, h: 60, x: 50, y: 62, label: 'The flat box', hand: [60, 74], onTap: function (n) { var a = k, b = n / 3; fx.boom(st, 'dust', 50, 78, { n: 8 }); if (fx.calm) k = b; else (function go(q) { k = a + (b - a) * ease(q); X.draw(); if (q < 1) X.sk.after(30, function () { go(Math.min(1, q + 0.12)); }); })(0); } });
        var H = W.scene(X, M, V), draw = H.draw, win = H.win;
        // orders already shipped stand in the corner of the mat
        H.draw = function () {
          var b = D.rect(20, 6, 52, 1.6, '#3f4a52', 0.8), i, n = X.index + (X.won() ? 1 : 0); for (i = 0; i < 13; i++) b += D.circ(22 + i * 4, 6.8, 0.5, '#8b98a1'); for (i = 0; i < n; i++) { var x = 26 + i * 10; b += '<g' + (i === n - 1 && X.won() ? ' class="k-pop"' : '') + '>' + D.rect(x - 4, 0, 8, 6, SKINS[i % SKINS.length], 0.7, 'stroke="#5a2f12" stroke-width=".35"') + D.rect(x - 0.8, 0, 1.6, 6, 'rgba(255,255,255,.5)') + D.pic(X.pick(), x, 3, 4.4) + '</g>'; } SH.set(X.started() ? b : '');
          if (X.started()) { draw(); return; }
          if (H.idle) H.idle();
          var f3 = fold(NET, CROSS, k), C = cam(-34 * k, 90 - 58 * k, 14 * (1 + 0.6 * k), 0, 0), pts = []; f3.forEach(function (f) { f.forEach(function (p) { pts.push(C(p)); }); }); var bx = pts.map(function (p) { return p[0]; }), by = pts.map(function (p) { return p[1]; }), C2 = cam(-34 * k, 90 - 58 * k, 14 * (1 + 0.6 * k), 50 - (Math.min.apply(null, bx) + Math.max.apply(null, bx)) / 2, 58 - (Math.min.apply(null, by) + Math.max.apply(null, by)) / 2), at = C2([1.5, 1.5, 0]);
          var F = f3.map(function (f) { var q = P2(C2, f), up = area(q.map(function (p) { return [p[0], -p[1]]; })) > 0; return { p: f, c: up ? '#f0c793' : RED, more: 'stroke="' + (up ? '#9a6231' : '#8f2a14') + '" stroke-width=".55"' }; });
          V.set(paint(C2, F.slice(0, 1)) + (X.step() && k < 0.97 ? D.pic(X.pick(), at[0], at[1] - 4 * k, 11, 'class="k-bob"') : '') + paint(C2, F.slice(1)) + (X.step() ? '' : K.txt(50, 95, 'one flat box, no cargo yet', 3.8, '#ffffff')));
        };
        H.win = function () { ['along', 'back', 'up', 'empty', 'less1', 'less', 'more', 'more1', 'turn'].forEach(function (id) { if (st.sprites[id]) st.sprites[id].hide(); }); win(); if (X.index === X.total - 1) fx.finale(X, SKINS); };
        // a finished parcel is a toy: fling it and it spins, or it leans and springs back. A knock on it gets an answer from inside
        var was = null, vel = 0, far = 0, home = -32, knocks = 0, px = function (e) { var b = st.el.getBoundingClientRect(), u = b.width / 100; return [(e.clientX - b.left) / u, (e.clientY - b.top) / u]; };
        st.el.addEventListener('pointerdown', function (e) { var q = px(e); if (X.demo || !X.won() || !H.nudge || q[1] < 34 || q[1] > 94) return; was = q[0]; vel = 0; far = 0; e.preventDefault(); });
        st.el.addEventListener('pointermove', function (e) { if (was == null) return; var q = px(e), dx = q[0] - was; was = q[0]; far += Math.abs(dx); vel = dx; if (far > 1) H.nudge(dx); });
        ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (t) { st.el.addEventListener(t, function () {
          if (was == null) return; was = null; if (far < 2) { knocks += 1; sound(knocks % 2 ? 'chop' : 'toot'); fx.punch(st, 50, 64, 1.05); fx.boom(st, 'dust', 50, 82, { n: 10 }); X.say((spec.bench === 'print' ? ['Solid all the way through. Nice.', 'Still warm from the printer.', 'The boss already wants two more.'] : ['Knock knock. Something inside knocked back.', 'It rattles. That is normal. Mostly.', 'This side up. Probably.', 'The boss says: stop shaking the merchandise.', 'It hums a little. Nobody packed a humming thing.'])[(knocks - 1) % (spec.bench === 'print' ? 3 : 5)]); return; }
          sound('air'); var n = 0, sp = 0, y = H.round ? 0 : H.nudge(0); if (fx.calm) return; (function go() { if (was != null || !st.el.isConnected) return; if (H.round) { vel *= 0.955; if (Math.abs(vel) < 0.06) return; H.nudge(vel); } else { sp = (sp + (home - y) * 0.16) * 0.84; y += sp; H.nudge(0, y); if (Math.abs(sp) < 0.05 && Math.abs(home - y) < 0.2) return; } if (n++ < 140) X.sk.after(26, go); })();
        }); });
        return H;
      }
    });
  });
})();
