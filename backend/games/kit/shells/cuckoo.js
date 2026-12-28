/* Sidekick game shell: cuckoo. Cuckoo Village, an alpine village where every house is a cuckoo clock. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Kiki the cuckoo pops out with something silly every time. The short hand is geared to the long one, like on a real clock: a whole turn moves it one number.
     day: ['🥞', '🥪', '🛏']                  hang the pictures on the sun's path: morning, noon, night.                    trap: ['🛏', '🥪', '🥞']
     row: ['🥚', '🐣', '🐥']                  first, next, last.                                                             trap: the same three in another order
     today: 'Monday'                         hang the signs yesterday and tomorrow on the wagons of the week.               trap: swapped, made by the shell
     call: 4                                 the clock shows 4 o'clock. Pull the chain once for every cuckoo.                trap: 12 (the long hand)
     set: '9:00', start: '12:00'             turn the hands. `as: 'digital'` shows the time as numbers, not words.           trap: '11:45'
     read: '7:30'                            write what the clock says: half past ...                                        trap: '8:30'
     match: ['3:30', '10:00'], signs: ['3:30', '3:06', '10:00', '12:10']      hang the right number sign on every house.    trap: ['3:06', '10:00']
     tell: '4:37'                            write hour and minutes on the station board.                                    trap: '4:07'
   Round keys: one of the lines above; step (minutes a turn of the long hand clicks: 15, 30, 5 or 1), trap; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), place (village sunset snow sky station), treats (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, hm = K.hm, place = 'village', INK = '#4a2408', RED = '#d8412f', BLUE = '#2478c7', TAU = Math.PI * 2;
  var SKY = {
    village: { sky: ['#53b4ee', '#b5e6f7', '#fdf3d3'], hill: ['#a9d977', '#6bb552'], mt: '#8b9ad2', wood: '#b9713c', roof: '#8f4a2b' },
    sunset: { sky: ['#6b5bb8', '#f58f8a', '#ffd79a'], hill: ['#a8b45c', '#5f8a4c'], mt: '#8a6fae', wood: '#c07a4a', roof: '#7c3f4a' },
    snow: { sky: ['#6fa8dc', '#cfe6f5', '#ffffff'], hill: ['#ffffff', '#cfe0f0'], mt: '#93a7cf', wood: '#a5643c', roof: '#f7fbff', snow: true },
    station: { sky: ['#2f4a8f', '#7f8fd0', '#f7c7a0'], hill: ['#7fae6a', '#4c7f58'], mt: '#5f6fae', wood: '#8f5a3a', roof: '#4f5f96' },
    sky: { sky: ['#53b4ee', '#b5e6f7', '#fdf3d3'], hill: ['#a9d977', '#6bb552'], mt: '#8b9ad2', wood: '#b9713c', roof: '#8f4a2b' }
  };
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], SILLY = ['🧦', '🪥', '🥞', '🎺', '🛟', '🧀'];
  var THINGS = { '🥞': [0, 'breakfast'], '⏰': [0, 'waking up'], '🥪': [1, 'lunch'], '🍝': [1, 'lunch'], '🛏': [2, 'bedtime'], '🌟': [2, 'the stars'], '🦉': [2, 'the owl'], '🥚': [0, 'the egg'], '🐣': [1, 'hatching'], '🐥': [2, 'the chick'], '🌱': [0, 'the sprout'], '🌿': [1, 'the leaves'], '🌻': [2, 'the flower'], '🧦': [0, 'the sock'], '👟': [1, 'the shoe'], '🏃': [2, 'the run'] };
  var pol = function (cx, cy, r, a) { return [cx + Math.sin(a) * r, cy - Math.cos(a) * r]; }, hOf = function (t) { return Math.floor(t / 60) || 12; }, cap = function (t) { return t.charAt(0).toUpperCase() + t.slice(1); }, words = function (t) { var m = t % 60; return m === 0 ? hOf(t) + ' o’clock' : m === 30 ? 'half past ' + hOf(t) : hm(t); };

  // ------------------------------------------------------------ Kiki, the clock and the houses
  var kiki = function (x, y, s, o) {
    o = o || {}; var c = o.c || '#36a3d9', a = P.grad([P.light(c, 0.45), c, P.dark(c, 0.15)], 'ball'), open = o.call; return P.at(x, y, s, a.def + D.path('M-7 1q-6 1 -8 5 5 1 9 -2z', P.dark(c, 0.2)) + D.oval(0, 0, 8.200, 8.600, a.url) + D.oval(1.200, 3, 5.400, 5, '#ffe08a') + D.path('M-1 -8.200q-3 -3.600 -5 -3.200 1 1.600 1.600 3M.6 -8.400q-.6 -4.200 1.800 -5 .4 2.200 .2 4.800', 'none', 'stroke="' + P.dark(c, 0.1) + '" stroke-width="1.800"') + D.circ(-1.200, -2.600, 2.500, '#ffffff') + D.circ(4.600, -2.600, 2.300, '#ffffff') + (o.sleep ? D.path('M-3 -2.400q1.800 1.600 3.600 0M2.900 -2.400q1.700 1.600 3.400 0', 'none', 'stroke="#2a1b3d" stroke-width=".8"') : D.circ(-0.600, -2.300, 1.300, '#2a1b3d') + D.circ(4.700, -2.300, 1.200, '#2a1b3d') + D.circ(-0.200, -2.900, 0.450, '#ffffff') + D.circ(5.100, -2.900, 0.420, '#ffffff'))
      + (open ? D.path('M1 -.4l8.500 -2.600 -3.600 3.200 3.400 3.200q-6 1.400 -8.300 -1.800z', '#ff9a2e') + D.path('M4 .2l2.600 0 -2 1.200z', '#b2412a') : D.path('M1 -.2q5.600 -1.400 7.600 1 -4.600 2.200 -7.600 .6z', '#ff9a2e')) + D.oval(-3.400, 0.800, 1.200, 0.800, '#ff8aa0', 'opacity=".7"') + D.path(open ? 'M-5 1q-6 -5 -9 -3 1 5 7 6z' : 'M-5.500 0q-3.400 4 -.6 7.400 3.600 -1.600 3.200 -6z', P.dark(c, 0.14)), o.more) + (o.has ? D.pic(o.has, x + 9.500 * s, y + 6.500 * s, 9 * s) : '');
  };
  // a clock face. o: marks (every minute), fives (5, 10, 15 round the outside), zone (light the part between two hours), names (hour, minutes), ghost (a second time, dashed), hot ('short' or 'long')
  var face = function (cx, cy, r, t, o) {
    o = o || {}; var g = P.grad(['#fffdf4', '#fdeecb'], 'ball'), w = P.grad(['#e9a45c', '#a85f2c']), s = g.def + w.def + D.circ(cx, cy + r * 0.05, r * 1.160, 'rgba(50,20,10,.25)') + D.circ(cx, cy, r * 1.150, w.url) + D.circ(cx, cy, r * 1.040, '#7a4320') + D.circ(cx, cy, r, g.url), i, p, q, h = (t / 720) * TAU, m = ((t % 60) / 60) * TAU;
    if (o.zone != null) { p = pol(cx, cy, r * 0.960, o.zone / 12 * TAU); q = pol(cx, cy, r * 0.960, (o.zone + 1) / 12 * TAU); s += D.path('M' + cx + ' ' + cy + 'L' + p.join(' ') + 'A' + r * 0.960 + ' ' + r * 0.960 + ' 0 0 1 ' + q.join(' ') + 'Z', 'rgba(255,150,120,.38)', 'class="k-glow"'); }
    for (i = 0; i < 60; i++) if (o.marks || i % 5 === 0) { p = pol(cx, cy, r * (i % 5 ? 0.900 : 0.860), i / 60 * TAU); q = pol(cx, cy, r * 0.965, i / 60 * TAU); s += D.line(p[0], p[1], q[0], q[1], '#8a5a34', i % 5 ? r * 0.018 : r * 0.036); }
    for (i = 1; i <= 12; i++) { p = pol(cx, cy, r * 0.700, i / 12 * TAU); s += K.txt(p[0], p[1] + r * 0.095, i, r * 0.250, INK); if (o.fives) { q = pol(cx, cy, r * 1.300, i / 12 * TAU); s += D.circ(q[0], q[1], r * 0.145, '#ffffff', 'stroke="' + BLUE + '" stroke-width=".4"') + K.txt(q[0], q[1] + r * 0.055, i * 5 % 60, r * 0.175, BLUE); } }
    var hand = function (a, len, wd, c, tip, more) { var e = pol(cx, cy, len, a), b = pol(cx, cy, -len * 0.180, a); return '<g>' + (more ? D.line(b[0], b[1], e[0], e[1], '#ffd23f', wd + 2.600, more) : '') + D.line(b[0], b[1], e[0], e[1], '#ffffff', wd + 0.900) + D.line(b[0], b[1], e[0], e[1], c, wd) + (tip ? D.circ(e[0], e[1], wd * 1.050, c, 'stroke="#ffffff" stroke-width=".5"') : '') + '</g>'; };
    if (o.ghost != null) { p = pol(cx, cy, r * 0.470, (o.ghost / 720) * TAU); q = pol(cx, cy, r * 0.880, ((o.ghost % 60) / 60) * TAU); s += D.line(cx, cy, p[0], p[1], '#9333c9', r * 0.130, 'stroke-dasharray="' + r * 0.110 + ' ' + r * 0.170 + '"') + D.line(cx, cy, q[0], q[1], '#9333c9', r * 0.075, 'stroke-dasharray="' + r * 0.130 + ' ' + r * 0.120 + '"') + D.circ(q[0], q[1], r * 0.070, '#9333c9', 'stroke="#ffffff" stroke-width=".4"'); }
    s += hand(h, r * 0.440, r * 0.115, RED, true, o.hot === 'short' ? 'class="k-glow"' : '') + hand(m, r * 0.840, r * 0.068, BLUE, false, o.hot === 'long' ? 'class="k-glow"' : '') + D.circ(cx, cy, r * 0.085, '#ffd36b', 'stroke="#8a5a34" stroke-width=".5"');
    if (o.names) { p = pol(cx, cy, r * 0.300, h); q = pol(cx, cy, r * 0.420, m); if (Math.abs(p[0] - q[0]) < r * 0.620 && Math.abs(p[1] - q[1]) < r * 0.250) p = pol(cx, cy, r * 0.360, h + Math.PI * (Math.abs(Math.sin((h - m) / 2)) > 0.700 ? 0.500 : 1)); var tag = function (z, txt, c) { var tw = r * (txt.length > 4 ? 0.370 : 0.250); return D.rect(z[0] - tw, z[1] - r * 0.110, tw * 2, r * 0.210, c, 1.200, 'stroke="#ffffff" stroke-width=".4"') + K.txt(z[0], z[1] + r * 0.055, txt, r * 0.160, '#ffffff'); }; s += tag(q, 'minutes', BLUE) + tag(p, 'hour', RED); }
    return s;
  };
  // the big house: a clock with a little door on top. o: bird 0 to 1 (how far out), call, has, plus everything `face` takes
  var chalet = function (cx, cy, r, t, o) {
    var c = SKY[place], w = P.grad([P.light(c.wood, 0.2), c.wood, P.dark(c.wood, 0.14)]), k = r / 21, L = cx - 29 * k, R = cx + 29 * k, top = cy - 40 * k, eave = cy - 14 * k, bot = cy + 27 * k, s = w.def, i, dy = cy - 30.500 * k, out = o.bird || 0;
    s += D.oval(cx, bot + 0.600, 33 * k, 2.200, 'rgba(40,20,30,.24)') + D.path('M' + (L + 3 * k) + ' ' + (eave - 3 * k) + 'L' + cx + ' ' + (top + 3 * k) + 'L' + (R - 3 * k) + ' ' + (eave - 3 * k) + 'V' + bot + 'H' + (L + 3 * k) + 'Z', w.url); for (i = 1; i < 8; i++) s += D.line(L + (3 + i * 6.600) * k, eave + 2 * k, L + (3 + i * 6.600) * k, bot - 1, P.dark(c.wood, 0.200), 0.350, 'opacity=".6"');
    // the roof, with carved hearts, and leaves at the corners
    s += D.path('M' + (L - 3 * k) + ' ' + (eave + 2 * k) + 'L' + cx + ' ' + (top - 3 * k) + 'L' + (R + 3 * k) + ' ' + (eave + 2 * k), 'none', 'stroke="' + P.dark(c.roof, 0.250) + '" stroke-width="' + 6 * k + '"') + D.path('M' + (L - 3 * k) + ' ' + (eave + 1 * k) + 'L' + cx + ' ' + (top - 4 * k) + 'L' + (R + 3 * k) + ' ' + (eave + 1 * k), 'none', 'stroke="' + c.roof + '" stroke-width="' + 4.600 * k + '"');
    [[L - 1 * k, eave + 6 * k, -1], [R + 1 * k, eave + 6 * k, 1]].forEach(function (q) { s += D.path('M' + q[0] + ' ' + q[1] + 'q' + 5 * q[2] * k + ' -1 ' + 5.500 * q[2] * k + ' 5 -5 ' + 1.500 * k + ' ' + -5.500 * q[2] * k + ' ' + -5 * k + 'z', '#5fae57') + D.circ(q[0] - 1 * q[2] * k, q[1] + 1.500 * k, 1.300 * k, '#ff6b5e'); });
    // the little door, and Kiki on her spring
    s += D.rect(cx - 6.200 * k, dy - 6 * k, 12.400 * k, 11.500 * k, '#2f1a2a', 2.400 * k, 'stroke="#ffe0a3" stroke-width="' + 1 * k + '"'); if (out < 0.050) s += D.rect(cx - 5.600 * k, dy - 5.400 * k, 5.400 * k, 10.300 * k, '#e4572e', 1) + D.rect(cx + 0.200 * k, dy - 5.400 * k, 5.400 * k, 10.300 * k, '#e4572e', 1) + D.circ(cx - 1.300 * k, dy, 0.700 * k, '#ffd36b') + D.circ(cx + 1.300 * k, dy, 0.700 * k, '#ffd36b');
    else { s += D.poly([[cx - 6 * k, dy - 5.500 * k], [cx - 10.500 * k, dy - 4 * k], [cx - 10.500 * k, dy + 6 * k], [cx - 6 * k, dy + 5 * k]], '#e4572e') + D.poly([[cx + 6 * k, dy - 5.500 * k], [cx + 10.500 * k, dy - 4 * k], [cx + 10.500 * k, dy + 6 * k], [cx + 6 * k, dy + 5 * k]], '#e4572e'); }
    s += face(cx, cy, r, t, o); if (out >= 0.050) { var bx = cx + 13 * k * out, by = dy - 0.500 * k, z = 'M' + cx + ' ' + (by + 2); for (i = 1; i <= 6; i++) z += 'L' + (cx + (bx - cx) * i / 6).toFixed(2) + ' ' + (by + (i % 2 ? 0.600 : 3.400) * k).toFixed(2); s += D.path(z, 'none', 'stroke="#c9d3e6" stroke-width="' + 0.900 * k + '"') + kiki(bx, by, 0.860 * k * (0.700 + out * 0.300), { call: o.call, has: o.has }); }
    return s;
  };
  // a small house for the matching rounds: its own clock, a door for a bird, a hook for the number sign
  var hut = function (cx, y, w, t, o) { var c = SKY[place], r = w * 0.330, a = P.grad([P.light(c.wood, 0.2), c.wood]), cy = y - w * 0.900, top = cy - w * 0.800, s = a.def + D.oval(cx, y + 0.400, w * 0.560, 1.600, 'rgba(40,20,30,.22)') + D.path('M' + (cx - w * 0.440) + ' ' + y + 'V' + (cy - w * 0.360) + 'L' + cx + ' ' + (top + 2) + 'L' + (cx + w * 0.440) + ' ' + (cy - w * 0.360) + 'V' + y + 'Z', a.url) + D.path('M' + (cx - w * 0.530) + ' ' + (cy - w * 0.300) + 'L' + cx + ' ' + top + 'L' + (cx + w * 0.530) + ' ' + (cy - w * 0.300), 'none', 'stroke="' + c.roof + '" stroke-width="' + w * 0.120 + '"'); return s + D.circ(cx, cy - w * 0.530, w * 0.110, '#2f1a2a', 'stroke="#ffe0a3" stroke-width=".7"') + (o.bird ? kiki(cx + (o.bird - 1) * 2, cy - w * 0.560, w * 0.0170, { call: o.call, c: ['#36a3d9', '#e4679f', '#5fae57'][o.i || 0] }) : '') + face(cx, cy, r, t, o); };
  var flap = function (x, y, w, h, t, size) { return D.rect(x - w / 2, y - h / 2, w, h, '#232a3d', 1.600, 'stroke="#4a546e" stroke-width=".7"') + D.rect(x - w / 2 + 0.500, y - h / 2 + 0.500, w - 1, h / 2 - 0.700, '#323b54', 1.200) + D.line(x - w / 2 + 0.400, y, x + w / 2 - 0.400, y, '#141927', 0.500) + K.txt(x, y + size * 0.360, t, size, '#ffd36b'); };

  // tick for a hand, cuckoo for the bird. Off when the sound button is off
  var ac = null, tone = function (list) {
    try {
      if (document.querySelector('.lk-mute path[d^="M16 9.5"]')) return; var C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = ac || new C(); if (ac.state === 'suspended') ac.resume(); var t0 = ac.currentTime + 0.01;
      list.forEach(function (n) { var o = ac.createOscillator(), g = ac.createGain(), t = t0 + n[1]; o.type = n[4] || 'sine'; o.frequency.setValueAtTime(n[0] * 1.030, t); o.frequency.exponentialRampToValueAtTime(n[0], t + 0.040); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(n[3], t + 0.020); g.gain.exponentialRampToValueAtTime(0.0001, t + n[2]); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + n[2] + 0.030); });
    } catch (e) { /* no sound on this device */ }
  };
  var cuckoo = function (k) { var u = k || 1; tone([[784 * u, 0, 0.160, 0.260], [1568 * u, 0, 0.100, 0.040], [659 * u, 0.170, 0.260, 0.260], [1318 * u, 0.170, 0.140, 0.040]]); }, tock = function (k) { tone([[k ? 1500 : 1150, 0, 0.035, 0.140, 'triangle']]); };

  K.look('cuckoo', { world: 'none|none|0||bell|0', host: '🐦', fx: 'bell',
    face: function (m) { return '<g transform="translate(46 56) scale(4.900)">' + kiki(0, 0, 1, { call: m !== 'idle' }) + '</g>' + D.path('M22 20q24 -16 48 0l-4 -13q-20 -10 -40 0z', '#5fae57') + D.path('M19 21q27 -17 54 0', 'none', 'stroke="#3f7d45" stroke-width="5"') + D.path('M66 10q8 -10 10 -8 -1 8 -8 12z', '#ff6b5e'); },
    art: function (p) {
      var c = SKY[place] || SKY.village, T = p.T, o = p.top, g = P.grad(c.sky), h1 = P.grad([P.light(c.hill[0], 0.2), c.hill[0]]), h2 = P.grad(c.hill), y = o + 58, s = g.def + h1.def + h2.def + '<rect width="100" height="' + T + '" fill="' + g.url + '"/>', i, x;
      if (place === 'sky') { // one long day in one picture: pink morning, bright noon, dark night
        var d = P.grad(['#ffb88a', '#ffd9b0', '#8fd3f7', '#5cbcf0', '#6a78c9', '#232a63', '#161b48'], 'flat'); s += d.def + '<rect width="100" height="' + T + '" fill="' + d.url + '"/>' + '<rect y="' + (o + 30) + '" width="100" height="40" fill="#ffffff" opacity=".12"/>'; for (i = 0; i < 26; i++) { x = 72 + p.rnd() * 28; s += D.circ(x, p.rnd() * (o + 50), 0.200 + p.rnd() * 0.400, '#ffffff', 'opacity=".9"'); } s += P.cloud(47, o + 3, 0.7) + P.cloud(30, o - 9, 0.8, '#fff3e6');
      } else s += (place === 'station' ? P.moon(76, o - 7, 4) : P.sun(76, o - 8, 4.200)) + P.cloud(24, o - 7, 0.9, '#ffffff', 'opacity=".9"') + P.cloud(94, o + 8, 0.7, '#ffffff', 'opacity=".7"');
      s += P.mountain(16, y + 2, 54, 42, P.light(c.mt, 0.15)) + P.mountain(86, y + 2, 58, 46, P.light(c.mt, 0.1)) + P.mountain(52, y + 2, 60, 30, c.mt) + D.path('M0 ' + (y + 1) + 'Q24 ' + (y - 9) + ' 50 ' + (y - 1) + 'T100 ' + (y - 4) + 'V' + T + 'H0Z', h1.url);
      [[6, 0], [14, 1.500], [87, 0.500], [95, -1]].forEach(function (q) { s += P.pine(q[0], y + 3 + q[1], 0.900, c.snow ? '#4f8f86' : '#3f8f5f'); }); s += D.path('M0 ' + (y + 12) + 'Q40 ' + (y + 2) + ' 100 ' + (y + 11) + 'V' + T + 'H0Z', h2.url);
      if (c.snow) for (i = 0; i < 22; i++) s += D.circ(p.rnd() * 100, y + 14 + p.rnd() * 40, 0.500, '#ffffff', 'opacity=".9"'); else s += P.grass(0, y + 18, 100, P.dark(c.hill[1], 0.12), 40) + P.grass(0, T - 2, 100, P.dark(c.hill[1], 0.25), 44) + [[5, 40], [94, 38], [12, 58], [88, 60]].map(function (q, j) { return P.flower(q[0], y + q[1], 0.700, ['#ff7aa2', '#ffffff', '#ffb52e', '#9b8cff'][j]); }).join('');
      return s;
    } });

  // ------------------------------------------------------------ the rounds
  var KIND = {}, int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, tapN = function (id, n) { return n > 0 ? [{ tap: id, times: n }] : []; };
  // a card you can drag to one of the spots, or tap: then it goes to the first free one
  var cards = function (X, list, xs, y, w, h, put) { var st = X.stage; return list.map(function (html, i) { var from = null, sp = X.g(st.sprite({ id: 'c' + i, kind: 'card', value: i, drag: true, w: w, h: h, x: xs[i], y: y, z: 9, label: 'Card ' + (i + 1), html: html })); sp.el.addEventListener('pointerdown', function (e) { from = [e.clientX, e.clientY]; }); sp.el.addEventListener('click', function (e) { if (st.locked || (from && e.clientX && Math.abs(e.clientX - from[0]) + Math.abs(e.clientY - from[1]) > 9)) return; if (st.picked) st._pick(null); X.act(function () { put(i, -1); })(sp); st.changed(); }); return sp; }); };
  var spots = function (X, list, put) { list.forEach(function (q, j) { X.stage.zone({ id: 'z' + j, x: q[0] - q[2] / 2, y: q[1] - q[3] / 2, w: q[2], h: q[3], look: 'ghost', showLabel: false, label: 'Place ' + (j + 1), layout: 'free', accepts: 'card', z: 4, onDrop: function (sp) { sp.home(); sp.moveTo(sp.homeX, sp.homeY, { jump: true }); X.act(function () { put(sp.value, j); })(sp); } }).el.style.opacity = 0; }); };
  // d.at[card] = spot. A spot holds one card; the one that was there goes back to the tray
  var hang = function (d, i, j, n) { var k; if (j < 0) { for (k = 0; k < n; k++) if (d.at.indexOf(k) < 0) { j = k; break; } if (j < 0) return false; } var was = d.at.indexOf(j); if (was >= 0 && was !== i) d.at[was] = -1; d.at[i] = j; d.moved = true; return true; };

  // ---- day and row: three pictures, one path of the sun
  var PATH = [[17, 58], [50, 44], [83, 58]], sunAt = function (k) { var a = Math.PI * (0.02 + 0.96 * k); return [50 - 44 * Math.cos(a), 74 - 44 * Math.sin(a)]; };
  var ordered = function (key) {
    return {
      read: function (o, bad) { var l = o[key].map(function (e) { return e.replace('\uFE0F', ''); }), t = (o.trap || []).map(function (e) { return e.replace('\uFE0F', ''); }); if (l.length !== 3 || !l.every(function (e, i) { return THINGS[e] && THINGS[e][0] === i; }) || t.length !== 3 || t.join() === l.join() || !t.every(function (e) { return l.indexOf(e) >= 0; })) bad('needs three pictures from THINGS in order, and a `trap` in another order'); return { l: l, tray: [l[1], l[2], l[0]], trap: t, tags: key === 'day' ? ['morning', 'noon', 'night'] : ['first', 'next', 'last'] }; },
      data: function () { return { at: [-1, -1, -1] }; }, say: function () { return key === 'day' ? 'Hang each picture where it belongs in the day!' : 'What comes first, next and last? Hang them up!'; }, ask: function () { return key === 'day' ? 'What do we do in the morning, at noon, at night?' : 'Put them in order: first, next, last!'; }, action: key === 'day' ? 'Start the day!' : 'Play it!',
      win: function (G) { var l = G.r.l, n = function (i) { return THINGS[l[i]][1]; }; return key === 'day' ? cap(n(0)) + ' in the morning, ' + n(1) + ' at noon, ' + n(2) + ' at night.' : 'First ' + n(0) + ', next ' + n(1) + ', last ' + n(2) + '.'; }, why: function () { return key === 'day' ? 'The sun comes up in the morning. It is high at noon. Then it is dark.' : 'Think what must happen before the others can.'; },
      steps: function (G, slip) { var r = G.r, l = slip ? r.trap : r.l; return l.map(function (e, j) { return { drag: 'c' + r.tray.indexOf(e), to: 'z' + j }; }); }, ready: function (r, d) { return d.at.indexOf(-1) < 0; }, check: function (r, d) { return r.tray.every(function (e, i) { return d.at[i] === r.l.indexOf(e); }); }, trap: function (r, d) { return r.tray.every(function (e, i) { return d.at[i] === r.trap.indexOf(e); }); },
      lesson: function (G) { var l = G.r.l, n = function (i) { return THINGS[l[i]][1]; }; return key === 'day' ? ['The day starts here, in the morning: ' + n(0) + '.', { at: 1, say: 'At noon the sun is high: ' + n(1) + '.' }, { at: 2, say: 'When it is dark it is night: ' + n(2) + '.' }] : ['Before all the others: ' + n(0) + '. That is first.', { at: 1, say: 'After that comes ' + n(1) + '.' }, { at: 2, say: 'And at the end, last: ' + n(2) + '.' }]; },
      scene: function (X, E) {
        var r = X.r, d = X.d, st = X.stage, k = 0.080, odd = -1, seen = -1, put = function (i, j) { if (!hang(d, i, j, 3)) { sound('no'); return; } E.go = false; k = 0.080; odd = seen = -1; E.calm(); tock(1); fx.boom(st, 'spark', PATH[d.at[i]][0], PATH[d.at[i]][1], { n: 10 }); };
        var sps = cards(X, r.tray.map(function (e) { return '<div class="lk-key" style="font-size:12.500cqw">' + e + '</div>'; }), [20, 50, 80], 107, 22, 17, put); spots(X, PATH.map(function (q) { return [q[0], q[1], 26, 24]; }), put);
        return {
          draw: function () {
            sps.forEach(function (sp, i) { sp.el.style.opacity = d.at[i] < 0 ? 1 : 0.350; }); var z = '', i, a = sunAt(k), dark = key === 'day' ? 0 : 0, path = 'M'; for (i = 0; i <= 24; i++) path += (i ? 'L' : '') + sunAt(i / 24).map(function (v) { return v.toFixed(1); }).join(' ');
            z += D.path(path, 'none', 'stroke="#ffffff" stroke-width=".8" stroke-dasharray="1.600 1.800" opacity=".75"') + (key === 'day' && k > 0.720 ? P.moon(a[0], a[1], 4.600) : key === 'day' ? P.sun(a[0], a[1], 4.200) : kiki(a[0], a[1], 0.700, { call: E.go }));
            PATH.forEach(function (q, j) {
              var c = d.at.indexOf(j), sway = odd === j ? 'class="k-shake"' : '', night = key === 'day' && j === 2; z += D.circ(q[0], q[1] + 0.800, 11.800, 'rgba(40,20,50,.25)') + D.circ(q[0], q[1], 11.600, night ? '#5a66c4' : j === 0 && key === 'day' ? '#ffe3c4' : '#d9f1ff', 'stroke="' + (odd === j ? '#ff8a5c' : '#e8b05c') + '" stroke-width="1.900"');
              if (night) z += D.circ(q[0] - 6, q[1] - 5, 0.600, '#fff') + D.circ(q[0] + 6, q[1] - 6.500, 0.700, '#fff') + D.circ(q[0] + 7, q[1] + 2, 0.500, '#fff'); z += c >= 0 ? D.pic(r.tray[c], q[0], q[1] - 0.600, E.go && seen === j ? 18.500 : 15.500, sway) : K.txt(q[0], q[1] + 4, '?', 12, night ? '#dfe3ff' : '#b98a4a'); z += P.plank(q[0], q[1] + 12.600, 26, 6.200, r.tags[j], 4.700);
            });
            // the bear lives through the day: he eats, or he falls asleep in the pancakes
            z += D.oval(50, 97, 13, 1.800, 'rgba(40,20,30,.2)') + D.pic('🐻', 50, 88, 17, E.go && odd >= 0 ? 'class="k-shake"' : E.party_ ? 'class="k-bob" style="animation-duration:.5s"' : ''); if (E.go && odd >= 0 && key === 'day') z += D.text(62, 80, odd === 2 ? '?!' : 'Zzz', 6, '#ffffff', 'middle', INK); return z;
          },
          point: function () { if (X.teach < 1 && !X.help) return null; if (X.teach === 1 && d.moved && !X.help) return null; for (var i = 0; i < 3; i++) if (d.at[r.tray.indexOf(r.l[i])] !== i) return [[20, 50, 80][r.tray.indexOf(r.l[i])], 112]; return null; },
          run: function (won) {
            var stop = 3, i; for (i = 0; i < 3; i++) if (d.at.indexOf(i) !== r.tray.indexOf(r.l[i])) { stop = i; break; } var goal = stop > 2 ? 0.960 : [0.130, 0.500, 0.870][stop], n = Math.round(goal * 26); E.go = true; odd = seen = -1;
            E.seq(n, 60, function (q) { k = goal * (q + 1) / n; var j = k > 0.120 && k < 0.200 ? 0 : k > 0.470 && k < 0.560 ? 1 : k > 0.840 ? 2 : -1; if (j >= 0 && j !== seen && j < stop) { seen = j; cuckoo(1 + j * 0.120); fx.boom(st, 'star', PATH[j][0], PATH[j][1], { n: 9 }); } }, function () { if (won) { E.party_ = true; X.say(key === 'day' ? 'What a lovely day! Good night, Bear.' : 'First, next, last. Just right!'); E.party(); } else { odd = stop; sound('chop'); var it = THINGS[r.tray[d.at.indexOf(stop)]][1]; X.say(key === 'day' ? it.charAt(0).toUpperCase() + it.slice(1) + (stop === 1 ? ' at noon?' : stop ? ' at night?' : ' in the morning?') + ' Bear is all mixed up!' : 'Wait! ' + it.charAt(0).toUpperCase() + it.slice(1) + ' cannot be ' + r.tags[stop] + '.'); } }, 200);
          }, reset: function () { k = 0.080; odd = seen = -1; }
        };
      }
    };
  };
  KIND.day = ordered('day'); KIND.row = ordered('row');

  // ---- today: the week is a train, one day in every wagon. One night moves the flag one wagon on
  KIND.today = {
    read: function (o, bad) { var k = DAYS.indexOf(o.today); if (k < 0) bad('`today` is the name of a day'); var i = o.from == null ? 2 : o.from, l = []; if (!int(i, 1, 3)) bad('`from` is 1 to 3: the wagon that is today'); for (var j = 0; j < 5; j++) l.push(DAYS[(k - i + j + 14) % 7]); return { today: o.today, i: i, l: l, before: l[i - 1], after: l[i + 1] }; },
    data: function () { return { at: [-1, -1] }; }, say: function () { return 'Drag the two signs to the right wagons!'; }, ask: function (G) { return 'Today is ' + G.r.today + '. Where is yesterday? Where is tomorrow?'; }, action: 'Choo choo!', win: function (G) { var r = G.r; return 'Yesterday was ' + r.before + '. Tomorrow is ' + r.after + '.'; }, why: function () { return 'Tomorrow comes after one sleep. Yesterday is already over.'; },
    steps: function (G, slip) { var i = G.r.i; return [{ drag: 'c1', to: 'z' + (slip ? i - 1 : i + 1) }, { drag: 'c0', to: 'z' + (slip ? i + 1 : i - 1) }]; }, ready: function (r, d) { return d.at[0] >= 0 && d.at[1] >= 0; }, check: function (r, d) { return d.at[0] === r.i - 1 && d.at[1] === r.i + 1; }, trap: function (r, d) { return d.at[1] === r.i - 1 && d.at[0] === r.i + 1; },
    lesson: function (G) { var r = G.r; return ['Today is ' + r.today + '. Sleep one night, and it is ' + r.after + '.', { at: 1, say: 'So ' + r.after + ' is tomorrow.' }, { at: 2, say: 'The day before is over. ' + r.before + ' was yesterday.' }]; },
    scene: function (X, E) {
      var r = X.r, d = X.d, st = X.stage, W = 19.400, x0 = 1.500, Y = 76, cx = function (j) { return x0 + (j + 0.5) * W; }, flag = r.i, night = 0, col = ['#ff8a5c', '#ffc531', '#58c07a', '#3aa7d8', '#a06be0'], TXT = ['yesterday', 'tomorrow'], TC = ['#8a6fd1', '#1f9f78'];
      var put = function (i, j) { if (j === r.i) { sound('no'); X.say('That wagon is today!'); return; } if (j < 0) { j = [0, 1, 2, 3, 4].filter(function (k) { return k !== r.i && d.at.indexOf(k) < 0; })[0]; } hang(d, i, j, 5); E.hung = j; E.go = false; flag = r.i; night = 0; E.calm(); tock(1); fx.boom(st, 'spark', cx(j), 52, { n: 8 }); };
      var sps = cards(X, TXT.map(function (t, i) { return '<div class="lk-key" style="font-size:5.600cqw;color:#fff;--kd:' + P.dark(TC[i], 0.3) + ';background:' + TC[i] + '">' + (i ? '' : '◀ ') + t + (i ? ' ▶' : '') + '</div>'; }), [26, 74], 107, 42, 13, put); spots(X, [0, 1, 2, 3, 4].map(function (j) { return [cx(j), 66, W, 44]; }), put);
      var sign = function (x, y, t, c, more) { return '<g ' + (more || '') + '>' + D.line(x, y, x, 61, '#7a4a2a', 1.100) + D.rect(x - 9.600, y - 4, 19.200, 8, c, 1.600, 'stroke="#ffffff" stroke-width=".7"') + K.txt(x, y + 1.200, t, 3.350, '#ffffff') + '</g>'; };
      return {
        draw: function () {
          sps.forEach(function (sp, i) { sp.el.style.opacity = d.at[i] < 0 ? 1 : 0.350; }); var z = '', i, g = P.grad(['#7d8bab', '#4d5a7d']);
          z += g.def + D.rect(0, 86, 100, 1.500, '#6b4a34') + D.rect(0, 89, 100, 1.300, '#6b4a34'); for (i = 0; i < 17; i++) z += D.rect(i * 6.200, 85.300, 2.200, 6, '#8a6244', 0.500);
          for (i = 0; i < 5; i++) { var c = col[i], a = P.grad([P.light(c, 0.3), c, P.dark(c, 0.12)]), x = cx(i), on = i === flag; z += a.def + D.rect(x - W / 2 + 0.500, 62, W - 1, 20, a.url, 2, on ? 'stroke="#ffffff" stroke-width="1.100"' : '') + D.rect(x - W / 2 - 0.200, 60.600, W + 0.400, 2.600, P.dark(c, 0.35), 1.200) + D.rect(x - 6, 65, 12, 8, '#fff7e0', 1.300) + K.txt(x, 79.200, r.l[i], r.l[i].length > 8 ? 3.300 : 3.900, '#ffffff') + D.circ(x - 5, 84, 2.500, '#2f3550') + D.circ(x + 5, 84, 2.500, '#2f3550') + D.circ(x - 5, 84, 1, '#c9d0e4') + D.circ(x + 5, 84, 1, '#c9d0e4'); if (on) z += D.pic('🐻', x, 68.600, 8.500); }
          z += D.path('M100 80h-1v-8h1z', g.url); TXT.forEach(function (t, i) { if (d.at[i] >= 0) z += sign(cx(d.at[i]), 46, t, TC[i], d.at[i] === E.hung && !E.go ? 'class="k-pop"' : ''); }); z += sign(cx(flag), 55, E.go && flag !== r.i ? 'new day' : 'today', '#e4572e');
          if (X.teach >= 1 || X.help) z += D.path('M' + cx(r.i) + ' 96q' + W / 2 + ' 5 ' + (W - 1) + ' 0', 'none', 'stroke="#ffffff" stroke-width="1"') + D.poly([[cx(r.i + 1) + 0.500, 94], [cx(r.i + 1) - 3, 94.800], [cx(r.i + 1) - 1.200, 97.600]], '#ffffff') + D.text(cx(r.i) + W / 2, 97.400, 'one sleep', 4.400, '#ffffff', 'middle', INK);
          if (night > 0) z += D.rect(0, 26, 100, 98, '#141a4a', 0, 'opacity="' + (night * 0.720).toFixed(2) + '"') + '<g opacity="' + night.toFixed(2) + '">' + P.moon(50, 34, 5) + '</g>'; return z;
        },
        point: function () { if (X.teach < 1 && !X.help) return null; if (X.teach === 1 && d.moved && !X.help) return null; return d.at[1] !== r.i + 1 ? [78, 112] : d.at[0] !== r.i - 1 ? [30, 112] : null; },
        run: function (won) { E.go = true; flag = r.i; night = 0; E.seq(18, 70, function (q) { night = Math.sin((q + 1) / 18 * Math.PI); if (q === 9) { flag = r.i + 1; cuckoo(); } }, function () { night = 0; if (won) { X.say('Good morning! Tomorrow is here: ' + r.after + '.'); E.party(); } else X.say(d.at[1] !== r.i + 1 ? 'One sleep, and it is ' + r.after + '. Hang tomorrow there!' : 'Yesterday is just before today. Go one wagon back!'); }, 250); }, reset: function () { flag = r.i; night = 0; }
      };
    }
  };

  // ---- the big clock: set it, call it, read it, tell it to the minute
  var gears = function (X, E, o) { // hands you can turn. d.t is minutes after 12:00
    var d = X.d, st = X.stage, r = X.r, who = 'long', move = function (dv) { return function () { d.t = ((d.t + dv) % 720 + 720) % 720; d.moved = d.t !== r.start; E.fresh(); who = Math.abs(dv) === 60 ? 'short' : 'long'; tock(Math.abs(dv) === 60); }; }, key = function (id, x, w, c, t, dv, label) { X.key(id, '<span style="color:' + c + '">' + t + '</span>', x, w, false, label, move(dv), 4.500, 108, 13); };
    if (r.step === 1) { key('hourB', 10, 15, RED, '−1 h', -60, 'Hour hand back'); key('hourF', 27, 15, RED, '+1 h', 60, 'Hour hand on'); key('minB5', 46, 14, BLUE, '−5', -5, '5 minutes back'); key('minB', 61, 13, BLUE, '−1', -1, '1 minute back'); key('minF', 76, 13, BLUE, '+1', 1, '1 minute on'); key('minF5', 91, 14, BLUE, '+5', 5, '5 minutes on'); }
    else { key('hourB', 13, 21, RED, '◀ hour', -60, 'Hour hand back'); key('hourF', 37, 21, RED, 'hour ▶', 60, 'Hour hand on'); key('minB', 62, 22, BLUE, '◀ long', -r.step, 'Long hand back'); key('minF', 87, 22, BLUE, 'long ▶', r.step, 'Long hand on'); }
    K.touch(st, { x: o.cx - o.r * 1.250, y: o.cy - o.r * 1.150, w: o.r * 2.500, h: o.r * 2.300, z: 11, dir: 'turn', on: function () { return X.started() && !X.won(); }, value: function () { return d.t; }, start: function (p) { var far = Math.sqrt(Math.pow(p[0] - o.cx, 2) + Math.pow(p[1] - o.cy, 2)); E.grab = far < o.r * 1.220; who = far < o.r * 0.520 ? 'short' : 'long'; }, want: function (px, py) { if (!E.grab) return null;
      var a = Math.atan2(px - o.cx, o.cy - py); if (a < 0) a += TAU; if (who === 'short') return ((Math.round((a / TAU * 720 - d.t % 60) / 60) * 60 + d.t % 60) % 720 + 720) % 720;
      var m = Math.round(a / TAU * 60 / r.step) * r.step, h0 = Math.floor(d.t / 60) * 60, best = null; [-60, 0, 60].forEach(function (k) { var v = h0 + k + m; if (best === null || Math.abs(v - d.t) < Math.abs(best - d.t)) best = v; }); return (best % 720 + 720) % 720; }, set: function (v) { X.wave += 1; d.t = v; d.moved = true; E.fresh(); tock(v % 60 === 0); X.say(X.askFor()); X.draw(); st.changed(); } });
    return { who: function () { return who; } };
  };
  var gearSteps = function (r, to) { var a = r.start, dm = ((to - a) % 60 + 60) % 60, out = [], back = 60 - dm, viaBack = dm > 30 || (dm === 30 && false), cur; if (r.step === 1) { out = tapN('minF5', Math.floor(dm / 5)).concat(tapN('minF', dm % 5)); cur = a + dm; } else if (viaBack) { out = tapN('minB', back / r.step); cur = a - back; } else { out = tapN('minF', dm / r.step); cur = a + dm; } var h = ((Math.round((to - cur) / 60)) % 12 + 12) % 12; return out.concat(h <= 6 ? tapN('hourF', h) : tapN('hourB', 12 - h)); };
  var CX = 50, CY = 66, CR = 21, silly = function (X) { return X.won() ? X.pick() : SILLY[X.index % SILLY.length]; };
  KIND.set = {
    read: function (o, bad) { var t = K.toMin(o.set), s = K.toMin(o.start || '12:00'), q = K.toMin(o.trap), st = o.step || 15; if (t === null || s === null || q === null || q === t || q === s || t === s || (t - s) % st || (q - s) % st) bad('needs `set`, `start` and `trap` as times, all on whole clicks of ' + st + ' minutes'); return { t: t, start: s, trap: q, step: st, digital: o.as === 'digital' }; },
    data: function (G) { return { t: G.r.start }; }, say: function () { return 'Turn the hands with your finger. Short is hours, long is minutes!'; }, ask: function (G) { var r = G.r; return r.digital ? 'Kiki must call at ' + hm(r.t) + '. Turn the hands!' : 'Make it ' + words(r.t) + ' and wake Kiki!'; }, action: 'Cuckoo!', win: function (G) { var t = G.r.t, m = t % 60; return m === 0 ? words(t) + ': short hand on ' + hOf(t) + ', long hand on 12.' : m === 30 ? cap(words(t)) + ' is ' + hm(t) + '. The long hand went half way round.' : hm(t) + ': ' + m + ' minutes after ' + hOf(t) + '.'; },
    why: function (G) { var r = G.r, m = r.t % 60; return m === 0 ? 'The short hand shows the hour. The long hand points up to 12.' : m === 30 ? 'Half past: the long hand is on 6. The short hand is just past ' + hOf(r.t) + '.' : 'Each small mark is one minute. Each number is 5 minutes.'; },
    steps: function (G, slip) { return gearSteps(G.r, slip ? G.r.trap : G.r.t); }, check: function (r, d) { return d.t === r.t; }, trap: function (r, d) { return d.t === r.trap; },
    lesson: function (G) { var r = G.r, h = hOf(r.t), m = r.t % 60; return m === 0 ? ['The short hand tells the hour. We want ' + h + '.', 'Turn it until the short hand is on ' + h + '.', { at: 99, say: 'O’clock: the long hand points straight up.' }] : m === 30 ? ['Half past means the long hand goes half way, to 6.', { at: 1, say: 'The short hand creeps on too. It is half way past ' + h + '.' }, { at: 99, say: 'Between ' + h + ' and ' + (h % 12 + 1) + ': half past ' + h + '.' }] : ['Each number is 5 minutes. We need ' + m + '.', 'Count by fives round the clock, then by ones.', { at: 99, say: m + ' minutes past ' + h + ' is ' + hm(r.t) + '.' }]; },
    scene: function (X, E) {
      var r = X.r, d = X.d, G = gears(X, E, { cx: CX, cy: CY, r: CR });
      return {
        draw: function () { var help = X.teach >= 1 || X.help, t = r.digital ? hm(r.t) : words(r.t); return chalet(CX, CY, CR, d.t, { marks: r.step === 1, fives: r.step === 1 && help, names: X.teach >= 2 || (X.help && !E.go), hot: help && !E.go && !X.won() ? G.who() : '', bird: E.out, call: E.call, has: silly(X)}) + (r.digital ? flap(15, 48, 25, 13, t, 8.200) : P.plank(15, 48, 27, 9, t, t.length > 10 ? 3.900 : 4.700)); },
        point: function () { if ((X.teach < 1 && !X.help) || d.t === r.t) return null; if (X.teach === 1 && d.moved && !X.help) return null; var s = gearSteps({ start: d.t, step: r.step }, r.t)[0]; return s ? [{ hourB: r.step === 1 ? 12 : 16, hourF: r.step === 1 ? 29 : 40, minB: r.step === 1 ? 63 : 65, minF: r.step === 1 ? 78 : 90, minF5: 92, minB5: 48 }[s.tap], 114] : null; },
        run: function (won) { E.miss = !won; E.sing(won ? (r.t % 60 === 0 ? Math.min(3, hOf(r.t)) : 1) : 1, function () { if (won) { X.say('Cuckoo! It is ' + words(r.t) + '.'); E.party(); } else { var m = d.t % 60, ok = m === r.t % 60; X.say('Kiki calls at ' + hm(d.t) + '. ' + (ok ? 'Now the short hand: ' + hOf(r.t) + '!' : r.t % 60 === 0 ? 'Long hand up to 12!' : r.t % 60 === 30 ? 'Long hand down to 6!' : 'Check the long hand!')); } }); }
      };
    }
  };
  KIND.call = {
    read: function (o, bad) { if (!int(o.call, 1, 12) || !int(o.trap, 1, 12) || o.trap === o.call) bad('`call` and `trap` are two different hours'); return { h: o.call, t: (o.call % 12) * 60, trap: o.trap, start: 0, step: 15 }; },
    data: function () { return { n: 0 }; }, say: function () { return 'Pull the chain once for every cuckoo!'; }, ask: function () { return 'Read the clock. How many times will Kiki call?'; }, action: 'Cuckoo!', win: function (G) { return 'The short hand is on ' + G.r.h + '. It is ' + G.r.h + ' o’clock!'; }, why: function (G) { return 'The short hand tells the hour. The long hand on 12 just says o’clock.'; },
    steps: function (G, slip) { return tapN('pull', slip ? G.r.trap : G.r.h); }, check: function (r, d) { return d.n === r.h; }, trap: function (r, d) { return d.n === r.trap; }, lesson: function (G) { var h = G.r.h; return ['Look for the short, fat hand. It tells the hour.', 'It points to ' + h + '. So Kiki calls ' + h + ' times.', { at: h, say: 'The long hand on 12 means o’clock. ' + h + ' o’clock!' }]; },
    scene: function (X, E) {
      var r = X.r, d = X.d, st = X.stage, tug = 0, sung = -1, pull = function (dv) { return function () { if (d.n + dv < 0 || d.n + dv > 12) { sound('no'); return; } d.n += dv; d.moved = d.n > 0; E.fresh(); sung = -1; tock(dv > 0); if (dv > 0) { tug = 7; X.sk.after(130, function () { tug = 0; X.draw(); }); } }; };
      K.hot(X, 'pull', 89, 72, 15, 48, 'Pull the chain', pull(1)); X.key('less', 'one less', 30, 34, false, 'One chick less', pull(-1), 4.600, 109, 12); X.key('more', 'pull!', 72, 34, true, 'Pull the chain once', pull(1), 5, 109, 12);
      K.touch(st, { x: 78, y: 46, w: 21, h: 52, z: 11, on: function () { return X.started() && !X.won(); }, down: 'pull', up: 'pull', left: 'pull', right: 'pull', tap: function (x) { return Math.abs(x - 89) < 8 ? 'pull' : null; } });
      return {
        draw: function () {
          var z = chalet(43, 58, 19, r.t, { names: X.teach >= 2 || (X.help && !E.go), hot: X.teach >= 1 || X.help ? 'short' : '', bird: E.out, call: E.call, has: silly(X) }), i, y = 78 + tug, g = P.grad(['#c98a4b', '#8a5426']);
          // the chain with its pine cone, and a perch where the chicks line up: one chick, one cuckoo
          z += D.path('M89 34V' + (y - 8), 'none', 'stroke="#d9b36c" stroke-width="1.400" stroke-dasharray="1.600 .7"') + D.rect(79, 32.500, 20, 2.600, '#8a5426', 1.200) + g.def + D.path('M89 ' + (y - 9) + 'q6.500 3 5.600 10.500t-5.600 8.500q-5 -1.500 -5.600 -8.500t5.600 -10.500z', g.url); for (i = 0; i < 4; i++) z += D.path('M' + (84.400 + i * 0.300) + ' ' + (y - 4 + i * 3.200) + 'q2.300 2.400 4.600 0t4.400 0', 'none', 'stroke="#5f3718" stroke-width=".7"'); if (!d.n && !E.go) z += '<g class="k-glow">' + D.arrow(80.500, 58, 80.500, 72, '#ffffff', 1.500) + '</g>';
          z += D.rect(2, 98.200, 96, 1.800, '#8a5426', 0.900); for (i = 0; i < 12; i++) z += D.circ(7.500 + i * 7.700, 99, 0.700, '#ffe6b0'); for (i = 0; i < d.n; i++) z += D.pic('🐥', 7.500 + i * 7.700, 94 - (i === sung ? 3 : 0), 8, i === d.n - 1 && !E.go && !fx.calm ? 'class="k-pop"' : ''); if (d.n && (X.teach >= 1 || X.help || E.go)) z += D.circ(91, 104, 0.01, '#fff') + D.text(50, 90, E.go ? Math.max(0, sung + 1) || '' : d.n, 7, '#ffffff', 'middle', INK);
          return z;
        },
        point: function () { if (X.teach < 1 && !X.help) return null; if (X.teach === 1 && d.moved && !X.help) return null; return d.n < r.h ? [89, 80] : d.n > r.h ? [34, 114] : null; },
        run: function (won) { E.go = true; E.out = 1; E.seq(d.n, d.n > 6 ? 330 : 430, function (i) { sung = i; E.call = !E.call; cuckoo(); }, function () { E.call = false; if (won) { X.say('Yes! ' + r.h + ' calls: ' + r.h + ' o’clock.'); E.party(); } else { fx.shake(st, 0.6); X.say(d.n === r.trap && r.trap === 12 ? '12 calls? That is the long hand. Read the short one!' : d.n + ' calls? The short hand is on another number!'); } }, 260); }, reset: function () { sung = -1; }
      };
    }
  };
  // reels on a board. list: [{ id, key, lo, hi, x, w, t(v) }]
  var reels = function (X, E, list, y) { var d = X.d, st = X.stage; list.forEach(function (q) { var turn = function (dv) { return function () { var v = d[q.key]; v = v < 0 ? (dv > 0 ? q.lo : q.hi) : v + dv; if (v > q.hi) v = q.lo; if (v < q.lo) v = q.hi; d[q.key] = v; d.moved = true; E.fresh(); tock(dv > 0); }; }; K.hot(X, 'up' + q.id, q.x, y - 6, q.w, 12, 'Turn it up', turn(1)); K.hot(X, 'dn' + q.id, q.x, y + 6, q.w, 12, 'Turn it down', turn(-1)); K.touch(st, { x: q.x - q.w / 2, y: y - 12, w: q.w, h: 24, z: 11, on: function () { return X.started() && !X.won(); }, scrub: { y: ['dn' + q.id, 'up' + q.id] }, per: 4.500, tap: function (x, yy) { return (yy < y ? 'up' : 'dn') + q.id; } }); }); };
  var reelStep = function (id, v, lo, hi) { var up = v - lo + 1, dn = hi - v + 1; return up <= dn ? { tap: 'up' + id, times: up } : { tap: 'dn' + id, times: dn }; }, reelArt = function (x, y, w, t, bright) { return D.rect(x - w / 2, y - 9, w, 18, bright ? '#fff6dc' : '#232a3d', 2.200, 'stroke="#ffd36b" stroke-width=".9"') + (bright ? '' : D.rect(x - w / 2 + 0.700, y - 8.300, w - 1.400, 8, '#323b54', 1.700)) + K.txt(x, y + 4, t, 11, bright ? '#c0392b' : '#ffd36b') + D.path('M' + (x - 2.600) + ' ' + (y - 6) + 'l2.600 -1.700 2.600 1.700M' + (x - 2.600) + ' ' + (y + 6.200) + 'l2.600 1.700 2.600 -1.700', 'none', 'stroke="' + (bright ? '#c98a2b' : '#ff9a5c') + '" stroke-width="1.100"'); };
  KIND.read = {
    read: function (o, bad) { var t = K.toMin(o.read), q = K.toMin(o.trap); if (t === null || (t % 30) || q === null || q === t || q % 60 !== t % 60) bad('`read` is a time on the hour or half hour, `trap` another hour'); return { t: t, h: hOf(t), half: t % 60 === 30, trap: hOf(q) }; },
    data: function () { return { h: -1 }; }, say: function (G) { return G.r.half ? 'Turn the number. Which hour is it half past?' : 'Turn the number. Which hour is it?'; }, ask: function (G) { return G.r.half ? 'Half past what? Finish the sign for Kiki!' : 'What time is it? Finish the sign for Kiki!'; }, action: 'Cuckoo!', win: function (G) { var r = G.r; return r.half ? 'Half past ' + r.h + '. The short hand left ' + r.h + ' and is not at ' + (r.h % 12 + 1) + ' yet.' : 'It is ' + r.h + ' o’clock.'; },
    why: function (G) { var r = G.r; return r.half ? 'The short hand already passed ' + r.h + '. It is still on its way to ' + (r.h % 12 + 1) + '.' : 'The short hand tells the hour.'; }, steps: function (G, slip) { return [reelStep('H', slip ? G.r.trap : G.r.h, 1, 12)]; }, check: function (r, d) { return d.h === r.h; }, trap: function (r, d) { return d.h === r.trap; },
    lesson: function (G) { var r = G.r, n = r.h % 12 + 1; return r.half ? ['The long hand is on 6. That is half way: half past.', 'The short hand is between ' + r.h + ' and ' + n + '.', { at: 99, say: 'It left ' + r.h + ' and did not reach ' + n + '. Half past ' + r.h + '!' }] : ['The short hand tells the hour.', { at: 99, say: 'It points to ' + r.h + ': ' + r.h + ' o’clock.' }]; },
    scene: function (X, E) {
      var r = X.r, d = X.d, wind = 0; reels(X, E, [{ id: 'H', key: 'h', lo: 1, hi: 12, x: 72, w: 24 }], 107);
      return {
        draw: function () { var help = X.teach >= 1 || X.help || X.won(); return chalet(CX, 60, 20, r.t - wind, { names: X.teach >= 2, zone: help && r.half ? r.h % 12 : null, bird: E.out, call: E.call, has: silly(X) }) + P.block(6, 97, 88, 20, '#8a5426', 3) + K.txt(33, 109.400, r.half ? 'half past' : 'o’clock:', 8.400, '#fff3d0') + reelArt(72, 107, 22, d.h < 0 ? '?' : d.h, true); },
        point: function () { if ((X.teach < 1 && !X.help) || d.h === r.h) return null; if (X.teach === 1 && d.moved && !X.help) return null; return [76, d.h < 0 && r.h > 6 ? 115 : d.h > r.h ? 115 : 104]; },
        run: function (won) { if (won) { E.sing(1, function () { X.say('Cuckoo! It is ' + words(r.t) + '.'); E.party(); }); return; } E.go = true; wind = 0; E.seq(r.half ? 30 : 1, 45, function (i) { wind = r.half ? i + 1 : 0; if (i % 5 === 0) tock(0); }, function () { X.say(r.half ? 'Turn it back half way: it was ' + r.h + ' o’clock!' : 'Look at the short hand. Which number?'); }, 250); }, reset: function () { wind = 0; }
      };
    }
  };
  KIND.tell = {
    read: function (o, bad) { var t = K.toMin(o.tell), q = K.toMin(o.trap); if (t === null || q === null || q === t) bad('`tell` and `trap` are two different times'); return { t: t, trap: q }; }, data: function () { return { h: -1, m: -1, o: -1 }; }, say: function () { return 'Turn the board: the hour first, then the minutes!'; }, ask: function () { return 'The train board stopped! What time does the clock say?'; }, action: 'All aboard!',
    win: function (G) { var t = G.r.t; return 'It is ' + hm(t) + '. That is ' + (t % 60) + ' minutes past ' + hOf(t) + '.'; }, why: function (G) { var m = G.r.t % 60, f = Math.floor(m / 5); return 'The long hand counts minutes. ' + (f ? 'At number ' + f + ' that is already ' + f * 5 + '.' : 'Count the small marks after 12.'); },
    steps: function (G, slip) { var t = slip ? G.r.trap : G.r.t, m = t % 60; return [reelStep('H', hOf(t), 1, 12), reelStep('M', Math.floor(m / 10), 0, 5), reelStep('O', m % 10, 0, 9)]; }, ready: function (r, d) { return d.h > 0 && d.m >= 0 && d.o >= 0; }, check: function (r, d) { return d.h > 0 && d.m >= 0 && d.o >= 0 && (d.h % 12) * 60 + d.m * 10 + d.o === r.t; }, trap: function (r, d) { return d.h > 0 && d.m >= 0 && d.o >= 0 && (d.h % 12) * 60 + d.m * 10 + d.o === r.trap; },
    lesson: function (G) { var t = G.r.t, h = hOf(t), m = t % 60, f = Math.floor(m / 5), a = reelStep('H', h, 1, 12).times; return ['The short hand passed ' + h + '. So the hour is ' + h + '.', { at: a, say: 'Long hand: number ' + (f || 12) + ' is ' + f * 5 + ' minutes' + (m % 5 ? ', and ' + m % 5 + ' more is ' + m : '') + '.' }, { at: 99, say: 'So it is ' + hm(t) + '.' }]; },
    scene: function (X, E) {
      var r = X.r, d = X.d, st = X.stage, xs = [22, 56, 78], off = 0, jump = 0; reels(X, E, [{ id: 'H', key: 'h', lo: 1, hi: 12, x: xs[0], w: 24 }, { id: 'M', key: 'm', lo: 0, hi: 5, x: xs[1], w: 19 }, { id: 'O', key: 'o', lo: 0, hi: 9, x: xs[2], w: 19 }], 107);
      return {
        draw: function () {
          var help = X.teach >= 1 || X.help, mine = d.h > 0 && d.m >= 0 && d.o >= 0 ? (d.h % 12) * 60 + d.m * 10 + d.o : null, z = chalet(CX, 57, 18.500, r.t, { marks: true, fives: help || X.won(), names: X.teach >= 2 && !E.go, zone: help ? Math.floor(r.t / 60) : null, ghost: E.go && !X.won() ? mine : null, bird: E.out, call: E.call, has: silly(X) }), i;
          z += D.rect(0, 90, 100, 1.200, '#5a3b2a') + D.rect(0, 92.600, 100, 1.200, '#5a3b2a'); for (i = 0; i < 17; i++) z += D.rect(i * 6.200, 89.500, 2, 4.800, '#7a5238', 0.400); z += '<g transform="translate(' + (15 + off) + ' ' + (84.500 - (jump % 2)) + ')">' + D.pic('🚂', 0, 0, 16) + '</g>' + D.pic('🐐', E.go && !X.won() ? 84 : 86 + (off > 4 ? off + 60 : 0), 86, 9, E.go && !X.won() ? 'class="k-shake"' : '');
          z += D.rect(6, 95.500, 88, 23, '#161b2b', 3, 'stroke="#4a546e" stroke-width="1"') + reelArt(xs[0], 107, 22, d.h < 0 ? '?' : d.h) + K.txt(39.500, 110.400, ':', 12, '#ffd36b') + reelArt(xs[1], 107, 17, d.m < 0 ? '?' : d.m) + reelArt(xs[2], 107, 17, d.o < 0 ? '?' : d.o) + K.txt(xs[0], 121.300, 'hour', 4, '#ffffff') + K.txt(67, 121.300, 'minutes', 4, '#ffffff'); return z;
        },
        point: function () { if (X.teach < 1 && !X.help) return null; if (X.teach === 1 && d.moved && !X.help) return null; var m = r.t % 60, c = [['h', hOf(r.t), 0, 12], ['m', Math.floor(m / 10), 1, 5], ['o', m % 10, 2, 9]], i; for (i = 0; i < 3; i++) if (d[c[i][0]] !== c[i][1]) return [xs[c[i][2]] + 3, (d[c[i][0]] < 0 ? c[i][1] > c[i][3] / 2 : d[c[i][0]] > c[i][1]) ? 115 : 104]; return null; },
        run: function (won) { E.go = true; off = 0; if (won) { E.out = 1; cuckoo(); E.seq(16, 60, function (i) { off = i * i * 0.600; jump = i; if (i % 3 === 0) { tock(1); fx.boom(st, 'smoke', 20 + off, 76, { n: 5, size: 0.700 }); } }, function () { E.out = 1; X.say('Right on time: ' + hm(r.t) + '!'); E.party(); }, 250); } else E.seq(1, 200, function () { sound('chop'); }, function () { var m = d.m * 10 + d.o; X.say((d.h % 12) === (Math.floor(r.t / 60) + 1) % 12 ? 'The short hand did not get to ' + d.h + ' yet!' : (d.h % 12) !== Math.floor(r.t / 60) ? 'Purple is your time. Look at the short hand first!' : 'Purple is your time. ' + (m < r.t % 60 ? 'It needs more minutes!' : 'That is too many minutes!')); fx.shake(st, 0.5); }, 200); }, reset: function () { off = 0; jump = 0; }
      };
    }
  };

  // ---- match: every house has hands, every sign has numbers
  KIND.match = {
    read: function (o, bad) { var h = o.match.map(K.toMin), s = (o.signs || []).map(K.toMin), t = (o.trap || []).map(K.toMin); if (h.length < 2 || h.length > 3 || s.length < 3 || s.length > 4 || h.concat(s, t).some(function (v) { return v === null; }) || !h.every(function (v) { return s.indexOf(v) >= 0; }) || t.length !== h.length || t.join() === h.join() || !t.every(function (v) { return s.indexOf(v) >= 0; })) bad('needs 2 or 3 times in `match`, 3 or 4 `signs` with all of them in it, and a `trap` of signs'); return { h: h, s: s, trap: t }; },
    data: function (G) { return { at: G.r.s.map(function () { return -1; }) }; }, say: function () { return 'Drag the number signs to the clocks they belong to!'; }, ask: function (G) { return 'Which sign tells the time on each clock?'; }, action: 'Cuckoo!', win: function (G) { return G.r.h.map(function (t) { return words(t) + ' is ' + hm(t); }).slice(0, 2).join(', ') + '.'; }, why: function () { return 'The long hand on 6 is 30 minutes, half way round. It is not 6 minutes.'; },
    steps: function (G, slip) { return (slip ? G.r.trap : G.r.h).map(function (t, j) { return { drag: 'c' + G.r.s.indexOf(t), to: 'z' + j }; }); }, ready: function (r, d) { return r.h.every(function (t, j) { return d.at.indexOf(j) >= 0; }); }, check: function (r, d) { return r.h.every(function (t, j) { return r.s[d.at.indexOf(j)] === t; }); }, trap: function (r, d) { return r.trap.every(function (t, j) { return r.s[d.at.indexOf(j)] === t; }); },
    lesson: function (G) { return G.r.h.map(function (t, j) { var h = hOf(t), l = t % 60 === 30 ? 'Long hand on 6 is 30 minutes. This is ' + hm(t) + '.' : 'Long hand on 12 is 00. The short hand says ' + h + ': ' + hm(t) + '.'; return { at: j, say: l }; }); },
    scene: function (X, E) {
      var r = X.r, d = X.d, st = X.stage, n = r.h.length, w = n === 3 ? 31 : 35, hx = n === 3 ? [18, 50, 82] : [27, 73], Y = 83, look = -1, xs = r.s.length === 4 ? [14, 38, 62, 86] : [18, 50, 82], put = function (i, j) { if (!hang(d, i, j, n)) { sound('no'); return; } E.fresh(); look = -1; tock(1); };
      var sps = cards(X, r.s.map(function (t) { return '<svg viewBox="0 0 24 14" style="width:100%;height:100%">' + flap(12, 7, 23, 13, hm(t), 7.800) + '</svg>'; }), xs, 107, 22, 13, put); spots(X, hx.map(function (x) { return [x, 66, w, 60]; }), put);
      return {
        draw: function () { sps.forEach(function (sp, i) { sp.el.style.opacity = d.at[i] < 0 ? 1 : 0.300; }); var z = ''; hx.forEach(function (x, j) { var i = d.at.indexOf(j), off = E.go && j <= look && i >= 0 && r.s[i] !== r.h[j]; z += hut(x, Y, w, r.h[j], { i: j, bird: E.go && j <= look ? 1 : 0, call: j === look, ghost: off ? r.s[i] : null }) + D.line(x - 5, Y - w * 0.300, x - 5, Y + 1, '#7a4a2a', 0.600) + D.line(x + 5, Y - w * 0.300, x + 5, Y + 1, '#7a4a2a', 0.600); z += i >= 0 ? '<g ' + (off ? 'class="k-shake"' : E.go ? '' : 'class="k-pop"') + '>' + flap(x, Y + 5, 22, 11, hm(r.s[i]), 7.200) + '</g>' : D.rect(x - 11, Y - 0.500, 22, 11, 'rgba(255,255,255,.4)', 1.600, 'stroke="#7a4a2a" stroke-width=".7" stroke-dasharray="1.600 1.200"') + K.txt(x, Y + 7.600, '?', 7, INK); }); return z + D.line(24, 118.500, 29, 118.500, RED, 2) + D.circ(29, 118.500, 1.700, RED) + D.text(33, 120, 'hours', 4.200, RED, 'start') + D.line(53, 118.500, 62, 118.500, BLUE, 1.200) + D.text(64.500, 120, 'minutes', 4.200, BLUE, 'start'); },
        point: function () { if (X.teach < 1 && !X.help) return null; if (X.teach === 1 && d.moved && !X.help) return null; for (var j = 0; j < n; j++) { var i = r.s.indexOf(r.h[j]); if (d.at[i] !== j) return [xs[i], 112]; } return null; },
        run: function (won) { E.go = true; look = -1; var bad = -1; r.h.forEach(function (t, j) { if (bad < 0 && r.s[d.at.indexOf(j)] !== t) bad = j; }); E.seq(bad < 0 ? n : bad + 1, 560, function (j) { look = j; if (j === bad) { sound('chop'); fx.shake(st, 0.6); } else { cuckoo(1 + j * 0.120); fx.boom(st, 'star', hx[j], 40, { n: 8 }); } }, function () { if (won) { X.say('Every bird calls on time!'); E.party(); } else { var t = r.s[d.at.indexOf(bad)]; X.say(t % 60 && t % 60 < 15 ? hm(t) + ' is only ' + t % 60 + ' minutes past. See the purple hands!' : 'The purple hands show ' + hm(t) + '. Not the same!'); } }, 260); }, reset: function () { look = -1; }
      };
    }
  };

  // ---- "Watch one first!": what to do and what the parts are, said while the hand plays the opening example
  var HOWS = {
    day: function () { return ['Drag a picture to its time of the day.', { at: 2, say: 'All three up? Then the sun can start.' }]; },
    row: function () { return ['Drag what comes first to the first ring.', { at: 1, say: 'Then what comes next, and last.' }]; },
    today: function () { return ['Bear rides in today’s wagon.', { at: 1, say: 'One sleep on is tomorrow. One back was yesterday.' }]; },
    call: function (G) { return ['The short red hand is on ' + G.r.h + '.', { at: 1, say: 'Pull the chain: one chick for every cuckoo.' }]; },
    set: function (G) { return ['Red is the hour hand. Blue is the minutes hand.', { at: 1, say: 'Hold a hand and turn it round.' }]; },
    read: function () { return ['The clock shows a time. The sign needs a number.', { at: 1, say: 'Turn the number up or down.' }]; },
    match: function () { return ['Read a clock. Find the sign with that time.', { at: 1, say: 'Drag it under the house.' }]; },
    tell: function (G) { var a = reelStep('H', hOf(G.r.t), 1, 12).times; return ['Short hand: that is the hour.', { at: a, say: 'Long hand: count the minutes.' }]; }
  };

  var kindOf = function (o) { return Object.keys(KIND).filter(function (n) { return o[n] != null; })[0]; }, of = function (name) { return function (G) { var v = KIND[G.r.kind][name]; return typeof v === 'function' ? v(G) : v; }; };
  S.shell.add('cuckoo', function (spec) {
    place = SKY[spec.place] ? spec.place : 'village';
    return K.build('cuckoo', spec, {
      picks: ['🥨', '🧀', '🍪', '🌷', '🎈', '🍎'], pickKey: 'treats', pickLabel: 'Pick this treat for Kiki', lines: ['Pick a treat for Kiki the cuckoo!', 'Knock on her door 3 times!'], intro: 'Pick a treat for Kiki. Then knock on her door!',
      host: '🐦', hostLabel: 'Kiki the cuckoo', emoji: '🐦', done: 'The whole village is on time!', last: 'Last one. You can do it!', askSize: 4.500, cheerAt: [20, 32],
      read: function (o, name) { var k = kindOf(o), bad = function (t) { fail('cuckoo', name + ' ' + t); }; if (!k) bad('needs one of ' + Object.keys(KIND).join(', ')); var r = KIND[k].read(o, bad); r.kind = k; return r; },
      data: of('data'), say: of('say'), ask: of('ask'), action: of('action'), win: of('win'), why: of('why'), lesson: of('lesson'), how: function (G) { return HOWS[G.r.kind](G); }, steps: function (G, slip) { return KIND[G.r.kind].steps(G, slip); },
      check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready ? KIND[r.kind].ready(r, d) : d.moved; },
      scene: function (X) {
        var st = X.stage, V = K.view(X, 0, 26, 100, 98, 3, true), E = { go: false, out: 0, call: false, knock: 0 }, H;
        E.calm = function () { E.back = null; E.out = 0; E.call = false; }; E.fresh = function () { E.go = false; E.calm(); if (H && H.reset) H.reset(); };
        E.later = function (ms, fn) { if (!fx.calm) X.later(ms, fn); };   // with less motion the picture stays until the child does something
        E.seq = function (n, ms, each, then, wait) { var mine = X.wave, i = 0, next = function () { if (mine !== X.wave) return; if (i < n) { each(i); i += 1; X.draw(); X.sk.after(ms, next); } else { if (then) then(); X.draw(); if (E.back) E.later(4300, E.back); E.back = null; } }; X.sk.after(wait || 1, next); };
        E.sing = function (n, then) { E.go = true; E.seq(3, 60, function (i) { E.out = (i + 1) / 3; }, function () { var keep = E.back; E.back = null; E.seq(n * 2, 260, function (i) { E.call = i % 2 === 0; if (E.call) cuckoo(); }, function () { E.call = false; then(); if (keep) E.later(4300, keep); }, 60); }, 200); };
        E.party = function () { fx.boom(st, 'confetti', 50, 92, { n: 44, colors: ['#ff6b5e', '#ffc531', '#58c07a', '#36a3d9', '#ffffff'] }); if (X.index === X.total - 1) fx.finale(X, ['#ffd36b', '#ff6b5e', '#58c07a', '#ffffff']); };
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 46, h: 40, x: 50, y: 48, label: 'The door of the cuckoo', hand: [58, 44], onTap: function (n) { E.knock = n; tone([[220, 0, 0.080, 0.300, 'triangle'], [180, 0.090, 0.080, 0.250, 'triangle']]); fx.shake(st, 0.300 + n * 0.200); if (n === 3) { cuckoo(); fx.boom(st, 'star', 60, 36, { n: 16 }); } } });
        H = KIND[X.r.kind].scene(X, E); var inner = H.draw;
        // the meadow fills up: one more cow, sheep or hen after every win
        var herd = function () { var i, z = '', n = X.index + (X.won() ? 1 : 0), at_ = [[8, 78], [92, 77], [6, 90], [94, 90], [16, 73]], who = ['🐄', '🐑', '🐓', '🐐', '🐄']; for (i = 0; i < n; i++) z += D.pic(who[i], at_[i][0], at_[i][1], 8.500, X.won() ? 'class="k-bob" style="animation-duration:.6s"' : ''); return z; };
        H.draw = function () {
          if (X.started()) { V.set((/^(set|read)$/.test(X.r.kind) ? herd() : '') + inner()); return; }
          V.set(P.glow(50, 60, 46, '#ffffff', 0.450) + chalet(50, 72, 23, 600 + E.knock * 40, { bird: E.knock >= 3 ? 1 : 0, call: true, has: X.pick() }) + (X.step() > 0 && E.knock < 3 ? D.pic(X.pick(), 84, 84, 12, 'class="k-bob"') : ''));
        };
        H.miss = function () { E.back = function () { E.fresh(); X.say(X.askFor()); }; H.run(false); }; H.win = function () { H.run(true); }; H.begin = function () { E.fresh(); };
        return H;
      }
    });
  });
})();
