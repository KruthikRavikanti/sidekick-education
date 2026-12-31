/* Sidekick game shell: toastdivers. Belly Flop Toast: slices of toast with swim goggles dive off a toaster onto butter. It sits on core.js, look.js, pieces.js.
   Toast always lands on its butter side. The butter has to be just the shape that the slices make TOGETHER.
     pull: [2, 'sq']            2 square slices will jump arm in arm. Pull a pat of butter into the shape they make. 'sq' (1 by 1) or 'rect' (2 by 1), 2 or 3 slices
                                Every rectangle that they can really fill counts. The slip: two squares make a bigger square. The shell makes it itself.
     team: 'square'             the butter is there: 'square', 'rect' or 'circle'. Pick slices that cover all of it when they jump. Every team that fits counts.
     tray: ['sq', 'rect', 'half', 'round']      the four slices to pick from: sq, rect, tri, half, round. The slip: two small squares for one big square. Made by the shell.
     tower: ['cyl', 'cone']     a diving tower out of dough, from the ground up: cyl, cone, cube, box. 2 or 3 of them. Cut a flat shape, then pull it up into a solid.
                                The slip: a cone is a triangle and a cylinder is a rectangle. The shell makes it itself. It looks right until the tower turns.
   Round keys: pull, team (with tray) or tower; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), toppings (six emoji), wall ('mint', 'peach' or 'night'), rounds (3 to 6). */
