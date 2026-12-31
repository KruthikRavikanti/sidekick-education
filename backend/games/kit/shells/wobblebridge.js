/* Sidekick game shell: wobblebridge. Wobble Bridge. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   A rope bridge from 0 to 1 hangs over a river, and flamingos hold it up on their heads. A wide space sags under the goat until it gets wet.
   By day the child carries every flamingo to its place by hand, anywhere on the bridge. Only even spaces hold:
     parts: 4                          3 flamingos wait on the sand. Make 4 even spaces. Each one is 1/4.
     parts: 6, squeezed: true          all 5 stand on the bridge already, crowded together near 0. Spread them out.
     parts: 8, asleep: [2, 4, 6]       these sleep at the right places (2/8, 4/8, 6/8) and stay there. Put the others in the middle.
     parts: 3, snack: true             make the spaces, then lay the carrot at 1/3. May come with asleep.
     parts: 4, placed: 3               somebody has put them all there already, and flamingo 3 stands too far left. At least 1: a bridge that is right already counts as solved before the child does anything.
     parts: 3, long: 12                the bridge is 12 steps long, with a ruler under it. Flamingos stop on whole steps: 12 ÷ 3 = 4 steps for each space. long: up to 24, parts must go into it.
   The slip is made by itself: the first spaces tiny, the last one huge. parts: 2 to 8 (over 6 only with asleep).
   By night the flamingos are a drill team: pull their captain along the bridge and all of them stand evenly by themselves. The child chooses how many spaces:
     lamp: [3, 4]                      somebody waits in the fog at 3/4. Make 4 spaces, then hang the lamp there. Any equal fraction counts.
     start: 3                          the bridge has 3 spaces at first (default 1).            who: '🐸'  who waits for the light
     start: 3, hung: 3                 goat has hung the lamp already, 3 spaces from 0. The child fixes it. It must not be right already.
   The slip is made by itself: as many spaces as the top number, and the lamp on the last one.
   Round keys: parts, squeezed, asleep, snack, placed, long | lamp, start, hung, who; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), hats (six emoji), sky ('day' or 'night'), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, root = typeof window !== 'undefined' ? window : globalThis, sky = 'day';
  var X0 = 9, W = 82, DECK = 52, WET = 66, FY = 67.5, serial = 0;   // the bridge runs from X0 to X0 + W. DECK: how high it hangs. WET: the water. FY: the middle of a flamingo that holds it
  var COATS = ['#fff4e2', '#c98a5a', '#9aa3b8', '#f2c14e', '#6f5a52'], fr = function (a, b) { return '{' + a + '/' + b + '}'; };
  var bx = function (v) { return X0 + W * v; };

  // ---- a goat, looking right, standing on 0, 0. Its legs are a path of their own, so they can run
  var goatBody = function (c, hat) {
    var a = P.grad([P.light(c, 0.35), c, P.dark(c, 0.14)]), k = P.dark(c, 0.32);
    return a.def + D.path('M-4.600 -7.600q-2.600 -.400 -2.400 -2.600 1.600 .200 3 1.200z', c) + D.path('M-5 -5.200q-.600 -4 3.600 -4.200h3.800q3.400 .200 3 4l-.500 1.700 -1.200 -.900 -1.100 1.200 -1.300 -1 -1.300 1.200 -1.300 -1.100 -1.300 1 -1 -1.200z', a.url)
      + D.path('M3 -8.600q.600 -4.600 3.400 -4.900 3 .100 3.700 2.500 .300 1.900 -2 2.200 -1.200 1.900 -3 2.100z', a.url) + D.path('M5.400 -13q-1 -3.700 -4 -3.300 2 1.300 1.700 4.200zM7 -13.200q0 -3.600 -2.800 -4.100 1.400 1.700 1 4.300z', '#8a6a4a')
      + D.path('M4.600 -12.300q-2.600 -.600 -3.300 1 1.800 1.100 3.500 .300z', k) + D.path('M7.600 -9q.200 2 -1 3 -.300 -1.600 -.900 -2.600z', '#ffffff') + D.circ(7.500, -11.600, 0.620, '#2a1f2d') + D.circ(7.700, -11.800, 0.200, '#ffffff') + D.circ(9.600, -10.700, 0.340, k) + D.oval(6.700, -9.900, 0.800, 0.500, '#ff9aa8', 'opacity=".6"')
      + (hat ? D.pic(hat, 5.700, -16.400, 6) : '');
  };
  var legs = function (ph) { var s = '', i, a; for (i = 0; i < 4; i++) { a = ph == null ? 0 : Math.sin(ph + i * 1.900) * 1.700; s += 'M' + [-3.600, -2.200, 2, 3.300][i] + ' -4.600L' + ([-3.600, -2.200, 2, 3.300][i] + a).toFixed(2) + ' ' + (-0.300 - Math.max(0, a) * 0.350).toFixed(2); } return s; };
  var goat = function (x, y, s, c, hat, more) { return P.at(x, y, s, '<g ' + (more || '') + '>' + D.path(legs(), 'none', 'stroke="' + P.dark(c, 0.3) + '" stroke-width="1.100"') + goatBody(c, hat) + '</g>'); };
  // ---- a flamingo, 10 wide and 33 tall. The pillow on its head is at the top, its leg is straight under it
  var flamingo = function (o) {
    o = o || {}; var c = o.c || '#ff8fb4', a = P.grad([P.light(c, 0.4), c, P.dark(c, 0.12)]), k = P.dark(c, 0.2), wet = o.wet, leg = '#f0688f', eye = o.mood === 'sleep' ? D.path('M.100 3.300q.500 .500 1 0', 'none', 'stroke="#2a1f2d" stroke-width=".350"') : o.mood === 'push' ? D.path('M.100 2.800l.900 .500 -.900 .500', 'none', 'stroke="#2a1f2d" stroke-width=".350"') : D.circ(0.600, 3.200, 0.480, '#2a1f2d') + D.circ(0.750, 3.050, 0.160, '#ffffff');
    return '<svg viewBox="-5 0 10 33" style="width:100%;height:100%;overflow:visible">' + a.def 
      + D.line(0, 13, 0, wet ? 15 : 32, leg, 0.900) + (wet ? D.line(0, 15, 0, 32, leg, 0.900, 'opacity=".45"') + D.oval(0, 15.300, 2.400, 0.500, 'none', 'stroke="#ffffff" stroke-width=".350" opacity=".9"') : D.path('M0 32h1.800M0 32h-1.200', 'none', 'stroke="' + leg + '" stroke-width=".900"')) + D.path('M.300 12.400l1.900 3.600 -2.200 1.200', 'none', 'stroke="' + leg + '" stroke-width=".800"' + (wet ? ' opacity=".7"' : ''))
      + D.path('M-3.800 9.600l-1.300 -1.300 .200 2.500 -.900 .400 1.600 1.400z', k) + D.oval(-0.500, 10.600, 4, 2.900, a.url) + D.path('M-3.600 10q2 -1.700 4.700 .300 -1.500 2.500 -4.700 1.400z', k, 'opacity=".55"') + D.path('M2.700 10.200c2.800 -3 -2.600 -2.600 -2.200 -6.400', 'none', 'stroke="' + c + '" stroke-width="1.700"') + D.circ(0.300, 3.300, 1.700, c)
      + D.path('M1.700 2.500q2.500 -.100 2.500 2.200 -.200 .500 -.700 .300 -.500 -1.200 -2 -.900z', '#fff0d8') + D.path('M4 3.700q.300 .500 .200 1 -.200 .500 -.700 .300 -.200 -.600 -.600 -.700z', '#2a1f2d') + eye + D.rect(-2.300, 0.200, 4.600, 1.500, o.pad || '#ffd23f', 0.750) + (o.cap ? D.path('M-1.700 2.400q.200 -1.900 2 -1.900t2 1.900z', '#e63946') + D.path('M2.200 2.400h2.400', 'none', 'stroke="#e63946" stroke-width=".700"') + D.circ(3.900, 6.300, 0.700, '#ffd23f') : '')
      + (o.mood === 'sleep' ? K.txt(4.200, 1.400, 'z', 3, '#ffffff') : '') + '</svg>';
  };
  // the goat that looks out of the question card
  var portrait = function (mood) {
    var a = P.grad(['#fffaf0', '#f3dfc2']), yay = mood === 'yay', oh = mood === 'oh', e = function (x) { return yay ? D.path('M' + (x - 5) + ' 50q5 -7 10 0', 'none', 'stroke="#2a1f2d" stroke-width="3"') : D.oval(x, 49, oh ? 5.500 : 4.500, oh ? 6.500 : 5.500, '#2a1f2d') + D.circ(x + 1.600, 46.800, 1.700, '#ffffff'); };
    return a.def + D.path('M34 30C22 24 14 8 24 4c0 12 8 16 20 20zM66 30C78 24 86 8 76 4c0 12 -8 16 -20 20z', '#a07a50') + D.path('M30 40Q10 34 6 46q10 10 26 4zM70 40q20 -6 24 6 -10 10 -26 4z', '#e6c69a') + D.path('M50 20q24 0 23 24 -1 34 -23 40 -22 -6 -23 -40 -1 -24 23 -24z', a.url) + D.path('M43 82q7 5 14 0 0 12 -7 17 -7 -5 -7 -17z', '#ffffff') + D.path('M40 24q4 -9 10 -9t10 9q-6 6 -10 0 -4 6 -10 0z', '#ffffff')
      + e(39) + e(61) + D.oval(50, 68, 13, 10, '#ffe9dc') + D.oval(45, 64.500, 1.700, 1.300, '#8a5a4a') + D.oval(55, 64.500, 1.700, 1.300, '#8a5a4a') + (oh ? D.oval(50, 72, 3.500, 4, '#7a3040') : D.path('M43 70q7 7 14 0', yay ? '#7a3040' : 'none', 'stroke="#7a3040" stroke-width="2.200"')) + D.oval(32, 60, 4.500, 3, '#ff9aa8', 'opacity=".55"') + D.oval(68, 60, 4.500, 3, '#ff9aa8', 'opacity=".55"');
  };

  K.look('wobblebridge', { world: 'none|none|0||wood|2', host: '🐐', fx: 'splash', face: portrait, art: function (p) {
    var T = p.T, t = p.top, n = sky === 'night', g = P.grad(n ? ['#141a4a', '#2f3f86', '#6d6fc0'] : ['#56c2f2', '#b9ecff', '#fff3d2']), w = P.grad(n ? ['#2c5b9c', '#1b3a72', '#132a58'] : ['#4fd0d6', '#27a6c4', '#1b86ad']), r = P.grad(n ? ['#6a5a86', '#443a66'] : ['#e8b27a', '#bf7d4a']), i, s = g.def + w.def + r.def + '<rect width="100" height="' + T + '" fill="' + g.url + '"/>';
    if (n) { for (i = 0; i < 46; i++) s += D.circ(p.rnd() * 100, p.rnd() * (t + 24), 0.150 + p.rnd() * 0.400, '#ffffff', 'opacity="' + (0.4 + p.rnd() * 0.600).toFixed(2) + '"'); s += P.moon(50, t - 8, 5.500); } else s += P.sun(50, t - 8, 5) + P.cloud(24, t + 1, 1) + P.cloud(80, t - 12, 0.900) + P.cloud(8, t - 14, 0.700);
    // far hills. The ones who have crossed dance on the right one
    s += D.path('M0 ' + (t + 46) + 'Q16 ' + (t + 24) + ' 40 ' + (t + 38) + 'T100 ' + (t + 34) + 'V' + (t + 66) + 'H0Z', n ? '#3a4a8c' : '#9adba0') + D.path('M36 ' + (t + 60) + 'Q58 ' + (t + 30) + ' 78 ' + (t + 29) + 'T100 ' + (t + 33) + 'V' + (t + 66) + 'H36Z', n ? '#2f5a78' : '#74c878');
    for (i = 0; i < 5; i++) s += P.pine(4 + i * 8, t + 42 - (i % 2) * 5, 0.500, n ? '#28406f' : '#5bb67a');
    // the river, then the two cliffs that hold the bridge
    s += P.water(0, t + WET - 0.500, 100, T, n ? '#2c5b9c' : '#39bccd') + '<rect y="' + (t + WET + 3) + '" width="100" height="24" fill="' + w.url + '" opacity=".75"/>';
    for (i = 0; i < 7; i++) s += D.path('M' + (14 + i * 11.500) + ' ' + (t + 71 + (i * 5) % 12) + 'q1.500 -1 3 0t3 0', 'none', 'stroke="#ffffff" stroke-width=".400" opacity=".4"');
    [[0, 1], [100, -1]].forEach(function (q) { var x = q[0], d = q[1]; s += D.path('M' + (x - d * 4) + ' ' + (t + DECK) + 'H' + (x + d * 8.500) + 'q' + d * 1.500 + ' 9 ' + -d * 0.500 + ' 17t' + d * 1.500 + ' 20H' + (x - d * 4) + 'Z', r.url) + D.path('M' + (x + d * 7) + ' ' + (t + DECK + 5) + 'l' + -d * 4 + ' 3M' + (x + d * 7.500) + ' ' + (t + DECK + 15) + 'l' + -d * 5 + ' 1M' + (x + d * 6) + ' ' + (t + DECK + 26) + 'l' + -d * 3 + ' 2', 'none', 'stroke="rgba(70,30,10,.3)" stroke-width=".700"') + D.path('M' + (x - d * 4) + ' ' + (t + DECK - 1.500) + 'H' + (x + d * 9.600) + 'q.400 3 ' + -d * 1.600 + ' 3.400l' + -d * 1.500 + ' -1 ' + -d * 1.700 + ' 1.700 ' + -d * 1.700 + ' -1.500H' + (x - d * 4) + 'Z', n ? '#4a8f7a' : '#6cc65a'); });
    // the sand in front, where flamingos wait
    var b = t + 88, sd = P.grad(n ? ['#7d78a8', '#5c5788'] : ['#ffe7b0', '#f5c983']); s += sd.def + D.path('M0 ' + (b + 2) + 'Q22 ' + (b - 3) + ' 48 ' + (b + 1) + 'T100 ' + (b - 1) + 'V' + T + 'H0Z', sd.url) + D.path('M0 ' + (b + 2) + 'Q22 ' + (b - 3) + ' 48 ' + (b + 1) + 'T100 ' + (b - 1), 'none', 'stroke="#ffffff" stroke-width="1.200" opacity=".75"');
    for (i = 0; i < 16; i++) s += D.oval((i * 31 + 7) % 100, b + 6 + (i * 17) % 34, 0.700, 0.350, n ? '#4b4672' : '#dfae66'); return s + P.grass(0, T - 1, 14, n ? '#3b6f73' : '#7bbf55', 7) + P.grass(86, T - 1, 14, n ? '#3b6f73' : '#7bbf55', 7);
  } });

  // ---- how the bridge hangs: posts are places from 0 to 1. A space hangs in proportion to its width; the goat pushes it down, more and more the wider it is
  var tol = function (b) { return [0, 0, 0.055, 0.045, 0.038, 0.034, 0.030, 0.028, 0.026][b]; };
  var spaces = function (ps) { var a = [0].concat(ps.slice().sort(function (x, y) { return x - y; }), [1]), o = [], i; for (i = 1; i < a.length; i++) o.push([a[i - 1], a[i], a[i] - a[i - 1]]); return o; };
  var even = function (ps, b) { return ps.length === b - 1 && spaces(ps).every(function (q) { return Math.abs(q[2] - 1 / b) <= tol(b) + 1e-9; }); };
  // one picture that is drawn again on every frame: ropes, planks, the goat. body(dt, clock) may add its own things
  var bridge = function (X, b, tick) {
    var st = X.stage, id = 'wb' + (serial += 1), sp = st.sprite({ html: '', w: 100, h: 74, x: 50, y: 61, z: 4, label: 'The bridge' }), last = 0, me = { goat: { x: 0.500, y: DECK, show: true, ph: null, tilt: 0 }, posts: [], load: null, clock: 0, push: 1 }; sp.el.style.pointerEvents = 'none'; me.sprite = sp;
    var c = me.coat = COATS[X.index % COATS.length];
    sp.set({ html: '<svg viewBox="0 24 100 74" style="width:100%;height:100%;overflow:visible"><g data-l="far"></g><path data-l="r1" fill="none" stroke="#a9763f" stroke-width=".900"/><path data-l="h" fill="none" stroke="#a9763f" stroke-width=".450"/><path data-l="p0" fill="none" stroke="#6b3f1e" stroke-width="2.800"/><path data-l="p1" fill="none" stroke="#e0a45e" stroke-width="2" stroke-dasharray="2.900 .600"/><g data-l="g"><path data-l="legs" fill="none" stroke="' + P.dark(c, 0.3) + '" stroke-width="1.100" stroke-linecap="round"/><g data-l="body">' + goatBody(c, X.pick()) + '</g></g><path data-l="r2" fill="none" stroke="#e9bd7d" stroke-width=".900"/><g data-l="near"></g></svg>', w: 100, h: 74 });
    var svg = sp.el.querySelector('svg'), L = me.layer = {}; if (svg) Array.prototype.forEach.call(svg.querySelectorAll('[data-l]'), function (e) { L[e.getAttribute('data-l')] = e; });
    me.dress = function () { if (L.body) L.body.innerHTML = goatBody(c, X.pick()); };
    var lim = b ? 1 / b + tol(b) : 0.500; me.deep = function (w) { return Math.min(19, 14.200 * Math.pow(w / lim, 3)); };
    me.y = function (v) { var q = spaces(me.posts).filter(function (s) { return v >= s[0] - 1e-6 && v <= s[1] + 1e-6 && s[2] > 1e-6; })[0]; if (!q) return DECK; var w = q[2], t = (v - q[0]) / w, wob = Math.sin(me.clock * 2.600 + q[0] * 9) * 0.700 * w, y = DECK + (10 * w + wob) * 4 * t * (1 - t);
      if (me.load != null && me.load > q[0] && me.load < q[1]) { var tl = (me.load - q[0]) / w, z = me.deep(w) * 4 * tl * (1 - tl) * me.push, yl = z * (t <= tl ? t / Math.max(0.010, tl) : (1 - t) / Math.max(0.010, 1 - tl)); y = Math.max(y, DECK + yl); } return y; };
    me.paint = function (dt) {
      me.clock += dt; if (tick) tick(dt); if (!L.p0) return; var N = 56, i, v, d = '', r1 = '', r2 = '', h = '', x, y; for (i = 0; i <= N; i++) { v = i / N; x = bx(v); y = me.y(v); d += (i ? 'L' : 'M') + x.toFixed(2) + ' ' + y.toFixed(2); r1 += (i ? 'L' : 'M') + (x + 1.200).toFixed(2) + ' ' + (y - 7.600).toFixed(2); r2 += (i ? 'L' : 'M') + x.toFixed(2) + ' ' + (y - 5).toFixed(2); if (i % 7 === 0) h += 'M' + x.toFixed(2) + ' ' + y.toFixed(2) + 'L' + (x + 0.600).toFixed(2) + ' ' + (y - 7.400).toFixed(2); }
      L.p0.setAttribute('d', d); L.p1.setAttribute('d', d); L.r1.setAttribute('d', r1); L.r2.setAttribute('d', r2); L.h.setAttribute('d', h);
      var g = me.goat; L.g.style.display = g.show ? '' : 'none'; L.g.setAttribute('transform', 'translate(' + g.x.toFixed(2) + ' ' + g.y.toFixed(2) + ') rotate(' + (g.tilt || 0).toFixed(1) + ') scale(' + (g.s || 0.820) + ')'); L.legs.setAttribute('d', legs(g.ph));
    };
    var raf = root.requestAnimationFrame, loop = function (t) { if (!sp.el.isConnected) return; var dt = last ? Math.min(0.050, (t - last) / 1000) : 0.016; last = t; me.paint(dt); raf(loop); }; if (raf && !fx.calm) raf(loop); return me;
  };
  // a thing that is carried by hand. live: where it is now. The kit drops it under the finger, so the last place that was seen counts
  var carry = function (sp, moved) { var me = { held: false, x: sp.x, y: sp.y }; sp.el.style.touchAction = 'none'; sp.el.addEventListener('pointermove', function () { if (!sp.el.classList.contains('sk-held')) return; if (!me.held) { me.held = true; if (moved) moved(true); } me.x = sp.x; me.y = sp.y; if (moved) moved(); }); return me; };
  var dropped = function (sp, c, done) { ['pointerup', 'pointercancel'].forEach(function (t) { sp.el.addEventListener(t, function (e) { if (!c.held) return; c.held = false; done(t === 'pointerup'); }); }); };
  // the signs 0 and 1 on the cliffs
  var ends = function () { return [[4.300, '0'], [95.700, '1']].map(function (q) { return D.rect(q[0] - 0.500, 57, 1, 7, '#8a5a30') + P.plank(q[0], 58.500, 7.200, 7.600, q[1], 6.400); }).join(''); };
  // those who have crossed already dance on the far hill
  var party = function (X) { var i, s = '', n = X.memo.over || 0; for (i = 0; i < n; i++) s += '<g class="k-bob" style="animation-delay:-' + i * 0.400 + 's">' + goat(56 + i * 8.500, 36.500 - (i % 2) * 2 - i * 0.500, 0.420, COATS[i % COATS.length], X.pick()) + '</g>'; return s; };

  var DAY = {
    kind: function (r) { return r.placed != null ? 'placed' : r.long ? 'long' : r.snack ? 'snack' : r.squeezed ? 'squeezed' : r.asleep.length ? 'asleep' : 'place'; },
    read: function (o, no) {
      var b = o.parts, a = o.asleep || []; if (!(b % 1 === 0 && b >= 2 && b <= 8 && (b <= 6 || a.length))) no('needs `parts` from 2 to 6, or 8 with `asleep`'); if (!Array.isArray(a) || !a.every(function (v) { return v % 1 === 0 && v > 0 && v < b; }) || a.length > b - 2) no('has an `asleep` list that is not places from 1 to ' + (b - 1) + ' with one left to do');
      var free = [], i; for (i = 1; i < b; i++) if (a.indexOf(i) < 0) free.push(i); if (free.length > 5) no('leaves more than 5 flamingos to carry'); if (a.indexOf(1) >= 0 || a.indexOf(b - 1) >= 0) no('must leave the first and the last flamingo awake');
      var pl = o.placed, L = o.long; if (pl != null && !(pl % 1 === 0 && pl >= 1 && pl <= free.length) || pl != null && (o.squeezed || a.length || L)) no('needs `placed` from 1 to ' + free.length + ', without squeezed, asleep or long'); if (L != null && !(L % 1 === 0 && L >= b * 2 && L <= 24 && L % b === 0) || L && a.length) no('needs `long` up to 24 that ' + b + ' goes into, without asleep');
      return { b: b, asleep: a.slice(), free: free, squeezed: !!o.squeezed, snack: !!o.snack, placed: pl == null ? null : pl, long: L || 0 };
    },
    // where the slip puts them: every one much too early, so the first space is tiny and the last is huge
    slip: function (r) { return r.long ? r.free.map(function (i) { return i / r.long; }) : r.placed > 0 ? DAY.stood(r, 0.700) : r.free.map(function (i) { return r.asleep.length ? (i - 0.600) / r.b : i * 0.420 / r.b; }); },
    stood: function (r, off) { return r.free.map(function (i, j) { return (i - (j + 1 === r.placed ? off || 0.550 : 0)) / r.b; }); },
    crowd: function (r) { return r.placed != null ? DAY.stood(r) : r.long ? r.free.map(function (i) { return i / r.long; }) : r.free.map(function (i) { return Math.max(0.050, i * 0.460 / r.b); }); },
    all: function (r, d) { return r.asleep.map(function (i) { return i / r.b; }).concat(d.p.filter(function (v) { return v != null; })); },
    first: function (r, d) { if (d.c == null) return false; var v = d.c < 0 ? r.asleep[-d.c - 1] / r.b : d.p[d.c]; return v != null && DAY.all(r, d).every(function (q) { return q >= v - 1e-9; }); },
    data: function (r) { return { p: r.squeezed || r.placed != null ? DAY.crowd(r) : r.free.map(function () { return null; }), c: null }; },
    say: function (r) { return r.placed != null ? 'Are all spaces the same? Move a flamingo, or let goat go.' : r.squeezed ? 'Drag the flamingos apart. Make all spaces the same.' : r.asleep.length ? 'Drag each flamingo to the middle of a wide space.' : r.snack ? 'Drag the flamingos in place. Then the carrot!' : 'Drag the flamingos under the bridge. Make even spaces.'; },
    ask: function (r) { var n = r.free.length; return r.placed != null ? 'Duck put them here. Are these ' + r.b + ' even spaces? Fix them, or go!' : r.long ? 'The bridge is ' + r.long + ' steps long. Make ' + r.b + ' even spaces.' + (r.snack ? ' Carrot at ' + fr(1, r.b) + '.' : '') : r.squeezed ? 'They all want to see the same snail! Make ' + r.b + ' even spaces.' : r.snack ? 'Goat is hungry! Make ' + r.b + ' even spaces. Carrot at ' + fr(1, r.b) + '.' : r.asleep.length ? 'Shh! Some are asleep. Make ' + r.b + ' even spaces.' : 'Goat must cross. Make ' + r.b + ' even spaces with ' + n + (n === 1 ? ' flamingo.' : ' flamingos.'); },
    win: function (r) { return r.long ? r.long + ' ÷ ' + r.b + ' = ' + r.long / r.b + '. So ' + fr(1, r.b) + ' is ' + r.long / r.b + ' steps from 0.' : r.placed === 0 ? 'Duck did it well! ' + r.b + ' even spaces. Each one is ' + fr(1, r.b) + '.' : r.snack ? 'One space from 0 is ' + fr(1, r.b) + '. Yum, a carrot!' : r.squeezed ? 'Spread out! All ' + r.b + ' spaces are ' + fr(1, r.b) + ' now.' : r.asleep.length ? r.b + ' spaces, each ' + fr(1, r.b) + '. And nobody woke up!' : r.b + ' even spaces. Each one is ' + fr(1, r.b) + '.'; },
    why: function (r) { return r.long ? 'The last space is too wide. ' + r.long + ' steps for ' + r.b + ' spaces: how many steps for each?' : r.placed != null ? 'One space is wider than the others, so the bridge sinks there.' : 'The last space is huge, so the bridge sinks. Make every space the same.'; },
    tell: function (r, d) { return even(DAY.all(r, d), r.b) && r.snack ? 'The spaces are even! Now count one space from 0.' : null; },
    how: function (r) { var n = r.free.length; if (r.placed != null) return ['Look at every space. Is one wider than the others?', { at: 1, say: 'All spaces the same? Then goat can go.' }]; return [r.squeezed ? 'Drag each flamingo by its body. Spread them out.' : 'Drag a flamingo under the bridge. It holds the ropes up.', { at: Math.max(1, n - 1), say: 'All spaces must look the same.' }].concat(r.snack ? [{ at: n, say: 'The carrot goes one space from 0.' }] : []); },
    lesson: function (r) { var n = r.free.length; if (r.placed != null) return ['From 0 to 1 there are ' + r.b + ' spaces.', { at: 1, say: 'All the same size. One space is ' + fr(1, r.b) + '.' }]; if (r.long) return ['Share the ' + r.long + ' steps: ' + r.long + ' ÷ ' + r.b + ' = ' + r.long / r.b + '.', { at: Math.max(1, n - 1), say: 'So every space gets ' + r.long / r.b + ' steps.' }, { at: n, say: r.b + ' even spaces. One space is ' + fr(1, r.b) + '.' }]; return ['The bridge goes from 0 to 1. We cut it in ' + r.b + ' same-size spaces.', { at: Math.max(1, n - 1), say: 'A tiny space means another one gets too wide.' }, { at: n, say: r.b + ' even spaces. One space is ' + fr(1, r.b) + '.' }]; },
    steps: function (r, slip) { var to = slip ? DAY.slip(r) : r.free.map(function (i) { return i / r.b; }), out = to.map(function (v, j) { return { drag: 'f' + (j + 1), toXY: [bx(v), FY] }; }); if (r.placed != null && !(slip && !r.placed)) out = [out[Math.max(0, r.placed - 1)]]; if (r.squeezed) out.reverse(); if (r.snack) out.push({ drag: 'carrot', toXY: [bx(slip ? to[0] : 1 / r.b), 48] }); return out; },
    ready: function (r, d) { return (d.moved || r.placed != null) && d.p.every(function (v) { return v != null; }) && (!r.snack || d.c != null); },
    check: function (r, d) { return even(DAY.all(r, d), r.b) && (!r.snack || DAY.first(r, d)); },
    trap: function (r, d) { var q = spaces(DAY.all(r, d)), t = tol(r.b); if (r.placed > 0) return q.length === r.b && !even(DAY.all(r, d), r.b); return q.length === r.b && q[0][2] < 1 / r.b - t && q[q.length - 1][2] > 1 / r.b + t; },
    scene: function (X) {
      var r = X.r, d = X.d, st = X.stage, n = r.free.length, V = K.view(X, 0, 24, 100, 100, 3), run = null, bird = [], sleepers = [], carrot = null, snack = null, note = -1, clockSay = 0;
      var spot = function (j) { return [(r.snack ? 43 : 50) + (j - (n - 1) / 2) * 13, r.long ? 107 : 106]; }, mood = 0;
      // where every post is right now, also one that is in the hand
      var now = function () { var o = r.asleep.map(function (i) { return i / r.b; }); bird.forEach(function (q, j) { if (q.c.held) { if (q.c.y < 92) o.push(place(q.c.x)); } else if (d.p[j] != null) o.push(d.p[j]); }); return o; };
      var place = function (x) { var v = (x - X0) / W; return r.long ? Math.max(1, Math.min(r.long - 1, Math.round(v * r.long))) / r.long : Math.max(0.015, Math.min(0.985, v)); };
      var B = bridge(X, r.b, function (dt) { B.posts = now(); if (run) run.move(dt); else { var g = B.goat; g.x = 5.400; g.y = DECK - Math.abs(Math.sin(B.clock * 3)) * 0.400; g.ph = null; g.tilt = 0; B.load = null; } if (!run && X.step() < 2) jump(); }); X.g({ show: function () {}, hide: function () {} });
      var clear = function () { run = null; B.load = null; B.push = 1; moodAll(0); };
      var moodAll = function (m) { if (m === mood) return; mood = m; bird.forEach(function (q, j) { look(j); }); };
      var look = function (j) { bird[j].sp.set({ html: flamingo({ wet: d.p[j] != null && !bird[j].c.held, mood: mood ? 'push' : '', c: ['#ff8fb4', '#ff7d9f', '#ffa08c', '#ff9ac8', '#f98bb0'][j] }), w: 10, h: r.long && d.p[j] == null && !bird[j].c.held ? 28 : 33 }); };   // smaller on the sand, so the ruler can be read
      var carrotAt = function () { if (!carrot || snack.held) return; if (d.c == null) { carrot.moveTo(87, 105); return; } var v = d.c < 0 ? r.asleep[-d.c - 1] / r.b : d.p[d.c]; if (v == null) { d.c = null; carrot.moveTo(87, 105); return; } carrot.moveTo(bx(v), 45.500, { jump: true }); };
      var settle = function (j) { var q = bird[j], v = d.p[j], p = v == null ? spot(j) : [bx(v), FY]; q.sp.moveTo(p[0], p[1], { jump: v != null }); look(j); };
      r.asleep.forEach(function (i, k) { var sp = X.g(st.sprite({ id: 'nap' + (k + 1), html: flamingo({ wet: true, mood: 'sleep', c: '#e7a3c4', pad: '#b9c7ff' }), w: 10, h: 33, x: bx(i / r.b), y: FY, z: 9, label: 'A sleeping flamingo', tap: function () { sound('no'); X.say(['Zzz. Shh!', 'It mumbles: "Five more minutes."', 'Snore! That one stays.'][(clockSay += 1) % 3]); sp.shake(); X.later(1800, function () { X.say(X.askFor()); }); } })); sleepers.push(sp); });
      r.free.forEach(function (i, j) {
        var sp = X.g(st.sprite({ id: 'f' + (j + 1), html: '', w: 10, h: 33, x: spot(j)[0], y: spot(j)[1], z: 10, drag: 'free', label: 'Flamingo ' + (j + 1) })), q = { sp: sp }; bird.push(q);
        q.c = carry(sp, function (fresh) { if (fresh) { clear(); sound('pop'); look(j); X.say(X.askFor()); } });
        dropped(sp, q.c, function (ok) {
          if (ok) { d.p[j] = q.c.y < 92 ? place(q.c.x) : null; d.moved = true; if (d.p[j] != null) { sound('tick'); fx.boom(st, 'splash', bx(d.p[j]), 82, { n: 12, size: 0.700 }); } else if (d.c === j) d.c = null; }
          if (sp.el.isConnected) { settle(j); carrotAt(); X.draw(); st.changed(); }
        });
        look(j); if (d.p[j] != null) settle(j);
      });
      if (r.snack) {
        carrot = X.g(st.sprite({ id: 'carrot', html: '<svg viewBox="0 0 10 10" style="width:100%;height:100%;overflow:visible">' + D.pic('🥕', 5, 5, 9.500) + '</svg>', w: 11, h: 11, x: 87, y: 105, z: 13, drag: 'free', label: 'The carrot' })); snack = carry(carrot, function (fresh) { if (fresh) { clear(); sound('pop'); X.say(X.askFor()); } });
        dropped(carrot, snack, function (ok) {
          if (ok) { var best = null, far = 1e9, see = function (k, v) { if (v == null) return; var e = Math.abs(bx(v) - snack.x); if (e < far) { far = e; best = k; } }; r.asleep.forEach(function (i, k) { see(-k - 1, i / r.b); }); d.p.forEach(function (v, j) { see(j, v); }); d.c = snack.y < 92 ? best : null; if (snack.y < 92 && best == null) { sound('no'); X.say('Flamingos first! The carrot needs a place.'); } else sound('ding'); d.moved = true; }
          if (carrot.el.isConnected) { carrotAt(); X.draw(); st.changed(); }
        });
      }
      // ---- the goat walks. It hops over tiny spaces, sinks in wide ones and flies off when only tiny ones are left
      var cross = function (won) {
        var ps = DAY.all(r, d), q = spaces(ps), t = tol(r.b), wide = null, tiny = null, i, g = B.goat, party0 = X.memo.over || 0; for (i = 0; i < q.length; i++) { if (!wide && q[i][2] > 1 / r.b + t) wide = q[i]; if (!tiny && q[i][2] < 1 / r.b - t) tiny = q[i]; }
        var bad = won ? null : wide || tiny, hungry = !won && !bad, stop = bad ? (bad[0] + bad[1]) / 2 : hungry ? 1 / r.b : 1.120, v = -0.044, T0 = 0, mode = 'walk', air = 0, step = 0, passed = 0; note = -1; moodAll(1); B.push = 1;
        run = { move: function (dt) {
          T0 += dt; if (mode === 'walk') {
            v = Math.min(stop, v + dt * (won ? 0.500 : 0.560)); g.ph = T0 * 17; B.load = v > 0 && v < 1 ? v : null; g.x = bx(v); g.y = v > 0 && v < 1 ? B.y(v) - 1 : DECK; var here = q.filter(function (s) { return v >= s[0] && v <= s[1]; })[0]; if (here && here[2] < 1 / r.b - t) g.y -= Math.abs(Math.sin(T0 * 16)) * 3; g.tilt = v > 0 && v < 1 ? (B.y(Math.min(1, v + 0.020)) - B.y(Math.max(0, v - 0.020))) * 4 : 0;
            if (Math.floor(T0 * 7) !== step) { step = Math.floor(T0 * 7); if (step % 2) sound('tick'); }
            if (won) while (passed < r.b && v >= (passed + 1) / r.b - 0.005) { passed += 1; note = passed; sound('ding'); fx.boom(st, 'star', bx(passed / r.b), DECK - 6, { n: 8, size: 0.600 }); flags(); }
            if (v >= stop) { if (won) { mode = 'home'; X.memo.over = party0 + 1; g.show = false; sound('toot'); fx.boom(st, 'confetti', 92, 46, { n: 40 }); X.draw(); moodAll(0); } else if (hungry) { mode = 'look'; g.ph = null; sound('no'); } else if (bad === wide) { mode = 'swim'; g.y = WET; B.load = null; sound('no'); fx.boom(st, 'splash', g.x, WET, { n: 60, size: 1.700 }); fx.shake(st, 0.900); moodAll(0); T0 = 0; marks(); } else { mode = 'fly'; air = 0; B.load = null; sound('pop'); } }
          } else if (mode === 'fly') { air += dt; g.x += dt * 12; g.y = DECK - 46 * air + 70 * air * air; g.tilt = air * 420; if (g.y > WET && air > 0.400) { mode = 'swim'; T0 = 0; sound('no'); fx.boom(st, 'splash', g.x, WET, { n: 60, size: 1.700 }); moodAll(0); marks(); } }
          else if (mode === 'swim') { g.tilt = Math.sin(T0 * 4) * 8; g.y = WET + 5.500 + Math.sin(T0 * 3) * 0.700; g.ph = T0 * 8; }
          else if (mode === 'look') g.tilt = Math.sin(T0 * 5) * 5;
        } };
        if (fx.calm) for (i = 0; i < 90; i++) B.paint(0.040);
      };
      var F = K.view(X, 0, 24, 100, 74, 20);
      var flags = function () { var s = '', i; for (i = 1; i <= note && i < r.b; i++) s += '<g class="' + (i === note && !fx.calm ? 'k-pop' : '') + '">' + D.line(bx(i / r.b), DECK, bx(i / r.b), 41, '#ffffff', 0.600) + D.rect(bx(i / r.b) - 3.600, 30, 7.200, 11, '#ffffff', 1.600, 'stroke="#ff7d9f" stroke-width=".700"') + D.frac(bx(i / r.b), 35, i, r.b, 4.300, i === 1 ? '#d6336c' : '#4a3459') + '</g>'; if (note > 0) for (i = 0; i < Math.min(note, r.b); i++) s += D.rect(bx(i / r.b) + 0.600, 83.500, W / r.b - 1.200, 3.200, ['#ffd23f', '#5fd3a6'][i % 2], 1.300, 'stroke="#ffffff" stroke-width=".400"'); F.set(s); };
      // after a splash: which space is too wide, which one is tiny
      var marks = function () { var s = '', lab = {}; spaces(DAY.all(r, d)).forEach(function (q) { var t = tol(r.b), w = q[2] - 1 / r.b, c = w > t ? '#ff7a3d' : w < -t ? '#8a7bff' : '#3fbf86'; s += D.rect(bx(q[0]) + 0.500, 83.500, Math.max(1, W * q[2] - 1), 3.200, c, 1.300, 'stroke="#ffffff" stroke-width=".400"'); if (w > t && W * q[2] > 13 && !lab.w) { lab.w = 1; s += D.text(bx((q[0] + q[1]) / 2), 81.500, 'too wide', 4.400, '#c2410c', 'middle', '#ffffff'); } else if (w < -t && !lab.t) { lab.t = 1; s += D.text(Math.max(bx((q[0] + q[1]) / 2), 13), 81.500, 'tiny', 4.400, '#5b4bd6', 'middle', '#ffffff'); } }); F.set(s); };
      var wake = function () { if (r.placed != null) X.sk.after(500, function () { if (st.el.isConnected) st.changed(); }); }; if (X.started()) wake();   // it may be fine as it is, so Go is awake at once
      // the warm-up: the goat jumps on the empty bridge until it gets wet
      var taps = 0, hop = 0, jump = function () { var g = B.goat; if (X.step() === 0) { g.x = 50; g.y = B.y(0.500) - 1; g.s = 1.500; return; } hop = Math.min(1, hop + 0.030); var u = taps ? hop : 1, wet = taps >= 3 && u >= 1; B.load = u >= 1 || u < 0.100 ? 0.500 : null; B.push = 0.350 + taps * 0.150; g.x = 50; g.s = 1.500; g.y = wet ? WET + 5 : B.y(0.500) - 1 - Math.sin(u * Math.PI) * (6 + taps * 4); };
      X.play({ html: '<div style="width:100%;height:100%"></div>', w: 44, h: 34, x: 50, y: 52, label: 'The goat', hand: [57, 62], onTap: function (k) { taps = k; hop = 0; if (fx.calm) B.paint(0.030); if (k === 3) { fx.boom(st, 'splash', 50, WET, { n: 70, size: 1.800 }); sound('no'); } } });
      return {
        begin: function () { B.goat.s = 0.820; B.push = 1; B.load = null; wake(); }, picked: function () { B.dress(); },
        draw: function () {
          var s = ends() + party(X); B.dress(); if (!run) { F.set(''); if (X.started() && (X.teach >= 2 || X.help)) if (DAY.ready(r, { p: d.p, c: 0, moved: true })) marks(); }
          if (X.started() && bird.some(function (q, j) { return d.p[j] == null && !q.c.held; })) s += r.free.map(function (i, j) { var p = spot(j); return D.oval(p[0], 122, 4.500, 0.900, 'rgba(90,60,20,.25)'); }).join('');
          if (r.squeezed) s += D.pic('🐌', X0 + 1, r.long ? 102 : 95, 12); if (r.placed != null) s += D.pic('🦆', 50, 104, 13);
          if (r.long && X.started()) { s += D.rect(X0 - 1.500, 87, W + 3, 6.600, '#ffe9b0', 1.200, 'stroke="#c98a2e" stroke-width=".600"'); for (var u = 0; u <= r.long; u++) { var big = r.long <= 12 || u % 2 === 0; s += D.line(bx(u / r.long), 87, bx(u / r.long), big ? 89 : 88.200, '#8a5a30', 0.500) + (big ? K.txt(bx(u / r.long), 92.700, u, 3.700, '#5a3a1e') : ''); } } V.set(s); if (fx.calm) B.paint(0.001);
        },
        point: function () { if (run || !(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; for (var j = 0; j < n; j++) if (d.p[j] == null) return [spot(j)[0] + 2, spot(j)[1] + 4]; if (r.placed > 0 && !even(DAY.all(r, d), r.b)) return [bx(d.p[r.placed - 1]) + 2, 72]; if (r.squeezed && !d.moved) return [bx(d.p[n - 1]) + 2, 72]; return r.snack && d.c == null ? [89, 109] : null; },
        miss: function () { var ok = even(DAY.all(r, d), r.b), w = spaces(DAY.all(r, d)).some(function (q) { return q[2] > 1 / r.b + tol(r.b); }); cross(false); X.say(ok ? 'Goat looks at ' + fr(1, r.b) + '. No carrot here!' : w ? ['Splash! That space is too wide.', 'Glub! A wide space sinks.', 'Splash! Goat forgot his towel.'][X.index % 3] : 'Boing! A tiny space is too bouncy.'); X.later(5600, function () { clear(); X.say(X.askFor()); }); },
        win: function () {
          // everybody shuffles to the exact place, then the goat goes
          var o = d.p.map(function (v, j) { return [v, j]; }).sort(function (a, b) { return a[0] - b[0]; }); o.forEach(function (q, k) { d.p[q[1]] = r.free[k] / r.b; settle(q[1]); }); carrotAt(); if (carrot) X.sk.after(700, function () { sound('chop'); fx.boom(st, 'spark', bx(1 / r.b), 46, { n: 14, colors: ['#ff9f43', '#ffd23f'] }); carrot.hide(); });
          var end = X.index === X.total - 1; cross(true); X.say(end ? 'Everybody is across. The goats throw a party!' : ['Dry feet! Goat is proud.', 'Clip, clop, clip, clop. Made it!', 'What a bridge! Baaa!', 'Nobody got wet today.'][X.index % 4]); if (end) X.sk.after(2300, function () { fx.finale(X, ['#ff8fb4', '#ffd23f', '#5fd3a6']); });
        }
      };
    }
  };

  // ------------------------------------------------------------------ the night: how many spaces? Then the lamp
  var NIGHT = {
    read: function (o, no) { var q = o.lamp, s = o.start || 1; if (!Array.isArray(q) || !(q[0] % 1 === 0 && q[1] % 1 === 0 && q[0] >= 1 && q[1] >= 2 && q[1] <= 8 && q[0] < q[1])) no('needs `lamp`: [top, bottom], less than 1, with a bottom from 2 to 8'); if (!(s % 1 === 0 && s >= 1 && s <= 8)) no('needs `start` from 1 to 8'); var h = o.hung; if (h != null && !(h % 1 === 0 && h >= 1 && h <= s)) no('needs `hung` from 1 to `start`'); if (h != null && h * q[1] === q[0] * s) no('has a lamp that hangs right already'); return { kind: 'lamp', a: q[0], b: q[1], start: s, hung: h == null ? null : h, who: o.who || '🐸' }; },
    data: function (r) { return { n: r.start, k: r.hung }; },
    say: function (r) { return r.hung != null ? 'Goat hung the lamp. Is it right? Fix it, or light it up.' : 'Pull the captain to make spaces. Then hang the lamp.'; },
    ask: function (r) { return r.hung != null ? 'Goat hung the lamp for ' + fr(r.a, r.b) + '. Fix it, or light it up!' : 'Who sleeps at ' + fr(r.a, r.b) + '? Hang the lamp there.'; },
    win: function (r) { return fr(r.a, r.b) + ' is ' + r.a + ' of ' + r.b + ' even spaces from 0.'; },
    why: function (r) { return (r.hung != null ? 'There are ' : 'You made ') + r.a + (r.a === 1 ? ' space' : ' spaces') + '. The bottom number says ' + r.b + '.'; },
    tell: function (r, d) { if (r.hung != null && !d.moved) return null; if (d.n === r.b) return 'Yes, ' + r.b + ' spaces! Now count ' + r.a + ' from 0.'; if (d.n === r.a || d.n % r.b === 0) return null; return 'That is ' + d.n + (d.n === 1 ? ' space' : ' spaces') + '. Look at the bottom number: ' + r.b + '.'; },
    how: function (r) { return r.hung != null ? ['Count the spaces. The bottom number says ' + r.b + '.', { at: 1, say: 'Then ' + r.a + ' of them from 0.' }] : ['Pull the captain left. More spaces fit in!', { at: 1, say: 'The bottom number says ' + r.b + ' spaces.' }, { at: 1, say: 'Now carry the lamp ' + r.a + ' of them from 0.' }]; },
    lesson: function (r) { return ['The bottom number tells how many spaces: ' + r.b + '.', { at: 1, say: 'The top number says how far to go: ' + r.a + '.' }, { at: 2, say: r.a + ' of ' + r.b + ' spaces from 0. That is ' + fr(r.a, r.b) + '.' }]; },
    steps: function (r, slip) { var n = slip ? r.a : r.b, out = []; if (n !== r.start) out.push({ drag: 'captain', toXY: [bx(1 / n), FY] }); out.push({ drag: 'lamp', toXY: [bx(r.a / n), 46] }); return out; },
    ready: function (r, d) { return d.k != null; }, check: function (r, d) { return d.k > 0 && d.k * r.b === r.a * d.n; }, trap: function (r, d) { return d.k != null && d.n === r.a && d.k * r.b !== r.a * d.n; },
    scene: function (X) {
      var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 100, 3), F = K.view(X, 0, 24, 100, 74, 20), lit = null, crew = [], i, warm = 0;
      var B = bridge(X, 8, function (dt) { var e = fx.calm ? 1 : Math.min(1, dt * 11); crew.forEach(function (q, k) { var on = k + 1 < d.n, tx = on ? bx((k + 1) / d.n) : 104, ty = FY; if (!X.started()) { tx = bx((k + 1) / 4); on = k < 3; ty = FY - (warm ? Math.abs(Math.sin(B.clock * 6 + k)) * warm * 1.500 : 0); } q.x += (tx - q.x) * e; q.y = ty; if (q.el) q.el.setAttribute('transform', 'translate(' + (q.x - 5).toFixed(2) + ' ' + (q.y - 16.500).toFixed(2) + ')'); q.el.style.display = q.x > 97 && !on || k === 0 && X.started() ? 'none' : ''; });
        B.posts = X.started() ? crew.filter(function (q, k) { return k > 0 && k + 1 < d.n; }).map(function (q) { return Math.min(0.999, Math.max(0.001, (q.x - X0) / W)); }).concat(d.n > 1 ? [cap.held ? Math.min(0.999, Math.max(0.001, (cap.x - X0) / W)) : 1 / d.n] : []) : [0.250, 0.500, 0.750]; var g = B.goat; g.x = 5.400; g.y = DECK; g.ph = null; });
      B.sprite.el.style.zIndex = 9; var g0 = B.layer.far; for (i = 0; i < 7; i++) { var e = document.createElementNS('http://www.w3.org/2000/svg', 'g'); e.innerHTML = flamingo({ wet: true, c: i ? ['#ff8fb4', '#ff9ac8', '#f98bb0'][i % 3] : '#ff7d9f', cap: !i }).replace('<svg ', '<svg width="10" height="33" '); var inner = e.querySelector ? e.querySelector('svg') : null; if (inner) inner.setAttribute('style', 'overflow:visible'); if (g0) g0.appendChild(e); crew.push({ el: e, x: 104, y: FY }); }
      // the captain: pull it, and the team lines up evenly
      var csp = X.g(st.sprite({ id: 'captain', html: flamingo({ wet: true, c: '#ff7d9f', cap: true }), w: 11, h: 33, x: bx(1 / d.n), y: FY, z: 12, drag: 'free', label: 'The captain of the flamingos' }));
      var near = function (x) { var v = (x - X0) / W, best = 1, far = 9, k; for (k = 1; k <= 8; k++) if (Math.abs(1 / k - v) < far) { far = Math.abs(1 / k - v); best = k; } return best; };
      var set = function (n) { if (n === d.n) return; d.n = n; d.moved = true; if (d.k != null) { d.k = null; lampHome(); } sound(n % 2 ? 'tick' : 'pop'); X.draw(); };
      var cap = carry(csp, function (fresh) { if (fresh) { calm(); X.say(X.askFor()); sound('toot'); } csp.y = FY; csp._place(false); set(near(cap.x)); });
      var capHome = function () { csp.moveTo(d.n === 1 ? 87 : bx(1 / d.n), FY, { jump: true }); };
      dropped(csp, cap, function () { if (csp.el.isConnected) { capHome(); X.draw(); st.changed(); } }); capHome();
      // the lamp
      var LH = [50, 106], lsp = X.g(st.sprite({ id: 'lamp', html: '', w: 13, h: 15, x: LH[0], y: LH[1], z: 13, drag: 'free', label: 'The lamp' })), lampFace = function () { lsp.set({ html: '<svg viewBox="0 0 13 15" style="width:100%;height:100%;overflow:visible">' + P.glow(6.500, 8, 12, '#ffe27a', 0.700) + D.path('M3.500 4q3 -4.500 6 0', 'none', 'stroke="#ffe9a8" stroke-width=".900"') + D.rect(3, 3.600, 7, 1.800, '#8a5a30', 0.800) + D.rect(2.400, 5.200, 8.200, 7, '#fff3b0', 1.600, 'stroke="#c98a2e" stroke-width=".800"') + D.path('M6.500 6q2 2.400 0 5 -2 -2.600 0 -5z', '#ff9f43') + D.rect(3, 12, 7, 1.700, '#8a5a30', 0.800) + '</svg>', w: 13, h: 15 }); }; lampFace();
      var lampHome = function () { if (d.k == null) lsp.moveTo(LH[0], LH[1]); else lsp.moveTo(d.k === 0 ? 9 : d.k === d.n ? 91 : bx(d.k / d.n), 44, { jump: true }); }, lamp = carry(lsp, function (fresh) { if (fresh) { calm(); X.say(X.askFor()); sound('pop'); } });
      if (d.k != null) lampHome(); dropped(lsp, lamp, function (ok) { if (ok) { d.k = lamp.y > 90 ? null : Math.max(0, Math.min(d.n, Math.round((lamp.x - X0) / W * d.n))); d.moved = true; sound('ding'); } if (lsp.el.isConnected) { lampHome(); X.draw(); st.changed(); } });
      var wake = function () { if (r.hung != null) X.sk.after(500, function () { if (st.el.isConnected) st.changed(); }); }; if (X.started()) wake();
      var calm = function () { lit = null; F.set(''); }, tx = bx(r.a / r.b), pad = function (x, y, e, s, more) { return D.oval(x, y + s * 0.420, s * 0.750, 1.500, '#4fae72') + D.oval(x, y + s * 0.420 - 0.300, s * 0.700, 1.200, '#79d08c') + '<g ' + (more || '') + '>' + D.pic(e, x, y, s) + '</g>'; };
      X.play({ html: '<div style="width:100%;height:100%"></div>', w: 70, h: 36, x: 50, y: 66, label: 'The flamingo team', hand: [58, 72], onTap: function (k) { warm = k; sound(['tick', 'pop', 'toot'][k - 1]); fx.boom(st, 'splash', 25 + k * 12, 80, { n: 16 }); } });
      return {
        begin: function () { warm = 0; crew.forEach(function (q) { q.x = 104; }); wake(); },
        draw: function () {
          B.dress(); var s = ends(), pals = X.memo.pals || [], k, show = X.teach >= 2 || X.help;
          if (!X.started()) { V.set(s); if (fx.calm) B.paint(0.100); return; }
          // the fog. With help two sleepy eyes shine through it at the right place
          for (k = 0; k < 9; k++) s += P.cloud(k * 13 - 2, 88 + (k % 2) * 3, 1.250, '#c9cdf0', 'opacity=".8"');
          if (!lit && show) s += D.oval(tx - 1.700, 83, 1.500, 1.900, '#fff6b0') + D.oval(tx + 1.700, 83, 1.500, 1.900, '#fff6b0') + D.circ(tx - 1.700, 83.300, 0.700, '#22264f') + D.circ(tx + 1.700, 83.300, 0.700, '#22264f');
          // every space carries its number
          for (k = 1; k <= d.n; k++) s += D.circ(bx((k - 0.500) / d.n), 41, 3.200, k <= (d.k || 0) ? '#ffe27a' : 'rgba(255,255,255,.22)') + K.txt(bx((k - 0.500) / d.n), 42.700, k, 4.600, k <= (d.k || 0) ? '#3a2a5c' : '#ffffff'); // the book club: everybody who has a lamp already sits on the sand and reads
          pals.forEach(function (e, j) { var px = 8 + (j % 3) * 12.500, py = 104 + Math.floor(j / 3) * 11; s += P.glow(px, py, 8, '#ffe27a', 0.800) + D.pic(e, px, py, 8.500) + D.pic('📖', px + 4.500, py + 3.500, 4.500); });
          if (!d.moved && !lit && X.teach >= 1) s += '<g class="k-glow">' + D.arrow(csp.x - 6, 62, csp.x - 20, 62, '#ffe27a', 1.500) + '</g>';
          V.set(s + '<g>' + P.plank(81, 105, 32, 8, d.n + (d.n === 1 ? ' space' : ' spaces'), 5) + '</g>');
          if (fx.calm) B.paint(0.200);
        },
        point: function () { if (lit || !(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; return d.n !== r.b ? [csp.x + 2, 72] : d.k == null ? [LH[0] + 2, LH[1] + 4] : null; },
        miss: function () {
          var v = d.k / d.n, x = Math.max(13, Math.min(86, bx(v))), s = P.beam(x, 50, x, 92, 22, '#fff0a0'); lit = 'no'; sound('no'); fx.boom(st, 'smoke', x, 84, { n: 10 });
          s += pad(x, 81, '🐊', 14, fx.calm ? '' : 'class="k-shake"') + D.text(x, 71.500, 'Hey!', 6.400, '#c2410c', 'middle', '#ffffff'); if (Math.abs(tx - x) > 11) s += pad(tx, 83, r.who, 9, 'opacity=".75"') + D.text(tx, 77, '?', 6, '#3a2a5c', 'middle', '#ffffff'); s += D.rect(x - 3.800, 28, 7.600, 11, '#ffffff', 1.600, 'stroke="#ffb020" stroke-width=".700"') + D.frac(x, 33, d.k, d.n, 4.300, '#4a3459'); F.set(s);
          X.say(['You woke up the crocodile. He was dreaming!', 'Lights off! says the crocodile.', 'Grumpy crocodile. Not him!'][X.index % 3]); X.later(5600, function () { calm(); X.say(X.askFor()); });
        },
        win: function () {
          var end = X.index === X.total - 1, s = P.beam(tx, 50, tx, 92, 24, '#fff0a0') + pad(tx + 5, 81, r.who, 13, 'class="k-bob"') + D.pic('📖', tx - 4, 85, 6.500) + D.rect(tx - 3.800, 28, 7.600, 11, '#ffffff', 1.600, 'stroke="#ffb020" stroke-width=".700"') + D.frac(tx, 33, r.a, r.b, 4.300, '#4a3459'); lit = 'yes'; F.set(s); X.memo.pals = (X.memo.pals || []).concat([r.who]); fx.boom(st, 'spark', tx, 80, { n: 34, colors: ['#fff59d', '#ffe082', '#ffffff'] }); fx.punch(st, tx, 74, 1.080); sound('ding');
          X.say(end ? 'Now everybody can read in bed!' : ['Thank you! Page one: A frog and a goat...', 'A light! The story can go on.', 'Perfect. Good night, goat!', 'Just one more page. Or two.'][X.index % 4]); if (end) X.sk.after(1500, function () { fx.finale(X, ['#ffe27a', '#ff8fb4', '#8fd8f8']); });
        }
      };
    }
  };

  S.shell.add('wobblebridge', function (spec) {
    sky = spec.sky === 'night' ? 'night' : 'day'; var M = function (r) { return r.kind === 'lamp' ? NIGHT : DAY; }, of = function (k) { return function (G, a) { return M(G.r)[k](G.r, a); }; }, rd = function (k) { return function (r, d) { return M(r)[k](r, d); }; };
    return K.build('wobblebridge', spec, {
      picks: ['🎩', '👑', '🧢', '🎀', '🌻', '🍉'], pickKey: 'hats', pickLabel: 'The goat wears this', lines: sky === 'night' ? ['Pick a hat for the goat!', 'Tap the flamingos 3 times!'] : ['Pick a hat for the goat!', 'Tap the goat 3 times!'], intro: sky === 'night' ? 'Pick a hat for the goat. Then wake the flamingos!' : 'Pick a hat for the goat. Then jump on the bridge!',
      host: '🐐', hostLabel: 'The goat', emoji: '🐐', done: sky === 'night' ? 'Good night, everybody!' : 'Everybody is across!', last: 'Last one. You can do it!', askSize: 4.300, cheerAt: [50, 34], finale: 3200,
      read: function (o, name) { var no = function (t) { fail('wobblebridge', name + ' ' + t); }, r; if (o.lamp) return NIGHT.read(o, no); r = DAY.read(o, no); r.kind = DAY.kind(r); return r; },
      data: of('data'), say: of('say'), ask: of('ask'), action: function (G) { return G.r.kind === 'lamp' ? 'Light it up!' : 'Go, goat!'; }, win: of('win'), why: of('why'), tell: of('tell'), how: of('how'), lesson: of('lesson'), steps: of('steps'), check: rd('check'), trap: rd('trap'), ready: rd('ready'),
      scene: function (X) { return M(X.r).scene(X); }
    });
  });
})();
