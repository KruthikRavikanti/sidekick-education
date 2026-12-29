/* Sidekick game shell: splashzone. Splash Zone, a giant water balloon slingshot on a summer roof (grades 7 and 8). It sits on core.js, look.js, pieces.js.
   Pull the pouch back, let go, and watch it fly. Landing spot = m × pull + b, always. Short test shots leave a mark and a line in the table;
   the shot that counts is always longer than any test, so the child has to find the rule first.
     m: 2, big: 6, trap: 3              the big shot is pull 6: park the pool where it will land (12 m).
     m: 0.5, pool: 4, trap: 2           the pool stands at 4 m: pull back as far as it takes (8 notches).
     b: 5                               the slingshot stands 5 m along the tape, so every shot starts there.
     test: 3                            the child may fire test shots, up to pull 3.
     notes: [0, 1]                      no test shots; the crew wrote these two down. Pull 0 is the start itself, so this is the easy one:
                                        the start is seen, and so is what one notch adds. [1, 2]: work back to the start. [3, 5]: share out the notches too.
     towel: true                        a beach towel hides the start of the tape. With full help (teach 2) it is off, and pull 0 is in the notes.
   In a round with full help the hops are counted from the start up to the pool, so round 1 has one job: roll the pool to hop number `big`.
   Pulls are 1 to 12, spots are whole meters.   Round keys: the ones above, far (length of the tape); teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), floats (six emoji), sky ('day' or 'dusk'), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, sound = K.sound, PI = Math.PI, nice = K.nice;
  var no = function (t) { K.fail('splashzone', t); };
  var PINK = '#e5247a', WATER = '#0a9bd0', INK = '#3a1330', LEMON = '#ffd23f', TOP = 12, FLOOR = 80;

  var SKY = { day: ['#ffd84a', '#ffcf5e', '#ffab78', '#ff8f86', '#ffa286', '#ff8d7e', '#ffd0a6', '#ff8a6b', '#f26a6e'], dusk: ['#3f2a78', '#8d3f92', '#ee6a86', '#ffb06a', '#7c4391', '#61347f', '#ffcf7a', '#8a3f86', '#5c2c70'] }, sky = 'day';
  var T = K.look('splashzone', { sound: 'bubble|2', fx: 'splash', host: '🩱', sleek: { bg: ['#ffe07a', '#ffb27a'], acc: PINK, acc2: WATER, light: true, pattern: 'none', crew: { style: 'scarf', gear: 'visor', skin: '#9a5b36', top: LEMON } }, art: function (p) {
    var H = p.T, t = p.top, c = SKY[sky] || SKY.day, g = P.grad(c.slice(0, 4)), w = P.grad([c[7], c[8]]), s = g.def + w.def + D.rect(0, 0, 100, H, g.url), i, k, r = 7, x;
    // the sun, huge and lazy, with poster rays
    for (i = 0; i < 18; i++) s += D.poly([[72, t + 14], [72 + 130 * Math.cos(i * PI / 9), t + 14 + 130 * Math.sin(i * PI / 9)], [72 + 130 * Math.cos((i + 0.5) * PI / 9), t + 14 + 130 * Math.sin((i + 0.5) * PI / 9)]], '#fff3b8', 'opacity=".2"'); s += D.circ(72, t + 14, 19, '#fff6c9', 'opacity=".55"') + D.circ(72, t + 14, 13.5, '#fffbe6') + P.cloud(16, t - 7, 1.1, '#fff8ea') + P.cloud(44, t - 1, 0.7, '#fff8ea', 'opacity=".9"');
    for (x = -3, i = 0; i < 15; i++) { r = (r * 37 + 11) % 97; k = 24 + r % 26; var q = 5 + r % 5; s += D.rect(x, t + 82 - k, q, k, c[4], 0.5) + (r % 4 === 0 ? D.rect(x + q / 2 - 2, t + 77 - k, 4, 5, c[4], 1) : ''); x += q + 0.6; }
    for (x = -2, i = 0, r = 11; i < 12; i++) { r = (r * 41 + 7) % 97; k = 10 + r % 17; q = 7 + r % 5; s += D.rect(x, t + 82 - k, q, k, c[5], 0.5); for (var j = 0; j < k / 4; j++) s += D.rect(x + 1.2, t + 83.4 - k + j * 4, q - 2.4, 1, c[6], 0.3, 'opacity=".7"'); x += q + 0.7; }
    // our own building: a white roof edge, a coral wall, striped awnings
    s += D.rect(0, t + FLOOR, 100, H, w.url) + D.rect(0, t + FLOOR - 0.4, 100, 2, '#fff6e6'); for (i = 0; i < 5; i++) { var ax = 2 + i * 20; s += D.rect(ax + 1.500, t + 117, 13, 14, '#7ed4ea', 1, 'stroke="#fff6e6" stroke-width=".9"'); for (k = 0; k < 6; k++) s += D.path('M' + (ax + k * 2.700) + ' ' + (t + 113.5) + 'h2.700v4.300q-1.350 1.600 -2.700 0z', k % 2 ? '#ffffff' : PINK); }
    if (sky === 'dusk') { s += D.path('M0 ' + (t + 25) + 'Q26 ' + (t + 33) + ' 52 ' + (t + 26) + 'T100 ' + (t + 25), 'none', 'stroke="#2a1748" stroke-width=".5"'); for (i = 0; i < 13; i++) s += D.circ(3 + i * 7.8, t + 27 + Math.abs(Math.sin((3 + i * 7.8) / 50 * PI)) * 2, 2, '#ffe9a8', 'opacity=".25"') + D.circ(3 + i * 7.8, t + 27 + Math.abs(Math.sin((3 + i * 7.8) / 50 * PI)) * 2, 0.8, '#fff3c4'); }
    return s;
  } });
  var SKIN = ['#8d5a3b', '#f0c3a0', '#c68a5e', '#5e3a26', '#e2ab82'];

  // a water balloon: wobbly, shiny, knot at the back. q squashes it
  var balloon = function (x, y, s, q, a) { q = q || 0; return '<g transform="translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') rotate(' + (a || 0).toFixed(1) + ') scale(' + (s * (1 + q)).toFixed(3) + ' ' + (s * (1 - q)).toFixed(3) + ')"><path d="M-3.200 0l-1.500 -1.200v2.400z" fill="#b3135a"/><path d="M-3.400 0q.6 -3.200 3.800 -3.200t3.400 3.200 -3.400 3.200 -3.800 -3.200z" fill="' + PINK + '"/><path d="M-1.200 1.800q3.200 1.400 4.600 -1.600 -.4 2.800 -3 2.900 -1.200 0 -1.600 -1.300z" fill="#ff7ab5" opacity=".9"/><ellipse cx="-.2" cy="-1.500" rx="1.200" ry=".7" fill="#ffffff" opacity=".85"/></g>'; };
  // a friend, side on, feet at (x, y). lean tips them back, hands reach to `to`
  var pal = function (x, y, s, c, i, lean, to, wet) {
    var sk = SKIN[i % 5], a = (lean || 0) * PI / 180, bx = x - Math.sin(a) * 5.4 * s, by = y - Math.cos(a) * 5.4 * s, hx = x - Math.sin(a) * 8.4 * s, hy = y - Math.cos(a) * 8.4 * s, hipx = x - Math.sin(a) * 3 * s, hipy = y - Math.cos(a) * 3 * s;
    return D.line(hipx, hipy, x + 1.4 * s, y - 0.3, sk, 1.2 * s) + D.line(hipx, hipy, x - 0.7 * s, y - 0.3, sk, 1.2 * s) + D.line(hipx, hipy, bx, by, c, 2.9 * s) + D.line(hipx - 0.1, hipy + 0.2, hipx + 0.2, hipy + 1, '#2b5fd0', 2.7 * s) + (to ? D.line(bx, by, to[0], to[1], sk, 1 * s) + D.circ(to[0], to[1], 0.75 * s, sk) : D.line(bx, by, bx - 1.8 * s, by - 2.6 * s, sk, 1 * s) + D.line(bx, by, bx + 1.8 * s, by - 2.6 * s, sk, 1 * s)) + D.circ(hx, hy, 1.55 * s, sk) + D.path('M' + (hx - 1.7 * s) + ' ' + (hy + 0.1 * s) + 'a1.700 1.800 0 0 1 ' + 3.4 * s + ' 0z', ['#2a1a18', '#5a2e1b', '#1d1a22'][i % 3]) + (wet ? '' : D.rect(hx - 0.1 * s, hy - 0.2 * s, 1.7 * s, 0.7 * s, '#1d1230', 0.3));
  };
  var pigeon = function (x, y, s, wet) { return P.at(x, y, s, '<path d="M-3.400 -1.200q-1.600 .3 -2.700 -.3l2.400 -1.300z" fill="#5d6b86"/><path d="M-3.600 -1.600q.6 -2.600 3.400 -2.400 .7 -2.200 2.300 -2 1.700 .3 1.300 2.200 -.3 3.800 -3.600 3.800 -2.600 0 -3.400 -1.600z" fill="' + (wet ? '#7fa9c9' : '#8b9ab8') + '"/><path d="M-2.400 -2.400q1.800 -.7 2.800 .5 -1.200 1.300 -2.800 -.5z" fill="#66759a"/><path d="M3.300 -4.800l1.200 .4 -1.200 .4z" fill="#ff9f43"/><circle cx="2.300" cy="-5" r=".35" fill="#1d1230"/><path d="M-.6 0v1M.6 0v1" stroke="#e5247a" stroke-width=".4"/>' + (wet ? '<path d="M1.400 -6.200l-.6 -1.500M2.200 -6.200l.1 -1.600M3 -6l.8 -1.300" stroke="#66759a" stroke-width=".5"/><path d="M1.500 -5.900l1.500 .4" stroke="#1d1230" stroke-width=".4"/>' : '')); };
  var run = function (X, ms, step, done) { if (fx.calm) { step(1); if (done) done(); return; } var t0 = null, tick = function (t) { if (!X.stage.el.isConnected) return; if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / ms); step(k); if (k < 1) window.requestAnimationFrame(tick); else if (done) done(); }; window.requestAnimationFrame(tick); };
  var lim = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; };
  var small = function (t, w) { return '<span style="display:grid;justify-items:center;line-height:1">' + t + '<small style="font-size:3cqw;opacity:.75;margin-top:.7cqw">' + w + '</small></span>'; };

  S.shell.add('splashzone', function (spec) {
    sky = SKY[spec.sky] ? spec.sky : 'day';
    return K.build('splashzone', spec, {
      picks: ['🦩', '🦆', '🐙', '🐬', '🍍', '🦀'], pickKey: 'floats', pickLabel: 'Put this float in the pool', lines: ['Pick a float for the pool.', 'Fill a balloon. Tap it 3 times.'], intro: 'Pick a float for the pool. Then fill a balloon.', hostLabel: 'The roof captain', emoji: '💦', done: 'The pool is full. Everybody in!', last: 'Last balloon. No help this time.', askSize: 4, cheerAt: [50, 31],
      read: function (o, nm) {
        var r = { m: o.m, b: o.b || 0, kind: o.big != null ? 'park' : 'pull', test: o.test || 0, notes: o.notes || [], towel: !!o.towel && o.teach !== 2, trap: o.trap };
        if (!(o.m > 0) || (o.big == null) === (o.pool == null)) no(nm + ' needs `m` and one of `big` or `pool`');
        if (r.kind === 'park') { r.hold = o.big; r.ans = nice(o.m * o.big + r.b); } else { r.spot = o.pool; r.ans = nice((o.pool - r.b) / o.m); }
        r.land = r.kind === 'park' ? r.ans : o.pool; r.far = o.far || [8, 12, 16, 20, 24, 30, 36, 40].filter(function (v) { return v >= Math.max(r.land, r.kind === 'park' ? o.trap : 0) + (r.kind === 'park' ? 4 : 2); })[0];
        if (!int(r.ans, 1, r.kind === 'park' ? 40 : TOP) || !int(o.trap, 1, r.kind === 'park' ? 40 : TOP) || o.trap === r.ans || !r.far) no(nm + ': the answer ' + r.ans + ' and `trap` must be whole, different and in reach'); if (r.kind === 'park' && !int(o.big, 1, TOP)) no(nm + ': `big` is 1 to ' + TOP);
        var pull = r.kind === 'park' ? o.big : r.ans; if (!r.test === !r.notes.length || r.test >= pull || r.notes.some(function (v) { return !int(v, 0, TOP) || v >= pull; })) no(nm + ' needs `test` or `notes`, all shorter than the shot that counts'); return r;
      },
      data: function (G) { var r = G.r, t = r.notes.slice(); if (r.b && t.length && G.teach >= 2 && t.indexOf(0) < 0) t.unshift(0); return { p: r.kind === 'park' && t.length ? r.hold : 0, q: r.kind === 'park' ? r.far : r.spot, t: t }; },   // no tests: the big shot is loaded already, and it is seen how far
      say: function (G) { var r = G.r; if (r.notes.length) return (r.towel ? 'A towel hides the start. Work back to it from the notes. ' : '') + (r.kind === 'park' ? 'Drag the pool to where the balloon will land.' : 'Drag the pouch back, far enough for the pool.'); return (r.test ? 'Fire short test shots first. ' : 'Read the crew notes first. ') + (G.r.kind === 'park' ? 'Then drag the pool to where the big shot will land.' : 'Then drag the pouch back, far enough for the pool.'); },
      ask: function (G) { var r = G.r; return r.kind === 'park' ? (r.test ? 'The big shot is pull ' + r.hold + '. Park the pool where it lands.' : 'Where will pull ' + r.hold + ' land? Park the pool there.') : 'The pool is at ' + r.spot + ' m. How far back do you pull?'; },
      action: 'Let go!',
      win: function (G) { var r = G.r, n = r.kind === 'park' ? r.hold : r.ans; return 'Every notch is worth ' + r.m + ' m' + (r.b ? ', and it starts at ' + r.b + ' m. ' + r.b + ' + ' : '. ') + n + ' × ' + r.m + ' = ' + r.land + ' m.'; },
      why: function (G) { var r = G.r; return r.b && r.kind === 'pull' ? 'The slingshot does not stand at 0. Take the start away first.' : 'How many meters for 1 notch? Divide meters by notches, not notches by meters.'; },
      // "Watch one first!": what the parts are and what to do
      how: function (G) {
        var r = G.r; if (r.notes.length && r.b) return ['No pull: it plops down at ' + r.b + ' m. That is the start.', 'Every notch adds ' + r.m + ' m.', r.kind === 'park' ? 'Pull ' + r.hold + ' is ' + r.hold + ' hops from the start.' : 'How many hops from the start to the pool? ' + r.ans + '!'];
        return [r.test ? 'Pull the pouch back a little and press Test. Read the table.' : 'The table has two shots in it: the pull, and the meters.', r.kind === 'park' ? 'Then drag the pool to where the big shot will land.' : 'Then pull back far enough to reach the pool.'];
      },
      lesson: function (G) {
        var r = G.r, n = r.kind === 'park' ? r.hold : r.ans;
        if (r.notes.length > 1) { var a = r.notes[0], z = r.notes[r.notes.length - 1], A = nice(r.m * a + r.b), Z = nice(r.m * z + r.b); return ['From pull ' + a + ' to pull ' + z + ': ' + (z - a) + ' notches more, ' + nice(Z - A) + ' m more.', nice(Z - A) + ' ÷ ' + (z - a) + ' = ' + r.m + ' m a notch. Back at pull 0, it starts at ' + r.b + ' m.', r.kind === 'park' ? r.b + ' + ' + n + ' × ' + r.m + ' = ' + r.land + '. Park the pool at ' + r.land + ' m.' : r.spot + ' − ' + r.b + ' = ' + nice(r.spot - r.b) + '. That is ' + n + ' notches of ' + r.m + '.']; }
        var t = r.test || r.notes[0], L = nice(r.m * t); return ['Test it: pull ' + t + ' lands at ' + L + ' m.', L + ' ÷ ' + t + ' = ' + r.m + '. So every notch is worth ' + r.m + ' m.', r.kind === 'park' ? 'Pull ' + n + ' is ' + n + ' of those. ' + n + ' × ' + r.m + ' = ' + r.land + ' m.' : 'The pool is at ' + r.spot + ' m. ' + r.spot + ' ÷ ' + r.m + ' = ' + n + ' notches.'];
      },
      steps: function (G, slip) {
        var r = G.r, v = slip ? r.trap : r.ans, out = [], add = function (id, n) { while (n > 0) { out.push({ tap: id, times: Math.min(20, n) }); n -= 20; } }, d0 = 0, q0 = r.far;
        if (r.test && !slip) { add('more', r.test); out.push({ tap: 'test' }); d0 = r.test; }
        if (r.kind === 'pull') add(v > d0 ? 'more' : 'less', Math.abs(v - d0)); else { var k = v - q0; add(k > 0 ? 'far' : 'near', Math.abs(k)); } return out;
      },
      check: function (r, d) { return (r.kind === 'park' ? d.q : d.p) === r.ans; }, trap: function (r, d) { return (r.kind === 'park' ? d.q : d.p) === r.trap; }, ready: function (r, d) { return r.kind === 'park' ? !!d.parked : d.p > 0; },
      scene: function (X) { return scene(X); }
    });
  });

  var scene = function (X) {
    var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 25, 100, 75, 3, true), park = r.kind === 'park', act = null, taps = 0, puff = 0, X0 = 33, u = 57.5 / r.far, at = function (m) { return X0 + m * u; }, FX = at(r.b), nt = Math.min(1.36, (FX - 12) / TOP), FT = 53, help = function () { return X.teach >= 1 || X.help || X.won(); }, wetBird = false, soak = '', count = park && !r.test && X.teach >= 2;
    var land = function (p) { return nice(r.m * p + r.b); }, pouch = function (p) { return [FX - 3.4 - p * nt, FT + 2.4 + p * 0.95]; };
    X.play({ html: '<div style="width:100%;height:100%"></div>', w: 60, h: 56, x: 50, y: 62, label: 'The balloon', hand: [62, 72], onTap: function (n) { taps = n; fx.boom(st, 'splash', 50, 58, { n: 10 + n * 8 }); puff = 1; run(X, 420, function (k) { puff = Math.sin(k * PI * 3) * (1 - k); if (X.step() === 1) V.set(fillUp()); }); } });
    // where every shot comes down: its own line in the air
    var arc = function (m, k) { var x1 = at(m), y0 = FT, H = 8 + 20 * Math.min(1, m / r.far), x0 = FX; return [x0 + (x1 - x0) * k, y0 + (FLOOR - 1.4 - y0) * k - 4 * H * k * (1 - k)]; };
    var trail = function (m, k, c, w, dash) { var s = '', i, n = 26; for (i = 0; i <= n * k; i++) { var q = arc(m, i / n); s += (i ? 'L' : 'M') + q[0].toFixed(2) + ' ' + q[1].toFixed(2); } return D.path(s, 'none', 'stroke="' + c + '" stroke-width="' + w + '"' + (dash ? ' stroke-dasharray="' + dash + '"' : '')); };
    var fire = function (p, ms, done) { act = { k: 0, m: land(p), p: p }; sound('chop'); run(X, ms, function (k) { if (!act) return; act.k = k; V.set(draw()); }, function () { if (!act) return; var m = act.m; act.down = true; sound('toot'); fx.boom(st, 'splash', at(m), FLOOR - 2, { n: 30, size: 1.1 }); if (done) done(m); V.set(draw()); }); };
    var stop = function () { act = null; soak = ''; };
    var pull = function (dv) { return function () { var v = d.p + dv; if (v < 0 || v > TOP) { sound('no'); return; } stop(); d.p = v; d.moved = true; sound(dv > 0 ? 'pop' : 'tick'); }; }, roll = function (dv) { return function () { var v = d.q + dv; if (v < 0 || v > r.far) { sound('no'); return; } stop(); d.q = v; d.parked = true; d.moved = true; sound('tick'); }; };
    var testBtn = null, tests = r.test > 0, xs = park && tests ? [10.5, 30, 50, 70, 89.5] : park ? [0, 0, 0, 27, 73] : tests ? [16, 84, 50] : [27, 73], w = park && tests ? 18 : park ? 38 : tests ? 27 : 38;
    if (!park || tests) { X.key('less', small('−', 'pull'), xs[0], w, false, 'One notch less', pull(-1), 5); X.key('more', small('+', 'pull'), xs[1], w, false, 'One notch more', pull(1), 5); }
    if (tests) testBtn = X.key('test', '', xs[2], park ? 18 : 34, true, 'Fire a test shot', function () { if (!d.p) { sound('no'); X.say('Pull it back first. It cannot fly on hope.'); return; } if (d.p > r.test) { sound('no'); X.say('Test shots stop at pull ' + r.test + '. The neighbors complained.'); return; } var p = d.p; d.moved = true; if (d.t.indexOf(p) < 0) { d.t.push(p); d.t.sort(function (a, b) { return a - b; }); } fire(p, 1000, function () { X.sk.after(500, function () { if (act && act.p === p && !X.won()) { act = null; X.draw(); } }); }); }, 4.2);
    if (park) { X.key('near', small('◀', 'pool'), xs[3], w, false, 'Pool one meter closer', roll(-1), 4.6); X.key('far', small('▶', 'pool'), xs[4], w, false, 'Pool one meter further', roll(1), 4.6); }
    var touch = function (o) { o.on = function () { return X.started() && !X.won(); }; var s0 = o.set; o.set = function (v) { stop(); X.wave += 1; X.say(X.askFor()); s0(v); d.moved = true; X.draw(); st.changed(); }; return K.touch(st, o); };
    // the pouch is on a rubber band: drag it back. The pool has wheels: drag it along
    if (!park || tests) touch({ x: 1, y: 43, w: FX + 1, h: 55, z: 8, value: function () { return d.p; }, want: function (x) { return lim(Math.round((FX - 3.4 - x) / nt), 0, TOP); }, set: function (v) { sound(v > d.p ? 'pop' : 'tick'); d.p = v; } });
    if (park) touch({ x: FX + 3, y: 58, w: 97 - FX, h: 40, z: 9, value: function () { return d.q; }, want: function (x) { return lim(Math.round((x - X0) / u), 0, r.far); }, set: function (v) { d.q = v; d.parked = true; sound('tick'); } });

    // ---- things that live on the roof, and have opinions about water
    var PROPS = [[0.36, 'grill', 'Direct hit on the grill. Lunch is soup now.'], [0.62, 'nap', 'That woke him up. His newspaper is mush.'], [0.88, 'wash', 'The laundry just got washed again.']];
    var prop = function (kind, x, wet) {
      if (kind === 'grill') return D.line(x - 2, FLOOR, x - 1, FLOOR - 5, INK, 0.7) + D.line(x + 2, FLOOR, x + 1, FLOOR - 5, INK, 0.7) + D.path('M' + (x - 3.4) + ' ' + (FLOOR - 7.4) + 'h6.800q-.4 3.600 -3.400 3.600t-3.400 -3.600z', '#d6423c') + (wet ? D.path('M' + (x - 1.5) + ' ' + (FLOOR - 9) + 'q-1.500 -2 0 -3.500t0 -3.500M' + (x + 1.5) + ' ' + (FLOOR - 9) + 'q-1.500 -2 0 -3.500t0 -3.500', 'none', 'stroke="#ffffff" stroke-width=".9"') : D.rect(x - 2.6, FLOOR - 8.6, 2.2, 1.2, '#8a4a25', 0.5) + D.rect(x + 0.5, FLOOR - 8.6, 2.2, 1.2, '#8a4a25', 0.5));
      if (kind === 'nap') return D.line(x - 4, FLOOR, x + 3, FLOOR - 4.6, '#ffffff', 1) + D.line(x + 1, FLOOR, x - 3.4, FLOOR - 3, '#ffffff', 1) + D.line(x - 3.6, FLOOR - 2.6, x + 2.8, FLOOR - 5.6, '#2b5fd0', 2.2) + D.circ(x + 3.6, FLOOR - 7, 1.6, SKIN[4]) + D.line(x + 4, FLOOR, x + 4, FLOOR - 15, '#ffffff', 0.7) + D.path('M' + (x - 3) + ' ' + (FLOOR - 13.4) + 'q1.500 -5 7 -5.400 5.500 .4 7 5.400z', WATER) + D.path('M' + (x + 1.5) + ' ' + (FLOOR - 13.4) + 'q.6 -4.600 2.500 -5.400 2 .8 2.600 5.400z', '#ffffff') + (wet ? D.text(x + 3, FLOOR - 9.6, '!', 5, PINK, 'middle', '#fff') : D.poly([[x - 1.4, FLOOR - 8.6], [x + 1.4, FLOOR - 9.6], [x + 2, FLOOR - 6.6], [x - 0.8, FLOOR - 5.6]], '#fffdf4', 'stroke="' + INK + '" stroke-width=".25"'));
      return D.line(x - 6, FLOOR, x - 6, FLOOR - 13, '#ffffff', 0.7) + D.line(x + 6, FLOOR, x + 6, FLOOR - 13, '#ffffff', 0.7) + D.path('M' + (x - 6) + ' ' + (FLOOR - 12.6) + 'q6 1.600 12 0', 'none', 'stroke="' + INK + '" stroke-width=".3"') + [-3.8, 0, 3.8].map(function (q, i) { return D.path('M' + (x + q - 1.5) + ' ' + (FLOOR - 11.9) + 'h3l.7 1.300 -.9 .5v3.400h-2.600v-3.400l-.9 -.5z', ['#17b6d6', LEMON, '#ff7ab5'][i]) + (wet ? D.circ(x + q, FLOOR - 4 + i % 2, 0.5, WATER) : ''); }).join('');
    };
    var near = function (kind) { for (var i = 0; i < PROPS.length; i++) if (PROPS[i][1] === kind) return at(PROPS[i][0] * r.far); };
    var pool = function (x, hit) {
      var lv = Math.min(1, (X.index + (hit ? 1 : 0)) / X.total) * 4.4 + 0.6, i, s = D.oval(x, FLOOR + 0.2, 8, 0.8, 'rgba(58,19,48,.25)'), heads = Math.min(4, X.index + (hit ? 1 : 0)); s += D.path('M' + (x - 6.6) + ' ' + (FLOOR - 6) + 'h13.200v5.600h-13.200z', '#dff6ff') + D.rect(x - 6.6, FLOOR - 0.8 - lv, 13.2, lv, WATER, 0.6);
      for (i = 0; i < heads; i++) { var hx = x - 4.6 + i * 3, hy = FLOOR - 6.4 - (hit && !fx.calm ? Math.abs(Math.sin((act ? act.k : 0) * 5 + i)) * 0.6 : 0); s += D.circ(hx, hy, 1.35, SKIN[(i * 2 + 1) % 5]) + D.path('M' + (hx - 1.4) + ' ' + hy + 'a1.400 1.500 0 0 1 2.800 0z', ['#2a1a18', PINK, '#5a2e1b', LEMON][i]) + (hit ? D.line(hx - 0.8, hy + 1, hx - 1.5, hy - 2.6, SKIN[(i * 2 + 1) % 5], 0.7) + D.line(hx + 0.8, hy + 1, hx + 1.5, hy - 2.6, SKIN[(i * 2 + 1) % 5], 0.7) : ''); }
      s += D.pic(X.pick(), x + 4.2, FLOOR - 7.6, 5.4) + D.rect(x - 7.4, FLOOR - 3.4, 14.8, 3.4, PINK, 1.7) + D.rect(x - 7.2, FLOOR - 5.8, 14.4, 2.8, '#ffffff', 1.4); for (i = 0; i < 4; i++) s += D.circ(x - 5.4 + i * 3.600, FLOOR - 1.7, 0.6, LEMON); return s;
    };
    var tape = function () {
      var s = D.rect(X0 - 0.6, FLOOR + 0.6, 58.9, 3.6, LEMON, 0.6, 'stroke="' + INK + '" stroke-width=".35"'), i, ev = r.far <= 12 ? 1 : r.far <= 20 ? 2 : 5; for (i = 0; i <= r.far; i++) s += D.line(at(i), FLOOR + 0.8, at(i), FLOOR + (i % ev ? 2 : 3.4), INK, i % ev ? 0.22 : 0.45); var cover = (park && !X.won() ? 9 : 5.6) + 0.5; for (i = 0; i <= r.far; i += ev) if (Math.abs(at(i) - at(d.q)) > cover + (i > 9 ? 2 : 1)) s += D.text(at(i), FLOOR + 8.2, i, 3.3, INK, 'middle', '#fff1d6'); return s   /* no half numbers sticking out from under the pool's own tag */ + D.text(98.6, FLOOR + 3.6, 'm', 3.6, INK, 'end', '#fff1d6');
    };
    var table = function () { var n = d.t.length, W = 21 + Math.max(1, n) * 8.4, s = D.rect(2.5, 26.4, W, 14.4, '#fffdf4', 1.8, 'stroke="' + INK + '" stroke-width=".45"') + D.line(4, 33.6, 1 + W, 33.6, 'rgba(58,19,48,.25)', 0.3) + K.txt(4.6, 31.8, 'pull', 3.5, PINK, 'start') + K.txt(4.6, 39, 'meters', 3.5, WATER, 'start'), i; if (!n) return s + K.txt(20.4, 31.8, '?', 4, PINK) + K.txt(20.4, 39, '?', 4, WATER); for (i = 0; i < n; i++) s += K.txt(22 + i * 8.4, 31.8, d.t[i], 4, INK) + K.txt(22 + i * 8.4, 39, land(d.t[i]), 4, INK); return s; };
    var draw = function () {
      var s = '', i, q = pouch(act && !act.down && act.k > 0 ? 0 : act ? 0 : d.p), won = X.won(), poolX = at(d.q), hitNow = act && act.down && Math.abs(act.m - d.q) < 0.001, bp = act ? arc(act.m, act.k) : null, shown = act ? act.p : d.p;
      // the long shadow line where every notch adds its own hop
      s += tape(); if (help() && (d.t.length || won)) { var n = won ? (park ? r.hold : r.ans) : count ? 0 : d.t[d.t.length - 1]; if (r.b) s += D.rect(at(0), FLOOR + 0.8, r.b * u, 3.2, WATER, 0.4) + (r.b * u > 7 ? K.txt((at(0) + at(r.b)) / 2, FLOOR + 3.4, 'start', 2.9, '#ffffff') : ''); for (i = 0; i < n; i++) { var a = at(land(i)), z = at(land(i + 1)), hh = Math.min(5, 1.6 + (z - a) * 0.32); s += D.path('M' + a.toFixed(2) + ' ' + FLOOR + 'Q' + ((a + z) / 2).toFixed(2) + ' ' + (FLOOR - hh * 1.7).toFixed(2) + ' ' + z.toFixed(2) + ' ' + FLOOR, 'none', 'stroke="' + (i % 2 ? '#ff7ab5' : PINK) + '" stroke-width=".9"'); } }
      PROPS.forEach(function (o) { var x = at(o[0] * r.far); if (Math.abs(x - poolX) < 13 || x < FX + 8 || count && x < Math.max(poolX, at(r.ans)) + 9 || d.t.some(function (t) { return Math.abs(at(land(t)) - x) < 4; })) return; s += prop(o[1], x, soak === o[1]); });
      s += pigeon(at(r.far) - 1, FLOOR - 13.4 + 13.6 * 1, 0.75, wetBird);
      // the marks of the shots so far
      var tags = ''; d.t.forEach(function (t, i2) { var x = at(land(t)), up = i2 % 2 && x - at(land(d.t[i2 - 1])) < 12 ? 6.2 : 0, hide = act && act.p === t && !act.down; if (hide) return; s += D.oval(x, FLOOR - 0.2, 2.6, 0.8, WATER, 'opacity=".85"'); if (count || !t) return; s += trail(land(t), 1, 'rgba(10,155,208,.45)', 0.5, '.8 1.200') + D.line(Math.max(FX + 5, x), FLOOR - 4.2 - up, x, FLOOR - 0.4, WATER, 0.4); tags += D.rect(Math.max(FX + 9, x) - 5.6, FLOOR - 9.4 - up, 11.2, 5.4, '#ffffff', 1.2, 'stroke="' + WATER + '" stroke-width=".5"') + K.txt(Math.max(FX + 9, x), FLOOR - 5.5 - up, 'pull ' + t, 3.3, WATER); }); s += tags;
      // the pool, with its spot on the tape
      s += pool(poolX, won || hitNow) + D.poly([[poolX, FLOOR + 0.4], [poolX - 1.6, FLOOR + 5.4], [poolX + 1.6, FLOOR + 5.4]], PINK) + D.rect(poolX - (park && !won ? 9 : 5.6), FLOOR + 5, park && !won ? 18 : 11.2, 6, PINK, 1.6) + K.txt(poolX, FLOOR + 9.5, d.q + ' m', 4, '#ffffff') + (park && !won ? D.poly([[poolX - 8, FLOOR + 8], [poolX - 5.8, FLOOR + 6.4], [poolX - 5.8, FLOOR + 9.6]], '#ffffff') + D.poly([[poolX + 8, FLOOR + 8], [poolX + 5.8, FLOOR + 6.4], [poolX + 5.8, FLOOR + 9.6]], '#ffffff') : '');
      // the pull board and the slingshot
      var bd = function (p) { return FX - 3.4 - p * nt; }; s += D.rect(bd(TOP) - 0.8, FLOOR + 10.6, TOP * nt + 1.6, 3.6, '#ffffff', 0.8, 'stroke="' + INK + '" stroke-width=".35"') + D.rect(bd(shown), FLOOR + 10.8, shown * nt, 3.2, PINK, 0.4, 'opacity=".6"'); for (i = 0; i <= TOP; i++) s += D.line(bd(i), FLOOR + 10.8, bd(i), FLOOR + (i % 5 ? 12 : 13.6), INK, 0.3) + (i % 5 ? '' : D.text(bd(i), FLOOR + 17.6, i, 3.3, INK, 'middle', '#fff1d6'));
      s += D.text(FX - 0.4, FLOOR + 13.8, 'pull ' + shown, 3.8, PINK, 'start', '#fff1d6');
      if (tests) s += D.line(bd(r.test), FLOOR + 9.4, bd(r.test), FLOOR + 14.8, WATER, 0.9) + (park ? '' : D.text(bd(r.test), FLOOR + 8.4, 'tests', 2.9, WATER, 'middle', '#fff1d6'));
      if (park && tests) s += D.poly([[bd(r.hold), FLOOR + 10.6], [bd(r.hold) - 1.5, FLOOR + 7.6], [bd(r.hold) + 1.5, FLOOR + 7.6]], PINK) + D.text(Math.min(X0 - 2.4, bd(r.hold) + 9), FLOOR + 6.4, 'big shot: ' + r.hold, 3.3, PINK, 'end', '#fff1d6');
      var back = '#7a4a2a', by = act && act.k < 0.12 && !act.down ? Math.sin(act.k * 80) * 1.4 : 0;
      var post = D.path('M' + FX + ' ' + FLOOR + 'V' + (FT + 13) + 'M' + FX + ' ' + (FT + 14) + 'q-4.400 -4 -2.800 -14M' + FX + ' ' + (FT + 14) + 'q5 -4 3.600 -14', 'none', 'stroke="' + back + '" stroke-width="3.4"') + D.line(FX - 5.4, FLOOR - 0.8, FX + 5.4, FLOOR - 0.8, back, 2.4) + D.path('M' + (FX - 0.9) + ' ' + (FLOOR - 2) + 'V' + (FT + 15), 'none', 'stroke="#a86c42" stroke-width=".9"');
      s += D.line(FX + 3.4, FT, q[0], q[1] + by, '#b02a63', 1.5) + post;
      var lean = act ? -6 : 5 + d.p * 1.5; if (!act || act.down) s += balloon(q[0] - 0.6, q[1], act ? 0 : 1.65, Math.min(0.2, d.p * 0.016), 0); s += pal(q[0] - 6.4, FLOOR, 1.95, '#17b6d6', 2, lean, act ? null : [q[0] - 5, q[1] + 1.6]) + D.line(FX - 2.8, FT, q[0], q[1] + by, PINK, 1.8) + (act ? D.circ(q[0], q[1] + by, 1.6, '#b3135a') : ''); if (!act && !d.p && (!park || tests)) s += '<g class="k-glow">' + D.arrow(q[0] - 1, q[1] + 9.500, q[0] - 11, q[1] + 11.500, PINK, 1.1) + '</g>';
      // full help: the hops from the start to the pool, counted, bouncing right over it
      if (count && (!act || act.down)) for (i = 0; i < (won ? r.hold : Math.floor((d.q - r.b) / r.m + 0.001)); i++) { var h0 = at(land(i)), h1 = at(land(i + 1)), hm = (h0 + h1) / 2; s += D.path('M' + h0.toFixed(2) + ' ' + (FLOOR - 0.3) + 'Q' + hm.toFixed(2) + ' ' + (FLOOR - 23) + ' ' + h1.toFixed(2) + ' ' + (FLOOR - 0.3), 'none', 'stroke="#ffffff" stroke-width="1.7"') + D.path('M' + h0.toFixed(2) + ' ' + (FLOOR - 0.3) + 'Q' + hm.toFixed(2) + ' ' + (FLOOR - 23) + ' ' + h1.toFixed(2) + ' ' + (FLOOR - 0.3), 'none', 'stroke="' + PINK + '" stroke-width=".9"') + D.text(hm, FLOOR - 13.4, i + 1, 4, PINK, 'middle', '#ffffff'); }
      if (act) { s += trail(act.m, act.k, '#ffffff', 1, '1.600 1.600'); if (!act.down) { var b2 = arc(act.m, Math.min(1, act.k + 0.02)); s += balloon(bp[0], bp[1], 1.55, Math.sin(act.k * 26) * 0.14, Math.atan2(b2[1] - bp[1], b2[0] - bp[0]) * 180 / PI); } else if (!hitNow) s += D.oval(at(act.m), FLOOR - 0.3, 5, 1.1, WATER, 'opacity=".9"') + D.text(lim(at(act.m), 12, 90), FLOOR - 17, act.m + ' m', 4.8, WATER, 'middle', '#ffffff'); }
      if (r.towel && !X.help && !won) { var tw = Math.max(9, r.b * u + 6); s += D.rect(X0 - 2, FLOOR + 0.4, tw, 9.4, '#17b6d6', 1); for (i = 0; i < tw / 3; i++) if (i % 2) s += D.rect(X0 - 2 + i * 3, FLOOR + 0.4, Math.min(3, tw - i * 3), 9.4, '#ffffff', 0, 'opacity=".75"'); s += K.txt(X0 - 2 + tw / 2, FLOOR + 6.8, '?', 5.4, INK); }
      return s + table();
    };
    // the warm-up: a balloon under the tap
    var fillUp = function () { var n = X.step() === 1 ? taps : 0, k = 2.2 + n * 2.1, q = puff * 0.16; return D.rect(46, 25, 8, 9, '#c9d4de', 1.6) + D.rect(43, 32, 14, 4, '#9fb0bf', 1.4) + (n < 3 && X.step() === 1 ? D.rect(48.6, 36, 2.8, 24 - n * 5, '#7fdcf5', 1) : '') + D.oval(50, 88, 12 + n * 4, 2, 'rgba(58,19,48,.2)') + '<g transform="rotate(90 50 ' + (64 + n) + ')">' + balloon(50, 64 + n, k, q, 0) + '</g>' + pal(20, 90, 2, LEMON, 1, 0, null) + pal(80, 90, 2, '#17b6d6', 3, 0, null); };
    var TELL = function (m) { var x = at(m), i; for (i = 0; i < PROPS.length; i++) { var px = at(PROPS[i][0] * r.far); if (Math.abs(px - x) < 5 && Math.abs(px - at(d.q)) >= 13 && px >= FX + 8) { soak = PROPS[i][1]; return PROPS[i][2]; } } if (x > at(r.far) - 6 || m > r.far) { wetBird = true; return 'The pigeon is soaked, and it will remember.'; } return m < d.q ? 'Splat. Short of the pool. Dry friends, wet roof.' : 'Splat. Right over their heads.'; };
    // full help opens with a shot with no pull at all: up it goes, and down on the spot. That spot is the start
    if (count && r.b && X.started()) X.sk.after(X.demo ? 900 : 500, function () { if (act || d.parked || X.won()) return; fire(0, 900, function () { X.sk.after(1100, function () { if (act && act.p === 0 && !X.won()) { act = null; X.draw(); } }); }); });
    return {
      draw: function () {
        if (!X.started()) { V.set(fillUp()); return; } V.set(draw());
        if (testBtn) testBtn.set({ html: K.tile(small('Test', 'up to ' + r.test), !d.t.length, 4.4), w: park ? 18 : 34, h: 12 });
      },
      point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved) || X.help)) return null; if (tests && !d.t.length) return d.p === r.test ? [xs[2] + 3, 113] : [xs[d.p < r.test ? 1 : 0] + 3, 113]; if (park) return d.q === r.ans ? null : [xs[d.q < r.ans ? 4 : 3] + 3, 113]; return d.p === r.ans ? null : [xs[d.p < r.ans ? 1 : 0] + 3, 113]; },
      miss: function () { soak = ''; var p = park ? r.hold : d.p; X.say(park ? 'Pull ' + p + '. Everybody watch.' : 'Off it goes.'); fire(p, 1700, function (m) { X.say(TELL(m)); fx.shake(st, 1.3); }); X.later(7000, function () { stop(); X.say(X.askFor()); }); },
      win: function () {
        var end = X.index === X.total - 1; X.say('Off it goes.'); fire(park ? r.hold : r.ans, 1700, function (m) {
          X.say(end ? 'Cannonball! Everybody in.' : ['Splash! Right in the pool.', 'Bullseye. The float approves.', 'Soaked, and very happy about it.', 'Dead center. The pigeon is impressed.'][X.index % 4]); sound('yes');
          [0, 160, 340].forEach(function (ms, i) { X.sk.after(ms + 10, function () { fx.boom(st, 'splash', at(m) + (i - 1) * 4, FLOOR - 5, { n: 46, size: 1.5 }); }); }); fx.punch(st, at(m), 74, 1.08); fx.boom(st, 'confetti', at(m), 66, { n: 40, colors: [PINK, LEMON, '#17b6d6', '#ffffff'] }); if (end) fx.finale(X, [PINK, LEMON, '#17b6d6']);
        });
      }
    };
  };
})();