(function () {
  'use strict';
  // the warm-up answers a rub or a pull as well as a tap: that is what a finger does first
  var rub = function (X) { var q = X.stage.sprites.play, el = q && q.el, p = null, go = 0, got = 0; if (!el) return; el.addEventListener('pointerdown', function (e) { p = [e.clientX, e.clientY]; go = got = 0; }); el.addEventListener('pointermove', function (e) { if (!p) return; go += Math.abs(e.clientX - p[0]) + Math.abs(e.clientY - p[1]); p = [e.clientX, e.clientY]; if (go > 80) { go = 0; got += 1; el.click(); } }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { el.addEventListener(n, function () { if (p && !got && go > 14) el.click(); p = null; }); }); };
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#4b2a1a', TAU = Math.PI * 2, WALL = 'mint';
  var WALLS = { mint: ['#bfe9dc', '#e6f7ee', '#3f86d8', '#7ec8f5'], peach: ['#ffd9bd', '#fff0df', '#2fa58c', '#8fd6ff'], night: ['#4a4f8f', '#8d86c4', '#d3566a', '#232a63'] };
  var r2 = function (v) { return Math.round(v * 100) / 100; }, clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, ease = function (k) { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };

  /* ---- a slice of toast. The points are in units, around the middle of the slice. foot: from the middle down to the ground */
  var arcs = function (r, a, b, n, y) { var o = [], i; for (i = 0; i <= n; i++) { var q = a + (b - a) * i / n; o.push([r * Math.cos(q), (y || 0) + r * Math.sin(q)]); } return o; };
  var SLICE = {
    sq: { p: [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]], w: 1, left: 0.5, foot: 0.5, area: 1, name: 'square', many: 'squares', f: [0, -0.06] },
    rect: { p: [[-1, -0.5], [1, -0.5], [1, 0.5], [-1, 0.5]], w: 2, left: 1, foot: 0.5, area: 2, name: 'rectangle', many: 'rectangles', f: [0, -0.06] },
    tri: { p: [[-0.667, 0.667], [1.333, 0.667], [-0.667, -1.333]], w: 2, left: 0.667, foot: 0.667, area: 2, name: 'triangle', many: 'triangles', f: [-0.08, 0.1] },
    half: { p: arcs(1, Math.PI, TAU, 18, 0.45), w: 2, left: 1, foot: 0.45, area: 1.57, name: 'half circle', many: 'half circles', f: [0, 0.02] },
    round: { p: arcs(0.5, 0, TAU, 24, 0), w: 1, left: 0.5, foot: 0.5, area: 0.785, name: 'circle', many: 'circles', f: [0, -0.04] }
  };
  var goggles = function (x, y, s, mood) {
    var m = mood === 'wow' ? D.oval(0, 3.3, 0.9, 1.2, '#7a2c1c') : mood === 'sad' ? D.path('M-1.500 4q1.500 -1.400 3 0', 'none', 'stroke="#5c2b17" stroke-width=".7"') : D.path('M-1.900 2.500q1.900 2.300 3.800 0z', '#7a2c1c');
    return P.at(x, y, s, D.circ(-1.8, 0, 1.75, '#ffffff', 'stroke="#2f7fd1" stroke-width=".75"') + D.circ(1.8, 0, 1.75, '#ffffff', 'stroke="#2f7fd1" stroke-width=".75"') + D.circ(-1.6, mood === 'wow' ? -0.3 : 0.2, 0.72, '#2a1838') + D.circ(1.6, mood === 'wow' ? -0.3 : 0.2, 0.72, '#2a1838') + D.circ(-1.3, -0.2, 0.25, '#fff') + D.circ(1.9, -0.2, 0.25, '#fff') + D.oval(-3.5, 2.4, 0.8, 0.5, '#e9825a', 'opacity=".55"') + D.oval(3.5, 2.4, 0.8, 0.5, '#e9825a', 'opacity=".55"') + m);
  };
  // o: turn (degrees), mood, legs, butter (the butter side is up), arms, flat (no face: for a key)
  var slice = function (t, x, y, u, o) {
    o = o || {}; var q = SLICE[t], g = P.grad(o.butter ? ['#fff3b8', '#ffd94f'] : ['#fbe2ad', '#efc27a']), pts = q.p.map(function (a) { return [a[0] * u, a[1] * u]; }), in1 = q.p.map(function (a) { return [a[0] * u * 0.82 + q.f[0] * u * 0.1, a[1] * u * 0.82 + q.f[1] * u * 0.4]; }), s = g.def, fs = u / 12 * (t === 'round' ? 0.82 : 1);
    if (o.legs) [-1, 1].forEach(function (k) { var lx = (t === 'tri' ? 0.25 : 0) * u + k * u * 0.2; s += D.path('M' + r2(lx) + ' ' + r2(q.foot * u - 0.4) + 'v2.200h' + r2(k * 1.2), 'none', 'stroke="#8a4f28" stroke-width=".9"'); });
    if (o.arms) [[-q.left * u, -1], [(q.w - q.left) * u, 1]].forEach(function (a) { var ay = t === 'tri' && a[1] > 0 ? q.foot * u - 2 : 1; s += D.path('M' + r2(a[0]) + ' ' + r2(ay) + 'l' + r2(a[1] * 2) + ' -2.200', 'none', 'stroke="#8a4f28" stroke-width=".9"') + D.circ(a[0] + a[1] * 2.2, ay - 2.5, 0.8, '#8a4f28'); });
    s += D.poly(pts, '#a9642c', 'stroke="#a9642c" stroke-width="' + r2(u * 0.06) + '"') + D.poly(in1, g.url, 'stroke="' + (o.butter ? '#ffd94f' : '#efc27a') + '" stroke-width="' + r2(u * 0.08) + '"');
    if (!o.flat) s += D.line(q.f[0] * u - 3.6 * fs, q.f[1] * u, q.f[0] * u + 3.6 * fs, q.f[1] * u, '#2f7fd1', 0.9 * fs) + goggles(q.f[0] * u, q.f[1] * u, fs, o.mood);
    return '<g transform="translate(' + r2(x) + ' ' + r2(y) + ') rotate(' + r2(o.turn || 0) + ')">' + s + '</g>';
  };
  var butter = function (x, y, w, h, more) { var g = P.grad(['#fff2a6', '#ffd63f']); return g.def + D.rect(x + 0.5, y + 1.7, w, h, 'rgba(30,40,80,.25)', 1.6) + D.rect(x, y + 1, w, h, '#e0a91b', 1.6) + D.rect(x, y, w, h, g.url, 1.6, more || '') + D.rect(x + 1.2, y + 1, Math.max(0, w - 2.4), 1.1, '#ffffff', 0.55, 'opacity=".75"'); };
  var mug = function (t, k) { return D.oval(85, 88.4, 12.6, 10.4, 'rgba(30,40,80,.22)') + D.path('M94 79.500q8.500 -2 7.500 5t-9 5', 'none', 'stroke="#ffffff" stroke-width="2.600"') + D.oval(85, 86, 12, 10.4, '#ffffff', 'stroke="#d8e2ee" stroke-width=".6"') + D.oval(85, 86, 10.2, 8.7, '#7a4527') + D.oval(85, 85.2, 9, 7.2, '#96592f') + [[80, 82.4, 9], [89, 88.6, -14], [90, 81.6, 24]].map(function (m, i) { return P.at(m[0], m[1] + Math.sin((t || 0) * 2 + i) * 0.3 * (k || 1), 1, '<g transform="rotate(' + m[2] + ')">' + D.rect(-1.7, -1.4, 3.4, 2.8, '#fff6ee', 0.9, 'stroke="#ecd3c0" stroke-width=".35"') + '</g>'); }).join(''); };
  // the crowd: one more egg after every round
  var eggs = function (n, t, up) { var s = '<g transform="translate(75.500 73.500) scale(1.250)">', i; for (i = 0; i < Math.min(5, n); i++) { var x = i * 4.5, y = -(i % 2) * 1.3, hop = up ? Math.abs(Math.sin(t * 7 + i)) * 1.8 : 0; s += D.path('M' + (x - 2) + ' ' + y + 'h4l-.7 -2h-2.600z', ['#ff7a59', '#3fb6a8', '#8d6be8', '#ffb52e', '#4d9de0'][i]) + P.at(x, y - 4.4 - hop, 1, D.oval(0, 0, 2.3, 3, '#fffaf0', 'stroke="#e5cfae" stroke-width=".35"') + P.face(0, -0.4, 0.42, up ? 'wow' : 'happy')) + D.path('M' + (x - 2.4) + ' ' + (y - 2.6) + 'h4.800q-.4 1.600 -2.400 1.600t-2.400 -1.600z', ['#ff7a59', '#3fb6a8', '#8d6be8', '#ffb52e', '#4d9de0'][i]); } return s + '</g>'; };

  K.look('toastdivers', { world: 'none|none|0||wood|2', host: '🍞', fx: 'splash',
    face: function (m) { return D.oval(50, 95, 30, 4, 'rgba(60,30,10,.16)') + '<g transform="translate(50 ' + (m === 'yay' ? 48 : 54) + ')' + (m === 'oh' ? ' rotate(-7)' : '') + '">' + D.path('M-31 -20q-7 -20 13 -20h36q20 0 13 20v50q0 8 -8 8h-46q-8 0 -8 -8z', '#a9642c') + D.path('M-26 -18q-4 -16 10 -16h32q14 0 10 16v46q0 5 -5 5h-42q-5 0 -5 -5z', '#fbdca2') + D.path('M-31 -8h62', 'none', 'stroke="#2f7fd1" stroke-width="6"') + goggles(0, -8, 6.4, m === 'oh' ? 'wow' : 'happy') + '</g>'; },
    art: function (p) {
      var c = WALLS[WALL] || WALLS.mint, T = p.T, t0 = p.top, ty = t0 + 57, g = P.grad([c[0], c[1]]), w = P.grad([c[3], '#fff3d6']), s = g.def + w.def + D.rect(0, 0, 100, T, g.url), i, j;
      for (i = 0; i < 9; i++) for (j = 0; j < 4; j++) s += D.rect(i * 12 - 4 + (j % 2) * 6, t0 + 29 + j * 7.2, 11.4, 6.6, '#ffffff', 0.8, 'opacity=".28"');
      s += D.rect(5, 2, 34, 23, '#ffffff', 1.6) + D.rect(6.6, 3.6, 30.8, 19.8, w.url, 0.8) + (WALL === 'night' ? P.moon(28, 10, 3.4) : P.sun(28, 11, 3)) + D.path('M6.600 20q8 -6 15 -1t15.800 -2v6.400h-30.800z', WALL === 'night' ? '#39407c' : '#8fcf86') + D.line(22, 3.6, 22, 23.4, '#ffffff', 1.1) + D.path('M3 1h38v3q-19 6 -38 0z', c[2]);
      s += D.rect(54, 14, 42, 1.8, '#b9824e', 0.6) + P.jar(62, 14, 8, 9, 0.8, '#e4572e', '#8a5f3a') + P.jar(73, 14, 7, 7.5, 0.7, '#ffb703', '#8a5f3a') + D.oval(87, 13.6, 4.4, 1, '#8a5f3a') + P.flower(87, 13.6, 1.2, '#ff8fb0');
      var cl = P.grad([P.light(c[2], 0.16), c[2]]); s += cl.def + D.rect(0, ty, 100, T - ty, cl.url); for (i = 0; i < 11; i++) s += D.rect(i * 10 - 1, ty, 4.6, T - ty, '#ffffff', 0, 'opacity=".2"'); for (j = 0; j < 9; j++) s += D.rect(0, ty + 2 + j * 9, 100, 4.2, '#ffffff', 0, 'opacity=".2"');
      return s + D.rect(0, ty, 100, 1.1, '#ffffff', 0, 'opacity=".55"');
    } });

  /* ---- which slices fill which butter. The butter is w by h little squares */
  var fits = function (w, h, team) {   // the places of the slices when they fill it, or null
    var n = { sq: 0, rect: 0, tri: 0 }, bad = false, out = [], cell = {}, x, y, free = function (a, b) { return a < w && b < h && !cell[a + ',' + b]; }, take = function (a, b) { cell[a + ',' + b] = 1; }; team.forEach(function (t) { if (n[t] == null) bad = true; else n[t] += 1; });
    if (bad || n.tri % 2 || n.sq + 2 * n.rect + 2 * n.tri !== w * h) return null; if (n.tri && (h !== 2 || n.tri > w)) return null;
    for (x = 0; x < n.tri; x += 2) { out.push({ t: 'tri', x: x + 0.667, y: 1.333, turn: 0 }, { t: 'tri', x: x + 1.333, y: 0.667, turn: 180 }); [0, 1].forEach(function (a) { take(x + a, 0); take(x + a, 1); }); }
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { if (!free(x, y)) continue; if (n.rect && free(x + 1, y)) { n.rect -= 1; take(x, y); take(x + 1, y); out.push({ t: 'rect', x: x + 1, y: y + 0.5, turn: 0 }); } else if (n.rect && free(x, y + 1)) { n.rect -= 1; take(x, y); take(x, y + 1); out.push({ t: 'rect', x: x + 0.5, y: y + 1, turn: 90 }); } else if (n.sq) { n.sq -= 1; take(x, y); out.push({ t: 'sq', x: x + 0.5, y: y + 0.5, turn: 0 }); } else return null; }
    return out;
  };
  var copies = function (t, n) { var o = [], i; for (i = 0; i < n; i++) o.push(t); return o; }, PADS = { square: [2, 2], rect: [3, 2], circle: [2, 2] };
  var place = function (r, d) { if (r.job === 'pull') return fits(d.w, d.h, copies(r.t, r.n)); if (r.pad === 'circle') return d.team.length === 2 && d.team.every(function (t) { return t === 'half'; }) ? [{ t: 'half', x: 1, y: 0.55, turn: 0 }, { t: 'half', x: 1, y: 1.45, turn: 180 }] : null; return fits(PADS[r.pad][0], PADS[r.pad][1], d.team); };
  // side by side, the way they stand on the toaster
  var row = function (team, u) { var x = 0, o = team.map(function (t) { var q = { t: t, x: x + SLICE[t].left, w: SLICE[t].w }; x += SLICE[t].w; return q; }); o.wide = x; return o; };
  var SLIP = { square: 'sq', rect: 'rect', circle: 'round' };

  /* ---- solids out of dough. A foot is a flat shape, seen from above: [x, z]. Pulled up flat, or up to a tip */
  var FOOT = { round: arcs(1, 0, TAU * 35 / 36, 35), square: [[-0.75, -0.75], [0.75, -0.75], [0.75, 0.75], [-0.75, 0.75]], tri: [[-1.05, 0.62], [0, -1.15], [1.05, 0.62]], rect: [[-1.05, -0.55], [1.05, -0.55], [1.05, 0.55], [-1.05, 0.55]] };
  var MADE = { 'round|flat': 'cyl', 'round|tip': 'cone', 'square|flat': 'cube', 'rect|flat': 'box', 'tri|flat': 'wedge', 'square|tip': 'pyr', 'rect|tip': 'pyr', 'tri|tip': 'pyr' }, FROM = { cyl: ['round', 'flat'], cone: ['round', 'tip'], cube: ['square', 'flat'], box: ['rect', 'flat'] };
  var SOLID = { cyl: 'cylinder', cone: 'cone', cube: 'cube', box: 'box', wedge: 'wedge', pyr: 'pyramid' }, HIGH = 1.5, FLIP = 0.32;
  var solid = function (foot, lift, x, y, s, k, turn, tilt, c) {   // k: how far it is pulled up, 0 to 1. y: the middle of its foot
    var c0 = Math.cos(turn), s0 = Math.sin(turn), ct = Math.cos(tilt), st = Math.sin(tilt), h = HIGH * k, tip = lift === 'tip' ? 1 - 0.96 * k : 1, n = FOOT[foot].length, many = n > 8, i, out = '';
    var at = function (q, v, m) { var X = (q[0] * c0 - q[1] * s0) * m, Z = (q[0] * s0 + q[1] * c0) * m; return [x + X * s, y + Z * s * st - v * s * ct]; }, lo = FOOT[foot].map(function (q) { return at(q, 0, 1); }), hi = FOOT[foot].map(function (q) { return at(q, h, tip); });
    out += D.poly(lo, P.dark(c, 0.3), 'stroke="' + P.dark(c, 0.3) + '" stroke-width=".5"');
    for (i = 0; i < n; i++) { var j = (i + 1) % n, f = [lo[i], lo[j], hi[j], hi[i]], a = 0, m; for (m = 0; m < 4; m++) { var p = f[m], q = f[(m + 1) % 4]; a += p[0] * q[1] - q[0] * p[1]; } if (a < 0.01) continue; var e = [FOOT[foot][j][0] - FOOT[foot][i][0], FOOT[foot][j][1] - FOOT[foot][i][1]], l = Math.sqrt(e[0] * e[0] + e[1] * e[1]), nx = (e[1] * c0 + e[0] * s0) / l, lit = nx * -0.75, col = lit > 0 ? P.light(c, lit * 0.5) : P.dark(c, -lit * 0.42); out += D.poly(f, col, 'stroke="' + (many ? col : P.dark(c, 0.36)) + '" stroke-width="' + (many ? 0.3 : 0.5) + '"'); }
    return out + D.poly(hi, P.light(c, 0.34), 'stroke="' + (tip < 0.2 ? P.dark(c, 0.1) : P.dark(c, many ? 0.12 : 0.36)) + '" stroke-width=".5"');
  };
  // a whole tower. list: [{ f, l, k }]. Returns the picture and the height of its top
  var tower = function (list, x, y, s, turn, tilt, c) { var o = '', up = 0; list.forEach(function (q, i) { o += solid(q.f, q.l, x, y - up, s, q.k == null ? 1 : q.k, turn, tilt, i % 2 ? P.light(c, 0.16) : c); up += HIGH * (q.k == null ? 1 : q.k) * s * Math.cos(tilt); }); return { svg: o, top: y - up }; };
  var parts = function (r) { return r.parts.map(function (n) { return { f: FROM[n][0], l: FROM[n][1] }; }); }, looks = function (n) { return n === 'cone' || n === 'pyr' ? 'tip' : 'flat'; }, ROUNDISH = { cyl: 1, cone: 1 }, a1 = function (n) { return 'a ' + SOLID[n]; };
  var slipOf = function (n) { return n === 'cone' ? ['tri', 'tip'] : n === 'cyl' ? ['rect', 'flat'] : FROM[n]; };
  var same = function (made, part) { return made === part || (part === 'box' && made === 'cube'); };   // a cube is a box too
  var madeOf = function (d) { return d.list.map(function (q) { return MADE[q.f + '|' + q.l]; }); };

  S.shell.add('toastdivers', function (spec) {
    WALL = WALLS[spec.wall] ? spec.wall : 'mint';
    return K.build('toastdivers', spec, {
      picks: ['🍓', '🧀', '🍯', '🍌', '🫐', '🥑'], pickKey: 'toppings', pickLabel: 'Put this on the toaster', lines: ['Pick a sticker for the toaster!', 'Push the lever! Tap 3 times.'], intro: 'Pick a sticker for the toaster. Then push the lever!', host: '🍞', hostLabel: 'Toby the toast', emoji: '🍞', done: 'What a belly flop!', last: 'Last dive! You can do it.', askSize: 4.4, cheerAt: [50, 40], height: 117,
      like: function (r) { return r.job; },
      read: function (o, name) {
        var no = function (t) { fail('toastdivers', name + ' ' + t); }, r;
        if (o.pull) { r = { job: 'pull', n: o.pull[0], t: o.pull[1] }; if ((r.n !== 2 && r.n !== 3) || (r.t !== 'sq' && r.t !== 'rect')) no("needs `pull`: [2 or 3, 'sq' or 'rect']"); r.ans = r.t === 'sq' ? [r.n, 1] : r.n === 2 ? [2, 2] : [2, 3]; r.slip = r.t === 'sq' ? [2, 2] : [4, 2]; return r; }
        if (o.team) { r = { job: 'team', pad: o.team, tray: o.tray || { square: ['sq', 'rect', 'tri', 'half'], rect: ['rect', 'sq', 'half', 'tri'], circle: ['round', 'tri', 'half', 'sq'] }[o.team] }; if (!PADS[r.pad]) no("needs `team`: 'square', 'rect' or 'circle'"); if (!Array.isArray(r.tray) || r.tray.length !== 4 || r.tray.some(function (t) { return !SLICE[t]; }) || r.tray.indexOf(SLIP[r.pad]) < 0) no('needs `tray`: four slices, and one has the shape of the butter'); r.ans = [['half', 'half'], ['tri', 'tri'], ['rect', 'rect'], ['rect', 'rect', 'rect'], ['sq', 'sq', 'sq', 'sq']].filter(function (t) { return r.tray.indexOf(t[0]) >= 0 && place(r, { team: t }); })[0]; r.slip = copies(SLIP[r.pad], 2); if (!r.ans) no('has no team that fits'); return r; }
        r = { job: 'tower', parts: o.tower }; if (!Array.isArray(r.parts) || r.parts.length < 2 || r.parts.length > 3 || r.parts.some(function (n, i) { return !FROM[n] || (n === 'cone' && i < o.tower.length - 1); })) no('needs `tower`: 2 or 3 of cyl, cone, cube, box, with a cone only on top'); if (!r.parts.some(function (n) { return ROUNDISH[n]; })) no('needs a cone or a cylinder'); return r;
      },
      data: function (G) { return G.r.job === 'pull' ? { w: 1, h: 1 } : G.r.job === 'team' ? { team: [] } : { list: [], cut: '' }; },
      say: function (G) { return { pull: 'Pull the butter into the shape they make together.', team: 'Tap slices for one big jump. They must cover all the butter.', tower: 'Cut a flat shape. Then pull it up into a solid.' }[G.r.job]; },
      ask: function (G) { var r = G.r; return r.job === 'pull' ? r.n + ' ' + SLICE[r.t].many + ' jump arm in arm. What shape do they make?' : r.job === 'team' ? 'Make one big ' + (r.pad === 'rect' ? 'rectangle' : r.pad) + '! Who jumps together?' : r.parts.length === 2 ? 'Build it: ' + a1(r.parts[1]) + ' on ' + a1(r.parts[0]) + '.' : 'Build it from the ground: ' + r.parts.map(function (n) { return SOLID[n]; }).join(', ') + '.'; },
      action: function (G) { return G.r.job === 'tower' ? 'Climb and turn!' : 'Belly flop!'; },
      win: function (G) { var r = G.r; return r.job === 'pull' ? (r.t === 'sq' ? r.n + ' squares in a row make a long rectangle, not a bigger square.' : r.n === 2 ? '2 rectangles can make a square or a longer rectangle.' : '3 rectangles fit together and make one bigger rectangle.') : r.job === 'team' ? { square: 'All covered! A square can be made of triangles, rectangles or small squares.', rect: 'All covered! Small shapes fill a big rectangle when there are enough.', circle: 'All covered! Two half circles make one circle.' }[r.pad] : 'The parts are ' + r.parts.map(a1).join(' and ') + '.'; },
      why: function (G) { var r = G.r; return r.job === 'pull' ? 'That is the same shape, only bigger. ' + r.n + ' ' + SLICE[r.t].many + ' do not fill it.' : r.job === 'team' ? { square: 'Two small squares are long, not a big square. Some butter is left!', rect: 'Two rectangles do not fill it. Some butter is left!', circle: 'Small circles do not make a big circle. Try another shape!' }[r.pad] : r.parts.indexOf('cone') >= 0 ? 'It only looks right from the front. A cone has a round foot!' : 'It only looks right from the front. A cylinder has a round foot!'; },
      tell: function (G, d) {
        var r = G.r; if (r.job !== 'tower') { if (trap(r, d)) return null; var a = r.job === 'pull' ? d.w * d.h : r.pad === 'circle' ? 3.14 : PADS[r.pad][0] * PADS[r.pad][1], b = (r.job === 'pull' ? copies(r.t, r.n) : d.team).reduce(function (n, t) { return n + SLICE[t].area; }, 0); return b > a + 0.1 ? 'Crunch! ' + (r.job === 'pull' ? 'The butter is too small for ' + r.n + ' slices.' : 'Too many slices. Some land on the table.') : b < a - 0.1 ? 'Too much butter! They slide right into the cocoa.' : 'These do not fit together in that shape.'; }
        var m = madeOf(d), i; if (trap(r, d)) return null; for (i = 0; i < r.parts.length; i++) if (!same(m[i], r.parts[i])) return !m[i] ? 'The tower needs ' + r.parts.length + ' solids. Look at the photo.' : (i ? 'Above that comes ' : 'It starts with ') + a1(r.parts[i]) + '.'; return 'That is one solid too many.';
      },
      how: function (G) { var r = G.r; return r.job === 'pull' ? ['These slices will jump side by side.', 'Pull the butter to the shape they make.'] : r.job === 'team' ? ['Here is the butter. Tap who should jump.', 'Together they have to cover it all.'] : ['Cut a flat shape first.', { at: 1, say: 'Then pull it up: flat on top, or to a tip.' }]; },
      lesson: function (G) {
        var r = G.r; if (r.job === 'pull') return r.t === 'sq' ? [r.n + ' squares side by side: only one slice tall.', { at: 1, say: 'So the butter gets longer, but not taller. A rectangle!' }] : r.n === 2 ? ['Put one rectangle on top of the other.', { at: 1, say: 'Now it is as long as it is tall. A square!' }] : ['Put the rectangles on top of each other.', { at: 1, say: 'One slice long and three slices tall. A bigger rectangle!' }];
        if (r.job === 'team') return [{ square: 'Two small squares are long. That is no big square.', rect: 'Two rectangles are not enough. Look what is left.', circle: 'Small circles stay small circles. Look for curved halves.' }[r.pad], { at: r.ans.length - 1, say: r.ans[0] === 'tri' ? 'Two triangles, long side to long side: a square!' : r.pad === 'circle' ? 'Two half circles, flat side to flat side: a circle!' : 'Put them together until all is covered.' }];
        var lines = ['A photo is flat. The real tower is not!']; r.parts.forEach(function (n, i) { var t = n === 'cone' ? 'A cone stands on a circle and goes up to a tip.' : 'A cylinder stands on a circle and is flat on top.'; if (ROUNDISH[n] && r.parts.indexOf(n) === i) lines.push(i ? { at: i * 2, say: t } : t); }); return lines;
      },
      steps: function (G, slip) {
        var r = G.r, out = []; if (r.job === 'pull') { var a = slip ? r.slip : r.ans; if (a[0] > 1) out.push({ tap: 'wide', times: a[0] - 1 }); if (a[1] > 1) out.push({ tap: 'tall', times: a[1] - 1 }); return out; }
        if (r.job === 'team') return (slip ? r.slip : r.ans).map(function (t) { return { tap: 'who_' + t }; });
        r.parts.forEach(function (n) { var q = slip ? slipOf(n) : FROM[n]; out.push({ tap: 'cut_' + q[0] }, { tap: q[1] }); }); return out;
      },
      check: function (r, d) { return r.job === 'tower' ? built(r, d) : !!place(r, d); },
      trap: trap,
      ready: function (r, d) { return r.job === 'pull' ? d.moved : r.job === 'team' ? d.team.length > 0 : d.list.length > 0 && !d.cut; },
      scene: function (X) { return { pull: pull, team: team, tower: build }[X.r.job](X); }
    });
  });
  function built(r, d) { var m = madeOf(d); return !d.cut && m.length === r.parts.length && r.parts.every(function (n, i) { return same(m[i], n); }); }
  function trap(r, d) {
    if (r.job === 'tower') { var m = madeOf(d); return !d.cut && m.length === r.parts.length && !built(r, d) && r.parts.every(function (n, i) { return same(m[i], n) || (ROUNDISH[n] && !ROUNDISH[m[i]] && m[i] !== 'wedge' && looks(m[i]) === looks(n)); }); }
    if (place(r, d)) return false; if (r.job === 'pull') return r.t === 'sq' ? d.w === d.h && d.w > 1 : d.w === 4 && d.h === 2;
    return d.team.length >= 2 && d.team.every(function (t) { return t === SLIP[r.pad]; }) && d.team.length * SLICE[SLIP[r.pad]].area < PADS[r.pad][0] * PADS[r.pad][1];
  }

  /* ---- what all three share */
  function base(X) {
    var st = X.stage, B = { go: null, clock: 0, keys: [] }; B.loop = function (fn) { var last = 0, go = function (t) { if (!st.el.isConnected) return; var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t; B.clock += dt; fn(dt); requestAnimationFrame(go); }; if (!fx.calm) requestAnimationFrame(go); };
    B.V = K.view(X, 0, 26, 100, 90, 3); var sp = st.sprite({ html: '<svg viewBox="0 26 100 90" style="width:100%;height:100%;overflow:visible"><g data-l="a"></g></svg>', w: 100, h: 90, x: 50, y: 71, z: 20, label: 'The jump' }); sp.el.style.pointerEvents = 'none'; X.g(sp); B.air = sp.el.querySelector('[data-l]');
    B.add = function (k) { B.keys.push(k); return k; }; B.show = function (on) { B.keys.forEach(function (k) { if (on && X.started() && (!k.when || k.when())) k.show(); else k.hide(); }); };
    B.crowd = function () { return eggs(X.memo.eggs || 0, B.clock, X.won()); }; B.more = function () { if (!X.demo) X.memo.eggs = (X.memo.eggs || 0) + 1; };
    var toy = function (n) { return '<svg viewBox="-36 -34 72 52" style="pointer-events:none;width:100%;height:100%;overflow:visible">' + slice('sq', -13, -6 - n * 4.4, 17, { mood: n ? 'wow' : 'happy', turn: n * -3 }) + slice('sq', 13, -6 - n * 4.4, 17, { mood: 'happy', turn: n * 3 }) + toaster(0, 0, 68, 16, X.pick(), n) + '</svg>'; };
    X.play({ html: toy(0), w: 78, h: 56, x: 50, y: 66, label: 'The toaster', hand: [82, 72], onTap: function (n, sp2) { sp2.set({ html: toy(n), w: 78, h: 56 }); fx.boom(st, 'dust', 50, 58, { n: 6 + n * 5 }); sound(n === 3 ? 'ding' : 'tick'); if (n === 3) fx.shake(st, 0.6); } }); rub(X);
    return B;
  }
  function toaster(x, y, w, h, pic, down) {   // x: the middle, y: the top
    var g = P.grad(['#ff8a72', '#e2483c', '#b52f2b']), m = P.grad(['#ffffff', '#b9c6d6', '#eef4fa']); return g.def + m.def + D.oval(x, y + h + 1, w * 0.5, 1.6, 'rgba(30,40,80,.25)') + D.rect(x - w / 2 + 4, y + h - 1, 6, 2.6, '#3b3347', 1) + D.rect(x + w / 2 - 10, y + h - 1, 6, 2.6, '#3b3347', 1) + D.rect(x - w / 2, y, w, h, g.url, 4.4) + D.rect(x - w / 2, y, w, 3, m.url, 1.5) + D.rect(x - w / 2 + 6, y + 0.7, w - 12, 1.5, '#3b3347', 0.7) + D.rect(x - w / 2 + 7, y + 1, w - 14, 0.8, '#ff9a3d', 0.4, 'class="k-glow"') + D.rect(x - w / 2 + 3, y + 4.4, w - 22, 1.2, '#ffffff', 0.6, 'opacity=".5"')
      + D.circ(x - w / 2 + 9, y + h * 0.62, 2.5, '#fff3e0', 'stroke="#8f2a26" stroke-width=".5"') + D.line(x - w / 2 + 9, y + h * 0.62, x - w / 2 + 10.4, y + h * 0.62 - 1.4, '#8f2a26', 0.7) + D.rect(x + w / 2 - 8, y + 4.6, 1.6, h - 6.6, '#7e221f', 0.8) + D.rect(x + w / 2 - 10.4, y + 5 + (down || 0) * (h - 9.6) / 3, 6.4, 3, m.url, 1.2, 'stroke="#8f9bb0" stroke-width=".4"') + (pic ? D.circ(x, y + h * 0.62, h * 0.32, '#fff3e0') + D.pic(pic, x, y + h * 0.62, h * 0.5) : '');
  }

  /* the jump of the slices. go.list: [{ t, from: [x, y], to: [x, y], turn }], u. end: 'ok', 'slide' (too much butter) or 'crunch' */
  function jumps(X, B) {
    var st = X.stage; B.jump = function (list, u, end, then) { B.go = { t: 0, list: list, u: u, end: end, then: then }; B.show(false); sound('toot'); X.draw(); if (fx.calm) { B.go.t = 1.3; B.fly(0); B.go.t = 9; B.fly(0); } };
    B.home = function () { if (!B.go) return; B.go = null; B.air.innerHTML = ''; B.show(true); };
    B.fly = function (dt) {
      var go = B.go, s = '', t, u = go.u, k, land = 1.25; go.t += dt; t = go.t; k = clamp((t - 0.25) / (land - 0.25), 0, 1);
      if (k >= 1 && !go.hit) { go.hit = true; var mx = go.list.reduce(function (a, q) { return a + q.to[0]; }, 0) / go.list.length, my = go.list[0].to[1]; if (go.end === 'crunch') { fx.boom(st, 'dust', mx, my, { n: 34, size: 1.3, colors: ['#a9642c', '#efc27a', '#7a4522'] }); sound('chop'); fx.shake(st, 1); } else { fx.boom(st, 'splash', mx, my, { n: 30, colors: ['#fff2a6', '#ffd63f', '#f2b81e'] }); sound(go.end === 'ok' ? 'yes' : 'pop'); fx.shake(st, 0.7); if (go.end === 'ok') fx.boom(st, 'confetti', mx, my - 10, { n: 40 }); } }
      go.list.forEach(function (q, i) {
        var x = q.from[0] + (q.to[0] - q.from[0]) * ease(k), y = q.from[1] + (q.to[1] - q.from[1]) * k - Math.sin(Math.PI * k) * 20, turn = k < 1 ? (q.turn || 0) * k + 360 * ease(k) : q.turn || 0, z = u, mood = k < 1 ? 'wow' : 'happy';
        if (t < 0.25) { y += Math.sin(t / 0.25 * Math.PI) * 1.4; mood = 'happy'; }
        if (k >= 1 && go.end === 'slide') { var g2 = clamp((t - land - 0.25 - (go.list.length - 1 - i) * 0.1) / 0.75, 0, 1); x += (81 + (i % 2) * 7 - x) * g2 * g2; y += (84 + (i % 3) * 3 - y) * g2 * g2; turn += g2 * 200; z = u * (1 - 0.45 * g2); mood = 'wow'; if (g2 >= 1 && !q.wet) { q.wet = true; fx.boom(st, 'splash', 85, 84, { n: 18, colors: ['#96592f', '#7a4527', '#c98a5a'] }); sound('pop'); } if (g2 >= 1) y += Math.sin(t * 4 + i) * 0.7; }
        if (k >= 1 && go.end === 'crunch') { mood = 'sad'; turn += Math.sin(clamp(t - land, 0, 0.5) * 40) * 5; }
        if (k >= 1 && go.end === 'ok') { var sq = Math.max(0, 0.35 - (t - land)); z = u * (1 + sq * 0.25); y -= X.won() && t > land + 1 ? Math.abs(Math.sin(t * 5 + i)) * 0.5 : 0; }
        s += slice(q.t, x, y, z, { turn: turn, mood: mood, arms: k < 1 && u > 11 });
      });
      if (t > land + 1.1 && !go.done) { go.done = true; if (go.then) go.then(); }
      B.air.innerHTML = s; if (go.end !== 'ok' && t > land + 2.6) { B.home(); X.draw(); }
    };
  }
  var standing = function (list, u, top, wide) { var gap = wide ? (wide - list.wide * u) / list.length : 1.6, tot = list.wide * u + (list.length - 1) * gap, x0 = 50 - tot / 2; return list.map(function (q, i) { return [x0 + q.x * u + i * gap, top - SLICE[q.t].foot * u - 1.8]; }); };

  /* ---- pull: a pat of butter with a corner to pull */
  function pull(X) {
    var r = X.r, d = X.d, st = X.stage, B = base(X), MW = r.n * SLICE[r.t].w > 5 ? 6 : 5, U = MW > 5 ? 11 : 13, BX = 5, BY = 60.5, TOP = 46, live = function () { return X.started() && !X.won(); }, who = row(copies(r.t, r.n)), stand = standing(who, U, TOP, 80), from = null; jumps(X, B);
    var size = function (w, h) { B.home(); w = clamp(w, 1, MW); h = clamp(h, 1, 3); if (d.w === w && d.h === h) return; d.w = w; d.h = h; d.moved = true; sound('tick'); };
    B.add(X.key('wide', '<svg viewBox="0 0 30 10" style="width:24cqw;display:block">' + D.rect(1, 1.6, 9, 6.8, '#ffd63f', 1.2, 'stroke="#c98f10" stroke-width=".7"') + D.arrow(13, 5, 28, 5, INK, 1.5) + '</svg>', 25, 42, false, 'Pull the butter longer', function () { size(d.w % MW + 1, d.h); }, 5, 108, 13));
    B.add(X.key('tall', '<svg viewBox="0 0 30 12" style="width:24cqw;display:block">' + D.rect(4, 1, 10, 5, '#ffd63f', 1.2, 'stroke="#c98f10" stroke-width=".7"') + D.arrow(9, 7, 9, 11.8, INK, 1.4) + D.arrow(21, 1, 21, 11.4, INK, 1.5) + '</svg>', 75, 42, false, 'Pull the butter taller', function () { size(d.w, d.h % 3 + 1); }, 5, 108, 13));
    K.touch(st, { x: 1, y: 57, w: 71, h: 44, z: 11, on: function () { return live() && !B.go; }, start: function (p) { from = [p[0], p[1], d.w, d.h]; }, relative: true, value: function () { return d.w * 10 + d.h; }, want: function (x, y) { return clamp(Math.round(from[2] + (x - from[0]) / U), 1, MW) * 10 + clamp(Math.round(from[3] + (y - from[1]) / U), 1, 3); }, set: function (v) { size(Math.floor(v / 10), v % 10); X.say(X.askFor()); X.draw(); st.changed(); } });
    var pat = function (moving) {
      var w = d.w * U, h = d.h * U, s = butter(BX, BY, w, h), i, cx = BX + w, cy = BY + h; for (i = 1; i < d.w; i++) s += D.line(BX + i * U, BY + h - 1.8, BX + i * U, BY + h, '#c98f10', 0.5); for (i = 1; i < d.h; i++) s += D.line(BX, BY + i * U, BX + 1.8, BY + i * U, '#c98f10', 0.5);
      if (X.help && !X.won() && !moving) row(copies(r.t, r.n)).slice(0, r.n).forEach(function (q, k) { var a = r.t === 'sq' ? [k, 0] : [0, k]; s += D.rect(BX + a[0] * U + 0.8, BY + a[1] * U + 0.8, SLICE[r.t].w * U - 1.6, U - 1.6, 'none', 1, 'stroke="#a9642c" stroke-width=".9" stroke-dasharray="2 1.500"'); });
      if (!moving && !X.won()) s += D.circ(cx, cy + 0.6, 4.4, 'rgba(30,40,80,.25)') + D.circ(cx, cy, 4.2, '#ffffff', 'stroke="#c98f10" stroke-width=".9"') + D.arrow(cx, cy, cx + 2.9, cy, INK, 0.7) + D.arrow(cx, cy, cx, cy + 2.9, INK, 0.7) + D.arrow(cx, cy, cx - 2.9, cy, INK, 0.7) + D.arrow(cx, cy, cx, cy - 2.9, INK, 0.7);
      return s;
    };
    var still = function () { var s = B.crowd() + mug(B.clock) + pat(!!B.go) + toaster(50, TOP, 84, 11.4, X.pick(), B.go ? 3 : 0), i; if (!B.go) for (i = 0; i < who.length; i++) s += slice(r.t, stand[i][0], stand[i][1] + Math.sin(B.clock * 2.4 + i) * 0.35, U, { legs: true, mood: 'happy' }); if (X.won()) s += D.rect(BX, 102, 62, 8.4, '#ffffff', 4, 'stroke="#ffd63f" stroke-width=".9"') + K.txt(BX + 31, 107.6, d.w === d.h ? 'One square, butter side down!' : 'One rectangle, butter side down!', 3.6, INK); return s; };
    B.loop(function (dt) { if (!X.started()) return; if (B.go) B.fly(dt); B.V.set(still()); });
    var go = function (end, then) { var at = place(r, d), to, x = BX; if (!at) at = who.map(function (q) { var z = { t: q.t, x: q.x, y: 0.5 }; return z; }); to = at.map(function (q, i) { return { t: q.t, from: stand[i], to: [BX + q.x * U, BY + q.y * U], turn: q.turn || 0 }; }); B.jump(to, U, end, then); };
    return {
      draw: function () { if (X.started()) { B.show(!B.go && !X.won()); B.V.set(still()); } },
      point: function () { return B.go || (d.moved && !X.help) || (!X.help && X.teach < 1) ? null : X.help ? (place(r, d) ? null : [BX + r.ans[0] * U + 4, BY + r.ans[1] * U + 6]) : [BX + d.w * U + 4, BY + d.h * U + 7]; },
      miss: function () { go(d.w * d.h > r.n * SLICE[r.t].area ? 'slide' : 'crunch'); },
      win: function () { B.more(); go('ok', function () { if (X.solo && !X.demo) fx.finale(X); }); },
      begin: function () { X.draw(); }
    };
  }

  /* ---- team: the butter is on the table, the child sends the slices */
  function team(X) {
    var r = X.r, d = X.d, st = X.stage, B = base(X), U = 12, TOP = 50, live = function () { return X.started() && !X.won(); }, wh = PADS[r.pad], PX = 38 - wh[0] * U / 2, PY = 82 - wh[1] * U / 2; jumps(X, B);
    var add = function (t) { return function () { B.home(); var w = d.team.concat([t]).reduce(function (n, q) { return n + SLICE[q].w * U + 1.6; }, 0); if (w > 83) { sound('no'); X.say('The toaster is full!'); return; } d.team.push(t); d.moved = true; sound('pop'); }; };
    var icon = function (t) { return '<svg viewBox="-11.500 -7.500 23 15" style="width:17.500cqw;display:block">' + slice(t, t === 'tri' ? -3 : 0, t === 'tri' ? 2.9 : t === 'half' ? 1 : 0, t === 'tri' ? 8.4 : 9, { flat: true }) + '</svg>'; };
    r.tray.forEach(function (t, i) { B.add(X.key('who_' + t, icon(t), 10.5 + i * 20, 19, false, 'Send a ' + SLICE[t].name, add(t), 5, 108, 13)); });
    B.add(X.key('undo', '↩', 90.5, 16, false, 'Send the last one back', function () { B.home(); if (!d.team.length) { sound('no'); return; } d.team.pop(); sound('tick'); }, 5.4, 108, 13));
    var spots = function () { return standing(row(d.team), U, TOP); };
    K.touch(st, { x: 6, y: 25, w: 88, h: 25, z: 11, on: function () { return live() && !B.go && d.team.length > 0; }, tap: function (x, y) { var s = spots(), i, hit = -1; for (i = 0; i < s.length; i++) { var q = SLICE[d.team[i]]; if (x > s[i][0] - q.left * U && x < s[i][0] + (q.w - q.left) * U) hit = i; } if (hit < 0) return null; if (hit === d.team.length - 1) return 'undo'; d.team.splice(hit, 1); sound('tick'); X.draw(); st.changed(); return undefined; } });
    var pad = function () { var s, w = wh[0] * U, h = wh[1] * U, g = P.grad(['#fff2a6', '#ffd63f']); if (r.pad === 'circle') s = g.def + D.circ(PX + U + 0.4, PY + U + 1.7, U, 'rgba(30,40,80,.25)') + D.circ(PX + U, PY + U + 1, U, '#e0a91b') + D.circ(PX + U, PY + U, U, g.url) + D.path('M' + (PX + 4) + ' ' + (PY + 6) + 'q3 -4 8 -4.500', 'none', 'stroke="#fff" stroke-width="1.200" opacity=".75"'); else s = butter(PX, PY, w, h);
      if (X.help && !X.won() && !B.go) s += place(r, { team: r.ans }).map(function (q) { return '<g transform="translate(' + r2(PX + q.x * U) + ' ' + r2(PY + q.y * U) + ') rotate(' + q.turn + ')">' + D.poly(SLICE[q.t].p.map(function (a) { return [a[0] * U * 0.93, a[1] * U * 0.93]; }), 'none', 'stroke="#a9642c" stroke-width=".9" stroke-dasharray="2 1.500"') + '</g>'; }).join(''); return D.rect(PX - 4, PY - 3.4, w + 8, h + 7.6, '#ffffff', 4, 'opacity=".9" stroke="#cfe0f2" stroke-width=".6"') + s; };
    var still = function () { var s = B.crowd() + mug(B.clock) + pad() + toaster(50, TOP, 88, 11, X.pick(), B.go ? 3 : 0), at = spots(), i; if (!B.go) { for (i = 0; i < d.team.length; i++) s += slice(d.team[i], at[i][0], at[i][1] + Math.sin(B.clock * 2.4 + i) * 0.35, U, { legs: true }); if (!d.team.length) s += K.txt(50, 43, '?', 14, 'rgba(75,42,26,.35)'); } return s; };
    B.loop(function (dt) { if (!X.started()) return; if (B.go) B.fly(dt); B.V.set(still()); });
    var go = function (end, then) { var from = spots(), at = place(r, d), rw = row(d.team), left = d.team.slice(); if (at) at = left.map(function (t) { var k = at.map(function (q) { return q && q.t; }).indexOf(t), q = at[k]; at[k] = null; return q; }); else at = rw.map(function (q) { return { t: q.t, x: q.x, y: wh[1] - SLICE[q.t].foot, turn: 0 }; }); B.jump(at.map(function (q, i) { return { t: q.t, from: from[i], to: [PX + q.x * U, PY + q.y * U], turn: q.turn }; }), U, end, then); };
    return {
      draw: function () { if (X.started()) { B.show(!B.go && !X.won()); B.V.set(still()); } },
      point: function () { if (B.go) return null; if (X.help) { if (place(r, d)) return null; var i, n; for (i = 0; i < d.team.length; i++) if (d.team[i] !== r.ans[i]) return [94, 114]; n = r.tray.indexOf(r.ans[d.team.length]); return n < 0 ? [94, 114] : [14 + n * 20, 114]; } return null; },
      miss: function () { var a = d.team.reduce(function (n, t) { return n + SLICE[t].area; }, 0); go(a > (r.pad === 'circle' ? 3.14 : wh[0] * wh[1]) + 0.1 ? 'crunch' : a < (r.pad === 'circle' ? 3.14 : wh[0] * wh[1]) - 0.1 ? 'slide' : 'crunch'); },
      win: function () { B.more(); go('ok', function () { if (X.solo && !X.demo) fx.finale(X); }); },
      begin: function () { X.draw(); }
    };
  }

  /* ---- tower: flat dough, pulled up. Then the table turns */
  function build(X) {
    var r = X.r, d = X.d, st = X.stage, B = base(X), n = r.parts.length, s0 = n === 2 ? 13.6 : 10.6, CX = 36, FY = 94, live = function () { return X.started() && !X.won(); }, lift = 0, mode = null, y0 = 0, DOUGH = '#f3d59a', GOLD = '#e8ab58', pend = function () { return !!d.cut; };
    var tipped = function () { var q = d.list[d.list.length - 1]; return q && q.l === 'tip'; };
    var ICON = { round: D.circ(0, 0, 5.4, '#fbe2ad', 'stroke="#a9642c" stroke-width="1"'), square: D.rect(-5, -5, 10, 10, '#fbe2ad', 0.6, 'stroke="#a9642c" stroke-width="1"'), tri: D.poly([[-6.2, 4.8], [6.2, 4.8], [0, -5.4]], '#fbe2ad', 'stroke="#a9642c" stroke-width="1"'), rect: D.rect(-7.4, -3.7, 14.8, 7.4, '#fbe2ad', 0.6, 'stroke="#a9642c" stroke-width="1"') }, WHAT = { round: 'circle', square: 'square', tri: 'triangle', rect: 'rectangle' };
    ['tri', 'rect', 'round', 'square'].forEach(function (f, i) { var k = B.add(X.key('cut_' + f, '<svg viewBox="-9 -7 18 14" style="width:15cqw;display:block">' + ICON[f] + '</svg>', 10.5 + i * 20, 19, false, 'Cut a ' + WHAT[f], function () { B.home(); if (tipped()) { sound('no'); X.say('Nothing can stand on a tip!'); return; } if (d.list.length >= 3) { sound('no'); X.say('That is high enough!'); return; } d.cut = f; lift = 0; d.moved = true; sound('chop'); fx.boom(st, 'dust', CX, topY() + 1, { n: 10, colors: ['#ffffff', '#fbe9c8'] }); }, 5, 108, 13)); k.when = function () { return !pend(); }; });
    [['flat', 'Flat top', 24, D.rect(-5, -2, 10, 7, '#f3d59a', 0.8, 'stroke="#a9642c" stroke-width=".9"') + D.rect(-7, -4.6, 14, 2.4, '#b9824e', 1)], ['tip', 'Pointy tip', 63, D.poly([[-6, 5], [6, 5], [0, -4.4]], '#f3d59a', 'stroke="#a9642c" stroke-width=".9"') + D.rect(-1.3, -7, 2.6, 4.4, '#e2483c', 0.8)]].forEach(function (q) { var k = B.add(X.key(q[0], '<div style="display:flex;align-items:center;gap:1.500cqw;font-size:4.300cqw"><svg viewBox="-8 -7 16 13" style="width:12cqw;flex:none">' + q[3] + '</svg>' + q[1] + '</div>', q[2], 37, false, 'Pull it up: ' + q[1], function () { B.home(); if (!d.cut) return; d.list.push({ f: d.cut, l: q[0] }); d.cut = ''; lift = 0; pop = 1; sound('ding'); fx.boom(st, 'dust', CX, topY() + 4, { n: 8, colors: ['#ffffff', '#fbe9c8'] }); }, 5, 108, 13)); k.when = pend; });
    var pop = 0; B.add(X.key('undo', '↩', 90.5, 16, false, 'Squash the top one', function () { B.home(); if (d.cut) d.cut = ''; else if (d.list.length) { fx.boom(st, 'dust', CX, topY() + 6, { n: 16, colors: ['#ffffff', '#f3d59a'] }); d.list.pop(); } else { sound('no'); return; } sound('chop'); }, 5.4, 108, 13));
    var topY = function () { return FY - d.list.length * HIGH * s0 * Math.cos(FLIP); }, grips = function () { var y = topY(); return { tip: [CX, y - 3], a: [CX - s0 * 1.05 - 3.4, y], b: [CX + s0 * 1.05 + 3.4, y] }; };
    var opt = { x: 6, y: 26, w: 60, h: 74, z: 11, up: 'flat', on: function () { return live() && !B.go && pend(); }, start: function (p) { var g = grips(), f = function (q) { return Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]) * 0.5; }; mode = Math.abs(p[1] - g.tip[1]) > 16 || Math.abs(p[0] - CX) > s0 * 1.05 + 11 ? null : f(g.tip) < Math.min(f(g.a), f(g.b)) ? 'tip' : 'flat'; opt.up = mode; y0 = p[1]; lift = 0; }, tap: function () { return mode || null; } };
    var el = K.touch(st, opt); if (el) { el.addEventListener('pointermove', function (e) { if (!mode || !pend() || !e.buttons) return; var b = st.el.getBoundingClientRect(), u = b.width / 100; lift = clamp((y0 - (e.clientY - b.top) / u) / (HIGH * s0), 0, 1); }); ['pointerup', 'pointercancel'].forEach(function (t) { el.addEventListener(t, function () { lift = 0; }); }); }
    var susan = function (turn) { var s = D.oval(CX, FY + 5.4, 27, 7, 'rgba(30,40,80,.28)') + D.oval(CX, FY + 3, 26, 7.4, '#9a6238') + D.oval(CX, FY + 1.6, 26, 7.4, '#d29a5c') + D.oval(CX, FY + 1.6, 22, 6, 'none', 'stroke="#b9824e" stroke-width=".6"'), i; for (i = 0; i < 6; i++) { var a = turn + i * TAU / 6; s += D.oval(CX + Math.cos(a) * 24, FY + 1.6 + Math.sin(a) * 6.7, 0.9, 0.5, '#8a5128'); } return s; };
    var photo = function (turn) { var z = n === 2 ? 7.6 : 5.8, t = tower(parts(r), 82, 59.6, z, turn, 0.2, GOLD), s = '<g transform="rotate(2 82 46)">' + D.rect(66.6, 27.6, 31, 37.4, 'rgba(30,40,80,.2)', 1.2) + D.rect(66, 26.6, 31, 37.4, '#ffffff', 1.2) + D.rect(68, 28.6, 27, 33.4, '#cfeaf8', 0.6) + D.oval(82, 59.8, 11, 1.8, '#a7cde2') + t.svg + D.rect(76, 25, 11, 3.2, '#ffe27a', 0.4, 'opacity=".9"'); if (X.help && !X.won()) r.parts.forEach(function (p, i) { s += K.txt(82, 60.6 - (i + 0.38) * HIGH * z * 0.98, SOLID[p], 3.4, INK, 'middle', ' stroke="#ffffff" stroke-width=".9" style="paint-order:stroke"'); }); return s + '</g>'; };
    var diver = function (x, y, mood, turn) { return slice('sq', x, y - 4.6, 7.6, { legs: true, mood: mood, turn: turn }); };
    var still = function (turn, fall, noToast) {
      var list = d.list.map(function (q, i) { return i === d.list.length - 1 && pop > 0 ? { f: q.f, l: q.l, k: 1 + Math.sin(pop * 9) * 0.12 * pop } : q; }), y, s = susan(turn); if (d.cut) list.push({ f: d.cut, l: mode === 'tip' ? 'tip' : 'flat', k: Math.max(0.09, lift) });
      var t = tower(list, CX, FY, s0, turn, FLIP, X.won() ? GOLD : DOUGH); s += '<g transform="rotate(' + r2(fall || 0) + ' ' + (CX - s0) + ' ' + FY + ')">' + t.svg + '</g>'; y = t.top;
      if (d.cut && !B.go) { var w = s0 * 1.05, k = Math.max(0.09, lift); if (!(lift && mode === 'tip')) s += D.path('M' + (CX - w - 6) + ' ' + y + 'h' + (2 * w + 12), 'none', 'stroke="#8a5128" stroke-width="1.200" opacity="' + (lift ? 1 : 0.55) + '"') + [-1, 1].map(function (q) { return D.rect(CX + q * (w + 4.4) - 3, y - 2.6, 6, 5.2, '#b9824e', 2.2, 'stroke="#7a4522" stroke-width=".7"') + D.path('M' + (CX + q * (w + 4.4) - 1.3) + ' ' + (y + 0.6) + 'l1.300 -1.500 1.300 1.500', 'none', 'stroke="#ffffff" stroke-width=".8"'); }).join(''); if (!(lift && mode === 'flat')) s += D.rect(CX - 2, y - 7.4, 4, 7.6, '#e2483c', 1.2, 'stroke="#8f2a26" stroke-width=".6"') + D.path('M' + (CX - 1.3) + ' ' + (y - 3.4) + 'l1.300 -1.500 1.300 1.500', 'none', 'stroke="#ffffff" stroke-width=".8"'); }
      if (!d.list.length && !d.cut && !B.go) s += D.oval(CX, FY + 0.6, 11, 3, '#fff', 'opacity=".35"') + K.txt(CX, FY - 8, '?', 14, 'rgba(75,42,26,.35)');
      if ((X.help || X.won()) && !fall) madeOf(d).forEach(function (p, i) { s += K.txt(CX, FY - (i + 0.32) * HIGH * s0 * 0.95 + 1, SOLID[p], 3.9, INK, 'middle', ' stroke="#fff6df" stroke-width="1" style="paint-order:stroke"'); });
      return s + (noToast ? '' : diver(8, 81 + Math.sin(B.clock * 2.4) * 0.3, 'happy'));
    };
    var fly = function (dt) {
      var go = B.go, t, s = '', top = topY(), turn, fall = 0, x, y, k; go.t += dt; t = go.t; turn = ease((t - 0.7) / 2.6) * TAU; go.turn = turn; var tw = tipped() ? 0 : 0;
      if (t < 0.7) { k = clamp(t / 0.7, 0, 1); x = 8 + (CX - 8) * k; y = 81 + (top - 81) * k - Math.sin(Math.PI * k) * 14; s = diver(x, y, 'wow'); }
      else if (t < 3.4) s = diver(CX, top + tw, t < 1 ? 'happy' : 'wow', Math.sin(t * 12) * 5);
      else if (go.ok) { k = clamp((t - 3.4) / 0.95, 0, 1); if (k < 1) { x = CX + (85 - CX) * k; y = top + (88 - top) * k * k - Math.sin(Math.PI * k) * 16; s = diver(x, y, 'wow', k * 400); } else { if (!go.hit) { go.hit = true; sound('yes'); fx.shake(st, 0.8); fx.boom(st, 'splash', 85, 84, { n: 44, size: 1.3, colors: ['#96592f', '#7a4527', '#c98a5a', '#ffffff'] }); fx.boom(st, 'confetti', CX, 60, { n: 40 }); if (X.solo && !X.demo) fx.finale(X); } s = slice('sq', 85, 84.4 + Math.sin(t * 4) * 0.6, 7.6, { mood: 'happy', turn: Math.sin(t * 2) * 8 }); } }
      else { k = clamp((t - 3.4) / 0.8, 0, 1); fall = -72 * k * k; x = CX - 30 * k; y = top + (106 - top) * k * k; s = diver(x, y, k < 1 ? 'wow' : 'sad', -200 * k); if (k >= 1 && !go.hit) { go.hit = true; sound('chop'); fx.shake(st, 1); fx.boom(st, 'dust', 16, 92, { n: 30, size: 1.2, colors: ['#ffffff', '#f3d59a'] }); } }
      go.fall = fall; B.air.innerHTML = s; if (!go.ok && t > 5.6) { B.home(); X.draw(); }
    };
    B.home = function () { if (!B.go) return; B.go = null; B.air.innerHTML = ''; B.show(true); };
    var paint = function () { var g = B.go, tr = g ? g.turn || 0 : 0; B.V.set(photo(tr) + B.crowd() + mug(B.clock) + still(tr, g && g.fall, !!g)); };
    B.loop(function (dt) { if (!X.started()) return; if (pop > 0) pop = Math.max(0, pop - dt * 1.8); if (B.go) fly(dt); paint(); });
    var run = function (ok) { B.go = { t: 0, ok: ok }; B.show(false); sound('toot'); X.draw(); if (fx.calm) { B.go.t = ok ? 4.6 : 4.5; fly(0); paint(); if (!ok) { B.home(); X.draw(); } } };
    return {
      draw: function () { if (!X.started()) return; B.show(!B.go && !X.won()); paint(); },
      point: function () { if (B.go) return null; var want, i = d.list.length; if (!X.help) return X.teach >= 1 && pend() && !d.list.length ? [CX + s0 * 1.05 + 9, topY() + 7] : null; if (madeOf(d).some(function (m, j) { return !same(m, r.parts[j]); })) return [94, 114]; if (i >= n) return null; want = FROM[r.parts[i]]; return d.cut ? d.cut !== want[0] ? [94, 114] : want[1] === 'flat' ? [28, 114] : [67, 114] : [14 + ['tri', 'rect', 'round', 'square'].indexOf(want[0]) * 20, 114]; },
      miss: function () { run(false); },
      win: function () { B.more(); run(true); },
      begin: function () { X.draw(); }
    };
  }
})();
