/* Sidekick game shell: tiny. Tiny House, for "times as big" and scale. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Gran lives upstairs. A tiny family lives under her floor and has a tiny copy of everything she has, some number of times smaller.
   Everything is drawn to scale: one block is the same size upstairs and downstairs.
     real: 20, scale: 5        Gran's thing is 20 long, 5 times as long as the tiny one. The child pulls the tiny one bigger or smaller with a
                               finger. Then 5 copies of it march along the big one, and the tiny neighbor runs over them to the cheese.   trap: 15 (5 less)
     tiny: 10, scale: 5        the plan of the tiny one is 10 long and Gran's real one is 5 times as long. The child carries copies of the plan
                               upstairs and lays them end to end (or single blocks of 1). Then the real thing is built, as long as that.   trap: 2 (divided)
   A miss plays out. Copies too short: the neighbor runs off the end. Too long: they push the cheese out through the wall.
   A real thing that is too short: Gran lands on the floor beside it. Too long: it breaks through the wall and a cow looks in.
   Teaching fades: round 1 shows the equal parts and counts them, round 2 shows them, then nothing until a miss.
   Round keys: real (up to 30) and scale, with an answer up to 20; or tiny and scale, with an answer up to 99;
               trap; thing (0 to 4: sofa, tub, bed, piano, tea table); teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), rounds (3 to 6), neighbors (six emoji). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, PI = Math.PI;
  var GRIP = 5.4, X0 = 6, UP = 70, DOWN = 103, NAMES = ['sofa', 'bathtub', 'bed', 'piano', 'tea table'], RED = '#d6336c', BLUE = '#1c6fc4', BROWN = '#5b3a1e';
  var n2 = function (v) { return Math.round(v * 100) / 100; }, lim = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; };
  var run = function (X, ms, step, done) { if (fx.calm) { step(1); if (done) done(); return; } var t0 = null, tick = function (t) { if (!X.stage.el.isConnected) return; if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / ms); if (step(k) === false) return; if (k < 1) window.requestAnimationFrame(tick); else if (done) done(); }; window.requestAnimationFrame(tick); };

  /* ---------------------------------------------------------------- the place: Gran's room, the floor cut open, and the tiny home under it */
  K.look('tiny', { world: 'wall:#ffe9c7:none|none|0||bell|4', host: '👵', fx: 'thud', art: function (p) {
    var t = p.top, T = p.T, w = P.grad(['#ffe2b0', '#fff1d6']), low = P.grad(['#93593f', '#c58a5f']), dirt = P.grad(['#6b4a35', '#4a3225']), sk = P.grad(['#a9dcf5', '#e9f7ff']), s = w.def + low.def + dirt.def + sk.def + '<rect width="100" height="' + (t + UP) + '" fill="' + w.url + '"/>', i, x, y;
    for (i = 0; i < 11; i++) s += D.rect(i * 10 + 0.4, 0, 4.4, t + UP, '#ffffff', 0, 'opacity=".3"'); for (i = 0; i < 26; i++) { x = 2.6 + (i % 9) * 12.2 + (Math.floor(i / 9) % 2) * 6; y = t + 27 + Math.floor(i / 9) * 13; s += D.circ(x, y, 0.55, '#ff9f8a', 'opacity=".6"') + D.circ(x + 1, y + 0.5, 0.45, '#8ecb7e', 'opacity=".6"'); }
    // the window to the garden, a lamp and two pictures
    s += D.rect(58.4, t + 27.4, 25, 23, '#c98a52', 1.4) + D.rect(60, t + 29, 21.8, 19.8, sk.url, 0.6) + '<path d="M60 ' + (t + 44) + 'q5 -5 11 -2t10.800 -1.500v7.800h-21.800z" fill="#8fcf77"/>' + P.sun(76.5, t + 33.6, 2.1) + P.cloud(66, t + 34, 0.45) + D.rect(70.2, t + 29, 1.3, 19.8, '#c98a52') + D.rect(60, t + 38.2, 21.8, 1.2, '#c98a52');
    s += '<path d="M56.600 ' + (t + 26) + 'h9q-1 12 -7.500 17.500 -2 -8 -1.500 -17.500zM85.200 ' + (t + 26) + 'h-9q1 12 7.500 17.500 2 -8 1.500 -17.500z" fill="#ff9f8a"/>' + D.rect(55.6, t + 25, 30.8, 1.6, '#8a5a34', 0.8);
    s += D.rect(9, t + 29, 13, 10.6, '#d9a441', 1) + D.rect(10.4, t + 30.4, 10.2, 7.8, '#cfeaf7', 0.4) + '<path d="M10.400 ' + (t + 36.4) + 'l3.400 -3.400 2.600 2.400 2 -1.600 2.200 2.600v1.800h-10.200z" fill="#7bbf8a"/>' + D.oval(33, t + 34, 5, 5.8, '#d9a441') + D.oval(33, t + 34, 3.9, 4.7, '#f7d9e3') + p.pic('🐈', 33, t + 34.4, 6.4);
    s += D.rect(0, t + UP - 3.4, 100, 3.6, '#fffaf0') + D.rect(0, t + UP - 3.6, 100, 0.6, '#e3c79c');
    // the ground, and the warm little home between the beams
    s += D.rect(0, t + UP, 100, T, dirt.url); for (i = 0; i < 26; i++) s += D.oval(p.rnd() * 100, t + 108 + p.rnd() * 16, 0.6 + p.rnd() * 1.4, 0.4 + p.rnd() * 0.7, p.rnd() < 0.5 ? '#8a644a' : '#3b271c', 'opacity=".7"');
    s += D.rect(1.4, t + UP + 3.6, 97.2, DOWN - UP + 0.4, low.url, 2) + P.glow(50, t + 88, 46, '#ffd98a', 0.62) + D.rect(1.4, t + DOWN + 1.2, 97.2, 2.4, '#c98f5a', 0.8) + D.rect(1.4, t + DOWN + 1.2, 97.2, 0.7, '#e9b77e', 0.4);
    for (i = 0; i < 9; i++) s += D.rect(3 + i * 11, t + UP + 3.6, 0.5, DOWN - UP - 2.4, '#7a4a33', 0, 'opacity=".4"');
    s += '<path d="M2 ' + (t + 75.4) + 'q12 5 24 1t24 .5 24 -.5 24 -1" fill="none" stroke="#3b271c" stroke-width=".4"/>'; for (i = 0; i < 12; i++) { x = 5 + i * 8.2; y = t + 76.8 + Math.sin(i * 1.05) * 1; s += D.circ(x, y + 0.6, 1.9, '#ffe27a', 'opacity=".3"') + D.circ(x, y + 0.6, 0.75, ['#ffe27a', '#ff9f8a', '#a8e6a1', '#9fd8ff'][i % 4]); }
    // small lost things that make a home: a stamp for a picture, a button plate, a thimble, a cotton reel
s += '<g transform="rotate(5 92.500 ' + (t + 86) + ')">' + D.rect(88.8, t + 81.6, 7.4, 8.8, '#fff7e8', 0.4) + D.rect(89.7, t + 82.5, 5.6, 7, '#8ecdf7', 0.3) + p.pic('🐌', 92.5, t + 86, 4.8) + '</g>';
    s += '<path d="M15 ' + (t + 114) + 'q3 -2.600 6 0t6 0" fill="none" stroke="#e88a8a" stroke-width="1.700" stroke-linecap="round"/><circle cx="27.500" cy="' + (t + 113.6) + '" r=".35" fill="#3b271c"/><path d="M80 ' + (t + 117) + 'l7 -2.400" stroke="#efe3cc" stroke-width="1.400" stroke-linecap="round"/><g fill="#efe3cc"><circle cx="79.600" cy="' + (t + 116.4) + '" r="1"/><circle cx="80.200" cy="' + (t + 117.8) + '" r="1"/><circle cx="86.900" cy="' + (t + 113.9) + '" r="1"/><circle cx="87.500" cy="' + (t + 115.3) + '" r="1"/></g>';
    return s;
  } });

  /* ---------------------------------------------------------------- Gran's things, each drawn in a box 30 wide standing on 0, so a copy of any size has the same shape
     part 'b' is what stands behind somebody sitting in it, 'f' is what stands in front. plan: true draws white lines on blue paper */
  var HI = [10.4, 9.4, 10.4, 11, 10.6];
  var art = function (k, part, plan) {
    var c = function (v, o) { return plan ? 'rgba(255,255,255,' + (o || 0.75) + ')' : v; }, R = D.rect, C = D.circ, s = '', i, b = part !== 'f', f = part !== 'b', G = function (v) { if (plan) return { def: '', url: c(v, 0.55) }; return P.grad([P.light(v, 0.22), v, P.dark(v, 0.12)]); }, g, h;
    if (k === 0) { g = G('#ff7f6e'); h = G('#ff9a86'); s += g.def + h.def; if (b) s += R(2, -10.2, 26, 8, g.url, 2.6) + [7.4, 15, 22.6].map(function (x) { return C(x, -7.4, 0.5, c('#c94a3f')); }).join(''); if (f) { s += R(2.4, -3.6, 25.2, 2.9, g.url, 0.8); for (i = 0; i < 3; i++) s += R(3.4 + i * 7.8, -5.6, 7.5, 2.7, h.url, 1); s += R(0, -7.4, 4, 6.8, g.url, 1.8) + R(26, -7.4, 4, 6.8, g.url, 1.8) + R(1.2, -0.9, 1.6, 0.9, c('#8a5a34')) + R(27.2, -0.9, 1.6, 0.9, c('#8a5a34')); } }
    else if (k === 1) { g = G('#7fd0e0'); s += g.def; if (b) s += D.oval(15, -7.4, 14.2, 1.5, c('#d8f5ff')) + [3.6, 7, 10.8, 15.4, 19.6, 23.6, 26.4].map(function (x, j) { return C(x, -8 - (j % 3) * 0.5, 1.5 + (j % 2) * 0.6, c('#ffffff', 0.5)); }).join('') + D.path('M27.600 -7.600v-2.600h-2.600v1.200', 'none', 'stroke="' + c('#d9a441') + '" stroke-width="1"'); if (f) s += D.path('M.8 -7.400h28.400q-.4 6.200 -6.200 6.200h-16q-5.800 0 -6.200 -6.200z', g.url, plan ? '' : 'stroke="#4fa3b8" stroke-width=".3"') + R(0, -8, 30, 1.4, c('#ffffff'), 0.7, plan ? '' : 'stroke="#c3d2e2" stroke-width=".3"') + D.oval(6.6, -0.6, 1.3, 0.8, c('#d9a441')) + D.oval(23.4, -0.6, 1.3, 0.8, c('#d9a441')) + C(6, -8.3, 1.3, c('#ffffff', 0.6)) + C(8, -8.1, 1, c('#ffffff', 0.6)); }
    else if (k === 2) { g = G('#9d7bf0'); s += g.def; if (b) s += R(0, -10.2, 2.4, 10.2, c('#b5703c'), 0.8) + R(2, -4.4, 26, 2.4, c('#fff7e8')) + R(2.6, -7, 6.4, 3, c('#ffffff'), 1.4); if (f) { s += R(8.6, -6.2, 19.2, 4.4, g.url, 1.4); for (i = 0; i < 4; i++) s += R(10.4 + i * 4.4, -5.4, 3, 2.7, c(['#ffd45c', '#ff9fb8', '#8ee0c0', '#8ecdf7'][i], 0.4), 0.5); s += R(1, -2.2, 28, 1.3, c('#c98a52'), 0.4) + R(27.6, -7, 2.4, 7, c('#b5703c'), 0.8); } }
    else if (k === 3) { g = G('#c8553d'); s += g.def; if (b) s += R(9, -10.8, 12, 3.6, c('#fffaf0', 0.5), 0.4) + D.path('M10.600 -9.600h8.800M10.600 -8.600h8.800', 'none', 'stroke="' + c('#8a6a4a') + '" stroke-width=".25"'); if (f) { s += R(0, -7.6, 30, 3.4, g.url, 0.9) + R(1.4, -4.8, 27.2, 1.9, c('#ffffff', 0.9), 0.3); for (i = 1; i < 21; i++) s += D.line(1.4 + i * 1.295, -4.7, 1.4 + i * 1.295, -3, c('#c9b8a8', 0.3), 0.12); for (i = 0; i < 20; i++) if ([0, 1, 3, 4, 5].indexOf(i % 7) >= 0) s += R(2.3 + i * 1.295, -4.8, 0.75, 1.1, plan ? '#2f6db3' : '#2b2030'); s += R(0.6, -3, 28.8, 0.9, g.url, 0.3) + R(1.4, -2.2, 1.5, 2.2, c('#8a3524')) + R(27.1, -2.2, 1.5, 2.2, c('#8a3524')); } }
    else { g = G('#8ee0c0'); s += g.def; if (f) { s += R(3, -5.4, 1.6, 5.4, c('#8a5a34')) + R(25.4, -5.4, 1.6, 5.4, c('#8a5a34')) + R(0, -6.6, 30, 1.5, c('#fff7e8'), 0.6); for (i = 0; i < 6; i++) s += D.path('M' + i * 5 + ' -5.400h5v2.200q-2.500 1.800 -5 0z', i % 2 ? c('#ffffff', 0.45) : g.url); s += D.path('M12 -6.600q-1.600 -3.600 2.200 -3.600h1.800q3.800 0 2.200 3.600zM18 -8.800q2 -.4 2.200 -2', plan ? c('', 0.6) : '#ff9fb8', 'stroke="' + c('#d46a86') + '" stroke-width=".4"') + C(15.1, -10.5, 0.5, c('#d46a86')) + R(5, -8.3, 2.6, 1.7, c('#8ecdf7'), 0.6) + R(23, -8.3, 2.6, 1.7, c('#ffd45c'), 0.6); } }
    return s;
  };
  // the thing k, `w` wide, standing on y with its left side at x
  var put = function (k, x, y, w, part, plan, more) { return w <= 0 ? '' : '<g transform="translate(' + n2(x) + ' ' + n2(y) + ') scale(' + (w / 30).toFixed(4) + ')" ' + (more || '') + '>' + art(k, part, plan) + '</g>'; };
  // a strip of blocks, all the same size, to count along
  var strip = function (x, y, n, u, h, a, b) { var s = '', i; for (i = 0; i < n; i++) s += D.rect(x + i * u + 0.08, y, u - 0.16, h, i % 2 ? b : a, Math.min(0.5, u / 5)); return s; };
  // a sheet of blueprint paper with the thing on it, `n` blocks long
  var sheet = function (k, x, y, n, u, h) { var w = n * u, a = Math.min((w - 1.2) / 30, (h - 4) / 10.6), i, s = D.rect(x + 0.1, y - h, w - 0.2, h, '#2f6db3', 0.6, 'stroke="#ffffff" stroke-width=".3"'); if (n > 1) s += '<g transform="translate(' + n2(x + w / 2 - 15 * a) + ' ' + n2(y - 2.6) + ') scale(' + a.toFixed(4) + ')">' + art(k, '', true) + '</g>'; for (i = 0; i <= n; i++) s += D.line(x + i * u, y - 0.2, x + i * u, y - (i % 5 ? 1.1 : 1.9), '#ffffff', 0.22); return s; };

  /* Gran. Feet at 0, 0, about 24 tall. sit: legs out in front */
  var gran = function (x, y, s, mood, o) {
    o = o || {}; var b = P.grad(['#ffb274', '#f28a45']), a = (o.up || 0) * -115, sad = mood === 'ouch', arm = function (m) { return '<g transform="rotate(' + (m * (20 + a)) + ' ' + m * -3.6 + ' -12.600)"><path d="M' + m * -3.6 + ' -13q' + m * -2.6 + ' 2.600 ' + m * -2.2 + ' 6.400" fill="none" stroke="#f79a58" stroke-width="2.300" stroke-linecap="round"/><circle cx="' + m * -5.8 + '" cy="-6.200" r="1.300" fill="#ffdcc4"/></g>'; };
    return P.at(x, y, s, b.def + (o.sit ? '<path d="M-3 -4.600q-1.400 2.600 -1 4M3 -4.600q1.400 2.600 1 4" stroke="#ffdcc4" stroke-width="1.700" fill="none" stroke-linecap="round"/>' : D.rect(-2.6, -3, 1.7, 2.6, '#ffdcc4') + D.rect(0.9, -3, 1.7, 2.6, '#ffdcc4')) + D.oval(o.sit ? -4.4 : -2.2, -0.6, 2.2, 1, '#ff8fb1') + D.oval(o.sit ? 4.4 : 2.2, -0.6, 2.2, 1, '#ff8fb1') + arm(1) + arm(-1)
      + '<path d="M-3.200 -14q3.200 -1.400 6.400 0 2.800 5.400 2.600 ' + (o.sit ? '8.800' : '11') + ' -5.800 1.600 -11.600 0 -.2 -5.600 2.600 -' + (o.sit ? '8.800' : '11') + 'z" fill="' + b.url + '"/><g fill="#ffffff" opacity=".6"><circle cx="-2" cy="-8" r=".5"/><circle cx="1.600" cy="-10" r=".5"/><circle cx="2.600" cy="-5.800" r=".5"/><circle cx="-1" cy="-4.800" r=".5"/></g>'
      + D.circ(0, -24.2, 2.6, '#e6e9f2') + D.circ(0, -18.4, 5, '#e6e9f2') + D.oval(0, -17.6, 4.3, 4.2, '#ffe3cf') + '<path d="M-4.600 -18.600q.6 -4 4.600 -4t4.600 4q-2.200 -2 -4.600 -2t-4.600 2z" fill="#f3f5fa"/>'
      + (sad ? '<path d="M-2.700 -18.200l1.600 1.200M-1.100 -18.200l-1.600 1.200M1.100 -18.200l1.600 1.200M2.700 -18.200l-1.600 1.200" stroke="#3b2a22" stroke-width=".45" stroke-linecap="round"/>' : mood === 'happy' ? '<path d="M-2.700 -17.200q.9 -1.300 1.800 0M.9 -17.200q.9 -1.300 1.800 0" stroke="#3b2a22" stroke-width=".5" fill="none" stroke-linecap="round"/>' : D.circ(-1.8, -17.6, mood === 'wow' ? 0.8 : 0.6, '#3b2a22') + D.circ(1.8, -17.6, mood === 'wow' ? 0.8 : 0.6, '#3b2a22'))
      + '<g fill="none" stroke="#8a5a34" stroke-width=".35"><circle cx="-1.800" cy="-17.600" r="1.500"/><circle cx="1.800" cy="-17.600" r="1.500"/><path d="M-.3 -17.600h.6"/></g>' + D.circ(-3.2, -15.8, 0.8, '#ff9fb0', 'opacity=".7"') + D.circ(3.2, -15.8, 0.8, '#ff9fb0', 'opacity=".7"')
      + (mood === 'wow' || sad ? D.oval(0, -14.9, 0.7, 0.9, '#8c2f3a') : '<path d="M-1.300 -15.300q1.300 1.400 2.600 0" stroke="#8c2f3a" stroke-width=".5" fill="none" stroke-linecap="round"/>'), o.turn ? 'style="transform-box:fill-box"' : '');
  };
  // how high Gran sits so that she looks out over the thing (0 to 2: she sits in it, 3 and 4: at it)
  var lift = function (k, w, s) { return k < 3 ? w * 0.075 : Math.max(0, w * (k === 3 ? 0.25 : 0.2) - 11.5 * s); };
  var seatAt = function (k) { return k === 3 ? 0.27 : k === 4 ? 0.32 : 0.5; };   // beside the music, beside the teapot, or in the middle
  var cheese = function (x, y, s, turn) { return '<g transform="translate(' + n2(x) + ' ' + n2(y) + ') rotate(' + (turn || 0) + ') scale(' + s + ')"><path d="M-4 0v-3.200l7.400 -2.800q1 2.600 .8 6z" fill="#ffc93c"/><path d="M-4 -3.200l7.400 -2.800q.8 .4 .8 2.600z" fill="#ffe08a"/><circle cx="-1.600" cy="-1.400" r=".7" fill="#e8a317"/><circle cx="1.600" cy="-1.900" r=".9" fill="#e8a317"/></g>'; };
  // a hole in the right wall, and who looks in
  var hole = function (k, cow) { var s = D.path('M100 28l-9 3 1.400 6 -6.400 4 4 6 -5 6 6.400 4 -2 7 10.600 4.400z', '#a9dcf5', 'stroke="#b98a5a" stroke-width="1.200"') + D.path('M100 60l-7 1.400 1.400 4.800 5.600 2.600z', '#8fcf77'); return '<g opacity="' + k + '">' + s + (cow ? D.pic('🐄', 95, 44, 13) : '') + '</g>'; };

  S.shell.add('tiny', function (spec) {
    return K.build('tiny', spec, {
      picks: ['🐭', '🐞', '🐌', '🦋', '🐸', '🐿'], pickKey: 'neighbors', pickLabel: 'Pick this tiny neighbor', lines: ['Who lives under Gran\'s floor?', 'Knock on the floor! Tap 3 times.'], intro: 'Pick a tiny neighbor. Knock on the floor!',
      host: '👵', hostLabel: 'Gran, who lives upstairs', emoji: '🏠', done: 'Both houses are ready. Party!', last: 'Last thing. You can do it!', askSize: 4.1, cheerAt: [76, 30], finale: 4200, pickY: 112,
      read: function (o, name) {
        var s = o.scale, th = o.thing; if (!int(s, 2, 10)) fail('tiny', name + ' needs a `scale` from 2 to 10'); if (th != null && !int(th, 0, 4)) fail('tiny', name + ': `thing` is 0 to 4');
        if (o.real != null) { if (!int(o.real, 2, 30) || o.real % s || !int(o.trap, 1, 20) || o.trap === o.real / s || o.real / s > 20) fail('tiny', name + ' needs `real` (up to 30, a multiple of the scale) and a `trap` from 1 to 20 that is not the answer'); return { shrink: true, real: o.real, scale: s, ans: o.real / s, trap: o.trap, thing: th }; }
        if (!int(o.tiny, 1, 20) || o.tiny * s > 99 || !int(o.trap, 1, 99) || o.trap === o.tiny * s) fail('tiny', name + ' needs `real` or `tiny`, with an answer up to 99 and a `trap` that is not the answer');
        return { shrink: false, tiny: o.tiny, scale: s, ans: o.tiny * s, trap: o.trap, thing: th };
      },
      like: function (r) { return r.shrink ? 'real' : 'tiny'; },
      data: function () { return { n: 0, list: [] }; },
      say: function (G) { var r = G.r, th = NAMES[thingOf(G)]; return r.shrink ? 'Pull the tiny ' + th + ' to the right size. ' + r.scale + ' of them must fit along the big one.' : 'Drag the plan up to Gran\'s room. Lay it end to end until the real size is there.'; },
      ask: function (G) { var r = G.r, th = NAMES[thingOf(G)]; return r.shrink ? 'My ' + th + ' is ' + r.real + ' long, ' + r.scale + ' times as long as yours. Make yours!' : 'On the plan my ' + th + ' is ' + r.tiny + ' long. The real one is ' + r.scale + ' times as long!'; },
      action: function (G) { return G.r.shrink ? 'Try it out!' : 'Build it!'; },
      win: function (G) { var r = G.r; return r.shrink ? 'Yes! ' + r.real + ' is ' + r.scale + ' times as long as ' + r.ans + '. ' + r.scale + ' × ' + r.ans + ' = ' + r.real + '.' : 'Yes! ' + r.scale + ' × ' + r.tiny + ' = ' + r.ans + '. Every 1 on the plan is ' + r.scale + ' up there.'; },
      why: function (G) { return G.r.shrink ? '"' + G.r.scale + ' times as long" means ' + G.r.scale + ' copies of the tiny one fit along the big one. It is not ' + G.r.scale + ' less.' : 'Every 1 on the tiny drawing is ' + G.r.scale + ' on the real thing. Multiply.'; },
      // the opening example (how: what to do) and "Let's do one together" (lesson: why it works)
      how: function (G) { var r = G.r, th = NAMES[thingOf(G)]; return r.shrink ? ['See ' + r.scale + ' equal parts? Pull the tiny ' + th + ' as long as 1 part.', { at: 1, say: 'Then see if ' + r.scale + ' of them fit!'}] : ['Drag the plan up. It is ' + r.tiny + ' long.', { at: 1, say: r.scale + ' times as long: lay it ' + r.scale + ' times, end to end.' }]; },
      lesson: function (G) {
        var r = G.r; return r.shrink ? [r.scale + ' times as long means ' + r.scale + ' tiny ones fit along it. Share ' + r.real + ' into ' + r.scale + ' equal parts.', { at: 1, say: 'Each part is ' + r.ans + '. Check: ' + r.scale + ' × ' + r.ans + ' = ' + r.real + '.' }]
          : ['Going up to real size, things get longer. Never shorter.', { at: 1, say: r.scale + ' times as long means ' + r.scale + ' plans, end to end.' }, { at: 99, say: r.scale + ' × ' + r.tiny + ' = ' + r.ans + '. That is the real length.' }];
      },
      steps: function (G, slip) { var r = G.r, v = slip ? r.trap : r.ans, out = [], i, c; if (r.shrink) return [{ drag: 'arm', toXY: [X0 + v * unitOf(r) + GRIP, DOWN - 6] }]; c = Math.floor(v / r.tiny); for (i = 0; i < c; i++) out.push({ drag: 'copy', to: 'room' }); for (i = 0; i < v % r.tiny; i++) out.push({ drag: 'one', to: 'room' }); return out; },
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; }, ready: function (r, d) { return d.n > 0; },
      scene: function (X) { return X.r.shrink ? shrink(X) : grow(X); }
    });
  });
  var thingOf = function (G) { return G.r.thing != null ? G.r.thing : (G.index + (G.r.shrink ? 1 : 0)) % 5; }, unitOf = function (r) { return r.shrink ? Math.min(7, 84 / Math.max(r.real, r.trap)) : Math.min(3, 84 / Math.max(r.ans, r.trap)); };

  /* ---------------------------------------------------------------- what both kinds share: the warm-up, the party, the numbers */
  var knock = function (X, V) {
    var n = 0, wig = 0;
    X.play({ html: '<div style="width:100%;height:100%"></div>', w: 70, h: 44, x: 50, y: 92, label: 'Knock on the floor', hand: [58, 98], onTap: function (k) { n = k; fx.shake(X.stage, 0.5 + k * 0.3); sound('chop'); fx.note(X.stage, 50, 76, 'Knock!', '#ffffff'); fx.boom(X.stage, 'dust', 50, 84, { n: 8 + k * 6 }); run(X, 500, function (q) { wig = Math.sin(q * PI * 3) * (1 - q); if (X.step() === 1) V.set(pic()); }); } });
    var pic = function () {   // the floor is still closed. Each knock lifts one board a little more, and somebody looks out
      var s = D.rect(0, UP, 100, 54, '#b57a48'), i, a = n * 7, g = P.grad(['#c98f5a', '#a96f40']); s += g.def; for (i = 0; i < 6; i++) { var y = UP + i * 9; if (i === 2 && n) continue; s += D.rect(0, y + 0.2, 100, 8.6, g.url, 0.6) + D.rect(0, y + 0.2, 100, 0.8, '#e3b07c', 0.4, 'opacity=".7"') + D.line((i * 37 + 20) % 90, y + 0.4, (i * 37 + 20) % 90, y + 8.6, '#7d4f2c', 0.5); }
      if (n) s += D.rect(0, UP + 18, 100, 9, '#3a2418') + P.glow(50, UP + 23, 26, '#ffd98a', 0.3 + n * 0.2) + D.pic(X.pick(), 50 + wig * 2, UP + 24.5 - n * 2.2, 8 + n * 1.6) + '<g transform="translate(0 ' + n2(-a * 0.35) + ') rotate(' + n2(-n * 1.6 + wig * 2) + ' 4 ' + (UP + 22) + ')">' + D.rect(0, UP + 18.2, 100, 8.6, g.url, 0.6, n > 1 ? 'opacity=".0"' : '') + '</g>' + D.rect(0, UP + 27, 100, 1, '#e3b07c', 0.4);
      return s + gran(74, UP + 8, 1.35, n ? 'wow' : 'calm', { up: n ? 0.7 : 0 }) + D.pic('🐈', 24, UP + 1, 13);
    };
    return pic;
  };
  // the numbers beside things
  var T = function (x, y, t, c, size, anchor) { return D.text(x, y, t, size || 5.4, c || INKY, anchor || 'middle', '#fffaf0'); }, INKY = '#4a2408';
  // the end: everything they made stands downstairs, everybody dances
  var party = function (X, V) {
    var L = (X.memo.made || []).slice(-6), m = Math.max(1, L.length), w = Math.min(17, 92 / m - 1.4), P0 = X.PICKS; X.go(null); fx.finale(X);
    run(X, 6000, function (k) {
      var t = k * 26, s = '', i; for (i = 0; i < m; i++) { var x = 50 + (i - (m - 1) / 2) * (94 / m), j = Math.abs(Math.sin(t + i * 0.9)) * (k < 1 ? 4 : 0); s += put(L[i], x - w / 2, DOWN, w, 'b') + D.pic(P0[(X.memo.kind + i) % P0.length], x, DOWN - w * 0.34 - j, 8) + put(L[i], x - w / 2, DOWN, w, 'f'); }
      s += gran(50 + Math.sin(t * 0.5) * 12, UP - Math.abs(Math.sin(t)) * 3 * (k < 1 ? 1 : 0), 1.4, 'happy', { up: k < 1 ? 0.5 + 0.5 * Math.sin(t) : 0.8 }) + D.pic('🐈', 20 + Math.sin(t * 0.5 + 2) * 4, UP - 5 - Math.abs(Math.cos(t)) * 3 * (k < 1 ? 1 : 0), 12) + D.pic('🐄', 82, UP - 7 - Math.abs(Math.cos(t + 1)) * 2 * (k < 1 ? 1 : 0), 15); V.set(s);
      if (k > 0.1 && k < 0.95 && Math.floor(k * 14) !== party.beat) { party.beat = Math.floor(k * 14); X.stage.burst(10 + (party.beat * 37) % 80, 60, ['🎵', '🎶']); }
    });
  };
  var keep = function (X, k) { if (!X.demo) (X.memo.made || (X.memo.made = [])).push(k); };

  /* ---------------------------------------------------------------- pull the tiny one to the right size (times smaller) */
  function shrink(X) {
    var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 24, 100, 100, 3, true), th = thingOf(X.G), U = unitOf(r), END = X0 + r.real * U, act = null, warm = knock(X, V), AY = DOWN - 6;
    var stop = function () { act = null; };
    var MOST = Math.min(20, Math.floor(88 / U)), set = function (v) { v = lim(v, 1, MOST); if (v === d.n) return; X.wave += 1; stop(); X.say(X.askFor()); sound(v > d.n ? 'pop' : 'tick'); d.n = v; d.moved = true; X.draw(); };
    // the grip on the arm of the tiny thing. It follows the finger and clicks from block to block
    var grip = X.g(st.sprite({ id: 'arm', html: '<div class="lk-grip" style="position:static;display:grid;transform:none;width:100%;height:100%;animation:none"><svg viewBox="0 0 24 24" fill="none" stroke="#8c4f9d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 8l-4 4 4 4M15 8l4 4-4 4"/></svg></div>', w: 11, h: 11, x: X0 + U + GRIP, y: AY, z: 14, drag: 'free', label: 'Pull to make the tiny one longer or shorter' })), held = false;
    var seat = function () { grip.moveTo(lim(X0 + Math.max(1, d.n) * U + GRIP, 6, 97), AY, { jump: true }); }, read = function () { set(Math.round((grip.x - GRIP - X0) / U)); };
    grip.el.addEventListener('pointerdown', function () { held = true; }); grip.el.addEventListener('pointermove', function () { if (!held || X.won() || !grip.el.classList.contains('sk-held')) return; grip.moveTo(grip.x, AY, { jump: true }); read(); });
    ['pointerup', 'pointercancel'].forEach(function (t) { grip.el.addEventListener(t, function () { if (!held) return; held = false; if (X.won()) return; seat(); }); });
    grip.el.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); if (!X.won() && X.started()) { set(d.n + (e.key === 'ArrowRight' ? 1 : -1)); seat(); st.changed(); } } });
    st.on('change', function () { if (!held && !X.won() && X.started()) { seat(); } });

    // the copies march along the big one, and the neighbor runs over them to the cheese
    var march = function (kind) {
      var me = act = { kind: kind, t: 0, i: 0 }, n = r.scale, step = n > 6 ? 190 : 270, total = n * step + 1500, len = d.n * U, crash = false, done = false;
      run(X, total, function (k) {
        if (act !== me) return false; var ms = k * total, i = Math.min(n, Math.floor(ms / step) + 1); me.ms = ms; me.step = step;
        if (i !== me.i) { me.i = i; if (X0 + (i - 1) * len < 98) { sound(i % 3 ? 'pop' : 'tick'); if (X.teach || !X.solo || kind === 'win') fx.note(st, Math.min(94, X0 + (i - 0.5) * len), UP - 8, String(i), '#ffffff'); } if (!crash && X0 + i * len > 97) { crash = true; me.crash = ms; sound('chop'); fx.shake(st, 1.2); fx.boom(st, 'dust', 94, 56, { n: 22, size: 1.4 }); } }
        if (!done && ms > n * step + 350) { done = true; if (crash) fx.note(st, 78, 32, 'Moo! Cheese!', '#ffffff'); if (kind === 'win') { sound('ding'); fx.boom(st, 'star', END, UP - 6, { n: 16 }); fx.note(st, END - 4, UP - 16, 'Yum!', '#ffe066'); } else if (kind === 'low') { sound('no'); fx.note(st, Math.min(86, X0 + n * len + 5), UP - 12, 'Eek!', '#ffffff'); } else if (!crash) { sound('no'); } }
        V.set(pic());
      }, function () { if (act === me) { me.still = true; V.set(pic()); } });
    };
    var pic = function () {
      if (X.step() < 2) return warm(); if (act && act.kind === 'party') return '';
      var s = '', i, n = d.n, w = Math.max(n, 1) * U, len = n * U, part = r.real / r.scale * U, cut = X.teach >= 1 || X.help, count = X.teach >= 2 || X.help, bw = r.real * U, ms = act ? act.ms || 0 : 0, ran = 0;
      // upstairs: Gran's thing, as long as the blocks along the floor
      var gs = lim(bw / 84 * 1.25, 0.8, 1.2); if (act && act.crash) s += hole(1, false);
      s += D.oval(X0 + bw / 2, UP + 0.2, bw / 2 + 1, 1.2, 'rgba(90,50,20,.2)') + put(th, X0, UP, bw, 'b') + gran(X0 + bw * seatAt(th), UP - lift(th, bw, gs), gs, X.won() ? 'happy' : act && act.kind !== 'win' ? 'wow' : 'calm', { up: X.won() ? 1 : 0, sit: true }) + put(th, X0, UP, bw, 'f');
      s += D.rect(0, UP, 100, 3.8, '#a96f40') + strip(X0, UP + 0.3, r.real, U, 2.5, '#ffd98a', '#ffc05c');
      if (cut) for (i = 1; i < r.scale; i++) s += D.line(X0 + i * part, UP - bw * 0.34, X0 + i * part, UP + 3, RED, 0.5, 'stroke-dasharray="1.4 1.2"'); if (count && !act) for (i = 0; i < r.scale; i++) s += T(X0 + (i + 0.5) * part, UP - bw * 0.06, i + 1, RED, Math.min(5, part * 0.8));
      s += T(END + 1.6, UP + 2.8, r.real, INKY, 5, END > 88 ? 'end' : 'start').replace('x="' + n2(END + 1.6) + '"', 'x="' + n2(END > 88 ? 98.6 : END + 1.6) + '"');
      // downstairs: the tiny one
      if (!act) { s += put(th, X0, DOWN, w, 'b', false, n ? '' : 'opacity=".55"') + D.pic(X.pick(), X0 + w * seatAt(th), DOWN - w * (th < 3 ? 0.27 : 0.36) - 1.4, lim(w * 0.34, 5, 12), n ? '' : 'class="k-bob"') + put(th, X0, DOWN, w, 'f', false, n ? '' : 'opacity=".55"');
        if (n) s += strip(X0, DOWN + 1.2, n, U, 2.3, '#8ecdf7', '#5fb0ec') + D.rect(lim(X0 + w / 2 - 6, 2, 86), DOWN + 4.4, 12, 7, '#fffaf0', 2.2, 'stroke="#c98a52" stroke-width=".6"') + K.txt(lim(X0 + w / 2, 8, 92), DOWN + 9.8, n, 5.6, INKY);
        else if (X.teach >= 1) s += '<g class="k-bob">' + D.arrow(X0 + U + 13, AY, X0 + U + 29, AY, '#ffe27a', 1.6) + '</g>';
        return s + D.pic('🧀', -20, -20, 1).slice(0, 0); }
      // the march
      var N = act.i, pos, h = len * 0.34, reach = X0 + r.scale * len, over = reach > END + 0.1, short = reach < END - 0.1, q = lim((ms - r.scale * act.step - 200) / 420, 0, 1), cx = END - 4;
      if (over) { pos = X0 + N * len; cx = Math.max(cx, pos + 4); } if (cx < 108) s += cheese(cx, UP - (over ? 0 : 0.4), 1.15 * (X.won() && q > 0.6 ? 0 : 1), 0);
      for (i = 0; i < N; i++) { var x = X0 + i * len; if (x > 100) break; var out = over && x + len > END + 0.1; s += D.rect(x + 0.2, UP - h - 1, len - 0.4, h + 1, out ? '#ffd9c7' : '#dff1ff', 0.8, 'stroke="' + (out ? '#e8590c' : BLUE) + '" stroke-width=".6"') + put(th, x + len * 0.04, UP - 0.2, len * 0.92, '') + D.circ(x + len / 2, UP - h * 0.42, Math.min(2.9, len * 0.24 + 0.6), '#ffffff', 'stroke="' + (out ? '#e8590c' : BLUE) + '" stroke-width=".45"') + K.txt(x + len / 2, UP - h * 0.42 + Math.min(1.6, len * 0.13 + 0.4), i + 1, Math.min(4.4, len * 0.36 + 1), '#4a2408'); }
      ran = X0 + Math.min(N * len, ms / act.step * len); var hopy = Math.abs(Math.sin(ms / act.step * PI)) * 4; if (act.crash && ms > act.crash + 500) s += D.pic('🐄', 95 - lim((ms - act.crash - 500) / 300, 0, 1) * 3, 37, 14) + cheese(86, 42, 0.8, -20); if (N >= r.scale && ms > r.scale * act.step) { ran = X0 + r.scale * len; hopy = 0; }
      var my = UP - h - 3.6 - hopy, mx = ran - 3; if (short && ms > r.scale * act.step) { mx = ran - 3 + q * 7; my = UP - h - 3.6 + q * (h + 0.2) - Math.sin(q * PI) * 4; } if (X.won() && q > 0) { mx = ran - 3 + q * 0; }
      if (mx < 104) s += D.pic(X.pick(), mx, my, 7.4, short && q >= 1 ? 'transform="rotate(180 ' + n2(mx) + ' ' + n2(my) + ')"' : '');
      if (short && q > 0.4) s += D.rect(ran + 0.4, UP - bw * 0.34, END - ran - 0.4, bw * 0.34, 'none', 1, 'stroke="' + RED + '" stroke-width=".7" stroke-dasharray="1.6 1.3"') + T((ran + END) / 2, UP - bw * 0.36, 'empty', RED, 4.4);
      // the tiny one at home, once it fits
      if (X.won() && q >= 0) { var b = Math.abs(Math.sin(ms / 170)) * (act.still ? 0 : 1.6); s += put(th, X0, DOWN, w, 'b') + D.pic(X.pick(), X0 + w * seatAt(th), DOWN - w * (th < 3 ? 0.27 : 0.36) - 1.4 - b, lim(w * 0.34, 5, 12)) + put(th, X0, DOWN, w, 'f') + strip(X0, DOWN + 1.2, n, U, 2.3, '#8ecdf7', '#5fb0ec'); }
      else s += strip(X0, DOWN + 1.2, n, U, 2.3, '#8ecdf7', '#5fb0ec');
      return s + D.rect(lim(X0 + w / 2 - 6, 2, 86), DOWN + 4.4, 12, 7, '#fffaf0', 2.2, 'stroke="#c98a52" stroke-width=".6"') + K.txt(lim(X0 + w / 2, 8, 92), DOWN + 9.8, n, 5.6, INKY);
    };
    return {
      picked: function () { V.set(pic()); }, begin: function () { seat(); V.set(pic()); },
      draw: function () { X.go(X.started() && !(act && act.kind === 'party') && !X.demo ? [77, 116.5, 40, 11] : null, X.won() ? 'Next' : 'Try it out!'); if (X.won()) grip.hide(); if (!act || act.still) V.set(pic()); if (!held && X.started()) seat(); },
      point: function () { return !act && (X.teach >= 2 || X.teach >= 1 && !d.moved) && d.n !== r.ans && !held ? [grip.x + 1, AY + 3] : null; },
      miss: function () { var low = d.n * r.scale < r.real; X.wave += 0; march(low ? 'low' : 'over'); X.say(low ? r.scale + ' of those reach only ' + r.scale * d.n + '. Mine is ' + r.real + '!' : r.scale + ' of those are ' + r.scale * d.n + ' long. Mind my wall!'); X.later(r.scale * 270 + 4200, function () { stop(); X.say(X.askFor()); }); },
      win: function () { keep(X, th); march('win'); X.say(r.scale + ' of yours, one of mine. A perfect fit!'); if (!X.demo && X.index === X.total - 1) X.sk.after(r.scale * 270 + 1700, function () { act = { kind: 'party' }; party(X, V); }); }
    };
  }

  /* ---------------------------------------------------------------- lay copies of the plan end to end (the real size) */
  function grow(X) {
    var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 24, 100, 100, 3, true), th = thingOf(X.G), U = unitOf(r), act = null, warm = knock(X, V), SH = lim(r.tiny * U * 0.36 + 3.4, 6, 14), CW = r.tiny * U, END = X0 + r.ans * U, cx = lim(30, CW / 2 + 5, 60), oneX = 80;
    var stop = function () { act = null; }, seen = function () { return X.teach >= 1 || X.help; };
    var add = function (v) { stop(); if (d.n + v > 99 || X0 + (d.n + v) * U > 103) { sound('no'); X.say('The wall is in the way!'); fx.shake(st, 0.5); return; } d.list.push(v); d.n += v; d.moved = true; sound(v > 1 ? 'ding' : 'pop'); fx.boom(st, 'dust', X0 + (d.n - v / 2) * U, UP - 1, { n: 8, size: 0.7 }); fx.note(st, lim(X0 + (d.n - v / 2) * U, 8, 92), UP - SH - 6, v > 1 ? String(d.n) : '+1', '#ffffff'); };
    st.zone({ id: 'room', x: 1, y: 27, w: 98, h: 43, look: 'ghost', layout: 'free', label: 'Gran\'s floor', showLabel: false, onDrop: function (sp) { sp.home(); sp.moveTo(sp.homeX, sp.homeY, { jump: true }); if (X.won() || !X.started()) return; X.wave += 1; X.say(X.askFor()); add(sp.value); X.draw(); } });
    var piece = function (id, v, x, label) { var w = Math.max(10, v * U + 1), h = Math.max(10, SH + 1); return X.g(st.sprite({ id: id, html: '<svg viewBox="' + [-w / 2, -h / 2, w, h].join(' ') + '" style="width:100%;height:100%;overflow:visible">' + sheet(th, -v * U / 2, SH / 2, v, U, SH) + '</svg>', w: w, h: h, x: x, y: DOWN - h / 2 + 0.4, z: 14, drag: true, value: v, kind: 'paper', label: label })); };
    var P1 = piece('copy', r.tiny, cx, 'The plan, ' + r.tiny + ' long. Drag it up'), P2 = piece('one', 1, oneX, 'One block of the plan. Drag it up');
    // the last sheet upstairs can be sent down again
    K.hot(X, 'back', 93, 52, 11, 11, 'Take the last sheet away', function () { if (!d.list.length) { sound('no'); return; } stop(); d.n -= d.list.pop(); d.moved = d.n > 0; sound('tick'); }, 12);

    var build = function (kind) {
      var me = act = { kind: kind, ms: 0 }, total = 2600, a = 0; sound('toot'); fx.boom(st, 'smoke', X0 + d.n * U / 2, UP - 6, { n: 20, size: 1.3 });
      run(X, total, function (k) { if (act !== me) return false; me.ms = k * total;
        if (a < 1 && me.ms > 420) { a = 1; sound('chop'); if (kind === 'over') { fx.shake(st, 1.4); fx.boom(st, 'dust', 93, 54, { n: 26, size: 1.5 }); } }
        if (a < 2 && me.ms > 1350) { a = 2; if (kind === 'win') { sound('ding'); fx.boom(st, 'star', 50, UP - 20, { n: 20 }); fx.note(st, 50, 34, 'Aaah!', '#ffe066'); } else if (kind === 'low') { sound('no'); fx.shake(st, 1); fx.note(st, 60, 38, 'Bump!', '#ffffff'); fx.boom(st, 'star', END - 6, UP - 4, { n: 10, size: 0.8 }); } else fx.note(st, 84, 44, 'Moo!', '#ffffff'); }
        V.set(pic()); }, function () { if (act === me) { me.still = true; V.set(pic()); } });
    };
    var pic = function () {
      if (X.step() < 2) return warm(); if (act && act.kind === 'party') return '';
      var s = '', i, x = X0, ms = act ? act.ms : 0, rug = X.teach >= 2 || X.help || !!act, W = d.n * U, k = lim((ms - 200) / 450, 0, 1), j = lim((ms - 700) / 650, 0, 1), hh = Math.min(1, 26 / (W / 30 * 10.6));
      if (act && act.kind === 'over') s += hole(k, k >= 1);
      if (!act) s += gran(68, UP, 1.05, d.n ? 'happy' : 'calm', { up: d.n ? 0.4 : 0 });
      s += D.rect(0, UP, 100, 3.8, '#a96f40');
      // the rug shows where the real thing has to reach
      if (rug) { s += D.rect(X0, UP - 0.2, r.ans * U, 2, '#ff8fb1', 0.8) + D.rect(X0 + 0.8, UP + 0.4, r.ans * U - 1.6, 0.6, '#ffffff', 0.3, 'opacity=".7"'); if (!act) for (i = 0; i < r.scale; i++) s += D.rect(X0 + i * CW + 0.3, UP - SH, CW - 0.6, SH - 0.6, 'rgba(255,255,255,.28)', 0.8, 'stroke="' + BLUE + '" stroke-width=".4" stroke-dasharray="1.3 1.1"') + (i >= Math.floor(d.n / r.tiny) ? T(X0 + (i + 0.5) * CW, UP - SH / 2 + 1.6, i + 1, BLUE, Math.min(5, CW * 0.4)) : ''); }
      if (!act) {
        d.list.forEach(function (v, q) { s += sheet(th, x, UP, v, U, SH) + (v > 1 && seen() ? D.circ(x + v * U / 2, UP - SH, 2.5, '#ffffff', 'stroke="' + BLUE + '" stroke-width=".5"') + K.txt(x + v * U / 2, UP - SH + 1.4, d.list.slice(0, q + 1).filter(function (z) { return z > 1; }).length, 3.8, BLUE) : ''); x += v * U; });
        if (d.n) s += D.line(X0, UP + 5.6, x, UP + 5.6, '#ffe27a', 0.6) + D.line(X0, UP + 4.6, X0, UP + 6.6, '#ffe27a', 0.6) + D.line(x, UP + 4.6, x, UP + 6.6, '#ffe27a', 0.6) + D.rect(lim(X0 + W / 2 - 7, 2, 84), UP + 2.4, 14, 6.6, '#fffaf0', 2, 'stroke="#c98a52" stroke-width=".6"') + K.txt(lim(X0 + W / 2, 9, 91), UP + 7.6, d.n, 5.4, INKY);
        if (d.list.length) s += D.circ(93, 52, 4, '#ffffff', 'stroke="#c98a52" stroke-width=".6"') + K.txt(93, 54.1, '↩', 5.6, INKY);
        // the names of the two papers downstairs
        s += T(cx, DOWN - SH - 2.4, 'the plan: ' + r.tiny, '#ffffff', 4.2).replace(/#fffaf0/g, '#4a2d20') + T(oneX, DOWN - Math.max(10, SH) - 0.6, '1 block', '#ffffff', 4.2).replace(/#fffaf0/g, '#4a2d20') + D.pic(X.pick(), 58 + (cx > 40 ? 6 : 0), DOWN - 3.6, 8.6, 'class="k-bob"');
        if (X.teach >= 1 && !d.n) s += '<g class="k-bob">' + D.arrow(cx, DOWN - SH - 8, cx, UP + 6, '#ffe27a', 1.5) + '</g>';
        return s;
      }
      // the real thing: the same shape as the plan, so many times as long
      var top = UP + 0.4, base = '<g transform="translate(' + X0 + ' ' + top + ') scale(' + (W / 30 * k).toFixed(4) + ' ' + (W / 30 * hh * k).toFixed(4) + ')">', seatY = UP - W / 30 * hh * 3.4, gx = 104 - j * (104 - (X0 + r.ans * U * seatAt(th))), gy = UP - Math.sin(j * PI) * 22, mood = 'happy', sit = j > 0.5, low = act.kind === 'low', hat = false;
      if (low) { hat = W < 13; gx = 104 - j * (104 - (hat ? X0 + W + 9 : Math.min(95, Math.max(X0 + W + 8, X0 + r.ans * U - 6)))); gy = UP - Math.sin(j * PI) * 22 + 0.5; mood = j >= 1 ? 'ouch' : 'happy'; s += D.rect(X0 + W + 0.6, UP - 7, r.ans * U - W - 0.6, 6.6, 'rgba(255,255,255,.35)', 0.8, 'stroke="' + RED + '" stroke-width=".6" stroke-dasharray="1.6 1.2"'); } else if (act.kind === 'win') { gy = UP - Math.sin(j * PI) * 24 - j * (th < 3 ? W / 30 * hh * 1.9 : lift(th, W * hh, 1.12)); if (j >= 1 && !act.still) gy -= Math.abs(Math.sin((ms - 1350) / 190)) * 2.4; } else { gx = 60; gy = UP - (th < 3 ? W / 30 * hh * 1.9 : lift(th, W * hh, 1.12)); mood = 'wow'; }
      var g = gran(gx, gy, 1.12, mood, { up: j > 0 && j < 1 || act.kind !== 'low' && j >= 1 ? 1 : 0, sit: sit }), inside = act.kind === 'win' || act.kind === 'over';
      if (hat && j > 0.75) s += g + put(th, gx - W / 2, UP - 25.6 - Math.sin(lim((ms - 1190) / 400, 0, 1) * PI) * 9, W, ''); else s += base + art(th, 'b') + '</g>' + (inside ? g : '') + base + art(th, 'f') + '</g>' + (inside ? '' : g);
      if (low && j >= 1) s += D.pic('⭐', gx - 9, UP - 24, 4) + D.pic('⭐', gx + 9, UP - 23, 3.4);
      // every block of the plan became this many
      if (X.won() && k >= 1) for (i = 0; i < r.tiny; i++) s += D.rect(X0 + i * r.scale * U + 0.15, UP + 0.3, r.scale * U - 0.3, 2.9, i % 2 ? '#5fb0ec' : '#8ecdf7', 0.6) + (r.scale * U > 2.6 ? K.txt(X0 + (i + 0.5) * r.scale * U, UP + 2.8, r.scale, Math.min(3, r.scale * U * 0.7), '#0b3a6b') : '');
      s += D.rect(lim(X0 + W / 2 - 7, 2, 84), UP + 4.4, 14, 6.6, '#fffaf0', 2, 'stroke="#c98a52" stroke-width=".6"') + K.txt(lim(X0 + W / 2, 9, 91), UP + 9.6, d.n, 5.4, INKY);
      return s + D.pic(X.pick(), 58 + (cx > 40 ? 6 : 0), DOWN - 3.6, 8.6, 'class="k-bob"');
    };
    return {
      picked: function () { V.set(pic()); }, begin: function () { V.set(pic()); },
      draw: function () { X.go(X.started() && !(act && act.kind === 'party') && !X.demo ? [28, 33.5, 40, 11] : null, X.won() ? 'Next' : 'Build it!'); if (X.won()) { P1.lock(); P2.lock(); } if (!act || act.still) V.set(pic()); },
      point: function () { return !act && (X.teach >= 2 || X.teach >= 1 && !d.moved) && d.n < r.ans ? [cx + 1, DOWN - SH / 2 + 1] : null; },
      miss: function () { var low = d.n < r.ans; build(low ? 'low' : 'over'); X.say(low ? 'Only ' + d.n + ' long! ' + (d.n < r.tiny ? 'That is smaller than the plan.' : 'I missed the seat.') : d.n + ' long! It went through my wall.'); X.later(5200, function () { stop(); X.say(X.askFor()); }); },
      win: function () { keep(X, th); build('win'); X.say(r.scale + ' × ' + r.tiny + ' = ' + r.ans + '. It fits my rug!'); if (!X.demo && X.index === X.total - 1) X.sk.after(3000, function () { act = { kind: 'party' }; P1.hide(); P2.hide(); party(X, V); }); }
    };
  }
})();
