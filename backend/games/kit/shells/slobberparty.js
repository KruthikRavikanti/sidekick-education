/* Sidekick game shell: slobberparty. Slobber Party: Mop, a huge shaggy dog who loves everybody (kindergarten). It sits on core.js, look.js, pieces.js.
   Counting how many, up to 20. What the child counts is played out one by one, so a count that is one off is SEEN.
     job: 'ring', n: 9, who: 'cat'      n sleepover guests sit in a ring round Mop. Put a silly hat on the one you count first, then shake out one biscuit for each guest.
                                        One biscuit is one lick: his long tongue goes all the way round. Going on past the hat (n + 1) licks the first guest AGAIN,
                                        and its hair stands up like a hedgehog. Too few, and somebody is still waiting for a lick.
     job: 'rows', n: 12, who: 'pig'     the same round a long table: two rows of six (n even, 10 to 20)
     job: 'lawn', n: 7, who: 'mouse', seed: 1     Mop is muddy and has to shake. The guests lie all over the lawn. A tap sends one over to the log: that one is counted.
                                        Then sweep open one umbrella for each. The one that was missed (n - 1) turns into a ball of mud with two blinking eyes.
                                        One umbrella too many and Mop flies off with it.
     job: 'nap', n: 8, who: 'bear', seed: 2       the same, but they are asleep and cannot be moved: put a flower on every one that is counted
   ring: 5 to 17. lawn and nap: 4 to 10. who: mouse, pig, cat, bunny, bear, frog, chick. The trap makes itself. seed (1 to 9): where they lie.
   Round keys: job, n, who, seed; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), hats (six emoji: the hats, or the flowers), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#3b2a4a', PLACE = 'room', PI = Math.PI;
  var WHO = { mouse: ['mice', 'mouse', '#b9b4cf', '#9189b0'], pig: ['pigs', 'pig', '#ffb0c2', '#e77f9b'], cat: ['cats', 'cat', '#f8ad57', '#d5822c'], bunny: ['bunnies', 'bunny', '#fdf6f0', '#d8c6c0'], bear: ['bears', 'bear', '#b57f52', '#8a5a34'], frog: ['frogs', 'frog', '#86cf6c', '#5aa544'], chick: ['chicks', 'chick', '#ffe36b', '#e0b32c'] };
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, r2 = function (v) { return Math.round(v * 100) / 100; };

  K.look('slobberparty', { world: 'none|none|0||bubble|-1', host: '🐶', fx: 'splash',
    face: function (mood) { return '<circle cx="50" cy="50" r="48" fill="' + (PLACE === 'room' ? '#ffd98a' : '#bfe9ff') + '"/>' + P.at(50, 47, 2.6, mop({ mood: mood === 'yay' ? 'yay' : mood === 'oh' ? 'oh' : 'calm', tongue: 1 })) + '<circle cx="50" cy="50" r="47" fill="none" stroke="#ffffff" stroke-width="4"/>'; },
    art: function (p) {
      var T = p.T, t = p.top, s = '', i;
      if (PLACE === 'room') {   // a living room at night: fairy lights, a moon in the window, a warm floor
        var w = P.grad(['#4b3f7a', '#6a559b']), f = P.grad(['#d79a62', '#b9773f']); s += w.def + f.def + D.rect(0, 0, 100, t + 14, w.url); for (i = 0; i < 12; i++) s += D.circ(4 + i * 8.4, 8 + (i % 2) * 7, 0.7, '#ffffff', 'opacity=".22"');
        s += D.rect(0, t + 11, 100, T, f.url) + D.rect(0, t + 10, 100, 1.8, '#f2c08c'); for (i = 0; i < 9; i++) s += D.line(0, t + 22 + i * 12, 100, t + 22 + i * 12, 'rgba(90,45,15,.16)', 0.4) + D.line((i * 37 + 12) % 100, t + 22 + i * 12, (i * 37 + 12) % 100, t + 34 + i * 12, 'rgba(90,45,15,.16)', 0.4);
        s += D.path('M-2 2Q24 12 50 4T102 2', 'none', 'stroke="#2f2754" stroke-width=".6"'); for (i = 0; i < 13; i++) { var x = 2 + i * 8, y = 5.6 + 2.4 * Math.sin(i * 0.95 + 0.3); s += D.circ(x, y + 1.6, 2.6, ['#ffd45e', '#ff8fa8', '#8fe3ff', '#b6f08a'][i % 4], 'opacity=".28"') + D.circ(x, y + 1.6, 1.15, ['#ffd45e', '#ff8fa8', '#8fe3ff', '#b6f08a'][i % 4]); }
        return s;
      }
      var g = P.grad(['#8fd6ff', '#dff5ff']), l = P.grad(['#9bdc74', '#6fbf55', '#58a748']); s += g.def + l.def + D.rect(0, 0, 100, t + 10, g.url) + P.sun(88, 9, 4.4) + P.cloud(20, 9, 0.9) + P.cloud(58, 12, 0.7);
      for (i = 0; i < 17; i++) s += D.path('M' + (i * 6.2 - 1) + ' ' + (t + 7) + 'v-9.500l2.400 -2.600 2.400 2.600v9.500z', '#ffffff', 'stroke="#cfdfe6" stroke-width=".4"'); s += D.rect(0, t - 0.5, 100, 1.6, '#ffffff', 0, 'stroke="#cfdfe6" stroke-width=".3"');
      s += D.path('M0 ' + (t + 6) + 'Q30 ' + (t + 3) + ' 60 ' + (t + 6) + 'T100 ' + (t + 5) + 'V' + T + 'H0z', l.url); for (i = 0; i < 16; i++) s += P.grass((i * 41) % 96, t + 16 + (i * 23) % 84, 5, '#4f9b42', 3);
      return s;
    } });

  // ---- Mop. 0, 0 is his nose, about 30 wide. o: mood calm | yay | oh | sleep, tongue (hangs out), wet (muddy and dripping), fluff (a giant pompom), look
  function mop(o) {
    o = o || {}; var s = '', i, c = o.wet ? ['#a98a63', '#8d6c47', '#75573a'] : ['#fbf7ee', '#e6dece', '#cfc5b4'], dark = o.wet ? '#5d4630' : '#8d8aa0', R = o.fluff ? 19 : 14;
    if (o.fluff) { for (i = 0; i < 18; i++) { var a = i / 18 * 2 * PI; s += D.circ(Math.cos(a) * 17, -3 + Math.sin(a) * 16, 5.4, c[i % 2], 'stroke="' + c[2] + '" stroke-width=".4"'); } s += D.circ(0, -3, 18, c[0]); }
    // ears, then the big head of long hair
    s += D.path('M-10 -11q-8 1 -8.500 11q0 7 4.500 7q4 -1 5 -10z', dark) + D.path('M10 -11q8 1 8.500 11q0 7 -4.500 7q-4 -1 -5 -10z', dark);
    s += D.oval(0, -1.5, R - 1, o.fluff ? 14 : 13.4, c[1]) + D.oval(0, 7, 9, 6.4, c[0]);
    if (o.tongue || o.mood === 'yay') s += D.path('M-3.400 7q-1 8.500 3.400 8.800t3.400 -8.800z', '#ff7f9c', 'stroke="#e0607f" stroke-width=".5"') + D.line(0, 8, 0, 13, '#e0607f', 0.6);
    s += o.mood === 'oh' ? D.oval(0, 8.6, 2.6, 3.2, '#5b2238') : o.open ? D.oval(0, 7.8, 4, 2.6, '#5b2238') : D.path('M-6 5.200q3 3.800 6 .6q3 3.200 6 -.6', 'none', 'stroke="' + INK + '" stroke-width="1"');
    for (i = -6; i <= 6; i++) { var x = i * 2.15, e = 5.5 - Math.abs(i) * 0.15 + (Math.abs(i) > 3 ? 4.5 : -1.6) - (o.mood === 'oh' && Math.abs(i) < 5 ? 3 : 0); s += D.path('M' + r2(i * 0.5) + ' -14.500Q' + r2(x * 0.95) + ' -13 ' + r2(x) + ' ' + r2(e - 2), 'none', 'stroke="' + c[(i + 6) % 3 ? 0 : 1] + '" stroke-width="3.400"') + D.path('M' + r2(i * 0.5 + 0.6) + ' -13.500Q' + r2(x * 0.95 + 0.9) + ' -12 ' + r2(x + 0.9) + ' ' + r2(e - 3), 'none', 'stroke="' + c[2] + '" stroke-width=".5" opacity=".75"'); }
    if (o.mood === 'oh') s += D.circ(-4.4, -2, 2.6, '#ffffff', 'stroke="' + INK + '" stroke-width=".5"') + D.circ(4.4, -2, 2.6, '#ffffff', 'stroke="' + INK + '" stroke-width=".5"') + D.circ(-4.4, -2, 1.1, INK) + D.circ(4.4, -2, 1.1, INK);
    if (o.mood === 'sleep') s += K.txt(15, -14, 'z', 6, '#ffffff') + K.txt(20, -19, 'z', 4.4, '#ffffff');
    s += D.oval(0, 2.4, 3.5, 2.6, '#2b2130') + D.oval(-1.1, 1.5, 1, 0.6, '#ffffff', 'opacity=".8"');
    if (o.wet) for (i = 0; i < 6; i++) s += D.path('M' + (i * 5 - 12.5) + ' ' + (9 + (i % 2) * 2.4) + 'q-1.200 2.200 0 2.800q1.200 -.6 0 -2.800z', '#75573a') + D.circ((i * 47) % 24 - 12, (i * 31) % 18 - 13, 1.1 + (i % 3) * 0.4, '#5d4630', 'opacity=".55"');
    return s;
  }
  // ---- a guest, a round animal about 11 wide around 0, 0. st: dry | wait | lick | twice | sleep | mud. o: hat (an emoji), flower, look
  function guest(who, x, y, s, st, o) {
    o = o || {}; var w = WHO[who], c = w[2], d = w[3], g = '', i, muddy = st === 'mud', a; if (muddy) { c = '#8a6540'; d = '#6e4d2e'; } var ear = who;
    if (st === 'lick' || st === 'twice') g += D.oval(0, 6.2, st === 'twice' ? 7.4 : 5.2, 1.8, '#a9e6ff', 'opacity=".85"');
    if (st === 'twice') for (i = 0; i < 13; i++) { a = PI + i / 12 * PI; g += D.poly([[Math.cos(a - 0.24) * 4.300, -0.6 + Math.sin(a - 0.24) * 4.300], [Math.cos(a) * 10.4, -1 + Math.sin(a) * (i % 2 ? 11.5 : 9)], [Math.cos(a + 0.24) * 4.300, -0.6 + Math.sin(a + 0.24) * 4.300]], i % 2 ? '#ffffff' : d, 'stroke="' + d + '" stroke-width=".35"'); }
    if (ear === 'mouse') g += D.circ(-4.2, -4, 2.7, d) + D.circ(4.2, -4, 2.7, d) + D.circ(-4.2, -4, 1.7, muddy ? d : '#ffc4d6') + D.circ(4.2, -4, 1.7, muddy ? d : '#ffc4d6');
    if (ear === 'pig') g += D.poly([[-5, -2.4], [-4.6, -6.6], [-1.2, -4.4]], d) + D.poly([[5, -2.4], [4.6, -6.6], [1.2, -4.4]], d);
    if (ear === 'cat') g += D.poly([[-5.2, -1.6], [-4.8, -8], [-0.6, -4.4]], d) + D.poly([[5.2, -1.6], [4.8, -8], [0.6, -4.4]], d) + D.poly([[-4.4, -3.6], [-4.1, -6.4], [-2.2, -4.6]], '#ffd9b0') + D.poly([[4.4, -3.6], [4.1, -6.4], [2.2, -4.6]], '#ffd9b0');
    if (ear === 'bunny') g += D.oval(-2.1, -7, 1.5, 4, d) + D.oval(2.1, -7, 1.5, 4, d) + D.oval(-2.1, -6.8, 0.8, 3, muddy ? c : '#ffc4d6') + D.oval(2.1, -6.8, 0.8, 3, muddy ? c : '#ffc4d6');
    if (ear === 'bear') g += D.circ(-3.7, -4, 2, d) + D.circ(3.7, -4, 2, d);
    if (ear === 'frog') g += D.circ(-2.7, -4.2, 2.3, c, 'stroke="' + d + '" stroke-width=".4"') + D.circ(2.7, -4.2, 2.3, c, 'stroke="' + d + '" stroke-width=".4"');
    if (ear === 'chick' && st !== 'twice') g += D.path('M0 -4.500q-2.200 -2 -1.400 -3.600M0 -4.500q0 -2.500 .6 -4M0 -4.500q2 -1 2.400 -2.600', 'none', 'stroke="' + d + '" stroke-width="1"');
    g += D.oval(-2.4, 5.3, 1.7, 0.9, d) + D.oval(2.4, 5.3, 1.7, 0.9, d) + D.oval(0, 0.4, 5.3, 5, c, 'stroke="' + d + '" stroke-width=".45"'); if (!muddy && (who === 'bear' || who === 'bunny' || who === 'mouse')) g += D.oval(0, 2.1, 2.7, 2, '#fff6ea');
    var ey = who === 'frog' ? -4.2 : -0.6, ex = who === 'frog' ? 2.7 : 2.1;
    if (muddy) { for (i = 0; i < 5; i++) g += D.circ(i * 2.3 - 4.6, -3.6 + (i * 7 % 5) * 1.6, 1.5, '#6e4d2e', 'opacity=".6"'); [-2, 2].forEach(function (q) { g += D.circ(q, -0.6, 1.8, '#ffffff') + D.circ(q, -0.6, 0.8, INK); }); }
    else if (st === 'lick') [-ex, ex].forEach(function (q) { g += D.path('M' + (q - 1.1) + ' ' + (ey + 0.5) + 'q1.100 -1.700 2.200 0', 'none', 'stroke="' + INK + '" stroke-width=".7"'); });
    else if (st === 'sleep') [-ex, ex].forEach(function (q) { g += D.path('M' + (q - 1.1) + ' ' + ey + 'q1.100 1.300 2.200 0', 'none', 'stroke="' + INK + '" stroke-width=".7"'); });
    else [-ex, ex].forEach(function (q) { var big = st === 'twice' ? 1.8 : 1; if (st === 'twice' || who === 'frog') g += D.circ(q, ey, st === 'twice' ? 1.9 : 1.4, '#ffffff', 'stroke="' + INK + '" stroke-width=".3"'); g += D.circ(q, ey, st === 'twice' ? 0.7 : 0.95, INK) + (big === 1 ? D.circ(q + 0.35, ey - 0.35, 0.32, '#ffffff') : ''); });
    // nose and mouth
    if (who === 'pig') g += D.oval(0, 1.5, 1.9, 1.3, d) + D.circ(-0.7, 1.5, 0.35, INK) + D.circ(0.7, 1.5, 0.35, INK); else if (who === 'chick') g += D.poly([[-1.2, 0.8], [1.2, 0.8], [0, 2.5]], '#ff9440'); else if (who !== 'frog') g += D.oval(0, 1.1, 0.8, 0.55, muddy ? '#5b3f26' : INK);
    if (who !== 'chick') g += st === 'wait' || st === 'twice' ? D.oval(0, 3.3, 1, 1, '#7a2b3c') : D.path('M-1.500 2.700q1.500 1.400 3 0', 'none', 'stroke="' + INK + '" stroke-width=".55"');
    if (st === 'wait') g += D.line(4.4, 1, 6.6, -3, c, 1.6) + D.circ(6.7, -3.2, 1, d);
    // one lick: a wet quiff straight up. No hair on frogs, so they get the quiff too, which is the joke
    if (st === 'lick') g += D.path('M-3.200 -3.900Q-3.600 -8.200 -.6 -10.400Q2.200 -12.200 3.900 -10.200Q4.800 -8.200 2.900 -7.700Q1.500 -7.600 1.900 -8.900Q.6 -8.300 1.300 -6.700Q2.200 -5.200 3.200 -3.900z', d, 'stroke="#d8f5ff" stroke-width=".7"') + D.path('M-1.900 -5q0 -2.800 1.900 -4', 'none', 'stroke="#d8f5ff" stroke-width=".7"') + D.path('M4.900 -3q1 1.700 0 2.200q-1 -.5 0 -2.200z', '#8fdcff');
    if (o.flower) g += D.pic(o.flower, 0, 1, 7.200); if (o.hat) g += D.pic(o.hat, 0, who === 'bunny' ? -6.6 : -6.4, 7);
    if (st === 'sleep' && !o.flower) g += K.txt(5, -4.6, 'z', 3.4, '#ffffff');
    return P.at(x, y, s, o.cls ? '<g class="' + o.cls + '">' + g + '</g>' : g);
  }
  var biscuit = function (x, y, k, more) { return P.at(x, y, k, D.path('M-2.600 -.8a1.150 1.150 0 1 0 -1 1.600a1.150 1.150 0 1 0 1 .2h5.200a1.150 1.150 0 1 0 1 -.2a1.150 1.150 0 1 0 -1 -1.600z', '#e9b169', 'stroke="#a86a2a" stroke-width=".45"'), more); };
  var plop = function (x, y, n) { return D.circ(x, y, 2.5, '#fffdf5', 'stroke="#3b2a4a" stroke-width=".4"') + K.txt(x, y + 1.35, n, n > 9 ? 3.2 : 3.8, INK); };
  // umbrella: (x, y) is the hand end, about 11 wide open. k: scale. up false: folded
  var COL = ['#ff5d73', '#ffb52e', '#38b6c9', '#8a6ff0', '#4fbf67'];
  var brolly = function (x, y, k, open, i) { var c = COL[i % 5]; return P.at(x, y, k, open ? D.line(0, 0, 0, -9, '#7a5230', 0.7) + D.path('M0 0q0 1.500 1.500 1.200', 'none', 'stroke="#7a5230" stroke-width=".7"') + D.path('M-6 -7.500Q-5.500 -13 0 -13.400Q5.500 -13 6 -7.500Q4.500 -8.800 3 -7.500Q1.500 -8.800 0 -7.500Q-1.500 -8.800 -3 -7.500Q-4.500 -8.800 -6 -7.500z', c, 'stroke="#ffffff" stroke-width=".4"') + D.path('M0 -13.400Q-3 -11.500 -3 -7.500M0 -13.400Q3 -11.500 3 -7.500', 'none', 'stroke="rgba(255,255,255,.6)" stroke-width=".4"') : D.line(0, 0, 0, -12.6, '#7a5230', 0.7) + D.path('M0 0q0 1.500 1.500 1.200', 'none', 'stroke="#7a5230" stroke-width=".7"') + D.path('M-1.500 -4Q-1.700 -9.500 0 -12.200Q1.700 -9.500 1.500 -4z', c, 'stroke="#ffffff" stroke-width=".35"')); };

  // ---- where they sit: n places round Mop with even steps, clockwise from the top, or two rows round a long table (over the top, then back below)
  var CX = 50, CY = 62.5;
  function seats(job, n) {
    var o = [], i, k; if (job === 'rows') { k = n / 2; for (i = 0; i < k; i++) o.push([50 + (i - (k - 1) / 2) * Math.min(12.5, 84 / (k - 1)), 45]); for (i = k - 1; i >= 0; i--) o.push([50 + (i - (k - 1) / 2) * Math.min(12.5, 84 / (k - 1)), 85]); return o; }
    var A = 39, B = 25.5, pts = [], len = [0], N = 720, L; for (i = 0; i <= N; i++) { var a = i / N * 2 * PI; pts.push([CX + Math.sin(a) * A, CY - Math.cos(a) * B]); if (i) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); }
    L = len[N]; k = 0; for (i = 0; i < n; i++) { while (len[k] < L * i / n) k++; o.push(pts[k]); } return o;
  }
  // where they lie on the lawn: any old way, never in a row
  var LIE = [[9, 38], [24, 33.5], [39, 32.5], [60, 31.5], [74, 39.5], [90, 34.5], [15.5, 51.5], [27.5, 45.5], [84, 52], [73, 55.5], [93, 67.5], [7.5, 66], [23, 63], [78, 71], [32, 74.5], [62, 76.5], [13, 78], [91.5, 81], [46, 77.5]];
  function lies(n, seed) { var o = [], i = (seed * 5) % 19, step = [4, 7, 5, 8, 6, 3, 10, 9, 11][seed % 9]; while (o.length < n) { o.push(LIE[i]); i = (i + step) % 19; } return o; }

  S.shell.add('slobberparty', function (spec) {
    PLACE = /^(lawn|nap)$/.test((spec.rounds || [{}])[0].job) ? 'yard' : 'room'; var yard = PLACE === 'yard', licks = function (r) { return r.job === 'ring' || r.job === 'rows'; }, name = function (r) { return WHO[r.who][0]; };
    return K.build('slobberparty', spec, {
      picks: yard ? ['🌼', '🌻', '🌷', '🌸', '🍀', '🍄'] : ['🎩', '👑', '🍌', '🎀', '🧢', '🍓'], pickKey: 'hats', pickLabel: yard ? 'Pick this one' : 'Pick this hat', lines: yard ? ['Pick one for Mop!', 'Mop is all mud! Tap 3 times.'] : ['Pick a silly hat!', 'Say hello to Mop! Tap 3 times.'], intro: yard ? 'Pick one. Then say hello to Mop!' : 'Pick a hat. Then say hello to Mop!',
      host: '🐶', hostLabel: 'Mop', emoji: '🐶', done: yard ? 'Mop is dry. What a day!' : 'Everybody got a lick. Good night!', last: 'Last one. You can do it!', askSize: 4.4, cheerAt: [50, 40], height: 124,
      read: function (o, nm) {
        var no = function (t) { fail('slobberparty', nm + ' ' + t); }; if (!/^(ring|rows|lawn|nap)$/.test(o.job)) no('needs `job`: ring, rows, lawn or nap'); if (!WHO[o.who]) no('needs `who`: ' + Object.keys(WHO).join(', '));
        if (o.job === 'ring' && !int(o.n, 5, 17)) no('needs `n` from 5 to 17'); if (o.job === 'rows' && (!int(o.n, 10, 20) || o.n % 2)) no('needs an even `n` from 10 to 20'); if (/lawn|nap/.test(o.job) && (!int(o.n, 4, 10) || !int(o.seed, 1, 9))) no('needs `n` from 4 to 10 and `seed` from 1 to 9');
        return { job: o.job, n: o.n, who: o.who, seed: o.seed || 0, t: licks(o) ? o.n + 1 : o.n - 1 };
      },
      like: function (r) { return r.job; },
      data: function (G) { return licks(G.r) ? { hat: -1, n: 0 } : { done: [], n: 0 }; },
      say: function (G) { var r = G.r; return licks(r) ? 'Tap one to give it the hat. Shake out one biscuit for each of the ' + name(r) + '.' : r.job === 'lawn' ? 'Tap each one onto the log. Then open the umbrellas.' : 'Put a flower on each one. Then open the umbrellas.'; },
      ask: function (G) { var r = G.r; return r.job === 'ring' ? 'One biscuit, one lick! Shake out one for each ' + WHO[r.who][1] + '.' : r.job === 'rows' ? 'How many ' + name(r) + ' at the table? One lick for each!' : r.job === 'lawn' ? 'Mop must shake! How many ' + name(r) + ' need an umbrella?' : 'Shh, they sleep! How many ' + name(r) + ' need an umbrella?'; },
      action: function (G) { return licks(G.r) ? 'Lick, Mop!' : 'Shake, Mop!'; },
      win: function (G) { var r = G.r; return licks(r) ? r.n + ' ' + name(r) + ', ' + r.n + ' licks. All the way round!' : 'All ' + r.n + ' ' + name(r) + ' stayed clean. You missed nobody!'; },
      why: function (G) { return licks(G.r) ? 'The one with the hat was licked again! Stop when you get back to the hat.' : 'One was missed! Mark each one when you count it.'; },
      tell: function (G, d) { var r = G.r; if (d.n === r.t) return null; return licks(r) ? (d.n < r.n ? 'Somebody got no lick! Count on until you are back at the hat.' : 'Too many licks! Stop when you get back to the hat.') : d.n < r.n ? 'Some got no umbrella! Mark each one when you count it.' : 'Too many umbrellas! Count each one just once.'; },
      how: function (G) { var r = G.r; return licks(r) ? ['Tap one to give it the hat. Start there!', { at: 1, say: 'Now shake the box. One biscuit for each one.' }] : [r.job === 'lawn' ? 'Tap one. It goes to the log. Now it is counted!' : 'Tap one. It gets a flower. Now it is counted!', { at: r.n, say: 'Then open one umbrella for each.' }]; },
      lesson: function (G) { var r = G.r; return licks(r) ? ['The hat says: start here!', { at: 1, say: 'Go round and count. One biscuit for each.' }, { at: r.n + 1, say: 'Here is the hat again. Stop! ' + r.n + ' in all.' }] : [r.job === 'lawn' ? 'Count one. Move it away.' : 'Count one. Put a flower on it.', { at: 2, say: r.job === 'lawn' ? 'Who is still on the grass? Count that one next.' : 'Who has no flower yet? Count that one next.' }, { at: r.n, say: 'Nobody is missed. ' + r.n + ' in all!' }]; },
      steps: function (G, slip) { var r = G.r, o = [], i; if (licks(r)) { i = slip ? r.t : r.n; return [{ tap: 'g0' }, { tap: 'more', times: Math.min(i, 20) }].concat(i > 20 ? [{ tap: 'more', times: i - 20 }] : []); } for (i = 0; i < (slip ? r.t : r.n); i++) o.push({ tap: 'g' + i }); return o.concat([{ tap: 'more', times: slip ? r.t : r.n }]); },
      check: function (r, d) { return d.n === r.n; }, trap: function (r, d) { return d.n === r.t; }, ready: function (r, d) { return d.n > 0; },
      scene: function (X) {
        var toy = function (n) { return '<svg viewBox="-30 -26 60 50" style="pointer-events:none;width:100%;height:100%;overflow:visible"><g class="' + (n ? 'k-shake' : 'k-bob') + '">' + P.at(0, 0, 1.45, mop(yard ? { wet: true, tongue: 1, mood: n ? 'yay' : 'calm' } : { tongue: 1, mood: n ? 'yay' : 'calm' })) + '</g>' + (yard ? '' : D.path('M-20 ' + (16 - n * 3) + 'Q0 ' + (28 - n * 4) + ' 20 ' + (16 - n * 3) + 'Q0 ' + (30 + n * 3) + ' -20 ' + (16 - n * 3) + 'z', '#a9e6ff', 'opacity="' + n * 0.22 + '"')) + '</svg>'; };
        X.play({ html: toy(0), w: 76, h: 62, x: 50, y: 66, label: 'Mop, a big shaggy dog', hand: [56, 78], onTap: function (n, sp) { sp.set({ html: toy(n), w: 76, h: 62 }); fx.boom(X.stage, 'splash', 50, 70, { n: 12 + n * 6, colors: yard ? ['#8a6540', '#6e4d2e', '#a98a63'] : ['#a9e6ff', '#d8f5ff', '#ffffff'] }); fx.punch(X.stage, 50, 66, 1.04); } });
        var V0 = K.view(X, 0, 24, 100, 100, 3, true), H = licks(X.r) ? party(X) : lawn(X), draw = H.draw, win = H.win;
        H.draw = function () { V0.set(X.step() === 0 ? P.at(50, 62, 1.8, mop(yard ? { wet: true, tongue: 1 } : { tongue: 1 })) : ''); draw(); };
        H.win = function () { win(); }; return H;
      }
    });
  });

  // a clock for a little scene: fn(seconds) every frame until it says true. Returns a stop
  function film(X, fn) { var t0 = 0, dead = false; if (fx.calm) { fn(99); return function () {}; } var go = function (t) { if (dead || !X.stage.el.isConnected) return; if (!t0) t0 = t; if (!fn((t - t0) / 1000)) window.requestAnimationFrame(go); }; window.requestAnimationFrame(go); return function () { dead = true; }; }

  /* ---- ring and rows: one biscuit, one lick */
  function party(X) {
    var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 100, 3), F = K.view(X, 0, -4, 56, 12, 2), Q = seats(r.job, r.n), live = function () { return X.started() && !X.won(); }, got = null, tip = null, over = 0, stop = null, tilt = 0, SL = function (i) { return i > 19 ? [44 + (i - 20) * 17, 111.2] : [31.4 + (i % 10) * 4.500 + (i % 10 > 4 ? 1.800 : 0), 107 + Math.floor(i / 10) * 8.300]; }, U = r.n > 12 ? 0.88 : 1, away = X.memo.away || (X.memo.away = []);
    var home = function () { if (stop) stop(); stop = null; got = null; tip = null; over = 0; };
    Q.forEach(function (q, i) { K.hot(X, 'g' + i, q[0], q[1], 9.6, 10.5, 'Give the hat to this one', function () { home(); d.hat = d.hat === i ? -1 : i; sound(d.hat === i ? 'ding' : 'tick'); fx.boom(st, 'star', q[0], q[1] - 5, { n: 6, size: 0.6 }); }); });
    var add = function () { if (d.n >= 22) { sound('no'); return; } home(); d.n += 1; d.moved = true; tilt = tilt > 0 ? -1 : 1; sound('pop'); var q = SL(d.n - 1); fx.boom(st, 'dust', q[0], q[1], { n: 3, size: 0.5, colors: ['#e9b169', '#fff3d6'] }); };
    var box = K.hot(X, 'more', 13.5, 110.5, 21, 21, 'Shake out one biscuit', add);
    X.key('less', '↩', 90, 15, false, 'Put one biscuit back', function () { if (!d.n) { sound('no'); return; } home(); d.n -= 1; d.moved = d.n > 0; sound('tick'); }, 5.4, 110.5, 14);
    // shake: down is one biscuit, and every time the hand turns round is one more
    var y0 = 0, dir = 0, press = function () { box.el.click(); }; var el = K.touch(st, { x: 2.5, y: 99.5, w: 22, h: 22, z: 12, on: live, start: function (p) { y0 = p[1]; dir = 0; press(); }, value: function () { return NaN; }, want: function (x, y) { var v = y - y0; if (dir === 0 ? Math.abs(v) > 5 : v * dir < -5) { if (dir) press(); dir = v > 0 ? 1 : -1; y0 = y; } else if (v * dir > 0) y0 = y; return null; } });
    var start = function () { return d.hat < 0 ? 0 : d.hat; }, spot = function (k) { return (start() + k) % r.n; };
    var paint = function () {
      var s = '', i, k, won = X.won(), show = X.help || X.demo || won || got, m = got ? got.slice() : null;
      F.set(away.slice(-4).map(function (w, j) { return guest(w, 25 + j * 10, 5, 0.520, 'lick'); }).join(''));
      if (r.job === 'ring') s += D.oval(CX, CY + 2, 46.5, 34, '#1c4a66') + D.oval(CX, CY + 1, 46.5, 34, '#2b6f92') + D.oval(CX, CY + 1, 42.5, 30.5, '#ffe3b0') + D.oval(CX, CY + 1, 39.500, 28, '#3f94b5') + D.oval(CX, CY + 1, 27, 17.500, '#ffe3b0') + D.oval(CX, CY + 1, 24.500, 15.500, '#2b6f92');
      else s += D.rect(1.5, 36, 97, 60, '#1c4a66', 8) + D.rect(1.5, 35, 97, 60, '#2b6f92', 8) + D.rect(4, 37.4, 92, 55, '#ffe3b0', 6.500) + D.rect(5.6, 39, 88.8, 51.8, '#3f94b5', 5.500) + D.rect(6, 55.500, 88, 20, '#8a5a34', 7) + D.rect(6, 54, 88, 19.500, '#c98b55', 7) + D.rect(8, 55.500, 84, 3, '#e3ad7a', 1.5);
      var goal = tip != null ? tip : null, dogY = r.job === 'ring' ? CY : 62, mood = over > 1 ? 'oh' : won || got ? 'yay' : 'calm', licking = goal && goal[2] > 0.02;
      s += D.oval(CX, dogY + 13, 13, 2.4, 'rgba(60,15,40,.3)') + P.at(CX, dogY - 1, r.job === 'ring' ? 0.96 : 0.84, mop({ mood: licking ? 'calm' : mood, open: licking, tongue: !licking }));
      Q.map(function (q, j) { return j; }).sort(function (a, b) { return m ? (m[a] > 1) - (m[b] > 1) : 0; }).forEach(function (j) {
        var q = Q[j], c = m ? m[j] : 0, state = m ? (c > 1 ? 'twice' : c ? 'lick' : over ? 'wait' : 'dry') : 'dry', hat = d.hat === j || (m && d.hat < 0 && !j) ? X.pick() : null; s += guest(r.who, q[0], q[1], state === 'twice' ? 1.300 : U, state, { hat: hat && state !== 'lick' && state !== 'twice' ? hat : null, cls: over && (state === 'wait' || state === 'twice') || won ? 'k-bob' : '' });
        if (hat && (state === 'lick' || state === 'twice')) s += D.pic(hat, q[0] - (state === 'twice' ? 8.500 : 5.4 * U), q[1] - (state === 'twice' ? 8 : 6.6 * U), 6.400);
      });
      // numbers only after a try, and in the example
      if (show) for (i = 0; i < Math.min(got ? got.reduce(function (a, b) { return a + b; }, 0) : d.n, 22); i++) { k = Q[spot(i)]; if (i < r.n) s += plop(k[0] + 4.200 * U, k[1] + 4.600 * U, i + 1); else s += D.circ(k[0] - 4.400 * U, k[1] + 4.600 * U - (i - r.n) * 0.4, 2.900, '#ff5d73', 'stroke="#ffffff" stroke-width=".5"') + K.txt(k[0] - 4.400 * U, k[1] + 5.900 * U - (i - r.n) * 0.4, i + 1, 3.400, '#ffffff'); }
      if (licking) { var a = [CX, dogY + 6.500], b = [a[0] + (goal[0] - a[0]) * goal[2], a[1] + (goal[1] - a[1]) * goal[2]], c1 = [(a[0] + b[0]) / 2 + (b[1] - a[1]) * 0.18, (a[1] + b[1]) / 2 + Math.abs(b[0] - a[0]) * 0.12 + 1]; s += D.path('M' + r2(a[0]) + ' ' + r2(a[1]) + 'Q' + r2(c1[0]) + ' ' + r2(c1[1]) + ' ' + r2(b[0]) + ' ' + r2(b[1]), 'none', 'stroke="#d9557a" stroke-width="7.200"') + D.path('M' + r2(a[0]) + ' ' + r2(a[1]) + 'Q' + r2(c1[0]) + ' ' + r2(c1[1]) + ' ' + r2(b[0]) + ' ' + r2(b[1]), 'none', 'stroke="#ff8fab" stroke-width="6"') + D.circ(b[0] - 1, b[1] - 1.200, 1, '#ffffff', 'opacity=".8"'); }
      if (over > 1 && m) { k = Q[start()]; var bx = Math.max(14, Math.min(86, k[0])), by = k[1] > 60 ? k[1] - 17 : k[1] + 13; s += '<g class="k-pop">' + D.rect(bx - 12, by - 4, 24, 8.500, '#ffffff', 4, 'stroke="#3b2a4a" stroke-width=".5"') + K.txt(bx, by + 2, 'AGAIN?!', 5, '#e0406a') + '</g>'; }
      // the box, the dish and its two rows of ten
      s += '<g transform="rotate(' + (d.n ? tilt * 9 : 0) + ' 13.500 111)">' + D.rect(5, 102, 17, 19, '#b8451f', 2) + D.rect(5, 101, 17, 19, '#ff8b3d', 2) + D.path('M5 103l2.500 -4h12l2.500 4z', '#ffb277') + D.oval(13.500, 111, 6.600, 5.600, '#fff6df') + biscuit(13.500, 111, 1.350) + '</g>' + D.path('M1.800 106q-1.400 4 0 8M25.200 106q1.400 4 0 8', 'none', 'stroke="#ffffff" stroke-width=".9" opacity=".85"');
      s += D.rect(25.500, 101, 54.500, 21, '#1f7f95', 5) + D.rect(25.500, 100.200, 54.500, 20.600, '#4fc0d4', 5) + D.rect(28, 102.800, 49.500, 17, '#14606f', 2);
      for (i = 0; i < Math.max(20, d.n); i++) { k = SL(i); s += i < d.n ? P.at(k[0], k[1], 1, '<g class="' + (i === d.n - 1 && !got && !fx.calm ? 'k-pop' : '') + '"><g transform="rotate(90)">' + biscuit(0, 0, 0.800) + '</g></g>') : D.circ(k[0], k[1], 0.500, 'rgba(255,255,255,.22)'); }
      s += D.circ(80, 101.500, 5, '#ffd45e', 'stroke="#b8791a" stroke-width=".6"') + K.txt(80, 103.800, d.n, 6.200, INK);
      V.set(s);
    };
    // lick after lick. a lick that comes round again is slow, so nobody misses it
    var lick = function (good) {
      home(); var n = d.n, u = Math.min(0.42, 3.4 / Math.min(n, r.n)), T = 0.25, times = [], i, seen = 0; if (d.hat < 0) d.hat = 0; for (i = 0; i < n; i++) { times.push(T); T += i < r.n ? u : i === r.n ? 1.1 : 0.4; } got = Q.map(function () { return 0; });
      stop = film(X, function (t) {
        var k = 0, f; while (k < n && times[k] <= t) k++; k -= 1; if (k >= 0) { var span = (k + 1 < n ? times[k + 1] : T) - times[k]; f = Math.min(1, (t - times[k]) / span); var j = spot(k); tip = [Q[j][0], Q[j][1] - 1, Math.sin(Math.min(1, f) * PI)]; }
        var c = 0; for (i = 0; i < n; i++) if (t >= times[i] + ((i + 1 < n ? times[i + 1] : T) - times[i]) * 0.5) c++;
        if (c > seen) { got = Q.map(function () { return 0; }); for (i = 0; i < c; i++) got[spot(i)] += 1; var q = Q[spot(c - 1)]; if (!fx.calm) { sound(c > r.n ? 'toot' : c % 2 ? 'pop' : 'tick'); fx.boom(st, 'splash', q[0], q[1], { n: c > r.n ? 24 : 6, size: c > r.n ? 1.2 : 0.6, colors: ['#a9e6ff', '#d8f5ff', '#ffffff'] }); if (c > r.n) fx.shake(st, 1); } if (c > r.n) over = 2; seen = c; }
        if (t < T) { paint(); return false; } tip = null; over = good ? 0 : n > r.n ? 2 : 1; paint(); if (good) cheer(); return true;
      });
    };
    var cheer = function () { sound('ding'); fx.boom(st, 'confetti', 50, 60, { n: 50 }); fx.punch(st, 50, 62, 1.06); if (X.solo) X.sk.after(500, function () { fx.boom(st, 'splash', 50, 62, { n: 60, size: 2, colors: ['#a9e6ff', '#d8f5ff', '#ff8fab'] }); fx.finale(X, ['#a9e6ff', '#ff8fab', '#ffd45e']); }); };
    return {
      draw: paint,
      point: function () { if (X.demo || X.help) return d.hat < 0 ? [Q[0][0] + 2, Q[0][1] + 6] : d.n < r.n ? [16, 117] : d.n > r.n ? [92, 117] : null; if (!X.teach) return null; return d.hat < 0 && !d.n ? [Q[2][0] + 2, Q[2][1] + 6] : !d.n ? [16, 117] : null; },
      miss: function () { lick(false); X.later(9500, function () { home(); X.say(X.askFor()); }); },
      win: function () { lick(true); if (!X.demo) away.push(r.who); },
      begin: function () { X.draw(); }
    };
  }

  /* ---- lawn and nap: mark each one, then one umbrella for each */
  function lawn(X) {
    var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 100, 3), F = K.view(X, 0, -4, 56, 12, 2), Q = lies(r.n, r.seed), nap = r.job === 'nap', live = function () { return X.started() && !X.won(); }, act = null, stop = null, MAX = 12, RX = function (i) { return 20.500 + i * 5.360; }, away = X.memo.away || (X.memo.away = []);
    var log = function (k) { return [9.500 + k * 8.700 + (k > 4 ? 2.400 : 0), 88]; }, place = function (i) { var k = d.done.indexOf(i); return !nap && k >= 0 ? log(k) : Q[i]; }, home = function () { if (stop) stop(); stop = null; act = null; };
    var hots = Q.map(function (q, i) { return K.hot(X, 'g' + i, q[0], q[1], 9.6, 10.5, nap ? 'Put a flower on this one' : 'Send this one to the log', function () {
      home(); var k = d.done.indexOf(i); if (k < 0) { var a = Q[i]; d.done = d.done.concat([i]); sound('pop'); fx.boom(st, nap ? 'petal' : 'dust', a[0], a[1] + 3, { n: 5, size: 0.7, colors: nap ? null : ['#d8f0c0', '#ffffff'] }); } else { d.done = d.done.filter(function (v) { return v !== i; }); sound('tick'); } d.moved = true;
    }); });
    if (!nap) Q.forEach(function (q, i) { var id = 'g' + i; K.touch(st, { x: q[0] - 4.800, y: q[1] - 5.250, w: 9.600, h: 10.500, z: 11, on: function () { return live() && d.done.indexOf(i) < 0; }, tap: id, up: id, down: id, left: id, right: id }); });   // pulling one to the log sends it too, not only a tap
    var set = function (v) { if (v < 0 || v > MAX) { sound('no'); return false; } home(); sound(v > d.n ? 'pop' : 'tick'); d.n = v; d.moved = true; return true; };
    X.key('less', '◀', 8, 13, false, 'Close one umbrella', function () { set(d.n - 1); }, 5.600, 111, 16); X.key('more', '▶', 92, 13, true, 'Open one more umbrella', function () { set(d.n + 1); }, 5.600, 111, 16);
    K.touch(st, { x: 16, y: 98.500, w: 68, h: 23, z: 12, dir: 'h', on: live, value: function () { return d.n; }, want: function (x) { return Math.max(0, Math.min(MAX, Math.round((x - RX(0)) / 5.360 + 0.800))); }, set: function (v) { if (set(v)) { X.say(X.askFor()); X.draw(); st.changed(); } } });
    var paint = function () {
      var s = '', i, won = X.won(), t = act ? act.t : 0, shake = act && t < 1.500, after = act && t >= 1.500, show = X.help || X.demo || won, order = d.done.concat(Q.map(function (q, j) { return j; }).filter(function (j) { return d.done.indexOf(j) < 0; })), fly = act && act.extra && after ? Math.min(1, (t - 1.500) / 2.200) : 0;
      F.set(away.slice(-4).map(function (w, j) { return guest(w, 25 + j * 11, 5.200, 0.480, 'dry') + brolly(28.600 + j * 11, 7.400, 0.480, true, j); }).join(''));
      if (!nap) { s += D.oval(50, 96, 47, 1.800, 'rgba(30,70,20,.3)') + D.rect(3, 91, 94, 5.400, '#8a5a34', 2.700) + D.rect(3, 91, 94, 2, '#b57f52', 1) + D.oval(96, 93.700, 1.700, 2.600, '#e3b98a') + D.oval(96, 93.700, 0.800, 1.300, '#b57f52'); }
      // Mop in his puddle
      s += D.oval(50, 66, 17, 4.600, '#7a5a3a') + D.oval(48, 65.400, 12, 2.800, '#93704a'); var wob = shake && t > 0.300 ? Math.sin(t * 46) * 9 : 0, my = 53 - fly * 8, sway = fly ? Math.sin(t * 2.400) * 14 * fly : 0;
      var dog = mop(after || won && !act ? { fluff: true, mood: act && act.extra ? 'oh' : 'yay' } : { wet: true, tongue: !shake, mood: 'calm' });
      if (act && act.extra) s += [0].map(function () { return after ? brolly(50 + sway + 11.500, my + 2, 1.500, true, d.n - 1) : ''; }).join(''); s += '<g transform="translate(' + r2(50 + sway) + ' ' + r2(my) + ') rotate(' + r2(wob) + ') scale(' + (act && act.extra && after ? 0.600 : after ? 0.780 : 0.920) + ')">' + dog + D.pic(X.pick(), 0, after || won ? -20 : -14, 8) + '</g>';
      order.slice().sort(function (a, b) { return place(a)[1] - place(b)[1]; }).forEach(function (j) {
        var k = order.indexOf(j), q = place(j), has = act && k < d.n, mud = after && !has, on = d.done.indexOf(j) >= 0; s += D.oval(q[0], q[1] + 5.600, 4.600, 1.100, 'rgba(30,70,20,.25)') + guest(r.who, q[0], q[1], 0.960, mud ? 'mud' : nap && !act ? 'sleep' : act && !after ? 'dry' : won || after ? 'dry' : 'dry', { flower: nap && on && !mud ? X.pick() : null, cls: mud ? 'k-shake' : '' });
        if (has) s += brolly(q[0] + 3.400, q[1] + 2.400, 0.950, true, k); if (show && (on || won) && !mud) s += plop(q[0] - 4.200, q[1] + 4.600, k + 1);
      });
      // the mud that flies
      if (act && t > 0.300 && t < 1.700) for (i = 0; i < 46; i++) { var a = i * 2.399, sp = 26 + (i * 37 % 40), u = (t - 0.300 - (i % 5) * 0.130); if (u > 0 && u < 0.900) s += D.circ(50 + Math.cos(a) * (8 + sp * u * 1.700), 52 + Math.sin(a) * (7 + sp * u) + u * u * 14, 1.900 - u * 1.100, i % 2 ? '#6e4d2e' : '#93704a'); }
      if (fly >= 1) s += '<g class="k-pop">' + D.rect(38, 62, 24, 8, '#ffffff', 4, 'stroke="#3b2a4a" stroke-width=".5"') + K.txt(50, 67.900, 'Whoooa!', 5, '#5a7fc0') + '</g>';
      if (after && !won && d.n < r.n) { var z = place(order[order.length - 1]), bx = Math.max(13, Math.min(87, z[0])), by = z[1] > 45 ? z[1] - 12 : z[1] + 12; s += '<g class="k-pop">' + D.rect(bx - 10, by - 4, 20, 8, '#ffffff', 4, 'stroke="#3b2a4a" stroke-width=".5"') + K.txt(bx, by + 1.900, 'Blub!', 5, '#8a5a34') + '</g>'; }
      // the rack: twelve umbrellas on a rail. the finger opens them one by one
      s += D.rect(15.500, 98.500, 69, 23, 'rgba(255,255,255,.88)', 4, 'stroke="#cfdfe6" stroke-width=".5"') + D.rect(17, 118.200, 66, 1.500, '#8a5a34', 0.700);
      for (i = 0; i < MAX; i++) s += act && i < d.n ? '' : brolly(RX(i), 117.400, i < d.n ? 0.780 : 1.180, i < d.n, i);
      s += D.circ(50, 98.800, 4.700, '#ffd45e', 'stroke="#b8791a" stroke-width=".6"') + K.txt(50, 101.100, d.n, 6, INK);
      V.set(s);
    };
    var go = function (good) {
      home(); act = { t: 0, extra: d.n > r.n }; var said = 0; sound('whoosh'); stop = film(X, function (t) {
        act.t = t; if (t > 0.300 && said < 1) { said = 1; if (!fx.calm) { sound('toot'); fx.shake(st, 1.400); } } if (t > 1.500 && said < 2) { said = 2; if (good) { sound('ding'); fx.boom(st, 'confetti', 50, 50, { n: 50 }); fx.punch(st, 50, 55, 1.060); if (X.solo) fx.finale(X, ['#ff5d73', '#ffb52e', '#38b6c9', '#8a6ff0']); } else sound(act.extra ? 'whoosh' : 'no'); }
        paint(); return t > 4;
      });
    };
    return {
      draw: function () { hots.forEach(function (h, i) { var q = place(i); if (h.x !== q[0] || h.y !== q[1]) h.moveTo(q[0], q[1], { jump: true }); }); paint(); },
      point: function () { var i; if (X.demo || X.help) { for (i = 0; i < r.n; i++) if (d.done.indexOf(i) < 0) return [Q[i][0] + 2, Q[i][1] + 6]; return d.n < r.n ? [94, 118] : d.n > r.n ? [10, 118] : null; } if (!X.teach) return null; return !d.done.length && !d.n ? [Q[1][0] + 2, Q[1][1] + 6] : X.teach > 1 && !d.n && d.done.length === r.n ? [22, 118] : null; },
      miss: function () { go(false); X.later(7600, function () { home(); X.say(X.askFor()); }); },
      win: function () { go(true); if (!X.demo) away.push(r.who); },
      begin: function () { X.draw(); }
    };
  }
})();
