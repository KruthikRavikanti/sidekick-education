/* Sidekick game shell: hightide. High Tide, a sand wall and a very hungry sea. It sits on core.js, look.js, pieces.js.
   The sea is a big wave with a mouth. It eats the wall bite by bite, always to scale, and the crabs who live on the wall have to trust the child.
   Three kinds of tides, each with its own job for the hands:
     tide: 12, eat: [2, 3], trap: 2          a wall of 12 blocks. Wave 1 eats 1/2, wave 2 eats 1/3 of what STILL stands.
                                             Plant two flags where the wall will end: 6 and 4.                          trap: flag 2 at 2 (1/3 of the old wall gone again)
     small: 6, big: 12, eat: 2               the wave has eaten 1/2 of the big wall, a bite of 6. Now 1/2 of the small wall: make its mouth the right size.  ans 3, trap: the same mouth, 6
     roof: 8, up: 7, take: 3, trap: [4, 16]  7/8 of the wall stands, the wave takes 3/8. Saw a board and build a roof as long as what stays.     ans 4 planks of 1/8 (2/4 is right as well)
     roof: 6, up: 3, add: 2, trap: [5, 12]   friends bring 2/6 more. The roof has to cover it all.                       ans 5 planks of 1/6
   Every wave has to eat whole blocks. tide 6 to 16 blocks, big 6 to 12, roof (blocks in the whole place) 3 to 12.
     tide with each: 5, unit: 'cm'           every block is 5 cm: a wall of 8 blocks is 40 cm. All words count in cm then, for bigger homework numbers.
     roof with done: true                    somebody else sawed the roof with the bottoms added already (trap). The child mends it (say who in the ask).
   Round keys: one of tide, small, roof; eat, big, up, take or add, trap; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), hats (six emoji), sky ('noon' or 'sunset'), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, sky = 'noon', INK = '#4a3020', serial = 0;
  var SKIES = { noon: ['#4db8f0', '#c4eeff', '#ffe3a8', '#f2c879', '#2aa3cf'], sunset: ['#7a4fb5', '#ff9e80', '#ffcf9a', '#e0a066', '#2f6fae'] };
  var CUTS = [2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24];

  K.look('hightide', { world: 'none|none|0||chip|1', host: '🦀', fx: 'splash', art: function (p) {
    var c = SKIES[sky] || SKIES.noon, T = p.T, y = p.top + 31, a = P.grad([c[0], c[1]]), b = P.grad([c[2], c[3]]), s = a.def + b.def + D.rect(0, 0, 100, T, a.url), i;
    s += (sky === 'sunset' ? P.sun(74, y - 5, 8, '#ffb04d') : P.sun(12, p.top - 12, 5)) + P.cloud(34, p.top - 15, 0.8, sky === 'sunset' ? '#ffd9d0' : '#ffffff') + P.cloud(80, p.top - 9, 1, sky === 'sunset' ? '#ffc9c0' : '#ffffff');
    s += P.water(0, y - 5, 100, 14, c[4]) + P.boat(22, y - 3.5, 0.55, '#ff6f61') + D.path('M0 ' + (y + 5) + 'Q24 ' + y + ' 52 ' + (y + 4) + 'T100 ' + (y + 2) + 'V' + T + 'H0Z', b.url);
    for (i = 0; i < 46; i++) s += D.circ(p.rnd() * 100, y + 7 + p.rnd() * (T - y - 8), 0.2 + p.rnd() * 0.4, P.dark(c[3], 0.25), 'opacity=".5"');
    [[7, T - 3, '#ff8fa3'], [93, T - 4, '#fff3dc'], [48, T - 2.5, '#ffd1a8']].forEach(function (q) { s += D.path('M' + (q[0] - 2) + ' ' + q[1] + 'q-1 -3.400 2 -3.800 3 .4 2 3.800z', q[2], 'stroke="' + INK + '" stroke-width=".25" opacity=".9"') + D.path('M' + q[0] + ' ' + (q[1] - 3.400) + 'v3.200M' + (q[0] - 0.9) + ' ' + (q[1] - 3) + 'l-.3 2.800M' + (q[0] + 0.9) + ' ' + (q[1] - 3) + 'l.3 2.800', 'none', 'stroke="' + INK + '" stroke-width=".2" opacity=".6"'); });
    return s;
  } });

  /* ---------------------------------------------------------------- painted things */
  // the hungry wave. Its front is at x, it stands on y and is h tall. open 0 to 1: the mouth. face: happy, full, wow
  var wave = function (x, y, h, open, face, more) {
    var a = P.grad(['#7fe3f5', '#2fa9dc', '#1b6fb0']), t = y - h, m = open * h * 0.2, s = a.def + '<g ' + (more || '') + '>', i;
    s += D.path('M' + x + ' ' + y + 'q-1.500 ' + -h * 0.300 + ' 1.500 ' + -h * 0.480 + 'q' + 2 + ' ' + -h * 0.240 + ' -3.500 ' + -h * 0.330 + 'q5 ' + -h * 0.260 + ' 13 ' + -h * 0.180 + 'q9 1.500 17 ' + h * 0.200 + 'q12 4 60 5V' + y + 'z', a.url) + D.path('M' + (x - 2) + ' ' + (y - h * 0.810) + 'q5 ' + -h * 0.260 + ' 13 ' + -h * 0.180 + 'q9 1.500 17 ' + h * 0.200, 'none', 'stroke="#ffffff" stroke-width="2" opacity=".95"');
    for (i = 0; i < 6; i++) s += D.circ(x - 1 + i * 5.200, t - 0.5 + (i > 2 ? (i - 2) * h * 0.060 : (i ? 0 : h * 0.170)), 1.700 - (i % 3) * 0.350, '#ffffff');
    s += D.circ(x + 7, t + h * 0.270, 2.700, '#ffffff') + D.circ(x + 13.500, t + h * 0.290, 2.700, '#ffffff') + (face === 'full' ? D.path('M' + (x + 5) + ' ' + (t + h * 0.280) + 'h4M' + (x + 11.500) + ' ' + (t + h * 0.300) + 'h4', 'none', 'stroke="#123a5c" stroke-width="1"') : D.circ(x + 6.200, t + h * 0.280, 1.300, '#123a5c') + D.circ(x + 12.600, t + h * 0.300, 1.300, '#123a5c'));
    s += D.path('M' + (x + 0.5) + ' ' + (y - h * 0.360 - m) + 'q8 3 13 0q-1 ' + (m * 2 + 3) + ' -6.500 ' + (m * 2 + 3) + 't-6.500 ' + -(m * 2 + 3) + 'z', '#0f2f50') + (open > 0.2 ? D.oval(x + 7, y - h * 0.360 + m + 0.6, 3.400, 1.200, '#ff7d95') + D.path('M' + (x + 3) + ' ' + (y - h * 0.360 - m + 1.100) + 'l1.300 1.700 1.500 -1.400zM' + (x + 8) + ' ' + (y - h * 0.360 - m + 1.300) + 'l1.300 1.600 1.300 -1.800z', '#ffffff') : '');
    return s + D.oval(x + 4, y - h * 0.440, 1.700, 0.9, '#ff9fc0', 'opacity=".6"') + '</g>';
  };
  // one block of the wall, with two little towers on top. (x, y) is its bottom left corner
  var brick = function (x, y, w, h, fill, more) { var t = Math.min(2.600, h * 0.200), k = w / 5; return '<g ' + (more || '') + '>' + D.path('M' + (x + 0.2) + ' ' + y + 'V' + (y - h) + 'h' + (k + 0.3) + 'v' + t + 'h' + (k * 1.500 - 0.3) + 'v' + -t + 'h' + (k * 1.500 - 0.3) + 'v' + t + 'h' + (k - 0.300 + 0.2) + 'V' + y + 'z', fill, 'stroke="#a87534" stroke-width=".45"') + D.path('M' + (x + 0.8) + ' ' + (y - h * 0.500) + 'h' + (w - 1.500), 'none', 'stroke="#c89247" stroke-width=".35" opacity=".8"') + (w > 5.500 ? D.path('M' + (x + w / 2 - 1) + ' ' + y + 'v-2.600q1 -1.800 2 0v2.600z', '#a87534') : '') + '</g>'; };
  var wall = function (x, y, u, h, from, to, o) { var g = P.grad(['#ffe9b0', '#f3c972', '#d9a24c']), s = g.def, i; for (i = from; i < to - 0.001; i++) s += brick(x + i * u, y, u, h, o && o.wet && o.wet(i) ? '#9fd6e6' : g.url); return s; };
  // the empty place on the beach: one box for every block that could stand there
  var place = function (x, y, u, h, n) { var s = '', i; for (i = 0; i < n; i++) s += D.rect(x + i * u + 0.3, y - h, u - 0.6, h, 'rgba(255,255,255,.16)', 0.8, 'stroke="rgba(120,80,30,.75)" stroke-width=".35" stroke-dasharray="1.100 .9"'); return s; };
  var flag = function (x, y, h, c, t, more) { return '<g ' + (more || '') + '>' + D.rect(x - 0.55, y - h, 1.100, h, '#7a4a2a', 0.5) + D.path('M' + x + ' ' + (y - h) + 'h11q-2 3.300 0 6.600h-11z', c, 'stroke="' + INK + '" stroke-width=".4"') + K.txt(x + 4.600, y - h + 5, t, 4.800, '#ffffff') + D.circ(x, y - h, 1, '#ffd23f') + '</g>'; };
  var card = function (x, y, a, b, c, more) { return '<g ' + (more || '') + '>' + D.rect(x - 5.500, y - 6.600, 11, 13.600, '#fffdf4', 2, 'stroke="' + (c || '#2f6fae') + '" stroke-width=".9"') + D.frac(x, y - 0.3, a, b, 5.200, INK) + '</g>'; };
  // a rope over a part of the wall, cut in k equal pieces. The last piece is the bite
  var rope = function (x, y, w, k, t) { var s = D.line(x, y, x + w, y, '#ffffff', 1.500) + D.line(x, y, x + w, y, '#c0563b', 0.8), i; s += D.rect(x + w * (k - 1) / k, y - 1.700, w / k, 3.400, '#2fa9dc', 0.8, 'opacity=".85"'); for (i = 0; i <= k; i++) s += D.line(x + w * i / k, y - 2.200, x + w * i / k, y + 2.200, '#7a2f1c', 0.9); return s + (t ? K.txt(x + w / 2, y - 3.400, t, 3.600, INK) : ''); };
  var tween = function (X, ms, fn, then) { var t0 = 0, live = true; if (fx.calm) { fn(1); if (then) then(); return function () {}; } var go = function (t) { if (!live || !X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) requestAnimationFrame(go); else if (then) then(); }; requestAnimationFrame(go); return function () { live = false; }; };
  var film = function (X, draw) { var me = { k: 0, on: false, stop: null }; me.reset = function () { if (me.stop) me.stop(); me.stop = null; me.k = 0; me.on = false; }; me.go = function (ms, then) { me.reset(); me.on = true; me.stop = tween(X, X.demo ? ms * 0.8 : ms, function (k) { me.k = k; draw(); }, then); }; return me; };
  var ease = function (v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }, fr = function (a, b) { return '{' + a + '/' + b + '}'; }, int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, times = function (id, n) { return n > 0 ? [{ tap: id, times: n }] : []; };
  var gcd = function (a, b) { return b ? gcd(b, a % b) : a; }, simple = function (a, b) { var g = gcd(a, b); return g > 1 ? ', or ' + fr(a / g, b / g) : ''; };
  // the crab town in the dunes: one more house after every win
  var town = function (X) { var s = '', i, n = Math.min(6, 1 + X.memo.wins), c = ['#ff8f70', '#6fc2d9', '#ffd166', '#b79cf0', '#8fd694', '#ff9ec1']; for (i = 0; i < n; i++) s += P.house(7 + i * 11, 38 + (i % 2), 0.6, c[i], P.dark(c[i], 0.35), true); return s; };

  var MODES = {
    /* ---------------------------------------------------------------- two flags on one wall */
    tide: {
      read: function (o, no) { var n = o.tide, e = o.eat || [], a, b; if (!int(n, 6, 16) || e.length !== 2 || !e.every(function (k) { return int(k, 2, 6); })) no('needs `tide` (6 to 16 blocks) and `eat`, two bottoms such as [2, 3]'); a = n - n / e[0]; b = a - a / e[1]; if (a % 1 || b % 1) no('must give whole blocks, not ' + a + ' and ' + b); if (!int(o.trap, 0, n) || o.trap === b || o.trap > a) no('needs a `trap` from 0 to ' + a + ', not ' + b); return { n: n, e: e, a: a, b: b, trap: o.trap, k: o.each || 1, u: o.unit || '', w: function (v) { return v * (o.each || 1) + (o.unit ? ' ' + o.unit : ''); } }; },
      data: function (r) { return { p: [r.n, r.n], on: 0, did: [false, false] }; }, say: 'Drag flag 1 and flag 2: where will the wall end?', action: 'Let the sea come!',
      ask: function (r) { return 'Wave 1 eats ' + fr(1, r.e[0]) + ' of the wall. Wave 2 eats ' + fr(1, r.e[1]) + ' of what still stands.'; },
      win: function (r) { return r.w(r.b) + ' of ' + r.w(r.n) + (r.u ? '' : ' blocks') + ' still stand. That is ' + fr(r.b, r.n) + simple(r.b, r.n) + '.'; }, why: function (r) { return 'Wave 2 finds only ' + r.w(r.a) + (r.u ? '' : ' blocks') + '. It eats ' + fr(1, r.e[1]) + ' of those ' + r.w(r.a) + ', not of the old ' + r.w(r.n) + '.'; },
      how: function (r) { return ['Wave 1 eats ' + fr(1, r.e[0]) + ' of all ' + r.w(r.n) + '. Flag 1 goes where the wall ends.', { at: 1 + r.n - r.a, say: 'Flag 2: look only at what still stands.' }]; },
      lesson: function (r) { return [fr(1, r.e[0]) + ' of ' + r.w(r.n) + ' is ' + r.w(r.n - r.a) + '. So ' + r.w(r.a) + ' still stand.', { at: 1 + r.n - r.a, say: 'Now the whole wall is only ' + r.w(r.a) + '.' }, { at: 2 + r.n - r.a, say: fr(1, r.e[1]) + ' of ' + r.w(r.a) + ' is ' + r.w(r.a - r.b) + '. ' + r.w(r.b) + ' still stand.' }]; },
      steps: function (r, slip) { return [{ tap: 'one' }].concat(times('left', r.n - r.a), [{ tap: 'two' }], times('left', r.a - (slip ? r.trap : r.b)), r.a === (slip ? r.trap : r.b) ? [{ tap: 'left' }, { tap: 'right' }] : []); },
      check: function (r, d) { return d.p[0] === r.a && d.p[1] === r.b; }, trap: function (r, d) { return d.p[0] === r.a && d.p[1] === r.trap; }, ready: function (r, d) { return d.did[0] && d.did[1]; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, u = 68 / r.n, x0 = 13, y = 92, h = 20, F = film(X, function () { draw(); }), live = function () { return X.started() && !X.won(); }, C = ['#2f6fae', '#e0533d'];
        var put = function (i, v) { F.reset(); v = Math.max(0, Math.min(r.n, v)); d.p[i] = v; d.did[i] = true; if (!i && (d.p[1] > v || !d.did[1])) d.p[1] = v; if (i && v > d.p[0]) d.p[0] = v; d.on = i; d.moved = true; };
        X.key('one', 'Flag 1', 14, 24, false, 'Take flag 1', function () { d.on = 0; F.reset(); sound('ding'); }, 4.400, 112); X.key('two', 'Flag 2', 40, 24, false, 'Take flag 2', function () { d.on = 1; F.reset(); sound('ding'); }, 4.400, 112);
        X.key('left', '◀', 66, 20, false, 'The flag goes one block to the left', function () { if (!d.p[d.on]) { sound('no'); return; } put(d.on, d.p[d.on] - 1); sound('tick'); }, 5, 112); X.key('right', '▶', 88, 20, false, 'The flag goes one block to the right', function () { if (d.p[d.on] >= r.n) { sound('no'); return; } put(d.on, d.p[d.on] + 1); sound('tick'); }, 5, 112);
        var fx1 = function (i) { return x0 + d.p[i] * u + (d.p[0] === d.p[1] ? (i ? -0.7 : 0.7) : 0); };
        K.touch(st, { x: 5, y: 46, w: 90, h: 54, z: 8, dir: 'h', on: live, start: function (q) { var a = Math.abs(fx1(0) + 4 - q[0]), b = Math.abs(fx1(1) + 4 - q[0]); if (d.p[0] === d.p[1]) d.on = d.did[0] && !d.did[1] ? 1 : d.did[0] && d.did[1] ? (q[1] > 62 || q[0] < fx1(0) ? 1 : 0) : 0; else d.on = a < b ? 0 : 1; }, at: function () { return F.on ? null : [x0 + d.p[d.on] * u, y + 5.500]; }, value: function () { return d.p[d.on] + d.on * 100; }, want: function (px) { return Math.max(0, Math.min(r.n, Math.round((px - x0) / u))) + d.on * 100; }, set: function (v) { put(d.on, v % 100); sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
        var draw = function () {
          // the film: 0 to .4 wave 1, .45 to .85 wave 2, then the crabs
          var s = town(X), k = F.k, t = F.on ? (k < 0.42 ? k / 0.42 : k < 0.86 ? (k - 0.44) / 0.42 : 1) : 0, now = F.on ? (k < 0.42 ? 0 : 1) : 0, sea = 86, end = x0 + (now ? r.b : r.a) * u, from = now ? r.a : r.n, stand = !F.on ? r.n : r.n, front = sea, open = 0.3, i, live2 = !F.on && !X.won();
          if (F.on) { t = Math.max(0, Math.min(1, t)); front = t < 0.55 ? sea + (end - sea) * ease(t / 0.55) : end + (sea - end) * ease((t - 0.55) / 0.45); open = t < 0.55 ? 0.4 + 0.6 * Math.abs(Math.sin(t * 22)) : 0.1; stand = t >= 0.55 ? (now ? r.b : r.a) : Math.min(from, Math.max(now ? r.b : r.a, (front - x0) / u)); } if (X.won() && !F.on) stand = r.b;
          s += place(x0, y, u, h, r.n) + D.rect(x0 - 1, y, r.n * u + 2, 1.400, '#c89247', 0.7) + wall(x0, y, u, h, 0, Math.floor(stand + 0.001)); var part = stand - Math.floor(stand + 0.001); if (part > 0.05) s += D.rect(x0 + Math.floor(stand) * u, y - h * 0.7, part * u, h * 0.7, '#f3c972', 0.5, 'opacity=".8"');
          // the crabs stand where flag 2 says it is safe. No wall for them? They pack
          var home = d.did[1] ? d.p[1] : d.p[0], pack = !home, late = F.on && k > 0.86, n = 3; for (i = 0; i < n; i++) { var cx = pack ? 4 + i * 1.200 : x0 + home * u * (i + 0.5) / n, cy = pack ? y - 2 - i * 8.500 : y - h - 2.200, swim = F.on && !pack && cx > x0 + stand * u; if (swim) cy = y - 7; s += (swim ? D.pic('🛟', cx, cy + 2, 8) : '') + D.pic('🦀', cx, cy, 7, late && !swim && !fx.calm ? 'class="k-bob"' : swim && !fx.calm ? 'class="k-shake"' : '') + (pack ? D.pic('🧳', cx + 5, cy + 1, 5) : ''); }
          var show = (X.teach >= 2 || X.help) && live2; if (show) { if (X.teach >= 2 && !d.did[0]) s += rope(x0, 57, r.n * u, r.e[0], 'the wall'); if (d.did[0]) s += rope(x0, 57, d.p[0] * u, r.e[1], d.p[0] * u > 26 ? 'what still stands' : ''); if (d.did[0] && d.p[0] < r.n) s += D.rect(x0 + d.p[0] * u, y - h, (r.n - d.p[0]) * u, h, '#2fa9dc', 1, 'opacity=".5"'); }
          if (live2 && d.did[1] && d.p[1] < d.p[0] && show) s += D.rect(x0 + d.p[1] * u, y - h, (d.p[0] - d.p[1]) * u, h, '#e0533d', 1, 'opacity=".28"');
          s += (d.did[1] ? flag(fx1(1), y, 27, C[1], '2') : flag(3, y + 4, 24, C[1], '2', d.did[0] && !fx.calm ? 'class="k-bob"' : '')) + (d.did[0] ? flag(fx1(0), y, 38, C[0], '1') : flag(x0 + 68 + 2.500, y, 38, C[0], '1', fx.calm ? '' : 'class="k-bob"')) + wave(front, y + 2, 34, open, late || X.won() ? 'full' : ''); if (late || X.won()) s += card(x0 + Math.max(6, r.b * u / 2), y - 9, r.b, r.n, '#a87534'); if (late && !X.won() && d.p[1] < r.b) for (i = 0; i < Math.min(3, r.b - d.p[1]); i++) s += D.pic('🐦', x0 + (d.p[1] + i + 0.7) * u, y - h - 3.500, Math.min(8, u + 1), 'class="k-pop"'); if (F.on && !late) s += P.plank(50, 50, 24, 7, 'Wave ' + (now + 1), 4.600);
          if (r.k > 1 && live2) s += K.txt(x0, y + 11.500, 0, 4, INK) + K.txt(x0 + r.n * u, y + 11.500, r.w(r.n), 4, INK) + (d.p[d.on] < r.n && d.p[d.on] > 0 ? D.text(x0 + d.p[d.on] * u + 5, y + 7, d.p[d.on] * r.k, 5, INK, 'start', '#fff6dc') : '');
          V.set(s);
        };
        var roll = function (then) { sound('toot'); X.sk.after(500, function () { if (F.on) { sound('chop'); fx.boom(st, 'splash', x0 + r.a * u, y - 8, { n: 22 }); } }); X.sk.after(1550, function () { if (F.on) { sound('chop'); fx.boom(st, 'splash', x0 + r.b * u, y - 8, { n: 22 }); } }); F.go(2400, then); };
        return { draw: draw, point: function () { if (F.on) return null; if (!X.help && !X.demo) return X.teach >= 1 && !d.moved ? [x0 + d.p[0] * u + 1, y + 9] : null; var i = d.p[0] !== r.a || !d.did[0] ? 0 : 1, t = i ? r.b : r.a; return i && d.p[1] === t && d.did[1] ? null : [x0 + t * u + 2, y + 9]; },
          miss: function () { roll(function () { var a = d.p[0], b = d.p[1]; if (a === r.a && b === r.trap) { X.say(b ? 'Look, birds! They found a piece of wall nobody uses.' : 'The crabs moved out. But look, there is still wall!'); return; } X.say(a !== r.a ? 'Flag 1 first. What is one of ' + r.e[0] + ' equal parts of ' + r.w(r.n) + '?' : b > r.b ? 'Splash! Good thing crabs can swim.' : 'The birds moved in. More wall is still there!'); }); },
          win: function () { roll(function () { fx.boom(st, 'confetti', x0 + 10, y - h, { n: 40 }); X.say('Dry crabs, and a very full wave!'); }); } };
      }
    },
    /* ---------------------------------------------------------------- the same wave at a smaller wall: how big is the bite now? */
    small: {
      read: function (o, no) { var n = o.small, g = o.big, e = o.eat; if (!int(g, 6, 12) || !int(n, 2, g - 1) || !int(e, 2, 6) || g % e || n % e) no('needs `big` (6 to 12), `small` under it and `eat`, a bottom that cuts both in whole blocks'); return { n: n, g: g, e: e, bite: g / e, ans: n / e, trap: g / e }; },
      data: function (r) { return { m: r.bite }; }, say: 'Pull the mouth of the wave smaller or bigger, for the small wall.', action: 'Take a bite!',
      ask: function (r) { return 'The wave ate ' + fr(1, r.e) + ' of the big wall. Now it eats ' + fr(1, r.e) + ' of the small one!'; }, win: function (r) { return fr(1, r.e) + ' of ' + r.g + ' is ' + r.bite + ', but ' + fr(1, r.e) + ' of ' + r.n + ' is only ' + r.ans + '.'; },
      why: function (r) { return 'A bite of ' + r.bite + ' is ' + fr(1, r.e) + ' of the BIG wall. This wall has only ' + r.n + ' blocks.'; },
      how: function (r) { return ['The wave comes with the bite from the big wall.', 'Make it ' + fr(1, r.e) + ' of the small wall.']; }, lesson: function (r) { return ['This wall is smaller: ' + r.n + ' blocks, not ' + r.g + '.', 'Make ' + r.e + ' equal parts: ' + r.ans + ' in each.', 'So the bite is ' + r.ans + '. Smaller wall, smaller bite!']; },
      steps: function (r, slip) { return slip ? [{ tap: 'less' }, { tap: 'more' }] : r.ans < r.bite ? times('less', r.bite - r.ans) : times('more', r.ans - r.bite); }, check: function (r, d) { return d.m === r.ans; }, trap: function (r, d) { return d.m === r.trap; }, ready: function () { return true; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, u = 5.200, xe = 80, y1 = 66, y2 = 95, h = 13, F = film(X, function () { draw(); }), bx = xe - r.g * u, sx = xe - r.n * u;
        var set = function (v) { F.reset(); d.m = v; d.moved = true; sound('pop'); };
        X.key('less', 'Smaller bite', 27, 44, false, 'The mouth gets one block smaller', function () { if (d.m <= 1) { sound('no'); return; } set(d.m - 1); }, 4.400, 113); X.key('more', 'Bigger bite', 73, 44, false, 'The mouth gets one block bigger', function () { if (d.m >= r.g) { sound('no'); return; } set(d.m + 1); }, 4.400, 113);
        K.touch(st, { x: 4, y: y2 - h - 9, w: 92, h: h + 19, z: 8, dir: 'h', on: function () { return X.started() && !X.won(); }, at: function () { return F.on ? null : [xe - d.m * u, y2 + 5]; }, value: function () { return d.m; }, want: function (px) { return Math.max(1, Math.min(r.g, Math.round((xe - px) / u))); }, set: function (v) { set(v); X.say(X.askFor()); X.draw(); st.changed(); } });
        var draw = function () {
          var s = '', k = F.k, i, eat = Math.min(r.n, d.m), over = d.m > r.n, bit = F.on ? (k > 0.4 ? eat : 0) : X.won() ? eat : 0, front = xe + 4 - (F.on ? (k < 0.4 ? ease(k / 0.4) : 1 - ease((k - 0.4) / 0.5)) * (d.m * u) : 0), open = F.on && k < 0.45 ? 0.4 + 0.6 * Math.abs(Math.sin(k * 40)) : 0.25;
          s += D.pic('🏰', 9, 44, 11) + place(bx, y1, u, h, r.g) + wall(bx, y1, u, h, 0, r.g - r.bite) + D.rect(bx - 1, y1, r.g * u + 2, 1.100, '#c89247', 0.5) + K.txt(bx + (r.g - r.bite) * u + r.bite * u / 2, y1 - 4.600, r.bite + ' gone', Math.min(4.400, r.bite * 1.500), INK) + D.pic('🦀', bx + 4, y1 - h - 2, 6.500) + D.pic('🦀', bx + 11, y1 - h - 2, 6.500) + K.txt(xe, y1 - h - 2.200, r.g + ' blocks', 4, INK, 'end');
          s += place(sx, y2, u, h, r.n) + wall(sx, y2, u, h, 0, r.n - bit) + D.rect(sx - 1, y2, r.n * u + 2, 1.100, '#c89247', 0.5); var gone = F.on && k > 0.4 && eat >= r.n; s += D.pic('🦀', gone ? sx - 7 : sx + 3, gone ? y2 - 4 : y2 - h - 2, 6, gone && !fx.calm ? 'class="k-shake"' : '') + (gone ? '' : K.txt(F.on || X.won() ? sx - 2.500 : Math.max(18, xe - Math.max(d.m, r.n) * u - 2.500), y2 - 5, r.n + ' blocks', 4, INK, 'end'));
          if (gone) s += D.pic('🧳', sx - 13, y2 - 3, 5.500, 'class="k-pop"');
          // the bite: a set of teeth over the wall. Too big a bite hangs over the dune
          if (!F.on && !X.won()) { var mx = xe - d.m * u, w = d.m * u; s += D.rect(mx, y2 - h - 3, w, h + 4, '#2fa9dc', 1.500, 'opacity="' + (over ? 0.62 : 0.5) + '" stroke="#0f2f50" stroke-width=".7"'); if (over) s += D.rect(mx + 0.500, y2 - h - 2.500, (d.m - r.n) * u - 0.500, h + 3, '#ff7a5c', 1, 'opacity=".55"'); for (i = 0; i < d.m; i++) s += D.poly([[mx + i * u + 0.6, y2 - h - 3], [mx + (i + 1) * u - 0.6, y2 - h - 3], [mx + (i + 0.5) * u, y2 - h + 0.6]], '#ffffff'); s += K.txt(mx + w / 2, y2 - h - 4.600, 'bite: ' + d.m, 4.600, '#0f2f50'); }
          if (X.teach >= 1 || X.help) if (!F.on && !X.won()) s += rope(sx, y2 + 2.600, r.n * u, r.e, ''); s += wave(front, y1 + 1, 26, X.won() ? 0.2 : 0.3, 'full') + wave(front, y2 + 2, 24, open, X.won() ? 'full' : ''); V.set(s);
        };
        return { draw: draw, point: function () { if (F.on) return null; if (!X.help && !X.demo) return X.teach >= 1 && !d.moved ? [xe - d.m * u + 1, y2 + 9] : null; return d.m === r.ans ? null : [xe - r.ans * u + 1, y2 + 9]; },
          miss: function () { sound('chop'); F.go(1100, function () { fx.boom(st, 'splash', xe - d.m * u + 4, y2 - 6); if (d.m === r.trap && d.m >= r.n) { X.say('Gulp! Poor small wall. The mouth was made for the big one.'); return; } X.say(d.m >= r.n ? 'Gulp. The whole wall is gone!' : d.m > r.ans ? 'Burp! ' + d.m + ' of ' + r.n + ' blocks is more than ' + fr(1, r.e) + '.' : 'Still hungry! ' + d.m + ' of ' + r.n + ' blocks is less than ' + fr(1, r.e) + '.'); }); },
          win: function () { sound('chop'); F.go(1100, function () { fx.boom(st, 'splash', xe - d.m * u + 4, y2 - 6); fx.boom(st, 'confetti', sx, y2 - h, { n: 36 }); X.say('Fair is fair. The small wall got a small bite.'); }); } };
      }
    },
    /* ---------------------------------------------------------------- saw a board, build a roof as long as what stays */
    roof: {
      read: function (o, no) { var n = o.roof, add = o.add || 0, tk = o.take || 0, a = o.up + add - tk, t = o.trap; if (!int(n, 3, 12) || CUTS.indexOf(n) < 0 || !int(o.up, 1, n) || (add ? 1 : 0) + (tk ? 1 : 0) !== 1 || !int(a, 1, n)) no('needs `roof` (3 to 12), `up` and one of `take` or `add`, with something that stays'); if (!Array.isArray(t) || !int(t[0], 1, t[1]) || CUTS.indexOf(t[1]) < 0 || t[0] * n === a * t[1]) no('needs a `trap` like [4, 16] that is another length'); if (o.done && t[1] !== 2 * n) no('needs a `trap` with the bottoms added when it is `done`'); return { n: n, up: o.up, add: add, take: tk, a: a, t: t, done: !!o.done, kind: (add ? 'add' : 'take') + (o.done ? ' done' : '') }; },
      data: function (r) { return r.done ? { c: CUTS.indexOf(r.t[1]), n: r.t[0] } : { c: 0, n: 0 }; }, say: function (r) { return r.done ? 'Slide the saw to other planks. Then put on or take off what you need.' : 'Saw the board in equal planks. Then tap a plank to put it on the roof.'; }, action: function (r) { return r.add ? 'Hop on!' : 'Let it rain!'; },
      ask: function (r) { return r.add ? fr(r.up, r.n) + ' of the wall stands. Friends bring ' + fr(r.add, r.n) + ' more. Build the roof!' : (r.up === r.n ? 'The whole wall stands' : fr(r.up, r.n) + ' of the wall stands') + '. A wave takes ' + fr(r.take, r.n) + '. Roof the rest!'; },
      win: function (r) { return r.up + (r.add ? ' and ' + r.add + ' more is ' : ' take away ' + r.take + ' is ') + r.a + '. The blocks are still ' + ({ 3: 'thirds', 4: 'fourths', 5: 'fifths', 6: 'sixths', 8: 'eighths', 10: 'tenths', 12: 'twelfths' })[r.n] + ': ' + fr(r.a, r.n) + '.'; },
      why: function (r) { return 'The sea never cuts the blocks smaller. ' + r.a + (r.a === 1 ? ' plank of ' : ' planks of ') + fr(1, r.t[1]) + (r.a === 1 ? ' is' : ' are') + ' too short.'; },
      how: function (r) { return ['Slide the saw. The whole board is as long as the whole wall.', { at: CUTS.indexOf(r.n), say: 'Planks as long as one block. Now lay ' + r.a + '.' }]; },
      lesson: function (r) { return ['One block is ' + fr(1, r.n) + ' of the place. So saw ' + r.n + ' planks.', { at: CUTS.indexOf(r.n), say: r.up + (r.add ? ' + ' : ' − ') + (r.add || r.take) + ' = ' + r.a + ' blocks.' }, { at: CUTS.indexOf(r.n) + r.a, say: r.a + ' planks: ' + fr(r.a, r.n) + '. The bottom stays ' + r.n + '.' }]; },
      steps: function (r, slip) { var c = CUTS.indexOf(slip ? r.t[1] : r.n), n = slip ? r.t[0] : r.a; if (r.done) return slip ? [{ tap: 'back' }, { tap: 'plank' }] : times('fewer', CUTS.indexOf(r.t[1]) - c).concat(times('back', r.t[0] - n), times('plank', n - r.t[0])); return times('cuts', c).concat(times('plank', n)); },
      check: function (r, d) { return d.n * r.n === r.a * CUTS[d.c]; }, trap: function (r, d) { return d.n === r.t[0] && CUTS[d.c] === r.t[1]; }, ready: function (r, d) { return d.n > 0; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, x0 = 13, W = 66, u = W / r.n, y = 74, h = 15, ry = 50, by = 92, F = film(X, function () { draw(); }), live = function () { return X.started() && !X.won(); }, kx = function (i) { return 11 + i * 78 / (CUTS.length - 1); }, id = 'ht' + (serial += 1);
        var cut = function (i) { F.reset(); if (i === d.c) return; d.c = i; d.n = Math.min(d.n, CUTS[i]); d.moved = true; sound('chop'); fx.boom(st, 'dust', x0 + W / CUTS[i], by, { n: 8, colors: ['#e7b878', '#c98f4e'] }); };
        K.hot(X, 'plank', x0 + W / 2, by - 0.5, W, 10, 'Put one plank on the roof', function () { var c = CUTS[d.c]; if (d.n >= c) { sound('no'); return; } F.reset(); d.n += 1; d.moved = true; sound('pop'); fx.boom(st, 'dust', x0 + (d.n - 0.5) * W / c, ry, { n: 6 }); });
        X.key('fewer', '−', 10, 13, false, 'Saw it in fewer planks', function () { if (!d.c) { sound('no'); return; } cut(d.c - 1); }, 6.500, 115, 11); X.key('cuts', '+', 26, 13, false, 'Saw it in more planks', function () { if (d.c >= CUTS.length - 1) { sound('no'); return; } cut(d.c + 1); }, 6.500, 115, 11); X.key('back', 'Take one off', 71, 42, false, 'Take the last plank off the roof', function () { if (!d.n) { sound('no'); return; } F.reset(); d.n -= 1; sound('tick'); }, 4.200, 115, 11);
        K.touch(st, { x: 82, y: 84, w: 17, h: 14.500, z: 8, on: live, left: 'cuts', right: 'cuts', up: 'cuts', down: 'cuts', tap: 'cuts' });   // the saw itself: every stroke is one more cut
        K.touch(st, { x: 5, y: 98.500, w: 90, h: 10, z: 8, on: live, value: function () { return d.c; }, want: function (px) { return Math.max(0, Math.min(CUTS.length - 1, Math.round((px - 11) / (78 / (CUTS.length - 1))))); }, set: function (v) { cut(v); X.say(X.askFor()); X.draw(); st.changed(); } });
        var draw = function () {
          var s = town(X), k = F.k, c = CUTS[d.c], pw = W / c, len = d.n * pw, i, sea = 86, end = x0 + r.a * u, front = sea, stand = r.up, done = X.won() && !F.on, late = (F.on && k > 0.55) || done, wet = late && !(X.won()), hop = F.on ? ease(k / 0.45) : done ? 1 : 0, long = len > r.a * u + 0.1, short = len < r.a * u - 0.1;
          if (!r.add && F.on) { front = k < 0.25 ? sea + (end - sea) * ease(k / 0.25) : k < 0.5 ? end + (sea - end) * ease((k - 0.25) / 0.25) : sea; stand = k > 0.25 ? r.a : Math.max(r.a, Math.min(r.up, Math.ceil((front - x0) / u))); } if (!r.add && done) stand = r.a;
          var mark = (X.teach >= 1 || X.help) && !F.on && !done;
          s += place(x0, y, u, h, r.n) + D.rect(x0 - 1, y, W + 2, 1.300, '#c89247', 0.6) + wall(x0, y, u, h, 0, stand, { wet: function (b) { return !r.add && mark && b >= r.a; } });
          if (r.add) for (i = 0; i < r.add; i++) { var g = P.grad(['#ffd9c4', '#f2a37c', '#cf7448']), tx = x0 + (r.up + i) * u, fxx = 98 - (r.add - i) * u - 1; s += g.def + brick(hop ? fxx + (tx - fxx) * hop : fxx, y - Math.sin(hop * Math.PI) * 8 + (hop ? 0 : 10), u, h, g.url) + D.pic('🦀', (hop ? fxx + (tx - fxx) * hop : fxx) + u / 2, y - h - 1.500 - Math.sin(hop * Math.PI) * 8 + (hop ? 0 : 10), Math.min(6, u * 0.8)); }
          // rain, and who gets wet
          if (late) { for (i = 0; i < 17; i++) { var rx = 6 + i * 5.400, dry = rx > x0 - 1 && rx < x0 + len; s += D.line(rx, 36, rx - (dry ? 1 : 2.500), dry ? ry - 4 : 72, '#5db4e6', 0.6, 'stroke-dasharray="3 2.400" class="' + (fx.calm ? '' : 'k-glow') + '"'); } s += P.cloud(30, 37, 1.700, '#aebccd') + P.cloud(64, 36, 1.900, '#9fafc2'); }
          for (i = 0; i < (late || !r.add ? stand : r.up); i++) { if (r.add && i >= r.up) break; var cx = x0 + (i + 0.5) * u, soak = wet && cx > x0 + len; s += D.pic('🦀', cx, y - h - 1.500, Math.min(6.500, u * 0.8), soak && !fx.calm ? 'class="k-shake"' : '') + (soak ? D.pic('💦', cx + 1.500, y - h - 6, 4.500) : ''); }
          // the roof on its two poles. Too long: it tips into the sea
          var tip = late && long; s += '<g ' + (tip ? 'transform="rotate(9 ' + end + ' ' + ry + ')"' : '') + '>' + D.rect(x0 - 2.600, ry, 1.600, y - ry, '#8a5a34', 0.6); for (i = 0; i < d.n; i++) s += D.rect(x0 + i * pw + 0.2, ry - 3, pw - 0.4, 4.200, i % 2 ? '#e2915a' : '#f0a86c', 0.6, 'stroke="#7a4222" stroke-width=".45"'); if (d.n) s += D.rect(x0 - 2.600, ry + 1.200, len + 2.600, 1, '#8a5a34', 0.5); s += '</g>'; if (d.n) s += card(Math.min(93, x0 + len + 7.500), ry - 2.500, d.n, c, '#c0562c');
          if (!r.add) s += wave(front, y + 3, 24, F.on && k < 0.3 ? 0.9 : 0.25, late ? 'full' : '');
          if ((X.help || X.demo) && !F.on && !done && c === r.n) s += D.rect(x0, by - 4.500, u, 9, 'none', 1, 'stroke="#2a9d5c" stroke-width="1"');
          // the workbench: one whole board, the saw and its rail
          var b = P.grad(['#f3c48a', '#dc9a55', '#b87436']); s += b.def + D.rect(x0 - 3, by + 4.300, W + 6, 1.800, '#8a5a34', 0.8) + D.rect(x0, by - 4, W, 8, b.url, 0.8, 'stroke="#7a4222" stroke-width=".5"'); for (i = 1; i < c; i++) s += D.line(x0 + i * pw, by - 4, x0 + i * pw, by + 4, '#5e3014', 0.8); s += D.pic('🪚', 90, by - 1, 11) + K.txt(x0, by - 5.400, c + ' planks in one whole', 3.700, INK, 'start');
          s += D.rect(10, 102.700, 80, 2, 'rgba(120,80,30,.45)', 1); CUTS.forEach(function (m, q) { s += q === d.c ? D.circ(kx(q), 103.700, 4.700, '#ffffff', 'stroke="#c0562c" stroke-width="1"') + K.txt(kx(q), 105.400, m, 4.600, '#a3431d') : D.circ(kx(q), 103.700, 3.300, 'rgba(255,255,255,.9)') + K.txt(kx(q), 105, m, 3.500, INK); }); V.set(s);
        };
        return { draw: draw, point: function () { if (F.on) return null; if (!X.help && !X.demo) return X.teach < 1 ? null : !d.moved ? [kx(d.c) + 1, 109] : null; if (CUTS[d.c] !== r.n) return d.n * r.n === r.a * CUTS[d.c] && d.n ? null : [kx(CUTS.indexOf(r.n)) + 1, 109]; return d.n < r.a ? [x0 + (d.n + 0.5) * u, by + 5] : d.n > r.a ? [76, 119] : null; },
          miss: function () { sound(r.add ? 'pop' : 'toot'); F.go(1700, function () { var len = d.n / CUTS[d.c], a = r.a / r.n; sound('no'); if (len > a) fx.boom(st, 'splash', x0 + W * a + 8, y, { n: 24 }); if (MODES.roof.trap(r, d)) return; X.say(len > a ? 'Too long. The roof tips into the sea!' : 'Drip, drip. Some crabs have no roof!'); }); },
          win: function () { sound(r.add ? 'pop' : 'toot'); F.go(1700, function () { fx.boom(st, 'confetti', 40, 48, { n: 40 }); X.say('Every crab is dry. What a roof!'); }); } };
      }
    }
  };
  var modeOf = function (o) { return o.tide ? 'tide' : o.small ? 'small' : o.roof ? 'roof' : ''; };

  S.shell.add('hightide', function (spec) {
    sky = SKIES[spec.sky] ? spec.sky : 'noon'; var M = function (G) { return MODES[G.r.m]; }, tell = function (v, r) { return typeof v === 'function' ? v(r) : v; };
    return K.build('hightide', spec, {
      picks: ['⛱', '🐚', '🌴', '🍉', '🐠', '🍦'], pickKey: 'hats', pickLabel: 'Pick this for your beach', lines: ['Pick one thing for the beach!', 'Wake up the wave. Tap 3 times!'], intro: 'Pick one thing for the beach. Then wake up the wave!',
      host: '🦀', hostLabel: 'The crab mayor', emoji: '🌊', done: 'The crab town is safe!', last: 'The last big tide. You can do it!', askSize: 4.100, cheerAt: [50, 40],
      like: function (r) { return r.m + (r.kind || ''); },
      read: function (o, name) { var m = modeOf(o); if (!m) fail('hightide', name + ' needs one of tide, small, roof'); var r = MODES[m].read(o, function (t) { fail('hightide', name + ' ' + t); }); r.m = m; return r; },
      data: function (G) { return M(G).data(G.r); }, say: function (G) { return tell(M(G).say, G.r); }, ask: function (G) { return M(G).ask(G.r); }, action: function (G) { return tell(M(G).action, G.r); }, win: function (G) { return M(G).win(G.r); }, why: function (G) { return M(G).why(G.r); }, how: function (G) { return M(G).how(G.r); }, lesson: function (G) { return M(G).lesson(G.r); },
      steps: function (G, slip) { return M(G).steps(G.r, slip); }, check: function (r, d) { return MODES[r.m].check(r, d); }, trap: function (r, d) { return MODES[r.m].trap(r, d); }, ready: function (r, d) { return MODES[r.m].ready(r, d); },
      scene: function (X) {
        var st = X.stage, V = K.view(X, 0, 26, 100, 98, 3, true), n = 0, H;
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 60, h: 46, x: 62, y: 66, label: 'The sleeping wave', hand: [62, 80], onTap: function (k) { n = k; fx.boom(st, 'splash', 60 - k * 6, 62, { n: 14 + k * 8 }); if (k === 3) fx.shake(st, 0.7); } });
        H = M(X.G).scene(X, V); var draw = H.draw;
        H.draw = function () { if (X.started()) { draw(); return; } V.set(town(X) + wall(8, 88, 7, 18, 0, 5 - n) + D.pic('🦀', 13, 66, 8) + wave(66 - n * 9, 90, 34 + n * 3, n / 3, n ? '' : 'full') + (n ? '' : K.txt(90, 50, 'z', 6, '#ffffff') + K.txt(94, 45, 'z', 4.500, '#ffffff')) + (X.step() ? D.pic(X.pick(), 90, 95, 10) : '')); };
        var win = H.win; H.win = function () { win(); if (X.index === X.total - 1) fx.finale(X); }; return H;
      }
    });
  });
})();
