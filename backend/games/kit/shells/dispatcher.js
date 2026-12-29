/* Sidekick game shell: dispatcher. The wind-up railway on the bedroom floor. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   A toy train is wound up for exactly the trip: 20 minutes, or 30 miles. Then it stops, wherever it is. The little station has legs.
   The child takes the station by the hand and walks it along the line: one wooden rail clicks down for every space. All aboard, and the train really runs.
   It counts its minutes in puffs of steam, the wall clock turns with it, and it stops under the station's sign ... or the cat gets it.
   Rails are spaces. Counting posts instead of spaces lays one rail too few, and the train runs off the end.
     leaves: '2:40', trip: 20                    find where it stops: walk the station forward.        trap: 15 (the trip that was laid in the known slip)
     find: 'leaves', arrives: '4:10', trip: 30   the station stands at 4:10: pull the train back to where it has to start.
     start: 160, jump: 30                        the same with plain numbers (game key kind: 'number', and `step` for one space): walk the station to where it stops.
     find: 'start', end: 520, jump: 50           plain numbers, and pull the train back.
   Teaching fades. teach 2 (round 1): every rail says what it is worth, a bar counts them, the sign reads its place. teach 1 (round 2): the sign only.
   After that the sign says "?" until the train is there. After a miss all the help is back.
   Round keys: the ones above; to (the place), span (how much the line covers, default 12 spaces), trap (default one space short), teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, kind ('time' or 'number'), step, room ('day' or 'night'), riders (six emoji: who drives), play (false: no warm-up),
               words { unit } (for numbers: 'miles', 'cents'), rounds (3 to 6). The last round may be { alt: [...] }. */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, str = K.str, hm = K.hm, toMin = K.toMin, sound = K.sound, PI = Math.PI;
  var INK = '#3a2a1c', RED = '#e4513f', BLUE = '#2f7fc1', SUN = '#ffcf4a', X0 = 19, W0 = 74, RAIL = 80, room = 'day';
  var ROOM = { day: { wall: '#cfe9e2', rug: '#79c2b8', rim: '#fff4d9', sky: ['#8fd6f7', '#fff3d2'], cat: ['#f3a75b', '#d8823a', '#fff0d9'] }, night: { wall: '#8f93cf', rug: '#6f86c9', rim: '#ffe9b8', sky: ['#1d2456', '#5b4d96'], cat: ['#8e93a8', '#666b85', '#eef0fa'] } };
  var f2 = function (v) { return Math.round(v * 100) / 100; }, lim = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, One = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };

  K.look('dispatcher', { world: 'wall:#cfe9e2:none|wood:#e3b27c|59||chip|0', host: '🧑‍✈️', fx: 'vroom', art: function (p) {
    var t = p.top, R = ROOM[room], sky = P.grad(R.sky), wall = P.grad([P.dark(R.wall, 0.06), P.light(R.wall, 0.3)]), s = sky.def + wall.def + D.rect(0, 0, 100, t + 59, wall.url), i, x;
    for (x = 3; x < 100; x += 9.4) for (i = 4; i < t + 56; i += 11) s += '<path d="M0 -1.500L.45 -.45 1.500 0 .45 .45 0 1.500 -.45 .45 -1.500 0 -.45 -.45z" transform="translate(' + f2(x + (i % 2 ? 4.7 : 0)) + ' ' + i + ')" fill="#ffffff" opacity=".45"/>';
    // the window, and the light that falls in
    s += D.rect(5, t + 25, 31, 25, '#fffdf6', 1.4) + D.rect(6.6, t + 26.6, 27.8, 21.6, sky.url, 0.6) + (room === 'day' ? D.circ(28, t + 32, 3.6, '#fff2b0') + P.cloud(14, t + 33, 0.6) : P.moon(27.5, t + 32.5, 3.2) + [[10, 30], [15, 35], [21, 29.5], [12, 40], [31, 41]].map(function (q) { return D.circ(q[0], t + q[1], 0.4, '#ffffff'); }).join(''))
      + D.path('M6.600 ' + (t + 48.2) + 'v-5q7 -5 14 -1.500t13.800 -1v7.500z', room === 'day' ? '#8fcb86' : '#3a4479') + D.line(20.5, t + 27, 20.5, t + 48, '#fffdf6', 1.2) + D.line(7, t + 38, 34, t + 38, '#fffdf6', 1.2) + D.rect(3.4, t + 49, 34.2, 2.2, '#fffdf6', 0.8) + D.rect(3.4, t + 50.8, 34.2, 0.7, 'rgba(60,30,10,.18)')
      + D.path('M4 ' + (t + 24.4) + 'h9q-1 12 -7 17l1.500 6h-3.500z', '#ff8d6b') + D.path('M37 ' + (t + 24.4) + 'h-9q1 12 7 17l-1.500 6h3.500z', '#ff8d6b') + D.rect(2.6, t + 23.4, 35.8, 1.6, '#c98a52', 0.8);
    s += D.rect(0, t + 56.4, 100, 3.2, '#fffaf0') + D.rect(0, t + 59.4, 100, 0.8, 'rgba(60,30,10,.22)');
    s += D.poly([[8, t + 60], [34, t + 60], [72, t + 124], [30, t + 124]], room === 'day' ? '#fff3c4' : '#cdd2ff', 'opacity=".2"');
    // the rug, with a border and a fringe
    for (i = 0; i < 17; i++) s += D.line(0.2, t + 68 + i * 2.2, 2.2, t + 68 + i * 2.2, R.rim, 0.7) + D.line(97.8, t + 68 + i * 2.2, 99.8, t + 68 + i * 2.2, R.rim, 0.7);
    s += D.rect(1.6, t + 67.2, 96.8, 38.8, 'rgba(60,30,10,.2)', 2.4) + D.rect(1.6, t + 66, 96.8, 38.8, R.rug, 2.4) + D.rect(3, t + 67.4, 94, 36, 'none', 1.8, 'stroke="' + R.rim + '" stroke-width=".8" stroke-dasharray="2.400 1.400"');
    // toys that were left lying about
    s += P.cube(3, t + 113, 7, '#ff9f43') + P.cube(11.500, t + 114, 6, '#4d9de0') + P.cube(5.500, t + 105.5, 5.500, '#7cc36a') + p.pic('🧶', 91, t + 115, 10) + D.path('M88 ' + (t + 119.5) + 'q-5 3 -8 .5t-5 1.500', 'none', 'stroke="#ff7aa2" stroke-width=".7"');
    return s;
  } });

  // ---- the toys. The nose of the train is at (x, y), it looks right. turn: how far the key has turned, go: how far the wheels have rolled
  var wheel = function (x, y, r, go, c) { return D.circ(x, y, r, P.dark(c, 0.3)) + D.circ(x, y, r * 0.8, c) + '<g transform="rotate(' + f2(go * 60) + ' ' + f2(x) + ' ' + f2(y) + ')">' + D.line(x - r * 0.6, y, x + r * 0.6, y, SUN, 0.5) + D.line(x, y - r * 0.6, x, y + r * 0.6, SUN, 0.5) + '</g>' + D.circ(x, y, r * 0.26, SUN); };
  var key = function (x, y, turn, s) { var w = Math.cos(turn * PI * 2), q = Math.max(0.18, Math.abs(w)); return P.at(x, y, s || 1, D.rect(-0.6, -3, 1.2, 3.2, '#b9862a') + '<g transform="translate(0 -4.800) scale(' + f2(q) + ' 1)">' + D.oval(-2.1, 0, 2.1, 1.9, '#ffcf4a', 'stroke="#b9862a" stroke-width=".6"') + D.oval(2.1, 0, 2.1, 1.9, '#ffcf4a', 'stroke="#b9862a" stroke-width=".6"') + D.circ(-2.1, 0, 0.7, '#b9862a') + D.circ(2.1, 0, 0.7, '#b9862a') + '</g>'); };
  var loco = function (x, y, o) {
    var b = P.grad(['#7cc0ee', BLUE, '#1f5c93']), c = P.grad(['#ff8a6f', RED, '#b7382b']), m = o.mood || 'happy';
    return '<g transform="translate(' + f2(x) + ' ' + f2(y) + ') scale(' + (o.s || 1) + ')' + (o.tilt ? ' rotate(' + f2(o.tilt) + ' -9 0)' : '') + '">' + b.def + c.def + D.oval(-9, 0.4, 9.6, 0.9, 'rgba(40,20,10,.25)')
      + key(-8.4, -11, o.turn || 0) + D.rect(-17.6, -5.4, 17, 2.6, '#24476b', 0.8) + D.rect(-12.500, -11.6, 11.9, 7.4, b.url, 3) + D.rect(-11, -10.8, 9, 1.1, '#ffffff', 0.5, 'opacity=".45"') + D.path('M-5.600 -11.200l-.8 -4.400h4.800l-.8 4.400z', c.url) + D.rect(-7, -16.6, 6, 1.5, SUN, 0.6)
      + D.rect(-17.6, -16, 7, 11.6, c.url, 0.9) + D.rect(-16.5, -14.6, 4.900, 5.600, '#fff3d6', 0.8) + (o.who ? D.pic(o.who, -14, -11.6, 6.200) : '') + D.rect(-17.6, -9.2, 7, 4.800, c.url, 0.6) + D.rect(-18.6, -17.4, 9.200, 1.900, SUN, 0.9)
      + D.circ(-0.4, -7.4, 0.9, SUN) + P.face(-4.400, -8.6, 0.56, m) + wheel(-14.4, -2.5, 2.5, o.go || 0, RED) + wheel(-8.8, -2.5, 2.5, o.go || 0, RED) + wheel(-3.4, -2.5, 2.5, o.go || 0, RED) + '</g>';
  };
  var TUBS = ['#ff9f43', '#7cc36a', '#b388eb', '#ff7aa2', '#3bb7b0', '#ffcf4a'];
  var wagon = function (x, y, i, who, go) { var a = P.grad([P.light(TUBS[i % 6], 0.3), TUBS[i % 6], P.dark(TUBS[i % 6], 0.2)]); return a.def + D.line(x + 10.5, y - 4, x + 12, y - 4, '#24476b', 0.9) + D.oval(x + 5, y + 0.4, 5.4, 0.8, 'rgba(40,20,10,.22)') + (who ? D.pic(who, x + 5, y - 9.4 + Math.sin(go * 3 + i) * 0.4, 8) : '') + D.path('M' + f2(x) + ' ' + f2(y - 8) + 'h10.400l-.9 5.400h-8.600z', a.url) + D.rect(x - 0.4, y - 8.6, 11.2, 1.5, P.light(TUBS[i % 6], 0.35), 0.7) + wheel(x + 2.9, y - 1.9, 1.9, go, RED) + wheel(x + 7.7, y - 1.9, 1.9, go, RED); };
  // the station: a little house with legs. It stands on (x, y). walk moves the boots, look is where the eyes go (-1 to 1)
  var house = function (x, y, o) {
    var w = P.grad(['#fffaf0', '#ffe9c4', '#efcd98']), r = P.grad(['#ff9478', RED, '#b7382b']), a = Math.sin((o.walk || 0) * PI) * 1.3, ly = o.look || 0, big = o.mood === 'wow', e = function (q) { return D.circ(q, -12, 2.2, '#ffffff', 'stroke="' + INK + '" stroke-width=".4"') + D.circ(q + ly * 0.8, -11.8, big ? 0.8 : 1.1, INK) + D.circ(q + ly * 0.8 + 0.35, -12.2, 0.32, '#ffffff'); };
    var boot = function (q, up) { return D.line(q, -4.500, q, -1.4 - up, '#8a5a34', 1.3) + D.path('M' + f2(q - 1.3) + ' ' + f2(-2.4 - up) + 'h2.400q0 1.200 1.600 1.200v1.300h-4z', INK); };
    return '<g transform="translate(' + f2(x) + ' ' + f2(y - (o.hop || 0)) + ') rotate(' + f2(o.lean || 0) + ')">' + w.def + r.def + D.oval(0, 0.2 + (o.hop || 0), 7, 0.9, 'rgba(40,20,10,.25)') + boot(-3.4, Math.max(0, a)) + boot(2.8, Math.max(0, -a)) + D.rect(-6.6, -16.4, 13.2, 12.6, w.url, 0.8) + D.rect(-6.6, -5, 13.2, 1.3, '#c98a52', 0.4)
      + D.poly([[-8.8, -15.6], [0, -23.4], [8.8, -15.6]], r.url, 'stroke="' + r.url + '" stroke-width="1"') + D.line(-5.8, -17.4, 5.8, -17.4, '#ffffff', 0.4, 'opacity=".45"') + D.circ(0, -19.6, 1.3, SUN, 'stroke="#b9862a" stroke-width=".4"') + e(-3.2) + e(3.2)
      + (big ? D.oval(0, -7.4, 1.5, 1.9, '#8c2f3c') : o.mood === 'sad' ? D.path('M-1.800 -6.400q1.800 -1.700 3.600 0', 'none', 'stroke="' + INK + '" stroke-width=".7"') : D.path('M-2.300 -8.200q2.300 .8 4.600 0 -.4 2.900 -2.300 2.900t-2.300 -2.900z', '#8c2f3c')) + D.circ(-5, -8.6, 0.9, '#ff9d8a', 'opacity=".7"') + D.circ(5, -8.6, 0.9, '#ff9d8a', 'opacity=".7"')
      + (o.who ? D.pic(o.who, 5.4, -21.4 - (o.bounce || 0), 7.2) : '') + '</g>' + D.line(x - 1.5, y - 22 - (o.hop || 0), x - 1.5, y - 25 - (o.hop || 0), '#8a5a34', 1);
  };
  var sign = function (x, y, t, hot, w) { w = w || Math.max(11.5, String(t).length * 2.6 + 3.4); x = lim(x, w / 2 + 0.6, 99.4 - w / 2); return D.rect(x - w / 2, y - 3.5, w, 7.6, 'rgba(60,30,10,.28)', 1.6) + D.rect(x - w / 2, y - 4, w, 7.6, hot ? SUN : '#fffdf4', 1.6, 'stroke="' + INK + '" stroke-width=".5"') + K.txt(f2(x), f2(y + 1.6), t, 4.7, INK); };
  // the cat. It watches (tx) all the time. mood: 'nap', 'look', 'yay'
  var cat = function (mood, tx, hat, flip) {
    if (flip) return '<g transform="translate(100 0) scale(-1 1)">' + cat(mood, 100 - tx, hat) + '</g>';
    var c = ROOM[room].cat, g = P.grad([P.light(c[0], 0.2), c[0], c[1]], 'ball'), q = lim((tx - 84) / 40, -1, 1), eye = function (x) { return mood === 'nap' ? D.path('M' + (x - 2) + ' 52.500q2 1.700 4 0', 'none', 'stroke="' + INK + '" stroke-width=".7"') : mood === 'yay' ? D.path('M' + (x - 2) + ' 53q2 -2.600 4 0', 'none', 'stroke="' + INK + '" stroke-width=".8"') : D.oval(x, 52.4, 2.3, 2.5, '#f2fbc2', 'stroke="' + INK + '" stroke-width=".3"') + D.oval(x + q * 1.1, 52.7, 0.9, 2, INK) + D.circ(x + q * 1.1 + 0.3, 51.9, 0.35, '#ffffff'); };
    return g.def + '<g class="k-bob">' + D.path('M47 79q-11 2 -11.500 -6t5.500 -7.400', 'none', 'stroke="' + c[1] + '" stroke-width="5"') + D.path('M41 65.600l.6 .1', 'none', 'stroke="' + c[2] + '" stroke-width="5"') + '</g>' + D.oval(72, 81, 30, 1.4, 'rgba(40,20,10,.2)') + D.path('M43 81.500C41 67 55 61.500 68 62.500C76 57 99 58 100 71V81.500z', g.url) + D.path('M54 63.800q2 3.500 1 6.500M60.500 62.500q2 3.500 1.200 7M67 62.500q1.800 3 1.200 6.500', 'none', 'stroke="' + c[1] + '" stroke-width="1.700" opacity=".75"')
      + D.oval(73.5, 80, 4.4, 2.2, c[2]) + D.oval(90, 80, 4.4, 2.2, c[2]) + D.poly([[74.6, 47.5], [75.4, 37.6], [83, 43.6]], c[0], 'stroke="' + c[0] + '" stroke-width="1.200"') + D.poly([[93.4, 47.5], [92.6, 37.6], [85, 43.6]], c[0], 'stroke="' + c[0] + '" stroke-width="1.200"') + D.poly([[76.6, 45.4], [77, 40.4], [81, 43.6]], '#ffb0a8') + D.poly([[91.4, 45.4], [91, 40.4], [87, 43.6]], '#ffb0a8')
      + D.oval(84, 52.6, 11.6, 9.8, g.url) + D.path('M84 43.500v3.600M80.800 44.200l.6 3M87.200 44.200l-.6 3', 'none', 'stroke="' + c[1] + '" stroke-width="1.100"') + D.oval(84, 57.6, 5.2, 3.6, c[2]) + D.path('M82.800 55.400h2.400l-1.200 1.400z', '#ff8d8a') + (mood === 'yay' ? D.path('M81.600 57.600q2.400 .8 4.800 0 -.5 2.600 -2.400 2.600t-2.400 -2.600z', '#8c2f3c') : D.path('M84 56.800v1M84 57.800q-1.300 1.500 -2.600 .3M84 57.800q1.300 1.500 2.600 .3', 'none', 'stroke="' + INK + '" stroke-width=".5"'))
      + D.path('M77.500 56.800l-6 -1M77.500 58.300l-6 .8M90.500 56.800l6 -1M90.500 58.300l6 .8', 'none', 'stroke="#ffffff" stroke-width=".35"') + eye(79.6) + eye(88.4) + (hat ? D.path('M74.500 44.500q2 -8.500 9.500 -8.500t9.500 8.500q-9.500 -3 -19 0z', '#2b4b7a') + D.path('M75 44.800q9 -3.200 18 0l-1 1.900q-8 -2.200 -16 0z', '#18304f') + D.circ(84, 40, 1.5, SUN) : '');
  };
  var paw = function (tx, ty, k) { var c = ROOM[room].cat, x = 80 + (tx - 80) * k, y = 64 + (ty - 64) * k, d = 'M80 67Q' + f2((80 + x) / 2) + ' ' + f2(Math.min(66, y) - 13 * k) + ' ' + f2(x) + ' ' + f2(y); return D.path(d, 'none', 'stroke="' + c[1] + '" stroke-width="7.600"') + D.path(d, 'none', 'stroke="' + c[0] + '" stroke-width="6.400"') + D.circ(x, y, 4.1, c[2]) + D.path('M' + f2(x - 1.4) + ' ' + f2(y + 1) + 'v2.200M' + f2(x + 1.4) + ' ' + f2(y + 1) + 'v2.200', 'none', 'stroke="' + c[1] + '" stroke-width=".6"'); };
  var roll = function (X, ms, step, done) { if (fx.calm) { step(1); if (done) done(); return; } var t0 = null, tick = function (t) { if (!X.stage.el.isConnected) return; if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / ms); if (step(k) === false) return; if (k < 1) window.requestAnimationFrame(tick); else if (done) done(); }; window.requestAnimationFrame(tick); };
  var GUESTS = [['🐻', 'Bear'], ['🦊', 'Fox'], ['🐸', 'Frog'], ['🐷', 'Pig'], ['🐰', 'Bunny'], ['🐼', 'Panda']], PLACES = ['Maple Town', 'Pine Hill', 'Sandy Bay', 'Lake City', 'Sunny Farm', 'Snow Peak'];

  S.shell.add('dispatcher', function (spec) {
    var NUM = spec.kind === 'number', words = spec.words || {}; room = ROOM[spec.room] ? spec.room : 'day';
    var unit = str(words.unit || (NUM ? '' : 'minutes')), tiny = unit === 'minutes' ? 'min' : unit, val = function (v) { return String(Math.round(v * 100) / 100); }, amt = function (v) { return val(v) + (unit ? ' ' + unit : ''); };
    var place = function (G) { return str(G.o.to || PLACES[G.index % PLACES.length]); };
    // the hops of a lesson: one rail, then on to the big mark (the hour, the hundred), then the rest
    var hops = function (r) { var big = 0, q; for (q = 2; q < r.w; q++) if (Math.abs((r.given + r.dir * q * r.step) % r.mark) < 1e-9) big = q; return [1].concat(big ? [big] : [], [r.w]); };
    return K.build('dispatcher', spec, {
      picks: ['🐧', '🐵', '🐙', '🦄', '🐯', '🤖'], pickKey: 'riders', pickLabel: 'This one drives the train', lines: ['Who drives the train?', 'Wind it up! Tap 3 times.'], intro: 'Pick a driver. Wind up the train!',
      host: '🧑‍✈️', hostLabel: 'The station helper', emoji: '🚂', done: 'Every train ran!', last: 'Last train, all by yourself!', askSize: 4, cheerAt: [50, 31],
      star: function () { return '⭐'; }, like: function (r) { return r.back ? 'back' : 'go'; },
      read: function (o, name) {
        var step = NUM ? +(o.step || spec.step || 1) : 5, back = o.find === 'leaves' || o.find === 'start', given = NUM ? +(back ? o.end : o.start) : toMin(back ? o.arrives : o.leaves), trip = +(NUM ? o.jump : o.trip);
        var span = o.span == null ? 12 * step : +o.span, trap = o.trap == null ? trip - step : +o.trap, on = function (v) { return Math.abs(v / step - Math.round(v / step)) < 1e-9; };
        if (!(step > 0) || given == null || isNaN(given) || !on(given)) fail('dispatcher', name + ' needs ' + (NUM ? 'a `' + (back ? 'end' : 'start') + '` number that fits `step`' : '`' + (back ? 'arrives' : 'leaves') + '` as a time on a five, like "2:40"'));
        if (!(trip >= 2 * step) || !on(trip) || !on(span) || span / step < 6 || span / step > 12 || trip > span - step) fail('dispatcher', name + ' needs a jump of at least 2 spaces that fits on the line (at most ' + (span - step) + ')');
        if (!(trap > 0) || !on(trap) || trap === trip || trap > span) fail('dispatcher', name + ' has a `trap` that cannot be reached');
        if (NUM && !back && given < 0) fail('dispatcher', name + ' cannot start below 0');
        // pulling back: the station stands a little before the end of the line, so a train that runs past it can be seen
        var n = Math.round(span / step), w = Math.round(trip / step), t = Math.round(trap / step), home = back ? n - Math.max(0, Math.min(2, n - Math.max(w, t) - 1)) : 0;
        return { step: step, back: back, dir: back ? -1 : 1, given: given, trip: trip, trap: trap, w: w, t: t, n: n, home: home, base: given - home * step, mark: NUM ? step * 10 : 60, to: back ? given - trip : given + trip, show: NUM ? val : hm };
      },
      data: function (G) { return { k: G.r.home }; },
      say: function (G) { return G.r.back ? 'Pull the train back to where it has to start.' : 'Walk the station to where the train will stop.'; },
      ask: function (G) { var r = G.r, g = r.show(r.given); return NUM ? (r.back ? 'The train stops at ' + g + '. It ran ' + amt(r.trip) + '. Where did it start?' : 'The train starts at ' + g + ' and runs ' + amt(r.trip) + '. Where does it stop?')
        : r.back ? 'The party in ' + place(G) + ' starts at ' + g + '. The train runs ' + amt(r.trip) + '.' : 'To ' + place(G) + '! The train leaves at ' + g + ' and runs ' + amt(r.trip) + '.'; },
      action: 'All aboard!',
      win: function (G) { var r = G.r; return r.back ? amt(r.trip) + ' before ' + r.show(r.given) + ' is ' + r.show(r.to) + '.' : r.show(r.given) + ' and ' + amt(r.trip) + ' more is ' + r.show(r.to) + '.'; },
      why: function (G) { var r = G.r; return 'That is ' + amt(r.trap) + ' of rails. Count the rails, not the posts. Each one is ' + amt(r.step) + '.'; },
      how: function (G) { var r = G.r, h = hops(r); return ['The train is wound up for ' + amt(r.trip) + '.', { at: 1, say: 'Each rail is ' + amt(r.step) + '. Count as you walk!' }, { at: h.length, say: r.w + ' rails are ' + amt(r.trip) + '. All aboard!' }]; },
      lesson: function (G) {
        var r = G.r, h = hops(r), l = [], q; for (q = 1; q <= r.w; q++) l.push(NUM ? r.show(r.given + r.dir * q * r.step) : val(q * r.step)); var mid = h.length > 2 ? r.given + r.dir * h[1] * r.step : null;
        return ['The post at ' + r.show(r.given) + ' is not a step yet. Count the rails!', { at: 1, say: 'One rail ' + (r.back ? 'back ' : '') + 'is ' + amt(r.step) + '. ' + (l.length > 7 ? l.slice(0, 3).join(', ') + ' and so on.' : l.join(', ') + '.') }].concat(mid == null ? [] : [{ at: 2, say: r.show(mid) + '! A new ' + (NUM ? 'big sign' : 'hour') + '. Then comes ' + r.show(mid + r.dir * r.step) + '. Keep going!' }], [{ at: h.length, say: r.w + ' rails, so ' + amt(r.trip) + '. We are at ' + r.show(r.to) + '.' }]);
      },
      steps: function (G, slip) { var r = G.r; return (slip ? [r.t] : hops(r)).map(function (q) { return { slide: 'mover', value: r.home + r.dir * q }; }); },
      check: function (r, d) { return (d.k - r.home) * r.dir === r.w; }, trap: function (r, d) { return (d.k - r.home) * r.dir === r.t; },
      scene: function (X) { return scene(X, { NUM: NUM, tiny: tiny, val: val, amt: amt, unit: unit }); }
    });
  });

  var scene = function (X, U) {
    var r = X.r, st = X.stage, d = X.d, memo = X.memo, u = W0 / r.n, at = function (k) { return X0 + k * u; }, guest = GUESTS[(X.index + (X.solo ? 1 : 0)) % GUESTS.length], live = null, act = null, turns = 0, spin = 0, shiver = 0, petted = 0, walked = 0, ids = 0, fresh = -1; memo.cars = memo.cars || [];
    var Vb = K.view(X, 0, 25, 100, 80, 2, true), Vs = K.view(X, 0, 25, 100, 80, 3), Vt = K.view(X, 0, 25, 100, 80, 4), Vl = K.view(X, 0, 25, 100, 80, 5, true), help = function () { return X.teach >= 2 || X.help; }, told = function () { return X.teach >= 1 || X.help || X.won() || !!act; };
    var worth = function (k) { return r.base + k * r.step; }, laid = function () { return (d.k - r.home) * r.dir; };
    // the warm-up: wind the key of a big train, right there on the rug
    X.play({ html: '<div style="width:100%;height:100%"></div>', w: 60, h: 48, x: 50, y: 78, label: 'The key of the train', hand: [54, 66], onTap: function (n) { sound('chop'); turns = n; roll(X, 420, function (k) { spin = n - 1 + k; shiver = n >= 3 ? Math.sin(k * 40) * (1 - k) : 0; if (X.step() === 1) X.draw(); }); if (n === 2) fx.boom(st, 'star', 50, 56, { n: 6 }); } });

    // what the child holds: the station, or the train. A see-through handle on a track; the picture follows it while the finger moves
    var hx = r.back ? -8.5 : 0, line = st.track({ id: 'line', x: X0 + hx, y: RAIL, w: W0, min: 0, max: r.n, step: 1, format: function () { return ''; } }); line.el.style.display = 'none';
    var mover = st.marker({ id: 'mover', track: 'line', value: r.home, dy: r.back ? -8 : -12, size: 10, label: r.back ? 'The train. Pull it along the line.' : 'The station. Walk it along the line.' }); mover.set({ html: '<div class="lk-hot" style="cursor:grab"></div>', w: r.back ? 22 : 23, h: r.back ? 21 : 31 }); X.g(mover);
    var stop = function () { ids += 1; act = null; X.wave += 1; X.say(X.askFor()); };
    var move = function (k) { if (k === d.k) return; var on = Math.abs(k - r.home) > Math.abs(d.k - r.home); d.k = k; d.moved = true; walked += 1; fresh = on ? (r.back ? k : k - 1) : -1; if (act) stop(); sound(on ? 'chop' : 'tick'); };
    mover.el.addEventListener('pointermove', function () { if (st.locked || !mover.el.classList.contains('sk-held')) return; live = mover.x - hx; move(line.nearest(mover.x)); X.draw(); });
    mover.el.addEventListener('pointercancel', function () { live = null; mover.setValue(d.k); X.draw(); });
    st.on('change', function () { if (X.won() || !X.started()) return; if (live != null) { live = null; mover.setValue(d.k); } else if (mover.value !== d.k) move(mover.value); X.draw(); });
    // a cat is there to be petted
    var pet = X.g(st.sprite({ id: 'cat', html: '<div class="lk-hot"></div>', w: 24, h: 22, x: r.back ? 15 : 85, y: 50, z: 8, label: 'The cat', tap: function () { petted = 1; sound('toot'); fx.boom(st, 'star', r.back ? 16 : 84, 42, { n: 5, colors: ['#ff7aa2', '#ffb0c6', '#ffffff'] }); X.sk.after(1500, function () { petted = 0; if (!X.won()) X.draw(); }); X.draw(); } })); pet.el.style.cursor = 'pointer';

    // the train runs out its spring: w spaces, one puff a space. Then it stops, wherever that is
    var go = function (end) {
      var id = (ids += 1), from = r.back ? d.k : r.home, stand = r.back ? r.home : d.k, over = from + r.w - stand; act = { s: 0, from: from, stand: stand, over: over, puffs: 0, paw: 0, hike: 0, out: 0, wow: 0 }; sound('toot');
      roll(X, r.w * 250 + 200, function (k) { if (id !== ids) return false; var s = r.w * k, n = Math.floor(s + 1e-6); if (n > act.puffs) { act.puffs = n; sound('pop'); if (from + n > stand && !fx.calm) { fx.boom(st, 'dust', at(from + n) - 4, RAIL + 4, { n: 5 }); if (!act.wow) { act.wow = 1; sound('air'); } } } act.s = s; X.draw(); }, function () { if (id === ids) { act.done = true; end(over); X.draw(); } });
    };
    var ease = function (key, ms, then, wait) { var id = ids; X.sk.after(wait || 10, function () { if (id !== ids || !act) return; roll(X, ms, function (k) { if (id !== ids || !act) return false; act[key] = k; X.draw(); }, function () { if (id === ids && act && then) then(); }); }); };

    var clock = function (v) {
      if (!U.NUM) return D.rect(48.7, 23.6, 2.6, 4, '#8a5a34') + D.circ(50, 36.9, 9.7, 'rgba(60,30,10,.25)') + K.clock(v, 9.4, '#c9773a').replace('<svg ', '<svg x="40" y="26" width="20" height="20" ');
      return D.rect(38, 28.8, 24, 15, 'rgba(60,30,10,.25)', 2) + D.rect(38, 28, 24, 15, '#c9773a', 2) + D.rect(39.4, 29.4, 21.2, 12.2, '#24303f', 1.2) + K.txt(50, 33.2, U.unit ? 'at ' + (/s$/.test(U.unit) ? U.unit.slice(0, -1) : U.unit) : 'at', 3.2, '#a9c0d6') + K.txt(50, 40, U.val(r.step % 1 ? v : Math.round(v)), 6.4, '#ffe08a');
    };
    var track = function () {
      var s = '', i, a = Math.min(r.home, d.k), b = Math.max(r.home, d.k), v, big, x, know = help(), small = function (t) { return Math.min(3.8, u / (String(t).length * 0.62 + 0.3)); };
      var hit = function (i) { return act && i >= act.from && i < act.from + act.puffs ? U.val((i - act.from + 1) * r.step) : ''; };
      for (i = 0; i < r.n; i++) s += D.rect(at(i) + 0.5, RAIL + 0.6, u - 1, 6, 'rgba(255,255,255,.16)', 0.9, 'stroke="#ffffff" stroke-width=".3" stroke-dasharray=".8 .7" opacity=".8"');
      for (i = a; i < b; i++) { x = at(i); s += '<g' + (i === fresh ? ' class="k-pop"' : '') + '>' + D.rect(x + 0.15, RAIL + 0.9, u - 0.3, 6.2, '#9a6538', 0.7) + D.rect(x + 0.15, RAIL + 0.2, u - 0.3, 6.2, hit(i) ? '#fff0b8' : i % 2 ? '#f0c287' : '#e2a964', 0.7) + D.line(x + 0.5, RAIL + 1.3, x + u - 0.5, RAIL + 1.3, '#9a6538', 0.45) + D.line(x + 0.5, RAIL + 5.4, x + u - 0.5, RAIL + 5.4, '#9a6538', 0.45) + (hit(i) ? K.txt(f2(x + u / 2), RAIL + 4.7, hit(i), small(hit(i)), RED) : know ? K.txt(f2(x + u / 2), RAIL + 4.7, U.val(r.step), small(U.val(r.step)), INK) : D.circ(x + u / 2, RAIL + 3.3, 0.5, '#9a6538')) + '</g>'; }
      // the train ran on where nobody laid a rail: those spaces are counted too
      if (act) for (i = act.from; i < act.from + act.puffs; i++) if (i < a || i >= b) s += D.rect(at(i) + 0.4, RAIL + 0.5, u - 0.8, 6.2, '#ffe3dc', 0.9, 'stroke="' + RED + '" stroke-width=".5" stroke-dasharray="1 .7"') + K.txt(f2(at(i) + u / 2), RAIL + 4.7, hit(i), small(hit(i)), RED);
      // the posts, with their times: a yellow sign on every full hour (or every tenth space)
      for (i = 0; i <= r.n; i++) { v = worth(i); if (U.NUM && v < 0) continue; big = Math.abs(v % r.mark) < 1e-9; x = at(i); s += D.line(x, RAIL + 7, x, RAIL + (big ? 10.5 : 9.4), big ? '#b9862a' : '#ffffff', big ? 1 : 0.8); if (big) s += sign(x, RAIL + 13.4, r.show(v), true); else if (Math.abs(v % (U.NUM ? r.mark / 2 : 15)) < 1e-9) s += D.text(f2(x), RAIL + 14.3, r.show(v), 3.7, INK, 'middle', '#ffffff'); }
      return s;
    };
    // the row under the line: where the train starts, and (with help) how much is laid
    var under = function (from) {
      var s = '', n = Math.abs(laid()), x1 = at(Math.min(d.k, r.home)), x2 = at(Math.max(d.k, r.home)), y = RAIL + 21.2, y1 = r.back ? told() ? r.show(worth(d.k)) : '?' : r.show(r.given), w;
      if (help() && n && !X.won()) { w = (U.val(n * r.step) + ' ' + U.tiny).length * 2.1 + 3.6; var pw = Math.max(11.5, y1.length * 2.6 + 3.4) / 2, px = r.back ? Math.max((x1 + x2) / 2, x1 + pw + w / 2 + 0.6) : Math.max((x1 + x2) / 2, x1 + pw + w / 2 + 0.6); s += D.line(x1, y, x2, y, BLUE, 1.8) + D.line(x2, y - 1.9, x2, y + 1.9, BLUE, 1.1) + D.rect(px - w / 2, y - 3, w, 6, '#ffffff', 3, 'stroke="' + BLUE + '" stroke-width=".6"') + K.txt(f2(px), y + 1.4, U.val(n * r.step) + ' ' + U.tiny, 3.8, INK); }
      return s + D.poly([[from, RAIL + 15.6], [from - 1.5, y - 3], [from + 1.5, y - 3]], INK) + sign(from, y, y1, false);
    };
    return {
      draw: function () {
        var won = X.won(), nose, stand, i, s, m = 'happy';
        if (!X.started()) { Vb.set(clock(r.given) + cat(turns > 1 ? 'look' : 'nap', 50, false, r.back)); Vl.set(loco(72 + shiver * 1.4, 98, { s: 2.3, who: X.pick(), turn: spin * 0.5, mood: turns >= 3 ? 'wow' : 'happy' })); X.go(null); return; }
        X.go(X.demo ? null : [50, 114.6, 60, 12.5], 'All aboard!');
        nose = act ? act.from + act.s : r.back ? (live != null ? lim((live - X0) / u, 0, r.n) : d.k) : r.home; stand = act ? act.stand : r.back ? r.home : (live != null ? lim((live - X0) / u, 0, r.n) : d.k);
        var nx = at(nose) - (r.back && !act ? 5.5 * Math.max(0, 1 - Math.abs(nose - r.home)) : 0), sx = at(stand) + (r.back || act ? 0 : 5.5 * Math.max(0, 1 - Math.abs(stand - r.home))), miss = act && act.done && act.over !== 0, past = act && nose > stand + 0.05, end = won && X.index === X.total - 1, gone = act && act.out ? act.out * (128 + memo.cars.length * 12 - nx) : 0; nx += gone;
        Vb.set(clock(act ? worth(act.from) + act.s * r.step : told() ? worth(d.k) : r.given) + cat(petted || end && act && act.done ? 'yay' : d.moved || act ? 'look' : 'nap', act ? nx - 8 : r.back ? nx - 9 : sx, end && act && act.done, r.back));
        var know = r.back || told(), over = act && act.over > 0;
        Vs.set(house(sx, RAIL + 0.6, { walk: live != null ? walked + (live - X0) / u : 0, lean: live != null ? (r.back ? 0 : 5) : miss ? (over ? -6 : 0) : 0, look: act ? lim((nx - 8 - sx) / 20, -1, 1) : -0.9, hop: won && act && act.done ? Math.abs(Math.sin((act.party || 0) * PI * 4)) * 4 : past ? 2.5 : 0, mood: past ? 'wow' : miss ? 'sad' : live != null ? 'wow' : 'happy', who: won && act && act.got || act && act.hike ? null : guest[0], bounce: live != null ? Math.abs(Math.sin(walked * PI / 2 + (live - X0) / u * PI)) * 1.6 : 0 }) + sign(sx, 51.6, know ? r.show(worth(Math.round(stand))) : '?', true));
        Vt.set(track() + under(r.back ? at(act ? act.from : live != null ? lim((live - X0) / u, 0, r.n) : d.k) : at(r.home)));
        // steam that counts
        s = ''; if (act && act.puffs && !act.out) { var t = U.NUM ? r.show(worth(act.from + act.puffs)) : U.val(act.puffs * r.step) + ' ' + U.tiny, pw = Math.max(5, t.length * 1.25 + 1.4), px = Math.max(pw + 2, Math.min(nx - 12, sx - 8.4 - pw)), py = 57.4; s += D.circ(nx - 5, 67, 1.2, '#ffffff', 'opacity=".9"') + D.circ(nx - 7, 64.6, 1.7, '#ffffff', 'opacity=".95"') + D.oval(px, py, pw + 1.6, 4, '#ffffff') + D.circ(px - pw * 0.5, py - 2, 3.4, '#ffffff') + D.circ(px + pw * 0.4, py - 2.6, 3.8, '#ffffff') + D.circ(px + pw, py - 0.4, 2.8, '#ffffff') + D.circ(px - pw, py, 2.8, '#ffffff') + K.txt(f2(px), f2(py + 1), t, 5.2, act.done && act.over ? RED : INK); }
        var bump = past && !won && !fx.calm && !act.done ? Math.abs(Math.sin(nose * 9)) * 1.5 : 0, left = act ? Math.max(0, r.w - act.puffs) * r.step : r.trip;
        if (won && act && act.got) memo.cars.forEach(function (w, i) { s += wagon(nx - 18 - 11.8 * (memo.cars.length - i), RAIL + 5, i, w, nx / 6); });
        else memo.cars.forEach(function (w, i, l) { var x = nx - 18 - 11.8 * (l.length - i); if (x > -12) s += wagon(x, RAIL + 5, i, w, nx / 6); });
        if (over && act.done && !won) m = 'wow'; if (act && act.done && act.over < 0) m = 'sleep';
        s += loco(nx, RAIL + 5 - bump, { who: X.pick(), go: nx / 5, turn: act ? act.s * 0.7 : 0, mood: m, tilt: over && act.paw ? -13 * act.paw : 0 });
        if (!gone && !(act && act.done && won)) { var tx = lim(nx - 9, 9.5, 91), ty = 61.4 - bump; if (!act) s += D.line(nx - 8.4, RAIL - 12, tx, ty + 3, '#8a5a34', 0.4); s += act ? '' : D.rect(tx - 9, ty - 3.4, 18, 7.4, 'rgba(60,30,10,.28)', 1.6) + D.rect(tx - 9, ty - 4, 18, 7.4, '#fffdf4', 1.6, 'stroke="' + RED + '" stroke-width=".7"') + K.txt(f2(tx), f2(ty + 1.2), U.val(left) + ' ' + U.tiny, ((U.val(left) + ' ' + U.tiny).length > 7 ? 3.8 : 4.4), INK); }
        if (over && act.paw) s += r.back ? '<g transform="translate(100 0) scale(-1 1)">' + paw(112 - at(act.from + r.w), 66, act.paw) + '</g>' : paw(at(act.from + r.w) - 6, 66, act.paw);
        if (act && act.done && act.over < 0 && !won) { s += D.pic('💤', nx - 3, 60, 6); if (act.hike) { var h = -act.over * act.hike, gx = sx - 4 - h * u; s += D.pic(guest[0], gx, 75 - Math.abs(Math.sin(h * PI)) * 4, 7.4); } }
        // the first time: this way!
        if (!act && !d.moved) s += '<g class="k-glow">' + (r.back ? D.arrow(nx - 20, 74, nx - 31, 74, RED, 1.5) : D.arrow(sx + 11, 72, sx + 22, 72, RED, 1.5)) + '</g>';
        Vl.set(s);
      },
      point: function () { if (act || !(X.teach >= 2 || X.help || X.teach >= 1 && !d.moved) || laid() === r.w || live != null) return null; return r.back ? [at(d.k) - 9, 76] : [at(d.k) + 3, 74]; },
      miss: function () {
        go(function (over) {
          if (over > 0) { X.say(X.solo ? 'Boop! It ran on. Too few rails.' : 'Boop! It ran ' + U.amt(r.trip) + '. You laid ' + U.val(Math.max(0, laid()) * r.step) + '.'); fx.shake(st, 0.8); ease('paw', 260, function () { sound('no'); fx.boom(st, 'star', at(act.from + r.w) - 6, 64, { n: 8 }); }, 200); }
          else { X.say(X.solo ? 'It ran out. Too many rails. ' + guest[1] + ' has to walk!' : 'It ran only ' + U.amt(r.trip) + '. ' + guest[1] + ' has to walk ' + U.val(-over * r.step) + ' more!'); fx.boom(st, 'smoke', at(act.from + r.w) - 5, 66, { n: 8 }); ease('hike', Math.min(2600, -over * 420), null, 500); }
        });
        X.later(r.w * 250 + 5600, function () { ids += 1; act = null; X.say(X.askFor()); });
      },
      win: function () {
        var end = X.index === X.total - 1; X.say(end ? 'All aboard, everybody!' : 'All aboard!');
        go(function () {
          sound('ding'); fx.boom(st, 'confetti', at(act.stand), 60, { n: 34 }); fx.punch(st, at(act.stand), 70, 1.05); X.say(r.show(r.back ? r.given : r.to) + '! ' + (r.back ? U.NUM ? guest[1] + ' hops on!' : 'Just in time for the party.' : (U.NUM ? 'Right here! ' : 'Right on time. ') + guest[1] + ' hops on!'));
          ease('party', 900, function () { memo.cars.push(guest[0]); act.got = true; sound('pop'); X.draw(); ease('out', 2300 + memo.cars.length * 260, null, 350); X.sk.after(400, function () { sound('toot'); }); if (end) { X.say('The cat is the boss of the trains now.'); fx.finale(X); } }, 150);
        });
      }
    };
  };
})();
