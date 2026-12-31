/* Sidekick game shell: dustcastle. Dust Bunny Castle: Count Fluff is a vampire who never dusts, and lightning makes copies of his dust bunnies. It sits on core.js, look.js, pieces.js.
     kind: 'zap', a: 326, b: 4            the standard algorithm, one column after the other, from the right. 6 bunnies stand under the glass dome, one zap makes 4 rows of them on the rug.
     kind: 'zap', a: 36, b: 24            24 of them: first the row for 4, then the row for 20. What makes a ten rides on to the next column and comes late, hair already on end.
     kind: 'zap', a: 247, b: 36, give: true    the Count has done the first row, the child does the second
                                          Late ones belong on the rug, AFTER the zap: 2 × 4 and 2 more. Under the dome they are copied as well: (2 + 2) × 4. That trap makes itself.
     kind: 'rooms', a: 612, b: 48         an estimate. Pull the castle 6 (hundreds) wide and 5 (tens) high, one window is 100 × 10 bunnies. A broken printer prints the real product and
                                          then goes on with nonsense digits (never plain zeros, they would show where to cut): cut the paper where the number fits 30 windows. The trap (the 0 of 30 is taken for one of the zeros, 3,000) makes itself.
   For 'rooms': when the front digits make 10, 20, 30 or 40, the slip is one zero too few. When they do not (6 × 3), the slip is one zero too many (tag adds_zeros_by_habit). Rounding must not change how many digits the product has.
   Round keys: kind, a, b, give; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), snacks (six emoji), place ('lab' or 'yard'), rounds (3 to 6). */
