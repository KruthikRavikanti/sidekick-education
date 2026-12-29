/* Sidekick game shell: golf. Mini golf, for angles. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Two courses live here.
   1. THE COURSE: every round has a `hole`. The child takes hold of the arrow and turns the club open from 0 on a protractor that lies on the lawn.
      Then the ball really rolls and bounces, and only the right angle gets there.
        { hole: 'hills', aim: 60, trap: 120 }    five molehills, the gopher sits in one. Another hill holds a boot, a caterpillar, a bone or a sock. aim 25 to 155
        { hole: 'bank', aim: 40, trap: 140 }     one bounce off the candy rail, then into the frog's mouth
        { hole: 'mill', aim: 120, trap: 60 }     through the door of the red windmill, and the gopher rides the sails. aim 50 to 75 or 105 to 130
        { hole: 'zigzag', aim: 150, trap: 30 }   two bounces, then the cannon fires the gopher into the bath
      In the last round bank and zigzag end at a sleeping volcano, and it is full of donuts. 180 minus the angle (the other row of numbers) always lands
      on the twin side: in somebody's bath, or in the blue mill that spits out socks. `lay` finds a fair place for the hole, or says that there is none:
      bank likes 25, 35 to 45 and 65 to 75, zigzag 30, 35 and 50, and all of their twins. The second row of numbers comes in round 3.
      Round keys: hole, aim, trap; teach, ask, why, win, say, hint or hints, tag. Game keys: title, emoji, premise, outro, hint or hints, tag, play, rounds.
   2. THE PLAIN GREEN: rounds with `aim` or `turn` and no `hole`, told below. */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, str = K.str, tile = K.tile, sound = K.sound, INK = '#054a29';

  /* ---------------------------------------------------------------- the course: every round with a `hole`
     The lawn seen from above, with wooden rails. The finger turns the club, and that turn IS the angle. Then the ball really rolls: it bounces off
     rails, hedges and mills, the same way out as in. The hole is always at the end of the roll that starts at the right angle, and `lay` looks for a
     place that no other angle can reach, not even by a lucky bounce. The two sides of the course are twins, so the number from the other row of the
     protractor lands on the twin: next door, where somebody is having a bath. */
  var D = K.D, P = K.P, fx = K.fx, RAD = Math.PI / 180, TX = 50, TY = 91, X0 = 7, X1 = 93, Y0 = 30.5, Y1 = 97, STEP = 0.5, RIM = 32, laid = {};
  var HOLES = { hills: 1, bank: 1, mill: 1, zigzag: 1 }, spot = function (deg, rad) { return [TX + rad * Math.cos(deg * RAD), TY - rad * Math.sin(deg * RAD)]; }, gap2 = function (a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }, twin = function (p) { return [100 - p[0], p[1]]; };
  // the roll: one point for every half step. bumps: where it bounced
  var roll = function (deg, n, blocks) {
    var x = TX, y = TY, dx = Math.cos(deg * RAD) * STEP, dy = -Math.sin(deg * RAD) * STEP, out = [[x, y]], bumps = [], i, j, b, nx, ny;
    for (i = 1; i <= n; i++) {
      nx = x + dx; ny = y + dy;
      if (nx < X0 || nx > X1) { dx = -dx; nx = nx < X0 ? 2 * X0 - nx : 2 * X1 - nx; bumps.push(i); }
      if (ny < Y0 || ny > Y1) { dy = -dy; ny = ny < Y0 ? 2 * Y0 - ny : 2 * Y1 - ny; bumps.push(i); }
      for (j = 0; j < blocks.length; j++) { b = blocks[j]; if (nx > b[0] && nx < b[2] && ny > b[1] && ny < b[3]) { if (x <= b[0] || x >= b[2]) { dx = -dx; nx = x + dx; } if (y <= b[1] || y >= b[3]) { dy = -dy; ny = y + dy; } bumps.push(i); } }
      x = nx; y = ny; out.push([x, y]);
    }
    out.bumps = bumps; return out;
  };
  // where the hole goes, and what stands in the way
  var lay = function (ans, kind) {
    var key = kind + ans, best = null, i, a, n, c; if (laid[key] !== undefined) return laid[key];
    if (kind === 'hills') {
      var list = [ans]; [180 - ans, 90, 30, 150, 60, 120].forEach(function (v) { if (list.length < 5 && list.every(function (q) { return Math.abs(q - v) >= 20; })) list.push(v); });
      var far = function (v) { return Math.min(48, 40 / Math.max(0.01, Math.abs(Math.cos(v * RAD)))); }; best = ans < 25 || ans > 155 ? null : { kind: kind, n: 140, blocks: [], hills: list.map(function (v) { return { a: v, at: spot(v, far(v)), n: Math.round(far(v) / STEP) }; }) }; if (best) best.H = best.hills[0].at;
    } else if (kind === 'mill') {
      if (Math.abs(ans - 90) >= 15 && ans >= 50 && ans <= 130) { c = spot(ans, 47.5); best = { kind: kind, n: 150, H: c, O: twin(c), blocks: [c, twin(c)].map(function (p) { return [p[0] - 7.4, p[1] - 11, p[0] + 7.4, p[1]]; }) }; }
    } else {
      var want = kind === 'bank' ? 1 : 2, open = roll(ans, 336, []), others = []; for (a = 5; a <= 175; a += 5) if (a !== ans && a !== 180 - ans) others.push(a);
      for (n = 100; n <= 330; n += 3) {
        var h = open[n], hits = open.bumps.filter(function (q) { return q <= n; }).length, room = 99; if (hits !== want || n - open.bumps[want - 1] < 22 || h[1] < 39.5 || h[1] > 55 || h[0] < 13 || h[0] > 87 || Math.abs(h[0] - 50) < 13 || gap2(h, [TX, TY]) < 48) continue;
        var d = gap2(h, [TX, TY]), k = (d - 8.4) / d, w = [TX + (h[0] - TX) * k, TY + (h[1] - TY) * k], hedge = [w[0] - 6.4, w[1] - 3.4, w[0] + 6.4, w[1] + 3.4], blocks = [hedge, [100 - hedge[2], hedge[1], 100 - hedge[0], hedge[3]]];
        if (gap2(roll(ans, n, blocks)[n], h) > 0.1) continue;
        // the neighbors (5 and 10 degrees off) must end up well away by themselves; any other lucky roll is stopped short in `plan`
        for (i = 0; i < others.length; i++) if (Math.abs(others[i] - ans) <= 10) roll(others[i], n, blocks).forEach(function (p) { room = Math.min(room, gap2(p, h)); });
        var score = Math.min(room, 9) + Math.min(80, n - open.bumps[want - 1]) / 20 + Math.min(3, (d - 48) / 2); if (room > 4.4 && (!best || score > best.score)) best = { kind: kind, n: n, H: h, O: twin(h), blocks: blocks, score: score, room: room };
      }
    }
    laid[key] = best; return best;
  };

  // ---- who lives on the course. All stand on (x, y)
  var eyes = function (x, y, s, up) { return D.circ(x - 1.5 * s, y, 1.15 * s, '#ffffff') + D.circ(x + 1.5 * s, y, 1.15 * s, '#ffffff') + D.circ(x - 1.4 * s, y + (up ? -0.4 : 0.15) * s, 0.6 * s, '#2a1a12') + D.circ(x + 1.4 * s, y + (up ? -0.4 : 0.15) * s, 0.6 * s, '#2a1a12'); };
  var gopher = function (x, y, s, o) { o = o || {}; return P.at(x, y, s, (o.free ? '' : D.oval(0, 0.2, 5, 1.6, '#3a2415')) + D.circ(-2.9, -8.6, 1.2, '#8f5a30') + D.circ(2.9, -8.6, 1.2, '#8f5a30') + D.path('M-3.900 .6V-5.600a3.900 4.200 0 0 1 7.800 0V.6q-3.900 1.300 -7.800 0z', '#b97a43') + D.path('M-2.300 .8q-.4 -4.200 2.300 -4.200t2.300 4.200q-2.300 .7 -4.600 0z', '#e9c08f') + eyes(0, -7, 1, o.up) + D.oval(0, -4.9, 1.9, 1.3, '#f3d6ae') + D.oval(0, -5.6, 0.8, 0.55, '#3a2415') + D.rect(-0.8, -4.2, 1.6, 1.5, '#ffffff', 0.3, 'stroke="#c9a27c" stroke-width=".15"') + D.line(-3.7, -3, -5.4, o.up ? -6 : -1.4, '#b97a43', 1.3) + D.line(3.7, -3, 5.4, o.up ? -6 : -1.4, '#b97a43', 1.3) + (o.hat ? D.pic(o.hat, 0, -11.8, 5) : '')); };
  var mound = function (x, y, more) { return D.oval(x, y + 0.4, 6.4, 1.8, 'rgba(20,50,20,.28)') + D.path('M' + (x - 5.8) + ' ' + (y + 0.6) + 'q1.300 -6.400 5.800 -6.600t5.800 6.600q-5.800 1.600 -11.600 0z', '#8a5a34') + D.path('M' + (x - 3.6) + ' ' + (y - 3.2) + 'q1.600 -2.700 3.800 -2.700t3.400 2.500q-3.600 1.500 -7.200 .2z', '#a9744a') + D.circ(x - 2.6, y - 1, 0.6, '#6e4526') + D.circ(x + 2.4, y - 1.6, 0.7, '#6e4526') + (more || ''); };
  var bather = function (x, y, hit) { var c = '#5ec5e8', i, s = D.oval(x, y - 0.6, 9.6, 4.6, '#d8b97e') + D.oval(x, y - 0.6, 8.6, 3.9, '#48b4dd'); s += P.monster(x, y + 0.6, 0.66, '#a77be8', hit ? 'wow' : 'happy', 0) + (hit ? '' : D.path('M' + (x - 4.4) + ' ' + (y - 6.6) + 'q.4 -4.600 4.400 -4.600t4.400 4.600q-4.400 -1.300 -8.800 0z', '#ff7ab5') + D.circ(x - 1.6, y - 9, 0.6, '#ffffff') + D.circ(x + 1.4, y - 8.6, 0.6, '#ffffff')); s += D.oval(x, y + 1.4, 7.8, 1.9, c, 'opacity=".92"'); for (i = 0; i < 6; i++) s += D.circ(x - 6 + i * 2.4, y + 0.4 + (i % 2) * 1.1, 1.3 - (i % 3) * 0.25, '#ffffff', 'opacity=".95"'); return s; };
  var mill = function (x, y, c, spin, o) {
    var i, s = D.oval(x, y + 0.4, 8, 1.8, 'rgba(20,50,20,.3)') + D.poly([[x - 6.8, y], [x - 4.4, y - 14], [x + 4.4, y - 14], [x + 6.8, y]], '#fff6e4', 'stroke="#d9bd92" stroke-width=".4"') + D.path('M' + (x - 5.4) + ' ' + (y - 13.6) + 'q1 -6 5.400 -6.200t5.400 6.200z', c) + D.path('M' + (x - 2.9) + ' ' + y + 'v-3.200a2.900 3 0 0 1 5.800 0v3.200z', '#3a2415') + P.face(x, y - 9.6, 0.62, o.mood || 'happy');
    s += '<g transform="rotate(' + spin.toFixed(1) + ' ' + x + ' ' + (y - 14.4) + ')">'; for (i = 0; i < 4; i++) s += '<g transform="rotate(' + (i * 90 + 45) + ' ' + x + ' ' + (y - 14.4) + ')">' + D.line(x, y - 14.4, x, y - 24, '#8a5a2b', 0.8) + D.rect(x + 0.2, y - 24, 3, 7.4, '#ffffff', 0.5, 'stroke="' + c + '" stroke-width=".6"') + D.line(x + 0.3, y - 20.4, x + 3, y - 20.4, c, 0.4) + (o.rider && i === 0 ? '<g transform="rotate(' + (-spin - 45).toFixed(1) + ' ' + x + ' ' + (y - 24) + ')">' + gopher(x, y - 21, 0.7, { free: true, up: true, hat: o.rider }) + '</g>' : '') + '</g>'; return s + '</g>' + D.circ(x, y - 14.4, 1.3, '#8a5a2b');
  };
  var bigmouth = function (x, y, k) { var c = '#55b649', w = k > 0 ? 1.4 : 0; return D.oval(x, y + 0.6, 8.6, 1.8, 'rgba(20,50,20,.3)') + D.oval(x, y - 3.4, 7.4 + w, 4.4, c) + D.circ(x - 3.6, y - 8.4, 2.4, c) + D.circ(x + 3.6, y - 8.4, 2.4, c) + eyes(x, y - 8.6, 1.5, k > 0).replace(/cx="([\d.-]+)"/g, function (m, v) { return 'cx="' + (x + (v - x) * 1.6).toFixed(2) + '"'; }) + (k > 0 ? D.path('M' + (x - 5) + ' ' + (y - 3.4) + 'q5 2.600 10 0', 'none', 'stroke="#1f5a22" stroke-width="1"') + D.circ(x - 6.4, y - 3.6, 1.3, '#ff9fb0') + D.circ(x + 6.4, y - 3.6, 1.3, '#ff9fb0') : D.oval(x, y - 2.4, 4.8, 3, '#7c1f2e') + D.oval(x, y - 1, 2.8, 1.4, '#ff8fa0')); };
  var cannon = function (x, y, who) { var L = x < 50 ? 1 : -1; return D.oval(x, y + 0.6, 7.6, 1.7, 'rgba(20,50,20,.3)') + '<g transform="rotate(' + L * 28 + ' ' + x + ' ' + (y - 4) + ')">' + (who ? gopher(x, y - 9.6, 0.62, { free: true, up: true }) : '') + D.rect(x - 3.4, y - 11, 6.8, 11, '#3f4a68', 1.6) + D.rect(x - 4.1, y - 12, 8.2, 2.6, '#ff5d73', 1) + D.rect(x - 2.3, y - 9, 1.2, 7, '#7683ab', 0.6) + '</g>' + D.circ(x, y - 1.6, 3, '#8a5a2b') + D.circ(x, y - 1.6, 1.9, '#d29a5c') + D.circ(x, y - 1.6, 0.8, '#8a5a2b'); };
  var volcano = function (x, y, hot) { return D.oval(x, y + 0.6, 10, 2, 'rgba(20,20,40,.35)') + (hot ? D.circ(x, y - 13, 7, '#ffb02e', 'opacity=".4"') : '') + D.path('M' + (x - 9.6) + ' ' + y + 'q4.600 -3 6.400 -13h6.400q1.800 10 6.400 13z', '#8c5a6b') + D.path('M' + (x - 3.4) + ' ' + (y - 13) + 'q3.400 -1.800 6.800 0l1 4q-1.300 1.600 -2.200 -.4 -.8 4.600 -2.300 .4 -1.400 3 -2.300 -.6 -1 1.600 -2 .2z', '#ff6b35') + D.oval(x, y - 13, 3.3, 1, hot ? '#fff3b0' : '#c93d2b') + P.face(x, y - 5.4, 0.7, hot ? 'wow' : 'sleep') + D.path('M' + (x - 2.4) + ' ' + (y + 0.4) + 'a2.400 2.200 0 0 1 4.800 0z', '#3a1c22') + (hot ? '' : D.pic('💤', x + 7, y - 13, 4.6, 'class="k-bob"')); };

  function course(spec) {
    var no = function (t) { fail('golf', t); }, five = function (v) { return typeof v === 'number' && v % 5 === 0 && v >= 5 && v <= 175; };
    var cfg = {
      picks: ['🥎', '🏀', '🍊', '🍩', '⚽', '🥚'], pickLabel: 'Play with this ball', lines: ['Pick a ball!', 'Bounce it! Tap 3 times.'], intro: 'Pick a ball and bounce it.', host: '🐹', hostLabel: 'The gopher', emoji: '⛳', done: 'Best golfer ever!', last: 'Last hole. The volcano is asleep. Ssh!', action: 'Putt!', height: 124, askSize: 4.8, cheerAt: [50, 64], finale: 5600,
      like: function (r) { return r.ans > 90 ? 'left' : 'right'; },
      read: function (o, nm) {
        if (!HOLES[o.hole]) no(nm + ' needs `hole`: hills, bank, mill or zigzag'); if (!five(o.aim) || !five(o.trap) || o.aim === o.trap) no(nm + ' needs `aim` and a different `trap`: 5 to 175, multiples of 5');
        var c = lay(o.aim, o.hole); if (!c) no(nm + ': no fair place for a ' + o.hole + ' hole at ' + o.aim + ' degrees'); return { ans: o.aim, trap: o.trap, hole: o.hole, c: c };
      },
      data: function () { return { aim: 0 }; },
      say: 'Drag the arrow to the angle. Then putt!',
      ask: function (G) { var r = G.r; return r.hole === 'hills' ? 'Gopher hides at ' + r.ans + '°. Putt!' : r.hole === 'mill' ? 'Spin the mill at ' + r.ans + '°!' : r.hole === 'bank' ? (G.solo ? 'Wake the volcano! Putt at ' + r.ans + '°.' : 'Feed the frog! Putt at ' + r.ans + '°.') : G.solo ? 'Wake the volcano! Putt at ' + r.ans + '°.' : 'Fire the cannon! Putt at ' + r.ans + '°.'; },
      win: function (G) { var a = G.r.ans; return 'Yes! ' + a + '° is ' + (a < 90 ? 'less than a square corner.' : a > 90 ? 'more than a square corner.' : 'a square corner.'); },
      why: function (G) { return G.r.ans < 90 ? 'Start at 0 on the right. ' + G.r.ans + '° comes before straight up.' : 'Start at 0 on the right. ' + G.r.ans + '° is past straight up.'; },
      how: function (G) { return ['The club starts at 0, on the right.', { at: 1, say: 'Turn it open until it points to ' + G.r.ans + '.' }]; },
      lesson: function (G) { var a = G.r.ans, up = a > 90; return ['Start at 0, on the right. Turn the club open.', { at: up ? 9 : 1, say: up ? 'Straight up is 90. We need more, so keep going.' : 'Count the outside numbers: 10, 20, 30.' }, { at: 99, say: up ? a + ' is more than 90, so it leans to the left.' : a + ' is less than 90, so it stops before straight up.' }]; },
      steps: function (G, slip) { var v = slip ? G.r.trap : G.r.ans, out = []; if (v >= 10) out.push({ tap: 'big', times: Math.floor(v / 10) }); if (v % 10) out.push({ tap: 'turn' }); return out; },
      check: function (r, d) { return d.aim === r.ans; }, trap: function (r, d) { return d.aim === r.trap; }, ready: function (r, d) { return !!d.moved && d.aim > 0; },
      scene: function (X) { return green(X); }
    };
    var game = K.build('golf', spec, cfg), r0 = rounds0(spec);
    // the example before round 1 (and its lesson) is another hole of the same kind, so round 1 is still the child's own
    if (r0) { var ex = K.build('golf', Object.assign({}, spec, { play: false, rounds: [spec.rounds[0], r0].concat(spec.rounds.slice(-1)) }), cfg), was = game.demo; game.demo = function (i, easy) { return i === 0 ? ex.demo(0, true) : was(i, easy); }; }
    return game;
  }
  var rounds0 = function (spec) { var o = spec.rounds && spec.rounds[0], a = o && (o.aim === 30 ? 60 : 30); return o && o.hole === 'hills' ? { aim: a, trap: 180 - a, hole: 'hills' } : null; };

  var green = function (X) {
    var r = X.r, d = X.d, st = X.stage, c = r.c, B = K.view(X, 0, 24, 100, 80, 2, true), V = K.view(X, 0, 24, 100, 80, 3, true), act = null, bounce = 0, taps = 0, spin = 12, big = X.solo && r.hole !== 'mill', prize = big ? 'volcano' : r.hole === 'bank' ? 'frog' : 'cannon', twoRows = X.index >= 2, H = c.H, O = c.O;
    var run = function (ms, step, done) { if (fx.calm) { step(1); if (done) done(); return; } var t0 = null, tick = function (t) { if (!st.el.isConnected) return; if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / ms); step(k); if (k < 1) window.requestAnimationFrame(tick); else if (done) done(); }; window.requestAnimationFrame(tick); };
    X.play({ html: '<div style="width:100%;height:100%"></div>', w: 70, h: 66, x: 50, y: 64, label: 'Bounce the ball', hand: [58, 78], onTap: function (n) { taps = n; fx.boom(st, 'dust', 50, 84, { n: 10 }); run(520, function (k) { bounce = Math.sin(k * Math.PI) * (12 + n * 9); if (X.step() === 1) V.set(warm()); }); } });
    var stop = function () { act = null; };
    var go = function (dv) { return function () { var v = d.aim + dv; if (v < 0 || v > 180) { sound('no'); return; } stop(); d.aim = v; d.moved = true; sound('tick'); }; };
    X.key('back', '↻ 5°', 11.5, 18, false, 'Turn the club back 5 degrees', go(-5), 4.4, 112); X.key('turn', '↺ 5°', 31, 18, false, 'Turn the club 5 degrees more', go(5), 4.4, 112); X.key('big', '↺ 10°', 52, 21, false, 'Turn the club 10 degrees more', go(10), 4.4, 112);
    K.touch(st, { x: 5, y: 27, w: 90, h: 76, z: 8, dir: 'turn', on: function () { return X.started() && !X.won(); }, value: function () { return d.aim; }, at: function () { return act ? null : spot(d.aim, 21); }, want: function (x, y) { if (Math.hypot(x - TX, y - TY) < 4) return d.aim; var a = Math.atan2(TY - y, x - TX) / RAD; if (a < -90) a = 180; return Math.max(0, Math.min(180, Math.round(a / 5) * 5)); }, set: function (v) { stop(); X.wave += 1; d.aim = v; d.moved = true; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });

    // where this putt goes: the points, and what waits at the end
    var plan = function (a) {
      var pts, i; if (c.hills) { for (i = 0; i < c.hills.length; i++) if (c.hills[i].a === a) { pts = roll(a, c.hills[i].n, []); pts.end = i ? 'hill' : 'win'; pts.i = i; return pts; } pts = roll(a, c.n, []); pts.end = 'lawn'; return pts; }
      if (r.hole === 'mill') { if (a === r.ans || a === 180 - r.ans) { pts = roll(a, 95, []); pts.end = a === r.ans ? 'win' : 'twin'; return pts; } pts = roll(a, c.n, c.blocks); pts.end = 'lawn'; return pts; }
      pts = roll(a, c.n, c.blocks); pts.end = a === r.ans ? 'win' : a === 180 - r.ans ? 'twin' : 'lawn'; if (pts.end !== 'lawn') return pts;
      for (i = 0; i < pts.length; i++) if (gap2(pts[i], [H[0], H[1] - 4]) < 9.4 || gap2(pts[i], [O[0], O[1] - 3]) < 10.4) { var cut = pts.slice(0, Math.max(8, i - 2)); cut.bumps = pts.bumps; cut.end = 'lawn'; return cut; } return pts;   // no hole by luck: the ball runs out of puff before it gets there
    };
    var putt = function (ms, done) {
      var pts = plan(d.aim), was = 0; act = { pts: pts, i: 0, k: 0, end: null, a: d.aim }; var me = act; sound('chop');
      run(ms, function (k) { if (act !== me) return; me.k = k; me.i = k < 0.1 ? 0 : Math.round((1 - Math.pow(1 - (k - 0.1) / 0.9, 1.35)) * (pts.length - 1)); pts.bumps.forEach(function (b) { if (b > was && b <= me.i) { sound('pop'); fx.boom(st, 'ring', pts[b][0], pts[b][1], { size: 0.7, colors: ['#fff3b0'] }); fx.boom(st, 'star', pts[b][0], pts[b][1], { n: 6, size: 0.6 }); } }); was = me.i; V.set(draw()); }, function () { if (act !== me) return; me.i = pts.length - 1; me.end = pts.end; me.e = 0; done(pts); back(); V.set(draw()); });
    };
    var SURPRISE = ['', '🥾', '🐛', '🦴', '🧦'];

    // ---- the picture
    var lawn = function () {
      var g = P.grad(X.solo ? ['#4f9f86', '#3f8f63', '#357d50'] : ['#a5df7d', '#86cf68', '#6fbd57']), s = g.def, i, y;
      s += D.rect(1.5, 25.5, 97, 77, '#8a5229', 3) + D.rect(2.2, 25.9, 95.6, 75.6, '#c98a4f', 2.6) + D.rect(5, 28.5, 90, 70.5, g.url, 1.2); for (i = 0; i < 9; i += 2) s += D.rect(5 + i * 10, 28.5, 10, 70.5, '#ffffff', 0, 'opacity=".09"');
      // the rails that bounce are striped like candy
      if (r.hole === 'bank' || r.hole === 'zigzag') for (i = 0; i < 12; i++) { y = 30 + i * 5.6; s += D.rect(2.5, y, 2.3, 5.6, i % 2 ? '#ffffff' : '#ff5d73') + D.rect(95.2, y, 2.3, 5.6, i % 2 ? '#ffffff' : '#ff5d73'); if (r.hole === 'zigzag') s += D.rect(5 + i * 7.5, 26, 7.5, 2.3, i % 2 ? '#ffffff' : '#ff5d73'); }
      [[9, 95.5, '#ff7aa2'], [90, 95.6, '#ffd23f'], [50, 35, '#ffffff'], [8.6, 33, '#ffd23f'], [91.6, 34, '#ff7aa2']].forEach(function (q) { s += P.flower(q[0], q[1], 0.5, q[2]); });
      s += P.grass(12, 98, 16, X.solo ? '#2f7048' : '#5fae4b') + P.grass(70, 98, 18, X.solo ? '#2f7048' : '#5fae4b');
      return s;
    };
    var hedge = function (b) { var x = (b[0] + b[2]) / 2, y = b[3] - 1.6, i, s = D.oval(x, y + 0.6, 7, 1.4, 'rgba(20,50,20,.3)') + D.rect(x - 6, y - 4.4, 12, 4.8, '#2f8a48', 2); for (i = 0; i < 5; i++) s += D.circ(x - 4.8 + i * 2.4, y - 4.2 - (i % 2) * 0.5, 1.9, i % 2 ? '#4cae5c' : '#3f9e52'); return s + D.circ(x - 3, y - 2.2, 0.7, '#ff7aa2') + D.circ(x + 3.4, y - 3.4, 0.7, '#ffd23f') + eyes(x, y - 3.6, 0.62); };
    var back = function () {
      var s = lawn(), end = act && act.end, won = X.won() && end === 'win'; if (!X.started()) { B.set(s); return; }
      if (c.hills) c.hills.forEach(function (h, i) { s += mound(h.at[0], h.at[1]); if (end === 'win' && i === 0) s += gopher(h.at[0], h.at[1] - 3.6, 1.05, { up: true, hat: X.pick() }); if (end === 'hill' && act.pts.i === i) s += D.oval(h.at[0], h.at[1] - 4, 3.4, 1.1, '#3a2415') + D.pic(SURPRISE[i], h.at[0], h.at[1] - 8.4, 8.4, 'class="k-bob"'); });
      else if (r.hole !== 'mill') {
        s += hedge(c.blocks[0]) + hedge(c.blocks[1]) + bather(O[0], O[1], end === 'twin' || (won && prize === 'cannon' && act.e > 0));
        s += prize === 'volcano' ? volcano(H[0], H[1], won) : prize === 'frog' ? P.at(H[0], H[1], 0.88, bigmouth(0, 0, won ? 1 : 0)) : cannon(H[0], H[1], !won);
      }
      B.set(s);
    };
    var tool = function (fade) {   // the protractor that lies on the lawn
      var s = '', i, every = X.teach >= 1 || X.help ? 10 : 30, show = X.teach >= 2 || X.help || X.won(), p = function (a, q) { var z = spot(a, q); return z[0].toFixed(2) + ' ' + z[1].toFixed(2); }, a = d.aim;
      s += D.path('M' + p(0, RIM + 8.4) + 'A' + (RIM + 8.4) + ' ' + (RIM + 8.4) + ' 0 0 0 ' + p(180, RIM + 8.4) + 'Z', '#fffdf0', 'opacity=".9" stroke="#e0a93b" stroke-width=".9"');
      if (a > 0) s += D.path('M' + p(0, 0) + 'L' + p(0, 17) + 'A17 17 0 0 0 ' + p(a, 17) + 'Z', '#ffc93c', 'opacity=".85"');
      for (i = 0; i <= 180; i += 5) { var q0 = spot(i, RIM), q1 = spot(i, RIM + (i % 10 ? 1.4 : 2.6)); s += D.line(q0[0], q0[1], q1[0], q1[1], '#7d5535', i % 10 ? 0.3 : 0.5); }
      for (i = 0; i <= 180; i += 10) { if (i % every === 0) { q0 = spot(i, RIM + 5.8); s += K.txt(q0[0].toFixed(2), (q0[1] + 1.2).toFixed(2), i, 3.5, i === a && show ? '#e2543f' : INK); } if (twoRows && i % 30 === 0) { q0 = spot(i, RIM - 3.4); s += K.txt(q0[0].toFixed(2), (q0[1] + 1).toFixed(2), 180 - i, 2.7, '#a9713f'); } }
      s += D.line(TX, TY, TX + RIM, TY, '#7d5535', 0.5) + D.line(TX - RIM, TY, TX, TY, '#7d5535', 0.3, 'stroke-dasharray="1 1.2"');
      if (X.teach >= 1 || X.help) s += D.path('M' + TX + ' ' + (TY - 6) + 'h6v6', 'none', 'stroke="#7d5535" stroke-width=".5"') + D.line(TX, TY, TX, TY - RIM, '#7d5535', 0.3, 'stroke-dasharray="1 1.2"');
      if (show && a > 0) { q0 = a < 25 ? spot(a + 24, 15) : spot(a / 2, 11.6); s += K.txt(q0[0].toFixed(2), (q0[1] + 1.4).toFixed(2), a + '°', 4.4, INK); }
      return '<g opacity="' + fade + '">' + s + '</g>';
    };
    var club = function (a, back2) { var u = [Math.cos(a * RAD), -Math.sin(a * RAD)], h = [TX - u[0] * (3.4 + back2), TY - u[1] * (3.4 + back2)], n = [-u[1], u[0]], e = [h[0] - u[0] * 9 + n[0] * 1.5, h[1] - u[1] * 9 + n[1] * 1.5]; return D.line(h[0], h[1], e[0], e[1], '#5b6378', 1.1) + D.line((h[0] + e[0]) / 2, (h[1] + e[1]) / 2, e[0], e[1], '#ff5d73', 2.1) + D.line(h[0] - n[0] * 3, h[1] - n[1] * 3, h[0] + n[0] * 3, h[1] + n[1] * 3, '#3f4a68', 2.2) + D.line(h[0] - n[0] * 2.4, h[1] - n[1] * 2.4, h[0] + n[0] * 2.4, h[1] + n[1] * 2.4, '#8d98b8', 0.7); };
    var trail = function (n) { var s = '', i, b = act.pts; for (i = 0; i <= n; i += 2) s += (i ? 'L' : 'M') + b[i][0].toFixed(2) + ' ' + b[i][1].toFixed(2); return D.path(s, 'none', 'stroke="#ffffff" stroke-width="1" stroke-dasharray=".2 2.200" opacity=".95"'); };
    var draw = function () {
      var s = '', a = d.aim, end = act && act.end, moving = act && !end, won = X.won();
      if (r.hole === 'mill') { var sp = spin + (act && act.spin || 0); s += mill(O[0], O[1], '#4d9de0', -sp * (end === 'twin' ? 1 : 0.3), { mood: end === 'twin' ? 'wow' : 'happy' }) + mill(H[0], H[1], '#ff5d73', won && end ? sp : sp * 0.3, { rider: won && end === 'win' ? X.pick() : '', mood: won && end ? 'wow' : 'happy' }); }
      s += tool(moving ? 0.35 : won ? 0.5 : 1);
      if (!act) s += D.line(TX, TY, spot(a, 17)[0], spot(a, 17)[1], '#e2543f', 1.2) + D.arrow(TX, TY, spot(a, RIM - 0.6)[0], spot(a, RIM - 0.6)[1], '#e2543f', 1.1);
      else { if (end && !won) s += D.arrow(TX, TY, spot(a, RIM - 0.6)[0], spot(a, RIM - 0.6)[1], '#e2543f', 1.1); s += trail(act.i); }
      s += club(a, act ? act.k < 0.06 ? act.k * 90 : act.k < 0.1 ? (0.1 - act.k) * 130 : 0 : 0);
      var b = act ? act.pts[act.i] : [TX, TY]; if (!end || end === 'lawn') s += D.oval(b[0], b[1] + 1.8, 2, 0.6, 'rgba(20,50,20,.35)') + '<g transform="rotate(' + (act ? act.i * 9 : 0) + ' ' + b[0].toFixed(2) + ' ' + b[1].toFixed(2) + ')">' + D.pic(X.pick(), b[0], b[1], 4.8) + '</g>';
      return s;
    };
    var warm = function () { return gopher(50, 90, 2.6, { up: bounce > 1 }) + (X.step() === 1 || taps ? D.pic(X.pick(), 50, 58.6 - bounce, 11) : ''); };
    var whirl = function (ms) { var me = act; run(ms, function (k) { if (act !== me) return; me.spin = 900 * (1 - Math.pow(1 - k, 2)); V.set(draw()); }); };
    X.sk.after(30, function () { back(); });
    return {
      draw: function () { back(); if (!X.started()) { V.set(warm()); return; } V.set(draw()); X.go(X.demo ? null : [81, 112, 33, 12.5], X.won() ? null : 'Putt!'); },
      // the hand takes hold of the arrow first. In round 1 it then waits at the number
      point: function () { var p; if (act || X.teach < 1 || (d.moved && (X.teach < 2 || d.aim === r.ans))) return null; p = d.moved ? spot(r.ans, RIM + 4) : spot(d.aim, 23); return [p[0] + 3, p[1] + 6]; },
      miss: function () {
        X.say('Here it goes!'); putt(1500, function (pts) {
          var a = d.aim, e = pts.end, p = pts[pts.length - 1]; sound('no');
          X.say(e === 'twin' || a === 180 - r.ans ? (r.ans < 90 ? r.ans + '° stops before straight up!' : r.ans + '° goes past straight up!') : a < r.ans ? 'That was ' + a + '°. Open it more!' : 'That was ' + a + '°. Too wide open!');
          if (e === 'twin' && r.hole === 'mill') { whirl(1800); [0, 1, 2, 3].forEach(function (i) { X.sk.after(160 + i * 230, function () { if (act) fx.fly(st, ['🧦', '🧀', '🥾', '🧦'][i], [O[0], O[1] - 14], [O[0] + [-16, 14, -5, 20][i], O[1] + [14, 9, 20, 22][i]], { size: 8, high: 14, ms: 900, spin: 400 }); }); }); }
          else if (e === 'twin') { fx.boom(st, 'splash', O[0], O[1] - 3, { n: 44, size: 1.3 }); fx.shake(st, 1); fx.fly(st, '', [O[0], O[1] - 9], [O[0] < 50 ? O[0] + 24 : O[0] - 24, 60], { size: 9, high: 16, ms: 1000, spin: 540, html: '<svg viewBox="-5 -5 10 7" style="width:100%"><path d="M-4.400 1q.4 -4.600 4.400 -4.600t4.400 4.600q-4.400 -1.300 -8.800 0z" fill="#ff7ab5"/></svg>' }); }
          else if (e === 'hill') { fx.boom(st, 'dust', p[0], p[1] - 4, { n: 18, colors: ['#8a5a34', '#a9744a'] }); fx.shake(st, 0.6); }
          else fx.boom(st, 'dust', p[0], p[1], { n: 8 });
        }); X.later(6400, function () { stop(); X.say(X.askFor()); });
      },
      win: function () {
        X.say('Here it goes!'); putt(X.demo ? 1100 : 1900, function () {
          var me = act; sound('yes'); fx.punch(st, H[0], H[1], 1.08);
          if (c.hills) { X.say('Hey! That is my new hat!'); fx.boom(st, 'dust', H[0], H[1] - 4, { n: 20, colors: ['#8a5a34', '#a9744a'] }); fx.boom(st, 'confetti', H[0], H[1] - 8, { n: 36 }); }
          else if (r.hole === 'mill') { X.say('Wheee! I am so dizzy!'); whirl(2600); fx.boom(st, 'petal', H[0], H[1] - 14, { n: 30, size: 1.3 }); }
          else if (prize === 'frog') { X.say('Gulp! Burp. Excuse me!'); X.sk.after(420, function () { sound('toot'); fx.boom(st, 'bubble', H[0], H[1] - 6, { n: 26, size: 1.5 }); fx.shake(st, 0.6); }); }
          else if (prize === 'cannon') { X.say('Boom! There goes the gopher!'); fx.boom(st, 'smoke', H[0], H[1] - 11, { n: 26, size: 1.3 }); fx.shake(st, 1.4); fx.fly(st, '', [H[0], H[1] - 12], [O[0], O[1] - 5], { size: 13, high: 9, ms: 1300, spin: 720, html: '<svg viewBox="-7 -13 14 14" style="width:100%">' + gopher(0, 0, 1, { free: true, up: true }) + '</svg>', then: function () { me.e = 1; sound('ding'); fx.boom(st, 'splash', O[0], O[1] - 3, { n: 50, size: 1.4 }); X.say('Splash! Room for two?'); back(); } }); }
          else { X.say('It woke up! It is full of donuts!'); fx.shake(st, 1.6); fx.boom(st, 'ember', H[0], H[1] - 13, { n: 40, size: 1.6 }); ['🍩', '🍕', '🍩', '🧁', '🍪', '🍩', '🌮', '🍩'].forEach(function (e, i) { X.sk.after(80 + i * 150, function () { fx.fly(st, e, [H[0], H[1] - 13], [10 + (i * 37) % 82, 60 + (i * 23) % 36], { size: 9, high: 20 + (i % 3) * 6, ms: 1100, spin: 500 }); }); }); }
          if (X.index === X.total - 1 && !X.demo) X.sk.after(1900, function () { fx.finale(X); });
        });
      }
    };
  };

  /* ------------------------------------------------------------------ golf
     Mini golf, for angles. The hole is hidden. A gopher holds up the angle, the child turns the putter to that
     angle on a half-circle of marks around the tee, and putts. Then the flag pops up where the hole really is,
     so the ball either drops in or rolls past it.

       aim:  d          "Putt at 60°." The putter starts flat, pointing right (0°), and the child turns it open.
       turn: [a, b]     "Start at 30°. Turn 45° more." The putter starts at a°, and a blue line stays there. The
                        child turns b° more. The two angles are parts of one bigger angle.

     The angle is a turn the child makes: a yellow wedge opens from the starting line as the putter moves.
     From round 3 the half-circle carries a second row of numbers running the other way, like a real protractor,
     so reading the wrong row sends the ball to the mirror side.
     A miss plays out: the ball rolls where it was aimed and the flag shows how far off that was.
     One choice, asked for first: the color of the ball (round 1 opens with six; `play: false` skips it).
     Something to keep: every hole made adds a flag to the row at the top.
     Very little to read, and a hand shows the first tap in every guided round.

     Teaching fades. `teach: 2` (round 1): every ten is numbered and the putter says its angle. `teach: 1` (round 2):
     every ten is numbered. After that only every thirty, until a miss.

     Round keys: aim (5 to 175, a multiple of 5) or turn [start, more] (both multiples of 5, ending at 175 or less),
                 trap (the angle putted in the known slip), teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no ball to pick), rounds (3 to 6).
     The last round is the solo one and may be { alt: [...] }. */
  function golf(spec) {
    var rounds = Array.isArray(spec.rounds) ? spec.rounds : [];
    if (rounds.some(function (o) { return o.hole || (Array.isArray(o.alt) && o.alt.some(function (x) { return x.hole; })); })) return course(spec);
    if (rounds.length < 3 || rounds.length > 6) fail('golf', 'needs 3 to 6 rounds, got ' + rounds.length);
    var total = rounds.length, tally = [], used = [], ball = 0;
    var BALLS = ['#ffffff', '#ffd45c', '#ff8a5c', '#7fd3ff', '#c5a3ff', '#ff9ecb'];
    var five = function (v) { return typeof v === 'number' && v % 5 === 0; };

    function read(o, name) {
      var r, trap = +o.trap;
      if (o.aim != null) { if (!five(o.aim) || o.aim < 5 || o.aim > 175) fail('golf', name + ' needs `aim`: 5 to 175, a multiple of 5'); r = { start: 0, more: o.aim, ans: o.aim, turn: false }; }
      else if (Array.isArray(o.turn) && o.turn.length === 2) { var a = o.turn[0], b = o.turn[1]; if (!five(a) || !five(b) || a < 5 || b < 5 || a + b > 175) fail('golf', name + ' needs `turn`: [start, more], multiples of 5 ending at 175 or less'); r = { start: a, more: b, ans: a + b, turn: true }; }
      else fail('golf', name + ' needs `aim`: an angle or `turn`: [start, more]');
      if (!five(trap) || trap < 0 || trap > 180 || trap === r.ans || trap === r.start) fail('golf', name + ' needs a `trap` angle that is not the answer');
      r.trap = trap; return r;
    }
    // what a tutor would say while the hand plays the same kind of round
    function tell(r) {
      var up = r.ans > 90;
      if (r.turn) return ['The blue line is at ' + r.start + '. Do not go back to 0!', { at: 1, say: 'Turn ' + r.more + ' more from there.' }, { at: 99, say: r.start + ' + ' + r.more + ' = ' + r.ans + '. Two turns make one big angle.' }];
      return ['Start at 0, on the right. One big turn is 10.', { at: up ? 9 : 1, say: up ? 'Straight up is 90. We need more, so keep going.' : 'Count the outside numbers: 10, 20, 30.' }, { at: 99, say: up ? r.ans + ' is more than 90, so it leans to the left.' : r.ans + ' is less than 90, so it stops before straight up.' }];
    }
    // demo: the same kind of round for the example that opens the game and for "Let's do one together". Nothing in it is counted
    function build(o, index, solo, name, demo) {
      var r = read(o, name), onDone = null, onMissed = null, again = false, me = null; if (!demo) used[index] = o;
      var teach = solo ? 0 : (o.teach == null ? (index === 0 ? 2 : index === 1 ? 1 : 0) : +o.teach);
      var gate0 = !demo && index === 0 && !solo && spec.play !== false, twoRows = index >= 2;
      var hints = solo ? [] : (Array.isArray(o.hints) ? o.hints : o.hint ? [o.hint] : Array.isArray(spec.hints) ? spec.hints : spec.hint ? [spec.hint] : []);
      if (!solo && !hints.length) fail('golf', name + ' is a guided round with no hint');
      var tag = str(o.tag || spec.tag || 'known_slip');
      var askText = str(o.ask || (r.turn ? 'Start at ' + r.start + '°. Turn ' + r.more + '° more!' : 'Putt at ' + r.ans + '°!'));
      var to = function (deg) { var d = deg - r.start, out = []; if (d > 0) { if (d >= 10) out.push({ tap: 'big', times: Math.floor(d / 10) }); if (d % 10) out.push({ tap: 'turn' }); } else if (d < 0) out.push({ tap: 'back', times: -d / 5 }); return out; };
      var steps = function (deg) { return (gate0 && !again ? [{ tap: 'pick1' }] : []).concat(to(deg)); };
      me = {
        gated: gate0, askNow: function () { return askText; }, comeBack: function () { again = true; this.back = true; if (gate0) this.say = 'Turn the putter to the angle!'; }, lines: tell(r),
        how: r.turn ? ['The blue line is where we start. The red one is the putter.', { at: 1, say: 'The yellow part is how much more it turns.' }] : ['The red line is your putter. Turn it with the keys.', { at: 1, say: 'Stop at the angle on the card. Then putt!' }],
        id: 'hole' + (index + 1), phase: solo ? 'solo' : 'guided', action: 'Putt!', scene: 'paper', height: 122,
        say: o.say || (solo ? 'Last hole. You can do it!' : (gate0 ? 'Pick your ball. Then turn' : 'Turn') + ' the putter to the angle!'),
        hints: hints.slice(0, 3),
        win: solo ? '' : str(o.win || (r.turn ? 'Yes! ' + r.start + '° and ' + r.more + '° more is ' + r.ans + '°.' : 'Yes! ' + r.ans + '°. In the hole!')),
        setup: function (stage, sk) {
          var gate = gate0 && !again, aim = r.start, won = false, wave = 0, started = !gate, moved = false, help = again, shown = false, k, TX = 50, TY = 87, R = 36;
          var at = function (deg, rad) { var t = deg * Math.PI / 180; return [TX + rad * Math.cos(t), TY - rad * Math.sin(t)]; };
          stage.block({ x: 0, y: 0, w: 100, h: 122, color: 'linear-gradient(#bfe9ff 0%, #e3f6ff 20%, #8fd07a 20%, #7cc468 100%)', round: 0, z: 1 });
          stage.block({ x: 3, y: 8, w: 94, h: 15, color: 'rgba(255,255,255,.97)', border: 'border', round: 3.6, z: 4 });
          var host = stage.sprite({ emoji: '🐹', size: 9, x: 11, y: 15.5, z: 6, float: true, label: 'The gopher' });
          var mood = stage.sprite({ emoji: '💭', size: 4.2, x: 17.5, y: 10.4, z: 7 }), feel = function (e) { mood.set({ emoji: e }).pop(); };
          var intro = 'Pick your ball!';
          var ask = stage.label({ id: 'ask', text: started ? askText : intro, x: 58, y: 15.5, w: 72, size: 4.6, z: 5 });
          var state = stage.sprite({ id: 'state', html: '', w: 1, h: 1, x: 1, y: 1, z: 1, data: { aim: aim, moved: false, started: started } }); state.el.style.pointerEvents = 'none';
          var green = stage.sprite({ html: '', w: 100, h: 68, x: 50, y: 61, z: 2, label: 'The putting green' }); green.el.style.pointerEvents = 'none';
          // everything on the green is drawn in one picture. Its units are the stage's, shifted down by 27.
          var greenSvg = function () {
            var P = function (deg, rad) { var p = at(deg, rad); return p[0].toFixed(2) + ' ' + (p[1] - 27).toFixed(2); }, out = '', d, every = teach >= 1 || help ? 10 : 30;
            out += '<path d="M' + P(0, R + 9) + ' A' + (R + 9) + ' ' + (R + 9) + ' 0 0 0 ' + P(180, R + 9) + ' L' + P(180, 0) + ' Z" fill="#a8e08f" stroke="#5aa64a" stroke-width=".6"/>';
            var wedge = function (a, b, fill) { return b > a ? '<path d="M' + P(0, 0) + ' L' + P(a, 15) + ' A15 15 0 0 0 ' + P(b, 15) + ' Z" fill="' + fill + '"/>' : ''; };
            if (started) { if (r.turn) out += wedge(0, r.start, 'rgba(63,147,210,.35)'); out += wedge(r.start, aim, 'rgba(255,212,92,.85)'); }
            for (d = 0; d <= 180; d += 5) out += '<path d="M' + P(d, R) + ' L' + P(d, R + (d % 10 ? 1.4 : 2.6)) + '" stroke="' + K.LINE + '" stroke-width="' + (d % 10 ? 0.3 : 0.5) + '"/>';
            for (d = 0; d <= 180; d += 10) {
              if (d % every === 0) out += '<text x="' + at(d, R + 5.6)[0].toFixed(2) + '" y="' + (at(d, R + 5.6)[1] - 27 + 1.2).toFixed(2) + '" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="3.4" fill="' + INK + '">' + d + '</text>';
              if (twoRows && d % 30 === 0) out += '<text x="' + at(d, R - 3.4)[0].toFixed(2) + '" y="' + (at(d, R - 3.4)[1] - 27 + 1).toFixed(2) + '" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="600" font-size="2.6" fill="#8a5a2b">' + (180 - d) + '</text>';
            }
            out += '<path d="M' + P(180, R) + ' L' + P(0, R) + '" stroke="' + K.LINE + '" stroke-width=".4" stroke-dasharray="1 1"/>';
            if (started && r.turn) out += '<path d="M' + P(0, 0) + ' L' + P(r.start, R) + '" stroke="#3f93d2" stroke-width=".9" stroke-linecap="round"/>';
            if (started) out += '<path d="M' + P(0, 0) + ' L' + P(aim, R) + '" stroke="#e2543f" stroke-width="1.1" stroke-linecap="round"/><circle cx="' + at(aim, R)[0].toFixed(2) + '" cy="' + (at(aim, R)[1] - 27).toFixed(2) + '" r="1.3" fill="#e2543f"/>';
            if (shown) out += '<circle cx="' + at(r.ans, R)[0].toFixed(2) + '" cy="' + (at(r.ans, R)[1] - 27).toFixed(2) + '" r="2.4" fill="#1f2d3a"/>';
            if (started && (teach >= 2 || help)) out += '<text x="' + at((r.start + aim) / 2 || 8, 21)[0].toFixed(2) + '" y="' + (at((r.start + aim) / 2 || 8, 21)[1] - 27 + 1.4).toFixed(2) + '" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="4" fill="' + INK + '">' + (aim - r.start) + '°</text>';
            return '<svg viewBox="0 0 100 68" style="width:100%;height:100%">' + out + '</svg>';
          };
          var flag = stage.sprite({ emoji: '⛳', size: 8, x: at(r.ans, R + 1)[0], y: at(r.ans, R + 1)[1] - 3, z: 6, hidden: true });
          var ballHtml = function () { return '<div style="width:100%;height:100%;box-sizing:border-box;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffffff,' + BALLS[ball] + ');border:.4cqw solid ' + K.EDGE + '"></div>'; };
          var ballSp = stage.sprite({ html: ballHtml(), w: 5, h: 5, x: TX, y: TY, z: 7, hidden: !started, label: 'The ball' }); ballSp.el.style.pointerEvents = 'none';
          var change = function (d) {
            if (won || !started) return; var next = aim + d; if (next < 0 || next > 180) { green.shake(); sound('no'); return; }
            aim = next; moved = true; shown = false; flag.hide(); wave += 1; ballSp.el.style.transition = ''; ballSp.moveTo(TX, TY, { jump: true }); ask.set(askText); draw(); sound('tick');
          };
          var keys = [stage.sprite({ id: 'back', html: tile('↻ 5°', false, 4.2), w: 24, h: 13, x: 16, y: 108, z: 9, hidden: !started, label: 'Turn the putter back 5 degrees', tap: function () { change(-5); } }),
            stage.sprite({ id: 'turn', html: tile('↺ 5°', true, 4.2), w: 24, h: 13, x: 50, y: 108, z: 9, hidden: !started, label: 'Turn the putter 5 degrees more', tap: function () { change(5); } }),
            stage.sprite({ id: 'big', html: tile('↺ 10°', true, 4.2), w: 28, h: 13, x: 82, y: 108, z: 9, hidden: !started, label: 'Turn the putter 10 degrees more', tap: function () { change(10); } })];
          K.touch(stage, { x: 3, y: 27, w: 94, h: 66, z: 6, on: function () { return started && !won && !shown; }, value: function () { return aim; }, set: function (v) { change(v - aim); stage.changed(); }, dir: 'turn', at: function () { return at(aim, 26); }, want: function (x, y) { var a = Math.atan2(TY - y, x - TX) * 180 / Math.PI; if (a < -90) a = 180; return Math.max(0, Math.min(180, Math.round(a / 5) * 5)); } });
          var dots = [];
          if (gate) BALLS.forEach(function (c, i) {
            dots.push(stage.sprite({ id: 'pick' + (i + 1), html: '<div style="width:100%;height:100%;box-sizing:border-box;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffffff,' + c + ');border:.4cqw solid ' + K.EDGE + ';box-shadow:0 .8cqw 0 ' + K.EDGE + ';cursor:pointer"></div>', w: 12, h: 12, x: 11.5 + i * 15.4, y: 108, z: 12, label: 'Pick this ball', tap: function () {
              if (started) return; ball = i; started = true; dots.forEach(function (d) { d.hide(); }); keys.forEach(function (s) { s.show(); }); ballSp.set({ html: ballHtml(), w: 5, h: 5 }); ballSp.show();
              sound('ding'); feel('😀'); ask.set(askText); draw(); if (me.started) me.started();
            } }));
          });
          for (k = 0; k < total; k++) stage.sprite({ id: 'star' + k, emoji: tally[k] === undefined ? '⚪' : '⛳', size: 3.8, x: 96.6 - (total - 1 - k) * 5, y: 4.4, z: 6, label: 'Hole ' + (k + 1) });
          var mark = function (good) { if (!demo && tally[index] === undefined) tally[index] = good; };
          var hand = stage.sprite({ emoji: '👆', size: 8, x: 50, y: 50, z: 25, float: true }); hand.el.style.pointerEvents = 'none'; hand.hide();
          var draw = function () {
            green.set({ html: greenSvg(), w: 100, h: 68 });
            state.data.aim = aim; state.data.moved = moved; state.data.started = started;
            var p = solo || won || shown ? null : !started ? [15, 115] : (teach >= 2 ? aim !== r.ans : !moved) ? [aim > r.ans ? 20 : r.ans - aim >= 10 ? 88 : 56, 115] : null;
            if (p && !demo) { hand.show(); hand.moveTo(p[0], p[1]); } else hand.hide();
          };
          var roll = function (deg, far) { var p = at(deg, far); ballSp.el.style.transition = 'left .75s cubic-bezier(.2,.7,.3,1), top .75s cubic-bezier(.2,.7,.3,1)'; ballSp.moveTo(p[0], p[1]); };
          draw();

          onMissed = function () {
            if (won) return;
            var mine = (wave += 1), off = Math.abs(aim - r.ans);
            mark(false); help = true; shown = true; feel('😮'); host.shake(); sound('tick'); draw(); flag.show(); flag.pop(); roll(aim, R + 6);
            sk.after(800, function () { if (mine !== wave || won) return; sound('no'); if (off >= 30) stage.burst(at(aim, R + 6)[0], at(aim, R + 6)[1], ['💦', '🦆']); });
            ask.set(solo ? (off >= 30 ? 'Splash! Way off.' : 'So close!') : off + '° off! You putted at ' + aim + '°.');
            sk.after(4400, function () { if (mine !== wave || won) return; shown = false; flag.hide(); ballSp.el.style.transition = ''; ballSp.moveTo(TX, TY, { jump: true }); draw(); ask.set(askText); });
          };
          onDone = function () {
            won = true; wave += 1; help = true; shown = true; mark(sk.round.attempts <= 1); feel('🎉'); hand.hide(); draw(); flag.show(); flag.pop(); roll(r.ans, R);
            var sticker = stage.get('star' + index); if (sticker && !demo) sticker.set({ emoji: '⛳' }).pop();
            sk.after(780, function () { sound('yes'); ballSp.hide(); stage.burst(at(r.ans, R)[0], at(r.ans, R)[1], ['⭐', '✨', '⛳']); });
            ask.set(sk.round.attempts <= 1 ? 'Hole in one! ' + r.ans + '°' : 'In the hole! ' + r.ans + '°');
            if (demo) return; K.cheer(stage, sk, K.streak(tally, index), 50, 34);
            if (index === total - 1) sk.after(1900, function () { var first = tally.filter(function (x) { return x === true; }).length; ask.set('Course done! ' + first + ' of ' + total + ' in one.'); stage.burst(72, 6, ['🎉', '⛳', '⭐']); sk.confetti(); });
          };
        },
        check: function (stage) { var d = stage.get('state'); return !!(d && d.data.started && d.data.aim === r.ans); },
        solution: function () { return steps(r.ans); },
        mistakes: [{ tag: tag, when: function (stage) { var d = stage.get('state'); return !!(d && d.data.started && d.data.aim === r.trap); },
          say: str(o.why || (r.turn ? 'Keep the first ' + r.start + '°. Then turn ' + r.more + '° more from there.' : 'Start at 0 on the right. Count up along the outside numbers.')),
          steps: function () { return steps(r.trap); } }],
        onWin: function () { if (onDone) onDone(); },
        onMiss: function () { if (onMissed) onMissed(); },
        ready: function (stage) { var d = stage.get('state'); return !!(d && d.data.started && d.data.moved); }
      };
      return me;
    }
    var last = rounds.length - 1, made = rounds.map(function (o, i) {
      var solo = i === last, pick = solo && Array.isArray(o.alt) && o.alt.length ? S.pick(o.alt) : o;
      if (solo && Array.isArray(o.alt)) o.alt.forEach(function (x, k) { read(x, 'the last round, variant ' + (k + 1)); });
      return build(pick, i, solo, solo ? 'the last round' : 'round ' + (i + 1));
    });
    // a sister round for the lesson: the same kind of question, or else the round itself
    var sister = function (i, easy) {
      var mine = used[i], pool = rounds.slice(0, i).reverse().concat((rounds[last].alt || []).filter(function (o) { return used.indexOf(o) < 0; }), rounds.slice(i + 1, last)); if (easy) pool = (rounds[last].alt || []).filter(function (o) { return used.indexOf(o) < 0; }).sort(function (a, b) { var w = function (o) { return o.turn ? o.turn[0] + o.turn[1] : Math.abs(o.aim - 70); }; return w(a) - w(b); }).concat(rounds.slice(i + 1, last), pool);   // the example at the start: a small one that the game will not ask
      var by = function (f) { return pool.filter(function (o) { return f(o) === f(mine); })[0]; };
      var o = by(function (o) { return !!o.turn + '' + (o.aim > 90); }) || by(function (o) { return !!o.turn; }) || mine, D = build(Object.assign({}, o, { teach: 2 }), Math.min(i, last - 1), false, 'a lesson', true); D.same = o === mine; return D;
    };
    return { demo: sister, title: spec.title, emoji: spec.emoji || '⛳', premise: spec.premise, outro: spec.outro, finaleEmoji: spec.finale || '⛳', rounds: made };
  }
  S.shell.add('golf', golf);
})();
