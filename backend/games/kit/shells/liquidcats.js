/* Sidekick game shell: liquidcats. Cats Are Liquid: a milk bar where cats are kept in glasses, because cats are liquid. It sits on core.js, look.js, pieces.js.
   One square of box holds one square of cat, so the area of a box is the amount of cat that fills it.
     kind: 'pull', rows: 4, cols: 6       a box, 4 squares one way and 6 the other. Pull Puddle out over the rug (ten squares in a row) until he is long enough,
                                          then he pours himself in, row by row. trap: 20, the way AROUND: he hugs the box from outside and a mouse sunbathes in it
     kind: 'box', cat: 30, cols: 6        the cat is 30 long and lies there already. Pull the front wall of the box until he just fits (5 rows).
                                          trap: the box with 30 AROUND it (9 rows). cat / cols and cat / 2 - cols are whole, 2 to 9, and not the same
     kind: 'wall', w: 6, h: 5, bite: [2, 3], at: 'tr'     an L: a box 6 wide and 5 high, and a dog sleeps in a bitten corner 2 wide and 3 high (at: tl, tr, bl, br).
                                          Slide the cardboard wall in to make two rooms, then pull the cats up in their glasses. trap: 30, the whole box, and the dog wears a cat
     kind: 'bite', w: 8, h: 4, bite: [3, 2], at: 'br'     the same with no wall: the dog takes his corner off the whole box, one big tub of cat. trap: 32
   Round keys: kind and the ones above, grid (true or false: are the squares drawn before the first miss); teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), toys (six emoji), time ('day' | 'night'), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#4a2b3f', TIME = 'day';
  // coat, stripes, belly
  var COAT = [['#ff9d45', '#e0711c', '#ffe3c2'], ['#8d9cc0', '#64739b', '#e6ebf7'], ['#f0c489', '#c98f4e', '#fff4e0'], ['#5b5470', '#3b3550', '#cfc8e4'], ['#f29ab5', '#d46a8d', '#ffe4ec']];
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, f2 = function (v) { return Math.round(v * 100) / 100; };
  var tween = function (X, ms, fn, then) { var t0 = 0; if (fx.calm) { fn(1); if (then) then(); return; } var go = function (t) { if (!X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(go); else if (then) then(); }; window.requestAnimationFrame(go); };

  // ---- cats. A head around (x, y), r is half its width. mood: calm, yay, wow, sleep
  var head = function (x, y, r, c, mood, more) {
    var k = r / 5, C = COAT[c], eye = function (e) { return mood === 'sleep' || mood === 'yay' ? D.path('M' + (e - 1.200) + ' ' + (mood === 'yay' ? 0.300 : -0.300) + 'q1.200 ' + (mood === 'yay' ? -1.900 : 1.400) + ' 2.400 0', 'none', 'stroke="' + INK + '" stroke-width=".7"') : D.oval(e, -0.200, mood === 'wow' ? 1.500 : 1.150, mood === 'wow' ? 1.700 : 1.350, '#ffffff') + D.oval(e, -0.100, mood === 'wow' ? 0.500 : 0.650, mood === 'wow' ? 0.700 : 1.050, INK); };
    return (more ? '<g ' + more + '>' : '') + P.at(x, y, k, D.path('M-4.600 -1.500l-.300 -4.800 3.700 2.200zM4.600 -1.500l.300 -4.800 -3.700 2.200z', C[0], 'stroke="' + C[1] + '" stroke-width=".5"') + D.path('M-4 -3l-.100 -1.800 1.500 1zM4 -3l.100 -1.800 -1.500 1z', '#ffb3c4')
      + D.oval(0, 0, 5.100, 4.200, C[0], 'stroke="' + C[1] + '" stroke-width=".5"') + D.path('M-1.200 -4l.300 1.500M0 -4.100v1.700M1.200 -4l-.300 1.500', 'none', 'stroke="' + C[1] + '" stroke-width=".7"') + D.oval(0, 1.700, 2.500, 1.700, C[2])
      + eye(-2.300) + eye(2.300) + D.path('M-.700 .700h1.400l-.700 .800z', '#e8607f') + (mood === 'wow' ? D.oval(0, 2.700, 0.700, 0.900, '#8a2f4a') : D.path('M-1.300 1.900q.650 .900 1.300 0 .650 .900 1.300 0', 'none', 'stroke="' + INK + '" stroke-width=".45"')) + D.path('M-3.400 1.400l-2.600 -.300M-3.400 2.200l-2.500 .500M3.400 1.400l2.600 -.300M3.400 2.200l2.500 .500', 'none', 'stroke="' + INK + '" stroke-width=".28"')) + (more ? '</g>' : '');
  };
  // a long cat along a row of points, one point for each square. w: how thick. The head sits on the last point
  var long = function (pts, w, c, mood, o) {
    o = o || {}; var C = COAT[c], n = pts.length, s = '', i, d = '', st = '', a, b, q; if (!n) return '';
    d = 'M' + pts.map(function (p, j) { var u = pts[j - 1], v = pts[j - 2], flat = v ? Math.abs(v[1] - u[1]) < 0.100 : true, turn = u && Math.abs(u[0] - p[0]) > 0.100 && Math.abs(u[1] - p[1]) > 0.100; return (turn ? f2(flat ? p[0] : u[0]) + ' ' + f2(flat ? u[1] : p[1]) + 'L' : '') + f2(p[0]) + ' ' + f2(p[1]); }).join('L') + (n === 1 ? 'h.01' : ''); if (n > 1) d = d.replace(/^M[^L ]+ [^L ]+/, function () { return 'M' + f2(pts[0][0] - (pts[1][0] - pts[0][0]) * 0.250) + ' ' + f2(pts[0][1] - (pts[1][1] - pts[0][1]) * 0.250); });
    if (o.tail !== false) { a = pts[0]; b = pts[1] || [a[0] + 1, a[1]]; q = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; var ux = (a[0] - b[0]) / q, uy = (a[1] - b[1]) / q; s += D.path('M' + f2(a[0]) + ' ' + f2(a[1]) + 'q' + f2(ux * w * 0.900) + ' ' + f2(uy * w * 0.900) + ' ' + f2(ux * w * 0.900 - uy * w * 0.700) + ' ' + f2(uy * w * 0.900 - Math.abs(ux) * w * 0.700), 'none', 'stroke="' + C[1] + '" stroke-width="' + f2(w * 0.260) + '"'); }
    s += D.path(d, 'none', 'stroke="' + C[1] + '" stroke-width="' + f2(w) + '"') + D.path(d, 'none', 'stroke="' + C[0] + '" stroke-width="' + f2(w * 0.860) + '"') + D.path(d, 'none', 'stroke="#ffffff" stroke-width="' + f2(w * 0.160) + '" opacity=".28"');
    for (i = 0; i < n - 1; i++) { a = pts[i]; b = pts[i + 1]; q = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; var nx = -(b[1] - a[1]) / q * w * 0.360, ny = (b[0] - a[0]) / q * w * 0.360, mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; if (Math.abs(a[0] - b[0]) > 0.100 && Math.abs(a[1] - b[1]) > 0.100) continue; st += 'M' + f2(mx + nx) + ' ' + f2(my + ny) + 'L' + f2(mx - nx) + ' ' + f2(my - ny); }
    if (st) s += D.path(st, 'none', 'stroke="' + C[1] + '" stroke-width="' + f2(w * 0.130) + '" opacity=".75"');
    a = pts[n - 1]; return s + head(a[0], a[1], (o.head || w * 0.700), c, mood, o.more);
  };
  // liquid cat in squares: a list of [x, y] corners, each s wide. They run together, and a stripe or a paw shows here and there
  var pool = function (cells, s, c, h) {
    h = h || s; var C = COAT[c], d = '', st = '', on = {}; cells.forEach(function (q) { on[Math.round(q[0] * 10) + '|' + Math.round(q[1] * 10)] = 1; });
    var has = function (x, y) { return on[Math.round(x * 10) + '|' + Math.round(y * 10)]; };
    cells.forEach(function (q, i) { d += 'M' + f2(q[0]) + ' ' + f2(q[1]) + 'h' + f2(s) + 'v' + f2(h) + 'h' + f2(-s) + 'z'; if (has(q[0] + s, q[1])) st += 'M' + f2(q[0] + s) + ' ' + f2(q[1] + h * 0.280) + 'v' + f2(h * 0.440); if (has(q[0], q[1] + h)) st += 'M' + f2(q[0] + s * 0.340) + ' ' + f2(q[1] + h) + 'h' + f2(s * 0.320); });
    return d ? D.path(d, C[1], 'stroke="' + C[1] + '" stroke-width="1"') + D.path(d, C[0], 'stroke="' + C[0] + '" stroke-width=".35"') + (st ? D.path(st, 'none', 'stroke="' + C[1] + '" stroke-width=".55" opacity=".7"') : '') : '';
  };
  // Biscuit the dog, asleep in his corner
  var dog = function (x, y, r, mood) {
    var k = r / 6, wow = mood === 'wow', eye = function (e) { return wow ? D.circ(e, -0.800, 1.500, '#ffffff') + D.circ(e, -0.700, 0.700, INK) : D.path('M' + (e - 1.200) + ' -.6q1.200 1.300 2.400 0', 'none', 'stroke="' + INK + '" stroke-width=".7"'); };
    return P.at(x, y, k, D.oval(-5, 0.500, 1.900, 4, '#7a4d33', 'transform="rotate(14 -5 0)"') + D.oval(5, 0.500, 1.900, 4, '#7a4d33', 'transform="rotate(-14 5 0)"') + D.oval(0, 0, 5, 4.800, '#c98d5e') + D.oval(0, 2.200, 3, 2.300, '#fff1e0') + eye(-2.200) + eye(2.200) + D.oval(0, 1.300, 1.200, 0.900, INK) + (wow ? D.oval(0, 3.300, 0.800, 0.900, '#8a2f4a') : D.path('M-1.300 2.900q.650 .700 1.300 0 .650 .700 1.300 0', 'none', 'stroke="' + INK + '" stroke-width=".45"')) + (mood === 'sleep' ? K.txt(5.600, -4.400, 'z', 3.200, INK) : ''));
  };
  // a mouse on holiday, for a square that stayed empty
  var mouse = function (x, y, s) { return D.path('M' + f2(x - s * 0.420) + ' ' + f2(y + s * 0.350) + 'h' + f2(s * 0.840), 'none', 'stroke="#4aa8d8" stroke-width="' + f2(s * 0.140) + '"') + D.pic('🐭', x, y - s * 0.050, s * 0.820); };
  // a cardboard box from above, x, y is the corner of its floor
  var carton = function (x, y, w, h) { return D.rect(x - 2, y - 0.600, w + 4, h + 4, 'rgba(70,35,60,.20)', 1.500) + D.rect(x - 1.700, y - 1.700, w + 3.400, h + 3.400, '#b9803f', 1.200) + D.rect(x - 1.100, y - 1.100, w + 2.200, h + 2.200, '#dba561', 0.800) + D.rect(x, y, w, h, '#f7e3bf', 0.200); };
  var lines = function (x, y, cols, rows, s) { var d = '', i; for (i = 0; i <= cols; i++) d += 'M' + f2(x + i * s) + ' ' + f2(y) + 'v' + f2(rows * s); for (i = 0; i <= rows; i++) d += 'M' + f2(x) + ' ' + f2(y + i * s) + 'h' + f2(cols * s); return D.path(d, 'none', 'stroke="#c99b5b" stroke-width=".4"'); };
  // little marks along a side, one for each square, and its number
  var side = function (x1, y1, x2, y2, n, out, mark, big) {
    var i, d = '', L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L, nx = out[0], ny = out[1], mx = (x1 + x2) / 2 + nx * (big || 4.600), my = (y1 + y2) / 2 + ny * (big || 4.600);
    if (mark) for (i = 0; i <= n; i++) d += 'M' + f2(x1 + ux * L * i / n + nx * 0.500) + ' ' + f2(y1 + uy * L * i / n + ny * 0.500) + 'l' + f2(nx * 1.300) + ' ' + f2(ny * 1.300);
    return (d ? D.path(d, 'none', 'stroke="' + INK + '" stroke-width=".45"') : '') + D.circ(mx, my, big === 3 ? 2.200 : 2.900, '#ffffff', 'stroke="' + INK + '" stroke-width=".5"') + K.txt(mx, my + (big === 3 ? 1.250 : 1.600), n, big === 3 ? 3.500 : 4.400, INK);
  };
  // the boxes that are full already: a pile of tiny ones at the left
  var won = function (X, y) { return (X.memo.full || []).map(function (c, i) { var x = 6; y = 34 + i * 10; return D.rect(x - 3.400, y - 3, 6.800, 5, '#dba561', 0.700, 'stroke="#b9803f" stroke-width=".5"') + head(x, y - 2.600, 2.700, c, 'sleep'); }).join(''); };

  K.look('liquidcats', { world: 'none|none|0||bubble|1', host: '🐱', fx: 'splash',
    face: function (mood) { return '<circle cx="50" cy="50" r="47" fill="#bfe6df"/>' + D.path('M20 58h60l-5 34q-25 8 -50 0z', '#ffffff', 'opacity=".55" stroke="#ffffff" stroke-width="2"') + D.path('M22 62h56l-4 28q-24 7 -48 0z', COAT[0][0]) + head(50, 50, 26, 0, mood === 'yay' ? 'yay' : mood === 'oh' ? 'wow' : 'calm'); },
    art: function (p) {
      var T = p.T, t = p.top, night = TIME === 'night', g = P.grad(night ? ['#35457c', '#5a6bab'] : ['#a9ddd4', '#d8f2ea']), fl = P.grad(night ? ['#8d86b8', '#6f6a9e'] : ['#ffeef0', '#ffd9de']), s = g.def + fl.def + D.rect(0, 0, 100, t + 26, g.url), i, j, y = t + 25;
      for (j = 0; j < 7; j++) for (i = 0; i < 11; i++) s += D.rect(i * 10 - (j % 2 ? 5 : 0) + 0.400, j * 7.500 + 0.400, 9.200, 6.700, '#ffffff', 0.800, 'opacity="' + (night ? 0.080 : 0.280) + '"');
      s += D.rect(0, y, 100, T - y, fl.url); for (j = 0; j < 13; j++) for (i = 0; i < 6; i++) s += D.rect(i * 20 + (j % 2 ? 10 : 0), y + j * 9, 10, 9, night ? '#5d578c' : '#ffc6cf', 0, 'opacity=".45"');
      // the shelf over the counter: cats in whatever was free
      s += D.rect(0, 25, 100, 2.600, '#9a5f3c', 0.600) + D.rect(0, 27.200, 100, 1.200, '#6f4029', 0.400, 'opacity=".6"');
      s += D.path('M7 11h12l-1.500 14h-9z', '#ffffff', 'opacity=".5"') + D.path('M7.800 15h10.400l-1.100 9.500h-8.200z', COAT[1][0]) + head(13, 12, 4.600, 1, 'sleep');
      s += D.circ(83, 17.500, 7.600, '#ffffff', 'opacity=".5"') + D.path('M75.800 18a7.300 7.300 0 0 0 14.400 0z', COAT[4][0]) + head(83, 14.500, 4.600, 4, 'calm') + D.oval(83, 10.300, 4, 0.800, 'none', 'stroke="#ffffff" stroke-width=".6"');
      s += D.path('M30 16h9q3 0 3 3v3q0 3 -3 3h-9z', '#4fa8a0') + D.path('M42 18q4 .5 3 3.500 -1 1.500 -3 1', 'none', 'stroke="#4fa8a0" stroke-width="1.300"') + head(35.500, 13.500, 4, 2, 'yay');
      s += D.path('M58 9q4 2 3.500 7 -.5 4 4 4.500 3 .5 3 4.500h-10.500z', '#e4657a') + D.rect(57.600, 23.600, 12, 1.400, '#ffffff', 0.500) + head(59.700, 8.500, 3.400, 3, 'calm');
      return s;
    } });

  // where a cat goes on the rug: ten squares in a row, there and back, like a garden hose
  var RX = 9, RY = 76.500, RW = 8.200, RH = 7.300, lay = function (r) { RH = r.kind === 'pull' && Math.max(r.ans, r.t) > 50 ? 6.200 : 7.300; return r.kind === 'pull' ? RH < 7 ? 6 : 5 : Math.ceil(r.cat / 10); }, mat = function (i) { var r = Math.floor(i / 10), c = i % 10; return [RX + (r % 2 ? 9 - c : c) * RW + RW / 2, RY + r * RH + RH / 2]; };
  var rug = function (rows) { var s = D.rect(RX - 2, RY - 2, RW * 10 + 4, RH * rows + 4, 'rgba(70,35,60,.16)', 2.500, 'transform="translate(0 1)"') + D.rect(RX - 2, RY - 2, RW * 10 + 4, RH * rows + 4, '#3f9c94', 2.500) + D.rect(RX, RY, RW * 10, RH * rows, '#e9f8f3', 0.600), i, d = ''; for (i = 1; i < 10; i++) d += 'M' + f2(RX + i * RW) + ' ' + RY + 'v' + f2(RH * rows); s += D.path(d, 'none', 'stroke="#a5d8cf" stroke-width=".45"') + D.line(RX + 5 * RW, RY, RX + 5 * RW, RY + RH * rows, '#5fb8ad', 0.700); for (i = 0; i < rows; i++) s += (i ? D.line(RX, RY + i * RH, RX + 10 * RW, RY + i * RH, '#5fb8ad', 0.500) : '') + K.txt(95.600, RY + i * RH + RH * 0.700, (i + 1) * 10, 3.800, TIME === 'night' ? '#ffffff' : INK); return s; };
  // the way round the outside of a box, starting in the middle of the front, one point for each side of a square
  var ring = function (x, y, cols, rows, s, w) { var out = [], i, o = w * 0.550; for (i = 0; i < cols; i++) out.push([x + (i + 0.500) * s, y - o]); for (i = 0; i < rows; i++) out.push([x + cols * s + o, y + (i + 0.500) * s]); for (i = cols - 1; i >= 0; i--) out.push([x + (i + 0.500) * s, y + rows * s + o]); for (i = rows - 1; i >= 0; i--) out.push([x - o, y + (i + 0.500) * s]); return out; };
  // the squares of a box in the order the cat fills them, and then down over the edge
  var inside = function (x, y, cols, rows, s, n) { var out = [], i, r, c; for (i = 0; i < n; i++) { if (i < cols * rows) { r = Math.floor(i / cols); c = i % cols; out.push([x + (r % 2 ? cols - 1 - c : c) * s + s / 2, y + r * s + s / 2]); } else { var k = i - cols * rows, left = rows % 2 === 0, per = 5, q = Math.floor(k / per), m = k % per; out.push([(left ? x - s * (0.900 + q * 0.900) : x + cols * s + s * (0.900 + q * 0.900)), y + rows * s - s / 2 - (q % 2 ? per - 1 - m : m) * s * 0.900]); } } return out; };

  // one step for each press, because the button moves along with the cat
  var many = function (id, n) { var out = []; for (var i = 0; i < n; i++) out.push({ tap: id }); return out; };
  // ---- the long cat: both sorts of round with a rug
  var catScene = function (X, V, o) {
    var r = X.r, d = X.d, st = X.stage, flow = null, end = null, coat = X.index % 5, sg = 0;
    var geo = function () { var rows = o.rows(), s = r.kind === 'box' ? Math.min(4.300, 56 / r.cols) : Math.min(54 / r.cols, 31 / r.rows, 7), y = r.kind === 'box' ? 30.500 : 50 - r.rows * s / 2; return { s: s, x: 50 - r.cols * s / 2, y: y, rows: rows }; };
    var around = function (n, rows) { return n === 2 * (rows + r.cols) && n !== rows * r.cols; };
    var paint = function () {
      var rugs = lay(r), G = geo(), n = o.n(), s = G.s, w = r.cols * s, h = G.rows * s, m = flow == null ? 0 : flow, hug = end != null && around(n, G.rows), show = r.grid || X.help || X.won() || end != null, out = '', i, thick = hug ? Math.min(5, s * 0.800) : s * 0.920;
      out += won(X, 26.500) + carton(G.x, G.y, w, h); if (show) out += lines(G.x, G.y, r.cols, G.rows, s);
      if (!show && r.kind === 'pull') out += D.pic('🐾', G.x + w / 2, G.y + h / 2, Math.min(9, h * 0.600), 'opacity=".35"');
      if ((X.help || X.demo) && end == null && r.kind === 'pull') for (i = 1; i <= G.rows; i++) out += K.txt(G.x + w - s / 2, G.y + i * s - s * 0.320, i * r.cols, Math.min(3.600, s * 0.560), '#a05a2a');
      if (end != null && !X.won() && !hug && n < r.cols * G.rows) for (i = n; i < Math.min(r.cols * G.rows, n + 40); i++) { var q = inside(G.x, G.y, r.cols, G.rows, s, i + 1)[i]; if (m >= n && (i - n) % 2 === 0) out += mouse(q[0], q[1], s); }
      if (hug && m >= n) out += D.rect(G.x + w * 0.120, G.y + h * 0.180, w * 0.760, h * 0.640, '#8fd8f2', 2, 'opacity=".85"') + D.pic('🐭', 50, G.y + h / 2, Math.min(13, h * 0.560), 'class="k-bob"');
      if (!hug) { out += side(G.x, G.y, G.x + w, G.y, r.cols, [0, -1], X.teach >= 1 || r.kind === 'box' || X.help); if (r.kind === 'pull') out += side(G.x, G.y, G.x, G.y + h, r.rows, [-1, 0], X.teach >= 1 || X.help); else out += side(G.x, G.y, G.x, G.y + h, G.rows, [-1, 0], true); }
      out += rug(rugs);
      var rest = []; for (i = 0; i < n - m; i++) rest.push(mat(i)); if (rest.length && !(m && m >= n)) out += long(rest, RH * 0.800, coat, m ? 'yay' : 'calm', { head: RH * 0.660, more: m ? '' : 'class="k-bob"' });
      if (m) { var pts = (hug ? ring(G.x, G.y, r.cols, G.rows, s, thick) : inside(G.x, G.y, r.cols, G.rows, s, n)).slice(0, m), last = m >= n; if (hug && last) pts = pts.concat([]); out += long(pts, thick, coat, last ? X.won() ? 'sleep' : hug ? 'yay' : 'wow' : 'calm', { head: Math.max(3.600, thick * 0.800) }); if (last && X.won()) out += D.pic('💤', Math.min(92, pts[pts.length - 1][0] + 7), pts[pts.length - 1][1] - 5, 5.500, 'class="k-bob"'); }
      if (n && !m) { var tip = mat(n - 1), tx = Math.max(13, Math.min(87, tip[0] + (Math.floor((n - 1) / 10) % 2 ? 9 : -9))); if (r.kind === 'pull') out += D.rect(70, 65.200, 28, 7, '#ffffff', 3.400, 'stroke="' + INK + '" stroke-width=".5"') + K.txt(84, 70.200, n + (n === 1 ? ' square' : ' squares'), 4, INK); else out += D.rect(30, RY + Math.ceil(r.cat / 10) * RH + 4, 40, 6.600, '#ffffff', 3.300, 'stroke="' + INK + '" stroke-width=".5"') + K.txt(50, RY + Math.ceil(r.cat / 10) * RH + 8.700, 'Puddle: ' + n + ' squares', 3.900, INK); }
      V.set(out);
    };
    var pour = function (then) { var n = o.n(), beat = 0; end = 1; flow = 0; X.busy = true; tween(X, Math.min(1500, 500 + n * 26), function (k) { flow = Math.max(1, Math.round(n * k)); if (flow - beat >= 4) { beat = flow; sound('tick'); } paint(); }, function () { flow = n; X.busy = false; paint(); if (then) then(); }); };
    return { draw: paint, geo: geo, around: around, back: function () { if (end != null) { end = null; flow = null; } }, ended: function () { return end != null; },
      miss: function (tell) { var G = geo(), n = o.n(), a = r.cols * G.rows, hug = around(n, G.rows); X.say(hug ? 'He hugs the box! ' + n + ' goes AROUND it. Inside it is empty.' : n < a ? 'Too short! ' + (a - n) + (a - n === 1 ? ' square stays' : ' squares stay') + ' empty. Hello, mice!' : 'Too much cat! ' + (n - a) + (n - a === 1 ? ' square flops' : ' squares flop') + ' out.'); pour(function () { if (hug) { fx.boom(st, 'star', 50, G.y + G.rows * G.s / 2, { n: 10 }); } else if (n > a) { fx.boom(st, 'splash', 50, G.y + G.rows * G.s, { n: 22, colors: [COAT[coat][0], COAT[coat][2]] }); fx.shake(st, 0.700); } }); X.later(6200, function () { end = null; flow = null; X.say(X.askFor()); }); },
      win: function () { var G = geo(); pour(function () { fx.boom(st, 'petal', 50, G.y + 6, { n: 24 }); fx.punch(st, 50, 45, 1.050); sound('ding'); X.memo.full = (X.memo.full || []).concat([coat]); paint(); }); } };
  };

  // ---- the box with a bitten corner. Corners of the picture: bite sits at right or left, top or bottom
  var KIND = {
    pull: {
      read: function (o, no) { if (!int(o.rows, 2, 6) || !int(o.cols, 2, 10)) no('needs `rows` (2 to 6) and `cols` (2 to 10)'); var t = 2 * (o.rows + o.cols); if (t === o.rows * o.cols) no('is as long around as it is big inside: choose another box'); return { rows: o.rows, cols: o.cols, ans: o.rows * o.cols, t: t }; },
      data: function () { return { n: 1 }; }, action: 'Pour him in!', height: 118,
      say: function () { return 'Pull Puddle over the rug to make him longer or shorter.'; },
      ask: function (r) { return 'This box is ' + r.rows + ' by ' + r.cols + '. How many squares of cat fill it?'; },
      win: function (r) { return 'Full! ' + r.rows + ' rows of ' + r.cols + ': ' + r.rows + ' × ' + r.cols + ' = ' + r.ans + ' squares.'; },
      why: function (r) { return r.t + ' is the way around the box. Fill the INSIDE: rows of ' + r.cols + '!'; },
      tell: function (r, d) { return d.n === r.t ? null : 'One row holds ' + r.cols + '. How many rows are there?'; },
      how: function () { return ['Pull his head along the rug. One square of rug is one square of cat.', { at: 2, say: 'He must fill every square IN the box.' }]; },
      lesson: function (r) { return ['One row of this box holds ' + r.cols + ' squares.', { at: 1, say: 'There are ' + r.rows + ' rows, so take ' + r.cols + ' again and again.' }, { at: 2, say: r.rows + ' rows of ' + r.cols + ' make ' + r.ans + '. The box is full.' }]; },
      steps: function (r, slip) { var n = (slip ? r.t : r.ans) - 1; return many('ten', Math.floor(n / 10)).concat(many('one', n % 10)); },
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.t; }, ready: function (r, d) { return d.moved; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, C = catScene(X, V, { rows: function () { return r.rows; }, n: function () { return d.n; } }), MAX = lay(r) * 10;
        var set = function (v) { v = Math.max(1, Math.min(MAX, v)); if (C.ended()) { C.back(); X.wave += 1; X.say(X.askFor()); } if (v === d.n) return; sound(v % 10 ? 'tick' : 'pop'); d.n = v; d.moved = true; };
        K.hot(X, 'ten', 50, 100, 9.6, 9.6, 'Ten squares longer', function () { set(d.n + 10); }); K.hot(X, 'one', 14, 80, 9.6, 9.6, 'One square longer', function () { set(d.n + 1); });
        K.touch(st, { x: RX - 5, y: RY - 5, w: RW * 10 + 10, h: RH * MAX / 10 + 8, z: 12, on: function () { return X.started() && !X.won() && !X.busy && !X.demo; }, value: function () { return C.ended() ? -1 : d.n; }, want: function (x, y) { lay(r); var q = Math.max(0, Math.min(MAX / 10 - 1, Math.floor((y - RY) / RH))), c = Math.max(0, Math.min(9, Math.floor((x - RX) / RW))); return q * 10 + (q % 2 ? 9 - c : c) + 1; }, set: function (v) { set(v); X.draw(); st.changed(); } });
        return { draw: function () { lay(r); [['ten', Math.min(MAX - 1, d.n + 9)], ['one', Math.min(MAX - 1, d.n)]].forEach(function (q) { var sp = st.sprites[q[0]], p = mat(q[1]); if (sp && (Math.abs(sp.x - p[0]) > 0.1 || Math.abs(sp.y - p[1]) > 0.1)) sp.moveTo(p[0], p[1], { jump: true }); }); C.draw(); },
          point: function () { if (C.ended()) return null; if (X.help && d.n !== r.ans) { lay(r); var p = mat(r.ans - 1); return [p[0] + 1, p[1] + 5]; } if (X.teach >= 1 && !d.moved) return [30, RY + 11]; return null; }, miss: C.miss, win: C.win };
      }
    },
    box: {
      read: function (o, no) { var a = o.cat / o.cols, t = o.cat / 2 - o.cols; if (!int(o.cat, 8, 40) || !int(o.cols, 2, 9) || !int(a, 2, 9) || !int(t, 1, 9) || a === t) no('needs `cat` (8 to 40) and `cols`: cat / cols and cat / 2 - cols whole, up to 9, and not the same'); return { cat: o.cat, cols: o.cols, ans: a, t: t }; },
      data: function () { return { n: 1 }; }, action: 'Pour him in!', height: 118,
      say: function () { return 'Pull the front wall of the box down or up.'; },
      ask: function (r) { return 'Puddle is ' + r.cat + ' squares. Make a box ' + r.cols + ' wide that he just fills!'; },
      win: function (r) { return 'Purr! ' + r.ans + ' rows of ' + r.cols + ' are ' + r.cat + ' squares.'; },
      why: function (r) { return 'It is ' + r.cat + ' AROUND that box. Inside are ' + r.t + ' rows of ' + r.cols + ', and that is not ' + r.cat + '.'; },
      tell: function (r, d) { return d.n === r.t ? null : d.n * r.cols > r.cat ? 'Too big for him. Count by ' + r.cols + 's up to ' + r.cat + '.' : 'Too small for him. Count by ' + r.cols + 's up to ' + r.cat + '.'; },
      how: function (r) { return ['Pull the front wall. The box gets more rows.', { at: 2, say: 'Every row holds ' + r.cols + ' squares of cat.' }]; },
      lesson: function (r) { return ['One row holds ' + r.cols + '. Puddle has ' + r.cat + ' squares.', { at: 1, say: 'Count by ' + r.cols + 's, one row at a time, up to ' + r.cat + '.' }, { at: Math.max(2, r.ans - 1), say: r.ans + ' rows of ' + r.cols + ' make ' + r.cat + '.' }]; },
      steps: function (r, slip) { return many('row', (slip ? r.t : r.ans) - 1); },
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.t; }, ready: function (r, d) { return d.moved; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, C = catScene(X, V, { rows: function () { return d.n; }, n: function () { return r.cat; } }), G = C.geo(), edge = function () { return G.y + d.n * G.s + 1; };
        var set = function (v) { v = Math.max(1, Math.min(9, v)); if (C.ended()) { C.back(); X.wave += 1; X.say(X.askFor()); } if (v === d.n) return; sound('chop'); d.n = v; d.moved = true; fx.boom(st, 'dust', 50, edge(), { n: 6 }); };
        K.hot(X, 'row', 50, 40, 9.6, 9.6, 'One row more', function () { set(d.n + 1); });
        K.touch(st, { x: 8, y: 26, w: 84, h: 47, z: 12, dir: 'v', on: function () { return X.started() && !X.won() && !X.busy && !X.demo; }, at: function () { return [50, edge()]; }, value: function () { return C.ended() ? -1 : d.n; }, want: function (x, y) { return Math.max(1, Math.min(9, Math.round((y - G.y) / G.s))); }, set: function (v) { set(v); X.draw(); st.changed(); } });
        return { draw: function () { var sp = st.sprites.row, y = G.y + Math.min(9, d.n + 1) * G.s; if (sp && Math.abs(sp.y - y) > 0.1) sp.moveTo(50, y, { jump: true }); C.draw(); },
          point: function () { if (C.ended()) return null; if (X.help && d.n !== r.ans) return [58, G.y + r.ans * G.s + 5]; return X.teach >= 1 && !d.moved ? [54, edge() + 5] : null; }, miss: C.miss, win: C.win };
      }
    }
  };

  // the L: which squares belong to which room. wall 'v' stands along the side of the bite, 'h' lies along its bottom or top
  var plan = function (r, wall) {
    var L = /l/.test(r.at), T = /t/.test(r.at), x0 = L ? r.bw : 0, one = [], two = [], bite = [], x, y; for (y = 0; y < r.h; y++) for (x = 0; x < r.w; x++) { var bx = L ? x < r.bw : x >= r.w - r.bw, by = T ? y < r.bh : y >= r.h - r.bh; if (bx && by) bite.push([x, y]); else if (wall === 'v' ? bx : by) two.push([x, y]); else one.push([x, y]); }
    // room 1 is always the one more to the left, or on top, so that it has the left glass
    var first = wall === 'v' ? !L : !T; if (!first && wall) { var q = one; one = two; two = q; } return { a: one, b: two, bite: bite };
  };
  var size = function (cells) { var xs = cells.map(function (c) { return c[0]; }), ys = cells.map(function (c) { return c[1]; }), x0 = Math.min.apply(null, xs), y0 = Math.min.apply(null, ys); return { x: x0, y: y0, w: Math.max.apply(null, xs) - x0 + 1, h: Math.max.apply(null, ys) - y0 + 1 }; };
  var readL = function (o, no) { var b = o.bite || []; if (!int(o.w, 3, 9) || !int(o.h, 3, 8) || !int(b[0], 1, o.w - 1) || !int(b[1], 1, o.h - 1) || !/^[tb][lr]$/.test(o.at || '')) no('needs `w` (3 to 9), `h` (3 to 8), `bite` [wide, high] smaller than that, and `at`: tl, tr, bl or br'); var r = { w: o.w, h: o.h, bw: b[0], bh: b[1], at: o.at }; r.t = r.w * r.h; r.ans = r.t - r.bw * r.bh; return r; };
  // ---- glasses: list of { id, x, y, cols, rows, cw, ch, coat }. The finger picks a square, the cat stands that high
  var cell = function (g, i) { return [g.x + (i % g.cols) * g.cw, g.y - (Math.floor(i / g.cols) + 1) * g.ch]; };
  var glass = function (g, n, o) {
    var w = g.cols * g.cw, h = g.rows * g.ch, s = D.oval(g.x + w / 2, g.y + 1.200, w * 0.550, 1.500, 'rgba(70,35,60,.22)') + D.rect(g.x - 1.200, g.y - h - 3, w + 2.400, h + 4.200, 'rgba(255,255,255,.62)', 2.400, 'stroke="#ffffff" stroke-width="1"'), i, d = '', cs = []; for (i = 0; i < n; i++) cs.push(cell(g, i));
    for (i = 1; i < g.cols; i++) d += 'M' + f2(g.x + i * g.cw) + ' ' + f2(g.y - h) + 'v' + f2(h); for (i = 0; i <= g.rows; i++) d += 'M' + f2(g.x) + ' ' + f2(g.y - i * g.ch) + 'h' + f2(w); s += D.path(d, 'none', 'stroke="' + COAT[g.coat][0] + '" stroke-width=".35" opacity=".6"');
    s += pool(cs, g.cw, g.coat, g.ch); for (i = 1; i <= g.rows; i++) s += K.txt(g.x + (g.left ? -3.600 : w + 3.600), g.y - i * g.ch + g.ch * 0.660, i * g.cols, Math.min(3.500, g.ch * 0.780), TIME === 'night' ? '#ffffff' : INK);
    var top = n ? g.y - Math.ceil(n / g.cols) * g.ch : g.y - 1.500, hx = n ? g.x + (n % g.cols ? (n % g.cols) / 2 : g.cols / 2) * g.cw : g.x + w / 2; if (n && n % g.cols === 1) hx += g.cw * 0.300;
    if (!o.poured) s += head(hx, top - 0.600, 4.600, g.coat, o.off ? 'sleep' : o.mood || 'calm', o.off ? '' : 'class="k-bob"');
    s += D.rect(g.x + 0.600, g.y - h - 1.500, 1, h, '#ffffff', 0.500, 'opacity=".7"'); return s;
  };
  // both sorts of L share this: the box with the dog, the pouring, what a miss looks like
  var biteScene = function (X, V, G) {
    var r = X.r, d = X.d, st = X.stage, end = null, m = 0, wall = r.kind === 'wall', s = Math.min(58 / r.w, 32 / r.h, 7), bx = 50 - r.w * s / 2, by = 48.500 - r.h * s / 2, sway = null, falling = 0, sum = function () { return d.a + (d.b || 0); };
    var order = function () { var p = plan(r, d.wall), list = [], i, na = Math.min(p.a.length, d.a), nb = Math.min(p.b.length, d.b || 0), more = sum() - na - nb, put = function (c, k) { list.push([c, k]); }; for (i = 0; i < na; i++) put(p.a[i], 0); for (i = 0; i < nb; i++) put(p.b[i], 1); p.a.slice(na).concat(p.b.slice(nb)).forEach(function (c) { if (more > 0) { more -= 1; put(c, d.a > na ? 0 : 1); } }); p.bite.forEach(function (c) { if (more > 0) { more -= 1; put(c, d.a > na ? 0 : 1); } }); list.over = more; list.p = p; return list; };
    var at = function (c) { return [bx + c[0] * s, by + c[1] * s]; }, T = /t/.test(r.at), L = /l/.test(r.at), qx = L ? bx + r.bw * s : bx + (r.w - r.bw) * s, qy = T ? by + r.bh * s : by + (r.h - r.bh) * s, fullH = T ? by : by + r.h * s;
    var outline = function () { var W = r.w * s, H = r.h * s, x1 = bx, x2 = bx + W, y1 = by, y2 = by + H; return r.at === 'tr' ? [[x1, y1], [qx, y1], [qx, qy], [x2, qy], [x2, y2], [x1, y2]] : r.at === 'tl' ? [[qx, y1], [x2, y1], [x2, y2], [x1, y2], [x1, qy], [qx, qy]] : r.at === 'br' ? [[x1, y1], [x2, y1], [x2, qy], [qx, qy], [qx, y2], [x1, y2]] : [[x1, y1], [x2, y1], [x2, y2], [qx, y2], [qx, qy], [x1, qy]]; };
    var plank = function (w, k, more) { var o = w === 'v' ? [bx + k * s - 0.900, by - 1.500, 1.800, r.h * s + 3] : [bx - 1.500, by + k * s - 0.900, r.w * s + 3, 1.800]; return '<g ' + (more || '') + '>' + D.rect(o[0] + 0.500, o[1] + 0.700, o[2], o[3], 'rgba(70,35,60,.25)', 0.600) + D.rect(o[0], o[1], o[2], o[3], '#e4657a', 0.800, 'stroke="#ffffff" stroke-width=".5"') + '</g>'; };
    var line = function (w) { return w === 'v' ? (L ? r.bw : r.w - r.bw) : (T ? r.bh : r.h - r.bh); };
    var paint = function () {
      var o = '', p = plan(r, d.wall), pts = outline(), show = r.grid || X.help || X.won() || end != null, i, list = end != null ? order() : [], cs = [[], []], hot = false, wide = [2.100, 1.200];
      o += won(X, 26.500);
      // the dog's corner has its own rug
      var rx = L ? bx : qx, ry = T ? by : qy, rw = r.bw * s, rh = r.bh * s; o += D.rect(rx, ry, rw, rh, '#9fd4ee', 1, 'stroke="#ffffff" stroke-width=".6"');
      o += D.poly(pts.map(function (q) { return [q[0], q[1] + 1.300]; }), 'rgba(70,35,60,.2)', 'stroke="rgba(70,35,60,.2)" stroke-width="3.400"') + D.poly(pts, '#b9803f', 'stroke="#b9803f" stroke-width="3.400"') + D.poly(pts, '#dba561', 'stroke="#dba561" stroke-width="2"') + D.poly(pts, '#f7e3bf');
      var tint = function (cells, c) { return cells.map(function (q) { var z = at(q); return D.rect(z[0], z[1], s + 0.050, s + 0.050, COAT[c][2]); }).join(''); }; if (d.wall) o += tint(p.a, G[0].coat) + tint(p.b, G[1].coat);
      if (show) { var g = ''; p.a.concat(p.b).forEach(function (q) { var z = at(q); g += 'M' + f2(z[0]) + ' ' + f2(z[1]) + 'h' + f2(s) + 'v' + f2(s) + 'h' + f2(-s) + 'z'; }); o += D.path(g, 'none', 'stroke="#c99b5b" stroke-width=".4"'); }
      if (d.wall && (X.help || X.demo) && end == null) [[p.a, 0], [p.b, 1]].forEach(function (q) { var z = size(q[0]); o += K.txt(bx + (z.x + z.w / 2) * s, by + (z.y + z.h / 2) * s + 1.600, z.h + ' × ' + z.w, Math.min(4.600, z.w * s * 0.280), COAT[G[q[1]].coat][1]); });
      list.slice(0, m).forEach(function (q) { cs[q[1]].push(at(q[0])); if (q[0].join() === p.bite[0].join()) hot = true; });
      var way = r.kind === 'wall' ? 0.140 : 0, dx = rx + rw * (0.500 + (L ? -way : way)), dy = ry + rh * (0.500 + (T ? -way : way)) + 0.500, dr = r.kind === 'wall' ? Math.min(5.500, rw * 0.340, rh * 0.370) : Math.min(6, rw * 0.420, rh * 0.440), done = end != null && m >= list.length;
      [0, 1].forEach(function (k) { if (cs[k].length) o += pool(cs[k], s, (G[k] || G[0]).coat); });
      if (hot) o += dog(dx, dy + dr * 0.500, dr * 1.300, 'wow') + head(dx, dy - dr * 1.050, dr * 1.050, G[1] ? G[1].coat : G[0].coat, 'yay'); else o += dog(dx, dy, dr, X.won() ? 'sleep' : end != null && done && list.over > 0 ? 'wow' : 'sleep');
      if (done && !X.won()) p.a.concat(p.b).filter(function (c) { return !list.some(function (q) { return q[0] === c || q[0].join() === c.join(); }); }).forEach(function (c, j) { if (j % 2 === 0) { var z = at(c); o += mouse(z[0] + s / 2, z[1] + s / 2, s); } });
      if (d.wall && end == null) o += plank(d.wall, line(d.wall)); else if (wall && sway) o += plank(sway[0], sway[1], falling ? 'class="k-shake" opacity=".9"' : 'opacity=".85"');
      if (m && !hot) [0, 1].forEach(function (k) { if (!cs[k].length) return; var xs = 0, ys = 0; cs[k].forEach(function (q) { xs += q[0]; ys += q[1]; }); o += head(xs / cs[k].length + s / 2, ys / cs[k].length + s / 2, Math.min(4.600, s * 0.850), G[k].coat, X.won() ? 'sleep' : 'wow'); });
      // the six sides, each with its number
      if (end == null || X.won()) { var N = [[0, -1], [1, 0], [0, 1], [-1, 0]]; pts.forEach(function (q, j) { var z = pts[(j + 1) % 6], len = Math.round(Math.hypot(z[0] - q[0], z[1] - q[1]) / s), dir = Math.abs(z[1] - q[1]) < 0.010 ? (z[0] > q[0] ? 0 : 2) : (z[1] > q[1] ? 1 : 3), inner = Math.abs((q[0] + z[0]) / 2 - (rx + rw / 2)) < rw / 2 + 0.100 && Math.abs((q[1] + z[1]) / 2 - (ry + rh / 2)) < rh / 2 + 0.100; if (r.kind === 'bite') { if (len !== (dir % 2 ? r.h : r.w)) return; } o += side(q[0], q[1], z[0], z[1], len, N[dir], X.teach >= 1 || X.help, inner ? 3 : 5); });
        if (r.kind === 'bite') o += side(rx, T ? by : by + r.h * s, rx + rw, T ? by : by + r.h * s, r.bw, [0, T ? -1 : 1], X.teach >= 1 || X.help, 5) + side(L ? bx : bx + r.w * s, ry, L ? bx : bx + r.w * s, ry + rh, r.bh, [L ? -1 : 1, 0], X.teach >= 1 || X.help, 5); }
      // the glasses
      G.forEach(function (g, k) { var n = d[g.id], left = n; if (end != null) { var used = Math.min(m, k ? Math.max(0, m - Math.min(m, d.a)) : d.a); left = Math.max(0, n - (k ? Math.max(0, m - d.a) : Math.min(m, d.a))); } o += glass(g, left, { off: wall && !d.wall, poured: end != null && m > 0 }); if (!wall || d.wall) { var cx = g.x + g.cols * g.cw / 2; o += D.rect(cx - 13, g.y + 2.600, 26, 6.200, '#ffffff', 3, 'stroke="' + COAT[g.coat][1] + '" stroke-width=".7"') + K.txt(cx, g.y + 7.100, n + (n === 1 ? ' square' : ' squares'), 3.900, INK); } });
      if (wall && !d.wall && !sway) o += '<g class="k-bob">' + D.rect(24, 92.500, 52, 8, '#e4657a', 2, 'stroke="#ffffff" stroke-width=".7"') + K.txt(50, 98, 'First the wall!', 4.600, '#ffffff') + '</g>' + plank0();
      V.set(o);
    };
    var plank0 = function () { return D.rect(94, 34, 2, 28, '#e4657a', 0.800, 'stroke="#ffffff" stroke-width=".5" transform="rotate(4 95 48)"'); };
    var pour = function (then) { var n = order().length; end = 1; m = 0; X.busy = true; tween(X, Math.min(1500, 500 + n * 28), function (k) { m = Math.max(1, Math.round(n * k)); paint(); }, function () { m = n; X.busy = false; paint(); if (then) then(); }); }, back = function () { if (end != null) { end = null; m = 0; X.wave += 1; X.say(X.askFor()); } };
    return { draw: paint, back: back, ended: function () { return end != null; }, sway: function (v, fall) { sway = v; falling = fall; }, box: { x: bx, y: by, s: s }, line: line,
      miss: function () { var n = sum(), k = n - r.ans; X.say(k > 0 ? (k === r.bw * r.bh ? 'Woof? Biscuit is wearing a cat! That was the WHOLE box.' : 'Too much cat! ' + k + (k === 1 ? ' square lands' : ' squares land') + ' on Biscuit.') : 'Too little cat. ' + -k + (k === -1 ? ' square stays' : ' squares stay') + ' empty. Hello, mice!'); pour(function () { if (k > 0) { fx.shake(st, 0.800); fx.boom(st, 'splash', L ? bx + r.bw * s / 2 : bx + r.w * s - r.bw * s / 2, by + r.h * s / 2, { n: 20, colors: ['#ff9d45', '#8d9cc0', '#ffffff'] }); sound('toot'); } }); X.later(6400, function () { end = null; m = 0; X.say(X.askFor()); }); },
      win: function () { pour(function () { fx.boom(st, 'petal', 50, 40, { n: 24 }); fx.punch(st, 50, 45, 1.050); sound('ding'); X.memo.full = (X.memo.full || []).concat([G[0].coat]); paint(); }); } };
  };
  // a finger on the glasses
  var pulls = function (X, G, B) {
    var d = X.d, st = X.stage, live = function () { return X.started() && !X.won() && !X.busy && !X.demo && (X.r.kind !== 'wall' || !!d.wall); };
    var set = function (g, v) { v = Math.max(1, Math.min(g.cols * g.rows, v)); if (X.r.kind === 'wall' && !d.wall) { sound('no'); X.say('First the wall! Make two rooms.'); return; } B.back(); if (v === d[g.id]) return; sound(v % g.cols ? 'tick' : 'pop'); d[g.id] = v; d.moved = true; };
    G.forEach(function (g) {
      K.hot(X, g.id + 'row', g.x + 5, g.y - 9, 9.6, 9.6, g.cols + ' squares more', function () { set(g, d[g.id] + g.cols); }); K.hot(X, g.id + 'one', g.x + 5, g.y - 3, 9.6, 9.6, 'One square more', function () { set(g, d[g.id] + 1); });
      K.touch(st, { x: g.x - 2, y: g.y - g.rows * g.ch - 5, w: g.cols * g.cw + 4, h: g.rows * g.ch + 9, z: 12, dir: 'v', on: live, value: function () { return B.ended() ? -1 : d[g.id]; }, want: function (x, y) { var q = Math.max(0, Math.min(g.rows - 1, Math.floor((g.y - y) / g.ch))), c = Math.max(0, Math.min(g.cols - 1, Math.floor((x - g.x) / g.cw))); return q * g.cols + c + 1; }, set: function (v) { set(g, v); X.draw(); st.changed(); } });
    });
    return function () { G.forEach(function (g) { [[g.id + 'row', d[g.id] + g.cols - 1], [g.id + 'one', d[g.id]]].forEach(function (q) { var sp = st.sprites[q[0]], p = cell(g, Math.min(g.cols * g.rows - 1, q[1])), x = p[0] + g.cw / 2, y = p[1] + g.ch / 2; if (sp && (Math.abs(sp.x - x) > 0.1 || Math.abs(sp.y - y) > 0.1)) sp.moveTo(x, y, { jump: true }); }); }); };
  };
  var taps = function (g, n) { return many(g.id + 'row', Math.floor(n / g.cols)).concat(many(g.id + 'one', n % g.cols)); };
  var PAIR = [{ id: 'a', x: 9, y: 109, cols: 5, rows: 6, cw: 6.400, ch: 5.600, coat: 0, left: true }, { id: 'b', x: 59, y: 109, cols: 5, rows: 6, cw: 6.400, ch: 5.600, coat: 1 }], TUB = [{ id: 'a', x: 11, y: 109, cols: 10, rows: 5, cw: 7.800, ch: 6.600, coat: 3, left: true }];
  // more rows in the same glass when a cat has to be bigger
  var taller = function (G, most) { return G.map(function (g) { var rows = Math.max(g.rows, Math.ceil(most / g.cols)); return Object.assign({}, g, { rows: rows, ch: g.ch * g.rows / rows }); }); };
  var gets = function (r, slip) { var p = plan(r, 'v'), a = size(p.a), b = size(p.b); return slip ? [a.w * r.h, b.w * r.h] : [p.a.length, p.b.length]; };
  var shared = {
    check: function (r, d) { return d.a + (d.b || 0) === r.ans && (r.kind !== 'wall' || !!d.wall); }, trap: function (r, d) { return d.a + (d.b || 0) === r.t && (r.kind !== 'wall' || !!d.wall); },
    why: function (r) { return r.t + ' fills the WHOLE box, ' + r.h + ' by ' + r.w + '. But one corner is not there!'; }
  };
  KIND.wall = Object.assign({}, shared, {
    read: function (o, no) { var r = readL(o, no), q = gets(r).concat(gets(r, true)); if (q.some(function (v) { return v > 40; })) no('has a room with more than 40 squares, too much for a glass'); return r; },
    data: function () { return { wall: 0, a: 0, b: 0 }; }, action: 'Pour the cats!', height: 120,
    say: function () { return 'Slide a wall into the box. Then pull each cat up.'; },
    ask: function () { return 'Fill this box with cat, but not Biscuit! How many squares?'; },
    win: function (r) { var q = gets(r); return 'Two full rooms! ' + q[0] + ' and ' + q[1] + ' make ' + r.ans + ' squares.'; },
    tell: function (r, d) { return d.a + d.b === r.t ? null : 'Look at one room at a time. How wide is it, and how high?'; },
    how: function () { return ['The wall makes two rooms. Now both are easy boxes.', { at: 1, say: 'Pull each cat up. One square of cat for each square of room.' }]; },
    lesson: function (r) { var p = plan(r, 'v'), a = size(p.a), b = size(p.b); return ['The wall cuts it into two boxes.', { at: 1, say: 'First room: ' + a.h + ' rows of ' + a.w + ' are ' + a.h * a.w + '.' }, { at: 1 + Math.floor(a.h * a.w / 5) + a.h * a.w % 5, say: 'Second room: ' + b.h + ' rows of ' + b.w + '. That is ' + b.h * b.w + '.' }]; },
    steps: function (r, slip) { var q = gets(r, slip); return [{ tap: 'cutv' }].concat(taps(PAIR[0], q[0]), taps(PAIR[1], q[1])); },
    ready: function (r, d) { return !!d.wall && d.a > 0 && d.b > 0; },
    scene: function (X, V) {
      var r = X.r, d = X.d, st = X.stage, G = taller(PAIR, Math.max.apply(null, gets(r).concat(gets(r, true)))), B = biteScene(X, V, G), q = B.box, now = null, move = pulls(X, G, B), W = r.w * q.s, H = r.h * q.s;
      var put = function (w) { B.back(); d.wall = w; B.sway(null); sound('ding'); fx.boom(st, 'dust', q.x + (w === 'v' ? B.line('v') * q.s : W / 2), q.y + (w === 'v' ? H / 2 : B.line('h') * q.s), { n: 14 }); X.say(X.askFor()); };
      K.hot(X, 'cutv', q.x + B.line('v') * q.s, q.y + (/t/.test(r.at) ? r.bh + 0.500 : r.h - r.bh - 0.500) * q.s, 9.6, 9.6, 'Stand the wall up', function () { put('v'); });
      K.hot(X, 'cuth', q.x + (/l/.test(r.at) ? r.bw + 0.500 : r.w - r.bw - 0.500) * q.s, q.y + B.line('h') * q.s, 9.6, 9.6, 'Lay the wall across', function () { put('h'); });
      // the wall goes to the line between squares that is closest to the finger
      var el = K.touch(st, { x: q.x - 7, y: q.y - 5, w: 106 - q.x, h: H + 10, z: 12, on: function () { return X.started() && !X.won() && !X.busy && !X.demo && !B.ended(); }, value: function () { return now == null ? -1 : now; }, want: function (x, y) { if (x > q.x + W + 6) return null; var u = (x - q.x) / q.s, v = (y - q.y) / q.s, i = Math.max(1, Math.min(r.w - 1, Math.round(u))), j = Math.max(1, Math.min(r.h - 1, Math.round(v))); return Math.abs(u - i) <= Math.abs(v - j) * 1.500 ? i : 100 + j; }, set: function (v) { now = v; B.sway(v < 100 ? ['v', v] : ['h', v - 100]); if (d.wall) d.wall = 0; sound('tick'); X.draw(); } });
      if (el) { el.addEventListener('pointerup', function () { if (now == null) return; var w = now < 100 ? 'v' : 'h', k = now % 100; now = null; if (k === B.line(w)) { X.wave += 1; put(w); X.draw(); st.changed(); return; } sound('no'); B.sway([w, k], true); fx.shake(st, 0.400); X.wave += 1; X.say('It tips over! One room still has a bite in it.'); X.draw(); st.changed(); X.later(1500, function () { B.sway(null); }); }); el.addEventListener('pointercancel', function () { now = null; B.sway(null); X.draw(); }); }
      return { draw: function () { move(); B.draw(); }, miss: B.miss, win: B.win,
        point: function () { if (B.ended()) return null; if (!d.wall) return X.teach >= 1 || X.help ? X.help ? [q.x + B.line('v') * q.s + 1, q.y + H / 2 + 5] : [94, 56] : null; if (!X.help) return X.teach >= 1 && !d.a ? [25, 105] : null; var p = plan(r, d.wall); return d.a !== p.a.length ? [cell(G[0], p.a.length - 1)[0] + 4, cell(G[0], p.a.length - 1)[1] + 6] : d.b !== p.b.length ? [cell(G[1], p.b.length - 1)[0] + 4, cell(G[1], p.b.length - 1)[1] + 6] : null; } };
    }
  });
  KIND.bite = Object.assign({}, shared, {
    read: function (o, no) { var r = readL(o, no); if (r.t > 70) no('is too big for the tub: at most 70 squares'); return r; },
    data: function () { return { a: 0 }; }, action: 'Pour the cat!', height: 120,
    say: function () { return 'Pull the cat up in the tub. Leave the corner free!'; },
    ask: function (r) { return 'A box, ' + r.h + ' by ' + r.w + '. Biscuit keeps ' + r.bh + ' by ' + r.bw + '. How much cat fits?'; },
    win: function (r) { return r.t + ' in the whole box, ' + r.bw * r.bh + ' for Biscuit: ' + r.ans + ' squares of cat.'; },
    tell: function (r, d) { return d.a === r.t ? null : 'Think of the whole box. Then take away the corner of Biscuit.'; },
    how: function () { return ['Pull the cat up. One square of cat for each square of box.', { at: 2, say: 'The corner with the dog gets no cat.' }]; },
    lesson: function (r) { return ['The whole box is ' + r.h + ' rows of ' + r.w + '. That is ' + r.t + '.', { at: 1, say: 'Biscuit sleeps on ' + r.bh + ' rows of ' + r.bw + ': ' + r.bw * r.bh + ' squares.' }, { at: 2, say: 'Take them away: ' + r.t + ' − ' + r.bw * r.bh + ' = ' + r.ans + '.' }]; },
    steps: function (r, slip) { return taps(TUB[0], slip ? r.t : r.ans); }, ready: function (r, d) { return d.a > 0; },
    scene: function (X, V) { var r = X.r, d = X.d, G = taller(TUB, r.t), B = biteScene(X, V, G), move = pulls(X, G, B); return { draw: function () { move(); B.draw(); }, miss: B.miss, win: B.win, point: function () { if (B.ended()) return null; var p = cell(G[0], r.ans - 1); return X.help && d.a !== r.ans ? [p[0] + 4, p[1] + 6] : X.teach >= 1 && !d.a ? [46, 104] : null; } }; }
  });

  S.shell.add('liquidcats', function (spec) {
    TIME = spec.time === 'night' ? 'night' : 'day'; var on = function (key) { return function (G) { var f = KIND[G.r.kind][key]; return typeof f === 'function' ? f(G.r) : f; }; };
    return K.build('liquidcats', spec, {
      picks: ['🧶', '🐟', '🎀', '🥛', '🦋', '🧦'], pickKey: 'toys', pickLabel: 'Puddle wants this', lines: ['Pick a present for Puddle!', 'Tap Puddle 3 times. Is he liquid?'], intro: 'Pick a present for Puddle. Then tap him!',
      host: '🐱', hostLabel: 'Puddle the cat', emoji: '🐱', done: 'All cats are poured!', last: 'Last box. You can do it!', askSize: 4.200, cheerAt: [50, 30],
      read: function (o, name) { var no = function (t) { fail('liquidcats', name + ' ' + t); }, k = KIND[o.kind]; if (!k) no('needs `kind`: pull, box, wall or bite'); var r = k.read(o, no); r.kind = o.kind; r.grid = o.grid === true; return r; },
      data: function (G) { return KIND[G.r.kind].data(G.r); }, like: function (r) { return r.kind; },
      say: on('say'), ask: on('ask'), action: on('action'), height: on('height'), win: on('win'), why: on('why'), how: on('how'), lesson: on('lesson'), tell: function (G, d) { return KIND[G.r.kind].tell(G.r, d); },
      steps: function (G, slip) { return KIND[G.r.kind].steps(G.r, slip); }, check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready(r, d); },
      scene: function (X) {
        var V = K.view(X, 0, 23, 100, 97), melt = 0;
        // the warm-up: a cat who gets more liquid with every tap, and ends up in his glass
        var toy = function () { var c = COAT[0], y = [0, 7, 13, 0][melt], s = '<svg viewBox="-28 -30 56 60" style="width:100%;height:100%;overflow:visible;pointer-events:none">' + D.oval(0, 27, 24, 2.500, 'rgba(70,35,60,.2)'); if (melt === 3) s += D.path('M-15 -8h30l-3 35h-24z', '#ffffff', 'opacity=".6"') + D.path('M-13.500 -2h27l-2.300 27h-22.400z', c[0]) + head(0, -8, 13, 0, 'yay'); else s += D.path(['M-13 27q-3 -26 7 -30h12q10 4 7 30z', 'M-19 27q-3 -18 8 -22h22q11 4 8 22z', 'M-26 27q-2 -10 9 -13h34q11 3 9 13z'][melt], c[0], 'stroke="' + c[1] + '" stroke-width=".8"') + D.path(['M-8 27v-5M8 27v-5', 'M-11 27v-4M11 27v-4', 'M-16 27v-3M16 27v-3'][melt], 'none', 'stroke="' + c[1] + '" stroke-width="1"') + D.path(['M12 22q10 -2 7 -14', 'M18 23q9 -2 6 -11', 'M25 25q5 -2 2 -7'][melt], 'none', 'stroke="' + c[1] + '" stroke-width="3"') + head(0, -8 + y, 12, 0, ['calm', 'wow', 'yay'][melt]); return s + D.pic(X.pick(), 23, 21, 11) + '</svg>'; };
        var wait = K.view(X, 22, 34, 56, 60, 5, true), shown = function () { wait.set(X.step() === 0 ? '<g transform="translate(50 64)">' + toy().replace(/^<svg[^>]*>|<\/svg>$/g, '') + '</g>' : ''); }; shown();
        X.play({ html: toy(), w: 56, h: 60, x: 50, y: 64, hand: [58, 78], label: 'Puddle the cat', onTap: function (k, sp) { melt = Math.min(3, k); sp.set({ html: toy(), w: 56, h: 60 }); fx.boom(X.stage, 'splash', 50, 86, { n: 14, colors: [COAT[0][0], COAT[0][2]] }); } });
        var H = KIND[X.r.kind].scene(X, V), was = H.win, toySp = X.stage.sprites.play; H.picked = function () { shown(); if (toySp) toySp.set({ html: toy(), w: 56, h: 60 }); };
        H.win = function () { was(); if (X.index === X.total - 1 && !X.demo) X.sk.after(1900, function () { fx.finale(X, ['#ff9d45', '#ffd45c', '#e4657a', '#8fd8f2']); }); }; return H;
      }
    });
  });
})();
