/* Sidekick game shell: dayline. Plan the Day. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   One whole day is one long path over a hill: up from midnight to noon (AM), and down again from noon to midnight (PM). Every clock number is on it twice.
   The child picks a thing up and carries it along the path. The sky turns from stars to sunrise to blue to sunset, the clock on the house turns, and
   in the little house the kid does what kids do at that hour: sleeps, eats, goes to school, plays, takes a bath. The clock looks just the same for 7 AM and 7 PM.
   Hang the thing on the wrong half and it happens then: pancakes in the bath tub, soccer in bed. The thing that is right stays on the path, and at the end the whole day runs by.
     what ('Breakfast'), icon (an emoji), at ('7:00 AM', on the hour; '12:00 PM' is noon, '12:00 AM' is midnight)
     tell: false leaves AM or PM out of the question, so the child has to decide it (the default after round 1)
     trap ('7:00 PM'; default: the same clock time in the other half)
   Teaching fades: with teach 2 and 1 the house stands open while the thing is carried, later its front is closed until the child has decided. After a miss it is open again.
   Round keys: the ones above; ask, why, win, say, hint or hints, tag, teach.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), kids (six emoji: whose day it is), rounds (3 to 6).
   The last round is the solo one and may be { alt: [...] }. */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, str = K.str, sound = K.sound, INK = '#3a2352', AMC = '#ff9d2e', PMC = '#6c63e8';
  var clip = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var hourOf = function (t) { var m = /^(\d{1,2}):00 (AM|PM)$/.exec(str(t).trim()); if (!m || +m[1] < 1 || +m[1] > 12) return null; return (+m[1] % 12) + (m[2] === 'PM' ? 12 : 0); };
  var clock = function (h) { return ((h % 12) || 12) + ':00'; }, half = function (h) { return h % 24 < 12 ? 'AM' : 'PM'; }, both = function (h) { return clock(h) + ' ' + half(h); };
  var part = function (h) { return h === 0 ? 'the middle of the night' : h < 5 ? 'in the night' : h < 12 ? 'in the morning' : h === 12 ? 'the middle of the day' : h < 17 ? 'in the afternoon' : h < 21 ? 'in the evening' : 'at night'; };
  // the sky hour by hour, from the top down. In between it blends
  var SKY = [[0, '#0f1446', '#28317a', '#4a549c'], [4.6, '#141a52', '#333b86', '#5b5aa6'], [6, '#4a4a9a', '#d67d9c', '#ffb48a'], [7.5, '#7fc0f0', '#ffdcb0', '#fff0d0'], [10, '#4fb2f2', '#a4dcfa', '#e4f6ff'], [15, '#4fb2f2', '#a4dcfa', '#eaf8ff'], [17.3, '#6fa6e6', '#ffd49a', '#ffb67c'], [19, '#4d3f92', '#d2608c', '#ff9a68'], [20.4, '#232b70', '#54459a', '#8a5a9c'], [22, '#0f1446', '#28317a', '#4a549c'], [24, '#0f1446', '#28317a', '#4a549c']];
  var sky = function (h) { for (var i = 1; i < SKY.length; i++) if (h <= SKY[i][0]) { var a = SKY[i - 1], b = SKY[i], k = (h - a[0]) / (b[0] - a[0]); return [1, 2, 3].map(function (j) { return P.mix(a[j], b[j], k); }); } return SKY[0].slice(1); }, dark = function (h) { return h < 5 ? 1 : h < 7 ? (7 - h) / 2 : h < 18 ? 0 : h < 20.5 ? (h - 18) / 2.5 : 1; };
  // where an hour lies on the path over the hill, and which hour lies under the finger
  var spot = function (h) { var a = Math.PI * h / 24; return [50 - 43 * Math.cos(a), 98 - 61 * Math.sin(a)]; }, under = function (x, y) { var u = (50 - x) / 43, v = (98 - y) / 61; return v < 0.02 ? (x < 50 ? 0 : 23) : clip(Math.round(Math.atan2(v, u) / Math.PI * 24), 0, 23); };
  var STONE = function (h) { return h < 5 || h > 20 ? '#4d57a8' : h < 7 ? '#e0819c' : h < 10 ? '#ffb95e' : h < 15 ? '#ffd84f' : h < 18 ? '#ffb95e' : h < 20 ? '#ee7a72' : '#8a5fb4'; };
  // what an ordinary day looks like, hour by hour: the picture, what happens to a thing that lands there, what the kid says when tapped
  var DAY = ['sleep', 'sleep', 'sleep', 'sleep', 'sleep', 'sleep', 'alarm', 'food', 'bus', 'school', 'school', 'school', 'food', 'school', 'school', 'bus', 'play', 'play', 'food', 'bath', 'story', 'sleep', 'sleep', 'sleep'];
  var TELL = { sleep: 'Shhh! Everybody is asleep.', alarm: 'Yawn! Nobody is up yet.', bus: 'The bus is waiting!', school: 'That is in the middle of school!', play: 'We play outside then.', bath: 'That is bath time. Now it is soggy!', story: 'That is story time, in bed.' }, MEAL = { 7: 'That is breakfast time.', 12: 'That is lunch time.', 18: 'That is dinner time.' };
  var CHAT = { sleep: 'Zzz... five more minutes.', alarm: 'Who put a clock in here?', bus: 'I forgot my left shoe!', school: '1 plus 1 is... a window!', play: 'Watch me! Watch me! Did you watch me?', bath: 'I am a fish now. Blub.', story: 'One more page! Just one!', food: 'Mmm! Is there more?' };

  K.look('dayline', { world: 'none|none|0||bell|0', host: '🧒', fx: 'bell',
    face: function (m) { return D.circ(50, 54, 43, '#8fd0ff') + D.path('M7 58a43 43 0 0 0 86 0z', '#2b3479') + D.circ(50, 54, 43, 'none', 'stroke="#ffffff" stroke-width="4"') + P.sun(50, 44, 17) + (m === 'oh' ? P.face(50, 43, 3.6, 'wow') : P.face(50, 43, 3.6, 'happy')) + D.circ(26, 80, 1.6, '#fff') + D.circ(70, 84, 1.4, '#fff') + D.circ(50, 88, 1.2, '#fff') + D.circ(82, 70, 1.3, '#fff'); },
    art: function (p) { // a toy theater: a wooden beam and a cloth with scallops, so that the sky under it can be any color
      var o = p.top, w = P.grad(['#e0a45c', '#b8743a', '#8c5226']), c = P.grad(['#ff8a6a', '#e4574c']), c2 = P.grad(['#fff3d6', '#f6dba8']), s = w.def + c.def + c2.def + D.rect(0, 0, 100, p.T, '#28317a') + D.rect(0, 0, 100, o, '#3c6f8e'), i; for (i = 0; i < 40; i++) s += D.circ((i % 8) * 13 + (Math.floor(i / 8) % 2) * 6.5 + 2, Math.floor(i / 8) * 6 + 2, 0.7, '#ffffff', 'opacity=".18"');
      s += D.rect(0, o - 7, 100, 5, w.url) + D.rect(0, o - 7, 100, 0.9, '#ffd9a0', 0, 'opacity=".7"'); s += P.bunting(-2, o - 20, 104, 13) + D.line(24, o - 15, 24, o - 11, '#ffffff', 0.4) + P.moon(24, o - 10, 1.900) + D.line(52, o - 14, 52, o - 11.5, '#ffffff', 0.4) + D.circ(52, o - 10, 2, '#ffd23f') + D.line(80, o - 15, 80, o - 11, '#ffffff', 0.4) + D.poly([[80, o - 12], [80.8, o - 10.300], [82.500, o - 10.100], [81.200, o - 8.900], [81.600, o - 7.300], [80, o - 8.200], [78.400, o - 7.300], [78.800, o - 8.900], [77.500, o - 10.100], [79.200, o - 10.300]], '#fff3a6'); return s;
    } });

  // a handle the finger, the robot and the lesson's hand can all drag. rest() says where it waits, pull(x, y) is told where the finger holds it
  var handle = function (X, id, w, h, label, rest, pull) {
    var p = rest(), sp = X.g(X.stage.sprite({ id: id, html: '<div class="lk-hot"></div>', w: w, h: h, x: p[0], y: p[1], z: 12, drag: 'free', label: label })), last = null, from = null;
    var back = function () { p = rest(); sp.setHome(p[0], p[1]); sp.moveTo(p[0], p[1], { jump: true }); }, live = function () { return X.started() && !X.won() && !X.busy; };
    sp.el.addEventListener('pointerdown', function () { last = null; from = live() ? [sp.x, sp.y] : null; }); sp.el.addEventListener('pointermove', function () { if (!from || !live() || (sp.x === from[0] && sp.y === from[1])) return; X.held = true; last = [sp.x, sp.y]; pull(sp.x, sp.y); });
    ['pointerup', 'pointercancel'].forEach(function (t) { sp.el.addEventListener(t, function () { X.held = false; if (from && last) pull(last[0], last[1], true); else if (from && t === 'pointerup') X.stage._pick(null); from = last = null; back(); X.draw(); X.stage.changed(); }); });
    sp.rest = back; return sp;
  };
  var run = function (X, ms, step, done) { if (fx.calm) { step(1); if (done) done(); return; } var t0 = null, tick = function (t) { if (!X.stage.el.isConnected) return; if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / ms); step(k); if (k < 1) window.requestAnimationFrame(tick); else if (done) done(); }; window.requestAnimationFrame(tick); };

  // ------------------------------------------------------------ inside the house: 52 wide, from 68 to 97. e is the thing that was hung at this hour
  var X0 = 24, Y0 = 68, W = 52, FLOOR = 97, bed = function (c) { return D.rect(31, 78, 3, 18, '#8c5226', 1) + D.rect(31, 90, 41, 5, '#b8743a', 1) + D.rect(70, 84, 3, 12, '#8c5226', 1) + D.path('M34 90v-4q0 -2.600 3 -2.600h9q3 0 3 2.600v4z', '#ffffff') + D.path('M43 91q0 -7.500 7 -7.500h14q7 0 7 7v2.500h-28z', c) + D.path('M43 91q0 -7.500 7 -7.500', 'none', 'stroke="#ffffff" stroke-width="1.600"') + [[52, 87], [59, 89], [65, 86.5]].map(function (q) { return D.circ(q[0], q[1], 1.2, '#ffffff', 'opacity=".55"'); }).join(''); };
  var pane = function (x, h) { var c = sky(h), g = P.grad(c); return g.def + D.rect(x - 5.5, 70.6, 11, 10, '#ffffff', 1) + D.rect(x - 4.6, 71.5, 9.2, 8.2, g.url, 0.5) + (dark(h) > 0.6 ? D.circ(x + 1.8, 74, 1.5, '#fff1c1') + D.circ(x - 2.4, 73.4, 0.35, '#fff') + D.circ(x - 1.2, 76.8, 0.3, '#fff') : h < 9 || h > 16 ? D.circ(x + (h < 12 ? -2 : 2), 77.4, 1.8, '#ffd23f') : D.circ(x + 1.4, 74.4, 1.8, '#ffe27a')) + D.line(x, 71.5, x, 79.7, '#ffffff', 0.7) + D.line(x - 4.6, 75.6, x + 4.6, 75.6, '#ffffff', 0.7); };
  var ROOM = {
    sleep: function (h, k, e) { return D.rect(X0, Y0, W, 29, '#3a4088') + D.rect(X0, 93.5, W, 4, '#2c2f6b') + pane(62, h) + bed('#6fa8e8') + D.pic(k, 42, 81.5, 12.5, 'transform="rotate(-16 42 81.500)"') + (e ? D.pic(e, 47, 75.6, 11, 'class="k-bob"') : '') + '<g class="k-bob">' + D.text(50.5, 77 - (e ? 3 : 0), 'z', 4.4, '#ffffff', 'middle', '#3a4088') + D.text(54.5, 73.6 - (e ? 1 : 0), 'Z', 5.6, '#ffffff', 'middle', '#3a4088') + '</g>'; },
    alarm: function (h, k, e) { return D.rect(X0, Y0, W, 29, '#c98aa8') + D.rect(X0, 93.5, W, 4, '#8a5a86') + pane(62, h) + bed('#6fa8e8') + D.pic(k, 42, 80.5, 13) + '<g class="k-shake" style="animation-iteration-count:infinite">' + D.pic(e || '⏰', 53, 78, e ? 12 : 10) + '</g>'; },
    food: function (h, k, e) { var night = h > 15, w = P.grad(night ? ['#8a4f86', '#c9708a'] : ['#ffe3a8', '#ffd28a']); return w.def + D.rect(X0, Y0, W, 29, w.url) + pane(34, h) + (night ? D.line(50, Y0, 50, 70, '#fff3d6', 0.5) + D.poly([[46, 73], [54, 73], [52, 69.6], [48, 69.6]], '#ffd23f') + P.glow(50, 76, 14, '#ffe9a0', 0.5) : '') + D.pic(k, 47, 81, 15) + D.rect(29, 87.6, 42, 3, '#b8743a', 1) + D.rect(33, 90, 3, 7, '#8c5226') + D.rect(64, 90, 3, 7, '#8c5226') + D.oval(60, 87.4, 7, 1.4, '#ffffff') + D.pic('🥛', 36, 83.6, 7.5) + (e ? D.pic(e, 60, 81.6, 12, 'class="k-bob"') : D.oval(60, 87, 4.4, 0.7, '#dfe6f2')); },
    bus: function (h, k, e) { var c = sky(h), g = P.grad(c.slice(1)); return g.def + D.rect(X0, Y0, W, 29, g.url) + D.rect(X0, 90, W, 8, '#7a7f9c') + D.rect(X0, 89, W, 1.6, '#d9deee') + D.pic('🚌', 59, 82, 25) + D.pic('🚏', 29.5, 84, 12) + D.pic(k, 39.5, 85.5, 13) + D.pic('🎒', 45.5, 90, 6.5) + (e ? D.pic(e, 40, 75, 11, 'class="k-bob"') : ''); },
    school: function (h, k, e) { return D.rect(X0, Y0, W, 29, '#ffe9c4') + D.rect(29, 70, 27, 12, '#8c5226', 1) + D.rect(30, 71, 25, 10, '#2f7a5c', 0.6) + K.txt(42.500, 78, h < 12 ? '1 + 1 = ?' : 'A B C', 4.6, '#ffffff') + pane(66, h) + D.pic(k, 44, 85, 13.5) + D.rect(32, 89.4, 30, 2.4, '#d29a5c', 0.8) + D.rect(34, 91.6, 2, 6, '#a8683a') + D.rect(58, 91.6, 2, 6, '#a8683a') + (e ? D.pic(e, 56, 84, 11, 'class="k-bob"') : D.pic('✏️', 55, 86.5, 6)); },
    play: function (h, k, e) { var c = sky(h), g = P.grad(c.slice(0, 2)); return g.def + D.rect(X0, Y0, W, 29, g.url) + D.path('M' + X0 + ' 90q12 -5 26 -1t26 -2v12h-52z', '#7ccb63') + P.tree(30, 91, 0.75) + D.pic('🛝', 64, 83, 18) + D.pic(k, 45, 85, 14, 'class="k-bob" style="animation-duration:.6s"') + (e ? D.pic(e, 54.500, 91, 9.500, 'class="k-bob"') : ''); },
    bath: function (h, k, e) { var i, s = D.rect(X0, Y0, W, 29, '#9fdbe6'); for (i = 0; i < 7; i++) s += D.line(X0 + i * 8, Y0, X0 + i * 8, 97, '#ffffff', 0.4, 'opacity=".6"'); for (i = 0; i < 4; i++) s += D.line(X0, 70 + i * 7, 76, 70 + i * 7, '#ffffff', 0.4, 'opacity=".6"'); s += pane(66, h) + D.pic(k, 45, 81.500, 14) + (e ? D.pic(e, 58, 80.5, 11, 'class="k-bob"') : D.pic('🦆', 58, 82, 8, 'class="k-bob"')) + D.path('M31 85.600h38q-1 10 -8 10h-22q-7 0 -8 -10z', '#ffffff') + D.rect(29.5, 84.4, 41, 2.6, '#eaf6fb', 1.3); [[35, 84.4, 2.4], [39, 83.4, 1.8], [51.5, 84, 2.2], [64, 84, 2.6], [67, 83.4, 1.6]].forEach(function (q) { s += D.circ(q[0], q[1], q[2], '#ffffff') + D.circ(q[0] - 0.6, q[1] - 0.6, 0.4, '#bfe6fb'); }); return s; },
    story: function (h, k, e) { return D.rect(X0, Y0, W, 29, '#6a5aa6') + D.rect(X0, 93.5, W, 4, '#4a3f80') + pane(66, h) + P.glow(36, 74, 13, '#ffe9a0', 0.55) + bed('#e58aa8') + D.pic(k, 41, 81, 12) + D.pic(k, 53.5, 79, 16) + (e ? D.pic(e, 62, 86.5, 11, 'class="k-bob"') : D.pic('📖', 62, 87, 9)); }
  };
  // the house: a gable with a clock that looks the same for AM and PM, and either the open room or the closed front
  var house = function (h, k, e, open) {
    var hh = Math.min(23, Math.floor(h + 1e-6)), n = dark(h), wall = P.mix('#ffe9c8', '#8d86c4', n * 0.7), roof = P.mix('#e4574c', '#7a3a78', n * 0.7), s = '<clipPath id="dlC"><rect x="24" y="68" width="52" height="29.500" rx="1"/></clipPath>' + D.rect(21.5, 64, 57, 34, wall, 1) + D.poly([[17, 66.5], [50, 49.5], [83, 66.5]], roof, 'stroke="' + roof + '" stroke-width="1.600"') + D.poly([[25, 65.5], [50, 52.6], [75, 65.5]], P.light(wall, 0.2)), lit = (h > 5.5 && h < 8) || (h > 17 && h < 21), c = lit ? '#ffe27a' : n > 0.5 ? '#39407f' : '#b9e2f7';
    s += K.clock((hh % 12) * 60 + (h - Math.floor(h)) * 60, 100, '#8c5226').replace('<svg ', '<svg x="43.200" y="52.400" width="13.600" height="13.600" ');
    if (open) return s + '<g clip-path="url(#dlC)">' + ROOM[DAY[hh]](hh, k, e) + '</g>' + D.rect(24, 68, 52, 29.5, 'none', 1, 'stroke="#ffffff" stroke-width="1.100"'); s += [32, 68].map(function (x) { return D.rect(x - 6, 74, 12, 12, '#ffffff', 1) + D.rect(x - 5, 75, 10, 10, c, 0.6) + D.path('M' + (x - 5) + ' 75q4 5 0 10zM' + (x + 5) + ' 75q-4 5 0 10z', '#ff9db0') + D.rect(x - 6.6, 86, 13.2, 2.4, '#b8743a', 0.6) + P.flower(x - 3, 87, 0.5) + P.flower(x + 3, 87, 0.5, '#ffd23f'); }).join('') + D.rect(44, 77, 12, 21, '#6b4aa0', 5.5) + D.circ(53, 89, 0.9, '#ffd23f') + D.circ(50, 82.5, 2, c); return s;
  };

  S.shell.add('dayline', function (spec) {
    var tells = function (G) { return G.o.tell == null ? G.index === 0 && !G.solo : G.o.tell !== false; }, low = function (t) { t = t.replace(/^The /, ''); return t.charAt(0).toLowerCase() + t.slice(1); };
    return K.build('dayline', spec, {
      picks: ['🐻', '🐰', '🦊', '🐼', '🐸', '🐱'], pickKey: 'kids', pickLabel: 'It is my day', lines: ['Whose day is it?', 'Wake up! Tap 3 times.'], intro: 'Pick whose day it is. Then wake them up!', host: '🧒', hostLabel: 'The sun', emoji: '🌗', done: 'What a day! Good night.', last: 'Last one. You can do it!', askSize: 4.5, cheerAt: [50, 101], finale: 7200,
      read: function (o, name) {
        var bad = function (t) { K.fail('dayline', name + ' ' + t); }, h = hourOf(o.at), trap = o.trap == null ? (h == null ? null : (h + 12) % 24) : hourOf(o.trap); if (h == null) bad('needs `at` on the hour, like "7:00 AM"'); if (trap == null || trap === h) bad('needs a `trap` time that is not the answer'); if (!str(o.what) || !str(o.icon)) bad('needs `what` and `icon`');
        return { h: h, trap: trap, what: str(o.what), icon: str(o.icon) };
      },
      like: function (r) { return r.h === 12 ? 'noon' : r.h < 5 ? 'night' : 'day'; },
      data: function () { return { h: null }; }, say: 'Carry it to the right time.', action: 'Hang it here!',
      ask: function (G) { return tells(G) ? G.r.what + ' is at ' + both(G.r.h) + '. Carry\u00a0it\u00a0there!' : G.r.what + ' is at ' + clock(G.r.h) + '. AM\u00a0or\u00a0PM?'; },
      win: function (G) { return 'Yes! ' + G.r.what + ' is at ' + both(G.r.h) + ', ' + part(G.r.h) + '.'; }, why: function (G) { var r = G.r; return 'That is ' + both(r.trap) + ', ' + part(r.trap) + '. ' + r.what + ' is ' + part(r.h) + '.'; },
      how: function (G) { return ['Carry it along and watch the sky.', { at: 1, say: clock(G.r.h) + ' is there twice! Here? Or on the other side?' }]; },
      lesson: function (G) { var r = G.r, off = (r.h + 12) % 24; return [clock(r.h) + ' comes twice a day. Look at the ' + half(off) + ' one first.', { at: 1, say: 'This is ' + part(off) + '. No ' + low(r.what) + ' then!' }, { at: 2, say: both(r.h) + ' is ' + part(r.h) + '. That fits!' }]; },
      // a lesson looks at the same time on the other side first
      steps: function (G, slip) { var r = G.r, go = function (h) { return { drag: 'thing', toXY: spot(h) }; }; return G.demo ? [go((r.h + 12) % 24), go(r.h)] : [go(slip ? r.trap : r.h)]; },
      check: function (r, d) { return d.h === r.h; }, trap: function (r, d) { return d.h === r.trap; }, ready: function (r, d) { return d.h != null; },
      scene: scene
    });
  });

  function scene(X) {
    var r = X.r, d = X.d, st = X.stage, B = K.view(X, 0, 0, 100, 124, 1, true), R = K.view(X, 0, 24, 100, 100, 3), F = K.view(X, 0, 24, 100, 100, 6), vh = 0, on = false, hung = null, taps = 0, film = false, small = [];
    X.memo.day = X.memo.day || []; var old = X.memo.day.slice(), open = function () { return X.teach >= 1 || X.help || !!hung || X.won() || film; }, TRAY = [50, 111];
    var cloth = (function () { var c = P.grad(['#ff8a6a', '#e4574c']), c2 = P.grad(['#fff3d6', '#f6dba8']), s = '<g>' + c.def + c2.def + D.rect(0, 0, 100, 3.4, 'rgba(20,10,40,.3)'), i; for (i = 0; i < 9; i++) s += D.path('M' + (i * 11.2 - 0.4) + ' -2.400h11.200v5.200a5.600 4 0 0 1 -11.200 0z', i % 2 ? c2.url : c.url); return s + '</g>'; })();
    // the outside: sky, stars, the hill. It follows the hour
    var outside = function (h) {
      var c = sky(h), n = dark(h), g = P.grad(c), i, s = g.def + D.rect(0, 0, 100, 124, g.url), a = P.grad([P.mix('#a6e07a', '#3d5a86', n * 0.8), P.mix('#5cb35a', '#22315f', n * 0.8)]); if (n > 0.05) for (i = 0; i < 30; i++) s += D.circ((i * 37 + 9) % 100, 5 + (i * 23) % 74, 0.3 + (i % 4) * 0.16, '#ffffff', 'opacity="' + (n * (0.5 + (i % 3) * 0.22)).toFixed(2) + '"'); if (n < 0.95) s += '<g opacity="' + (1 - n).toFixed(2) + '">' + P.cloud(17, 62, 0.8) + P.cloud(84, 58, 0.9) + '</g>';
      if (X.step() < 2) { var k = X.step() ? X.pick() : null; return s + D.rect(0, 96, 100, 30, P.mix('#8c5226', '#3a2a5c', 0.4)) + D.rect(20, 48, 5, 48, '#8c5226', 2) + D.rect(20, 80, 62, 9, '#b8743a', 2) + D.rect(78, 62, 5, 34, '#8c5226', 2) + D.path('M26 80v-8q0 -5 6 -5h16q6 0 6 5v8z', '#ffffff') + (k ? D.pic(k, 41 + (taps % 2) * 2, 60 - taps * 2.5, 27, 'transform="rotate(' + (taps ? taps * 6 : -14) + ' 41 60)"') : D.text(41, 66, '?', 18, '#8d86c4', 'middle', '#ffffff')) + D.path('M46 82q0 -14 12 -14h12q9 0 9 12v2.500h-33z', '#6fa8e8') + '<g class="' + (taps ? 'k-shake' : 'k-bob') + '">' + D.pic('⏰', 88, 86, 15) + '</g>' + cloth + (taps < 2 ? '<g class="k-bob">' + D.text(60, 58, 'Z', 9, '#ffffff', 'middle', '#28317a') + D.text(68, 48, 'z', 7, '#ffffff', 'middle', '#28317a') + '</g>' : ''); }
      return s + a.def + D.path('M0 124V101Q50 84 100 101V124z', a.url) + P.grass(2, 121, 96, P.mix('#4a9c4a', '#1a274f', n * 0.8), 34) + cloth;
    };
    // the path over the hill with its 24 stones
    var path = function () {
      var s = '', i, q, d2 = '', a = spot(0); for (i = 0; i <= 48; i++) { q = spot(i / 2); d2 += (i ? 'L' : 'M') + q[0].toFixed(2) + ' ' + q[1].toFixed(2); } s += D.path(d2, 'none', 'stroke="#ffffff" stroke-width="8.800" opacity=".95"'); for (i = 0; i < 24; i++) { a = spot(i); q = spot(i + 1); s += D.line(a[0], a[1], q[0], q[1], STONE(i + 0.5), 6.4); }
      for (i = 0; i < 24; i++) { var here = d.h === i, two = !here && (X.teach >= 2 || X.help) && i % 12 === r.h % 12; q = spot(i); s += (two ? '<g class="k-glow">' + D.circ(q[0], q[1], 4.7, '#ffffff') + '</g>' : '') + D.circ(q[0], q[1], 3.15, here ? '#ffffff' : i < 5 || i > 19 ? '#2b3479' : '#fffaf0', two ? 'stroke="' + (i < 12 ? AMC : PMC) + '" stroke-width="1"' : '') + K.txt(q[0], q[1] + 1.5, i % 12 || 12, 4.1, here || (i >= 5 && i <= 19) ? INK : '#ffffff'); }
      // which side is which
      var now = film ? Math.floor(vh) : d.h, am = now != null && now < 12, pm = now != null && now >= 12, sign = function (x, t, sub, c, hot) { var g = P.grad([P.light(c, 0.22), c]); return g.def + D.rect(x - 11, 27.6, 22, 13.4, 'rgba(20,15,50,.25)', 3) + D.rect(x - 11, 26.8, 22, 13.4, hot === false ? P.mix(c, '#8b8fb0', 0.55) : g.url, 3, 'stroke="#ffffff" stroke-width="' + (hot ? 1.5 : 0.7) + '"') + K.txt(x, 34.4, t, 7.6, '#ffffff') + K.txt(x, 38.4, sub, 2.9, '#ffffff'); };
      s += sign(13, 'AM', 'before noon', AMC, now == null ? null : am) + sign(87, 'PM', 'after noon', PMC, now == null ? null : pm) + P.plank(50, 30.4, 12, 4.6, 'noon', 3.4) + P.plank(13.5, 106.6, 19, 5, 'midnight', 3.5) + P.plank(86.5, 106.6, 19, 5, 'midnight', 3.5) + P.moon(4.4, 105, 1.9) + P.moon(95.6, 105, 1.9);
      return s;
    };
    // where a thing hangs beside its stone, clear of the signs and the house
    var beside = function (h) { var q = spot(h), m = h > 12 ? 1 : -1, k = Math.abs(h - 12); return k < 1 ? [60.8, 30.8] : k < 2 ? [q[0] + 4.6 * m, 30.6] : k < 4 ? [q[0] + 5 * m, q[1] - 6.5] : k < 8 ? [q[0] + 8.5 * m, q[1] + 1.5] : [q[0] - 8.5 * m, q[1]]; };
    var front = function (h) {
      var s = '', q, w = 25; old.forEach(function (o) { if (film && o[1] > h) return; q = beside(o[1]); s += D.circ(q[0], q[1], 4.6, '#ffffff', 'opacity=".9"') + D.pic(o[0], q[0], q[1] - 0.4, 7.6, film ? 'class="k-bob"' : ''); });
      if (d.h != null || film) { var t = film ? both(Math.floor(h) % 24) : both(d.h), am = film ? h % 24 < 12 : d.h < 12; w = 4.5 + t.length * 3; s += D.rect(50 - w / 2, 41.2, w, 7.4, am ? AMC : PMC, 3.7, 'stroke="#ffffff" stroke-width="1"') + K.txt(50, 46.6, t, 4.9, '#ffffff'); }
      if (film) { q = spot(h); return s + P.glow(q[0], q[1], 8, '#fff3a6', 0.9) + D.pic(X.pick(), q[0], q[1] - 1, 11, 'class="k-bob" style="animation-duration:.4s"'); }
      if (d.h == null) return s + D.oval(TRAY[0], TRAY[1] + 7, 12, 2, 'rgba(20,15,50,.35)') + P.glow(TRAY[0], TRAY[1], 14, '#fff6c9', 0.75) + '<g class="k-bob">' + D.pic(r.icon, TRAY[0], TRAY[1], 17) + '</g>'; if (hung && !X.won()) return s; q = spot(d.h); return s + (X.won() ? '' : D.circ(q[0], q[1] - 3, 7.6, '#ffffff', 'opacity=".55"')) + (X.won() ? '' : D.pic(r.icon, q[0], q[1] - 3.4, 13));
    };
    var all = function (h) { vh = h; B.set(outside(h)); R.set(path() + house(h, X.pick(), film ? (old.filter(function (o) { return o[1] === Math.floor(h); })[0] || [])[0] : hung, open())); F.set(front(h)); };
    var slide = function () { var goal = function () { return d.h == null ? 0 : d.h; }; if (fx.calm || film) { all(film ? vh : goal()); return; } if (on) return; on = true; var tick = function () { if (!st.el.isConnected) return; if (film) { on = false; return; } var dv = goal() - vh; if (Math.abs(dv) < 0.06) { on = false; all(goal()); return; } all(vh + dv * 0.3); window.requestAnimationFrame(tick); }; window.requestAnimationFrame(tick); };
    var set = function (h) { if (h === d.h) return; X.wave += 1; hung = null; d.h = h; d.moved = true; sound(h === 12 || h === 0 ? 'ding' : 'tick'); X.say(X.askFor()); X.draw(); st.changed(); };
    var grip = handle(X, 'thing', 17, 17, r.what + '. Carry it along the day', function () { if (d.h == null) return TRAY; var q = spot(d.h); return [clip(q[0], 9, 91), q[1] - 1]; }, function (x, y) { if (d.h == null && y > 101 && Math.abs(x - 50) < 26) return; set(under(x, y)); });
    var by = function (k) { return function () { var h = d.h == null ? (k > 0 ? 0 : 23) : d.h + k; if (h < 0 || h > 23) { sound('no'); return; } hung = null; d.h = h; d.moved = true; sound('pop'); }; };
    small = [X.key('earlier', '◀', 9, 12, false, 'One hour earlier', by(-1), 4.4, 117, 9.600), X.key('later', '▶', 91, 12, false, 'One hour later', by(1), 4.4, 117, 9.600)];
    var chat = 0; K.hot(X, 'kid', 46, 83, 17, 16, 'The one whose day it is', function () { if (!open()) { sound('ding'); X.say('Knock knock! Nobody opens. Look at the sky.'); return; } chat += 1; sound('toot'); fx.boom(st, 'star', 46, 78, { n: 7, size: 0.7 }); X.say(CHAT[DAY[d.h == null ? 0 : d.h]]); });
    X.play({ html: '<div style="width:100%;height:100%"></div>', w: 66, h: 48, x: 50, y: 66, label: 'The sleepyhead in bed', hand: [56, 76], onTap: function (n) { taps = n; fx.note(st, 88, 72, 'Ring!', '#ffd23f'); sound(n === 3 ? 'yes' : 'ding'); fx.shake(st, 0.5); B.set(outside(n * 2.4)); } });
    var fits = function () { var h = d.h, t = DAY[h]; return r.what + ' at ' + both(h) + '? ' + (t === 'food' ? MEAL[h] : TELL[t]); };
    // the last thing hangs: now the whole day runs by, from midnight to midnight
    var reel = function () { film = true; old = X.memo.day.slice(); X.say('One whole day in five seconds!'); var last = -1; run(X, 5000, function (k) { var h = Math.min(23.99, k * 24); if (Math.floor(h) !== last) { last = Math.floor(h); sound(old.some(function (o) { return o[1] === last; }) ? 'ding' : 'tick'); old.forEach(function (o) { if (o[1] === last) { var q = beside(o[1]); fx.boom(st, 'star', q[0], q[1], { n: 10 }); } }); } all(h); }, function () { all(23.99); if (!X.demo) fx.finale(X, ['#ffd23f', '#ff8a5c', '#8fd0ff', '#b388eb']); }); };
    return {
      picked: function () { B.set(outside(0)); }, begin: function () { all(0); },
      draw: function () {
        if (X.step() < 2) { B.set(outside(taps * 2.4)); return; } small.forEach(function (sp) { if (d.h == null || X.won()) sp.hide(); else sp.show(); }); if (!X.held) grip.rest(); slide(); X.go(!X.demo && (d.h != null || X.won()) ? [50, 113.5, 54, 11.5] : null, 'Hang it here!');
      },
      point: function () { if (hung || !(X.teach >= 2 || X.help || (X.teach === 1 && d.h == null))) return null; if (d.h == null) return [54, 115]; return null; },
      miss: function () { var q = spot(d.h); hung = r.icon; fx.fly(st, r.icon, [q[0], q[1] - 3], [58, 82], { size: 12, high: 14, ms: 600, spin: 360, then: function () { fx.boom(st, DAY[d.h] === 'bath' ? 'splash' : 'dust', 58, 84, { n: 18 }); fx.shake(st, 0.6); } }); X.say(fits()); X.later(5600, function () { hung = null; X.say(X.askFor()); }); },
      win: function () {
        var q = spot(d.h), e = beside(d.h); hung = r.icon; if (!X.demo) X.memo.day = X.memo.day.filter(function (o) { return o[1] !== r.h; }).concat([[r.icon, r.h]]); fx.fly(st, r.icon, [q[0], q[1] - 3], [58, 82], { size: 12, high: 10, ms: 520, then: function () { fx.boom(st, 'star', 58, 80, { n: 16 }); fx.boom(st, 'confetti', 50, 84, { n: 26 }); } });
        fx.fly(st, r.icon, [q[0], q[1] - 3], e, { size: 8, high: 4, ms: 700, then: function () { old = X.demo ? old.concat([[r.icon, r.h]]) : X.memo.day.slice(); if (!film) F.set(front(vh)); } }); X.say(both(r.h) + '. Just the right time!'); if (X.index === X.total - 1 && !X.demo) X.sk.after(1900, reel);
      }
    };
  }
})();
