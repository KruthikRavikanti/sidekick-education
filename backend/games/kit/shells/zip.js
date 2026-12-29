/* Sidekick game shell: zip. Zip Line Rescue, for the Pythagorean theorem (grade 8). It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   A water park at night. The llama is on the roof again. A zip line runs from the roof over the pool to the landing pad, so tower, pool and rope
   make a right triangle, and every side carries its own square: the tower is as wide as it is tall and has 3 × 3 windows, the pool has 4 × 4 lit tiles,
   and on the rope hangs a square sail with one patch for every window and every tile: 9 + 16 = 25 = 5 × 5. A sail with holes sags. A sail that is too small does not reach.
   Give two of the three sides, the child makes the third one with a finger:
     tower: 3, far: 4            pull the rope out along the ground. It hangs down the wall first, so 3 + 4 just touches the pad: that is the known slip.   (5)
     tower: 6, rope: 10          slide the landing pad out. The pool grows with it.   (8)
     far: 12, rope: 13           pull the roof up. The tower grows wider and taller.   (5)
     trap: 7                     what the known slip makes
   While there is help (teach 2 and 1, or after a miss) the third square grows live and fills with patches or tiles. Without help it only shows when the child presses Zip!
   Round keys: two of tower, far, rope (they must make a right triangle with whole sides up to 20), trap; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), rounds (3 to 6), friends (six emoji: who is on the roof). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, sound = K.sound, GOLD = '#ffcf5a', CYAN = '#2ee6d6', ROPE = '#ff5c8a', NIGHT = '#141a45', EMPTY = 'rgba(255,255,255,.10)';
  var clip = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, sq = function (v) { return v + ' × ' + v + ' = ' + v * v; }, sq1 = function (v) { return v + '×' + v + ' = ' + v * v; }, f = function (v) { return v.toFixed(2); };

  K.look('zip', { sound: 'pluck|0', fx: 'whoosh', host: '🧑‍🚒', sleek: { bg: ['#121a4a', '#2a2a6e'], acc: GOLD, acc2: CYAN, light: false, pattern: 'none', crew: { style: 'cap', gear: 'glasses', skin: '#8d5a3b', top: '#ff5c8a' } }, art: function (p) {
    var T = p.T, o = p.top, g = P.grad(['#0f1540', '#2a2470', '#7a3b94', '#f0687e', '#ffb27a']), s = g.def + '<rect width="100" height="' + (o + 84) + '" fill="' + g.url + '"/>' + D.rect(0, o + 84, 100, T, '#191d4c'), i, x, r = 3;
    for (i = 0; i < 44; i++) s += D.circ(p.rnd() * 100, p.rnd() * (o + 34), 0.14 + p.rnd() * 0.34, '#ffffff', 'opacity="' + f(0.3 + p.rnd() * 0.7) + '"'); s += P.moon(14, o - 9, 3.6);
    // the rest of the park: a big wheel, a slide tower, palms, all in the dark
    var wx = 84, wy = o + 52; for (i = 0; i < 12; i++) s += D.line(wx, wy, wx + 15 * Math.cos(i * 0.5236), wy + 15 * Math.sin(i * 0.5236), '#3a2a72', 0.5) + D.circ(wx + 15 * Math.cos(i * 0.5236), wy + 15 * Math.sin(i * 0.5236), 1.1, [GOLD, CYAN, ROPE][i % 3], 'opacity=".9"'); s += D.circ(wx, wy, 15, 'none', 'stroke="#3a2a72" stroke-width=".9"') + D.line(wx, wy, wx - 7, o + 84, '#3a2a72', 1.1) + D.line(wx, wy, wx + 7, o + 84, '#3a2a72', 1.1);
    s += D.path('M46 ' + (o + 84) + 'V' + (o + 50) + 'M46 ' + (o + 51) + 'q14 2 10 9t8 9 -2 9 9 7', 'none', 'stroke="#4a2f80" stroke-width="2.200"'); [[4, 17], [33, 12], [66, 14], [97, 19]].forEach(function (q) { x = q[0]; var y = o + 84 - q[1]; s += D.path('M' + x + ' ' + (o + 84) + 'q1.500 ' + -q[1] / 2 + ' 0 ' + -q[1], 'none', 'stroke="#231a52" stroke-width="1.300"'); for (r = 0; r < 6; r++) s += D.path('M' + x + ' ' + y + 'q' + (r - 2.5) * 1.8 + ' ' + (-3 + Math.abs(r - 2.5)) + ' ' + (r - 2.5) * 3 + ' ' + (0.6 + Math.abs(r - 2.5) * 1.6), 'none', 'stroke="#231a52" stroke-width="1.100"'); });
    return s;
  } });

  // a handle the finger, the robot and the lesson's hand can all drag. rest() says where it waits, pull(x, y) is told where the finger holds it
  var handle = function (X, id, w, h, label, rest, pull) {
    var p = rest(), sp = X.g(X.stage.sprite({ id: id, html: '<div class="lk-hot"></div>', w: w, h: h, x: p[0], y: p[1], z: 12, drag: 'free', label: label })), last = null, from = null;
    var back = function () { p = rest(); sp.setHome(p[0], p[1]); sp.moveTo(p[0], p[1], { jump: true }); }, live = function () { return X.started() && !X.won() && !X.busy; };
    sp.el.addEventListener('pointerdown', function () { last = null; from = live() ? [sp.x, sp.y] : null; }); sp.el.addEventListener('pointermove', function () { if (!from || !live() || (sp.x === from[0] && sp.y === from[1])) return; X.held = true; last = [sp.x, sp.y]; pull(sp.x, sp.y); });
    ['pointerup', 'pointercancel'].forEach(function (t) { sp.el.addEventListener(t, function () { X.held = false; if (from && last) pull(last[0], last[1]); else if (from && t === 'pointerup') X.stage._pick(null); from = last = null; back(); X.draw(); X.stage.changed(); }); });
    sp.rest = back; return sp;
  };
  var run = function (X, ms, step, done) { if (fx.calm) { step(1); if (done) done(); return; } var t0 = null, w = X.wave, tick = function (t) { if (!X.stage.el.isConnected || X.wave !== w) return; if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / ms); step(k); if (k < 1) window.requestAnimationFrame(tick); else if (done) done(); }; window.requestAnimationFrame(tick); };
  var ease = function (k) { k = clip(k, 0, 1); return k * k * (3 - 2 * k); }, part = function (k, a, b) { return clip((k - a) / (b - a), 0, 1); };

  var LAND = ['Landed. It wants to go again.', 'Smooth. No thank you, of course.', 'Dry landing. It already looks at the roof.', 'Down safe. It is asking for a snack.'];
  S.shell.add('zip', function (spec) {
    var NAME = { tower: 'tower', far: 'pool', rope: 'rope' };
    return K.build('zip', spec, {
      picks: ['🦙', '🐐', '🛋️', '🦩', '🐧', '🎸'], pickKey: 'friends', pickLabel: 'This one is on the roof', lines: ['Who is on the roof this time?', 'Ask it to come down. Tap 3 times.'], intro: 'Pick who is on the roof. Ask nicely.',
      host: '🧑‍🚒', hostLabel: 'The night guard', emoji: '🪢', done: 'Everyone is down. The roof is closed now.', last: 'Last one tonight. No help this time.', askSize: 4.1, cheerAt: [28, 32],
      read: function (o, name) {
        var int = function (v) { return typeof v === 'number' && v % 1 === 0 && v >= 1 && v <= 30; }, have = ['tower', 'far', 'rope'].filter(function (k) { return o[k] != null; }), find = ['tower', 'far', 'rope'].filter(function (k) { return o[k] == null; })[0];
        if (have.length !== 2 || !have.every(function (k) { return int(o[k]); })) K.fail('zip', name + ' needs exactly two of `tower`, `far`, `rope`'); var v = find === 'rope' ? Math.sqrt(o.tower * o.tower + o.far * o.far) : Math.sqrt(o.rope * o.rope - (find === 'far' ? o.tower * o.tower : o.far * o.far));
        if (!(v > 0) || v % 1 || v > 20 || !int(o.trap) || o.trap === v) K.fail('zip', name + ': the three sides must be whole numbers up to 20, and the `trap` must not be the answer');
        var t = { tower: o.tower, far: o.far, rope: o.rope }; t[find] = v; return { kind: find, find: find, tower: t.tower, far: t.far, rope: t.rope, ans: v, trap: o.trap, from: find === 'rope' ? t.tower : 1, top: Math.max(o.trap, v) + 2 };
      },
      data: function (G) { return { n: G.r.from }; },
      say: function (G) { return { rope: 'Pull the end of the rope out along the ground.', far: 'Slide the landing pad to where the rope will end.', tower: 'Pull the roof up until the rope fits.' }[G.r.find]; },
      ask: function (G) { var r = G.r; return r.find === 'rope' ? r.tower + ' m up, ' + r.far + ' m over. How long is the rope?' : r.find === 'far' ? 'The rope is ' + r.rope + ' m, the tower ' + r.tower + ' m. How far over is the pad?' : 'The rope is ' + r.rope + ' m, the pad ' + r.far + ' m over. How tall is the tower?'; }, action: 'Zip!',
      win: function (G) { var r = G.r; return 'Yes! ' + r.tower + '×' + r.tower + ' + ' + r.far + '×' + r.far + ' = ' + r.rope * r.rope + ' = ' + r.rope + '×' + r.rope + '.'; },
      why: function (G) { var r = G.r; return r.find === 'rope' ? r.trap + ' m goes down the wall, then over the water. Straight across is shorter. Add the squares, not the sides.' : 'The rope is always the longest side. Take the square you know away from its square.'; },
      how: function (G) { var r = G.r; return r.find === 'rope' ? ['Pull the rope out. A square sail grows on it.', { at: 1, say: 'A patch for every window and every tile. No holes? Zip!' }] : r.find === 'far' ? ['Slide the pad. The pool grows with it.', { at: 1, say: 'The blue patches must fill the pool. No dark tile? Zip!' }] : ['Pull the roof up. The tower grows.', { at: 1, say: 'The yellow patches must light every window. All lit? Zip!' }]; },
      lesson: function (G) {
        var r = G.r, k = r.find === 'far' ? r.tower : r.far; if (r.find === 'rope') return ['Every side has a square. ' + sq1(r.tower) + '. ' + sq1(r.far) + '.', { at: 1, say: 'The rope square needs both: ' + r.tower * r.tower + ' + ' + r.far * r.far + ' = ' + r.rope * r.rope + '. That is ' + r.rope + '×' + r.rope + '.' }];
        return ['The rope is the longest side. It has the biggest square: ' + sq1(r.rope) + '.', { at: 1, say: 'Take away ' + sq1(k) + '. ' + r.ans * r.ans + ' are left. That is ' + r.ans + '×' + r.ans + '!' }];
      },
      steps: function (G, slip) { var r = G.r, v = slip ? r.trap : r.ans, lim = r.find === 'rope' ? v : Math.min(v, r.rope), q = spotOf(r, lim), out = [{ drag: 'end', toXY: q }]; if (v > lim) out.push({ tap: 'more', times: v - lim }); return out; },
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; }, ready: function (r, d) { return d.moved && d.n > 0; },
      scene: scene
    });
  });

  // where everything stands when the unknown side is v long. Up to the length of the rope the picture keeps its size; beyond that the camera steps back
  var geo = function (r, v) {
    var T = r.find === 'tower' ? v : r.tower, F = r.find === 'far' ? v : r.far, R = r.rope, u0, u, ox, w;
    if (r.find === 'tower') { u0 = Math.min(86 / (R + r.far + 0.88 * r.tower), 74 / (R + 0.4 * r.far), 80 / (r.tower + 1.4 * r.far), 8.5); u = v > R ? Math.min(u0, 85 / (v + r.far), 74 / (v + 0.4 * r.far)) : u0; w = (Math.max(v, R) + r.far + (v > R ? 0 : 0.88 * r.tower)) * u; ox = 8 + Math.max(0, 86 - w) / 2 + Math.max(v, R) * u; }
    else { var wide = r.find === 'far' ? Math.max(T + R, 2 * T + r.far) : 2 * T + F; u0 = Math.min(82 / wide, 79 / (T + 1.4 * r.far), 8.5); u = r.find === 'far' && v > R ? Math.min(u0, 82 / (T + v)) : u0; w = (r.find === 'far' ? Math.max(wide, T + v) : wide) * u; ox = 7 + Math.max(0, 84 - w) / 2 + T * u; }
    return { u: u, ox: ox, gy: 107 - 0.4 * r.far * u0, T: T, F: F, R: R };
  };
  var spotOf = function (r, v) { var g = geo(r, v); return r.find === 'rope' ? [g.ox + (v - r.tower) * g.u, g.gy - 1] : r.find === 'far' ? [g.ox + v * g.u + 1.5, g.gy] : [g.ox - Math.min(9, v * g.u / 2), g.gy - v * g.u - 4]; };

  function scene(X) {
    var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 100, 3), W0 = K.view(X, 0, 24, 100, 100, 2, true), act = null, vis = null, on = false, edge = 0, taps = 0, wet = false, need = r.tower * r.tower + r.far * r.far;
    var help = function () { return X.teach >= 1 || X.help || X.won(); }, full = function () { return X.teach >= 2 || X.help || X.won(); };
    var set = function (v) { v = clip(v, 1, r.top); if (r.find === 'rope') v = Math.max(r.tower, v); if (v === d.n) return false; X.wave += 1; act = null; wet = false; d.n = v; d.moved = true; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); return true; };
    var by = function (k) { return function () { var v = d.n + k; if (v < (r.find === 'rope' ? r.tower : 1) || v > r.top) { sound('no'); return; } act = null; wet = false; d.n = v; d.moved = true; sound('pop'); }; };
    // held at the edge of the picture the camera steps back and it goes on growing
    var grow = function () { if (!X.held || !edge || X.won()) { edge = 0; return; } set(d.n + 1); st.after(170, grow); };
    var grip = handle(X, 'end', 17, 15, { rope: 'The end of the rope. Pull it along the ground', far: 'The landing pad. Slide it', tower: 'The roof. Pull it up' }[r.find], function () { return spotOf(r, d.n); }, function (x, y) {
      var g = geo(r, d.n), v = r.find === 'rope' ? r.tower + Math.round((x - g.ox) / g.u) : r.find === 'far' ? Math.round((x - 1.5 - g.ox) / g.u) : Math.round((g.gy - 4 - y) / g.u);
      if (r.find === 'far' && x > 89.5 && d.n >= r.rope || r.find === 'tower' && y < 32 && d.n >= r.rope) { if (!edge && X.held) { edge = 1; st.after(260, grow); } return; } edge = 0; set(v);
    });
    X.key('less', '−', 12, 13, false, 'One meter less', by(-1), 6, 117.500, 10); X.key('more', '+', 88, 13, false, 'One meter more', by(1), 6, 117.500, 10);
    X.play({ html: '<div style="width:100%;height:100%"></div>', w: 50, h: 40, x: 50, y: 56, label: 'The one on the roof', hand: [62, 66], onTap: function (n) { taps = n; fx.note(st, 66, 38, ['No.', 'Still no.', 'Zip line?'][n - 1], '#ffffff'); sound(n < 3 ? 'no' : 'toot'); hello(); } });
    var hello = function () { if (X.step() > 1) { W0.set(''); return; } var i, s = D.rect(18, 70, 64, 60, '#2c2f74', 2) + D.rect(14, 67, 72, 5, '#474bb0', 1.5); for (i = 0; i < 15; i++) s += D.rect(23 + (i % 5) * 11.4, 77 + Math.floor(i / 5) * 12, 8, 8.4, (i * 7) % 5 ? GOLD : '#1c1f55', 1); W0.set(s + P.glow(50, 60, 26, '#ffd9a0', 0.35) + '<g class="' + (taps ? 'k-shake' : 'k-bob') + '">' + D.pic(X.step() ? X.pick() : '❔', 50, 52, 28) + '</g>'); };

    // ---- the picture
    var tag = function (x, y, t, c, size) { size = size || 4.4; var w = String(t).length * size * 0.56 + 4; x = clip(x, w / 2 + 1, 99 - w / 2); return D.rect(x - w / 2, y - size * 0.86, w, size * 1.7, NIGHT, 1.6, 'stroke="' + c + '" stroke-width=".7"') + K.txt(x, y + size * 0.34, t, size, c); };
    // does it fit? What is asked for against what is there
    var note = function (x, y, slots, have) { return full() ? tag(clip(x, 14, 86), y, slots === have ? 'full!' : slots > have ? (slots - have) + ' dark' : (have - slots) + ' left over', slots === have ? '#8dffb0' : '#ff9db8', 3.4) : ''; };
    // n × n little squares along two directions from a corner, as two paths: those that are on, and those that are not
    var cells = function (n, lit, at, order) { var a = '', b = '', i, j, k, m = 0.09; for (j = 0; j < n; j++) for (i = 0; i < n; i++) { k = order ? order(i, j) : j * n + i; var q = [at(i + m, j + m), at(i + 1 - m, j + m), at(i + 1 - m, j + 1 - m), at(i + m, j + 1 - m)], t = 'M' + q.map(function (p) { return f(p[0]) + ' ' + f(p[1]); }).join('L') + 'z'; if (k < lit) a += t; else b += t; } return [a, b]; };
    // a rope of length L between two points: straight, sagging, or too short to get there
    var deep = 8, hang = function (a, b, L) { var dist = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < dist - 0.05) { var k = L / dist; return { d: 'M' + f(a[0]) + ' ' + f(a[1]) + 'L' + f(a[0] + (b[0] - a[0]) * k) + ' ' + f(a[1] + (b[1] - a[1]) * k), end: [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], sag: 0, short: true }; } var sag = Math.min(Math.sqrt(Math.max(0, 3 * dist * (L - dist) / 8)) * 1.6, 2 * (b[1] + deep - (a[1] + b[1]) / 2)); return { d: 'M' + f(a[0]) + ' ' + f(a[1]) + 'Q' + f((a[0] + b[0]) / 2) + ' ' + f((a[1] + b[1]) / 2 + sag) + ' ' + f(b[0]) + ' ' + f(b[1]), end: b, sag: sag }; };
    var on1 = function (a, h, k) { var b = h.end, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + h.sag]; return [(1 - k) * (1 - k) * a[0] + 2 * k * (1 - k) * m[0] + k * k * b[0], (1 - k) * (1 - k) * a[1] + 2 * k * (1 - k) * m[1] + k * k * b[1]]; };
    var line = function (path, w) { return D.path(path, 'none', 'stroke="#2a0f2c" stroke-width="' + (w + 0.9) + '"') + D.path(path, 'none', 'stroke="' + ROPE + '" stroke-width="' + w + '"') + D.path(path, 'none', 'stroke="#ffd0dd" stroke-width="' + w * 0.3 + '" stroke-dasharray="1.200 1.400"'); };

    var paint = function (v) {
      vis = v; var g = geo(r, v), u = g.u, ox = g.ox, gy = g.gy, N = Math.max(1, Math.round(v)), T = g.T, F = g.F, Tn = r.find === 'tower' ? N : T, Fn = r.find === 'far' ? N : F, Ln = r.find === 'rope' ? v : r.rope, Rn = r.find === 'rope' ? N : r.rope, top = gy - T * u, px = ox + F * u, h = 0.4 * F * u, s = '', i, k = act ? act.k : 0, won = X.won(), live = help() && (d.moved || X.won()), show = live || !!act, eps = act ? ease(part(k, 0.02, 0.26)) : 0, fill = act ? part(k, 0.26, 0.62) : 1;
      deep = clip(h * 0.6, 2, 12); var deck = P.grad(['#3b3f96', '#262a6c', '#191d4c']), wall = P.grad(['#5a5fd0', '#3b3fa0', '#2b2e78'], 'flat'), water = P.grad(['#0f7f9a', '#0b5a86']), P0 = [ox, top], P1 = [px, gy];
      s += '<clipPath id="zpC"><rect x="0" y="24" width="100" height="88"/></clipPath>' + deck.def + wall.def + water.def + D.rect(0, gy, 100, 130 - gy, deck.url) + D.rect(0, gy - 0.4, 100, 0.8, '#7a7ff0', 0, 'opacity=".7"');
      // the pool: F tiles along, F tiles deep, seen a little from above
      var pool = function (i2, j2) { var q = j2 / Fn; return [ox + F * u / 2 + (i2 / Fn - 0.5) * F * u * (1 + 0.13 * q), gy + h * (0.92 * q + 0.08 * q * q)]; }, c0 = pool(0, 0), c1 = pool(Fn, 0), c2 = pool(Fn, Fn), c3 = pool(0, Fn), rim = 0.9;
      var wetTiles = r.find === 'far' ? (show ? Math.round((need - r.tower * r.tower) * (live && !act ? 1 : fill)) : 0) : Fn * Fn, pl = cells(Fn, wetTiles, pool); s += '<g clip-path="url(#zpC)">' + D.poly([[c0[0] - rim, c0[1] - 0.3], [c1[0] + rim, c1[1] - 0.3], [c2[0] + rim, c2[1] + rim], [c3[0] - rim, c3[1] + rim]], '#c9d2ff') + D.poly([c0, c1, c2, c3], water.url) + D.path(pl[0], CYAN, 'opacity=".92"') + D.path(pl[1], r.find === 'far' && show ? '#0a2f55' : 'rgba(46,230,214,.34)') + D.line(c0[0] + 1, gy + 0.7, c1[0] - 1, gy + 0.7, '#e9fffb', 0.5, 'opacity=".7"') + '</g>';
      // the tower: as wide as it is tall, one window for every square meter
      var win = function (i2, j2) { return [ox - T * u + i2 * T * u / Tn, gy - j2 * T * u / Tn]; }, litN = r.find === 'tower' ? (show ? Math.round((need - r.far * r.far) * (live && !act ? 1 : fill)) : 0) : Tn * Tn, wd = cells(Tn, litN, win); s += '<g clip-path="url(#zpC)">' + D.rect(ox - T * u - 0.7, top - 0.6, T * u + 0.7, T * u + 0.6, wall.url, 0.5) + D.path(wd[0], GOLD) + D.path(wd[1], r.find === 'tower' && !show ? 'rgba(255,207,90,.3)' : '#1d2160') + D.rect(ox - T * u - 1.8, top - 2.2, T * u + 2.4, 2.2, '#8287ff', 0.7) + '</g>';
      // the landing pad, and the flag beside it
      s += D.oval(px + 3, gy + 0.6, 6, 1.7, '#ffffff') + D.oval(px + 3, gy + 0.5, 4.2, 1.1, ROPE) + D.oval(px + 3, gy + 0.4, 2, 0.5, '#ffffff') + D.line(px + 8.4, gy + 0.5, px + 8.4, gy - 9, '#e6e9ff', 0.6) + D.path('M' + (px + 8.4) + ' ' + (gy - 9) + 'l5 1.700 -5 1.700z', GOLD);
      // the sail: one patch for every window, one for every tile
      var ang = Math.atan2(gy - top, px - ox), e = [Math.cos(ang), Math.sin(ang)], m = [e[1], -e[0]], open = act ? ease(part(k, 0.2, 0.4)) : 1, sail = function (i2, j2) { return [ox + (e[0] * i2 + m[0] * j2 * open) * u * Ln / Rn, top + (e[1] * i2 + m[1] * j2 * open) * u * Ln / Rn]; };
      var sum = '';   // the number on the sail goes over the rope, so no digit hides
      if (show && (!act || k > 0.2)) {
        var all = Rn * Rn, gold = r.tower * r.tower, have = r.find === 'rope' ? Math.round(need * fill) : all, a = cells(Rn, Math.min(have, gold), sail), b = cells(Rn, Math.min(have, all), sail), o = act ? 1 : 0.86, q0 = sail(0, 0), q1 = sail(Rn, 0), q2 = sail(Rn, Rn), q3 = sail(0, Rn);
        if (r.find === 'tower') a = cells(Rn, Math.min(all, need - r.far * r.far), sail); s += '<g clip-path="url(#zpC)" opacity="' + o + '">' + D.poly([q0, q1, q2, q3], '#10143c', 'stroke="#e6e9ff" stroke-width=".8"') + D.path(b[1], EMPTY) + D.path(b[0], CYAN) + D.path(a[0], GOLD) + (won ? D.poly([q0, q1, q2, q3], '#ffffff', 'opacity=".35" class="k-glow"') : '') + '</g>';
        if (r.find === 'rope' && need > all && (!act || k > 0.6)) for (i = 0; i < Math.min(12, need - all); i++) { var zx = clip(q2[0] + 3 + (i * 37) % 17, 4, 97), zy = clip(q2[1] + 5 + (i * 23) % 26, 28, gy - 8); s += '<g class="k-shake" style="animation-delay:-' + f(i * 0.13) + 's">' + D.rect(zx, zy, Math.max(1.6, u * 0.8), Math.max(1.6, u * 0.8), i % 2 ? CYAN : GOLD, 0.3, 'transform="rotate(' + i * 40 + ' ' + zx + ' ' + zy + ')"') + '</g>'; }
        if (full() || X.teach === 1) { var cx = clip((q0[0] + q2[0]) / 2, 14, 86), cy = clip((q0[1] + q2[1]) / 2, 34, gy - 8); sum += tag(cx, cy, full() ? sq(Rn) : Rn + ' × ' + Rn, '#ffffff', 4.2); if (full() && r.find === 'rope') sum += tag(cx, cy + 7.6, all === need ? 'full!' : all > need ? (all - need) + ' holes' : (need - all) + ' left over', all === need ? '#8dffb0' : '#ff9db8', 3.6); }
      }
      // the rope itself: down the wall and along the ground while it is being pulled out, across the pool when it is hung
      var laid = r.find === 'rope' && !act, L = Ln * u, h2 = hang(P0, P1, L), hero = [ox - Math.min(7, T * u * 0.5), top - 7], size = 12, face = X.pick();
      if (laid || (act && r.find === 'rope' && eps < 1)) { var dx = ox + (v - T) * u, ex = dx + (h2.end[0] - dx) * eps, ey = gy - 1 + (h2.end[1] - gy + 1) * eps, corner = [ox + 0.9 + (P0[0] + (h2.end[0] - P0[0]) * 0.5 - ox) * eps, gy - 1 + ((P0[1] + h2.end[1]) / 2 + h2.sag - gy + 1) * eps]; s += line(eps ? 'M' + f(P0[0]) + ' ' + f(P0[1]) + 'Q' + f(corner[0]) + ' ' + f(corner[1]) + ' ' + f(ex) + ' ' + f(ey) : 'M' + f(ox + 0.4) + ' ' + f(top) + 'V' + f(gy - 2) + 'q0 1.100 1.100 1.100H' + f(Math.max(dx, ox + 1.6)), 1.3); if (!eps) { for (i = 1; i < N; i++) s += i < T ? D.circ(ox + 0.4, top + i * u, Math.min(1.1, u * 0.3), '#ffffff', 'stroke="' + ROPE + '" stroke-width=".5"') : D.circ(ox + (i - T) * u, gy - 0.9, Math.min(1.1, u * 0.3), '#ffffff', 'stroke="' + ROPE + '" stroke-width=".5"'); s += '<g class="' + (d.moved ? '' : 'k-glow') + '">' + D.circ(Math.max(dx, ox + 1.4), gy - 1, 2.7, 'none', 'stroke="#ffffff" stroke-width="1.700"') + '</g>' + D.circ(Math.max(dx, ox + 1.4), gy - 1, 2.7, 'none', 'stroke="' + ROPE + '" stroke-width=".7"'); } }
      else if (act || live) { var swing = act && act.swing != null ? act.swing : null; if (swing != null) { var th0 = Math.PI / 2 - ang, th1 = Math.acos(clip(T * u / L, 0, 1)), th = th0 + (th1 - th0) * swing; h2 = { d: 'M' + f(ox) + ' ' + f(top) + 'L' + f(ox + Math.sin(th) * L) + ' ' + f(top + Math.cos(th) * L), end: [ox + Math.sin(th) * L, top + Math.cos(th) * L], sag: 0, short: true }; } s += line(h2.d, 1.3) + D.circ(h2.end[0], h2.end[1], 1.5, '#ffffff', 'stroke="' + ROPE + '" stroke-width=".8"'); }
      else s += D.circ(ox - 2.4, top - 4.6, 3.1, 'none', 'stroke="' + ROPE + '" stroke-width="1.500"') + D.circ(ox - 2.4, top - 4.6, 1.9, 'none', 'stroke="#ffd0dd" stroke-width=".7"');
      s += sum; if (r.find !== 'rope') s += tag(top - 17 < 28 ? hero[0] - 21 : hero[0] - 1, Math.max(28, top - 17), 'rope ' + r.rope + ' m', ROPE, 4); else if (!eps) s += tag(clip(ox + (v - T) * u, 12, 88), gy - 7.6, N + ' m', ROPE, 4.6);
      // numbers for the other sides, and their squares while there is help
      var bx = ox - T * u; s += r.find === 'tower' ? tag(clip(bx - 8, 9, 90), clip(top + 3, 34, 92), N + ' m', GOLD, 4.6) : tag(clip(bx - 1, 9, 90), top + 5, T + ' m', GOLD, 4.2); s += tag(clip(ox + F * u * 1.02, 10, 90), Math.min(108, gy + h + 1), (r.find === 'far' ? N : F) + ' m', CYAN, r.find === 'far' ? 4.6 : 4.2);
      if (live && !(act && act.go)) { var tw = full() ? sq(Tn) : Tn + ' × ' + Tn, pw = full() ? sq(Fn) : Fn + ' × ' + Fn; if (T * u > 11) s += tag(clip(ox - T * u / 2, 13, 90), gy - T * u * 0.42 + (r.find === 'tower' && full() ? -2 : 0), tw, '#ffe9b0', T * u > 20 ? 3.8 : 3.1) + (r.find === 'tower' ? note(ox - T * u / 2, gy - T * u * 0.42 + 5, Tn * Tn, need - r.far * r.far) : ''); if (h > 6) s += tag(clip(ox + F * u / 2, 14, 86), gy + h * 0.42 - (r.find === 'far' && full() ? 2 : 0), pw, '#c9fff8', 3.6) + (r.find === 'far' ? note(ox + F * u / 2, gy + h * 0.42 + 4.6, Fn * Fn, need - r.tower * r.tower) : ''); }
      // who rides
      if (act && act.go) { var way = act.go, pt = way < 1 ? on1(P0, h2, h2.short ? Math.min(0.97, way) : won ? way : way * 0.55) : null, pos = pt ? [pt[0], pt[1] + 5] : won ? [px + 3, gy - 6] : h2.short ? [h2.end[0], h2.end[1] + (act.bath ? -1 : 5)] : on1(P0, h2, 0.55); if (!won && !h2.short && way >= 1) { pos = [clip((ox + px) / 2, 10, 92), gy + h * 0.3 - 2]; s += D.oval(pos[0], pos[1] + 5, 8, 2, '#e9fffb', 'opacity=".85"'); } if (act.bath) s += D.oval(pos[0], gy + 1, 8, 2, '#e9fffb', 'opacity=".85"'); s += '<g class="' + (way >= 1 ? (won ? 'k-bob' : 'k-shake') : '') + '"' + (won ? ' style="animation-duration:.6s"' : '') + '>' + D.pic(face, pos[0], pos[1], size) + '</g>'; }
      else s += D.pic(face, hero[0], hero[1], size) + (wet ? D.path('M' + (hero[0] - 5) + ' ' + (hero[1] - 7) + 'q1 1.600 0 2.400 -1 -.8 0 -2.400zM' + (hero[0] + 5) + ' ' + (hero[1] - 5) + 'q1 1.600 0 2.400 -1 -.8 0 -2.400z', '#8fe9ff') : '');
      s += P.crowd(20, 114.5, 60, 4 + X.index * 3, won, 5 + X.index); V.set(s);
    };
    // numbers glide to where they should be
    var slide = function () { if (vis == null || fx.calm) { paint(d.n); return; } if (on) return; on = true; var tick = function () { if (!st.el.isConnected) return; if (act) { on = false; return; } var dv = d.n - vis; if (Math.abs(dv) < 0.03) { on = false; paint(d.n); return; } paint(vis + dv * 0.34); window.requestAnimationFrame(tick); }; window.requestAnimationFrame(tick); };
    var zip = function (ok) {
      act = { k: 0, go: 0 }; vis = d.n; var g = geo(r, d.n), L = (r.find === 'rope' ? d.n : r.rope) * g.u, dist = Math.hypot(g.F * g.u, g.T * g.u), short = L < dist - 0.05, beat = 0;
      run(X, X.demo ? 1150 : 1900, function (k) { if (!act) return; act.k = k; var b = Math.floor(part(k, 0.26, 0.62) * 8); if (b > beat) { beat = b; sound('tick'); } paint(d.n); }, function () {
        if (!act) return; if (ok) { sound('ding'); fx.flash(st, 'rgba(255,207,90,.5)'); }
        run(X, X.demo ? 650 : ok ? 1000 : 900, function (k) { if (!act) return; act.go = Math.max(0.02, Math.min(1, k * k * 0.6 + k * 0.4)); paint(d.n); }, function () {
          if (!act) return; if (ok) { fx.boom(st, 'confetti', g.ox + g.F * g.u, g.gy - 6, { n: 46, colors: [GOLD, CYAN, ROPE, '#ffffff'] }); fx.boom(st, 'ring', g.ox + g.F * g.u + 3, g.gy - 2, { size: 1.4 }); return; }
          if (!short) { sound('toot'); fx.boom(st, 'splash', clip((g.ox + g.ox + g.F * g.u) / 2, 10, 92), g.gy + 3, { n: 44, size: 1.3 }); fx.shake(st, 0.8); wet = true; return; }
          run(X, 620, function (k) { if (!act) return; act.swing = k * k; paint(d.n); }, function () { if (!act || L < g.T * g.u - 0.1) return; act.bath = true; wet = true; sound('toot'); fx.shake(st, 0.8); fx.boom(st, 'splash', g.ox + Math.sqrt(Math.max(0, L * L - g.T * g.u * g.T * g.u)), g.gy + 1, { n: 40, size: 1.2 }); paint(d.n); });
        });
      });
      return short ? (L < g.T * g.u - 0.1 ? 2 : 1) : 0;
    };
    return {
      picked: hello, begin: hello,
      draw: function () { hello(); if (!X.held) grip.rest(); if (!act) slide(); X.go(!X.demo && (d.moved || X.won()) ? [50, 117.5, 50, 11] : null, 'Zip!'); },
      point: function () { if (d.n === r.ans || act || !(X.teach >= 2 || X.help || (X.teach === 1 && !d.moved))) return null; var q = spotOf(r, d.n); return [q[0] + 3, q[1] + 4]; },
      miss: function () { var short = zip(false); X.sk.after(2900, function () { if (!act || X.won()) return; X.say(short === 2 ? 'Much too short. Now it dangles in the night.' : short ? 'Too short. It never gets to the pad, but it does get a bath.' : r.find === 'rope' && d.n === r.tower + r.far ? 'Too long. Down the wall and over the water is a detour.' : 'Too long. It sags, and the pool has a guest.'); }); X.later(7400, function () { act = null; X.say(X.askFor()); paint(d.n); }); },
      win: function () { zip(true); X.sk.after(X.demo ? 1700 : 2800, function () { if (X.index < X.total - 1 || X.demo) X.say(LAND[X.index % LAND.length]); }); if (X.index === X.total - 1 && !X.demo) X.sk.after(3300, function () { fx.finale(X, [GOLD, CYAN, ROPE, '#ffffff']); }); }
    };
  }
})();
