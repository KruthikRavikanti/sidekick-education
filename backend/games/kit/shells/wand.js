/* Sidekick game shell: wand. Wand Shop, for adding and subtracting decimals. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   First day at magic school, and Mr. Bramble's shop takes three kinds of coin: a gold 1, a silver 0.1 and a copper 0.01. Every kind has its own
   lane on the counter, so the three lanes ARE the ones, tenths and hundredths of a number. The child pulls a string of coins out of a bowl: the
   further the finger goes, the more coins come along. Ten in a lane spin together and become one bigger coin in the next lane.
     buy: [1.4, 0.75]            two things: pay for both in the same lanes (2.15)
     buy: [2.35], paid: 5        the shop was handed 5: count up from 2.35 until the counter says 5.00. What was added is the change (2.65)
     trap: 0.89                  the amount the known slip pays
   A paid wand works: it turns Mr. Bramble's beard into something silly, and the beard stays that way. Too little money makes a tiny beard, too
   much a giant one. Help fades: at first the digits on the price tags wear the color of their coin, and the price lies on the counter as coins
   while the change is counted up. Later the tags are plain, and the price coins only come down when the child says the change is ready.
   Round keys: buy (1 or 2 prices up to 9.99), paid, trap, teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), cores (six emoji: what is inside the wand), rounds (3 to 6).
   Keep every digit of the answer and of the trap at 9 or less: each one is one pull. */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#3b2140', PER = 3.4, SLACK = 2.4;
  var THINGS = [['📖', 'book'], ['🎩', 'hat'], ['🧣', 'scarf'], ['🦉', 'owl'], ['🗝', 'key'], ['🔔', 'bell'], ['🕰', 'clock'], ['🧺', 'basket']];
  var VAL = [100, 10, 1], COIN = [['#fff6c4', '#ffcb2e', '#b97a08'], ['#ffffff', '#ccd6e6', '#75829a'], ['#ffd3ae', '#dd8346', '#8a4318']], WORD = ['gold', 'silver', 'copper'], ID = ['one', 'dime', 'cent'], RX = [5.4, 4.9, 4.4], LX = [17, 47, 77];
  var cents = function (v) { return Math.round(v * 100); }, show = function (c) { return (c / 100).toFixed(2); }, dig = function (c) { return [Math.floor(c / 100), Math.floor(c / 10) % 10, c % 10]; };

  /* ------------------------------------------------ the painted things */
  var defs = function () { return '<defs>' + COIN.map(function (c, i) { return '<radialGradient id="wsc' + i + '" cx=".38" cy=".26" r=".9"><stop offset="0" stop-color="' + c[0] + '"/><stop offset=".55" stop-color="' + c[1] + '"/><stop offset="1" stop-color="' + P.mix(c[1], c[2], 0.55) + '"/></radialGradient>'; }).join('') + '</defs>'; };
  // a coin lying on the counter, seen from the front and a little from above
  var coin = function (x, y, p, s, more) { s = s || 1; var rx = RX[p] * s, ry = rx * 0.6, h = 1.25 * s; return '<g ' + (more || '') + '>' + D.oval(x, y + h + 0.5 * s, rx * 1.03, ry, 'rgba(30,12,8,.28)') + D.oval(x, y + h, rx, ry, COIN[p][2]) + D.oval(x, y, rx, ry, 'url(#wsc' + p + ')') + D.oval(x, y, rx * 0.74, ry * 0.72, 'none', 'stroke="' + COIN[p][2] + '" stroke-width="' + 0.36 * s + '" opacity=".6"') + (p === 0 ? D.path('M' + x + ' ' + (y - ry * 0.52) + 'l' + rx * 0.14 + ' ' + ry * 0.32 + 'h' + rx * 0.36 + 'l' + -rx * 0.28 + ' ' + ry * 0.24 + ' ' + rx * 0.1 + ' ' + ry * 0.36 + ' ' + -rx * 0.32 + ' ' + -ry * 0.22 + ' ' + -rx * 0.32 + ' ' + ry * 0.22 + ' ' + rx * 0.1 + ' ' + -ry * 0.36 + ' ' + -rx * 0.28 + ' ' + -ry * 0.24 + 'h' + rx * 0.36 + 'z', COIN[p][2], 'opacity=".6"') : p === 1 ? D.path('M' + (x + rx * 0.2) + ' ' + (y - ry * 0.45) + 'a' + rx * 0.4 + ' ' + ry * 0.46 + ' 0 1 0 ' + rx * 0.1 + ' ' + ry * 0.8 + 'a' + rx * 0.34 + ' ' + ry * 0.4 + ' 0 0 1 ' + -rx * 0.1 + ' ' + -ry * 0.8 + 'z', COIN[p][2], 'opacity=".55"') : D.path('M' + (x - rx * 0.36) + ' ' + (y + ry * 0.3) + 'q0 ' + -ry * 0.8 + ' ' + rx * 0.72 + ' ' + -ry * 0.7 + 'q0 ' + ry * 0.8 + ' ' + -rx * 0.72 + ' ' + ry * 0.7 + 'z', COIN[p][2], 'opacity=".55"')) + D.path('M' + (x - rx * 0.72) + ' ' + (y - ry * 0.28) + 'q' + rx * 0.24 + ' ' + -ry * 0.5 + ' ' + rx * 0.7 + ' ' + -ry * 0.52, 'none', 'stroke="#ffffff" stroke-width="' + 0.5 * s + '" opacity=".85"') + '</g>'; };
  var squig = function (x, y, n, w, h) { var s = 'M' + x + ' ' + y, i; for (i = 0; i < n; i++) s += 'q' + (i % 2 ? -w : w) + ' ' + h / 2 + ' 0 ' + h; return s; };
  // every beard hangs from the ears at (-8, 1) and (8, 1) down to about y 23. Mr. Bramble is very proud of it
  var SHAPE = 'M-8.6 -1q-5.200 5 -5 11.500 -1.600 5.500 2.800 8 .6 3.600 4.600 3.200 2.600 2.900 6.200 .9 3.600 2 6.200 -.9 4 .4 4.600 -3.200 4.400 -2.500 2.800 -8 .2 -6.500 -5 -11.500 -1.800 4.600 -8.600 4.600t-8.600 -4.600z';
  var BEARD = {
    plain: function () { var g = P.grad(['#ffffff', '#efe6f4', '#cbbadb']); return g.def + D.path(SHAPE, g.url, 'stroke="#b39fc7" stroke-width=".5"') + D.path('M-9 8q-1 7 2 11M-4.500 10q-1.500 7 .5 12M0 11q1 6 -.5 12M4.500 10q1.500 7 -.5 12M9 8q1 7 -2 11', 'none', 'stroke="#c3b0d6" stroke-width=".7"'); },
    noodles: function () { var s = D.path(SHAPE, '#e8a93a'), i; for (i = 0; i < 13; i++) { var x = -11.500 + i * 1.900, y = 3 + Math.abs(i - 6) * -0.300 + (i % 2) * 1.200, n = 4 + (i % 3); s += D.path(squig(x, y, n, 2.200, 4), 'none', 'stroke="#c47f1c" stroke-width="2"') + D.path(squig(x, y, n, 2.200, 4), 'none', 'stroke="' + (i % 2 ? '#ffe08a' : '#ffd05e') + '" stroke-width="1.350"'); } s += D.path('M-7 6q7 5 14 0 -1 6 -3.500 5.500 -1 4 -3.500 2 -3 2.500 -3.800 -2 -3 .5 -3.200 -5.500z', '#d8402c'); [[-5, 12, 2.700], [4.500, 14, 3], [-0.500, 18.500, 2.500]].forEach(function (q) { s += D.circ(q[0], q[1], q[2], '#7a3b1e') + D.circ(q[0] - 0.800, q[1] - 0.900, q[2] * 0.400, '#a85a32'); }); return s + D.pic('🌿', 7, 7.500, 5); },
    octopus: function () { var s = '', c = ['#8f4fd6', '#b06bee']; [[-9, -1], [9, 1], [-5.500, -1], [5.500, 1], [-1.800, -1], [1.800, 1]].forEach(function (q, i) { var x = q[0], k = q[1], L = 13 + (i % 3) * 2.500, d = 'M' + x + ' 3C' + (x + k * 4) + ' ' + L * 0.500 + ' ' + (x - k * 4) + ' ' + L * 0.900 + ' ' + (x + k * 2) + ' ' + L * 1.250 + 'q' + k * 4 + ' 2.500 ' + k * 4.500 + ' -2t' + -k * 3 + ' -1.200'; s += '<g class="k-bob" style="animation-delay:-' + i * 0.310 + 's">' + D.path(d, 'none', 'stroke="#5b2a96" stroke-width="5.200"') + D.path(d, 'none', 'stroke="' + c[i % 2] + '" stroke-width="4.200"') + [0.350, 0.600, 0.850].map(function (t) { return D.circ(x + k * (1.600 - Math.abs(t - 0.600) * 5), 3 + L * t, 0.750, '#ffd3f2'); }).join('') + '</g>'; }); return D.path('M-9.500 -1q-3 5 -1 8h21q2 -3 -1 -8 -3 4 -9.500 4t-9.500 -4z', '#8f4fd6') + s; },
    flowers: function () { var g = P.grad(['#8fd36b', '#3f9a4e', '#24683c']), s = g.def + D.path(SHAPE, g.url, 'stroke="#1f5a34" stroke-width=".5"'), F = [[-9, 7, 0], [9, 7.500, 1], [-4, 11, 2], [4, 10, 3], [-9, 14.500, 4], [9.500, 14.500, 0], [0, 16, 1], [-4.500, 19, 3], [5, 19, 2]]; F.forEach(function (q) { var c = ['#ff7aa8', '#ffd23f', '#ffffff', '#ff8f4a', '#b69bff'][q[2]], i; for (i = 0; i < 6; i++) s += D.circ(q[0] + Math.cos(i * 1.047) * 1.700, q[1] + Math.sin(i * 1.047) * 1.700, 1.300, c); s += D.circ(q[0], q[1], 1.200, q[2] === 1 ? '#e8590c' : '#ffcf3a'); }); return s + D.pic('🐝', 14.500, 5, 6, 'class="k-bob"') + D.pic('🐝', -14.500, 12, 5, 'class="k-bob" style="animation-delay:-.4s"'); },
    nest: function () { var s = D.path(SHAPE, '#8a5a2c'), i, r = 5; for (i = 0; i < 34; i++) { r = (r * 73 + 41) % 101; var x = -11 + r / 101 * 22, y = 5 + ((i * 37) % 17); s += D.line(x, y, x + 5 - (r % 10), y + 1.800 - (i % 3), ['#c98f4f', '#5f3a18', '#e0b375'][i % 3], 0.800); } [[-7, 8.500, 7.500], [7, 9, 7.500], [0, 14.500, 9]].forEach(function (q, i) { s += D.oval(q[0], q[1] + 2.600, q[2] * 0.560, 1.800, '#4a2a10') + D.pic('🐥', q[0], q[1], q[2], 'class="k-bob" style="animation-delay:-' + i * 0.370 + 's"'); }); return s; },
    rainbow: function () { var s = '', i; for (i = 0; i < 6; i++) s += '<g transform="translate(0 ' + i * 0.300 + ') scale(' + (1 - i * 0.150) + ' ' + (1 - i * 0.130) + ')">' + D.path(SHAPE, ['#ff5d5d', '#ff9f43', '#ffd93f', '#5cc96b', '#4aa8ee', '#9a6bea'][i]) + '</g>'; return s + P.cloud(-9, 21, 0.800) + P.cloud(9, 21, 0.800); }
  };
  var ORDER = ['noodles', 'octopus', 'flowers', 'nest', 'rainbow'], SPELL = { noodles: 'Swish! A spaghetti beard!', octopus: 'Wibble wobble! An octopus beard!', flowers: 'Achoo! A flower beard!', nest: 'Cheep cheep! Somebody moved in!', rainbow: 'Ooooh! A rainbow beard!' };
  // Mr. Bramble, from his hat to his hands on the counter. o: beard, size (1 is usual), mood (idle, happy, wow, hid), hat (an emoji), frog
  var bramble = function (x, y, s, o) {
    o = o || {}; var skin = '#f2bb93', robe = P.grad(['#c8472f', '#8f2a26']), hat = P.grad(['#d9583a', '#9c2f29']), k = o.size || 1, hid = o.mood === 'hid', b = BEARD[o.beard || 'plain'](), h;
    h = robe.def + hat.def + D.path('M-22 24q0 -13 11 -16h22q11 3 11 16z', robe.url) + D.path('M-13 9q-2 8 -1 15M13 9q2 8 1 15', 'none', 'stroke="#7a211f" stroke-width=".7" opacity=".6"');
    if (o.frog) h += '<g transform="translate(0 7) scale(1 .84)">' + b + '</g>';
    else {
      h += D.circ(-8.800, 0.500, 2, skin) + D.circ(8.800, 0.500, 2, skin) + D.oval(0, -0.500, 8.900, 9, skin) + D.circ(-5.600, 2.600, 1.800, '#f08a78', 'opacity=".55"') + D.circ(5.600, 2.600, 1.800, '#f08a78', 'opacity=".55"');
      h += (hid ? '<g transform="translate(0 -9) scale(1.250 .9)">' + b + '</g>' : '') + '<g transform="translate(0 ' + (hid ? -1 : 1) + ') scale(' + k + ')">' + b + '</g>';
      if (!hid) {
        h += (o.mood === 'happy' ? D.path('M-5 -1.200q1.600 -2 3.200 0M1.800 -1.200q1.600 -2 3.200 0', 'none', 'stroke="' + INK + '" stroke-width=".9"') : D.circ(-3.400, -1.300, 1.800, '#ffffff') + D.circ(3.400, -1.300, 1.800, '#ffffff') + D.circ(-3.200, -1.100, o.mood === 'wow' ? 0.700 : 1, INK) + D.circ(3.200, -1.100, o.mood === 'wow' ? 0.700 : 1, INK))
          + D.path(o.mood === 'wow' ? 'M-6.500 -5.200q3 -2.200 5.200 -.6M6.500 -5.200q-3 -2.200 -5.200 -.6' : 'M-6.500 -3.800q3 -2 5.200 0M6.500 -3.800q-3 -2 -5.200 0', 'none', 'stroke="#ffffff" stroke-width="1.700"') + D.circ(-3.400, -1.300, 2.700, 'none', 'stroke="#c98a1c" stroke-width=".55"') + D.circ(3.400, -1.300, 2.700, 'none', 'stroke="#c98a1c" stroke-width=".55"') + D.line(-0.700, -1.500, 0.700, -1.500, '#c98a1c', 0.550);
        h += D.path('M-7 5.200q2.500 -3.200 7 -.8 4.500 -2.400 7 .8 -3.500 1.800 -7 .3 -3.500 1.500 -7 -.3z', { noodles: '#ffe08a', octopus: '#b06bee', flowers: '#8fd36b', nest: '#a8713c', rainbow: '#ff5d5d' }[o.beard] || '#ffffff', 'stroke="rgba(60,30,60,.3)" stroke-width=".35"') + (o.mood === 'happy' || o.mood === 'wow' ? D.oval(0, 6.900, o.mood === 'wow' ? 1.500 : 2.300, 1.500, '#7a2626') : '') + D.circ(0, 2, 2.300, '#e88f72') + D.circ(-0.700, 1.300, 0.700, '#ffc9b3');
      }
    }
    // the hat: his own, tall and bent, or whatever the wand made of it
    h += o.hat ? D.pic(o.hat, 0, -13, 15, 'class="k-pop"') : D.path('M-9.500 -6.500q3 -9 5.500 -15.500 1.500 -5 9 -7.500 -3.500 4.500 -1.800 8.500 3.800 6 6.300 14.500z', hat.url) + D.path('M-8.600 -9.300q8.600 3.400 17.300 0l.8 2.800q-9.500 3.400 -19 0z', '#ffcf3a') + D.oval(0, -6.200, 14, 2.500, '#9c2f29') + D.oval(0, -6.800, 13.600, 2, '#d9583a') + D.path('M2 -17l.7 1.500 1.600 .2 -1.200 1.100 .3 1.600 -1.400 -.8 -1.400 .8 .3 -1.600 -1.200 -1.100 1.600 -.2z', '#ffe27a') + D.circ(-3.200, -12.500, 0.700, '#ffe27a');
    if (o.frog) h += D.pic('🐸', 0, 2, 22);
    h += [-1, 1].map(function (q) { return D.path('M' + q * 15 + ' 17q' + q * 7 + ' 1 ' + q * 6 + ' 7h' + -q * 9 + 'q-1 -4 ' + q * 3 + ' -7z', robe.url, 'stroke="#ffcf3a" stroke-width=".7"') + D.oval(q * 17, 24.300, 3.600, 2, skin) + D.line(q * 16, 24, q * 15.300, 25.500, '#d99873', 0.400) + D.line(q * 18, 24, q * 18.300, 25.700, '#d99873', 0.400); }).join('');
    return P.at(x, y, s, h, o.more);
  };
  // the wand: tip up, standing on (x, y). bend 1 is a cooked noodle
  var wandArt = function (x, y, L, core, bend) { var g = P.grad(['#c98a4b', '#7a4520'], 'flat'), tx = x + (bend ? L * 0.420 : 0), ty = bend ? y - L * 0.320 : y - L, d = bend ? 'M' + x + ' ' + y + 'C' + x + ' ' + (y - L * 1.050) + ' ' + (tx - 1) + ' ' + (y - L * 1.050) + ' ' + tx + ' ' + ty : 'M' + x + ' ' + y + 'V' + ty; return g.def + (bend ? '' : P.glow(tx, ty, L * 0.340, '#fff2b0', 0.9)) + D.path(d, 'none', 'stroke="#5a3014" stroke-width="' + L * 0.075 + '"') + D.path(d, 'none', 'stroke="#b9783f" stroke-width="' + L * 0.042 + '"') + D.rect(x - L * 0.065, y - L * 0.260, L * 0.130, L * 0.260, g.url, L * 0.040, 'stroke="#ffcf3a" stroke-width="' + L * 0.016 + '"') + D.pic(core, tx, ty - (bend ? 0 : L * 0.040), L * 0.300); };

  K.look('wand', { world: 'none|none|0||bell|-3', host: '🧔', fx: 'coin',
    face: function (m) { return D.circ(50, 50, 47, '#1f5b57') + D.circ(50, 50, 47, 'none', 'stroke="#ffcf3a" stroke-width="3"') + bramble(50, 53, 1.850, { mood: m === 'yay' ? 'happy' : m === 'oh' ? 'wow' : 'idle' }); },
    art: function (p) { // a small shop at night: boxes of wands up to the ceiling, candles that float, a round window with the moon in it
      var T = p.T, o = p.top, y = o + 56, g = P.grad(['#0f3236', '#1d5551', '#2c6e5f']), w = P.grad(['#b8713c', '#935329', '#5f3218']), sky = P.grad(['#1c2a63', '#5a5fae'], 'ball'), s = g.def + w.def + sky.def + D.rect(0, 0, 100, T, g.url), i, j, r = 7, C = ['#d9583a', '#e8a93a', '#4f9e8c', '#8b6bbd', '#e8d6b0', '#3f7fb0'];
      [o - 13, o + 3, o + 38].forEach(function (sy, n) { for (i = -1; i < 36; i++) { r = (r * 57 + 23) % 211; var h = 7 + r % 5, x = i * 2.900; if (r % 9 === 0 || (n < 2 && x > 34 && x < 65)) continue; var c = C[r % 6]; s += D.rect(x, sy - h, 2.500, h, c, 0.300) + D.rect(x, sy - h + 1.200, 2.500, 1, P.light(c, 0.350)) + D.circ(x + 1.250, sy - 2, 0.550, '#ffe9b0'); } s += D.rect(0, sy, 100, 1.500, '#7a4522') + D.rect(0, sy + 1.500, 100, 0.700, 'rgba(0,0,0,.28)'); });
      s += D.circ(50, o - 6, 17, '#7a4522') + D.circ(50, o - 6, 15, sky.url); for (i = 0; i < 16; i++) s += D.circ(50 + (p.rnd() - 0.5) * 24, o - 6 + (p.rnd() - 0.5) * 24, 0.200 + p.rnd() * 0.300, '#ffffff'); s += P.moon(54, o - 9, 4.200) + D.line(50, o - 21, 50, o + 9, '#7a4522', 1.100) + D.line(35, o - 6, 65, o - 6, '#7a4522', 1.100);
      s += D.rect(0, o + 24, 100, 32, 'rgba(10,38,40,.35)'); [[9, 5], [25, -4], [76, -2], [92, 6], [31, 29], [70, 27]].forEach(function (q) { var cy = o + q[1]; s += P.glow(q[0], cy - 5, 11, '#ffcf6b', 0.6) + D.rect(q[0] - 1.100, cy - 3, 2.200, 6.500, '#fff6df', 0.600) + D.path('M' + q[0] + ' ' + (cy - 7) + 'q2 2.600 0 4 -2 -1.400 0 -4z', '#ffd23f'); });
      s += D.rect(0, y, 100, T - y, w.url) + D.rect(0, y, 100, 1.300, '#e2a365') + D.rect(0, y + 1.300, 100, 0.600, 'rgba(50,20,5,.4)'); for (i = 0; i < 12; i++) s += D.path('M' + (i * 9 - 5) + ' ' + (y + 6 + (i * 23) % 62) + 'q8 -1.200 19 0', 'none', 'stroke="#4a2410" stroke-width=".35" opacity=".4"'); return s;
    } });

  S.shell.add('wand', function (spec) {
    var lean = function (v) { return String(v); }, words = function (c) { var q = dig(c), l = [0, 1, 2].filter(function (p) { return q[p]; }).map(function (p) { return q[p] + ' ' + WORD[p]; }); return l.length > 2 ? l[0] + ', ' + l[1] + ' and ' + l[2] : l.join(' and '); };
    var pulls = function (c, up) { var q = dig(c), l = [0, 1, 2].filter(function (p) { return q[p]; }).map(function (p) { return [p, q[p]]; }); return up ? l.reverse() : l; };   // [[lane, how many], ...]
    var bowl = [LX, 110.5], step = function (q) { return { drag: ID[q[0]], toXY: [LX[q[0]], bowl[1] - SLACK - q[1] * PER] }; };
    return K.build('wand', spec, {
      picks: ['⭐', '🌙', '🔥', '💧', '🌿', '❄'], pickKey: 'cores', pickLabel: 'Put this inside your wand', lines: ['Pick what goes inside your wand!', 'Try it on his hat! Tap the wand 3 times.'], intro: 'Pick what goes inside your wand. Then try it on his hat!',
      host: '🧔', hostLabel: 'Mr. Bramble, the shopkeeper', emoji: '🪄', done: 'All packed for magic school!', last: 'Last shop. You can do it!', askSize: 4.3, cheerAt: [50, 62], pickY: 112,
      like: function (r) { return r.paid ? 'change' : 'pay' + r.buy.length; },
      read: function (o, name) {
        var b = o.buy, ok = function (v) { return typeof v === 'number' && v > 0 && v < 10 && Math.abs(v * 100 - cents(v)) < 1e-6; };
        if (!Array.isArray(b) || b.length < 1 || b.length > 2 || !b.every(ok)) fail('wand', name + ' needs `buy`: 1 or 2 prices up to 9.99');
        var total = b.reduce(function (a, v) { return a + cents(v); }, 0), ans = o.paid != null ? cents(o.paid) - total : total;
        if ((o.paid != null && cents(o.paid) <= total) || ans <= 0 || ans > 999 || !ok(o.trap) || cents(o.trap) === ans) fail('wand', name + ' needs an answer up to 9.99 and a `trap` that is not the answer');
        return { buy: b, total: total, paid: o.paid == null ? 0 : o.paid, ans: ans, trap: cents(o.trap) };
      },
      data: function () { return { c: 0 }; },
      say: function (G) { return G.r.paid ? (G.teach ? 'Pull coins up until the counter says ' + show(cents(G.r.paid)) + '.' : 'Pull up the change. Then his price joins in, and we count!') : 'Pull coins out of the bowls, up to the counter. Pay for it all!'; },
      ask: function (G) { var r = G.r, i = G.index * 2, a = THINGS[i % 8][1], b = THINGS[(i + 1) % 8][1]; return r.paid ? 'The ' + a + ' costs ' + lean(r.buy[0]) + '. You gave me ' + r.paid + '. ' + (G.teach ? 'Count up to ' + r.paid + '!' : 'How much change?') : r.buy.length > 1 ? 'The ' + a + ' is ' + lean(r.buy[0]) + ', the ' + b + ' is ' + lean(r.buy[1]) + '. Pay for both!' : 'The ' + a + ' is ' + lean(r.buy[0]) + ', please!'; },
      action: function (G) { return G.r.paid ? 'Count it!' : 'Pay!'; },
      win: function (G) { var r = G.r; return r.paid ? 'Yes! ' + show(cents(r.paid)) + ' − ' + show(r.total) + ' = ' + show(r.ans) + '.' : 'Yes! ' + r.buy.map(function (v) { return show(cents(v)); }).join(' + ') + ' = ' + show(r.ans) + '.'; },
      why: function (G) { return G.r.paid ? G.r.paid + ' is ' + show(cents(G.r.paid)) + '. Fill the coppers to ten first, then the silvers.' : 'Line up the points. Ones go with ones, tenths with tenths, hundredths with hundredths.'; },
      // `how` says what to do in the opening example; `lesson` teaches why, after two misses
      how: function (G) { var r = G.r; return r.paid ? ['His price lies there: ' + show(r.total) + '. Fill the coppers up to ten.', { at: 1, say: 'Ten make one bigger coin. On to ' + show(cents(r.paid)) + '!' }] : ['Gold is 1. Silver is 0.1. Copper is 0.01.', { at: 1, say: 'Pull further and more coins come along.' }, { at: pulls(cents(r.buy[0])).length, say: 'Now the second price. Same lanes!' }]; },
      lesson: function (G) {
        var r = G.r, a = cents(r.buy[0]), b = cents(r.buy[1] || 0), k = r.ans % 10, s = Math.floor(r.ans / 10) % 10, up, n = 0;
        if (!r.paid) return [lean(r.buy[0]) + ' is ' + words(a) + '. The point tells you!'].concat(b ? [{ at: pulls(a).length, say: lean(r.buy[1]) + ' is ' + words(b) + '.' }, { at: pulls(a).length + pulls(b).length, say: 'Silver goes with silver, copper with copper: ' + show(r.ans) + '.' }] : []);
        up = [r.paid + ' is really ' + show(cents(r.paid)) + ': no loose silver, no loose copper.'];
        if (k) up.push({ at: n += 1, say: k + ' more copper fill the ten. Now it is ' + show(a + k) + '.' }); if (s) up.push({ at: n += 1, say: s + ' more silver fill the ten. Now it is ' + show(a + k + s * 10) + '.' });
        return up.concat([{ at: 9, say: 'We added ' + show(r.ans) + '. That is the change!' }]);
      },
      steps: function (G, slip) { var r = G.r; return (slip ? pulls(r.trap) : r.paid ? pulls(r.ans, true) : r.buy.reduce(function (l, v) { return l.concat(pulls(cents(v))); }, [])).map(step); },
      check: function (r, d) { return d.c === r.ans; }, trap: function (r, d) { return d.c === r.trap; }, ready: function (r, d) { return d.c > 0; },
      scene: function (X) { return scene(X); }
    });
  });

  var scene = function (X) {
    var r = X.r, st = X.stage, d = X.d, M = X.memo, change = !!r.paid, V = K.view(X, 0, -1, 100, 126, 3, true), O = K.view(X, 0, -1, 100, 126, 20), BY = 110.5, FY = 73.4;
    var fill = change && (X.teach >= 1 || X.help), hist = [], hats = 0, mood = 'idle', size = 1, bend = false, off = -1, held = null, token = 0, frog = false, zap = null, hop = -1, packed = false, quick = 1;
    var sum = function () { return d.c + (fill ? r.total : 0); }, vis = dig(sum()), hot = function () { return X.teach >= 1 || X.help || X.won(); };
    var slot = function (p, i) { return [LX[p] + (i % 2 ? 5.5 : -5.5), FY + Math.floor(i / 2) * 4.4]; };
    var tween = function (ms, fn, then) { if (fx.calm) { fn(1); if (then) then(); return; } var me = token, t0 = null, f = function (t) { if (me !== token || !st.el.isConnected) return; if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(f); else if (then) then(); }; window.requestAnimationFrame(f); };
    var ease = function (k) { return k * k * (3 - 2 * k); }, settle = function () { token += 1; vis = dig(sum()); O.set(''); };

    // coins on their way. land: n coins glide into lane p. fuse: ten of them spin together and one bigger coin hops over to the next lane
    var land = function (p, n, from, then) {
      var a = []; for (var i = 0; i < n; i++) a.push([from(i), slot(p, vis[p] + i), i]);
      tween((230 + n * 22) * quick, function (k) { O.set(a.map(function (q) { var e = ease(Math.max(0, Math.min(1, k * 1.400 - q[2] * 0.040))); return coin(q[0][0] + (q[1][0] - q[0][0]) * e, q[0][1] + (q[1][1] - q[0][1]) * e - Math.sin(e * Math.PI) * 3, p); }).join('')); }, function () { vis[p] += n; sound('pop'); O.set(''); V.set(draw()); then(); });
    };
    var fuse = function (p, then) {
      var cx = LX[p], cy = FY + 8.800, to = slot(p - 1, vis[p - 1]); vis[p] = 0; V.set(draw()); sound('chop');
      tween(360 * quick, function (k) { var s = '', i, e = ease(k); for (i = 0; i < 10; i++) { var q = slot(p, i), a = Math.atan2(q[1] - cy, q[0] - cx) + e * 4.500, R = Math.hypot(q[0] - cx, q[1] - cy) * (1 - e); s += coin(cx + Math.cos(a) * R, cy + Math.sin(a) * R, p, 1 - e * 0.300); } O.set(s + P.glow(cx, cy, 12 * e, '#fff6c9', 0.9)); }, function () {
        sound('ding'); fx.boom(st, 'star', cx, cy, { n: 16, colors: [COIN[p - 1][1], '#ffffff'] }); fx.boom(st, 'ring', cx, cy, { size: 0.8, colors: [COIN[p - 1][0]] }); fx.note(st, cx, cy - 13, '10 = 1 ' + WORD[p - 1] + '!', COIN[p - 1][0]);
        tween(420 * quick, function (k) { var e = ease(k); O.set(coin(cx + (to[0] - cx) * e, cy + (to[1] - cy) * e - Math.sin(e * Math.PI) * 13, p - 1, 1.500 - e * 0.500)); }, function () { vis[p - 1] += 1; sound('pop'); O.set(''); V.set(draw()); if (vis[p - 1] === 10 && p > 1) fuse(p - 1, then); else then(); });
      });
    };
    var pour = function (p, n, from, then) { var k = Math.min(n, 10 - vis[p]), rest = n - k; if (!k) { then(); return; } land(p, k, from, function () { var on = function () { if (rest) land(p, rest, from, then); else then(); }; if (vis[p] === 10 && p > 0) fuse(p, on); else on(); }); };
    var home = function (p) { return function () { return [LX[p], BY - 8]; }; };
    // what the hands do: n coins of lane p go up (n > 0) or come back (n < 0)
    var move = function (p, n, from) {
      var v = d.c + n * VAL[p]; if (!n) return false; settle();
      if (v < 0 || (n < 0 && vis[p] < -n)) { sound('no'); X.say(fill ? 'Those coins are the price. They stay!' : 'There is nothing to take back here.'); return false; }
      if (v + (change ? r.total : 0) > 999) { sound('no'); X.say('My counter holds 9 golds. No more!'); return false; }
      hist.push(d.c); d.c = v; d.moved = v > 0; mood = 'idle'; size = 1; bend = false; off = -1; X.wave += 1; X.say(X.askFor());
      if (n < 0 || fx.calm) { settle(); sound(n < 0 ? 'tick' : 'pop'); } else { token += 1; pour(p, n, from || home(p), function () { settle(); if (fill && sum() === cents(r.paid)) { sound('ding'); fx.boom(st, 'ring', LX[1], 62, { size: 1.6, colors: ['#ffe27a'] }); X.say('That makes ' + show(sum()) + '! Now count it.'); } X.draw(); }); }
      X.draw(); st.changed(); return true;
    };

    // a string of coins between the finger and the bowl (or the lane, on the way back)
    var tagOf = function (x, y, p, n) { var t = X.teach >= 1 || X.help ? show(n * VAL[p]).replace(/0$/, p < 2 ? '' : '0').replace(/\.0$/, '') : '', w = t ? 21 : 10, lx = x > 60 ? x - 7 - w / 2 : x + 7 + w / 2; return D.rect(lx - w / 2, y - 5.500, w, 9.500, '#fffaf0', 3, 'stroke="' + COIN[p][2] + '" stroke-width=".7"') + (t ? K.txt(lx - 5.200, y + 1.300, n, 6.400, INK) + K.txt(lx + 3.800, y + 1, t, 4.200, COIN[p][2]) : K.txt(lx, y + 1.300, n, 6.400, INK)); };
    var string = function () {
      if (!held || !held.n) { O.set(''); return; } var h = held, s = '', i, p = h.p, up = h.dir > 0, x = Math.max(LX[p] - 7, Math.min(LX[p] + 7, h.x)), a = up ? [LX[p], BY - 6] : [LX[p], FY + 8];
      if (up) for (i = 0; i < h.n; i++) { var q = slot(p, (vis[p] + i) % 10); s += D.oval(q[0], q[1], RX[p], RX[p] * 0.600, COIN[p][0], 'opacity=".45"'); }
      for (i = h.n - 1; i >= 0; i--) { var t = i / h.n, y = h.y + (a[1] - h.y) * t; s += coin(x + (a[0] - x) * t + Math.sin(i * 1.300) * 0.900, y, p); }
      O.set(s + tagOf(x, h.y, p, h.n));
    };
    var lane = function (p, dir) {
      var id = dir > 0 ? ID[p] : 'back' + p, finger = false, name = WORD[p] + (p ? ', ' + (p === 1 ? 'one tenth' : 'one hundredth') : ', one');
      var sp = X.g(st.sprite({ id: id, html: '<div class="lk-hot" style="touch-action:none;cursor:grab"></div>', w: 28, h: dir > 0 ? 21 : 24, x: LX[p], y: dir > 0 ? BY : FY + 9, z: dir > 0 ? 11 : 10, label: dir > 0 ? 'A bowl of coins: ' + name + '. Pull coins up to pay' : 'The ' + WORD[p] + ' lane. Pull coins down to take them back',
        tap: function () { if (finger) { finger = false; return; } if (X.won() || !X.started() || X.busy) return; move(p, dir); } }));   // a key press on a keyboard moves one coin; a finger has to slide it
      var el = sp.el, at = function (e) { return st.toUnits(e.clientX, e.clientY); }, live = function () { return !st.locked && X.started() && !X.won(); }; el.style.touchAction = 'none';
      el.addEventListener('pointerdown', function (e) { if (!live()) return; var q = at(e); finger = true; settle(); X.draw(); try { el.setPointerCapture(e.pointerId); } catch (err) { /* fine */ } held = { p: p, dir: dir, y0: q.y, x: q.x, y: q.y, n: 0 }; hop = -1; });
      el.addEventListener('pointermove', function (e) { if (!held || held.p !== p || held.dir !== dir) return; var q = at(e), n = Math.round((dir > 0 ? held.y0 - q.y - SLACK : q.y - held.y0 - SLACK) / PER); held.x = q.x; held.y = q.y; n = Math.max(0, Math.min(dir > 0 ? 10 : vis[p], n)); if (n !== held.n) { held.n = n; sound('tick'); if (dir < 0) V.set(draw()); } string(); });
      var end = function () {
        if (!held || held.p !== p || held.dir !== dir) return; var h = held, n = h.n; held = null; O.set('');
        if (n) { var x = Math.max(LX[p] - 7, Math.min(LX[p] + 7, h.x)); move(p, dir * n, function (i) { var t = i / n; return [x + (LX[p] - x) * t, h.y + (BY - 6 - h.y) * t]; }); return; }
        // a tap only picks a coin up: it hops, and an arrow shows the way
        hop = dir > 0 ? p : -1; sound('tick'); if (dir > 0) { X.say('Hold it and pull it up!'); X.later(2600, function () { hop = -1; X.say(X.askFor()); }); } X.draw();
      };
      ['pointerup', 'pointercancel'].forEach(function (t) { el.addEventListener(t, end); }); return sp;
    };
    [0, 1, 2].forEach(function (p) { lane(p, -1); }); [0, 1, 2].forEach(function (p) { lane(p, 1); });
    var undo = X.key('undo', '↩', 95, 9.8, false, 'Take the last pull back', function () { settle(); if (!hist.length) { sound('no'); return; } d.c = hist.pop(); d.moved = d.c > 0; settle(); mood = 'idle'; size = 1; bend = false; off = -1; sound('tick'); }, 5.4, 113.6, 13);
    X.play({ html: '<div style="width:100%;height:100%"></div>', w: 40, h: 50, x: 76, y: 82, label: 'Your wand', hand: [82, 92], onTap: function (n) { hats = n; sound('ding'); fx.boom(st, 'star', 42, 38, { n: 14 }); fx.fly(st, X.pick(), [72, 62], [44, 40], { size: 9, ms: 300, high: 8 }); if (n === 3) fx.flash(st, 'rgba(255,240,180,.8)'); } });

    // his beard is ticklish
    var tickles = 0; st.el.addEventListener('click', function (e) {
      if (X.demo || X.step() < 2 || held) return; var q = st.toUnits(e.clientX, e.clientY); if (q.x < 32 || q.x > 61 || q.y < 26 || q.y > 55 || (mood !== 'idle' && !X.won())) return;
      tickles += 1; sound('toot'); fx.boom(st, 'star', q.x, q.y, { n: 8, size: 0.7 }); if (X.won()) return; mood = 'happy'; X.say(['Hee hee! That tickles!', 'Forty years I grew this beard. Hands off!', 'Careful! I keep my lunch in there.'][(tickles - 1) % 3]); X.draw(); X.later(1900, function () { mood = 'idle'; X.say(X.askFor()); });
    });

    /* ---------- pictures */
    var price = function (x, y, c, t, o) { // a price tag on a string. While there is help, every digit wears the color of its coin
      o = o || {}; var col = hot() || o.col, q = t.split('.'), w = 7 + t.length * 3.400, pick = off, s = D.path('M' + (x - w / 2 + 2.600) + ' ' + y + 'q-1 -5 2 -7.500', 'none', 'stroke="#ffe9b0" stroke-width=".5"') + D.path('M' + (x - w / 2 - 1.500) + ' ' + y + 'l3 -4.400h' + (w - 2.500) + 'q1.500 0 1.500 1.500v5.800q0 1.500 -1.500 1.500h' + -(w - 2.500) + 'z', '#fff8e4', 'stroke="#8a5426" stroke-width=".5"') + D.circ(x - w / 2 + 2, y, 0.800, '#8a5426'), at = x - t.length * 1.700 + 3.200, i, ch, p = -1, k = 0;
      for (i = 0; i < t.length; i++) { ch = t.charAt(i); if (ch !== '.') { p = i < q[0].length ? 0 : i - q[0].length; k = p; } var big = pick === k && ch !== '.' && !X.won(); s += '<g ' + (big ? 'class="k-shake" style="animation-iteration-count:4"' : '') + '>' + K.txt(at, y + 2.300, ch, big ? 7.600 : 6.300, ch === '.' || !col ? INK : ['#c98a00', '#5d6f8c', '#b4531a'][k]) + '</g>'; at += ch === '.' || t.charAt(i + 1) === '.' ? 2.600 : 3.900; }
      return s;
    };
    var frame = function (p) { // the lane: ten places on velvet
      var x = LX[p], s = D.rect(x - 13.700, FY - 5.300, 27.400, 26.800, '#ffcf3a', 3) + D.rect(x - 12.900, FY - 4.500, 25.800, 25.200, '#143f45', 2.400), i, n = vis[p] - (held && held.dir < 0 && held.p === p ? held.n : 0);
      for (i = 0; i < 10; i++) { var q = slot(p, i); if (i < n) s += coin(q[0], q[1], p); else s += D.oval(q[0], q[1] + 0.400, RX[p] * 0.860, RX[p] * 0.500, 'rgba(255,255,255,.07)', 'stroke="' + COIN[p][1] + '" stroke-width=".35" stroke-dasharray="1.200 1" opacity=".6"'); }
      return s;
    };
    var pot = function (p) { // a bowl that never runs empty
      var x = LX[p], y = BY - 3, s = '', c = ['#c8472f', '#2f7f8c', '#4d7a3a'][p], g = P.grad([P.light(c, 0.250), c, P.dark(c, 0.250)]), H = [[-6, 0], [6, 0], [0, -2.600], [-3.200, -0.400], [3.400, -0.600], [0, 1]], up = hop === p ? -5 : 0;
      s += g.def + D.oval(x, y + 14.200, 12, 1.600, 'rgba(30,12,8,.35)') + D.oval(x, y + 1.400, 13, 3.600, P.dark(c, 0.450)); H.forEach(function (q, i) { s += coin(x + q[0], y + q[1] + (i === 5 ? up : 0), p, 0.920, i === 5 && up ? 'class="k-bob"' : ''); });
      s += D.path('M' + (x - 13.400) + ' ' + (y + 1.600) + 'q13.400 6 26.800 0 -.6 9.800 -7 12.400h-12.800q-6.400 -2.600 -7 -12.400z', g.url) + D.path('M' + (x - 13.400) + ' ' + (y + 1.600) + 'q13.400 6 26.800 0', 'none', 'stroke="#ffcf3a" stroke-width="1"') + D.rect(x - 7, y + 5.800, 14, 7, '#fff8e4', 2.400) + K.txt(x, y + 11.200, ['1', '0.1', '0.01'][p], 5.400, INK);
      if (up) s += '<g class="k-glow">' + D.arrow(x + 9, y - 2, x + 9, y - 13, '#ffe27a', 1.300) + '</g>'; return s;
    };
    // everything that is paid for goes into the trunk for magic school, and the trunk gets fuller with every round
    var trunk = function () {
      var L = [], i, k, s = D.oval(46, 122, 38, 2, 'rgba(30,12,8,.4)') + D.path('M12 104l3 -7h62l3 7z', '#5b2f16') + D.rect(12, 103.600, 68, 3, '#3d1d0c', 1); for (i = 0; i < X.index + (packed ? 1 : 0); i++) for (k = 0; k < (change ? 1 : 2); k++) L.push(THINGS[(i * 2 + k) % 8][0]);
      L.forEach(function (e, i) { var n = L.length, now = packed && i >= n - (change ? 1 : 2); s += D.pic(e, 46 + (i - (n - 1) / 2) * Math.min(12, 58 / n), 102.500 - (i % 2) * 2, 12, now && !fx.calm ? 'class="k-fall"' : ''); });
      var g = P.grad(['#b5522f', '#7a2f1e']); return s + g.def + D.rect(12, 105, 68, 16.500, g.url, 2, 'stroke="#ffcf3a" stroke-width=".7"') + D.rect(20, 105, 4, 16.500, '#5b2f16') + D.rect(68, 105, 4, 16.500, '#5b2f16') + D.rect(41, 103.600, 10, 6.500, '#ffcf3a', 1.200) + D.circ(46, 106.400, 1.100, '#5b2f16') + K.txt(46, 117.600, 'magic school', 4.600, '#ffe9b0');
    };
    var plate = function () { // the brass till: one digit over every lane, and the point between them
      var s = D.rect(2, 56.600, 87, 11, '#7a4a12', 2.600) + D.rect(2, 56, 87, 11, '#e2a93b', 2.600) + D.rect(3, 57, 85, 9, '#fff0c2', 2), won = X.won(), p;
      s += D.circ(32, 64.500, 1.300, INK); for (p = 0; p < 3; p++) s += (off === p && !won ? D.rect(LX[p] - 7, 57.400, 14, 8.200, '#ffd0b8', 1.800, 'stroke="#d8502c" stroke-width=".8" class="k-glow"') : '') + K.txt(LX[p], 64.700, vis[p] + (held && held.dir < 0 && held.p === p ? -held.n : 0), 8.600, ['#b07600', '#55677f', '#a84a14'][p]); return s;
    };
    var kind = function () { return X.won() && zap ? zap : M.beard || 'plain'; };
    var draw = function () {
      var s = defs(), i = X.index * 2, a = THINGS[i % 8], b = THINGS[(i + 1) % 8], won = X.won(), nod = mood === 'happy' ? 'class="k-bob"' : '';
      s += bramble(46, 34, 0.940, { beard: kind(), size: size, mood: mood, frog: frog, more: '' });
      s += (packed ? '' : D.pic(a[0], 12.500, 33, 14, nod)) + price(14, 47.500, 0, lean2(r.buy[0]));
      if (change) { for (i = 0; i < Math.min(6, r.paid); i++) s += coin(82 + (i % 2) * 8 - 4 + (i % 3) * 0.600, 38 - Math.floor(i / 2) * 2.300, 0, 0.900); s += D.text(82, 29.400, 'you gave', 3.600, '#ffe9b0', 'middle', '#143f45') + price(82, 45.500, 0, hot() ? show(cents(r.paid)) : lean(r.paid)); s += D.rect(68, 50.300, 31, 6.600, '#8f2a26', 2, 'stroke="#ffcf3a" stroke-width=".6"') + K.txt(83.500, 55, 'change ' + show(d.c), 4, '#fff3cf'); }
      else if (r.buy.length > 1) s += (packed ? '' : D.pic(b[0], 82, 33, 14, nod)) + price(83, 47.500, 0, lean2(r.buy[1]));
      s += plate(); for (i = 0; i < 3; i++) s += frame(i); if (!won) for (i = 0; i < 3; i++) s += pot(i); else s += trunk();
      return s + wandArt(94.500, 98, 28, X.pick(), bend && !won) + D.path('M90.800 95h7.500l-.8 7.500h-5.900z', '#8f2a26', 'stroke="#ffcf3a" stroke-width=".6"');
    };
    var lean = function (v) { return String(v); }, lean2 = function (v) { return hot() ? show(cents(v)) : String(v); };
    if (X.teach === 1 && !X.help) lean2 = function (v) { return X.help || X.won() ? show(cents(v)) : String(v); };
    // the wand flies up, and the beard is never the same again
    var cast = function () {
      var end = X.index === X.total - 1, k = X.demo ? 'rainbow' : ORDER[X.index % ORDER.length]; sound('ding'); fx.fly(st, X.pick(), [94, 74], [46, 44], { size: 10, ms: 420, high: 26, then: function () {
        zap = end ? (M.beard || 'plain') : k; frog = end; mood = 'happy'; packed = true; M.beard = zap; sound('toot'); fx.flash(st, 'rgba(255,240,180,.75)'); fx.punch(st, 46, 42, 1.09); fx.boom(st, 'star', 46, 44, { n: 34, size: 1.2 }); fx.boom(st, 'smoke', 46, 48, { n: 10 }); X.say(end ? 'Ribbit! Now he is a frog. Lovely wand!' : SPELL[k]); V.set(draw()); fx.boom(st, 'confetti', 46, 60, { n: 34 }); if (end) fx.finale(X, ['#ffcf3a', '#d9583a', '#8fe3d0']);
      } });
      
    };
    // after a blind round his price comes down on top of the change, and everybody sees what it makes
    var together = function (then) {
      if (fill || !change || fx.calm) { fill = change; settle(); X.draw(); then(); return; } token += 1; vis = dig(d.c); fill = true; quick = 0.75; V.set(draw()); X.say('Now my ' + show(r.total) + ' joins in.');
      var q = dig(r.total), tag = function (i) { return [14 + i * 1.500, 44 - i]; }; var go = function (p) { if (p < 0) { quick = 1; settle(); X.draw(); then(); return; } pour(p, q[p], tag, function () { go(p - 1); }); }; X.sk.after(250, function () { go(2); });
    };
    return {
      begin: function () { settle(); },
      picked: function () { V.set(''); },
      draw: function () {
        if (!X.started()) { V.set(defs() + P.glow(44, 62, 46, '#ffe9a8', 0.45) + bramble(42, 64, 1.700, { mood: hats ? 'wow' : 'idle', hat: [null, '🧁', '🐠', null][hats] }) + (X.step() > 0 ? wandArt(76, 104, 44, X.pick()) : D.pic('🪄', 80, 84, 20))); undo.hide(); return; }
        if (X.won()) undo.hide(); else undo.show(); V.set(draw());
      },
      point: function () {
        if (held || !(X.teach >= 2 || (X.teach >= 1 && !d.moved) || (X.help && !d.moved))) return null; var p, q, goal = r.ans, left = goal - d.c; if (left <= 0) return left ? [97, 117] : null;
        if (change) { for (p = 2; p >= 0; p--) if (dig(left)[p]) return [LX[p] + 3, BY - 1]; } q = dig(left); for (p = 0; p < 3; p++) if (q[p]) return [LX[p] + 3, BY - 1]; return null;
      },
      miss: function () {
        var low = d.c < r.ans; settle();
        together(function () {
          var q = dig(change ? cents(r.paid) : r.ans), t = dig(sum()), p; off = -1; if (change) { for (p = 2; p >= 0; p--) if (t[p] !== q[p]) { off = p; break; } } else for (p = 0; p < 3; p++) if (t[p] !== q[p]) { off = p; break; }
          bend = low; size = low ? 0.360 : 1.420; mood = low ? 'wow' : 'hid'; fx.boom(st, 'smoke', low ? 94 : 46, low ? 74 : 44, { n: 12 }); sound(low ? 'air' : 'toot'); if (!low) fx.shake(st, 1); X.draw();
          var need = change ? '' : r.buy.filter(function (v) { return dig(cents(v))[off] > 0; }).map(lean).join(' and ');
          X.say(X.solo ? (low ? 'Pfff! Too little ' + (change ? 'change' : 'money') + ' makes a tiny beard.' : 'Mmmf! Too much ' + (change ? 'change' : 'money') + '. Where did he go?') : low ? (change ? 'Only ' + show(sum()) + ', not ' + show(cents(r.paid)) + '. A tiny beard!' : 'Tiny beard! Look at the ' + WORD[off] + (need ? ' in ' + need + '.' : 's again.')) : 'Mmmf! ' + (change ? show(sum()) + ' is more than ' + show(cents(r.paid)) + '.' : 'Too much! Look at the ' + WORD[off] + (need ? ' in ' + need + '.' : 's again.')));
          X.later(5600, function () { bend = false; size = 1; mood = 'idle'; X.say(X.askFor()); });
        });
      },
      win: function () { settle(); mood = 'happy'; together(function () { if (change) { fx.boom(st, 'ring', LX[1], 62, { size: 1.800, colors: ['#ffe27a'] }); X.say(show(cents(r.paid)) + '! Your change is ' + show(r.ans) + '.'); } else { fx.boom(st, 'coin', 46, 70, { n: 16 }); X.say('Exactly ' + show(r.ans) + '. Now, wand!'); } X.sk.after(change ? 800 : 500, cast); }); }
    };
  };
})();
