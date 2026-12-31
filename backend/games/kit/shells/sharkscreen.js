/* Sidekick game shell: sharkscreen. Sunburnt Sharks: a beach where sharks lie in the sun and only their fins stick out, so only the fins burn (grades 6 to 8). It sits on core.js, look.js, pieces.js.
   One blob of sunscreen covers one square. How many squares has the fin? The bottle is filled by hand, then it is rubbed in, whatever the child has poured.
     kind: 'bits', wide: 4, high: 4        a right triangle, half of a wide by high box. The slanted edge cuts squares: drag two cut bits together and they make one whole square.
                    trap: only the squares that are whole. The cut ones stay bare and burn, like a red staircase (the shell counts them)
     kind: 'swing', wide: 8, top: 4, high: 4, lean: 4     an old fin without its tip: a trapezoid, or a parallelogram. wide: the bottom, top: the upper side, lean: how far the upper
                    side starts to the right of the bottom's left end. Hold a corner and swing it round its pin until the fin is a neat box.
                    trap: the box around all of it, its whole width times high. That is far too much, and he looks like a snowman
     still: true    he is asleep: nothing can be moved, only worked out          left: true   (bits) the straight side is on the left
     who: 'Gary'    whose fin it is             done: true   somebody else filled the bottle already, by the mistake. The child mends the amount (say who in the ask)
   Limits: boxes up to 14 wide and 7 high, whole numbers, and the answer must be whole and at most 70.
   Round keys: kind and its keys; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), toys (six emoji for the beach), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#12333f', CREAM = '#fffbe8', BURN = '#ff5b45', SKIN = '#6d8ea6';
  K.look('sharkscreen', { sound: 'pluck|-1', fx: 'splash', sleek: { bg: ['#bfeaf0', '#ffe8c4'], acc: '#ff7043', acc2: '#0f8aa6', light: true, pattern: 'none', crew: { style: 'curls', gear: 'visor', skin: '#8d5a3b', hair: '#1d1a22', top: '#ff7043' } }, art: function (p) {
    var t = p.top, H = p.T, i, s = '', sky = P.grad(['#4fc3dd', '#a8e6ea', '#fff0cf']), sea = P.grad(['#5ccfd6', '#2fb0c7', '#1f93b3']), sand = P.grad(['#fbe3b2', '#eec987']);
    s += sky.def + sea.def + sand.def + D.rect(0, 0, 100, t + 40, sky.url) + P.sun(84, t - 13, 5) + P.cloud(20, t - 10, 0.8) + P.cloud(52, t - 16, 0.6) + P.cloud(66, t + 27, 0.5, '#ffffff', 'opacity=".8"');
    s += D.path('M60 ' + (t + 38) + 'q10 -8 22 -3t22 3z', '#7cc08a') + D.rect(0, t + 37, 100, 70, sea.url); for (i = 0; i < 18; i++) s += D.path('M' + r2(p.rnd() * 96) + ' ' + r2(t + 40 + i * 2.4) + 'q2 -1.200 4 0t4 0', 'none', 'stroke="#ffffff" stroke-width=".35" opacity=".45"');
    return s + D.path('M0 ' + (t + 106) + 'q25 -3 50 0t50 -1V' + H + 'H0Z', sand.url) + D.path('M0 ' + (t + 106) + 'q25 -3 50 0t50 -1', 'none', 'stroke="#ffffff" stroke-width="1.200" opacity=".8"');
  } });

  /* ---- numbers and shapes. A shape is a list of points in squares, x to the right and y up */
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; };
  function r2(v) { return Math.round(v * 100) / 100; }
  var area = function (p) { var s = 0, i, q; for (i = 0; i < p.length; i++) { q = p[(i + 1) % p.length]; s += p[i][0] * q[1] - q[0] * p[i][1]; } return Math.abs(s) / 2; };
  // the part of a shape inside one square (cut on all four sides)
  var clip = function (p, x, y) { [[0, x, 1], [0, x + 1, -1], [1, y, 1], [1, y + 1, -1]].forEach(function (c) { var out = [], i, a, b, da, db; for (i = 0; i < p.length; i++) { a = p[i]; b = p[(i + 1) % p.length]; da = (a[c[0]] - c[1]) * c[2]; db = (b[c[0]] - c[1]) * c[2]; if (da >= -1e-9) out.push(a); if (da > 1e-9 && db < -1e-9 || da < -1e-9 && db > 1e-9) { var k = da / (da - db); out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); } } p = out; }); return p; };
  var turn = function (p, c, deg) { var a = deg * Math.PI / 180, cs = Math.cos(a), sn = Math.sin(a); return p.map(function (q) { var x = q[0] - c[0], y = q[1] - c[1]; return [c[0] + x * cs - y * sn, c[1] + x * sn + y * cs]; }); };
  var middle = function (p) { var x = 0, y = 0; p.forEach(function (q) { x += q[0]; y += q[1]; }); return [x / p.length, y / p.length]; };
  // all squares of some shapes together: [{ x, y, polys, a }], the whole ones first, then the cut ones
  var squares = function (r, shapes) { var out = [], x, y; for (y = 0; y < r.high; y++) for (x = 0; x < r.box; x++) { var polys = shapes.map(function (s) { return clip(s, x, y); }).filter(function (q) { return q.length > 2 && area(q) > 1e-6; }), a = polys.reduce(function (t, q) { return t + area(q); }, 0); if (a > 1e-6) out.push({ x: x, y: y, polys: polys, a: a }); } return out.sort(function (a, b) { return (b.a > 0.999) - (a.a > 0.999) || a.y - b.y || a.x - b.x; }); };
  var tween = function (X, ms, fn, then) { var t0 = 0, dead = false; if (fx.calm || !window.requestAnimationFrame) { fn(1); if (then) then(); return function () {}; } var go = function (t) { if (dead || !X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(go); else if (then) then(); }; window.requestAnimationFrame(go); return function () { dead = true; }; };

  var read = function (o, no) {
    var r = { kind: o.kind, wide: o.wide, high: o.high, still: !!o.still, left: !!o.left, done: !!o.done, who: o.who || 'Gary' }, tri = o.kind === 'bits'; if (!int(o.wide, 2, 14) || !int(o.high, 2, 7)) no('needs `wide` (2 to 14) and `high` (2 to 7)');
    if (tri) { r.box = r.wide; r.shape = r.left ? [[0, 0], [r.wide, 0], [0, r.high]] : [[0, 0], [r.wide, 0], [r.wide, r.high]]; r.ans = r.wide * r.high / 2; }
    else {
      if (!int(o.top, 1, 14) || !int(o.lean, -8, 8)) no('needs `top` and `lean`'); r.top = o.top; r.lean = o.lean; var x0 = Math.min(0, o.lean), x1 = Math.max(o.wide, o.lean + o.top); r.box = x1 - x0; r.shape = [[-x0, 0], [o.wide - x0, 0], [o.lean + o.top - x0, r.high], [o.lean - x0, r.high]]; r.ans = (r.wide + r.top) / 2 * r.high; if (r.box > 14) no('is more than 14 wide');
      // a slanted side: the corner that sticks out turns half round the middle of the side
      r.sides = [[r.shape[0], r.shape[3], 1], [r.shape[1], r.shape[2], -1]].filter(function (q) { return q[0][0] !== q[1][0]; }).map(function (q) { var a = q[0], b = q[1], m = [(a[0] + b[0]) / 2, r.high / 2], low = (b[0] - a[0]) * q[2] > 0, tip = low ? a : b; return { pin: m, tip: tip, piece: [tip, [m[0], tip[1]], m], foot: [m[0], tip[1]] }; }); if (!r.sides.length) no('has no slanted side');
      r.mid = (r.wide + r.top) / 2;
    }
    if (r.ans % 1 || r.ans > 70) no('has the area ' + r.ans + '. Use whole numbers up to 70'); var all = squares(r, [r.shape]); r.whole = all.filter(function (c) { return c.a > 0.999; }).length; r.cut = all.filter(function (c) { return c.a < 0.999; });
    if (tri) { r.trap = r.whole; r.pairs = []; r.cut.forEach(function (c, i) { var j = r.cut.map(function (q) { return q.x === r.wide - 1 - c.x && q.y === r.high - 1 - c.y; }).indexOf(true); if (i < j) r.pairs.push([i, j]); }); r.pairs.sort(function (a, b) { return Math.abs(r.cut[a[0]].x - r.cut[a[1]].x) - Math.abs(r.cut[b[0]].x - r.cut[b[1]].x); }); r.lone = r.cut.length % 2; } else r.trap = r.box * r.high;
    if (r.trap === r.ans || r.trap < 2 || r.trap > 72) no('has the trap ' + r.trap); return r;
  };
  // the shapes as they lie now
  var pieces = function (r, d) {
    if (r.kind === 'bits') { var gone = [], extra = []; d.done.forEach(function (i) { var q = r.pairs[i]; gone.push(q[1]); extra.push(turn(r.cut[q[1]].polys[0], [r.wide / 2, r.high / 2], 180)); }); return { gone: gone, extra: extra }; }
    var body = r.shape.slice(), extra2 = []; r.sides.forEach(function (s, i) { if (d.done.indexOf(i) < 0) return; var at = body.indexOf(s.tip); body.splice.apply(body, [at, 1].concat(r.shape.indexOf(s.tip) % 2 ? [s.foot, s.pin] : [s.pin, s.foot])); extra2.push(turn(s.piece, s.pin, 180)); }); return { body: body, extra: extra2 };
  };
  var cells = function (r, d) { var q = pieces(r, d); if (r.kind === 'swing') return squares(r, [q.body].concat(q.extra)); return squares(r, [r.shape]).map(function (c) { var i = r.cut.map(function (k) { return k.x === c.x && k.y === c.y; }).indexOf(true), e; if (i < 0) return c; if (q.gone.indexOf(i) >= 0) return null; e = d.done.map(function (k) { return r.pairs[k][0]; }).indexOf(i); return e < 0 ? c : { x: c.x, y: c.y, polys: c.polys.concat([q.extra[e]]), a: 1 }; }).filter(Boolean).sort(function (a, b) { return (b.a > 0.999) - (a.a > 0.999) || a.y - b.y || a.x - b.x; }); };

  /* ---- the people of the beach */
  // a whole shark with its fin somewhere on the back. 0, 0 is on the water line, right under the fin
  var body = function (o) {
    var g = P.grad([P.light(SKIN, 0.18), SKIN, P.dark(SKIN, 0.18)]), s = g.def, cool = o.mood === 'cool', ow = o.mood === 'ow';
    s += D.path('M30 6Q40 2 43 -4Q44 4 42 9Q45 14 44 19Q38 14 30 12Z', g.url) + D.path('M-36 10Q-32 0 -14 -0.500Q12 -1.500 34 7Q14 19 -12 18.500Q-32 18 -36 10Z', g.url) + D.path('M-35 11.500Q-14 22 24 11Q10 19 -12 18.500Q-31 18 -35 11.500Z', '#e6f0f3') + D.path('M-2 14q4 6 12 6 -4 -4 -4 -8z', P.dark(SKIN, 0.22)) + [0, 1, 2].map(function (i) { return D.path('M' + (-9 + i * 2.2) + ' 5q-1.400 3 0 6', 'none', 'stroke="' + P.dark(SKIN, 0.35) + '" stroke-width=".6"'); }).join('');
    s += D.path('M-33 12.800Q-26 ' + (ow ? 10 : 15.500) + ' -18 12', ow ? 'none' : '#7a2b3c', 'stroke="' + INK + '" stroke-width=".7"') + (ow ? '' : D.poly([[-30, 13.3], [-29, 15], [-28, 13.6], [-26.6, 15.2], [-25.6, 13.4], [-24.2, 14.7], [-23.2, 12.9]], '#ffffff'));
    s += cool ? D.path('M-27.500 4.600h12.500l-1.200 4q-2 1.400 -4 0l-1 -2 -1.200 2q-2 1.400 -4 0z', INK) + D.path('M-25.500 5.600l1.600 1.800', 'none', 'stroke="#ffffff" stroke-width=".5"') : o.asleep ? D.path('M-23.500 7q1.500 1.300 3 0', 'none', 'stroke="' + INK + '" stroke-width=".8"') : D.circ(-22, 6.6, 1.9, '#ffffff') + D.circ(-22.3 + (ow ? 0.2 : 0), 6.6, ow ? 0.6 : 0.95, INK) + D.path(ow ? 'M-24.500 4.200l4 1' : 'M-24 4.200q2 -1.200 4 0', 'none', 'stroke="' + INK + '" stroke-width=".6"');
    return s;
  };
  // guests who are done float in the distance, with a creamy fin and a toy
  var guests = function (X) { var n = Math.min(5, X.memo.wins || 0), s = '', i, x; for (i = 0; i < n; i++) { x = [8, 72, 24, 56, 40][i]; s += '<g class="k-bob" style="animation-delay:-' + i * 0.5 + 's">' + D.path('M' + (x - 5) + ' 47.500q5 -3.400 11 0z', SKIN) + D.poly([[x, 46], [x + 3.4, 42], [x + 3.8, 46]], CREAM) + D.pic(X.pick(), x - 3.4, 43.6, 5) + '</g>' + D.path('M' + (x - 7) + ' 48q3.500 -1.200 7 0t7 0', 'none', 'stroke="#ffffff" stroke-width=".6"'); } return s; };
  var label = function (x, y, t, c, size) { size = size || 4.6; var w = String(t).length * size * 0.6 + 3; return D.rect(x - w / 2, y - size * 0.82, w, size * 1.5, c || '#ffffff', size * 0.42) + K.txt(x, y + size * 0.33, t, size, INK); };

  var tidyBox = function (r) { return r.kind === 'bits' ? r.wide + ' × ' + r.high + ' = ' + r.wide * r.high : r.mid + ' × ' + r.high + ' = ' + r.ans; };
  S.shell.add('sharkscreen', function (spec) {
    var moves = function (r) { return r.still ? 0 : r.kind === 'bits' ? r.pairs.length : r.sides.length; };
    return K.build('sharkscreen', spec, {
      picks: ['🛟', '🦆', '🍍', '⛱', '🍉', '🩴'], pickKey: 'toys', pickLabel: 'Take this to the beach', lines: ['What do you take to the beach?', 'Shake the bottle! Tap 3 times.'], intro: 'Pick something for the beach. Then shake the bottle.', host: '🏖️', hostLabel: 'The lifeguard', emoji: '🦈', done: 'Not one burnt fin today!', last: 'Last guest. He is asleep, so no help.', askSize: 4, cheerAt: [42, 40],
      like: function (r) { return r.kind + (r.done ? 'mend' : r.still ? 'still' : r.kind === 'swing' ? (r.wide === r.top ? 'para' : r.sides.length) : ''); },
      read: function (o, name) { var no = function (t) { fail('sharkscreen', name + ' ' + t); }; if (!/^(bits|swing)$/.test(o.kind)) no('needs `kind`: bits or swing'); return read(o, no); },
      data: function (G) { return { n: G.r.done ? G.r.trap : 0, done: [] }; },
      say: function (G) { var r = G.r; return r.done ? 'Look at the fin. Pour in more or take some out.' : r.still ? 'Work out the squares and fill the bottle.' : r.kind === 'bits' ? 'Drag two cut bits together to make a square. Then fill the bottle.' : 'Swing the corner round its pin. Then fill the bottle.'; },
      ask: function (G) { var r = G.r; return r.still ? r.who + ' is asleep, hands off! How many blobs cover the fin?' : 'One blob covers one square. How many for ' + r.who + '’s fin?'; },
      action: 'Rub it in!',
      win: function (G) { var r = G.r; return r.kind === 'bits' ? 'Half of ' + r.wide + ' × ' + r.high + ' is ' + r.ans + '. The cut squares count too.' : 'As a neat box it is ' + tidyBox(r) + ' squares.'; },
      why: function (G) { var r = G.r; return r.kind === 'bits' ? 'You skipped the cut squares, and they got burnt. Two bits make one square.' : 'That is cream for the whole ' + r.box + ' by ' + r.high + ' box. This fin does not fill it.'; },
      tell: function (G, d) { var r = G.r; return d.n === r.trap ? null : d.n < r.ans ? 'Not enough! ' + (r.ans - d.n < 6 ? 'A few squares are' : 'Many squares are') + ' still bare.' : 'Too much cream! Count the squares of the fin again.'; },
      how: function (G) { var r = G.r, m = moves(r); return r.kind === 'bits' ? ['The slanted edge cuts some squares.', { at: 1, say: 'Two bits fit together and make one whole square.' }, { at: m, say: 'Count them all. One blob for each square.' }] : ['Pull the corner. It swings round the pin.', { at: m, say: 'Now it is a box. One blob for each square!' }]; },
      lesson: function (G) {
        var r = G.r, m = moves(r); if (r.kind === 'bits') return r.still ? ['A box around the fin is ' + tidyBox(r) + ' squares.', { at: 2, say: 'The fin is half of the box, cut squares too: ' + r.ans + '.' }] : [r.whole + ' squares are whole. But the cut ones need cream too.', { at: 1, say: 'Two bits fit together. That makes 1 more square.' }, { at: m, say: 'All of it is ' + r.ans + ', half of ' + r.wide + ' × ' + r.high + '.' }];
        var one = r.wide === r.top ? 'What sticks out here is missing there.' : 'Halfway up, the fin is ' + r.mid + ' wide: between ' + r.wide + ' and ' + r.top + '.'; return r.still ? [one, { at: 2, say: 'With its corners swung in, it is a box: ' + tidyBox(r) + '.' }] : [one, { at: m, say: 'Now it is a neat box, ' + r.mid + ' wide and ' + r.high + ' high.' }, { at: m + 2, say: tidyBox(r) + '. So ' + r.ans + ' blobs.' }];
      },
      steps: function (G, slip) { var r = G.r, v = slip ? r.trap : r.ans, out = []; if (r.done) return slip ? [{ tap: 'one' }, { tap: 'less' }] : [{ tap: v > r.trap ? 'one' : 'less', times: Math.abs(v - r.trap) }]; if (!slip && moves(r)) out.push({ tap: 'fit', times: moves(r) }); if (v >= 10) out.push({ tap: 'ten', times: Math.floor(v / 10) }); if (v % 10) out.push({ tap: 'one', times: v % 10 }); return out; },
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; }, ready: function (r, d) { return d.n > 0; },
      scene: function (X) {
        var r = X.r, d = X.d, st = X.stage, bits = r.kind === 'bits', V = K.view(X, 0, 24, 100, 84, 3), V0 = K.view(X, 0, 24, 100, 84, 3, true), WL = 82, U = Math.min(7.5, 72 / r.box, 46 / r.high), OX = 39.5 - r.box * U / 2, BX = 90, B0 = 80, B1 = 38, CAP = 72, show = null, stop = null, hold = null, spin = {}, cx = OX + r.box * U / 2;
        var sx = function (x) { return OX + x * U; }, sy = function (y) { return WL - y * U; }, pts = function (p) { return p.map(function (q) { return [sx(q[0]), sy(q[1])]; }); }, sq = function (p) { return [(p[0] - OX) / U, (WL - p[1]) / U]; };
        var home = function () { if (stop) stop(); stop = null; show = null; };
        var paint = function () {
          var now = { done: d.done.filter(function (k) { return !(spin[k] < 1); }) }, s = guests(X), q = pieces(r, now), i, help = X.demo || X.help, w = show || {}, up = w.up || 0, g = P.grad([P.light(SKIN, 0.32), SKIN]), all = cells(r, now); s += g.def;
          // the box around the fin, and where the bits come from
          if (help || r.still && X.help) s += D.rect(sx(0), sy(r.high), r.box * U, r.high * U, 'rgba(255,255,255,.22)', 0, 'stroke="#ffffff" stroke-width=".6" stroke-dasharray="1.6 1.4"');
          s += '<g transform="translate(0 ' + r2(-up) + ')">';
          if (bits) { s += D.poly(pts(r.shape), 'rgba(18,51,63,.16)', 'stroke="' + P.dark(SKIN, 0.3) + '" stroke-width=".5" stroke-dasharray="1.2 1"'); }
          else s += D.poly(pts(r.shape), 'rgba(18,51,63,.14)', 'stroke="' + P.dark(SKIN, 0.3) + '" stroke-width=".5" stroke-dasharray="1.2 1"');
          // the fin itself, square by square, so that every square can get its cream
          var left = w.k == null ? 0 : d.n * w.k, total = 0; all.forEach(function (c, idx) {
            var on = false, half = false; if (w.k != null) { on = left - total >= c.a - 0.01; half = !on && left - total > 0.05; total += c.a; } var flying = hold && hold.kind === 'bit' && r.cut[hold.i].x === c.x && r.cut[hold.i].y === c.y, bare = w.end && !on; if (flying) return;
            c.polys.forEach(function (p) { if (!bits && r.sides.some(function (z, k) { return spin[k] > 0 && spin[k] < 1 && inside(z.piece, middle(p)); })) return; s += D.poly(pts(p), on ? CREAM : bare ? BURN : half ? '#dfe8e8' : c.a > 0.999 ? (c.polys.length > 1 ? '#9fd0b8' : g.url) : P.light(SKIN, 0.45), 'stroke="' + (on ? '#e7d9a8' : '#ffffff') + '" stroke-width="' + (c.a > 0.999 ? 0.35 : 0.5) + '"' + (bare ? ' class="k-glow"' : '')); }); if (on && c.a > 0.6) s += D.path('M' + (sx(c.x) + U * 0.25) + ' ' + (sy(c.y) - U * 0.4) + 'q' + U * 0.25 + ' ' + -U * 0.35 + ' ' + U * 0.5 + ' 0', 'none', 'stroke="#ecdba0" stroke-width=".6"');
          });
          // a corner on its way round, with its pin
          if (!bits) r.sides.forEach(function (z, k) { var kk = spin[k] || 0, done = now.done.indexOf(k) >= 0; if (!done && kk > 0) { s += D.poly(pts(z.piece), P.mix(SKIN, '#ffffff', 0.75), 'stroke="' + P.dark(SKIN, 0.3) + '" stroke-width=".4" stroke-dasharray="1 1"') + D.poly(pts(turn(z.piece, z.pin, 180 * kk * z.way)), P.light(SKIN, 0.3), 'stroke="#ffffff" stroke-width=".7"'); } if (!r.still && !show) { if (!done && !kk && (X.teach >= 1 || X.help)) s += D.poly(pts(z.piece), 'rgba(255,255,255,.35)', 'class="k-glow"'); s += D.circ(sx(z.pin[0]), sy(z.pin[1]), 1.5, '#ff7043', 'stroke="#ffffff" stroke-width=".5"'); } });
          if (hold && hold.kind === 'bit') { var c0 = r.cut[hold.i], ctr = middle(c0.polys[0]), goal = near(hold.at), p2 = goal ? turn(c0.polys[0], [r.wide / 2, r.high / 2], 180) : c0.polys[0].map(function (q) { return [q[0] - ctr[0] + hold.at[0], q[1] - ctr[1] + hold.at[1]]; }); s += D.poly(pts(p2), '#9fd0b8', 'stroke="#ffffff" stroke-width=".8"'); }
          if (hold && hold.kind === 'fly') s += D.poly(pts(turn(r.cut[hold.i].polys[0], [r.wide / 2, r.high / 2], 180 * hold.k)), '#9fd0b8', 'stroke="#ffffff" stroke-width=".8"');
          if (w.snow) { var a = w.snow, hh = r.high * U; [[0, 0.2, 0.34], [0, 0.62, 0.26], [0, 0.95, 0.19]].forEach(function (z) { s += D.circ(cx + z[0], WL - hh * z[1], Math.max(5, hh * z[2]) * a * 1.25, CREAM, 'stroke="#e7d9a8" stroke-width=".5"'); }); if (a >= 1) s += D.circ(cx - 2.4, WL - hh * 0.99, 0.8, INK) + D.circ(cx + 2.4, WL - hh * 0.99, 0.8, INK) + D.pic('🥕', cx, WL - hh * 0.9, 5) + D.pic('🕊', cx + 1, WL - hh * 1.2 - 5, 8, 'class="k-bob"'); }
          s += P.at(Math.max(36, Math.min(48, cx)) + 2, WL + Math.max(0, 3.500 - up), 0.9, body({ mood: w.mood, asleep: r.still && !show })) + '</g>';
          if (r.still && !show) s += K.txt(9, 93, 'z', 5, '#ffffff') + K.txt(6, 89.500, 'z', 3.800, '#ffffff');
          if (w.end && w.mood === 'ow' && !w.snow) s += '<g class="k-bob" opacity=".8">' + P.cloud(cx - 6, sy(r.high) - 2, 0.4, '#ffffff') + P.cloud(cx + 9, sy(r.high) - 4, 0.3, '#ffffff') + '</g>';
          s += D.path('M0 ' + r2(WL + 1.5) + Array(21).join('q1.25 -1.300 2.5 0t2.5 0') + 'V108H0Z', 'rgba(24,140,176,' + (up > 3 ? 0.34 : 0.52) + ')') + D.path('M0 ' + r2(WL + 1.5) + Array(21).join('q1.25 -1.300 2.5 0t2.5 0'), 'none', 'stroke="#ffffff" stroke-width=".8"');
          // how wide and how high
          if (!show) {
            var by = WL + 5.500, ln = function (a, b, y, t) { return D.line(sx(a) + 0.6, y, sx(b) - 0.6, y, '#ffffff', 0.7) + label((sx(a) + sx(b)) / 2, y, t); }; var boxed = !bits && now.done.length === r.sides.length, x0 = r.kind === 'swing' ? r.shape[0][0] : 0;
            if (boxed) { var xs = r.sides.map(function (z) { return z.pin[0]; }), lo = r.lean ? r.sides[0].pin[0] : x0, hi = r.sides[r.lean ? 1 : 0] ? r.sides[r.lean ? 1 : 0].pin[0] : x0 + r.wide; if (!xs.length) lo = 0; s += ln(lo, hi, by, r.mid); } else s += ln(x0, x0 + r.wide, by, r.wide); if (!bits && !boxed) s += ln(r.shape[3][0], r.shape[2][0], sy(r.high) - 3.600, r.top);
            var hx = bits ? (r.left ? sx(0) - 4 : sx(r.box) + 4) : sx(r.box) + 4; if (hx > 82) hx = sx(0) - 4; s += D.line(hx, sy(0) - 0.5, hx, sy(r.high) + 0.5, '#ffffff', 0.7) + (bits ? '' : D.line(hx, sy(r.high), sx(r.shape[2][0]), sy(r.high), '#ffffff', 0.4, 'stroke-dasharray="1 1"')) + label(hx, (sy(0) + sy(r.high)) / 2, r.high);
          }
          // the bottle: one mark for every ten blobs
          var lev = Math.min(CAP, d.n * (w.k == null ? 1 : 1 - w.k)), yl = B0 - lev * (B0 - B1) / CAP; s += D.oval(BX, B0 + 2.6, 8, 1.3, 'rgba(18,51,63,.25)') + D.rect(BX - 2, B1 - 9, 4, 5, '#ff7043', 0.8) + D.rect(BX - 6.5, B1 - 10.5, 9, 2.4, '#ff7043', 1) + D.rect(BX - 7, B1 - 4, 14, B0 - B1 + 6, 'rgba(255,255,255,.78)', 3, 'stroke="#ff7043" stroke-width=".9"') + (lev ? D.rect(BX - 6, yl, 12, B0 - yl + 1, '#ffd98a', 2) + D.oval(BX, yl, 6, 1.1, '#fff0c2') : ''); for (i = 10; i <= CAP; i += 10) { var y = B0 - i * (B0 - B1) / CAP; s += D.line(BX - 7, y, BX - 3.6, y, INK, 0.5) + K.txt(BX + 3, y + 1.2, i, 3.4, INK); }
          s += D.line(BX - 9.5, yl, BX - 7.4, yl, '#ff7043', 1) + label(BX, B0 + 7, d.n + '', '#ffd23f', 6); V.set(s);
        };
        function inside(p, q) { var i, sgn = 0, a, b, c; for (i = 0; i < p.length; i++) { a = p[i]; b = p[(i + 1) % p.length]; c = (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]); if (Math.abs(c) < 1e-9) continue; if (sgn && (c > 0) !== (sgn > 0)) return false; sgn = c; } return true; }
        // is the bit in the hand close to the bit that it fits?
        function near(at) { var k = pairOf(hold.i), o = r.pairs[k], c; if (!o) return false; c = r.cut[o[0] === hold.i ? o[1] : o[0]]; return Math.hypot(at[0] - c.x - 0.5, at[1] - c.y - 0.5) < 0.95; }
        function pairOf(i) { return r.pairs.map(function (q) { return q[0] === i || q[1] === i; }).indexOf(true); }
        if (!bits) r.sides.forEach(function (z) { z.way = (z.foot[0] - z.tip[0]) * (z.pin[1] - z.foot[1]) > 0 ? -1 : 1; });
        var joined = function (at) { sound('ding'); fx.boom(st, 'spark', at[0], at[1], { n: 14, colors: ['#ffffff', '#ffd23f'] }); d.moved = true; if (d.done.length === moves(r)) X.later(250, function () { X.say(bits ? 'All whole now! How many squares is that?' : 'A neat box! How many squares is that?'); }); };
        var fit = function (k, from) {   // pair k flies together, or corner k swings round by itself
          if (bits) { var i = r.pairs[k][1], c = r.cut[r.pairs[k][0]]; if (from) { d.done = d.done.concat([k]); joined([sx(c.x + 0.5), sy(c.y + 0.5)]); return; } d.done = d.done.concat([k]); hold = { kind: 'fly', i: i, k: 0 }; var me = hold; tween(X, 420, function (q) { if (hold === me) { hold.k = q; paint(); } }, function () { if (hold === me) hold = null; joined([sx(c.x + 0.5), sy(c.y + 0.5)]); paint(); }); return; }
          var z = r.sides[k], a = from || 0; if (d.done.indexOf(k) < 0) d.done = d.done.concat([k]); spin[k] = Math.max(0.001, a); tween(X, 420 * (1 - a) + 60, function (q) { spin[k] = Math.min(0.999, a + (1 - a) * q); if (q < 1) paint(); }, function () { spin[k] = 1; joined([sx(z.pin[0]), sy(z.pin[1])]); fx.note(st, sx(z.pin[0]), sy(r.high) - 2, 'HIHI', '#ffffff'); paint(); st.changed(); });
        };
        var lit = null; var add = function (dv) { return function () { home(); var v = Math.max(0, Math.min(CAP, d.n + dv)); if (v === d.n) { sound('no'); return; } d.n = v; d.moved = true; sound(dv > 0 ? 'pop' : 'tick'); }; };
        var fk = X.key('fit', r.still ? 'Asleep' : bits ? 'Fit 2 bits' : 'Swing it', 17, 30, !r.still, r.still ? 'The shark is asleep' : bits ? 'Fit two cut bits together' : 'Swing a corner round its pin', function () { home(); if (r.still) { sound('no'); X.say('Shh! ' + r.who + ' wakes up grumpy. Work it out.'); return; } hold = null; var k = 0; while (d.done.indexOf(k) >= 0) k += 1; if (k >= moves(r)) { sound('no'); X.say(bits ? 'Every bit has its place. Fill the bottle!' : 'It is a neat box already. Fill the bottle!'); return; } sound('pop'); fit(k, 0); }, 4.4, 115);
        [['less', '−1', 44, -1], ['one', '+1', 65, 1], ['ten', '+10', 87, 10]].forEach(function (q) { X.key(q[0], q[1], q[2], 19.5, false, q[3] < 0 ? 'One blob less' : q[3] === 1 ? 'One blob more' : 'Ten blobs more', add(q[3]), 4.8, 115); });
        // the finger: a cut bit, a corner, or the bottle
        var grabbed = '', side = -1, start = 0, tickle = 0, el = K.touch(st, { x: 1, y: 27, w: 98, h: 79, z: 11, on: function () { return X.started() && !X.won(); },
          start: function (p) {
            home(); grabbed = ''; var q = sq(p), i; if (p[0] > 81) { grabbed = 'bottle'; return; }
            if (r.still) { if (q[0] > 0 && q[0] < r.box && q[1] > -3) { sound('no'); X.say('Shh! ' + r.who + ' is asleep.'); } else K.nope(st, p[0], p[1]); return; }
            if (bits) { var best = -1, e = 1.05; r.cut.forEach(function (c, j) { var k = pairOf(j); if (k < 0 || d.done.indexOf(k) >= 0) return; var m = middle(c.polys[0]), w = Math.hypot(m[0] - q[0], m[1] - q[1]); if (w < e) { e = w; best = j; } }); if (best >= 0) { grabbed = 'bit'; hold = { kind: 'bit', i: best, at: q }; sound('pop'); paint(); return; } }
            else { for (i = 0; i < r.sides.length; i++) if (d.done.indexOf(i) < 0 && !(spin[i] > 0)) { var z = r.sides[i], m2 = middle(z.piece); if (Math.hypot(m2[0] - q[0], m2[1] - q[1]) < 1.7) { grabbed = 'corner'; side = i; start = Math.atan2(q[1] - z.pin[1], q[0] - z.pin[0]); sound('pop'); return; } } }
            // anywhere else on him: he is ticklish
            if (q[0] > -3 && q[0] < r.box + 3 && q[1] > -3 && q[1] < r.high) { tickle += 1; sound('toot'); show = { up: 1.5 }; fx.note(st, p[0], p[1] - 4, ['HIHI', 'STOP IT', 'HAHA'][tickle % 3], '#ffffff'); X.draw(); X.later(700, home); } else K.nope(st, p[0], p[1]);
          },
          value: function () { return d.n; },
          want: function (x, y) {
            if (grabbed === 'bottle') return Math.max(0, Math.min(CAP, Math.round((B0 - y) * CAP / (B0 - B1)))); if (grabbed === 'bit' && hold) { hold.at = sq([x, y]); paint(); } if (grabbed === 'corner') { var z = r.sides[side], q = sq([x, y]), a = Math.atan2(q[1] - z.pin[1], q[0] - z.pin[0]) - start; while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; spin[side] = Math.max(0.001, Math.min(0.99, Math.abs(a) / Math.PI)); paint(); } return null;
          },
          set: function (v) { d.n = v; d.moved = true; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
        if (el) ['pointerup', 'pointercancel'].forEach(function (ev) { el.addEventListener(ev, function () { if (grabbed === 'bit' && hold) { var ok = near(hold.at), k = pairOf(hold.i); hold = null; if (ok) fit(k, 1); else { sound('tick'); } X.draw(); st.changed(); } if (grabbed === 'corner') { if (spin[side] > 0.45) fit(side, spin[side]); else { spin[side] = 0; X.draw(); } } grabbed = ''; }); });
        var toy = function (n) { return '<svg viewBox="-17 -26 34 44" style="pointer-events:none;width:100%;height:100%;overflow:visible"><g transform="rotate(' + [0, -14, 14, 0][n] + ')">' + D.rect(-3, -20, 6, 7, '#ff7043', 1) + D.rect(-9, -23, 13, 4, '#ff7043', 1.6) + D.rect(-10, -13, 20, 28, '#ffffff', 5, 'stroke="#ff7043" stroke-width="1.2"') + D.rect(-8.6, 11 - n * 6, 17.2, 2.6 + n * 6, '#ffd98a', 3) + D.pic('🦈', 0, -3, 13) + '</g>' + (n > 2 ? D.pic(X.pick(), 11, 10, 9) : '') + '</svg>'; };
        X.play({ html: toy(0), w: 58, h: 70, x: 50, y: 66, label: 'The sunscreen bottle', hand: [58, 78], onTap: function (n, sp) { sp.set({ html: toy(n), w: 58, h: 70 }); fx.boom(st, 'splash', 44, 36, { n: 10 + n * 10, colors: [CREAM, '#ffffff', '#ffe9b8'] }); if (n > 2) sound('toot'); } });
        // rub it in: whole squares first, then the cut ones, as far as the cream goes
        var rub = function (good) {
          home(); hold = null; show = { k: 0 }; sound('toot'); var big = d.n > r.ans, q9 = -1; stop = tween(X, 1100, function (k) { show.k = k; var q = Math.floor(k * 9); if (q !== q9) { q9 = q; sound('tick'); if (k < 1) fx.boom(st, 'splash', cx + ((q * 37) % 20 - 10), WL - r.high * U * (0.15 + (q * 0.29) % 0.7), { n: 5, size: 0.7, colors: [CREAM, '#ffffff'] }); } paint(); }, function () {
            show.end = true; if (good) { show.mood = 'cool'; sound('yes'); fx.boom(st, 'splash', cx, WL, { n: 40, size: 1.3 }); stop = tween(X, 900, function (k) { show.up = Math.min(6, k * 8) + Math.sin(k * 14) * (1 - k) * 1.5; paint(); }); return; }
            show.mood = 'ow'; if (big) { sound('chop'); stop = tween(X, 600, function (k) { show.snow = k; paint(); }, function () { sound('toot'); fx.shake(st, 0.8); fx.note(st, cx, sy(r.high) - 6, 'BRRR', '#ffffff'); paint(); }); return; }
            sound('no'); fx.boom(st, 'smoke', cx, sy(r.high * 0.6), { n: 16 }); fx.note(st, cx, sy(r.high) - 4, 'OW OW OW', '#ffd9d2'); stop = tween(X, 700, function (k) { show.up = Math.abs(Math.sin(k * 9.400)) * 5 * (1 - k); paint(); });
          });
        };
        return {
          draw: function () { var all = d.done.length >= moves(r); if (!r.still && all !== lit) { lit = all; fk.set({ html: K.tile(all ? 'All neat' : bits ? 'Fit 2 bits' : 'Swing it', !all, 4.400), w: 30, h: 12 }); } V0.set(X.step() === 0 ? D.poly([[36, 73], [62, 73], [62, 41]], P.light(SKIN, 0.2), 'stroke="#ffffff" stroke-width=".7"') + P.at(50, 76, 1, body({})) : ''); paint(); },
          point: function () { if (show || !X.help && !X.demo && (!X.teach || d.moved)) return null; if (d.done.length < moves(r)) { var k = 0; while (d.done.indexOf(k) >= 0) k += 1; var m = bits ? middle(r.cut[r.pairs[k][1]].polys[0]) : middle(r.sides[k].piece); return [sx(m[0]) + 2, sy(m[1]) + 5]; } return d.n === r.ans ? null : d.n > r.ans ? [46, 120] : r.ans - d.n >= 10 ? [89, 120] : [67, 120]; },
          miss: function () { rub(false); X.later(6500, home); },
          win: function () { rub(true); X.say(r.who + ' is ready for the sun. Look at those shades!'); X.sk.after(1300, function () { fx.fly(st, X.pick(), [96, 60], [cx + 14, WL - 4], { size: 11, high: 26, ms: 700, spin: 360, then: function () { fx.boom(st, 'splash', cx + 14, WL, { n: 20 }); } }); }); if (X.solo) X.sk.after(1900, function () { fx.finale(X, ['#ff7043', '#ffd23f', '#0f8aa6', '#ffffff']); }); },
          begin: function () { X.draw(); }
        };
      }
    });
  });
})();
