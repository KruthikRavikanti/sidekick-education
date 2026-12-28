/* Sidekick game shell: hotel. Hotel Elevator, for tens and ones. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   A hotel ten floors tall with ten doors on each floor: rooms 0 to 99, a hundred chart you can live in. The child takes hold of the glass
   elevator and pulls: one floor up is ten rooms more, one door along is one more. The hotel rushes by, every floor rings a higher bell.
     to: 47                    "Hippo wants pizza! Take it to room 47." (starts at room 0, or at `from`)       trap: 74 (tens and ones swapped)
     from: 36, add: 10         "Llama moved! Her new room is 10 more than 36."   add: -10 is "10 less"         trap: 37 (one door, not one floor)
     from: 23, add: 20         "Llama moved from room 23. New room: 23 + 20!"  any add that stays in the hotel  trap: 25
     lobby: true               with `add`: the elevator starts at room 0, so the child works out the room and then finds it. Good for the last round.
   Knock! The door opens. Behind the right one waits somebody hungry. Behind any other one: a penguin in the bath, an octopus with four toothbrushes ...
   and then the way that was ridden stays on the wall (+10 for a floor, +1 for a door), so a child sees what happened.
   Guests who got their food stay at their open doors, and in the end the whole hotel lights up.
   Teaching fades: rounds 1 and 2 number every room. After that the floors say their tens and the doors say their ones, until a miss.
   Round keys: to, or from and add; lobby; trap (a room that is not the answer); teach, ask, why, win, say, hint, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), bellhops (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, TEN = '#d9480f', ONE = '#1864ab', INK = '#3b2350', GOLD = '#e2a93b';

  // ------------------------------------------------------------ the hotel, 100 wide and as tall as it really is
  var X0 = 13, CW = 8.6, RH = 16, ROOF = 30, LAND = 26, SMALL = 0.45;
  var xs = function (z) { return X0 + (z + 0.5) * CW; }, ys = function (f) { return 96 - f * 6.2; }, yb = function (f) { return ROOF + (9 - f) * RH + RH / 2; }, fl = function (n) { return Math.floor(n / 10); };
  var FLOORS = [['#ffdfc6', '#d9552f'], ['#ffe9b4', '#cf8818'], ['#eaf1b4', '#7c9a28'], ['#cbedc8', '#3a9654'], ['#bfeadd', '#1c8c7d'], ['#c2e4f6', '#2a7db6'], ['#ccd6fb', '#4a62c4'], ['#ddcff8', '#7950c0'], ['#f3cbef', '#a83e9f'], ['#fccddb', '#cc3a66']];
  // a room number in two colors: the tens like the floor signs, the ones like the doors
  var two = function (n, both) { return (both && n > 9 ? '<tspan fill="' + TEN + '">' + fl(n) + '</tspan>' : '') + '<tspan fill="' + ONE + '">' + n % 10 + '</tspan>'; };
  var pill = function (x, y, w, h, t, size, c) { return D.rect(x - w / 2, y - h / 2 + 0.4, w, h, 'rgba(50,20,50,.3)', h / 2) + D.rect(x - w / 2, y - h / 2, w, h, c, h / 2, 'stroke="#ffffff" stroke-width=".45"') + K.txt(x, y + size * 0.36, t, size, '#ffffff'); };
  var house = function () {
    var s = '', f, z, t, c, w, g, k, x, b = P.grad(['#7a3b5e', '#532447']), r = P.grad(['#ffd98a', GOLD, '#a86f1c']);
    s += b.def + r.def;
    // the roof: a sign with bulbs, two pots, a flag and the rail the elevator hangs from
    s += D.path('M22 22V14M78 22V14M36 22v-4M64 22v-4', 'none', 'stroke="#532447" stroke-width="1.6"') + D.rect(17, 3.4, 66, 13.6, b.url, 3, 'stroke="' + GOLD + '" stroke-width="1"') + K.txt(50, 14, 'GRAND HOTEL', 8.6, '#ffe9a8');
    for (x = 0; x < 17; x++) s += D.circ(19 + x * 3.875, 5.3, 0.55, '#fff3b0', 'class="k-glow" style="animation-delay:' + x % 3 * 0.3 + 's"');
    s += P.bush(9, 23, 0.9, '#5fae6a') + P.bush(91, 23, 0.9, '#5fae6a') + P.flag(93.5, 19, 0.9, '#ff5d73') + D.rect(-2, 22.4, 104, 2.4, '#8d93b5', 1.2) + D.rect(-2, 22.4, 104, 0.8, '#c9cfe6', 0.4) + D.rect(-1, 24.6, 102, 5.6, b.url, 1) + D.rect(-1, 24.6, 102, 1.4, GOLD, 0.6);
    for (x = 0; x < 13; x++) s += D.rect(3 + x * 7.6, 26.8, 3.2, 2.2, '#f7c86a', 1, 'opacity=".8"');
    for (f = 9; f >= 0; f--) {
      c = FLOORS[f]; t = yb(f) - RH / 2; g = P.grad([P.dark(c[0], 0.1), c[0], P.light(c[0], 0.3)]); k = P.grad([P.light(c[1], 0.2), c[1], P.dark(c[1], 0.2)]);
      s += g.def + k.def + D.rect(0, t, 100, RH + 0.1, g.url) + D.path([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (q) { return 'M' + (X0 + q * CW) + ' ' + (t + 6.6) + 'v8'; }).join(''), 'none', 'stroke="#ffffff" stroke-width="1" opacity=".6"') + D.rect(0, t, 100, 0.9, P.dark(c[0], 0.3), 0, 'opacity=".55"');
      s += D.rect(0, t + 14.5, 100, 1.5, c[1]) + D.rect(0, t + 14.5, 100, 0.45, P.light(c[1], 0.5));
      for (z = 0; z < 10; z++) {
        x = xs(z); w = (f * 7 + z * 5) % 11; s += D.path('M' + (x - 2.9).toFixed(2) + ' ' + (t + 14.6) + 'v-6.4q0 -2.1 2.1 -2.1h1.6q2.1 0 2.1 2.1v6.4z', k.url, 'stroke="' + P.dark(c[1], 0.35) + '" stroke-width=".35"') + D.path('M' + (x - 1.7).toFixed(2) + ' ' + (t + 8.4) + 'h3.4v1.9h-3.4zM' + (x - 1.7).toFixed(2) + ' ' + (t + 11.2) + 'h3.4v2h-3.4z', P.light(c[1], 0.3), 'opacity=".55"') + D.circ(x + 2, t + 11, 0.42, '#ffe08a');
        s += D.rect(x - 3.7, t + 1.2, 7.4, 4.5, '#fffdf6', 1.4, 'stroke="' + c[1] + '" stroke-width=".3"');
        if (w === 1) s += D.path('M' + (x + 2) + ' ' + (t + 14.4) + 'l-.5 -2.4M' + (x + 2) + ' ' + (t + 14.4) + 'l.7 -2.6M' + (x + 2) + ' ' + (t + 14.4) + 'l0 -3', 'none', 'stroke="#4d9a4a" stroke-width=".55"') + D.rect(x + 1.2, t + 13.4, 1.7, 1.2, '#b5703c', 0.3);
        if (w === 4) s += D.oval(x - 1, t + 14.2, 0.95, 0.5, '#5b4a7a') + D.oval(x + 1, t + 14.3, 0.95, 0.5, '#5b4a7a');
      }
      s += D.circ(6.2, t + 8.3, 5.3, 'rgba(60,20,60,.22)') + D.circ(6.2, t + 7.8, 5.3, r.url) + D.circ(6.2, t + 7.8, 4.6, '#fffaf0');
    }
    // the front steps and the garden
    t = ROOF + 160; g = P.grad(['#6cbf6a', '#3f8f5a']); s += g.def + D.rect(-1, t, 102, LAND, g.url) + D.path('M30 ' + t + 'h40l9 ' + LAND + 'h-58z', '#f3dcb6') + D.rect(24, t, 52, 2.2, '#c98aa8', 0.6) + D.rect(20, t + 2.2, 60, 2.2, '#a8688c', 0.6) + D.path('M44 ' + t + 'h12l3 ' + LAND + 'h-18z', '#d63f5c');
    s += P.lamp(16, t + 14, 0.7) + P.lamp(84, t + 14, 0.7) + P.bush(6, t + 8, 0.8, '#4fa85c') + P.bush(94, t + 8, 0.8, '#4fa85c'); [[9, '#ff7aa2'], [25, '#ffd23f'], [75, '#b388eb'], [91, '#ff9f43']].forEach(function (q) { s += P.flower(q[0], t + 21, 0.8, q[1]); });
    return s;
  };
  // all the numbers. all: whole room numbers and "4 tens" (while teaching). Later the floor says 40 and the door says 7
  var signs = function (all) {
    var s = '', f, z, t; for (f = 0; f < 10; f++) { t = yb(f) - RH / 2; s += K.txt(6.2, t + (all ? 8.4 : 9.8), f * 10, 5.2, TEN) + (all ? K.txt(6.2, t + 11, f + (f === 1 ? ' ten' : ' tens'), 2.3, TEN) : ''); for (z = 0; z < 10; z++) s += K.txt(xs(z), t + 5, two(f * 10 + z, all), 4.1); }
    return s;
  };

  // ------------------------------------------------------------ who lives here
  // hungry guests: [picture, name, she or he, food, what it is called]
  var HUNGRY = [['🦛', 'Hippo', 'His', '🍕', 'pizza'], ['🦙', 'Llama', 'Her', '🍝', 'spaghetti'], ['🐲', 'Dragon', 'His', '🍨', 'ice cream'], ['🐘', 'Elephant', 'Her', '🍩', 'a donut'], ['🦄', 'Unicorn', 'Her', '🧁', 'a cupcake'], ['🦒', 'Giraffe', 'His', '🍉', 'melon']];
  var bubbles = function (l) { return l.map(function (q) { return D.circ(q[0], q[1], q[2], 'rgba(255,255,255,.55)', 'stroke="#ffffff" stroke-width=".4"') + D.circ(q[0] - q[2] * 0.35, q[1] - q[2] * 0.35, q[2] * 0.22, '#ffffff'); }).join(''); };
  var tub = function (y) { var g = P.grad(['#ffffff', '#d9e3f2']); return g.def + D.path('M-15 ' + y + 'h30q0 13 -8 13h-14q-8 0 -8 -13z', g.url, 'stroke="#b9c6dc" stroke-width=".5"') + D.rect(-16.5, y - 1.6, 33, 3.2, '#ffffff', 1.6, 'stroke="#b9c6dc" stroke-width=".5"') + D.circ(-8, y + 14, 1.6, GOLD) + D.circ(8, y + 14, 1.6, GOLD); };
  // the ones who did not order: [name, what they are doing, the picture around 0, 0 (floor at 24)]
  var BUSY = [
    ['Penguin', 'is in the bath!', function () { return D.pic('🐧', 0, -3, 26) + D.path('M-7 -11q0 -8 7 -8t7 8z', '#ff8fb3') + D.rect(-8, -12, 16, 2.4, '#ffc2d6', 1.2) + [[-3, -15], [2, -16], [4, -13.4]].map(function (q) { return D.circ(q[0], q[1], 0.8, '#ffffff'); }).join('') + tub(8) + bubbles([[-11, 5, 3], [-5, 6, 2.4], [7, 5.4, 3], [12, 3, 2], [-13, -4, 1.6], [13, -8, 2]]); }],
    ['Octopus', 'has four toothbrushes!', function () { return D.pic('🪥', -13, -6, 13, 'transform="rotate(20 -13 -6)"') + D.pic('🪥', 13, -8, 13, 'transform="rotate(80 13 -8)"') + D.pic('🐙', 0, 4, 32) + D.pic('🪥', -12, 13, 12, 'transform="rotate(-20 -12 13)"') + D.pic('🪥', 12, 12, 12, 'transform="rotate(100 12 12)"') + bubbles([[-2, 9, 2.4], [2, 10, 2.8], [0, 13, 2], [9, -16, 1.6], [-8, -18, 1.4]]); }],
    ['Ghost', 'is washing his sheet!', function () { return D.pic('👻', 0, -4, 28, 'class="k-bob"') + D.pic('🧼', -12, 2, 9) + tub(10) + bubbles([[-10, 7, 3], [-3, 8, 3.4], [5, 7, 3], [11, 6, 2.4], [14, -6, 1.8], [-14, -10, 2]]); }],
    ['Rex', 'cannot find his hat!', function () { return D.pic('🦖', 0, 5, 36) + D.pic('🎩', -4, -13.5, 13, 'transform="rotate(-12 -4 -13)"') + K.txt(12, -12, '?', 9, '#ffffff') + K.txt(-15, -4, '?', 7, '#ffffff'); }],
    ['Whale', 'is stuck in the tub!', function () { return D.pic('🐳', 0, -5, 33) + tub(9) + D.pic('💦', 14, -14, 8); }],
    ['Flamingo', 'is dancing!', function () { return D.line(8, -26, 8, -18, '#cfd6ea', 0.5) + D.pic('🪩', 8, -14, 12) + D.pic('🦩', -2, 6, 34, 'class="k-shake" style="animation-iteration-count:6"') + D.pic('🎵', -13, -12, 8) + D.pic('🎵', 13, 2, 6); }],
    ['Snail', 'is still on the way to the door!', function () { return D.path('M-19 24L-6 2h12l13 22z', '#c65a72') + D.path('M-14 24L-4 2h8l10 22z', '#e58a9a') + D.pic('🐌', 1, 5, 11) + D.pic('💨', 9, 6, 5); }],
    ['Koala', 'is fast asleep!', function () { return D.rect(-17, 6, 34, 15, '#8a5a3a', 2) + D.oval(0, 6, 13, 5, '#ffffff') + D.pic('🐨', 0, -1, 19) + D.path('M-16 10q16 -6 32 0v11h-32z', '#6f8fe0') + D.path('M-16 10q16 -6 32 0', 'none', 'stroke="#ffffff" stroke-width="1.4"') + D.pic('💤', 11, -14, 13); }]
  ];
  // the door from close by. o: ok (the right one), who, bell (the bellhop)
  var closeup = function (n, o) {
    var c = FLOORS[fl(n)], w = P.grad([P.light(c[0], 0.3), c[0]]), i = P.grad(o.ok ? ['#ffb36b', '#ffe3a8'] : ['#5a4a94', '#9a7fc8']), d = P.grad([P.light(c[1], 0.25), P.dark(c[1], 0.15)], 'flat'), g = HUNGRY[o.who], s = w.def + i.def + d.def + D.rect(0, 23, 100, 102, 'rgba(34,14,52,.55)');
    s += '<g transform="translate(0 24.6)"><g class="k-pop">' + D.rect(13, 4, 74, 82, w.url, 5, 'stroke="#ffffff" stroke-width="1.2"') + D.path('M20 22v60M27 22v60M73 22v60M80 22v60', 'none', 'stroke="#ffffff" stroke-width="1.6" opacity=".5"') + D.rect(13.6, 80, 72.8, 5.4, c[1], 3);
    s += D.rect(29.4, 18.600, 41.2, 62, P.dark(c[1], 0.3), 3) + D.rect(31.4, 20.6, 37.2, 60, i.url, 2) + D.poly([[31.4, 73], [68.6, 73], [68.6, 80.6], [31.4, 80.6]], o.ok ? '#d98a4a' : '#6b4f8c', 'opacity=".55"');
    s += '<g transform="translate(50 56)">' + (o.ok ? P.glow(0, 0, 26, '#fff3c0', 0.8) + D.pic(g[0], g[1] === 'Giraffe' ? 2 : 0, 6, g[1] === 'Giraffe' ? 42 : 34, 'class="k-bob"') + D.pic('💖', 13, -20, 8, 'class="k-bob"') + D.pic('💖', -13, -14, 6, 'class="k-bob" style="animation-delay:.4s"') : BUSY[o.who][2]()) + '</g>';
    // the open door, the number over it, and our bellhop outside
    s += D.poly([[31.4, 20.6], [20.5, 16.6], [20.5, 85], [31.4, 80.6]], d.url, 'stroke="' + P.dark(c[1], 0.4) + '" stroke-width=".5"') + D.poly([[29.4, 27], [23, 25], [23, 46], [29.4, 47]], P.light(c[1], 0.4), 'opacity=".45"') + D.poly([[29.4, 52], [23, 51.6], [23, 75], [29.4, 73]], P.light(c[1], 0.4), 'opacity=".45"') + D.circ(22.6, 49.5, 1.1, '#ffe08a');
    s += D.rect(37, 7, 26, 10.4, '#fffdf6', 3.4, 'stroke="' + GOLD + '" stroke-width="1"') + K.txt(50, 15.2, two(n, true), 8.6) + hop(76.5, 73, 1.75, o.bell) + (o.ok ? D.pic(g[3], 63.5, 70, 13) : cloche(66.5, 76, 1.5)) + '</g></g>';
    return s;
  };
  var hop = function (x, y, s, e) { return P.at(x, y, s, '<g data-l="hop">' + D.path('M-2.900 4.600q0 -3 2.900 -3t2.900 3v2.800h-5.800z', '#c92a4b') + D.circ(0, 4, 0.45, '#ffe08a') + D.circ(0, 5.600, 0.45, '#ffe08a') + D.pic(e, 0, 0, 7.600) + '<g data-l="hat">' + D.rect(-2.300, -5.300, 4.600, 2.300, '#c92a4b', 0.6) + D.rect(-2.500, -3.500, 5, 0.900, '#ffd45c', 0.45) + D.circ(0, -5.500, 0.5, '#ffd45c') + '</g></g>'); };
  var cloche = function (x, y, s) { var g = P.grad(['#ffffff', '#c3cbdf', '#8d97b5']); return P.at(x, y, s, g.def + D.path('M-3 0q0 -3.400 3 -3.400t3 3.400z', g.url, 'stroke="#7a84a3" stroke-width=".25"') + D.circ(0, -3.700, 0.5, '#8d97b5') + D.rect(-3.700, 0, 7.400, 0.7, '#e8edf8', 0.35, 'stroke="#7a84a3" stroke-width=".2"')); };
  // the glass elevator, 13 wide and 17 tall around 0, 0. sign: what its little display says
  var lift = function (e, sign, arrows) {
    var g = P.grad(['#ffe9a8', GOLD, '#a86f1c']), a = function (x, y, r) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + r + ')"' + (arrows ? ' class="k-glow"' : '') + '>' + D.path('M0 -1.500l2 2.600h-4z', '#ffffff', 'stroke="#8c4f9d" stroke-width=".7"') + '</g>'; };
    return '<svg viewBox="-6.5 -8.5 13 17" style="width:100%;height:100%;overflow:visible;pointer-events:none;display:block"><g data-l="lift">' + g.def + D.rect(-5.200, -3.400, 10.400, 10.800, 'rgba(205,240,255,.62)', 1) + D.poly([[-4, -3.400], [-1, -3.400], [-4.600, 7.400], [-5, 7.400], [-5, 0]], '#ffffff', 'opacity=".5"')
      + hop(-0.900, 0.700, 0.92, e) + cloche(2.900, 6.300, 0.8) + D.path('M-5.300 -3.400v10.800M5.300 -3.400v10.800', 'none', 'stroke="' + g.url + '" stroke-width=".9"') + D.path('M-5.300 -3.400v10.800M5.300 -3.400v10.800', 'none', 'stroke="' + GOLD + '" stroke-width=".8"') + D.rect(-6, 6.900, 12, 1.500, g.url, 0.7) + D.path('M-6 -3.200q0 -5 6 -5t6 5z', g.url, 'stroke="#a86f1c" stroke-width=".3"') + D.rect(-3.700, -7, 7.400, 3.900, '#fffdf6', 1.200, 'stroke="#a86f1c" stroke-width=".35"') + K.txt(0, -3.700, sign, 3.900)
      + a(0, -9.600, 0) + a(0, 9.900, 180) + a(-7.600, 1.500, -90) + a(7.600, 1.500, 90) + '</g></svg>';
  };

  // a bell for every floor: higher up, higher tone. Off when the sound button is off
  var ac = null, tone = function (list) {
    try {
      if (document.querySelector('.lk-mute path[d^="M16 9.5"]')) return; var C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = ac || new C(); if (ac.state === 'suspended') ac.resume(); var t0 = ac.currentTime + 0.01;
      list.forEach(function (n) { var o = ac.createOscillator(), g = ac.createGain(), t = t0 + n[1]; o.type = n[4] || 'sine'; o.frequency.setValueAtTime(n[0], t); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(n[3], t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + n[2]); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + n[2] + 0.03); });
    } catch (e) { /* no sound on this device */ }
  };
  var bell = function (f) { var h = 392 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16, 19, 21][f] / 12); tone([[h, 0, 0.32, 0.2], [h * 2.76, 0, 0.12, 0.05]]); }, clack = function (z) { tone([[620 + z * 26, 0, 0.05, 0.13, 'triangle']]); };
  var knock = function () { tone([[190, 0, 0.09, 0.3, 'triangle'], [180, 0.15, 0.09, 0.3, 'triangle'], [200, 0.3, 0.1, 0.32, 'triangle']]); };

  K.look('hotel', { world: 'none|none|0||bell|2', host: '🛎', fx: 'bell',
    // the cook of the hotel, with a cloche for a hat
    face: function (m) { return D.path('M20 100q0 -26 30 -26t30 26z', '#ffffff') + D.path('M44 76l6 9 6 -9z', '#c92a4b') + D.rect(43, 64, 14, 14, '#c68a5e', 5) + D.path('M29 44q0 -18 21 -18t21 18v8q0 20 -21 20T29 52z', '#e0a377') + D.path('M27 42q-9 -2 -8 -12t13 -8q3 -13 18 -13t18 13q12 -2 13 8t-8 12z', '#ffffff', 'stroke="#d9dfec" stroke-width="1"') + D.rect(28, 36, 44, 9, '#f1f4fb', 3, 'stroke="#d9dfec" stroke-width="1"')
      + (m === 'yay' ? D.path('M36 53q4 -5 8 0M56 53q4 -5 8 0', 'none', 'stroke="#2a1b3d" stroke-width="2.600"') : D.circ(40, 52, 3, '#2a1b3d') + D.circ(60, 52, 3, '#2a1b3d') + D.circ(41, 51, 1, '#ffffff') + D.circ(61, 51, 1, '#ffffff')) + D.path('M37 60q6 -4 13 0 7 -4 13 0 -3 5 -8 3.600 -3 -1 -5 -2 -2 1 -5 2 -5 1.400 -8 -3.600z', '#6b3f2a') + (m === 'oh' ? D.oval(50, 67, 2.600, 3, '#8a2f3a') : D.path('M45 66q5 4 10 0', 'none', 'stroke="#8a2f3a" stroke-width="2"')) + D.circ(33, 58, 3, '#f28b82', 'opacity=".5"') + D.circ(67, 58, 3, '#f28b82', 'opacity=".5"'); },
    art: function (p) {
      var T = p.T, o = p.top, g = P.grad(['#2c2a66', '#6a4c9c', '#d9739a', '#ffb98a']), h = P.grad(['#6f5aa0', '#4d4183']), q = P.grad(['#5fae6a', '#2f7a54']), s = g.def + h.def + q.def + '<rect width="100" height="' + T + '" fill="' + g.url + '"/>', i, x, r;
      for (i = 0; i < 40; i++) s += D.circ(p.rnd() * 100, p.rnd() * (o + 26), 0.15 + p.rnd() * 0.4, '#ffffff', 'opacity="' + (0.4 + p.rnd() * 0.6).toFixed(2) + '"');
      s += P.moon(17, o - 9, 4.6); for (i = 0; i < 9; i++) { x = i * 12 + 3; r = 14 + p.rnd() * 24; s += P.tower(x, o + 92, 9.5, r, i % 2 ? '#56488c' : '#64549c', 0.35, i * 7 + 3); }
      s += D.path('M0 ' + (o + 88) + 'q22 -12 50 -4t50 -6V' + T + 'H0Z', h.url) + D.path('M0 ' + (o + 103) + 'q30 -9 52 -3t48 -3V' + T + 'H0Z', q.url) + P.pine(7, o + 106, 1.3, '#2f7a62') + P.pine(19, o + 103, 1, '#38896c') + P.pine(94, o + 106, 1.4, '#2f7a62') + P.pine(83, o + 102.5, 1, '#38896c') + P.grass(0, T - 1, 100, '#2c6b4a', 40);
      // the clouds the hotel grows into
      return s + '<g opacity=".95">' + P.cloud(8, o - 1, 1.5, '#e8d5f2') + P.cloud(34, o + 1, 1.7, '#f3e2f5') + P.cloud(62, o, 1.6, '#e8d5f2') + P.cloud(90, o + 1, 1.6, '#f3e2f5') + '</g>';
    } });

  S.shell.add('hotel', function (spec) {
    var guest = function (G) { return HUNGRY[(G.index + (G.r.kind === 'find' ? 0 : G.r.big ? 1 : 3)) % HUNGRY.length]; }, count = function (n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); };
    // the elevator first goes up (tens), then along (ones). A lesson stops at every floor, so each ten can be counted
    var way = function (G, goal) { var r = G.r, f = fl(r.start), z = r.start % 10, f1 = fl(goal), out = [], step = G.demo && r.add != null && Math.abs(f1 - f) <= 5 ? 1 : 9; while (f !== f1) { f += Math.max(-step, Math.min(step, f1 - f)); out.push({ drag: 'cab', toXY: [xs(z), ys(f)] }); } if (goal % 10 !== z) out.push({ drag: 'cab', toXY: [xs(goal % 10), ys(f1)] }); return out; };
    return K.build('hotel', spec, {
      picks: ['🐻', '🐸', '🦊', '🐼', '🐱', '🐶'], pickKey: 'bellhops', pickLabel: 'Pick this bellhop', lines: ['Pick a bellhop!', 'The hotel is asleep. Ring the bell 3 times!'], intro: 'Pick a bellhop. Ring the bell!',
      host: '🛎', hostLabel: 'The hotel cook', emoji: '🔔', done: 'Everybody ate. What a hotel!', last: 'Last room. You can do it!', cheerAt: [50, 33], finale: 3400,
      read: function (o, name) {
        var int = function (v) { return typeof v === 'number' && v % 1 === 0; }, from = o.from == null ? 0 : o.from, to = o.to != null ? o.to : from + o.add;
        if (!int(from) || !int(to) || from < 0 || from > 99 || to < 0 || to > 99 || to === from) fail('hotel', name + ' needs `to`, or `from` and `add`, with rooms from 0 to 99');
        if (!int(o.trap) || o.trap < 0 || o.trap > 99 || o.trap === to || o.trap === (o.lobby && o.to == null ? 0 : from)) fail('hotel', name + ' needs a `trap`: a room that is not the answer or the start');
        return { kind: o.to != null ? 'find' : o.add > 0 ? 'more' : 'less', big: o.to == null && Math.abs(o.add) !== 10, from: from, to: to, add: o.to != null ? null : o.add, trap: o.trap, start: o.lobby && o.to == null ? 0 : from };
      },
      data: function (G) { return { at: G.r.start }; },
      say: function (G) { return G.r.add == null ? 'Pull the elevator to the floor. Then slide it to the door.' : 'Pull the elevator! One floor is 10 rooms.'; },
      ask: function (G) { var r = G.r, g = guest(G); return r.add == null ? g[1] + ' wants ' + g[4] + '! Take it to room ' + r.to + '.' : r.big ? g[1] + ' moved from room ' + r.from + '. New room: ' + r.from + (r.add > 0 ? ' + ' + r.add : ' − ' + (-r.add)) + '!' : g[1] + ' moved! ' + g[2] + ' new room is ' + (r.add > 0 ? '10 more than ' : '10 less than ') + r.from + '.'; },
      action: 'Knock!',
      // the example that opens the game: what to do, and what the parts are
      how: function (G) {
        var r = G.r, t = fl(r.to), z = r.to % 10, n = Math.abs(t - fl(r.start));
        if (r.add == null || r.start !== r.from) return ['Pull it up to floor ' + t * 10 + '.', { at: 1, say: z ? 'Now slide along to door ' + z + '.' : 'Door 0 is right here. Knock!' }];
        return ['One floor ' + (r.add > 0 ? 'up is 10 more.' : 'down is 10 less.') + (n > 1 ? ' Pull!' : ''), { at: n, say: 'New floor, same door. Knock!' }];
      },
      // what a tutor would say while the hand plays the same kind of round
      lesson: function (G) {
        var r = G.r, t = fl(r.to), z = r.to % 10, t0 = fl(r.from), n = Math.abs(r.add || 0) / 10, up = r.add > 0, i, list = [], k = Math.abs(t - fl(r.start));
        if (r.add == null) return ['A floor is ten rooms. ' + r.to + ' has ' + count(t, 'ten') + ': ride up ' + t + '.', z ? { at: 1, say: 'That is ' + t * 10 + '. Now the ones: slide ' + count(z, 'door') + '.' } : { at: 1, say: 'That is ' + r.to + '. No ones, so no sliding!' }].concat(z ? [{ at: 2, say: t * 10 + ' and ' + z + ' make ' + r.to + '.' }] : []);
        if (r.start !== r.from) return ['Tens first: ' + count(t0, 'ten') + (up ? ' and ' + n + ' more is ' : ', take ' + n + ' away, is ') + count(t, 'ten') + '.', { at: k, say: z ? 'The ones stay the same. Slide ' + count(z, 'door') + '.' : 'No ones, so no sliding!' }];
        for (i = 1; i <= n; i++) list.push(r.from + (up ? 10 : -10) * i);
        return [n * 10 + ' is ' + count(n, 'ten') + ', and a floor is one ten. ' + (up ? 'Up ' : 'Down ') + count(n, 'floor') + '!'].concat(n > 1 ? [{ at: 1, say: 'Count the floors: ' + list.join(', ') + '.' }] : [], [{ at: n, say: 'The tens changed. The ones stayed ' + z + '.' }]);
      },
      win: function (G) { var r = G.r; return r.add == null ? 'Yes! Room ' + r.to + ': floor ' + fl(r.to) * 10 + ', door ' + r.to % 10 + '.' : 'Yes! ' + r.from + (r.add > 0 ? ' + ' + r.add : ' − ' + (-r.add)) + ' = ' + r.to + '. Same door, new floor.'; },
      why: function (G) { return G.r.add == null ? 'The first digit is the floor (tens). The last digit is the door (ones).' : 'Tens change the floor. Ones change the door. Which do you need here?'; },
      steps: function (G, slip) { return way(G, slip ? G.r.trap : G.r.to); },
      check: function (r, d) { return d.at === r.to; }, trap: function (r, d) { return d.at === r.trap; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, G = X.G, me = guest(G), box = st.sprite({ html: '', w: 100, h: 124, x: 50, y: 62, z: 3, label: 'The hotel: ten floors with ten rooms each' }), top = st.sprite({ html: '', w: 100, h: 40, x: 50, y: 20, z: 3 });
        var show = null, big = K.view(X, 0, 24, 100, 100, 30, true), hold = null, vel = 0, hat = 0, rung = X.gate ? 0 : 3, party = false, numbers = null, dyn = '', dir = null;
        box.el.style.pointerEvents = top.el.style.pointerEvents = 'none';
        box.set({ html: '<div style="position:absolute;left:0;right:0;top:23cqw;bottom:0;overflow:hidden"><div style="position:absolute;left:0;top:-23cqw;width:100%;height:124cqw"><div data-l="house" style="position:absolute;left:0;top:0;width:100cqw;height:' + (ROOF + 160 + LAND) + 'cqw;transform-origin:0 0;will-change:transform"><svg viewBox="0 0 100 ' + (ROOF + 160 + LAND) + '" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible">' + house() + '<g data-l="signs"></g></svg><svg viewBox="0 0 100 ' + (ROOF + 160 + LAND) + '" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible"><g data-l="dyn"></g></svg></div><div data-l="rope" style="position:absolute;left:0;top:0;width:.7cqw;height:10cqw;margin-left:-.35cqw;background:linear-gradient(90deg,#8a6a3a,#ffe9a8,#8a6a3a)"></div></div></div>', w: 100, h: 124 });
        top.set({ html: '<svg viewBox="0 0 100 40" style="width:100%;height:100%;overflow:visible"><g data-l="c1" style="will-change:transform">' + P.cloud(-1, 24.4, 1.2, '#e8d5f2') + P.cloud(14, 25, 1.1, '#f8ecf8') + P.cloud(29, 24.4, 1.2, '#ead9f4') + P.cloud(43, 25, 1.1, '#f8ecf8') + '</g><g data-l="c2" style="will-change:transform">' + P.cloud(57, 24.6, 1.2, '#ead9f4') + P.cloud(71, 25, 1.1, '#f8ecf8') + P.cloud(86, 24.4, 1.2, '#e8d5f2') + P.cloud(100, 25, 1.1, '#f8ecf8') + '</g></svg>', w: 100, h: 40 });
        var part = function (sp, n) { return sp.el.querySelector('[data-l="' + n + '"]'); }, H = part(box, 'house'), SG = part(box, 'signs'), DY = part(box, 'dyn'), RP = part(box, 'rope'), C1 = part(top, 'c1'), C2 = part(top, 'c2');
        // where the camera and the elevator are (now), and where they are going (goal). o: 1 is the whole hotel seen from the garden
        var goal = { f: fl(d.at), z: d.at % 10, o: X.gate ? 1 : 0 }, now = { f: goal.f, z: goal.z, o: goal.o };
        var cab = X.g(st.sprite({ id: 'cab', html: '', w: 13, h: 17, x: xs(now.z), y: ys(now.f), z: 12, drag: 'free', label: 'The elevator. Pull it up, down or sideways' })), LF = null; cab.el.style.transition = 'opacity .2s'; cab.el.style.touchAction = 'none';
        var place = function () {
          var s = 1 - now.o * (1 - SMALL), x = now.o * (50 - 50 * SMALL), y = (ys(now.f) - yb(now.f)) * (1 - now.o) + 25 * now.o, cx = x + s * xs(now.z), cy = y + s * yb(now.f), roof = y + s * 23, k = Math.max(now.o, Math.min(1, Math.max(0, now.f - 6.4) / 2));
          H.style.transform = 'translate(' + x.toFixed(3) + 'cqw,' + y.toFixed(3) + 'cqw) scale(' + s.toFixed(4) + ')'; roof = Math.max(0, roof);
          RP.style.transform = 'translate(' + cx.toFixed(3) + 'cqw,' + roof.toFixed(3) + 'cqw) scale(1,' + (Math.max(0, cy - 7.6 * s - roof) / 10).toFixed(4) + ')'; RP.style.transformOrigin = '0 0'; RP.style.opacity = X.started() ? 1 : 0;
          C1.style.transform = 'translateX(' + (-62 * k).toFixed(2) + 'px)'; C2.style.transform = 'translateX(' + (62 * k).toFixed(2) + 'px)';
          cab.x = cx; cab.y = cy; cab.el.style.setProperty('--x', cx.toFixed(3)); cab.el.style.setProperty('--y', cy.toFixed(3));
          if (LF) { LF.setAttribute('transform', 'scale(' + s.toFixed(3) + ')'); var h = part(cab, 'hat'), b = part(cab, 'hop'); if (h) h.setAttribute('transform', 'translate(0 ' + (-hat).toFixed(2) + ') rotate(' + (hat * 5).toFixed(1) + ')'); if (b) b.setAttribute('transform', 'translate(0 ' + Math.max(0, vel * 0.05).toFixed(2) + ') scale(1 ' + (1 - Math.min(0.16, Math.max(0, vel) * 0.012)).toFixed(3) + ')'); }
        };
        var on = false, t0 = 0, tick = function (t) {
          if (!box.el.isConnected) { on = false; return; } var dt = Math.min(0.05, t0 ? (t - t0) / 1000 : 0.016), k = 1 - Math.exp(-dt * (hold ? 26 : 13)), kz = 1 - Math.exp(-dt * 6), f0 = now.f; t0 = t;
          now.f += (goal.f - now.f) * k; now.z += (goal.z - now.z) * k; now.o += (goal.o - now.o) * kz; vel += ((now.f - f0) / dt - vel) * 0.3; hat += (Math.max(0, Math.min(5, -vel * 0.5)) - hat) * 0.25;
          var far = Math.abs(goal.f - now.f) + Math.abs(goal.z - now.z) + Math.abs(goal.o - now.o); if (far < 0.004 && Math.abs(vel) < 0.05 && hat < 0.03) { now.f = goal.f; now.z = goal.z; now.o = goal.o; vel = hat = 0; on = false; place(); return; }
          place(); window.requestAnimationFrame(tick);
        };
        var go = function () { if (fx.calm) { now.f = goal.f; now.z = goal.z; now.o = goal.o; place(); return; } if (!on) { on = true; t0 = 0; window.requestAnimationFrame(tick); } };
        // the elevator is at another room: ring, count, and look
        var to = function (n) {
          if (n === d.at) return; var f0 = fl(d.at), f1 = fl(n), z0 = d.at % 10, z1 = n % 10, q; d.at = n; d.moved = true; show = null;
          if (f1 !== f0) { bell(f1); if ((X.teach >= 1 || X.help) && (q = f1 - fl(r.start))) fx.note(st, xs(z0) + (z0 < 5 ? 13 : -13), ys(f1) - 3, (q > 0 ? '+' : '−') + Math.abs(q) * 10, '#ffb068'); } if (z1 !== z0) { clack(z1); if ((X.teach >= 1 || X.help) && (q = z1 - r.start % 10)) fx.note(st, xs(z1), ys(f1) - 11, (q > 0 ? '+' : '−') + Math.abs(q), '#9ad0ff'); }
        };
        var fresh = function () { X.wave += 1; X.say(X.askFor()); show = null; }, live = function () { return X.started() && !X.won() && !X.busy && !st.locked; };
        // hands: take hold of the elevator. It runs on rails, so it goes up and down or sideways, never both at once
        var stick = function (v, a, b) { v = Math.max(a, Math.min(b, v)); var n = Math.round(v), q = v - n; return n + (q < 0 ? -1 : 1) * Math.pow(Math.abs(q) * 2, 1.7) / 2; };
        cab.el.addEventListener('pointerdown', function (e) { if (!live() || e.button > 0) return; var p = st.toUnits(e.clientX, e.clientY); hold = { x: p.x, y: p.y, ox: xs(d.at % 10) - p.x, oy: ys(fl(d.at)) - p.y, f: fl(d.at), z: d.at % 10, dir: null }; fresh(); X.draw(); });
        cab.el.addEventListener('pointermove', function (e) {
          if (!hold) return; var p = st.toUnits(e.clientX, e.clientY), dx = Math.abs(p.x - hold.x), dy = Math.abs(p.y - hold.y), f = (96 - p.y - hold.oy) / 6.2, z = (p.x + hold.ox - X0) / CW - 0.5;
          if (!hold.dir && Math.max(dx, dy) > 1.3) hold.dir = dy >= dx ? 'v' : 'h';
          if (hold.dir === 'v' && Math.abs(z - hold.z) > 1.2) { hold.dir = 'h'; hold.f = Math.round(goal.f); } else if (hold.dir === 'h' && Math.abs(f - hold.f) > 1.6) { hold.dir = 'v'; hold.z = Math.round(goal.z); }
          if (hold.dir === 'v') { goal.f = stick(f, 0, 9); goal.z = hold.z; } else if (hold.dir === 'h') { goal.z = stick(z, 0, 9); goal.f = hold.f; }
          var was = d.at; to(Math.round(goal.f) * 10 + Math.round(goal.z)); if (d.at !== was) { X.draw(); st.changed(); } go(); place();
        });
        ['pointerup', 'pointercancel'].forEach(function (t) { cab.el.addEventListener(t, function () { if (!hold) return; hold = null; goal.f = fl(d.at); goal.z = d.at % 10; go(); place(); X.draw(); }); });
        // or tap it to pick it up, and tap a door: it rides there
        st.el.addEventListener('click', function (e) { if (e.target !== st.el || !live()) return; var p = st.toUnits(e.clientX, e.clientY); if (p.y < 26) return; if (st.picked !== cab) { K.nope(st, p.x, p.y); return; } var f = fl(d.at), q = Math.max(0, Math.min(9, f + Math.round((ys(f) - p.y) / RH))), z = Math.max(0, Math.min(9, Math.floor((p.x - X0) / CW))); fresh(); to(q * 10 + z); goal.f = q; goal.z = z; go(); X.draw(); st.changed(); }, true);
        // the four arrows on it, for keyboards
        var go1 = function (dv, edge) { return function () { show = null; if (edge(d.at)) { sound('no'); return; } to(d.at + dv); goal.f = fl(d.at); goal.z = d.at % 10; go(); }; }, HOT = { west: [-10.6, 0], east: [10.6, 0], south: [0, 12.2], north: [0, -12.6] };
        K.hot(X, 'west', 20, 60, 9.6, 9.6, 'One door back', go1(-1, function (n) { return n % 10 === 0; })); K.hot(X, 'east', 40, 60, 9.6, 9.6, 'One door along', go1(1, function (n) { return n % 10 === 9; }));
        K.hot(X, 'south', 60, 60, 9.6, 9.6, 'Down one floor', go1(-10, function (n) { return n < 10; })); K.hot(X, 'north', 80, 60, 9.6, 9.6, 'Up one floor', go1(10, function (n) { return n >= 90; }));
        X.play({ emoji: '🛎', size: 14, x: 50, y: 86, label: 'The desk bell', onTap: function (n) { sound('ding'); rung = n; fx.boom(st, 'ring', 50, 84, { colors: ['#ffe9a8'], size: 1.4 }); fx.boom(st, 'star', 50, 82, { n: 8 }); } });
        if (!X.memo.rooms) X.memo.rooms = [];
        // everything on the walls that changes
        var walls = function () {
          var s = '', f, t, i, all = X.teach >= 1 || X.help || X.won(), f0 = fl(r.start), z0 = r.start % 10, f1 = fl(d.at), z1 = d.at % 10, up = f1 > f0 ? 1 : -1, si = z1 > z0 ? 1 : -1;
          for (f = 0; f < 10; f++) if (rung < 3 && f >= [0, 3, 7][rung] ) { t = yb(f) - RH / 2; s += D.rect(0, t, 100, RH + 0.1, '#1d1442', 0, 'opacity=".72"') + D.pic('💤', 18 + (f * 37) % 70, t + 8, 9, 'class="k-bob"'); }
          X.memo.rooms.concat(party && !X.demo ? [] : []).forEach(function (q) { var x = xs(q[0] % 10), y = yb(fl(q[0])) - RH / 2; s += D.path('M' + (x - 2.9) + ' ' + (y + 14.6) + 'v-6.400q0 -2.100 2.100 -2.100h1.600q2.100 0 2.100 2.100v6.400z', '#fff0b8') + P.glow(x, y + 10, 9, '#fff0b0', 0.7) + D.pic(HUNGRY[q[1]][0], x, y + 10.4, 8, 'class="k-bob"') + D.pic('💖', x + 3.2, y + 6.6, 2.8); });
          if (party) for (f = 0; f < 10; f++) for (i = 0; i < 3; i++) { t = xs((f * 3 + i * 4 + 1) % 10); s += P.glow(t, yb(f) + 2, 7, '#fff0b0', 0.55) + D.pic(['🐧', '🐙', '👻', '🦖', '🐳', '🦩', '🐌', '🐨', '🦛', '🦙'][(f * 3 + i) % 10], t, yb(f) + 2.6, 8.4, 'class="k-bob" style="animation-delay:-' + (f * 0.37 + i * 0.51).toFixed(2) + 's"'); }
          if (!X.started() || party) return s;
          s += D.circ(6.2, yb(f1) - 0.2, 5.6, 'none', 'stroke="#ff7a1a" stroke-width="1.1" class="k-glow"');
          // the way ridden so far, from the open door it began at: +10 for every floor, +1 for every door
          if (d.at !== r.start) {
            s += D.rect(xs(z0) - 3.2, yb(f0) - 2.4, 6.4, 9.2, '#7a63b8', 1.4) + D.pic(r.add == null || r.start !== r.from ? '🛎' : '🧳', xs(z0), yb(f0) + 3, 5.6); if (all) s += '<g class="k-glow">' + D.rect(xs(z0) - 4, yb(f0) - 7.1, 8, 5.1, 'none', 1.6, 'stroke="#ff7a1a" stroke-width=".8"') + '</g>';
            for (f = Math.min(f0, f1) + 1; f <= Math.max(f0, f1); f++) s += D.line(xs(z0), yb(f) - 1.6, xs(z0), yb(f) + 8.6, '#ff9a4a', 0.9, 'stroke-dasharray="1.5 1.8"'); if (z1 !== z0) s += D.line(xs(z0), yb(f1) + 3.4, xs(z1), yb(f1) + 3.4, '#4f9fe8', 0.9, 'stroke-dasharray="1.5 1.8"');
            for (f = f0; f !== f1; f += up) { t = yb(Math.max(f, f + up)) + RH / 2 - 1.5; s += all ? pill(xs(z0), t, 8.2, 4, (up > 0 ? '+' : '−') + '10', 3, '#f0762b') : D.circ(xs(z0), t, 1.3, '#ff9a4a', 'stroke="#ffffff" stroke-width=".4"'); }
            for (i = z0; i !== z1; i += si) { t = (xs(i) + xs(i + si)) / 2; s += all ? pill(t, yb(f1) + 3.4, 5.6, 3.6, (si > 0 ? '+' : '−') + '1', 2.8, '#2f80d0') : D.circ(t, yb(f1) + 3.4, 1, '#4f9fe8', 'stroke="#ffffff" stroke-width=".4"'); }
          }
          // which way to pull
          if (dir) { var v = dir[0], h = dir[1]; for (i = 1; i <= 3; i++) s += '<g class="k-glow" style="animation-delay:' + i * 0.18 + 's" transform="translate(' + (xs(z1) + h * (8 + i * 4.4)) + ' ' + (yb(f1) - v * (9 + i * 4.4)) + ') rotate(' + (v ? v > 0 ? 0 : 180 : h > 0 ? 90 : -90) + ')">' + D.path('M-3.4 1.800L0 -1.600l3.400 3.400', 'none', 'stroke="#ffffff" stroke-width="2.600"') + D.path('M-3.4 1.800L0 -1.600l3.400 3.400', 'none', 'stroke="#ff7a1a" stroke-width="1.500"') + '</g>'; }
          return s;
        };
        var where = function () { var dt = fl(r.to) - fl(d.at), dz = r.to % 10 - d.at % 10; return dt ? [dt > 0 ? 1 : -1, 0] : dz ? [0, dz > 0 ? 1 : -1] : null; }, face = '';
        var slip = function () {
          var n = Math.abs(r.add || 0) / 10, df = fl(d.at) - fl(r.start), dz = d.at % 10 - r.start % 10, t = fl(r.to), z = r.to % 10, up = r.add > 0;
          if (r.add == null || r.start !== r.from) { if (r.add != null) return 'Tens first! Count the tens in ' + r.from + (up ? ' + ' : ' − ') + n * 10 + '.'; if (fl(d.at) === z && d.at % 10 === t) return d.at + ' has ' + count(z, 'ten') + '. ' + r.to + ' has ' + count(t, 'ten') + '!'; return fl(d.at) === t ? 'Good floor! Now find door ' + z + '.' : 'First the tens: floor ' + t * 10 + '. Then door ' + z + '.'; }
          if (!df && dz) return 'That was only ' + count(Math.abs(dz), 'one') + '. ' + n * 10 + ' is ' + count(n, 'floor') + '!'; if (!dz) return df * r.add < 0 ? (up ? 'More' : 'Less') + ' goes ' + (up ? 'up' : 'down') + '!' : 'You rode ' + count(Math.abs(df), 'floor') + '. ' + n * 10 + ' is ' + count(n, 'floor') + '!'; return 'Only the floor changes. Stay at door ' + z + '!';
        };
        place();
        return {
          picked: function () { face = ''; },
          begin: function () { rung = 3; goal.o = 0; go(); },
          draw: function () {
            var all = X.teach >= 1 || X.help || X.won(), h; dir = X.started() && !X.won() && !hold && !X.demo && !show && (X.teach >= 2 || (X.teach >= 1 && !d.moved)) ? where() : null;
            if (numbers !== all) { numbers = all; SG.innerHTML = signs(all); }
            h = walls(); if (h !== dyn) { dyn = h; DY.innerHTML = h; }
            h = lift(X.pick(), two(d.at, all), X.teach >= 1 && !d.moved); if (h !== face) { face = h; cab.set({ html: h, w: 13, h: 17 }); LF = part(cab, 'lift'); place(); }
            big.set(show ? closeup(show[0], { ok: show[1], who: show[2], bell: X.pick() }) : '');
            if (!X.started()) { X.go(null); return; }
            var x = xs(d.at % 10), y = ys(fl(d.at)); Object.keys(HOT).forEach(function (id) { st.sprites[id].moveTo(Math.max(5, Math.min(95, x + HOT[id][0])), y + HOT[id][1], { jump: true }); });
            X.go(show || party ? [50, 117, 52, 10.6] : [x < 57 ? x + 24.5 : x - 24.5, y + 16.4, 36, 10.4], 'Knock!');
          },
          point: function () { return X.started() && !hold && !show && (X.teach >= 2 || (X.teach >= 1 && !d.moved)) && where() ? [xs(d.at % 10) - 1, ys(fl(d.at)) + 3] : null; },
          miss: function () {
            var a = d.at, who = X.memo.oops = X.memo.oops == null ? (fl(r.to) + (r.kind === 'find' ? 0 : 3)) % BUSY.length : (X.memo.oops + 1) % BUSY.length, b = BUSY[who]; show = [d.at, false, who]; knock(); fx.shake(st, 0.6); X.say('Oops, room ' + a + '! ' + b[0] + ' ' + b[1]);
            X.later(3400, function () { show = null; X.say(X.solo ? 'That was room ' + a + '. Look at the way you rode!' : slip()); }); X.later(8200, function () { X.say(X.askFor()); });
          },
          win: function () {
            var g = HUNGRY.indexOf(me); show = [d.at, true, g]; knock(); if (!X.demo) X.memo.rooms.push([d.at, g]); X.say(r.add == null ? 'Yum! ' + (r.to % 10 && r.to > 9 ? fl(r.to) * 10 + ' and ' + r.to % 10 + ' is room ' + r.to + '!' : 'Room ' + r.to + '!') : 'Yum! ' + r.from + (r.add > 0 ? ' + ' + r.add : ' − ' + (-r.add)) + ' is room ' + r.to + '!');
            fx.boom(st, 'confetti', 50, 60, { n: 40 }); fx.fly(st, me[3], [66, 92], [50, 80], { size: 14, ms: 700, high: 22, then: function () { fx.boom(st, 'star', 50, 80, { n: 14 }); } });
            // the last one: step back into the garden and look at the whole hotel
            if (!X.demo && X.index === X.total - 1) X.sk.after(2300, function () { show = null; party = true; goal.o = 1; go(); X.draw(); fx.finale(X, ['#ffd23f', '#ff8fb3', '#9ad0ff', '#ffffff']); });
          }
        };
      }
    });
  });
})();
