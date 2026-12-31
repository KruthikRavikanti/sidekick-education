/* Sidekick game shell: soupdragon. Soup Dragon: which math does the story need? It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Chili, a small dragon in a chef's hat, cooks for knights. There are no plus or times buttons: how the child handles the soup IS the math, and it is
   played out for real, also when it does not fit the story (soup and knights in one pot is a bath, not a lunch).
   In the KITCHEN the child hangs a tool on the stove, then works with it: the big pot puts things together, the copy scoop gives the same scoop again and
   again, the bowls share fairly. Any tool can be used on any story:
     each: [4, 3, 4]        4 knights, each one gets 3/4 liter             copy scoop, 4 times        trap: the pot (4 + 3/4)
     mix: [4, 3, 4]         4 liters and 3/4 liter go together             big pot, both things in    trap: the copy scoop
     share: [3, 4]          3 liters shared equally by 4 knights           bowls, 3 liters poured     trap: the pot (3 + 4)
   At the FEAST there are no tools. The child grabs a one liter jug and decides where it goes: to one knight, into the rain pan (the same for everybody),
   or down the dragon's throat.
     feast: [3, 4]              3 liters shared equally by 4 knights. Any fair way counts.      trap: one jug each as far as they go
     feast: [5, 4], drinks: 1   5 liters, each of the 4 knights drinks 1. What is left?         trap: sharing it all
     feast: [5, 4], gulp: 2     the dragon drinks 2 first, then 4 knights share the rest.       trap: sharing it all, no gulp
     line: true                 (feast, also with gulp) first the child slides a red line to where the soup will end in every glass, then pours. So it says 7/4 before it sees it.
   Limits: 2 to 8 knights (share: 2 to 6), 2 to 7 liters, bottoms of a fraction 2 to 8, an answer up to 6 liters.
   Round keys: one of the lines above; teach, ask (the story, needed), why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), place ('kitchen' or 'hall'), greens (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, place = 'kitchen';
  var INK = '#3b1d2e', SOUP = ['#ff8f2e', '#ee4c37', '#ffc21f', '#74c043', '#a765d6', '#b9804f'], TUNIC = ['#e4483f', '#3d8fe0', '#f2b21b', '#46a758', '#9b5fd0', '#ef7fb0', '#22a6a0'], SKIN = ['#f3c9a6', '#8d5a3b', '#e0a878', '#c68a5e', '#5e3a26', '#f6d3b8', '#a9714a'];

  // ------------------------------------------------------------ the dragon, the knights, the soup
  // the head of the dragon, middle at 0, 0, about 40 wide and 34 tall, the hat goes up to -36. mood: happy, wow, yay, open (mouth wide open), sad
  var drake = function (x, y, s, mood, more) {
    var a = P.grad(['#8ff0b4', '#3cc08a', '#1f8f72'], 'ball'), b = P.grad(['#f3ffd9', '#c9efa8'], 'ball'), h = P.grad(['#ffffff', '#e3e6f2']), fin = P.grad(['#ffb36b', '#f2703f']), o = a.def + b.def + h.def + fin.def, open = mood === 'open';
    [-1, 1].forEach(function (k) { o += '<g transform="scale(' + k + ' 1)">' + D.path('M14 -6q8 -7 11 -4 -1 3 -3 4 3 1 3 4 -3 1 -5 0 1 3 -1 4.500 -4 0 -6 -3z', fin.url) + D.path('M8.500 -16q1 -8 6 -9 -.5 6 -1.500 11z', '#fff0c9', 'stroke="#d9b56c" stroke-width=".5"') + '</g>'; });
    o += D.path('M0 -20c10 0 16 6 16 15 0 6 3 8 3 13 0 6 -8 10 -19 10s-19 -4 -19 -10c0 -5 3 -7 3 -13 0 -9 6 -15 16 -15z', a.url) + D.oval(0, 8.500, 16, 8.600, b.url);
    o += D.oval(-5, 2.800, 1.300, 1, '#2c7a63') + D.oval(5, 2.800, 1.300, 1, '#2c7a63') + D.oval(-13, 4, 2.400, 1.500, '#ff8f8f', 'opacity=".55"') + D.oval(13, 4, 2.400, 1.500, '#ff8f8f', 'opacity=".55"');
    o += open ? D.oval(0, 11, 10.500, 8, '#7a1f33') + D.oval(0, 15.500, 6.500, 3, '#ff7d8e') + D.poly([[-8, 5.800], [-4.800, 4.300], [-6, 9]], '#ffffff') + D.poly([[8, 5.800], [4.800, 4.300], [6, 9]], '#ffffff')
      : mood === 'yay' ? D.path('M-9 7q9 3.500 18 0 -1 8.500 -9 8.500t-9 -8.500z', '#7a1f33') + D.path('M-4.500 14q4.500 -3.500 9 0 -4.500 2.600 -9 0z', '#ff7d8e') + D.poly([[-7, 7.700], [-4, 8.500], [-5.300, 11]], '#ffffff') + D.poly([[7, 7.700], [4, 8.500], [5.300, 11]], '#ffffff')
      : mood === 'wow' ? D.oval(0, 11.500, 3, 3.600, '#7a1f33') : mood === 'sad' ? D.path('M-5 12.500q5 -4 10 0', 'none', 'stroke="' + INK + '" stroke-width="1.300"')
      : D.path('M-9 8.500q9 7.500 18 0', 'none', 'stroke="' + INK + '" stroke-width="1.300"') + D.poly([[-6.500, 10.200], [-3.800, 11.400], [-5.200, 13.300]], '#ffffff');
    o += [-6, 6].map(function (e) { return D.oval(e, -6, 4.700, 5.500, '#ffffff') + (mood === 'yay' ? D.path('M' + (e - 3) + ' -5q3 -4 6 0', 'none', 'stroke="' + INK + '" stroke-width="1.400"') : D.oval(e + (e < 0 ? 0.7 : -0.7), -5.400, mood === 'wow' ? 1.700 : 2.700, mood === 'wow' ? 2 : 3.300, INK) + D.circ(e + 1.300, -7, 1.100, '#ffffff')); }).join('');
    o += D.path('M-10 -19q-7 -2 -5 -8.500 2 -5 7.500 -3.500 2.500 -5 7.500 -5t7.500 5q5.500 -1.500 7.500 3.500 2 6.500 -5 8.500z', h.url, 'stroke="#c9cede" stroke-width=".5"') + D.path('M-10.500 -21.500q10.500 -3 21 0v4.500q-10.500 -3 -21 0z', '#ffffff', 'stroke="#c9cede" stroke-width=".5"');
    return P.at(x, y, s, o, more);
  };
  // a knight, standing on x, y: 13 wide, 19 tall. o: mood, wet (only the head and the shoulders, in the soup)
  var knight = function (x, y, s, i, o) {
    o = o || {}; var c = TUNIC[i % 7], m = P.grad(['#f4f7ff', '#b9c3d8', '#7f8ba6'], 'ball'), t = P.grad([P.light(c, 0.25), c, P.dark(c, 0.2)]);
    return P.at(x, y, s, m.def + t.def + (o.wet ? '' : D.oval(0, 0.300, 6, 0.900, 'rgba(20,10,35,.25)')) + D.path('M-5.600 0q-.6 -6.500 5.600 -6.500t5.600 6.500z', t.url) + D.path('M0 -13.500q1 -7 7 -6.500 -1.500 1 -1.200 2.200 -2 .2 -2 2 -2 .2 -1.800 2.300z', c)
      + D.path('M-6.200 -5q-1.300 -11 6.200 -11t6.200 11q-6.200 2.400 -12.400 0z', m.url) + D.oval(0, -8.500, 4.500, 3.900, SKIN[i % 7]) + D.path('M-6 -11.200q6 -3 12 0', 'none', 'stroke="#6b7690" stroke-width=".8"') + P.face(0, -9, 0.660, o.mood || 'happy', INK), o.more);
  };
  // liters as words: 13/4 is "3 {1/4}". liters(num, den) adds the unit
  var gcd = function (a, b) { return b ? gcd(b, a % b) : a; }, mixed = function (n, d) { var g = gcd(n, d), w; n /= g; d /= g; w = Math.floor(n / d); return n % d ? (w ? w + ' ' : '') + '{' + (n % d) + '/' + d + '}' : String(w); };
  var liters = function (n, d) { return mixed(n, d) + (n <= d ? ' liter' : ' liters'); };
  // the same amount painted: a whole number and a stacked fraction, middle at x, y. Returns the svg
  var amount = function (x, y, n, d, z, c, unit) { var w = Math.floor(n / d), r = n % d, a = w || !r ? String(w).length * z * 0.62 : 0, f = r ? z * 0.62 * Math.max(String(r).length, String(d).length) * 0.8 + 1 : 0, u = unit ? unit.length * z * 0.42 + 1 : 0, x0 = x - (a + f + u) / 2; return (a ? K.txt(x0 + a / 2, y + z * 0.36, w, z, c) : '') + (r ? D.frac(x0 + a + f / 2 + 0.4, y - z * 0.05, r, d, z * 0.72, c) : '') + (unit ? K.txt(x0 + a + f + u / 2 + 0.6, y + z * 0.3, unit, z * 0.72, c) : ''); };
  // a one liter measuring jug standing on x, y (w wide, h tall, the liter mark is its rim). k of d parts are full, the parts show as lines
  var jug = function (x, y, w, h, k, d, c, t) {
    var g = P.grad([P.light(c, 0.3), c, P.dark(c, 0.14)]), i, f = Math.min(1, k / d) * (h - 1.400), s = g.def + D.oval(x, y + 0.400, w * 0.56, 1, 'rgba(20,10,35,.25)') + D.path('M' + (x + w / 2 - 0.4) + ' ' + (y - h * 0.8) + 'q' + w * 0.42 + ' -.5 ' + w * 0.36 + ' ' + h * 0.32 + 'q-.4 ' + h * 0.22 + ' ' + -w * 0.36 + ' ' + h * 0.24, 'none', 'stroke="#ffffff" stroke-width="1.500"') + D.rect(x - w / 2, y - h, w, h, 'rgba(255,255,255,.42)', 1.600, 'stroke="#ffffff" stroke-width=".8"');
    s += D.rect(x - w / 2 + 0.700, y - 0.700 - f, w - 1.400, f, g.url, 1) + (f ? D.oval(x, y - 0.700 - f, w / 2 - 0.8, 0.7, P.light(c, 0.45)) : ''); if (d > 1) for (i = 1; i < d; i++) s += D.line(x - w / 2 + 0.8, y - 0.700 - (h - 1.400) * i / d, x - w / 2 + w * 0.42, y - 0.700 - (h - 1.400) * i / d, INK, 0.4, 'opacity=".7"'); return s + (t || '');
  };
  var pan = function (x, y, w, h) { var g = P.grad(['#6d7591', '#3a405c', '#23273d']); return g.def + D.oval(x, y + 0.5, w * 0.5, 1.400, 'rgba(20,10,35,.3)') + D.path('M' + (x - w / 2) + ' ' + (y - h) + 'h' + w + 'q.6 ' + h * 0.7 + ' ' + -w * 0.14 + ' ' + h + 'h' + -w * 0.72 + 'q' + -w * 0.15 + ' ' + -h * 0.3 + ' ' + -w * 0.14 + ' ' + -h + 'z', g.url) + D.rect(x - w / 2 - 1.200, y - h - 1.200, w + 2.400, 2.600, '#7f88a6', 1.300); };
  // the three tools, drawn in a box 0 0 28 20
  var TOOL = {
    pot: [function () { return pan(14, 13.800, 15, 8.600) + D.path('M5.200 6.500q-2.600 .4 -1.600 3M22.800 6.500q2.600 .4 1.600 3', 'none', 'stroke="#7f88a6" stroke-width="1.200"') + D.path('M10.500 2.800q1.500 -1.200 0 -2.500M17 2.800q1.500 -1.200 0 -2.500', 'none', 'stroke="#ffffff" stroke-width=".8" opacity=".8"'); }, 'one big pot'],
    scoop: [function (c) { return [0, 7.400, 14.800].map(function (d, i) { return '<g opacity="' + [1, 0.8, 0.6][i] + '" transform="translate(' + d + ' 0)">' + D.path('M8.400 6.500l3 -6', 'none', 'stroke="#b8743d" stroke-width="1.400"') + D.path('M1.600 6.600h7.200q0 6.600 -3.600 6.600t-3.600 -6.600z', '#aab3cc') + D.oval(5.200, 6.600, 3.600, 1.200, c) + '</g>'; }).join(''); }, 'copy scoop'],
    bowls: [function (c) { return [0, 1, 2].map(function (i) { return D.path('M' + (1.800 + i * 8.600) + ' 6h7.200q0 6.600 -3.600 6.600t-3.600 -6.600z', '#fff7e8', 'stroke="#d8b98c" stroke-width=".4"') + D.oval(5.400 + i * 8.600, 6, 3.600, 1.100, c); }).join('') + D.path('M1.500 2.800q12.500 -4 25 0', 'none', 'stroke="' + c + '" stroke-width="1.300" stroke-dasharray=".2 2.400"'); }, 'fair bowls']
  };
  var toolFace = function (t, c, on) { return '<svg viewBox="0 0 28 20" style="width:100%;height:100%;overflow:visible">' + D.path('M14 -2.500v3', 'none', 'stroke="#6b3f1f" stroke-width="1"') + D.rect(0.3, -0.3, 27.400, 20, on ? '#ffe08a' : '#fff8ea', 3, 'stroke="' + (on ? '#e8890c' : '#d9b07a') + '" stroke-width="' + (on ? 1.100 : 0.6) + '"') + TOOL[t][0](c) + K.txt(14, 18.100, TOOL[t][1], 3.900, INK) + '</svg>'; };
  // Chili practices his fire. Every round it gets better
  var PUFF = ['Pfff. Only a little smoke.', 'Look, a spark!', 'A real flame! Like a candle!', 'He can make toast now!', 'WHOOOSH! What a fire!'];
  var fire = function (x, y, k) { if (!k) return D.oval(x, y + 5, 3, 2, '#ffffff', 'opacity=".7" class="k-rise"'); var h = 5 + k * 4.500, w = 3 + k * 1.800; return '<g class="k-grow" style="transform-origin:top">' + D.path('M' + x + ' ' + y + 'q' + -w * 1.700 + ' ' + h * 0.7 + ' 0 ' + h + 'q' + w * 1.700 + ' ' + -h * 0.3 + ' 0 ' + -h + 'z', '#ff7a1f') + D.path('M' + x + ' ' + y + 'q' + -w + ' ' + h * 0.5 + ' 0 ' + h * 0.72 + 'q' + w + ' ' + -h * 0.22 + ' 0 ' + -h * 0.72 + 'z', '#ffd23f') + '</g>'; };
  var party = function (X, x, y) { var k = X.index, st = X.stage; fx.boom(st, k < 2 ? 'smoke' : 'ember', x, y, { n: 12 + k * 14, size: 1 + k * 0.25 }); fx.boom(st, 'confetti', 50, 60, { n: 26 }); sound(k > 1 ? 'toot' : 'pop'); X.say(PUFF[Math.min(4, X.solo ? 4 : k)]); if (X.solo) X.sk.after(700, function () { fx.finale(X, ['#ff7a1f', '#ffd23f', '#ffffff']); }); };

  K.look('soupdragon', { world: 'none|none|0||wood|-2', host: '🐲', fx: 'splash',
    face: function (m) { return drake(50, 58, 1.900, m === 'yay' ? 'yay' : m === 'oh' ? 'wow' : 'happy'); },
    art: function (p) {
      var T = p.T, o = p.top, hall = place === 'hall', i, j, c = hall ? ['#2a2358', '#43397e', '#5a4a94'] : ['#e9b98a', '#f6d3a6', '#ffe6bf'], g = P.grad(c), s = g.def + '<rect width="100" height="' + T + '" fill="' + g.url + '"/>', stone = hall ? '#ffffff' : '#a9683a';
      for (j = 0; j * 9 < T; j++) for (i = -1; i < 7; i++) if ((i * 7 + j * 5) % 3) s += D.rect(i * 17 + (j % 2) * 8 + 0.6, j * 9 + 0.6, 15.800, 7.800, stone, 1.600, 'opacity="' + (hall ? 0.05 : 0.07 + ((i + j * 3) % 4) * 0.02) + '"');
      if (hall) {
        [20, 80].forEach(function (x) { var w = P.grad(['#0e1240', '#2c3f94']); s += w.def + D.path('M' + (x - 11) + ' ' + (o + 48) + 'v-40q0 -16 11 -20 11 4 11 20v40z', w.url, 'stroke="#8a78c9" stroke-width="1.600"') + D.line(x, o - 10, x, o + 48, '#8a78c9', 0.9) + D.line(x - 11, o + 14, x + 11, o + 14, '#8a78c9', 0.9); for (i = 0; i < 9; i++) s += D.circ(x - 9 + p.rnd() * 18, o - 2 + p.rnd() * 44, 0.250 + p.rnd() * 0.4, '#ffffff'); }); s += P.moon(84, o + 5, 3.600);
        [[50, '#e4483f']].forEach(function (b) { s += D.path('M' + (b[0] - 9) + ' ' + (o - 14) + 'h18v44l-9 -6 -9 6z', b[1]) + D.path('M' + (b[0] - 9) + ' ' + (o - 14) + 'h18v3h-18z', '#ffd23f') + drake(b[0], o + 9, 0.330, 'happy'); });
        s += P.glow(50, o + 70, 70, '#ffb35c', 0.35);
      } else {
        // a window with a mountain and pans on a rail
        var w2 = P.grad(['#7ccaf5', '#d6f1fb']); s += w2.def + D.path('M4 ' + (o + 6) + 'v-20q0 -11 12 -13 12 2 12 13v20z', w2.url, 'stroke="#8a5430" stroke-width="1.800"') + P.mountain(16, o + 5.500, 22, 15, '#8fa3cf') + D.line(16, o - 26, 16, o + 6, '#8a5430', 1) + D.rect(2, o + 5.500, 28, 2.200, '#b87a48', 0.8);
        s += D.line(56, o - 20, 98, o - 20, '#6b3f1f', 1.200); [[62, 4], [71, 3], [91, 3.600]].forEach(function (q) { s += D.line(q[0], o - 20, q[0], o - 14 - q[1] + 2, '#6b3f1f', 0.7) + D.circ(q[0], o - 11, q[1], '#c9774a') + D.circ(q[0], o - 11, q[1] * 0.7, '#e39a6b'); }); s += D.pic('🧄', 81, o - 14, 8);
        s += P.glow(70, o + 74, 46, '#ffb35c', 0.55);
      }
      var f = P.grad(hall ? ['#6a4a8a', '#3a2a5c'] : ['#c98d58', '#a76a3c']); return s + f.def + D.rect(0, o + 96, 100, T - o - 96, f.url) + D.rect(0, o + 95, 100, 1.600, hall ? '#8a6ab0' : '#e2ab74');
    } });

  // a number that glides to where it should be, for soup that rises. go(v) sets the new value, paint(now) draws
  var glide = function (V, paint) { var now = null, to = null, on = false; var step = function () { if (!V.sprite.el.isConnected) { on = false; return; } now = now.map(function (v, i) { return Math.abs(to[i] - v) < 0.004 ? to[i] : v + (to[i] - v) * 0.16; }); paint(now); if (now.some(function (v, i) { return v !== to[i]; })) window.requestAnimationFrame(step); else on = false; };
    return function (v) { to = v.slice(); if (!now || now.length !== v.length || fx.calm) { now = v.slice(); paint(now); return; } if (!on) { on = true; window.requestAnimationFrame(step); } }; };
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, times = function (n, step) { var a = [], i; for (i = 0; i < n; i++) a.push(typeof step === 'function' ? step(i) : step); return a; };

  /* ================================================================ the kitchen: hang a tool on the stove, then use it */
  var RIGHT = { each: 'scoop', mix: 'pot', share: 'bowls' }, SLIP = { each: 'pot', mix: 'scoop', share: 'pot' };
  var need = function (r) { return r.kind === 'each' ? { a: 0, b: r.n } : r.kind === 'mix' ? { a: 1, b: 1 } : { a: 0, b: r.w }; }, count = function (d, k) { return d.log.filter(function (v) { return v === k; }).length; };
  function kitchen(X) {
    var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 26, 100, 96, 3), L = K.view(X, 0, 26, 100, 96, 4), F = K.view(X, 0, 26, 100, 96, 5), c = function () { return SOUP[X.memo.kind]; }, TX = 50, TW = 38, TOP = 50, BOT = 89, live = function () { return X.started() && !X.won(); };
    // how much one go of the soup is: num of den liters
    var unit = function () { return r.kind === 'share' ? [d.tool === 'bowls' ? 1 : r.w, 1] : [r.a, r.b]; };
    var cap = Math.max(2, r.kind === 'each' ? Math.ceil(r.n * r.a / r.b) + 1 : r.w + 1), uy = (BOT - TOP - 3) / cap, folk = r.kind === 'mix' ? 0 : r.n, bowlsN = folk || 3;
    var level = function () { var u = unit(), b = count(d, 'b'), a = count(d, 'a'); return d.tool === 'pot' ? (r.kind === 'mix' ? r.w * a : 0) + u[0] / u[1] * b : d.tool === 'scoop' ? u[0] / u[1] * b : d.tool === 'bowls' ? ((r.kind === 'mix' ? r.w * a : 0) + u[0] / u[1] * b) / bowlsN : 0; };
    // the soup itself: in the tank, with one band for each scoop, or in all bowls at once
    var BW = 54 / bowlsN, bx = function (i) { return 42.500 + BW * (i + 0.5); }, gw = Math.min(10, BW - 1.800), bcap = r.kind === 'share' ? Math.max(1, Math.ceil(r.w / r.n)) : 1, GH = 26;
    var pour = glide(L, function (v) {
      if (!X.started() || !d.tool) { L.set(''); return; } var h = v[0], col = c(), g = P.grad([P.light(col, 0.25), col, P.dark(col, 0.12)]), s = g.def, i, y;
      if (d.tool === 'bowls') { for (i = 0; i < bowlsN; i++) { y = Math.min(1.040, h / bcap) * (GH - 1.500); if (y > 0) s += D.rect(bx(i) - gw / 2 + 0.7, BOT - 0.8 - y, gw - 1.400, y, g.url, 0.8) + D.oval(bx(i), BOT - 0.8 - y, gw / 2 - 0.8, 0.7, P.light(col, 0.45)); } L.set(s); return; }
      var full = Math.min(cap + 0.150, h), u = unit(), each = d.tool === 'scoop' ? u[0] / u[1] : 0; if (full > 0) { s += D.path('M' + (TX + 0.8) + ' ' + (BOT - full * uy) + 'h' + (TW - 1.600) + 'V' + (BOT - 3) + 'q0 2.200 -3 2.200h' + -(TW - 7.600) + 'q-3 0 -3 -2.200z', g.url); if (each) for (i = 1; i * each < full - 0.01; i += 2) { y = Math.min(full, (i + 1) * each); s += D.rect(TX + 0.8, BOT - y * uy, TW - 1.600, (y - i * each) * uy, '#ffffff', 0, 'opacity=".28"'); } s += D.oval(TX + TW / 2, BOT - full * uy, TW / 2 - 0.8, 1.500, P.light(col, 0.4)); } if (h > cap + 0.150) s += D.path('M' + (TX - 1) + ' ' + (TOP + 3) + 'q-3 14 -1.500 40h-6q12 5 58 1 -4 -4 -8 -2 1 -24 -1 -39z', col, 'opacity=".9"'); L.set(s);
    });
    // -------- the three tools on their hooks, the two things of the story, one place to drop
    st.zone({ id: 'stove', x: 41, y: 27, w: 57, h: 66, look: 'ghost', layout: 'free', label: 'The stove', showLabel: false, z: 2, accepts: function (sp) { return sp.kind === 'tool' || !!d.tool; }, onDrop: drop, onReject: function () { X.say('First a tool! Drag one to the stove.'); sound('no'); } });
    st.zone({ id: 'shelf', x: 2, y: 27, w: 36, h: 66, look: 'ghost', layout: 'free', label: 'The counter', showLabel: false, z: 1, accepts: 'tool', onDrop: drop });
    var tools = {}; ['pot', 'scoop', 'bowls'].forEach(function (t, i) { tools[t] = X.g(st.sprite({ id: t, html: toolFace(t, c()), w: 27, h: 19.300, x: 15 + i * 28.500, y: 113.500, z: 9, drag: true, kind: 'tool', label: TOOL[t][1] })); });
    var A = X.g(st.sprite({ id: 'one', html: '', w: 34, h: 30, x: 20, y: 44, z: 9, drag: true, kind: 'thing', value: 'a', label: folk ? 'The knights' : 'The kettle' })), B = X.g(st.sprite({ id: 'two', html: '', w: 28, h: 28, x: 20, y: 78, z: 9, drag: true, kind: 'thing', value: 'b', label: 'The soup' }));
    // a tap does the same as carrying it to the stove, there is only one place to go
    [tools.pot, tools.scoop, tools.bowls, A, B].forEach(function (sp) { var from = null, slid = false; sp.el.addEventListener('pointerdown', function (e) { from = [e.clientX, e.clientY]; slid = false; }); sp.el.addEventListener('pointermove', function (e) { if (from && Math.abs(e.clientX - from[0]) + Math.abs(e.clientY - from[1]) > 7) slid = true; });
      sp.el.addEventListener('click', function () { if (slid || st.locked || !X.started() || X.won()) return; if (st.picked) st._pick(null); if (sp.kind !== 'tool' && !d.tool) { X.say('First a tool! Which one fits the story?'); sound('no'); return; } drop(sp); st.changed(); }); });
    X.key('back', '↩', 94.500, 10.500, false, 'Take the last one back', function () { if (!d.log.length) { if (!d.tool) sound('no'); d.tool = ''; d.moved = false; return; } d.log = d.log.slice(0, -1); d.moved = d.log.length > 0; sound('tick'); }, 5, 113.500);
    function drop(sp) {
      sp.home(); sp.moveTo(sp.homeX, sp.homeY, { jump: true }); X.act(function () {
        if (sp.kind === 'tool') { if (d.tool === sp.id) return; d.tool = sp.id; d.log = []; d.moved = false; sound('ding'); fx.boom(st, 'dust', 69, 86, { n: 10 }); return; }
        var v = sp.value; if (!can(v)) { sound('no'); return; } d.log = d.log.concat([v]); d.moved = true; var people = v === 'a' && folk; sound(people ? 'toot' : 'pop'); fx.boom(st, 'splash', 69, d.tool === 'bowls' ? 66 : Math.max(TOP, BOT - level() * uy), { n: people ? 40 : 22, size: people ? 1.300 : 0.9, colors: [c(), P.light(c(), 0.4), '#ffffff'] }); if (people) fx.shake(st, 0.8);
        if (d.tool === 'scoop' && level() > cap + 0.150) { sound('no'); fx.shake(st, 1.200); }
      })(sp);
    }
    // what can still go in: the scoop never runs out, everything else is there once
    function can(v) { if (!d.tool) return false; if (v === 'a') return !count(d, 'a') && (d.tool === 'pot' || (d.tool === 'bowls' && !folk)); return d.tool === 'scoop' ? count(d, 'b') < 9 : count(d, 'b') < (d.tool === 'bowls' && r.kind === 'share' ? r.w : 1); }
    var box = function (w, h, s) { return '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%;height:100%;overflow:visible">' + s + '</svg>'; };
    var crowd = function (x, y, w, mood, s) { var per = folk > 6 ? 4 : folk > 4 ? 3 : folk > 3 ? 2 : folk, rows = Math.ceil(folk / per), o = '', i, z = folk > 6 ? 0.62 : s || (rows > 1 ? 0.78 : 1); for (i = 0; i < folk; i++) { var row = Math.floor(i / per), m = Math.min(per, folk - row * per); o += knight(x + ((i % per) - (m - 1) / 2) * w / per, y + (row - rows + 1) * 15, z, i, { mood: mood(i) }); } return o; };
    var things = function () {
      var u = unit(), col = c(), b = count(d, 'b'), a = count(d, 'a'), fed = d.tool === 'scoop' && (X.teach >= 1 || X.help || X.won()), s = '', i;
      if (folk) A.set({ html: box(34, 30, crowd(17, 29.500, 33, function (i) { return X.won() ? 'happy' : fed ? (i < b ? 'happy' : 'sad') : 'happy'; }) + (fed ? times(Math.min(b, folk), function (k) { var per = folk > 6 ? 4 : folk > 4 ? 3 : folk > 3 ? 2 : folk, rows = Math.ceil(folk / per), row = Math.floor(k / per), m = Math.min(per, folk - row * per), x = 17 + ((k % per) - (m - 1) / 2) * 33 / per, y = 29.500 + (row - rows + 1) * 15; return D.path('M' + (x - 3) + ' ' + (y - 3.200) + 'h6q0 4 -3 4t-3 -4z', '#fff7e8', 'stroke="#b98a55" stroke-width=".4"') + D.oval(x, y - 3.200, 3, 0.9, col); }).join('') : '')), w: 34, h: 30 });
      else A.set({ html: box(34, 30, pan(17, 29, 24, 17) + D.oval(17, 11.500, 11, 1.600, col) + D.rect(7.500, 16, 19, 8.500, '#fff8ea', 1.600) + K.txt(17, 22.200, r.w + ' liters', 4.600, INK)), w: 34, h: 30 });
      if (r.kind === 'share') { var left = d.tool === 'scoop' ? r.w : r.w - (d.tool === 'bowls' ? b : b * r.w), per2 = r.w > 4 ? 4 : 3, z2 = r.w > 3 ? 1 : 1.250; for (i = 0; i < left; i++) { var rw = Math.floor(i / per2), rows2 = Math.ceil(left / per2), mm = Math.min(per2, left - rw * per2); s += jug(14 + ((i % per2) - (mm - 1) / 2) * 7.600 * z2 - 0.8, 27.300 - (rows2 - 1 - rw) * 13.200, 5.200 * z2, 11.800 * z2, 1, 1, col, K.txt(14 + ((i % per2) - (mm - 1) / 2) * 7.600 * z2 - 0.8, 23.300 - (rows2 - 1 - rw) * 13.200, '1 L', 2.900 * z2, '#ffffff')); } B.set({ html: box(28, 28, s), w: 28, h: 28 }); }
      else B.set({ html: box(28, 28, (d.tool === 'scoop' ? D.path('M20 8l6 -8', 'none', 'stroke="#b8743d" stroke-width="2.200"') : '') + jug(12.500, 27.300, 15, 25, u[0], u[1], col, D.rect(8, 11.700, 9.400, 10.600, '#fff8ea', 1.600, 'opacity=".94"') + D.frac(12.700, 16.900, u[0], u[1], 4.600, INK))), w: 28, h: 28 });
      A.el.style.opacity = (d.tool === 'pot' || (d.tool === 'bowls' && (folk || a))) && (folk && d.tool === 'bowls' || a) ? 0 : 1; B.el.style.opacity = d.tool !== 'scoop' && !can('b') && d.tool ? 0 : 1; A.el.style.pointerEvents = d.tool && !can('a') ? 'none' : ''; B.el.style.pointerEvents = d.tool && !can('b') ? 'none' : '';
    };
    X.warm(st);
    return {
      draw: function () {
        X.before(); if (!X.started()) return; var done = X.won(), show = X.teach >= 2 || X.help || done, s = '', f = '', i, col = c(), a = count(d, 'a'), b = count(d, 'b'), u = unit(), bath = d.tool === 'pot' && folk && a;
        Object.keys(tools).forEach(function (t) { var key = t + (d.tool === t) + col; if (tools[t].was !== key) { tools[t].was = key; tools[t].set({ html: toolFace(t, col, d.tool === t), w: 27, h: 19.300 }); } }); things();
        s += D.rect(2, 101.600, 86, 1.500, '#6b3f1f', 0.7);
        var mood = done ? (X.index > 1 ? 'open' : 'yay') : bath || level() > cap ? 'wow' : 'happy';
        if (!d.tool) { s += D.rect(44, 47, 51, 45, 'rgba(255,255,255,.28)', 5, 'stroke="#ffffff" stroke-width="1" stroke-dasharray="3 2.200"') + drake(69.500, 60, 0.8, 'happy') + P.plank(69.500, 84, 42, 7.500, 'Which tool?', 5); }
        else if (d.tool === 'bowls') {
          s += drake(69.500, 40, 0.500, mood); for (i = 0; i < bowlsN; i++) { if (folk) s += knight(bx(i), 66, Math.min(0.9, BW / 13), i, { mood: done ? 'happy' : b && level() < 0.250 ? 'sad' : 'happy' }); s += D.rect(bx(i) - gw / 2, BOT - GH, gw, GH, 'rgba(255,255,255,.4)', 1.600, 'stroke="#ffffff" stroke-width=".8"'); }
          for (i = 0; i < bowlsN; i++) { var parts = r.kind === 'share' ? r.n * bcap : 1, k; for (k = 1; k < parts; k++) if (show || k % r.n === 0) f += D.line(bx(i) - gw / 2 + 0.6, BOT - 0.8 - (GH - 1.500) * k / parts, bx(i) - gw / 2 + (k % r.n ? gw * 0.36 : gw - 0.6), BOT - 0.8 - (GH - 1.500) * k / parts, INK, k % r.n ? 0.35 : 0.6, 'opacity=".75"'); f += D.path('M' + (bx(i) - gw / 2 + 1.200) + ' ' + (BOT - GH + 2) + 'v' + (GH - 6), 'none', 'stroke="#ffffff" stroke-width=".8" opacity=".6"'); }
          s += D.rect(42, BOT + 0.5, 55, 2.600, '#8a5430', 1); if (!folk) f += D.pic('🦗', 69.500, 60, 9, 'class="k-bob"') + P.plank(69.500, 53, 28, 5.400, 'nobody here', 4); if (r.kind === 'each' && b) f += D.pic('🔎', bx(Math.floor(bowlsN / 2)) + 1.500, 84, 13, 'class="k-pop"');
          if (r.kind === 'share') f += b && (show) ? P.plank(69.500, 96.800, 46, 7.200) + amount(69.500, 96.800, b, r.n, 5, INK, 'L in each') : '';
        } else {
          s += [0, 1, 2, 3, 4].map(function (k2) { return D.path('M' + (54 + k2 * 7.500) + ' 95q-4 -4.500 0 -8 4 3.500 0 8z', k2 % 2 ? '#ffb52e' : '#ff7a1f', 'class="k-glow"'); }).join('') + drake(69, 42, 0.560, mood);
          s += D.rect(TX - 1.400, TOP - 1.500, TW + 2.800, BOT - TOP + 2.900, '#454c69', 4) + D.rect(TX - 3, TOP - 2.600, TW + 6, 3.200, '#7f88a6', 1.600) + D.rect(TX + 0.7, TOP + 1, TW - 1.400, BOT - TOP - 1, '#eaf3fb', 2.400);
          for (i = 0; i <= cap; i++) f += K.txt(TX - 3.200, BOT - i * uy + 1.400, i, 4, '#ffffff', 'middle', ' stroke="' + INK + '" stroke-width="1.200" paint-order="stroke"'); f += K.txt(TX + TW + 5, TOP + 2.200, 'L', 4, '#ffffff', 'middle', ' stroke="' + INK + '" stroke-width="1.200" paint-order="stroke"');
          if (r.kind !== 'share' && !bath) for (i = 1; i < cap * r.b; i++) if (i % r.b === 0 || show || X.teach >= 1) f += D.line(TX + 1, BOT - i * uy / r.b, TX + (i % r.b ? 5 : TW - 1), BOT - i * uy / r.b, INK, i % r.b ? 0.45 : 0.5, i % r.b ? '' : 'opacity=".45" stroke-dasharray="1.500 1.200"');
          if (bath) { for (i = 0; i < folk; i++) f += '<g class="k-bob" style="animation-delay:' + i * -0.37 + 's">' + knight(TX + TW * (i + 0.5) / folk, TOP + 12 + (i % 2) * 5, Math.min(0.95, TW / folk / 8.600), i, { wet: true, mood: i % 2 ? 'happy' : 'wow' }) + '</g>'; f += D.path('M' + (TX + 0.8) + ' ' + (TOP + 14) + 'q3 -2 6 0t6 0 6 0 6 0 6 0 6 0V' + (BOT - 1) + 'h-36.400z', b ? col : '#bfe3f5') + D.pic('🦆', TX + TW - 6, TOP + 11, 9, 'class="k-bob"'); }
          var t = d.tool === 'scoop' && b ? 1 : 0; if (t) f += P.plank(69, 96.800, show && level() <= cap ? 50 : 28, 7.200, show && level() <= cap ? null : b + (b === 1 ? ' scoop' : ' scoops'), 4.600) + (show && level() <= cap ? K.txt(47, 98.500, b + (b === 1 ? ' scoop' : ' scoops'), 4.400, INK, 'start') + amount(83, 96.800, b * u[0], u[1], 4.600, INK, 'L') : '');
          if (d.tool === 'pot' && r.kind === 'mix' && b && a && show) f += P.plank(69, 96.800, 30, 7.200) + amount(69, 96.800, r.w * r.b + r.a, r.b, 5, INK, 'liters');
        }
        if (done) f += d.tool === 'bowls' ? fire(69.500, 46, X.index) : fire(69, 49, X.index);
        V.set(s); F.set(f); pour([level()]);
      },
      point: function () { var t = RIGHT[r.kind], n = need(r); if (X.teach < 2 && !X.help) return null; if (d.tool !== t && !X.help) return null; if (d.tool !== t) return [tools[t].homeX + 5, 118]; if (count(d, 'a') < n.a) return [26, 52]; var b = count(d, 'b'); return b < n.b ? [24, 84] : b > n.b ? [94, 118] : null; },
      miss: function () { if (d.tool === 'pot' && folk && count(d, 'a')) { fx.boom(st, 'bubble', 69, 60, { n: 16 }); fx.shake(st, 0.7); } else fx.boom(st, 'smoke', 69, 40, { n: 8 }); },
      win: function () { party(X, 69, 52); }
    };
  }

  /* ================================================================ the feast: where does each jug go? */
  // what each knight has, in parts of a liter (n knights: one jug in the rain pan is 1 part for each, a whole jug is n parts)
  var cups = function (r, d) { var a = times(r.n, 0), i; d.log.forEach(function (v) { if (v === 'rain') for (i = 0; i < r.n; i++) a[i] += 1; else if (v !== 'maw') a[+v.slice(1)] += r.n; }); return a; }, even = function (a) { return a.every(function (v) { return v === a[0]; }); };
  var leftOf = function (r, d) { return r.w - d.log.length; };
  function feast(X) {
    var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 26, 100, 96, 3), L = K.view(X, 0, 26, 100, 96, 5), F = K.view(X, 0, 26, 100, 96, 6), c = function () { return SOUP[X.memo.kind]; }, n = r.n, W = 87 / n, kx = function (i) { return 1 + W * (i + 0.5); }, cap = Math.max(2, Math.ceil(r.w / n) + (r.w > n ? 1 : 0)), GT = 74, GB = 110, gw = Math.min(16, W - 4), uh = (GB - GT - 1.500) / cap, rain = null;
    var pour = glide(L, function (v) { var s = '', col = c(), g = P.grad([P.light(col, 0.28), col, P.dark(col, 0.12)]), i; if (!X.started()) return; s += g.def; for (i = 0; i < n; i++) { var h = Math.min(cap + 0.02, v[i] / n) * uh; if (h > 0.02) s += D.rect(kx(i) - gw / 2 + 0.8, GB - 0.9 - h, gw - 1.600, h, g.url, 1) + D.oval(kx(i), GB - 0.9 - h, gw / 2 - 0.9, 1, P.light(col, 0.45)); } L.set(s); });
    var add = function (v) { return function (sp) { sp.home(); sp.moveTo(sp.homeX, sp.homeY, { jump: true }); X.act(function () {
      if (sp.used) return; if (r.line && !d.g) { X.say('First the red line! How high will the soup come for each?'); sound('no'); return; } if (v.charAt(0) === 'k' && cups(r, d)[+v.slice(1)] + n > cap * n) { X.say('That glass is full!'); sound('no'); return; } if (v === 'rain' && Math.max.apply(null, cups(r, d)) + 1 > cap * n) { X.say('A glass is full already!'); sound('no'); return; }
      sp.used = true; d.log = d.log.concat([v]); d.who = d.who.concat([sp.value]); d.moved = true; var i, k = +v.slice(1);
      if (v === 'maw') { sound('chop'); fx.boom(st, 'splash', 87, 44, { colors: [c(), '#ffffff'], n: 18 }); fx.note(st, 82, 34, 'Gulp!', '#ffffff'); } else if (v === 'rain') { sound('pop'); for (i = 0; i < n; i++) fx.boom(st, 'splash', kx(i), 88, { n: 7, size: 0.6, colors: [c(), P.light(c(), 0.5)] }); rain = Date.now(); X.sk.after(520, function () { if (Date.now() - rain >= 500) { rain = null; X.draw(); } }); } else { sound('ding'); fx.boom(st, 'splash', kx(k), 82, { n: 20, colors: [c(), '#ffffff'] }); }
    })(sp); }; };
    st.zone({ id: 'rain', x: 1, y: 46.500, w: 87, h: 12, look: 'ghost', layout: 'free', label: 'The rain pan: the same for everybody', showLabel: false, z: 2, accepts: 'jug', onDrop: add('rain') });
    st.zone({ id: 'maw', x: 76, y: 27, w: 22, h: 17, look: 'ghost', layout: 'free', label: 'The dragon', showLabel: false, z: 2, accepts: 'jug', onDrop: add('maw') });
    times(n, function (i) { st.zone({ id: 'k' + i, x: 1 + W * i + 0.8, y: 63, w: W - 1.600, h: 50, look: 'ghost', layout: 'free', label: 'Knight ' + (i + 1), showLabel: false, z: 2, accepts: 'jug', onDrop: add('k' + i) }); });
    var step = Math.min(11, 70 / r.w), jugs = times(r.w, function (i) { return X.g(st.sprite({ id: 'jug' + (i + 1), html: '', w: 10, h: 14, x: 4 + step * (i + 0.5), y: 36.500, z: 12, drag: true, kind: 'jug', value: i, label: 'One liter of soup' })); });
    X.key('back', '↩', 94, 10.500, false, 'Take the last jug back', function () { if (!d.log.length) { sound('no'); return; } jugs[d.who[d.who.length - 1]].used = false; d.log = d.log.slice(0, -1); d.who = d.who.slice(0, -1); d.moved = d.log.length > 0; sound('tick'); }, 5, 104);
    // the red line: the child says how much each one gets, before there is any soup to look at
    var WL = r.w - (r.gulp || 0), ly = function (g) { return GB - 0.9 - g * uh / n; }, setLine = function (g) { if (d.log.length && !d.seen) { X.say('The soup is in already. Take it back first.'); sound('no'); return; } g = Math.max(0, Math.min(cap * n, g)); if (g === d.g) { sound('no'); return; } d.g = g; sound('tick'); };
    if (r.line) { X.key('gup', '▲', 94, 10.500, false, 'The red line one part up', function () { setLine(d.g + 1); }, 5, 74, 12); X.key('gdn', '▼', 94, 10.500, false, 'The red line one part down', function () { setLine(d.g - 1); }, 5, 88, 12);
      K.touch(st, { x: 0.500, y: GT - 1, w: 87, h: GB - GT + 3, z: 8, dir: 'v', on: function () { return X.started() && !X.won() && (!d.log.length || d.seen); }, at: function () { return d.g ? null : [kx(0), GB - 3]; }, value: function () { return d.g; }, want: function (x, y) { return Math.max(0, Math.min(cap * n, Math.round((GB - 0.9 - y) * n / uh))); }, set: function (v) { setLine(v); X.say(X.askFor()); X.draw(); st.changed(); } }); }
    X.warm(st);
    return {
      draw: function () {
        X.before(); if (!X.started()) return; var done = X.won(), show = !r.line && X.teach >= 2 || X.help || done, a = cups(r, d), left = leftOf(r, d), col = c(), s = '', f = '', i, k, fed = count(d, 'maw'), fair = even(a);
        jugs.forEach(function (j, q) { if (d.who.indexOf(q) >= 0) j.hide(); else j.show(); var key = col; if (j.was !== key) { j.was = key; j.set({ html: '<svg viewBox="0 0 10 14" style="width:100%;height:100%;overflow:visible">' + jug(4.400, 13.400, 7, 12.600, 1, 1, col, K.txt(4.400, 9, '1 L', 3.500, '#ffffff')) + '</svg>', w: 10, h: 14 }); } });
        s += D.rect(1, 43.300, 73, 1.900, '#c98d58', 0.8) + drake(87, 37, 0.400, done ? (X.index > 1 ? 'open' : 'yay') : r.gulp && fed < r.gulp ? 'open' : fed ? 'yay' : 'happy');
        // the rain pan: one spout over every knight, so it can only be fair
        var g = P.grad(['#e9eefb', '#a9b4cf', '#7b87a8']); s += g.def + D.rect(1, 48, 87, 6.500, g.url, 2.600) + D.rect(2.500, 48.700, 84, 1.400, '#ffffff', 0.7, 'opacity=".7"') + K.txt(44.500, 53.200, 'the same for everybody', 4, INK);
        for (i = 0; i < n; i++) { s += D.path('M' + (kx(i) - 2.400) + ' 54.300h4.800l-.9 3h-3z', '#7b87a8'); if (rain) f += D.path('M' + kx(i) + ' 57.500V' + (GB - 3), 'none', 'stroke="' + col + '" stroke-width="1.800" stroke-dasharray="4 1.500" class="k-glow"'); }
        for (i = 0; i < n; i++) { var most = Math.max.apply(null, a), mood = done ? 'happy' : !d.log.length ? 'happy' : a[i] < most ? 'sad' : a[i] ? 'happy' : 'happy'; s += (done ? '<g class="k-bob" style="animation-delay:' + i * -0.4 + 's">' : '<g>') + knight(kx(i), 77, Math.min(1.080, W / 14), i, { mood: mood }) + '</g>' + D.rect(kx(i) - gw / 2, GT, gw, GB - GT, 'rgba(255,255,255,.66)', 2.200, 'stroke="#ffffff" stroke-width="1"'); }
        s += D.rect(-1, GB, 102, 3, '#c98d58', 1) + D.rect(-1, GB + 2.600, 102, 9, '#8a5430', 0);
        for (i = 0; i < n; i++) {
          for (k = 1; k < cap * n; k++) if (k % n === 0 || show || r.line || X.teach >= 1) f += D.line(kx(i) - gw / 2 + 0.7, GB - 0.9 - k * uh / n, kx(i) - gw / 2 + (k % n ? gw * 0.3 : gw - 0.7), GB - 0.9 - k * uh / n, INK, k % n ? 0.4 : 0.6, 'opacity=".7"');
          for (k = 1; k < cap; k++) f += K.txt(kx(i) + gw / 2 - 1.200, GB - 1.900 - k * uh, k + ' L', 3.700, INK, 'end'); f += D.path('M' + (kx(i) + gw / 2 - 1.800) + ' ' + (GT + 3) + 'v9', 'none', 'stroke="#ffffff" stroke-width=".9" opacity=".7"');
          if (a[i] && show) f += D.rect(kx(i) - 5.500, GB + 3.200, 11, 8, '#fff8ea', 1.600) + amount(kx(i), GB + 7.200, a[i], n, 5, INK); else if (a[i] && r.line) f += D.rect(kx(i) - 4, GB + 3.200, 8, 8, '#fff8ea', 1.600) + K.txt(kx(i), GB + 9, '?', 5.600, INK); else if (!a[i] && d.log.length && !done && a.some(function (v) { return v; })) f += D.pic('🥄', kx(i), GB - 9, Math.min(9, gw), 'class="k-shake"');
        }
        if (r.kind === 'left' && done) f += D.rect(1, 27.500, 72, 17, 'none', 3, 'stroke="#ffe27a" stroke-width="1.200" class="k-glow"');
        if (r.line && d.g) f += D.line(1.500, ly(d.g), 87.500, ly(d.g), '#e8402f', 1, 'stroke-dasharray="2.200 1.300"') + D.rect(kx(0) - 6, Math.max(GT - 8, ly(d.g) - 9.200), 12, 8.200, '#e8402f', 2, 'stroke="#ffffff" stroke-width=".6"') + amount(kx(0), Math.max(GT - 3.900, ly(d.g) - 5.100), d.g, n, 4.800, '#ffffff');
        if (done) f += fire(87, 42, X.index);
        V.set(s); F.set(f); pour(a);
      },
      point: function () { var a = cups(r, d), left = leftOf(r, d), q = jugs.filter(function (j) { return !j.used; })[0]; if (r.line && d.g !== WL && (X.help || !d.g || (d.seen && good(r, d)))) return d.log.length && !d.seen ? [94, 109] : (X.help || d.seen) && d.g > WL ? [95, 92] : [95, 78]; if (good(r, d)) return null; if (!q || (r.kind !== 'left' && !even(a))) return [94, 109]; return [q.homeX + 3, 43]; },
      miss: function () { d.seen = true; fx.boom(st, 'smoke', 87, 40, { n: 8 }); fx.shake(st, 0.5); }, win: function () { party(X, 87, 44); }
    };
  }
  var good = function (r, d) { var a = cups(r, d), m = count(d, 'maw'), left = leftOf(r, d); return r.kind === 'left' ? !m && left === r.w - r.n * r.drinks && a.every(function (v) { return v === r.drinks * r.n; }) : m === (r.gulp || 0) && !left && even(a); };

  // -------- the warm-up: throw the vegetable you picked into the pot, three times
  var warm = function (X) { return function (st) { var W = K.view(X, 15, 36, 70, 60, 3, true), face = function (n) { return '<svg viewBox="0 0 70 60" style="pointer-events:none;width:100%;height:100%;overflow:visible">' + inner(n) + '</svg>'; }, inner = function (n) { var c = SOUP[X.memo.kind]; return drake(35, 26, 0.95, n > 1 ? 'yay' : n ? 'wow' : 'happy') + pan(35, 59, 46, 24) + D.oval(35, 34.500, 22, 3.200, n ? c : '#bfe3f5') + times(n || 0, function (k) { return D.pic(X.pick(), 24 + k * 11, 33.500 + (k % 2) * 1.200, 9, 'class="k-bob"'); }).join(''); };
    X.before = function () { W.set(X.step() === 0 ? P.at(15, 36, 1, inner(0)) : ''); };
    X.play({ html: face(0), w: 70, h: 60, x: 50, y: 66, label: 'The soup pot', hand: [60, 90], onTap: function (n, sp) { sp.set({ html: face(n), w: 70, h: 60 }); fx.boom(st, 'splash', 50, 70, { n: 24, colors: [SOUP[X.memo.kind], '#ffffff'] }); } }); }; };

  S.shell.add('soupdragon', function (spec) {
    place = spec.place === 'hall' ? 'hall' : 'kitchen';
    var each = function (r) { return '{' + r.a + '/' + r.b + '}'; }, BATH = 'Soup and knights in one pot? That is a bath, not lunch!';
    return K.build('soupdragon', spec, {
      picks: ['🥕', '🍅', '🌽', '🥦', '🍆', '🍄'], pickKey: 'greens', pickLabel: 'Cook with this', lines: ['What goes in the soup today?', 'Tap the pot 3 times!'], intro: 'Pick what goes in the soup.', host: '🐲', hostLabel: 'Chili the dragon', emoji: '🍲', done: 'Everybody is full!', last: 'Last soup. You can do it!', askSize: 4.050, cheerAt: [28, 34],
      height: function (G) { return G.r.w && G.r.table ? 122 : 125; },
      read: function (o, name) {
        var no = function (t) { fail('soupdragon', name + ' ' + t); }, r; if (!o.ask) no('needs `ask`: the story');
        if (o.feast) { r = { table: true, w: o.feast[0], n: o.feast[1], drinks: o.drinks || 0, gulp: o.gulp || 0, line: !!o.line && !o.drinks }; r.kind = o.drinks ? 'left' : o.gulp ? 'gulp' : 'feast'; if (!int(r.w, 2, 7) || !int(r.n, 2, 8)) no('needs `feast`: [2 to 7 liters, 2 to 8 knights]'); if (o.drinks && !(r.w > r.n * r.drinks)) no('needs soup left over'); if (o.gulp && !(r.w - r.gulp > 0 && (r.w - r.gulp) % r.n)) no('needs a rest that does not come out whole'); if (r.kind === 'feast' && r.w % r.n === 0) no('needs a share that is not whole'); return r; }
        if (o.share) { r = { kind: 'share', w: o.share[0], n: o.share[1] }; if (!int(r.w, 2, 6) || !int(r.n, 2, 6) || r.w % r.n === 0) no('needs `share`: [2 to 6 liters, 2 to 6 knights], not a whole share'); return r; }
        var q = o.each || o.mix; if (!Array.isArray(q) || !int(q[0], 2, o.each ? 8 : 6) || !int(q[2], 2, 8) || !int(q[1], 1, q[2] - 1)) no('needs one of `each`, `mix` ([2 to 8, top, bottom up to 8]), `share` or `feast`'); r = { kind: o.each ? 'each' : 'mix', n: q[0], w: q[0], a: q[1], b: q[2] }; if (o.each && r.n * r.a / r.b > 6) no('makes more than 6 liters'); return r;
      },
      data: function () { return { tool: '', log: [], who: [], g: 0 }; },
      say: function (G) { return G.r.line ? 'First the red line: how high will the soup come? Then pour the jugs.' : G.r.table ? 'Drag every jug where the story sends it.' : 'Drag the tool that fits the story to the stove, then use it.'; }, action: function (G) { return G.r.table ? 'Dinner!' : 'Serve it!'; }, ask: '',
      win: function (G) {
        var r = G.r; if (r.kind === 'each') return r.n + ' × ' + each(r) + ' = {' + r.n * r.a + '/' + r.b + '}. That is ' + liters(r.n * r.a, r.b) + '.'; if (r.kind === 'mix') return r.w + ' liters and ' + each(r) + ' liter together are ' + liters(r.w * r.b + r.a, r.b) + '.';
        if (r.kind === 'left') return r.n * r.drinks + ' liters are gone. ' + r.w + ' − ' + r.n * r.drinks + ' = ' + (r.w - r.n * r.drinks) + ' left.'; var w = r.w - (r.gulp || 0); return (r.gulp ? r.w + ' − ' + r.gulp + ' = ' + w + '. Then ' : '') + w + ' ÷ ' + r.n + ' = {' + w + '/' + r.n + '}. ' + 'Each knight gets ' + liters(w, r.n) + '.';
      },
      why: function (G) { var r = G.r; return r.kind === 'mix' ? 'That scoops ' + each(r) + ' again and again. The story has it only once.' : r.kind === 'left' ? 'You shared all of it. But each knight drinks just ' + r.drinks + (r.drinks > 1 ? ' liters.' : ' liter.') : r.kind === 'gulp' ? 'The dragon is still thirsty! He drinks ' + r.gulp + ' first.' : r.kind === 'feast' ? 'That is not fair yet. Everybody gets the same!' : BATH; },
      tell: function (G, d) {
        var r = G.r, b = count(d, 'b'), a = count(d, 'a'), left, c;
        if (r.table) {
          c = cups(r, d); left = leftOf(r, d); var m = count(d, 'maw'); if (r.kind === 'left') return m ? 'The dragon drank some! This soup was for the knights.' : !left ? null : !even(c) ? 'Each knight drinks ' + r.drinks + '. Is that true for all of them?' : 'Each knight drinks just ' + r.drinks + (r.drinks > 1 ? ' liters.' : ' liter.');
          if (r.gulp && m !== r.gulp) return m > r.gulp ? 'Whoa, he drank too much! Only ' + r.gulp + ' for the dragon.' : null; if (!r.gulp && m) return 'The dragon drank it! This soup is for the knights.';
          if (r.line && good(r, d)) return 'Your line said ' + liters(d.g, r.n) + '. It comes to {' + (r.w - r.gulp) + '/' + r.n + '}: ' + (r.w - r.gulp) + ' shared by ' + r.n + '.';
          return !even(c) ? 'Look at the glasses. Not the same! Give a jug to everybody at once.' : left ? (left === 1 ? 'One jug is' : left + ' jugs are') + ' still full. Share all of it! A jug can be split.' : null;
        }
        if (d.tool === 'pot') return r.kind === 'mix' ? 'Something is still on the counter.' : a ? BATH : r.kind === 'each' ? 'That is only one scoop. ' + r.n + ' knights are hungry!' : 'Now it is all in one pot. How do ' + r.n + ' knights share it?';
        if (d.tool === 'scoop') return r.kind === 'share' ? r.w + ' liters for one knight, and again, and again? There are only ' + r.w + '!' : r.kind === 'mix' ? null : b < r.n ? (r.n - b === 1 ? 'One knight has' : r.n - b + ' knights have') + ' no soup yet. One scoop each!' : 'That is ' + b + ' scoops, but only ' + r.n + ' knights.';
        return r.kind === 'share' ? 'There is still soup on the counter. Share all of it!' : r.kind === 'mix' ? 'Nobody is here to share with. Put it all in one pot.' : 'One ' + each(r) + ' split for all? Each knight wants that much!';
      },
      how: function (G) {
        var r = G.r; if (r.kind === 'each') return ['Each knight wants ' + each(r) + '. So take the copy scoop.', { at: 2, say: 'One scoop for every knight.' }]; if (r.kind === 'mix') return ['It all goes together. That is the big pot.']; if (r.kind === 'share') return ['They share. So take the fair bowls.', { at: 1, say: 'Pour every liter. All bowls get the same.' }];
        return r.kind === 'left' ? ['Each knight gets ' + r.drinks + ' and no more.'] : [r.line ? 'First say it with the red line: how much will each one get?' : r.gulp ? 'First the dragon drinks ' + r.gulp + '.' : 'Everybody gets the same.', { at: (r.line ? r.w - r.gulp : 0) + (r.gulp || 1), say: 'The pan splits a jug fairly, one part for each knight.' }];
      },
      lesson: function (G) {
        var r = G.r; if (r.kind === 'each') return ['Each knight gets ' + each(r) + '. The same scoop, ' + r.n + ' times.', { at: 2, say: r.a + ' parts, ' + r.n + ' times: ' + r.n * r.a + ' parts. That is {' + r.n * r.a + '/' + r.b + '}.' }, { at: r.n, say: '{' + r.n * r.a + '/' + r.b + '} is ' + liters(r.n * r.a, r.b) + '.' }];
        if (r.kind === 'mix') return ['Soup and more soup, in one pot. Put it together.', { at: 2, say: r.w + ' and ' + each(r) + ' make ' + mixed(r.w * r.b + r.a, r.b) + '.' }];
        if (r.kind === 'left') return [r.n + ' knights drink ' + r.drinks + ' each. That is ' + r.n * r.drinks + '.', { at: r.n * r.drinks - 1, say: r.w + ' take away ' + r.n * r.drinks + ' leaves ' + (r.w - r.n * r.drinks) + '.' }];
        var w = r.w - (r.gulp || 0), out = r.gulp ? ['First ' + r.gulp + ' for the dragon. ' + w + ' are left to share.'] : []; if (r.line) return out.concat([{ at: 0, say: 'Split 1 liter for ' + r.n + ' knights: {1/' + r.n + '} each.' }, { at: w, say: w + ' liters, so ' + w + ' of those: {' + w + '/' + r.n + '}. The line goes there.' }, { at: w + r.w - 1, say: 'And there it is. ' + w + ' ÷ ' + r.n + ' = {' + w + '/' + r.n + '}.' }]); return out.concat([{ at: r.gulp || (r.table ? 0 : 1), say: 'Split 1 liter for ' + r.n + ' knights: {1/' + r.n + '} each.' }, { at: (r.gulp || 0) + (r.table ? 1 : 2), say: 'Do that ' + w + ' times: {' + w + '/' + r.n + '} each. Sharing is dividing!' }]);
      },
      steps: function (G, slip) {
        var r = G.r, to = function (v, z) { return function (i) { return { drag: v || 'jug' + (i + 1), to: z }; }; }, hang = function (t) { return [{ drag: t, to: 'stove' }]; };
        if (r.line) { var pre = [{ tap: 'gup', times: slip ? 1 : r.w - r.gulp }]; return pre.concat(times(slip && !r.gulp ? Math.min(r.w, r.n) : r.w, function (i) { return { drag: 'jug' + (i + 1), to: slip ? (r.gulp ? 'rain' : 'k' + i) : i < r.gulp ? 'maw' : 'rain' }; })); }
        if (r.table) { if (r.kind === 'left') return slip ? times(r.w, to('', 'rain')) : times(r.n * r.drinks, function (i) { return { drag: 'jug' + (i + 1), to: 'k' + (i % r.n) }; }); if (r.gulp) return times(r.w, function (i) { return { drag: 'jug' + (i + 1), to: !slip && i < r.gulp ? 'maw' : 'rain' }; }); return slip ? times(Math.min(r.w, r.n), function (i) { return { drag: 'jug' + (i + 1), to: 'k' + i }; }) : times(r.w, to('', 'rain')); }
        if (slip) return hang(SLIP[r.kind]).concat(r.kind === 'mix' ? times(3, to('two', 'stove')) : [{ drag: 'one', to: 'stove' }, { drag: 'two', to: 'stove' }]); var n = need(r); return hang(RIGHT[r.kind]).concat(n.a ? [{ drag: 'one', to: 'stove' }] : [], times(n.b, to('two', 'stove')));
      },
      check: function (r, d) { if (r.table) return good(r, d) && (!r.line || d.g === r.w - r.gulp); var n = need(r); return d.tool === RIGHT[r.kind] && count(d, 'a') === n.a && count(d, 'b') === n.b; },
      // the slip: at the stove the other tool, at the feast a way of handing out that is not "all of it, the same for each"
      trap: function (r, d) { if (!r.table) return d.tool === SLIP[r.kind] && d.log.length > (r.kind === 'mix' ? 0 : 1); var a = cups(r, d), left = leftOf(r, d); return r.kind === 'feast' ? !count(d, 'maw') && (!even(a) || (left > 0 && a[0] > 0 && a[0] % r.n === 0)) : r.kind === 'left' ? !left : !count(d, 'maw') && !left; },
      ready: function (r, d) { return d.log.length > 0 && (!r.line || d.g > 0); },
      scene: function (X) { X.warm = warm(X); return X.r.table ? feast(X) : kitchen(X); }
    });
  });
})();
