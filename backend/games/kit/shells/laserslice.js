/* Sidekick game shell: laserslice. Laser Slice, a glass museum after closing time (grades 6 to 8). It sits on core.js, look.js, pieces.js.
   A real solid, drawn in 3D, and a sheet of laser light. The child tilts and slides the sheet, then fires: the top half drifts off, the
   camera swings round and the cut face is seen straight on, in its true shape. Nothing is faked: every face is worked out from the solid.
     cut: 'square', solid: 'pyramid', from: [45, 0], to: [0, 0], trap: [90, 0]     aim the sheet so the slice is a square
     pour: 'rectangle', solid: 'cylinder', from: [30, 0], to: [90, 0], trap: [0, 0]  water in a glass stays level: turn the GLASS
     neon: [0, 0], solid: 'pyramid', trap: [0, 3]                                  the laser is set: bend a neon tube into the slice it will cut
   [a, b] is the sheet: tilt a (0 level to 90 straight down, steps of 15) and slide b (-3 to 3, steps of 0.5). The neon trap is [top width, height] or
   [top width, height, 1] for a round tube. Solids: pyramid box cube wedge cylinder cone ball. Shapes: square rectangle triangle trapezoid circle oval arch.
   Round keys: one of cut, pour, neon; solid, from, to, trap; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), lasers (six emoji), curves (true: the neon tube can go round), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, RAD = Math.PI / 180;
  var T = K.look('laserslice', { sound: 'pluck|-5', fx: 'zing', sleek: { bg: ['#0b1017', '#1b2c38'], acc: '#ff3b5c', acc2: '#7de3ff', pattern: 'none', crew: { style: 'bun', gear: 'glasses', skin: '#c68a5e', hair: '#1d1a22', top: '#ff3b5c' } }, art: function (p) {
    var f = P.grad(['#22343f', '#0d151c']), y = p.top + 80, s = f.def, i;
    for (i = 0; i < 3; i++) s += D.line(14 + i * 36, p.top + 1, 14 + i * 36, y, 'rgba(255,255,255,.05)', 0.4);
    s += D.rect(0, y, 100, p.T - y, f.url) + D.line(0, y, 100, y, 'rgba(125,227,255,.28)', 0.35) + D.oval(62, y + 8, 34, 6, 'rgba(125,227,255,.10)');
    s += D.rect(0, p.top - 1.6, 100, 1.2, '#05080c'); [[30, 20], [62, 30], [92, 22]].forEach(function (a) { s += P.beam(a[0], p.top - 0.6, a[0], y - 6, a[1], '#bfefff').replace('<path', '<path opacity=".34"').replace('<polygon', '<polygon opacity=".34"') + D.rect(a[0] - 2, p.top - 1.6, 4, 2.6, '#2b3a46', 0.8); });
    return s;
  } });
  var LASER = ['#ff3b5c', '#ff9f1c', '#ffe45c', '#4dff9a', '#4db8ff', '#d68bff'], GLASS = { pyramid: '#6fd8ff', box: '#9fb8ff', cube: '#7ff0d0', wedge: '#ffd08a', cylinder: '#8fe3ff', cone: '#ffb4d6', ball: '#c9bcff' };
  var A = { square: 'a square', rectangle: 'a rectangle', triangle: 'a triangle', trapezoid: 'a trapezoid', circle: 'a circle', oval: 'an oval', arch: 'an arch', chopped: 'a chopped oval', pentagon: 'a pentagon', none: 'nothing' };
  var the = function (r) { return r.solid === 'wedge' ? 'glass tent' : r.solid === 'box' ? 'box' : r.solid; };

  // ------------------------------------------------------------ the solids, and real geometry
  var dot = function (a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }, cross = function (a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }, unit = function (a) { var l = Math.sqrt(dot(a, a)) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, lerp = function (a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; };
  var ring = function (r, z, n) { var o = [], i; for (i = 0; i < n; i++) o.push([r * Math.cos(i / n * 6.283185), r * Math.sin(i / n * 6.283185), z]); return o; };
  var brick = function (a, b, c) { var v = function (x, y, z) { return [x * a / 2, y * b / 2, z * c / 2]; }; return [[v(-1, -1, -1), v(1, -1, -1), v(1, 1, -1), v(-1, 1, -1)], [v(-1, -1, 1), v(1, -1, 1), v(1, 1, 1), v(-1, 1, 1)], [v(-1, -1, -1), v(1, -1, -1), v(1, -1, 1), v(-1, -1, 1)], [v(-1, 1, -1), v(1, 1, -1), v(1, 1, 1), v(-1, 1, 1)], [v(-1, -1, -1), v(-1, 1, -1), v(-1, 1, 1), v(-1, -1, 1)], [v(1, -1, -1), v(1, 1, -1), v(1, 1, 1), v(1, -1, 1)]]; };
  var side = function (a, b) { return a.map(function (p, i) { var j = (i + 1) % a.length; return [p, a[j], b[j], b[i]]; }); };
  var SOLID = {
    pyramid: function () { var b = [[-3, -3, -3], [3, -3, -3], [3, 3, -3], [-3, 3, -3]], t = [0, 0, 3]; return { h: 6, faces: [b].concat(b.map(function (p, i) { return [p, b[(i + 1) % 4], t]; })) }; },
    box: function () { return { h: 5, faces: brick(6, 4, 5) }; }, cube: function () { return { h: 5, faces: brick(5, 5, 5) }; },
    wedge: function () { var a = [[-3.5, -2.5, -2.5], [-3.5, 2.5, -2.5], [-3.5, 0, 2.5]], b = a.map(function (p) { return [3.5, p[1], p[2]]; }); return { h: 5, faces: [a, b].concat(side(a, b)) }; },
    cylinder: function () { var a = ring(2.5, -3.5, 48), b = ring(2.5, 3.5, 48); return { h: 7, round: true, faces: [a, b].concat(side(a, b)), rims: [a, b] }; },
    cone: function () { var a = ring(3, -3.5, 48), t = [0, 0, 3.5]; return { h: 7, round: true, tip: true, faces: [a].concat(a.map(function (p, i) { return [p, a[(i + 1) % 48], t]; })), rims: [a] }; },
    ball: function () { var rows = [], f = [], i; for (i = 0; i <= 12; i++) { var q = (i / 12 - 0.5) * Math.PI; rows.push(ring(Math.max(0.001, 3 * Math.cos(q)), 3 * Math.sin(q), 32)); } for (i = 0; i < 12; i++) f = f.concat(side(rows[i], rows[i + 1])); return { h: 6, round: true, faces: f, rims: [] }; }
  };
  SOLID.pyramid.tip = 3; SOLID.cone.tip = 3.5;
  // the sheet: u runs along it (up as it tilts), n stands on it. A sheet that is close to the tip goes exactly through the tip.
  var sheet = function (kind, deg, s) { var a = deg * RAD, n = [-Math.sin(a), 0, Math.cos(a)], tip = SOLID[kind].tip; if (tip && Math.abs(s - tip * n[2]) < 0.26 && deg > 60) s = tip * n[2] + (deg < 90 ? -1e-7 : 0); return { deg: deg, n: n, u: [Math.cos(a), 0, Math.sin(a)], s: s }; };
  var clip = function (f, q, sg) { var o = [], i, a, b, da, db; for (i = 0; i < f.length; i++) { a = f[i]; b = f[(i + 1) % f.length]; da = sg * (dot(a, q.n) - q.s); db = sg * (dot(b, q.n) - q.s); if (da <= 0) o.push(a); if ((da < 0 && db > 0) || (da > 0 && db < 0)) o.push(lerp(a, b, da / (da - db))); } return o.length > 2 ? o : null; };
  // the cut face in its own flat coordinates: [across, up along the sheet], corners in order
  var face = function (m, q) {
    var pts = [], seen = {}; m.faces.forEach(function (f) { for (var i = 0; i < f.length; i++) { var a = f[i], b = f[(i + 1) % f.length], da = dot(a, q.n) - q.s, db = dot(b, q.n) - q.s, p = Math.abs(da) < 1e-5 ? a : da * db < 0 && Math.abs(db) > 1e-5 ? lerp(a, b, da / (da - db)) : null; if (p) { var x = -p[1], y = dot(p, q.u), key = Math.round(x * 500) + ',' + Math.round(y * 500); if (!seen[key]) { seen[key] = 1; pts.push([x, y]); } } } });
    if (pts.length < 3) return []; var cx = 0, cy = 0; pts.forEach(function (p) { cx += p[0] / pts.length; cy += p[1] / pts.length; }); pts.sort(function (a, b) { return Math.atan2(a[1] - cy, a[0] - cx) - Math.atan2(b[1] - cy, b[0] - cx); });
    pts = pts.filter(function (p, i) { var a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length]; return Math.abs((p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0])) > 1e-4; }); return pts.length < 3 ? [] : pts;
  };
  var size = function (pts) { var x = pts.map(function (p) { return p[0]; }), y = pts.map(function (p) { return p[1]; }), lo = Math.min.apply(0, y), hi = Math.max.apply(0, y), w = function (v) { var q = pts.filter(function (p) { return Math.abs(p[1] - v) < 0.01; }).map(function (p) { return p[0]; }); return q.length ? Math.max.apply(0, q) - Math.min.apply(0, q) : 0; }; return { lo: lo, h: hi - lo, w: Math.max.apply(0, x) - Math.min.apply(0, x), bottom: w(lo), top: w(hi) }; };
  var nameOf = function (kind, m, q, pts) {
    if (pts.length < 3) return 'none'; var z = size(pts); if (z.w < 0.3 || z.h < 0.3) return 'none'; if (kind === 'ball') return 'circle';
    if (m.round) { var cut = pts.some(function (p) { var v = q.s * q.n[2] + p[1] * q.u[2]; return v < -m.h / 2 + 0.01 || (kind === 'cylinder' && v > m.h / 2 - 0.01); }); if (!q.deg) return 'circle'; if (kind === 'cylinder') return q.deg === 90 ? 'rectangle' : cut ? 'chopped' : 'oval'; return !cut ? 'oval' : pts.length === 3 ? 'triangle' : 'arch'; }
    if (pts.length === 3) return 'triangle'; if (pts.length > 4) return 'pentagon'; return Math.abs(z.top - z.bottom) > 0.05 ? 'trapezoid' : Math.abs(z.h - z.w) < 0.05 ? 'square' : 'rectangle';
  };
  var MESH = {}, mesh = function (k) { return MESH[k] || (MESH[k] = SOLID[k]()); }, look = function (kind, deg, s) { var q = sheet(kind, deg, s), p = face(mesh(kind), q); return { q: q, pts: p, name: nameOf(kind, mesh(kind), q, p) }; };
  var hull = function (p) { p = p.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }); var half = function (l) { var o = []; l.forEach(function (c) { while (o.length > 1) { var a = o[o.length - 2], b = o[o.length - 1]; if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0) break; o.pop(); } o.push(c); }); o.pop(); return o; }; return half(p).concat(half(p.reverse())); };
  // what a neon tube is: width at the bottom is given, the child sets the top and the height
  var tube = function (w, d) { return d.round ? (Math.abs(d.h - w) < 0.3 ? 'circle' : 'oval') : d.t === 0 ? 'triangle' : d.t < w ? 'trapezoid' : d.h === w ? 'square' : 'rectangle'; };
  var tubePts = function (w, d) { var o = [], i; if (d.round) { for (i = 0; i < 40; i++) o.push([w / 2 * Math.cos(i * 0.15708), d.h / 2 + d.h / 2 * Math.sin(i * 0.15708)]); return o; } return d.t ? [[-w / 2, 0], [w / 2, 0], [d.t / 2, d.h], [-d.t / 2, d.h]] : [[-w / 2, 0], [w / 2, 0], [0, d.h]]; };
  var ICON = { square: [[-4, -4], [4, -4], [4, 4], [-4, 4]], rectangle: [[-3.4, -5], [3.4, -5], [3.4, 5], [-3.4, 5]], triangle: [[-5, -4], [5, -4], [0, 5]], trapezoid: [[-5.4, -3.6], [5.4, -3.6], [2.6, 3.6], [-2.6, 3.6]] };
  var icon = function (n, x, y, k, c, more) { return n === 'circle' ? D.circ(x, y, 4.6 * k, 'none', more + ' stroke="' + c + '"') : n === 'oval' ? D.oval(x, y, 3.3 * k, 5.4 * k, 'none', more + ' stroke="' + c + '"') : D.poly((ICON[n] || ICON.square).map(function (p) { return [x + p[0] * k, y - p[1] * k]; }), 'none', more + ' stroke="' + c + '"'); };
  var neon = function (draw, c) { return draw(c, 'stroke-width="3" opacity=".28"') + draw(c, 'stroke-width="1.7"') + draw('#ffffff', 'stroke-width=".6"'); };
  var tween = function (X, ms, fn, then) { var t0 = 0; if (fx.calm) { fn(1); if (then) then(); return function () {}; } var live = true, go = function (t) { if (!live || !X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k * k * (3 - 2 * k)); if (k < 1) requestAnimationFrame(go); else if (then) then(); }; requestAnimationFrame(go); return function () { live = false; }; };

  var ADVICE = { square: 'Keep the sheet level with the base.', rectangle: 'Think about which walls the sheet hits.', triangle: 'Only a cut through the tip makes a point.', trapezoid: 'Slide off the tip a little.', circle: 'Keep it level with the round base.', oval: 'Tilt it, but miss the flat ends.', arch: 'Go straight down, but miss the tip.' };
  S.shell.add('laserslice', function (spec) {
    return K.build('laserslice', spec, {
      picks: ['🔴', '🟠', '🟡', '🟢', '🔵', '🟣'], pickKey: 'lasers', pickLabel: 'Pick this laser color', lines: ['Pick a laser color.', 'Test it on the glass. Tap 3 times.'], intro: 'Pick a laser color. Then test it on the glass.', host: '🔦', hostLabel: 'The night artist', emoji: '🔴', done: 'The museum opens at nine. Act natural.', last: 'Last piece. Aim it yourself.', askSize: 4, cheerAt: [50, 118],
      read: function (o, name) {
        var bad = function (t) { fail('laserslice', name + ': ' + t); }, two = function (a) { return Array.isArray(a) && a[0] % 15 === 0 && a[0] >= 0 && a[0] <= 90 && Math.abs(a[1]) <= 3 && a[1] * 2 % 1 === 0; };
        if (!SOLID[o.solid]) bad('no such `solid`: ' + o.solid);
        if (o.neon) { if (!two(o.neon)) bad('`neon` needs [tilt, slide]'); var L = look(o.solid, o.neon[0], o.neon[1]), z = L.pts.length ? size(L.pts) : null; if (!z || !/^(square|rectangle|triangle|trapezoid|circle|oval)$/.test(L.name)) bad('that cut is ' + L.name); var rd = /circle|oval/.test(L.name), w = Math.round(rd ? z.w : z.bottom), ans = { t: rd ? w : Math.round(z.top), h: Math.round(z.h), round: rd }, tr = o.trap || [], trap = { t: tr[0], h: tr[1], round: !!tr[2] }; if (tube(w, ans) !== L.name) bad('the tube cannot make that ' + L.name + ' (' + [w, ans.t, ans.h] + ')'); if (!(trap.t >= 0 && trap.t <= w && trap.h >= 1 && trap.h <= 8) || tube(w, trap) === L.name) bad('`trap` must be another shape'); return { mode: 'neon', solid: o.solid, at: o.neon, name: L.name, w: w, ans: ans, trap: trap }; }
        var mode = o.pour ? 'pour' : 'cut', want = o[mode]; if (!A[want]) bad('needs `cut`, `pour` or `neon`'); if (!two(o.from) || !two(o.to) || !two(o.trap)) bad('needs `from`, `to` and `trap` as [tilt, slide]');
        if (look(o.solid, o.to[0], o.to[1]).name !== want) bad('`to` gives ' + look(o.solid, o.to[0], o.to[1]).name + ', not ' + want); if (look(o.solid, o.trap[0], o.trap[1]).name === want || look(o.solid, o.from[0], o.from[1]).name === want) bad('`from` and `trap` must not give the answer');
        return { mode: mode, solid: o.solid, name: want, from: o.from, to: o.to, trap: o.trap };
      },
      data: function (G) { var r = G.r; return r.mode === 'neon' ? { t: r.w, h: 1, round: false } : { a: r.from[0], s: r.from[1] }; },
      say: function (G) { return { cut: 'Tilt and slide the laser sheet, then fire.', pour: 'Turn the glass. The water always stays level.', neon: 'Drag the glowing corner to bend the neon.' }[G.r.mode]; },
      ask: function (G) { var r = G.r; var room = ['front hall', 'stairs', 'coat room', 'gift shop', 'roof'][G.index % 5]; return r.mode === 'cut' ? 'The ' + room + (room === 'stairs' ? ' need ' : ' needs ') + A[r.name] + '. Cut it from the ' + the(r) + '.' : r.mode === 'pour' ? 'The duck wants its pool to be ' + A[r.name] + '. Turn the glass.' : 'The laser is set. Bend a neon sign with the shape it will cut.'; },
      how: function (G) { var r = G.r; return r.mode === 'cut' ? ['The sheet of light will cut the glass.', 'Turn it until the slice is ' + A[r.name] + '. Then fire.'] : r.mode === 'pour' ? ['The water stays level, whatever you do.', 'Turn the glass until its top is ' + A[r.name] + '.'] : ['Look where the light goes through the glass.', 'Pull the glowing corner to make that shape.']; },
      action: function (G) { return G.r.mode === 'pour' ? 'Look from above' : 'Fire the laser'; },
      win: function (G) { var r = G.r, a = r.mode === 'neon' ? r.at : r.to; return r.mode === 'pour' ? 'Seen from above, the water’s top is ' + A[r.name] + '.' : (a[0] === 0 ? 'Level' : a[0] === 90 ? 'Straight down' : 'On a slant') + ' through the ' + the(r) + ', the slice is ' + A[r.name] + '.'; },
      lesson: function (G) {
        var r = G.r, a = r.mode === 'neon' ? r.at : r.to, it = the(r), way = a[0] === 0 ? 'level' : a[0] === 90 ? 'straight down' : 'on a slant';
        if (r.mode === 'pour') return ['Water stays level, however the glass leans.', (way === 'level' ? 'Stand the glass up' : way === 'straight down' ? 'Lay the glass on its side' : 'Lean the glass') + '. The top turns into ' + A[r.name] + '.'];
        var see = { square: 'It meets all four sides at the same width.', rectangle: 'It meets four sides: two long edges, two short ones.', triangle: 'It goes through the tip, so two edges meet in a point.', trapezoid: 'It misses the tip, so the top edge is short, not a point.', circle: 'It is as wide one way as the other, all around.', oval: 'The slant stretches the circle into an oval.', arch: 'Flat along the base, curved over the top.' }[r.name];
        return ['The sheet goes ' + way + ' through the ' + it + '.', see];
      },
      why: function (G) { return ADVICE[G.r.name]; },
      // "Let's do one together": why this cut gives this shape, in the words of what the child sees
      lesson: function (G) {
        var r = G.r, t = { square: ['Every wall the sheet hits makes one side.', 'Level with the base, it hits all four walls.', 'Four equal sides: a square.'], triangle: ['A point only comes from the tip.', 'So stand the sheet up straight.', 'Down through the tip: two sides and a base. Triangle!'], trapezoid: ['Straight down, but next to the tip.', 'Without the tip, the top of the slice stays flat.', 'Narrow top, wide bottom: a trapezoid.'], arch: ['Straight down, but next to the tip.', 'The top comes out round, the bottom flat.'], circle: r.solid === 'ball' ? ['A ball is round from every side.', 'So any flat cut is a circle, slanted or not.', 'As tall as it is wide.'] : ['The base is a circle.', 'Level with the base, the slice is a circle too.'], oval: ['Level gives a circle.', 'Lean a little, and the circle gets longer: an oval.', 'Not too far, or it hits the flat end.'],
          rectangle: r.solid === 'cube' ? ['Straight across a cube is always a square.', 'On a slant the path is longer.', 'Same width, but longer: a rectangle.'] : r.solid === 'cylinder' ? ['Standing up, a cut gives a circle.', r.mode === 'pour' ? 'Lay the glass down. The water runs end to end.' : 'Go straight down, from end to end.', 'Two straight sides, two flat ends: a rectangle.'] : ['The sheet is level, so it copies the base.', 'It runs the whole length of the glass.', 'Longer than wide: a rectangle.'] }; return t[r.name];
      },
      steps: function (G, slip) {
        var r = G.r, out = [], go = function (dn, up, v) { if (v) out.push({ tap: v > 0 ? up : dn, times: Math.abs(v) }); };
        if (r.mode === 'neon') { var w = slip ? r.trap : r.ans; if (w.round) out.push({ tap: 'bend' }); go('topLess', 'topMore', w.round ? 0 : w.t - r.w); go('hLess', 'hMore', w.h - 1); return out; }
        var to = slip ? r.trap : r.to; go('tiltDn', 'tiltUp', (to[0] - r.from[0]) / 15); go('slideDn', 'slideUp', (to[1] - r.from[1]) * 2); if (!out.length) out.push({ tap: 'tiltUp' }, { tap: 'tiltDn' }); return out;
      },
      check: function (r, d) { if (r.mode === 'neon') return tube(r.w, d) === r.name && Math.abs(d.h - r.ans.h) <= (r.name === 'square' || r.name === 'circle' ? 0 : 2); return look(r.solid, d.a, d.s).name === r.name; },
      trap: function (r, d) { if (r.mode === 'neon') return tube(r.w, d) === tube(r.w, r.trap); return look(r.solid, d.a, d.s).name === look(r.solid, r.trap[0], r.trap[1]).name; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 26, 100, 72, 3, true), m = mesh(r.solid), isNeon = r.mode === 'neon', pour = r.mode === 'pour', C = isNeon ? [25, 56, 4.7] : [63, 56, 5.5], cam = 0, slabs = 0, SL = isNeon ? 4.4 : 5.2, stop = null, vis = isNeon ? { a: r.at[0], s: r.at[1] } : { a: d.a, s: d.s }, gt = P.dark(GLASS[r.solid], 0.35);
        // the eye: the child spins the glass by dragging it (yaw, all the way round) and looks from higher or lower (lift). Firing swings the eye back on its own
        var yaw = 0, lift = 0, spun = false, eye = function (k) { var A0 = (34 + yaw * (1 - k)) * RAD, E0 = (24 + lift * (1 - k)) * RAD, f = [-Math.sin(A0) * Math.cos(E0), -Math.cos(A0) * Math.cos(E0), Math.sin(E0)], v = [Math.sin(A0) * Math.sin(E0), Math.cos(A0) * Math.sin(E0), Math.cos(E0)]; return { v: v, r: cross(v, f) }; }, wall = X.memo.wall || (X.memo.wall = []);
        var BX = 73, BY = 86, BK = 6;   // the neon board: middle, floor, units for one dot
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 56, h: 50, x: C[0], y: 56, label: 'The glass', hand: [C[0] + 6, 66], onTap: function (n) { tween(X, 420, function (k) { slabs = n - 1 + k; draw(); }); fx.boom(st, 'spark', C[0], 52, { n: 14 + n * 6, colors: [LASER[X.memo.kind], '#ffffff'] }); } });

        // ---- the camera: from the side of the room (0) to straight in front of the cut face (1)
        var base = function (k, q) { if (pour) q = { n: [0, 0, 1], u: [1, 0, 0] }; var ey = eye(k), R = unit(lerp(ey.r, [0, -1, 0], k)), v = lerp(ey.v, q.u, k), e = dot(v, R); v = unit([v[0] - e * R[0], v[1] - e * R[1], v[2] - e * R[2]]); return { r: R, v: v, f: cross(R, v) }; };
        var at3 = function (b, p) { return [C[0] + C[2] * dot(b.r, p), C[1] - C[2] * dot(b.v, p)]; };
        // ---- spinning the glass: a drag on it, or on the ring under it
        var spinFrom = null, spinTo = function (x, y) { yaw = spinFrom[2] + (spinFrom[0] - x) * 3.4; yaw = ((yaw + 180) % 360 + 360) % 360 - 180; lift = Math.max(-34, Math.min(60, spinFrom[3] + (y - spinFrom[1]) * 1.6)); spun = true; X.memo.spun = true; };
        // ---- moving the sheet (or the glass), or the neon
        var settle = function () { cam = 0; if (stop) { stop(); stop = null; } }, slideTo = function () { if (isNeon) return; var a0 = vis.a, s0 = vis.s; if (a0 === d.a && s0 === d.s) return; if (stop) stop(); stop = tween(X, 170, function (k) { vis.a = a0 + (d.a - a0) * k; vis.s = s0 + (d.s - s0) * k; draw(); }); };
        var bump = function (key, dv, lo, hi) { return function () { var v = d[key] + dv; settle(); if (v < lo || v > hi) { sound('no'); return; } d[key] = v; d.moved = true; sound(key === 'a' ? 'tick' : 'pop'); slideTo(); }; };
        if (isNeon) {
          var many = !!spec.curves, w = many ? 18.4 : 23, xs = many ? [10.6, 30.3, 50, 69.7, 89.4] : [12.8, 37.6, 62.4, 87.2];
          var top = function (dv) { return function () { settle(); if (d.round) { d.round = false; } var v = d.t + dv; if (v < 0 || v > r.w) { sound('no'); return; } d.t = v; d.moved = true; sound('tick'); }; };
          X.key('topLess', 'Top −', xs[0], w, false, 'Make the top narrower', top(-1), 3.8, 107); X.key('topMore', 'Top +', xs[1], w, false, 'Make the top wider', top(1), 3.8, 107); X.key('hLess', 'Tall −', xs[2], w, false, 'Make it shorter', bump('h', -1, 1, 8), 3.8, 107); X.key('hMore', 'Tall +', xs[3], w, false, 'Make it taller', bump('h', 1, 1, 8), 3.8, 107);
          if (many) var bend = X.key('bend', 'Curve', xs[4], w, false, 'Switch between a straight tube and a curved tube', function () { settle(); d.round = !d.round; d.moved = true; sound('ding'); fx.boom(st, 'spark', BX, BY - d.h * 3, { n: 16, colors: [LASER[X.memo.kind]] }); }, 3.8, 107);
          K.touch(st, { x: 1, y: 27, w: 48, h: 61, z: 8, relative: true, on: function () { return X.started() && !X.won(); }, start: function (p) { spinFrom = [p[0], p[1], yaw, lift]; }, value: function () { return NaN; }, want: function (x, y) { settle(); spinTo(x, y); draw(); st.changed(); return null; } });
          K.touch(st, { x: 50, y: 28, w: 49, h: 64, z: 8, dir: 'v', on: function () { return X.started() && !X.won(); }, at: function () { return [BX + (d.round ? 0 : d.t / 2 * BK), BY - d.h * BK]; }, value: function () { return d.t * 100 + d.h; },
            want: function (x, y) { var t = d.round ? d.t : Math.max(0, Math.min(r.w, Math.round((x - BX) * 2 / BK))), h = Math.max(1, Math.min(8, Math.round((BY - y) / BK))); return t * 100 + h; }, set: function (v) { settle(); d.t = Math.floor(v / 100); d.h = v % 100; d.moved = true; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
        } else {
          X.key('tiltDn', pour ? '↺ Turn' : '↺ Tilt', 13, 22.5, false, pour ? 'Turn the glass back up' : 'Tilt the sheet toward level', bump('a', -15, 0, 90), 4, 107); X.key('tiltUp', pour ? 'Turn ↻' : 'Tilt ↻', 37.6, 22.5, false, pour ? 'Turn the glass over' : 'Tilt the sheet toward straight down', bump('a', 15, 0, 90), 4, 107);
          X.key('slideDn', pour ? 'Water −' : 'Slide −', 62.4, 22.5, false, pour ? 'Less water' : 'Slide the sheet down or right', bump('s', -0.5, -3, 3), 4, 107); X.key('slideUp', pour ? 'Water +' : 'Slide +', 87, 22.5, false, pour ? 'More water' : 'Slide the sheet up or left', bump('s', 0.5, -3, 3), 4, 107);
          // two round grips: the far one tilts the sheet, the one on the lamp pushes it along. Anywhere else: spin the glass and look at it from every side
          var slideAt = function () { var q = sheet(r.solid, vis.a, vis.s); return at3(base(0, q), [q.n[0] * q.s - q.u[0] * SL, 4, q.n[2] * q.s - q.u[2] * SL]); }, far = function (p, g) { return Math.sqrt(Math.pow(p[0] - g[0], 2) + Math.pow(p[1] - g[1], 2)); };
          var how = 'a', p0 = null, s0 = 0, gripAt = function (deg, s) { var q = sheet(r.solid, deg, s); return pour ? [C[0] - 26 * Math.cos(deg * RAD), C[1] - 26 * Math.sin(deg * RAD)] : at3(base(0, q), [q.n[0] * q.s + q.u[0] * 5.6, 0, q.n[2] * q.s + q.u[2] * 5.6]); };
          K.touch(st, { x: 28, y: 26, w: 71, h: 64, z: 8, dir: 'turn', relative: true, on: function () { return X.started() && !X.won(); }, at: function () { return cam > 0 ? null : gripAt(d.a, d.s); },
            start: function (p) { var g = gripAt(d.a, d.s); p0 = p; s0 = d.s; spinFrom = [p[0], p[1], yaw, lift]; how = far(p, g) < 10 ? 'a' : !pour && far(p, slideAt()) < 6.5 ? 's' : 'spin'; }, value: function () { return how === 'spin' ? NaN : d[how]; },
            want: function (x, y) { if (how === 'spin') { settle(); spinTo(x, y); draw(); st.changed(); return null; } if (how === 'a') { var best = 0, most = 1e9, i; for (i = 0; i <= 90; i += 15) { var g = gripAt(i, d.s), e = (g[0] - x) * (g[0] - x) + (g[1] - y) * (g[1] - y); if (e < most) { most = e; best = i; } } return best; } var q = sheet(r.solid, d.a, 0), b = base(0, q), vx = dot(b.r, q.n) * C[2], vy = -dot(b.v, q.n) * C[2], v; if (pour) { vx = 0; vy = -C[2]; } v = s0 + ((x - p0[0]) * vx + (y - p0[1]) * vy) / Math.max(4, vx * vx + vy * vy); return Math.max(-3, Math.min(3, Math.round(v * 2) / 2)); },
            set: function (v) { settle(); d[how] = v; d.moved = true; sound('tick'); X.say(X.askFor()); slideTo(); X.draw(); st.changed(); } });
        }

        var part = function (b, q, sg, off, tint, solidity) {   // the glass on one side of the sheet: sg 1 below it, -1 above it
          var turn = function (p) { return pour ? [dot(p, q.u), p[1], dot(p, q.n)] : p; }, put = function (p) { p = turn(p); return at3(b, [p[0] + off[0], p[1] + off[1], p[2] + off[2]]); }, s = '', back = '', front = '';
          if (m.round) {
            var all = []; m.faces.forEach(function (f) { var c = clip(f, q, sg); if (c) c.forEach(function (p) { all.push(put(p)); }); }); if (all.length < 3) return ''; var g = P.grad([P.light(tint, 0.5), tint, P.dark(tint, 0.3), P.light(tint, 0.25)], 'flat'); s = g.def + D.poly(hull(all), g.url, 'fill-opacity="' + solidity + '" stroke="' + P.light(tint, 0.6) + '" stroke-width=".55"');
            m.rims.forEach(function (f) { var c = clip(f, q, sg); if (c) s += D.poly(c.map(put), 'rgba(255,255,255,.10)', 'stroke="rgba(255,255,255,.55)" stroke-width=".4"'); });
            if (r.solid === 'ball' && sg * q.s < 2) { var h = at3(b, [off[0] - 1.2, off[1] - 1.5, off[2] + 1.6]); s += D.oval(h[0], h[1], 2.6, 1.5, '#ffffff', 'opacity=".5" transform="rotate(-30 ' + h[0].toFixed(1) + ' ' + h[1].toFixed(1) + ')"'); }
            return s;
          }
          m.faces.forEach(function (f) { var c = clip(f, q, sg); if (!c) return; var nn = unit(cross([f[1][0] - f[0][0], f[1][1] - f[0][1], f[1][2] - f[0][2]], [f[2][0] - f[0][0], f[2][1] - f[0][1], f[2][2] - f[0][2]])); if (dot(nn, f[0]) < 0) nn = [-nn[0], -nn[1], -nn[2]]; var see = dot(turn(nn), b.f) > 0, sh = 0.5 + 0.5 * dot(nn, unit([-0.2, -0.7, 0.7])); var pg = D.poly(c.map(put), P.mix(gt, P.light(tint, 0.45), sh), 'fill-opacity="' + (see ? solidity * 0.8 : solidity * 0.4) + '" stroke="' + (see ? 'rgba(255,255,255,.85)' : 'rgba(255,255,255,.3)') + '" stroke-width="' + (see ? 0.55 : 0.35) + '"'); if (see) front += pg; else back += pg; });
          return back + front;
        };
        // two arrows on the turntable say: spin me. They glow until the child has done it once
        var spinSign = function (b, low) { var s = '', rr = pour ? 4 : 5.5, seen = X.memo.spun, one = function (a0, a1) { var p = [], i, a; for (i = 0; i <= 8; i++) { a = (a0 + (a1 - a0) * i / 8 + 34 + yaw) * RAD; p.push(at3(b, [-rr * Math.sin(a), -rr * Math.cos(a), low])); } var e = p[8], f = p[6]; s += '<polyline points="' + p.map(function (q) { return q[0].toFixed(2) + ',' + (q[1] + 0.8).toFixed(2); }).join(' ') + '" fill="none" stroke="#ffffff" stroke-width=".9" stroke-linecap="round"/>' + D.arrow(f[0], f[1] + 0.8, e[0], e[1] + 0.8, '#ffffff', 0.8); }; one(-14, -44); one(14, 44); return '<g opacity="' + (seen ? 0.45 : 0.95) + '"' + (seen ? '' : ' class="k-glow"') + '>' + s + '</g>'; };
        var draw = function () {
          var c = LASER[X.memo.kind], q = sheet(r.solid, vis.a, vis.s), b = base(cam, q), s = '', help = X.teach >= 2 || X.help || X.won(), pts = face(m, q), put = function (x, y) { return pour ? at3(b, [y, -x, q.s]) : at3(b, [q.n[0] * q.s + q.u[0] * y, -x, q.n[2] * q.s + q.u[2] * y]); }, i, show = cam > 0 || (X.started() && X.teach >= 1) || X.help;
          // the turntable
          var low = pour ? -4.6 : -m.h / 2, tt = ring(4.7, low, 36).map(function (p) { return at3(b, p); }); if (cam < 1) s += '<g opacity="' + (1 - cam) + '">' + D.poly(hull(tt).map(function (p) { return [p[0], p[1] + 1.8]; }), '#05080c') + D.poly(hull(tt), '#1f3340', 'stroke="' + (X.started() ? c : T.acc2) + '" stroke-width=".5"') + (X.started() && !X.won() && cam === 0 ? spinSign(b, low) : '') + '</g>';
          s += P.glow(C[0], C[1], 30, GLASS[r.solid], 0.36);
          if (!X.started()) {   // the test: every tap cuts the glass once more
            var n = Math.ceil(slabs) + 1, k = slabs - Math.floor(slabs) || (slabs ? 1 : 0), cut = [], j; for (i = 1; i < n; i++) cut.push(-m.h / 2 + m.h * i / n * 0.86);
            for (j = 0; j < n; j++) { var lo = { n: [0, 0, 1], s: j ? cut[j - 1] : -9 }, hi = { n: [0, 0, 1], s: j < n - 1 ? cut[j] : 9 }, keep = m.faces; m = { h: m.h, round: m.round, faces: keep.map(function (f) { return clip(f, lo, -1); }).filter(Boolean), rims: (m.rims || []).map(function (f) { return clip(f, lo, -1); }).filter(Boolean) }; if (m.round || 1) { var L = { n: hi.n, u: [1, 0, 0], s: hi.s, deg: 0 }; s += part(base(0, L), L, 1, [0, 0, (j - (n - 1) / 2) * (n > 1 ? 1.15 * k : 0)], GLASS[r.solid], 0.55); if (j < n - 1) { var fc = face(mesh(r.solid), L); s += D.poly(fc.map(function (p) { return at3(base(0, L), [p[1], -p[0], hi.s + (j - (n - 1) / 2) * 1.15 * k]); }), c, 'opacity=".8" stroke="#ffffff" stroke-width=".5"'); } } m = mesh(r.solid); }
            V.set(s); return;
          }
          var fly = [q.n[0] * cam * 5, 0, q.n[2] * cam * 5]; if (pour) fly = [0, 0, 0];
          if (pour) s += part(b, q, 1, [0, 0, 0], '#2f8fe0', 0.85); else s += part(b, q, 1, [0, 0, 0], GLASS[r.solid], 0.6);
          // the sheet of light, from its lamp to its far edge
          if (!pour) { var e = [put(-4, -SL), put(4, -SL), put(4, SL), put(-4, SL)]; s += '<g opacity="' + (1 - cam * 0.85) + '">' + D.poly(e, c, 'fill-opacity=".26" stroke="' + c + '" stroke-width=".7"'); for (i = -3; i <= 3; i += 2) { var l1 = put(i, -SL), l2 = put(i, SL); s += D.line(l1[0], l1[1], l2[0], l2[1], c, 0.35, 'opacity=".6"'); } s += D.line(e[0][0], e[0][1], e[1][0], e[1][1], '#05080c', 3) + D.line(e[0][0], e[0][1], e[1][0], e[1][1], c, 1) + '</g>'; }
          if (pts.length) { var pg = pts.map(function (p) { return put(p[0], p[1]); }); if (pour) s += D.poly(pg, '#a8e2ff', 'fill-opacity=".92" stroke="#ffffff" stroke-width=".7"') + (cam > 0.5 ? neon(function (cc, w2) { return D.poly(pg, 'none', w2 + ' stroke="' + cc + '"'); }, c) : '') + D.pic('🦆', at3(b, [0, 0, q.s])[0], at3(b, [0, 0, q.s])[1] - 2.6 * (1 - cam), 8.5); else if (show) s += D.poly(pg, P.light(c, 0.35), 'fill-opacity="' + (0.55 + cam * 0.3) + '"') + neon(function (cc, w2) { return D.poly(pg, 'none', w2 + ' stroke="' + cc + '"'); }, c); }
          if (cam < 1 || pour) s += '<g opacity="' + (pour ? 1 - cam * 0.6 : 1 - cam) + '">' + part(b, q, -1, fly, GLASS[r.solid], pour ? 0.22 : 0.42) + '</g>';
          // the neon tube, laid on the sheet, so it can be compared with the glass
          if (isNeon && (help || cam > 0) && pts.length) { var z = size(pts), tp = tubePts(r.w, d).map(function (p) { return put(p[0], p[1] + z.lo); }); s += D.poly(tp, 'none', 'stroke="#ffffff" stroke-width="1.1" stroke-dasharray="2 1.4"'); }
          // left: the shape to make, and (with help) the slice so far
          if (!isNeon) {
            var card = function (y, t, hot) { return D.rect(3.5, y, 23, 23.5, 'rgba(5,8,12,.55)', 2.4, 'stroke="' + (hot ? c : T.line) + '" stroke-width=".5"') + K.txt(15, y + 5, t, 3, T.soft); };
            s += card(28, 'MAKE THIS', true) + neon(function (cc, w2) { return icon(r.name, 15, 42, 1, cc, w2); }, c);
            if (help) { s += card(54, pour ? 'FROM ABOVE' : 'YOUR SLICE'); if (pts.length) { var zz = size(pts), kk = Math.min(2.2, 15 / Math.max(zz.w, zz.h)); s += D.poly(pts.map(function (p) { return [15 + p[0] * kk, 68.4 - (p[1] - zz.lo - zz.h / 2) * kk]; }), P.light(pour ? '#2f8fe0' : c, 0.35), 'fill-opacity=".85" stroke="#ffffff" stroke-width=".6"'); } else s += K.txt(15, 69, 'nothing', 3.2, T.soft); }
          } else {
            s += D.rect(51, 28, 46, 62, 'rgba(5,8,12,.6)', 2.6, 'stroke="' + T.line + '" stroke-width=".5"'); for (i = -3; i <= 3; i++) for (var y2 = 0; y2 <= 8; y2++) s += D.circ(BX + i * BK, BY - y2 * BK, 0.35, 'rgba(255,255,255,.28)');
            s += K.txt(74, 33, 'YOUR NEON', 3, T.soft) + K.txt(25, 31, X.won() || cam > 0.5 ? 'THE REAL SLICE' : 'LASER IS SET', 3, T.soft);
            if (X.won()) { var wz = size(pts); s += D.poly(pts.map(function (p) { return [BX + p[0] * BK, BY - (p[1] - wz.lo) * BK]; }), P.light(c, 0.3), 'opacity=".55"'); }
            var np = tubePts(r.w, d).map(function (p) { return [BX + p[0] * BK, BY - p[1] * BK]; }); s += neon(function (cc, w2) { return D.poly(np, 'none', w2 + ' stroke="' + cc + '"'); }, c);
          }
          // the wall of slices made so far
          for (i = 0; i < X.total; i++) s += D.rect((isNeon ? 7 : 34) + i * (isNeon ? 9 : 13) - 4, 88.8, 8, 8, 'rgba(5,8,12,.5)', 1.4, 'stroke="' + T.line + '" stroke-width=".35"');
          for (i = 0; i < wall.length; i++) { var a = wall[i]; if (!a) continue; var az = size(a.p), ak = 5.6 / Math.max(az.w, az.h), ax = (isNeon ? 7 : 34) + i * (isNeon ? 9 : 13); s += D.poly(a.p.map(function (p) { return [ax + p[0] * ak, 92.6 - (p[1] - az.lo - az.h / 2) * ak]; }), a.c, 'fill-opacity=".35" stroke="' + a.c + '" stroke-width=".7"' + (X.won() && X.index === X.total - 1 ? ' class="k-glow"' : '')); }
          // on top of it all: the grip that pushes the sheet, and the first-time words
          if (X.started() && !X.won() && cam === 0) {
            if (!isNeon && !pour) { var g0 = slideAt(), g1 = at3(b, [q.n[0] * (q.s + 1) - q.u[0] * SL, 4, q.n[2] * (q.s + 1) - q.u[2] * SL]), gx = g1[0] - g0[0], gy = g1[1] - g0[1], gl = Math.sqrt(gx * gx + gy * gy) || 1; if (gl < 0.8) { gx = 0; gy = -1; gl = 1; } gx *= 2.6 / gl; gy *= 2.6 / gl; s += D.circ(g0[0], g0[1], 4.3, T.acc, 'stroke="#ffffff" stroke-opacity=".4" stroke-width=".5"') + D.arrow(g0[0], g0[1], g0[0] + gx, g0[1] + gy, '#ffffff', 0.8) + D.arrow(g0[0], g0[1], g0[0] - gx, g0[1] - gy, '#ffffff', 0.8); }
            if (!X.memo.spun) s += K.txt(C[0], C[1] + C[2] * 4.9 + (isNeon ? 7.4 : pour ? 1 : 3.2), 'drag to spin', 3, '#ffffff', 'middle', 'stroke="#0b1017" stroke-width=".9" paint-order="stroke"');
          }
          V.set(s);
        };
        var reveal = function (then) { if (stop) stop(); vis.a = isNeon ? r.at[0] : d.a; vis.s = isNeon ? r.at[1] : d.s; fx.flash(st, LASER[X.memo.kind]); fx.shake(st, 0.6); stop = tween(X, 1000, function (k) { cam = k; draw(); }, then); };
        return {
          draw: draw,
          point: function () {
            if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || cam > 0) return null; if (isNeon) { var a = r.ans, x5 = spec.curves ? [10.6, 30.3, 50, 69.7, 89.4] : [12.8, 37.6, 62.4, 87.2]; return a.round !== d.round ? [x5[4] + 1, 113] : !a.round && d.t !== a.t ? [x5[d.t > a.t ? 0 : 1] + 3, 113] : d.h !== a.h ? [x5[d.h > a.h ? 2 : 3] + 3, 113] : null; }
            if (look(r.solid, d.a, d.s).name === r.name) return null; return d.a !== r.to[0] ? [d.a > r.to[0] ? 16 : 41, 113] : d.s !== r.to[1] ? [d.s > r.to[1] ? 65 : 90, 113] : null;
          },
          miss: function () {
            var got = isNeon ? tube(r.w, d) : look(r.solid, d.a, d.s).name, tip = ADVICE[r.name];
            X.say(isNeon ? (got === r.name ? 'Right shape. The size is off. Compare the edges.' : 'Your neon is ' + A[got] + '. It does not fit the cut.') : got === 'none' ? pour ? 'No water, no slice. The duck is not amused.' : 'You missed the glass. The glass is relieved.' : 'That came out as ' + A[got] + '. ' + (tip.length < 40 ? tip : '')); reveal();
            X.later(4600, function () { tween(X, 700, function (k) { cam = 1 - k; draw(); }, function () { X.say(X.askFor()); X.draw(); }); });
          },
          win: function () {
            var c = LASER[X.memo.kind], a = isNeon ? r.at : [d.a, d.s], L = look(r.solid, a[0], a[1]), last = X.index === X.total - 1; if (!wall[X.index]) wall[X.index] = { p: L.pts, c: c };
            X.say(last ? 'Five slices on the wall. Lights up.' : ['Clean cut. Hang it on the wall.', 'Perfect slice. The glass approves.', 'That one goes in the front room.', 'Smooth. The guard is impressed.'][X.index % 4]);
            reveal(function () { fx.boom(st, 'spark', C[0], C[1], { n: 40, colors: [c, '#ffffff', GLASS[r.solid]] }); fx.punch(st, C[0], C[1], 1.05); if (last) fx.finale(X, [c, '#ffffff', T.acc2]); });
          }
        };
      }
    });
  });
  S.shell.laserslice = { look: look, size: size };
})();
