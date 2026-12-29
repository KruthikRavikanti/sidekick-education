/* Sidekick game shell: expedition. Expedition. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Nana Yak knits, and high up in the snow lives a very shy, very cold yeti. Every trip takes more than one step, and each step hands its number to the next one.
     { camps: [['x', 24, 6, 'ball'], ['-', 30, 4, 'goat']] }          act the story out: 6 balls of 24 m in camp 1, 4 goats who take 30 m each in camp 2. Then the lift rides
                                                                      up through the camps and what is left becomes Yeti's scarf.                       trap: the last camp is forgotten
     { camps: [...], pull: true, trap: 144 }                          the camps are full already. Pull the scarf down to what will be left.              trap: stopped after camp 1
         a camp is [sign, meters, how many, who]. signs: x (balls of yarn), + (more yarn), - (each one takes some), / (shared by so many).  who: ball goat bird bow boot cousin snail
     { wide: 2, unit: 'm', log: 45, trap: 43 }                        an ice crack 2 m wide with a log of 45 cm in it. Crack the icicles (1 m is 100 cm), pull the ladder to fit.
         logs: 2 when the same log lies there twice.  unit: 'm' (cm) or 'ft' (inches)                                                                   trap: 45 - 2, only one was changed
     { pot: 2, has: [1, 300], trap: 1700 }                            a cocoa pot for 2 L with 1 L 300 mL in it. Pour in what is missing.                 trap: the 1 L was not changed
     { walk: [[3, 4], ['+', 2, 3], ['-', 1, 2]] }                     string on the map: lay every string onward or back, then the goat walks it. den: 12 (steps in a mile)
     { drink: [[7, 8], ['-', 1, 2]] }                                 the same strings for a flask of cocoa.                                             trap: every string laid the other way
   Round keys: the ones above; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), place ('peak' | 'ice' | 'tent'), charms (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, PLACE = 'peak', INK = '#3b2a4a';

  // ------------------------------------------------------------------ who lives here
  // Nana Yak: a mountain of brown wool with a fringe over her eyes. She only looks out from under it when something wonderful happens.
  var yakFace = function (m) {
    var w = P.grad(['#a8683c', '#7d4726', '#5d3219'], 'ball'), h = P.grad(['#fff3d6', '#d9b98a']), hat = P.grad(['#ff7d6b', '#d93a4a']), up = m === 'yay', eye = function (x) { return up ? D.circ(x, 50, 7, '#ffffff') + D.circ(x, 51, 5, '#2b1a12') + D.circ(x + 1.8, 48.8, 1.9, '#ffffff') : ''; }, i, fr = '';
    var lock = function (x, y, l, dx) { return 'M' + (x - 5) + ' ' + y + 'q-1 ' + l * 0.6 + ' ' + dx + ' ' + l + 'q6 -' + l * 0.35 + ' ' + (9 - dx) + ' -' + l + 'z'; };
    for (i = 0; i < 7; i++) fr += lock(26 + i * 8, up ? 30 : 34, up ? 12 : [20, 25, 28, 30, 28, 25, 20][i], up ? (i - 3) * 2.4 : (i % 2 ? 1 : -1) * 2);
    return w.def + h.def + hat.def + D.path('M6 104q-2 -40 20 -56h48q22 16 20 56z', '#6b3b1f') + D.path('M22 44Q2 40 4 16q12 16 24 18zM78 44Q98 40 96 16q-12 16 -24 18z', h.url, 'stroke="#b08d5c" stroke-width="1.2"') + D.path('M20 52q-14 2 -14 12 10 4 18 -4zM80 52q14 2 14 12 -10 4 -18 -4z', '#5d3219') + D.path('M20 50Q18 24 50 24t30 26q4 20 -4 34 -10 12 -26 12t-26 -12q-8 -14 -4 -34z', w.url)
      + eye(37) + eye(63) + D.oval(50, 74, 20, 15, '#ffcdb0') + D.oval(43, 70, 2.6, 3.6, '#8a4a3a') + D.oval(57, 70, 2.6, 3.6, '#8a4a3a') + (up ? D.path('M40 78q10 4 20 0 -1 9 -10 9t-10 -9z', '#8a2b3a') : m === 'oh' ? D.oval(50, 82, 4, 4.4, '#8a2b3a') : D.path('M42 79q8 6 16 0', 'none', 'stroke="#8a4a3a" stroke-width="2.4"'))
      + D.oval(28, 72, 5, 3.4, '#ff8f7a', 'opacity=".55"') + D.oval(72, 72, 5, 3.4, '#ff8f7a', 'opacity=".55"') + D.path(fr, '#8f5430', 'stroke="#6b3b1f" stroke-width=".9"') + (m === 'oh' ? D.circ(62, 52, 6, '#ffffff') + D.circ(62.6, 53, 4, '#2b1a12') + D.circ(64, 51.4, 1.4, '#ffffff') : '')
      + D.path('M24 34Q26 6 50 6t26 28q-26 -9 -52 0z', hat.url) + D.path('M22 36q28 -12 56 0l1 -6q-29 -12 -58 0z', '#fff3dc') + D.path('M31 21l5 4 5 -6 5 6 4 -6 4 6 5 -6 5 6 5 -4', 'none', 'stroke="#ffe08a" stroke-width="2.4"') + D.circ(50, 6, 6.4, '#fff3dc') + D.circ(48.4, 4.4, 2.6, '#ffffff');
  };
  // the whole yak, standing on (x, y), looking right. o: hat of snow, walk (0 or 1: which feet are forward), up (fringe up)
  var yak = function (x, y, s, o, more) {
    o = o || {}; var w = P.grad(['#a8683c', '#7d4726', '#5d3219']), i, hem = '', k = o.walk ? 1 : -1; for (i = 0; i < 9; i++) hem += 'l-1.05 ' + (i % 2 ? -1.9 : 1.9) + 'l-1.05 ' + (i % 2 ? 1.9 : -1.9);
    var leg = function (lx, d) { return D.path('M' + lx + ' -4l' + d * 0.8 + ' 4h2.4l.2 -4z', '#4a2611'); };
    return P.at(x, y, s, w.def + D.oval(0, 0, 11, 1.2, 'rgba(20,20,60,.22)') + leg(-7.4, k) + leg(-4, -k) + leg(2.4, k) + leg(5.4, -k) + D.path('M-10.4 -11q-3 1 -3.2 6 1.6 .4 2 -1 .6 -3 2 -3.6z', '#5d3219')
      + D.path('M9.4 -2.6v-7q0 -5.4 -5 -6.4 -2 -3.4 -5.600 -2 -3 -1 -5 .8 -4.400 .6 -4.200 6v8.600' + 'l1.100 -1.500 1.100 1.700 1.100 -1.700 1.100 1.700 1.100 -1.700 1.100 1.700 1.100 -1.700 1.100 1.700 1.100 -1.700 1.100 1.700 1.100 -1.700 1.100 1.700 1.100 -1.700 1.100 1.700 1.100 -1.700 1.100 1.700 1.100 -1.700z', w.url)
      + (o.pack === false ? '' : D.rect(-7.6, -21.4, 9, 6.4, '#3f8f8a', 1.6) + D.rect(-7.6, -19.600, 9, 1.2, '#ffd166') + D.oval(-3.2, -22.600, 5.400, 1.700, '#ff8a5c') + D.oval(-7.4, -22.600, 1.100, 1.700, '#d9624a'))
      + D.path('M6.400 -16q-1.400 -4.600 1.200 -5.400 -.2 3 1.900 4.600zM13.600 -16q1.600 -4.600 -.8 -5.800 .2 3 -2 5z', '#fff0cf', 'stroke="#b08d5c" stroke-width=".3"') + D.path('M5.400 -11.600q0 -6 5 -6t5 6q0 5.600 -5 5.600t-5 -5.600z', '#8f5430') + D.oval(11.200, -7.800, 3.500, 2.500, '#ffcdb0') + D.circ(10.200, -8.200, 0.45, '#8a4a3a') + D.circ(12.400, -8.200, 0.45, '#8a4a3a') + (o.oh ? D.oval(11.300, -6.500, 0.8, 0.9, '#8a2b3a') : D.path('M9.900 -6.800q1.400 1.100 2.800 0', 'none', 'stroke="#8a4a3a" stroke-width=".5"'))
      + (o.up || o.oh ? D.circ(8.900, -11.800, 1.300, '#fff') + D.circ(12.300, -11.800, 1.300, '#fff') + D.circ(9.100, -11.600, 0.75, '#2b1a12') + D.circ(12.500, -11.600, 0.75, '#2b1a12') + D.path('M5.800 -14.400l1.500 1.800 1.600 -1.300 1.500 1.300 1.600 -1.300 1.500 1.300 1.400 -1.800z', '#a8683c') : D.path('M5.500 -14.400q-.5 3 .8 4.900 .9 -.6 1.200 -1.700 .3 1.700 1.500 2.300 .8 -.8 1 -2 .5 1.500 1.700 1.900 .9 -1 1 -2.300 .5 1.100 1.500 1.400 1.200 -1.600 1 -4.500z', '#a8683c', 'stroke="#6b3b1f" stroke-width=".25"'))
      + D.path('M5.400 -15.200q.3 -5.200 5 -5.200t5 5.200q-5 -1.700 -10 0z', '#e8505b') + D.path('M5 -14.500q5.400 -2.200 10.800 0l.2 -1.500q-5.600 -2.200 -11.200 0z', '#fff3dc') + D.circ(10.400, -20.600, 1.350, '#fff3dc') + (o.snow ? D.path('M4.400 -16q-.6 -4.600 2.600 -5.600 1.200 -2.600 4 -2 3 -.4 3.600 2.600 2.400 1.600 1.600 5 -5.800 -2 -11.800 0z', '#ffffff', 'stroke="#cfe3f2" stroke-width=".4"') : ''), more);
  };
  // the yeti: shy, enormous, always a bit cold. mood: cold, happy, oh, under (yarn up to the eyes). arms: up
  var yeti = function (x, y, s, mood, o, more) {
    o = o || {}; var f = P.grad(['#ffffff', '#eef6ff', '#c9dcf2'], 'ball'), b = P.grad(['#9fd3f5', '#6aaee0'], 'ball'), up = o.arms, c = mood === 'cold', ink = '#22324d', e = function (ex) { return mood === 'happy' ? D.path('M' + (ex - 1.3) + ' -21.400q1.300 -1.900 2.600 0', 'none', 'stroke="' + ink + '" stroke-width=".8"') : D.circ(ex, -21.600, mood === 'oh' || mood === 'under' ? 1.500 : 1.150, '#fff') + D.circ(ex, -21.500, 0.85, ink) + D.circ(ex + 0.3, -21.900, 0.28, '#fff'); };
    var arm = function (q) { return '<g transform="translate(' + q * 8.6 + ' -14) rotate(' + (up ? -q * 128 : q * (c ? 46 : 14)) + ') scale(' + q + ' 1)">' + D.path('M-1.500 -2q5 .4 5 6.400l-.6 5.200 -1.300 -1 -1 1.400 -1.200 -1.300 -1.300 .8q-.2 -7 -1.600 -9z', f.url, 'stroke="#b5cbe6" stroke-width=".35"') + D.oval(1, 9.600, 2, 1.700, b.url) + '</g>'; };
    return P.at(x, y, s, f.def + b.def + D.oval(0, 0, 11, 1.3, 'rgba(20,30,80,.2)') + (o.behind || '') + D.oval(-4.4, -0.8, 3.900, 1.700, b.url) + D.oval(4.4, -0.8, 3.900, 1.700, b.url) + (up ? '' : '') + arm(-1) + arm(1)
      + D.path('M-9.600 -2.600q-1.600 -9 .6 -15.400Q-8 -30 0 -30t9 12q2.200 6.400 .6 15.400l-1.700 -1.300 -1.500 1.900 -1.700 -1.700 -1.500 1.900 -1.600 -1.700 -1.600 1.700 -1.600 -1.700 -1.500 1.900 -1.700 -1.900 -1.500 1.700z', f.url, 'stroke="#b5cbe6" stroke-width=".35"') + D.path('M-5.600 -28.200q-3.400 -.6 -3.600 -4.200 2.600 1 5.200 2.800zM5.600 -28.200q3.400 -.6 3.600 -4.200 -2.600 1 -5.200 2.800z', '#ffd9a0', 'stroke="#c99b5e" stroke-width=".3"') + D.path('M-1.800 -29.800q-.8 -3 .4 -3.800 .4 1.200 1.100 1.700 .2 -1.600 1.500 -2.200 -.2 2 1 4.300z', '#ffffff', 'stroke="#b5cbe6" stroke-width=".3"')
      + D.path('M-6.200 -20.400q-.4 -5.600 3.400 -5.600 1.800 0 2.800 1.200 1 -1.200 2.800 -1.200 3.800 0 3.400 5.600 -.4 5.200 -6.200 5.200t-6.200 -5.200z', b.url) + e(-2.600) + e(2.600) + D.oval(-4.700, -18.900, 1.100, 0.7, '#ff9fb8', 'opacity=".75"') + D.oval(4.700, -18.900, 1.100, 0.7, '#ff9fb8', 'opacity=".75"')
      + (mood === 'oh' ? D.oval(0, -17.600, 1.100, 1.400, ink) : c ? D.path('M-2.200 -17.800l1.100 .9 1.100 -.9 1.100 .9 1.100 -.9', 'none', 'stroke="' + ink + '" stroke-width=".6"') : D.path('M-2.400 -18.600q2.400 .8 4.800 0 -.3 2.900 -2.400 2.900t-2.400 -2.900z', ink) + D.path('M-1.700 -18.400l.5 1 .5 -.9zM1.700 -18.400l-.5 1 -.5 -.9z', '#fff')) + (o.over || ''), more);
  };
  K.look('expedition', { world: 'sky|none|0||wood|0', host: '🐂', fx: 'whoosh', face: yakFace, art: function (p) {
    var T = p.T, o = p.top, r = p.rnd, i, s = '', g;
    if (PLACE === 'tent') {
      // inside the tent at night: canvas in lantern light, the door open to the stars
      g = P.grad(['#c65a2e', '#e98a45', '#f3ad62']); s = g.def + D.rect(0, 0, 100, T, g.url); for (i = 0; i < 9; i++) s += D.path('M50 -6L' + (i * 25 - 50) + ' ' + T, 'none', 'stroke="#a8441f" stroke-width=".7" opacity=".5"') + (i % 2 ? D.poly([[50, -6], [i * 25 - 50, T], [i * 25 - 25, T]], '#ffd9a0', 'opacity=".16"') : '');
      s += D.path('M50 -4L20 ' + (o + 24) + 'h60z', '#152252') + '<clipPath id="' + p.uid + 'd"><path d="M50 -4L20 ' + (o + 24) + 'h60z"/></clipPath><g clip-path="url(#' + p.uid + 'd)">'; for (i = 0; i < 26; i++) s += D.circ(24 + r() * 52, r() * (o + 10), 0.2 + r() * 0.4, '#fff', 'opacity="' + (0.5 + r() * 0.5) + '"');
      s += P.moon(57, 14, 3) + P.mountain(40, o + 24, 44, 26, '#5a6bb0') + P.mountain(66, o + 24, 34, 20, '#46569a') + '</g>' + D.path('M50 -4L20 ' + (o + 24) + 'M50 -4L80 ' + (o + 24), 'none', 'stroke="#7a2f16" stroke-width="1.6"') + D.path('M20 ' + (o + 24) + 'L50 -4 16 ' + (o + 4) + 'zM80 ' + (o + 24) + 'L50 -4 84 ' + (o + 4) + 'z', '#ffcf8a', 'opacity=".75"');
      g = P.grad(['#a9683a', '#7d4726']); s += P.glow(12, o - 6, 30, '#ffe9a8', 0.8) + D.line(12, -2, 12, o - 14, '#5d3219', 0.6) + D.rect(8, o - 14, 8, 2, '#5d3219', 0.8) + D.rect(8.8, o - 12, 6.4, 9, '#fff0a8', 1.4, 'stroke="#5d3219" stroke-width=".8"') + D.oval(12, o - 6.6, 1.4, 2.6, '#ff9f43') + D.rect(8, o - 3.4, 8, 1.8, '#5d3219', 0.8);
      return s + g.def + D.rect(0, o + 24, 100, T, g.url) + D.path('M0 ' + (o + 44) + 'h100M0 ' + (o + 70) + 'h100M0 ' + (o + 97) + 'h100', 'none', 'stroke="#5d3219" stroke-width=".6" opacity=".6"') + D.rect(0, o + 23.4, 100, 1.4, '#c98a52');
    }
    if (PLACE === 'ice') {
      g = P.grad(['#5b4fa3', '#e58fb0', '#ffd9b0']); s = g.def + D.rect(0, 0, 100, T, g.url) + P.sun(24, o + 21, 6, '#ffe08a'); [[14, 5], [60, 9], [88, 3]].forEach(function (c) { s += P.cloud(c[0], o + c[1] - 14, 0.7, '#ffe3ec'); });
      s += P.mountain(80, o + 66, 74, 50, '#8d86c9') + P.mountain(22, o + 66, 66, 38, '#a99ad8') + P.mountain(52, o + 66, 50, 28, '#7f8fd0'); g = P.grad(['#e9fbff', '#9ad4ee', '#5fb2dd']); return s + g.def + D.path('M0 ' + (o + 60) + 'Q30 ' + (o + 54) + ' 60 ' + (o + 60) + 'T100 ' + (o + 57) + 'V' + T + 'H0z', g.url);
    }
    g = P.grad(['#2f6fb5', '#79bfe6', '#ffd9b0']); s = g.def + D.rect(0, 0, 100, T, g.url) + P.sun(17, 13, 5.4) + P.cloud(44, 10, 0.9) + P.cloud(80, 19, 0.7) + P.cloud(60, o + 9, 0.6);
    s += P.mountain(14, T - 24, 80, 58, '#9fb2e0') + P.mountain(50, T - 24, 76, 74, '#8a9bd2') + P.mountain(94, T - 24, 60, 40, '#7485c2'); g = P.grad(['#ffffff', '#cfe6f7', '#a9cfec']); return s + g.def + D.path('M0 ' + (o + 97) + 'Q24 ' + (o + 93) + ' 50 ' + (o + 97) + 'T100 ' + (o + 95) + 'V' + T + 'H0z', g.url) + P.pine(5, T - 4, 0.8, '#2f7f86') + P.pine(95, T - 3, 0.9, '#2f7f86');
  } });

  // ------------------------------------------------------------------ small things all rounds use
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, num = function (v) { return String(v).replace(/\B(?=(\d{3})+$)/g, ','); }, F = function (a, b) { return '{' + a + '/' + b + '}'; }, gcd = function (a, b) { return b ? gcd(b, a % b) : a; };
  var tag = function (x, y, t, w, size, bg, ink, more) { return '<g ' + (more || '') + '>' + D.rect(x - w / 2, y - size * 0.78, w, size * 1.56, bg || '#fffaf0', size * 0.42, 'stroke="' + (ink || '#8a5a34') + '" stroke-width=".5"') + K.txt(x, y + size * 0.36, t, size, ink || '#4a2a14') + '</g>'; };
  // wool: six colors, one for each charm the child can pick
  var WOOL = [['#e8505b', '#ff8c94'], ['#f2a81d', '#ffd166'], ['#2f7fd1', '#7fbdf2'], ['#2f9e64', '#84d39b'], ['#7d5ba6', '#b89ae0'], ['#ff7a3d', '#ffb347']], CHARMS = ['❤️', '⭐', '❄️', '🍀', '🌙', '🌸'];
  var ball = function (x, y, R, c, t, more) { var g = P.grad([P.light(c, 0.35), c, P.dark(c, 0.25)], 'ball'), k = R / 5; return '<g ' + (more || '') + '>' + g.def + D.circ(x, y, R, g.url) + P.at(x, y, k, D.path('M-4.4 -1.600Q0 -5.600 4.200 -1.800M-4.800 .6Q-.6 -3.800 4.900 .4M-4.300 2.400Q0 -1 4.300 2.400M-3 3.800Q0 1.200 3 3.800M-2.400 -4.200Q3.600 -2.600 4 2.800M1.600 -4.700Q-3.600 -2 -3.900 2.800', 'none', 'stroke="' + P.dark(c, 0.32) + '" stroke-width=".42" opacity=".75"')) + (t == null ? '' : tag(x, y + R * 0.1, t, Math.max(R * 1.2, String(t).length * R * 0.5 + R * 0.5), R * 0.84)) + '</g>'; };
  var mini = function (body, vb) { return '<svg viewBox="' + (vb || '0 0 10 10') + '" style="width:100%;height:100%;overflow:visible">' + body + '</svg>'; };
  // play a list of [ms, what happens] one after the other, so a trip can be watched. With less motion on it is over at once
  var film = function (X, list, then) { var me = {}, i = 0, next = function () { if (X.film !== me) return; if (i >= list.length) { X.film = null; X.busy = false; then(); X.draw(); return; } var b = list[i++]; if (fx.calm) { b[1](); next(); return; } X.sk.after(b[0], function () { if (X.film !== me) return; b[1](); X.draw(); next(); }); }; X.film = me; X.busy = true; next(); };
  // a dragged card also sends a click when it is let go. still(sprite) is true only for a real tap
  var still = function (sp) { var x = 0, y = 0, far = false, on = false; sp.el.addEventListener('pointerdown', function (e) { x = e.clientX; y = e.clientY; far = false; on = true; }); sp.el.addEventListener('pointermove', function (e) { if (on && Math.abs(e.clientX - x) + Math.abs(e.clientY - y) > 7) far = true; }); sp.el.addEventListener('pointerup', function () { on = false; }); sp.still = function () { return !far; }; return sp; };
  // a character that can travel: a sprite nobody can press
  var actor = function (X, w, h, z) { var sp = X.stage.sprite({ html: '', w: w, h: h, x: -30, y: 50, z: z || 7, label: 'A traveler' }), was = ''; sp.el.style.pointerEvents = 'none'; return { sp: sp, face: function (svg) { if (svg !== was) { was = svg; sp.set({ html: '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%;height:100%;overflow:visible">' + svg + '</svg>', w: w, h: h }); } return this; }, go: function (x, y, ms) { sp.el.style.transition = fx.calm || !ms ? 'none' : 'left ' + ms + 'ms ease-in-out,top ' + ms + 'ms ease-in-out'; sp.moveTo(x, y); return this; } }; };
  var MODES = {};

  // ------------------------------------------------------------------ camps: every step of the story is a camp, and what is left is Yeti's scarf
  var WHO = { ball: ['ball', 'balls'], goat: ['goat', 'goats'], bird: ['bird', 'birds'], bow: ['bow', 'bows'], boot: ['boot', 'boots'], cousin: ['cousin', 'cousins'], snail: ['snail', 'snails'] }, PIC = { goat: '🐐', bird: '🐦', bow: '🎀', boot: '🥾', snail: '🐌' };
  var many = function (c, n) { return (n == null ? c.n : n) + ' ' + WHO[c.who][(n == null ? c.n : n) === 1 ? 0 : 1]; };
  // what the pack holds after each camp, for these head counts
  var chain = function (camps, c) { var v = 0; return camps.map(function (q, i) { var n = c ? c[i] : q.n; if (q.op === 'x' || q.op === '+') v += q.size * n; else if (q.op === '-') v = Math.max(0, v - q.size * Math.min(n, Math.floor(v / q.size))); else if (n) v = Math.floor(v / n); return v; }); };
  // one camp as a sum: before, the camp, how many
  var sum = function (q, was, n, now) { var m = q.size * n; return q.op === 'x' ? (n === 1 ? now + ' m' : n + ' × ' + q.size + ' = ' + now + ' m') : q.op === '+' ? was + ' + ' + m + ' = ' + now + ' m' : q.op === '-' ? was + ' − ' + m + ' = ' + now + ' m' : was + ' ÷ ' + n + ' = ' + now + ' m'; };
  // the yeti's scarf: ten stitches in a row, one stitch for each meter. solid: how many are really there, the rest are holes
  var SX = 70, SY = 49, CW = 2.4, RH = 3.15;
  var scarf = function (n, solid, w) {
    var s = '', i, a, b, j, y, d, neck = P.grad([P.light(w[0], 0.2), P.dark(w[0], 0.12)]);
    for (i = 0; i * 10 < n; i++) { a = Math.min(10, n - i * 10); b = Math.max(0, Math.min(a, solid - i * 10)); y = SY + i * RH; d = ''; if (b) { s += D.rect(SX, y, b * CW, RH + 0.12, w[i % 2]); for (j = 0; j < b; j++) d += 'M' + (SX + j * CW + 0.45).toFixed(2) + ' ' + (y + 0.8).toFixed(2) + 'l.75 1.300 .75 -1.300'; s += D.path(d, 'none', 'stroke="' + (i % 2 ? w[0] : w[1]) + '" stroke-width=".55"'); } if (b < a) s += D.rect(SX + b * CW + 0.3, y + 0.3, (a - b) * CW - 0.6, RH - 0.6, 'rgba(255,255,255,.3)', 0.6, 'stroke="#e8505b" stroke-width=".45" stroke-dasharray="1 .8"'); }
    if (n) { y = SY + Math.ceil(n / 10) * RH; a = n % 10 || 10; d = ''; for (j = 0; j < Math.min(a, Math.max(0, solid - (Math.ceil(n / 10) - 1) * 10)); j++) d += 'M' + (SX + j * CW + 1.2).toFixed(2) + ' ' + y.toFixed(2) + 'v1.400'; s += D.path(d, 'none', 'stroke="' + w[0] + '" stroke-width=".9"'); }
    return s + neck.def + D.path('M72.400 45.600q9.600 4.200 19.200 0l.4 3q-10 4.600 -20 0z', neck.url, 'stroke="' + P.dark(w[0], 0.3) + '" stroke-width=".4"');
  };
  var WHEEL = function (on) { var i, s = '<style>.ex-a,.ex-b{animation:exw .36s steps(1) infinite}.ex-b{animation-delay:-.18s}@keyframes exw{50%{opacity:0}}</style><g ' + (on ? 'class="k-spin" style="animation-duration:2.4s"' : '') + '>' + D.circ(14, 14, 13, 'rgba(255,240,214,.35)', 'stroke="#7d4726" stroke-width="1.600"') + D.circ(14, 14, 10.800, 'none', 'stroke="#a9683a" stroke-width=".7"'); for (i = 0; i < 12; i++) s += D.line(14 + Math.cos(i * 0.5236) * 10.8, 14 + Math.sin(i * 0.5236) * 10.8, 14 + Math.cos(i * 0.5236) * 13, 14 + Math.sin(i * 0.5236) * 13, '#7d4726', 0.9); return s + '</g>' + (on ? '<g class="ex-a">' + yak(13.4, 23.6, 0.72, { pack: false, walk: 0 }) + '</g><g class="ex-b">' + yak(13.4, 23.6, 0.72, { pack: false, walk: 1 }) + '</g>' : yak(13.4, 23.6, 0.72, { pack: false, up: 1 })); };
  // each trip another cousin comes to the door, and each one has a style of its own
  var STYLE = [{}, { over: D.circ(-2.6, -21.6, 2.3, 'rgba(255,255,255,.2)', 'stroke="#e8505b" stroke-width=".7"') + D.circ(2.6, -21.6, 2.3, 'rgba(255,255,255,.2)', 'stroke="#e8505b" stroke-width=".7"') + D.path('M-.4 -21.800h.8', 'none', 'stroke="#e8505b" stroke-width=".7"') }, { over: P.at(-6, -26.6, 0.62, D.circ(0, 0, 1.4, '#ffd23f') + [0, 1, 2, 3, 4].map(function (k) { return D.circ(Math.cos(k * 1.257) * 2.3, Math.sin(k * 1.257) * 2.3, 1.5, '#ff7aa2'); }).join('') + D.circ(0, 0, 1.4, '#ffd23f')) }, { over: D.path('M0 -18.900q-2.200 -1.700 -4.600 .6 1 .7 2.300 .5 1.500 -.1 2.300 -1.100 .8 1 2.300 1.100 1.300 .2 2.300 -.5 -2.400 -2.300 -4.600 -.6z', '#b06a3a') }, { over: D.path('M-3.800 -29l-.6 -4.600 2.300 1.800 2.100 -3 2.100 3 2.300 -1.800 -.6 4.600z', '#ffd23f', 'stroke="#c98a1c" stroke-width=".35"') + D.circ(0, -30.600, 0.7, '#e8505b') }];

  MODES.camps = {
    read: function (o, nm) {
      var bad = function (t) { fail('expedition', nm + ' ' + t); }, c = o.camps; if (!Array.isArray(c) || c.length < 2 || c.length > 3) bad('needs 2 or 3 `camps`');
      var r = { pull: !!o.pull }; r.camps = c.map(function (q) { if ('x+-/'.indexOf(q[0]) < 0 || !int(q[2], 1, 8) || q[0] !== '/' && !int(q[1], 1, 150) || !WHO[q[3]]) bad('has a camp that is not [sign, meters, how many, who]'); return { op: q[0], size: q[0] === '/' ? 1 : q[1], n: q[2], who: q[3] }; });
      if (r.camps[0].op !== 'x') bad('starts with balls of yarn (x)'); r.vals = chain(r.camps); r.ans = r.vals[r.vals.length - 1]; if (!int(r.ans, 1, 150) || Math.max.apply(null, r.vals) > 150) bad('must stay between 1 and 150 m');
      r.camps.forEach(function (q, i) { if (q.op === '/' && r.vals[i - 1] % q.n || q.op === '-' && r.vals[i - 1] < q.n * q.size) bad('has a camp that does not come out even'); });
      r.need = r.camps.map(function (q) { return q.n; }); if (r.pull) { r.trap = o.trap == null ? r.vals[0] : o.trap; if (!int(r.trap, 1, 150) || r.trap === r.ans) bad('needs a `trap` from 1 to 150 that is not the answer'); } else r.trap = r.need.slice(0, -1).concat(0); return r;
    },
    data: function (G) { return { n: 0, c: G.r.pull ? G.r.need.slice() : G.r.camps.map(function () { return 0; }) }; },
    say: function (G) { return G.r.pull ? 'Look at the camps. Pull the scarf to what is left!' : 'Tap the cards. Put the whole story on the mountain!'; },
    ask: function () { return 'How much yarn is left for the scarf?'; },
    action: function () { return 'Pull the lift up!'; },
    win: function (G) { var r = G.r; return r.camps.map(function (q, i) { return i === 0 && q.n === 1 ? '' : sum(q, r.vals[i - 1], q.n, r.vals[i]).replace(' m', ''); }).filter(Boolean).join('. ') + '. ' + r.ans + ' m of scarf!'; },
    why: function (G) { var r = G.r, q = r.camps[r.camps.length - 1]; return r.pull ? r.trap + ' m is not the end of the story. ' + (q.op === '/' ? many(q) + ' still share it!' : many(q) + (q.n === 1 ? ' still takes some!' : ' still take some!')) : 'The story goes on! Look for ' + many(q) + '.'; },
    lesson: function (G) {
      var r = G.r, at = 0, L = r.camps.map(function (q, i) { var w = r.vals[i - 1], v = r.vals[i], t = q.op === 'x' ? (q.n === 1 ? 'Camp 1: one ball of ' + v + ' m.' : 'Camp 1: ' + q.n + ' balls of ' + q.size + ' m. That is ' + v + ' m.') : q.op === '+' ? 'Camp ' + (i + 1) + ': ' + q.size * q.n + ' m more. ' + w + ' + ' + q.size * q.n + ' = ' + v + '.' : q.op === '-' ? 'Camp ' + (i + 1) + ': ' + (q.n === 1 ? q.size + ' m go. ' : q.n + ' × ' + q.size + ' = ' + q.n * q.size + ' m go. ') + w + ' − ' + q.n * q.size + ' = ' + v + '.' : 'Camp ' + (i + 1) + ': ' + q.n + ' share. ' + w + ' ÷ ' + q.n + ' = ' + v + '.', l = r.pull || !i ? t : { at: at, say: t }; if (!r.pull) at += q.n; return l; });
      if (r.pull && L.length < 3) L.push('So pull the scarf to ' + r.ans + ' m.'); return L;
    },
    how: function (G) { var r = G.r, at = 0; if (r.pull) return ['Read the camps from the bottom up. They tell the story.', 'Then pull the scarf down to what is left.']; return r.camps.map(function (q, i) { var t = i ? (i === r.camps.length - 1 && i > 1 ? 'Last camp: ' : 'Next camp: ') + (q.n === 1 ? 'one ' + WHO[q.who][0] + '.' : 'one tap for each ' + WHO[q.who][0] + '.') : q.n === 1 ? 'The yarn goes into camp 1.' : 'One tap for each ball in the story.', l = i ? { at: at, say: t } : t; at += q.n; return l; }); },
    steps: function (G, slip) { var r = G.r, v, o; if (!r.pull) return r.need.map(function (n, i) { return { tap: 'add' + i, times: slip ? r.trap[i] : n }; }).filter(function (q) { return q.times > 0; }); v = slip ? r.trap : r.ans; o = []; if (v >= 10) o.push({ tap: 'p10', times: Math.floor(v / 10) }); if (v % 10) o.push({ tap: 'p1', times: v % 10 }); return o; },
    check: function (r, d) { return r.pull ? d.n === r.ans : d.c.join() === r.need.join(); },
    trap: function (r, d) { return r.pull ? d.n === r.trap : d.c.join() === r.trap.join(); },
    ready: function (r, d) { return r.pull ? d.n > 0 : d.c[0] > 0; },
    scene: function (X) {
      var r = X.r, st = X.stage, d = X.d, N = r.camps.length, Y = N > 2 ? [91, 71.5, 52] : [91, 68], AH = N > 2 ? 12.6 : 16, R = N > 2 ? 4.3 : 5, V = K.view(X, 0, 26, 100, 98, 3, true), run = null, last = '', peek = 0, kit = [], paint = [], W = function () { return WOOL[X.memo.kind % 6]; }, free = function () { return X.started() && !X.won() && !X.busy; };
      var lift = actor(X, 12, 16, 7), wheel = actor(X, 28, 28, 6), // where thing j of n stands in camp i. More than five balls make two rows
        at = function (i, j, n) { var m = Math.max(n, 1), sp, low = r.camps[i].op === 'x' && m > 5 ? Math.ceil(m / 2) : m, up = j >= low; if (up) { j -= low; m -= low; } else m = low; sp = Math.min(N > 2 ? 9 : 10.4, 34 / Math.max(1, m - 1)); return [(m > 3 ? 30 : 27) + (j - (m - 1) / 2) * sp, Y[i] - (up ? 7.4 : 0)]; }, // how many places a camp keeps free: while we learn, and after a miss, one for everybody in the story
        slots = function (i) { return !r.pull && !X.won() && (X.teach >= 2 || run && run.end) ? Math.max(d.c[i], r.need[i]) : d.c[i]; }, sz = function (i, n) { return r.camps[i].op === 'x' && n > 4 ? (n > 5 ? 3.9 : 4.4) : R; };
      X.play({ html: '<div style="width:100%;height:100%"></div>', w: 36, h: 40, x: 82, y: 46, z: 13, label: 'Who hides up there?', hand: [86, 58], onTap: function (n) { peek = n; sound(['tick', 'ding', 'yes'][n - 1]); fx.boom(st, 'smoke', 82, 60, { n: 10 }); if (n === 3) { fx.shake(st, 0.6); fx.boom(st, 'star', 82, 44, { n: 18 }); } } });
      var touch = function () { run = null; d.moved = true; X.wave += 1; X.say(X.askFor()); };
      // one more ball, goat or cousin for a camp. It flies to its place
      var add = function (i) { var q = r.camps[i], cap = q.op === 'x' && q.n === 1 ? 3 : 8; if (d.c[i] >= cap) { sound('no'); X.say('No room! Camp ' + (i + 1) + ' is full.'); return; } d.c[i] += 1; last = i + '.' + (d.c[i] - 1); sound('pop'); if (X.teach >= 1) fx.note(st, 27, Y[i] - AH + 2, d.c[i], '#ffe082'); };
      if (!r.pull) {
        var card = function (q, i, word) { return '<div class="lk-key' + (i ? '' : ' on') + '" style="font-size:3.500cqw;align-items:end;padding-bottom:1.100cqw"><svg viewBox="0 0 20 11" style="position:absolute;left:0;top:4%;width:100%;height:68%;overflow:visible">' + thing(q, 10, 10.6, N > 2 ? 4.4 : 4.6, W) + '</svg><span>' + word + '</span></div>'; };
        r.camps.forEach(function (q, i) {
          var w = N > 2 ? 31 : 44, x = N > 2 ? [17.4, 50, 82.6][i] : [26, 74][i], word = q.op === 'x' ? (N > 2 ? 'a ball' : 'one more ball') : q.op === '/' ? 'one shares' : q.op === '+' ? 'more yarn' : q.who === 'goat' ? 'a goat takes some' : q.who === 'bow' ? 'cut off a bow' : 'one takes some'; paint.push(function () { st.sprites['add' + i].set({ html: card(q, i, word), w: w, h: 17 }); });
          kit.push(X.g(still(st.sprite({ id: 'add' + i, html: card(q, i, word), w: w, h: 17, x: x, y: 109, z: 14, drag: true, kind: 'card', value: i, label: word, tap: function (sp) { st._pick(null); if (!free() || !sp.still()) return; touch(); add(i); X.draw(); } }))));
          kit.push(K.hot(X, 'off' + i, 27, Y[i] - 6, 9.6, 12, 'Send the last one home', function () { if (!d.c[i]) { sound('no'); return; } touch(); d.c[i] -= 1; last = ''; sound('tick'); }));
        });
        // a tap on a ball, a goat or a cousin sends one home. A tap on bare rock does nothing
        K.touch(st, { x: 2, y: 27, w: 50, h: 70, z: 11, on: function () { return free() && d.c.some(Boolean); }, tap: function (x, y) { for (var i = 0; i < N; i++) for (var j = 0; j < d.c[i]; j++) { var p = at(i, j, slots(i)); if (Math.abs(x - p[0]) < 5.5 && y > p[1] - R * 2.3 && y < p[1] + 1.5) return 'off' + i; } return null; } });
        var z = st.zone({ id: 'hill', x: 2, y: 27, w: 50, h: 70, look: 'ghost', showLabel: false, label: 'The mountain', layout: 'free', accepts: 'card', onDrop: function (sp) { sp.home(); if (!free()) return; touch(); add(sp.value); X.draw(); } }); z.el.style.boxShadow = 'none';
      } else {
        var bump = function (v) { return function () { var n = Math.max(0, Math.min(150, d.n + v)); if (n === d.n) { sound('no'); return; } touch(); d.n = n; d.moved = n > 0; sound(v > 0 ? 'pop' : 'tick'); }; };
        [['m10', '− 10', 13.5, 21, -10], ['m1', '− 1', 36, 18, -1], ['p1', '+ 1', 57, 18, 1], ['p10', '+ 10', 82, 26, 10]].forEach(function (q) { kit.push(X.key(q[0], q[1], q[2], q[3], q[4] === 10, (q[4] > 0 ? 'Pull ' : 'Roll up ') + Math.abs(q[4]) + ' m', bump(q[4]), 5, 109, 12)); });
        K.touch(st, { x: 66, y: 45, w: 32, h: 53, z: 11, on: free, dir: 'v', value: function () { return d.n; }, at: function () { return [SX + ((d.n + 9) % 10 + 1) * CW * (d.n ? 1 : 0), Math.min(97, SY + Math.max(0, Math.ceil(d.n / 10) - 0.5) * RH)]; },
          want: function (x, y) { var row = Math.max(0, Math.min(14, Math.floor((y - SY) / RH))), col = Math.max(0, Math.min(10, Math.round((x - SX) / CW))); return y < SY - 1 ? 0 : row * 10 + col; }, set: function (v) { touch(); d.n = v; d.moved = v > 0; sound('tick'); X.draw(); st.changed(); } });
      }
      // the ride: one stop at every camp, one thing at a time, then up to the yeti
      var ride = function (then) {
        var q = [], me = run = { at: -1, got: 0, v: 0, sums: [], knit: 0, end: false, sad: [] }, vals = chain(r.camps, d.c), stop = function (y, ms) { lift.go(57, y, ms); };
        r.camps.forEach(function (c, i) {
          var n = d.c[i], was = i ? vals[i - 1] : 0, k; q.push([i ? 160 : 80, function () { me.at = i; me.got = 0; stop(Y[i] - 8, 480); sound('tick'); }]); q.push([430, function () {}]);
          if (c.op === '/') q.push([200, function () { me.v = vals[i]; if (n) { sound('ding'); for (k = 0; k < n; k++) fx.fly(st, '', [57, Y[i] - 6], [at(i, k, slots(i))[0], Y[i] - 6], { html: mini(ball(5, 5, 4, W()[0])), size: 6, ms: 420, high: 8 }); } me.got = n; }]);
          else for (k = 0; k < n; k++) (function (k) { q.push([c.op === '-' ? 240 : n > 4 ? 110 : 180, function () { var p = at(i, k, slots(i)); if (c.op === '-') { if (me.v < c.size) { me.sad.push(i + '.' + k); sound('no'); return; } me.v -= c.size; sound('pop'); fx.fly(st, '', [57, Y[i] - 6], [p[0], p[1] - 6], { html: mini(ball(5, 5, 4, W()[0])), size: 7, ms: 260, high: 6 }); } else { me.v += c.size; sound('pop'); fx.fly(st, '', [p[0], p[1] - 5], [57, Y[i] - 6], { html: mini(ball(5, 5, 4.4, W()[0])), size: 9, ms: 280, high: 9 }); } me.got = k + 1; }]); })(k);
          q.push([130, function () { me.sums[i] = sum(c, was, n, vals[i]); if (c.op !== 'x' && !n) me.sums[i] = 'who else?'; }]);
        });
        q.push([300, function () { me.at = N; stop(42, 520); sound('toot'); }]); q.push([540, function () { me.top = true; fx.fly(st, '', [57, 40], [78, 48], { html: mini(ball(5, 5, 4.4, W()[0])), size: 9, ms: 300, high: 8 }); }]);
        for (var j = 1; j <= 7; j++) (function (j) { q.push([j === 1 ? 240 : 60, function () { me.knit = Math.round(vals[N - 1] * j / 7); sound('tick'); }]); })(j);
        q.push([160, function () { me.knit = vals[N - 1]; me.end = true; }]); film(X, q, function () { then(vals[N - 1]); });
      };
      var talk = function (t) { X.say(t); X.later(5200, function () { run = null; X.say(X.askFor()); }); };
      return {
        begin: function () { paint.forEach(function (f) { f(); }); },   // the cards show the wool that was picked
        draw: function () {
          var s = '', i, j, w = W(), on = X.started(), won = X.won(), show = X.teach >= 2 || X.help, busy = X.busy, g = P.grad(['#98a5cf', '#6f7bab', '#525d8c']), c = P.grad(['#3a3163', '#7a5570', '#c98a6a']), sn = '#ffffff', top = Y[N - 1] - AH - 5, v = run ? run.knit : 0;
          kit.forEach(function (sp) { if (on && !busy && !won) sp.show(); else if (on) sp.hide(); });
          if (on && !r.pull) for (i = 0; i < N; i++) { var q0 = st.sprites['off' + i], e0 = at(i, Math.max(0, d.c[i] - 1), slots(i)); if (q0.x !== e0[0] || q0.y !== e0[1] - 6) q0.moveTo(e0[0], e0[1] - 6, { jump: true }); if (!d.c[i]) q0.hide(); } s += g.def + c.def;
          // cousins who have their scarf already wait on the roof of the mountain and wave
          (X.memo.fam || []).forEach(function (f, k) { s += '<g class="k-bob" style="animation-delay:-' + k * 0.7 + 's">' + yeti(9 + k * 10.5, top + 1.4, N > 2 ? 0.27 : 0.42, 'happy', { arms: k % 2, over: STYLE[f.i % 5].over || '' }) + D.rect(9 + k * 10.5 - (N > 2 ? 2 : 3.2), top + 1.4 - (N > 2 ? 4.2 : 6.6), N > 2 ? 4 : 6.4, N > 2 ? 1.6 : 2.4, WOOL[f.w][0], 0.6) + '</g>'; });
          // the mountain with its camps, like a doll house: caves with a snowy floor and a sign
          s += D.path('M0 ' + (top + 5) + 'Q4 ' + (top - 1) + ' 10 ' + (top + 1) + 'T26 ' + top + 'T44 ' + (top + 1) + 'Q51 ' + top + ' 52 ' + (top + 6) + 'V99H0z', g.url) + D.path('M0 ' + (top + 5) + 'Q4 ' + (top - 1) + ' 10 ' + (top + 1) + 'T26 ' + top + 'T44 ' + (top + 1) + 'Q51 ' + top + ' 52 ' + (top + 6) + 'q-3 -1.500 -6 .5 -3 2 -6 -.5 -4 2.500 -8 0 -4 -1.500 -7 .8 -4 1.600 -8 -.6 -4 -1.200 -8 .8 -4 1.400 -9 -2z', sn);
          for (i = 0; i < N; i++) {
            var y = Y[i], q = r.camps[i], n = on ? d.c[i] : 0, here = run && run.at === i, done = run && run.at > i; s += D.path('M3 ' + y + 'V' + (y - AH + 5) + 'Q3 ' + (y - AH) + ' 9 ' + (y - AH) + 'H45Q51 ' + (y - AH) + ' 51 ' + (y - AH + 5) + 'V' + y + 'z', c.url, 'stroke="#3f486f" stroke-width=".7"') + (here ? P.glow(27, y - 4, 26, '#ffcf6b', 0.75) : P.glow(27, y - 2, 20, '#ffb45c', 0.3)) + D.path('M2 ' + (y - 0.6) + 'q12 -1.600 24 0t26 0v1.600q-3 1.600 -6 .2t-7 .4 -8 -.2 -8 .4 -8 -.4 -7 .3 -6 -.8z', sn);
            if (on) for (j = 0; j < n; j++) { var p = at(i, j, slots(i)), gone = q.op !== '-' && q.op !== '/' && (done || here && j < run.got) && !(run.end && !won), got = q.op === '-' && (done || here && j < run.got) || q.op === '/' && (done || here && run.got), sad = run && run.sad.indexOf(i + '.' + j) >= 0; if (gone) continue; s += '<g ' + (last === i + '.' + j && !run && !fx.calm ? 'class="k-fall"' : sad ? 'class="k-shake"' : '') + '>' + thing(q, p[0], p[1], sz(i, slots(i)), W, got && !sad) + '</g>'; }
            // whoever the story still waits for shows up as a shape in the dark
            var miss = !run && !won ? (X.teach >= 2 && !r.pull && on) : run && run.end && !won; if (miss && !r.pull) for (j = n; j < q.n; j++) { p = at(i, j, slots(i)); s += '<g opacity="' + (run ? 0.9 : 0.34) + '" ' + (run ? 'class="k-shake"' : '') + '>' + thing(q, p[0], p[1], sz(i, slots(i)), W) + (run ? D.text(p[0] + 3.4, p[1] - R * 2 - 0.6, '?', 5, '#e8505b') : '') + '</g>'; }
            var t = run && run.sums[i] ? (won || !r.pull || i < N - 1 ? run.sums[i] : run.sums[i].replace(/= .*/, '= ?')) : !on ? 'camp ' + (i + 1) : r.pull ? (q.op === 'x' ? q.n + ' × ' + q.size + ' m' : q.op === '/' ? '÷ ' + q.n : (q.op === '-' ? '− ' : '+ ') + (q.n > 1 ? q.n + ' × ' : '') + q.size + ' m') + ((X.teach === 1 && !i || show && i < N - 1) ? ' = ' + r.vals[i] + ' m' : '') : n ? (q.op === 'x' ? (n > 1 ? n + ' × ' : '') + q.size + ' m' : q.op === '/' ? '÷ ' + n : (q.op === '-' ? '− ' : '+ ') + (n > 1 ? n + ' × ' : '') + q.size + ' m') : 'camp ' + (i + 1);
            if (r.pull && i && show && (i < N - 1 || X.demo && d.n > 0) && !(run && run.sums[i])) t = sum(q, r.vals[i - 1], q.n, r.vals[i]); s += tag(27, y + 4.3, t, Math.max(20, t.length * 2.2 + 5), 4, here ? '#ffe9a8' : '#fffaf0');
            s += D.line(5.6, y, 5.6, y - 9, '#8a5a34', 0.6) + D.path('M5.900 ' + (y - 9) + 'l5 1.700 -5 1.700z', w[0]) + K.txt(7.300, y - 6.300, i + 1, 2.4, '#fff');
          }
          // the lift: a mast, a wheel, two ropes
          s += D.path('M63.500 62V28.500M64.500 30H54.500M63.500 36l-5 -6', 'none', 'stroke="#7d4726" stroke-width="1.500"') + D.line(55.2, 31, 55.2, 96, '#5d3219', 0.45) + D.line(58.8, 31, 58.8, 96, '#5d3219', 0.45) + P.gear(57, 31, 3.4, '#f2a81d', busy && run && run.at >= 0 ? 'class="k-spin" style="animation-duration:1s"' : '') + D.rect(52.5, 96, 9, 2, '#7d4726', 0.8);
          // the top, where somebody cold lives
          s += D.path('M64 99V66Q64 61 69 61.500H94Q100 61 100 66V99z', g.url) + D.path('M63 65Q64 60 69 61H94Q100 60 101 65q-4 2.500 -7 .4 -4 2 -8 0 -4 1.800 -8 0 -4 2 -8 0 -4 2 -7 -.4z', sn);
          var len = r.pull ? d.n : run ? run.knit : 0, real = r.pull ? (run && run.top ? (won || run.end ? Math.min(d.n, v) : d.n) : d.n) : len, tooMuch = run && run.end && (r.pull ? v > d.n : v > r.ans), short = run && run.end && (r.pull ? v < d.n : v < r.ans), up = !on ? [15, 9, 4, 0][X.step() ? peek : 0] : 0, mood = won && (!run || run.end) ? 'happy' : tooMuch ? 'under' : !on ? (peek > 2 ? 'oh' : 'cold') : 'cold';
          s += '<clipPath id="yc' + X.index + '"><rect x="60" y="0" width="42" height="62.4"/></clipPath><g ' + (up ? 'clip-path="url(#yc' + X.index + ')"' : '') + '><g ' + (mood === 'cold' && on && !fx.calm && !len ? 'class="k-shake" style="animation-iteration-count:infinite;animation-duration:.9s"' : '') + '>' + yeti(82, 62.6 + up * 1.6, 1, mood, { arms: mood === 'happy', over: STYLE[X.index % 5].over }) + '</g></g>';
          if (on) {
            s += (len ? scarf(len, real, w) : ''); if (len && r.pull) for (i = 5; i <= 15; i += 5) if (len > i * 10 - 30) s += D.line(SX - 1.6, SY + i * RH, SX, SY + i * RH, '#ffffff', 0.5) + D.text(SX - 1.8, SY + i * RH + 1.1, i * 10, 3.2, '#ffffff', 'end', '#3b2a4a');
            if (tooMuch) for (i = 0; i < 4; i++) s += D.path('M' + (71.5 + (i % 2)) + ' ' + (35 + i * 3.7 + (i > 1 ? 4.6 : 0)) + 'q10.500 3.400 21 0', 'none', 'stroke="' + w[i % 2] + '" stroke-width="3.600"');
            var hem = SY + Math.ceil(Math.max(len, 1) / 10) * RH, tx = len || r.pull ? len + ' m' : '? m'; s += tag(82, Math.min(95, hem + (len ? 5 : 3)), tx, 19, 4.8, '#fffaf0');
            if (r.pull && !len && !run && !won) s += '<g class="k-glow">' + D.arrow(82, 62, 82, 74, '#ffffff', 1.6) + '</g>' + D.text(82, 81, 'pull', 4.4, '#3b2a4a');
          }
          // the basket shows what is in the pack right now
          var pack = run ? run.v : 0, hp = Math.min(7, Math.ceil(pack / 22)), b = P.grad(['#d29a5c', '#8a5a34']), z = D.path('M2 9L4.200 .5M10 9L7.800 .5', 'none', 'stroke="#5d3219" stroke-width=".5"'); if (!(run && run.top)) for (i = 0; i < hp; i++) z += ball([4, 8, 6, 3, 9, 5, 7.4][i], [8.6, 8.6, 7, 6.6, 6.4, 5, 5.2][i], 2, w[0]); z += b.def + D.path('M.8 8.800h10.400l-1.200 6.800h-8z', b.url, 'stroke="#5d3219" stroke-width=".5"') + D.path('M1.200 11h9.600M1.600 13.200h8.800', 'none', 'stroke="#5d3219" stroke-width=".4"') + (run && !run.top ? tag(6, 12.4, r.pull && run.at >= N && !won ? '?' : pack, 9.4, 4) : '');
          lift.face(z); if (!run) lift.go(57, 87, 300); V.set(s);
          // Nana Yak runs in the big wheel that pulls the lift. She is only seen when she runs
          if (busy && run && run.at >= 0 && !run.end) wheel.face(WHEEL(true)); else if (won) wheel.face(WHEEL(false)); wheel.go(57, on && (busy || won) ? 110 : -40);
        },
        point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || X.busy) return null; if (r.pull) return d.n ? null : [84, 58]; for (var i = 0; i < N; i++) { if (d.c[i] < r.need[i]) return [(N > 2 ? [17.4, 50, 82.6] : [26, 74])[i] + 2, 114]; if (d.c[i] > r.need[i]) return [at(i, d.c[i] - 1, slots(i))[0] + 2, Y[i] - 2]; } return null; },
        miss: function () {
          var c = d.c.slice(); ride(function (v) { fx.shake(st, 0.8); fx.boom(st, 'smoke', 82, 50, { n: 12 }); if (r.pull) { talk(d.n === r.trap ? 'That is too long! Somebody took yarn on the way up.' : v > d.n ? 'Too much yarn! Where is the yeti?' : 'Oh no, holes! The yarn ran out.'); if (d.n === r.trap && r.trap < r.ans) X.say('Too much yarn! One camp gave some more.'); return; }
            for (var i = 0; i < N; i++) { var q = r.camps[i], n = q.n - c[i]; if (n > 0) { talk(i ? 'Hey! ' + (c[i] ? n + ' more' : 'The ' + (q.n === 1 ? WHO[q.who][0] : WHO[q.who][1])) + (n === 1 && c[i] || q.n === 1 ? ' is' : ' are') + ' in the story too!' : 'The story has ' + many(q) + '. Pack ' + n + ' more!'); return; } if (n < 0) { talk('The story has only ' + many(q) + '. Tap one to send it home.'); return; } } });
        },
        win: function () { ride(function () { if (!X.demo) (X.memo.fam = X.memo.fam || []).push({ i: X.index, w: X.memo.kind % 6 }); X.say(['Warm at last! Yeti does a little dance.', 'It fits! Not a stitch too long.', 'So soft! Even the bow is perfect.', 'Yeti will never take it off!', 'The whole family is warm!'][X.index % 5]); sound('yes'); fx.boom(st, 'star', 82, 40, { n: 26 }); fx.boom(st, 'petal', 82, 44, { n: 20, colors: W().concat('#ffffff') }); fx.punch(st, 82, 48, 1.07); if (X.index === X.total - 1 && !X.demo) fx.finale(X, W().concat('#ffffff')); }); }
      };
    }
  };
  // one thing that lives in a camp, standing on (x, y). R is the size of a ball. dressed: it has got its yarn
  function thing(q, x, y, R, W, dressed) {
    if (q.who === 'ball') return ball(x, y - R, R, W()[0], q.size); if (q.who === 'cousin') return yeti(x, y, R * 0.082, dressed ? 'happy' : 'cold') + (dressed ? D.rect(x - R * 0.62, y - R * 1.3, R * 1.24, R * 0.4, W()[0], 0.5) : '');
    var h = R * 2.3; return D.pic(PIC[q.who], x, y - h * 0.47, h) + (dressed && q.who !== 'boot' ? ball(x + h * 0.3, y - h * 0.2, h * 0.2, W()[0]) : '') + (dressed ? '' : tag(x, y - R * 0.42, (q.op === '+' ? '+' : '') + q.size, R * 1.7, Math.max(R * 0.66, Math.min(3.4, R * 0.8))));
  }

  // ------------------------------------------------------------------ ladder: an ice crack. Both numbers must be in the same small unit before they can meet
  var UNIT = { m: { per: 100, small: 'cm', one: 'meter', many: 'meters', tiny: 'centimeters', bits: 10, snap: 5, rung: 10, keys: [1, 10, 50] }, ft: { per: 12, small: 'in', one: 'foot', many: 'feet', tiny: 'inches', bits: 12, snap: 1, rung: 2, keys: [1, 6, 0] } };
  // a row of keys that change X.d.n. ks: [[id, text, amount], ...]
  var numKeys = function (X, ks, cap, bump) { var W = 96 - (ks.length - 1) * 2, w = W / ks.length; return ks.map(function (q, i) { return X.key(q[0], q[1], 2 + w / 2 + i * (w + 2), w, i === ks.length - 1, (q[2] > 0 ? 'Add ' : 'Take away ') + Math.abs(q[2]), function () { var n = Math.max(0, Math.min(cap, X.d.n + q[2])); if (n === X.d.n) { sound('no'); return; } bump(n, q[2]); }, 4.6, 109, 12); }); };
  var keySteps = function (v, ks) { var out = []; ks.slice().sort(function (a, b) { return b - a; }).forEach(function (k) { var t; if (!k) return; t = Math.floor(v / k); if (t) out.push({ tap: 'p' + k, times: t }); v -= t * k; }); return out; };
  // the way so far: one tent for every trip that is done. It shows when the keys are gone
  var route = function (X) { var i, s = D.path('M6 117Q28 108 50 114T95 110', 'none', 'stroke="#7f9cc4" stroke-width="1" stroke-dasharray="1.200 2.200"'), y = [115, 112.4, 114.6, 113.4, 111.4]; for (i = 0; i < X.total; i++) { var x = 10 + i * 20, on = i < X.index || i === X.index && X.won(), c = WOOL[(X.memo.kind + i) % 6][0]; s += on ? '<g ' + (i === X.index && !fx.calm ? 'class="k-pop"' : '') + '>' + D.oval(x, y[i], 6.4, 1, 'rgba(40,60,110,.25)') + D.path('M' + (x - 5.6) + ' ' + y[i] + 'L' + x + ' ' + (y[i] - 8) + 'L' + (x + 5.6) + ' ' + y[i] + 'z', c) + D.path('M' + (x - 1.8) + ' ' + y[i] + 'L' + x + ' ' + (y[i] - 5.4) + 'l1.800 5.400z', P.dark(c, 0.5)) + D.path('M' + x + ' ' + (y[i] - 7.8) + 'v-3.400l3 1.100 -3 1.100', '#ffd23f', 'stroke="#7a4a2a" stroke-width=".35"') + '</g>' : D.circ(x, y[i] - 1, 1.6, '#ffffff', 'stroke="#7f9cc4" stroke-width=".7"'); } return s; };
  // big units hang there as icicles. A tap cracks one into its small units
  var icicle = function (x, y, w, h, u, cracked, i, up) {
    var s = '', g = P.grad(['#ffffff', '#bfe9fb', '#79c6ea']), k, a; if (!cracked) return g.def + D.path(up ? 'M' + x + ' ' + y + 'h' + w + 'v' + h + 'h' + -w + 'z' : 'M' + x + ' ' + y + 'h' + w + 'v' + h * 0.62 + 'l' + -w * 0.12 + ' ' + h * 0.3 + ' ' + -w * 0.1 + ' ' + -h * 0.24 + ' ' + -w * 0.16 + ' ' + h * 0.36 + ' ' + -w * 0.16 + ' ' + -h * 0.4 + ' ' + -w * 0.14 + ' ' + h * 0.3 + ' ' + -w * 0.16 + ' ' + -h * 0.34 + ' ' + -w * 0.16 + ' ' + h * 0.02 + 'z', g.url, 'stroke="#3f8fc0" stroke-width=".5"') + D.rect(x + w * 0.06, y + h * 0.1, up ? w * 0.12 : w * 0.7, up ? h * 0.7 : h * 0.1, '#ffffff', 0.4, 'opacity=".8"');
    for (k = 0; k < u.bits; k++) { a = up ? D.rect(x, y + h - (k + 1) * h / u.bits + 0.15, w, h / u.bits - 0.3, k % 2 ? '#bfe6f8' : '#f6fdff', 0.3) : D.rect(x + k * w / u.bits + 0.12, y, w / u.bits - 0.24, h * 0.72, k % 2 ? '#bfe6f8' : '#f6fdff', 0.3); s += a; } return s;
  };
  // Nana on the road: k is her size. She trots while she moves
  var trek = function (X, k) { var a = actor(X, 26, 26, 8), dress = function (o, run) { a.face(run ? '<style>.ex-a,.ex-b{animation:exw .36s steps(1) infinite}.ex-b{animation-delay:-.18s}@keyframes exw{50%{opacity:0}}</style><g class="ex-a">' + yak(12, 25, k, Object.assign({ walk: 0 }, o)) + '</g><g class="ex-b">' + yak(12, 25, k, Object.assign({ walk: 1 }, o)) + '</g>' : yak(12, 25, k, o)); }; return { to: function (x, y, ms, o, run) { dress(o || {}, run); a.go(x + 1, y - 12, ms); }, sp: a.sp }; };

  MODES.ladder = {
    read: function (o, nm) {
      var u = UNIT[o.unit || 'm'], r = { u: u, L: o.wide, log: o.log, logs: o.logs || 1 }; if (!u || !int(r.L, 2, 5) || !int(r.log, 1, 400) || !int(r.logs, 1, 3)) fail('expedition', nm + ' needs `wide` (2 to 5), `unit` m or ft, `log` and maybe `logs` (1 to 3)');
      r.all = r.L * u.per; r.cover = r.log * r.logs; r.ans = r.all - r.cover; r.trap = o.trap == null ? Math.abs(r.cover - r.L) : o.trap; if (r.ans < 5 || !int(r.trap, 1, r.all) || r.trap === r.ans) fail('expedition', nm + ' needs logs that leave room, and a `trap` that is not the answer'); return r;
    },
    data: function (G) { var c = []; for (var i = 0; i < G.r.L; i++) c.push(G.teach === 1); return { n: 0, c: c }; },
    say: function (G) { return 'Crack the ' + (G.r.u.per === 12 ? 'feet into inches' : 'meters into centimeters') + '. Then pull the ladder to fit!'; },
    ask: function (G) { return 'The crack is ' + G.r.L + ' ' + G.r.u.many + ' wide. How long must the ladder be?'; },
    action: function () { return 'Lay it over!'; },
    win: function (G) { var r = G.r, u = r.u; return r.L + ' ' + u.many + ' = ' + r.all + ' ' + u.small + '. ' + r.all + ' − ' + r.cover + ' = ' + r.ans + ' ' + u.small + '!'; },
    why: function (G) { var r = G.r, u = r.u; return 'That mixes ' + u.many + ' with ' + u.tiny + '. ' + r.L + ' ' + u.many + ' is ' + r.all + ' ' + u.tiny + '!'; },
    lesson: function (G) { var r = G.r, u = r.u, k = r.L; return ['1 ' + u.one + ' is ' + u.per + ' ' + u.small + '. So ' + r.L + ' ' + u.many + ' is ' + r.all + ' ' + u.small + '.', { at: k, say: (r.logs > 1 ? r.logs + ' logs cover ' + r.logs + ' × ' + r.log + ' = ' + r.cover + ' ' + u.small + '.' : 'The log covers ' + r.log + ' ' + u.small + '.') + ' Now both are ' + u.small + '!' }, { at: k + 2, say: r.all + ' − ' + r.cover + ' = ' + r.ans + '. Pull out ' + r.ans + ' ' + u.small + '.' }]; },
    how: function (G) { var r = G.r, u = r.u; return ['Tap an icicle. 1 ' + u.one + ' cracks into ' + u.per + ' ' + u.small + '.', { at: r.L, say: 'Now pull the ladder over the open part.' }]; },
    steps: function (G, slip) { var r = G.r, o = []; if (!slip && G.teach !== 1) for (var i = 0; i < r.L; i++) o.push({ tap: 'u' + i }); return o.concat(keySteps(slip ? r.trap : r.ans, r.u.keys)); },
    check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; }, ready: function (r, d) { return d.n > 0; },
    scene: function (X) {
      var r = X.r, u = r.u, st = X.stage, d = X.d, V = K.view(X, 0, 26, 100, 98, 3, true), x0 = 15, x1 = 87, Y = 66, k = (x1 - x0) / r.all, xs = x0 + r.cover * k, run = null, hits = 0, kit = [], nana = trek(X, 0.62), W = function () { return WOOL[X.memo.kind % 6]; }, free = function () { return X.started() && !X.won() && !X.busy; }, clear = function () { return X.teach >= 2 || X.help || X.won() || !!run; }, uw = (x1 - x0) / r.L, from = 0, grab = 0, last = -1, wink = false;
      X.play({ html: '<div style="width:100%;height:100%"></div>', w: 44, h: 40, x: 50, y: 50, z: 13, label: 'A big icicle', hand: [56, 62], onTap: function (n) { hits = n; sound(n < 3 ? 'chop' : 'yes'); fx.shake(st, 0.5 * n); fx.boom(st, 'spark', 50, 56, { n: 14 * n, colors: ['#ffffff', '#bfe9fb', '#79c6ea'] }); } });
      var touch = function () { run = null; X.wave += 1; X.say(X.askFor()); }, set = function (n) { touch(); d.n = n; d.moved = n > 0; };
      for (var i = 0; i < r.L; i++) (function (i) { kit.push(K.hot(X, 'u' + i, x0 + (i + 0.5) * uw, 37, uw - 1, 11, 'One ' + u.one + ' of ice. Crack it', function () { touch(); if (d.c[i]) { sound('tick'); return; } d.c[i] = true; last = i; sound('chop'); fx.boom(st, 'spark', x0 + (i + 0.5) * uw, 37, { n: 18, colors: ['#ffffff', '#bfe9fb', '#79c6ea'] }); fx.note(st, x0 + (i + 0.5) * uw, 47, u.per + ' ' + u.small, '#ffffff'); })); })(i);
      var ks = [['m1', '− 1', -1]].concat(u.keys.filter(Boolean).map(function (q) { return ['p' + q, '+ ' + q, q]; })); numKeys(X, ks, r.all, function (n, v) { set(n); sound(v > 0 ? 'pop' : 'tick'); }).forEach(function (sp) { kit.push(sp); });
      // in the clear the end of the ladder follows the finger. In the fog the finger feeds it out, five at a time
      K.touch(st, { x: x0, y: 54, w: 84, h: 24, z: 11, on: free, relative: true, dir: 'h', start: function (p) { from = d.n; grab = p[0]; }, value: function () { return d.n; }, at: function () { return clear() ? [Math.min(97, xs + d.n * k + 1.5), 72] : [Math.min(92, xs + 12), 72]; }, want: function (x) { var v = from + (x - grab) / (clear() ? k : u.per === 12 ? 1.6 : 0.42); return Math.max(0, Math.min(r.all, Math.round(v / u.snap) * u.snap)); }, set: function (v) { set(v); sound('tick'); X.draw(); st.changed(); } });
      // a great-uncle has been asleep in the ice for years. Tap him and he waves, then dozes off again
      kit.push(K.hot(X, 'uncle', 68, 84, 14, 11, 'Somebody in the ice', function () { wink = true; sound('ding'); fx.boom(st, 'bubble', 68, 78, { n: 8 }); X.sk.after(1500, function () { wink = false; if (!X.won()) X.draw(); }); }, 12));
      var go = function (then) {
        var end = xs + d.n * k, q = [], me = run = { tip: 0 }, home = function () { nana.to(7, Y, 0); }; home();
        q.push([200, function () { sound('chop'); fx.shake(st, 0.5); fx.boom(st, 'smoke', (xs + x1) / 2, 60, { n: 26, size: 1.5 }); me.down = true; }]);
        if (d.n === r.ans) { q.push([350, function () { nana.to(82, Y, 1900, {}, true); sound('toot'); }]); q.push([1950, function () { nana.to(82, Y, 0, { up: 1 }); me.over = true; }]); }
        else if (d.n < r.ans) { var stop = me.stop = Math.min(xs + d.n * k * 0.8, x1 - 8); q.push([350, function () { nana.to(stop, Y, 900, {}, true); }]); q.push([920, function () { me.tip = 34; nana.to(stop, Y - 2, 120, { oh: 1 }); sound('no'); }]); q.push([420, function () { nana.to(stop + 2, 97, 380, { oh: 1 }); }]); q.push([390, function () { me.fell = true; nana.to(stop + 2, 97, 0, { oh: 1, snow: 1 }); fx.boom(st, 'smoke', stop, 92, { n: 24, size: 1.4 }); fx.shake(st, 1.2); sound('chop'); }]); }
        else { me.tip = -Math.min(26, 9 + (end - x1) * 0.5); q.push([350, function () { nana.to(xs + 14, Y - 6, 900, { }, true); }]); q.push([950, function () { nana.to(xs + 14, Y - 6, 0, { oh: 1 }); sound('no'); }]); q.push([350, function () { nana.to(7, Y, 420, { oh: 1 }); sound('toot'); }]); q.push([430, function () { fx.boom(st, 'dust', 8, Y, { colors: ['#ffffff', '#dff3ff'] }); me.fell = true; }]); }
        film(X, q, then);
      };
      return {
        draw: function () {
          var s = '', on = X.started(), won = X.won(), busy = X.busy, open = clear(), w = W(), i, all = d.c.every(Boolean), ice = P.grad(['#f4fcff', '#a9dcf3', '#5aa7d6']), deep = P.grad(['#3f86bd', '#23508c', '#152f63']);
          kit.forEach(function (sp) { if (!on) return; if (busy || won) sp.hide(); else sp.show(); });
          s += ice.def + deep.def; if (!on) {
            // the warm-up: one big icicle that will not fall, until it does
            s += D.rect(20, 29, 60, 5, '#ffffff', 2.4) + (hits < 3 ? '<g ' + (hits && !fx.calm ? 'class="k-shake"' : '') + '>' + D.path('M38 33h24l-4 26 -4 10 -4 12 -4 -12 -4 -10z', ice.url, 'stroke="#3f8fc0" stroke-width=".7"') + D.path('M42 35l3 26', 'none', 'stroke="#ffffff" stroke-width="1.600"') + (hits ? D.path('M40 44l6 3 -3 5 8 2 -2 5', 'none', 'stroke="#23508c" stroke-width=".7"') : '') + (hits > 1 ? D.path('M60 40l-6 5 4 5 -7 6', 'none', 'stroke="#23508c" stroke-width=".7"') : '') + '</g>' + (hits === 0 && X.step() ? '' : '') : '') + yak(26, 98, 1, hits === 2 ? { oh: 1 } : hits ? { up: 1 } : {}) + yeti(78, 98, 0.8, hits ? 'oh' : 'cold'); nana.sp.moveTo(-40, 60, { jump: true }); V.set(s); return; }
          // the crack, with soft snow at the bottom
          s += D.rect(x0 - 1, Y - 1, x1 - x0 + 2, 34, deep.url); for (i = 0; i < 5; i++) s += D.path('M' + x0 + ' ' + (72 + i * 5) + 'q18 ' + (i % 2 ? 2 : -2) + ' 36 0t36 0', 'none', 'stroke="#8fd0f2" stroke-width=".4" opacity=".35"');
          s += '<g opacity=".5">' + P.at(68, 84, 0.42, yeti(0, 0, 1, wink ? 'happy' : 'under', { arms: wink })) + (wink ? '' : D.text(77, 71, 'z z', 4, '#ffffff', 'middle', '#23508c')) + '</g>' + D.rect(60, 70, 16, 16, 'rgba(90,167,214,.55)', 2) + D.path('M' + (x0 - 1) + ' 99v-5q8 -5 16 -2t18 -2 18 2 22 -1v8z', '#ffffff');
          s += D.path('M-1 ' + Y + 'H' + (x0 - 0.5) + 'l1.500 5 -2.500 6 2 7 -2.500 6 1.500 9H-1z', ice.url) + D.path('M101 ' + Y + 'H' + (x1 + 0.5) + 'l-1.500 6 2.500 6 -2 6 2.500 6 -1.500 9H101z', ice.url) + D.path('M-1 ' + (Y - 0.8) + 'h' + (x0 + 1.5) + 'q1 1.600 -1 2.600 -3 1.600 -5 0 -3 2 -6 0H-1zM101 ' + (Y - 0.8) + 'H' + (x1 - 0.5) + 'q-1 1.600 1 2.600 3 1.600 5 0 3 2 6 0h2z', '#ffffff');
          s += P.at(94, Y, 1, yeti(0, 0, 0.46, won && run && run.over ? 'happy' : run && run.fell ? 'oh' : 'cold', { arms: won && run && run.over }) + D.pic('☕', -4, -2.6, 5));
          // big units on the line above: icicles, and their small units once they are cracked
          s += D.line(x0 - 6, 31.6, x1 + 6, 31.6, '#7d4726', 0.8) + D.rect(x0 - 7, 30, 1.6, 4, '#7d4726', 0.5) + D.rect(x1 + 5.4, 30, 1.6, 4, '#7d4726', 0.5);
          for (i = 0; i < r.L; i++) { var x = x0 + i * uw; s += '<g ' + (last === i && !fx.calm ? 'class="k-pop"' : !all && !d.c[i] && X.teach >= 1 && !run ? 'class="k-glow" style="animation-duration:2.4s"' : '') + '>' + icicle(x + 0.4, 32.4, uw - 0.8, 10.5, u, d.c[i], i) + '</g>' + (d.c[i] ? K.txt(x + uw / 2, 37.8, u.per + ' ' + u.small, Math.min(4.2, uw * 0.19), '#1d4a7a') : K.txt(x + uw / 2, 37.6, '1 ' + (u.per === 12 ? 'foot' : 'm'), 4.4, '#1d4a7a')) + (d.c[i] ? D.text(x + uw, 45.6, (i + 1) * u.per, 3.6, '#23508c', 'middle', '#ffffff') : ''); }
          if (open) s += D.line(x0, 43, x0, Y, '#ffffff', 0.4, 'stroke-dasharray="1.200 1.200"') + D.line(x1, 47, x1, Y, '#ffffff', 0.4, 'stroke-dasharray="1.200 1.200"');
          // what is covered already
          var bark = P.grad(['#c98a52', '#8a5a34', '#5d3219']); s += bark.def; for (i = 0; i < r.logs; i++) { var lx = x0 + i * r.log * k, lw = r.log * k; s += D.rect(lx - 0.6, Y - 3.4, lw + 0.6, 6.8, bark.url, 2) + D.oval(lx + lw - 0.8, Y, 1.4, 3.3, '#e9c79a') + D.oval(lx + lw - 0.8, Y, 0.7, 1.7, 'none', 'stroke="#a9683a" stroke-width=".4"') + D.path('M' + (lx + 2) + ' ' + (Y - 1.4) + 'h' + lw * 0.5 + 'M' + (lx + 3) + ' ' + (Y + 1.4) + 'h' + lw * 0.6, 'none', 'stroke="#5d3219" stroke-width=".4" opacity=".6"') + tag(lx + lw / 2, Y + 11, r.log + ' ' + u.small, Math.max(13, String(r.log).length * 2.4 + 8), 3.8); }
          // the ladder. In the fog only its first rungs can be seen
          var len = d.n * k, ang = run ? run.tip : 0, lad = '', wood = P.grad(['#ffb347', '#e8772e']), rung; if (d.n) { for (rung = u.rung; rung <= d.n; rung += u.rung) lad += D.rect(xs + (rung - u.rung / 2) * k - 0.35, Y - 2.6, 0.7, 5.2, '#c2551c'); lad += D.rect(xs, Y - 3.2, len, 1.5, wood.url, 0.6) + D.rect(xs, Y + 1.7, len, 1.5, wood.url, 0.6); s += wood.def + '<g ' + (ang ? 'transform="rotate(' + ang + ' ' + (xs + 0.5) + ' ' + Y + ')"' : '') + '>' + lad + '</g>'; } else if (open && !run) s += D.rect(xs, Y - 3.2, x1 - xs, 6.4, 'rgba(255,255,255,.12)', 0.6, 'stroke="#ffffff" stroke-width=".5" stroke-dasharray="1.600 1.200"');
          if (!open) { var fog = ''; for (i = 0; i < 18; i++) fog += '<g class="k-bob" style="animation-delay:-' + i * 0.4 + 's;animation-duration:' + (4 + i % 3) + 's">' + P.cloud(xs + 12 + (i % 6) * (86 - xs) / 5, 61 + Math.floor(i / 6) * 13 + (i % 2) * 6, 1.5 + (i % 3) * 0.2, i % 2 ? '#efeefa' : '#ffffff') + '</g>'; s += '<g opacity=".97">' + fog + '</g>' + K.txt((xs + 100) / 2, 78, 'so foggy!', 4.4, '#6b6aa8'); }
          var tx = won && !busy ? 30 : open ? Math.max(xs + 8, Math.min(88, xs + len / 2)) : (xs + 98) / 2; if (!(run && run.tip)) s += tag(tx, 55.5, d.n + ' ' + u.small, 23, 5.4, '#ffe9a8') + K.txt(tx, 50, 'ladder', 3.3, '#4a2a14');
          if (won && !busy) s += route(X); if (run && run.fell && d.n < r.ans) s += D.text(run.stop < 55 ? run.stop + 22 : run.stop - 24, 86, 'plop!', 6, '#ffffff', 'middle', '#23508c');
          if (!run && !busy) nana.to(7, Y, 0, d.n ? { up: 0 } : {}); V.set(s);
        },
        point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || X.busy || run) return null; for (var i = 0; i < r.L; i++) if (!d.c[i]) return [x0 + (i + 0.5) * uw + 2, 43]; return d.n < r.ans ? [Math.min(92, xs + d.n * k + 5), 78] : d.n > r.ans ? [14, 114] : null; },
        miss: function () { go(function () { X.say(d.n < r.ans ? 'Splat! Too short. Lucky that snow is soft.' : 'Wheee! Too long. Now it is a slide!'); X.later(4600, function () { run = null; X.say(X.askFor()); }); }); },
        win: function () { go(function () { X.say(['Clonk! It fits. Yeti has cocoa ready.', 'Not an inch too long! Nana trots across.', 'What a bridge! Yeti claps.', 'Over it goes! One more camp.', 'You brought the whole expedition across!'][X.index % 5]); sound('yes'); fx.boom(st, 'star', 86, 56, { n: 24 }); fx.boom(st, 'confetti', 50, 96, { n: 30, colors: W().concat('#ffffff') }); fx.punch(st, 80, 60, 1.06); if (X.index === X.total - 1 && !X.demo) fx.finale(X, W().concat('#ffffff')); }); }
      };
    }
  };

  // ------------------------------------------------------------------ pot: the same thinking standing up. Liters on the side crack into 1,000 milliliters
  MODES.pot = {
    read: function (o, nm) { var r = { L: o.pot, a: o.has && o.has[0], b: o.has && o.has[1], trap: o.trap }; if (!int(r.L, 2, 3) || !int(r.a, 0, 2) || !int(r.b, 1, 999) || r.b % 100) fail('expedition', nm + ' needs `pot` (2 or 3 L) and `has` [liters, milliliters in hundreds]'); r.all = r.L * 1000; r.cover = r.a * 1000 + r.b; r.ans = r.all - r.cover; if (r.trap == null) r.trap = r.all - r.b; if (r.ans < 100 || !int(r.trap, 100, r.all) || r.trap % 100 || r.trap === r.ans) fail('expedition', nm + ' needs room in the pot and a `trap` in hundreds'); return r; },
    data: function (G) { var c = []; for (var i = 0; i < G.r.L; i++) c.push(G.teach === 1); return { n: 0, c: c }; },
    say: function () { return 'Pour in cocoa until the pot is just full!'; },
    ask: function (G) { return 'The pot holds ' + G.r.L + ' L. How many milliliters still fit?'; },
    action: function () { return 'Stir it!'; },
    win: function (G) { var r = G.r; return r.L + ' L = ' + num(r.all) + ' mL. ' + num(r.all) + ' − ' + num(r.cover) + ' = ' + num(r.ans) + ' mL!'; },
    why: function (G) { var r = G.r; return 'There is more in there! ' + r.a + ' L ' + r.b + ' mL is ' + num(r.cover) + ' mL.'; },
    lesson: function (G) { var r = G.r; return ['1 L is 1,000 mL. The pot holds ' + num(r.all) + ' mL.', { at: 1, say: r.a + ' L ' + r.b + ' mL is in already. That is ' + num(r.cover) + ' mL.' }, { at: r.L + 1, say: num(r.all) + ' − ' + num(r.cover) + ' = ' + num(r.ans) + '. Pour in ' + num(r.ans) + ' mL.' }]; },
    how: function (G) { return ['Tap a liter. It cracks into 1,000 milliliters.', { at: G.r.L, say: 'Now pour until the pot is just full.' }]; },
    steps: function (G, slip) { var o = [], i; if (!slip && G.teach !== 1) for (i = 0; i < G.r.L; i++) o.push({ tap: 'u' + i }); return o.concat(keySteps(slip ? G.r.trap : G.r.ans, [500, 100])); },
    check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; }, ready: function (r, d) { return d.n > 0; },
    scene: function (X) {
      var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 26, 100, 98, 3, true), B = 90, H = 46, k = H / r.all, run = null, kit = [], W = function () { return WOOL[X.memo.kind % 6]; }, free = function () { return X.started() && !X.won() && !X.busy; }, clear = function () { return X.teach >= 2 || X.help || X.won() || !!run; }, uh = H / r.L, from = 0, grab = 0, last = -1, pour = 0;
      X.play({ html: '<div style="width:100%;height:100%"></div>', w: 44, h: 40, x: 50, y: 66, z: 13, label: 'The pot', onTap: function (n) { sound('toot'); fx.boom(st, 'smoke', 50, 44, { n: 10 * n }); } });
      var touch = function () { run = null; X.wave += 1; X.say(X.askFor()); }, set = function (n) { touch(); if (n > d.n) { pour += 1; var me = pour; X.sk.after(420, function () { if (me === pour) { pour = 0; if (!X.won()) X.draw(); } }); } d.n = n; d.moved = n > 0; };
      for (var i = 0; i < r.L; i++) (function (i) { kit.push(K.hot(X, 'u' + i, 19, B - (i + 0.5) * uh, 14, uh - 1, 'One liter. Crack it', function () { touch(); if (d.c[i]) { sound('tick'); return; } d.c[i] = true; last = i; sound('chop'); fx.boom(st, 'spark', 19, B - (i + 0.5) * uh, { n: 18, colors: ['#ffffff', '#bfe9fb', '#79c6ea'] }); })); })(i);
      numKeys(X, [['m100', '− 100', -100], ['p100', '+ 100', 100], ['p500', '+ 500', 500]], r.all, function (n, v) { set(n); sound(v > 0 ? 'pop' : 'tick'); }).forEach(function (sp) { kit.push(sp); });
      K.touch(st, { x: 32, y: 40, w: 40, h: 54, z: 11, on: free, relative: true, dir: 'v', start: function (p) { from = d.n; grab = p[1]; }, value: function () { return d.n; }, at: function () { return clear() ? [70, Math.max(43, B - (r.cover + d.n) * k)] : [70, 66]; }, want: function (x, y) { return Math.max(0, Math.min(r.all, Math.round((from + (grab - y) / (clear() ? k : 0.02)) / 100) * 100)); }, set: function (v) { set(v); sound('tick'); X.draw(); st.changed(); } });
      var stir = function (then) { var me = run = { v: r.cover, q: 0 }, q = [[160, function () { sound('chop'); fx.boom(st, 'smoke', 50, 42, { n: 16 }); }]], j; for (j = 1; j <= 8; j++) (function (j) { q.push([110, function () { me.v = r.cover + d.n * j / 8; me.q = j; sound('tick'); }]); })(j); q.push([260, function () { me.end = true; if (me.v > r.all) { fx.boom(st, 'splash', 50, 44, { n: 46, size: 1.3, colors: ['#8a5230', '#a9683a', '#f3dcc0'] }); fx.shake(st, 1.2); sound('no'); } }]); film(X, q, then); };
      return {
        draw: function () {
          var s = '', on = X.started(), won = X.won(), busy = X.busy, open = clear(), i, all = d.c.every(Boolean), v = run ? run.v : r.cover + d.n, over = v > r.all, cop = P.grad([ '#8f4a26', '#f0a26a', '#d9783f', '#8f4a26'], 'flat'), choc = P.grad(['#9a5f38', '#6b3b1f']), fresh = P.grad(['#d9a878', '#b57a4a']);
          kit.forEach(function (sp) { if (!on) return; if (busy || won) sp.hide(); else sp.show(); }); s += cop.def + choc.def + fresh.def;
          // the fire under the pot
          s += P.glow(50, 97, 34, '#ffb347', 0.8) + D.path('M34 99l32 -3M34 96l32 3', 'none', 'stroke="#5d3219" stroke-width="2.400"') + [36, 43, 50, 57, 64].map(function (x, q) { return '<g class="k-glow" style="animation-duration:' + (0.7 + q * 0.13) + 's">' + D.path('M' + (x - 3) + ' 97q-1 -4 3 -' + (6 + q % 2 * 2) + ' 4 4 3 ' + (6 + q % 2 * 2) + 'z', q % 2 ? '#ffd23f' : '#ff7a3d') + '</g>'; }).join('');
          // the liters beside the pot
          for (i = 0; i < r.L; i++) { var y = B - (i + 1) * uh; s += '<g ' + (last === i && !fx.calm ? 'class="k-pop"' : !d.c[i] && X.teach >= 1 && !run ? 'class="k-glow" style="animation-duration:2.4s"' : '') + '>' + icicle(12.5, y + 0.4, 13, uh - 0.8, UNIT.m, d.c[i], i, true) + '</g>' + (d.c[i] ? K.txt(19, y + uh / 2 + 0.4, '1,000', 4, '#1d4a7a') + K.txt(19, y + uh / 2 + 4.6, 'mL', 3.6, '#1d4a7a') : K.txt(19, y + uh / 2 + 1.6, '1 L', 5, '#1d4a7a')); if (open) s += D.line(26, y, 31, y, '#ffffff', 0.5, 'stroke-dasharray="1.200 1"'); }
          // the pot: copper, cut open when we may look inside
          s += D.path('M31 52q-6 0 -6 6t6 6M69 52q6 0 6 6t-6 6', 'none', 'stroke="#8f4a26" stroke-width="2.400"') + D.rect(29.5, B - H - 1, 41, H + 3.4, cop.url, 5);
          if (open) { s += '<clipPath id="pt' + X.index + '"><rect x="32" y="' + (B - H) + '" width="36" height="' + H + '" rx="3"/></clipPath>' + D.rect(32, B - H, 36, H, '#4a2a1c', 3) + '<g clip-path="url(#pt' + X.index + ')">' + D.rect(32, B - r.cover * k, 36, r.cover * k, choc.url) + (v > r.cover ? D.rect(32, B - v * k, 36, (v - r.cover) * k, fresh.url) + D.oval(50, B - v * k, 18, 1, '#f3dcc0') : D.oval(50, B - r.cover * k, 18, 1, '#b57a4a')) + '</g>' + (r.L > 1 ? D.line(32, B - H / r.L, 36, B - H / r.L, '#fff3dc', 0.6) : ''); }
          else s += D.path('M36 ' + (B - H + 4) + 'v' + (H - 10), 'none', 'stroke="#ffd9b8" stroke-width="2.600" opacity=".55"');
          s += D.rect(27.5, B - H - 3, 45, 3.6, '#ffc89a', 1.6, 'stroke="#8f4a26" stroke-width=".5"') + tag(50, B - H - 6.4, 'holds ' + r.L + ' L', 23, 4.2, '#fffaf0');
          s += tag(50, Math.min(B - 5, open ? B - r.cover * k / 2 : B - 12), (r.a ? r.a + ' L ' : '') + r.b + ' mL', 28, 4.6, '#fffaf0') + K.txt(50, Math.min(B - 5, open ? B - r.cover * k / 2 : B - 12) - 5.2, 'in the pot', 3.2, open ? '#fff3dc' : '#4a2408');
          if (over) s += [0, 1, 2, 3, 4].map(function (q) { return D.path('M' + (31 + q * 9) + ' ' + (B - H - 2) + 'q-3 8 -1 ' + (14 + q * 7 % 11) + ' 3 4 5 0 1.400 -8 1 -' + (14 + q * 7 % 11) + 'z', '#f3dcc0', 'stroke="#c99b6b" stroke-width=".4"'); }).join('');
          // the milk can that pours
          s += '<g transform="rotate(-24 66 31)">' + D.pic('🫖', 66, 31, 13) + '</g>' + (pour ? D.path('M60.500 34q-3 2 -3 ' + (open ? Math.max(8, B - v * k - 34) : 10), 'none', 'stroke="#c98a5a" stroke-width="1.800"') : '');
          if (on) s += tag(85.4, 46, '+ ' + num(d.n) + ' mL', 26, 4.3, '#ffe9a8') + K.txt(85.4, 40.8, 'you pour', 3.3, '#4a2a14');
          var end = run && run.end; s += yeti(87, 98, 0.84, won && end ? 'happy' : end && over ? 'oh' : 'cold', { arms: won && end, over: end && over ? P.at(0, -28, 1, D.path('M-7 1q-1 -5 3 -5 1 -4 5 -3 5 0 5 4 3 1 1 4z', '#f3dcc0', 'stroke="#c99b6b" stroke-width=".4"')) : '' }) + D.pic('☕', 77, 93, 8);
          if (won && !busy) s += route(X); V.set(s);
        },
        point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || X.busy || run) return null; for (var i = 0; i < r.L; i++) if (!d.c[i]) return [22, B - (i + 0.4) * uh]; return d.n < r.ans ? [54, 74] : d.n > r.ans ? [18, 114] : null; },
        miss: function () { stir(function () { X.say(d.n > r.ans ? 'It boils over! Cocoa on everybody.' : 'There is still room. Yeti wants a full pot!'); X.later(4600, function () { run = null; X.say(X.askFor()); }); }); },
        win: function () { stir(function () { X.say('Full to the brim! Not a drop too many.'); sound('yes'); fx.boom(st, 'star', 87, 74, { n: 24 }); fx.boom(st, 'smoke', 50, 40, { n: 18 }); fx.punch(st, 50, 60, 1.06); if (X.index === X.total - 1 && !X.demo) fx.finale(X, W().concat('#ffffff')); }); }
      };
    }
  };

  // ------------------------------------------------------------------ string: explorers measure a trail with string. Every part of the story goes on, or back
  var ROPE = ['#2f7fd1', '#e8505b', '#2f9e64'], TX = 9, TU = 41;
  // the ends after each string if they are laid with these signs
  var ends = function (a, legs, ops) { var e = a; return legs.map(function (g, i) { e += (ops ? ops[i] : g.op) === '+' ? g.t : -g.t; return e; }); };
  var starts = function (a, legs, ops) { var e = a; return legs.map(function (g, i) { var on = (ops ? ops[i] : g.op) === '+', s = on ? e : e - g.t; e = on ? e + g.t : s; return s; }); };
  // which way does the child's string number i go? '+' on, '-' back, null not joined to anything
  var way = function (r, s, i, e) { var t = r.legs[i].t; return s === e ? '+' : s + t === e ? '-' : r.legs.length === 1 && s === 0 && r.legs[0].op === '-' ? '-' : null; };
  var laid = function (r, d) { var e = r.a, out = [], i, w; for (i = 0; i < r.legs.length; i++) { if (d.s[i] == null) break; w = way(r, d.s[i], i, e); out.push(w); if (!w) break; e += w === '+' ? r.legs[i].t : -r.legs[i].t; } out.end = e; return out; };
  var plate = function (x, y, a, b, k, c, more) { return '<g ' + (more || '') + '>' + D.rect(x - 1.05 * k, y - 1.35 * k, 2.1 * k, 2.7 * k, '#fffaf0', 1.1, 'stroke="' + (c || '#8a5a34') + '" stroke-width=".55"') + D.frac(x, y - k * 0.08, a, b, k, c || '#4a2a14') + '</g>'; };
  // a length of string: twisted, with a knot at each end and its size on a paper tag
  var cord = function (x, y, len, c, f, more) { var i, g = P.grad([P.light(c, 0.35), c, P.dark(c, 0.3)]), s = '<g ' + (more || '') + '>' + g.def + D.rect(x, y - 2.3, len, 4.6, g.url, 2.2, 'stroke="' + P.dark(c, 0.4) + '" stroke-width=".4"'); for (i = 2; i < len - 1; i += 2.1) s += D.line(x + i - 0.8, y + 1.7, x + i + 0.6, y - 1.7, P.dark(c, 0.3), 0.45, 'opacity=".7"'); return s + D.circ(x + 0.9, y, 1.7, P.dark(c, 0.15)) + D.circ(x + len - 0.9, y, 1.7, P.dark(c, 0.15)) + plate(x + len / 2, y, f[0], f[1], 3.3, P.dark(c, 0.45)) + '</g>'; };
  // the trail on the map winds, but it is measured along the way: at(t) is t miles from the tent
  var TRAIL = (function () { var p = [], i, n = 160, L = [0]; for (i = 0; i <= n; i++) { var u = i / n; p.push([11 + 78 * u + 3 * Math.sin(u * 12), 46.5 + (9.5 - 2 * u) * Math.sin(u * 10.4 + 0.9)]); if (i) L.push(L[i - 1] + Math.sqrt(Math.pow(p[i][0] - p[i - 1][0], 2) + Math.pow(p[i][1] - p[i - 1][1], 2))); } var cut = function (t) { var q = Math.max(0, Math.min(1, t / 2)) * L[n], j = 1; while (j < n && L[j] < q) j += 1; var f = (q - L[j - 1]) / (L[j] - L[j - 1] || 1); return { j: j, p: [p[j - 1][0] + (p[j][0] - p[j - 1][0]) * f, p[j - 1][1] + (p[j][1] - p[j - 1][1]) * f] }; }; return { at: function (t) { return cut(t).p; }, path: function (a, b) { var A = cut(Math.min(a, b)), B = cut(Math.max(a, b)), s = 'M' + A.p[0].toFixed(1) + ' ' + A.p[1].toFixed(1), j; for (j = A.j; j < B.j; j++) s += 'L' + p[j][0].toFixed(1) + ' ' + p[j][1].toFixed(1); return s + 'L' + B.p[0].toFixed(1) + ' ' + B.p[1].toFixed(1); } }; })();

  MODES.string = {
    read: function (o, nm) {
      var bad = function (t) { fail('expedition', nm + ' ' + t); }, l = o.walk || o.drink; if (!Array.isArray(l) || l.length < 2 || l.length > 3) bad('needs `walk` or `drink`: a first part [top, bottom] and 1 or 2 more ["+" or "-", top, bottom]');
      var den = o.den || l.reduce(function (m, q, i) { var b = q[i ? 2 : 1]; return m * b / gcd(m, b); }, 1), r = { drink: !!o.drink, den: den, f: l[0], a: l[0][0] * den / l[0][1] }; if (!int(den, 2, 12)) bad('needs a mile of 12 steps at most');
      r.legs = l.slice(1).map(function (q) { if (q[0] !== '+' && q[0] !== '-') bad('has a part without + or -'); return { op: q[0], f: [q[1], q[2]], t: q[1] * den / q[2] }; }); if (!int(r.a, 1, 2 * den) || r.legs.some(function (g) { return !int(g.t, 1, 2 * den); })) bad('has a part that does not fit on the steps of the ruler');
      var ops = r.legs.map(function (g) { return g.op; }).join(''); r.trapOps = o.trap || (r.legs.length === 1 ? (ops === '+' ? '-' : '+') : ops === '++' ? '--' : '++'); if (r.trapOps === ops || r.trapOps.length !== ops.length) bad('needs a `trap` like "++" that is not the answer');
      [null, r.trapOps].forEach(function (w) { ends(r.a, r.legs, w).forEach(function (e) { if (e < 1 || e > 2 * den) bad('walks off the ruler'); }); }); r.go = starts(r.a, r.legs); r.slip = starts(r.a, r.legs, r.trapOps); r.ans = ends(r.a, r.legs)[r.legs.length - 1]; return r;
    },
    data: function (G) { return { s: G.r.legs.map(function () { return null; }) }; },
    say: function (G) { return G.r.legs.length > 1 ? 'Lay both strings, one after the other. On, or back?' : 'Lay the red string on the ruler. On, or back?'; },
    ask: function (G) { return G.r.drink ? 'How much is left?' : 'How far from the tent?'; },
    action: function (G) { return G.r.drink ? 'Drink up!' : 'Walk it!'; },
    win: function (G) { var r = G.r, g = gcd(r.ans, r.den), w = Math.floor(r.ans / r.den), t = F(r.a, r.den); r.legs.forEach(function (q) { t += (q.op === '+' ? ' + ' : ' − ') + F(q.t, r.den); }); return t + ' = ' + F(r.ans, r.den) + (r.ans > r.den && r.ans % r.den ? '. That is ' + w + ' ' + F(r.ans - w * r.den, r.den) + '.' : g > 1 && r.ans < r.den ? '. That is ' + F(r.ans / g, r.den / g) + '.' : '.'); },
    why: function (G) { var r = G.r, i = 0; while (r.trapOps[i] === r.legs[i].op) i += 1; return r.legs[i].op === '+' ? 'This part goes on. Start it at the end of the string before.' : (r.drink ? 'Drinking makes it less.' : 'That part goes back.') + ' Lay the string back over the one before.'; },
    lesson: function (G) {
      var r = G.r, u = r.drink ? ' L' : ' mile', next = function (i) { var g = r.legs[i]; return !g ? '' : g.op === '+' ? ' Then it goes on.' : r.drink ? ' Drinking takes some away.' : ' Then it goes back.'; };
      return ['The blue string is the first ' + F(r.f[0], r.f[1]) + u + '.' + next(0)].concat(r.legs.map(function (g, i) { return { at: i + 1, say: (g.op === '+' ? 'So start where the last one ends.' : 'So lay it back over the last one.') + (i < r.legs.length - 1 ? next(i + 1) : ' Count from 0: ' + F(r.ans, r.den) + u + '.') }; }));
    },
    how: function (G) { return ['The blue string is the first part. What comes next?', { at: 1, say: G.r.legs[0].op === '+' ? 'It goes on, so it starts where blue ends.' : 'It goes back, so it lies over the blue one.' }]; },
    steps: function (G, slip) { var r = G.r, s = slip ? r.slip : r.go; return r.legs.map(function (g, i) { return { drag: 's' + (i + 1), to: 'board', at: [(TX + (s[i] + g.t / 2) * TU / r.den - 2) / 96, 0.4] }; }); },
    check: function (r, d) { var w = laid(r, d); return w.length === r.legs.length && r.legs.every(function (g, i) { return w[i] === g.op; }); },
    trap: function (r, d) { return d.s.join() === r.slip.join(); },
    ready: function (r, d) { return d.s.every(function (v) { return v != null; }); },
    scene: function (X) {
      var r = X.r, st = X.stage, d = X.d, n = r.legs.length, V = K.view(X, 0, 26, 100, 98, 3, true), tk = TU / r.den, rowY = function (i) { return n > 1 ? [84.6, 75.8, 67][i] : [84, 73.6][i]; }, run = null, rolls = 0, sps = [], hiker = actor(X, 11, 11, 8), cap = 2 * r.den, free = function () { return X.started() && !X.won() && !X.busy; }, home = function (i) { return n > 1 ? [33, 68][i] : 50; };
      X.play({ html: '<div style="width:100%;height:100%"></div>', w: 84, h: 34, x: 50, y: 58, z: 13, label: 'The rolled up map', hand: [56, 66], onTap: function (k) { rolls = k; sound(k < 3 ? 'tick' : 'yes'); fx.boom(st, 'dust', 50, 60, { n: 14 * k }); } });
      var touch = function () { run = null; X.wave += 1; X.say(X.askFor()); };
      var board = st.zone({ id: 'board', x: 2, y: 62, w: 96, h: 37, look: 'ghost', showLabel: false, label: 'The ruler', layout: 'free', accepts: 'string', onDrop: function (sp) {
        var i = sp.value, g = r.legs[i], raw, s, e = r.a, j, w, near; if (!free()) { sp.home(); return; } touch();
        for (j = 0; j < i; j++) { if (d.s[j] == null) continue; w = way(r, d.s[j], j, e); if (w) e += w === '+' ? r.legs[j].t : -r.legs[j].t; }
        raw = (sp.x - (sp.off || 0) - g.t * tk / 2 - TX) / tk; s = Math.round(raw); [e, e - g.t, 0].forEach(function (v) { if (v >= 0 && near == null && Math.abs(raw - v) < Math.max(0.75, 2.6 / tk)) near = v; }); if (near != null) s = near; d.s[i] = Math.max(0, Math.min(cap - g.t, s)); d.moved = true; sp.off = 0;
        sound(way(r, d.s[i], i, e) ? 'ding' : 'tick'); var x = TX + (d.s[i] + g.t / 2) * tk; sp.moveTo(x, rowY(i + 1)); if (way(r, d.s[i], i, e)) fx.boom(st, 'spark', TX + e * tk, rowY(i + 1), { n: 12, colors: ['#ffffff', ROPE[i + 1]] }); X.draw();
      } }); board.el.style.boxShadow = 'none';
      r.legs.forEach(function (g, i) {
        var len = g.t * tk, w = Math.max(10, len), sp = X.g(st.sprite({ id: 's' + (i + 1), html: '<svg viewBox="' + (len - w) / 2 + ' -5 ' + w + ' 10" style="width:100%;height:100%;overflow:visible">' + cord(0, 0, len, ROPE[i + 1], g.f) + '</svg>', w: w, h: 10, x: home(i), y: 110, z: 14, drag: true, kind: 'string', value: i, label: 'A string of ' + g.f[0] + '/' + g.f[1] }));
        // a long string may be held anywhere: remember where
        sp.el.addEventListener('pointerdown', function (e) { sp.off = st.toUnits(e.clientX, e.clientY).x - sp.x; }); sps.push(sp);
      });
      st.on('change', function () { var ch = false; sps.forEach(function (sp, i) { if (!sp.zoneRef && d.s[i] != null && !X.won()) { d.s[i] = null; ch = true; } }); if (ch) { run = null; X.draw(); } });
      var put = function (t, ms) { var p = TRAIL.at(t / r.den); hiker.go(p[0], p[1] - 4.6, ms); };
      var go = function (then) {
        var ws = laid(r, d), me = run = { p: 0, legs: [], got: 0 }, q = [], e = 0, move = function (from, to, c, i) { var k, m = Math.abs(to - from), dir = to > from ? 1 : -1, beat = m > 7 ? 95 : 130; q.push([240, function () { me.legs.push([from, from, c, i]); sound(dir > 0 ? 'toot' : 'no'); }]); for (k = 1; k <= m; k++) (function (k) { q.push([beat, function () { me.p = from + dir * k; me.legs[me.legs.length - 1][1] = me.p; put(me.p, beat); if (k % 2) sound('tick'); }]); })(k); };
        if (r.drink) { me.p = r.a; } else move(0, r.a, ROPE[0], 0); e = r.a; ws.forEach(function (w, i) { if (!w) return; var to = e + (w === '+' ? r.legs[i].t : -r.legs[i].t); move(e, to, ROPE[i + 1], i + 1); e = to; });
        q.push([260, function () { me.end = true; me.hole = ws[ws.length - 1] === null; if (r.drink && me.p > r.den) { fx.boom(st, 'splash', 50, 32, { n: 44, size: 1.2, colors: ['#8a5230', '#c98a5a', '#f3dcc0'] }); fx.shake(st, 1); } }]); film(X, q, then);
      };
      return {
        draw: function () {
          var s = '', on = X.started(), won = X.won(), busy = X.busy, i, x, show = X.teach >= 2 || X.help || won, pap = P.grad(['#fbeccb', '#f1d9a6', '#e3c283']), roll = on ? 1 : [0.12, 0.42, 0.74, 1][rolls], who = X.pick(), w = laid(r, d);
          sps.forEach(function (sp, q) { if (on && (busy || won)) sp.el.style.pointerEvents = 'none'; else sp.el.style.pointerEvents = 'auto'; });
          // the tray is empty once every string lies on the ruler, so the big button takes its place
          var full0 = on && d.s.every(function (v) { return v != null; }); X.go(!X.demo && (full0 || on && won) ? [50, 110.5, 66, 12.5] : null, MODES.string.action(X.G));
          // the map. In the warm-up it is still rolled up
          var L = 50 - 47 * roll, R = 50 + 47 * roll, y0 = 26.5, y1 = on ? 60.5 : 74, dy = on ? 0 : 8; s += pap.def + '<clipPath id="mp' + X.index + '"><rect x="' + L + '" y="20" width="' + (R - L) + '" height="80"/></clipPath>' + D.rect(L, y0 + 1.6 + dy, R - L, y1 - y0 - dy, 'rgba(40,15,5,.35)', 1) + '<g clip-path="url(#mp' + X.index + ')">' + D.path('M3 ' + (y0 + dy) + 'q8 1.200 16 0t16 .4 15 -.4 16 .6 15 -.6 16 .2V' + y1 + 'q-8 -1.200 -16 0t-16 -.4 -15 .4 -16 -.6 -15 .6 -16 -.2z', pap.url) + '<g transform="translate(0 ' + dy + ')">' + D.path('M26 27v33M50 27v33M74 27v33', 'none', 'stroke="#c9a566" stroke-width=".5" opacity=".7"');
          // ink drawings: hills, trees, a lake, a compass
          var ink = 'stroke="#a9793f" stroke-width=".6" fill="none" stroke-linecap="round" stroke-linejoin="round"'; s += '<path d="M31 56l5 -7 3 4 3 -6 6 9M33.500 52.500l2 .8M42 48l1.800 1.600M66 36l4 -6 3 3.600 2 -3 4 5.400" ' + ink + '/>' + D.oval(68, 55.5, 7, 2.6, '#a9d4e6', 'stroke="#6fa9c4" stroke-width=".5"') + D.path('M64 55.200q2 -1 4 0t4 0', 'none', 'stroke="#ffffff" stroke-width=".5"') + [[16, 57.5], [20, 58.5], [54, 35], [58, 34], [92, 57], [86, 58.5]].map(function (q) { return P.pine(q[0], q[1], 0.36, '#7fa86a'); }).join('') + P.at(9.5, 33, 1, D.circ(0, 0, 3.6, 'none', 'stroke="#a9793f" stroke-width=".5"') + D.poly([[0, -3.2], [0.8, 0], [0, 3.2], [-0.8, 0]], '#e8505b') + K.txt(0, -4.2, 'N', 2.2, '#a9793f'));
          // the trail and its milestones
          if (!r.drink || !on) { s += D.path(TRAIL.path(0, 2), 'none', 'stroke="#fff6e0" stroke-width="3"') + D.path(TRAIL.path(0, 2), 'none', 'stroke="#a9793f" stroke-width=".9" stroke-dasharray=".2 1.900"'); [1, 2].forEach(function (m) { var q = TRAIL.at(m); s += D.circ(q[0], q[1], 1.5, '#fffaf0', 'stroke="#a9793f" stroke-width=".6"') + D.text(q[0] + (m > 1 ? -1 : 6.4), q[1] + (m > 1 ? 6.2 : -1.6), m + (m > 1 ? ' miles' : ' mile'), 3.1, '#7a4a1c', 'middle', '#fbeccb'); }); var t0 = TRAIL.at(0); s += D.pic('⛺', t0[0] - 1, t0[1] - 3, 9); }
          if (run) run.legs.forEach(function (g) { if (r.drink) return; var back = g[1] < g[0]; if (g[0] !== g[1]) s += '<g transform="translate(0 ' + (back ? 1.7 : 0) + ')">' + D.path(TRAIL.path(g[0] / r.den, g[1] / r.den), 'none', 'stroke="' + g[2] + '" stroke-width="' + (back ? 1.1 : 1.7) + '" ' + (back ? 'stroke-dasharray="2 1.600"' : 'opacity=".9"')) + '</g>'; });
          s += '</g></g>'; if (roll < 1) [L, R].forEach(function (q) { var g = P.grad(['#c9a566', '#fbeccb', '#b98f4e'], 'flat'); s += g.def + D.rect(q - 3.4, y0 + dy - 1.4, 6.8, y1 - y0 - dy + 2.8, g.url, 3) + D.rect(q - 1.4, y0 + dy - 3.4, 2.8, y1 - y0 - dy + 6.8, '#8a5a34', 1.4); });
          if (!on) { s += D.pic(X.step() ? who : '🧵', 50, y1 + 10, 13, rolls ? 'class="k-bob"' : ''); hiker.sp.moveTo(-30, 50, { jump: true }); V.set(s); return; }
          // the ruler board
          var wood = P.grad(['#d9a066', '#b57a4a']), tape = P.grad(['#ffe08a', '#f7bd3c']); s += wood.def + tape.def + D.rect(2, 62.4, 96, 37, '#7d4726', 2.4) + D.rect(2, 61.6, 96, 36.6, wood.url, 2.4) + D.path('M5 68h40M52 71h42M6 79h60M30 87h62', 'none', 'stroke="#a9683a" stroke-width=".4" opacity=".6"') + D.rect(TX - 4, 89.2, TU * 2 + 8, 8.6, tape.url, 1.2, 'stroke="#a8741c" stroke-width=".5"');
          for (i = 0; i <= cap; i++) { x = TX + i * tk; s += D.line(x, 89.4, x, i % r.den ? 91.6 : 93, '#5d3219', i % r.den ? 0.4 : 0.8); } [0, 1, 2].forEach(function (m) { s += K.txt(TX + m * TU, 96.8, m, 4, '#5d3219'); }); s += K.txt(TX + TU / 2, 96.4, '1 ' + (r.drink ? 'liter' : 'mile') + ' = ' + r.den + ' steps', 3, '#7a4a1c');
          // what lies around on the table
          s += P.at(8, 114, 1, D.circ(0, 0, 5.6, '#c98a52', 'stroke="#5d3219" stroke-width=".6"') + D.circ(0, 0, 4.5, '#fffaf0') + '<g class="k-shake" style="animation-iteration-count:infinite;animation-duration:3s">' + D.poly([[0, -3.6], [1, 0], [-1, 0]], '#e8505b') + D.poly([[0, 3.6], [1, 0], [-1, 0]], '#7f9cc4') + '</g>') + D.pic('☕', 92, 113, 10) + (won || full0 ? '' : D.path('M17 104.500h66q2 0 2 2v9q0 2 -2 2H17q-2 0 -2 -2v-9q0 -2 2 -2z', 'rgba(60,25,8,.22)', 'stroke="#c98a52" stroke-width=".5" stroke-dasharray="1.600 1.200"'));
          // where each string joins, and the ghost of the right place while we are still learning
          var e = r.a; s += D.line(TX, 66, TX, 89, '#fffaf0', 0.35, 'stroke-dasharray="1 1"'); for (i = 0; i < n; i++) { s += D.line(TX + e * tk, rowY(i + 1) - 4, TX + e * tk, 89.2, '#fffaf0', 0.5, 'stroke-dasharray="1.200 1"'); if (w[i]) e += w[i] === '+' ? r.legs[i].t : -r.legs[i].t; else break; } if (w.length === n && w[n - 1]) s += D.line(TX + e * tk, rowY(n) - 3, TX + e * tk, 89.2, '#fffaf0', 0.5, 'stroke-dasharray="1.200 1"');
          s += cord(TX, rowY(0), r.a * tk, ROPE[0], r.f); if (X.teach >= 2 && !run && !won) for (i = 0; i < n; i++) if (d.s[i] == null) { s += D.rect(TX + r.go[i] * tk, rowY(i + 1) - 2.6, r.legs[i].t * tk, 5.2, 'rgba(255,255,255,.25)', 2.4, 'stroke="#ffffff" stroke-width=".6" stroke-dasharray="1.600 1.200" class="k-glow"'); break; }
          // how far it is now: from 0 to the flag
          var full = w.length === n && w[n - 1], end = run && run.end; if (full && (end || show)) { s += D.rect(TX, 88, e * tk, 1.8, end || won ? (won ? '#2f9e64' : '#e8505b') : '#fffaf0', 0.9); }
          if (full) s += D.poly([[TX + e * tk - 2, 86.6], [TX + e * tk + 2, 86.6], [TX + e * tk, 90.4]], '#e8505b', 'stroke="#ffffff" stroke-width=".5"');
          // the flask, when the story is about cocoa
          if (r.drink) {
            var lv = (run ? run.p : r.a) / r.den, H1 = 21, by = 58.5, hh = Math.min(1.12, lv) * H1, choc = P.grad(['#b57a4a', '#7a4424']); s += choc.def + D.oval(50, 59, 12, 1.2, 'rgba(60,30,10,.3)') + '<clipPath id="fl' + X.index + '"><path d="M40 40q0 -3.400 4 -4.600v-5h12v5q4 1.200 4 4.600V' + (by - 2) + 'q0 2 -2 2H42q-2 0 -2 -2z"/></clipPath>' + D.path('M40 40q0 -3.400 4 -4.600v-5h12v5q4 1.200 4 4.600V' + (by - 2) + 'q0 2 -2 2H42q-2 0 -2 -2z', 'rgba(255,255,255,.6)', 'stroke="#6fa9c4" stroke-width=".8"') + '<g clip-path="url(#fl' + X.index + ')">' + D.rect(40, by - hh, 20, hh, choc.url) + D.rect(40, by - hh, 20, 1, '#f3dcc0') + '</g>';
            for (i = 0; i <= r.den; i++) s += D.line(40, by - i * H1 / r.den, i % r.den ? 42 : 44, by - i * H1 / r.den, '#3f6f8a', 0.45); s += K.txt(36.5, by - H1 + 1.2, '1 L', 3.4, '#3f6f8a') + D.rect(43.2, 28, 13.6, 2.8, '#e8505b', 1); if (lv > 1) s += [42, 48, 55].map(function (q, j) { return D.path('M' + q + ' 30q-2.600 8 0 ' + (14 + j * 4) + ' 2.600 1 3.200 -2 .4 -8 -1 -12z', '#a9683a'); }).join('') + D.oval(50, 60, 26, 2.2, '#a9683a');
            s += D.path('M55 44L62 33l8 6', 'none', 'stroke="#e8505b" stroke-width="1.100"') + D.pic(who, 77, 46, 17, run && !run.end ? 'class="k-shake" style="animation-iteration-count:infinite"' : '') + (lv > 1 && end ? D.pic('❗', 89, 36, 7) : '');
          }
          // the end of the trail: a warm spring if the string was right
          if (!r.drink) {
            var hp = TRAIL.at((run ? run.p : 0) / r.den); if (won && end) s += '<g ' + (fx.calm ? '' : 'class="k-pop"') + '>' + D.oval(hp[0], hp[1] + 1.4, 12, 4, '#7fd0ea', 'stroke="#ffffff" stroke-width=".9"') + '<clipPath id="sp' + X.index + '"><rect x="0" y="0" width="100" height="' + (hp[1] + 1.2) + '"/></clipPath><g clip-path="url(#sp' + X.index + ')">' + yeti(hp[0] + 5.6, hp[1] + 5, 0.46, 'happy', { arms: true, over: STYLE[X.index % 5].over }) + '</g></g>';
            if (end && !won) s += D.text(hp[0] + 6, hp[1] - 7, '?', 7, '#e8505b', 'middle', '#fffaf0'); if (end) { var px = hp[0] > 70 ? hp[0] - 18 : hp[0] + 18; if (full || won) s += plate(px, Math.max(32, Math.min(54, hp[1] - 3)), run.p, r.den, 4.2, won ? '#1c6b43' : '#a82a35'); }
            if (won && end) hiker.go(hp[0] - 5.4, hp[1] - 2.4, 260); hiker.face(D.pic(who, 5.5, 5.5, 9.6, run && !run.end ? '' : 'class="k-bob"')); if (!run) put(0, 0);
          } else { hiker.sp.moveTo(-30, 50, { jump: true }); if (end) s += plate(27, 44, run.p, r.den, 4.6, won ? '#1c6b43' : '#a82a35'); }
          V.set(s);
        },
        point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || X.busy || run) return null; for (var i = 0; i < n; i++) if (d.s[i] == null) return [home(i) + 3, 115]; return null; },
        miss: function () { go(function () { var w = laid(r, d), i = w.length - 1; X.say(!w[i] ? 'Uh oh, that string hangs loose! Join it to the end before.' : r.drink ? 'More cocoa than before? It runs all over the map!' : run.p < r.ans ? 'Huh? Almost back at the tent!' : 'Oops, much too far! Did every part go on?'); X.later(5200, function () { run = null; X.say(X.askFor()); }); }); },
        win: function () { go(function () { X.say(r.drink ? 'Slurp! Just the right bit is left.' : ['Splash! A warm spring, and Yeti is in it.', 'Right to the spot!', 'The string never lies. What a bath!', 'Hat found, spring found!', 'The last spring! The map is finished.'][X.index % 5]); sound('yes'); var p = r.drink ? [77, 44] : TRAIL.at(r.ans / r.den); fx.boom(st, 'star', p[0], p[1] - 4, { n: 24 }); fx.boom(st, r.drink ? 'bubble' : 'splash', p[0], p[1], { n: 22 }); fx.punch(st, p[0], p[1], 1.06); if (X.index === X.total - 1 && !X.demo) fx.finale(X, ROPE.concat('#ffffff')); }); }
      };
    }
  };

  S.shell.add('expedition', function (spec) {
    PLACE = { ice: 'ice', tent: 'tent' }[spec.place] || 'peak';
    var kind = function (o) { return o.camps ? 'camps' : o.wide ? 'ladder' : o.pot ? 'pot' : o.walk || o.drink ? 'string' : null; }, first = kind(spec.rounds && spec.rounds[0] || {}) || 'camps', m = function (G) { return MODES[G.r.kind]; }, cfg = {
      picks: CHARMS, pickKey: 'charms', host: '🐂', hostLabel: 'Nana Yak', emoji: '🏔️', last: 'Last trip. You can do it!', askSize: first === 'string' ? 3.9 : 4.2, cheerAt: [50, 34], action: function (G) { return m(G).action(G); }, check: function (r, d) { return MODES[r.kind].check(r, d); }, trap: function (r, d) { return MODES[r.kind].trap(r, d); }, ready: function (r, d) { return MODES[r.kind].ready(r, d); }, scene: function (X) { return MODES[X.r.kind].scene(X); },
      read: function (o, nm) { var k = kind(o); if (!k || !MODES[k]) fail('expedition', nm + ' needs `camps`, `wide`, `pot`, `walk` or `drink`'); var r = MODES[k].read(o, nm); r.kind = k; return r; }
    };
    ['data', 'say', 'ask', 'win', 'why', 'steps', 'lesson', 'how'].forEach(function (k) { cfg[k] = function (G, slip) { return MODES[G.r.kind][k](G, slip); }; });
    var F0 = { camps: { pickLabel: 'Knit with this charm', lines: ['Pick a charm for the wool!', 'Who hides up there? Tap 3 times!'], intro: 'Pick a charm for the wool. Then see who hides up there!', done: 'Every yeti is warm!', finale: 7000 },
      ladder: { pickLabel: 'Take this charm along', lines: ['Pick a lucky charm for the trip!', 'Tap the big icicle 3 times!'], intro: 'Pick a lucky charm. Then tap the big icicle!', done: 'The whole expedition is over the ice!', finale: 5000 },
      string: { pickLabel: 'This one comes along', lines: ['Who goes on the trip?', 'Unroll the map! Tap it 3 times!'], intro: 'Pick who goes on the trip. Then unroll the map!', done: 'You know every trail by heart!', finale: 6500 } }[first] || {}; Object.keys(F0).forEach(function (k) { cfg[k] = F0[k]; });
    return K.build('expedition', spec, cfg);
  });
})();
