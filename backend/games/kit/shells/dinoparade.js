/* Sidekick game shell: dinoparade. Dino Parade. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Baby dinos march in counting order, each with its number on its tummy. Smallest first, the next one joins at the end.
   The number pops up on the tummy the moment it is made. A skipped number leaves an empty spot and the parade bumps into it.
   Six ways to make the next number, one key each:
     hatch: [11, 15], also: [16]    eggs with numbers lie in the grass: crack them in counting order.   trap: [11, 12, 14, 15, 16]
     drum: 28, n: 3                 two wheels, tens and ones. 9 rolls on to a silly 10: push the tens.  trap: ['29', '210', '211']
     swim: 7, n: 4, also: [1, 2]    turtles are stepping stones: count on from 7 to cross the river.     trap: [1, 2, 3, 4]
     paint: [37, 43]                the ones are there, the tens are blank: swipe the right paint on.    trap: 3  (every tens is a 3)
     berry: 108, n: 3               one more berry each time. Ten berries go in a basket, not a crate.   trap: ['109', '200', '201']
     lava: 198, n: 3                three stone wheels. Ten ones, ten tens: drag the hot ball on.        trap: ['199', '1100', '1101']
   Round keys: one of hatch, drum, swim, paint, berry, lava; n (2 to 5), also, trap; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), place (meadow, dusk, river, canyon, jungle, lava), leaders (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound;
  var place = 'meadow', INK = '#3b2a4a';
  // sky top to bottom, far hill, near hill, volcano, ground top and bottom, tuft
  var LOOKS = {
    meadow: [['#79d3f5', '#c4effb', '#fff3cf'], '#a5dfb4', '#7fcf8a', '#c39bd3', '#8fdc78', '#4fae5b', '#3f9a4d'],
    dusk: [['#ff9a76', '#ffc48c', '#ffeab5'], '#f3a58a', '#d9826f', '#a06a9c', '#c98a5a', '#8d5638', '#7a4a30'],
    river: [['#6fd0ee', '#b9ecf5', '#fdf6d8'], '#9fe0c6', '#74c9a4', '#b7a3dd', '#3fb4dd', '#2279b5', '#2f8f6b'],
    canyon: [['#ffb7c5', '#ffd6c2', '#fff4d6'], '#f7b48f', '#ee9a78', '#c98bb9', '#ffdca8', '#f2b277', '#d98f56'],
    jungle: [['#5cc5a7', '#a9e5b5', '#f1f7c4'], '#6cc08a', '#46a06e', '#8a7fc0', '#4f9f58', '#27663f', '#1f5a37'],
    lava: [['#1e1744', '#4a2a6b', '#a63d64', '#ff8a4c'], '#4a2a5e', '#351d4a', '#2a1840', '#3a2340', '#1e1230', '#552b4f']
  };
  var palm = function (x, y, s, c, flip) {
    var i, o = '', t = P.grad(['#a9754a', '#7a4e2e'], 'flat'); for (i = 0; i < 6; i++) { var a = [-168, -140, -108, -72, -40, -12][i]; o += '<path d="M0 0Q5 -3.4 11 1.6Q5.4 .4 0 0z" fill="' + (i % 2 ? c : P.light(c, 0.18)) + '" transform="rotate(' + (a + 4) + ')"/>'; }
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (flip ? -s : s) + ' ' + s + ')">' + t.def + D.oval(0, 0, 4.4, 0.9, 'rgba(20,10,35,.2)') + '<path d="M-1.4 0Q-1 -9 3 -17l1.6 .5Q1.6 -8 1.6 0z" fill="' + t.url + '"/><path d="M-1 -4h2.2M-.3 -8h2.1M1 -12h1.9" stroke="#6b4226" stroke-width=".5"/><g transform="translate(3.8 -17)">' + o + D.circ(-0.4, 0.8, 1.1, '#8a5a34') + D.circ(1.2, 1, 1, '#9c6a40') + '</g></g>';
  };
  var fern = function (x, y, s, c) { var o = '', i; for (i = -2; i <= 2; i++) o += '<path d="M0 0Q' + i * 2.4 + ' -7 ' + i * 4.4 + ' ' + (-8 + Math.abs(i) * 1.8) + 'Q' + i * 1.2 + ' -5 0 0z" fill="' + (i % 2 ? c : P.light(c, 0.2)) + '" stroke="' + P.dark(c, 0.15) + '" stroke-width=".2"/>'; return P.at(x, y, s, o); };
  K.look('dinoparade', { world: 'none|none|0||wood|1', host: '🐲', fx: 'thud', face: function (m) { return '<svg width="100" height="100" viewBox="-9 -27.500 23.500 23.500">' + dino(0, 0, 1, '', { right: true, k: 0, c: '#58c27d', mood: m === 'yay' ? 'yay' : m === 'oh' ? 'wow' : 'happy', hat: m === 'yay' ? '🎩' : '' }) + '</svg>'; }, art: function (p) {
    var L = LOOKS[place] || LOOKS.meadow, T = p.T, y = Math.min(p.top + 32, T * 0.6), sky = P.grad(L[0]), h1 = P.grad([P.light(L[1], 0.2), L[1]]), h2 = P.grad([P.light(L[2], 0.15), L[2]]), gr = P.grad([L[4], L[5]]), v = P.grad([P.light(L[3], 0.25), P.dark(L[3], 0.12)]), night = place === 'lava', s = sky.def + h1.def + h2.def + gr.def + v.def, i, deck = Math.min(p.top + 54, T * 0.82), dark = L[6];
    s += '<rect width="100" height="' + T + '" fill="' + sky.url + '"/>';
    if (night) for (i = 0; i < 46; i++) s += D.circ(p.rnd() * 100, p.rnd() * (y - 6), 0.15 + p.rnd() * 0.4, '#fff', 'opacity="' + (0.4 + p.rnd() * 0.6) + '"'); else s += P.sun(13, 21, 5.4) + P.cloud(38, 16, 0.8) + P.cloud(84, 24, 1) + P.cloud(58, 31, 0.6);
    s += D.path('M0 ' + y + 'Q14 ' + (y - 9) + ' 30 ' + (y - 3) + 'T62 ' + (y - 4) + 'T100 ' + (y - 6) + 'V' + T + 'H0Z', h1.url);
    // the volcano has a nap most of the day and puffs little clouds
    s += (night ? P.glow(80, y - 17, 26, '#ff7b3d', 0.9) : '') + '<path d="M58 ' + (y + 9) + 'Q70 ' + (y - 5) + ' 74.5 ' + (y - 17) + 'q5.5 -2 11 0Q90 ' + (y - 5) + ' 102 ' + (y + 9) + 'z" fill="' + v.url + '"/>' + D.path('M74.5 ' + (y - 17) + 'q5.5 -2 11 0l1.6 4.4q-1.6 3.4 -3.2 0t-3.2 1.4 -3.2 .4 -4.4 -2.200z', night ? '#ffb02e' : '#ff8f6b') + P.face(80, y - 5.4, 1, night ? 'wow' : 'sleep', night ? '' : '#4a2f5a');
    for (i = 0; i < 3; i++) s += P.cloud(80 + i * 3.4, y - 22 - i * 5.4, 0.34 + i * 0.14, night ? '#8a5b8f' : '#ffffff', 'opacity="' + (0.9 - i * 0.18) + '"');
    s += D.path('M0 ' + (y + 6) + 'Q20 ' + (y - 2) + ' 44 ' + (y + 5) + 'T100 ' + (y + 3) + 'V' + T + 'H0Z', h2.url) + palm(6, y + 13, 0.92, night ? '#5b3a7a' : '#3fa566') + palm(95, y + 14, 1, night ? '#5b3a7a' : '#46b06e', true);
    // the ground below the bridge
    s += D.path('M0 ' + (deck - 3) + 'Q26 ' + (deck - 6) + ' 52 ' + (deck - 3) + 'T100 ' + (deck - 4) + 'V' + T + 'H0Z', gr.url);
    if (place === 'river') return s + P.water(0, deck + 1, 100, T - deck, '#38a9d8') + D.path('M0 ' + (T - 48) + 'Q20 ' + (T - 52) + ' 50 ' + (T - 49) + 'T100 ' + (T - 51) + 'V' + T + 'H0Z', '#ffe3a6') + D.path('M0 ' + (T - 45.500) + 'Q20 ' + (T - 49.500) + ' 50 ' + (T - 46.500) + 'T100 ' + (T - 48.500) + 'V' + T + 'H0Z', '#f8d089') + p.pic('🐚', 6, T - 9, 6) + p.pic('🦀', 93, T - 8, 7) + p.pic('🐚', 48, T - 5, 4.6);
    for (i = 0; i < 26; i++) s += D.oval(p.rnd() * 100, deck + 4 + p.rnd() * (T - deck - 6), 0.5 + p.rnd() * 1.6, 0.3 + p.rnd() * 0.6, i % 2 ? '#ffffff' : dark, 'opacity="' + (i % 2 ? 0.16 : 0.2) + '"');
    if (place === 'canyon') ['#4d9de0', '#ff7aa2', '#ffd23f', '#3bceac', '#b388eb'].forEach(function (c, k) { var x = [8, 92, 24, 80, 5][k], q = T - [30, 34, 7, 6, 12][k]; s += D.circ(x, q, 2.6, c, 'opacity=".7"') + D.circ(x + 3.4, q + 1.6, 1.1, c, 'opacity=".7"') + D.circ(x - 2.6, q + 2.6, 0.8, c, 'opacity=".7"'); });
    if (place === 'jungle') s += fern(7, T - 32, 1.5, '#2f8a4e') + fern(94, T - 30, 1.6, '#2f8a4e');
    return s + P.grass(0, deck + 3, 100, dark, 40) + (night ? P.glow(50, T, 60, '#ff6b35', 0.35) : fern(3, T - 1, 1.3, dark) + fern(97, T - 1, 1.4, dark) + P.flower(12, T - 1.500, 0.7, '#ff7aa2') + P.flower(88, T - 1.500, 0.7, '#ffb84d')) + P.grass(0, T, 100, P.dark(dark, 0.15), 44);
  } });

  /* ------------------------------------------------------------ the dinos. They face left, because number one leads the way */
  var SKIN = ['#58c27d', '#ff9a6b', '#64b5f2', '#f287b4', '#ffcb4f', '#a48aea'];
  var digits = function (n, big) { return big / (n.length < 3 ? 1 : n.length === 3 ? 1.24 : 1.62); };
  // dino(x, y, s, n, o): stands on (x, y), about 15 wide and 20 tall. o: k kind, c color, mood, shell (egg-shell hat), hat (emoji), tens (a color for the tens box), blank, right, more
  function dino(x, y, s, n, o) {
    o = o || {}; n = n == null ? '' : String(n); var v = parseInt(n, 10) || 0, k = o.k == null ? v % 4 : o.k, c = o.c || SKIN[(v + 5) % 6], a = P.grad([P.light(c, 0.5), c, P.dark(c, 0.16)], 'ball'), d1 = P.dark(c, 0.16), acc = SKIN[(SKIN.indexOf(c) + 2) % 6] || '#ffcb4f', up = k === 2 ? -3.4 : 0, b = a.def, i, sp = '';
    b += D.oval(0, 0.2, 8, 1.3, 'rgba(20,10,35,.22)') + '<path d="M-3.600 -1.200Q-10.400 -.400 -12.200 -7.200Q-8.600 -4.800 -5 -7z" fill="' + a.url + '"/>';
    if (k !== 3 && k !== 1) [[-3.4, -19.4 + up], [-5.6, -15.6 + up], [-7, -11.2], [-8.4, -7.4]].forEach(function (q, j) { sp += '<path d="M' + (q[0] + 1.6) + ' ' + (q[1] + 1.9) + 'l-3.400 -.900 1.200 -2.900 3.200 1.400z" fill="' + (j % 2 ? acc : P.light(acc, 0.2)) + '" stroke="' + acc + '" stroke-width=".5" stroke-linejoin="round"/>'; });
    if (k === 1) sp += D.oval(-1.6, -17, 6, 6.6, d1) + D.oval(-1.6, -17, 4.700, 5.200, P.light(c, 0.35)) + D.circ(-5.6, -19.500, 0.8, acc) + D.circ(-6.200, -16, 0.8, acc) + D.circ(-4.200, -12.600, 0.8, acc);
    b += sp + (k === 2 ? '<path d="M-4.600 -9Q-3.400 -16 -1.200 -19h5.600Q4 -14 5 -9z" fill="' + a.url + '"/>' : '') + D.oval(-3.5, -0.7, 2.7, 1.500, d1) + D.oval(3.300, -0.7, 2.7, 1.500, d1) + D.oval(0, -6.900, 7.200, 6.900, a.url);
    // the head
    b += '<g transform="translate(0 ' + up + ')">' + D.oval(2, -16, 5.700, 4.800, a.url) + D.oval(5.900, -14.500, 3.700, 3, a.url) + D.circ(8.300, -15.500, 0.34, P.dark(c, 0.5)) + D.circ(7, -16, 0.34, P.dark(c, 0.5));
    if (k === 1) b += '<path d="M.4 -20l1 -3.800 1.500 3.300zM4.200 -20l1.600 -3.400 .8 3.700zM8.400 -17l1.400 -2 .2 2.800z" fill="#fff6e0" stroke="#e8d5ac" stroke-width=".3" stroke-linejoin="round"/>';
    var m = o.mood || 'happy', eye = function (ex, ey, r) { return m === 'yay' ? '<path d="M' + (ex - r * 0.8) + ' ' + (ey + 0.6) + 'q' + r * 0.8 + ' ' + -r * 1.500 + ' ' + r * 1.600 + ' 0" fill="none" stroke="' + INK + '" stroke-width=".8" stroke-linecap="round"/>' : m === 'sleep' ? '<path d="M' + (ex - r * 0.7) + ' ' + ey + 'q' + r * 0.7 + ' ' + r * 0.8 + ' ' + r * 1.4 + ' 0" fill="none" stroke="' + INK + '" stroke-width=".6" stroke-linecap="round"/>' : D.circ(ex, ey, r, '#fff') + D.circ(ex + r * 0.2, ey + 0.1, r * 0.58, INK) + D.circ(ex + r * 0.42, ey - r * 0.28, r * 0.22, '#fff'); };
    b += eye(0.8, -17.300, m === 'wow' ? 2.200 : 1.900) + eye(4.700, -17.700, m === 'wow' ? 2 : 1.700) + D.oval(1.500, -13.900, 1.100, 0.7, '#ff6f91', 'opacity=".55"') + (m === 'wow' ? D.oval(6.700, -12.600, 1, 1.200, '#7a2f45') : m === 'sad' ? '<path d="M4.600 -12.200q2 -1.500 4 -.3" fill="none" stroke="' + INK + '" stroke-width=".5" stroke-linecap="round"/>' : '<path d="M3.900 -13.200q2.600 2.800 5.400 -.3 -.6 2.900 -2.900 2.900t-2.500 -2.600z" fill="#7a2f45"/>' + (k === 3 ? '<path d="M4.800 -12.500l.5 .9 .6 -.6zM7.300 -12.300l.5 .8 .5 -.9z" fill="#fff"/>' : ''));
    if (o.shell) b += '<g transform="translate(-.5 -1.100)"><path d="M-3.400 -18.400l1.700 1.300 1.700 -1.500 1.700 1.300 1.800 -1.500 1.700 1.200 1.500 -1.500Q6.400 -24.800 1.600 -24.800T-3.400 -18.400z" fill="#fffaf0" stroke="#e8dcc4" stroke-width=".3"/>' + D.circ(-0.6, -21.500, 0.8, acc) + D.circ(3, -22, 0.9, acc) + D.circ(1.400, -19.800, 0.6, acc) + '</g>';
    b += '</g>';
    // the tummy sign: the number is always the right way round. A tens box and a ones box in the paint game
    var tum = o.tens != null ? D.rect(-6.800, -11, 13.600, 9, '#fffdf4', 1.600, 'stroke="' + d1 + '" stroke-width=".5"') + D.rect(-6.300, -10.500, 6.100, 8, o.tens || '#efe6d2', 1.200, o.tens ? '' : 'stroke="#b9a98a" stroke-width=".5" stroke-dasharray="1.200 1"') + K.txt(-3.250, -4.300, n.slice(0, -1) || '', 6.200, '#ffffff') + K.txt(3.250, -4.300, n.slice(-1), 6.200, INK)
      : n ? D.oval(0, -6, 6.100, 5.100, '#fffaea') + K.txt(0, -6 + digits(n, 6.600) * 0.36, n, digits(n, 6.600), INK) : D.oval(0, -6, 5.700, 4.900, '#fffaea', 'opacity=".9"');
    b = o.right ? b : '<g transform="scale(-1 1)">' + b + '</g>'; if (o.flop) b = '<g transform="translate(-3 .6) rotate(-88 0 -6)">' + b + '</g>' + D.pic('💫', -9, -15, 7);
    return P.at(x, y, s, '<g ' + (o.more || '') + '>' + b + tum + (o.hat ? D.pic(o.hat, o.right ? 1.4 : -1.4, -22.6 + up, 7.4) : '') + '</g>');
  }
  var ghost = function (x, y, s, on, t) { return P.at(x, y, s, D.oval(0, 0.2, 7, 1.200, 'rgba(20,10,35,.14)') + '<path d="M-7 -6.900a7 6.900 0 0 0 14 0q0 -3 -2 -5.200 2 -6.400 -4.600 -8.700 -7 0 -7.400 7.200 -.2 1 0 1.600 0 2.200 0 5.100z" fill="rgba(255,255,255,' + (on ? 0.62 : 0.34) + ')" stroke="#fff" stroke-width=".7" stroke-dasharray="1.800 1.400"/>' + (t ? K.txt(0, -5, t, 8, '#a0628a') : ''), on ? 'class="k-glow"' : ''); };
  // an egg, 12 wide and 15 tall, standing on (x, y). crack: 0 to 3
  var egg = function (x, y, s, n, crack, more) { var c = SKIN[(+n + 5) % 6] || SKIN[1], a = P.grad(['#ffffff', '#fff6e2', '#ecd9b6'], 'ball'), k = crack || 0; return P.at(x, y, s, '<g ' + (more || '') + '>' + a.def + D.oval(0, 0.2, 5.600, 1.100, 'rgba(20,10,35,.24)') + '<path d="M0 -15C4 -15 6.300 -9.800 6.300 -6.200A6.300 6.300 0 0 1 -6.300 -6.200C-6.300 -9.800 -4 -15 0 -15z" fill="' + a.url + '"/>' + D.circ(-3.200, -10, 1.100, c, 'opacity=".8"') + D.circ(2.600, -12, 0.9, c, 'opacity=".8"') + D.circ(4.400, -2.900, 0.9, c, 'opacity=".8"') + D.circ(-3.900, -2.300, 0.8, c, 'opacity=".8"') + D.oval(-2.200, -11.800, 0.9, 1.700, '#fff', 'opacity=".8" transform="rotate(24 -2.200 -11.800)"') + (k ? '<path d="M-6 -8l2.200 -1.300 1.500 1.800 1.900 -2.200' + (k > 1 ? ' 1.800 2.300 1.800 -2.200' : '') + (k > 2 ? ' 2.800 1.700' : '') + '" fill="none" stroke="#8a6a4a" stroke-width=".7" stroke-linejoin="round"/>' : '') + (n == null || n === '' ? '' : K.txt(0, -6.300 + digits(String(n), 6.800) * 0.36, n, digits(String(n), 6.800), INK)) + '</g>'); };
  var shells = function (x, y, s) { return P.at(x, y, s, '<path d="M-5.600 -4.200l1.900 1.400 1.800 -1.800 1.900 1.700 1.900 -1.700 1.800 1.700 1.900 -1.500Q5.800 0 0 0T-5.600 -4.200z" fill="#fff6e2" stroke="#e0cfa9" stroke-width=".4"/>'); };
  var turtle = function (n, w) { var c = ['#7ccf6b', '#5fc7b0', '#9ed65c'][n % 3], sh = P.grad([P.light('#c98a4b', 0.35), '#b8763c', '#8a5228'], 'ball'), l = P.dark(c, 0.1); return '<svg viewBox="-10 -8 20 15" style="width:100%;height:100%;overflow:visible">' + sh.def + D.oval(0, 5, 8.500, 1.400, 'rgba(10,40,70,.25)') + D.oval(-5.600, 3.600, 2.600, 1.600, l) + D.oval(4.800, 3.800, 2.600, 1.600, l) + '<path d="M-7.500 2.600q-2.600 .2 -2.400 2 1.800 .6 3.400 -.8z" fill="' + l + '"/>' + D.oval(8, -0.8, 2.900, 2.600, c) + D.circ(8.700, -1.700, 0.9, '#fff') + D.circ(8.900, -1.600, 0.5, INK) + '<path d="M8.300 .5q1 .8 2 0" stroke="' + INK + '" stroke-width=".4" fill="none" stroke-linecap="round"/><path d="M-7.800 3.200Q-7.400 -6.600 0 -6.600T7.400 3.200Q0 5.200 -7.800 3.200z" fill="' + sh.url + '" stroke="#7a4a26" stroke-width=".4"/>' + D.oval(-0.2, -1.300, 5.400, 3.900, '#fff6df') + K.txt(-0.2, -1.300 + digits(String(n), 5.800) * 0.36, n, digits(String(n), 5.800), INK) + '</svg>'; };
  var PAINT = ['#8d99ae', '#8d99ae', '#ff7aa2', '#3f9fe8', '#ff8a3d', '#8a63d2', '#23b08a', '#e0a100', '#e4486b', '#4d62c9', '#7a4a2a'];
  // a number wheel: a barrel with the face v, the one before peeking under it and the one after on top
  var wheel = function (x, y, w, h, v, c, hot, stone, mute) {
    var a = P.grad([P.dark(c, 0.42), c, P.light(c, 0.38), c, P.dark(c, 0.42)]), id = 'dw' + Math.round(x), t = String(v), o = a.def + D.rect(x - w / 2 - 1.200, y - h / 2 - 1.200, w + 2.400, h + 2.400, stone ? '#3b2c4d' : '#7a4a2a', 4) + D.rect(x - w / 2, y - h / 2, w, h, a.url, 3), up = v + 1, dn = v === 0 ? 9 : v - 1;
    o += '<clipPath id="' + id + '"><rect x="' + (x - w / 2) + '" y="' + (y - h / 2) + '" width="' + w + '" height="' + h + '" rx="3"/></clipPath><g clip-path="url(#' + id + ')"><g opacity=".5">' + K.txt(x, y - h * 0.36, up, 7, '#ffffff') + K.txt(x, y + h * 0.5, dn, 7, '#ffffff') + '</g>' + D.line(x - w / 2, y - h * 0.27, x + w / 2, y - h * 0.27, 'rgba(255,255,255,.4)', 0.4) + D.line(x - w / 2, y + h * 0.27, x + w / 2, y + h * 0.27, 'rgba(0,0,0,.25)', 0.4) + '</g>';
    return o + '<g ' + (hot ? 'class="k-shake" style="animation-iteration-count:infinite"' : 'class="k-pop"') + '>' + D.rect(x - w * 0.4, y - h * 0.24, w * 0.8, h * 0.48, hot ? '#ffe0a3' : '#fffdf4', 2, hot ? 'stroke="#ff5a36" stroke-width="1"' : '') + (mute ? '' : K.txt(x, y + 5, t, t.length > 1 ? 11 : 14, hot ? '#d8362a' : INK)) + '</g>';
  };
  // quiet when the child has turned the sound off
  var tell = function (t) { var m = document.querySelector('.lk-mute'); if (m && m.innerHTML.indexOf('5 5M21') >= 0) return; K.speak(t); };
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; };
  // how a made-up number sounds: 210 off the wheels is "20 10", 1100 is "100 100"
  var saidAs = function (kind, t) { if (kind === 'drum' && +t > 101) return t.charAt(0) + '0, ' + t.slice(1); if (kind === 'lava' && t.length === 4 && t !== '1000') return t.charAt(0) + '00, ' + (t.charAt(1) === '1' && t.charAt(2) === '0' ? '100' + (t.charAt(3) !== '0' ? ' ' + t.charAt(3) : '') : t.slice(1)); return t; };

  S.shell.add('dinoparade', function (spec) {
    place = LOOKS[spec.place] ? spec.place : 'meadow';
    return K.build('dinoparade', spec, {
      picks: ['👑', '🎩', '🎀', '🌻', '🧢', '🍍'], pickKey: 'leaders', pickLabel: 'The leader wears this', lines: ['What does the leader wear?', 'Knock knock! Tap the egg 3 times!'], intro: 'Pick a hat for the leader. Then hatch it!',
      host: '🐲', hostLabel: 'The parade boss', emoji: '🦕', done: 'What a parade!', last: 'Last dinos! You can do it.', askSize: 4.8, cheerAt: [50, 62],
      read: function (o, name) {
        var kinds = ['hatch', 'drum', 'swim', 'paint', 'berry', 'lava'].filter(function (q) { return o[q] != null; }), kind = kinds[0], r, i, want = [], given = [], list = function (v) { return Array.isArray(v) ? v.map(String) : null; };
        if (kinds.length !== 1) fail('dinoparade', name + ' needs exactly one of `hatch`, `drum`, `swim`, `paint`, `berry`, `lava`');
        var pair = kind === 'hatch' || kind === 'paint', from = pair ? o[kind][0] : o[kind] + 1, to = pair ? o[kind][1] : o[kind] + o.n;
        if (!int(from, 1, 999) || !int(to, from + 1, 1000) || to - from > 6) fail('dinoparade', name + ' needs whole numbers in order, 2 to 7 of them');
        for (i = from; i <= to; i++) want.push(String(i)); if (from > 1 && kind !== 'paint') given = kind === 'hatch' || kind === 'swim' || from < 3 ? [String(from - 1)] : [String(from - 2), String(from - 1)];
        if (kind === 'paint') { given = [want.shift()]; if (to > 99 || from < 10) fail('dinoparade', name + ' can only paint 10 to 99'); }
        var trap = kind === 'paint' ? want.map(function (v) { return o.trap + v.slice(-1); }) : list(o.trap);
        if (!trap || trap.length !== want.length || trap.join() === want.join()) fail('dinoparade', name + ' needs a `trap` with ' + want.length + ' numbers that is not the answer');
        r = { kind: kind, from: from, to: to, want: want, given: given, trap: trap, also: (o.also || []).map(String) };
        if ((kind === 'hatch' || kind === 'swim')) { r.pool = K.mix(want.concat(r.also), 'dino' + from + to); if (r.pool.length > 8 || !trap.every(function (t) { return r.pool.indexOf(t) >= 0; })) fail('dinoparade', name + ': every number in `trap` must be in the run or in `also` (8 at most)'); }
        if (kind === 'paint') { var a = Math.floor(from / 10), b = Math.floor(to / 10); r.pots = b < 9 ? [a, b, b + 1] : [a - 1, a, b]; if (b !== a + 1 || r.pots.indexOf(o.trap) < 0) fail('dinoparade', name + ' must cross one new ten, and `trap` is the tens digit used all the way'); }
        return r;
      },
      data: function (G) { var r = G.r, v = +r.given[r.given.length - 1] || 0; return { line: r.kind === 'swim' || r.kind === 'paint' ? r.want.map(function () { return ''; }) : [], h: Math.floor(v / 100), t: r.kind === 'drum' ? Math.floor(v / 10) : Math.floor(v / 10) % 10, o: v % 10, pot: r.kind === 'paint' ? Math.floor(r.from / 10) : 0 }; },
      say: function (G) { return { hatch: 'Tap the eggs in counting order!', drum: 'Turn the wheels. Make the next number. Then hatch it!', swim: 'Drag turtles into the river. Keep counting!', paint: 'Swipe paint over the dinos! Dip in a new color when the tens change.', berry: 'Each new dino needs one more berry!', lava: 'Turn the ones wheel. Drag a hot ball to the next wheel!' }[G.r.kind]; },
      ask: function (G) { var r = G.r, a = r.given[r.given.length - 1]; return r.kind === 'hatch' && !a ? 'Parade time! Hatch ' + r.want.join(', ') + '!' : r.kind === 'swim' ? 'Melon over there! Count on from ' + a + ' to ' + r.to + '.' : r.kind === 'paint' ? 'Rain washed the tens off! Count ' + r.from + ' to ' + r.to + '.' : ['The band is here!', 'Grandma is watching!', 'Boom goes the drum!', 'Cake at the end!', 'Wave to the crowd!'][(G.index + r.from) % 5] + ' Who comes after ' + a + '?'; },
      action: function (G) { return G.r.kind === 'swim' ? 'Hop!' : 'March!'; },
      win: function (G) { var r = G.r, tenth = r.want.filter(function (v) { return +v % 10 === 0 && +v > 10; })[0]; return r.kind === 'swim' ? 'Splash! ' + r.given[0] + ', ' + r.want.join(', ') + '.' : r.kind !== 'hatch' && tenth ? 'Hooray! After ' + (tenth - 1) + ' comes ' + tenth + '.' : 'Hooray! ' + r.want.join(', ') + '.'; },
      why: function (G) {
        var r = G.r, i = 0, all = r.given.concat(r.trap), tenth = r.want.filter(function (v) { return +v % 10 === 0; })[0]; while (i < all.length - 1 && +all[i + 1] === +all[i] + 1) i++;
        return r.kind === 'hatch' ? 'Somebody got skipped after ' + all[i] + '. Find that egg!' : r.kind === 'swim' ? 'No need to start at 1. What comes after ' + r.given[0] + '?' : r.kind === 'drum' ? 'Ten ones make a new ten. After ' + (tenth - 1) + ' comes ' + tenth + '!' : r.kind === 'paint' ? 'After ' + (tenth - 1) + ' the tens change. Next is ' + tenth + '!' : r.kind === 'berry' ? (+r.trap[r.trap.length - 1] - r.to > 50 ? 'Ten berries fill a basket, not a crate.' : 'Next means one more berry, not ten more.') : 'Ten tens make a new hundred. After ' + (tenth - 1) + ' comes ' + tenth + '!';
      },
      how: function (G) {
        var r = G.r, w = r.want, n = w.length, j = w.map(function (v) { return +v % 10 === 0; }).indexOf(true), k = w.filter(function (v) { return +v < +w[j]; }).length, two = j >= 0 && +w[j] % 100 === 0 && r.kind !== 'drum', out = [];
        if (r.kind === 'hatch') return ['Every egg has a number. Say the next one and tap it!', { at: n, say: 'All here? Then they march!' }];
        if (r.kind === 'swim') return ['She stands on ' + r.given[0] + '. Drag the next turtle in!', { at: n, say: 'Now she can hop across.' }];
        if (r.kind === 'paint') return [{ at: 0, say: 'The tens are gone! This paint is ' + Math.floor(r.from / 10) + ' tens. Swipe it on.' }, { at: k ? k + 1 : 0, say: 'After 9, dip in the next paint: ' + (Math.floor(r.from / 10) + 1) + '!' }];
        out.push(r.kind === 'berry' ? 'Each new dino has one more berry.' : 'This wheel is the ones. Turn it: one more!'); if (j !== 0) out.push({ at: 1, say: 'Press Hatch. The dino gets that number.' });
        if (j >= 0) { out.push({ at: 2 * j + 1, say: r.kind === 'drum' ? 'The ones are full! Turn the tens wheel.' : r.kind === 'berry' ? 'The tray is full! Drag it to the tens.' : 'Full! Drag the hot ball to the tens wheel.' }); if (two) out.push({ at: 2 * j + 2, say: 'The tens are full, too. Drag them to the hundreds!' }); if (!j) out.push({ at: two ? 3 : 2, say: 'Now press Hatch.' }); } return out;
      },
      lesson: function (G) {
        var r = G.r, a = +r.given[r.given.length - 1] || 0, w = r.want, j = w.map(function (v) { return +v % 10 === 0; }).indexOf(true), T = w[j], rest = function (k) { return w.slice(k).join(', '); };
        if (r.kind === 'hatch') return [a ? a + ' is here already. One more is ' + w[0] + '.' : 'We always start with 1. Then comes 2.', 'Then ' + rest(a ? 1 : 2) + '. Nobody is left out!'];
        if (r.kind === 'swim') return ['She stands on ' + a + '. No need to go back to 1!', 'Say what comes next: ' + rest(0) + '.'];
        if (r.kind === 'paint') { var old = Math.floor(r.from / 10), k = w.filter(function (v) { return +v < +T; }).length; return [{ at: 0, say: 'The tens stay ' + old + ' as long as we count up to 9.' }, { at: k ? k + 1 : 0, say: 'After 9 comes 0. Now there is one more ten: ' + (old + 1) + '!' }]; }
        if (j < 0) return [a + ' and one more is ' + w[0] + '. Just one berry!', 'One berry each time: ' + rest(0) + '.'];
        if (r.kind === 'drum') return [a + ' and one more is ' + (a + 1) + '.', { at: 2 * j + 1, say: 'Ten ones make one new ten. That is ' + T + '!' }];
        if (r.kind === 'berry') return ['One more than ' + a + ' is ' + (a + 1) + '.', { at: 2 * j + 1, say: 'Ten berries fill one basket.' + (+T % 100 ? ' That is ' + T + '!' : ' Ten baskets fill a crate: ' + T + '!') }];
        return +T % 100 ? ['One more than ' + a + ' is ' + (a + 1) + '.', { at: 2 * j + 1, say: 'Ten ones are one ten. That makes ' + T + '!' }] : ['One more than ' + a + ' is ' + (a + 1) + '.', { at: 2 * j + 1, say: 'Ten ones are one ten.' }, { at: 2 * j + 2, say: 'And ten tens are one hundred. That makes ' + T + '!' }];
      },
      steps: function (G, slip) {
        var r = G.r, list = slip ? r.trap : r.want, out = [], v0 = +r.given[r.given.length - 1] || 0, h = Math.floor(v0 / 100), t = Math.floor(v0 / 10) % 10, o = v0 % 10;
        if (r.kind === 'hatch') return list.map(function (v) { return { tap: 'egg' + v }; });
        if (r.kind === 'swim') return list.map(function (v, i) { return { drag: 'turtle' + v, to: 'spot' + i }; });
        if (r.kind === 'paint') { var was = null; list.forEach(function (v, i) { var p = v.slice(0, -1); if (p !== was) out.push({ tap: 'pot' + p }); was = p; out.push({ tap: 'dino' + i }); }); return out; }
        if (r.kind === 'drum') { list.forEach(function (v) { out.push({ tap: 'ones' }); o += 1; if ('' + t + o !== v) { out.push({ tap: 'tens' }); t += 1; o -= 10; } out.push({ tap: 'hatch' }); }); return out; }
        list.forEach(function (v) {
          var n = +v, now = h * 100 + t * 10 + o;
          if (r.kind === 'berry') { if (n === now + 10) { out.push({ tap: 'basket' }); t += 1; } else { out.push({ tap: 'berry' }); o += 1; if (o === 10) { if (n >= (h + 1) * 100 && t < 9) { out.push({ drag: 'tray', to: 'crate' }); h += 1; } else { out.push({ drag: 'tray', to: 'rack' }); t += 1; } o = 0; } } if (t === 10) { out.push({ drag: 'rackful', to: 'crate' }); t = 0; h += 1; } }
          else { out.push({ tap: 'ones' }); o += 1; if (o >= 10 && '' + h + t + o !== v) { out.push({ drag: 'ball', to: 'tenWheel' }); t += 1; o -= 10; } if (t === 10 && '' + h + t + o !== v) { out.push({ drag: 'ball', to: 'hundredWheel' }); h += 1; t = 0; } }
          out.push({ tap: 'hatch' });
        }); return out;
      },
      check: function (r, d) { return d.line.join() === r.want.join(); }, trap: function (r, d) { return d.line.join() === r.trap.join(); },
      ready: function (r, d) { return d.line.length === r.want.length && d.line.every(Boolean); },
      scene: function (X) { return PLAY(X); }
    });
  });

  function PLAY(X) {
    var r = X.r, st = X.stage, d = X.d, kind = r.kind, V = K.view(X, 0, 26, 100, 72, 3, true), n = r.want.length, all = r.given.length + n, DY = kind === 'swim' ? 50 : kind === 'paint' ? 74 : 55, hist = [], fresh = -9, odd = null, cracks = 0, last = -1, hopper = null;
    var W = kind === 'swim' ? (n > 3 ? 16 : 19) : Math.min(19, 95 / all), x0 = kind === 'swim' ? 10 : 50 - (all - 1) * W / 2, size = Math.min(1.08, W / 15.2), at = function (i) { return x0 + i * W; }, full = function () { return d.line.length >= n; }, help = function () { return X.teach >= 1 || X.help; };
    var keep = function () { hist.push(JSON.stringify([d.line, d.h, d.t, d.o])); }, moved = function () { d.moved = true; odd = null; };
    var join = function (label, from) { var i = d.line.length; keep(); d.line = d.line.concat([label]); moved(); fresh = i; sound('pop'); fx.fly(st, '', from, [at(r.given.length + i), DY - 9], { html: '<svg viewBox="-12 -25 24 27" style="width:100%;overflow:visible">' + dino(0, 0, 1, label, { shell: true }) + '</svg>', size: 15 * size, ms: 420, high: 10 }); X.sk.after(300, function () { fx.boom(st, 'dust', at(r.given.length + i), DY, { n: 8 }); }); tell(saidAs(kind, label)); };
    X.play({ html: '<div style="width:100%;height:100%"></div>', w: 44, h: 46, x: 50, y: 66, label: 'A giant egg', hand: [60, 76], onTap: function (k) { cracks = k; fx.shake(st, k * 0.7); fx.boom(st, 'spark', 50, 60, { n: 6 + k * 8, colors: ['#fffaf0', '#ffd45c'] }); X.say(['Who is there?', 'Wiggle wiggle!', 'Boo! It is a baby dino!'][k - 1]); } });

    /* what each way of making a number adds: its things to touch, its picture and where the hand points */
    var M = {};
    if (kind === 'hatch') M = (function () {
      var eggs = {}, m = r.pool.length, cols = Math.ceil(m / 2), spot = function (i) { var row = i < cols ? 0 : 1, k = row ? i - cols : i, c = row ? m - cols : cols; return [50 + (k - (c - 1) / 2) * Math.min(25, 92 / cols) + (row ? 1 : -1) * 1.500, row ? 102 - (k % 2) * 2 : 79 + (k % 2) * 2]; };
      r.pool.forEach(function (v, i) { var q = spot(i); eggs[v] = X.g(st.sprite({ id: 'egg' + v, html: '<svg viewBox="-7 -16 14 17.500" style="width:100%;height:100%;overflow:visible">' + egg(0, 0, 1, v, 0, 'class="k-bob" style="animation-delay:-' + i * 0.6 + 's"') + '</svg>', w: 16.500, h: 20.600, x: q[0], y: q[1] - 8.700, z: 8, label: 'Egg ' + v, tap: X.act(function () { if (full()) { sound('no'); eggs[v].shake(); X.say('The line is full. March!'); return; } join(v, [q[0], q[1] - 8]); fx.boom(st, 'spark', q[0], q[1] - 6, { n: 12, colors: ['#fffaf0', '#ffe9b8'] }); }) })); });
      return { draw: function () { var s = ''; r.pool.forEach(function (v, i) { var q = spot(i), out = d.line.indexOf(v) >= 0; if (X.started()) eggs[v][out || X.won() ? 'hide' : 'show'](); s += D.path('M' + (q[0] - 7) + ' ' + (q[1] + 0.6) + 'q7 -4 14 0q-7 3.400 -14 0z', '#c9a24f', 'opacity=".85"') + (out ? shells(q[0], q[1], 1) : ''); }); return s; },
        point: function () { var w = r.want[d.line.length]; if (full() || !w) return null; var q = spot(r.pool.indexOf(w)); return d.line.join() === r.want.slice(0, d.line.length).join() ? [q[0] + 2, q[1] - 4] : [14, 111]; },
        miss: function (o) { if (o.skip && eggs[o.skip]) X.sk.after(700, function () { eggs[o.skip].shake(); fx.note(st, eggs[o.skip].x, eggs[o.skip].y - 12, 'Me!', '#ffe082'); }); } };
    })();
    if (kind === 'drum' || kind === 'lava') M = (function () {
      var lava = kind === 'lava', WX = lava ? [18, 43, 68] : [30, 54], wy = 77, ww = lava ? 21 : 20, wh = 33, C = lava ? ['#7d4f9e', '#c2476d', '#e8743b'] : ['#3f9fe8', '#ff8a5c'], ex = lava ? 90 : 84, ball = null;
      var face = function () { return lava ? '' + d.h + d.t + d.o : '' + d.t + d.o; }, spinOnes = function (dv) { return function () { keep(); var top = 12; if (d.o + dv > top) { hist.pop(); sound('no'); X.say('No more room on this wheel!'); return; } d.o = d.o + dv < 0 ? 9 : d.o + dv; moved(); sound(d.o === 10 ? 'toot' : 'tick'); if (d.o === 10) { fx.shake(st, 0.8); if (help()) X.say(lava ? 'Ten ones! Drag the hot ball left.' : 'Ten ones! Push the tens wheel.'); } }; };
      var clunk = function (x) { sound('chop'); fx.shake(st, 1.6); fx.boom(st, 'spark', x, wy, { n: 26, colors: lava ? ['#ffd23f', '#ff6b35', '#fff3b0'] : null }); fx.note(st, x, wy - 14, 'Clunk!', '#ffe082'); };
      var tens = function (dv) { return function () { keep(); if (d.t + dv > 10 || d.t + dv < 0) { hist.pop(); sound('no'); return; } d.t += dv; if (dv > 0 && d.o >= 10) { d.o -= 10; clunk(WX[0]); } else sound('tick'); moved(); }; };
      X.key('hatch', 'Hatch!', lava ? 89.500 : 83, lava ? 19.500 : 26, true, 'Hatch a dino with this number', function () { if (full()) { sound('no'); X.say('The line is full. March!'); return; } join(face(), [ex, 80]); }, lava ? 4.600 : 5, 107);
      if (!lava) { X.key('tens', '▲', WX[0], 21, false, 'Turn the tens wheel', tens(1), 9, 107); X.key('ones', '▲', WX[1], 21, false, 'Turn the ones wheel', spinOnes(1), 9, 107); K.hot(X, 'tensDown', WX[0], wy + 10, 18, 11, 'Turn the tens wheel back', tens(-1), 5); K.hot(X, 'onesDown', WX[1], wy + 10, 18, 11, 'Turn the ones wheel back', spinOnes(-1), 5); }
      else {
        X.key('ones', '▲ +1', WX[2], 21, false, 'Turn the ones wheel', spinOnes(1), 5, 107);
        var got = function (to) { return function () { keep(); if (to === 't' && d.o >= 10) { d.o -= 10; d.t += 1; clunk(WX[1]); if (d.t === 10 && help()) X.say('Ten tens! That is a new hundred.'); } else if (to === 'h' && d.t === 10) { d.t = 0; d.h += 1; clunk(WX[0]); fx.boom(st, 'ember', 50, 98, { n: 30 }); } else { hist.pop(); sound('no'); X.say('Too small for that wheel!'); } moved(); ball.home(); X.draw(); X.sk.after(20, function () { st.changed(); }); }; };
        [['tenWheel', 1, 't'], ['hundredWheel', 0, 'h']].forEach(function (z) { var q = st.zone({ id: z[0], x: WX[z[1]] - ww / 2, y: wy - wh / 2, w: ww, h: wh, label: z[1] ? 'Tens wheel' : 'Hundreds wheel', showLabel: false, look: 'ghost', layout: 'free', accepts: 'ball', onDrop: got(z[2]) }); q.el.style.opacity = 0; });
        ball = st.sprite({ id: 'ball', html: '', w: 17, h: 17, x: WX[2], y: wy, z: 12, drag: true, kind: 'ball', label: 'A hot ball of ten' }); ball.hide();
      }
      WX.forEach(function (x, i) { var one = i === WX.length - 1, id = one ? 'ones' : 'tens'; if (lava && !one) return; K.touch(st, { x: x - ww / 2, y: wy - wh / 2, w: ww, h: lava ? wh : 23, z: 9, on: function () { return X.started() && !X.won() && !(lava && d.o >= 10); }, scrub: { y: lava ? ['ones', 'ones'] : [id + 'Down', id] }, per: 8, tap: id }); });
      return { back: 9, draw: function () {
        var g0 = P.grad(lava ? ['#8b76a3', '#5b4470', '#43315a'] : ['#e2a469', '#b9763f', '#8f5529']), ed = lava ? '#2e2042' : '#6b3d1d', L = WX[0] - ww / 2 - 5, s = g0.def + D.rect(L, wy - wh / 2 - 3.500, 98 - L, wh + 7.500, g0.url, 5, 'stroke="' + ed + '" stroke-width=".8"') + D.rect(L + 2, wy - wh / 2 - 2.500, 94 - L, 1.400, '#ffffff', 0.7, 'opacity=".3"') + [[L + 2.500, 0], [95.500, 0]].map(function (q) { return D.circ(q[0], wy + wh / 2 + 1.500, 0.9, ed) + D.circ(q[0], wy - wh / 2, 0.9, ed); }).join('') + D.rect(ex - (lava ? 8.500 : 11.500), wy - wh / 2 + 1, lava ? 17 : 23, wh - 2, lava ? '#2a1c3d' : '#fff0cf', 3, 'stroke="' + ed + '" stroke-width=".7"') + D.oval(ex, 93.500, lava ? 7 : 9.500, 2, lava ? '#6b5380' : '#d9b25f'), f = [d.h, d.t, d.o].slice(lava ? 0 : 1);
        f.forEach(function (v, i) { var over = v >= 10 && i > 0; s += wheel(WX[i], wy, ww, wh, v, C[i], over, lava, lava && over && X.started() && !X.won() && !(i === 1 && d.o >= 10)); if (i) s += P.gear(WX[i] - (lava ? 11.600 : 12), wy + wh / 2 - (lava ? 1.600 : 0.600), lava ? 2.600 : 3, lava ? '#8a7a9e' : '#e0b36a', over ? 'class="k-spin" style="animation-duration:1.200s"' : ''); });
        ['hundreds', 'tens', 'ones'].slice(lava ? 0 : 1).forEach(function (t, i) { s += P.plank(WX[i], wy + wh / 2 + 1.200, t.length > 5 ? 20.500 : 13.500, 5.400, t, t.length > 5 ? 3.700 : 3.900); });
        s += egg(ex, 93, lava ? 1.250 : 1.650, face(), 0, 'class="k-bob"');
        if (lava) { var on = X.started() && !X.won() && (d.o >= 10 || d.t === 10), tenBall = d.o >= 10; if (on) { ball.set({ html: '<svg viewBox="-9 -9 18 18" style="width:100%;height:100%;overflow:visible">' + P.glow(0, 0, 12, '#ff8a3d', 0.9) + (function () { var g = P.grad(['#fff3b0', '#ffb02e', '#e4482b'], 'ball'); return g.def + D.circ(0, 0, 7.600, g.url, 'class="k-glow"'); })() + K.txt(0, tenBall ? 2.400 : 2, tenBall ? '10' : '100', tenBall ? 7 : 5.600, '#7a1f12') + '</svg>', w: 17, h: 17 }); ball.setHome(tenBall ? WX[2] : WX[1], wy); ball.moveTo(tenBall ? WX[2] : WX[1], wy); ball.show(); } else ball.hide(); }
        return s; },
        point: function () { if (full()) return null; var w = r.want[d.line.length], f = face(); if (d.line.join() !== r.want.slice(0, d.line.length).join()) return [11, 111]; if (f === w) return [lava ? 89 : 87, 111]; if (d.h * 100 * (lava ? 1 : 0) + d.t * 10 + d.o > +w) return [11, 111]; if (d.o >= 10) return lava ? [WX[2], wy] : [WX[0] + 3, 111]; if (lava && d.t === 10) return [WX[1], wy]; return [WX[WX.length - 1] + 3, 111]; } };
    })();
    if (kind === 'swim') M = (function () {
      var m = r.pool.length, tur = {}, spots = [], sx = function (i) { return at(i + 1); };
      r.want.forEach(function (w, i) { spots.push(st.zone({ id: 'spot' + i, x: sx(i) - 8, y: 53, w: 16, h: 15, look: 'ghost', label: 'Stepping spot ' + (i + 1), showLabel: false, capacity: 1, swap: true, accepts: 'turtle', pad: 0, onDrop: function () { sync(true); } })); });
      var sync = function (drop) { var was = d.line.join(); d.line = spots.map(function (z) { return z.sprites[0] ? z.sprites[0].value : ''; }); if (d.line.join() === was) return; moved(); if (drop) { d.line.forEach(function (v, i) { if (v && was.split(',')[i] !== v) { fx.boom(st, 'splash', sx(i), 62, { size: 0.7 }); tell(v); } }); sound('pop'); X.say(X.askFor()); } X.draw(); };
      r.pool.forEach(function (v, i) { var cols = Math.ceil(m / 2), low = i >= cols, x = 50 + ((low ? i - cols : i) - ((low ? m - cols : cols) - 1) / 2) * 23; tur[v] = X.g(st.sprite({ id: 'turtle' + v, html: turtle(v), w: 16, h: 12, x: x, y: (low ? 103 : 87) + (i % 2) * 2, z: 12, drag: true, kind: 'turtle', value: v, label: 'Turtle ' + v })); });
      st.on('change', function () { if (X.started() && !X.won()) sync(false); });
      hopper = X.g(st.sprite({ html: '<svg viewBox="-11 -25 22 27" style="width:100%;height:100%;overflow:visible">' + dino(0, 0, 1, '', { k: 0, c: SKIN[3], right: true, hat: X.pick() }) + '</svg>', w: 16, h: 19.600, x: at(0), y: 48, z: 13, label: 'The baby dino' })); hopper.el.style.pointerEvents = 'none';
      return { tur: tur, spots: spots, sx: sx, draw: function () { var s = P.at(at(0), 61, 0.72, '<g transform="translate(0 0)">' + D.oval(0, 6, 10, 1.600, 'rgba(255,255,255,.5)') + '</g>') + '<svg x="' + (at(0) - 7.200) + '" y="55.500" width="14.400" height="10.800" viewBox="-10 -8 20 15" overflow="visible">' + turtle(+r.given[0]).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '') + '</svg>'; r.want.forEach(function (w, i) { if (!d.line[i]) s += D.oval(sx(i), 61.500, 6.500, 4.200, 'rgba(255,255,255,.4)', 'stroke="#fff" stroke-width=".6" stroke-dasharray="1.600 1.200" class="k-glow"') + K.txt(sx(i), 63.700, '?', 6, '#ffffff'); }); var bx = Math.min(95, at(n) + 15); return D.oval(bx + 1, 66.500, 11, 4.600, '#e9bd6e') + D.oval(bx + 1, 65.600, 11, 4.200, '#ffe3a6') + P.flag(bx + 1, 64, 1.050, '#ff5d73') + D.pic('🍉', bx + 6.500, 62.600, 7.600) + s; },
        point: function () { for (var i = 0; i < n; i++) if (d.line[i] !== r.want[i]) { var q = tur[r.want[i]]; return [q.x, q.y]; } return null; } };
    })();
    if (kind === 'paint') M = (function () {
      var brush = function () { return r.pots.indexOf(d.pot) >= 0; }, dab = function (i) { if (!brush()) { sound('no'); X.say('Pick a paint first!'); return; } var v = d.pot + r.want[i].slice(-1); if (d.line[i] === v) return; keep(); d.line = d.line.map(function (q, j) { return j === i ? v : q; }); moved(); fresh = i; sound('pop'); fx.boom(st, 'splash', at(i + 1), DY - 7, { n: 14, size: 0.6, colors: [PAINT[d.pot], P.light(PAINT[d.pot], 0.4)] }); tell(v); };
      r.pots.forEach(function (p, i) { var x = 22 + i * 28; X.g(st.sprite({ id: 'pot' + p, html: '<div style="width:100%;height:100%"></div>', w: 24, h: 24, x: x, y: 102, z: 9, label: 'Paint with ' + p + ' tens', tap: X.act(function () { d.pot = p; last = -1; sound('tick'); tell(p + '0'); }) })); });
      r.want.forEach(function (w, i) { K.hot(X, 'dino' + i, at(i + 1), DY - 11, W - 0.6, 25, 'Paint this dino', function () { dab(i); }); });
      K.touch(st, { x: at(1) - W / 2, y: DY - 26, w: W * n, h: 30, z: 11, on: function () { return X.started() && !X.won(); }, value: function () { return last; }, want: function (px) { return Math.max(0, Math.min(n - 1, Math.floor((px - at(1) + W / 2) / W))); }, set: function (v) { last = v; dab(v); X.draw(); st.changed(); }, start: function () { last = -1; } });
      return { back: 0, draw: function () { var s = P.plank(50, 82.600, 26, 5.600, 'tens paint', 4.200); r.pots.forEach(function (p, i) { var x = 22 + i * 28, on = d.pot === p, c = PAINT[p], g = P.grad(['#f4f6fb', '#b9c0d4', '#e7ebf5'], 'flat'); s += (on ? P.glow(x, 101, 17, '#ffffff', 0.9) : '') + '<g ' + (on ? 'class="k-bob"' : '') + '>' + P.at(x, 113.500, on ? 1.100 : 1, g.def + D.oval(0, 0.2, 9, 1.400, 'rgba(20,10,35,.22)') + '<path d="M-8.600 -15a8.600 8 0 0 1 17.200 0" fill="none" stroke="#9aa3ba" stroke-width=".9"/><path d="M-9 -15h18l-1.600 14.600q-7.400 1.600 -14.800 0z" fill="' + g.url + '"/>' + D.oval(0, -15, 9, 2.200, c) + '<path d="M-8.800 -14.600q1 6 2.600 5.600t1.600 -3.600q1.600 5.200 3 1.400t2.600 -1.600q2 7 3.800 1.600 1 -2.600 3.800 -3.400z" fill="' + c + '"/>' + K.txt(0, -2.400, p, 8, c)) + '</g>'; }); return s; },
        point: function () { var i; for (i = 0; i < n; i++) if (d.line[i] !== r.want[i]) break; if (i === n) return null; var p = +r.want[i].slice(0, -1); return d.pot !== p ? [24 + r.pots.indexOf(p) * 28, 108] : [at(i + 1), DY - 4]; } };
    })();
    if (kind === 'berry') M = (function () {
      var CX = 16, RX = 49, TX = 83, by = 99.400, berry = function (x, y, s) { return P.at(x, y, s, D.circ(0, 0, 2.100, '#d92f55') + D.circ(-0.6, -0.7, 0.7, '#ff9db0') + '<path d="M0 -1.900l-1.400 -.8M0 -1.900l1.400 -.8M0 -1.800v-1.200" stroke="#3f9a4d" stroke-width=".6" stroke-linecap="round"/>'); };
      var seat = function (i) { return [-9.600 + (i % 5) * 4.800, i < 5 ? -10.500 : -4.500]; }, trayBox = function () { return D.rect(-13, -15, 26, 15.500, '#d9a05e', 2, 'stroke="#9a6238" stroke-width=".7"') + D.rect(-12, -14, 24, 13.500, '#f6ddb0', 1.400); }, full10 = function () { var o = '', i; for (i = 0; i < 10; i++) o += berry(seat(i)[0], seat(i)[1], 1); return o; };
      var basket = function (x, y, on) { return P.at(x, y, 1, on ? D.circ(-1.500, -5.600, 1.400, '#d92f55') + D.circ(1.500, -5.700, 1.400, '#e8486b') + D.circ(0, -6.500, 1.400, '#d92f55') + '<path d="M-3 -5.200h6l-.6 5.200h-4.800z" fill="#d29a55" stroke="#8a5228" stroke-width=".5"/><path d="M-2.800 -3.400h5.600M-2.500 -1.600h5" stroke="#8a5228" stroke-width=".45"/>' : '<path d="M-3 -5.200h6l-.6 5.200h-4.800z" fill="rgba(255,255,255,.14)" stroke="rgba(255,255,255,.6)" stroke-width=".45" stroke-dasharray="1.100 .9"/>'); };
      var now = function () { return d.h * 100 + d.t * 10 + d.o; }, stuck = function () { return d.o === 10 || d.t === 10; }, tray, rackful, lone = false, nope = function () { sound('no'); X.say('Full! Put it away first.'); };
      X.key('basket', '+10 🧺', 34, 27, false, 'Ten more berries, a whole basket', function () { if (stuck()) { nope(); return; } keep(); d.t += 1; moved(); sound('pop'); fx.boom(st, 'spark', RX, 84, { n: 10 }); }, 4.600, 109);
      X.key('berry', '+1 <svg viewBox="-3 -3.600 6 6.200" style="width:1em;height:1em;vertical-align:-.12em;overflow:visible">' + berry(0, 0, 1) + '</svg>', 60.500, 23, true, 'One more berry', function () { if (stuck()) { nope(); return; } keep(); d.o += 1; moved(); sound('pop'); var q = seat(d.o - 1); fx.fly(st, '', [62, 102], [TX + q[0], by + q[1]], { html: '<svg viewBox="-3 -3.500 6 6.500">' + berry(0, 0, 1) + '</svg>', size: 6.500, high: 12, ms: 320 }); if (d.o === 10) { X.sk.after(240, function () { sound('ding'); }); if (help()) X.say('Ten berries! Drag them where tens go.'); } }, 4.600, 109);
      X.key('hatch', 'Hatch!', 86.500, 25, true, 'Hatch a dino with this number', function () { if (stuck()) { nope(); return; } if (full()) { sound('no'); X.say('The line is full. March!'); return; } join(String(now()), [50, 66]); }, 4.600, 109);
      [['crate', CX, 27], ['rack', RX, 36]].forEach(function (z) { var q = st.zone({ id: z[0], x: z[1] - z[2] / 2, y: 61, w: z[2], h: 39, label: z[0] === 'crate' ? 'Crate of one hundred' : 'Baskets of ten', showLabel: false, look: 'ghost', layout: 'free', accepts: z[0] === 'crate' ? ['tray', 'rackful'] : 'tray', onDrop: function (sp) { keep(); if (sp.kind === 'rackful') { d.t = 0; d.h += 1; sound('chop'); fx.shake(st, 1.400); fx.boom(st, 'star', CX, 78, { n: 20 }); X.say('Ten baskets fill a crate. One hundred!'); } else if (z[0] === 'rack') { d.t += 1; d.o = 0; sound('ding'); fx.boom(st, 'star', RX, 78, { n: 14 }); } else { d.h += 1; d.o = 0; lone = true; sound('no'); fx.boom(st, 'smoke', CX, 74, { n: 8 }); } moved(); sp.home(); X.draw(); X.sk.after(20, function () { st.changed(); }); } }); q.el.style.opacity = 0; });
      tray = st.sprite({ id: 'tray', html: '<svg viewBox="-14 -16 28 17.500" style="width:100%;height:100%;overflow:visible"><g class="k-bob">' + D.rect(-14, -16, 28, 17.500, '#fff3b0', 3, 'opacity=".9" class="k-glow"') + trayBox() + full10() + '</g></svg>', w: 28, h: 17.500, x: TX, y: by - 7.300, z: 12, drag: true, kind: 'tray', label: 'A full tray of ten berries' }); tray.hide();
      var shelf = function (k) { var o = D.rect(-17, -12, 34, 1.300, '#8a5228', 0.6) + D.rect(-17, 0, 34, 1.300, '#8a5228', 0.6), i; for (i = 0; i < 10; i++) o += basket(-13.200 + (i % 5) * 6.600, i < 5 ? -12 : 0, i < k); return o; };
      rackful = st.sprite({ id: 'rackful', html: '<svg viewBox="-18 -21 36 23" style="width:100%;height:100%;overflow:visible"><g class="k-bob">' + D.rect(-18, -21, 36, 23, '#fff3b0', 3, 'opacity=".9" class="k-glow"') + D.rect(-17.500, -20.500, 35, 22, '#5b3a1e', 2) + shelf(10) + '</g></svg>', w: 36, h: 23, x: RX, y: by - 11, z: 12, drag: true, kind: 'rackful', label: 'Ten baskets, one hundred berries' }); rackful.hide();
      // one card over each pile: read across, they are the number
      var card = function (x, v, c, hot) { return '<g ' + (hot ? 'class="k-shake" style="animation-iteration-count:infinite"' : '') + '>' + D.rect(x - 7, 60.400, 14, 9.600, P.dark(c, 0.3), 2.400) + D.rect(x - 7, 59.800, 14, 9.600, hot ? '#ffe0a3' : '#fffdf4', 2.400, 'stroke="' + (hot ? '#ff5a36' : c) + '" stroke-width="1"') + K.txt(x, 67.300, v, 7.800, hot ? '#d8362a' : INK) + '</g>'; };
      return { draw: function () {
        var i, s = '', on = X.started() && !X.won(), g = P.grad(['#c98a52', '#8f5a30']), first = Math.floor(+r.given[r.given.length - 1] / 100), thin = lone && d.h > first;
        if (d.h) s += D.rect(CX - 12.500, by - 23, 25, 23, '#5f3618', 1.800); else s += D.rect(CX - 12.500, by - 23, 25, 23, 'rgba(255,255,255,.12)', 1.800, 'stroke="rgba(255,255,255,.65)" stroke-width=".8" stroke-dasharray="2 1.400"') + K.txt(CX, by - 3, '100', 5.600, 'rgba(255,255,255,.75)');
        if (d.h) { for (i = 0; i < 20; i++) if (!thin || i > 14) s += D.circ(CX - 9.800 + (i % 5) * 4.900, by - 20.500 + Math.floor(i / 5) * 3.900, 2.300, i % 2 ? '#d92f55' : '#e8486b') + D.circ(CX - 10.400 + (i % 5) * 4.900, by - 21.200 + Math.floor(i / 5) * 3.900, 0.7, '#ff9db0'); s += g.def + D.rect(CX - 12.500, by - 8.500, 25, 8.500, g.url, 1.400, 'stroke="#5f3618" stroke-width=".7"') + K.txt(CX, by - 2.200, thin ? '100?' : '100', 5.800, '#fff6df'); }
        s += D.rect(RX - 18, by - 22, 36, 24, 'rgba(60,30,10,.34)', 2) + P.at(RX, by - 0.5, 1, shelf(d.t === 10 && on ? 0 : d.t));
        if (!(d.o === 10 && on)) { s += P.at(TX, by, 1, trayBox()); for (i = 0; i < 10; i++) s += i < d.o ? berry(TX + seat(i)[0], by + seat(i)[1], 1) : D.circ(TX + seat(i)[0], by + seat(i)[1], 1.900, 'rgba(120,70,30,.14)'); }
        tray[d.o === 10 && on ? 'show' : 'hide'](); rackful[d.t === 10 && on ? 'show' : 'hide']();
        [[CX, 'hundreds'], [RX, 'tens'], [TX, 'ones']].forEach(function (q) { s += D.text(q[0], 74.300, q[1], 4, '#ffffff', 'middle', '#1f5a37'); }); return s + (d.h ? card(CX, d.h, '#8f5a30') : '') + card(RX, d.t || d.h ? d.t : '', '#e0a13a', d.t === 10) + card(TX, d.o, '#d92f55', d.o === 10); },
        point: function () { if (full()) return null; if (d.line.join() !== r.want.slice(0, d.line.length).join()) return [11, 113]; if (d.o === 10) return [TX, by - 4]; if (d.t === 10) return [RX, by - 6]; return now() === +r.want[d.line.length] ? [90, 113] : now() > +r.want[d.line.length] ? [11, 113] : [66, 113]; } };
    })();
    if (kind !== 'swim' && kind !== 'paint') X.key('back', '↩', 9, 14, false, 'Take the last one back', function () { if (!hist.length) { sound('no'); return; } var was = JSON.parse(hist.pop()); d.line = was[0]; d.h = was[1]; d.t = was[2]; d.o = was[3]; d.moved = hist.length > 0; odd = null; fresh = -9; sound('tick'); }, 6, kind === 'berry' ? 109 : 107);

    // the first place where the line does not count on by one
    var trouble = function () { var full0 = r.given.concat(d.line), i; for (i = 0; i < d.line.length; i++) if (d.line[i] !== r.want[i]) return { i: i + r.given.length, got: d.line[i], after: full0[i + r.given.length - 1], skip: +d.line[i] > +r.want[i] && +d.line[i] < +r.want[i] + 5 ? r.want[i] : null }; return null; };
    var road = function (y) { var g = P.grad(['#e8b87a', '#b9793f']), s = g.def, i; s += D.rect(-3, y - 1, 106, 5.200, '#7a4a2a', 1) + D.rect(-3, y - 1.600, 106, 4, g.url, 1); for (i = 0; i < 15; i++) s += D.line(i * 7.200 + 2, y - 1.200, i * 7.200 + 1.400, y + 2, '#8a5a34', 0.5); return s; };
    var line = function () {
      var s = '', won = X.won(), i, list = r.given.concat(d.line), gapAt = odd && odd.skip ? odd.i : -1, tot = all + (gapAt >= 0 ? 1 : 0), w = Math.min(19, 95 / tot), z = Math.min(1.080, w / 15.200), xa = 50 - (tot - 1) * w / 2;
      for (i = 0; i < all; i++) {
        var k = gapAt >= 0 && i >= gapAt ? i + 1 : i, x = xa + k * w, v = list[i], late = odd && i >= odd.i, isNew = i - r.given.length === fresh, o = { hat: i === 0 ? X.pick() : '', shell: i >= r.given.length && i > 0, mood: odd ? (late ? 'wow' : 'happy') : 'happy' };
        if (gapAt === i) s += ghost(xa + i * w, DY, z, true, '?');
        if (kind === 'paint') { v = i === 0 ? r.given[0] : d.line[i - 1] || r.want[i - 1].slice(-1); o.k = i % 4; o.c = SKIN[i % 6]; o.shell = false; o.tens = i === 0 ? PAINT[+v.charAt(0)] : d.line[i - 1] ? PAINT[+v.charAt(0)] : ''; }
        if (!v) { s += ghost(x, DY, z, i === list.length && !won); continue; }
        if (odd && i === odd.i) { o.flop = v.length > r.want[i - r.given.length].length; o.more = 'class="k-shake" style="animation-iteration-count:4"'; } else if (won) o.more = 'class="k-bob" style="animation-duration:.6s;animation-delay:-' + (i * 0.13).toFixed(2) + 's"'; else if (isNew && !fx.calm) o.more = 'class="k-pop" style="animation-delay:.36s"';
        s += dino(x, DY, z, v, o);
      }
      if (won && !fx.calm) s = '<g><animateTransform attributeName="transform" type="translate" values="0 0;0 0;-108 0;108 0;0 0" keyTimes="0;.12;.55;.5501;1" dur="4.600s" fill="freeze"/>' + s + '</g>';
      return s;
    };
    // the dinos of the earlier rounds walk along the far hill
    var far = function () { var s = '', i, m = Math.min(24, X.index * 5 + (X.won() ? n : 0)); for (i = 0; i < m; i++) s += dino(5 + i * 4.100, 30 - Math.sin(i * 0.55) * 0.8, 0.2, '', { c: SKIN[i % 6], k: i % 4, more: 'class="k-bob" style="animation-delay:-' + (i * 0.21).toFixed(2) + 's"' }); return s; };
    if (place === 'jungle') fx.weather(st, 'leaves', { rate: 0.3, z: 2 }); else if (place === 'lava') fx.weather(st, 'embers', { rate: 0.5, z: 2 }); else if (place === 'canyon' || place === 'meadow') fx.weather(st, 'petals', { rate: 0.25, z: 2 });
    return {
      picked: function () { if (hopper) hopper.set({ html: '<svg viewBox="-11 -25 22 27" style="width:100%;height:100%;overflow:visible">' + dino(0, 0, 1, '', { k: 0, c: SKIN[3], right: true, hat: X.pick() }) + '</svg>', w: 16, h: 19.600 }); },
      begin: function () { sound('toot'); },
      draw: function () {
        if (!X.started()) { V.set((X.step() === 1 ? D.path('M28 91q22 -9 44 0q-22 9 -44 0z', '#d9b25f') + D.path('M31 90q19 -6 38 0', 'none', 'stroke="#b88a3a" stroke-width="1"') + egg(50, 92, 2.700, '', cracks, cracks ? 'class="k-shake"' : 'class="k-bob"') : far() + road(66) + dino(26, 66, 1.150, '', { k: 0, c: SKIN[3], shell: true }) + dino(50, 66, 1.150, '', { k: 1, c: SKIN[2] }) + dino(74, 66, 1.150, '', { k: 2, c: SKIN[0], shell: true })) ); return; }
        V.set(far() + (kind === 'swim' ? '' : road(DY)) + (M.draw ? M.draw() : '') + (kind === 'swim' ? '' : line())); if (!X.won()) fresh = -9;
      },
      point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved) || X.help)) return null; return M.point ? M.point() : null; },
      miss: function () {
        odd = trouble(); if (!odd) return; var bx = at(odd.i), names = r.given.concat(d.line).slice(0, odd.i + 1).map(function (v) { return saidAs(kind, v); }).join(', '); tell(names); fx.shake(st, 1.200);
        if (kind === 'swim') {
          var k = odd.i - 1, step = 0, bad = M.spots[k].sprites[0], go = function () { var j = step; if (X.won()) return; if (j < k) { hopper.moveTo(M.sx(j), 48); hopper.pop(); sound('tick'); step += 1; X.sk.after(420, go); } else { fx.boom(st, 'splash', M.sx(k), 60, { size: 1.200 }); if (bad) bad.home(); hopper.moveTo(at(0), 48); X.sk.after(300, function () { st.changed(); }); } };
          X.say('Turtle ' + odd.got + ' swims home. Who comes after ' + odd.after + '?'); go();
        } else { X.sk.after(350, function () { fx.boom(st, 'star', bx, DY - 14, { n: 14 }); fx.note(st, bx, DY - 20, 'Bonk!', '#ffe082'); }); X.say(kind === 'paint' ? saidAs(kind, odd.got) + ' after ' + odd.after + '? Look at the tens!' : (kind === 'drum' || kind === 'lava') && odd.got.length > r.want[odd.i - r.given.length].length ? 'That number is too long! It fell over.' : odd.skip ? 'Bonk! Somebody is missing after ' + odd.after + '.' : 'Bonk! ' + odd.got + ' does not come after ' + odd.after + '.'); if (M.miss) M.miss(odd); }
        // the ones who do not fit run back, so only the good part of the line has to stand
        X.later(kind === 'swim' || kind === 'paint' ? 5200 : 4200, function () { X.say(X.askFor()); if (kind === 'swim' || kind === 'paint') return; var ok = odd ? odd.i - r.given.length : 0, v; if (ok >= d.line.length) return; d.line = r.want.slice(0, ok); v = +(ok ? d.line[ok - 1] : r.given[r.given.length - 1] || 0); d.h = Math.floor(v / 100); d.t = kind === 'drum' ? Math.floor(v / 10) : Math.floor(v / 10) % 10; d.o = v % 10; d.moved = ok > 0; hist = []; odd = null; fresh = -9; sound('tick'); X.say(ok || r.given.length ? 'Who comes after ' + v + '?' : X.askFor()); X.sk.after(20, function () { st.changed(); }); });
      },
      win: function () {
        tell(r.given.concat(d.line).join(', ')); sound('toot'); fx.punch(st, 50, DY - 8, 1.080); X.say(['Left foot, right foot, tail!', 'Stomp stomp stomp!', 'The ground is dancing!', 'Rawr! That means thank you.', 'The best parade ever!'][X.index % 5]);
        if (kind === 'swim') { var j = 0, go = function () { if (j < n) { hopper.moveTo(M.sx(j), 48); hopper.pop(); fx.boom(st, 'splash', M.sx(j), 62, { size: 0.5 }); sound('pop'); j += 1; X.sk.after(420, go); } else hopper.moveTo(Math.min(92, at(n) + 13), 51); }; go(); }
        for (var i = 0; i < 5; i++) (function (q) { X.sk.after(q * 420, function () { fx.boom(st, 'dust', 12 + q * 19, DY, { n: 8 }); fx.boom(st, 'confetti', 12 + q * 19, DY - 14, { n: 12, size: 0.8 }); }); })(i);
        if (X.index === X.total - 1) { fx.finale(X, place === 'lava' ? ['#ffd23f', '#ff6b35', '#fff3b0'] : null); X.sk.after(700, function () { fx.boom(st, 'firework', 80, 28, { size: 1.200 }); }); }
      }
    };
  }
})();
