/* Sidekick game shell: clocktower. Clock Tower, for telling time in steps of five minutes. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   The great clock in the middle of town has stopped, and the whole town hangs on it: whatever the clock says, the town does. The child takes hold of the
   big iron hands and turns them. The sun races up, the night falls, the dog, the cat and the hen run up and down the street, as fast as the finger goes.
   Sixty little lamps sit around the face, one for every minute. They light up behind the long hand, five from one number to the next.
   A fat pigeon sits on the 12 and will not move. So the long hand always goes round from the top, and the minutes are always counted from there.
     time: '3:10', start: '3:00'    the short hand is right already: only the long hand turns.              trap: '3:50' (the long hand on the 10)
     time: '7:05'                   (start '12:00') first the short hand, and when it stands, the long one.  trap: '7:25' (the long hand on the 5)
     read: true, time: '9:20'       the clock is right. Roll the numbers of the shop sign until it says the same. The lamps check it.   trap: '9:04'
     fine: true                     times that are not on a five: the long hand stops at every minute.
   A right time rings the bells and a shop wakes up. Too late: the bread is burnt. Too early: the baker is still in pajamas.
   Nothing but the sign of a `read` round ever writes the time of the clock in numbers.
   Teaching fades: round 1 has a tag with 5, 10, 15 ... at every number, round 2 shows each tag as the hand gets there, later none until a miss.
   Round keys: time, trap, start, read, fine (`options` of older games are not needed any more); teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), hats (six emoji), rounds (3 to 6). The last round may be { alt: [...] }. */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, str = K.str, hm = K.hm, toMin = K.toMin, TAU = Math.PI * 2;
  var CX = 50, CY = 64.4, R = 26.2, RIM = 29.4, NUM = 21.2, RED = '#d8412f', BLUE = '#1f6fbf', INK = '#3b2432', IRON = '#46506e', GOLD = '#f2b33d', WALK = 110.6;
  var pol = function (r, a) { return [CX + Math.sin(a) * r, CY - Math.cos(a) * r]; }, n2 = function (v) { return v.toFixed(2); }, clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, soft = function (v) { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  // the shops: [name, picture, wall, awning, keeper, too late, what is seen then]
  var SHOPS = [
    ['bakery', '🥐', '#ffe2b8', '#e4572e', '🧑‍🍳', 'The bread is burnt!', '🍞'], ['flower shop', '🌻', '#e2f2c4', '#3f9d5a', '🧑‍🌾', 'The flowers are thirsty!', '🥀'], ['art shop', '🎨', '#ead8fb', '#8a4fc4', '🧑‍🎨', 'All the paint is dry!', '🖌'],
    ['repair shop', '🔧', '#cfe6f7', '#2f7fc0', '🧑‍🔧', 'The robot fixed itself!', '🤖'], ['book shop', '📚', '#fbd9d3', '#b5443c', '🧑‍🏫', 'The story is over!', '😢'], ['ice cream shop', '🍦', '#ffe0ee', '#e0578f', '🧑‍🚀', 'The ice cream melted!', '💧']
  ];
  var folk = function (i) { return SHOPS[i % SHOPS.length]; };

  // ------------------------------------------------------------ painted things
  // Paul the pigeon. mood: idle, coo (somebody pushes him), fly
  var paul = function (x, y, s, hat, mood) {
    var b = P.grad(['#c9d4ea', '#8f9fc6', '#6c7baa'], 'ball'), up = mood !== 'idle'; return P.at(x, y, s, b.def + D.path('M-4 -3q-7 0 -9.500 3.400 5 1.600 9.500 -.4z', '#6c7baa') + D.oval(0, -4.200, 6.600, 5.200, b.url) + D.oval(1.600, -2.800, 3.800, 3.200, '#dfe6f5', 'opacity=".8"')
      + D.path(up ? 'M-1.500 -5q-5 -9 -10 -8.500 1 7 7.500 10.500z' : 'M-3.600 -6.400q5.600 -.6 5.200 5 -5 1.600 -8.200 -1.600z', '#7484b4') + (up ? D.path('M2 -5q4 -9 9 -9 0 7 -6 11z', '#8494c2') : '')
      + D.path('M1.200 -8q1.500 -5.500 5 -5.200 3.800 .4 3.400 4 -.4 3.400 -3.800 4.200z', '#4fa58f') + D.oval(6, -10.400, 3.700, 3.500, b.url) + D.path(up ? 'M8.600 -11.200l4.400 -1.400 -2.600 2.200 2.200 1.600 -4.200 -.4z' : 'M9 -11l4 1 -4 1.300z', '#f79a3e') + D.circ(6.600, -11.200, 1.500, '#ffffff') + D.circ(up ? 7 : 6.900, up ? -11.600 : -11, up ? 0.6 : 0.75, '#2a1b3d') + (up ? '' : D.path('M5.100 -12.200q1.500 -1 3 .1', 'none', 'stroke="#5a6896" stroke-width=".9"'))
      + D.path('M-1.500 .6v2M1.700 .6v2M-2.700 2.700h2.400M.5 2.700h2.400', 'none', 'stroke="#f0762b" stroke-width=".8"') + (hat ? D.pic(hat, 5.600, -15.600, 6.400) : ''));
  };
  var bell = function (x, y, s) { var g = P.grad(['#ffe9a0', GOLD, '#b0741c']); return P.at(x, y, s, g.def + D.circ(0, 5.800, 1.100, '#8a5a1c') + D.path('M-4.600 4.800q1.200 -1.200 1.200 -4.600 0 -4.200 3.400 -4.200t3.400 4.200q0 3.400 1.200 4.600z', g.url, 'stroke="#8a5a1c" stroke-width=".35"') + D.rect(-0.900, -5.400, 1.800, 1.800, '#8a5a1c', 0.6)); };
  // one shop, 17 wide, standing on (x, y). o: open, ev ('late' or 'early'), i, hat
  var shop = function (i, x, y, s, o) {
    var q = folk(i), w = P.grad([P.light(q[2], 0.25), q[2], P.dark(q[2], 0.1)]), k, a = '', lit = o.open || o.ev; for (k = 0; k < 6; k++) a += D.path('M' + n2(-8.800 + k * 2.933) + ' -11.200l' + (k < 3 ? -0.3 : 0.3) + ' 3a1.480 1 0 0 0 2.960 0l' + (k < 2 ? -0.3 : 0.3) + ' -3z', k % 2 ? '#ffffff' : q[3]);
    var g = P.at(x, y, s, w.def + D.oval(0, 0.200, 9.600, 1, 'rgba(30,15,40,.28)') + D.rect(-8, -13, 16, 13, w.url, 0.6) + D.path('M-9 -12.400h18l-1.600 -3.400h-14.800z', P.dark(q[3], 0.15)) + D.rect(-6.800, -7.400, 8.400, 5.400, lit ? '#fff2b8' : '#5b5f86', 0.6, 'stroke="#ffffff" stroke-width=".5"') + D.rect(3.200, -7.600, 4, 7.600, lit ? '#6b3f2a' : P.dark(q[3], 0.35), 0.6) + (lit ? D.rect(3.200, -7.600, 4, 7.600, '#fff2b8', 0.6, 'opacity=".75"') : D.circ(6.300, -3.800, 0.4, '#ffe08a'))
      + (o.ev === 'late' ? D.pic(q[6], -4.200, -4.600, 5.200, i % 6 === 0 ? 'style="filter:brightness(.28)"' : '') + D.pic(q[4], 0.100, -4.500, 5) : o.ev === 'early' ? D.pic(q[4], -2.600, -4.500, 5.200) + D.path('M-5 -6.200q1.500 -3.600 5.600 -2.300l1.600 1.700 -2.500 .4z', '#6f8fe0') + D.circ(2, -6.600, 0.7, '#ffffff') + D.rect(-5.200, -6.600, 5.200, 1, '#ffffff', 0.5) : o.open ? D.pic(q[4], -4.200, -4.600, 5) + D.pic(q[1], 0, -4.300, 4.400) : [0, 1, 2, 3].map(function (n) { return D.line(-6.400, -6.300 + n * 1.200, 1.200, -6.300 + n * 1.200, '#8a8fb5', 0.35); }).join(''))
      + a + D.circ(0, -15, 3.200, '#fffaf0', 'stroke="' + q[3] + '" stroke-width=".6"') + D.pic(q[1], 0, -15, 4.600) + (lit ? '' : '<g class="k-bob">' + D.pic('💤', 6.200, -17.400, 5) + '</g>'));
    if (o.ev === 'late' && i % 6 === 0) g += '<g class="k-bob">' + [[-9, -20, 3], [-5, -25, 4], [-10, -30, 5]].map(function (c) { return D.circ(x + c[0] * s / 2, y + c[1] * s / 2 - 8, c[2] * s / 3, '#4a4454', 'opacity=".5"'); }).join('') + '</g>';
    return g;
  };
  // the tower with its two bell turrets. It never changes
  var tower = function () {
    var w = P.grad(['#f4dfbd', '#e3c396', '#cda56f'], 'flat'), t = P.grad(['#5f7bb5', '#3d5388']), s = w.def + t.def, i, j, c = ['#d9b684', '#efd4a8', '#cfa870'];
    [14.500, 85.500].forEach(function (x, k) { s += D.rect(x - 8, 40, 16, 74, w.url) + D.path('M' + (x - 10) + ' 27.500L' + x + ' 14l10 13.500z', t.url) + D.rect(x - 9.500, 27, 19, 2, '#fff1d6', 0.8) + D.rect(x - 7, 29, 14, 13, '#4a3355') + D.rect(x - 8.500, 29, 2.200, 13, w.url) + D.rect(x + 6.300, 29, 2.200, 13, w.url) + D.rect(x - 9.500, 41.500, 19, 2.400, '#fff1d6', 0.8) + D.rect(x - 2.500, 56, 5, 8, '#4a3355', 2.500) + D.rect(x - 2.500, 74, 5, 8, '#4a3355', 2.500) + D.line(x, 56, x, 64, '#fff1d6', 0.5) + D.line(x, 74, x, 82, '#fff1d6', 0.5); });
    s += D.rect(19, 31, 62, 84, w.url, 1.500) + D.rect(17, 28.500, 66, 3.600, '#fff1d6', 1.200); for (i = 0; i < 26; i++) { j = (i * 37 + 11) % 100; s += D.rect(20 + j * 0.560, 34 + (i * 53 + 7) % 64, 4.600, 2, c[i % 3], 0.5, 'opacity=".55"'); }
    // the iron frame, the sockets of the lamps and the face
    var f = P.grad(['#fffdf4', '#fdeecb'], 'ball'), r = P.grad(['#6d7899', IRON, '#2c3450']); s += f.def + r.def + D.circ(CX, CY + 1.600, 33.200, 'rgba(50,20,30,.28)') + D.circ(CX, CY, 32.600, r.url) + D.circ(CX, CY, 32.600, 'none', 'stroke="' + GOLD + '" stroke-width=".9"') + D.circ(CX, CY, R + 0.500, GOLD) + D.circ(CX, CY, R - 0.300, f.url);
    for (i = 0; i < 60; i++) { var p = pol(RIM, i / 60 * TAU), a = pol(R - 1, i / 60 * TAU), b = pol(R - (i % 5 ? 2 : 2.600), i / 60 * TAU); s += D.circ(p[0], p[1], i % 5 ? 0.950 : 1.600, '#20263c') + D.line(a[0], a[1], b[0], b[1], '#8a5a34', i % 5 ? 0.350 : 0.900); }
    for (i = 1; i <= 12; i++) { p = pol(NUM, i / 12 * TAU); s += K.txt(n2(p[0]), n2(p[1] + 2.200), i, 6.200, INK); }
    // the brass peg Paul sits over: the long hand cannot get past it
    return s + D.path('M46.500 ' + n2(CY - R + 1) + 'l1.500 0 -.3 5 -1 0z', GOLD, 'stroke="#8a5a1c" stroke-width=".3"');
  };
  // a hand of the clock, pointing up from 0, 0. The word is written on it
  var iron = function (long) { var c = long ? BLUE : RED, g = P.grad([P.dark(c, 0.15), P.light(c, 0.25), P.dark(c, 0.1)], 'flat'); return g.def + D.path(long ? 'M-2.500 4.400L-2.600 -12.400h-2.200L0 -18.600l4.800 6.200h-2.200L2.500 4.400z' : 'M-3 3.800L-3.200 -6.200h-2.300L0 -12.400l5.500 6.200h-2.300L3 3.800z', g.url, 'stroke="#ffffff" stroke-width=".8"') + '<g data-l="' + (long ? 'w1' : 'w0') + '">' + K.txt(long ? 8.200 : 5.400, 1.050, long ? 'minutes' : 'hour', long ? 3.100 : 3, '#ffffff') + '</g>'; };

  // a tone for every number on the way round, a tock for every minute, a deep bell for the end. Off when the sound button is off
  var ac = null, tone = function (list) {
    try {
      if (document.querySelector('.lk-mute path[d^="M16 9.5"]')) return; var C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = ac || new C(); if (ac.state === 'suspended') ac.resume(); var t0 = ac.currentTime + 0.01;
      list.forEach(function (n) { var o = ac.createOscillator(), g = ac.createGain(), t = t0 + n[1]; o.type = n[4] || 'sine'; o.frequency.setValueAtTime(n[0] * (n[5] || 1), t); o.frequency.exponentialRampToValueAtTime(n[0], t + 0.05); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(n[3], t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + n[2]); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + n[2] + 0.03); });
    } catch (e) { /* no sound on this device */ }
  };
  var tock = function () { tone([[1250, 0, 0.03, 0.07, 'triangle']]); }, five = function (k) { var h = 330 * Math.pow(2, [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19][k % 12] / 12); tone([[h, 0, 0.26, 0.2], [h * 2, 0, 0.1, 0.05]]); }, coo = function () { tone([[430, 0, 0.16, 0.16, 'sine', 1.25], [360, 0.17, 0.3, 0.17, 'sine', 1.2]]); };
  var dong = function (n) { var l = [], i; for (i = 0; i < n; i++) l.push([196, i * 0.55, 1.3, 0.24], [392.500, i * 0.55, 0.8, 0.09], [523, i * 0.55, 0.5, 0.06], [1046, i * 0.55, 0.2, 0.03]); tone(l); };

  K.look('clocktower', { world: 'none|none|0||bell|5', host: '🐦', fx: 'bell',
    face: function (m) { return '<g transform="translate(40 82) scale(5)">' + paul(0, 0, 1, '🎩', m === 'idle' ? 'idle' : 'coo') + '</g>'; },
    // one sky for every hour of the day. The scene moves the sun and the moon and lets the night in
    art: function (p) {
      var T = p.T, o = p.top, d = P.grad(['#4faeea', '#a9e0f7', '#e9f7ee']), w = P.grad(['#7a5fb5', '#f0898a', '#ffd391']), n = P.grad(['#0f1440', '#2b2f70', '#5a5a9c']), h = P.grad(['#a7d67c', '#5fa85a']), h2 = P.grad(['#7fc06a', '#3f8a52']), s = d.def + w.def + n.def + h.def + h2.def, i, x, r = '<rect width="100" height="' + T + '" fill="', y = o + 74;
      s += r + d.url + '"/><g data-l="warm" opacity="0">' + r + w.url + '"/></g><g data-l="night" opacity="0">' + r + n.url + '"/>'; for (i = 0; i < 46; i++) s += D.circ(p.rnd() * 100, p.rnd() * (o + 62), 0.200 + p.rnd() * 0.450, '#ffffff', 'opacity="' + (0.5 + p.rnd() * 0.5).toFixed(2) + '"');
      s += '</g><g data-l="moon" transform="translate(0 200)">' + P.moon(0, 0, 5) + '</g><g data-l="sun" transform="translate(12 ' + (o + 18) + ')">' + P.sun(0, 0, 5) + '</g><g opacity=".92">' + P.cloud(14, o + 6, 0.9) + P.cloud(88, o - 6, 1) + P.cloud(48, o - 8, 0.8) + '</g>';
      s += D.path('M0 ' + y + 'q20 -16 44 -4t56 -8V' + T + 'H0Z', h.url); [[4, '#ffe3b8', '#c85a3a'], [96, '#fbd9d3', '#5f7bb5']].forEach(function (q) { s += P.house(q[0], y + 4, 1.100, q[1], q[2], true); }); s += D.path('M0 ' + (y + 12) + 'q26 -10 50 -3t50 -3V' + T + 'H0Z', h2.url) + P.tree(3, y + 22, 1.100) + P.tree(97, y + 21, 1.150);
      // the street
      x = P.grad(['#d9c4a8', '#b79a7c']); s += x.def + D.rect(0, o + 107, 100, T, x.url) + D.rect(0, o + 107, 100, 1, '#f1e2c8'); for (i = 0; i < 44; i++) s += D.oval(p.rnd() * 100, o + 110.500 + p.rnd() * (T - o - 112), 1.800, 0.700, i % 2 ? '#c9ad8c' : '#e3cfb3', 'opacity=".8"');
      return s + '<g data-l="dark" opacity="0"><rect width="100" height="' + T + '" fill="#141848" opacity=".3"/></g>';
    } });

  S.shell.add('clocktower', function (spec) {
    // what a round is, from its keys
    var shape = function (o, name) {
      var t = toMin(o.time), tr = toMin(o.trap), st = o.read ? -1 : toMin(o.start == null ? '12:00' : o.start);
      if (t == null || tr == null || st == null || t === tr || t === st || tr === st) fail('clocktower', name + ' needs `time`, `trap` and `start` as three different times like "3:10"');
      if (!o.fine && (t % 5 || (!o.read && (tr % 5 || st % 5)))) fail('clocktower', name + ' has a time that is not on a five: add `fine: true`');
      var h = Math.floor(t / 60);
      return { kind: 'time', read: !!o.read, fine: !!o.fine, ans: t, trap: tr, start: st, h: h, m: t % 60, both: !o.read && (Math.floor(st / 60) !== h || Math.floor(tr / 60) !== h), noon: h >= 1 && h <= 6 ? 720 : h === 0 ? 720 : 0 };
    };
    // the example that opens the game is as small as round 1: one hand. And a lesson about reading reads
    var ready = function (G) {
      if (!G.demo || G.tuned) return G.r; G.tuned = true; var r = G.r, w = spec.rounds[G.index] || {}, o;
      if (w.read && !r.read) { o = spec.rounds.filter(function (q) { var m = toMin(q.time) % 60; return !q.read && q !== w && m >= 10 && m <= 30; })[0]; if (!o) o = G.o; Object.assign(r, shape({ read: true, time: o.time, trap: hm(toMin(o.time) - toMin(o.time) % 60 + (toMin(o.time) % 60 / 5 | 0)) }, 'a lesson')); }
      else if (!w.read && r.read) Object.assign(r, shape({ time: hm(r.ans), trap: hm(r.ans - r.m + (r.m + 20) % 60) }, 'a lesson'));
      if (!r.read && w.start != null && Math.floor(toMin(w.start) / 60) === Math.floor(toMin(w.time) / 60)) { r.start = r.ans - r.m; r.both = false; }
      return r;
    };
    var hr = function (r) { return r.h || 12; }, on = function (r) { return Math.floor(r.m / 5) || 12; }, fives = function (m) { var out = [], i; for (i = 5; i <= m; i += 5) out.push(i); return out.join(', '); };
    var onShort = function (r) { return r.m ? 'It is past the ' + hr(r) + ', but not at the ' + (hr(r) % 12 + 1) + ' yet.' : 'It points right at the ' + hr(r) + '.'; };
    var onLong = function (m) { return m < 5 ? 'The long hand on the 12 means 0 minutes.' : 'Count by fives: ' + (m > 30 ? '5, 10, 15 ... ' + (m - m % 5) : fives(m)) + '. That is the ' + Math.floor(m / 5) + '.'; };
    var trip = function (G, goal) {
      var r = ready(G), h = Math.floor(goal / 60), m = goal % 60, at = r.start % 60, out = [], step = G.demo && Math.abs(m - at) <= 25 ? 5 : 15;
      if (r.read) { var up = function (id, from, to, n) { var k = ((to - from) % n + n) % n; return !k ? [] : k <= n / 2 ? [{ tap: 'up' + id, times: k }] : [{ tap: 'dn' + id, times: n - k }]; }; return up('H', 0, h, 12).concat(up('T', 0, Math.floor(m / 10), 6), up('O', 0, m % 10, 10)); }
      if (r.both) out.push({ drag: 'short', toXY: pol(10, (h + at / 60) / 12 * TAU) });
      while (at !== m) { at += clamp(m - at, -step, step); out.push({ drag: 'long', toXY: pol(16.400, at / 60 * TAU) }); } return out;
    };
    return K.build('clocktower', spec, {
      picks: ['🎩', '👑', '🎀', '🎓', '🧢', '🥞'], pickKey: 'hats', pickLabel: 'Paul the pigeon wears this', lines: ['Pick a hat for Paul the pigeon!', 'The clock is asleep. Tap it 3 times!'], intro: 'Pick a hat for the pigeon. Wake the clock!', pickY: 104,
      host: function (G) { return folk(G.index)[4]; }, hostLabel: 'A shopkeeper', emoji: '🕰️', done: 'The whole town is awake!', last: 'Last shop, all by yourself. Set the clock, then ring the bell.', cheerAt: [50, 30], finale: 4200,
      read: shape, like: function () { return 'time'; },
      data: function (G) { var r = ready(G); return r.read ? { rh: 0, rt: 0, ro: 0 } : { h: Math.floor(r.start / 60), m: r.start % 60, step: r.both ? 0 : 1, lm: false }; },
      say: function (G) { var r = ready(G); return r.read ? 'Roll the numbers until the sign says what the clock says.' : !r.both ? 'Turn the long hand. Every number is 5 minutes more.' : G.teach >= 1 ? 'First the short hand: the hour. Then the long hand: the minutes.' : 'Turn the hands. Then ring the bell!'; },
      ask: function (G) { var r = ready(G), n = folk(G.index)[0], t = hm(r.ans); return r.read ? 'The ' + n + ' opens now. Write the time on its sign!' : 'The ' + n + ' opens at ' + t + '. ' + (r.both ? 'Set the clock!' : 'Turn the long hand!'); },
      action: 'Ring the bell!',
      how: function (G) { var r = ready(G); return r.read ? ['The short hand is the hour: ' + hr(r) + '.', { at: 3, say: 'Now the long hand. ' + onLong(r.m) }] : ['Pull the long hand round.', { at: Math.max(1, Math.round((r.m - r.start % 60) / 5)), say: 'The long hand on the ' + on(r) + ' is ' + r.m + ' minutes. Ring!' }]; },
      lesson: function (G) {
        var r = ready(G), k = r.both ? 1 : 0, n = trip(G, r.ans).length, w = r.read ? trip(G, r.ans).reduce(function (a, s) { return a + s.times; }, 0) : 0;
        if (r.read) return ['The short hand is the hour. ' + onShort(r), { at: Math.min(w - 1, trip(G, r.ans)[0].times), say: 'Long hand: ' + onLong(r.m) }, { at: w, say: 'So it is ' + hm(r.ans) + ', not ' + hm(r.ans - r.m + on(r)) + '!' }];
        return (k ? ['The short hand is the hour. It goes to the ' + hr(r) + '.', { at: 1, say: 'From one number to the next is 5 minutes.' }] : ['The long hand is the minutes. One number is 5 minutes.']).concat([{ at: n, say: onLong(r.m) }], r.both && r.m >= 30 ? [{ at: n, say: 'See? The short hand is on its way to the ' + (hr(r) % 12 + 1) + '.' }] : []);
      },
      win: function (G) { var r = ready(G); return 'Ding dong! It is ' + hm(r.ans) + '. The long hand is on the ' + on(r) + '.'; },
      why: function (G) { return 'That clock says ' + hm(G.r.trap) + '. Count by fives for the long hand.'; },
      steps: function (G, slip) { return trip(G, slip ? G.r.trap : ready(G).ans); },
      check: function (r, d) { return r.read ? d.rh * 60 + d.rt * 10 + d.ro === r.ans : d.h * 60 + d.m === r.ans; }, trap: function (r, d) { return r.read ? d.rh * 60 + d.rt * 10 + d.ro === r.trap : d.h * 60 + d.m === r.trap; },
      ready: function (r, d) { return r.read ? !!d.moved && (d.rt > 0 || d.ro > 0 || r.m === 0) : r.m === 0 ? d.moved : d.lm; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, wrap = st.el.parentNode, base = K.view(X, 0, 12, 100, 112, 3, true), V = K.view(X, 0, 12, 100, 112, 4, true), street = K.view(X, 0, 12, 100, 112, 5, true), T5 = K.view(X, 0, 12, 100, 112, 6, true), PV = K.view(X, 0, 12, 100, 112, 13, true), top = K.view(X, 0, 12, 100, 112, 13, true);
        var sky = {}, q = function (sp, n) { return sp.sprite.el.querySelector('[data-l="' + n + '"]'); }; ['warm', 'night', 'moon', 'sun', 'dark'].forEach(function (n) { sky[n] = wrap && wrap.querySelector('.lk-scene [data-l="' + n + '"]'); });
        var ev = null, mood = 'idle', hold = null, lamp = -1, taps = X.gate ? 0 : 3, run = r.read ? 0 : -1, spin = 0, wild = false, open = X.memo.open || (X.memo.open = []), shown = '';
        // hands: goal is where they belong, now is where they are. h counts hours and may go round and round
        var goal = { h: r.read ? r.h : d.h, m: r.read ? r.m : d.m }, now = { h: goal.h, m: goal.m, shake: 0, paul: 0, ring: 0 };
        base.set(tower()); T5.set('<g data-l="tags"></g>'); PV.set('<g data-l="paul"></g>'); V.set('<g data-l="lamps"></g><g data-l="s">' + iron(false) + '</g><g data-l="l">' + iron(true) + '</g><g data-l="cap">' + D.circ(CX, CY, 2.300, GOLD, 'stroke="#8a5a1c" stroke-width=".6"') + D.circ(CX - 0.500, CY - 0.600, 0.700, '#ffffff', 'opacity=".8"') + '</g><g data-l="b1"></g><g data-l="b2"></g><g data-l="over"></g>');
        var E = {}; ['lamps', 's', 'l', 'b1', 'b2', 'over', 'w0', 'w1', 'cap'].forEach(function (n) { E[n] = q(V, n); }); E.tags = q(T5, 'tags'); E.paul = q(PV, 'paul'); E.b1.innerHTML = bell(0, 5, 1); E.b2.innerHTML = bell(0, 5, 1);
        var DOGS = [['🐕', 0, 1], ['🐈', 17, 1], ['🐓', 48, 0.7], ['🐌', 78, 0.12]]; street.set('<g data-l="shops"></g><g data-l="walk">' + DOGS.map(function (w, i) { return '<g data-l="d' + i + '">' + D.pic(w[0], 0, 0, i === 3 ? 5 : 8) + '</g>'; }).join('') + '</g>'); var SH = q(street, 'shops'), WK = DOGS.map(function (w, i) { return q(street, 'd' + i); });
        var grips = {}; if (!r.read) ['short', 'long'].forEach(function (id) { var sp = grips[id] = X.g(st.sprite({ id: id, html: '<div class="lk-hot"></div>', w: 10.400, h: 10.400, x: 50, y: 50, z: 12, drag: 'free', label: id === 'short' ? 'The short hand. Pull it round to the hour' : 'The long hand. Pull it round to the minutes' })); sp.el.style.transition = 'none'; sp.el.style.touchAction = 'none'; });
        var put = function (sp, p) { sp.x = p[0]; sp.y = p[1]; sp.el.style.setProperty('--x', n2(p[0])); sp.el.style.setProperty('--y', n2(p[1])); };
        // the lamps behind the hand (or, in a reading round, as many as the sign says), and the tags with 5, 10, 15
        var lights = function (n) {
          if (n === lamp) return; lamp = n; var s = '', i, p, all = X.teach >= 2 || X.help, some = X.teach >= 1 || X.help; for (i = 1; i <= n && i < 60; i++) { p = pol(RIM, i / 60 * TAU); s += D.circ(p[0], p[1], i % 5 ? 1.200 : 2.200, i % 5 ? '#ffd257' : '#ff9d2e', 'stroke="#fff6d0" stroke-width=".45"'); } if (n > 0) { p = pol(RIM, n / 60 * TAU); s += P.glow(p[0], p[1], 5, '#ffe9a0', 0.9); } E.lamps.innerHTML = s;
          s = ''; if (some && X.started()) for (i = 1; i < 12; i++) if (i * 5 <= n || all) { p = pol(RIM, i / 12 * TAU); s += D.circ(p[0], p[1], 2.900, i * 5 <= n ? '#ff9d2e' : '#ffffff', 'stroke="' + (i * 5 <= n ? '#ffffff' : BLUE) + '" stroke-width=".55"') + K.txt(n2(p[0]), n2(p[1] + 1.250), i * 5, 3.400, i * 5 <= n ? '#ffffff' : BLUE); } E.tags.innerHTML = s;
        };
        var place = function () {
          var big = now.h * 60 + now.m + spin, a = (spin ? now.h * 60 + now.m + spin : now.h * 60 + now.m) / 720 * TAU, b = (now.m + spin) / 60 * TAU, wob = Math.sin(now.shake * 9) * now.shake * 3, flip = function (g, x, c) { g.setAttribute('transform', Math.sin(x) < -0.02 ? 'rotate(90) translate(' + -2 * c + ' 0)' : 'rotate(-90)'); };
          E.s.setAttribute('transform', 'translate(' + CX + ' ' + CY + ') rotate(' + n2(a * 360 / TAU) + ')'); E.l.setAttribute('transform', 'translate(' + CX + ' ' + CY + ') rotate(' + n2(b * 360 / TAU + wob) + ')'); flip(E.w1, b, 8.200); flip(E.w0, a, 5.400);
          if (grips.short) { put(grips.short, pol(10, a)); put(grips.long, pol(16.400, b)); }
          if (!r.read || run < 0) lights(Math.max(0, Math.round(spin ? (now.m + spin) % 60 : now.m))); else lights(Math.round(run));
          E.paul.setAttribute('transform', 'translate(' + n2(48.500 + Math.sin(now.paul * 14) * now.paul) + ' ' + n2(31.400 + now.paul * 5) + ') rotate(' + n2(-now.paul * 12) + ')'); [E.b1, E.b2].forEach(function (g, i) { g.setAttribute('transform', 'translate(' + (i ? 85.500 : 14.500) + ' 30.500) rotate(' + n2(Math.sin(now.ring * 11 + i) * now.ring * 26) + ')'); });
          // the town does what the clock says
          var t = ((big + r.noon) % 1440 + 1440) % 1440, night = 1 - soft((t - 290) / 130) + soft((t - 1110) / 130), warm = Math.max(0, 1 - Math.abs(t - 375) / 110) + Math.max(0, 1 - Math.abs(t - 1090) / 120), u = (t - 330) / 780, v = ((t - 1080 + 1440) % 1440) / 720;
          if (sky.night) { sky.night.setAttribute('opacity', n2(night)); sky.dark.setAttribute('opacity', n2(night)); sky.warm.setAttribute('opacity', n2(Math.min(1, warm))); sky.sun.setAttribute('transform', 'translate(' + n2(-2 + 104 * u) + ' ' + n2(27 + 84 - 96 * Math.sin(Math.PI * clamp(u, -0.1, 1.1))) + ')'); sky.moon.setAttribute('transform', 'translate(' + n2(-2 + 104 * v) + ' ' + n2(27 + 84 - 96 * Math.sin(Math.PI * clamp(v, -0.1, 1.1))) + ')'); }
          DOGS.forEach(function (w, i) { var x = ((big * 0.55 * w[2] + w[1] * 1.3) % 124 + 124) % 124 - 12; WK[i].setAttribute('transform', 'translate(' + n2(x) + ' ' + n2(WALK - Math.abs(Math.sin(big * 0.22 * w[2] + i)) * (i === 3 ? 0.3 : 2.4)) + ') scale(-1 1)'); });
        };
        var busy = false, t0 = 0, tick = function (t) {
          if (!st.el.isConnected) { busy = false; return; } var dt = Math.min(0.05, t0 ? (t - t0) / 1000 : 0.016), k = 1 - Math.exp(-dt * (hold ? 30 : 12)), far; t0 = t; now.h += (goal.h - now.h) * k; now.m += (goal.m - now.m) * k; now.shake = Math.max(0, now.shake - dt * 1.6); now.paul = Math.max(0, now.paul - dt * 1.8); now.ring = Math.max(0, now.ring - dt * 0.45); far = Math.abs(goal.h - now.h) * 12 + Math.abs(goal.m - now.m);
          if (far < 0.01 && !now.shake && !now.paul && !now.ring && !wild) { now.h = goal.h; now.m = goal.m; busy = false; place(); return; } place(); window.requestAnimationFrame(tick);
        }, go = function () { if (fx.calm) { now.h = goal.h; now.m = goal.m; now.shake = now.paul = now.ring = 0; place(); return; } if (!busy) { busy = true; t0 = 0; window.requestAnimationFrame(tick); } };
        // Paul does not let anybody past the 12
        var said = 0, block = function () { if (now.paul > 0.35) return; now.paul = 1; mood = 'coo'; coo(); fx.boom(st, 'petal', 52, 30, { n: 5, colors: ['#c9d4ea', '#ffffff', '#8f9fc6'] }); if (said < 2) { said += 1; X.say('Coo! This is my place. Go round the other way!'); } go(); X.sk.after(700, function () { mood = 'idle'; X.draw(); }); X.draw(); };
        var live = function () { return X.started() && !X.won() && !X.busy && !st.locked && !r.read; }, ang = function (p) { return ((Math.atan2(p.x - CX, CY - p.y) / TAU) % 1 + 1) % 1; };
        var fresh = function () { X.wave += 1; ev = null; X.say(X.askFor()); };
        var minute = function (v, free) {   // v: the minute under the finger, 0 to 60. The hand follows it, but never over the 12
          var dv = ((v - goal.m + 90) % 60) - 30, to = goal.m + dv, n, was = d.m, lim = r.fine ? 59 : 55; if (hold && hold.stop) { if (Math.abs(dv) > 13) return; hold.stop = false; }
          if (to < -0.6 || to > lim + 3.4) { if (hold) hold.stop = true; goal.m = to < 0 ? 0 : lim; d.m = goal.m; if (Math.abs(dv) > 1.2 || !hold) block(); } else {
            to = clamp(to, 0, lim); n = r.fine ? Math.round(to) : Math.round(to / 5) * 5; var off = (to - n) / (r.fine ? 0.5 : 2.5); goal.m = free ? n + (off < 0 ? -1 : 1) * Math.pow(Math.abs(off), 1.6) * (r.fine ? 0.5 : 2.5) : n; d.m = n; }
          if (d.m !== was) { d.moved = d.lm = true; if (d.m % 5 === 0) { five(d.m / 5); fx.boom(st, 'spark', pol(RIM, d.m / 60 * TAU)[0], pol(RIM, d.m / 60 * TAU)[1], { n: 6, size: 0.7 }); } else tock(); return true; } return false;
        };
        var hour = function (a) { var h = Math.round(a * 12 - goal.m / 60), dh = ((h - goal.h) % 12 + 18) % 12 - 6; if (!dh) return false; goal.h += dh; d.h = ((goal.h % 12) + 12) % 12; d.moved = true; sound('tick'); return true; };
        // take hold of a hand, on its tip or anywhere along it, and pull it round
        var grab = function (id) { hold = { id: id, stop: false, was: goal.h }; fresh(); X.draw(); }, pull = function (e) { if (!hold) return; var p = st.toUnits(e.clientX, e.clientY), a = ang(p), ch; if (Math.abs(p.x - CX) + Math.abs(p.y - CY) < 3) return; ch = hold.id === 'long' ? minute(a * 60, true) : hour(a); hold.did = hold.did || ch; go(); place(); if (ch) { X.draw(); st.changed(); } };
        var drop = function () { if (!hold) return; var h = hold; hold = null; goal.m = d.m; if (h.id === 'short' && h.did) stand(); go(); place(); X.draw(); st.changed(); }, stand = function () { if (d.step === 0) { d.step = 1; five(4); fx.boom(st, 'ring', CX, CY, { colors: ['#9ad0ff'], size: 2 }); } };
        if (!r.read) {
          ['short', 'long'].forEach(function (id) { var el = grips[id].el; el.addEventListener('pointerdown', function (e) { if (!live() || e.button > 0 || (id === 'long' && !d.step) || (id === 'short' && !r.both)) return; grab(id); }); el.addEventListener('pointermove', pull); ['pointerup', 'pointercancel'].forEach(function (t) { el.addEventListener(t, drop); }); });
          // a tap on a number sends the hand that is glowing there (and it is how a keyboard plays)
          for (var n = 1; n <= 12; n++) (function (n) { var p = pol(NUM, n / 12 * TAU); K.hot(X, 'n' + n, p[0], p[1], 9.600, 9.600, 'The ' + n + ' on the clock', function () { ev = null; var id = st.picked === grips.short || (d.step === 0 && r.both) ? 'short' : 'long'; if (id === 'short' && r.both) { hour((n % 12 + d.m / 60) / 12); stand(); } else { goal.m = d.m = n % 12 * 5; d.moved = d.lm = true; five(n % 12); } if (st.picked) st._pick(null); go(); }, 9); })(n);
          var pad = document.createElement('div'), at0 = null; pad.className = 'lk-touch'; pad.setAttribute('aria-hidden', 'true'); pad.style.cssText = 'left:' + (CX - R) + 'cqw;top:' + (CY - R) + 'cqw;width:' + 2 * R + 'cqw;height:' + 2 * R + 'cqw;border-radius:50%;z-index:11;pointer-events:none'; st.el.appendChild(pad); X.pad = pad;
          pad.addEventListener('pointerdown', function (e) { if (!live()) return; e.preventDefault(); try { pad.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } var p = st.toUnits(e.clientX, e.clientY), f = Math.hypot(p.x - CX, p.y - CY), a = ang(p) * TAU, off = function (b) { return Math.abs(Math.sin(a - b)) * f + (Math.cos(a - b) < 0 ? 9 : 0); }, l = off(d.m / 60 * TAU), s = off((d.h + d.m / 60) / 12 * TAU); at0 = p; if (d.step && f < 20 && l < 4.400 && (l <= s || f > 13 || !r.both)) grab('long'); else if (r.both && f < 13.500 && s < 4.600) grab('short'); });
          pad.addEventListener('pointermove', pull);
          pad.addEventListener('pointerup', function (e) { var p = st.toUnits(e.clientX, e.clientY), i, w, m = at0 && Math.hypot(p.x - at0.x, p.y - at0.y) < 2.5; if (hold && hold.did) { at0 = null; drop(); return; } hold = null; if (!m || !live()) return; at0 = null; for (i = 1; i <= 12; i++) { w = pol(NUM, i / 12 * TAU); if (Math.hypot(w[0] - p.x, w[1] - p.y) < 5) { st.sprites['n' + i].el.click(); return; } } K.nope(st, p.x, p.y); });
          pad.addEventListener('pointercancel', function () { at0 = null; drop(); });
        } else {
          // the sign of the shop: three rollers
          [['H', 'rh', 12, 34], ['T', 'rt', 6, 53.500], ['O', 'ro', 10, 66.500]].forEach(function (w) {
            var turn = function (dv) { return function () { ev = null; run = 0; d[w[1]] = (d[w[1]] + dv + w[2]) % w[2]; d.moved = true; tock(); place(); }; }; K.hot(X, 'dn' + w[0], w[3], 99.400, 12, 9.600, 'One less', turn(-1)); K.hot(X, 'up' + w[0], w[3], 109, 12, 9.600, 'One more', turn(1));
            K.touch(st, { x: w[3] - 6, y: 95.500, w: 12, h: 17.500, z: 11, on: function () { return X.started() && !X.won(); }, scrub: { y: ['dn' + w[0], 'up' + w[0]] }, per: 4.200, tap: function (x, y) { return (y < 104.200 ? 'dn' : 'up') + w[0]; } });
          });
        }
        var roller = function (x, v, n, name) { var g = P.grad(['#151b2e', '#39445f', '#39445f', '#151b2e']); return g.def + D.rect(x - 6, 96.300, 12, 15.800, g.url, 1.800, 'stroke="#ffe0a3" stroke-width=".7"') + '<g opacity=".38">' + K.txt(x, 100, name((v + n - 1) % n), 4.200, '#ffe9a8') + K.txt(x, 111.400, name((v + 1) % n), 4.200, '#ffe9a8') + '</g>' + K.txt(x, 107.300, name(v), 8.800, '#ffe9a8'); };
        X.play({ html: '<div class="lk-hot" style="border-radius:50%"></div>', w: 52, h: 52, x: CX, y: CY, z: 14, label: 'The sleeping clock', hand: [60, 70], onTap: function (n) { taps = n; now.shake = 1.2; now.paul = 1; mood = 'coo'; fx.shake(st, 0.8); fx.boom(st, 'dust', 50, 88, { n: 16 }); sound('chop'); if (n >= 3) { dong(1); now.ring = 1; } go(); X.sk.after(600, function () { mood = 'idle'; X.draw(); }); } });
        place();
        return {
          picked: function () { fx.boom(st, 'star', 54, 24, { n: 10 }); },
          begin: function () { taps = 3; lamp = -1; place(); },
          draw: function () {
            if (X.pad) X.pad.style.pointerEvents = live() ? 'auto' : 'none'; var s = '', i, x, y, a, p, act = !X.started() || X.won() || hold ? null : r.read ? null : d.step === 0 ? 'short' : d.lm ? null : 'long', hid = X.started() ? '' : 'none';
            E.s.style.display = E.l.style.display = E.cap.style.display = hid; E.s.setAttribute('opacity', !r.both && !r.read ? 0.55 : 1); E.l.setAttribute('opacity', !r.read && d.step === 0 ? 0.45 : 1); if (grips.long) { grips.long.el.style.pointerEvents = d.step ? '' : 'none'; grips.short.el.style.pointerEvents = r.both ? '' : 'none'; grips.short.el.style.zIndex = d.step ? 12 : 14; }
            x = paul(0, 0, 0.58, X.pick(), mood); if (E.paul.getAttribute('data-was') !== x) { E.paul.setAttribute('data-was', x); E.paul.innerHTML = x; }
            // asleep: the clock has a face with closed eyes. And the little arrows that say: pull me
            if (!X.started()) s += (X.step() === 0 ? D.path('M35 62q5 4.500 10 0M55 62q5 4.500 10 0', 'none', 'stroke="' + INK + '" stroke-width="1.600"') : [40, 60].map(function (e) { return D.circ(e, 61, 5, '#ffffff', 'stroke="' + INK + '" stroke-width=".7"') + (taps >= 2 ? D.circ(e, 61, 2.500, INK) + D.circ(e + 0.900, 60.100, 0.800, '#ffffff') : D.path('M' + (e - 5) + ' 61a5 5 0 0 1 10 0z', '#f0d9ae', 'stroke="' + INK + '" stroke-width=".7"') + D.circ(e, 63.200, 1.700, INK)); }).join('')) + D.oval(50, 74, X.step() ? 3 : 1.800, X.step() ? 3.600 : 2, INK) + D.circ(33.500, 69, 2.800, '#ff9d9d', 'opacity=".6"') + D.circ(66.500, 69, 2.800, '#ff9d9d', 'opacity=".6"') + (taps < 1 ? '<g class="k-bob">' + D.pic('💤', 74, 43, 13) + '</g>' : '');
            else if (act && !ev) { a = act === 'short' ? (d.h + d.m / 60) / 12 * TAU : d.m / 60 * TAU; p = act === 'short' ? 10.500 : 16; [-1, 1].forEach(function (k) { if (act === 'long' && k < 0 && d.m === 0) return; var u = pol(p, a + k * (act === 'short' ? 0.75 : 0.46)); s += '<g class="k-glow" transform="translate(' + n2(u[0]) + ' ' + n2(u[1]) + ') rotate(' + n2(a * 360 / TAU + k * (act === 'short' ? 38 : 24) + (k < 0 ? 180 : 0)) + ')">' + D.path('M-1.500 -2.600L1.600 0l-3.100 2.600', 'none', 'stroke="#ffffff" stroke-width="2.600"') + D.path('M-1.500 -2.600L1.600 0l-3.100 2.600', 'none', 'stroke="#ff7a1a" stroke-width="1.500"') + '</g>'; }); }
            if (E.over.getAttribute('data-was') !== s) { E.over.setAttribute('data-was', s); E.over.innerHTML = s; }
            s = ''; for (i = 0; i < X.total; i++) { x = X.total === 1 ? 50 : 10 + i * 80 / (X.total - 1); if (ev && i === X.index) continue; s += shop(i, x, 111.500, 0.950, { open: open.indexOf(i) >= 0 || wild }); } if (s !== shown) { shown = s; SH.innerHTML = s; }
            s = ''; if (r.read && X.started() && !(ev && ev.big)) s += D.rect(22, 95, 56, 19.800, '#7a4a2a', 3) + D.rect(22, 94.300, 56, 19.800, '#c98a52', 3, 'stroke="#ffe0a3" stroke-width=".6"') + roller(34, d.rh, 12, function (v) { return v || 12; }) + K.txt(43.800, 107.400, ':', 10, '#4a2408') + roller(53.500, d.rt, 6, String) + roller(66.500, d.ro, 10, String);
            // the shop this is all about comes close when something happens there
            if (ev && ev.big) { x = clamp(10 + X.index * 80 / Math.max(1, X.total - 1), 21, 79); s += '<g class="k-pop">' + shop(X.index, x, 112, 2.150, { open: ev.kind === 'open', ev: ev.kind === 'open' ? null : ev.kind }) + '</g>'; }
            top.set(s); y = r.read ? 119.300 : 118; if (X.started()) X.go([50, y, 50, r.read ? 8.800 : 10], 'Ring the bell!'); else X.go(null);
          },
          point: function () {
            if (!X.started() || hold || ev || !(X.teach >= 2 || (X.teach >= 1 && !d.lm))) return null; var p;
            if (r.read) return d.rh !== r.h ? [34, 107] : d.rt !== Math.floor(r.m / 10) ? [53, 107] : d.ro !== r.m % 10 ? [66, 107] : null;
            if (r.both && d.h !== r.h) p = pol(10, (d.h + d.m / 60) / 12 * TAU); else if (d.m !== r.m) p = pol(16.400, d.m / 60 * TAU); return p && d.step === 0 && d.h === r.h ? null : p ? [p[0] - 1, p[1]] : null;
          },
          miss: function () {
            var set = r.read ? d.rh * 60 + d.rt * 10 + d.ro : d.h * 60 + d.m, late = set > r.ans, f = folk(X.index);
            if (r.read) {   // the lamps run as far as the sign says. Do they get to the long hand?
              var m = set % 60, k = 0, roll = function () { if (!st.el.isConnected) return; run = Math.min(m, k); place(); if (k < m) { k += 1; if (k % 5 === 0) five(k / 5); else tock(); window.setTimeout(roll, 55); } }; if (fx.calm) { run = m; place(); } else { run = 0; roll(); }
              X.say(m !== r.m ? 'You wrote ' + m + (m === 1 ? ' minute' : ' minutes') + '. Do the lamps get to the long hand?' : 'The minutes are right! Look at the short hand: the hour.'); X.later(4200, function () { X.say(X.solo ? X.askFor() : m !== r.m ? onLong(r.m) : onShort(r)); }); X.later(9000, function () { X.say(X.askFor()); }); return;
            }
            ev = { kind: late ? 'late' : 'early', big: true }; now.shake = 1; go(); if (late && X.index === 0) fx.boom(st, 'smoke', 24, 84, { n: 16, colors: ['#4a4454', '#6d6678', '#2f2a38'] });
            X.say(late ? 'Too late! ' + f[5] : 'Too early! Everybody is in pajamas.');
            X.later(3000, function () { ev = null; X.say(X.solo ? 'That is not ' + hm(r.ans) + ' yet. Look at both hands!' : d.h !== r.h ? 'The short hand is the hour. It goes to the ' + hr(r) + '.' : 'Your clock says ' + hm(set) + '. ' + (set % 60 >= 5 ? 'Long hand on the ' + Math.floor(set % 60 / 5) + ' is ' + set % 60 + ' minutes!' : 'The long hand is still at the top!')); }); X.later(8000, function () { X.say(X.askFor()); });
          },
          win: function () {
            var last = !X.demo && X.index === X.total - 1; ev = { kind: 'open', big: true }; if (r.read) { run = r.m; } now.ring = 1.6; now.paul = 1; mood = 'coo'; dong(2); go(); place(); if (!X.demo) open.push(X.index); X.say('Ding dong! The ' + folk(X.index)[0] + ' is open!');
            fx.boom(st, 'petal', 52, 28, { n: 14, colors: ['#c9d4ea', '#ffffff', '#8f9fc6'] }); [14.500, 85.500].forEach(function (x, i) { X.sk.after(120 + i * 200, function () { fx.boom(st, 'star', x, 36, { n: 10 }); }); }); fx.boom(st, 'confetti', clamp(10 + X.index * 80 / Math.max(1, X.total - 1), 21, 79), 92, { n: 34 }); X.sk.after(900, function () { mood = 'idle'; X.draw(); });
            // the end: the clock goes wild, and so does the town
            if (last) X.sk.after(1700, function () { ev = null; wild = true; mood = 'coo'; X.draw(); if (fx.calm) return; var t1 = null, whirl = function (t) { if (!st.el.isConnected) return; t1 = t1 || t; var k = Math.min(1, (t - t1) / 3600); spin = 1440 * soft(k); now.paul = Math.max(now.paul, 0.5); go(); if (k < 1) window.requestAnimationFrame(whirl); else { spin = 0; wild = false; place(); } }; window.requestAnimationFrame(whirl); fx.finale(X, ['#ffd23f', '#ff8fb3', '#9ad0ff', '#ffffff']); });
          }
        };
      }
    });
  });
})();