(function () {
  'use strict';
  // the warm-up answers a rub or a pull as well as a tap: that is what a finger does first
  var rub = function (X) { var q = X.stage.sprites.play, el = q && q.el, p = null, go = 0, got = 0; if (!el) return; el.addEventListener('pointerdown', function (e) { p = [e.clientX, e.clientY]; go = got = 0; }); el.addEventListener('pointermove', function (e) { if (!p) return; go += Math.abs(e.clientX - p[0]) + Math.abs(e.clientY - p[1]); p = [e.clientX, e.clientY]; if (go > 80) { go = 0; got += 1; el.click(); } }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { el.addEventListener(n, function () { if (p && !got && go > 14) el.click(); p = null; }); }); };
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#2a2138', PLACE = 'lab', faces = 0, CALM = '#b7a6d8', ZAP = '#ffd23f';
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, com = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var tween = function (X, ms, fn, then) { if (fx.calm) { fn(1); if (then) then(); return; } var t0 = 0, go = function (t) { if (!X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(go); else if (then) then(); }; window.requestAnimationFrame(go); };

  // ---- a dust bunny, about 10 wide and 13 tall at s 1, standing on x, y. zap: hair on end. mood: calm, wow, yay, sleep. n: what one of them is worth (10, 100)
  var bun = function (x, y, s, o) {
    o = o || {}; var c = o.zap ? ZAP : CALM, d = P.dark(c, 0.300), g = P.grad([P.light(c, 0.450), c, P.dark(c, 0.100)], 'ball'), t = g.def, i, a, m = o.mood || 'calm', sp = '';
    if (o.shade !== false) t += D.oval(0, 0, 4.400, 0.700, 'rgba(10,8,25,.3)');
    t += '<g transform="rotate(-9 -2 -8)">' + D.oval(-2, -10.300, 1.250, 3.300, c, 'stroke="' + d + '" stroke-width=".35"') + D.oval(-2, -10, 0.550, 2.200, '#ffc1d5') + '</g><g transform="rotate(' + (o.zap ? 9 : 24) + ' 2 -8)">' + D.oval(2, -10.300, 1.250, 3.300, c, 'stroke="' + d + '" stroke-width=".35"') + D.oval(2, -10, 0.550, 2.200, '#ffc1d5') + '</g>';
    if (o.zap) { for (i = 0; i < 16; i++) { a = i * Math.PI / 8 + 0.200; sp += 'M' + (Math.cos(a) * 3.600).toFixed(2) + ' ' + (-4.300 + Math.sin(a) * 3.600).toFixed(2) + 'L' + (Math.cos(a + 0.050) * (i % 2 ? 6.300 : 5.400)).toFixed(2) + ' ' + (-4.300 + Math.sin(a + 0.050) * (i % 2 ? 6.300 : 5.400) * 0.940).toFixed(2); } t += D.path(sp, 'none', 'stroke="' + d + '" stroke-width=".7"'); }
    else for (i = 0; i < 11; i++) { a = i * Math.PI * 2 / 11; t += D.circ(Math.cos(a) * 3.500, -4.300 + Math.sin(a) * 3.400, 1.250, P.dark(c, 0.070)); }
    t += D.circ(0, -4.300, 4.100, g.url); [-1.450, 1.450].forEach(function (ex) { t += m === 'sleep' || m === 'yay' ? D.path('M' + (ex - 0.800) + ' ' + (m === 'yay' ? -4.500 : -5) + 'q.8 ' + (m === 'yay' ? -1.200 : 1) + ' 1.600 0', 'none', 'stroke="' + INK + '" stroke-width=".55"') : D.circ(ex, -4.900, m === 'wow' ? 1.250 : 1, m === 'wow' ? '#ffffff' : INK) + (m === 'wow' ? D.circ(ex, -4.900, 0.500, INK) : D.circ(ex + 0.300, -5.200, 0.330, '#ffffff')); });
    t += D.path('M-.5 -3.900h1l-.5 .6z', '#ff7fa0') + (m === 'wow' ? D.oval(0, -2.300, 0.700, 0.900, '#6b2342') : D.path('M-.9 -2.800q.45 .6 .9 0q.45 .6 .9 0', 'none', 'stroke="' + INK + '" stroke-width=".4"')) + D.circ(-2.700, -3.600, 0.600, '#ff9fb8', 'opacity=".6"') + D.circ(2.700, -3.600, 0.600, '#ff9fb8', 'opacity=".6"');
    if (o.n > 1) t += D.rect(-3.300, -1.700, 6.600, 2.700, '#ffffff', 1.200, 'stroke="' + d + '" stroke-width=".3"') + K.txt(0, 0.450, o.n, 2.400, INK);
    return P.at(x, y, s, '<g ' + (o.more || '') + '>' + t + '</g>');
  };
  // a tiny one for long rows
  var dot = function (x, y, r, zap) { var c = zap ? ZAP : CALM; return D.path('M' + (x - r * 0.700) + ' ' + (y - r * 0.500) + 'l' + -r * 0.100 + ' ' + -r * 1.100 + 'l' + r * 0.500 + ' ' + r * 0.700 + 'zM' + (x + r * 0.700) + ' ' + (y - r * 0.500) + 'l' + r * 0.100 + ' ' + -r * 1.100 + 'l' + -r * 0.500 + ' ' + r * 0.700 + 'z', c) + D.circ(x, y, r, c, 'stroke="' + (zap ? '#a86c00' : '#6f5c99') + '" stroke-width="' + r * 0.160 + '"') + D.circ(x - r * 0.330, y - r * 0.080, r * 0.150, INK) + D.circ(x + r * 0.330, y - r * 0.080, r * 0.150, INK); };
  // ---- Count Fluff, his head round 0, 0, about 30 wide
  var count = function (mood) {
    var s = '', w = mood === 'wow', y = mood === 'yay'; s += D.path('M-17 24q-3 -18 4 -22l13 8 13 -8q7 4 4 22z', '#7a1f3d') + D.path('M-13 2l13 9 13 -9 3 -8q-16 6 -32 0z', '#c23a5e');
    s += D.path('M-13 -5q-6 -3 -6 -8q4 1 7 4zM13 -5q6 -3 6 -8q-4 1 -7 4z', '#d8e8d0') + D.oval(0, -3, 13, 14, '#e4f1dc') + D.path('M-13.500 -3q-1 -16 13.500 -17t13.500 17q-2.500 -7 -6 -8.500q-4 2 -7.500 6q-3.500 -4 -7.500 -6q-3.500 1.500 -6 8.500z', '#2b2440') + D.path('M5 -18q5 -5 9 -3q-2 3 -5 5z', '#2b2440');
    [-5, 5].forEach(function (x) { s += y ? D.path('M' + (x - 2.500) + ' -2q2.500 -3.500 5 0', 'none', 'stroke="' + INK + '" stroke-width="1.100"') : D.circ(x, -2.500, w ? 3.400 : 2.800, '#ffffff', 'stroke="#b9c9b0" stroke-width=".4"') + D.circ(x + 0.300, -2.300, w ? 1.100 : 1.500, INK); });
    s += D.oval(0, 1.600, 1.500, 1.100, '#c9dabf') + D.oval(-8.500, 2.500, 2, 1.200, '#ffb3bf', 'opacity=".7"') + D.oval(8.500, 2.500, 2, 1.200, '#ffb3bf', 'opacity=".7"');
    s += w ? D.oval(0, 6.200, 2.600, 2.800, '#5a1a35') + D.path('M-2 4.300l.8 1.800 .8 -1.800zM.4 4.300l.8 1.800 .8 -1.800z', '#ffffff') : D.path('M-5 4.300q5 ' + (y ? 7 : 3.600) + ' 10 0z', '#5a1a35') + D.path('M-3.300 4.500l.9 2 .9 -1.900zM1.500 4.600l.9 1.900 .9 -2z', '#ffffff');
    return s + D.path('M-1 12l-6 -3v6zM1 12l6 -3v6z', '#ffd23f') + D.circ(0, 12, 1.500, '#e2a11c');
  };
  // ---- the castle from outside. w and h windows, one each cw by ch. (x, y) is the bottom left. lit: how many are full. over: bunnies burst out of it
  var castle = function (x, y, w, h, cw, ch, lit, o) {
    o = o || {}; var W = w * cw, H = h * ch, g = P.grad(['#6f86a8', '#566a8c', '#435472']), s = g.def, i, j, k = 0; s += D.rect(x - 1.600, y - H - 1.500, W + 3.200, H + 1.500, g.url, 0.600);
    var n = Math.max(2, Math.round((W + 3) / 4)); for (i = 0; i < n; i++) s += D.rect(x - 1.600 + i * (W + 3.200) / n, y - H - 3.700, (W + 3.200) / n * 0.580, 2.600, '#6f86a8', 0.300);
    if (o.roof !== false) [[x + 1.500, 0], [x + W - 1.500, 1]].forEach(function (q) { s += D.rect(q[0] - 2.600, y - H - 8, 5.200, 7, '#6f86a8', 0.400) + D.path('M' + (q[0] - 3.600) + ' ' + (y - H - 7.700) + 'L' + q[0] + ' ' + (y - H - 14.500) + 'L' + (q[0] + 3.600) + ' ' + (y - H - 7.700) + 'z', '#c23a5e') + D.rect(q[0] - 0.700, y - H - 6, 1.400, 2.600, lit > 0 ? '#ffe27a' : '#26324a', 0.700); });
    for (j = 0; j < h; j++) for (i = 0; i < w; i++) { var full = k < Math.floor(lit), part = !full && k < lit, cx = x + (i + 0.500) * cw, by = y - j * ch - ch * 0.120, rw = cw * 0.360, rh = ch * 0.780; s += D.path('M' + (cx - rw) + ' ' + by + 'v' + -(rh - rw) + 'a' + rw + ' ' + rw + ' 0 0 1 ' + rw * 2 + ' 0v' + (rh - rw) + 'z', full || part ? '#ffe27a' : '#26324a', 'stroke="#37486a" stroke-width=".4"'); if (full || part) s += dot(cx, by - rw * 0.900, rw * 0.780, false); k += 1; }
    return s;
  };

  K.look('dustcastle', { world: 'none|none|0||pluck|-4', host: '🐰', fx: 'zing',
    face: function (mood) { var id = 'dcf' + (faces += 1); return '<clipPath id="' + id + '"><circle cx="50" cy="50" r="47"/></clipPath><circle cx="50" cy="50" r="47" fill="#5aa79a"/><g clip-path="url(#' + id + ')">' + P.at(50, 54, 2.250, count(mood === 'yay' ? 'yay' : mood === 'oh' ? 'wow' : 'calm')) + '</g><circle cx="50" cy="50" r="47" fill="none" stroke="#ffffff" stroke-width="4"/>'; },
    art: function (p) {
      var T = p.T, t = p.top, s = '', i, j;
      if (PLACE === 'yard') {
        var g = P.grad(['#10333f', '#1f6169', '#7fb58d']), h = P.grad(['#2f6b52', '#1f4a3d']); s += g.def + h.def + D.rect(0, 0, 100, T, g.url); for (i = 0; i < 34; i++) s += D.circ(p.rnd() * 100, p.rnd() * (t + 30), 0.200 + p.rnd() * 0.350, '#fff8d8', 'opacity=".7"');
        s += P.glow(82, 14, 24, '#fff3cf', 0.500) + P.moon(82, 14, 6.500) + D.path('M20 12q3 -3 5 0q2 -3 5 0q-2 0 -3 2q-1 -1 -2 1q-1 -2 -2 -1q-1 -2 -3 -2zM44 20q2 -2 3.500 0q1.500 -2 3.500 0q-1.500 0 -2 1.500q-.7 -.7 -1.500 .7q-.7 -1.400 -1.500 -.7q-.5 -1.500 -2 -1.500z', '#0b232c');
        s += D.path('M0 ' + (t + 40) + 'Q20 ' + (t + 22) + ' 46 ' + (t + 38) + 'T100 ' + (t + 28) + 'V' + T + 'H0z', '#2a7066') + D.path('M0 ' + (t + 62) + 'Q34 ' + (t + 54) + ' 62 ' + (t + 61) + 'T100 ' + (t + 58) + 'V' + T + 'H0z', h.url); [[92, 60, 1.100], [84, 62, 0.800], [98, 66, 0.900]].forEach(function (q) { s += P.pine(q[0], t + q[1], q[2], '#1f5a4c'); }); return s + P.grass(0, t + 72, 100, '#3f8563', 30);
      }
      var wall = P.grad(['#1d4a50', '#2b666a', '#23565a']), fl = P.grad(['#8a5a3c', '#5f3a28']); s += wall.def + fl.def + D.rect(0, 0, 100, T, wall.url); for (j = 0; j < 12; j++) for (i = 0; i < 7; i++) s += D.rect(i * 17 + (j % 2 ? -8 : 0) + 0.500, j * 9 + 0.500, 16, 8, '#ffffff', 1, 'opacity="' + (0.020 + ((i * 5 + j * 3) % 4) * 0.014) + '"');
      // the window with the storm, cobwebs, candles
      s += D.path('M9 25v-12a9 9 0 0 1 18 0v12z', '#0f2438', 'stroke="#8fb0a8" stroke-width="1.400"') + D.path('M20 8l-4 7h3l-3 7 6 -8.500h-3l3 -5.500z', '#ffe27a', 'class="k-glow"') + D.line(18, 4.500, 18, 25, '#8fb0a8', 0.600) + D.path('M100 0h-20q2 8 8 8q1 7 12 9zM100 0l-14 8M100 0l-5 14M94 0q0 5 6 7M88 0q1 9 12 12', 'none', 'stroke="#d7efe6" stroke-width=".35" opacity=".6"');
      [[4, t + 20], [96, t + 8]].forEach(function (q) { s += P.glow(q[0], q[1] - 6, 14, '#ffcf6b', 0.550) + D.rect(q[0] - 1.200, q[1] - 5, 2.400, 6, '#fff6df', 0.500) + D.path('M' + q[0] + ' ' + (q[1] - 9.500) + 'q2 2.500 0 4.300q-2 -1.800 0 -4.300z', '#ffb02e', 'class="k-glow"') + D.rect(q[0] - 2.600, q[1] + 0.700, 5.200, 1.200, '#caa15a', 0.500); });
      return s + D.rect(0, t + 40, 100, T, fl.url) + D.rect(0, t + 39, 100, 1.800, '#a8744e') + [0, 1, 2, 3, 4, 5].map(function (k) { return D.line(k * 20 - 4, t + 41, k * 26 - 18, T, '#4c2d1f', 0.500, 'opacity=".5"'); }).join('');
    } });

  // the end of a round: everybody goes to bed. k 0 to 1. The castle has 5 by 4 windows for all the beds of the order
  var bedtime = function (ratio, k, side) {
    var s = D.rect(0, 24, 100, 81, '#123a44', 0) + P.moon(86, 36, 5), i, full = Math.min(1, ratio), over = ratio > 1.001 ? Math.min(3, ratio - 1) : 0, sh = over && k > 0.500 ? Math.sin(k * 60) * 0.800 : 0; for (i = 0; i < 18; i++) s += D.circ((i * 37) % 100, 27 + (i * 23) % 30, 0.300, '#fff8d8', 'opacity=".7"'); s += D.path('M0 92Q30 86 60 91T100 89V105H0z', '#2f6b52');
    s += P.at(sh, 0, 1, castle(32, 91, 6, 5, 7, 7.600, 30 * full * Math.min(1, k * 1.700))); var out = over ? Math.round(Math.min(1, Math.max(0, (k - 0.450) * 2.200)) * (18 + 14 * over)) : 0;
    for (i = 0; i < out; i++) { var lay = Math.floor(i / 13), z = i % 13; s += bun(5 + z * 7.500 + (lay % 2) * 3.500, 103 - lay * 5.600 - (z % 3), 0.720, { zap: true, mood: i % 3 ? 'wow' : 'yay', shade: false }); }
    s += P.at(16, over ? 80 - Math.min(1, k * 1.600) * 8 : 86, 0.680, count(over ? 'wow' : ratio < 0.999 ? 'calm' : 'yay')); return s;
  };
  var LINES = { two: 'Too many bunnies! The castle is bursting!', few: 'So many empty beds. Where is everybody?' };

  // ------------------------------------------------------------------ the standard algorithm with late bunnies
  var digs = function (n) { return String(n).split('').reverse().map(Number); };
  // one column: a digit, the late ones, where they went -> how many stand on the rug
  var made = function (a, b, k, where) { return where === 'dome' ? (a + k) * b : a * b + (where === 'rug' ? k : 0); };
  var auto = function (a, b, where) { var A = digs(a), k = 0, out = [], i, v; for (i = 0; i < A.length; i++) { v = made(A[i], b, k, where); out.push({ a: A[i], k: k, v: v }); k = Math.floor(v / 10); } return out; };
  var rowOf = function (cols) { var s = 0, p = 1; cols.forEach(function (c, i) { s += (i === cols.length - 1 ? c.v : c.v % 10) * p; p *= 10; }); return s; };
  var zap = {
    read: function (o, no) {
      if (!int(o.a, 12, 999) || !int(o.b, 2, 99) || o.b % 10 < 2 && o.b < 10) no('needs `a` (12 to 999) and `b` (2 to 99)'); var B = digs(o.b), rows = B.map(function (b, i) { return { b: b, shift: i, give: !!o.give && i === 0 }; }); if (o.give && B.length < 2) no('can only `give` the first row when `b` has two digits'); if (B.some(function (b) { return b < 2; })) no('needs digits from 2 to 9 in `b`');
      var ans = 0, trap = 0; rows.forEach(function (w) { var good = auto(o.a, w.b, 'rug'), bad = auto(o.a, w.b, 'dome'), p = Math.pow(10, w.shift); if (bad.some(function (c) { return c.v > 99; })) no('makes more than 99 in one column when the late ones are copied too'); ans += rowOf(good) * p; trap += rowOf(w.give ? good : bad) * p; }); if (trap === ans) no('has nobody who comes late'); if (ans !== o.a * o.b) no('does not add up');
      return { kind: 'zap', a: o.a, b: o.b, A: digs(o.a), rows: rows, ans: ans, trap: trap, sort: rows.length === 1 ? 'one' : o.give ? 'give' : 'two' };
    },
    data: function () { return { cols: [], late: 'wait', zap: false, ds: '' }; }, action: 'Bedtime!',
    // where the child is now: {row, i, a, b, k} or null when every column is done
    now: function (r, d) { var left = d.cols.length, w; for (w = 0; w < r.rows.length; w++) { if (r.rows[w].give) continue; if (left < r.A.length) return { row: w, i: left, a: r.A[left], b: r.rows[w].b, k: left ? Math.floor(d.cols[d.cols.length - 1].v / 10) : 0, end: left === r.A.length - 1 }; left -= r.A.length; } return null; },
    parts: function (r, d) { var at = 0; return r.rows.map(function (w) { if (w.give) return rowOf(auto(r.a, w.b, 'rug')); var c = d.cols.slice(at, at + r.A.length); at += r.A.length; return c.length === r.A.length ? rowOf(c) : null; }); },
    total: function (r, d) { return zap.parts(r, d).reduce(function (s, v, i) { return s + (v || 0) * Math.pow(10, i); }, 0); },
    say: function () { return 'Pull the lever. Then hang up how many bunnies there are.'; },
    ask: function (r) { return com(r.a) + ' beds on a floor, ' + r.b + ' floors. How many bunnies?'; },
    win: function (r) { return r.a + ' × ' + r.b + ' = ' + com(r.ans) + '. One bunny in every bed!'; },
    why: function () { return 'The late ones had their zap already! Add them after you multiply.'; },
    tell: function (r, d) { if (zap.trap(r, d)) return null; return d.cols.some(function (c) { return c.w === 'dome'; }) ? 'Some late ones were copied too. Multiply first, then add them.' : d.cols.some(function (c) { return c.w === 'wait'; }) ? 'Somebody was left on the shelf. The late ones count too!' : null; },
    how: function (r) { return ['Pull the lever. One zap makes ' + r.b + ' rows.', { at: 1, say: 'Hang up how many: the tens ride on.' }, { at: 3, say: 'Carry the late ones to a place. Then pull again.' }]; },
    lesson: function (r) { var w = r.rows.filter(function (q) { return !q.give; })[0], c = auto(r.a, w.b, 'rug'), n0 = 1 + String(c[0].v).length; return ['First ' + c[0].a + ' × ' + w.b + ' = ' + c[0].v + '. Write ' + c[0].v % 10 + '. The ' + c[1].k + (c[1].k === 1 ? ' ten rides' : ' tens ride') + ' on.', { at: n0, say: 'They had their zap. So they wait on the rug.' }, { at: n0 + 2, say: 'Multiply first: ' + c[1].a + ' × ' + w.b + ' = ' + c[1].a * w.b + '. Then add ' + c[1].k + ': ' + c[1].v + '.' }]; },
    steps: function (r, slip) { var out = []; r.rows.forEach(function (w) { if (w.give) return; auto(r.a, w.b, slip ? 'dome' : 'rug').forEach(function (c) { if (c.k) out.push({ drag: 'late', to: slip ? 'dome' : 'rug' }); out.push({ tap: 'zap' }); String(c.v).split('').forEach(function (n) { out.push({ tap: 'n' + n }); }); }); }); return out; },
    check: function (r, d) { return !zap.now(r, d) && zap.total(r, d) === r.ans; }, trap: function (r, d) { return !zap.now(r, d) && zap.total(r, d) === r.trap; }, ready: function (r, d) { return !zap.now(r, d); },
    scene: function (X, V) {
      var r = X.r, d = X.d, st = X.stage, ph = 'work', k = 0, run = 0, fresh = false, slips = 0, DX = 66, DY = 62, U = [1, 10, 100, 1000];
      // after a miss the columns stay up to the first one where the late ones went astray
      var again = function () { run += 1; ph = 'work'; var bad = -1; d.cols.forEach(function (c, i) { if (bad < 0 && c.w !== 'rug' && c.w !== 'none') bad = i; }); if (bad >= 0) d.cols = d.cols.slice(0, bad); d.late = 'wait'; d.zap = false; d.ds = ''; };
      var now = function () { return zap.now(r, d); }, stop = function () { if (ph !== 'work') again(); }, val = function (q) { return made(q.a, q.b, q.k, d.late); };
      var put = function (w) { stop(); var q = now(); if (!q || !q.k || d.late !== 'wait') return; if (w === 'dome' && d.zap) { X.say('The zap is over. They hop onto the rug.'); w = 'rug'; } d.late = w; d.ds = ''; d.moved = true; sound('pop'); fx.boom(st, 'spark', w === 'dome' ? DX : 50, w === 'dome' ? 50 : 92, { n: 14, colors: [ZAP, '#ffffff'] }); };
      [['dome', 46, 29, 38, 34, 'Under the glass dome'], ['rug', 36, 66, 62, 34, 'The rug']].forEach(function (z) { st.zone({ id: z[0], x: z[1], y: z[2], w: z[3], h: z[4], look: 'ghost', layout: 'free', label: z[5], showLabel: false, onDrop: function (sp) { sp.home(); sp.moveTo(18, 78, { jump: true }); if (X.won() || !X.started() || X.busy) return; X.wave += 1; X.say(X.askFor()); put(z[0]); X.draw(); } }); });
      var late = X.g(st.sprite({ id: 'late', html: '', w: 29, h: 15, x: 18, y: 78, z: 14, drag: true, kind: 'late', label: 'The late ones' })), was = '';
      K.touch(st, { x: 85.5, y: 36, w: 13, h: 26, z: 11, on: function () { return X.started() && !X.won(); }, tap: 'zap', down: 'zap', up: 'zap', left: 'zap', right: 'zap' });   // the lever is really pulled, not only tapped
      K.hot(X, 'zap', 92, 49, 13, 26, 'Pull the lever', function () { stop(); var q = now(); if (!q) { sound('no'); return; } if (d.zap) { sound('no'); X.say('Zapped! Now hang up how many there are.'); return; } d.zap = true; d.ds = ''; d.moved = true; fresh = true; sound('zing'); fx.flash(st, 'rgba(255,240,160,.55)'); fx.shake(st, 0.700); fx.boom(st, 'spark', DX, 46, { n: 40, colors: ['#fff6b0', ZAP, '#ffffff'], size: 1.300 }); fx.boom(st, 'smoke', DX, 62, { n: 8 }); X.sk.after(1000, function () { if (!fresh) return; fresh = false; if (ph === 'work') paint(); }); });
      for (var n = 0; n < 10; n++) (function (n) { X.key('n' + n, String(n), 5 + n * 10, 9.800, false, 'Hang up a ' + n, function () {
        stop(); var q = now(); if (!q) { sound('no'); return; } if (!d.zap) { sound('no'); X.say('Pull the lever first!'); return; } var v = String(val(q)), t = d.ds + n;
        if (v.indexOf(t) !== 0) { if (t.length === 1 && v.length === 2 && t === v[1]) { sound('tick'); d.ds = ''; X.say('Say the whole number: the tens first, then the ones.'); return; } sound('no'); slips += 1; d.ds = ''; var both = String(q.a * q.b + q.k); X.say(d.late === 'wait' && q.k && both.indexOf(t) === 0 ? 'The late ones still wait on the shelf.' : slips > 1 ? (d.late === 'dome' ? 'Rows: ' + q.b + ' times ' + (q.a + q.k) + '. That is ' + v + '.' : q.b + ' rows of ' + q.a + ' make ' + q.a * q.b + (d.late === 'rug' && q.k ? '. Then ' + q.k + ' more.' : '.')) : 'Count again: ' + q.b + ' rows.'); return; }
        d.ds = t; sound('tick'); if (t !== v) return;
        d.cols = d.cols.concat([{ a: q.a, k: q.k, w: q.k ? d.late : 'none', v: +v }]); d.late = 'wait'; d.zap = false; d.ds = ''; slips = 0; fresh = false; sound('ding'); var nx = now(); if (nx && nx.k) fx.fly(st, '', [60, 84], [18, 76], { html: '<svg viewBox="-7 -14 14 15" style="width:100%">' + bun(0, 0, 1, { zap: true }) + '</svg>', size: 12, ms: 420, high: 16 }); if (!nx) X.say('All done! Time for bed.'); else if (nx.k && X.teach >= 1 && !X.demo) X.say(nx.k + (nx.i === 1 ? (nx.k === 1 ? ' ten comes' : ' tens come') : (nx.k === 1 ? ' hundred comes' : ' hundreds come')) + ' late, just zapped! Drag them to the dome or the rug.');
      }, 6, 113.500, 13); })(n);
      var undo = X.key('undo', '↩', 18, 27, false, 'Do the last column again', function () { stop(); if (d.zap || d.late !== 'wait' || d.ds) { d.late = 'wait'; d.zap = false; d.ds = ''; } else if (d.cols.length) { d.cols = d.cols.slice(0, -1); } else { sound('no'); return; } d.moved = d.cols.length > 0; sound('tick'); }, 5, 94, 10);
      // the sheet with the sum. It is written from the right, column by column
      var sheet = function (q) {
        var s = D.rect(2.500, 26.500, 31.500, 43, '#fff8e3', 1.500, 'stroke="#caa15a" stroke-width=".7"'), W = 5.600, xr = 29.500, y = 34, A = r.A, i, B = digs(r.b), at = 0, L = 6.200, P2 = zap.parts(r, d), two = r.rows.length > 1, put2 = function (v, sh, yy, c) { digs(v).forEach(function (n, j) { s += K.txt(xr - (j + sh) * W, yy, n, 5.600, c || INK); }); };
        if (q) s += D.rect(xr - q.i * W - 2.700, 28.300, 5.400, 7.400, '#ffe27a', 1.200); A.forEach(function (n, j) { s += K.txt(xr - j * W, y, n, 5.600, INK); }); y += L; B.forEach(function (n, j) { if (q && q.row === j) s += D.circ(xr - j * W, y - 2, 3.300, '#ffe27a'); s += K.txt(xr - j * W, y, n, 5.600, INK); }); s += K.txt(xr - Math.max(A.length, B.length) * W, y, '×', 5, INK) + D.line(5, y + 1.500, 32, y + 1.500, INK, 0.500); y += L + 1.300;
        r.rows.forEach(function (w, wi) { if (w.shift) s += K.txt(xr, y, '0', 5.600, '#8a7f9c'); if (w.give) put2(P2[wi], w.shift, y, '#8a7f9c'); else { var c = d.cols.slice(at, at + A.length); at += A.length; c.forEach(function (e, j) { if (j === A.length - 1) digs(e.v).forEach(function (n, jj) { s += K.txt(xr - (j + jj + w.shift) * W, y, n, 5.600, '#7a1f3d'); }); else s += K.txt(xr - (j + w.shift) * W, y, e.v % 10, 5.600, '#7a1f3d'); }); if (q && q.row === wi) { s += D.rect(xr - (q.i + w.shift) * W - 2.500, y - 4.900, 5, 6, 'none', 1, 'stroke="#c23a5e" stroke-width=".5" stroke-dasharray="1 .8"'); if (d.ds) s += K.txt(xr - (q.i + w.shift) * W - (String(val(q)).length > 1 ? W : 0), y, d.ds, 5.600, '#c23a5e'); } } y += L; });
        if (two) { s += D.line(5, y - 4.600, 32, y - 4.600, INK, 0.500); if (!q) put2(zap.total(r, d), 0, y + 1.300, '#7a1f3d'); } return s;
      };
      var paint = function () {
        if (ph === 'bed') { V.set(bedtime(zap.total(r, d) / r.ans, k)); return; }
        var q = now(), s = '', i, j; s += sheet(q);
        // the shelf for the late ones
        s += D.rect(3, 84.500, 30, 2, '#caa15a', 0.800) + D.line(7, 86, 7, 88.500, '#caa15a', 1) + D.line(29, 86, 29, 88.500, '#caa15a', 1); if (q && !q.k) s += K.txt(18, 81.500, 'nobody late', 3.300, '#ffe9c4');
        // the rug, then the dome and its coil
        s += D.rect(37, 67, 60, 31.500, '#8e2f52', 2) + D.rect(38.200, 68.200, 57.600, 29.100, '#b54a6c', 1.500, 'stroke="#f0c27a" stroke-width=".5" stroke-dasharray="1.500 1"'); for (i = 0; i < 15; i++) s += D.line(37.500 + i * 4.200, 98.500, 37.500 + i * 4.200, 100, '#f0c27a', 0.500);
        var on = d.zap && fresh; s += D.rect(47, 61.500, 38, 4.500, '#5a4636', 1.200) + D.rect(47, 61.500, 38, 1.300, '#8b7058', 0.600) + D.path('M49 62V46a17 17 0 0 1 34 0v16z', on ? 'rgba(255,240,150,.7)' : 'rgba(200,240,245,.24)', 'stroke="#d8f5f2" stroke-width=".9"') + D.path('M53 52v-5q1 -9 8 -11.500', 'none', 'stroke="#ffffff" stroke-width="1.400" opacity=".6"');
        s += D.rect(61, 25.500, 10, 6.500, '#caa15a', 1.500) + K.txt(66, 30.500, '× ' + (q ? q.b : r.rows[r.rows.length - 1].b), 4.800, INK) + D.path('M63 32.500q3 2 6 0M63.500 34.500q2.500 1.600 5 0', 'none', 'stroke="#caa15a" stroke-width=".9"');
        // the lever
        s += D.rect(87, 53, 10, 9, '#5a4636', 1.500) + (d.zap ? D.line(92, 54, 97, 61, '#d8dfe6', 1.500) + D.circ(97, 61.500, 2.500, '#ff5d73') : D.line(92, 54, 92, 41, '#d8dfe6', 1.500) + D.circ(92, 40, 2.900, '#ff5d73', X.started() && q ? 'class="k-bob"' : '') + D.circ(91, 39, 0.800, '#ffffff', 'opacity=".7"')); s += D.arrow(98, 41, 98, 49, '#ffe27a', 0.700, d.zap ? 'opacity="0"' : '');
        if (q) {
          var u = U[q.i], inn = d.late === 'dome' ? q.k : 0, all = q.a + inn; if (!d.zap) { var cols = all <= 3 ? 3 : all <= 8 ? 4 : 6, sz = all <= 4 ? 0.950 : all <= 8 ? 0.800 : 0.560, rr = Math.ceil(all / cols); for (i = 0; i < all; i++) { var row = Math.floor(i / cols), m = Math.min(cols, all - row * cols); s += bun(DX + (i % cols - (m - 1) / 2) * 9.600 * sz, 61.200 - (rr - 1 - row) * 11.500 * sz * 0.900, sz, { zap: i >= q.a, n: u }); } if (!all) s += K.txt(DX, 53, '0', 9, '#d8f5f2'); }
          // what one zap made: a row for each copy, the late ones in yellow
          if (d.zap) { var w = Math.max(all, 1), sx = Math.min(5.400, 54 / w), sy = Math.min(4.600, 22 / q.b), x0 = 67 - (w - 1) / 2 * sx, y0 = 72.500; for (j = 0; j < q.b; j++) { var ln = ''; for (i = 0; i < all; i++) ln += dot(x0 + i * sx, y0 + j * sy, Math.min(sx, sy) * 0.390, i >= q.a); s += fresh && !fx.calm ? '<g class="k-pop" style="animation-delay:' + j * 0.070 + 's">' + ln + '</g>' : ln; } if (!all) s += K.txt(67, 84, q.b + ' × 0', 6, '#ffe9c4'); }
          if (d.late === 'rug') for (i = 0; i < q.k; i++) s += dot(67 - (q.k - 1) / 2 * 5 + i * 5, 95.300, 1.650, true); if (d.zap) s += D.rect(37.500, 100.300, 59, 5.800, '#fff8e3', 1.500) + K.txt(67, 104.600, (inn ? '(' + q.a + ' + ' + q.k + ') × ' + q.b : q.a + ' × ' + q.b + (d.late === 'rug' && q.k ? ' + ' + q.k : '')) + ' = ' + (d.ds || '?') + (u > 1 ? (u === 10 ? ' tens' : ' hundreds') : ''), 4.200, INK);
        } else s += bun(58, 90, 1.200, { mood: 'yay' }) + bun(76, 90, 1.200, { mood: 'yay' }) + bun(67, 93, 1.500, { mood: 'yay', zap: true });
        V.set(s);
        var html = q && q.k ? '<svg viewBox="0 0 29 15" style="width:100%;height:100%;overflow:visible">' + D.rect(0.300, 0.300, 28.400, 14.400, 'rgba(255,248,227,.92)', 3, 'stroke="' + ZAP + '" stroke-width=".8"') + (function () { var o = '', i, sz = q.k <= 4 ? 0.620 : 0.480, per = q.k <= 4 ? 4 : 5, rr2 = Math.ceil(q.k / per); for (i = 0; i < q.k; i++) { var row = Math.floor(i / per), m = Math.min(per, q.k - row * per); o += bun(14.500 + (i % per - (m - 1) / 2) * 5.700, (rr2 > 1 ? 8 : 12.200) + row * 6, sz, { zap: true, mood: 'wow', n: q.k <= 4 ? U[q.i] : 0, shade: false }); } return o; })() + '</svg>' : ''; if (html !== was) { was = html; late.set({ html: html || '<i></i>', w: 29, h: 15 }); } if (X.started()) { if (html && d.late === 'wait' && ph === 'work' && !X.won()) late.show(); else late.hide(); undo.show(); }
      };
      var bed = function (then) { var me = run += 1; ph = 'bed'; k = 0; late.hide(); undo.hide(); sound('whoosh'); tween(X, 2400, function (v) { if (me !== run) return; k = v; paint(); }, function () { if (me === run && then) then(); }); };
      return { draw: paint,
        point: function () { var q = now(); if (!q || !(X.teach >= 1 && d.cols.length < 1 && !d.zap || X.help)) return null; if (q.k && d.late === 'wait') return X.help ? [24, 82] : null; return d.zap ? null : [94, 46]; },
        miss: function () { var few = zap.total(r, d) < r.ans; X.say('Lights out! Is everybody in bed?'); bed(); X.sk.after(1300, function () { if (ph !== 'bed') return; X.say(LINES[few ? 'few' : 'two']); if (!few) { fx.shake(st, 1.300); fx.boom(st, 'smoke', 50, 70, { n: 24, size: 1.500 }); } }); X.later(6000, function () { again(); X.say('Look at the late ones again. Where do they go?'); }); },
        win: function () { X.memo.n = (X.memo.n || 0) + 1; bed(function () { fx.boom(st, 'star', 53, 60, { n: 30 }); X.say('Good night, all ' + com(r.ans) + '!'); }); if (X.solo && !X.demo) fx.finale(X, ['#ffd23f', '#b7a6d8', '#ffffff']); } };
    }
  };

  // ------------------------------------------------------------------ an estimate you can live in, and a printer that cannot stop
  var lead = function (n) { var p = Math.pow(10, String(n).length - 1); return { up: Math.round(n / p), down: Math.floor(n / p), p: p }; };
  var rooms = {
    read: function (o, no) {
      if (!int(o.a, 12, 9999) || !int(o.b, 12, 99)) no('needs `a` (12 to 9999) and `b` (12 to 99)'); var A = lead(o.a), B = lead(o.b), est = A.up * A.p * B.up * B.p, v = o.a * o.b, len = String(v).length; if (A.up > 9 || B.up > 9) no('must not round up to a longer number'); if (String(est).length !== len) no('needs a product with as many digits as the estimate');
      return { kind: 'rooms', a: o.a, b: o.b, A: A, B: B, est: est, v: v, len: len, cell: A.p * B.p, plain: A.up * B.up % 10 !== 0, slip: len + (A.up * B.up % 10 ? 1 : -1), tape: (String(v) + String(v * v * 7 + 13579).slice(1)).slice(0, 8), sort: 'rooms' };
    },
    data: function () { return { w: 1, h: 1, up: false, cut: 0 }; }, action: 'Snip!',
    num: function (r, d) { return d.cut ? +r.tape.slice(0, d.cut) : 0; },
    say: function () { return 'Round both numbers. Pull the castle that big.'; },
    ask: function (r) { return com(r.a) + ' rooms, ' + r.b + ' bunnies in each. About how many bunnies?'; },
    win: function (r) { return com(r.a) + ' × ' + r.b + ' is about ' + com(r.est) + ', so ' + com(r.v) + ' fits.'; },
    why: function (r) { var f = r.A.up * r.B.up; return r.A.up + ' × ' + r.B.up + ' = ' + f + (r.plain ? ' has no 0 of its own. Only the' : ' brings its own 0. The') + ' zeros of ' + com(r.A.up * r.A.p) + ' and ' + r.B.up * r.B.p + ' come after it.'; },
    tell: function (r, d) { return rooms.trap(r, d) ? (d.w === r.A.up && d.h === r.B.up ? null : 'You built ' + d.w + ' × ' + d.h + ' = ' + d.w * d.h + ' windows, and each holds ' + com(r.cell) + '. That is ' + com(d.w * d.h * r.cell) + '.') : d.cut > r.len ? 'Far too many for these windows! One window holds ' + r.A.p + ' × ' + r.B.p + '.' : 'Most windows stay dark. One window holds ' + r.A.p + ' × ' + r.B.p + '.'; },
    how: function (r) { return ['Round both numbers. Pull the castle that wide and that high.', { at: 99, say: 'Then slide the scissors. Cut where the number fits.' }]; },
    lesson: function (r) { var f = r.A.up * r.B.up; return ['About ' + com(r.A.up * r.A.p) + ' × ' + r.B.up * r.B.p + '. That is ' + r.A.up + ' × ' + r.B.up + ' = ' + f + ' windows.', { at: r.A.up + r.B.up - 1, say: 'One window holds ' + r.A.p + ' × ' + r.B.p + ' = ' + com(r.cell) + ' bunnies.' }, { at: r.A.up + r.B.up - 1 + r.len, say: f + ' windows of ' + com(r.cell) + ' make ' + com(r.est) + '. Cut near that!' }]; },
    steps: function (r, slip) { var o = []; if (r.A.up > 1) o.push({ tap: 'wide', times: r.A.up - 1 }); if (r.B.up > 1) o.push({ tap: 'high', times: r.B.up - 1 }); o.push({ tap: 'build' }, { tap: 'right', times: slip ? r.slip : r.len }); return o; },
    check: function (r, d) { return d.up && d.cut === r.len; }, trap: function (r, d) { return d.up && d.cut === r.slip; }, ready: function (r, d) { return d.up && d.cut > 0; },
    scene: function (X, V) {
      var r = X.r, d = X.d, st = X.stage, CW = 5.900, CH = 5, CX = 14, CY = 84, ph = 'work', k = 0, run = 0, TX = 13, TW = 10.300, TY = 98;
      var stop = function () { if (ph !== 'work') { run += 1; ph = 'work'; } }, size = function (w, h) { stop(); w = Math.max(1, Math.min(9, w)); h = Math.max(1, Math.min(9, h)); if (w === d.w && h === d.h) { sound('no'); return; } sound(w + h > d.w + d.h ? 'tick' : 'pop'); d.w = w; d.h = h; d.moved = true; };
      var A = X.key('slim', '◀', 10, 16, false, 'Less wide', function () { size(d.w - 1, d.h); }, 5.500, 114.500), B = X.key('wide', '▶', 27, 16, false, 'Wider', function () { size(d.w + 1, d.h); }, 5.500, 114.500), C = X.key('low', '▼', 45, 16, false, 'Less high', function () { size(d.w, d.h - 1); }, 5.500, 114.500), E = X.key('high', '▲', 62, 16, false, 'Higher', function () { size(d.w, d.h + 1); }, 5.500, 114.500);
      var G = X.key('build', 'Build!', 85, 27, true, 'Build the castle this big', function () {
        stop(); var wa = d.w === r.A.up || d.w === r.A.down, hb = d.h === r.B.up || d.h === r.B.down; if (!wa || !hb) { sound('no'); fx.shake(st, 0.600); X.say(!wa ? com(r.a) + ' is close to how many ' + (r.A.p === 10 ? 'tens' : r.A.p === 100 ? 'hundreds' : 'thousands') + '? That is how wide.' : r.b + ' is close to how many tens? That is how high.'); return; }
        d.up = true; d.cut = 0; sound('ding'); fx.boom(st, 'dust', CX + d.w * CW / 2, CY, { n: 26, size: 1.500 }); fx.punch(st, 40, 70, 1.040); X.say('Oh no, the printer! Cut its paper where the number fits.');
      }, 5, 114.500);
      var L = X.key('left', '◀', 34, 26, false, 'Move the scissors left', function () { snip(d.cut - 1); }, 6, 114.500), R = X.key('right', '▶', 66, 34, true, 'Move the scissors right', function () { snip(d.cut + 1); }, 6, 114.500), Z = X.key('back', '↩', 91, 14, false, 'Back to the castle', function () { stop(); d.up = false; d.cut = 0; sound('tick'); X.say(X.askFor()); }, 5, 114.500);
      function snip(v) { stop(); if (v < 0 || v > 8) { sound('no'); return; } d.cut = v; sound('chop'); }
      K.touch(st, { x: 8, y: 30, w: 58, h: 60, z: 11, on: function () { return X.started() && !X.won() && !d.up; }, at: function () { return ph === 'work' ? [CX + d.w * CW + 1.500, CY - d.h * CH - 1.500] : null; }, dir: 'h', value: function () { return d.w * 10 + d.h; }, want: function (x, y) { return Math.max(1, Math.min(9, Math.round((x - CX - 1) / CW))) * 10 + Math.max(1, Math.min(9, Math.round((CY - y - 1) / CH))); }, set: function (v) { size(Math.floor(v / 10), v % 10); X.draw(); st.changed(); } });
      K.touch(st, { x: 5, y: 91, w: 94, h: 15, z: 11, dir: 'h', on: function () { return X.started() && !X.won() && d.up; }, value: function () { return d.cut; }, want: function (x) { return Math.max(0, Math.min(8, Math.round((x - TX) / TW))); }, set: function (v) { snip(v); X.draw(); st.changed(); } });
      var paint = function () {
        var s = '', i, n = rooms.num(r, d), nw = d.w * d.h, big = d.up, lit = ph === 'fill' ? Math.min(nw, n / r.cell) * Math.min(1, k * 1.600) : 0, over = ph === 'fill' && n / r.cell > nw * 1.500, help = X.help || X.won(), sh = over && k > 0.500 ? Math.sin(k * 70) * 0.700 : 0, UN = { 10: 'tens', 100: 'hundreds', 1000: 'thousands' };
        if (big && !X.won()) s += '';
        s += D.oval(CX + d.w * CW / 2, CY + 0.600, d.w * CW / 2 + 4, 1.400, 'rgba(5,20,20,.35)') + P.at(sh, 0, 1, castle(CX, CY, d.w, d.h, CW, CH, lit));
        // how wide and how high, as round numbers
        var tag = function (x, y, t, w, c) { return D.rect(x - w / 2, y - 3, w, 6, c || '#fff8e3', 2, 'stroke="#caa15a" stroke-width=".5"') + K.txt(x, y + 1.600, t, 4.300, INK); }; if (!big || ph === 'work') s += tag(CX + d.w * CW / 2, CY + 4.300, com(d.w * r.A.p), 17) + tag(CX - 6.500, CY - d.h * CH / 2, String(d.h * r.B.p), 10);
        // the Count's note: what the two numbers are, and what one window holds
        s += D.rect(70.500, 28.500, 27.500, 26, '#fff8e3', 1.500, 'stroke="#caa15a" stroke-width=".6"') + K.txt(84.200, 35, com(r.a) + ' × ' + r.b, r.a > 999 ? 4.300 : 5, INK) + D.path('M81.500 43v-3a2.700 2.700 0 0 1 5.400 0v3z', '#ffe27a', 'stroke="#37486a" stroke-width=".5"') + K.txt(84.200, 47.500, 'holds ' + com(r.A.p) + ' × ' + r.B.p, r.a > 999 ? 2.900 : 3.300, INK) + K.txt(84.200, 52.100, help ? '= ' + com(r.cell) : '= ?', 3.900, '#7a1f3d');
        if (big) s += D.rect(70.500, 56.500, 27.500, 6, '#e8f7ef', 2, 'stroke="#caa15a" stroke-width=".5"') + K.txt(84.200, 60.700, d.w + ' × ' + d.h + (help ? ' = ' + nw : ' windows'), help ? 4.300 : 3.700, INK);
        s += P.at(86, 81.500, 0.500, count(over ? 'wow' : X.won() ? 'yay' : 'calm'));
        // the printer and its paper
        if (big) {
          var pw = 8 * TW + 3; s += D.path('M' + TX + ' ' + (TY - 4.500) + 'h' + pw + 'l-1.500 1.500 1.500 1.500 -1.500 1.500 1.500 1.500 -1.500 1.500 1.500 1.500h-' + pw + 'z', '#ffffff', 'stroke="#c8bfd8" stroke-width=".4"'); for (i = 0; i < 8; i++) { var keep = i < d.cut, left = d.cut - 1 - i; s += K.txt(TX + (i + 0.500) * TW, TY + 2.700, r.tape[i], 7.600, keep || !d.cut ? INK : '#c3bace'); if (keep && left && left % 3 === 0) s += K.txt(TX + (i + 1) * TW, TY + 3, ',', 7.600, INK); }
          s += D.rect(1.500, 91, 11.500, 14, '#7a1f3d', 2) + D.rect(3, 93, 8.500, 3, '#ffd23f', 0.800) + D.circ(4.500, 101.500, 1, '#5ee0a0') + D.circ(8, 101.500, 1, '#ff5d73', 'class="k-glow"') + D.rect(11.500, 93, 2, 10, '#4c1028', 0.600);
          var cx = TX + d.cut * TW; if (d.cut || X.started()) s += D.line(cx, 92, cx, 104.500, '#c23a5e', 0.600, 'stroke-dasharray="1.200 .9"') + D.pic('✂️', cx, 91.500, 7); if (d.cut) { s += D.rect(70.500, 64, 27.500, 7.600, '#ffe27a', 2, 'stroke="#caa15a" stroke-width=".5"') + K.txt(84.200, 69.600, com(n), 5.600, INK); }
        } else s += D.rect(1.500, 97, 0, 0, '#fff');
        // too many: they come out of every window and off the roof
        if (over) { var out = Math.round(Math.min(1, Math.max(0, (k - 0.400) * 2)) * 34); for (i = 0; i < out; i++) { var lay = Math.floor(i / 11); s += bun(5 + (i % 11) * 6.200 + (lay % 2) * 3, CY + 3 - lay * 6.500 + (i % 3), 0.720, { mood: i % 3 ? 'wow' : 'yay', shade: false }); } }
        else if (ph === 'fill' && k > 0.700 && n / r.cell > nw) s += bun(CX + d.w * CW / 2 - 4, CY - d.h * CH - 3, 0.500, { mood: 'sleep' }) + bun(CX + d.w * CW / 2 + 3, CY - d.h * CH - 3, 0.500, { mood: 'sleep' });
        if (ph === 'fill' && !over && k > 0.700 && n / r.cell < nw * 0.500) s += P.at(CX + d.w * CW / 2 + k * 6, CY - d.h * CH * 0.600 + Math.sin(k * 14) * 2, 1, D.path('M0 0q-4 -4 -4.500 0q0 3 4.500 2q4.500 1 4.500 -2q-.5 -4 -4.500 0z', '#d9cfae', 'stroke="#8f835e" stroke-width=".4"'));
        V.set(s); if (X.started()) { [A, B, C, E, G].forEach(function (q) { if (big || X.won()) q.hide(); else q.show(); }); [L, R, Z].forEach(function (q) { if (big) q.show(); else q.hide(); }); }
      };
      var fill = function (then) { var me = run += 1; ph = 'fill'; k = 0; sound('whoosh'); tween(X, 2200, function (v) { if (me !== run) return; k = v; paint(); }, function () { if (me === run && then) then(); }); };
      return { draw: paint,
        point: function () { if (!d.up) return X.teach >= 1 && !d.moved || X.help && !d.moved ? [CX + d.w * CW + 6, CY - d.h * CH + 4] : null; if (X.help) return d.cut < r.len ? [69, 121] : d.cut > r.len ? [36, 121] : null; return X.teach >= 1 && !d.cut ? [69, 121] : null; },
        miss: function () { var n = rooms.num(r, d), win = n / r.cell, all = d.w * d.h; fill(); X.sk.after(1500, function () { if (ph !== 'fill') return; if (win > all) { fx.shake(st, 1.400); fx.boom(st, 'smoke', 34, 70, { n: 26, size: 1.500 }); X.say('They burst out of every window! Far too many.'); } else X.say(win < 1 ? 'Not even one window is full. A moth flies out.' : 'Only ' + (Math.round(win) === 1 ? '1 window' : Math.round(win) + ' windows') + ' of ' + all + '. A moth flies out.'); }); X.later(6000, function () { run += 1; ph = 'work'; X.say('Cut again! The number must fill the windows.'); }); },
        win: function () { fill(function () { fx.boom(st, 'star', 40, 60, { n: 30 }); X.say('The castle is about full. ' + com(r.v) + ' makes sense!'); }); if (X.solo && !X.demo) fx.finale(X, ['#ffd23f', '#7fe0c0', '#ffffff']); } };
    }
  };
  var KIND = { zap: zap, rooms: rooms };

  S.shell.add('dustcastle', function (spec) {
    PLACE = spec.place === 'yard' ? 'yard' : 'lab'; var M = function (G) { return KIND[G.r.kind]; };
    return K.build('dustcastle', spec, {
      picks: ['🥕', '🧀', '🍪', '🥨', '🍄', '🍓'], pickKey: 'snacks', pickLabel: 'A snack for the first bunny', lines: ['Pick a snack for the dust bunny!', 'Rub him 3 times. He is full of static!'], intro: 'Pick a snack for the dust bunny.',
      host: '🐰', hostLabel: 'Count Fluff', emoji: '🐰', done: 'The whole castle snores!', last: 'Last one. You can do it!', askSize: 4.200, cheerAt: [50, 32], finale: 3200, height: 124, like: function (r) { return r.kind + r.sort; },
      read: function (o, name) { var no = function (t) { fail('dustcastle', name + ' ' + t); }; if (!KIND[o.kind]) no('needs `kind`: zap or rooms'); return KIND[o.kind].read(o, no); },
      data: function (G) { return M(G).data(G.r); }, say: function (G) { return M(G).say(G.r); }, ask: function (G) { return M(G).ask(G.r); }, action: function (G) { return M(G).action; }, win: function (G) { return M(G).win(G.r); }, why: function (G) { return M(G).why(G.r); }, tell: function (G, d) { return M(G).tell(G.r, d); },
      how: function (G) { return M(G).how(G.r); }, lesson: function (G) { return M(G).lesson(G.r); }, steps: function (G, slip) { return M(G).steps(G.r, slip); },
      check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready(r, d); },
      scene: function (X) {
        var V = K.view(X, 0, 24, 100, 84, 3), st = X.stage, toy = function (n) { return '<svg viewBox="-9 -15 18 17" style="pointer-events:none;width:100%;height:100%;overflow:visible">' + bun(0, 0, 1 + n * 0.060, { zap: n > 1, mood: n === 0 ? 'calm' : n === 3 ? 'wow' : 'yay' }) + (n < 0 ? '' : D.pic(X.pick(), 6.300, -2, 4.200)) + '</svg>'; }, sync = null;
        if (X.gate) { X.play({ html: toy(0), w: 48, h: 46, x: 50, y: 66, hand: [57, 72], label: 'Rub the dust bunny', onTap: function (n, sp) { sp.set({ html: toy(n), w: 48, h: 46 }); fx.boom(st, 'spark', 50, 60, { n: 10 + n * 10, colors: [ZAP, '#ffffff'] }); X.say(['', 'Fzzt!', 'His hair stands up!', 'Achoo! Dust everywhere!'][n]); } }); rub(X); var idle = K.view(X, 26, 43, 48, 46, 4, true); sync = function () { idle.set(X.step() === 0 ? '<svg x="26" y="43" width="48" height="46" viewBox="-9 -15 18 17" overflow="visible">' + bun(0, 0, 1, {}) + '</svg>' : ''); }; }
        var h = KIND[X.r.kind].scene(X, V), dr = h.draw; h.draw = function () { if (sync) sync(); if (X.started()) dr(); }; return h;
      }
    });
  });
})();
