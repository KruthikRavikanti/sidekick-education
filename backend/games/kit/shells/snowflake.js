/* Sidekick game shell: snowflake. Paper Snowflakes. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   A window on a snowy evening and a sheet of paper. Fold it on a line: when both sides land on top of each other, the line is
   a line of symmetry, the scissors snip, and the paper opens as lace with that symmetry. When they do not, a corner sticks out.
     turn: 'heart', tilt: 0, from: 0, trap: 45     turn the thread (15 degrees a click) until the fold matches. from, trap: angles
                                                   of the thread, 0 is level, 90 is up and down. tilt: how far the paper is turned.
     snip: 'F', trap: ''                           the fold does not match. Snip off every part with no partner.  trap: what the slip snips
     thread: 'rect', tilt: 0, trap: 'diagonals'    string a thread from pin to pin for EVERY line of symmetry (there may be none)
     fold: 'triangle', tilt: 0, trap: 'vertical'   drag a corner onto a corner, like origami. Find every fold that matches.
       trap for thread and fold: 'diagonals' (the right lines and every corner to corner line), 'upright' (only up and down and
       level ones), 'vertical' (only up and down), 'oneoff' (one fold that does not match), 'one' (only the first line)
     turn shapes: heart butterfly fish leaf arrow bell cup moth      snip shapes: F house boat
     thread and fold shapes: square rect tall rhombus triangle isosceles kite trapezoid para pentagon hexagon arrowhead
   Round keys: one of the four above, tilt; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, sky ('dusk', 'dawn', 'aurora'), papers (six emoji), play (false: no warm-up), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, sky = 'dusk', uid = 0, RAD = Math.PI / 180;

  /* ---------------------------------------------------------------- the place: a window, frost ferns, snow, a birch sill with paper scraps */
  var SKIES = { dusk: ['#1f2f63', '#4a5f9f', '#8fa9d8', '#dfe9f7'], dawn: ['#5b6bb0', '#c79ac9', '#f6bfc0', '#ffe9d6'], aurora: ['#0e1c3f', '#16406a', '#2a7f8c', '#a6dcd0'] };
  // Pleat the penguin, folded from paper
  var pleat = function (m) {
    var tri = function (c, l) { return D.poly(l, c); }, eye = function (x) { return m === 'yay' ? '<path d="M' + (x - 6) + ' 50l6 -7 6 7" fill="none" stroke="#1e2c4f" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/>' : D.circ(x, 48, m === 'oh' ? 7 : 5.6, '#1e2c4f') + D.circ(x + 1.8, 45.800, 2, '#ffffff'); };
    return tri('#2f4a86', [[50, 6], [84, 32], [88, 78], [50, 100]]) + tri('#3f60a6', [[50, 6], [16, 32], [12, 78], [50, 100]]) + tri('#5478c4', [[50, 6], [16, 32], [38, 26]]) + tri('#3f60a6', [[50, 6], [84, 32], [62, 26]]) + tri('#ffffff', [[50, 36], [32, 25], [19, 44], [26, 70], [50, 84]]) + tri('#e6eefb', [[50, 36], [68, 25], [81, 44], [74, 70], [50, 84]]) + tri('#ffc7d6', [[22, 58], [33, 56], [27, 66]]) + tri('#ffb9cb', [[78, 58], [67, 56], [73, 66]]) + eye(36) + eye(64)
      + (m === 'idle' ? tri('#ffb84a', [[50, 52], [61, 58], [39, 58]]) + tri('#f0912c', [[39, 58], [61, 58], [50, 68]]) : tri('#ffb84a', [[50, 50], [61, 57], [39, 57]]) + tri('#a8323f', [[41, 58], [59, 58], [50, 68]]) + tri('#f0912c', [[41, 60], [50, 73], [59, 60], [50, 68]])) + tri('#e8466b', [[18, 82], [50, 90], [82, 82], [78, 96], [50, 102], [22, 96]]) + tri('#ff7a96', [[18, 82], [50, 90], [50, 102], [22, 96]]) + tri('#ffd23f', [[50, 0], [53.500, 6.500], [60, 8], [53.500, 11], [50, 18], [46.500, 11], [40, 8], [46.500, 6.500]]);
  };
  K.look('snowflake', { world: 'night|none|0||bell|2', host: '🐧', fx: 'snip', face: function (m) { return pleat(m); }, art: function (p) {
    var c = SKIES[sky], g = P.grad(c), y = p.top + 88, T = p.T, s = g.def + D.rect(0, 0, 100, T, g.url), i, j, a = P.grad(['#ffffff', '#c3d3ec']), b = P.grad(['#e8d8c3', '#cdb494']);
    for (i = 0; i < 34; i++) s += D.circ(p.rnd() * 100, p.rnd() * (y - 40), 0.15 + p.rnd() * 0.35, '#fff', 'opacity="' + (0.4 + p.rnd() * 0.6) + '"');
    if (sky === 'aurora') [['#6dffc2', 20, 0], ['#7fe3ff', 34, 9], ['#d29bff', 47, 4]].forEach(function (v, k) { var id = p.uid + 'v' + k, d1 = 'M-4 ' + v[1], x; s += '<defs>' + (k ? '' : '<filter id="' + p.uid + 'b" x="-.1" y="-.1" width="1.2" height="1.2"><feGaussianBlur stdDeviation="1.5 .8"/></filter>') + '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + v[0] + '" stop-opacity="0"/><stop offset=".72" stop-color="' + v[0] + '" stop-opacity=".5"/><stop offset="1" stop-color="' + v[0] + '" stop-opacity="0"/></linearGradient></defs>'; s += '<g filter="url(#' + p.uid + 'b)">'; for (x = 0; x <= 104; x += 2) s += '<rect x="' + (x - 4) + '" y="' + (v[1] + 7 * Math.sin(x * 0.075 + v[2])).toFixed(1) + '" width="2.4" height="' + (24 + 8 * Math.sin(x * 0.19 + k)).toFixed(1) + '" fill="url(#' + id + ')" opacity="' + (0.62 + 0.38 * Math.sin(x * 0.7 + k * 2)).toFixed(2) + '"/>'; s += '</g>'; });
    s += sky === 'dawn' ? P.sun(50, y - 26, 6, '#fff0b8') : P.moon(54, p.top - 5, 4.6);
    s += a.def + D.path('M0 ' + (y - 10) + 'Q16 ' + (y - 23) + ' 34 ' + (y - 12) + 'T70 ' + (y - 14) + 'T100 ' + (y - 17) + 'V' + T + 'H0Z', P.mix(c[2], '#ffffff', 0.45));
    [3, 10, 17, 84, 91, 98].forEach(function (x, k) { s += P.pine(x, y - 5 + k % 2 * 2, 0.8 + (k % 3) * 0.16, P.mix('#2f6f79', c[1], 0.4)); });
    s += D.path('M0 ' + (y - 3) + 'Q30 ' + (y - 10) + ' 58 ' + (y - 3) + 'T100 ' + (y - 6) + 'V' + T + 'H0Z', a.url);
    // frost ferns in the corners of the glass
    var fern = function (x, y0, ang, len, w) { if (len < 1.6) return ''; var o = '', k, x2 = x + Math.cos(ang) * len, y2 = y0 + Math.sin(ang) * len; o += 'M' + x.toFixed(1) + ' ' + y0.toFixed(1) + 'L' + x2.toFixed(1) + ' ' + y2.toFixed(1); for (k = 1; k < 5; k++) { var q = k / 5, bx = x + (x2 - x) * q, by = y0 + (y2 - y0) * q; o += fern(bx, by, ang - 0.95, len * 0.42 * (1 - q * 0.5), w) + fern(bx, by, ang + 0.95, len * 0.42 * (1 - q * 0.5), w); } return o; };
    s += '<g fill="none" stroke="#fff" stroke-width=".28" stroke-linecap="round" opacity=".62">' + [[0, y, -1.1, 26], [0, y, -0.5, 17], [100, y, -2.05, 26], [100, y, -2.65, 17], [0, p.top + 2, 0.9, 13], [100, p.top + 2, 2.25, 13]].map(function (f) { return '<path d="' + fern(f[0], f[1], f[2], f[3]) + '"/>'; }).join('') + '</g>';
    // the sill
    s += b.def + D.rect(0, y + 7, 100, T - y, b.url) + D.rect(0, y + 7, 100, 1.1, '#fff7ea') + D.rect(0, y + 13.6, 100, 0.7, 'rgba(90,60,30,.18)');
    for (i = 0; i < 26; i++) { j = p.rnd() * 6; var x0 = p.rnd() * 100, y1 = y + 16 + p.rnd() * (T - y - 18), z = 0.8 + p.rnd() * 1.3; s += D.poly([[x0, y1], [x0 + z, y1 + z * 0.4], [x0 + z * 0.3, y1 + z]], ['#ffffff', '#e6f0ff', '#ffe3ee', '#dff3e6'][i % 4], 'transform="rotate(' + (j * 60).toFixed(0) + ' ' + x0.toFixed(1) + ' ' + y1.toFixed(1) + ')"'); }
    return s;
  } });

  /* ---------------------------------------------------------------- shapes, y down, about 1 big, their middle at 0, 0 */
  var curve = function (p0, list) { var out = [p0], a = p0, i, k, t; for (i = 0; i < list.length; i++) { var q = list[i]; if (q.length === 2) { out.push(q); a = q; continue; } for (k = 1; k <= 9; k++) { t = k / 9; out.push([(1 - t) * (1 - t) * a[0] + 2 * t * (1 - t) * q[0] + t * t * q[2], (1 - t) * (1 - t) * a[1] + 2 * t * (1 - t) * q[1] + t * t * q[3]]); } a = [q[2], q[3]]; } return out; };
  var both = function (h) { return h.concat(h.slice().reverse().map(function (p) { return [-p[0], p[1]]; })); };
  var ngon = function (n, off) { var o = [], i, a; for (i = 0; i < n; i++) { a = (off || 0) - Math.PI / 2 + i * 2 * Math.PI / n; o.push([Math.cos(a), Math.sin(a)]); } return o; };
  var spot = function (x, y, rx, ry, c) { return { p: ngon(14).map(function (q) { return [x + q[0] * rx, y + q[1] * ry]; }), c: c }; }, two = function (x, y, rx, ry, c) { return [spot(x, y, rx, ry, c), spot(-x, y, rx, ry, c)]; };
  var THINGS = {
    heart: { c: '#ffd0dc', p: both(curve([0, -0.5], [[0.18, -1.0, 0.62, -0.92], [1.1, -0.8, 0.98, -0.2], [0.86, 0.34, 0, 0.92]])), d: two(0.45, -0.42, 0.13, 0.18, '#ff9db8').concat([spot(0, 0.12, 0.13, 0.16, '#ff9db8')]) },
    butterfly: { c: '#dccffb', p: both(curve([0, -0.42], [[0.16, -0.98, 0.72, -0.96], [1.16, -0.9, 1.0, -0.34], [0.86, 0.02, 0.5, 0.06], [0.98, 0.18, 0.84, 0.62], [0.6, 1.02, 0.26, 0.72], [0.1, 0.5, 0, 0.56]])), d: two(0.62, -0.5, 0.17, 0.2, '#a98af0').concat(two(0.5, 0.48, 0.13, 0.15, '#f7a8d0'), [spot(0, 0.02, 0.07, 0.46, '#6b4fb0')]) },
    leaf: { c: '#d2edb8', p: both(curve([0, -1], [[0.72, -0.5, 0.6, 0.12], [0.5, 0.52, 0.06, 0.66], [0.06, 1], [0, 1]])), d: [{ p: [[-0.025, -0.8], [0.025, -0.8], [0.03, 0.9], [-0.03, 0.9]], c: '#8cc46a' }].concat([-0.45, -0.1, 0.25].reduce(function (o, y) { [1, -1].forEach(function (m) { o.push({ p: [[0, y + 0.18], [m * 0.36, y - 0.1], [m * 0.36, y - 0.05], [0, y + 0.25]], c: '#8cc46a' }); }); return o; }, [])) },
    fish: { c: '#bfeae8', p: both(curve([0, -1], [[0.62, -0.62, 0.55, -0.1], [0.46, 0.34, 0.12, 0.52], [0.62, 1.0], [0, 0.84]])), d: two(0.24, -0.6, 0.07, 0.08, '#20505a').concat([-0.3, 0, 0.3].map(function (y) { return { p: both(curve([0, y + 0.1], [[0.25, y + 0.08, 0.36 - Math.max(0, y) * 0.5, y - 0.1], [0.36 - Math.max(0, y) * 0.5, y - 0.04], [0.25, y + 0.15, 0, y + 0.17]])), c: '#6cc3c4' }; })) },
    arrow: { c: '#ffe0ad', p: both([[0, -0.96], [0.72, -0.2], [0.28, -0.2], [0.28, 0.92], [0, 0.92]]), d: [{ p: [[-0.12, -0.36], [0.12, -0.36], [0.12, 0.74], [-0.12, 0.74]], c: '#f5b95a' }] },
    bell: { c: '#ffe9a6', p: both(curve([0, -1], [[0.14, -0.98, 0.14, -0.8], [0.6, -0.66, 0.6, -0.02], [0.62, 0.42, 0.86, 0.62], [0.2, 0.62], [0.2, 0.9, 0, 0.92]])), d: [{ p: [[-0.68, 0.36], [0.68, 0.36], [0.76, 0.5], [-0.76, 0.5]], c: '#efb93e' }, spot(0, -0.2, 0.16, 0.16, '#efb93e')] },
    moth: { c: '#e9ddc8', p: both(curve([0, -0.62], [[0.1, -0.86, 0.24, -0.98], [0.2, -0.7, 0.24, -0.5], [0.8, -0.72, 1.02, 0.02], [1.02, 0.5, 0.52, 0.62], [0.3, 0.5, 0.2, 0.3], [0.16, 0.8, 0, 0.92]])), d: two(0.62, 0.06, 0.17, 0.17, '#b08d63').concat([spot(0, 0.05, 0.09, 0.5, '#8a6a48')]) }
  };
  var box = function (x, y, w, h) { return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; };
  // things for the snip rounds. L: the fold, 0 level, 90 up and down. Every part: id, shape, partner ('' when the other side has none)
  var KITS = {
    F: { L: 0, c: '#ffe0ad', parts: [['stem', box(-0.56, -0.95, 0.4, 1.9), 1], ['top arm', box(-0.16, -0.95, 0.82, 0.4), 0], ['middle arm', box(-0.16, -0.2, 0.62, 0.4), 1]] },
    house: { L: 90, c: '#cfe3ff', parts: [['wall', box(-0.6, -0.1, 1.2, 0.95), 1], ['roof', [[-0.86, -0.1], [0, -0.78], [0.86, -0.1]], 1], ['chimney', box(0.34, -0.98, 0.26, 0.5), 0], ['step', box(-0.98, 0.45, 0.38, 0.4), 0]], d: [{ p: box(-0.15, 0.35, 0.3, 0.5), c: '#7aa6e6' }, { p: box(-0.46, 0.08, 0.24, 0.24), c: '#ffe27a' }, { p: box(0.22, 0.08, 0.24, 0.24), c: '#ffe27a' }] },
    boat: { L: 90, c: '#ffd9c2', parts: [['hull', [[-0.95, 0.3], [0.95, 0.3], [0.56, 0.86], [-0.56, 0.86]], 1], ['mast', box(-0.06, -0.95, 0.12, 1.25), 1], ['sail', [[0.06, -0.8], [0.74, 0.12], [0.06, 0.12]], 0], ['flag', [[-0.06, -0.95], [-0.52, -0.8], [-0.06, -0.62]], 0]], d: [spot(-0.36, 0.55, 0.09, 0.09, '#f08a5a'), spot(0.36, 0.55, 0.09, 0.09, '#f08a5a')] }
  };
  var FLAT = { square: ngon(4, Math.PI / 4), rect: [[-1, -0.58], [1, -0.58], [1, 0.58], [-1, 0.58]], tall: [[-0.56, -1], [0.56, -1], [0.56, 1], [-0.56, 1]], rhombus: [[0, -1], [0.62, 0], [0, 1], [-0.62, 0]], triangle: ngon(3).map(function (p) { return [p[0], p[1] + 0.08]; }), isosceles: [[0, -0.95], [0.62, 0.8], [-0.62, 0.8]], kite: [[0, -0.92], [0.7, -0.22], [0, 1], [-0.7, -0.22]],
    trapezoid: [[-0.46, -0.62], [0.46, -0.62], [0.96, 0.6], [-0.96, 0.6]], para: [[-0.45, -0.56], [1, -0.56], [0.45, 0.56], [-1, 0.56]], pentagon: ngon(5).map(function (p) { return [p[0], p[1] + 0.05]; }), hexagon: ngon(6, Math.PI / 6), arrowhead: [[0, -0.95], [0.86, 0.75], [0, 0.32], [-0.86, 0.75]] };
  var INK = ['#3f83e6', '#ea5b8d', '#f0a81c', '#33a869', '#8b61d8', '#e4553f'], TINT = ['#dbe9ff', '#ffdfea', '#fff0c4', '#dcf3df', '#e8defc', '#ffe0d6'];

  /* ---------------------------------------------------------------- folding: a line is [x, y, angle], a point is [x, y] */
  var turn = function (pts, deg, k) { var c = Math.cos(deg * RAD) * k, s = Math.sin(deg * RAD) * k; return pts.map(function (p) { return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; }); };
  var off = function (p, L) { return (p[1] - L[1]) * Math.cos(L[2]) - (p[0] - L[0]) * Math.sin(L[2]); };
  var bend = function (pts, L, k) { return pts.map(function (p) { var d = off(p, L) * 2 * k; return [p[0] + Math.sin(L[2]) * d, p[1] - Math.cos(L[2]) * d]; }); };
  var half = function (pts, L, m) { var out = [], n = pts.length, i, a, b, da, db, t; for (i = 0; i < n; i++) { a = pts[i]; b = pts[(i + 1) % n]; da = off(a, L) * m; db = off(b, L) * m; if (da >= 0) out.push(a); if ((da > 0 && db < 0) || (da < 0 && db > 0)) { t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } return out; };
  var through = function (a, b) { return [a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0])]; }, between = function (a, b) { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2]; };
  var hits = function (pts, L) { return bend(pts, L, 1).every(function (q) { return pts.some(function (p) { return Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) < 0.05; }); }); };
  var same = function (L, M) { return Math.abs(Math.sin(L[2] - M[2])) < 0.01 && Math.abs(off(L, M)) < 0.1; };
  var inside = function (p, pts) { var i, j, c = false; for (i = 0, j = pts.length - 1; i < pts.length; j = i++) if ((pts[i][1] > p[1]) !== (pts[j][1] > p[1]) && p[0] < (pts[j][0] - pts[i][0]) * (p[1] - pts[i][1]) / (pts[j][1] - pts[i][1]) + pts[i][0]) c = !c; return c; };
  var trace = function (pts) { return pts.length < 3 ? '' : 'M' + pts.map(function (p) { return p[0].toFixed(2) + ' ' + p[1].toFixed(2); }).join('L') + 'Z'; };
  // the lace: a few cuts near one fold, copied by every fold line, so the holes always have the symmetry the child found
  var CUTS = { dot: ngon(10), drop: both(curve([0, -1.15], [[0.75, -0.1, 0.62, 0.5], [0.45, 1.1, 0, 1.05]])), leaf: both(curve([0, -1.2], [[0.8, 0, 0, 1.2]])), heart: both(curve([0, 1.1], [[1.25, 0.1, 0.92, -0.62], [0.5, -1.25, 0, -0.55]])) };
  var lace = function (polys, lines) {
    var all = [], n = lines.length, step = n ? Math.PI / n : Math.PI, a0 = n ? Math.min.apply(null, lines.map(function (L) { return ((L[2] % Math.PI) + Math.PI) % Math.PI; })) : 0, i, isIn = function (q) { return polys.some(function (m) { return inside(q, m); }); };
    var reach = function (a) { var r = 1; while (r < 44 && isIn([Math.cos(a) * r, Math.sin(a) * r])) r += 0.4; return r; };
    var add = function (z) { if (all.length > 110 || z.p.some(function (q) { return !isIn([q[0] * 1.03, q[1] * 1.03]); }) || all.some(function (y) { return Math.hypot(y.x - z.x, y.y - z.y) < (y.r + z.r) * 0.86; })) return; all.push(z); };
    var put = function (kind, a, k, w) { var r0 = reach(a), r = r0 * k, h = Math.min(r0 * 0.15, 4.4) * (w || 1), b = kind === 'dot' ? h : h * 0.8, room = n > 1 ? r * Math.sin(step / 2) * 0.72 : 9; if (b > room) { if (kind === 'dot') h = room; b = room; } add({ x: Math.cos(a) * r, y: Math.sin(a) * r, r: kind === 'dot' ? h : (h + b) / 2, p: turn(CUTS[kind].map(function (q) { return [q[0] * b, q[1] * h]; }), a / RAD + 90, 1).map(function (q) { return [q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r]; }) }); };
    if (n > 1) { put('drop', a0, 0.36); put('heart', a0, 0.74, 1.05); put('leaf', a0 + step, 0.4, 0.9); put('drop', a0 + step, 0.74, 1.05); put('dot', a0, 0.55, 0.36); put('dot', a0 + step / 2, 0.86, 0.36); put('leaf', a0 + step / 2, 0.62, 1); if (n < 3) [0.2, 0.36, 0.64, 0.8].forEach(function (q) { put('dot', a0 + step * q, 0.86, 0.4); put('drop', a0 + step * q, 0.6, 0.8); }); }
    else { put('heart', a0 + (n ? 0 : 0.6), 0.52, 1.1); put('heart', a0 + Math.PI, 0.52, 1.1); put('dot', a0, 0.24, 0.5); put('dot', a0 + Math.PI, 0.24, 0.5); for (i = 0; i < 14; i++) put('dot', a0 + (i + 0.5) * Math.PI / 14, 0.86, 0.4); for (i = 0; i < 6; i++) put(i % 2 ? 'leaf' : 'drop', a0 + (i + 0.7) * Math.PI / 6.4, 0.6, 1); }
    for (i = 0; i < all.length; i++) (n ? lines : [null]).forEach(function (L) { var z = all[i], f = function (q) { return L ? bend([q], L, 1)[0] : [-q[0], -q[1]]; }, m = f([z.x, z.y]); add({ x: m[0], y: m[1], r: z.r, p: z.p.map(f) }); });
    return all.map(function (z) { return z.p; });
  };
  // one flat sheet, with its cuts
  var sheet = function (o, more) { var g = P.grad([P.light(o.c, 0.62), o.c]), s = g.def; return '<g ' + (more || '') + '>' + s + (o.holes && o.holes.length ? '<path d="' + o.polys.map(trace).join('') + '" fill="#fff3ad"/>' : '') + '<path fill-rule="evenodd" d="' + o.polys.map(trace).join('') + (o.holes || []).map(trace).join('') + '" fill="' + g.url + '" stroke="' + P.dark(o.c, 0.22) + '" stroke-width=".35" stroke-linejoin="round"/>' + (o.holes && o.holes.length ? '' : (o.deco || []).map(function (q) { return D.path(trace(q.p), q.c); }).join('')) + '</g>'; };
  // the sheet folded on L. m: which side moves. k: 0 flat to 1 folded over. judge: show what sticks out
  var folded = function (o, L, m, k, judge) {
    if (k <= 0.001) return sheet(o); uid += 1; var id = 'sf' + uid, cut = function (l, side) { return l.map(function (q) { return half(q, L, side); }).filter(function (q) { return q.length > 2; }); }, stay = cut(o.polys, -m), go = cut(o.polys, m).map(function (q) { return bend(q, L, k); }), h1 = cut(o.holes || [], -m), h2 = cut(o.holes || [], m).map(function (q) { return bend(q, L, k); }), g = P.grad([P.light(o.c, 0.62), o.c]), b = P.grad([P.light(o.back, 0.25), o.back]), hidden = !(o.holes && o.holes.length), d1 = stay.map(trace).join(''), d2 = go.map(trace).join('');
    var s = g.def + b.def + '<defs><clipPath id="' + id + '"><path d="' + d1 + '"/></clipPath><pattern id="' + id + 'p" width="2.4" height="2.4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="2.4" height="2.4" fill="#ff5a5f"/><rect width="1.1" height="2.4" fill="#ffc9c4"/></pattern></defs>';
    s += '<path fill-rule="evenodd" d="' + d1 + h1.map(trace).join('') + '" fill="' + g.url + '" stroke="' + P.dark(o.c, 0.22) + '" stroke-width=".35" stroke-linejoin="round"/>' + (hidden ? (o.deco || []).map(function (q) { return D.path(trace(half(q.p, L, -m)), q.c); }).join('') : '');
    var flap = '<path fill-rule="evenodd" d="' + d2 + h2.map(trace).join('') + '" ';
    s += '<g opacity=".28" transform="translate(' + (0.9 * k).toFixed(2) + ' ' + (1.5 * k).toFixed(2) + ')">' + flap + 'fill="#0b1c40"/></g>';
    if (judge === 'out' && k > 0.98) s += '<path d="' + d1 + '" fill="url(#' + id + 'p)" stroke="#c81e3a" stroke-width=".8" stroke-linejoin="round"/>';
    if (judge && k > 0.98) s += '<g class="' + (judge === 'out' ? 'k-shake' : '') + '">' + flap + 'fill="' + (judge === 'out' ? 'url(#' + id + 'p)' : b.url) + '" stroke="' + (judge === 'out' ? '#c81e3a' : '#ffd23f') + '" stroke-width="' + (judge === 'out' ? 0.8 : 1.3) + '" stroke-linejoin="round"/></g><g clip-path="url(#' + id + ')">' + flap + 'fill="' + b.url + '" stroke="#ffffff" stroke-width=".4"/></g>';
    else s += flap + 'fill="' + (k < 0.5 ? P.mix(o.c, k < 0.25 ? '#ffffff' : '#7f93b8', 0.35) : b.url) + '" stroke="' + (k < 0.5 ? P.dark(o.c, 0.2) : P.light(o.back, 0.45)) + '" stroke-width=".4" stroke-linejoin="round"/>';
    return s;
  };
  var bead = function (x, y, r, c, more) { return '<g ' + (more || '') + '>' + D.circ(x, y + 0.6, r, 'rgba(10,20,50,.3)') + D.circ(x, y, r, c) + D.circ(x - r * 0.3, y - r * 0.35, r * 0.32, '#ffffff', 'opacity=".85"') + '</g>'; };
  var strand = function (a, b, c, w) { return D.line(a[0], a[1] + 0.7, b[0], b[1] + 0.7, 'rgba(10,20,50,.25)', w) + D.line(a[0], a[1], b[0], b[1], c, w) + D.line(a[0], a[1], b[0], b[1], '#ffffff', w * 0.3, 'opacity=".6"'); };
  var NAMES = { rect: 'rectangle', tall: 'rectangle', para: 'slanted shape', arrowhead: 'arrowhead' };

  // one line at a time in a lesson: a line for every press, and the ones left over after the last press
  var pace = function (lines, steps) { var n = steps.reduce(function (a, q) { return a + (q.times || 1); }, 0), L = lines.length; return lines.map(function (l, q) { return typeof l === 'object' ? l : { at: q ? (n >= L ? Math.floor(q * n / L) : Math.min(n, q)) : 0, say: l }; }); };
  S.shell.add('snowflake', function (spec) {
    sky = SKIES[spec.sky] ? spec.sky : 'dusk';
    return K.build('snowflake', spec, {
      picks: ['❄', '🌸', '⭐', '🍀', '🦋', '🍓'], pickKey: 'papers', pickLabel: 'Fold with this paper', lines: ['Pick your paper!', 'Snip the paper 3 times!'], intro: 'Pick a paper. Then snip, snip, snip!',
      host: '🐧', hostLabel: 'The paper penguin', emoji: '❄️', done: 'Your window is full of lace!', last: 'Last paper. You can do it!', askSize: 4.6, cheerAt: [50, 32],
      read: function (o, name) {
        var kind = o.turn ? 'turn' : o.snip ? 'snip' : o.thread ? 'thread' : o.fold ? 'fold' : '', key = o[kind], tilt = o.tilt || 0, R = o.size || 28.5, r = { kind: kind, name: NAMES[key] || key, tilt: tilt, square: key === 'square', oblong: key === 'rect' || key === 'tall' }, i, j, L, seen = [], no = [];
        if (!kind || !(kind === 'turn' ? THINGS : kind === 'snip' ? KITS : FLAT)[key]) fail('snowflake', name + ' needs one of `turn`, `snip`, `thread`, `fold` with a shape this shell knows');
        if (kind === 'turn') {
          var T = THINGS[key]; r.c = T.c; r.polys = [turn(T.p, tilt, R)]; r.deco = T.d.map(function (q) { return { p: turn(q.p, tilt, R), c: q.c }; }); r.ans = ((90 + tilt) % 180 + 180) % 180 / 15; r.from = (o.from || 0) / 15; r.trap = o.trap / 15; r.lines = [[0, 0, r.ans * 15 * RAD]];
          if ([r.ans, r.from, r.trap].some(function (v) { return !(v >= 0 && v < 12 && v % 1 === 0); }) || r.ans === r.from || r.ans === r.trap || r.trap === r.from) fail('snowflake', name + ': tilt, `from` and `trap` go in steps of 15 from 0 to 165, and `from` and `trap` are not the answer');
        } else if (kind === 'snip') {
          var Q = KITS[key]; r.name = key === 'F' ? 'letter F' : key; r.c = Q.c; r.L = [0, 0, Q.L * RAD]; r.parts = Q.parts.map(function (q) { return { id: q[0], p: turn(q[1], 0, R), stay: !!q[2] }; }); r.deco = (Q.d || []).map(function (q) { return { p: turn(q.p, 0, R), c: q.c }; }); r.lines = [r.L]; r.trap = String(o.trap || '').split('|').filter(Boolean);
        } else {
          r.c = null; r.polys = [turn(FLAT[key], tilt, R)]; var V = r.polys[0], n = V.length; r.dots = []; for (i = 0; i < n; i++) { r.dots.push(V[i]); if (kind === 'thread') r.dots.push([(V[i][0] + V[(i + 1) % n][0]) / 2, (V[i][1] + V[(i + 1) % n][1]) / 2]); }
          r.lines = []; r.pairs = []; for (i = 0; i < r.dots.length; i++) for (j = i + 1; j < r.dots.length; j++) { L = kind === 'thread' ? through(r.dots[i], r.dots[j]) : between(r.dots[i], r.dots[j]); if (hits(V, L)) { if (!seen.some(function (M) { return same(L, M); })) { seen.push(L); r.lines.push(L); r.pairs.push([i, j]); } } else if (kind === 'fold' || (j === i + n && (n % 2 || i % 2 === 0))) no.push([i, j]); }
          var up = function (p, lv) { L = kind === 'thread' ? through(r.dots[p[0]], r.dots[p[1]]) : between(r.dots[p[0]], r.dots[p[1]]); return Math.abs(Math.cos(L[2])) < 0.02 || (lv && Math.abs(Math.sin(L[2])) < 0.02); }, tr = o.trap;
          r.trap = tr === 'diagonals' ? r.pairs.concat(no) : tr === 'upright' ? r.pairs.filter(function (p) { return up(p, true); }) : tr === 'vertical' ? r.pairs.filter(function (p) { return up(p); }) : tr === 'oneoff' ? [no[0]] : tr === 'one' ? r.pairs.slice(0, 1) : null;
          if (!r.trap || !r.trap.length || !r.trap[0] || (r.trap.length === r.pairs.length && !(tr === 'oneoff'))) fail('snowflake', name + ' needs a `trap` (diagonals, upright, vertical, oneoff, one) that differs from the answer');
        }
        r.lineOf = function (p) { return kind === 'thread' ? through(r.dots[p[0]], r.dots[p[1]]) : between(r.dots[p[0]], r.dots[p[1]]); };
        r.match = function (d, list) { var got = d.cr || [], want = list.map(r.lineOf); return got.length === want.length && want.every(function (L) { return got.some(function (p) { return same(r.lineOf(p), L); }); }); };
        return r;
      },
      data: function (G) { var r = G.r; return r.kind === 'turn' ? { i: r.from } : r.kind === 'snip' ? { cut: [] } : { cr: [], none: false }; },
      say: function (G) { return { turn: 'Turn the thread to a fold that matches!', snip: 'Tap the part that has no partner!', thread: 'Pull a thread from pin to pin on every matching fold!', fold: 'Drag a corner onto another corner to fold!' }[G.r.kind]; },
      ask: function (G) { var r = G.r; return r.kind === 'turn' ? 'Fold the ' + r.name + ' so both sides match!' : r.kind === 'snip' ? 'Snip the ' + r.name + ' so both sides match!' : r.kind === 'thread' ? 'Find every line of symmetry!' : 'Find every fold that matches!'; },
      action: function (G) { return G.r.kind === 'thread' ? 'Test them!' : G.r.kind === 'fold' ? 'Snip it!' : 'Fold it!'; },
      win: function (G) { var r = G.r, n = r.lines.length; return r.kind === 'turn' ? 'Both sides match! The fold is a line of symmetry.' : r.kind === 'snip' ? 'Now both sides match! It had no matching fold before.' : n === 0 ? 'Right! No fold of this shape matches.' : n === 1 ? 'This ' + r.name + ' has just 1 line of symmetry.' : 'This ' + r.name + ' has ' + n + ' lines of symmetry!'; },
      why: function (G) { var r = G.r, t = G.o.trap; return r.kind === 'turn' ? 'That fold is in the middle, but a corner sticks out.' : r.kind === 'snip' ? 'Fold it in your mind. What has no partner?' : t === 'diagonals' ? 'Corner to corner looks right, but the sides do not land together.' : t === 'oneoff' ? 'That fold leaves a corner sticking out.' : t === 'upright' ? 'Those match. Is there a slanted fold too?' : 'Good fold! It is not the only one. Look for more.'; },
      // the words of "Watch one first!": what to do, and what the parts are
      how: function (G) {
        var r = G.r, n = r.lines.length;
        return pace(r.kind === 'turn' ? ['This is your paper. The gold thread is the fold.', 'Turn the thread until both sides are twins.', 'Then fold it and see!'] : r.kind === 'snip' ? ['This paper has a part with no partner.', 'Tap that part to snip it off.'] : r.kind === 'thread' ? (n ? ['The dots are pins. A thread is a fold.', 'Pull it from pin to pin, where both sides match.', 'Find them all. Then test them!'] : ['The dots are pins. A thread is a fold.', 'If no fold matches, tap No line works.']) : ['Take a corner. Drop it on another corner.', 'The paper folds. Do both sides match?', 'Find all the folds that match.'], this.steps(G, false));
      },
      // the words of "Let's do one together"
      lesson: function (G) { return pace(this.words(G), this.steps(G, false)); },
      words: function (G) {
        var r = G.r, n = r.lines.length, out;
        if (r.kind === 'turn') return ['The gold thread is where the paper will fold.', 'Turn it until both sides look like twins.', 'Now every part has a partner. That is a line of symmetry!'];
        if (r.kind === 'snip') { out = r.parts.filter(function (q) { return !q.stay; }).map(function (q) { return q.id; }); return ['The gold thread is the fold.', 'Look for the ' + out.join(' and the ') + '. No partner on the other side!', 'Snip. Now both sides are twins.']; }
        if (r.kind === 'thread') return !n ? ['Fold it corner to corner. A piece sticks out.', 'Fold it side to side. A piece sticks out again!', 'So this shape has no line of symmetry.'] : r.square ? ['Middle to middle matches. That is 2 lines.', 'All sides are the same, so corner to corner matches too.', '2 and 2 more. A square has 4 lines!'] : r.oblong ? ['Side to side matches. Top to bottom matches.', 'Corner to corner does not. A long side meets a short side.', 'So just 2 lines.'] : ['Each thread is a fold. Both sides must be twins.', n === 1 ? 'Only one fold makes twins here.' : 'Turn the shape in your mind. Look for the next twin fold.', n + (n === 1 ? ' line of symmetry.' : ' lines of symmetry!')];
        return ['Put a corner on its partner. The paper folds.', 'Nothing sticks out, so the crease is a line of symmetry.', n === 1 ? 'No other fold makes twins. Just 1 line!' : 'Slanted folds count too. ' + n + ' folds in all!'];
      },
      steps: function (G, slip) {
        var r = G.r; if (r.kind === 'turn') { var k = ((slip ? r.trap : r.ans) - r.from + 12) % 12; return k <= 6 ? [{ tap: 'more', times: k }] : [{ tap: 'less', times: 12 - k }]; }
        if (r.kind === 'snip') { var l = slip ? r.trap : r.parts.filter(function (q) { return !q.stay; }).map(function (q) { return q.id; }); return l.length ? l.map(function (id) { return { tap: 'p-' + id.split(' ')[0] }; }) : [{ tap: 'p-' + r.parts[1].id.split(' ')[0], times: 2 }]; }
        var out = []; (slip ? r.trap : r.pairs).forEach(function (p) { out.push({ tap: 'c' + p[0] }, { tap: 'c' + p[1] }); }); return out.length ? out : [{ tap: 'none' }];
      },
      check: function (r, d) { return r.kind === 'turn' ? d.i === r.ans : r.kind === 'snip' ? r.parts.every(function (q) { return q.stay === (d.cut.indexOf(q.id) < 0); }) : r.pairs.length ? !d.none && r.match(d, r.pairs) : d.none && !d.cr.length; },
      trap: function (r, d) { return r.kind === 'turn' ? d.i === r.trap : r.kind === 'snip' ? d.moved && d.cut.length === r.trap.length && r.trap.every(function (q) { return d.cut.indexOf(q) >= 0; }) : !d.none && r.match(d, r.trap); },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, cx = 50, cy = 62.5, V = K.view(X, 0, 24, 100, 100, 3, true), snips = 0, run = 0, k = 0, L = null, m = 1, judge = '', open = false, holes = null, end = 1, sel = null, hold = null, beat = 0, badge = '', kind = r.kind, busy = false;
        // a tap on nothing shows a small empty ring, and does nothing
        var puff = null, air = function (x, y) { puff = [x, y]; sound('tick'); paint(); X.sk.after(380, function () { puff = null; paint(); }); }, ringAt = function () { return puff ? D.circ(puff[0], puff[1], 3.200, 'none', 'stroke="#ffffff" stroke-width=".8" stroke-dasharray="1.600 1.200" opacity=".9"') : ''; };
        var tint = function () { return TINT[X.memo.kind]; }, ink = function () { return INK[X.memo.kind]; };
        var paper = function () { var polys = kind === 'snip' ? r.parts.filter(function (q) { return d.cut.indexOf(q.id) < 0; }).map(function (q) { return q.p; }) : r.polys; return { polys: polys, deco: r.deco || [{ p: turn(r.polys[0], 0, 0.9), c: P.mix(tint(), ink(), 0.28) }, { p: turn(r.polys[0], 0, 0.865), c: P.light(tint(), 0.35) }], c: r.c || tint(), back: ink(), holes: open ? holes : null }; };
        var good = function (M) { return kind === 'turn' ? d.i === r.ans : kind === 'snip' ? r.parts.every(function (q) { return q.stay === (d.cut.indexOf(q.id) < 0); }) : hits(r.polys[0], M); };
        // fold the paper on M: over (ms), stay, and back
        var run1 = function (from, to, ms, then) { var mine = run += 1, n = fx.calm ? 1 : Math.max(1, Math.round(ms / 34)), i = 0, go = function () { if (mine !== run) return; i += 1; var q = i / n; k = from + (to - from) * (1 - Math.cos(q * Math.PI)) / 2; paint(); if (i < n) X.sk.after(34, go); else if (then) X.sk.after(20, function () { if (mine === run) then(); }); }; go(); };
        var flat = function () { run += 1; k = 0; judge = ''; busy = false; };
        var side = function (M) { return Math.abs(Math.cos(M[2])) < 0.1 ? 1 : off([0, 20], M) > 0 ? -1 : 1; };   // the top folds down, the right folds to the left
        var test = function (M, stay) { L = M; m = side(M); judge = ''; busy = true; run1(0, 1, 420, function () { judge = good(M) ? 'yes' : 'out'; if (judge === 'out') sound('no'); else sound('ding'); paint(); run1(1, 1, stay || 900, function () { judge = ''; run1(1, 0, 360, function () { busy = false; X.draw(); }); }); }); };
        var guide = function () { return X.teach >= 2 || X.help; };
        var lineNow = function () { return [0, 0, d.i * 15 * RAD]; }, tip = function () { var a = d.i * 15 * RAD; return [cx + end * Math.cos(a) * 35, cy + end * Math.sin(a) * 35]; };

        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 60, h: 56, x: 50, y: 64, label: 'The folded paper', hand: [60, 74], onTap: function (n) { snips = n; sound('chop'); fx.boom(st, 'petal', 50, 62, { n: 10 + n * 5, colors: ['#ffffff', tint(), ink()] }); if (n >= 3) fx.boom(st, 'star', 50, 62, { n: 20 }); } });
        // ---- turn
        if (kind === 'turn') {
          var by = function (v) { return function () { flat(); if (d.i + v < 0 || d.i + v > 11) end = -end; d.i = (d.i + v + 12) % 12; d.moved = true; sound('tick'); }; };
          X.key('less', '◀ Turn', 27, 40, false, 'Turn the thread to the left', by(-1), 4.8, 107); X.key('more', 'Turn ▶', 73, 40, false, 'Turn the thread to the right', by(1), 4.8, 107);
          K.touch(st, { x: 10, y: 27, w: 80, h: 71, z: 8, dir: 'turn', on: function () { return X.started() && !X.won(); }, at: tip, value: function () { return d.i + (end > 0 ? 0 : 12); }, want: function (px, py) { return (Math.round(Math.atan2(py - cy, px - cx) / RAD / 15) + 24) % 24; }, set: function (v) { flat(); d.i = v % 12; end = v < 12 ? 1 : -1; d.moved = true; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
        }
        // ---- snip
        if (kind === 'snip') r.parts.forEach(function (q) {
          var xs = q.p.map(function (p) { return p[0]; }), ys = q.p.map(function (p) { return p[1]; }), x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys), mx = q.id === 'stem' ? x0 + 5 : (x0 + x1) / 2, my = q.id === 'stem' ? 14 : (y0 + y1) / 2;
          K.hot(X, 'p-' + q.id.split(' ')[0], cx + mx, cy + my, q.id === 'wall' ? 14 : x1 - x0, q.id === 'stem' ? 18 : y1 - y0, 'The ' + q.id, function () { flat(); var at = d.cut.indexOf(q.id); if (at < 0) { d.cut = d.cut.concat([q.id]); sound('chop'); fx.boom(st, 'petal', cx + mx, cy + my, { n: 12, colors: ['#ffffff', r.c] }); } else { d.cut = d.cut.filter(function (z) { return z !== q.id; }); sound('pop'); } d.moved = true; }, q.stay ? 10 : 11);
        });
        // ---- thread and fold: pull from one pin or corner to another
        if (kind === 'thread' || kind === 'fold') {
          var lay = function (i, j) { flat(); sel = null; if (i === j) return; var M = r.lineOf([i, j]); d.moved = true; if (kind === 'thread') d.none = false; if (d.cr.some(function (p) { return same(r.lineOf(p), M); })) { sound('tick'); badge = 'You have that one!'; X.later(1300, function () { badge = ''; }); return; } if (d.cr.length >= 9) { sound('no'); return; } d.cr = d.cr.concat([[i, j]]); sound('pop'); if (kind === 'fold') { L = M; m = off(r.dots[i], M) > 0 ? 1 : -1; if (guide() || X.teach) { judge = good(M) ? 'yes' : 'out'; sound(judge === 'yes' ? 'ding' : 'no'); X.say(judge === 'yes' ? 'Both sides match!' : 'Oh! The striped part has no partner.'); } busy = true; run1(1, 1, guide() || X.teach ? 700 : 260, function () { judge = ''; run1(1, 0, 340, function () { busy = false; X.draw(); }); }); } else if (guide()) test(M, 700); };
          r.dots.forEach(function (p, i) { K.hot(X, 'c' + i, cx + p[0], cy + p[1], 10, 10, kind === 'thread' ? 'Pin ' + (i + 1) : 'Corner ' + (i + 1), function () { if (sel == null) { flat(); sel = i; sound('tick'); } else if (sel === i) sel = null; else lay(sel, i); }); });
          X.key('undo', '↩ Undo', kind === 'thread' ? 20 : 27, kind === 'thread' ? 28 : 34, false, 'Take the last line back', function () { flat(); sel = null; if (d.none) { d.none = false; d.moved = false; sound('tick'); return; } if (!d.cr.length) { sound('no'); return; } d.cr = d.cr.slice(0, -1); d.moved = d.cr.length > 0; sound('tick'); }, 4.6, 107);
          if (kind === 'thread') X.key('none', 'No line works', 58, 42, false, 'This shape has no line of symmetry', function () { flat(); sel = null; d.none = !d.none; if (d.none) d.cr = []; d.moved = d.none; sound('pop'); }, 4.4, 107);
          var near = function (x, y, far) { var b = -1, best = far, i; for (i = 0; i < r.dots.length; i++) { var q = Math.hypot(r.dots[i][0] + cx - x, r.dots[i][1] + cy - y); if (q < best) { best = q; b = i; } } return b; };
          var el = K.touch(st, { x: 12, y: 27, w: 76, h: 72, z: 12, on: function () { return X.started() && !X.won(); }, relative: true, value: function () { return 0; }, set: function () {},
            start: function (p) { var i = near(p[0], p[1], 9); if (i < 0) { hold = null; air(p[0], p[1]); return; } flat(); hold = { i: i, px: p[0], py: p[1], x: p[0], y: p[1], far: false, on: -1 }; },
            want: function (x, y) { var h = hold; if (!h) return 0; if (!h.far && Math.hypot(x - h.px, y - h.py) > 3.5) { h.far = true; if (sel !== null) sel = null; } var o = r.dots[h.i], fx0 = kind === 'fold' ? cx + o[0] + x - h.px : x, fy0 = kind === 'fold' ? cy + o[1] + y - h.py : y, j = h.far ? near(fx0, fy0, 7) : -1; if (j === h.i) j = -1; if (j !== h.on && j >= 0) sound('tick'); h.on = j; h.x = j >= 0 ? cx + r.dots[j][0] : fx0; h.y = j >= 0 ? cy + r.dots[j][1] : fy0; X.hand.hide(); paint(); return 0; } });
          if (el) ['pointerup', 'pointercancel'].forEach(function (ev) { el.addEventListener(ev, function () { var h = hold; hold = null; if (!h || X.won() || !X.started()) return; if (!h.far) { var sp = st.sprites['c' + h.i]; if (sp) sp.el.click(); return; } X.wave += 1; X.say(X.askFor()); if (h.on >= 0) lay(h.i, h.on); else sound('tick'); X.draw(); st.changed(); }); });
          X.sk.every(950, function () { beat = 1 - beat; if (X.started() && !X.won() && !hold && !busy && (guide() || X.teach) && !X.solo) X.draw(); });
        }
        var paint = function () {
          var s = '', i, won = X.won(), hung = X.memo.hung || {}, q;
          // the lace that hangs in the window so far
          [[8.4, 41], [91.6, 41], [8.4, 63], [91.6, 63], [8.4, 85]].forEach(function (p, j) { if (!hung[j] || j === X.index) return; s += D.line(p[0], 24, p[0], p[1] - 6, '#ffffff', 0.3, 'opacity=".8"') + '<g class="k-bob" style="animation-delay:-' + j * 0.7 + 's">' + P.glow(p[0], p[1], 10, '#fff3c4', 0.5) + P.at(p[0], p[1], 0.25, hung[j]) + '</g>'; });
          if (X.step() < 2) { // the warm-up: a folded wedge that opens as a snowflake
            if (X.step() === 1 || snips) { var o = { polys: [ngon(12).map(function (p, j) { var z = j % 2 ? 19 : 25; return [p[0] * z, p[1] * z]; })], c: tint(), back: ink() }, w; if (snips >= 3) { o.holes = holes = lace(o.polys, [0, 1, 2, 3, 4, 5].map(function (j) { return [0, 0, j * 30 * RAD]; })); s += P.glow(50, 62, 38, '#fff3c4', 0.8) + P.at(50, 62, 1, sheet(o, 'class="k-pop"')); } else { w = [[0, 20], [-13, -20], [0, -25], [13, -20]]; s += P.glow(50, 62, 34, '#fff3c4', 0.5) + P.at(50, 62, 1, sheet({ polys: [w], c: tint(), holes: [[[0, -12], [3, -8], [0, -4], [-3, -8]]].slice(0, snips).concat(snips > 1 ? [[[-6, 2], [-1, 5], [-4, 9]]] : []) }, 'class="k-bob"') + D.line(0, 20, 0, -25, ink(), 0.4, 'stroke-dasharray="1.6 1.4"')) + P.at(72, 52 + (snips % 2) * 4, 1, D.pic('✂', 0, 0, 15)); } }
            V.set(s); return;
          }
          var o1 = paper(), c = ink(), g = guide(), body = '', top = '', M;
          s += P.glow(cx, cy, 42, won ? '#ffe9a8' : '#ffffff', won ? 0.95 : 0.35);
          if (kind === 'turn' && !hold && k === 0 && !won) { M = lineNow(); L = M; }
          if (hold && hold.far && kind === 'fold') { var a = r.dots[hold.i], b = [hold.x - cx, hold.y - cy]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 1) { M = between(a, b); q = off(a, M) > 0 ? 1 : -1; body = folded(o1, M, q, 1, hold.on >= 0 && (g || X.teach) ? (good(M) ? 'yes' : 'out') : ''); } }
          if (!body) body = k > 0 && L ? folded(o1, L, m, k, judge) : sheet(o1);
          if (kind === 'snip') { // cut parts hang loose under dashed lines
            if (!won) d.cut.forEach(function (id) { var z = r.parts.filter(function (y) { return y.id === id; })[0]; top += D.path(trace(z.p), 'rgba(255,255,255,.12)', 'stroke="#ffffff" stroke-width=".7" stroke-dasharray="1.8 1.6"') + D.pic('✂', (z.p[0][0] + z.p[2][0]) / 2, (z.p[0][1] + z.p[2][1]) / 2, 8); });
            if (g && !won && k === 0) r.parts.forEach(function (z) { if (!z.stay && d.cut.indexOf(z.id) < 0) top += D.path(trace(bend(z.p, r.L, 1)), 'rgba(255,90,95,.16)', 'class="k-glow" stroke="#ff5a5f" stroke-width=".8" stroke-dasharray="2 1.6"'); });
            q = r.L[2] ? [[0, -35], [0, 35]] : [[-35, 0], [35, 0]]; if (k === 0) top += strand(q[0], q[1], '#ffd23f', 1.1) + (won ? '' : D.pic('✂', 33, r.L[2] ? 22 : 17, 11, 'class="k-bob"'));
          }
          if (kind === 'turn' && !won) { var u = [Math.cos(M ? M[2] : L[2]) * 35, Math.sin(M ? M[2] : L[2]) * 35];
            if (g && k === 0) { var ok = d.i === r.ans, mm = side(L), gh = r.polys.map(function (z) { return bend(half(z, L, mm), L, 1); }); top += D.path(gh.map(trace).join(''), ok ? 'rgba(255,210,63,.22)' : 'rgba(255,90,95,.14)', 'stroke="' + (ok ? '#f0a81c' : '#ff5a5f') + '" stroke-width="' + (ok ? 1.4 : 0.9) + '" stroke-dasharray="' + (ok ? 'none' : '2 1.5') + '"'); }
            top += strand([-u[0], -u[1]], u, '#ffd23f', 1.2) + bead(-u[0], -u[1], 3, '#ffd23f') + bead(u[0], u[1], 3, '#ffd23f'); }
          if (kind === 'thread' || kind === 'fold') {
            d.cr.forEach(function (p) { var z = r.lineOf(p), fine = hits(r.polys[0], z), col = won || (g && fine) ? '#ffd23f' : (g || judge) && !fine ? '#ff5a5f' : kind === 'thread' ? '#e8f1ff' : '#ffffff', v = [Math.cos(z[2]) * 30, Math.sin(z[2]) * 30], c0 = kind === 'thread' ? null : z; if (kind === 'thread') top += strand(r.dots[p[0]], r.dots[p[1]], col === '#e8f1ff' ? '#9fb6e0' : col, won ? 0.6 : 1.3); else if (k === 0 && !(hold && hold.far)) { // a crease runs from edge to edge
              var e = [], poly = r.polys[0], n = poly.length, t0; for (i = 0; i < n; i++) { var A = off(poly[i], c0), B = off(poly[(i + 1) % n], c0); if (A * B <= 0 && Math.abs(A - B) > 1e-6) { t0 = A / (A - B); e.push([poly[i][0] + (poly[(i + 1) % n][0] - poly[i][0]) * t0, poly[i][1] + (poly[(i + 1) % n][1] - poly[i][1]) * t0]); } } if (e.length > 1) { e.sort(function (x, y) { return (x[0] - y[0]) * v[0] + (x[1] - y[1]) * v[1]; }); top += D.line(e[0][0], e[0][1], e[e.length - 1][0], e[e.length - 1][1], won ? '#ffffff' : P.dark(o1.c, 0.35), won ? 0.7 : 1.1) + D.line(e[0][0], e[0][1], e[e.length - 1][0], e[e.length - 1][1], won ? '#f0a81c' : col, won ? 0.35 : 0.8, won ? '' : 'stroke-dasharray="2.4 1.4"'); } } });
            if (hold && hold.far && kind === 'thread') top += strand(r.dots[hold.i], [hold.x - cx, hold.y - cy], hold.on >= 0 ? '#ffd23f' : '#9fb6e0', 1.3);
            if (!won) r.dots.forEach(function (p, j) { var on = sel === j || (hold && (hold.i === j || hold.on === j)); if (kind === 'fold' && hold && hold.far && hold.i === j) p = [hold.x - cx, hold.y - cy]; if (kind === 'fold' && k > 0) return; top += (on ? D.circ(p[0], p[1], 5.4, '#ffd23f', 'opacity=".45"') : '') + bead(p[0], p[1], kind === 'thread' ? 2.5 : 3.1, on ? '#ffd23f' : c, on ? '' : ''); });
            if (d.none) top += P.at(0, 0, 1, P.ribbon(0, -2, 34, 'No line', c, 5));
            var n1 = d.cr.length, tx = kind === 'thread' ? 90 : 72, word = kind === 'thread' ? '' : n1 === 1 ? ' fold' : ' folds'; if (!(won && open)) s += P.at(tx, 107, 1, D.rect(kind === 'thread' ? -6.6 : -17, -6, kind === 'thread' ? 13.2 : 34, 12, '#ffffff', 3, 'opacity=".94"') + (kind === 'thread' ? K.txt(0, 0.7, n1, 6, c) + K.txt(0, 4.500, n1 === 1 ? 'line' : 'lines', 3.300, c) : K.txt(0, 2.2, n1 + word, 6, c))); if (badge) s += P.at(50, 97, 1, D.rect(-24, -4, 48, 7.4, '#ffffff', 3.4) + K.txt(0, 1.3, badge, 4, c));
          }
          // name what was found
          if (won && open && r.lines.length) { var nl = r.lines.length; if (kind === 'turn') top += D.line(-35 * Math.cos(r.lines[0][2]), -35 * Math.sin(r.lines[0][2]), 35 * Math.cos(r.lines[0][2]), 35 * Math.sin(r.lines[0][2]), '#ffd23f', 0.9, 'stroke-dasharray="2.4 1.800"'); top += P.ribbon(0, 41, nl > 1 ? 66 : 60, nl > 1 ? nl + ' lines of symmetry' : kind === 'thread' || kind === 'fold' ? '1 line of symmetry' : 'line of symmetry', c, 5.600); }
          if (won && open) ['less', 'more', 'undo', 'none'].forEach(function (id) { var key = st.sprites[id]; if (key) key.hide(); });
          V.set(s + P.at(cx, cy, 1, body + top) + ringAt());
        };
        return {
          draw: paint,
          point: function () {
            if (busy || hold || !(guide() || X.teach)) return null;
            if (kind === 'turn') return d.i === r.ans || (X.teach < 2 && !X.help && d.moved) ? null : [((r.ans - d.i + 12) % 12) <= 6 ? 76 : 30, 113];
            if (kind === 'snip') { var z = r.parts.filter(function (q) { return !q.stay && d.cut.indexOf(q.id) < 0; })[0]; return z && guide() ? [cx + (z.p[0][0] + z.p[2][0]) / 2 + 2, cy + (z.p[0][1] + z.p[2][1]) / 2 + 5] : null; }
            if (!guide() && d.moved) return null; if (!r.pairs.length) return guide() && !d.none ? [60, 113] : null;
            var next = r.pairs.filter(function (p) { return !d.cr.some(function (y) { return same(r.lineOf(y), r.lineOf(p)); }); })[0], bad = d.cr.some(function (p) { return !hits(r.polys[0], r.lineOf(p)); }); if (bad) return [22, 113]; if (!next) return null;
            var e = r.dots[sel != null ? next[1] : next[beat]]; return [cx + e[0] + 2, cy + e[1] + 5];
          },
          miss: function () {
            var M = kind === 'turn' ? lineNow() : kind === 'snip' ? r.L : null, bad; sel = null;
            if (kind === 'thread' || kind === 'fold') { bad = d.cr.filter(function (p) { return !hits(r.polys[0], r.lineOf(p)); })[0]; if (d.none) { X.say('Hmm! One fold does match. Look for it.'); d.none = false; flat(); return; } if (!bad) { X.say('Good folds! There is another one hiding.'); flat(); fx.boom(st, 'ring', cx, cy, { colors: ['#ffd23f'], size: 1.6 }); return; } M = r.lineOf(bad); }
            X.say('Oops! The striped part has no partner.'); test(M, 2600); X.later(5200, function () { X.say(X.askFor()); });
          },
          win: function () {
            var c = ink(), M = r.lines[0]; sel = null; hold = null; badge = ''; judge = ''; busy = true; holes = lace(paper().polys, r.lines);
            var hang = function () { X.memo.hung = X.memo.hung || {}; open = true; X.memo.hung[X.index] = sheet(paper()); paint(); }, party = function () { fx.boom(st, 'star', cx, cy, { n: 26, colors: ['#ffffff', '#ffe9a8', c] }); fx.boom(st, 'ring', cx, cy, { colors: ['#ffffff'], size: 2 }); sound('ding'); if (X.index === X.total - 1) fx.finale(X, ['#ffffff', '#bfe3ff', '#ffe08a', c]); };
            var snip = function () { sound('chop'); fx.boom(st, 'petal', cx, cy, { n: 26, colors: ['#ffffff', r.c || tint(), c] }); };
            if (!M) { snip(); hang(); run1(0, 0, 200, party); } else { L = M; m = side(M); run1(0, 1, 520, function () { judge = 'yes'; paint(); snip(); X.sk.after(420, function () { judge = ''; hang(); run1(1, 0, 620, party); }); }); }
            X.say(['Snip, snip. Lace!', 'So pretty in the window!', 'Look at all the light!', 'One more for the window!', 'The whole window glows!'][Math.min(4, X.index)]);
          }
        };
      }
    });
  });
})();
