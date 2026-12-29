/* Sidekick game shell: socks. Laundry Day, for odd and even. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Rocco the raccoon washes socks. Two jobs, two places:
     socks: 9      The penguins at the ice water have cold feet, and 9 socks lie in the snow. The child pulls one sock onto another: a pair! It flies to a
                   penguin. One long sweep with the finger makes pair after pair. The last sock may find nobody: then one foot stays cold.
                   Then the child pulls up a flag, EVEN (everybody has two) or ODD (one is left over), and all of them jump into the water.
                   trap: the other flag. A cold foot in ice water says BRRR. And if nobody has a cold foot, Rocco has a sock too many for his nose.
     twins: 12     Milly and Tilly are caterpillar twins. For every sock they grow one piece. The child throws the socks up to Milly and down to Tilly
                   until the basket is empty. Equal numbers make them exactly as long as each other: 6 + 6 = 12.
                   trap: [left, right] of the slip (default: one twin gets two more). Where one has a sock and the other has none, a bare foot shivers.
   Nobody counts for the child, and all the socks are there: how many is not what this game is about. Two by two is.
   What builds up: penguins who are swimming already, or butterflies. After the last round the twins are butterflies too.
   Teaching fades: round 1 counts by twos (or writes 3 + 3 = 6) and says on the flags what the words mean, round 2 keeps the words, later nothing until a miss.
   Round keys: socks (3 to 19) or twins (an even number from 4 to 20); trap (twins only); teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), things (six emoji: the picture on the socks), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#33284a', garden = false;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, svg = function (body, box) { return '<svg viewBox="' + (box || '-6 -6 12 12') + '" style="width:100%;height:100%;overflow:visible;display:block;pointer-events:none">' + body + '</svg>'; };

  // ------------------------------------------------------------ painted things
  // one sock, about 10 tall, around 0, 0. e: the picture on it
  var sock = function (x, y, s, e, flip) {
    var g = P.grad(['#ff8fa8', '#f2587c', '#cf3a63']); return '<g transform="translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') scale(' + (flip ? -s : s) + ' ' + s + ')">' + g.def + D.path('M-3.200 -4.600h5.200v4.800q0 1 1 1.500l1.500 .8q1.700 1 1 2.600 -.6 1.200 -2.300 1.200h-3.700q-2.700 0 -2.700 -2.900z', g.url, 'stroke="#a82850" stroke-width=".35"')
      + D.path('M-3.200 2.200q0 4.100 2.700 4.100h.8q-.2 -3 -3.500 -4.100zM4.100 2.300l.4 .2q1.700 1 1 2.600 -.5 1.100 -2 1.200 -.6 -2.500 .6 -4z', '#ffd45c') + D.rect(-3.700, -5.900, 6.200, 2.300, '#fff6e6', 0.900, 'stroke="#e3c9a8" stroke-width=".3"') + D.line(-3.100, -4.750, 1.900, -4.750, '#f2587c', 0.550) + (e ? '<g transform="translate(-.6 -.7)' + (flip ? ' scale(-1 1)' : '') + '">' + D.pic(e, 0, 0, 3.900) + '</g>' : '') + '</g>';
  };
  var SCARF = ['#ffb02e', '#3bceac', '#b388eb', '#4d9de0', '#ff7a5c'];
  // a penguin on (x, y), 16 wide, 18 tall. o: feet ('both', 'one', 'none'), e, i, mood (happy, cold, wow), pop, sub (what the other foot wears), swim
  var pen = function (x, y, s, o) {
    var b = P.grad(['#4a5680', '#2c3558', '#1d2340'], 'ball'), w = P.grad(['#ffffff', '#dfe8f7']), up = o.mood === 'happy' || o.mood === 'wow', c = SCARF[(o.i || 0) % 5], late = o.pop && !fx.calm ? 'class="k-pop" style="animation-delay:.34s"' : '';
    var foot = function (k) { return D.path('M' + k * 3.300 + ' -1.900q' + -2.300 + ' .2 -2.500 1.900h5q-.2 -1.700 -2.500 -1.900z', o.feet === 'none' || o.mood === 'cold' ? '#9fc4ee' : '#f79a3e', 'stroke="#c96f1e" stroke-width=".25"'); };
    var s0 = b.def + w.def + (o.swim ? '' : D.oval(0, 0, 7, 1.100, 'rgba(40,60,110,.22)') + foot(-1) + foot(1)) + D.path(up ? 'M-5 -9.600q-3.400 -2.600 -3.600 -6.600 3 .4 5.200 3.600z' : 'M-5.200 -11.600q-3.600 3 -3.200 7 2.800 -.6 4.200 -3.600z', '#2c3558') + D.path(up ? 'M5 -9.600q3.400 -2.600 3.600 -6.600 -3 .4 -5.200 3.600z' : 'M5.200 -11.600q3.600 3 3.200 7 -2.800 -.6 -4.200 -3.600z', '#2c3558')
      + D.oval(0, -8.800, 6.200, 7.900, b.url) + D.oval(0, -7, 4.500, 5.700, w.url) + D.oval(-2, -12, 2.300, 2.500, '#ffffff') + D.oval(2, -12, 2.300, 2.500, '#ffffff');
    s0 += o.mood === 'cold' ? D.path('M-3 -12.600l1.700 .8 -1.700 .8M3 -12.600l-1.700 .8 1.700 .8', 'none', 'stroke="#1d2340" stroke-width=".7"') : D.circ(-1.700, -12, o.mood === 'wow' ? 1.100 : 0.950, '#1d2340') + D.circ(1.700, -12, o.mood === 'wow' ? 1.100 : 0.950, '#1d2340') + D.circ(-1.400, -12.400, 0.330, '#ffffff') + D.circ(2, -12.400, 0.330, '#ffffff');
    s0 += D.path(o.mood === 'happy' ? 'M-1.500 -10.400h3l-1.500 2.300z' : 'M-1.300 -10.500h2.600l-1.300 1.500z', '#f79a3e') + D.circ(-3.400, -9.900, 0.750, '#ff9db0', 'opacity=".8"') + D.circ(3.400, -9.900, 0.750, '#ff9db0', 'opacity=".8"') + D.path('M-4.900 -8.300q4.900 2.300 9.800 0l.2 1.900q-5.100 2.300 -10.200 0z', c) + D.path('M2.600 -6.200l2.400 -.7 .5 3.900 -2.200 .4z', P.dark(c, 0.15));
    if (!o.swim) { if (o.feet === 'both' || o.feet === 'one') s0 += '<g ' + late + '>' + sock(-3.200, -2.500, 0.560, o.e, true) + '</g>'; if (o.feet === 'both') s0 += '<g ' + late + '>' + sock(3.200, -2.500, 0.560, o.e) + '</g>'; if (o.sub) s0 += D.pic(o.sub, 3.600, -1.900, 6, 'class="k-pop"'); }
    return P.at(x, y, s, '<g ' + (o.more || '') + '>' + s0 + '</g>');
  };
  // a caterpillar twin. Her feet stand on y, her head is at x. n: how many pieces (and socks), w: how far apart, cold: bare feet after that
  var pillar = function (x, y, n, w, o) {
    var z = w / 7.200, c = o.c, h = P.grad([P.light(c, 0.5), c, P.dark(c, 0.15)], 'ball'), s = h.def, i, q, m = o.mood, hop = o.dance ? ' class="k-bob" style="animation-duration:.7s;animation-delay:' : '';
    for (i = n + (o.cold || 0) - 1; i >= 0; i--) {
      q = x + 5 + (i + 0.560) * w; if (i >= n) { s += '<g class="k-shake" style="animation-iteration-count:12">' + '<g transform="translate(' + q.toFixed(2) + ' ' + y + ') scale(' + z.toFixed(3) + ') translate(' + (-q).toFixed(2) + ' ' + -y + ')">' + D.circ(q, y - 8.400, 4.300, 'rgba(200,225,255,.55)', 'stroke="#5f8fd6" stroke-width=".6" stroke-dasharray="1.4 1.1"') + D.oval(q, y - 0.800, 2.500, 1.300, '#8fbdf0', 'stroke="#4a78c0" stroke-width=".35"') + D.pic('❄', q + 1.500, y - 9, 4) + '</g></g>'; continue; }
      s += '<g' + (hop ? hop + '-' + (i * 0.11).toFixed(2) + 's"' : o.last === i && !fx.calm ? ' class="k-pop" style="animation-delay:.24s"' : '') + '><g transform="translate(' + q.toFixed(2) + ' ' + y + ') scale(' + z.toFixed(3) + ') translate(' + (-q).toFixed(2) + ' ' + -y + ')">' + D.oval(q, y + 0.900, 3.400, 0.600, 'rgba(30,40,30,.2)') + D.circ(q, y - 8.200, 4.700, i % 2 ? h.url : P.light(c, 0.25), 'stroke="' + P.dark(c, 0.25) + '" stroke-width=".35"') + D.circ(q - 1.200, y - 10, 1.100, '#ffffff', 'opacity=".5"') + sock(q + 0.200, y - 2.100, 0.560, o.e) + '</g></g>';
    }
    s += '<g' + (hop ? hop + '.1s"' : '') + '>' + D.path('M' + (x - 3) + ' ' + (y - 15) + 'q-3 -4 -5 -4M' + (x + 2) + ' ' + (y - 15.500) + 'q1 -4.500 4 -5', 'none', 'stroke="' + P.dark(c, 0.3) + '" stroke-width="1"') + D.circ(x - 8, y - 19, 1.300, '#ffd45c') + D.circ(x + 6.200, y - 20.400, 1.300, '#ffd45c') + D.circ(x, y - 9.600, 7, h.url, 'stroke="' + P.dark(c, 0.25) + '" stroke-width=".4"') + P.face(x - 1, y - 11, 1.050, m || 'happy') + D.circ(x - 5, y - 6.800, 1.200, '#ff9db0', 'opacity=".8"') + D.circ(x + 3.400, y - 6.800, 1.200, '#ff9db0', 'opacity=".8"') + D.pic(o.bow, x + 3, y - 16, 5.400) + (m === 'sad' ? D.path('M' + (x - 4.600) + ' ' + (y - 8) + 'q-1.400 2.300 0 2.700 1.400 -.4 0 -2.700z', '#6fc3f5') : '') + '</g>';
    return s;
  };
  var basket = function (x, y, left, e) {
    var g = P.grad(['#e3b174', '#b97b3f']), i, s = g.def, n = Math.min(left, 9); s += D.oval(x, y + 0.600, 13, 1.600, 'rgba(30,20,20,.25)'); for (i = 0; i < n; i++) s += '<g transform="rotate(' + (i * 47 % 60 - 30) + ' ' + (x - 8 + i % 5 * 4) + ' ' + (y - 12) + ')">' + sock(x - 8 + i % 5 * 4, y - 11.500 - Math.floor(i / 5) * 3, 0.680, e) + '</g>';
    s += D.path('M' + (x - 13) + ' ' + (y - 11) + 'h26l-3 11h-20z', g.url, 'stroke="#8a5a2c" stroke-width=".6"'); for (i = 0; i < 4; i++) s += D.path('M' + (x - 12.400 + i * 0.750) + ' ' + (y - 8.600 + i * 2.500) + 'q' + (6.200 - i * 0.350) + ' 1.500 ' + (12.400 - i * 0.750) + ' 0t' + (12.400 - i * 0.750) + ' 0', 'none', 'stroke="#8a5a2c" stroke-width=".45" opacity=".55"'); return s + D.rect(x - 14, y - 12.600, 28, 2.900, '#d99a56', 1.400, 'stroke="#8a5a2c" stroke-width=".5"');
  };
  var washer = function (e, k) { var g = P.grad(['#ffffff', '#d3dced']), w = P.grad(['#aee3fb', '#4fa9e0'], 'ball'), i, s = g.def + w.def + D.oval(0, 17, 17, 2, 'rgba(30,40,80,.25)') + D.rect(-15, -17, 30, 34, g.url, 3, 'stroke="#aebbd3" stroke-width=".7"') + D.rect(-13, -15, 26, 6, '#e8eef8', 1.500) + D.circ(9, -12, 1.700, '#ff7a5c') + D.circ(4, -12, 1.200, '#3bceac') + D.rect(-11, -13.200, 10, 2.400, '#4a5680', 1) + D.circ(0, 3.500, 11.400, '#8e9cb9') + D.circ(0, 3.500, 9.800, w.url); s += '<g transform="rotate(' + k * 130 + ' 0 3.500)">'; for (i = 0; i < 4; i++) s += '<g transform="rotate(' + i * 90 + ' 0 3.500) translate(0 -5)">' + sock(0, 3.500, 0.620, e) + '</g>'; return s + '</g>' + D.pic('🦝', 0, 3.800, 9.500, 'transform="rotate(' + k * 70 + ' 0 3.500)"') + D.path('M-6.500 -1.500q3 -5 8 -5.300', 'none', 'stroke="#ffffff" stroke-width="1.300" opacity=".8"') + D.circ(5, 9, 1.300, 'rgba(255,255,255,.7)') + D.circ(2, 11, 0.800, 'rgba(255,255,255,.7)'); };
  var butterfly = function (x, y, s, c, bow, e, more) { return P.at(x, y, s, '<g ' + (more || 'class="k-bob"') + '>' + [-1, 1].map(function (k) { return D.oval(5.800 * k, -4.200, 3.900, 3.700, c, 'stroke="' + P.dark(c, 0.2) + '" stroke-width=".5"') + D.oval(4.400 * k, 3, 3, 3, P.light(c, 0.35), 'stroke="' + P.dark(c, 0.2) + '" stroke-width=".5"') + D.circ(6 * k, -4.400, 1.500, '#ffffff', 'opacity=".75"'); }).join('') + D.oval(0, 0.500, 1.700, 5.200, P.dark(c, 0.35)) + D.circ(0, -5.600, 2.500, P.light(c, 0.3)) + P.face(0, -6, 0.400, 'happy') + D.pic(bow, 1.600, -8.300, 2.800) + sock(-1.500, 6.800, 0.320, e, true) + sock(1.500, 6.800, 0.320, e) + '</g>'); };

  K.look('socks', { world: 'none|none|0||bubble|0', host: '🦝', fx: 'splash',
    art: function (p) {
      var T = p.T, o = p.top, s, i, x, g;
      if (garden) { // a garden with a washing line right across the sky
        g = P.grad(['#58b8ee', '#b9e6f7', '#eaf8e6']); var h = P.grad(['#a9dc80', '#74bf62']), q = P.grad(['#8fd06c', '#4d9f52']); s = g.def + h.def + q.def + '<rect width="100" height="' + T + '" fill="' + g.url + '"/>' + P.sun(82, o - 9, 4.500) + P.cloud(20, o - 8, 1) + P.cloud(58, o + 4, 0.8);
        s += D.path('M0 ' + (o + 30) + 'q26 -14 52 -4t48 -5V' + T + 'H0Z', h.url) + P.tree(8, o + 34, 1.200) + P.tree(94, o + 33, 1.300) + P.house(43, o + 30, 0.900, '#ffe3b8', '#e4572e') + D.path('M0 ' + (o + 54) + 'q36 -7 62 -2t38 -2V' + T + 'H0Z', q.url); for (i = 0; i < 9; i++) s += P.flower(4 + p.rnd() * 92, o + (i % 2 ? 60 : 84) + p.rnd() * 4, 0.550, ['#ff7aa2', '#ffd23f', '#b388eb', '#ff9f43'][i % 4]);
        for (i = 0; i < 16; i++) { x = 4 + p.rnd() * 92; var dy = o + 88 + p.rnd() * 32; s += D.circ(x, dy, 0.900, '#ffffff') + D.circ(x + 0.900, dy + 0.500, 0.700, '#ffffff') + D.circ(x - 0.700, dy + 0.600, 0.700, '#ffffff') + D.circ(x + 0.100, dy + 0.300, 0.450, '#ffd23f'); } return s + P.grass(0, o + 82, 100, '#58a648', 30) + P.grass(0, T - 1, 100, '#3f8f4a', 40);
      }
      g = P.grad(['#5a78c9', '#a7c6f2', '#ffe3d6']); var n = P.grad(['#ffffff', '#dbe8fa']), w = P.grad(['#57b9e8', '#1f6fae']); s = g.def + n.def + w.def + '<rect width="100" height="' + T + '" fill="' + g.url + '"/>' + P.sun(80, o - 9, 4.500, '#ffdf7a') + P.cloud(22, o - 9, 1) + P.cloud(60, o + 1, 0.8);
      s += P.mountain(14, o + 34, 60, 34, '#8fa3d6') + P.mountain(88, o + 34, 64, 40, '#9fb2e0') + P.mountain(52, o + 34, 58, 24, '#a9bbe6') + D.path('M0 ' + (o + 32) + 'q28 -10 54 -3t46 -4V' + T + 'H0Z', n.url); [[4, 0], [12, 2], [90, 1], [97, 3]].forEach(function (q) { s += P.pine(q[0], o + 36 + q[1], 1, '#4f8f86'); });
      s += D.path('M0 ' + (o + 47) + 'q22 -4 46 0t54 -3V' + T + 'H0Z', '#f1f6fe') + D.path('M0 ' + (o + 47) + 'q22 -4 46 0t54 -3', 'none', 'stroke="#cfdff5" stroke-width=".8"') + D.path('M0 ' + (o + 70) + 'q30 -4 56 -1t44 -2V' + T + 'H0Z', '#e4eefb') + D.path('M0 ' + (o + 70) + 'q30 -4 56 -1t44 -2', 'none', 'stroke="#c3d6f2" stroke-width=".9"');
      for (i = 0; i < 14; i++) { x = 3 + p.rnd() * 94; var yy = o + 40 + p.rnd() * 58; s += D.path('M' + x.toFixed(1) + ' ' + yy.toFixed(1) + 'q2.500 -1.800 5 0', 'none', 'stroke="#c9daf3" stroke-width=".7"'); } [[86, 92], [89, 95], [93, 93.500], [96, 96.500], [4, 90], [7, 93], [3, 96]].forEach(function (q) { s += D.oval(q[0], o + q[1], 1.200, 0.700, '#bcd0ee'); });
      s = s + D.path('M0 ' + (o + 102) + 'q12 3 24 0t26 1 24 -1 26 1V' + T + 'H0Z', w.url) + D.path('M0 ' + (o + 102) + 'q12 3 24 0t26 1 24 -1 26 1', 'none', 'stroke="#ffffff" stroke-width="1.6"'); for (i = 0; i < 9; i++) { x = p.rnd() * 96; s += D.path('M' + x.toFixed(1) + ' ' + (o + 108 + p.rnd() * 14).toFixed(1) + 'q2 -1.200 4 0t4 0', 'none', 'stroke="#ffffff" stroke-width=".5" opacity=".6"'); }
      return s + P.at(10, o + 118, 0.700, D.poly([[-9, 0], [-6, -5], [5, -6], [9, 0]], '#ffffff') + D.poly([[-9, 0], [9, 0], [6, 3], [-6, 3]], '#bfe0f5'));
    } });

  S.shell.add('socks', function (spec) {
    garden = !!(spec.rounds && spec.rounds[0] && spec.rounds[0].twins != null);
    // the example that opens the game is a tiny one, and a lesson never takes more than eight or nine socks (and not the number the child has)
    var tune = function (G) {
      var r = G.r, w = spec.rounds[G.index] || {}, n; if (!G.demo || G.tuned) return r; G.tuned = true; G.tiny = G.tally[G.index] === undefined;
      if (G.tiny) { r.n = 4; if (!r.twins) r.par = 'even'; } else if (r.n > 9) { n = r.n % 2 ? 7 : 8; r.n = n === w.socks || n === w.twins ? n - 2 : n; } if (r.twins) r.trap = [r.n / 2 + 1, r.n / 2 - 1]; return r;
    };
    var spot = function (n, i) { var c = n <= 6 ? 3 : n <= 10 ? 5 : n <= 12 ? 6 : 7, rows = Math.ceil(n / c), row = Math.floor(i / c), q = i % c, w = 92 / Math.max(c, 4.400), j = (i * 37 + n * 11) % 10 / 10 - 0.500; if (row % 2) q = c - 1 - q; return [50 + (q - (c - 1) / 2) * w + j * w * 0.200, (rows === 1 ? 87 : rows === 2 ? 79 : 76) + row * (rows === 2 ? 14 : 10.900) + ((i * 53) % 10 / 10 - 0.500) * 2]; };
    var place = function (i) { return [12.500 + (i % 5) * 18.750, i < 5 ? 45.500 : 66]; };
    var MIL = 50, TIL = 108, wide = function (l, r, n) { return Math.min(clamp(78 / (n / 2 + 1), 6.800, 9), 82 / Math.max(1, Math.max(l, r))); };
    return K.build('socks', spec, {
      picks: ['🍓', '🍩', '🦆', '👻', '🌵', '⭐'], pickKey: 'things', pickLabel: 'Socks with this on them', lines: ['Pick a picture for the socks!', 'Rocco is washing them. Tap 3 times!'], intro: 'Pick a picture. Start the washing machine!',
      host: '🦝', hostLabel: 'Rocco the raccoon, who does the laundry', emoji: '🧦', done: garden ? 'Two butterflies in warm socks!' : 'Nobody has cold feet!', last: 'Last basket. You can do it!', cheerAt: [50, 30], finale: garden ? 3000 : 3400,
      read: function (o, name) {
        var int = function (v) { return typeof v === 'number' && v % 1 === 0; }, n, t;
        if (o.twins != null) {
          n = o.twins; t = Array.isArray(o.trap) ? o.trap : [n / 2 + 1, n / 2 - 1];
          if (!int(n) || n < 4 || n > 20 || n % 2 || t.length !== 2 || !t.every(function (v) { return int(v) && v >= 0; }) || t[0] + t[1] !== n || t[0] === t[1]) fail('socks', name + ' needs `twins`: an even number from 4 to 20 (and a `trap`: [left, right] that uses them all but is not equal)');
          return { twins: true, n: n, trap: t };
        }
        n = o.socks;
        if (!int(n) || n < 3 || n > 19) fail('socks', name + ' needs `socks` (3 to 19) or `twins`');
        return { twins: false, n: n, par: n % 2 ? 'odd' : 'even' };
      },
      like: function (r) { return r.twins ? 'twins' : r.par; },
      data: function (G) { tune(G); return G.r.twins ? { l: 0, r: 0 } : { got: [], one: -1, par: '' }; },
      say: function (G) { tune(G); return G.r.twins ? 'Throw a sock up or down. Each twin grows one piece for every sock.' : 'Pull one sock onto another. Two socks make a pair. Then raise a flag: even or odd.'; },
      ask: function (G) { var r = tune(G); return r.twins ? r.n + ' socks for the twins. The same for each!' : G.flags ? 'All done! Is ' + r.n + ' even or odd? Raise a flag!' : r.n + ' socks for cold feet. Make pairs!'; },
      action: function (G) { return G.r.twins ? 'Same for both!' : 'Jump in!'; },
      win: function (G) { var r = tune(G), p = Math.floor(r.n / 2); if (G.tiny) return r.twins ? 'Yes! 2 + 2 = 4.' : 'Yes! 4 is even.'; return r.twins ? 'Yes! ' + p + ' + ' + p + ' = ' + r.n + '. An even number is two equal groups.' : r.n % 2 ? 'Yes! ' + r.n + ' is odd: ' + p + ' pairs and one left over.' : 'Yes! ' + r.n + ' is even: ' + p + ' pairs and none left over.'; },
      why: function (G) { return G.r.twins ? 'Look at the twins. Are they just as long as each other?' : 'Look at the feet. Has everybody got two socks? Then it is even. Is one foot cold? Then it is odd.'; },
      // `how` says what to do in the opening example; `lesson` teaches why, after two misses
      how: function (G) { var r = tune(G), p = Math.floor(r.n / 2); return r.twins ? ['Throw one sock up, and one sock down.', { at: 2, say: 'Go on until the basket is empty.' }] : ['Pull a sock onto another sock. A pair!', { at: p, say: r.n % 2 ? 'One is left. One foot stays cold.' : 'All feet are warm. That is even!' }]; },
      lesson: function (G) {
        var r = tune(G), p = Math.floor(r.n / 2);
        if (r.twins) return ['One for Milly, one for Tilly. That is how you share!', { at: 4, say: 'Keep going, turn by turn.' }, { at: r.n, say: 'Just as long! ' + r.n + ' is ' + p + ' and ' + p + '.' }];
        return r.n % 2 ? ['Every sock wants a partner. So we go two by two.', { at: p, say: 'Oh no! This one has nobody.' }, { at: p + 1, say: 'One left over means odd. Big or small, no matter.' }] : ['Every sock wants a partner. So we go two by two.', { at: p, say: 'No sock is alone, no foot is cold! That is even.' }, { at: p + 1, say: 'Not because ' + r.n + ' is big or small. Because all have a partner.' }];
      },
      steps: function (G, slip) {
        var r = tune(G), out = [], i, h = r.n / 2, t = function (id, n) { if (n > 0) out.push({ tap: id, times: n }); };
        if (r.twins) { if (slip) { t('moreL', r.trap[0]); t('more', r.trap[1]); return out; } for (i = 0; i < Math.min(2, h); i++) out.push({ drag: 'sock', toXY: [34, 40] }, { drag: 'sock', toXY: [34, 98] }); t('moreL', h - 2); t('more', h - 2); return out; }
        for (i = 0; i + 1 < r.n; i += 2) out.push({ drag: 's' + (i + 1), toXY: spot(r.n, i) }); if (r.n % 2) out.push({ drag: 's' + (r.n - 1), toXY: [place(Math.floor(r.n / 2))[0], place(Math.floor(r.n / 2))[1] - 4] });
        out.push({ tap: slip ? (r.par === 'odd' ? 'even' : 'odd') : r.par }); return out;
      },
      check: function (r, d) { return r.twins ? d.l === d.r && d.l + d.r === r.n : d.par === r.par; },
      trap: function (r, d) { return r.twins ? d.l === r.trap[0] && d.r === r.trap[1] : !!d.par && d.par !== r.par; },
      ready: function (r, d) { return r.twins ? d.l + d.r === r.n : !!d.par; },
      scene: function (X) {
        X.play({ html: '', w: 34, h: 38, x: 50, y: 66, label: 'The washing machine', hand: [58, 80], onTap: function (n) { X.turns = n; fx.boom(X.stage, 'bubble', 50, 52, { n: 14 }); sound('chop'); } });
        var wash = X.stage.get('play'), w0 = null, busy = function () { if (!X.gate || X.step() === 2) return; var h = svg(washer(X.pick(), X.turns || 0), '-17 -19 34 38'); if (h !== w0) { w0 = h; wash.set({ html: h, w: 34, h: 38 }); } };
        return X.r.twins ? twins(X, busy) : penguins(X, busy);
      }
    });

    // ------------------------------------------------------------ two by two, for cold feet
    function penguins(X, busy) {
      var r = X.r, st = X.stage, d = X.d, G = X.G, V = K.view(X, 0, 24, 100, 100, 3, true), F = K.view(X, 0, 24, 100, 100, 5), O = K.view(X, 0, 24, 100, 100, 14, true), all = [], held = null, last = -1, ev = null, wet = 0, swim = X.memo.swim || (X.memo.swim = 0), subs = ['🫖', '🎩', '🧁', '🍌', '🪣', '🥕'], sub = subs[(X.index * 5 + r.n) % subs.length], i;
      G.flags = false; if (X.step() === 2) X.say(X.askFor()); var pairs = function () { return Math.floor(d.got.length / 2); }, free = function () { return all.filter(function (q) { return d.got.indexOf(q.i) < 0 && d.one !== q.i; }); }, done = function () { return d.got.length + (d.one >= 0 ? 1 : 0) === r.n; }, wordy = function () { return X.teach >= 1 || X.help; }, live = function () { return X.started() && !X.won() && !X.busy && !st.locked && !done(); };
      var face = function (a) { return svg('<g transform="rotate(' + a + ')">' + sock(0, 0, 0.950, X.pick()) + '</g>'); };
      for (i = 0; i < r.n; i++) (function (i) { var p = spot(r.n, i), a = (i * 71 + 20) % 90 - 45, sp = X.g(st.sprite({ id: 's' + i, html: face(a), w: 11, h: 11, x: p[0], y: p[1], z: 10, drag: 'free', label: 'A sock' })), q = { i: i, sp: sp, a: a, at: p }; sp.setHome(p[0], p[1]); sp.el.style.touchAction = 'none'; all.push(q); })(i);
      var put = function (q, x, y) { q.sp.x = clamp(x, 4, 96); q.sp.y = clamp(y, 30, 99); q.sp.el.style.setProperty('--x', q.sp.x.toFixed(2)); q.sp.el.style.setProperty('--y', q.sp.y.toFixed(2)); };
      var fresh = function () { X.wave += 1; ev = null; X.say(X.askFor()); };
      var flags = function () { if (!done() || G.flags) return; G.flags = true; X.say(X.askFor()); sound('toot'); };
      // two socks have found each other: they fly to the next cold feet
      var join = function (a, b) {
        var k = pairs(), t = place(k); d.got.push(a.i, b.i); d.moved = true; last = k; [a, b].forEach(function (q, j) { q.sp.hide(); fx.fly(st, '', [q.sp.x, q.sp.y], [t[0] + (j ? 3 : -3), t[1] - 3], { html: face(q.a), size: 10, ms: 380, high: 10 }); }); if (st.picked) st._pick(null);
        sound('pop'); fx.boom(st, 'star', (a.sp.x + b.sp.x) / 2, (a.sp.y + b.sp.y) / 2, { n: 7, size: 0.7 }); if (wordy()) fx.note(st, t[0], t[1] - 16, String((k + 1) * 2), '#ffd45c'); held = null; if (free().length === 1) { X.say('This one has no partner! Give it to a penguin.'); sound('no'); } flags(); X.draw(); st.changed();
      };
      var alone = function (q) { d.one = q.i; d.moved = true; last = pairs(); q.sp.hide(); var t = place(last); fx.fly(st, '', [q.sp.x, q.sp.y], [t[0] - 3, t[1] - 3], { html: face(q.a), size: 10, ms: 300, high: 6 }); sound('tick'); if (st.picked) st._pick(null); held = null; flags(); X.draw(); st.changed(); };
      // the finger: takes the sock it touches, and when that sock meets another one they are a pair. Without letting go it takes the next one
      var down = false, since = null, track = [], over = function (p) {
        var z = track[track.length - 1]; if (p.y > 69 && (!z || Math.hypot(z[0] - p.x, z[1] - p.y) > 2.500)) { track.push([p.x, p.y]); if (track.length > 60) track.shift(); X.draw(); }
        var l = free(), near = function (lim, not) { var b = null, m = lim; l.forEach(function (q) { if (q === not) return; var e = Math.hypot(q.sp.x - p.x, q.sp.y - p.y); if (e < m) { m = e; b = q; } }); return b; }, o;
        if (!held) { if (since && Math.hypot(p.x - since.x, p.y - since.y) < 9) return; since = null; o = near(5.200, null); if (!o) return; held = o; o.sp.front(); sound('tick'); } put(held, p.x, p.y); if (l.length === 1) { if (p.y < 70) alone(held); return; } o = near(6.500, held); if (o) { since = p; join(o, held); }
      };
      var begin = function (e, q) { if (!live() || e.button > 0) return; if (q && st.picked && st.picked !== q.sp) { var w = free().filter(function (z) { return z.sp === st.picked; })[0]; if (w) { fresh(); join(q, w); return; } } down = true; since = null; track = []; held = q || null; fresh(); X.draw(); }, move = function (e) { if (!down || !live()) return; over(st.toUnits(e.clientX, e.clientY)); if (held) held.moved = true; }, end = function () { if (!down) return; down = false; var h = held; held = null; if (h && d.got.indexOf(h.i) < 0 && d.one !== h.i) h.sp.moveTo(h.at[0], h.at[1]); X.draw(); };
      all.forEach(function (q) { var el = q.sp.el; el.addEventListener('pointerdown', function (e) { begin(e, q); }); el.addEventListener('pointermove', move); el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); });
      var pad = document.createElement('div'); pad.className = 'lk-touch'; pad.setAttribute('aria-hidden', 'true'); pad.style.cssText = 'left:0;top:69cqw;width:100%;height:33cqw;z-index:9;pointer-events:none'; st.el.appendChild(pad); pad.addEventListener('pointerdown', function (e) { if (!live()) return; e.preventDefault(); try { pad.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } begin(e, null); over(st.toUnits(e.clientX, e.clientY)); }); pad.addEventListener('pointermove', move); pad.addEventListener('pointerup', end); pad.addEventListener('pointercancel', end);
      // for keyboards: Enter on one sock, Enter on another one
      all.forEach(function (q) { q.sp.el.addEventListener('keydown', function (e) { if ((e.key !== 'Enter' && e.key !== ' ') || !live()) return; var l = free(), w = l.filter(function (z) { return z.sp === st.picked && z !== q; })[0]; if (l.length === 1) { e.preventDefault(); e.stopImmediatePropagation(); alone(q); } else if (w) { e.preventDefault(); e.stopImmediatePropagation(); join(q, w); } }, true); });
      // the two flags
      var raise = function (v) { return function () { if (!G.flags) return; ev = null; if (d.par !== v) { d.par = v; d.moved = true; sound('ding'); fx.boom(st, 'ring', v === 'even' ? 26 : 74, 82, { colors: ['#ffffff'] }); } }; }, hots = [K.hot(X, 'even', 25, 90, 44, 26, 'Raise the flag: even', raise('even')), K.hot(X, 'odd', 75, 90, 44, 26, 'Raise the flag: odd', raise('odd'))];
      [['even', 3], ['odd', 53]].forEach(function (q) { K.touch(st, { x: q[1], y: 72, w: 44, h: 32, z: 11, on: function () { return X.started() && !X.won() && G.flags; }, up: q[0], down: q[0], left: q[0], right: q[0], tap: q[0] }); });
      var flag = function (x, v) {
        var on = d.par === v, y = on ? 73 : 79.500, c = v === 'even' ? '#2f80d0' : '#f0762b', e = X.pick(), s = D.rect(x - 19.500, 70, 1.500, 33, '#8a5a34', 0.700) + D.circ(x - 18.750, 69.600, 1.500, '#ffd45c') + D.oval(x - 18, 102.600, 7, 1.700, '#ffffff');
        s += '<g ' + (on ? 'class="k-pop"' : '') + '>' + D.path('M' + (x - 18) + ' ' + y + 'q9 -2.600 19 0t19 0v' + (wordy() ? 21.600 : 18) + 'q-9.500 2.600 -19 0t-19 0z', c, 'stroke="#ffffff" stroke-width=".9"') + D.path('M' + (x - 18) + ' ' + y + 'q9 -2.600 19 0t19 0v4q-9.500 2.600 -19 0t-19 0z', '#ffffff', 'opacity=".22"') + K.txt(x + 1, y + 8, v === 'even' ? 'EVEN' : 'ODD', 6.800, '#ffffff') + (wordy() ? K.txt(x + 1, y + 19.500, v === 'even' ? 'all in pairs' : 'one left over', 3.700, '#ffffff') : '');
        s += [[-9.500, 1], [-5.700, 0], [3.200, 1]].concat(v === 'even' ? [[7, 0]] : []).map(function (q) { return sock(x + 1 + q[0], y + 12.300, 0.460, e, !!q[1]); }).join('') + (v === 'odd' ? K.txt(x + 8.600, y + 13.900, '?', 4.600, '#ffffff') : '') + '</g>'; return s;
      };
      if (!fx.calm) fx.weather(st, 'snow', { rate: 0.5, z: 2 });
      return {
        picked: function () { all.forEach(function (q) { q.sp.set({ html: face(q.a), w: 11, h: 11 }); }); },
        begin: function () { fx.boom(st, 'splash', 50, 70, { n: 30, size: 1.200 }); all.forEach(function (q, j) { if (!fx.calm) fx.fly(st, '', [50, 66], q.at, { html: face(q.a), size: 10, ms: 420 + j * 20, high: 20 }); }); },
        draw: function () {
          busy(); var s = '', k, t, n = pairs(), one = d.one >= 0, m = n + (one ? 1 : 0), cold = one && !X.won(), g = X.started(); pad.style.pointerEvents = live() ? 'auto' : 'none';
          for (k = 0; k < Math.min(26, swim); k++) s += pen(4 + (k * 41 + 7) % 92, 35.500 + (k % 3) * 1.200, 0.260, { feet: 'both', i: k, mood: 'happy', swim: true });   // the ones from before are playing up on the hill
          if (!g) for (k = 0; k < 4; k++) s += pen([13, 28, 72, 87][k], 64 + k % 2 * 4, 0.950, { feet: 'none', i: k, mood: X.step() ? 'wow' : 'cold', more: X.step() ? '' : 'class="k-shake" style="animation-iteration-count:99;animation-duration:.5s"' });
          for (k = 0; k < m; k++) { if (k < wet) continue; t = place(k); var odd = one && k === m - 1; s += '<g ' + '' + '>' + pen(t[0], t[1], 0.960, { feet: odd ? 'one' : 'both', e: X.pick(), i: k, pop: k === last && !G.flags, sub: odd && X.won() ? sub : '', mood: odd && cold ? 'cold' : ev === 'brr' ? 'wow' : 'happy', more: odd && ev === 'brr' ? 'class="k-shake" style="animation-iteration-count:20"' : X.won() ? 'class="k-bob" style="animation-delay:-' + k * 0.130 + 's"' : '' }) + '</g>'; if (odd && cold) s += D.pic('❄', t[0] + 7.400, t[1] - 4.800, 4.200, 'class="k-glow"') + (X.teach >= 2 || X.help ? D.circ(t[0] + 3.200, t[1] - 1.200, 3.800, 'none', 'stroke="#ff7a1a" stroke-width=".8" stroke-dasharray="1.6 1.1" class="k-glow"') : ''); }
          if (g && !done() && m < 10) { t = place(m); s += '<g class="k-pop">' + pen(t[0], t[1], 0.960, { feet: 'none', i: m, mood: 'cold', more: 'class="k-shake" style="animation-iteration-count:99;animation-duration:.6s"' }) + '</g>'; }
          if (track.length > 1 && !G.flags) s += D.path('M' + track.map(function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join('L'), 'none', 'stroke="#c3d6f2" stroke-width="3.400"') + D.path('M' + track.map(function (q) { return q[0].toFixed(1) + ' ' + (q[1] + 0.700).toFixed(1); }).join('L'), 'none', 'stroke="#f6faff" stroke-width="1.200"');
          V.set(s); s = ''; if (G.flags && !X.won() && ev !== 'none') s += flag(25, 'even') + flag(75, 'odd'); if ((X.teach >= 2 || X.help) && m && !X.won() && !G.flags) s += P.plank(50, 113, 52, 7.400, n + (n === 1 ? ' pair: ' : ' pairs: ') + n * 2 + ' socks', 4.400); if (X.teach >= 2 && !X.demo && g && !n && !down && !ev && free().length > 1) { var u = free(), a1 = u[1].sp, a0 = u[0].sp; k = Math.hypot(a0.x - a1.x, a0.y - a1.y) || 1; s += '<g class="k-glow">' + D.arrow(a1.x + (a0.x - a1.x) * 5 / k, a1.y + (a0.y - a1.y) * 5 / k, a0.x - (a0.x - a1.x) * 5.500 / k, a0.y - (a0.y - a1.y) * 5.500 / k, '#ffffff', 2.400) + D.arrow(a1.x + (a0.x - a1.x) * 5 / k, a1.y + (a0.y - a1.y) * 5 / k, a0.x - (a0.x - a1.x) * 5.500 / k, a0.y - (a0.y - a1.y) * 5.500 / k, '#ff7a1a', 1.400) + '</g>'; } F.set(s); hots.forEach(function (h) { if (G.flags) h.show(); else h.hide(); });
          // what a flag that does not fit does
          s = ''; if (ev === 'brr') { t = place(m - 1); s += D.rect(t[0] + 0.400, t[1] - 5, 6.600, 6.600, 'rgba(170,220,255,.72)', 1.200, 'stroke="#ffffff" stroke-width=".7"') + D.path('M' + (t[0] + 1.600) + ' ' + (t[1] - 3.600) + 'l1.800 0M' + (t[0] + 1.600) + ' ' + (t[1] - 3.600) + 'l0 2', 'none', 'stroke="#ffffff" stroke-width=".7"'); k = clamp(t[0] + 2, 20, 80); s += '<g class="k-pop">' + D.path('M' + (k - 3) + ' ' + (t[1] - 17.500) + 'l3 4 3 -4z', '#ffffff') + D.rect(k - 15, t[1] - 27, 30, 10.500, '#ffffff', 5, 'stroke="#7db8ea" stroke-width=".8"') + K.txt(k, t[1] - 19.300, 'BRRR!', 7, '#2f80d0') + '</g>'; }
          if (ev === 'none') s += '<g class="k-pop">' + D.pic('🦝', 50, 87, 30) + sock(50, 93.500, 1.150, X.pick()) + D.rect(63, 72, 34, 12, '#ffffff', 5) + D.path('M65 81l-6 4 9 -2z', '#ffffff') + K.txt(80, 79.800, 'Whose is it?', 4.700, INK) + '</g>';
          // everybody who has jumped looks out of the water
          for (k = 0; k < wet; k++) { t = [8 + (k % 5) * 21, 111 + Math.floor(k / 5) * 7]; s += '<clipPath id="wet' + k + '"><rect x="' + (t[0] - 11) + '" y="' + (t[1] - 16) + '" width="22" height="17.4"/></clipPath><g clip-path="url(#wet' + k + ')"><g class="k-bob" style="animation-delay:-' + k * 0.210 + 's">' + pen(t[0], t[1] + 6, 0.760, { feet: 'both', i: k, mood: 'happy', swim: true }) + '</g></g>' + D.path('M' + (t[0] - 8.500) + ' ' + (t[1] + 1.200) + 'q2.800 -1.700 5.600 0t5.700 0 5.700 0', 'none', 'stroke="#ffffff" stroke-width="1"') + D.path('M' + (t[0] - 6) + ' ' + (t[1] + 3.200) + 'q2 -1.200 4 0t4 0 4 0', 'none', 'stroke="#bfe6fa" stroke-width=".6"'); }
          O.set(s); if (g) X.go(X.won() ? [50, 95, 46, 11] : ev === 'none' ? [50, 111.500, 40, 10] : [50, 114.500, 42, 10.500], 'Jump in!'); else X.go(null);
        },
        point: function () {
          if (!X.started() || down || ev || !(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; var l = free(); if (l.length) return [l[l.length === 1 ? 0 : 1].sp.x, l[l.length === 1 ? 0 : 1].sp.y + 1]; return X.teach >= 2 && d.par !== r.par ? [r.par === 'even' ? 26 : 76, 92] : null;
        },
        miss: function () {
          var odd = r.n % 2, n = pairs(); ev = odd ? 'brr' : 'none'; if (odd) { fx.boom(st, 'splash', place(n)[0], place(n)[1], { n: 30 }); X.say('BRRR! One foot has no sock!'); } else X.say('Rocco has a sock too many. Everybody has two!');
          X.later(3600, function () { ev = null; X.say(X.solo ? 'Look at the feet again. Has everybody got two?' : odd ? n + ' pairs, and one is left over. Is that even?' : n + ' pairs, and none is left over. Is that odd?'); }); X.later(8200, function () { X.say(X.askFor()); });
        },
        win: function () {
          var odd = r.n % 2, m = pairs() + (odd ? 1 : 0), k, was = X.memo.swim; X.say(odd ? r.n + ' is odd! He gets a ' + { '🫖': 'teapot', '🎩': 'hat', '🧁': 'cupcake', '🍌': 'banana', '🪣': 'bucket', '🥕': 'carrot' }[sub] + ' for the cold foot.' : 'All in pairs. ' + r.n + ' is even!'); if (!X.demo) X.memo.swim = was + m;
          if (fx.calm) { wet = m; return; } if (odd) fx.boom(st, 'star', place(m - 1)[0] + 3, place(m - 1)[1], { n: 12 });
          // one after the other they jump into the water
          for (k = 0; k < m; k++) (function (k) { X.sk.after((odd ? 1500 : 500) + k * 170, function () { var t = place(k), to = [8 + (k % 5) * 21, 111 + Math.floor(k / 5) * 7]; wet = k + 1; X.draw(); fx.fly(st, '', [t[0], t[1] - 8], to, { html: svg(pen(0, 8, 0.900, { feet: odd && k === m - 1 ? 'one' : 'both', sub: odd && k === m - 1 ? sub : '', e: X.pick(), i: k, mood: 'happy' }), '-9 -9 18 18'), size: 18, ms: 560, high: 16, spin: k % 2 ? 360 : -360, then: function () { fx.boom(st, 'splash', to[0], to[1], { n: 18 }); if (k % 2 === 0) sound('chop'); } }); }); })(k);
          if (!X.demo && X.index === X.total - 1) X.sk.after(2600, function () { fx.finale(X, ['#ffffff', '#9ad0ff', '#ffd45c', '#ff8fa8']); });
        }
      };
    }

    // ------------------------------------------------------------ the same for each: twins who grow
    function twins(X, busy) {
      var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 24, 100, 100, 3, true), sign = K.view(X, 0, 24, 100, 100, 5), tip = K.view(X, 0, 24, 100, 100, 6), last = '', ev = null, cocoon = 0, fly = X.memo.fly || (X.memo.fly = 0), stream = 0, BX = 24, BY = 78, left = function () { return r.n - d.l - d.r; }, live = function () { return X.started() && !X.won() && !X.busy && !st.locked; };
      var tail = function (k) { return [10.500 + 5 + (Math.max(0, d[k] - 1) + 0.560) * wide(d.l, d.r, r.n), (k === 'l' ? MIL : TIL) - 5]; }, tickle = '', fresh = function () { X.wave += 1; ev = null; last = tickle = ''; X.say(X.askFor()); }, face = function () { return svg(sock(0, 0, 0.900, X.pick())); };
      var give = function (k, from) { if (left() <= 0) { sound('no'); X.say('The basket is empty! Pull a sock off her tail.'); return false; } d[k] += 1; d.moved = true; last = k; tickle = ''; var t = tail(k); sound('pop'); if (from) fx.fly(st, '', from, t, { html: face(), size: 10, ms: 260, high: 8 }); if (X.teach >= 2 || X.help) fx.note(st, t[0], t[1] - 12, String(d[k]), k === 'l' ? '#ffb3d1' : '#a9d4ff'); if (!left()) sound('ding'); return true; };
      var take = function (k) { if (!d[k]) { sound('no'); return false; } d[k] -= 1; d.moved = true; last = tickle = ''; sound('tick'); return true; };
      K.hot(X, 'moreL', 10, MIL - 9.500, 14, 16, 'A sock for Milly', function () { ev = null; give('l', [BX, BY - 14]); }); K.hot(X, 'more', 10, TIL - 9.500, 14, 16, 'A sock for Tilly', function () { ev = null; give('r', [BX, BY - 14]); });
      // only for keyboards: taking one back
      [['lessL', 'l', MIL], ['less', 'r', TIL]].forEach(function (q) { K.hot(X, q[0], 90, q[2] - 9.500, 12, 12, 'Take one sock back from ' + (q[1] === 'l' ? 'Milly' : 'Tilly'), function () { ev = null; take(q[1]); }).el.style.pointerEvents = 'none'; });
      // stroke a twin and she giggles
      var hihi = function (k) { return function () { ev = null; last = ''; tickle = k; sound('toot'); X.later(1100, function () { tickle = ''; }); }; }; [['hihiL', 'l', MIL], ['hihiR', 'r', TIL]].forEach(function (q) { K.hot(X, q[0], 76, q[2] - 9.500, 12, 12, 'Tickle ' + (q[1] === 'l' ? 'Milly' : 'Tilly'), hihi(q[1])).el.style.pointerEvents = 'none'; });
      // the sock on top of the basket, and the socks of each twin: things to throw
      var hand = X.g(st.sprite({ id: 'sock', html: face(), w: 13, h: 13, x: BX, y: BY - 16, z: 12, drag: 'free', label: 'A sock. Throw it up to Milly or down to Tilly' })), ends = {}, hold = null; hand.el.style.touchAction = 'none';
      ['l', 'r'].forEach(function (k) { ends[k] = X.g(st.sprite({ id: k === 'l' ? 'tailL' : 'tailR', html: '<div class="lk-hot"></div>', w: 10, h: 15, x: 50, y: k === 'l' ? 40 : 95, z: 11, drag: 'free', label: 'A sock of ' + (k === 'l' ? 'Milly' : 'Tilly') })); ends[k].el.style.touchAction = 'none'; });
      var seat = function () { hand.moveTo(BX, BY - 16, { jump: true }); if (left() > 0 && !X.won()) hand.show(); else hand.hide(); ['l', 'r'].forEach(function (k) { var sp = ends[k], w = Math.max(10, d[k] * wide(d.l, d.r, r.n)); sp.set({ html: '<div class="lk-hot"></div>', w: w, h: 15 }); sp.moveTo(16 + w / 2, (k === 'l' ? MIL : TIL) - 5.500, { jump: true }); if (d[k] > 0 && X.started()) sp.show(); else sp.hide(); }); };
      var who = function (y) { return y < 56 ? 'l' : y > 85 ? 'r' : null; };
      var grip = function (sp, from) {
        sp.el.addEventListener('pointerdown', function (e) { if (!live() || e.button > 0 || (from && !d[from]) || (!from && !left())) return; var p = st.toUnits(e.clientX, e.clientY); hold = { from: from, sp: sp, y0: p.y, x0: p.x, t: 0, over: null, off: false, on: null }; fresh(); });
        sp.el.addEventListener('pointermove', function (e) {
          if (!hold || hold.sp !== sp) return; var p = st.toUnits(e.clientX, e.clientY); if (!hold.off && (from ? Math.abs(p.y - hold.y0) > 5 : Math.hypot(p.x - hold.x0, p.y - hold.y0) > 3)) { hold.off = true; if (from) { take(from); sp.set({ html: face(), w: 13, h: 13 }); } X.draw(); st.changed(); } if (!hold.off) return; if (from) sp.moveTo(p.x, p.y, { jump: true });
          // holding a sock over a twin lets more and more of them hop out of the basket
          var k = from ? null : who(p.y); if (k !== hold.on) { hold.on = k; hold.t += 1; if (k) { var mine = hold, tick = hold.t, more = function () { if (hold !== mine || mine.t !== tick || left() <= 1 || !live()) return; give(k, [BX, BY - 14]); X.draw(); st.changed(); X.sk.after(170, more); }; if (!fx.calm && !X.demo) X.sk.after(420, more); } }
        });
        var drop = function (e) {
          if (!hold || hold.sp !== sp) return; var h = hold, p = st.toUnits(e.clientX, e.clientY), k; hold = null; if (from && !h.off && e.type === 'pointerup') { if (st.picked) st._pick(null); if (Math.abs(p.x - h.x0) > 6) hihi(from)(); else give(from, [BX, BY - 14]); } if (h.off && e.type !== 'pointercancel') { k = who(p.y) || (Math.abs(p.y - h.y0) > 5 && !from ? (p.y < h.y0 ? 'l' : 'r') : null); if (k) { give(k, null); fx.boom(st, 'star', tail(k)[0], tail(k)[1], { n: 6, size: 0.7 }); } } else if (h.off && from) give(from, null); X.draw(); seat(); st.changed();
        }; sp.el.addEventListener('pointerup', drop); sp.el.addEventListener('pointercancel', drop);
      }; grip(hand, null); grip(ends.l, 'l'); grip(ends.r, 'r');
      // a tap on a twin: she gets one from the basket
      K.touch(st, { x: 2, y: 30, w: 96, h: 25, z: 9, on: live, up: 'hihiL', down: 'hihiL', left: 'hihiL', right: 'hihiL', tap: function (x, y) { return x < 24 + d.l * wide(d.l, d.r, r.n) ? 'moreL' : null; } }); K.touch(st, { x: 2, y: 85, w: 96, h: 25, z: 9, on: live, up: 'hihiR', down: 'hihiR', left: 'hihiR', right: 'hihiR', tap: function (x) { return x < 24 + d.r * wide(d.l, d.r, r.n) ? 'more' : null; } });
      var PINK = '#f27fb2', SKYB = '#5aa9ec';
      return {
        picked: function () { hand.set({ html: face(), w: 13, h: 13 }); }, begin: function () { fx.boom(st, 'splash', 50, 70, { n: 30 }); },
        draw: function () {
          busy(); var s = '', k, g = X.started(), w = wide(d.l, d.r, r.n), eq = d.l === d.r, dif = Math.abs(d.l - d.r), won = X.won(), sad = ev === 'no'; if (g && !hold) seat();
          s += D.path('M3 27.500q46 5 94 0', 'none', 'stroke="#ffffff" stroke-width=".7"') + D.rect(1.500, 26, 1.600, 30, '#a86f3f', 0.600) + D.rect(96.900, 26, 1.600, 30, '#a86f3f', 0.600) + [['👕', 58], ['👖', 71], ['🧣', 83]].map(function (q, i) { return D.rect(q[1] - 2.400, 28.700, 0.900, 2.400, '#c98a52', 0.300) + D.rect(q[1] + 1.800, 28.700, 0.900, 2.400, '#c98a52', 0.300) + D.pic(q[0], q[1], 35, 10.500, 'opacity=".92"'); }).join(''); if (g) for (k = 0; k < Math.min(12, fly); k++) s += butterfly(10 + (k * 34 + 6) % 82, 27 + (k % 3) * 4, 0.340, k % 2 ? SKYB : PINK, k % 2 ? '🎩' : '🎀', X.pick());
          if (!g) { s += pillar(14, 110, 3, 7.200, { c: PINK, bow: '🎀', mood: 'wow', e: X.pick() }) + pillar(66, 110, 3, 7.200, { c: SKYB, bow: '🎩', mood: 'wow', e: X.pick() }); V.set(s); X.go(null); return; }
          if (cocoon >= 2) s += butterfly(26, 54, 1.800, PINK, '🎀', X.pick()) + butterfly(68, 107, 1.800, SKYB, '🎩', X.pick(), 'class="k-bob" style="animation-delay:-.6s"');
          else {
            var full = d.l + d.r === r.n; s += pillar(10.500, MIL, d.l, w, { c: PINK, bow: '🎀', e: X.pick(), last: last === 'l' ? d.l - 1 : -1, cold: sad ? Math.max(0, d.r - d.l) : 0, mood: tickle === 'l' ? 'sleep' : won || (full && eq) ? 'happy' : sad ? (d.l < d.r ? 'sad' : 'wow') : hold ? 'wow' : 'happy', dance: won || tickle === 'l' });
            s += pillar(10.500, TIL, d.r, w, { c: SKYB, bow: '🎩', e: X.pick(), last: last === 'r' ? d.r - 1 : -1, cold: sad ? Math.max(0, d.l - d.r) : 0, mood: tickle === 'r' ? 'sleep' : won || (full && eq) ? 'happy' : sad ? (d.r < d.l ? 'sad' : 'wow') : hold ? 'wow' : 'happy', dance: won || tickle === 'r' }); if (tickle) s += '<g class="k-pop">' + D.rect(20, (tickle === 'l' ? MIL : TIL) - 21, 22, 8.400, '#ffffff', 4) + D.path('M22 ' + ((tickle === 'l' ? MIL : TIL) - 14) + 'l-4 3 7 -1.400z', '#ffffff') + K.txt(31, (tickle === 'l' ? MIL : TIL) - 15, 'Hihihi!', 5, INK) + '</g>';
            // when it is not fair, a line stands where the shorter one ends
            if (sad || (won && !fx.calm)) { k = 10.500 + 5 + (Math.min(d.l, d.r) + 0.060) * w; s += D.line(k, MIL - 14, k, TIL + 1, won ? '#2f9e44' : '#ff7a1a', 0.900, 'stroke-dasharray="2 1.6" class="k-glow"'); }
            if (!won) s += basket(BX, BY, Math.max(0, left() - 1), X.pick());
          }
          V.set(s); s = ''; if (!won) s += P.plank(BX, BY - 4.400, 19, 5.600, left() ? left() + ' left' : 'empty!', 3.900); var show = X.teach >= 2 || X.help || won; s += '<g ' + (won ? 'class="k-pop"' : '') + '>' + D.rect(44, 61, 52, 13, '#fffaf0', 4, 'stroke="#c98a52" stroke-width=".9"') + K.txt(70, 70, show && d.l + d.r ? '<tspan fill="#c93a78">' + d.l + '</tspan> + <tspan fill="#2a78c0">' + d.r + '</tspan>' + (left() ? '' : ' = ' + r.n) : '? + ? = ' + r.n, 7.200, INK) + '</g>'; sign.set(s);
          // which way the next one could go
          s = X.teach >= 1 && !X.demo && !hold && left() > 0 && (X.teach >= 2 || !d.moved) ? [d.l <= d.r ? 'l' : 'r'] : []; X.go([70, 82, 48, 10.600], 'Same for both!'); if (X.arrow !== (s[0] || '')) { X.arrow = s[0] || ''; tip.set(X.arrow ? [0, 1].map(function (q) { var u = X.arrow === 'l', y = u ? 54 - q * 4 : 83 + q * 4; return '<g class="k-glow" style="animation-delay:' + q * 0.200 + 's">' + D.path('M' + (BX - 3.600) + ' ' + (y + (u ? 1.800 : -1.800)) + 'l3.600 ' + (u ? -3.600 : 3.600) + ' 3.600 ' + (u ? 3.600 : -3.600), 'none', 'stroke="#ffffff" stroke-width="2.800"') + D.path('M' + (BX - 3.600) + ' ' + (y + (u ? 1.800 : -1.800)) + 'l3.600 ' + (u ? -3.600 : 3.600) + ' 3.600 ' + (u ? 3.600 : -3.600), 'none', 'stroke="#ff7a1a" stroke-width="1.600"') + '</g>'; }).join('') : ''); }
        },
        point: function () { return X.started() && !hold && left() > 0 && (X.teach >= 2 || (X.teach >= 1 && !d.moved)) ? [BX, BY - 14] : null; },
        miss: function () {
          var hi = Math.max(d.l, d.r), lo = Math.min(d.l, d.r), up = d.l > d.r; ev = 'no'; X.say((up ? 'Tilly' : 'Milly') + ' has cold feet! ' + d.l + ' and ' + d.r + ', that is not fair!');
          X.later(4400, function () { ev = null; X.say(X.solo ? 'Are they just as long as each other?' : hi - lo === 2 ? 'Give one of ' + (up ? 'Milly’s' : 'Tilly’s') + ' socks to ' + (up ? 'Tilly' : 'Milly') + '!' : 'Pull socks off the long one and give them to her sister.'); }); X.later(9000, function () { X.say(X.askFor()); });
        },
        win: function () {
          var lastOne = !X.demo && X.index === X.total - 1; X.say(d.l + ' and ' + d.r + '. Just as long as each other!'); if (!X.demo) X.memo.fly = (X.memo.fly || 0) + 2; sound('ding'); [0, 1, 2, 3].forEach(function (i) { X.sk.after(150 * i, function () { fx.boom(st, 'petal', 20 + i * 20, i % 2 ? 46 : 100, { n: 10 }); }); });
          // the end: two caterpillars who had enough warm socks
          if (lastOne) X.sk.after(1700, function () { cocoon = 2; X.say('They had such warm feet ... look!'); fx.flash(st, 'rgba(255,255,255,.8)'); fx.boom(st, 'star', 26, 54, { n: 24 }); fx.boom(st, 'star', 68, 107, { n: 24 }); X.draw(); fx.finale(X, ['#ffb3d1', '#a9d4ff', '#ffd45c', '#ffffff']); });
        }
      };
    }
  });
})();
