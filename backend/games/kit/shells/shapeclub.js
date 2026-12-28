/* Sidekick game shell: shapeclub. Shape Club. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   A neon dance club for four-sided shapes. Bo the bouncer has a scanner: every door checks a RULE, never a look, so a square may walk into the
   rectangle room. Rooms: quad (4 sides), trap (just 1 pair of parallel sides), para (2 pairs), rect (4 right angles), rhomb (4 equal sides), square (both).
   Five jobs, one per round `kind`:
     kind: 'door', room: 'rect', guests: ['rect', 'square@45', 'para', ...]   Drag every guest who keeps the rule into the room (4 to 6 guests; '@45'
                                               turns one; also kite and tri).                          trap: the squares are left outside
     kind: 'bands', guest: 'square', tilt: 20  Slide every wristband that fits onto the guest's arm.   trap: only the band with its own name
     kind: 'prove', guest: 'square', room: 'rect', tilt: 20   "Every square is a rectangle." Pick a tool (corner, stick, rails) and test every place
                                               the rule needs.                                         trap: 'It looks like one'
     kind: 'bust', guest: 'rect', room: 'square', from: [4, 0, 4]   "Every rectangle is a square." Not true: stretch a rubber shape on pegs until it is
                                               a rectangle that is not a square. from: [wide, lean, tall].   trap: a shape that only looks right
     kind: 'map', rooms: ['quad', 'para', 'rect', 'square']   Hang the signs on rooms inside rooms, biggest club first.        trap: back to front
     kind: 'map', tree: true, rooms: ['quad', 'trap', 'para', 'rect', 'rhomb', 'square']   The same as wires of light (trap may be left out).
   Round keys: kind and the keys above; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, sky (0 to 3), songs (six emoji), play, rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, SKY = 0;
  // [wall top, wall bottom, neon one, neon two, floor one, floor two]
  var SKIES = [['#1a0b3f', '#4b1579', '#ff3fa4', '#21e6ff', '#7a1fc0', '#ff3fa4'], ['#04203f', '#0b5088', '#2bffb0', '#ffe14d', '#0a6db0', '#19d8c0'], ['#3a0a35', '#8a1c3f', '#ffb02e', '#ff5fd2', '#c02b52', '#ff9a2e'], ['#0c1445', '#2b2f9a', '#c6ff3d', '#ff4f8b', '#2f39c0', '#8ef04a']];
  var NIGHT = '#150a33';
  var NAMES = { quad: 'quadrilateral', trap: 'trapezoid', para: 'parallelogram', rect: 'rectangle', rhomb: 'rhombus', square: 'square', kite: 'kite', tri: 'triangle' };
  var RULE = { quad: '4 sides', trap: 'just 1 parallel pair', para: '2 parallel pairs', rect: '4 right angles', rhomb: '4 equal sides', square: 'equal sides, right angles' };
  var LONG = { quad: '4 sides', trap: 'just 1 pair of parallel sides', para: '2 pairs of parallel sides', rect: '4 right angles', rhomb: '4 equal sides', square: RULE.square };
  var INKS = { quad: '#39d98a', trap: '#ff9a2e', para: '#3aa8ff', rect: '#19d3c5', rhomb: '#ff5fb0', square: '#ffd23f', kite: '#b98bff', tri: '#ff7a5c' };
  // the guests: corners in order, and what is true of them
  var SHAPE = { square: { p: [[-5.6, -5.6], [5.6, -5.6], [5.6, 5.6], [-5.6, 5.6]], two: 1, right: 1, same: 1 }, rect: { p: [[-7.6, -4.2], [7.6, -4.2], [7.6, 4.2], [-7.6, 4.2]], two: 1, right: 1 }, rhomb: { p: [[-3, -5.2], [7.5, -5.2], [3, 5.2], [-7.5, 5.2]], two: 1, same: 1 },
    para: { p: [[-3.4, -4.2], [8, -4.2], [3.4, 4.2], [-8, 4.2]], two: 1 }, trap: { p: [[-3.8, -4.8], [3.4, -4.8], [7.8, 4.8], [-7.6, 4.8]], one: 1 }, quad: { p: [[-7, -3.6], [3, -7], [7.4, 3], [-4, 6.6]] }, kite: { p: [[0, -7.4], [5.4, -2], [0, 8], [-5.4, -2]] }, tri: { p: [[0, -6.6], [7, 5.2], [-7, 5.2]], three: 1 } };
  (function () { var r = SHAPE.rhomb.p, w = Math.hypot(4.5, 10.4), i; for (i = 0; i < 4; i++) r[i] = [[-(w - 4.5) / 2 + 0, -5.2], [(w + 4.5) / 2, -5.2], [(w - 4.5) / 2, 5.2], [-(w + 4.5) / 2, 5.2]][i]; })();   // all four sides really are the same length
  var fits = function (g, room) { var q = SHAPE[g]; return room === 'quad' ? !q.three : room === 'trap' ? !!q.one : room === 'para' ? !!q.two : room === 'rect' ? !!q.right : room === 'rhomb' ? !!q.same : !!(q.right && q.same); };
  var spin = function (pts, a) { a = (a || 0) * Math.PI / 180; return pts.map(function (p) { return [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)]; }); };
  var on = function (a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };

  // Bo the bouncer. His shades slide up when he is happy and drop when he is surprised
  var bo = function (m) {
    var shades = function (y, t) { return '<g transform="translate(0 ' + y + ') rotate(' + (t || 0) + ' 50 46)"><path d="M22 40h56l-3 13q-2 6 -9 6h-6q-6 0 -8 -6l-2 -5 -2 5q-2 6 -8 6h-6q-7 0 -9 -6z" fill="#14102b"/><path d="M29 44l8 0 -5 9M57 44l8 0 -5 9" stroke="#7df" stroke-width="2.600" fill="none" opacity=".8" stroke-linecap="round"/></g>'; }, eyes = m === 'yay' ? '<path d="M31 49q6 -8 12 0M57 49q6 -8 12 0" fill="none" stroke="#14102b" stroke-width="3.800" stroke-linecap="round"/>' : '<circle cx="37" cy="48" r="7.500" fill="#fff"/><circle cx="63" cy="48" r="7.500" fill="#fff"/><circle cx="37" cy="48" r="3.200" fill="#14102b"/><circle cx="63" cy="48" r="3.200" fill="#14102b"/>';
    return '<path d="M14 100q2 -24 36 -24t36 24z" fill="#ff3fa4"/><path d="M40 78l10 12 10 -12z" fill="#fff"/><path d="M50 86l-7 -4v9zM50 86l7 -4v9z" fill="#14102b"/><circle cx="17" cy="50" r="8" fill="#7a4fd6"/><circle cx="83" cy="50" r="8" fill="#7a4fd6"/><path d="M16 46q-2 -34 34 -34t34 34q2 34 -34 34T16 46z" fill="#8f63ea"/><path d="M30 18q6 -14 12 -5 4 -11 10 0 6 -10 12 2 6 -2 7 5z" fill="#4a2a9a"/><ellipse cx="50" cy="64" rx="22" ry="14" fill="#c9b3ff"/><circle cx="46" cy="57.500" r="1.800" fill="#4a2a9a"/><circle cx="54" cy="57.500" r="1.800" fill="#4a2a9a"/><circle cx="85" cy="58" r="3" fill="#ffd23f"/>'
      + (m === 'idle' ? shades(0) + '<path d="M41 68q9 6 18 0" fill="none" stroke="#4a2a9a" stroke-width="3.400" stroke-linecap="round"/>' : m === 'yay' ? eyes + shades(-24, -4) + '<path d="M36 64q14 5 28 0 -1 13 -14 13t-14 -13z" fill="#4a1550"/><path d="M42 66h7v4h-7z" fill="#ffd23f"/>' : eyes + shades(17, 6) + '<ellipse cx="50" cy="73" rx="4.500" ry="4" fill="#4a1550"/>');
  };

  K.look('shapeclub', { world: 'none|none|0||chip|-3', host: '🪩', fx: 'zing', face: bo, art: function (p) {
    var c = SKIES[SKY], T = p.T, y = p.top + 74, g = P.grad([c[0], c[1]]), s = g.def + '<rect width="100" height="' + T + '" fill="' + g.url + '"/>', i, j;
    for (j = 0; j < 22; j++) for (i = 0; i < 9; i++) if (p.rnd() < 0.5) s += D.rect(i * 12.4 - (j % 2 ? 6 : 0), j * 4.7, 11.6, 4, '#ffffff', 0.5, 'opacity="' + (p.rnd() * 0.05).toFixed(3) + '"');
    // light beams from the disco ball
    [[-30, c[2]], [8, c[3]], [52, c[2]], [94, c[3]], [136, c[2]]].forEach(function (b, k) { s += '<g class="k-glow" style="animation-duration:' + (2 + k * 0.4) + 's">' + P.beam(50, 16, b[0], y + 8, 24, b[1]).replace(/stop-opacity="\.75"/, 'stop-opacity=".34"') + '</g>'; });
    // neon tubes on the walls
    var tube = function (d, col) { return D.path(d, 'none', 'stroke="' + col + '" stroke-width="2.6" opacity=".25"') + D.path(d, 'none', 'stroke="' + col + '" stroke-width="1"') + D.path(d, 'none', 'stroke="#ffffff" stroke-width=".35" opacity=".9"'); };
    s += tube('M-2 ' + (p.top + 30) + 'l5 6 -5 6 5 6 -5 6 5 6', c[2]) + tube('M102 ' + (p.top + 30) + 'l-5 6 5 6 -5 6 5 6 -5 6', c[3]);
    // the floor: squares of light that take turns
    var gx = function (k, d) { return 50 + (k - 4) * (12 + d * 9); }, gy = function (d) { return y + (T - y) * d * d / 25 + d * 0.6; };
    s += D.rect(0, y, 100, T - y, c[4]); for (j = 0; j < 5; j++) for (i = -2; i < 10; i++) if ((i + j) % 2 === 0) s += '<g class="k-glow" style="animation-delay:-' + ((i * 3 + j * 5) % 7 * 0.2).toFixed(1) + 's">' + D.poly([[gx(i, j), gy(j)], [gx(i + 1, j), gy(j)], [gx(i + 1, j + 1), gy(j + 1)], [gx(i, j + 1), gy(j + 1)]], (i + 20) % 3 ? c[5] : c[3], 'opacity=".75"') + '</g>';
    s += D.rect(0, y - 0.8, 100, 1.4, '#ffffff', 0.7, 'opacity=".8"');
    var ball = P.grad(['#ffffff', '#c9d4f5', '#6b78b5'], 'ball'); s += ball.def + D.line(50, 0, 50, 10, '#ffffff', 0.4) + D.circ(50, 17, 7.6, ball.url); for (i = 0; i < 7; i++) s += D.path('M' + (42.4 + 0.3) + ' ' + (12 + i * 1.8) + 'h14.600', 'none', 'stroke="' + c[1] + '" stroke-width=".25" opacity=".6"') + D.oval(50, 17, 1.2 + i, 7.6, 'none', 'stroke="' + c[1] + '" stroke-width=".25" opacity=".6"');
    return s;
  } });

  // a guest: a shape with a face and dancing shoes. o: mood, marks ('r' right angles, 'e' equal sides, 'p' parallel sides), bare (no legs), flat (one color)
  var guest = function (kind, tilt, o) {
    o = o || {}; var q = SHAPE[kind], p = o.pts || spin(q.p, tilt), c = o.color || INKS[kind], g = P.grad([P.light(c, 0.45), c, P.dark(c, 0.14)], 'ball'), m = o.marks == null ? 're' : o.marks, s = g.def, i, n = p.length, low = Math.max.apply(null, p.map(function (v) { return v[1]; })), cx = p.reduce(function (a, v) { return a + v[0]; }, 0) / n, cy = p.reduce(function (a, v) { return a + v[1]; }, 0) / n, k = o.k || 1;
    if (!o.bare) s += D.path('M-2.200 ' + (low - 3) + 'V' + (low + 1.6) + 'M2.200 ' + (low - 3) + 'V' + (low + 1.6), 'none', 'stroke="#ffffff" stroke-width=".9"') + D.path('M-1.700 ' + (low + 2.4) + 'h-2.600q0 -1.300 1.400 -1.300h1.200zM1.700 ' + (low + 2.4) + 'h2.600q0 -1.300 -1.400 -1.300h-1.200z', '#ffffff');
    s += D.poly(p, g.url, 'stroke="#ffffff" stroke-width="' + 0.9 * k + '"') + P.face(cx, cy - 1.2, (kind === 'kite' || kind === 'tri' ? 0.56 : 0.68) * k, o.mood || 'happy'); var ink = '#1a0b3f';
    for (i = 0; i < n; i++) { var a = p[i], b = p[(i + 1) % n], z = p[(i + n - 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), L2 = Math.hypot(z[0] - a[0], z[1] - a[1]), e = on(a, b, 1.9 * k / L), f = on(a, z, 1.9 * k / L2), mid = on(a, b, 0.5), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
      if (m.indexOf('r') >= 0 && q.right) s += D.path('M' + e[0].toFixed(2) + ' ' + e[1].toFixed(2) + 'L' + (e[0] + f[0] - a[0]).toFixed(2) + ' ' + (e[1] + f[1] - a[1]).toFixed(2) + 'L' + f[0].toFixed(2) + ' ' + f[1].toFixed(2), 'none', 'stroke="' + ink + '" stroke-width="' + 0.55 * k + '"');
      if (m.indexOf('e') >= 0 && q.same) s += D.line(mid[0] - uy * 1.3 * k, mid[1] + ux * 1.3 * k, mid[0] + uy * 1.3 * k, mid[1] - ux * 1.3 * k, ink, 0.7 * k);
      if (m.indexOf('p') >= 0 && (q.two || (q.one && i % 2 === 0))) { var w = i < 2 ? 1 : -1, j; for (j = 0; j <= i % 2; j++) { var h = on(a, b, 0.5 + w * (0.2 + j * 1.3 / L)); s += D.path('M' + (h[0] - ux * w * 1.1 - uy * 1.1).toFixed(2) + ' ' + (h[1] - uy * w * 1.1 + ux * 1.1).toFixed(2) + 'L' + h[0].toFixed(2) + ' ' + h[1].toFixed(2) + 'L' + (h[0] - ux * w * 1.1 + uy * 1.1).toFixed(2) + ' ' + (h[1] - uy * w * 1.1 - ux * 1.1).toFixed(2), 'none', 'stroke="' + ink + '" stroke-width=".6"'); } } }
    return s;
  };
  var face = function (kind, tilt, o) { return '<svg viewBox="-9 -9 18 19.500" style="width:100%;height:100%;overflow:visible">' + guest(kind, tilt, o) + '</svg>'; };
  var glow = function (x, y, t, size, c, anchor) { return '<g style="paint-order:stroke" stroke="' + c + '" stroke-width="' + size * 0.36 + '" stroke-linejoin="round" opacity=".5">' + K.txt(x, y, t, size, '#ffffff', anchor) + '</g>' + K.txt(x, y, t, size, '#ffffff', anchor); };
  var tube = function (x, y, w, h, c, r, more) { var a = '" rx="' + (r || 3) + '" fill="none" stroke="'; return '<g ' + (more || '') + '><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + a + c + '" stroke-width="2.600" opacity=".35"/><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + a + c + '" stroke-width="1.100"/><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + a + '#ffffff" stroke-width=".350" opacity=".9"/></g>'; };
  var plate = function (k, rule, size) { return '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.3cqw;border-radius:2.6cqw;background:' + NIGHT + ';border:.7cqw solid ' + INKS[k] + ';box-shadow:0 0 2.4cqw ' + INKS[k] + 'aa,inset 0 0 1.6cqw ' + INKS[k] + '66;font:700 ' + (size || 4.3) + 'cqw/1 Fredoka,sans-serif;color:#fff">' + NAMES[k] + (rule ? '<span style="font-size:3.1cqw;font-weight:600;color:' + P.light(INKS[k], 0.45) + '">' + RULE[k] + '</span>' : '') + '</div>'; };
  var an = function (k) { return (k === 'none' ? 'a ' : 'a ') + NAMES[k]; }, ORDER = ['quad', 'trap', 'para', 'rect', 'rhomb', 'square'];
  // what a rubber shape on the pegs is: base (w, 0), side (s, h)
  var kindOf = function (w, s, h) { var r = s === 0, e = w * w === s * s + h * h; return r && e ? 'square' : r ? 'rect' : e ? 'rhomb' : 'para'; };
  var TOOL = { rect: 'corner', rhomb: 'stick', para: 'rails' };

  S.shell.add('shapeclub', function (spec) {
    SKY = [0, 1, 2, 3].indexOf(spec.sky) < 0 ? 0 : spec.sky; var sky = SKIES[SKY];
    return K.build('shapeclub', spec, {
      picks: ['🎸', '🥁', '🎺', '🎹', '🎻', '🎤'], pickKey: 'songs', pickLabel: 'Play this in the club', lines: ['Pick the music for tonight!', 'Turn the lights on! Tap 3 times.'], intro: 'Pick the music. Then turn the lights on!',
      host: '🪩', hostLabel: 'Bo the bouncer', emoji: '🪩', done: 'What a party!', last: 'Last guest list. Bo puts his scanner away.', askSize: 4.5, cheerAt: [50, 30],
      read: function (o, name) {
        var k = o.kind, r = { kind: k, room: o.room, tilt: o.tilt || 0, guest: o.guest }, bad = function (t) { fail('shapeclub', name + ' ' + t); };
        if (['door', 'bands', 'prove', 'bust', 'map'].indexOf(k) < 0) bad('needs `kind`: door, bands, prove, bust or map');
        if (k === 'door') { r.guests = (o.guests || []).map(function (g) { var a = String(g).split('@'); if (!SHAPE[a[0]]) bad('has an unknown guest ' + g); return { k: a[0], a: +a[1] || 0, ok: fits(a[0], o.room) }; }); if (!RULE[o.room] || r.guests.length < 4 || r.guests.length > 6) bad('needs `room` and 4 to 6 `guests`'); if (!r.guests.some(function (g) { return g.k === 'square' && g.ok; }) || !r.guests.some(function (g) { return g.k !== 'square' && g.ok; })) bad('needs a square and another guest who both fit'); }
        if (k === 'bands' && (!SHAPE[o.guest] || !RULE[o.guest])) bad('needs `guest`'); if (k === 'bands') { r.bands = ORDER.filter(function (b) { return fits(o.guest, b); }); if (r.bands.length < 2) bad('needs a guest who fits in at least 2 rooms'); }
        if (k === 'prove' && (!TOOL[o.room] || !SHAPE[o.guest] || !fits(o.guest, o.room))) bad('needs a `guest` that always fits the `room` (rect, rhomb or para)');
        if (k === 'bust') { r.from = o.from || [4, 0, 4]; r.ans = { 'rect>square': [5, 0, 3], 'rhomb>square': [5, 3, 4], 'para>rect': [5, 2, 4], 'para>rhomb': [5, 2, 4] }[o.guest + '>' + o.room]; r.slip = { 'rect>square': [5, 0, 5], 'rhomb>square': [5, 2, 4], 'para>rect': [5, 0, 4], 'para>rhomb': [5, 3, 4] }[o.guest + '>' + o.room]; if (!r.ans) bad('can bust: rect is square, rhomb is square, para is rect, para is rhomb'); }
        if (k === 'map') { r.rooms = o.rooms || []; r.tree = !!o.tree; r.six = r.rooms.length === 6; if (r.rooms.length < 3 || r.rooms.some(function (q) { return !RULE[q]; }) || (r.tree && r.rooms.length < 5) || (!r.tree && r.rooms.length > 4)) bad('needs `rooms`: 3 or 4 in a row, or 5 or 6 with `tree`'); }
        return r;
      },
      data: function (G) { var r = G.r; return r.kind === 'door' ? { inside: [] } : r.kind === 'bands' ? { on: [] } : r.kind === 'prove' ? { tool: '', done: [], call: G.teach >= 2 } : r.kind === 'bust' ? { w: r.from[0], s: r.from[1], h: r.from[2], call: G.teach >= 2 } : { map: r.rooms.map(function () { return ''; }) }; },
      say: function (G) { return { door: 'Drag in every guest who keeps the rule!', bands: 'Slide every band that fits onto the arm!', prove: G.teach < 2 ? 'Is the rumor true? Say it, then show it!' : 'Pick a tool, then test every spot on the shape!', bust: G.teach < 2 ? 'Is the rumor true? Say it, then show it!' : 'Pull the pink dots to stretch the shape!', map: G.r.tree ? 'Hang the signs, the biggest club on top!' : 'Hang the signs, the biggest club outside!' }[G.r.kind]; },
      ask: function (G) { var r = G.r; return { door: 'It is ' + NAMES[r.room] + ' night! Who keeps the rule?', bands: 'This guest is ' + (r.guest === 'quad' ? 'a wonky one' : an(r.guest)) + '. Which bands fit?', prove: '“Every ' + NAMES[r.guest] + ' is ' + an(r.room) + '.” ' + (G.called || G.teach >= 2 ? 'True! Show why.' : 'True, or busted?'), bust: '“Every ' + NAMES[r.guest] + ' is ' + an(r.room) + '.” ' + (G.called || G.teach >= 2 ? 'Not true! Pull the dots.' : 'True, or busted?'), map: r.tree ? 'Draw the club map. Which room is inside which?' : 'Rooms inside rooms! Which sign goes where?' }[r.kind]; },
      action: function (G) { return { door: 'Dance!', bands: 'Dance!', prove: G.teach < 2 ? 'Show Bo!' : 'Prove it!', bust: G.teach < 2 ? 'Show Bo!' : 'Bust it!', map: 'Open up!' }[G.r.kind]; },
      win: function (G) { var r = G.r; return { door: r.kind === 'door' ? 'Yes! They all have ' + (r.room === 'square' ? '4 equal sides and 4 right angles' : RULE[r.room]) + '. Squares too!' : '', bands: r.kind === 'bands' ? 'Yes! ' + an(r.guest).replace('a ', 'A ') + ' belongs in ' + r.bands.length + ' clubs at once.' : '', prove: 'Yes! Every ' + NAMES[r.guest] + ' has ' + RULE[r.room] + ', so it is ' + an(r.room) + '.', bust: 'Busted! That is ' + an(r.guest) + ', but it is not ' + an(r.room) + '.', map: 'Yes! ' + (r.tree ? 'A square is inside both the rectangle and the rhombus room.' : 'Every ' + (r.rooms ? NAMES[r.rooms[r.rooms.length - 1]] : '') + ' is in all the bigger rooms too.') }[r.kind]; },
      why: function (G) { var r = G.r; return { door: 'A square has ' + RULE[r.room === 'square' ? 'rect' : r.room] + ' too. Let it in!', bands: 'One band is not enough! Check every rule, not only its name.', prove: 'Looks can fool you. Test the rule with a tool!', bust: { 'rect>square': 'Bigger, but still a square. Make one side longer!', 'rhomb>square': 'It looks like one, but the sides are not equal.', 'para>rect': 'That one is a rectangle. Make it lean!', 'para>rhomb': 'That one has 4 equal sides. Make one side longer!' }[r.guest + '>' + r.room], map: 'Then only squares get in the front door! The biggest club goes outside.' }[r.kind]; },
      how: function (G) {
        var r = G.r; return { door: ['The sign shows the rule: ' + LONG[r.room] + '.', 'Drag in every guest who keeps it. Look at the little marks!'], bands: ['Every band has a rule. Does this guest keep it?', { at: 1, say: 'If yes, drag the band onto the arm. Then try the next.' }], prove: ['Pick the tool that tests the rule.', { at: 1, say: 'Now tap every spot that needs a test.' }], bust: ['Stretch the shape. The lamps show which rules it keeps.', 'Find one that breaks the rumor!'], map: ['Drag each sign to its room.', { at: 1, say: 'The biggest group is outside. Special ones go inside.' }] }[r.kind];
      },
      lesson: function (G) {
        var r = G.r, k = r.kind, q; if (k === 'door') { q = r.guests.filter(function (g) { return g.ok; }).map(function (g) { return g.k; }).indexOf('square'); return ['The rule is ' + LONG[r.room] + '. Names do not matter.', { at: q, say: 'A square has ' + (r.room === 'square' ? 'both' : LONG[r.room]) + ' too. Come in!' }, { at: r.guests.filter(function (g) { return g.ok; }).length, say: 'Everyone else breaks the rule. They stay outside.' }]; }
        if (k === 'bands') return r.bands.map(function (b, i) { return { at: i, say: b === 'square' ? 'Equal sides and right angles: it is a square too.' : LONG[b].charAt(0).toUpperCase() + LONG[b].slice(1) + '? Yes! That is ' + an(b) + '.' }; });
        if (k === 'prove') return ['The rule of ' + an(r.room) + ' is ' + LONG[r.room] + '. Take the tool for that.', { at: 1, say: r.room === 'rect' ? 'Test the corners, one by one.' : r.room === 'rhomb' ? 'Measure the sides, one by one.' : 'Lay the rails on one pair, then on the other.' }, { at: r.room === 'para' ? 3 : 5, say: 'It keeps the rule. So every ' + NAMES[r.guest] + ' is ' + an(r.room) + '.' }];
        if (k === 'bust') return { 'rect>square': ['A rectangle needs 4 right angles. So do not lean.', 'A square needs equal sides. Make them different!'], 'rhomb>square': ['A rhombus needs 4 equal sides. A square needs right angles too.', 'So lean it, but keep all the sides equal.'], 'para>rect': ['A parallelogram needs 2 pairs of parallel sides.', 'A rectangle needs right angles. So lean it!'], 'para>rhomb': ['A parallelogram needs 2 pairs of parallel sides.', 'A rhombus needs equal sides. Make them different!'] }[r.guest + '>' + r.room];
        return r.tree ? ['All of these have 4 sides. Quadrilateral goes on top.', { at: r.six ? 2 : 1, say: '2 pairs of parallel sides: parallelogram.' }, { at: r.rooms.length - 3, say: 'Right angles go one way, equal sides the other.' }, { at: r.rooms.length - 1, say: 'A square has both, so both wires lead to it.' }] : ['All of these have 4 sides, so quadrilateral is the biggest.'].concat(r.rooms.slice(1).map(function (b, i) { return { at: i + 1, say: 'Every ' + NAMES[b] + ' is ' + an(r.rooms[i]) + '. It goes inside.' }; }));
      },
      steps: function (G, slip) {
        var r = G.r, out = (r.kind === 'prove' || r.kind === 'bust') && G.teach < 2 ? [{ tap: r.kind === 'prove' ? 'yes' : 'nope' }] : [], k = r.kind;
        if (k === 'door') r.guests.forEach(function (g, i) { if (g.ok && !(slip && g.k === 'square')) out.push({ drag: 'g' + i, to: 'room' }); });
        else if (k === 'bands') (slip ? [r.guest === 'quad' ? 'para' : r.guest] : r.bands).forEach(function (b) { out.push({ drag: b, to: 'arm' }); });
        else if (k === 'prove') { out.push({ tap: slip ? 'eyes' : TOOL[r.room] }); (slip ? ['side0'] : r.room === 'rect' ? ['corner0', 'corner1', 'corner2', 'corner3'] : r.room === 'rhomb' ? ['side0', 'side1', 'side2', 'side3'] : ['side0', 'side1']).forEach(function (t) { out.push({ tap: t }); }); }
        else if (k === 'bust') { var t = slip ? r.slip : r.ans, f = r.from, n = function (a, b, lo, hi) { return ((b - a) % (hi - lo + 1) + hi - lo + 1) % (hi - lo + 1); }; [['wide', n(f[0], t[0], 2, 5)], ['lean', n(f[1], t[1], 0, 4)], ['tall', n(f[2], t[2], 2, 5)]].forEach(function (q) { if (q[1]) out.push({ tap: q[0], times: q[1] }); }); }
        else { var m = r.rooms.slice(); if (slip) { if (r.tree) { m[0] = 'square'; m[m.length - 1] = 'quad'; } else m.reverse(); } m.forEach(function (q, i) { out.push({ drag: q, to: 'spot' + i }); }); }
        return out;
      },
      check: function (r, d) {
        if (r.kind === 'door') return r.guests.every(function (g, i) { return g.ok === (d.inside.indexOf(i) >= 0); }); if (r.kind === 'bands') return d.on.length === r.bands.length && r.bands.every(function (b) { return d.on.indexOf(b) >= 0; });
        if (r.kind === 'prove') return (r.room === 'rect' ? ['corner0', 'corner1', 'corner2', 'corner3'] : r.room === 'rhomb' ? ['stick0', 'stick1', 'stick2', 'stick3'] : ['rails0', 'rails1']).every(function (t) { return d.done.indexOf(t) >= 0; }); if (r.kind === 'bust') { var q = kindOf(d.w, d.s, d.h); return fits(q, r.guest) && !fits(q, r.room); }
        var m = d.map.slice(); if (r.tree) { var a = m.length - 3; if (m[a] === 'rhomb' && m[a + 1] === 'rect') { m[a] = 'rect'; m[a + 1] = 'rhomb'; } } return m.join() === r.rooms.join();
      },
      trap: function (r, d) {
        if (r.kind === 'door') return r.guests.every(function (g, i) { return (g.ok && g.k !== 'square') === (d.inside.indexOf(i) >= 0); }); if (r.kind === 'bands') return d.on.length === 1; if (r.kind === 'prove') return d.tool === 'eyes'; if (r.kind === 'bust') { var q = kindOf(d.w, d.s, d.h), s = kindOf.apply(null, r.slip); return q === s; }
        return r.tree ? d.map[0] === 'square' : d.map.join() === r.rooms.slice().reverse().join();
      },
      ready: function (r, d) { return r.kind === 'door' ? d.inside.length > 0 : r.kind === 'bands' ? d.on.length > 0 : r.kind === 'prove' ? !!d.call && !!d.tool && (d.tool === 'eyes' || d.done.length > 0) : r.kind === 'bust' ? !!d.call && d.moved : d.map.every(Boolean); },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, k = r.kind, V = K.view(X, 0, 24, 100, 100, 3, true), W = K.view(X, 0, 24, 100, 100, 30, true), lights = 0, gw = 13.4, mk = r.room === 'para' || r.room === 'trap' ? 'rp' : 're', shown = false, sp = {}, live = function () { return X.started() && !X.won(); }, clip = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, help = function () { return X.teach >= 1 || X.help || X.won(); }, clear = function (z) { z.el.style.cssText += ';background:none;border:0;box-shadow:none'; return z; };
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 70, h: 50, x: 50, y: 60, label: 'The dark club. Tap to turn on the lights', hand: [60, 70], onTap: function (n) { lights = n; fx.flash(st, [sky[2], sky[3], '#ffffff'][n - 1]); fx.boom(st, 'firework', [26, 74, 50][n - 1], 46, { n: 34, size: 0.8, colors: [sky[2], sky[3], '#ffffff'] }); sound(['chop', 'chop', 'ding'][n - 1]); } });
        var pats = X.memo.pats || 0; K.hot(X, 'bo', 11, 15.5, 11, 12, 'Bo the bouncer. Tap him', function () { X.memo.pats = pats += 1; X.host.pop(); sound(pats % 5 ? 'toot' : 'yes'); X.say(['Bo likes your shoes.', 'Beep! Bo scanned your nose. Cute.', 'Beep! Bo scanned his sandwich. It is a square.', 'Bo is not dancing. His foot is.', 'Okay, okay. Bo is dancing!'][(pats - 1) % 5]); X.feel('😍'); fx.boom(st, pats % 5 ? 'star' : 'confetti', 14, 18, { n: 18, colors: [sky[2], sky[3], '#ffffff'] }); X.later(2400, function () { X.say(X.askFor()); }); });
        var sync = function (get, key) { st.on('change', function () { var now = get(); if (now.join() === d[key].join()) return; var more = now.filter(Boolean).length > d[key].filter(Boolean).length; d[key] = now; d.moved = true; shown = false; sound(more ? 'pop' : 'tick'); if (!X.won()) X.say(X.askFor()); X.draw(); }); };
        // ---------- the jobs
        if (k === 'door') {
          clear(st.zone({ id: 'line', x: 5, y: 87, w: 90, h: 18, label: 'The line outside', showLabel: false, gap: 0.8, pad: 1 })); clear(st.zone({ id: 'room', x: 7, y: 48, w: 86, h: 24, label: 'Inside the room', showLabel: false, gap: 0.8, pad: 1 }));
          gw = r.guests.length > 5 ? 13.4 : 15.8; r.guests.forEach(function (g, i) { sp[i] = X.g(st.sprite({ id: 'g' + i, html: face(g.k, g.a, { marks: mk }), w: gw, h: gw * 1.09, x: 12 + i * 15, y: 95, z: 12, drag: true, zone: 'line', label: 'A guest with ' + (fits(g.k, 'square') ? '4 equal sides and 4 right angles' : g.k === 'rect' ? '4 right angles' : g.k === 'rhomb' ? '4 equal sides' : SHAPE[g.k].p.length + ' sides') })); });
          sync(function () { return r.guests.map(function (g, i) { return sp[i].zone === 'room' ? i : -1; }).filter(function (i) { return i >= 0; }); }, 'inside');
        }
        if (k === 'bands') {
          clear(st.zone({ id: 'arm', x: 54, y: 37, w: 42, h: 46, label: 'The arm of the guest', showLabel: false, layout: 'stack', gap: 0.2, pad: 0.4 }));
          ORDER.forEach(function (b, i) { sp[b] = X.g(st.sprite({ id: b, html: plate(b, X.teach >= 1), w: 42, h: 10.4, x: i % 2 ? 73.5 : 26.5, y: 93 + Math.floor(i / 2) * 11.4, z: 12, drag: true, label: 'Band: ' + NAMES[b] + ', ' + RULE[b] })); });
          sync(function () { return ORDER.filter(function (b) { return sp[b].zone === 'arm'; }); }, 'on');
        }
        var spots = [];
        if (k === 'map') {
          var n = r.rooms.length, i0; if (r.tree) spots = r.six ? [[50, 33], [21, 51], [64, 51], [46, 69], [80, 69], [63, 87]] : [[50, 33], [50, 51], [28, 69], [72, 69], [50, 87]]; else for (i0 = 0; i0 < n; i0++) spots.push([50, 34 + i0 * (n === 3 ? 18 : 14.4)]);
          spots.forEach(function (q, i) { clear(st.zone({ id: 'spot' + i, x: q[0] - 17, y: q[1] - 5.6, w: 34, h: 11.2, capacity: 1, swap: true, label: 'Room ' + (i + 1), showLabel: false, pad: 0.2 })); });
          K.mix(r.rooms, 'club' + X.index + r.rooms.join()).forEach(function (q, i) { var c = n > 4 ? 3 : 2, w = n > 4 ? 32 : 40; sp[q] = X.g(st.sprite({ id: q, html: plate(q, false, NAMES[q].length > 12 ? 3.8 : 4.2), w: 32, h: 10, x: c === 3 ? 17.4 + (i % 3) * 32.6 : n === 3 && i === 2 ? 50 : 28 + (i % 2) * w, y: 104.4 + Math.floor(i / c) * 11.2, z: 12, drag: true, label: 'Sign: ' + NAMES[q] })); });
          sync(function () { return spots.map(function (q, i) { var z = st.zones['spot' + i]; return z.count ? z.sprites[0].id : ''; }); }, 'map');
        }
        var big = null, B0 = { x: 50, y: 62, s: 3.1 };
        if (k === 'prove') {
          big = spin(SHAPE[r.guest].p, r.tilt).map(function (v) { return [B0.x + v[0] * B0.s, B0.y + v[1] * B0.s]; });
          var use = function (what, i) { return function () { var t = d.tool, id; if (!t) { sound('no'); X.say('Pick a tool first!'); ['corner', 'stick', 'rails'].forEach(function (q) { st.sprites[q].pop(); }); return; } if (t === 'eyes') { sound('no'); X.say('Hmm. Eyes can be fooled.'); return; } if ((t === 'corner') !== (what === 'corner')) { sound('no'); X.say(t === 'corner' ? 'This tool goes in the corners.' : 'This tool goes on the sides.'); return; } id = t + (t === 'rails' ? i % 2 : i); if (d.done.indexOf(id) < 0) d.done = d.done.concat([id]); last = id; d.moved = true; shown = false; sound('ding'); var p = what === 'corner' ? big[i] : on(big[i], big[(i + 1) % 4], 0.5); fx.boom(st, 'spark', p[0], p[1], { n: 12, colors: ['#ffe14d', '#ffffff'] }); }; };
          big.forEach(function (p, i) { var m = on(p, big[(i + 1) % 4], 0.5); K.hot(X, 'corner' + i, p[0], p[1], 11, 11, 'Corner ' + (i + 1), use('corner', i)); K.hot(X, 'side' + i, m[0], m[1], 10.5, 10.5, 'Side ' + (i + 1), use('side', i)); });
          [['corner', '4 corners'], ['stick', '4 sides'], ['rails', 'pairs'], ['eyes', 'looks']].forEach(function (t, i) { sp[t[0]] = X.key(t[0], '', 13.4 + i * 24.4, 23, false, { corner: 'A corner tool, for right angles', stick: 'A stick, for equal sides', rails: 'Rails, for parallel sides', eyes: 'Just say that it looks like one' }[t[0]], function () { d.tool = t[0]; d.moved = true; shown = false; sound('pop'); }, 4, 107, 16); });
        }
        var last = '', PG = { x: 15, y: 82, c: 7.7 }, peg = function (x, y) { return [PG.x + x * PG.c, PG.y - y * PG.c]; };
        if (k === 'bust') {
          [['wide', 'w', 2, 5, 'wide +'], ['lean', 's', 0, 4, 'lean +'], ['tall', 'h', 2, 5, 'tall +']].forEach(function (b, i) { X.key(b[0], b[4], 18 + i * 32, 28, true, 'Make the shape ' + b[0] + 'er by one peg', function () { d[b[1]] = d[b[1]] >= b[3] ? b[2] : d[b[1]] + 1; d.moved = true; shown = false; sound('pop'); }, 4.8, 109, 12); });
          var who = '', hw = function () { return peg(d.w, 0); }, hs = function () { return peg(d.s, d.h); };
          K.touch(st, { x: 4, y: 37, w: 92, h: 52, z: 8, on: function () { return live() && d.call; }, start: function (p) { var a = hw(), b = hs(); who = Math.hypot(p[0] - a[0], p[1] - a[1]) < Math.hypot(p[0] - b[0], p[1] - b[1]) ? 'w' : 's'; }, value: function () { return who === 'w' ? d.w : 100 + d.s * 10 + d.h; }, want: function (x, y) { return who === 'w' ? clip(Math.round((x - PG.x) / PG.c), 2, 5) : 100 + clip(Math.round((x - PG.x) / PG.c), 0, 4) * 10 + clip(Math.round((PG.y - y) / PG.c), 2, 5); }, set: function (v) { if (v < 100) d.w = v; else { d.s = Math.floor((v - 100) / 10); d.h = (v - 100) % 10; } d.moved = true; shown = false; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
        }
        // a rumor: first the child says if it is true, then shows it. A wrong call is answered with the reason to look closer, never with a miss
        var parts = k === 'prove' ? ['corner', 'stick', 'rails', 'eyes', 'corner0', 'corner1', 'corner2', 'corner3', 'side0', 'side1', 'side2', 'side3'] : k === 'bust' ? ['wide', 'lean', 'tall'] : [], G = X.G; G.called = !!d.call;
        if (parts.length && !d.call) {
          var call = function (yes) { return function () { var ok = yes === (k === 'prove'); d.call = G.called = true; ['yes', 'nope'].forEach(function (q) { st.sprites[q].hide(); }); parts.forEach(function (q) { st.sprites[q].show(); }); sound(ok ? 'ding' : 'chop'); fx.boom(st, ok ? 'firework' : 'smoke', yes ? 28 : 72, 104, { n: 24, size: 0.7, colors: [sky[2], sky[3], '#ffffff'] }); X.wave += 1; X.say(ok ? (yes ? 'Yes, true! Now show Bo why.' : 'Yes, busted! Now make one that is not.') : yes ? 'Every single one? Try to make one that is not!' : 'Busted? Bo never saw one break the rule. Test it!'); X.later(ok ? 2600 : 4200, function () { X.say(X.askFor()); }); }; };
          X.key('yes', 'True', 27, 42, true, 'The rumor is true', call(true), 6, 106, 15); X.key('nope', 'Busted', 73, 42, true, 'The rumor is not true', call(false), 6, 106, 15); parts.forEach(function (q) { st.sprites[q].hide(); });
        }
        var rumor = function () {   // the guest in front of the door, before the child has said a word
          var c = INKS[r.room], g = INKS[r.guest], s = D.rect(4, 27, 92, 68, NIGHT, 3, 'opacity=".72"') + tube(4, 27, 92, 68, sky[2], 3) + glow(50, 36, 'the rumor', 4.6, sky[3]); s += D.rect(58, 42, 30, 44, P.dark(c, 0.6), 3) + tube(58, 42, 30, 44, c, 3) + K.txt(73, 50, NAMES[r.room], 4.2, '#ffffff') + K.txt(73, 55, 'room', 3.6, P.light(c, 0.45)) + D.circ(83.5, 68, 1.2, '#ffe14d') + D.line(8, 86.6, 92, 86.6, '#ffffff', 0.6, 'opacity=".6"');
          s += P.at(25, 68, 2, guest(r.guest, r.tilt, { marks: '', mood: 'happy' })) + K.txt(25, 91.6, 'every ' + NAMES[r.guest], 4, P.light(g, 0.4)) + D.arrow(43, 70, 55, 70, '#ffffff', 1.4, 'class="k-glow"') + glow(49, 65, '?', 9, sky[3]); return s;
        };
        // ---------- the drawing
        var toolArt = { corner: '<path d="M4 3v11h11" fill="none" stroke="#ff4f8b" stroke-width="3" stroke-linejoin="round"/><path d="M8 10h-0v0" stroke="#fff"/>', stick: '<rect x="1.500" y="6.500" width="17" height="4.600" rx="1" fill="#ffd23f" stroke="#a86a00" stroke-width=".700"/><path d="M5 6.500v2.200M8.400 6.500v2.200M11.800 6.500v2.200M15.200 6.500v2.200" stroke="#a86a00" stroke-width=".800"/>', rails: '<path d="M2 5.500h16M2 12h16" stroke="#1e96ff" stroke-width="2.600" stroke-linecap="round"/><path d="M6 5.500v6.500M10 5.500v6.500M14 5.500v6.500" stroke="#1e96ff" stroke-width="1"/>', eyes: '<g transform="translate(10 9)"><circle cx="-4" cy="0" r="4" fill="#fff" stroke="#3b2114" stroke-width=".700"/><circle cx="4" cy="0" r="4" fill="#fff" stroke="#3b2114" stroke-width=".700"/><circle cx="-3" cy=".600" r="1.800" fill="#3b2114"/><circle cx="5" cy=".600" r="1.800" fill="#3b2114"/></g>' };
        var toolFace = function (t) { return K.tile('<svg viewBox="0 0 20 24" style="width:20cqw;height:14.500cqw;display:block">' + toolArt[t] + '<text x="10" y="22" text-anchor="middle" font-size="5" font-weight="700" font-family="Fredoka,sans-serif" fill="#4a1c04">' + { corner: 'corners', stick: 'sides', rails: 'parallel', eyes: 'it looks so' }[t] + '</text></svg>', d.tool === t, 4); };
        var lamp = function (x, w, t, lit, c) { return D.rect(x, 26.6, w, 8, lit ? c : 'rgba(255,255,255,.12)', 2.4, lit ? 'style="filter:drop-shadow(0 0 1.200px ' + c + ')"' : 'stroke="rgba(255,255,255,.4)" stroke-width=".4"') + K.txt(x + w / 2, 32, t, 3.7, lit ? NIGHT : 'rgba(255,255,255,.65)'); };
        var party = function () { var s = '', i, n = X.index * 2 + (X.won() ? 3 : 1), L = ['square', 'para', 'trap', 'rect', 'quad', 'rhomb', 'kite']; for (i = 0; i < Math.min(11, n); i++) s += '<g transform="translate(' + (6 + ((i * 37) % 11) * 8.8) + ' ' + (122.6 - (X.won() ? 2.4 : 0)) + ') scale(.62)"><g class="k-bob" style="animation-duration:.8s;animation-delay:-' + (i * 0.17).toFixed(2) + 's">' + guest(L[i % 7], (i * 23) % 40 - 20, { marks: '', bare: true }) + '</g></g>'; return s; };
        var art = {
          door: function () {
            var c = INKS[r.room], s = D.rect(4, 27, 92, 48, NIGHT, 3, 'opacity=".72"') + tube(4, 27, 92, 48, c, 3) + glow(50, 35.4, NAMES[r.room] + ' room', 6.2, c) + D.rect(17, 38, 66, 7.6, P.dark(c, 0.35), 3.8) + K.txt(50, 43.5, 'rule: ' + LONG[r.room], 4.4, '#ffffff'); if (!d.inside.length) s += K.txt(50, 62, 'drag guests in here', 4.4, 'rgba(255,255,255,.55)');
            s += D.path('M3 82q12 6 23.500 0 12 6 23.500 0 12 6 23.500 0 12 6 23.500 0', 'none', 'stroke="#d3204f" stroke-width="2"'); [3, 26.5, 50, 73.5, 97].forEach(function (x) { s += D.line(x, 79, x, 88, '#ffd23f', 1.4) + D.circ(x, 78.6, 1.5, '#ffe88a'); }); return s;
          },
          bands: function () {
            var s = '', q = SHAPE[r.guest], g = function () { return P.at(27, help() ? 45 : 54, help() ? 1.62 : 2.1, guest(r.guest, r.tilt, { mood: shown ? 'wow' : 'happy', marks: q.right ? 're' : 'ep' })); }, c = INKS[r.guest], sk = P.grad([P.light(c, 0.3), P.dark(c, 0.1)], 'flat'); s += D.rect(3, 27, 48, 58, NIGHT, 3, 'opacity=".6"') + tube(3, 27, 48, 58, sky[2], 3) + g();
            // the arm that holds the bands
            s += sk.def + D.rect(67, 38, 16, 48, sk.url, 5) + D.circ(75, 35, 8.4, sk.url) + D.path('M69 33v-7M73 30v-7M77.500 30v-7M81.500 33v-6', 'none', 'stroke="' + P.light(c, 0.25) + '" stroke-width="3.400"') + D.path('M67.600 37l-4.600 -5', 'none', 'stroke="' + P.light(c, 0.25) + '" stroke-width="3.400"'); if (!d.on.length) s += D.path('M75 62v9m-3 -3l3 3 3 -3', 'none', 'stroke="#ffffff" stroke-width="1.400" class="k-bob"') + glow(75, 57, 'bands go here', 4, sky[3]);
            // what the scanner found
            var L = [(q.three ? 3 : 4) + ' sides', q.two ? '2 parallel pairs' : q.one ? '1 parallel pair' : 'no parallel sides', q.right ? '4 right angles' : '', q.same ? '4 equal sides' : ''].filter(Boolean); if (help()) L.forEach(function (t, i) { s += D.rect(8, 63 + i * 5.4, 38, 4.9, sky[3], 2.4, 'opacity=".95"') + K.txt(27, 66.8 + i * 5.4, t, 3.8, NIGHT); }); return s;
          },
          prove: function () {
            var s = D.rect(4, 27, 92, 68, NIGHT, 3, 'opacity=".66"') + tube(4, 27, 92, 68, INKS[r.room], 3), i, has = function (t) { return d.done.indexOf(t) >= 0; }, q = SHAPE[r.guest]; s += glow(50, 33.6, NAMES[r.room] + ' rule: ' + (help() ? LONG[r.room] : '?'), r.room === 'para' ? 4 : 4.6, INKS[r.room]);
            s += '<g transform="translate(' + B0.x + ' ' + B0.y + ')"><g transform="scale(' + B0.s + ')">' + guest(r.guest, r.tilt, { marks: '', bare: true, mood: shown ? 'wow' : 'happy' }) + '</g></g>';
            for (i = 0; i < 4; i++) { var a = big[i], b = big[(i + 1) % 4], z = big[(i + 3) % 4], m = on(a, b, 0.5), L = Math.hypot(b[0] - a[0], b[1] - a[1]), L2 = Math.hypot(z[0] - a[0], z[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
              if (has('corner' + i)) { var e = on(a, b, 8 / L), f = on(a, z, 8 / L2), ok = q.right; s += D.path('M' + e.join(' ') + 'L' + (e[0] + f[0] - a[0]) + ' ' + (e[1] + f[1] - a[1]) + 'L' + f.join(' ') + 'L' + a.join(' ') + 'Z', ok ? 'rgba(255,79,139,.75)' : 'rgba(255,255,255,.35)', 'stroke="' + (ok ? '#ff4f8b' : '#ffffff') + '" stroke-width="1"' + (last === 'corner' + i && !fx.calm ? ' class="k-pop"' : '')); } else if (d.tool === 'corner') s += D.circ(a[0], a[1], 4.2, 'rgba(255,79,139,.25)', 'stroke="#ff8ab5" stroke-width=".8" stroke-dasharray="1.6 1.2" class="k-glow"');
              if (has('stick' + i)) s += D.line(a[0] + ux * 2 + uy * 3, a[1] + uy * 2 - ux * 3, b[0] - ux * 2 + uy * 3, b[1] - uy * 2 - ux * 3, '#ffd23f', 2.6) + D.circ(m[0] + uy * 3, m[1] - ux * 3, 3.4, '#ffd23f', 'stroke="#a86a00" stroke-width=".5"') + K.txt(m[0] + uy * 3, m[1] - ux * 3 + 1.5, q.same || i % 2 === 0 ? 8 : 5, 4.2, '#5a3500'); else if (d.tool === 'stick') s += D.circ(m[0], m[1], 4.2, 'rgba(255,210,63,.25)', 'stroke="#ffd23f" stroke-width=".8" stroke-dasharray="1.6 1.2" class="k-glow"');
              if (has('rails' + (i % 2))) { var cc = i % 2 ? '#ffe14d' : '#4fd8ff'; s += D.line(a[0] - ux * 5, a[1] - uy * 5, b[0] + ux * 5, b[1] + uy * 5, cc, 1.8); var w = i < 2 ? 1 : -1; [0, i % 2 ? 2.2 : null].forEach(function (o) { if (o == null) return; var h = [m[0] + ux * w * (o + 1.6), m[1] + uy * w * (o + 1.6)]; s += D.path('M' + (h[0] - ux * w * 2.2 - uy * 2.2) + ' ' + (h[1] - uy * w * 2.2 + ux * 2.2) + 'L' + h.join(' ') + 'L' + (h[0] - ux * w * 2.2 + uy * 2.2) + ' ' + (h[1] - uy * w * 2.2 - ux * 2.2), 'none', 'stroke="#ffffff" stroke-width="1.1"'); }); } else if (d.tool === 'rails') s += D.circ(m[0], m[1], 4.2, 'rgba(79,216,255,.25)', 'stroke="#4fd8ff" stroke-width=".8" stroke-dasharray="1.6 1.2" class="k-glow"'); }
            if (d.tool === 'eyes') s += glow(50, 90.6, '“It just looks like one.”', 4.4, sky[2]); return s;
          },
          bust: function () {
            var q = kindOf(d.w, d.s, d.h), c = INKS[q], s = D.rect(4, 36.6, 92, 53.4, NIGHT, 3, 'opacity=".72"'), x, y, p = [peg(0, 0), peg(d.w, 0), peg(d.w + d.s, d.h), peg(d.s, d.h)], g = P.grad([P.light(c, 0.35), c]); for (x = 0; x < 10; x++) for (y = 0; y < 6; y++) { var z = peg(x, y); s += D.circ(z[0], z[1], 0.55, 'rgba(255,255,255,.5)'); }
            s += lamp(4, 30, '2 parallel pairs', true, INKS.para) + lamp(35, 30, '4 right angles', q === 'rect' || q === 'square', INKS.rect) + lamp(66, 30, '4 equal sides', q === 'rhomb' || q === 'square', INKS.rhomb);
            s += g.def + D.poly(p, g.url, 'stroke="#ffffff" stroke-width="1.4"') + P.face((p[0][0] + p[2][0]) / 2, (p[0][1] + p[2][1]) / 2 - 2, Math.min(d.w, d.h) * 0.62, shown ? 'wow' : 'happy');
            if (d.s === 0) p.forEach(function (a, i) { var b = p[(i + 1) % 4], e = p[(i + 3) % 4], u = on(a, b, 3 / Math.hypot(b[0] - a[0], b[1] - a[1])), v = on(a, e, 3 / Math.hypot(e[0] - a[0], e[1] - a[1])); s += D.path('M' + u.join(' ') + 'L' + (u[0] + v[0] - a[0]) + ' ' + (u[1] + v[1] - a[1]) + 'L' + v.join(' '), 'none', 'stroke="' + NIGHT + '" stroke-width=".8"'); });
            if (q === 'rhomb' || q === 'square') p.forEach(function (a, i) { var b = p[(i + 1) % 4], m = on(a, b, 0.5), L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L; s += D.line(m[0] - uy * 2, m[1] + ux * 2, m[0] + uy * 2, m[1] - ux * 2, NIGHT, 1); });
            if (!X.won()) [hw(), hs()].forEach(function (h) { s += D.circ(h[0], h[1], 3.2, '#ff3fa4', 'stroke="#ffffff" stroke-width="1"'); }); s += glow(50, 96.4, help() || X.solo ? 'this is ' + an(q) : 'what is this?', 5.2, c); return s;
          },
          map: function () {
            var s = '', i, n = r.rooms.length, w, sm = function (kind, x, y, sc) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + sc + ')"><g class="k-bob" style="animation-duration:.8s">' + guest(kind, 0, { marks: '' }) + '</g></g>'; };
            if (r.tree) {
              var E = r.six ? [[0, 1], [0, 2], [2, 3], [2, 4], [3, 5], [4, 5]] : [[0, 1], [1, 2], [1, 3], [2, 4], [3, 4]]; s += D.rect(3, 26, 94, 68, NIGHT, 3, 'opacity=".66"'); E.forEach(function (e, j) { var a = spots[e[0]], b = spots[e[1]], lit = X.won() || (d.map[e[0]] && d.map[e[1]]), c = lit ? sky[3] : 'rgba(255,255,255,.35)'; s += D.path('M' + a[0] + ' ' + (a[1] + 5.4) + 'V' + (a[1] + 9) + 'H' + b[0] + 'V' + (b[1] - 5.4), 'none', 'stroke="' + c + '" stroke-width="' + (lit ? 1.6 : 0.9) + '"') + D.poly([[b[0] - 1.8, b[1] - 8], [b[0] + 1.8, b[1] - 8], [b[0], b[1] - 5.2]], c); });
              s += K.txt(9, 31, 'biggest', 3.8, '#ffffff', 'start') + K.txt(9, 91, 'most special', 3.8, '#ffffff', 'start');
            } else for (i = 0; i < n; i++) { var y = spots[i][1] - 6.6, c2 = d.map[i] ? INKS[d.map[i]] : '#ffffff'; w = 94 - i * (n === 3 ? 18 : 15); s += D.rect(50 - w / 2, y, w, 96 - i * 2.4 - y, d.map[i] ? P.dark(c2, 0.55) : NIGHT, 3, 'opacity="' + (d.map[i] ? 0.85 : 0.6) + '"') + tube(50 - w / 2, y, w, 96 - i * 2.4 - y, c2, 3, d.map[i] ? '' : 'opacity=".45"'); } if (!r.tree) s += D.path('M4.200 94.500v-6.500q0 -2.800 2.500 -2.800t2.500 2.800v6.500z', '#ffe14d') + D.circ(8, 91, 0.5, NIGHT) + K.txt(6.8, 83.6, 'door', 3, '#ffe14d');
            spots.forEach(function (q, j) { if (!d.map[j]) s += D.rect(q[0] - 16, q[1] - 5, 32, 10, 'rgba(255,255,255,.08)', 2.6, 'stroke="#ffffff" stroke-width=".7" stroke-dasharray="2 1.5"') + K.txt(q[0], q[1] + 1.6, r.tree ? '?' : j ? 'smaller room' : 'biggest room', 3.8, 'rgba(255,255,255,.75)'); });
            if (X.won()) r.rooms.forEach(function (q, j) { var a = spots[j]; s += r.tree ? (r.six && q === 'rhomb' ? sm(q, a[0] + 10, a[1] + 10.5, 0.46) : sm(q, a[0] + (q === 'rect' || q === 'trap' && a[0] > 30 ? -20 : q === 'trap' ? 0 : 20), a[1] - (q === 'trap' ? 10.5 : 1), 0.46)) : sm(q, 50 - (94 - j * (n === 3 ? 18 : 15)) / 2 + 6.4, a[1] + (j ? 5 : 7), 0.6) + sm(q, 50 + (94 - j * (n === 3 ? 18 : 15)) / 2 - 6.4, a[1] + (j ? 5 : 7), 0.6); });
            return s;
          }
        };
        var bubble = function (x, y, t, c) { var w = t.length * 2.05 + 5; x = clip(x, w / 2 + 2, 98 - w / 2); return '<g class="k-pop">' + D.rect(x - w / 2, y - 5, w, 7.4, '#ffffff', 3) + D.poly([[x - 2, y + 2], [x + 2, y + 2], [x, y + 5]], '#ffffff') + K.txt(x, y + 0.3, t, 3.8, c || '#c2185b') + '</g>'; };
        return {
          draw: function () {
            var s = '', o = '', i;
            if (!X.started()) { s = D.rect(0, 24, 100, 100, '#05020f', 0, 'opacity="' + (0.72 - lights * 0.24) + '"') + D.rect(18, 40, 64, 40, NIGHT, 4, 'opacity=".8"') + tube(18, 40, 64, 40, lights > 0 ? sky[2] : '#5a4a7a', 4) + (lights ? glow(50, 57, 'SHAPE', 13, lights > 1 ? sky[3] : '#8a7aaa') : K.txt(50, 57, 'SHAPE', 13, '#5a4a7a')) + (lights > 1 ? glow(50, 73, 'CLUB', 13, sky[2]) : K.txt(50, 73, 'CLUB', 13, '#5a4a7a')); if (X.step() === 1) s += D.pic(X.pick(), 86, 42, 12, 'class="k-bob"') + D.pic(X.pick(), 14, 42, 12, 'class="k-bob"'); V.set(s); return; }
            s = party() + (parts.length && !d.call ? rumor() : art[k]());
            if (k === 'door') r.guests.forEach(function (g, i) { var inn = d.inside.indexOf(i) >= 0, off = shown && inn !== g.ok; sp[i].set({ html: face(g.k, g.a, { marks: mk, mood: off ? (inn ? 'wow' : 'sad') : X.won() && !inn ? 'sleep' : 'happy' }), w: gw, h: gw * 1.09 }); if (X.won() && inn) sp[i].float(true); if (off && !(o && !inn)) o += bubble(sp[i].x, sp[i].y - 10, inn ? 'beep!' : (r.room === 'square' ? 'Me too!' : RULE[r.room] + ' too!'), inn ? '#d3204f' : '#6a1fb0'); });
            if (k === 'prove') ['corner', 'stick', 'rails', 'eyes'].forEach(function (t) { sp[t].set({ html: toolFace(t), w: 23, h: 16 }); });
            if (k === 'bands' && shown) { var miss = r.bands.filter(function (b) { return d.on.indexOf(b) < 0; }), extra = d.on.filter(function (b) { return r.bands.indexOf(b) < 0; }); o += bubble(28, 32, extra.length ? 'No ' + RULE[extra[0]] + ' here!' : miss.length ? 'I have ' + RULE[miss[0]] + '!' : 'Hm!'); }
            if (k === 'map' && shown && d.map[0] !== 'quad') { ['para', 'trap', 'rhomb', 'rect'].forEach(function (q, j) { o += '<g transform="translate(' + (20 + j * 20) + ' ' + (110 + j % 2) + ') scale(.95)">' + guest(q, 0, { mood: 'wow', marks: '' }) + '</g>'; }); o += bubble(50, 100, 'We cannot get in!', '#d3204f'); }
            V.set(s); W.set(o);
          },
          point: function () {
            if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; var i, at = function (id, dy) { var q = st.sprites[id]; return q ? [q.x + 3, q.y + (dy || 6)] : null; };
            if (k === 'door') { for (i = 0; i < r.guests.length; i++) if (r.guests[i].ok && d.inside.indexOf(i) < 0) return at('g' + i); return null; } if (k === 'bands') { for (i = 0; i < r.bands.length; i++) if (d.on.indexOf(r.bands[i]) < 0) return at(r.bands[i]); return null; }
            if (parts.length && !d.call) return null;
            if (k === 'prove') { if (d.tool !== TOOL[r.room]) return at(TOOL[r.room]); for (i = 0; i < (r.room === 'para' ? 2 : 4); i++) if (d.done.indexOf(d.tool + i) < 0) return at((r.room === 'rect' ? 'corner' : 'side') + i, 5); return null; }
            if (k === 'bust') return this.ok() ? null : d.s !== r.ans[1] ? at('lean') : d.w !== r.ans[0] ? at('wide') : d.h !== r.ans[2] ? at('tall') : null; for (i = 0; i < r.rooms.length; i++) if (!d.map[i]) return at(r.rooms[i]); return null;
          },
          ok: function () { var q = kindOf(d.w, d.s, d.h); return fits(q, r.guest) && !fits(q, r.room); },
          miss: function () {
            shown = true; fx.shake(st, 0.8); var out = k === 'door' && r.guests.some(function (g, i) { return g.ok && d.inside.indexOf(i) < 0; }), q = k === 'bust' ? kindOf(d.w, d.s, d.h) : '';
            X.say(k === 'door' ? (out ? 'Hey! Someone outside keeps the rule too.' : 'Beep beep! Someone inside breaks the rule.') : k === 'bands' ? (d.on.some(function (b) { return r.bands.indexOf(b) < 0; }) ? 'Beep! One band does not fit this guest.' : 'The guest fits in more rooms than that!') : k === 'prove' ? (d.tool === 'eyes' ? 'Bo shakes his head. “Looks are not proof.”' : 'Not proven yet. Test every spot the rule needs!') : k === 'bust' ? (!fits(q, r.guest) ? 'That is not even ' + an(r.guest) + '! Check the lamps.' : 'That is still ' + an(r.room) + '. The rumor lives on!') : d.map[0] !== 'quad' ? 'The front door is too picky! Everyone is stuck.' : 'So close! Two rooms are mixed up.');
            X.later(5000, function () { shown = false; X.say(X.askFor()); });
          },
          win: function () {
            var c = [sky[2], sky[3], '#ffffff', '#ffd23f'], i; Object.keys(sp).forEach(function (q) { if (sp[q].lock) sp[q].lock(); }); ['wide', 'lean', 'tall', 'corner', 'stick', 'rails', 'eyes'].forEach(function (id) { if (st.sprites[id]) st.sprites[id].hide(); }); fx.flash(st, sky[2]); fx.punch(st, 50, 60, 1.07);
            for (i = 0; i < 4; i++) (function (j) { X.sk.after(120 + j * 230, function () { sound(j % 2 ? 'tick' : 'chop'); fx.boom(st, 'firework', [18, 80, 34, 64][j], [40, 46, 60, 34][j], { n: 34, size: 0.8, colors: c }); }); })(i);
            fx.boom(st, 'confetti', 50, 96, { n: 60, colors: c }); X.say(X.index === X.total - 1 ? 'The whole club dances. Even Bo!' : ['Bo nods. Very slowly. That is huge!', 'The floor goes wild!', 'Bo drops his shades. Wow!', 'Turn it up! Next one!'][X.index % 4]); if (X.index === X.total - 1) fx.finale(X, c);
          }
        };
      }
    });
  });
})();
