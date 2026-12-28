/* Sidekick game shell: ferriswheel. A night at the fair. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Turbo the hamster runs inside the hub, so the wheel turns only when the child has done the math. One more ride lights up after every round.
     cars: [7, 8], trap: 54      7 cars of 8 riders. Sweep the wheel to paint it in two colors (5 cars and 2 cars), then set the bell on the tower.
                                 Every car pushes the puck 8 higher. It dings only at 56.
     order: [3, 5, 2], trap: 25  three numbers to multiply. Drag one number onto another to do that pair first. The riders regroup: 3 full tens, or 2 messy fifteens.
     tens: [9, 80]               9 trains, 80 riders in each. Stretch the trains (a car holds ten), then slide 72 to its place: 72 tens is 720.      trap (built in): 72 ones
     trade: [7, 60]              send 7 trains of 6 ten-cars up to the wheels. Ten ten-cars fill a wheel: 100. Then spin the number drums: 420.         trap (built in): 042
   Round keys: one of cars, order, tens, trade; trap (cars and order); teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), snacks (six emoji), sky ('plum', 'teal', 'rose', 'blue'), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound;
  var SKIES = { plum: ['#1b1145', '#5a2a7d', '#c8487e', '#ff9f68'], teal: ['#0b1f47', '#175a7a', '#3fa6a0', '#ffd08a'], rose: ['#2a0f45', '#8a2a6b', '#ff6f7d', '#ffc27a'], blue: ['#0a1240', '#2a3f9a', '#7a6ad8', '#ffa8c0'] };
  var SKY = 'plum', LIT = 0, GOLD = '#ffd23f', BLUE = '#45c4f5', NAVY = '#1c1440';

  /* ------------------------------------------------------------ Turbo, and the fair behind the wheel */
  function face(mood) {
    var a = P.grad(['#ffe0a8', '#eeb163', '#c9823c'], 'ball'), yay = mood === 'yay', oh = mood === 'oh', eye = function (x) { return yay ? '<path d="M' + (x - 7) + ' 50q7 -10 14 0" fill="none" stroke="#2b1a12" stroke-width="4" stroke-linecap="round"/>' : D.oval(x, 48, oh ? 7 : 6, oh ? 9 : 7.5, '#2b1a12') + D.circ(x + 2.2, 45, 2.4, '#fff'); };
    return a.def + D.path('M16 100q2 -22 34 -22t34 22z', '#e63946') + D.path('M40 80l10 7 10 -7 0 12 -10 -5 -10 5z', '#ffd23f') + D.circ(22, 26, 11, '#c9823c') + D.circ(78, 26, 11, '#c9823c') + D.circ(22, 27, 6, '#ffb9a8') + D.circ(78, 27, 6, '#ffb9a8') + D.oval(50, 52, 37, 34, a.url) + D.oval(28, 64, 15, 13, '#fff3dc') + D.oval(72, 64, 15, 13, '#fff3dc') + D.oval(50, 66, 14, 12, '#fff3dc') + D.oval(24, 62, 5, 3.4, 'rgba(255,110,110,.45)') + D.oval(76, 62, 5, 3.4, 'rgba(255,110,110,.45)')
      + D.path('M15 38Q50 16 85 38l-1.6 -9Q50 6 16.6 29z', '#e63946') + D.path('M52 13l-7 9h5l-3 8 9 -10h-5z', '#ffd23f') + eye(37) + eye(63) + D.oval(50, 58, 4, 3, '#7a3b2a') + (oh ? D.oval(50, 70, 5, 6, '#7a2f3a') : '<path d="M42 64q8 ' + (yay ? 14 : 8) + ' 16 0z" fill="#7a2f3a"/><rect x="46.400" y="64.500" width="7.200" height="5.500" rx="1.500" fill="#fff"/>');
  }
  K.look('ferriswheel', { world: 'night|none|0||bell|0', host: '🐹', fx: 'whoosh', face: face, art: function (p) {
    var cover = p.H < 100, LT = cover ? 5 : LIT, c = SKIES[SKY], n = Math.min(1, LT / 5), T = p.T, yb = cover ? 57 : p.top + 97, i, x, s, sky = P.grad([P.mix(c[0], '#070420', n * 0.5), P.mix(c[1], '#150a3a', n * 0.55), P.mix(c[2], '#3a1a5e', n * 0.6), P.mix(c[3], '#7a3a72', n * 0.6)]), gr = P.grad(['#4a2f6b', '#2a1a4a', '#160d30']);
    var on = function (k, body, gx, gy, r, gc) { return (LT > k ? P.glow(gx, gy, r, gc || '#ffe27a', 0.5) : '') + '<g opacity="' + (LT > k ? 1 : 0.26) + '">' + body + '</g>'; };
    s = sky.def + gr.def + '<rect width="100" height="' + T + '" fill="' + sky.url + '"/>'; for (i = 0; i < 44; i++) s += D.circ(p.rnd() * 100, p.rnd() * (yb - 34), 0.14 + p.rnd() * 0.4, '#fff', 'opacity="' + ((0.25 + p.rnd() * 0.5) * (0.4 + n * 0.8)).toFixed(2) + '"');
    s += P.moon(60, p.top - (cover ? 14 : 9), 4.6); if (LT > 4) s += P.beam(30, yb, 6, 10, 16, '#ffe9a8') + P.beam(70, yb, 96, 8, 16, '#a8e9ff');
    // the roller coaster, far away
    var hy = function (q) { return yb - 13 - 8 * Math.sin(q * 0.13 + 0.6) - 4.5 * Math.sin(q * 0.27 + 1); }, rail = '', sup = '', bulbs = ''; for (x = 0; x <= 100; x += 2) { rail += (x ? 'L' : 'M') + x + ' ' + hy(x).toFixed(2); if (x % 4 === 0) { sup += D.line(x, hy(x), x, yb, '#b79be0', 0.35); bulbs += D.circ(x, hy(x) - 0.9, 0.55, ['#ffd23f', '#ff5d73', '#4cc9f0'][x / 4 % 3]); } }
    s += on(2, '<g opacity=".8">' + sup + D.path(rail, 'none', 'stroke="#ff7aa8" stroke-width="1.1"') + (LT > 2 ? bulbs : '') + '</g>', 50, yb - 12, 40, '#ff7aa8');
    s += on(0, P.tent(13, yb + 1, 1.35, '#e63946'), 13, yb - 8, 20);
    // a merry-go-round and a popcorn stand
    var stripes = '', w = 20; for (i = 0; i < 8; i++) stripes += D.poly([[88, yb - 21], [88 - w / 2 + i * w / 8, yb - 13], [88 - w / 2 + (i + 1) * w / 8, yb - 13]], i % 2 ? '#fff6e6' : '#2ec4b6'); for (i = 0; i < 5; i++) stripes += D.line(80 + i * 4, yb - 13, 80 + i * 4, yb - 2, '#ffd23f', 0.6) + p.pic('🐴', 80.5 + i * 4, yb - 6 + (i % 2) * 2, 5);
    s += on(1, stripes + D.rect(77, yb - 2.4, 22, 3.4, '#8a3f9e', 1) + D.circ(88, yb - 21.6, 1, GOLD), 88, yb - 9, 19, '#7af0dc');
    s += on(3, D.rect(43, yb - 10, 13, 11, '#fff6e6', 0.6) + D.rect(43, yb - 10, 2.2, 11, '#e63946') + D.rect(47.300, yb - 10, 2.2, 11, '#e63946') + D.rect(51.600, yb - 10, 2.2, 11, '#e63946') + D.path('M41.500 ' + (yb - 10) + 'h16l-2 -4h-12z', '#e63946') + p.pic('🍿', 49.500, yb - 16, 7), 49, yb - 8, 14);
    s += '<rect y="' + yb + '" width="100" height="' + (T - yb) + '" fill="' + gr.url + '"/>' + D.rect(0, yb, 100, 1, '#7a5aa8'); for (i = 0; i < 12; i++) s += D.oval(6 + i * 8, yb + 4 + (i % 3) * 5, 5, 0.6, [GOLD, '#ff5d73', BLUE][i % 3], 'opacity="' + (0.08 + n * 0.25).toFixed(2) + '"');
    return s;
  } });
  // paint the fair again, one ride brighter
  function relight(X, k) { LIT = k; var sc = X.stage.el.closest && X.stage.el.closest('.sk-stage-wrap'); sc = sc && sc.querySelector('.lk-scene'); if (sc) sc.innerHTML = S.shell.look.paint('ferriswheel', 124); }

  /* ------------------------------------------------------------ painted things */
  var FUR = ['#ffb4a2', '#b8e986', '#ffd6e8', '#a0d8ff', '#ffe28a', '#d9b3ff', '#ffc48c', '#9ff0d8', '#f7a8b8'];
  var head = function (x, y, r, i) { var c = FUR[i % 9]; return D.circ(x - r * 0.7, y - r * 0.75, r * 0.42, P.dark(c, 0.12)) + D.circ(x + r * 0.7, y - r * 0.75, r * 0.42, P.dark(c, 0.12)) + D.circ(x, y, r, c) + D.circ(x - r * 0.36, y - r * 0.05, r * 0.17, '#2b1a3a') + D.circ(x + r * 0.36, y - r * 0.05, r * 0.17, '#2b1a3a'); };
  // riders in rows of `per`, centered on x, the top row at y
  var crowd = function (x, y, n, per, r, seed) { var o = '', i, row, k, m; for (i = 0; i < n; i++) { row = Math.floor(i / per); k = i % per; m = Math.min(per, n - row * per); o += head(x + (k - (m - 1) / 2) * r * 2.25, y + row * r * 2.1, r, i + (seed || 0)); } return o; };
  // one car hanging from (x, y): w wide, with its riders
  function car(x, y, w, n, c, seed, lit) {
    var h = w * 0.36, per = n > 5 ? Math.ceil(n / 2) : n, r = Math.min(w * 0.115, w * 0.82 / per / 2.2), rows = Math.ceil(n / Math.max(1, per));
    return D.line(x, y, x, y + w * 0.2, '#fff', 0.4) + D.path('M' + (x - w * 0.52) + ' ' + (y + w * 0.2) + 'q' + w * 0.52 + ' ' + -w * 0.26 + ' ' + w * 1.04 + ' 0z', c) + D.line(x - w * 0.44, y + w * 0.2, x - w * 0.44, y + w * 0.66, P.dark(c, 0.3), 0.5) + D.line(x + w * 0.44, y + w * 0.2, x + w * 0.44, y + w * 0.66, P.dark(c, 0.3), 0.5) + (n ? crowd(x, y + w * 0.66 - (rows - 0.55) * r * 2.1 - r * 0.2, n, per, r, seed) : '')
      + D.path('M' + (x - w * 0.5) + ' ' + (y + w * 0.62) + 'h' + w + 'q0 ' + h + ' ' + -w * 0.26 + ' ' + h + 'h' + -w * 0.48 + 'q' + -w * 0.26 + ' 0 ' + -w * 0.26 + ' ' + -h + 'z', c) + D.rect(x - w * 0.5, y + w * 0.6, w, w * 0.08, P.light(c, 0.5), 0.4) + (lit ? D.circ(x - w * 0.24, y + w * 0.8, w * 0.045, '#fff') + D.circ(x, y + w * 0.82, w * 0.045, '#fff') + D.circ(x + w * 0.24, y + w * 0.8, w * 0.045, '#fff') : '');
  }
  // the frame of a wheel: two rims, spokes, bulbs
  function frame(cx, cy, R, n, rot, col, lit) { var o = D.circ(cx, cy, R, 'none', 'stroke="' + col + '" stroke-width="' + R * 0.055 + '"') + D.circ(cx, cy, R * 0.8, 'none', 'stroke="' + P.dark(col, 0.2) + '" stroke-width="' + R * 0.03 + '"'), i, a; for (i = 0; i < n; i++) { a = (rot + i * 360 / n - 90) * Math.PI / 180; o += D.line(cx, cy, cx + Math.cos(a) * R, cy + Math.sin(a) * R, P.dark(col, 0.12), R * 0.035); } for (i = 0; i < n * 4; i++) { a = (rot + i * 90 / n - 90) * Math.PI / 180; o += D.circ(cx + Math.cos(a) * R, cy + Math.sin(a) * R, R * 0.03, lit ? ['#fff3b0', '#ff8fa6', '#9be7ff', '#c6ff9e'][i % 4] : 'rgba(255,255,255,.45)'); } return o; }
  // the tower: a scale from 0 to cap, two bars, the puck and the bell
  var TX = 83, TB = 88, TT = 31, tv = function (v, cap) { return TB - (TB - TT) * v / cap; };
  function tower(cap, n, parts, puck, done, tilt) {
    var o = D.path('M' + (TX - 7) + ' ' + (TB + 5) + 'h14l3 4h-20z', '#e63946') + D.rect(TX - 6, TT - 5, 12, TB - TT + 11, '#2a1a5e', 2.4, 'stroke="' + GOLD + '" stroke-width=".7"') + D.rect(TX - 2.6, TT - 1, 5.2, TB - TT + 2, '#0f0830', 1.6), v, y0 = 0, st = cap > 100 ? 20 : 10;
    parts.forEach(function (q) { var a = tv(y0, cap), b = tv(y0 + q[0], cap); o += D.rect(TX - 2.4, b, 4.8, a - b, q[1], 0.6) + D.rect(TX - 1.8, b + 0.4, 1.2, Math.max(0, a - b - 0.8), '#fff', 0.5, 'opacity=".4"'); y0 += q[0]; });
    for (v = 0; v <= cap; v += st / 2) { var y = tv(v, cap), big = v % st === 0; o += D.line(TX - 6, y, TX - (big ? 3 : 4.6), y, '#fff', big ? 0.5 : 0.3); if (big) o += D.text(TX - 7.4, y + 1.3, v, 3.7, '#fff', 'end', NAVY); }
    if (puck != null) o += D.oval(TX, tv(puck, cap) + 0.8, 4, 1.3, '#7a1c2e') + D.oval(TX, tv(puck, cap), 4, 1.3, '#ff5d73');
    var by = tv(n, cap); o += D.line(TX - 5, by, TX + 9, by, '#fff', 0.7) + '<g transform="translate(' + (TX + 10.5) + ' ' + by + ') rotate(' + (tilt || 0) + ')">' + (done ? P.glow(0, 0, 9, '#fff3b0', 0.9) : '') + D.pic('🔔', 0, 0, 9.5) + '</g>'; return o;
  }
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; };
  function party(X, x, y) { var st = X.stage; relight(X, X.index + 1); fx.punch(st, x, y, 1.05); [0, 1, 2, 3].forEach(function (k) { X.sk.after(150 + k * 260, function () { fx.boom(st, 'firework', 14 + k * 23, 30 + (k % 2) * 9, { size: 0.75 }); }); }); if (X.index === X.total - 1) fx.finale(X, [GOLD, '#ff5d73', BLUE, '#7af0dc']); }
  // the warm-up: tap Turbo to make him run
  function warm(X) { var turns = 0; X.play({ html: '<svg viewBox="0 0 100 100"><g class="k-bob">' + D.circ(50, 50, 48, 'rgba(255,255,255,.14)', 'stroke="' + GOLD + '" stroke-width="5"') + '<g transform="translate(16 16) scale(.68)">' + face('idle') + '</g></g></svg>', w: 42, h: 42, x: 50, y: 60, label: 'Turbo the hamster', hand: [60, 74], onTap: function (k, sp) { turns = k; sp.spin(); fx.boom(X.stage, 'spark', 50, 60, { n: 14 * k }); fx.note(X.stage, 66, 42, ['Zoom!', 'Faster!', 'Turbo!'][k - 1], GOLD); } }); }
  // setting the bell: drag it on the tower, or use the four keys
  function bell(X, cap, touched) {
    var d = X.d, st = X.stage, put = function (v) { d.n = Math.max(0, Math.min(cap, v)); d.moved = d.n > 0; touched(); };
    [['lessBig', '−10', 14, -10], ['less', '−1', 38, -1], ['more', '+1', 62, 1], ['moreBig', '+10', 86, 10]].forEach(function (k) { X.key(k[0], k[1], k[2], 21, k[3] > 0, (k[3] > 0 ? 'Bell up by ' : 'Bell down by ') + Math.abs(k[3]), function () { if (d.n + k[3] < 0 || d.n + k[3] > cap) { sound('no'); return; } put(d.n + k[3]); sound(Math.abs(k[3]) > 1 ? 'pop' : 'tick'); }, 5, 109); });
    K.touch(st, { x: 69, y: 26, w: 31, h: 66, z: 11, on: function () { return X.started() && !X.won(); }, value: function () { return d.n; }, want: function (x, y) { return Math.max(0, Math.min(cap, Math.round((TB - y) / (TB - TT) * cap))); }, set: function (v) { put(v); sound('tick'); X.wave += 1; X.say(X.askFor()); X.draw(); st.changed(); } });
  }
  var bellSteps = function (v) { return [{ tap: 'moreBig', times: Math.floor(v / 10) }].concat(v % 10 ? [{ tap: 'more', times: v % 10 }] : []).filter(function (s) { return s.times; }); };
  var bellPoint = function (d, v) { var k = v - d.n; return !k ? null : k >= 10 ? [89, 116] : k > 0 ? [65, 116] : k <= -10 ? [17, 116] : [41, 116]; };

  /* ------------------------------------------------------------ the jobs */
  // a little reason for every sum. It changes from round to round
  var tale = function (G, l) { return l[G.index % l.length]; };
  var JOB = {};
  // ---- a hard fact: paint the wheel in two easy colors, then set the bell
  JOB.cars = {
    lesson: function (r) { var k = Math.min(5, r.c), m = r.c - k; return m ? [r.c + ' cars is hard. Split it: ' + k + ' cars and ' + m + (m === 1 ? ' car.' : ' cars.'), { at: 1, say: 'Gold: ' + k + ' × ' + r.s + ' = ' + k * r.s + '. Blue: ' + m + ' × ' + r.s + ' = ' + m * r.s + '.' }, { at: 2, say: k * r.s + ' and ' + m * r.s + ' make ' + r.ans + '. Bell to ' + r.ans + '!' }] : ['Every car brings ' + r.s + ' riders.', { at: 1, say: r.c + ' × ' + r.s + ' = ' + r.ans + '. Bell to ' + r.ans + '!' }]; },
    read: function (o, name) { var c = o.cars[0], s = o.cars[1]; if (!int(c, 3, 10) || !int(s, 2, 10)) fail('ferriswheel', name + ' needs `cars`: [cars 3 to 10, riders 2 to 10]'); if (!int(o.trap, 1, 100) || o.trap === c * s) fail('ferriswheel', name + ' needs a `trap` from 1 to 100 that is not the answer'); return { c: c, s: s, ans: c * s, trap: o.trap, cap: c * s > 80 || o.trap > 80 ? 100 : 80 }; },
    data: function () { return { k: 0, n: 0 }; }, action: 'Go, Turbo!',
    say: function () { return 'Swipe around the wheel to paint it. Then drag the bell!'; },
    how: function () { return ['Swipe around the wheel to paint it in two colors.', { at: 1, say: 'Gold cars and blue cars. Two easy facts!' }, { at: 2, say: 'Now set the bell to ALL the riders.' }]; },
    ask: function (r, G) { return r.c + ' cars, ' + r.s + ' riders in each. ' + tale(G, ['Popcorn for all!', 'Free balloons for all!', 'Everyone wants a photo!', 'They all want ice cream!', 'A hat for everyone!']) + ' How many riders?'; },
    win: function (r) { return r.c + ' × ' + r.s + ' = ' + r.ans + '. ' + (r.c > 5 ? 5 * r.s + ' and ' + (r.c - 5) * r.s + ' make ' + r.ans + '.' : ''); },
    why: function (r) { return 'Split it up! 5 cars of ' + r.s + ' is ' + 5 * r.s + '. Then add the other cars.'; },
    steps: function (r, slip) { return (slip ? [] : [{ tap: 'car' + Math.min(5, r.c) }]).concat(bellSteps(slip ? r.trap : r.ans)); }, check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; },
    scene: function (X) {
      var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 24, 100, 100, 3, true), cx = 34, cy = 58, R = 23.5, w = Math.min(13.6, 2 * Math.PI * R / r.c * 0.86), rot = 0, count = -1, over = 0, tilt = 0; warm(X);
      var reset = function () { rot = 0; count = -1; over = 0; tilt = 0; };
      var paintTo = function (k) { if (k === d.k) return; d.k = k; reset(); sound('tick'); if (k === 5) { sound('ding'); fx.boom(st, 'ring', cx, cy, { colors: [GOLD], size: 1.6 }); } };
      var pos = function (i) { var a = (rot + i * 360 / r.c - 90) * Math.PI / 180; return [cx + Math.cos(a) * R, cy + Math.sin(a) * R]; };
      for (var i0 = 0; i0 < r.c; i0++) (function (i) { var q = pos(i); K.hot(X, 'car' + (i + 1), q[0], q[1] + 4, w, w, 'Paint ' + (i + 1) + ' cars gold', function () { paintTo(i + 1); }); })(i0);
      var poke = function () { reset(); sound('toot'); fx.note(st, cx + 9, cy - 12, ['Squeak!', 'Wheee!', 'Vroom!'][Math.floor(Math.random() * 3)], GOLD); for (var q = 1; q <= r.c; q++) (function (m) { X.sk.after(m * 70, function () { if (count >= 0 || X.won()) return; rot = m * 360 / r.c; X.draw(); }); })(q); };
      K.touch(st, { x: 3, y: 27, w: 63, h: 70, z: 11, on: function () { return X.started() && !X.won(); }, start: function (p) { if (Math.hypot(p[0] - cx, p[1] - cy) < 7) poke(); }, value: function () { return d.k; }, want: function (x, y) { if (Math.hypot(x - cx, y - cy - 3) < 7) return d.k; var a = (Math.atan2(y - 4 - cy, x - cx) * 180 / Math.PI + 90 + 180 / r.c + 360) % 360; return Math.min(r.c, Math.floor(a / (360 / r.c)) + 1); }, set: function (v) { paintTo(v); X.wave += 1; X.say(X.askFor()); X.draw(); st.changed(); } });
      bell(X, r.cap, reset); var sign = K.readout(X, TX, 98, 28, 6.8);
      // the wheel goes round: every car that passes the bottom pushes the puck up
      var ride = function (then) { var i; count = 0; for (i = 1; i <= r.c; i++) (function (q) { X.sk.after(q * 230, function () { if (count < 0) return; count = q; rot = q * 360 / r.c; sound('pop'); X.draw(); if (q === r.c) then(); }); })(i); };
      return {
        draw: function () {
          var o = '', i, won = X.won(), hlp = X.teach >= 2 || X.help; if (!X.started()) { V.set(''); sign.sprite.hide(); return; } sign.sprite.show();
          o += D.path('M' + (cx - 1.5) + ' ' + cy + 'L' + (cx - 14) + ' 97h5L' + cx + ' ' + (cy + 3) + 'L' + (cx + 9) + ' 97h5L' + (cx + 1.500) + ' ' + cy + 'z', '#7a5aa8') + (won ? P.glow(cx, cy, 40, GOLD, 0.5) : '') + frame(cx, cy, R, r.c, rot, won ? GOLD : '#d9c9ff', won || count >= 0);
          for (i = 0; i < r.c; i++) { var q = pos(i), hot = count >= 0 && !won && i >= r.c - count, c = !d.k ? '#cdbdf7' : i < d.k ? GOLD : BLUE; o += car(q[0], q[1] - 1, w, r.s, c, i * 3, d.k > 0 || won || hot); }
          // Turbo in the hub, and what the two colors say
          o += D.circ(cx, cy, 6.4, '#2a1a5e', 'stroke="' + GOLD + '" stroke-width=".9"') + '<g' + (count >= 0 || won ? ' class="k-bob" style="animation-duration:.25s"' : '') + '><g transform="translate(' + (cx - 5) + ' ' + (cy - 5) + ') scale(.1)">' + face(won ? 'yay' : 'idle') + '</g></g>';
          var eq = function (k) { return k + ' × ' + r.s + (hlp || won || X.teach >= 1 && (k === 5 || k < 3) ? ' = ' + k * r.s : ''); };
          var plate = function (y, t, c) { var pw = t.length * 2.35 + 3; return D.rect(cx - pw / 2, y - 4.6, pw, 6.6, 'rgba(28,20,64,.88)', 2, 'stroke="' + c + '" stroke-width=".5"') + K.txt(cx, y + 0.4, t, 4.7, c); }; if (d.k) { o += plate(cy - 9.2, eq(d.k), GOLD); if (d.k < r.c) o += plate(cy + 11.6, eq(r.c - d.k), BLUE); }
          var parts = []; if (count >= 0 || won) { var m = won ? r.c : count, g = d.k ? Math.min(m, d.k) : 0; parts = [[g * r.s, GOLD], [(m - g) * r.s, d.k ? BLUE : '#c9b8ff']]; } else if (d.k && (hlp || X.teach >= 1)) parts = [[d.k * r.s, GOLD]];
          o += tower(r.cap, d.n, parts, won ? r.ans : count >= 0 ? count * r.s : 0, won, tilt); V.set(o); sign.set(d.n + ' riders', '', 4.4);
        },
        point: function () { if (X.teach < 1 || X.teach < 2 && d.moved) return null; if (!d.k && r.c > 5) { var q = pos(4); return [q[0] + 2, q[1] + 10]; } return bellPoint(d, r.ans); },
        miss: function () { X.busy = false; var mine = X.wave; X.say('Turbo is running! Watch the puck.'); ride(function () { if (mine !== X.wave) return; var hi = r.ans > d.n; over = 1; tilt = hi ? 38 : 0; if (hi) fx.shake(st, 1); X.say(hi ? 'The puck flew past ' + d.n + '. More riders than that!' : 'The puck stopped below ' + d.n + '. Too high!'); fx.boom(st, 'smoke', TX, tv(r.ans, r.cap), { n: 8 }); X.draw(); X.later(3600, function () { reset(); X.say(X.askFor()); }); }); },
        win: function () { tilt = 0; count = r.c; X.say('DING! All ' + r.ans + ' riders!'); sound('ding'); fx.boom(st, 'star', TX + 9, tv(r.ans, r.cap), { n: 26 }); party(X, 50, 60); }
      };
    }
  };

  // ---- three numbers: which two go first?
  JOB.order = {
    lesson: function (r) { var a = r.f[r.best[0]], b = r.f[r.best[1]], c = r.ans / a / b; return ['Any two may go first. ' + a + ' × ' + b + ' = ' + a * b + ' is easy!', { at: 1, say: 'Same riders, now in ' + c + ' groups of ' + a * b + '.' }, { at: 2, say: c + ' × ' + a * b + ' = ' + r.ans + '. Bell to ' + r.ans + '!' }]; },
    read: function (o, name) { var f = o.order; if (f.length !== 3 || !f.every(function (v) { return int(v, 2, 10); }) || f[0] * f[1] * f[2] > 120) fail('ferriswheel', name + ' needs `order`: three numbers from 2 to 10, 120 at most when multiplied'); var ans = f[0] * f[1] * f[2]; if (!int(o.trap, 1, 120) || o.trap === ans) fail('ferriswheel', name + ' needs a `trap` that is not the answer'); var best = [[1, 2], [0, 2], [0, 1]].filter(function (q) { return f[q[0]] * f[q[1]] % 10 === 0; })[0] || [0, 1]; return { f: f, ans: ans, trap: o.trap, best: best, cap: Math.max(ans, o.trap) > 80 ? (Math.max(ans, o.trap) > 100 ? 120 : 100) : Math.max(ans, o.trap) > 60 ? 80 : 60 }; },
    data: function () { return { n: 0, j: '' }; }, action: 'Go, Turbo!',
    say: function () { return 'Drag one number onto another to make full tens. Then drag the bell!'; },
    how: function () { return ['Wheels, cars, riders. Drag one number onto another.', { at: 1, say: 'Those two are done first. See how the riders regroup!' }, { at: 2, say: 'Now set the bell to ALL the riders.' }]; },
    ask: function (r, G) { return r.f[0] + ' wheels, ' + r.f[1] + ' cars on each, ' + r.f[2] + ' riders in each. How many ' + tale(G, ['tickets', 'snacks', 'hats', 'balloons', 'tickets']) + '?'; },
    win: function (r) { var a = r.f[r.best[0]], b = r.f[r.best[1]], c = r.ans / a / b; return a + ' × ' + b + ' = ' + a * b + ' first. Then ' + c + ' × ' + a * b + ' = ' + r.ans + '.'; },
    why: function (r) { var a = r.f[r.best[0]], b = r.f[r.best[1]]; return 'You may start anywhere! ' + a + ' × ' + b + ' = ' + a * b + ' is an easy start.'; },
    steps: function (r, slip) { var q = slip ? [0, 1] : r.best; return [{ drag: 'n' + q[0], to: 'z' + q[1] }].concat(bellSteps(slip ? r.trap : r.ans)); }, check: function (r, d) { return !!d.j && d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; }, ready: function (r, d) { return !!d.j && d.n > 0; },
    scene: function (X) {
      var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 24, 100, 100, 3, true), NX = [13, 36, 59], NY = 90, count = -1, tilt = 0, flash = false; warm(X);
      var reset = function () { count = -1; tilt = 0; }, tick = function (v, c) { return '<svg viewBox="0 0 16 13" style="width:100%;height:100%;overflow:visible">' + D.rect(0.4, 1.400, 15.2, 11.400, P.dark(c, 0.4), 2.6) + D.rect(0.4, 0.4, 15.2, 11.200, c, 2.6, 'stroke="#fff" stroke-width=".6"') + D.circ(3.4, 12.2, 1.500, '#2a1a5e', 'stroke="#fff" stroke-width=".4"') + D.circ(12.6, 12.2, 1.500, '#2a1a5e', 'stroke="#fff" stroke-width=".4"') + K.txt(8, 8.800, v, 7.6, '#2a1140') + '</svg>'; };
      var COL = ['#ff8fa6', '#9be7ff', '#c6ff9e'], WHO = ['wheels', 'cars', 'riders'];
      var zones = NX.map(function (x, i) { var z = st.zone({ id: 'z' + i, x: x - 9, y: NY - 7.500, w: 18, h: 15, look: 'ghost', showLabel: false, label: 'Number ' + r.f[i], accepts: function (sp) { return sp.id !== 'n' + i && !d.j; }, onDrop: function (sp) { join(+sp.id.slice(1), i); } }); X.g({ hide: function () { z.el.style.visibility = 'hidden'; }, show: function () { z.el.style.visibility = ''; } }); return z; });
      var tiles = NX.map(function (x, i) { return X.g(st.sprite({ id: 'n' + i, html: tick(r.f[i], COL[i]), w: 16, h: 13, x: x, y: NY, z: 12, drag: true, label: r.f[i] + ' ' + WHO[i] })); });
      var pair = X.g(st.sprite({ id: 'pair', html: '', w: 34, h: 13, x: 36, y: NY, z: 13, label: 'The joined numbers. Tap to pull them apart', tap: X.act(function () { d.j = ''; d.n = 0; d.moved = false; reset(); sound('chop'); tiles.forEach(function (t) { t.home(); }); }) }));
      var join = function (a, b) { if (!X.started() || X.won()) return; var lo = Math.min(a, b), hi = Math.max(a, b); d.j = '' + lo + hi; d.n = 0; reset(); flash = true; var p = r.f[lo] * r.f[hi]; sound('chop'); X.sk.after(1, function () { tiles.forEach(function (t) { t.home(); }); X.draw(); }); X.wave += 1; if (p % 10 === 0) { X.say(r.f[lo] + ' × ' + r.f[hi] + ' = ' + p + '. Full tens! Now the bell.'); sound('ding'); fx.boom(st, 'star', 36, 50, { n: 24 }); } else X.say(r.f[lo] + ' × ' + r.f[hi] + ' = ' + p + '. Now ' + r.ans / p + ' of those!'); X.draw(); };
      bell(X, r.cap, reset); var sign = K.readout(X, TX, 98, 28, 6.8);
      var ride = function (then) { var p = d.j ? r.f[+d.j[0]] * r.f[+d.j[1]] : r.f[0], q = r.ans / p, i; count = 0; for (i = 1; i <= q; i++) (function (k) { X.sk.after(k * 300, function () { if (count < 0) return; count = k; sound('pop'); X.draw(); if (k === q) then(); }); })(i); };
      return {
        draw: function () {
          var o = '', i, won = X.won(), f = r.f; if (!X.started()) { V.set(''); sign.sprite.hide(); return; } sign.sprite.show();
          var j = d.j, p = j ? f[+j[0]] * f[+j[1]] : 0, q = j ? r.ans / p : f[0], cols = q <= 2 ? q : q <= 4 ? 2 : 3, rows = Math.ceil(q / cols), W = 66 / cols, H = 52 / rows, x0 = 3, y0 = 27, ten = p % 10 === 0, per = p >= 30 ? 10 : 5;
          for (i = 0; i < q; i++) {
            var ro = Math.floor(i / cols), x = 36 + (i % cols - (Math.min(cols, q - ro * cols) - 1) / 2) * W, y = y0 + (Math.floor(i / cols) + 0.5) * H, on = won || count > i;
            if (!j) { var R = Math.min(W, H) * 0.31, k; o += D.path('M' + x + ' ' + y + 'l' + -R * 0.6 + ' ' + R * 1.45 + 'h' + R * 1.2 + 'z', 'rgba(122,90,168,.7)') + frame(x, y - R * 0.15, R, f[1], 0, '#d9c9ff', false); for (k = 0; k < f[1]; k++) { var a = (k * 360 / f[1] - 90) * Math.PI / 180, cw = Math.min(R * 0.86, 5.6 * R / f[1]); o += car(x + Math.cos(a) * R, y - R * 0.15 + Math.sin(a) * R - 0.6, cw, f[2], ['#ffb3c1', '#9be7ff', '#ffe28a', '#c6ff9e', '#d9b3ff'][k % 5], k * 2 + i, false); } }
            else { var rr = Math.min(W * 0.8 / per / 2.25, (H * 0.9 - 7.4) / Math.ceil(p / per) / 2.12, 3), hh = Math.ceil(p / per) * rr * 2.1, bh = Math.min(H * 0.92, hh + 8), by = y - bh / 2; o += (on ? P.glow(x, y, W * 0.6, GOLD, 0.6) : '') + D.rect(x - W * 0.46, by, W * 0.92, bh, ten ? 'rgba(255,210,63,.24)' : 'rgba(69,196,245,.2)', 2.4, 'stroke="' + (ten ? GOLD : BLUE) + '" stroke-width="' + (on ? 1.1 : 0.6) + '"') + crowd(x, by + 1.6 + rr * 1.1, p, per, rr, i * 3) + D.text(x + W * 0.44 - 0.8, by + bh - 1.3, p, Math.min(5.4, H * 0.32), ten ? GOLD : '#fff', 'end', NAVY); }
          }
          // the numbers on their carts, with what each one counts
          if (!j) { [24.5, 47.5].forEach(function (x) { o += D.text(x, NY + 2, '×', 7, '#fff', 'middle', NAVY); }); NX.forEach(function (x, i) { o += D.text(x, NY + 10.6, [f[0] + ' wheels', 'cars', 'riders'][i].replace(/^\d+ /, ''), 3.7, COL[i], 'middle', NAVY); }); }
          else { var ot = 3 - +j[0] - +j[1]; o += D.text(27.5, NY + 2, '×', 7, '#fff', 'middle', NAVY); pair.set({ html: '<svg viewBox="0 0 34 13" style="width:100%;height:100%;overflow:visible">' + D.rect(0.5, 1.4, 33, 11.4, ten ? '#8a5a10' : '#1c5a8a', 3) + D.rect(0.5, 0.4, 33, 11.2, ten ? GOLD : BLUE, 3, 'stroke="#fff" stroke-width=".7"') + K.txt(17, 7.8, f[+j[0]] + ' × ' + f[+j[1]] + ' = ' + p, 5.4, '#2a1140') + '</svg>', w: 34, h: 13 }); pair.moveTo(48, NY); tiles[ot].x !== 14 && tiles[ot].moveTo(14, NY); o += D.text(14, NY + 10.6, q === 1 ? 'group' : 'groups', 3.7, COL[ot], 'middle', NAVY) + D.text(48, NY + 10.6, 'riders in each', 3.7, '#fff', 'middle', NAVY); }
          tiles.forEach(function (t, i) { if (!j || i === 3 - +j[0] - +j[1]) t.show(); else t.hide(); t.lock(!!j); }); if (j) pair.show(); else pair.hide();
          o += tower(r.cap, d.n, [[won ? r.ans : Math.max(0, count) * (p || r.ans / f[0]), ten || !j ? GOLD : BLUE]], won ? r.ans : Math.max(0, count) * p, won, tilt); V.set(o); sign.set(d.n + ' riders', '', 4.4);
        },
        point: function () { if (X.teach < 1) return null; if (!d.j) return [NX[r.best[0]] + 3, NY + 8]; return X.teach >= 2 ? bellPoint(d, r.ans) : null; },
        miss: function () { X.say('Turbo is running! Watch the puck.'); var mine = X.wave; ride(function () { if (mine !== X.wave) return; var hi = r.ans > d.n, p = r.f[+d.j[0]] * r.f[+d.j[1]]; tilt = hi ? 38 : 0; fx.shake(st, 0.8); X.say((hi ? 'It flew past ' + d.n + '. ' : 'It stopped below ' + d.n + '. ') + (p % 10 ? 'Try making a ten first!' : 'Count the tens!')); X.draw(); X.later(4000, function () { reset(); X.say(X.askFor()); }); }); },
        win: function () { var p = r.f[+d.j[0]] * r.f[+d.j[1]]; X.say(p % 10 ? 'DING! That works too. Tens are faster!' : 'DING! ' + r.ans / p + ' × ' + p + ' = ' + r.ans + '!'); sound('ding'); fx.boom(st, 'star', TX + 9, tv(r.ans, r.cap), { n: 26 }); party(X, 40, 55); }
      };
    }
  };

  // ---- 9 × 80 is 9 × 8 tens: stretch the trains, then slide the number to its place
  JOB.tens = {
    lesson: function (r) { return ['One car holds ten. So ' + r.b + ' riders need ' + r.k + ' cars.', { at: r.k, say: r.a + ' trains of ' + r.k + ' cars is ' + r.m + ' cars. ' + r.m + ' TENS!' }, { at: r.k + 1, say: 'Here it says ' + r.m + ' ones. We have ' + r.m + ' tens. One place more!' }]; },
    read: function (o, name) { var a = o.tens[0], b = o.tens[1]; if (!int(a, 2, 9) || !int(b, 20, 90) || b % 10) fail('ferriswheel', name + ' needs `tens`: [2 to 9, a multiple of ten from 20 to 90]'); return { a: a, b: b, k: b / 10, m: a * b / 10, ans: a * b }; },
    data: function () { return { c: 0, p: -1 }; }, action: 'All aboard!',
    say: function (r) { return 'Make every train long enough for ' + r.b + '. Then slide the big number to its place!'; },
    how: function (r) { return ['Every car holds ten riders. Pull the trains longer.', { at: r.k, say: 'Now slide the blue number. Which place does it belong in?' }]; },
    ask: function (r, G) { return r.a + ' trains ' + tale(G, ['to the beach', 'to the zoo', 'to the moon', 'to the snow', 'to the big parade']) + '! ' + r.b + ' riders on each. How many riders?'; },
    win: function (r) { return r.a + ' × ' + r.k + ' tens = ' + r.m + ' tens. That is ' + r.ans + '.'; },
    why: function (r) { return 'Count the cars: ' + r.m + '. But every car holds TEN. So it is ' + r.m + ' tens.'; },
    steps: function (r, slip) { return [{ tap: 'more', times: r.k }, { tap: 'left', times: slip ? 1 : 2 }]; }, check: function (r, d) { return d.c === r.k && d.p === 1; }, trap: function (r, d) { return d.c === r.k && d.p === 0; }, ready: function (r, d) { return d.c > 0 && d.p >= 0; },
    scene: function (X) {
      var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 24, 100, 100, 3, true), X0 = 19, cw = 8.6, rh = Math.min(12, 44 / r.a), y0 = 29, lit = -1, off = 0; warm(X);
      var CX = [22, 41, 60, 79], BY = 94, set = function (c) { c = Math.max(0, Math.min(9, c)); if (c === d.c) return; d.c = c; d.p = -1; d.moved = c > 0; lit = -1; sound('pop'); };
      X.key('less', '◀', 8, 12, false, 'One car less on every train', function () { if (!d.c) { sound('no'); return; } set(d.c - 1); }, 4.6, 80); X.key('more', '▶', 92, 12, true, 'One more car on every train', function () { if (d.c >= 9) { sound('no'); return; } set(d.c + 1); }, 4.6, 80);
      var place = function (p) { if (!d.c) { sound('no'); X.say('First make the trains longer.'); return; } p = Math.max(-1, Math.min(2, p)); if (p === d.p) { sound('no'); return; } d.p = p; d.moved = true; lit = -1; sound('chop'); };
      X.key('right', '▶', 93, 11, false, 'Slide the number right', function () { place(d.p - 1); }, 4.6, 101); X.key('left', '◀', 7, 11, true, 'Slide the number left', function () { place(d.p + 1); }, 4.6, 101);
      K.touch(st, { x: 14, y: 27, w: 85, h: 46, z: 8, on: function () { return X.started() && !X.won(); }, value: function () { return d.c; }, want: function (x) { return Math.max(0, Math.min(9, Math.round((x - X0) / cw))); }, set: function (v) { set(v); X.wave += 1; X.say(X.askFor()); X.draw(); st.changed(); } });
      K.touch(st, { x: 14, y: 88, w: 72, h: 28, z: 8, on: function () { return X.started() && !X.won() && d.c > 0; }, value: function () { return d.p; }, want: function (x) { var c = Math.max(1, Math.min(3, Math.round((x - 22) / 19))); return 3 - c; }, set: function (v) { place(v); X.wave += 1; X.say(X.askFor()); X.draw(); st.changed(); } });
      return {
        draw: function () {
          var o = '', i, k, won = X.won(), hlp = X.teach >= 2 || X.help; if (!X.started()) { V.set(''); return; } var tot = r.a * d.c, value = d.p < 0 ? 0 : tot * Math.pow(10, d.p), seats = lit >= 0 ? value : -1;
          for (i = 0; i < r.a; i++) {
            var y = y0 + i * rh, h = rh * 0.74, hue = ['#ff5d73', '#ff9f43', '#ffd23f', '#5ed18a', '#45c4f5', '#7a8cff', '#b388eb', '#ff7ac0', '#2ec4b6'][i]; o += D.rect(3, y + h - 0.4, 94, 0.5, 'rgba(255,255,255,.35)');
            var g = won ? '<g class="k-bob" style="animation-duration:.5s;animation-delay:-' + i * 0.11 + 's">' : '<g>'; o += g + D.path('M4 ' + (y + h) + 'v-' + h * 0.6 + 'h5v-' + h * 0.4 + 'h6v' + h + 'z', hue) + D.rect(10.6, y + h * 0.16, 3, h * 0.32, '#fff', 0.4) + D.circ(6.4, y + h, h * 0.17, NAVY) + D.circ(12.6, y + h, h * 0.17, NAVY) + D.rect(5.200, y + h * 0.05, 1.5, h * 0.4, hue, 0.3);
            for (k = 0; k < d.c; k++) { var id = i * d.c + k, cx = X0 + k * cw - 1.500, full = seats < 0 ? 10 : Math.max(0, Math.min(10, seats - id * 10)), dark = seats >= 0 && !full; o += D.line(cx - 1, y + h * 0.8, cx + 0.4, y + h * 0.8, '#fff', 0.4) + D.rect(cx, y, cw - 1, h, dark ? '#3a2a66' : hue, 1, 'stroke="' + (dark ? '#6a58a0' : '#fff') + '" stroke-width=".35"') + K.txt(cx + (cw - 1) / 2, y + h * 0.77, full && full < 10 ? full : dark ? '' : 10, h * 0.78, dark ? '#8a78c0' : '#2a1140'); }
            o += '</g>';
          }
          // the question on the track, then the count of ten-cars
          if (!d.c) o += D.rect(X0, y0, 9 * cw, r.a * rh - 1.4, 'rgba(255,255,255,.08)', 2, 'stroke="#fff" stroke-width=".5" stroke-dasharray="2 1.6"') + D.text(X0 + 4.5 * cw, y0 + r.a * rh / 2 + 1, 'pull the trains longer', 4.6, '#fff', 'middle', NAVY); else if (d.c < 9 && (hlp || won || X.teach >= 1)) for (i = 0; i < r.a; i++) o += D.text(X0 + d.c * cw, y0 + i * rh + rh * 0.6, '= ' + d.c * 10, Math.min(5, rh * 0.62), '#fff', 'start', NAVY);
          o += D.rect(17, 74.4, 66, 11.2, '#2a1a5e', 2.4, 'stroke="' + GOLD + '" stroke-width=".6"') + K.txt(50, 82, d.c ? r.a + ' × ' + d.c + ' tens = ' + (tot) + ' tens' : r.a + ' × ? tens', 5.6, GOLD);
          // the place board. The number is two digits wide and slides as one piece
          o += D.rect(13, 88.4, 74, 27.6, '#fff6e0', 2.6, 'stroke="' + GOLD + '" stroke-width=".9"'); ['thousands', 'hundreds', 'tens', 'ones'].forEach(function (t, i) { o += D.rect(CX[i] - 8.6, 95.6, 17.2, 18.4, i % 2 ? '#fbe3b4' : '#f8d7c2', 1.6) + K.txt(CX[i], 93.8, t, 3.2, '#5a2c5c'); });
          var str = String(tot), at = 3 - d.p; if (d.c) { if (d.p < 0) { o += D.rect(41 - 8, 98.4, 35, 13, '#45c4f5', 2.4, 'stroke="#fff" stroke-width=".7" class="k-glow"') + K.txt(50.5, 108.2, 'slide ' + tot, 6.4, '#10264a'); } else { var a0 = at - str.length + 1; o += D.rect(CX[Math.max(0, a0)] - 8, 97, (at - Math.max(0, a0)) * 19 + 16, 15.6, '#45c4f5', 2.4, 'stroke="#fff" stroke-width=".8"'); for (i = 0; i < str.length; i++) if (a0 + i >= 0) o += K.txt(CX[a0 + i], 108.800, str[i], 10.500, '#10264a'); for (i = at + 1; i < 4; i++) o += '<g' + (fx.calm ? '' : ' class="k-pop"') + '>' + K.txt(CX[i], 108.800, '0', 10.500, '#c0507a') + '</g>'; } }
          V.set(o);
        },
        point: function () { if (X.teach < 1 || X.teach < 2 && d.c && d.p >= 0) return null; if (d.c < r.k) return [95, 87]; if (d.c > r.k) return [11, 87]; return d.p < 1 ? [10, 107] : null; },
        miss: function () { lit = 1; var v = r.a * d.c * Math.pow(10, d.p); if (d.c !== r.k) { lit = -1; X.say('Each train holds ' + d.c * 10 + '. It should hold ' + r.b + '!'); } else X.say(v < r.ans ? 'Only ' + v + ' riders? Look, all these cars are empty!' : v + '? There are not that many seats!'); fx.shake(st, 0.8); X.later(4800, function () { lit = -1; X.say(X.askFor()); }); },
        win: function () { lit = -1; X.say(r.m + ' tens. ' + r.ans + ' riders!'); party(X, 50, 60); }
      };
    }
  };

  // ---- 42 tens make 4 full wheels and 2 cars: trade tens for hundreds, then write the number
  JOB.trade = {
    lesson: function (r) { var h = Math.floor(r.m / 10), e = r.m % 10; return ['Every car holds ten. Ten cars fill a wheel: 100!', { at: r.a, say: r.m + ' tens fill ' + h + (h === 1 ? ' wheel. That is 1 hundred.' : ' wheels. That is ' + h + ' hundreds.') }, { at: r.a + h, say: e ? e + (e === 1 ? ' car is' : ' cars are') + ' left: ' + e + ' tens. And 0 ones.' : 'No cars are left. 0 tens and 0 ones.' }]; },
    read: function (o, name) { var a = o.trade[0], b = o.trade[1]; if (!int(a, 2, 9) || !int(b, 20, 90) || b % 10 || a * b > 600) fail('ferriswheel', name + ' needs `trade`: [2 to 9, a multiple of ten], 600 at most'); return { a: a, b: b, k: b / 10, m: a * b / 10, ans: a * b }; },
    data: function () { return { t: 0, h: 0, e: 0, o: 0 }; }, action: 'Start the ride!',
    say: function () { return 'Send every train up to the wheels. Then spin the number!'; },
    how: function (r) { return ['Every car holds ten. Send the trains up!', { at: r.a, say: 'A full wheel is 100. Now spin the number of riders.' }]; },
    ask: function (r, G) { return tale(G, ['Big night!', 'Clown night!', 'Free popcorn night!', 'Pajama night!', 'The last night!']) + ' ' + r.a + ' trains bring ' + r.b + ' people each. How many people?'; },
    win: function (r) { var h = Math.floor(r.m / 10), e = r.m % 10; return r.m + ' tens = ' + h + (h === 1 ? ' hundred' : ' hundreds') + ' and ' + e + ' tens. So ' + r.a + ' × ' + r.b + ' = ' + r.ans + '.'; },
    why: function (r) { return r.m + ' counts the cars. Each car holds ten. ' + r.m + ' tens, not ' + r.m + ' ones!'; },
    steps: function (r, slip) { var v = slip ? r.m : r.ans, out = [{ tap: 'send', times: r.a }]; [['hUp', Math.floor(v / 100)], ['eUp', Math.floor(v / 10) % 10], ['oUp', v % 10]].forEach(function (q) { if (q[1]) out.push({ tap: q[0], times: q[1] }); }); return out; },
    check: function (r, d) { return d.t === r.a && d.h * 100 + d.e * 10 + d.o === r.ans; }, trap: function (r, d) { return d.t === r.a && d.h * 100 + d.e * 10 + d.o === r.m; }, ready: function (r, d) { return d.t === r.a && d.h + d.e + d.o > 0; },
    scene: function (X) {
      var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 24, 100, 100, 3, true), full = Math.floor(r.m / 10), n = full + (r.m % 10 ? 1 : 0), cols = n <= 3 ? n : n === 4 ? 2 : 3, rows = Math.ceil(n / cols), show = -1, DX = [32, 56, 80], KEYS = ['h', 'e', 'o']; warm(X);
      var W = Math.min(94 / cols, 44), H = 52 / rows, R = Math.min(W * 0.36, H * 0.35), at = function (i) { var ro = Math.floor(i / cols), m = Math.min(cols, n - ro * cols); return [50 + (i % cols - (m - 1) / 2) * W, 27 + (ro + 0.5) * H]; };
      var spot = function (id) { var q = at(Math.floor(id / 10)), a = (id % 10 * 36 - 90) * Math.PI / 180; return [q[0] + Math.cos(a) * R, q[1] + Math.sin(a) * R]; };
      var send = function () { if (d.t >= r.a) { sound('no'); X.say('All up! Now spin the number.'); return; } var from = d.t * r.k, i; d.t += 1; d.moved = true; show = -1; sound('toot'); for (i = 0; i < r.k; i++) fx.fly(st, '', [16 + i * 7, 88], spot(from + i), { html: '<svg viewBox="0 0 10 10">' + D.rect(1, 2, 8, 6, GOLD, 1.4) + K.txt(5, 6.900, 10, 4.6, '#2a1140') + '</svg>', size: 7, ms: 320 + i * 40, high: 14 }); var was = Math.floor(from / 10), now = Math.floor(d.t * r.k / 10); if (now > was) { sound('ding'); var q = at(now - 1); X.sk.after(420, function () { fx.boom(st, 'firework', q[0], q[1], { size: 0.7, colors: [GOLD, '#ffffff'] }); fx.note(st, q[0], q[1], '100!', GOLD); }); } if (d.t === r.a) X.say('All up! Now spin the number.'); };
      K.hot(X, 'send', 41, 86.5, 78, 13, 'Send a train up to the wheels', send); var SW = K.touch(st, { x: 2, y: 80, w: 78, h: 13.5, z: 11, on: function () { return X.started() && !X.won() && d.t < r.a; }, tap: 'send', left: 'send', right: 'send', up: 'send', down: 'send' });
      KEYS.forEach(function (k, i) { [['Up', 1, -5.2], ['Dn', -1, 5.2]].forEach(function (q) { K.hot(X, k + q[0], DX[i], 107.4 + q[2], 20, 10.2, (q[1] > 0 ? 'More ' : 'Fewer ') + ['hundreds', 'tens', 'ones'][i], function () { d[k] = (d[k] + q[1] + 10) % 10; d.moved = true; show = -1; sound('tick'); }); }); K.touch(st, { x: DX[i] - 10, y: 97, w: 20, h: 21, z: 11, on: function () { return X.started() && !X.won(); }, scrub: { y: [k + 'Dn', k + 'Up'] }, per: 6, tap: function (x, y) { return k + (y < 107.4 ? 'Up' : 'Dn'); } }); });
      return {
        draw: function () {
          var o = '', i, k, won = X.won(), up = d.t * r.k, v = d.h * 100 + d.e * 10 + d.o, hlp = X.teach >= 2 || X.help; if (!X.started()) { V.set(''); return; }
          for (i = 0; i < n; i++) { var q = at(i), have = Math.max(0, Math.min(10, up - i * 10)), whole = have === 10; o += (whole ? P.glow(q[0], q[1], R * 1.7, GOLD, 0.5) : '') + D.path('M' + q[0] + ' ' + q[1] + 'l' + -R * 0.55 + ' ' + R * 1.4 + 'h' + R * 1.1 + 'z', 'rgba(122,90,168,.8)') + (whole ? '<g class="k-spin" style="animation-duration:9s">' : '') + frame(q[0], q[1], R, 10, 0, whole ? GOLD : '#d9c9ff', whole) + (whole ? '</g>' : '');
            for (k = 0; k < 10; k++) { var id = i * 10 + k, p = spot(id), s = R * 0.24, on = id < up, seat = show < 0 ? 10 : Math.max(0, Math.min(10, show - id * 10)); o += on ? D.rect(p[0] - s * 1.1, p[1] - s, s * 2.2, s * 2, seat ? (whole ? GOLD : BLUE) : '#3a2a66', s * 0.5, 'stroke="#fff" stroke-width=".35"') + (seat ? K.txt(p[0], p[1] + s * 0.56, seat, s * 1.55, '#2a1140') : '') : D.circ(p[0], p[1], s * 0.8, 'rgba(255,255,255,.12)', 'stroke="#fff" stroke-width=".3" stroke-dasharray=".8 .7"'); }
            o += D.circ(q[0], q[1], R * 0.42, '#2a1a5e', 'stroke="' + (whole ? GOLD : '#d9c9ff') + '" stroke-width=".7"') + K.txt(q[0], q[1] + R * 0.14, have * 10 || '', R * (whole ? 0.38 : 0.36), whole ? GOLD : '#fff'); }
          // the platform with the trains still waiting
          o += D.rect(1, 92.4, 80, 1.4, '#7a5aa8', 0.6); if (d.t < r.a) { o += D.path('M4 91v-5h4v-3h5v8z', '#ff5d73') + D.rect(9.2, 84.2, 2.6, 2.6, '#fff', 0.4) + D.circ(6, 91.200, 1.300, NAVY) + D.circ(11, 91.200, 1.300, NAVY); for (k = 0; k < r.k; k++) o += D.rect(14.5 + k * 7, 85, 6.2, 5.8, GOLD, 1, 'stroke="#fff" stroke-width=".4"') + K.txt(17.6 + k * 7, 89.4, 10, 3.8, '#2a1140'); o += D.text(90, 86.6, (r.a - d.t) + (r.a - d.t === 1 ? ' train' : ' trains'), 4.4, '#fff', 'middle', NAVY) + D.text(90, 91.2, 'left', 4.2, '#fff', 'middle', NAVY); } else o += D.text(50, 90, r.a + ' × ' + r.k + ' tens = ' + (hlp || won ? r.m : '?') + ' tens', 5.4, '#fff', 'middle', NAVY);
          // three number drums
          o += D.text(11, 106, 'riders', 4.4, '#fff', 'middle', NAVY) + D.text(11, 111, 'in all', 4.4, '#fff', 'middle', NAVY); KEYS.forEach(function (q, i) { var g = P.grad(['#c9b8ff', '#ffffff', '#c9b8ff']), x = DX[i]; o += g.def + D.rect(x - 10, 97, 20, 21, '#e63946', 2.6) + D.rect(x - 8.8, 98, 17.6, 15, g.url, 1.6) + K.txt(x, 109.600, d[q], 11, '#2a1140') + D.path('M' + (x + 5) + ' 100.800l1.500 -1.600 1.500 1.600zM' + (x + 5) + ' 110.400l1.500 1.600 1.500 -1.600z', '#7a5aa8') + K.txt(x, 116.800, ['hundreds', 'tens', 'ones'][i], 3.4, '#fff'); });
          V.set(o);
        },
        point: function () { if (d.t < r.a) return X.teach >= 1 ? [44, 92] : null; if (X.teach < 2) return null; var h = Math.floor(r.ans / 100), e = r.m % 10; return d.h !== h ? [35, 105] : d.e !== e ? [59, 105] : d.o ? [83, 105] : null; },
        miss: function () { var v = d.h * 100 + d.e * 10 + d.o; show = v; X.say(v < r.ans ? 'Only ' + v + ' riders? Look at all the empty cars!' : v + '? The wheels do not hold that many!'); fx.shake(st, 0.8); X.later(5000, function () { show = -1; X.say(X.askFor()); }); },
        win: function () { show = -1; X.say(r.m + ' tens is ' + r.ans + '. Every seat is full!'); party(X, 50, 55); }
      };
    }
  };

  // the voice cannot say × ÷ −, so a lesson uses words
  function aloud(l) { var f = function (t) { t = t.replace(/\s*×\s*/g, ' times ').replace(/\s*÷\s*/g, ' divided by ').replace(/−\s*/g, 'minus ').replace(/^\s+/, ''); return t.charAt(0).toUpperCase() + t.slice(1); }; return l.map(function (q) { return typeof q === 'object' ? { at: q.at, say: f(q.say) } : f(q); }); }

  S.shell.add('ferriswheel', function (spec) {
    SKY = SKIES[spec.sky] ? spec.sky : 'plum'; var of = function (G) { return JOB[G.r.job]; }, run = function (key) { return function (G) { var v = of(G)[key]; return typeof v === 'function' ? v(G.r, G) : v; }; };
    return K.build('ferriswheel', spec, {
      picks: ['🍿', '🍭', '🍦', '🍩', '🎈', '🧃'], pickKey: 'snacks', pickLabel: 'Pick this snack', lines: ['Pick a snack for Turbo!', 'Tap Turbo 3 times!'], intro: 'Pick a snack for Turbo. Tap him to run!', host: '🐹', hostLabel: 'Turbo the hamster', emoji: '🎡', done: 'The whole fair is lit!', last: 'Last ride of the night!', askSize: 4.5, cheerAt: [50, 94],
      read: function (o, name) { var k = ['cars', 'order', 'tens', 'trade'].filter(function (q) { return Array.isArray(o[q]); }); if (k.length !== 1) fail('ferriswheel', name + ' needs one of `cars`, `order`, `tens`, `trade`'); var r = JOB[k[0]].read(o, name); r.job = k[0]; return r; },
      lesson: function (G) { return aloud(of(G).lesson(G.r)); }, how: function (G) { return aloud(of(G).how(G.r)); }, data: run('data'), say: run('say'), ask: run('ask'), action: run('action'), win: run('win'), why: run('why'), steps: function (G, slip) { return of(G).steps(G.r, slip); },
      check: function (r, d) { return JOB[r.job].check(r, d); }, trap: function (r, d) { return JOB[r.job].trap(r, d); }, ready: function (r, d) { return JOB[r.job].ready ? JOB[r.job].ready(r, d) : d.moved; },
      scene: function (X) { relight(X, X.index); return JOB[X.r.job].scene(X); }
    });
  });
})();
