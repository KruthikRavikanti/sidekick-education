/* Sidekick game shell: icepalace. Ice Palace. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Queen Brrr, a yeti with a crown, wants a palace of clear ice. Everything is packed, lifted and joined in unit cubes. When something does not
   add up she licks the ice, and her tongue gets stuck. Five jobs, one per round `kind`:
     kind: 'unit'                              Stretch a sheet of ice until it is 1 wide, 1 deep and 1 tall: one cubic unit.   trap: left flat (a square unit)
     kind: 'fill', size: [3, 2, 2]             Pack the glass room to the top. Cubes fill it, flat squares only cover it.      trap: squares on the floor
     kind: 'floor', size: [3, 2, 2]            The other way round: only cover the floor. That is area, in square units.       trap: cubes
     kind: 'count', size: [4, 2, 3]            Lift the layers apart, then call one penguin for every cube.                    trap: the squares on the outside
     kind: 'label', size: [4, 3, 2], unit: 'inch', count: true   Pick the stick (cm, inch, foot), pull it into a square, pull it into a cube:
                                               24 cubic inches. count: true asks for the number too.                           trap: square units
     kind: 'join', a: [2, 4], b: [3, 2], deep: 2   Two rooms side by side, each [wide, tall]. Stretch a blue and a pink room over the palace so that
                                               no cube is covered twice, then slide the total.                                 trap: the shared part twice
   Round keys: kind, size, unit, count, a, b, deep; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, sky (0 to 3), treats (six emoji), play, rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, SKY = 0, C30 = 0.866;
  // [sky top, sky middle, sky low, light one, light two, lake, deep lake, roofs]
  var SKIES = [['#0a0f45', '#1f3192', '#4a7be0', '#2bf5b5', '#ff5fd2', '#1c55ad', '#0a1f55', '#ff4fa3'], ['#3d1f6b', '#c43f82', '#ff9c6e', '#ffe27a', '#ff8ae0', '#64389f', '#28175a', '#ffc21f'], ['#05313f', '#0a7282', '#4fd3c4', '#fff27a', '#7bff9e', '#0c6480', '#052d3b', '#ff6a3d'], ['#1e0a4c', '#5b1fae', '#b850ea', '#5ff0ff', '#ffe14d', '#421d92', '#160942', '#1fd9b5']];
  var BLUE = '#36b7ff', PINK = '#ff5fb0', NAVY = '#10245a';

  // Queen Brrr. In the 'oh' mood her tongue is stuck to an ice cube
  var queen = function (m) {
    var eye = m === 'yay' ? '<path d="M33 50q5 -8 10 0M57 50q5 -8 10 0" fill="none" stroke="#123" stroke-width="3.600" stroke-linecap="round"/>' : '<circle cx="38" cy="48" r="7.500" fill="#fff"/><circle cx="62" cy="48" r="7.500" fill="#fff"/><circle cx="' + (m === 'oh' ? 40 : 38.6) + '" cy="' + (m === 'oh' ? 51 : 48.6) + '" r="4.200" fill="#17254f"/><circle cx="' + (m === 'oh' ? 60 : 62.6) + '" cy="' + (m === 'oh' ? 51 : 48.6) + '" r="4.200" fill="#17254f"/><circle cx="40" cy="46.500" r="1.500" fill="#fff"/><circle cx="64" cy="46.500" r="1.500" fill="#fff"/>';
    var mouth = m === 'yay' ? '<path d="M38 60q12 5 24 0 -1 15 -12 15t-12 -15z" fill="#7a1f4a"/><path d="M42 62h5v4h-5zM53 62h5v4h-5z" fill="#fff"/>' : m === 'oh' ? '<path d="M43 61q7 -3 14 0 0 5 -3.500 6h-7q-3.500 -1 -3.500 -6z" fill="#7a1f4a"/><path d="M46 63h8v15q0 4 -4 4t-4 -4z" fill="#ff6f91"/><g><rect x="34" y="76" width="32" height="20" rx="4" fill="#9fe6ff" stroke="#fff" stroke-width="2"/><path d="M39 81h8M39 85h4" stroke="#fff" stroke-width="2.400" stroke-linecap="round"/></g>' : '<path d="M41 62q9 8 18 0" fill="none" stroke="#17254f" stroke-width="3.200" stroke-linecap="round"/><path d="M46 65.500v4h4v-3.200z" fill="#fff"/>';
    return '<path d="M12 60q-8 -6 -2 -13 -6 -9 5 -13 0 -11 12 -11 6 -10 23 -10t23 10q12 0 12 11 11 4 5 13 6 7 -2 13 2 10 -8 13 -2 10 -13 9 -7 7 -17 7t-17 -7q-11 1 -13 -9 -10 -3 -8 -13z" fill="#ffffff"/><path d="M12 60q-8 -6 -2 -13M88 60q8 -6 2 -13" stroke="#d5e6fb" stroke-width="2" fill="none"/><path d="M24 50q0 -17 14 -17 7 0 12 5 5 -5 12 -5 14 0 14 17 0 27 -26 27t-26 -27z" fill="#8fc7f7"/><ellipse cx="28" cy="60" rx="5" ry="3.200" fill="#ff8fc0" opacity=".8"/><ellipse cx="72" cy="60" rx="5" ry="3.200" fill="#ff8fc0" opacity=".8"/>' + eye + mouth + '<g><path d="M32 22l-4 -19 12 9L50 -1l10 13 12 -9 -4 19z" fill="#ffd23f" stroke="#e09a12" stroke-width="1.600" stroke-linejoin="round"/><circle cx="50" cy="13" r="3.200" fill="#ff4fa3"/><circle cx="38" cy="16" r="2.200" fill="#36b7ff"/><circle cx="62" cy="16" r="2.200" fill="#36b7ff"/></g>';
  };

  K.look('icepalace', { world: 'none|none|0||bell|2', host: '🧊', fx: 'zing', face: queen, art: function (p) {
    var c = SKIES[SKY], T = p.T, y = p.top + 45, g = P.grad([c[0], c[1], c[2]]), l = P.grad([c[5], c[6]]), s = g.def + l.def + '<rect width="100" height="' + (y + 2) + '" fill="' + g.url + '"/>', i, k;
    for (i = 0; i < 46; i++) s += D.circ(p.rnd() * 100, p.rnd() * (y - 16), 0.14 + p.rnd() * 0.42, '#fff', 'opacity="' + (0.35 + p.rnd() * 0.6).toFixed(2) + '"');
    // curtains of light
    [[c[3], 6, 0.6, 0], [c[4], 19, 0.5, 2.1], [c[3], 34, 0.34, 4]].forEach(function (a, n) { for (i = 0; i < 25; i++) { var x = i * 4.2 - 1, q = a[1] + 6 * Math.sin(i * 0.36 + a[3]) + 3 * Math.sin(i * 0.83 + n), h = 17 + 8 * Math.sin(i * 0.6 + n * 2), id = p.uid + n + '_' + i; s += '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + a[0] + '" stop-opacity="0"/><stop offset=".7" stop-color="' + a[0] + '" stop-opacity="' + (a[2] * (0.55 + 0.45 * Math.sin(i * 1.3 + n))).toFixed(2) + '"/><stop offset="1" stop-color="' + a[0] + '" stop-opacity="0"/></linearGradient></defs>' + D.rect(x, q, 4.4, h, 'url(#' + id + ')'); } });
    s += P.mountain(9, y + 1, 44, 21, p.mix(c[2], '#ffffff', 0.25)) + P.mountain(93, y + 1, 48, 25, p.mix(c[2], '#ffffff', 0.15)) + P.mountain(30, y + 1, 30, 10, p.mix(c[1], '#ffffff', 0.3)) + P.mountain(70, y + 1, 34, 12, p.mix(c[1], '#ffffff', 0.3));
    s += '<rect y="' + y + '" width="100" height="' + (T - y) + '" fill="' + l.url + '"/>' + D.path('M0 ' + y + 'q12 -2.400 25 0t25 0 25 0 25 0v3.400q-12 2 -25 0t-25 0 -25 0 -25 0z', '#ffffff', 'opacity=".9"');
    for (i = 0; i < 9; i++) { k = y + 9 + i * 9; s += D.path('M' + (p.rnd() * 70).toFixed(1) + ' ' + k + 'l' + (6 + p.rnd() * 12).toFixed(1) + ' ' + (p.rnd() * 3 - 1.5).toFixed(1) + 'l3 ' + (2 + p.rnd() * 2).toFixed(1), 'none', 'stroke="#ffffff" stroke-width=".35" opacity=".22"') + D.oval(p.rnd() * 100, k + 3, 9, 0.5, c[3], 'opacity=".14"'); }
    return s + D.path('M0 ' + (T - 6) + 'q10 -5 22 -1t26 1 26 -1 26 1V' + T + 'H0Z', '#ffffff', 'opacity=".92"');
  } });

  // ---- ice, seen from a corner. wide goes right and down, deep goes left and down, tall goes up. A view may also turn round its middle:
  // p.near tells which side of wide and of deep looks at us (1) or away (-1)
  var eye = function (ox, oy, s) { var p = function (x, y, z) { return [ox + (x - y) * s * C30, oy + (x + y) * s * 0.5 - z * s]; }; p.near = [1, 1]; p.flat = [1, 1]; return p; };
  var turn = function (w, d, cx, cy, s, deg) { var a = deg * Math.PI / 180, c = Math.cos(a), n = Math.sin(a), p = function (x, y, z) { x -= w / 2; y -= d / 2; return [cx + (x * c - y * n) * s * 1.2247, cy + (x * n + y * c) * s * 0.7071 - z * s]; }; p.near = [n >= 0 ? 1 : -1, c >= 0 ? 1 : -1]; p.flat = [Math.abs(n) > 0.03, Math.abs(c) > 0.03]; p.left = [n >= 0 ? c < 0 : c > 0, c >= 0 ? n > 0 : n < 0]; return p; };
  var fit = function (w, d, h, cx, yb, mw, mh, air) { var s = Math.min(mw / ((w + d) * C30), mh / ((w + d) * 0.5 + h + (air || 0))); return { s: s, p: eye(cx - (w - d) * s * 0.433, yb - (w + d) * s * 0.5, s) }; };
  var spin = function (w, d, h, cx, yb, mw, mh, air) { var g = Math.hypot(w, d), s = Math.min(mw / (g * 1.2247), mh / (g * 0.7071 + h + (air || 0))); return { s: s, at: function (deg) { return turn(w, d, cx, yb - g * s * 0.3535, s, deg); } }; };
  var inks = function (c) { c = c || '#8fdcff'; var a = P.grad([P.light(c, 0.85), P.light(c, 0.5)]), b = P.grad([P.light(c, 0.35), c]), e = P.grad([P.light(c, 0.05), P.dark(c, 0.22)]); return { def: a.def + b.def + e.def, top: a.url, left: b.url, right: e.url, line: P.light(c, 0.9) }; };
  var cube = function (p, x, y, z, i, f, more) { // f: which faces show (t top, r the side across wide, l the side across deep)
    var xs = p.near[0] > 0 ? x + 1 : x, ys = p.near[1] > 0 ? y + 1 : y, ln = 'stroke="' + i.line + '" stroke-width=".35"', lit = p.left || [false, true], s = '<g ' + (more || '') + '>';
    var side = function (q, bright) { var a = q[0], b = q[1], c = q[3], shine = bright ? D.line(a[0] + (b[0] - a[0]) * 0.18, a[1] + (b[1] - a[1]) * 0.18 + (c[1] - a[1]) * 0.22, a[0] + (b[0] - a[0]) * 0.18, a[1] + (b[1] - a[1]) * 0.18 + (c[1] - a[1]) * 0.6, '#ffffff', 0.7, 'opacity=".65"') : ''; return D.poly(q, bright ? i.left : i.right, ln) + shine; };
    if (f.l !== false && p.flat[1]) s += side([p(x, ys, z + 1), p(x + 1, ys, z + 1), p(x + 1, ys, z), p(x, ys, z)], lit[1]);
    if (f.r !== false && p.flat[0]) s += side([p(xs, y, z + 1), p(xs, y + 1, z + 1), p(xs, y + 1, z), p(xs, y, z)], lit[0]);
    return s + (f.t === false ? '' : D.poly([p(x, y, z + 1), p(x + 1, y, z + 1), p(x + 1, y + 1, z + 1), p(x, y + 1, z + 1)], i.top, ln)) + '</g>';
  };
  // a block of cubes. o: n (only the first n), lift (air between layers, in cubes), pic (a treat frozen in every cube you can see), last (this one pops in)
  var block = function (p, w, d, h, i, o) {
    o = o || {}; var s = i.def, n = o.n == null ? w * d * h : o.n, x, y, z, a, b, up = o.lift || 0, nx = p.near[0], ny = p.near[1], has = function (e, f, g) { return e >= 0 && f >= 0 && e < w && f < d && g < h && g * w * d + f * w + e < n; };
    for (z = 0; z < h; z++) for (b = 0; b < d; b++) for (a = 0; a < w; a++) { x = nx > 0 ? a : w - 1 - a; y = ny > 0 ? b : d - 1 - b; if (!has(x, y, z)) continue; var zz = z * (1 + up), top = up > 0 || !has(x, y, z + 1), rt = !has(x + nx, y, z), lf = !has(x, y + ny, z); if (!top && !rt && !lf) continue; s += cube(p, x, y, zz, i, { t: top, r: rt, l: lf }, z * w * d + y * w + x === n - 1 && o.last && !fx.calm ? 'class="k-fall"' : ''); if (o.pic && top) { var q = p(x + 0.5, y + 0.5, zz + 0.62); s += D.pic(o.pic, q[0], q[1], o.size || 5, 'opacity=".8"'); } }
    return s;
  };
  var sheet = function (p, x, y, z, c, more) { return D.poly([p(x + 0.04, y + 0.04, z), p(x + 0.96, y + 0.04, z), p(x + 0.96, y + 0.96, z), p(x + 0.04, y + 0.96, z)], c || '#fff3a8', 'stroke="#ffffff" stroke-width=".5" ' + (more || '')); };
  // the glass room: back walls first, then the front edges once the ice is in
  var walls = function (p, w, d, h) { var bx = p.near[0] > 0 ? 0 : w, by = p.near[1] > 0 ? 0 : d, s = D.poly([p(0, 0, 0), p(w, 0, 0), p(w, d, 0), p(0, d, 0)], 'rgba(255,255,255,.2)') + D.poly([p(0, by, 0), p(w, by, 0), p(w, by, h), p(0, by, h)], 'rgba(255,255,255,.13)') + D.poly([p(bx, 0, 0), p(bx, d, 0), p(bx, d, h), p(bx, 0, h)], 'rgba(255,255,255,.2)'), i, L = function (a, b, o) { return D.line(a[0], a[1], b[0], b[1], '#ffffff', 0.35, 'opacity="' + (o || 0.55) + '"'); }; for (i = 1; i < w; i++) s += L(p(i, 0, 0), p(i, d, 0)); for (i = 1; i < d; i++) s += L(p(0, i, 0), p(w, i, 0)); for (i = 1; i < h; i++) s += L(p(0, by, i), p(w, by, i), 0.3) + L(p(bx, 0, i), p(bx, d, i), 0.3); return s; };
  var edges = function (p, w, d, h, c) { var fx0 = p.near[0] > 0 ? 0 : w, fy = p.near[1] > 0 ? 0 : d, nx = w - fx0, ny = d - fy, L = function (a, b) { return D.line(a[0], a[1], b[0], b[1], c || '#ffffff', 0.9); }; return L(p(fx0, ny, 0), p(nx, ny, 0)) + L(p(nx, ny, 0), p(nx, fy, 0)) + L(p(fx0, ny, 0), p(fx0, ny, h)) + L(p(nx, ny, 0), p(nx, ny, h)) + L(p(nx, fy, 0), p(nx, fy, h)) + L(p(0, 0, h), p(w, 0, h)) + L(p(w, 0, h), p(w, d, h)) + L(p(w, d, h), p(0, d, h)) + L(p(0, d, h), p(0, 0, h)); };
  var note = function (x, y, t, c, size, anchor) { return D.text(x, y, t, size || 4, c || '#ffffff', anchor, NAVY); };
  // is a finger on the ice? The outline of a box, seen from its corner, with a little room for a thumb
  var onIce = function (p, w, d, h, x, y) { var c = [], i, j, k, m = p(w / 2, d / 2, h / 2), ok = false; for (i = 0; i < 2; i++) for (j = 0; j < 2; j++) for (k = 0; k < 2; k++) { var q = p(i * w, j * d, k * h), g = Math.hypot(q[0] - m[0], q[1] - m[1]) || 1; c.push([q[0] + (q[0] - m[0]) / g * 2.5, q[1] + (q[1] - m[1]) / g * 2.5]); }
    c.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }); var turnOf = function (a, b, e) { return (b[0] - a[0]) * (e[1] - a[1]) - (b[1] - a[1]) * (e[0] - a[0]); }, half = function (l) { var o = []; l.forEach(function (q) { while (o.length > 1 && turnOf(o[o.length - 2], o[o.length - 1], q) <= 0) o.pop(); o.push(q); }); o.pop(); return o; }, hull = half(c).concat(half(c.slice().reverse())); ok = hull.every(function (a, n) { return turnOf(a, hull[(n + 1) % hull.length], [x, y]) >= 0; }); return ok; };
  // the length of a side, written along it
  var sizes = function (p, w, d, h) {
    var nx = p.near[0] > 0 ? w : 0, ny = p.near[1] > 0 ? d : 0, m = p(w / 2, d / 2, 0), out = function (q, t) { var x = q[0] - m[0], y = q[1] - m[1], g = Math.hypot(x, y) || 1; return note(q[0] + x / g * 6.6, q[1] + y / g * 4.4 + 2.2, t, '#ffe14d', 4); };
    var a = p(w - nx, ny, h / 2), b = p(nx, d - ny, h / 2), c = a[0] < b[0] ? a : b; return out(p(w / 2, ny, 0), w + ' wide') + out(p(nx, d / 2, 0), d + ' deep') + note(c[0] - 1.6, c[1] + 1, h + ' tall', '#ffe14d', 4, 'end');
  };
  var penguin = function (x, y, s, mood, load, i, tr) { return P.at(x, y, s, D.oval(0, 0, 2, 0.5, 'rgba(0,10,50,.35)') + '<g class="k-bob" style="animation-duration:' + (mood === 'go' ? 0.7 : 2.4) + 's;animation-delay:-' + ((i * 0.37) % 2.4).toFixed(2) + 's"><path d="M-1.900 -.200q-.700 -5.600 1.900 -5.600t1.900 5.600q-1.900 .800 -3.800 0z" fill="#22305e"/><path d="M-1.200 -.200q-.500 -3.700 1.200 -3.700t1.200 3.700q-1.200 .500 -2.400 0z" fill="#fff"/><path d="M-.500 -3.900h1l-.500 .800z" fill="#ffab2e"/><circle cx="-.600" cy="-4.500" r=".330" fill="#fff"/><circle cx=".600" cy="-4.500" r=".330" fill="#fff"/>' + (load ? '<g transform="translate(-1.500 -8.900)">' + D.rect(0, 0, 3, 3, tr || '#9fe6ff', 0.5, 'stroke="#fff" stroke-width=".300"') + D.rect(0.5, 0.5, 0.6, 1.4, '#fff', 0.3, 'opacity=".8"') + '</g>' : mood === 'sad' ? '<path d="M-3 -5.200l1 .600M3 -5.200l-1 .600" stroke="#fff" stroke-width=".400"/><text x="0" y="-6.600" font-size="2.600" text-anchor="middle" fill="#ffe14d" font-weight="700" font-family="Fredoka,sans-serif">?</text>' : '') + '</g>'); };
  var UNITS = { cm: ['centimeter', '🐜', 7], inch: ['inch', '🪙', 9.5], foot: ['foot', '👟', 14] }, many = function (u) { return u === 'inch' ? 'inches' : u === 'foot' ? 'feet' : 'centimeters'; }, POW = ['', '', 'square ', 'cubic '];

  // do the blue and the pink room cover every cube of the palace once, and nothing else?
  var snug = function (r, d) { var c, h, a, b, ok = d.aw && d.ah && d.bw && d.bh; for (c = 0; c < r.W; c++) for (h = 0; h < r.H; h++) { a = c < d.aw && h < d.ah; b = c >= r.W - d.bw && h < d.bh; if ((a ? 1 : 0) + (b ? 1 : 0) !== (h < (c < r.a[0] ? r.a[1] : r.b[1]) ? 1 : 0)) ok = false; } return !!ok; };

  S.shell.add('icepalace', function (spec) {
    SKY = [0, 1, 2, 3].indexOf(spec.sky) < 0 ? 0 : spec.sky; var sky = SKIES[SKY];
    return K.build('icepalace', spec, {
      picks: ['🍓', '🐟', '🌸', '🦆', '🍩', '🎀'], pickKey: 'treats', pickLabel: 'Freeze this inside the ice', lines: ['Pick something to freeze in the ice!', 'Blow on it! Tap 3 times to freeze it.'], intro: 'Pick something to freeze. Then blow on it!',
      host: '🧊', hostLabel: 'Queen Brrr, a yeti', emoji: '🏰', done: 'The palace is ready!', last: 'Last job. Then the queen moves in!', askSize: 4.5, cheerAt: [50, 32],
      read: function (o, name) {
        var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, z = o.size || [1, 1, 1], k = o.kind, r;
        if (['unit', 'fill', 'floor', 'count', 'label', 'join'].indexOf(k) < 0) fail('icepalace', name + ' needs `kind`: unit, fill, floor, count, label or join');
        if (k !== 'unit' && k !== 'join' && !(z.length === 3 && z.every(function (v) { return int(v, 1, 5); }))) fail('icepalace', name + ' needs `size` [wide, deep, tall], each 1 to 5');
        r = { kind: k, w: z[0], d: z[1], h: z[2], vol: z[0] * z[1] * z[2], unit: o.unit || 'cm', count: !!o.count };
        r.ans = k === 'unit' ? 1 : k === 'floor' ? r.w * r.d : r.vol; r.slip = k === 'count' ? 2 * (r.w * r.d + r.w * r.h + r.d * r.h) : 0; if (k === 'count' && (r.vol > 30 || r.slip > 60)) fail('icepalace', name + ': at most 30 cubes and 60 outside squares');
        if (k === 'label' && !UNITS[r.unit]) fail('icepalace', name + ' needs `unit`: cm, inch or foot');
        if (k === 'join') { if (![o.a, o.b].every(function (v) { return Array.isArray(v) && int(v[0], 1, 5) && int(v[1], 1, 4); }) || !int(o.deep, 1, 3) || o.a[0] + o.b[0] > 7) fail('icepalace', name + ' needs `a` and `b` [wide, tall] (7 wide in all) and `deep` (1 to 3)'); r.a = o.a; r.b = o.b; r.deep = o.deep; r.W = o.a[0] + o.b[0]; r.H = Math.max(o.a[1], o.b[1]); r.low = o.a[1] < o.b[1] ? 'a' : 'b'; r.ans = (o.a[0] * o.a[1] + o.b[0] * o.b[1]) * o.deep; r.slip = r.ans + (r.low === 'b' ? o.a[0] * o.b[1] : o.b[0] * o.a[1]) * o.deep; if (r.slip > 99) fail('icepalace', name + ' is too big'); }
        return r;
      },
      data: function (G) { var k = G.r.kind; return k === 'unit' ? { w: 3, d: 2, h: 0 } : k === 'count' ? { n: 0, open: 0 } : k === 'label' ? { unit: '', dim: 1, n: G.r.count ? 0 : G.r.vol } : k === 'join' ? { aw: 0, ah: 0, bw: 0, bh: 0, n: 0 } : { stuff: 'cube', n: 0 }; },
      say: function (G) { return { unit: 'Pull the ice until every side is 1!', fill: 'Pick the ice. Then swipe over the room to pack it!', floor: 'Pick the ice. Then swipe over the floor to cover it!', count: 'Spin the block. Pull it up to look inside. Then slide in the penguins!', label: 'Pick a stick. Pull it into a square, then into a cube!', join: 'Stretch the blue room and the pink room. Then slide the total!' }[G.r.kind]; },
      ask: function (G) { var r = G.r; return { unit: 'Make 1 unit cube. It is 1 wide, 1 deep and 1 tall!', fill: 'How much ice does this room hold? Fill it up!', floor: 'Only cover the floor, please. Do not fill the room!', count: 'One penguin carries one cube. How many penguins?', label: r.count ? 'Each cube is 1 ' + UNITS[r.unit][0] + ' long. What is the volume?' : r.vol + ' cubes, each 1 ' + UNITS[r.unit][0] + ' long. Write the volume!', join: 'Two rooms make one palace. How many cubes in all?' }[r.kind]; },
      action: function (G) { return { unit: 'Freeze it!', fill: 'Freeze it!', floor: 'Freeze it!', count: 'Carry it!', label: 'Stamp it!', join: 'Join them!' }[G.r.kind]; },
      win: function (G) { var r = G.r; return { unit: 'Yes! 1 unit cube is 1 cubic unit. That is how volume is measured.', fill: 'Yes! The room holds ' + r.vol + ' cubes. Its volume is ' + r.vol + ' cubic units.', floor: 'Yes! ' + r.ans + ' squares cover the floor. That is area: ' + r.ans + ' square units.', count: 'Yes! ' + r.w * r.d + ' in a layer, ' + r.h + (r.h === 1 ? ' layer' : ' layers') + '. That is ' + r.vol + ' cubes.', label: 'Yes! The volume is ' + r.vol + ' cubic ' + many(r.unit) + '.', join: r.kind === 'join' ? 'Yes! ' + r.a[0] * r.a[1] * r.deep + ' + ' + r.b[0] * r.b[1] * r.deep + ' = ' + r.ans + ' cubic units.' : '' }[r.kind]; },
      why: function (G) { return { unit: 'That is flat. A cube must be 1 tall too!', fill: 'Squares only cover. Cubes fill the room all the way up!', floor: 'Those are cubes. Flat squares cover a floor!', count: 'Those are the squares on the outside. Count the cubes inside each layer!', label: 'A square is flat. Pull it up once more to make a cube!', join: 'Some cubes are in both rooms. Count them only once!' }[G.r.kind]; },
      how: function (G) {
        var r = G.r, k = r.kind; return { unit: ['Pull the ice until it is 1 wide and 1 deep.', { at: 3, say: 'Now pull it up. Make it 1 tall!' }], fill: ['Tap the cubes. They fill the room from the floor up.', { at: r.w * r.d, say: 'That is one layer. Keep going, right to the top!' }], floor: ['Tap the squares. They lie flat on the floor.', 'Stop when the floor is covered.'], count: ['Lift the block apart, so we can see every cube.', { at: 1, say: 'Now slide in one penguin for each cube.' }],
          label: ['Pick the stick that is as long as one cube.', { at: 1, say: 'Pull it out, then pull it up. Now it is a cube!' }], join: k !== 'join' ? [] : ['Stretch the blue room over its part of the palace.', { at: r.a[0] + r.a[1], say: 'Stretch the pink room over the rest.' }, { at: r.a[0] + r.a[1] + r.b[0] + r.b[1], say: 'Then slide in how many cubes that is in all.' }] }[k];
      },
      lesson: function (G) {
        var r = G.r, a = r.w * r.d, k = r.kind, u = UNITS[r.unit] && UNITS[r.unit][0], L = function (n) { return n + (n === 1 ? ' layer' : ' layers'); };
        if (k === 'unit') return ['It is 3 wide now. A unit cube is 1 wide.', { at: 1, say: 'And 1 deep.' }, { at: 3, say: 'Flat ice fills nothing. Pull it 1 tall!' }];
        if (k === 'fill') return ['One layer covers the floor: ' + r.w + ' × ' + r.d + ' = ' + a + ' cubes.', { at: a, say: 'The room is ' + r.h + ' tall, so it needs ' + L(r.h) + '.' }, { at: r.vol, say: a + ' × ' + r.h + ' = ' + r.vol + '. Full to the top!' }];
        if (k === 'floor') return ['A floor is flat. Flat squares cover it.', { at: r.w, say: 'One row is ' + r.w + ' squares. There are ' + r.d + ' rows.' }, { at: a, say: r.w + ' × ' + r.d + ' = ' + a + ' square units.' }];
        if (k === 'count') return ['Lift it up. Now we can see inside!', { at: 1, say: 'One layer is ' + r.w + ' × ' + r.d + ' = ' + a + ' cubes. ' + (r.h === 1 ? 'There is only 1 layer.' : 'There are ' + L(r.h) + '.') }, { at: 1 + Math.floor(r.vol / 10) + r.vol % 10, say: a + ' × ' + r.h + ' = ' + r.vol + ' cubes, so ' + r.vol + ' penguins.' }];
        if (k === 'label') return ['One side of a cube is 1 ' + u + '. Take that stick.', { at: 1, say: 'Pull it out: 1 square ' + u + '. Still flat!' }, { at: 2, say: 'Pull it up: 1 cubic ' + u + '. Cubes fill a box!' }].concat(r.count ? [{ at: 3, say: r.w + ' × ' + r.d + ' = ' + a + ' in a layer. ' + L(r.h) + ': ' + r.vol + '.' }] : []);
        var va = r.a[0] * r.deep * r.a[1], vb = r.b[0] * r.deep * r.b[1], n = r.a[0] + r.a[1], q = n + r.b[0] + r.b[1]; return ['Blue takes its own part: ' + r.a[0] + ' × ' + r.deep + ' × ' + r.a[1] + ' = ' + va + '.', { at: n, say: 'Pink takes only the rest: ' + r.b[0] + ' × ' + r.deep + ' × ' + r.b[1] + ' = ' + vb + '.' }, { at: q, say: 'No cube is in both. Add: ' + va + ' + ' + vb + ' = ' + r.ans + '.' }];
      },
      steps: function (G, slip) {
        var r = G.r, out = [], tap = function (id, n) { while (n > 0) { out.push({ tap: id, times: Math.min(20, n) }); n -= 20; } }, k = r.kind;
        if (k === 'unit') { tap('wide', 1); tap('deep', 2); if (!slip) tap('tall', 1); } // 3 wraps to 1; 2, 3, 1
        else if (k === 'fill') tap(slip ? 'square' : 'cube', slip ? r.w * r.d : r.vol); else if (k === 'floor') tap(slip ? 'cube' : 'square', r.w * r.d);
        else if (k === 'count') { var n = slip ? r.slip : r.ans; if (!slip) tap('open', 1); tap('ten', Math.floor(n / 10)); tap('more', n % 10); }
        else if (k === 'label') { tap(r.unit, 1); tap('pull', slip ? 1 : 2); if (r.count) { tap('ten', Math.floor(r.vol / 10)); tap('more', r.vol % 10); } }
        else { var A = r.a.slice(), B = r.b.slice(), t = slip ? r.slip : r.ans; if (slip) { if (r.low === 'b') B[0] = r.W; else A[0] = r.W; } tap('aw', A[0]); tap('ah', A[1]); tap('bw', B[0]); tap('bh', B[1]); tap('ten', Math.floor(t / 10)); tap('more', t % 10); }
        return out;
      },
      check: function (r, d) { var k = r.kind; return k === 'unit' ? d.w === 1 && d.d === 1 && d.h === 1 : k === 'fill' ? d.stuff === 'cube' && d.n === r.vol : k === 'floor' ? d.stuff === 'square' && d.n === r.ans : k === 'count' ? d.n === r.ans : k === 'label' ? d.unit === r.unit && d.dim === 3 && d.n === r.vol : d.n === r.ans && snug(r, d); },
      trap: function (r, d) { var k = r.kind; return k === 'unit' ? d.w === 1 && d.d === 1 && d.h === 0 : k === 'fill' ? d.stuff === 'square' && d.n > 0 : k === 'floor' ? d.stuff === 'cube' && d.n > 0 : k === 'count' ? d.n === r.slip : k === 'label' ? d.unit === r.unit && d.dim === 2 : d.n === r.slip; },
      ready: function (r, d) { return r.kind === 'label' ? !!d.unit && d.n > 0 : r.kind === 'unit' ? d.moved : d.n > 0; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, k = r.kind, V = K.view(X, 0, 24, 100, 100, 3, true), breath = 0, nag = 0, shown = false, fresh = false, live = function () { return X.started() && !X.won(); }, clip = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, help = function () { return X.teach >= 2 || X.help || X.won(); };
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 60, h: 44, x: 50, y: 62, label: 'Blow on it to freeze it', hand: [60, 72], onTap: function (n) { breath = n; fx.boom(st, 'smoke', 50, 62, { n: 16, colors: ['#ffffff', '#c9f0ff'] }); fx.boom(st, 'spark', 50, 58, { n: 10 + n * 6, colors: fx.PAL.ice }); if (n === 3) fx.flash(st, 'rgba(200,240,255,.8)'); } });
        var did = function (up) { d.moved = true; shown = false; sound(up ? 'pop' : 'tick'); }, no = function (x, y) { sound('no'); fx.boom(st, 'dust', x, y, { n: 8, colors: ['#ffffff', '#c9f0ff'] }); };
        var Z = k === 'unit' ? fit(3, 3, 3, 50, 87, 58, 53) : k === 'join' ? null : k === 'label' ? spin(r.w, r.d, r.h, 27, 67, 41, 37) : k === 'count' ? spin(r.w, r.d, r.h, 48, 72.6, 50, 41, (r.h - 1) * 0.55) : fit(r.w, r.d, r.h, 50, 88, 60, 52, 0), yaw = 45, yaw0 = 45;
        var look = function () { return Z.at ? Z.at(yaw) : Z.p; };
        // pat the queen and see
        var pats = X.memo.pats || 0; K.hot(X, 'queen', 11, 15.5, 11, 12, 'Queen Brrr. Pat her', function () { X.memo.pats = pats += 1; X.host.pop(); sound(pats % 5 ? 'toot' : 'chop'); X.say(['Brrr! Warm hands!', 'The queen likes you. She smells like snow.', 'She wants a hug. It is a cold one.', 'She is thinking about licking the crown.', 'Slurp! She licked your screen. Sorry!'][(pats - 1) % 5]); fx.boom(st, pats % 5 ? 'spark' : 'splash', 14, 18, { n: 18, colors: fx.PAL.ice }); X.feel(pats % 5 ? '😍' : '🤔'); X.later(2400, function () { X.say(X.askFor()); }); });
        // ---------- controls
        if (k === 'unit') {
          [['wide', 'w', 1, 'wide'], ['deep', 'd', 1, 'deep'], ['tall', 'h', 0, 'tall']].forEach(function (b, i) { X.key(b[0], b[3] + ' +', 18 + i * 32, 28, true, 'Make the ice one more ' + b[3], function () { d[b[1]] = d[b[1]] >= 3 ? b[2] : d[b[1]] + 1; did(true); }, 4.6, 110, 12); });
          var ax = '', p0 = [0, 0], v0 = 0; // drag right-down for wide, left-down for deep, up for tall
          K.touch(st, { x: 8, y: 28, w: 84, h: 70, z: 8, on: live, relative: true, start: function (p) { p0 = p; ax = ''; }, value: function () { return ax ? ax.charCodeAt(0) * 10 + d[ax] : -1; }, want: function (x, y) { var dx = x - p0[0], dy = y - p0[1], a = dx * C30 + dy * 0.5, b = -dx * C30 + dy * 0.5, c = -dy, u = Z.s; if (!ax) { if (Math.hypot(dx, dy) < 3) return -1; ax = Math.abs(c) >= Math.abs(dx) * 1.2 ? 'h' : Math.abs(a) >= Math.abs(b) ? 'w' : 'd'; v0 = d[ax]; } return ax.charCodeAt(0) * 10 + clip(v0 + Math.round((ax === 'h' ? c : ax === 'w' ? a : b) / u), ax === 'h' ? 0 : 1, 3); }, set: function (v) { var n = v % 10, up = n > d[ax]; d[ax] = n; did(up); X.say(X.askFor()); X.draw(); st.changed(); } });
        }
        if (k === 'fill' || k === 'floor') {
          var put = function (kind) { return function () { if (d.stuff !== kind) { if (d.n) { fx.boom(st, 'splash', 50, 70, { n: 24 }); sound('chop'); } d.stuff = kind; d.n = 0; } if (d.n >= (kind === 'cube' ? r.vol : r.w * r.d)) { no(50, 58); if (kind === 'cube') X.say('Full to the top!'); else X.say('The floor is covered!'); return; } d.n += 1; fresh = true; did(true); fx.note(st, 50, 40, d.n, kind === 'cube' ? '#9fe6ff' : '#fff3a8'); }; };
          var face = function (kind) { var i = inks(), p = eye(10, kind === 'cube' ? 8.6 : 5, 6.4); return '<svg viewBox="0 0 34 14" style="width:33cqw;height:13cqw;display:block">' + i.def + (kind === 'cube' ? cube(p, 0, 0, 0, i, {}) : sheet(p, 0, 0, 0, '#ffe36b')) + '<text x="18.500" y="6.400" font-size="4.600" font-weight="700" font-family="Fredoka,sans-serif" fill="#10245a">' + (kind === 'cube' ? 'cubes' : 'squares') + '</text><text x="18.500" y="11" font-size="3.300" font-weight="600" font-family="Fredoka,sans-serif" fill="#4a5f96">' + (kind === 'cube' ? 'they fill' : 'they cover') + '</text></svg>'; };
          X.key('cube', face('cube'), 21, 36, false, 'Ice cubes. Add one', put('cube'), 5, 108, 14); X.key('square', face('square'), 60, 36, false, 'Flat ice squares. Add one', put('square'), 5, 108, 14); X.key('back', '↩', 89, 14, false, 'Take one out', function () { if (d.n < 1) { sound('no'); return; } d.n -= 1; did(false); }, 6, 108, 14);
          K.touch(st, { x: 14, y: 30, w: 72, h: 60, z: 8, on: live, scrub: { x: ['more', 'more'], y: ['more', 'more'] }, per: 6, tap: function (x, y) { return onIce(Z.p, r.w, r.d, r.h, x, y) ? (d.stuff === 'cube' ? 'cube' : 'square') : null; } });
          // the swipe uses whatever ice was picked last
          var hidden = X.g(st.sprite({ id: 'more', html: '<div class="lk-hot"></div>', w: 10, h: 10, x: 50, y: 60, z: 7, label: 'Add one more', tap: X.act(function () { put(d.stuff)(); }) })); hidden.el.style.opacity = 0;
        }
        var bump = function (dv, cap) { return function () { var v = d.n + dv; if (v < 0 || v > cap) { sound('no'); return; } d.n = v; did(dv > 0); }; };
        // a finger across the ice turns it round; up and down is for lifting. A plain tap presses `tapId`
        var swirl = function (x, y, w, h, lift, tapId) {
          var way = '', q0 = [0, 0], step = 0, z = K.touch(st, { x: x, y: y, w: w, h: h, z: 8, on: live, relative: true, start: function (p) { q0 = p; way = ''; yaw0 = yaw; }, value: function () { return step; },
            want: function (px, py) { var dx = px - q0[0], dy = py - q0[1]; if (!way) { if (Math.max(Math.abs(dx), Math.abs(dy)) < 3) return step; way = Math.abs(dx) > Math.abs(dy) || !lift ? 'spin' : 'lift'; } return way === 'spin' ? 1000 + Math.round(dx * 2.6) : dy < -5 ? 1 : dy > 5 ? 2 : step; },
            set: function (v) { step = v; if (v >= 500) { yaw = yaw0 - (v - 1000); X.draw(); } else if (v) lift(v === 1 ? 1 : 0); } });
          if (z && tapId) z.addEventListener('pointerup', function () { if (live() && !way && st.sprites[tapId] && onIce(look(), r.w, r.d, r.h + (d.open ? (r.h - 1) * 0.55 : 0), q0[0], q0[1])) st.sprites[tapId].el.click(); });
        };
        if (k === 'count') {
          var flip = function () { d.open = d.open ? 0 : 1; sound(d.open ? 'ding' : 'tick'); }; X.key('open', '', 17, 28, false, 'Lift the layers apart, or put them back', flip, 4.4, 109, 12); X.key('less', '− 1', 44, 17, false, 'One penguin less', bump(-1, 60), 5, 109, 12); X.key('more', '+ 1', 64.5, 17, true, 'One penguin more', bump(1, 60), 5, 109, 12); X.key('ten', '+ 10', 86, 20, true, 'Ten penguins more', bump(10, 60), 5, 109, 12);
          swirl(14, 28, 72, 46, function (up) { if (d.open !== up) { flip(); X.say(X.askFor()); X.draw(); st.changed(); } }, 'open');
          K.touch(st, { x: 3, y: 78, w: 94, h: 22, z: 8, on: live, value: function () { return d.n; }, want: function (x, y) { var row = clip(Math.floor((y - 79) / 7), 0, 2); return clip(row * 20 + Math.round((x - 5) / 4.5), 0, 60); }, set: function (v) { var up = v > d.n; d.n = v; did(up); X.say(X.askFor()); X.draw(); st.changed(); } });
        }
        if (k === 'label') {
          ['cm', 'inch', 'foot'].forEach(function (u, i) { X.key(u, '', 17 + i * 33, 31, false, 'The stick that is 1 ' + UNITS[u][0] + ' long', function () { d.unit = u; d.dim = 1; did(true); }, 4, 109, 13); });
          X.g(st.sprite({ id: 'pull', html: '<div class="lk-hot"></div>', w: 44, h: 24, x: 72, y: 50, z: 7, label: 'Pull the ice into the next shape', tap: X.act(function () { if (!d.unit) { nag += 1; no(72, 60); ['cm', 'inch', 'foot'].forEach(function (u) { st.sprites[u].pop(); }); X.say('Pick a stick first!'); return; } d.dim = d.dim >= 3 ? 1 : d.dim + 1; did(d.dim > 1); if (d.dim > 1) fx.boom(st, 'spark', 72, 52, { n: 16, colors: fx.PAL.ice }); }) }));
          swirl(3, 28, 45, 42, null, '');
          K.touch(st, { x: 49, y: 28, w: 48, h: 42, z: 8, on: live, tap: 'pull', up: 'pull', left: 'pull', right: 'pull', down: 'pull' });
          if (r.count) { X.key('less', '−', 9, 11, false, 'One cube less', bump(-1, 60), 6, 84, 11); X.key('more', '+ 1', 77, 13, true, 'One cube more', bump(1, 60), 4.6, 84, 11); X.key('ten', '+ 10', 91.6, 14, true, 'Ten cubes more', bump(10, 60), 4.4, 84, 11); }
        }
        var U = k === 'join' ? Math.min(52 / r.W, 38 / (r.H + r.deep * 0.34)) : 0, x0 = k === 'join' ? 51 - (r.W + r.deep * 0.34) * U / 2 : 0, yb = 80, last = '';
        if (k === 'join') {
          [['aw', '↔', 11, r.W, BLUE, 'blue room wider'], ['ah', '↕', 27, r.H, BLUE, 'blue room taller'], ['bw', '↔', 73, r.W, PINK, 'pink room wider'], ['bh', '↕', 89, r.H, PINK, 'pink room taller']].forEach(function (b) { var q = X.key(b[0], '<span style="color:#fff">' + b[1] + '</span>', b[2], 14.4, false, 'Make the ' + b[5], function () { d[b[0]] = d[b[0]] >= b[3] ? 0 : d[b[0]] + 1; did(true); }, 6, 112, 11); q.el.firstChild.style.background = b[4]; q.el.firstChild.style.setProperty('--kd', P.dark(b[4], 0.35)); });
          X.key('less', '−', 10, 12, false, 'One cube less', bump(-1, 99), 6, 96, 11); X.key('more', '+ 1', 74, 13, true, 'One cube more', bump(1, 99), 4.6, 96, 11); X.key('ten', '+ 10', 90, 15, true, 'Ten cubes more', bump(10, 99), 4.6, 96, 11);
          K.tape(X, 96, { x: 42, w: 46, h: 11, cap: 99, set: function () { shown = false; } });
          var who = 'a', hA = function () { return [x0 + d.aw * U, yb - d.ah * U]; }, hB = function () { return [x0 + (r.W - d.bw) * U, yb - d.bh * U]; };
          K.touch(st, { x: x0 - 9, y: 30, w: r.W * U + 18, h: 55, z: 8, on: live, start: function (p) { var a = hA(), b = hB(); if (!d.aw && !d.bw) who = p[0] < x0 + r.W * U / 2 ? 'a' : 'b'; else who = Math.hypot(p[0] - a[0], p[1] - a[1]) <= Math.hypot(p[0] - b[0], p[1] - b[1]) ? 'a' : 'b'; }, value: function () { return (who === 'a' ? 100 : 200) + d[who + 'w'] * 10 + d[who + 'h']; }, want: function (x, y) { return (who === 'a' ? 100 : 200) + clip(Math.round((who === 'a' ? x - x0 : x0 + r.W * U - x) / U), 0, r.W) * 10 + clip(Math.round((yb - y) / U), 0, r.H); }, set: function (v) { v %= 100; var up = v > d[who + 'w'] * 10 + d[who + 'h']; d[who + 'w'] = Math.floor(v / 10); d[who + 'h'] = v % 10; did(up); X.say(X.askFor()); X.draw(); st.changed(); } });
        }
        // a new block turns once, to show that it has a back
        var whirl = function () { if (fx.calm || !Z || !Z.at || X.demo) return; var i; for (i = 1; i <= 16; i++) (function (n) { X.sk.after(200 + n * 34, function () { if (!X.won()) { var f = n / 16; yaw = 45 + 90 * (1 - f * f * (3 - 2 * f)); X.draw(); } }); })(i); yaw = 135; }; if (X.step() === 2) whirl();
        // ---------- the palace far away grows with every job done
        var palace = function () {
          var n = X.index + (X.won() ? 1 : 0), g = P.grad(['#ffffff', P.light(sky[2], 0.55), P.light(sky[1], 0.25)]), s = g.def, T = k === 'join' || k === 'label' ? [[10, 9, 13], [90, 9, 13], [20, 6.5, 9], [80, 6.5, 9], [50, 9, 13]] : [[50, 9, 13], [40, 6.5, 9], [60, 6.5, 9], [31, 5.5, 13], [69, 5.5, 13]], i, b = 46.5, lit = X.won(); if (!n) return ''; if (k !== 'join' && k !== 'count') b = 45.6;
          for (i = Math.min(n, 5) - 1; i >= 0; i--) { var t = T[i], x = t[0], w = t[1], h = t[2]; s += D.rect(x - w / 2, b - h, w, h, g.url, 0.5) + D.poly([[x - w / 2 - 0.8, b - h], [x, b - h - w * 0.95], [x + w / 2 + 0.8, b - h]], sky[7]) + D.rect(x - 0.8, b - h + 2.4, 1.6, 2.6, lit ? '#ffe14d' : NAVY, 0.8) + (i ? '' : D.pic(X.pick(), x, b - h - w * 0.95 - 2, 4.4)); } return '<g opacity="' + (X.won() ? 1 : 0.8) + '">' + s + '</g>';
        };
        var tag = function (t, y, w) { return D.rect(50 - (w || 40) / 2, y, w || 40, 8.6, NAVY, 3, 'opacity=".82" stroke="#ffffff" stroke-width=".5"') + K.txt(50, y + 6, t, 4.8, '#ffffff'); };
        var pics = {
          unit: function () {
            var p = Z.p, i = inks(), s = walls(p, 3, 3, 3), x, y; s += sizes(p, 3, 3, 3).replace('3 wide', d.w + ' wide').replace('3 deep', d.d + ' deep').replace('3 tall', d.h + ' tall');
            if (!d.h) for (y = 0; y < d.d; y++) for (x = 0; x < d.w; x++) s += sheet(p, x, y, 0.02, '#ffe36b'); else s += block(p, d.w, d.d, d.h, i, { pic: X.pick(), size: Z.s * 0.62 });
            if (!X.won()) [[p(d.w + 0.32, d.d / 2, d.h / 2), 'M-1.200 -.700l2.400 1.400m-.300 -1.500l.300 1.500 -1.500 .300'], [p(d.w / 2, d.d + 0.32, d.h / 2), 'M1.200 -.700l-2.400 1.400m.300 -1.500l-.300 1.500 1.500 .300'], [p(d.w / 2, d.d / 2, d.h + (d.h ? 0.1 : 0.36)), 'M0 1.300v-2.600m-1.200 1.100l1.200 -1.200 1.200 1.200']].forEach(function (g) { s += P.at(g[0][0], g[0][1], 1, D.circ(0, 0, 2.7, '#ffffff', 'stroke="#ff4fa3" stroke-width=".8"') + D.path(g[1], 'none', 'stroke="#ff4fa3" stroke-width=".8"')); });
            return s + tag(d.h ? d.w * d.d * d.h + ' cubic unit' + (d.w * d.d * d.h > 1 ? 's' : '') : d.w * d.d + ' square unit' + (d.w * d.d > 1 ? 's' : ''), 93.4, 46).replace('#10245a', d.h ? NAVY : '#8a5a00');
          },
          fill: function () {
            var p = Z.p, s = walls(p, r.w, r.d, r.h), j; if (d.stuff === 'cube') s += block(p, r.w, r.d, r.h, inks(), { n: d.n, pic: X.pick(), size: Z.s * 0.6, last: fresh }); else for (j = 0; j < d.n; j++) s += sheet(p, j % r.w, Math.floor(j / r.w), 0.03, '#ffe36b', j === d.n - 1 && fresh && !fx.calm ? 'class="k-fall"' : '');
            s += edges(p, r.w, r.d, r.h, X.won() ? '#ffe14d' : '#ffffff') + sizes(p, r.w, r.d, r.h); if (shown && d.stuff === 'square' && k === 'fill') { var q = p(r.w / 2, r.d / 2, r.h * 0.55); s += note(q[0], q[1], 'all empty!', '#ff9ad5', 5); }
            return s + (d.n ? tag(d.n + (d.stuff === 'cube' ? ' cubic unit' : ' square unit') + (d.n > 1 ? 's' : ''), 27, 44) : '');
          },
          count: function () {
            var up = d.open || X.won() ? 0.55 : 0, p = look(), s = '', i = inks(), a, z; if (X.won()) s += ''; else s += block(p, r.w, r.d, r.h, i, { lift: up, pic: X.pick(), size: Z.s * 0.55 }) + sizes(p, r.w, r.d, up ? 1 : r.h).replace(up ? '1 tall' : '@@', '');
            if (up && !X.won()) for (z = 0; z < r.h; z++) { var q1 = p(r.w, 0, z * (1 + up) + 0.5), q2 = p(0, r.d, z * (1 + up) + 0.5), q3 = p(r.w, r.d, z * (1 + up) + 0.5), q4 = p(0, 0, z * (1 + up) + 0.5), q = [q1, q2, q3, q4].sort(function (e, f) { return f[0] - e[0]; })[0]; s += note(q[0] + 2.4, q[1] + 1.6, help() ? 'layer ' + (z + 1) + ': ' + r.w * r.d : 'layer ' + (z + 1), '#ffffff', 3.8, 'start'); }
            if (!X.won()) s += D.rect(3, 77.4, 94, 22.6, 'rgba(255,255,255,.16)', 3, 'stroke="rgba(255,255,255,.4)" stroke-width=".4"'); if (!d.n) s += note(50, 90, 'slide penguins in here', '#ffffff', 4.2);
            for (a = 0; a < d.n; a++) { var got = (shown || X.won()) && a < r.vol; s += X.won() ? penguin(50 + (a % 10 - (Math.min(10, d.n - Math.floor(a / 10) * 10) - 1) / 2) * 9, 66 + Math.floor(a / 10) * 15, 1.75, 'go', true, a) : penguin(6.6 + (a % 20) * 4.56, 84.6 + Math.floor(a / 20) * 7, 0.86, shown && !got ? 'sad' : '', got, a); }
            if (shown && d.n < r.vol) s += note(50, 34, r.vol - d.n + (r.vol - d.n === 1 ? ' cube is' : ' cubes are') + ' still here!', '#ff9ad5', 4.6);
            return s + (d.n && !X.won() ? D.rect(83, 71, 14, 8.6, NAVY, 3, 'stroke="#fff" stroke-width=".5"') + K.txt(90, 77.2, d.n, 6, '#ffe14d') : '');
          },
          label: function () {
            var p = look(), i = inks(), s, j, m = shown || X.won() ? d.dim : 3, x, y, z = 0, u = d.unit;
            if (m === 3) s = walls(p, r.w, r.d, r.h) + block(p, r.w, r.d, r.h, i, { pic: r.w * r.d * r.h < 40 ? X.pick() : '', size: Z.s * 0.55 }) + edges(p, r.w, r.d, r.h);
            else { s = walls(p, r.w, r.d, r.h); if (m === 2) for (j = 0; j < Math.min(d.n, 30); j++) { x = j % r.w; y = Math.floor(j / r.w) % r.d; z = Math.floor(j / (r.w * r.d)) * 0.07; s += sheet(p, x, y, z, '#ffe36b'); } else for (j = 0; j < Math.min(d.n, 30); j++) { var a = p(j % r.w, (j * 0.37) % r.d, 0), b = p(j % r.w + 1, (j * 0.61) % r.d, 0); s += D.line(a[0], a[1], b[0], b[1], '#ff9ad5', 0.9); } s += edges(p, r.w, r.d, r.h); var q0 = p(r.w / 2, r.d / 2, r.h * 0.6); s += note(q0[0], q0[1], 'so empty!', '#ff9ad5', 4.4); }
            // how long one cube is
            var fy = p.near[1] > 0 ? r.d : 0, near = p.near[0] > 0 ? r.w : 0, e = p(near, fy, 0), e2 = p(near - p.near[0], fy, 0); s += D.line(e[0], e[1] + 1.6, e2[0], e2[1] + 1.6, '#ffe14d', 1) + note((e[0] + e2[0]) / 2 - 1, Math.max(e[1], e2[1]) + 6, '1 ' + UNITS[r.unit][0], '#ffe14d', 4);
            // the stretching bench: stick, square, cube
            var size = UNITS[u] ? UNITS[u][2] + 3 : 13, f = eye(72, 53, size), c = d.dim; s += D.rect(50, 29, 46, 40, NAVY, 4, 'opacity=".55"') + D.rect(50, 29, 46, 40, 'none', 4, 'stroke="rgba(255,255,255,.5)" stroke-width=".5"');
            if (!u) s += '<g class="k-' + (nag % 2 ? 'shake' : 'pop') + '">' + note(73, 48, nag ? 'a stick first!' : 'pick a stick', nag ? '#ffe14d' : '#ffffff', 4.4) + '</g>' + D.path('M73 53v8m-3 -3l3 3 3 -3', 'none', 'stroke="#ffe14d" stroke-width="1.200" class="k-bob"'); else { var g0 = f(0, 1, 0), g1 = f(1, 1, 0); if (c === 3) s += '<g class="k-pop">' + i.def + cube(f, 0, 0, 0, i, {}) + '</g>'; else if (c === 2) s += '<g class="k-pop">' + sheet(f, 0, 0, 0, '#ffe36b') + '</g>'; s += D.line(g0[0], g0[1], g1[0], g1[1], '#ff5fb0', 2) + D.pic(UNITS[u][1], 57, 36, 7.4) + note(62, 37.6, '1 ' + UNITS[u][0], '#ffffff', 3.9, 'start'); if (c < 3 && !X.won()) s += D.path(c === 1 ? 'M88 60l5 -3m-3.600 -.200l3.600 .200 -1.400 3.200' : 'M90 58v-9m-3 3l3 -3 3 3', 'none', 'stroke="#ffe14d" stroke-width="1.300" class="k-bob"') + note(73, 45, c === 1 ? 'pull it out!' : 'pull it up!', '#ffe14d', 4); }
            var word = (d.n || '?') + ' ' + (u ? POW[c] + (d.n === 1 ? UNITS[u][0] : many(u)) : '?'); return s + (r.count ? D.rect(16, 78.6, 53, 11, '#ffffff', 2.6) + K.txt(42.5, 86, word, word.length > 18 ? 4.4 : 5, NAVY) : D.rect(10, 78, 80, 12.5, '#ffffff', 3) + K.txt(50, 86.6, word, 6.4, NAVY)) + note(r.count ? 42.5 : 50, 76.6, 'volume', '#ffffff', 3.8);
          },
          join: function () {
            var s = '', cc, rr, jj, o = 0.34 * U, clear = inks('#cfe6f5'), bi = inks(BLUE), pi = inks(PINK), two = inks('#8f5bff'), out = 0, twice = 0, inA, inB, inP, face;
            var defs = clear.def + bi.def + pi.def + two.def; s += D.oval(x0 + r.W * U / 2 + 4, yb + 0.6, r.W * U * 0.62, 2.6, 'rgba(0,10,50,.35)');
            for (jj = r.deep - 1; jj >= 0; jj--) for (rr = 0; rr < r.H; rr++) for (cc = 0; cc < r.W; cc++) {
              inP = rr < (cc < r.a[0] ? r.a[1] : r.b[1]); inA = cc < d.aw && rr < d.ah; inB = cc >= r.W - d.bw && rr < d.bh; if (!inP && !inA && !inB) continue; if (!jj) { if (inA && inB) twice += r.deep; if (!inP) out += r.deep; } face = inA && inB ? two : inA ? bi : inB ? pi : clear;
              var x = x0 + cc * U + jj * o, y = yb - (rr + 1) * U - jj * o, more = inP ? '' : 'opacity=".34" stroke-dasharray="1 .8"', ln = 'stroke="' + (inP ? '#ffffff' : '#ff3b6b') + '" stroke-width="' + (inP ? 0.35 : 0.6) + '" '; s += D.poly([[x, y], [x + o, y - o], [x + U + o, y - o], [x + U, y]], face.top, ln + more) + D.poly([[x + U, y], [x + U + o, y - o], [x + U + o, y + U - o], [x + U, y + U]], face.right, ln + more) + D.poly([[x, y], [x + U, y], [x + U, y + U], [x, y + U]], face.left, ln + more);
              if (!jj) { if (inA && inB) s += K.txt(x + U / 2, y + U * 0.64, '×2', U * 0.42, '#ffffff'); else if (inP) s += D.rect(x + U * 0.14, y + U * 0.16, U * 0.08, U * 0.34, '#ffffff', 0.4, 'opacity=".7"'); }
            }
            // the sides of the palace
            s += note(x0 + r.a[0] * U / 2, yb + 6.4, r.a[0] + ' wide', '#ffe14d', 3.7) + note(x0 + (r.a[0] + r.b[0] / 2) * U, yb + 6.4, r.b[0] + ' wide', '#ffe14d', 3.7) + D.line(x0 + r.a[0] * U, yb + 0.6, x0 + r.a[0] * U, yb + 3, '#ffe14d', 0.6) + note(x0 - 1.6, yb - r.a[1] * U / 2 + 1, r.a[1] + ' tall', '#ffe14d', 3.7, 'end') + note(x0 + r.W * U + r.deep * o + 1.6, yb - r.b[1] * U / 2 - o, r.b[1] + ' tall', '#ffe14d', 3.7, 'start') + note(x0 + r.W * U + r.deep * o / 2 + 3, yb + 1, r.deep + ' deep', '#ffe14d', 3.7, 'start');
            if (!X.won()) { if (d.aw && d.ah) s += D.rect(x0, yb - d.ah * U, d.aw * U, d.ah * U, 'none', 0.6, 'stroke="' + P.dark(BLUE, 0.35) + '" stroke-width="1.1"'); if (d.bw && d.bh) s += D.rect(x0 + (r.W - d.bw) * U, yb - d.bh * U, d.bw * U, d.bh * U, 'none', 0.6, 'stroke="' + P.dark(PINK, 0.35) + '" stroke-width="1.1"'); [[hA(), BLUE, 1], [hB(), PINK, -1]].forEach(function (h) { s += D.circ(h[0][0], h[0][1], 3.3, '#ffffff', 'stroke="' + h[1] + '" stroke-width="1.3"') + D.path('M' + (h[0][0] - 1.2 * h[2]) + ' ' + (h[0][1] + 1.2) + 'l' + 2.4 * h[2] + ' -2.400m' + -1.7 * h[2] + ' 0h' + 1.7 * h[2] + 'v1.700', 'none', 'stroke="' + h[1] + '" stroke-width=".9"'); }); }
            // what each room holds
            var va = d.aw * d.ah * r.deep, vb = d.bw * d.bh * r.deep, line = function (x, c, w, h, v, name) { return D.rect(x, 26.6, 34, 8.4, c, 2.6) + K.txt(x + 17, 32.4, w && h ? w + ' × ' + r.deep + ' × ' + h + (help() ? ' = ' + v : '') : name, 4, '#ffffff'); }; s += line(13, P.dark(BLUE, 0.28), d.aw, d.ah, va, 'blue room') + line(53, P.dark(PINK, 0.28), d.bw, d.bh, vb, 'pink room') + K.txt(50, 32.8, '+', 6, '#ffffff'); if (twice && !X.won() && (help() || shown)) s += note(50, 41, twice + ' cubes counted twice!', '#ffe14d', 4.2);
            return defs + s;
          }
        }; pics.floor = pics.fill; var total = k === 'join' ? K.readout(X, 42, 96, 46, 11, 6) : null;
        return {
          draw: function () {
            var s = '', q, i, p; if (k === 'count') st.sprites.open.set({ html: K.tile(d.open ? 'Close it' : 'Lift it', !d.open && X.teach >= 1, 4.6), w: 28, h: 12 }); if (k === 'label') ['cm', 'inch', 'foot'].forEach(function (u) { st.sprites[u].set({ html: K.tile('<span style="display:flex;align-items:center;gap:1cqw">' + UNITS[u][1] + ' 1 ' + (u === 'cm' ? 'cm' : u) + '</span>', d.unit === u, 4.8), w: 31, h: 13 }); });
            if (k === 'fill' || k === 'floor') ['cube', 'square'].forEach(function (u) { st.sprites[u].el.firstChild.style.boxShadow = d.stuff === u ? '0 0 0 1cqw #ffe14d,0 1.6cqw 0 #c9a53a' : ''; });
            if (!X.started()) { p = eye(50, 60, 20); i = inks(); q = 0.25 + breath * 0.25; s += P.glow(50, 62, 34, sky[3], 0.35) + (breath < 3 ? D.path('M50 ' + (42 - breath * 2) + 'q15 18 15 27a15 13 0 0 1 -30 0q0 -9 15 -27z', '#7fd0ff', 'opacity="' + (0.8 - breath * 0.15) + '" stroke="#ffffff" stroke-width=".8"') : '') + '<g opacity="' + (breath ? q : 0) + '">' + i.def + cube(p, 0, 0, 0, i, {}) + '</g>'; if (X.step() === 1 || breath) s += D.pic(X.pick(), 50, 62, 15, 'opacity="' + (breath >= 3 ? 0.85 : 1) + '"'); V.set(s); return; }
            s += palace() + (X.won() ? P.glow(50, k === 'join' ? 60 : 66, 42, '#fff6c9', 0.35) : '') + pics[k](); V.set(s); if (total) total.set(d.n ? (X.won() ? r.ans + ' cubic units' : d.n + ' cubes') : 'cubes in all?', '', 4.6); if (total) { q = total.sprite.el.querySelector('.lk-num'); q.style.background = NAVY; q.style.boxShadow = '0 0 0 .5cqw #ffffff'; } fresh = false;
          },
          begin: function () { breath = 3; whirl(); },
          point: function () {
            if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; var n = d.n, by = function (t) { return n === t ? null : n > t ? 'less' : t - n >= 10 ? 'ten' : 'more'; }, at = function (id) { return id ? [st.sprites[id].x + 3, st.sprites[id].y + 6] : null; };
            if (k === 'unit') return d.w !== 1 ? at('wide') : d.d !== 1 ? at('deep') : d.h !== 1 ? at('tall') : null; if (k === 'fill') return d.n < r.vol ? (d.n > 1 && d.stuff === 'cube' ? [58, 72] : at('cube')) : null; if (k === 'floor') return d.n < r.ans ? at('square') : null; if (k === 'count') return !d.open && !d.n ? at('open') : at(by(r.ans));
            if (k === 'label') return d.unit !== r.unit ? at(r.unit) : d.dim < 3 ? [78, 58] : r.count ? at(by(r.vol)) : null; return snug(r, d) ? at(by(r.ans)) : d.aw !== r.a[0] ? at('aw') : d.ah !== r.a[1] ? at('ah') : d.bw !== r.b[0] ? at('bw') : d.bh !== r.b[1] ? at('bh') : at(by(r.ans));
          },
          miss: function () {
            shown = true; fx.boom(st, 'smoke', 50, 60, { n: 14 }); var twice = k === 'join' && d.aw + d.bw > r.W && d.ah && d.bh, t = 'Slurp! The queen licked it. Tongue stuck! ';
            X.say(k === 'unit' ? (d.h ? 'Too big! Every side must be 1.' : t + 'It is flat.') : k === 'fill' ? (d.stuff === 'square' ? 'Slurp! Tongue stuck. And the room is still empty!' : 'Brrr! Wind blows in on top. Pack more cubes!') : k === 'floor' ? (d.stuff === 'cube' ? 'Oof! The queen bumps her head. Use flat ice!' : 'Oops! There is a hole in the floor.') : k === 'count' ? (d.n > r.vol ? d.n - r.vol + (d.n - r.vol === 1 ? ' penguin has' : ' penguins have') + ' nothing to carry. So awkward!' : 'Not enough penguins! Some cubes stay here.') : k === 'label' ? (d.unit !== r.unit ? 'Look at the yellow side. How long is one cube?' : d.dim < 3 ? 'Slurp! Tongue stuck. That will not fill a box!' : 'Count the cubes in each layer again.') : twice ? 'Crack! Some cubes are in both rooms.' : !snug(r, d) ? 'Brrr! The rooms do not fit the palace yet.' : 'The rooms fit! Now add their cubes again.');
            X.later(5200, function () { shown = false; X.say(X.askFor()); });
          },
          win: function () {
            var c = [sky[3], sky[4], '#ffffff', '#9fe6ff']; fx.flash(st, 'rgba(210,245,255,.75)'); fx.punch(st, 50, 60, 1.08); fx.boom(st, 'star', 50, 60, { n: 26, colors: c }); fx.boom(st, 'spark', 50, 44, { n: 40, colors: c, size: 1.2 }); Object.keys(st.sprites).forEach(function (id) { if (/^(cube|square|back|open|less|more|ten|wide|deep|tall|cm|inch|foot|aw|ah|bw|bh)$/.test(id)) st.sprites[id].hide(); });
            if (!fx.calm) fx.weather(st, 'snow', { rate: 1.3 }); X.say(X.index === X.total - 1 ? 'Queen Brrr moves in. She licks the door.' : ['So shiny! A new tower goes up.', 'Brrr-illiant! Another tower!', 'The queen does a happy slide!', 'She hugged the ice. Both arms are cold now.'][X.index % 4]); if (X.index === X.total - 1) fx.finale(X, c);
          }
        };
      }
    });
  });
})();
