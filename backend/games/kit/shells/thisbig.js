/* Sidekick game shell: thisbig. THIS Big: one beach, crabs with rubber arms who brag, and big things on holiday. It sits on core.js, look.js, pieces.js.
     brag: [[9, 'in'], [2, 'ft']]            two or three crabs say how long their fish was. Pull the claws of each one apart until they show it. Everything
                                             is to scale (one inch is 2 units, less when somebody is longer than 42 inches), and the button, the shoe and the bat
                                             below too. Units: in, ft, yd, cm, m, 2 inches to 10 feet (3 m), the longest at most 40 times the shortest.
                                             The trap makes itself: the crab with the bigger NUMBER gets the wider arms. So a small number of big units must be in it
     towel: 'couch', photo: [3, 'in']        a thing comes to lie in the sun. Pull its towel: the farther, the more the whole beach zooms out. How long is the REAL
                                             one? Things: couch car bus bathtub guitar bed crayon pencil toothbrush shoe.     trap: as long as in the photo
     towel: 'crayon', photo: [3, 'ft']       the same with a big poster: the real one is much smaller
   Round keys: one of the above; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), treats (six emoji), evening (true: a golden sky), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#3a2a44', late = false, f2 = function (v) { return Math.round(v * 100) / 100; };
  var INCH = { in: 1, ft: 12, yd: 36, cm: 1 / 2.54, m: 39.37 }, WORD = { in: ['inch', 'inches'], ft: ['foot', 'feet'], yd: ['yard', 'yards'], cm: ['centimeter', 'centimeters'], m: ['meter', 'meters'] };
  var long = function (q) { return q[0] * INCH[q[1]]; }, name = function (q) { return q[0] + ' ' + WORD[q[1]][q[0] === 1 ? 0 : 1]; }, ok = function (q) { return Array.isArray(q) && q[0] > 0 && q[0] % 1 === 0 && !!INCH[q[1]]; };

  // ---------------------------------------------------------------- the crabs. The claws hold a space of g units, its middle is on (x, y). The body hangs under it
  var SHELL = ['#f0523d', '#f59a23', '#9b62d6'], WHO = ['Carl', 'Coral', 'Bo'];
  var claw = function (x, y, side, c) { return '<g transform="translate(' + f2(x) + ' ' + f2(y) + ') scale(' + side + ' 1)">' + D.path('M5.200 2.200C5.800 -1.800 3.600 -4.400 .4 -4.200 2 -3.200 2.200 -1.900 1.800 -.8 1.200 -.1 1.400 .8 2.200 1 1.600 2 1 2.600 0 2.900 2.200 4.600 4.700 4.200 5.200 2.200z', c, 'stroke="' + P.dark(c, 0.3) + '" stroke-width=".5"') + D.path('M3.200 -2.800q1.300 .8 1.300 2.600', 'none', 'stroke="#ffffff" stroke-width=".6" opacity=".55"') + '</g>'; };
  var crab = function (x, y, g, k, mood) {
    var c = SHELL[k % 3], d = P.dark(c, 0.28), b = P.grad([P.light(c, 0.35), c, P.dark(c, 0.15)], 'ball'), h = g / 2, by = y + 10.500, s = b.def, wow = mood === 'wow', up = mood === 'love' || mood === 'brag';
    [-1, 1].forEach(function (q) { var cx = x + q * (h + 4.600), sag = Math.max(0, 5 - h * 0.080); s += D.path('M' + f2(x + q * 5) + ' ' + f2(by - 0.500) + 'C' + f2(x + q * Math.max(9, h * 0.450)) + ' ' + f2(by + sag * 0.300) + ' ' + f2(x + q * Math.max(11, h * 0.700 + 3)) + ' ' + f2(y + 5.500) + ' ' + f2(cx) + ' ' + f2(y + 2.200), 'none', 'stroke="' + d + '" stroke-width="2.900"') + D.path('M' + f2(x + q * 5) + ' ' + f2(by - 0.500) + 'C' + f2(x + q * Math.max(9, h * 0.450)) + ' ' + f2(by + sag * 0.300) + ' ' + f2(x + q * Math.max(11, h * 0.700 + 3)) + ' ' + f2(y + 5.500) + ' ' + f2(cx) + ' ' + f2(y + 2.200), 'none', 'stroke="' + c + '" stroke-width="1.900"') + claw(x + q * h, y, q, c); for (var i = 0; i < 3; i++) s += D.path('M' + f2(x + q * (3 + i)) + ' ' + f2(by + 3) + 'q' + q * 2.500 + ' .4 ' + q * (2.500 + i * 0.600) + ' ' + f2(3.200 - i * 0.700), 'none', 'stroke="' + d + '" stroke-width="1.100"'); });
    s += D.oval(x, by + 1, 7, 4.500, b.url, 'stroke="' + d + '" stroke-width=".5"') + D.circ(x - 4.600, by + 2, 0.900, '#ff9fb0', 'opacity=".7"') + D.circ(x + 4.600, by + 2, 0.900, '#ff9fb0', 'opacity=".7"');
    [-1.900, 1.900].forEach(function (q) { s += D.line(x + q, by - 2.500, x + q, by - 4, d, 0.900) + D.circ(x + q, by - 4.600, 1.650, '#ffffff', 'stroke="' + d + '" stroke-width=".3"') + (mood === 'dizzy' ? D.path('M' + f2(x + q - 0.700) + ' ' + f2(by - 5.300) + 'l1.400 1.400m0 -1.400l-1.400 1.400', 'none', 'stroke="#1c2340" stroke-width=".5"') : mood === 'love' ? D.path('M' + f2(x + q - 0.900) + ' ' + f2(by - 4.300) + 'q.9 -1.300 1.800 0', 'none', 'stroke="#1c2340" stroke-width=".6"') : D.circ(x + q, by - 4.900 + (wow ? 0.300 : 0), wow ? 0.500 : 0.900, '#1c2340') + D.circ(x + q - 0.300, by - 5.200, 0.300, '#ffffff')); });
    return s + (wow ? D.oval(x, by + 2.300, 1, 1.200, '#6a2340') : up ? D.path('M' + f2(x - 2.500) + ' ' + f2(by + 1.200) + 'q2.500 3.600 5 0z', '#6a2340') : mood === 'dizzy' ? D.path('M' + f2(x - 2) + ' ' + f2(by + 2.400) + 'q1 -1.100 2 0t2 0', 'none', 'stroke="#6a2340" stroke-width=".7"') : D.path('M' + f2(x - 2) + ' ' + f2(by + 1.500) + 'q2 1.700 4 0', 'none', 'stroke="#6a2340" stroke-width=".7"'));
  };
  // a fish, l units long, around (x, y)
  var FISH = ['#4aa8e0', '#ff7fa8', '#48bf91'], fish = function (x, y, l, k, more, mood) {
    var c = FISH[k % 3], a = P.grad([P.light(c, 0.45), c, P.dark(c, 0.15)]), h = Math.max(1.200, Math.min(6, l * 0.200)), r = l / 2, e = Math.min(1.500, h * 0.300), s = a.def, i;
    s += D.poly([[-r + l * 0.200, 0], [-r, -h * 0.900], [-r + l * 0.060, 0], [-r, h * 0.900]], P.dark(c, 0.1)) + D.path('M' + f2(-r + l * 0.120) + ' 0Q' + f2(l * 0.050) + ' ' + f2(-h * 1.900) + ' ' + f2(r) + ' 0Q' + f2(l * 0.050) + ' ' + f2(h * 1.900) + ' ' + f2(-r + l * 0.120) + ' 0z', a.url, 'stroke="' + P.dark(c, 0.3) + '" stroke-width="' + f2(Math.min(0.500, h * 0.150)) + '"');
    if (l > 12) for (i = 0; i < Math.min(9, l / 8); i++) s += D.path('M' + f2(-r + l * 0.300 + i * Math.min(6, l * 0.080)) + ' ' + f2(-h * 0.350) + 'q1.200 ' + f2(h * 0.350) + ' 0 ' + f2(h * 0.700), 'none', 'stroke="#ffffff" stroke-width=".5" opacity=".6"');
    s += D.circ(r - Math.max(1.200, h * 0.900), -h * 0.220, e, '#ffffff') + D.circ(r - Math.max(1.100, h * 0.850), -h * 0.200, e * 0.550, '#1c2340'); if (l > 12) s += mood === 'mad' ? D.path('M' + f2(r - h * 1.300) + ' ' + f2(-h * 0.800) + 'l' + f2(h * 0.700) + ' ' + f2(h * 0.350), 'none', 'stroke="#1c2340" stroke-width=".6"') : D.path('M' + f2(r - h * 0.900) + ' ' + f2(h * 0.220) + 'q' + f2(h * 0.250) + ' ' + f2(h * 0.250) + ' ' + f2(h * 0.550) + ' -.1', 'none', 'stroke="#1c2340" stroke-width=".5"');
    return P.at(x, y, 1, '<g ' + (more || '') + '>' + s + '</g>');
  };
  // ---- things everybody knows. Each one lies with its left end on (x, y), at u units an inch
  var button = function (x, y, u) { var r = u / 2, i, s = D.circ(x + r, y - r, r, '#4d9de0', 'stroke="#2b6ea6" stroke-width="' + f2(r * 0.160) + '"'); for (i = 0; i < 4; i++) s += D.circ(x + r + (i % 2 ? 1 : -1) * r * 0.300, y - r + (i < 2 ? 1 : -1) * r * 0.300, r * 0.160, '#1f4f7a'); return s; };
  var shoe = function (x, y, u, c) { return P.at(x, y, u * 12 / 24, D.path('M.6 -2.600C.4 -6 .8 -9 1.600 -11.400 4 -10.200 6.600 -10.200 8.600 -11.200 11 -7.600 15 -6.400 19 -5.800 22.400 -5.300 23.600 -4 23.600 -2.600z', c || '#ef5d60', 'stroke="#8d2f3c" stroke-width=".5"') + D.rect(0.300, -2.900, 23.700, 2.900, '#ffffff', 1.300, 'stroke="#8d2f3c" stroke-width=".4"') + D.path('M9.600 -9.800l2 -1.600M11.800 -8.300l1.800 -1.800M14.200 -7.300l1.500 -1.800', 'none', 'stroke="#ffffff" stroke-width=".9"') + D.circ(4.400, -6.600, 1.500, '#ffd23f')); };
  var bat = function (x, y, u) { var l = u * 36, g = P.grad(['#f3c98b', '#d79a52', '#a86a30']); return P.at(x, y, l / 72, g.def + D.path('M0 -2.800a1.500 2 0 0 1 3 -.4C20 -3.600 34 -5.200 50 -6.200 60 -6.800 72 -6.600 72 -3.200S60 .4 50 -.2C34 -1.200 20 -2.400 3 -2.400A1.500 2 0 0 1 0 -2.800z', g.url, 'stroke="#7a4a1f" stroke-width=".5"') + D.rect(3, -3.400, 12, 1.300, '#4a3a6a', 0.500)); };
  var bug = function (x, y, u) { var w = u / 2.54; return D.pic('🐞', x + w / 2, y - w / 2, w * 1.300); }, stick = function (x, y, u) { return P.at(x, y, u * 3.937 / 100, THINGS.crayon.art()); };

  // ---- the guests. art() is 100 wide, its left foot on (0, 0). len: how long the real one is, from the shortest to the longest that is right (inches)
  var shades = function (x, y, s) { return P.at(x, y, s, D.rect(-7.500, -2.600, 6.600, 5, '#20243f', 2) + D.rect(0.900, -2.600, 6.600, 5, '#20243f', 2) + D.line(-1.500, -1.200, 1.500, -1.200, '#20243f', 1.200) + D.line(-6, -1.400, -4.400, -1.400, '#ffffff', 0.700) + D.line(2.500, -1.400, 4.100, -1.400, '#ffffff', 0.700) + D.path('M-3 5q3 2.800 6 0', 'none', 'stroke="#3a2a44" stroke-width="1.200"')); };
  var THINGS = {
    couch: { len: [60, 96], fact: 'You can lie down on a real couch.', art: function () { return D.rect(4, -4, 5, 4, '#6b4226') + D.rect(91, -4, 5, 4, '#6b4226') + D.rect(8, -38, 84, 30, '#4bb6a8', 7, 'stroke="#2c7f76" stroke-width="1"') + D.line(50, -36, 50, -18, '#2c7f76', 0.8) + D.rect(10, -20, 40, 10, '#7fd8c9', 4) + D.rect(50, -20, 40, 10, '#7fd8c9', 4) + D.rect(0, -27, 13, 24, '#3a9e92', 6, 'stroke="#2c7f76" stroke-width="1"') + D.rect(87, -27, 13, 24, '#3a9e92', 6, 'stroke="#2c7f76" stroke-width="1"') + D.rect(10, -11, 80, 7, '#3a9e92', 2) + shades(50, -28, 1.300); } },
    bed: { len: [60, 96], fact: 'A bed is longer than you.', art: function () { return D.rect(0, -38, 5, 38, '#a9683a', 2) + D.rect(95, -24, 5, 24, '#a9683a', 2) + D.rect(4, -18, 92, 12, '#fff6e6', 3) + D.rect(30, -22, 66, 16, '#f39ab5', 5, 'stroke="#c2607f" stroke-width=".8"') + D.oval(18, -21, 11, 5, '#ffffff', 'stroke="#c9c3d8" stroke-width=".8"') + shades(18, -21, 1); } },
    car: { len: [140, 225], fact: 'A whole family sits in a real car.', art: function () { return D.path('M2 -8q-2 -14 10 -16l12 -2q8 -13 20 -13h16q10 0 18 13l12 2q10 2 8 16z', '#f0523d', 'stroke="#a8322a" stroke-width="1"') + D.path('M29 -26q6 -9 14 -9h4v9zM51 -35h9q7 0 13 9H51z', '#d8f3ff') + D.circ(22, -7, 7.500, '#2b2d42') + D.circ(22, -7, 3, '#dfe5f2') + D.circ(77, -7, 7.500, '#2b2d42') + D.circ(77, -7, 3, '#dfe5f2') + D.circ(95, -17, 2.500, '#fff3b0') + shades(86, -20, 0.850); } },
    bus: { len: [360, 565], fact: 'A whole class rides in a real bus.', art: function () { var s = D.rect(0, -30, 92, 25, '#ffc529', 4, 'stroke="#c98d10" stroke-width=".8"') + D.path('M90 -19h6q4 0 4 5v9H90z', '#ffc529', 'stroke="#c98d10" stroke-width=".8"') + D.rect(0, -13, 98, 1.600, '#2b2d42'), i; for (i = 0; i < 7; i++) s += D.rect(4 + i * 10.500, -26.500, 8.500, 8, '#d8f3ff', 1.200, 'stroke="#2b2d42" stroke-width=".5"') + D.circ(8.200 + i * 10.500, -20.500, 1.900, ['#8d5a3b', '#f0c3a0', '#c68a5e', '#5e3a26'][i % 4]); return s + D.circ(18, -5, 5, '#2b2d42') + D.circ(18, -5, 2, '#dfe5f2') + D.circ(76, -5, 5, '#2b2d42') + D.circ(76, -5, 2, '#dfe5f2') + shades(87, -22.500, 0.700); } },
    bathtub: { len: [48, 78], fact: 'You can sit in a real bathtub with long legs.', art: function () { return D.circ(16, -3, 3, '#e8b83a') + D.circ(84, -3, 3, '#e8b83a') + D.path('M3 -34h94q-2 30 -18 30H21Q5 -4 3 -34z', '#ffffff', 'stroke="#9fb0cc" stroke-width="1.200"') + D.rect(0, -37, 100, 5, '#f3f7ff', 2.500, 'stroke="#9fb0cc" stroke-width="1"') + D.circ(28, -39, 5, '#d9f2ff') + D.circ(37, -41, 6, '#ffffff', 'stroke="#c4dcf0" stroke-width=".6"') + D.circ(46, -39, 4.500, '#d9f2ff') + shades(52, -21, 1.500); } },
    guitar: { len: [32, 48], fact: 'A guitar reaches from your feet to your chest.', art: function () { return D.rect(46, -17, 44, 5, '#6b3f22', 1) + D.rect(88, -19, 12, 9, '#4a2a16', 2) + D.path('M2 -14.500q0 -14 14 -14 7 0 12 4 5 -2.500 10 -2.500 11 0 11 12.500T38 -2q-5 0 -10 -2.500 -5 4 -12 4 -14 0 -14 -14z', '#f0a040', 'stroke="#a8641c" stroke-width="1"') + D.circ(37, -14.500, 4.500, '#5a3417') + D.line(20, -14.500, 92, -14.500, '#fff3d0', 0.700) + shades(17, -16, 1.100); } },
    crayon: { len: [2.500, 4.600], fact: 'A real crayon fits in your hand.', art: function () { return D.poly([[86, -13], [97, -9.500], [100, -7.500], [97, -5], [86, -1]], '#d23a6b') + D.rect(0, -15, 87, 15, '#f0578a', 2, 'stroke="#a82c57" stroke-width=".7"') + D.rect(9, -15, 66, 15, '#ffd9e6') + D.path('M12 -12.500q4 -2 8 0t8 0 8 0 8 0 8 0 8 0 8 0M12 -2.500q4 -2 8 0t8 0 8 0 8 0 8 0 8 0 8 0', 'none', 'stroke="#f0578a" stroke-width="1"') + shades(42, -8.300, 0.750); } },
    pencil: { len: [5.900, 8.200], fact: 'A new pencil is as long as your hand and a bit.', art: function () { return D.rect(0, -9.500, 7, 9.500, '#ff8fa3', 2) + D.rect(6, -9.500, 4, 9.500, '#c9d0e4') + D.rect(10, -9.500, 76, 9.500, '#ffc529', 0, 'stroke="#c98d10" stroke-width=".5"') + D.line(10, -6.300, 86, -6.300, '#e0a417', 0.500) + D.line(10, -3.200, 86, -3.200, '#e0a417', 0.500) + D.poly([[86, -9.500], [100, -4.700], [86, 0]], '#f6d9a8') + D.poly([[95, -6.400], [100, -4.700], [95, -3]], '#2b2d42') + shades(46, -5.300, 0.600); } },
    toothbrush: { len: [5.500, 8.200], fact: 'A real toothbrush fits in a cup.', art: function () { var i, s = D.path('M2 -6q0 -4 5 -4h48l12 2h29q4 0 4 3t-4 3H66l-12 1H7q-5 0 -5 -5z', '#48bf91', 'stroke="#2b8762" stroke-width=".7"'); for (i = 0; i < 7; i++) s += D.rect(73 + i * 3.500, -16, 2.600, 8.500, i % 2 ? '#ffffff' : '#a9dcf5', 0.700, 'stroke="#8fb4cc" stroke-width=".3"'); return s + shades(30, -5.800, 0.650); } },
    shoe: { len: [8.100, 13], fact: 'A grown-up shoe is as long as a ruler.', art: function () { return P.at(0, 0, 100 / 24, shoe(0, 0, 2)) + shades(28, -22, 1.300); } }
  };
  var guest = function (kind, x, y, w, more) { return '<g ' + (more || '') + '>' + P.at(x, y, w / 100, THINGS[kind].art()) + '</g>'; };

  // ---- the sizes a towel can have
  var STEPS = { us: [[1, 'in'], [2, 'in'], [3, 'in'], [4, 'in'], [5, 'in'], [6, 'in'], [7, 'in'], [8, 'in'], [10, 'in'], [1, 'ft'], [2, 'ft'], [3, 'ft'], [4, 'ft'], [5, 'ft'], [6, 'ft'], [7, 'ft'], [8, 'ft'], [10, 'ft'], [15, 'ft'], [20, 'ft'], [30, 'ft'], [40, 'ft'], [50, 'ft']],
    metric: [[1, 'cm'], [2, 'cm'], [3, 'cm'], [4, 'cm'], [5, 'cm'], [6, 'cm'], [8, 'cm'], [10, 'cm'], [15, 'cm'], [18, 'cm'], [20, 'cm'], [30, 'cm'], [40, 'cm'], [50, 'cm'], [1, 'm'], [2, 'm'], [3, 'm'], [4, 'm'], [5, 'm'], [6, 'm'], [8, 'm'], [10, 'm'], [12, 'm'], [15, 'm']] };
  var spot = function (list, q) { for (var i = 0; i < list.length; i++) if (list[i][0] === q[0] && list[i][1] === q[1]) return i; return -1; };

  K.look('thisbig', { world: 'none|none|0||wood|2', host: '🦀', fx: 'splash', face: function (mood) { return '<circle cx="50" cy="50" r="47" fill="#aee6f5"/>' + P.at(50, 26, 4.300, crab(0, 0, 9, 0, mood === 'oh' ? 'wow' : mood === 'yay' ? 'love' : 'happy')) + '<circle cx="50" cy="50" r="47" fill="none" stroke="#ffffff" stroke-width="4"/>'; }, art: function (p) {
    var T = p.T, t = p.top, g = P.grad(late ? ['#ff9a76', '#ffc48c', '#ffe9b8'] : ['#6cc7f2', '#b5e8fa', '#eafaf6']), sand = P.grad(late ? ['#f3c98a', '#e2a862'] : ['#ffe7b0', '#f2c77f']), s = g.def + sand.def + D.rect(0, 0, 100, T, g.url), i;
    s += P.sun(88, t - 14, 5, late ? '#ff7a4d' : '#ffd23f') + P.cloud(22, t - 17, 0.900) + P.cloud(60, t - 12, 1.100) + P.water(0, t + 22, 100, 20, late ? '#3d86a8' : '#38b2d8');
    s += D.path('M0 ' + (t + 38) + 'Q25 ' + (t + 34) + ' 50 ' + (t + 38) + 'T100 ' + (t + 36) + 'V' + T + 'H0z', '#ffffff', 'opacity=".75"') + D.path('M0 ' + (t + 40) + 'Q25 ' + (t + 36) + ' 50 ' + (t + 40) + 'T100 ' + (t + 38) + 'V' + T + 'H0z', sand.url);
    for (i = 0; i < 70; i++) s += D.circ(p.rnd() * 100, t + 44 + p.rnd() * (T - t - 44), 0.250 + p.rnd() * 0.300, i % 3 ? '#d9a65c' : '#ffffff', 'opacity=".55"'); return s;
  } });

  var KIND = {
    // ------------------------------------------------------------------ 9 inches against 2 feet
    brag: {
      read: function (o, no) {
        var q = o.brag, n; if (!Array.isArray(q) || q.length < 2 || q.length > 3 || !q.every(ok)) no('needs `brag`: 2 or 3 lengths such as [9, "in"] or [2, "ft"]'); n = q.map(long); if (n.some(function (v) { return v < 1.900 || v > 121; }) || Math.max.apply(null, n) > 40 * Math.min.apply(null, n)) no('needs lengths from 2 inches to 10 feet, the longest at most 40 times the shortest');
        n.forEach(function (v, i) { var a = range(v); if (a[0] <= 5 && a[1] >= 5) no('has a fish as long as the claws are open at the start (5 inches)'); n.forEach(function (w, j) { if (j > i && Math.max(v, w) / Math.min(v, w) < 1.350) no('has two fish that are too much alike'); }); });
        var up = n.slice().sort(function (a, b) { return a - b; }), t = q.map(function (c) { return q.filter(function (e) { return e[0] < c[0]; }).length; }); if (q.some(function (a, i) { return q.some(function (b, j) { return i !== j && a[0] === b[0]; }); })) no('needs numbers that differ');
        t = t.map(function (k) { return up[k]; }); if (!t.some(function (v, i) { return v !== n[i]; })) no('has no trap: a small number of big units must be longer than a big number of small units'); return { n: n, t: t, u: Math.min(2, 84 / Math.max.apply(null, n)), far: Math.max(42, Math.ceil(Math.max.apply(null, n))) };
      },
      data: function (r) { return { g: r.brag.map(function () { return 5; }), did: r.brag.map(function () { return 0; }) }; },
      say: function () { return 'Pull the claws apart, as far as each crab says. Everybody!'; }, ask: function (r) { return r.brag.length > 2 ? 'My fish was THIS big! Show all three.' : 'My fish was THIS big! Show it for both.'; }, action: function () { return 'Call the fish!'; },
      top: function (r) { return r.n.indexOf(Math.max.apply(null, r.n)); }, sly: function (r) { var i, j; for (i = 0; i < r.n.length; i++) for (j = 0; j < r.n.length; j++) if (r.brag[i][0] > r.brag[j][0] && r.n[i] < r.n[j]) return [i, j]; return [0, 1]; },
      win: function (r) { var q = KIND.brag.sly(r); return name(r.brag[q[1]]) + ' is longer than ' + name(r.brag[q[0]]) + '. Look at the unit!'; },
      why: function (r) { var q = KIND.brag.sly(r), a = r.brag[q[0]], b = r.brag[q[1]]; return a[0] + ' is the bigger number, but ' + WORD[a[1]][1] + ' are tiny. ' + name(b) + ' is longer!'; },
      tell: function (r, d) { var i; if (KIND.brag.trap(r, d)) return null; for (i = 0; i < r.n.length; i++) if (!near(d.g[i], r.n[i])) return name(r.brag[i]) + ' is ' + (d.g[i] > r.n[i] * 1.700 ? 'much shorter' : d.g[i] > r.n[i] ? 'a bit shorter' : d.g[i] < r.n[i] / 1.700 ? 'much longer' : 'a bit longer') + ' than that.'; return KIND.brag.order(r, d) ? null : 'Nearly! They are not the same. Which one is longer?'; },
      how: function (r) { return ['Pull a claw. The other one goes along.', { at: 1, say: 'Now the next crab. Then call the fish!' }]; },
      lesson: function (r) { var cm = r.brag.some(function (q) { return q[1] === 'cm' || q[1] === 'm'; }), out = [cm ? 'A meter is a long bat. A centimeter is a ladybug.' : 'A foot is a big shoe. An inch is only a button.'], q = KIND.brag.sly(r); r.brag.forEach(function (b, i) { if (i < 2) out.push({ at: i + 1, say: name(b) + ': ' + (b[1] === 'in' || b[1] === 'cm' ? (b[0] < 7 ? 'that is tiny.' : 'small ones, side by side.') : b[1] === 'ft' ? (b[0] === 1 ? 'one big shoe.' : b[0] + ' big shoes in a row.') : b[0] === 1 ? 'as long as the bat.' : b[0] + ' bats in a row.') }); }); out[2] = { at: r.brag.length, say: name(r.brag[q[1]]) + ' beats ' + name(r.brag[q[0]]) + '!' }; return out; },
      steps: function (r, slip) { return (slip ? r.t : r.n).map(function (v, i) { return { tap: 'c' + i + '_' + Math.round(v) }; }); },
      order: function (r, d) { return r.n.every(function (v, i) { return r.n.every(function (w, j) { return v <= w || d.g[i] > d.g[j]; }); }); },
      check: function (r, d) { return r.n.every(function (v, i) { return near(d.g[i], v); }) && KIND.brag.order(r, d); }, trap: function (r, d) { return r.n.some(function (v, i) { return r.n.some(function (w, j) { return r.brag[i][0] > r.brag[j][0] && v < w && d.g[i] > d.g[j]; }); }); }, ready: function (r, d) { return d.did.every(Boolean); },
      height: function (r) { return r.brag.length > 2 ? 125 : 114; }
    },
    // ------------------------------------------------------------------ a towel for the real one, not for the photo
    towel: {
      read: function (o, no) {
        var th = THINGS[o.towel], q = o.photo, list, i, a, b; if (!th) no('needs `towel`: one of ' + Object.keys(THINGS).join(' ')); if (!ok(q)) no('needs `photo`, such as [3, "in"]'); list = STEPS[q[1] === 'cm' || q[1] === 'm' ? 'metric' : 'us']; i = spot(list, q); if (i < 0) no('needs a `photo` size that a towel can have: ' + list.map(function (x) { return x.join(' '); }).join(', '));
        a = th.len[0] * 0.930; b = th.len[1] * 1.070; if (long(q) > a / 2.500 && long(q) < b * 2.500) no('has a photo that is nearly as big as the real one'); var mid = Math.sqrt(th.len[0] * th.len[1]), best = 0; list.forEach(function (x, k) { if (Math.abs(Math.log(long(x) / mid)) < Math.abs(Math.log(long(list[best]) / mid))) best = k; }); if (!(long(list[best]) >= a && long(list[best]) <= b)) no('has no towel that fits'); return { th: th, list: list, slip: i, ans: best, lo: a, hi: b, poster: long(q) > b };
      },
      data: function (r) { return { i: r.poster ? spot(r.list, r.list === STEPS.us ? [15, 'ft'] : [5, 'm']) : 0 }; },
      say: function (r) { return r.poster ? 'Pull the end of the towel until the real one fits.' : 'Pull the towel out. Watch the whole beach!'; }, ask: function (r) { return 'About how long is a real ' + r.towel + '?'; }, action: function () { return 'Lie down!'; },
      win: function (r) { return 'A real ' + r.towel + ' is about ' + name(r.list[r.ans]) + ' long.'; }, why: function (r) { return 'That is how long the ' + (r.poster ? 'poster' : 'photo') + ' is. ' + r.th.fact; },
      tell: function (r, d) { var v = long(r.list[d.i]); if (KIND.towel.trap(r, d) || (v >= r.lo && v <= r.hi)) return null; return (v < r.lo ? name(r.list[d.i]) + ' is too short. ' : name(r.list[d.i]) + ' is too long. ') + r.th.fact; },
      how: function (r) { return ['Pull the end of the towel. The beach zooms.', { at: 1, say: 'Stop when the real ' + r.towel + ' would fit.' }]; },
      lesson: function (r) { return [r.poster ? 'The poster is big. The real one is not!' : 'The photo is small. The real one is not!', r.th.fact, { at: 1, say: 'So about ' + name(r.list[r.ans]) + '.' }]; },
      steps: function (r, slip) { return [{ tap: 't' + (slip ? r.slip : r.ans) }]; }, check: function (r, d) { var v = long(r.list[d.i]); return v >= r.lo && v <= r.hi; }, trap: function (r, d) { return d.i === r.slip; }, ready: function (r, d) { return d.moved; },
      height: function () { return 112; }
    }
  };
  function range(v) { return [v - Math.max(1.500, v * 0.250), v + Math.max(1.500, v * 0.250)]; } function near(g, v) { var a = range(v); return g >= a[0] && g <= a[1]; }
  var kd = function (r) { return KIND[r.kind]; };

  S.shell.add('thisbig', function (spec) {
    late = !!spec.evening;
    return K.build('thisbig', spec, {
      picks: ['🍦', '🍉', '🍩', '🧁', '🍍', '👑'], pickKey: 'treats', pickLabel: 'The prize', lines: ['Pick the prize of the day!', 'How big was it? Tap 3 times!'], intro: 'Pick a prize, then wake the crab.', pickY: 100,
      host: '🦀', hostLabel: 'Carl the crab', emoji: '🦀', done: 'What a day at the beach!', last: 'Last one. You can do it!', askSize: 4.400, cheerAt: [50, 40],
      read: function (o, nm) { var no = function (t) { fail('thisbig', nm + ' ' + t); }, k = o.brag ? 'brag' : o.towel ? 'towel' : no('needs `brag` or `towel`'), r = KIND[k].read(o, no); r.kind = k; r.brag = o.brag; r.towel = o.towel; r.photo = o.photo; return r; },
      like: function (r) { return r.kind === 'brag' ? 'brag' + r.brag.length : r.poster ? 'poster' : 'photo'; }, height: function (G) { return kd(G.r).height(G.r); }, data: function (G) { return kd(G.r).data(G.r); },
      say: function (G) { return kd(G.r).say(G.r); }, ask: function (G) { return kd(G.r).ask(G.r); }, action: function (G) { return kd(G.r).action(); }, win: function (G) { return kd(G.r).win(G.r); }, why: function (G) { return kd(G.r).why(G.r); }, tell: function (G, d) { return kd(G.r).tell(G.r, d); },
      how: function (G) { return kd(G.r).how(G.r); }, lesson: function (G) { return kd(G.r).lesson(G.r); }, steps: function (G, slip) { return kd(G.r).steps(G.r, slip); }, check: function (r, d) { return kd(r).check(r, d); }, trap: function (r, d) { return kd(r).trap(r, d); }, ready: function (r, d) { return kd(r).ready(r, d); },
      scene: function (X) {
        var toy = function (k) { return '<svg viewBox="-48 -14 96 40" style="width:100%;height:100%;overflow:visible;pointer-events:none">' + (k > 1 ? D.text(0, -8, k === 3 ? 'THIS BIG!' : 'This big!', k === 3 ? 9 : 6, '#c2372a', 'middle', '#fffaf0') : '') + crab(0, 0, [6, 24, 50, 82][k], 0, k === 3 ? 'love' : k ? 'brag' : 'happy') + '</svg>'; };
        X.play({ html: toy(0), w: 96, h: 40, x: 50, y: 66, label: 'Carl the crab', hand: [54, 78], onTap: function (k, sp) { sp.set({ html: toy(Math.min(3, k)), w: 96, h: 40 }); sound(k < 3 ? 'pop' : 'toot'); fx.boom(X.stage, 'star', 50, 60, { n: 8 + k * 6 }); } });
        var V0 = K.view(X, 0, 24, 100, 80, 3, true), H = X.r.kind === 'brag' ? brag(X) : towel(X), inner = H.draw;
        H.draw = function () { V0.set(X.step() === 0 ? crab(50, 52, 34, 0, 'brag') + D.pic(X.pick(), 50, 50, 12) : ''); inner(); }; return H;
      }
    });
  });

  // ================================================================== the bragging crabs
  function brag(X) {
    var r = X.r, d = X.d, st = X.stage, N = r.brag.length, V = K.view(X, 0, 24, 100, 104, 3), out = false, ROW = N > 2 ? [30, 52.500, 75] : [35, 61], B = N > 2 ? 114.500 : 103, metric = r.brag.some(function (q) { return q[1] === 'cm' || q[1] === 'm'; }), U = r.u, half = U / 2;
    var tidy = function () { if (out) { out = false; X.say(X.askFor()); } }, put = function (i, v) { tidy(); if (v === d.g[i] && d.did[i]) return; sound(v > d.g[i] ? 'tick' : 'pop'); d.g[i] = v; d.did[i] = 1; d.moved = true; };
    ROW.forEach(function (y, i) {
      var all = {}; [r.n[i], r.t[i], 3, 9, 12, 18, 24, 30, 36, 42].concat(r.n, r.t).forEach(function (v) { all[Math.round(v)] = 1; }); Object.keys(all).forEach(function (v) { v = +v; K.hot(X, 'c' + i + '_' + v, 50 + v * half, y, 9.600, 9.600, WHO[i] + ', claws at size ' + v, function () { put(i, v); }, 6); });
      K.touch(st, { x: 1, y: y - 7.500, w: 98, h: 20, z: 11, dir: 'h', on: function () { return X.started() && !X.won(); }, value: function () { return out ? -1 : d.g[i]; }, want: function (x) { return Math.max(1, Math.min(r.far, Math.round(Math.abs(x - 50) / half))); }, set: function (v) { X.wave += 1; put(i, v); X.draw(); st.changed(); } });
    });
    // what one of them looks like, laid between the claws: shoes, buttons, or the bat
    var proof = function (q, y) { var x = 50 - long(q) * half, i, s = '', u = q[1]; if (u === 'in' || u === 'cm') for (i = 0; i < q[0]; i++) s += D.rect(x + i * U * INCH[u], y + 3, U * INCH[u], 2.200, i % 2 ? '#ffffff' : '#4d9de0', 0, 'stroke="#2b6ea6" stroke-width=".25"'); else if (u === 'ft') for (i = 0; i < q[0]; i++) s += P.at(x + i * 12 * U, y + 5.500, 1, '<g transform="scale(1 .55)">' + shoe(0, 0, U) + '</g>'); else for (i = 0; i < q[0]; i++) s += bat(x + i * U * INCH[u], y + 5, U * INCH[u] / 36); return '<g opacity=".95">' + s + '</g>'; };
    return {
      draw: function () {
        if (X.step() < 2) { V.set(''); return; } var s = '', show = out || X.won(), names = X.teach >= 1 || X.help || X.demo, top = 0, i; for (i = 1; i < N; i++) if (d.g[i] > d.g[top]) top = i;
        ROW.forEach(function (y, i) {
          var g = d.g[i] * U, l = r.n[i] * U, c = SHELL[i], fits = near(d.g[i], r.n[i]), mood = !show ? (d.did[i] ? 'brag' : 'happy') : fits ? 'love' : g > l ? 'wow' : 'dizzy', t = name(r.brag[i]), w = Math.min(38, t.length * 2.650 + 6);
          s += D.oval(50, y + 16.200, 13, 1.100, 'rgba(120,70,20,.25)');
          if (!show) s += D.rect(50 - g / 2, y - 0.900, g, 1.800, '#ffffff', 0.900, 'opacity=".5"') + (d.did[i] ? '' : D.path('M' + (50 - g / 2 - 8) + ' ' + (y - 3) + 'l-3 3 3 3M' + (50 + g / 2 + 8) + ' ' + (y - 3) + 'l3 3 -3 3', 'none', 'stroke="#ffffff" stroke-width="1.500" class="k-glow"'));
          s += crab(50, y, g, i, mood);
          // what he says
          s += D.path('M' + (w + 1) + ' ' + (y + 8.500) + 'l5.500 1.600 -5.500 2z', '#fffdf6') + D.rect(2.500, y + 5.700, w, 9.200, '#fffdf6', 3, 'stroke="' + c + '" stroke-width=".7"') + K.txt(2.500 + w / 2, y + 12.100, t, Math.min(5, (w - 4) / t.length / 0.540), INK);
          if (show) {
            if (fits) s += fish(50, y, l, i, 'class="k-bob"') + (X.won() ? D.pic('💛', 58 + l / 6, y - 5, 4, 'class="k-pop"') : ''); else if (g > l) s += fish(50, y + 4.300, l, i, 'transform="rotate(172)"') + D.pic('💫', 59, y + 3, 5, 'class="k-shake"'); else s += fish(50, y - 1, l, i, 'class="k-shake"', 'mad') + D.pic('💥', 50 + g / 2 + 5, y - 2, 7, 'class="k-pop"');
            if (i === top) s += D.rect(77, y + 6.500, 20, 8.500, '#ffd23f', 2.500, 'stroke="#c98d10" stroke-width=".6"') + K.txt(82, y + 12.700, '1.', 5, INK) + D.pic(X.pick(), 90.500, y + 10.600, 7.500, 'class="k-pop"');
          }
          if ((X.help || X.demo) && !X.solo && !show) s += '<g opacity=".8">' + proof(r.brag[i], y - (N > 2 ? 6.500 : 9.500)) + '</g>';
        });
        // the three things everybody knows, to scale
        var tag = function (x, y, t) { return names ? D.text(x, y, t, 3.700, INK, 'middle', '#fff3d6') : ''; };
        if (metric) s += bat(50 - 39.37 * half, B + 1, U * 39.37 / 36) + tag(50, B + 5.400, '1 meter') + stick(36.500 - U * 3.937, B - 8, U) + tag(47, B - 8, '10 centimeters'.replace('centimeters', 'cm')) + bug(65.500 - U / 2.540, B - 8, U) + tag(72, B - 8, '1 cm'); else s += bat(50 - 36 * half, B + 1, U) + tag(50, B + 5.400, '1 yard, a bat') + shoe(38 - 12 * U, B - 7, U) + tag(48, B - 8, '1 foot') + button(69 - U, B - 7, U) + tag(76, B - 8, '1 inch');
        V.set(s);
      },
      point: function () { var i; if (out) return null; if (!X.help && !X.demo) { i = d.did.indexOf(0); return X.teach >= 1 && i === 0 ? [58, ROW[0] + 3] : null; } for (i = 0; i < N; i++) if (!near(d.g[i], r.n[i])) return [51 + r.n[i] * half, ROW[i] + 3]; return null; },
      miss: function () { out = true; X.say('Splash! Here come the fish. Do they fit?'); fx.shake(st, 0.800); sound('toot'); ROW.forEach(function (y, i) { X.sk.after(i * 220, function () { fx.boom(st, 'splash', 50, y, { n: 14 }); }); }); X.later(6500, function () { tidy(); }); },
      win: function () { X.say(['It really was THIS big!', 'A hug for every fish!', 'Nobody was fibbing today!'][X.index % 3]); ROW.forEach(function (y, i) { X.sk.after(i * 260, function () { sound('ding'); fx.boom(st, 'splash', 50, y, { n: 16 }); }); }); if (X.solo) fx.finale(X, ['#f0523d', '#ffd23f', '#38b2d8', '#9b62d6']); }
    };
  }

  // ================================================================== a towel for the real one
  function towel(X) {
    var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 90, 3), L = r.list, n = L.length - 1, X0 = 12, Y = 92, out = false, wide = function (i) { return 22 + 50 * i / n; }, cam = null, busy = false, lay0 = 0;
    var goal = function () { var v = long(L[d.i]); if (!(out || X.won())) return wide(d.i) / v; return 70 / Math.max(v, Math.sqrt(r.th.len[0] * r.th.len[1])); };
    var run = function () { var z = goal(); if (cam == null || fx.calm) { cam = z; return; } if (busy) return; busy = true; window.requestAnimationFrame(function go() { if (!st.el.isConnected) { busy = false; return; } var z = goal(), k = Math.log(z / cam); if (Math.abs(k) < 0.004) { cam = z; busy = false; } else { cam *= Math.exp(k * 0.220); window.requestAnimationFrame(go); } paint(); }); };
    var tidy = function () { if (out) { out = false; X.say(X.askFor()); } }, put = function (i) { tidy(); if (i === d.i) return; sound(i > d.i ? 'tick' : 'pop'); d.i = i; d.moved = true; };
    L.forEach(function (q, i) { K.hot(X, 't' + i, X0 + wide(i), Y, 9.600, 9.600, 'Towel of ' + name(q), function () { put(i); }, 6); });
    K.touch(st, { x: 26, y: Y - 12, w: 73, h: 23, z: 11, dir: 'h', on: function () { return X.started() && !X.won(); }, value: function () { return out ? -1 : d.i; }, want: function (x) { return Math.max(0, Math.min(n, Math.round((x - X0 - 22) / 50 * n))); }, set: function (v) { X.wave += 1; put(v); X.draw(); st.changed(); } });
    var BACK = Y - 4.500;
    // things on the beach, all to scale. at: how far from the left end of the towel (inches), w and h in inches
    var kid = function (x, y, u) { return P.at(x, y, u * 48 / 48, D.rect(-5, -16, 4, 16, '#c68a5e', 2) + D.rect(1, -16, 4, 16, '#c68a5e', 2) + D.rect(-7, -32, 14, 18, '#4d9de0', 4) + D.rect(-11, -31, 4.500, 14, '#c68a5e', 2.200) + D.rect(6.500, -31, 4.500, 14, '#c68a5e', 2.200) + D.oval(0, -20, 12, 4, '#ffd23f', 'stroke="#ef5d60" stroke-width="2.500" stroke-dasharray="5 5"') + D.circ(0, -40, 8, '#c68a5e') + D.path('M-8 -41q0 -8 8 -8t8 8q-4 -4 -8 -3.500T-8 -41z', '#3a2418') + D.circ(-2.800, -39.500, 1.100, '#1c2340') + D.circ(2.800, -39.500, 1.100, '#1c2340') + D.path('M-3 -36q3 2.500 6 0', 'none', 'stroke="#6a2340" stroke-width="1"')); };
    var chair = function (x, y, u) { return P.at(x, y, u, D.path('M-34 0L-20 -78M34 0L20 -78M-30 -22h60M-26 -44h52', 'none', 'stroke="#fffaf0" stroke-width="6"') + D.rect(-28, -82, 56, 8, '#ef5d60', 3) + D.rect(-26, -118, 52, 36, '#ef5d60', 4) + D.rect(-6, -112, 12, 26, '#ffffff', 1) + D.rect(-14, -105, 28, 12, '#ffffff', 1)); };
    var THERE = [{ at: 0.300, w: 1, h: 1, t: '1 inch', d: function (x, u) { return button(x, BACK, u); } }, { at: 3, w: 12, h: 6, t: '1 foot', d: function (x, u) { return shoe(x, BACK, u); } }, { at: 30, w: 24, h: 48, t: '4 feet', d: function (x, u) { return kid(x + 12 * u, BACK, u); } }, { at: 84, w: 70, h: 118, t: '10 feet', d: function (x, u) { return chair(x + 35 * u, BACK, u); } }, { at: 190, w: 120, h: 240, t: '20 feet', d: function (x, u) { return D.pic('🌴', x + 60 * u, BACK - 118 * u, 250 * u); } }];
    if (L === STEPS.metric) THERE = [{ at: 0.100, w: 0.394, h: 0.4, t: '1 cm', d: function (x, u) { return bug(x, BACK, u); } }, { at: 0.800, w: 3.937, h: 0.6, t: '10 cm', d: function (x, u) { return stick(x, BACK, u); } }, { at: 6.500, w: 12, h: 6, t: '30 cm', d: THERE[1].d }, { at: 34, w: 20, h: 39.4, t: '1 meter', d: function (x, u) { return kid(x + 10 * u, BACK, u * 0.820); } }, { at: 84, w: 70, h: 118, t: '3 meters', d: THERE[3].d }, { at: 190, w: 120, h: 240, t: '6 meters', d: THERE[4].d }];
    var paint = function () {
      if (X.step() < 2) { V.set(''); return; } var u = cam == null ? goal() : cam, v = long(L[d.i]), tw = v * u, xr = X0 + tw, show = out || X.won(), s = '', names = X.teach >= 1 || X.help || X.demo, i, real = Math.sqrt(r.th.len[0] * r.th.len[1]), fits = v >= r.lo && v <= r.hi, small = show && v < r.lo * 0.350, stripes = Math.max(2, Math.min(40, Math.round(tw / 5)));
      // the guests of the earlier rounds float in the sea
      (X.memo.sun || []).slice(0, X.won() ? -1 : 9).forEach(function (k, i) { var x = 44 + i * 14; s += '<g class="k-bob" style="animation-delay:-' + i * 0.700 + 's">' + guest(k, x, 35 + (i % 2), 11) + D.oval(x + 5.500, 35.500 + (i % 2), 7, 1.700, '#ffd23f', 'stroke="#ef5d60" stroke-width=".9" stroke-dasharray="2.200 2.200"') + '</g>'; });
      var far = '', tags = ''; THERE.forEach(function (o) { var x = X0 + o.at * u, w = o.w * u, h = o.h * u; if (w < 0.900 || x > 99 || h > 160) return; far += o.d(x, u); if (names && !show && o.t && w > 1.500 && x + w / 2 < 92 && BACK - h > 30) tags += D.text(Math.max(x + w / 2, 8), BACK - h - 1.400, o.t, 3.900, INK, 'middle', '#fffaf0'); });
      s += '<clipPath id="tbclip"><rect x="0" y="24" width="100" height="100"/></clipPath><g clip-path="url(#tbclip)">' + far + '</g>' + tags;
      // the towel
      if (!small) {
        s += D.oval((X0 + xr) / 2, Y + 4.800, tw / 2 + 1, 1.200, 'rgba(120,70,20,.25)') + D.poly([[X0, Y - 4], [xr, Y - 4], [xr + 2, Y + 4], [X0 + 2, Y + 4]], '#ffffff', 'stroke="#d85a78" stroke-width=".5"');
        for (i = 0; i < stripes; i += 2) s += D.poly([[X0 + tw * i / stripes, Y - 4], [X0 + tw * (i + 1) / stripes, Y - 4], [X0 + 2 + tw * (i + 1) / stripes, Y + 4], [X0 + 2 + tw * i / stripes, Y + 4]], '#ff7f9c');
        if (!show) s += D.rect(xr - 1, Y - 5.500, 4.600, 11, '#ff7f9c', 2.300, 'stroke="#c2476a" stroke-width=".6"') + D.oval(xr + 1.300, Y - 3.800, 1.500, 1.100, '#ffd9e2') + (d.moved ? '' : D.path('M' + (xr + 6) + ' ' + (Y - 3) + 'l3 3 -3 3' + (r.poster ? 'M' + (xr - 4) + ' ' + (Y - 3) + 'l-3 3 3 3' : ''), 'none', 'stroke="#ffffff" stroke-width="1.500" class="k-glow"'));
      }
      if (!show) lay0 = 0;
      if (show) { // the zoom paints many times: the fall goes on where it was
        var gw = real * u, gx = small ? 15 : gw > tw ? X0 : X0 + (tw - gw) / 2;
        if (!lay0) lay0 = Date.now(); s += guest(r.towel, gx, Y + (small ? 4 : 1.500), gw, 'class="' + (X.won() ? 'k-bob' : 'k-fall') + '" style="animation-delay:-' + (Date.now() - lay0) / 1000 + 's"');
        if (small) { var hat = { couch: [0.5, 0.38], bed: [0.03, 0.38], car: [0.52, 0.39], bus: [0.5, 0.3], bathtub: [0.36, 0.47], guitar: [0.17, 0.28] }[r.towel] || [0.45, 0.13], hw = Math.max(3, tw), hy = Y + 4 - gw * hat[1], hx = gx + gw * hat[0]; s += '<g class="k-shake">' + D.rect(hx - hw / 2, hy - 1.200, hw, 2, '#ffffff', 0.500, 'stroke="#d85a78" stroke-width=".5"') + D.rect(hx - hw / 4, hy - 1.200, hw / 4, 2, '#ff7f9c') + '</g>' + D.path('M' + f2(hx + 3) + ' ' + f2(hy - 6) + 'l-1.500 3.500', 'none', 'stroke="' + INK + '" stroke-width=".6"') + D.text(hx + 6, hy - 7.500, 'my towel?', 4.600, '#c2372a', 'middle', '#fffaf0'); }
        if (v > r.hi) { s += D.text(Math.min(80, gx + gw + 12), Y - 12, 'Hello?', 5.500, '#c2372a', 'middle', '#fffaf0') + D.text(Math.min(88, gx + gw + 22), Y - 19, '...lo?', 4.200, '#c2372a', 'middle', '#fffaf0') + D.text(Math.min(92, gx + gw + 30), Y - 25, '...lo?', 3.200, '#c2372a', 'middle', '#fffaf0'); }
        if (X.won()) s += D.pic(X.pick(), Math.min(94, gx + gw + 5), Y - 5, 8, 'class="k-pop"');
      }
      // the photo, or the poster on two sticks
      var pw = r.poster ? 38 : 27, ph = r.poster ? 25 : 23; s += r.poster ? D.rect(7, 46, 1.600, 14, '#a9683a') + D.rect(34, 46, 1.600, 14, '#a9683a') : ''; s += '<g transform="rotate(' + (r.poster ? 0 : -3) + ' 16 38)">' + D.rect(2.500, 26.500, pw, ph, 'rgba(60,30,60,.25)', 1.200) + D.rect(2, 25.500, pw, ph, '#ffffff', 1.200, 'stroke="#cdbfd6" stroke-width=".4"') + D.rect(3.600, 27, pw - 3.200, ph - 10.500, '#bfe9f7', 0.800) + guest(r.towel, 5.500, 27 + (ph - 10.500) * (THINGS[r.towel].art().length && /crayon|pencil|toothbrush/.test(r.towel) ? 0.720 : 0.930), pw - 7) + D.arrow(pw / 2 + 2, ph + 17.700, 5.500, ph + 17.700, '#c2372a', 0.500) + D.arrow(pw / 2 + 2, ph + 17.700, pw - 1.500, ph + 17.700, '#c2372a', 0.500) + K.txt(2 + pw / 2, ph + 23.500, name(r.photo), Math.min(4.800, 40 / name(r.photo).length * pw / 27), '#c2372a') + '</g>';
      // how long the towel is
      s += D.rect(X0 + 1, Y + 6.200, 40, 9, '#fffdf6', 2.500, 'stroke="#ff7f9c" stroke-width=".8"') + K.txt(X0 + 21, Y + 12.700, name(L[d.i]), Math.min(5.600, 37 / name(L[d.i]).length / 0.520), INK); V.set(s);
    };
    return {
      draw: function () { run(); paint(); },
      point: function () { if (out) return null; var h = X.help || X.demo; if (!h) return X.teach >= 1 && !d.moved ? [X0 + wide(d.i) + 3, Y + 5] : null; return KIND.towel.check(r, d) ? null : [X0 + wide(r.ans) + 2, Y + 5]; },
      miss: function () { out = true; var v = long(L[d.i]); X.say(v < r.lo * 0.350 ? 'Uh oh. That is a hat, not a towel!' : v < r.lo ? 'Ouch! Hot sand under my bottom!' : 'Hello? Is anybody on this towel?'); fx.shake(st, v < r.lo ? 1.500 : 0.500); sound(v < r.lo ? 'chop' : 'toot'); if (v < r.lo) X.sk.after(260, function () { fx.boom(st, 'dust', 50, Y, { n: 26 }); }); X.later(6500, function () { tidy(); }); },
      win: function () { X.say(['Aaah. Do not wake me up!', 'Sun cream, please!', 'This is the life.'][X.index % 3]); fx.boom(st, 'star', 50, Y - 14, { n: 20 }); if (!X.demo) X.memo.sun = (X.memo.sun || []).concat([r.towel]); if (X.solo) fx.finale(X, ['#ff7f9c', '#ffd23f', '#38b2d8', '#48bf91']); }
    };
  }
})();
