/* Sidekick game shell: icetruck. Ice Cream Truck. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   The cones in the truck window ARE the picture graph: one tower of scoops for each flavor. Moo the cow sells them.
   The truck lost its song. Every good serve brings one note back. Gary the gull wants free ice cream and comes in a new disguise every round.
   One round is one job:
     take: 'more', of: ['mint', 'lemon']        slide the extra scoops off the taller tower into the dish.  trap: the whole tall tower
     take: 'both', of: ['berry', 'cherry']      slide both towers into the dish.                             trap: only the second tower
     take: 'rest', of: ['mint']                 everything that is not mint.                                 trap: only the mint
     read: 'mint', key: 10                      each scoop is 10 kids: put a cone in the box for every kid.   trap: 4 (counts scoops, not kids)
     build: 'lemon', key: 10, n: 45             45 kids: stack 4 and a half scoops.                          trap: 4 (in scoops)
     catch: ['mint', 'lemon'], key: 5           lemon must catch up: send enough kids. Then watch it grow.   trap: 4 (the scoops, not the kids)
   Round keys: graph (an object: flavor -> scoops, halves allowed in read, build and catch), the job, key, n, trap; teach, ask, why, win, say, hint, tag.
   Flavors: cherry lemon mint berry peach grape cocoa.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, time (beach park dusk), play (false: no warm-up), tops (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, doc = document;
  var FL = { cherry: '#f0476c', lemon: '#ffd63d', mint: '#5fd0a6', berry: '#6d7cf5', peach: '#ff9d66', grape: '#a868dc', cocoa: '#8f5e40' }, ORDER = Object.keys(FL);
  var LOOKS = {
    beach: { sky: ['#6fd3f2', '#c9f1fa', '#fff3d2'], body: '#ff7fa3', trim: '#fff3e4', awn: ['#ff4f81', '#ffffff'], wall: ['#fffaf0', '#fbe3cc'], ink: '#5a2a1c', sea: true },
    park: { sky: ['#74c4f4', '#d6f1ff', '#f4fbe0'], body: '#35bfa3', trim: '#fff8dc', awn: ['#ff9f1c', '#ffffff'], wall: ['#fffbe8', '#ffe9ae'], ink: '#4a3412' },
    dusk: { sky: ['#40327f', '#d2608f', '#ffc07a'], body: '#7a55c7', trim: '#ffe2a8', awn: ['#ffb02e', '#fff3d6'], wall: ['#463a86', '#2b2358'], ink: '#fff3d6', dark: true }
  }, NOW = LOOKS.beach;
  var FLOOR = 86, FIRST = 74.500, LINES = ['One note is back!', 'Two notes! It almost sounds like a song.', 'Three notes! Gary is humming along.', 'Four notes! One to go.', 'The whole song is back!'];
  var NOPE = ['That bird is not a customer.', 'Sunglasses do not fool me, Gary.', 'Nice mustache, Gary.', 'Lovely hair, Gary.', 'Fine, Gary. Here is your cone.'];

  // ---------------------------------------------------------------- painted things
  var ink = function () { return NOW.ink; }, darker = function (c, k) { return P.dark(c, k); };
  // one scoop, 12 wide, centered. part (0 to 1) shows only that much of it, cut from the left, the way half a picture is drawn in a graph
  var ball = function (x, y, c, part, more) {
    var g = P.grad([P.light(c, 0.6), c, P.dark(c, 0.14)], 'ball'), s = g.def + D.path('M1 7.800a6 6 0 0 1 12 0q.3 2.300 -1.300 2.500 -1.100 .1 -1.500 -.9 -.5 1.900 -1.800 1.900t-1.700 -1.500q-.5 1.700 -1.900 1.600t-1.500 -1.900q-.5 1 -1.500 .7 -1.400 -.4 -.8 -2.400z', g.url, 'stroke="' + P.dark(c, 0.16) + '" stroke-width=".3"') + D.oval(5, 4.700, 1.700, 1.050, '#ffffff', 'opacity=".75" transform="rotate(-28 5 4.700)"') + D.circ(9.300, 6.500, 0.36, P.dark(c, 0.3)) + D.circ(7, 8.300, 0.36, P.dark(c, 0.3)) + D.circ(4.600, 7.300, 0.36, '#ffffff'), f = part == null ? 1 : Math.max(0, Math.min(1, part));
    if (f < 0.02) return ''; return '<g ' + (more || '') + '><svg x="' + (x - 7).toFixed(2) + '" y="' + (y - 7).toFixed(2) + '" width="' + (0.8 + 13.200 * f).toFixed(2) + '" height="14" viewBox="0 0 ' + (0.8 + 13.200 * f).toFixed(2) + ' 14">' + s + (f < 0.99 ? D.rect(0.2 + 13.200 * f, 2.400, 0.6, 8, P.light(c, 0.7)) : '') + '</svg></g>';
  };
  var cone = function (x) {
    var g = P.grad(['#f7c777', '#dd9440'], 'flat'), i, s = g.def + D.poly([[x - 5.400, 77.500], [x + 5.400, 77.500], [x + 1.700, 88], [x - 1.700, 88]], g.url); for (i = -1; i < 2; i++) s += D.line(x + i * 3.200 - 1, 78, x + i * 1.200 + 0.8, 87.500, '#b8722c', 0.35) + D.line(x + i * 3.200 + 1, 78, x + i * 1.200 - 0.8, 87.500, '#b8722c', 0.35);
    return s + D.rect(x - 6, 76.300, 12, 2.300, '#f9d394', 1) + D.rect(x - 6, 76.300, 12, 0.8, '#fff0c9', 0.5);
  };
  // a flavor tower: v scoops, halves allowed. o: pitch, x, from (this many are new and pop in), ghost
  var tower = function (x, v, c, pitch, o) { o = o || {}; var s = '', i, n = Math.ceil(v - 1e-6); for (i = 0; i < n; i++) s += ball(x, FIRST - i * pitch, c, Math.min(1, v - i), o.from != null && i >= o.from ? 'class="k-pop" style="animation-delay:' + ((i - o.from) * 0.22).toFixed(2) + 's"' : ''); return s; };
  var scoopsTop = function (v, pitch) { return FIRST - (Math.ceil(v) - 1) * pitch - 5.200; };
  // Gary. disguise 0 to 4, happy when he finally gets a cone
  var gull = function (n, mood) {
    var s = D.oval(0, 0.2, 5, 0.9, 'rgba(20,10,35,.25)') + D.path('M-1.500 -2v2M1.500 -2v2', 'none', 'stroke="#f08c00" stroke-width=".9"') + D.path('M-5.800 -5.500q-.4 5 5.200 4.900t5.800 -5q.2 -3 -1.600 -5.500h-7q-2 2 -2.400 5.600z', '#ffffff') + D.path('M5.400 -7q2.400 3 1.400 6 -3 .2 -4.600 -2.400zM-5.400 -7q-2.400 3 -1.400 6 3 .2 4.600 -2.400z', '#9fb0c6') + D.circ(0, -12, 4.900, '#ffffff');
    s += D.circ(-1.900, -13, 1.550, '#fff', 'stroke="#c4cfdd" stroke-width=".25"') + D.circ(1.900, -13, 1.550, '#fff', 'stroke="#c4cfdd" stroke-width=".25"') + D.circ(mood === 'side' ? -2.500 : -1.700, -12.900, 0.75, '#2b2033') + D.circ(mood === 'side' ? 1.300 : 1.700, -12.900, 0.75, '#2b2033') + (mood === 'yum' ? D.path('M-2.800 -11q2.800 -1.200 5.600 0l-2.800 1.200zM-2.600 -10.400l2.600 2.800 2.600 -2.800 -2.600 1.100z', '#ff9f1c') : D.path('M-3 -11.200q3 -1.400 6 0l-3 2.800z', '#ff9f1c') + D.path('M-2.700 -10.800h5.400', 'none', 'stroke="#d9730d" stroke-width=".3"'));
    if (n === 1) s += D.rect(-3.900, -14.200, 3.500, 2.300, '#2b2033', 0.8) + D.rect(0.4, -14.200, 3.500, 2.300, '#2b2033', 0.8) + D.line(-0.6, -13.600, 0.6, -13.600, '#2b2033', 0.5) + D.line(-3.300, -13.800, -2.300, -12.500, '#7f7a99', 0.35) + D.line(1, -13.800, 2, -12.500, '#7f7a99', 0.35);
    if (n === 2) s += D.path('M0 -9.800q-2.200 -1.600 -4.600 .2 -1.200 .8 -1.700 -.3 0 2.400 2.700 2.400 2.600 0 3.600 -1.300 1 1.300 3.600 1.300 2.700 0 2.700 -2.400 -.5 1.100 -1.700 .3 -2.400 -1.800 -4.600 -.2z', '#4a2c1a') + D.oval(0, -16.800, 4.200, 0.9, '#6b3f22') + D.rect(-2.400, -19.400, 4.800, 2.600, '#6b3f22', 1) + D.rect(-2.400, -17.700, 4.800, 0.8, '#ffd23f');
    if (n === 3) s += D.path('M-5.300 -11q-1.600 -7.600 5.300 -7.800t5.300 7.800q1.800 3 .2 5.200 -2 -.6 -2 -4.600 -.6 -4.600 -3.500 -5.400t-3.500 5.400q0 4 -2 4.600 -1.600 -2.200 .2 -5.200z', '#e8a12d') + D.poly([[-1.500, -18.800], [-4.200, -20.600], [-4, -17]], '#ff5d8f') + D.poly([[-1.500, -18.800], [1.200, -20.600], [1, -17]], '#ff5d8f') + D.circ(-1.500, -18.800, 0.7, '#d62867');
    if (n >= 4) s += D.path('M-5 -7.400q5 3 10 0l1.400 6.200q-6.400 2.200 -12.800 0z', '#c9a26b') + D.line(0, -6, 0, -0.6, '#8f6b3c', 0.4) + D.path('M-4.600 -7.600l4.600 2.800 4.600 -2.800 -2 4 -2.600 -1.600 -2.600 1.600z', '#a98048') + D.rect(-2.900, -21.600, 5.800, 4.800, '#2b2033', 0.4) + D.oval(0, -16.700, 4.800, 0.9, '#2b2033') + D.rect(-2.900, -18.200, 5.800, 1, '#e23b45');
    return s;
  };
  var board = function (x, y, w, h, c) { return D.rect(x - w / 2, y - h / 2 + 0.8, w, h, 'rgba(40,16,8,.28)', 2) + D.rect(x - w / 2, y - h / 2, w, h, c || '#ffffff', 2, 'stroke="' + darker(NOW.body, 0.15) + '" stroke-width=".9"'); };
  // the truck's key: what one scoop stands for
  var keySign = function (x, y, key, hot) { return (hot ? P.glow(x, y, 15, '#ffe27a', 0.8) : '') + D.line(x - 6, y - 9, x - 6, y - 6, '#8a6a4a', 0.5) + D.line(x + 6, y - 9, x + 6, y - 6, '#8a6a4a', 0.5) + board(x, y, 23, 12.500, '#fffdf5') + '<g transform="translate(' + (x - 6.200) + ' ' + (y - 0.2) + ') scale(.62)">' + ball(0, 0, '#ff9db6') + '</g>' + K.txt(x + 3.400, y + 1.900, '= ' + key, 5.600, '#b3152c') + K.txt(x + 4, y + 5, 'kids', 2.900, '#5a2a1c'); };
  // a van with t kids in it
  var van = function (t, c) { var w = t === 1 ? 7 : 12.500, i, heads = Math.min(3, t), s = D.oval(0, 0.3, w * 0.52, 0.8, 'rgba(20,10,35,.3)'); if (t === 1) s += D.rect(-2.800, -5, 5.600, 1.300, c, 0.6) + D.path('M2.600 -4.600v-3.400h1.200', 'none', 'stroke="#4a3146" stroke-width=".7"'); else s += D.path('M-6 -1.600v-6.400q0 -2.600 2.600 -2.600h7q2.600 0 2.600 2.600v6.400z', c) + D.rect(-5, -9.400, 10, 3.600, '#d8f3ff', 0.8); var sk = ['#f0c3a0', '#8d5a3b', '#c68a5e'], hr = ['#3b2419', '#1d1a22', '#7a3b1b']; for (i = 0; i < heads; i++) { var x = t === 1 ? 0 : (i - (heads - 1) / 2) * 3.200, y = t === 1 ? -7.600 : -7.400; s += (t === 1 ? D.path('M-1.800 -5q0 -2 1.800 -2t1.800 2z', '#ff9f43') : '') + D.circ(x, y, 1.450, sk[(i + t) % 3]) + D.path('M' + (x - 1.450) + ' ' + (y - 0.2) + 'a1.450 1.450 0 0 1 2.900 0q-1.450 -.9 -2.900 0z', hr[(i + t) % 3]); }
    if (t > 1) s += D.path('M-6 -5.800h12.200v4.200h-12.200z', c) + K.txt(0, -2.200, t, 4, '#ffffff'); return s + D.circ(t === 1 ? -2 : -3.600, -1.200, t === 1 ? 1.100 : 1.500, '#4a3146') + D.circ(t === 1 ? 2 : 3.600, -1.200, t === 1 ? 1.100 : 1.500, '#4a3146') + D.circ(t === 1 ? -2 : -3.600, -1.200, 0.5, '#fff') + D.circ(t === 1 ? 2 : 3.600, -1.200, 0.5, '#fff'); };
  // a small cone, one for each kid
  var mini = function (x, y, s, c) { return D.poly([[x - 0.62 * s, y], [x + 0.62 * s, y], [x, y + 1.500 * s]], '#d9913f') + D.circ(x, y - 0.35 * s, 0.78 * s, c); };

  K.look('icetruck', {
    world: 'none|none|0||bell|2', host: '🐮', fx: 'bell',
    art: function (p) {
      var L = NOW, T = p.T, g = P.grad(L.sky), b = P.grad([P.light(L.body, 0.25), L.body, P.dark(L.body, 0.16)]), w = P.grad(L.wall), s = g.def + b.def + w.def + D.rect(0, 0, 100, T, g.url), y = p.top, i, cover = p.H < 100;
      if (L.dark) { for (i = 0; i < 26; i++) s += D.circ(p.rnd() * 100, p.rnd() * 30, 0.2 + p.rnd() * 0.3, '#fff', 'opacity=".8"'); s += P.sun(56, y + 2, 4, '#ffb35c'); } else s += P.sun(56, y - 1, 4.400) + P.cloud(32, y - 3, 1) + P.cloud(76, y - 8, 0.85) + P.cloud(95, y + 4, 0.9);
      if (L.sea) s += P.water(0, y + 7, 100, 18, '#35b3d6') + P.boat(70, y + 8.500, 0.5, '#ff5d8f'); else if (L.dark) s += D.path('M0 ' + (y + 12) + 'Q25 ' + (y - 2) + ' 50 ' + (y + 8) + 'T100 ' + (y + 4) + 'V' + (y + 30) + 'H0Z', '#5b3f8f'); else s += D.path('M0 ' + (y + 12) + 'Q25 ' + (y - 4) + ' 50 ' + (y + 8) + 'T100 ' + (y + 4) + 'V' + (y + 30) + 'H0Z', '#8fd07a') + P.tree(5, y + 12, 0.9) + P.tree(95, y + 9, 1);
      if (cover) return s + D.rect(0, y + 22, 100, 60, b.url) + awning(y + 18) + D.rect(4, y + 30, 92, 50, w.url, 2) + '<g transform="translate(0 ' + (y - 12) + ')">' + tower(15, 3, FL.mint, 6) + cone(15) + tower(85, 4, FL.cherry, 6) + cone(85) + '</g>';
      // the truck, seen from the side: roof, window, counter, panel, wheels
      s += D.rect(0, T - 9, 100, 9, L.dark ? '#3a2f57' : '#8d93a6') + D.rect(0, T - 9, 100, 1, 'rgba(255,255,255,.5)') + D.path('M20 ' + (y + 17) + 'h60l4 7H16z', P.light(L.body, 0.2)) + D.rect(-2, y + 21, 104, T - y - 26, b.url, 5) + D.rect(3.500, y + 26, 93, FLOOR - 26, w.url, 2, 'stroke="' + P.dark(L.body, 0.28) + '" stroke-width="1.400"');
      for (i = 0; i < 9; i++) s += D.line(4.500, y + 44 + i * 5, 95.500, y + 44 + i * 5, L.dark ? 'rgba(255,255,255,.07)' : 'rgba(160,100,60,.09)', 0.4);
      s += D.rect(0, y + FLOOR, 100, 4.400, '#f3f6fb', 1) + D.rect(0, y + FLOOR, 100, 1.300, '#ffffff', 0.6) + D.rect(0, y + FLOOR + 3.300, 100, 1.100, '#a9b4c8', 0.5) + D.rect(-2, y + 90.400, 104, 1.300, L.trim, 0, 'opacity=".55"');
      return s;
    },
    // Moo
    face: function (m) {
      var g = P.grad(['#ffffff', '#f7f1ec', '#dccfc7'], 'ball'), e = m === 'yay' ? D.path('M24 52q8 -10 16 0M60 52q8 -10 16 0', 'none', 'stroke="#3b2114" stroke-width="4.600"') : '<g class="lk-blink" style="transform-origin:50px 51px">' + D.oval(32, 51, m === 'oh' ? 6 : 5, m === 'oh' ? 8 : 6.800, '#3b2114') + D.oval(68, 51, m === 'oh' ? 6 : 5, m === 'oh' ? 8 : 6.800, '#3b2114') + D.circ(34, 48.500, 2.200, '#fff') + D.circ(70, 48.500, 2.200, '#fff') + '</g>';
      return g.def + D.path('M10 108q3 -24 40 -24t40 24z', '#ffffff') + D.path('M38 92l12 6 12 -6v12l-12 -5 -12 5z', '#ff4f81') + D.circ(50, 98, 3.200, '#c9285b') + D.path('M22 36Q6 26 3 42q2 12 20 8zM78 36Q94 26 97 42q-2 12 -20 8z', '#4a3a38') + D.path('M19 39Q9 33 7 42q4 7 14 5zM81 39Q91 33 93 42q-4 7 -14 5z', '#ffb3c4') + D.path('M30 24Q18 18 22 6q12 3 18 16zM70 24Q82 18 78 6q-12 3 -18 16z', '#f0d9a8') + D.path('M50 20q31 0 30 34 0 34 -30 34t-30 -34q-1 -34 30 -34z', g.url) + D.path('M56 21q26 2 24 36 -12 6 -20 -6 -8 -14 -4 -30z', '#4a3a38')
        + D.path('M30 28L34 8q16 -5 32 0l4 20q-20 -6 -40 0z', '#ffffff', 'stroke="#e4d6cc" stroke-width="1"') + D.path('M38 26l1.500 -19M50 24.500v-19.500M62 26l-1.500 -19', 'none', 'stroke="#ff4f81" stroke-width="4"') + D.path('M28 30q22 -8 44 0v-6q-22 -8 -44 0z', '#ff4f81') + D.oval(68, 51, 9.500, 10.500, '#ffffff') + D.oval(50, 74, 25, 15.500, '#ffc2cf') + D.oval(41, 70, 3.400, 2.600, '#c96a80') + D.oval(59, 70, 3.400, 2.600, '#c96a80') + (m === 'yay' ? D.path('M39 77q11 12 22 0z', '#8c2f3c') : m === 'oh' ? D.oval(50, 81, 5, 5.500, '#8c2f3c') : D.path('M41 78q9 6 18 0', 'none', 'stroke="#a34a62" stroke-width="3"')) + e;
    }
  });
  function awning(y) { var i, s = D.rect(0, y, 100, 7.500, NOW.awn[0]); for (i = 0; i < 10; i++) { var c = i % 2 ? NOW.awn[0] : NOW.awn[1]; s += D.rect(i * 10, y, 10.100, 8, c) + D.path('M' + i * 10 + ' ' + (y + 7.700) + 'h10v1.600a5 3.400 0 0 1 -10 0z', c); } return s + D.rect(0, y, 100, 1.400, 'rgba(255,255,255,.35)') + D.rect(0, y + 7, 100, 0.8, 'rgba(90,30,20,.14)'); }

  // ---------------------------------------------------------------- hands
  // press or drag a thing from the counter to the picture: both press its own key. hit(x, y) says whether the drop counts
  var grab = function (X, sp, html, size, hit) {
    var el = sp.el, st = X.stage, from = null, ghost = null, eat = false; el.style.touchAction = 'none'; el.style.cursor = 'grab';
    var put = function (e) { var p = st.toUnits(e.clientX, e.clientY); ghost.style.left = 'calc(' + (p.x - size / 2) + '*1cqw)'; ghost.style.top = 'calc(' + (p.y - size / 2) + '*1cqw)'; return p; }, end = function () { if (ghost) ghost.remove(); ghost = null; from = null; el.style.opacity = ''; };
    el.addEventListener('pointerdown', function (e) { if (!X.started() || X.won()) return; from = [e.clientX, e.clientY]; eat = false; try { el.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } });
    el.addEventListener('pointermove', function (e) { if (!from) return; if (!ghost) { if (Math.abs(e.clientX - from[0]) + Math.abs(e.clientY - from[1]) < 9) return; ghost = doc.createElement('div'); ghost.style.cssText = 'z-index:48;pointer-events:none;width:' + size + 'cqw;height:' + size + 'cqw'; ghost.innerHTML = html(); st.el.appendChild(ghost); el.style.opacity = '.45'; sound('tick'); } put(e); });
    el.addEventListener('pointerup', function (e) { var g = ghost, p = g ? put(e) : null; end(); if (!g) return; if (hit(p.x, p.y)) el.click(); else sound('no'); eat = true; setTimeout(function () { eat = false; }, 60); }); el.addEventListener('pointercancel', end);
    el.addEventListener('click', function (e) { if (eat) { eat = false; e.stopImmediatePropagation(); } }, true);
  };
  // a thing on the counter you can drag or press. face: svg inside -8 -12 16 16
  var item = function (X, id, x, y, w, face, label, cap, hit, fn) { var html = '<div style="width:100%;height:100%;position:relative"><div class="lk-key" style="position:absolute;inset:0"></div><svg viewBox="-' + w / 2 + ' -9 ' + w + ' 14" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none">' + face + K.txt(0, 4, cap, 3.300, '#4a1c04') + '</svg></div>', sp = X.g(X.stage.sprite({ id: id, html: html, w: w, h: 14, x: x, y: y, z: 10, label: label, tap: X.act(fn) })); grab(X, sp, function () { return '<svg viewBox="-8 -12 16 16" style="width:100%;height:100%;overflow:visible">' + face + '</svg>'; }, 15, hit); return sp; };
  var undoKey = function (X, x, y, fn) { X.key('undo', '↩', x, 14, false, 'Take the last one back', fn, 5, y, 14); };
  var cap = function (t) { return t.charAt(0).toUpperCase() + t.slice(1); }, int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, half = function (v) { return typeof v === 'number' && v >= 0 && v <= 7 && v * 2 % 1 === 0; }, rep = function (n, v) { var a = []; while (a.length < n) a.push(v); return a; }, words = function (v) { return v % 1 ? (v < 1 ? 'half a scoop' : Math.floor(v) + ' and a half scoops') : v + (v === 1 ? ' scoop' : ' scoops'); };
  // where the towers stand
  var stand = function (r, x0, x1) { var n = r.names.length; r.names.forEach(function (k, i) { r.x[k] = n === 1 ? (x0 + x1) / 2 : x0 + i * (x1 - x0) / (n - 1); }); };
  var names = function (r, hot, y) { return r.names.map(function (k) { var x = r.x[k], on = hot && hot.indexOf(k) >= 0, w = k.length * 2.200 + 4; return D.rect(x - w / 2, y || 91.600, w, 5.600, on ? '#ffe27a' : '#fffdf5', 2.200, 'stroke="' + FL[k] + '" stroke-width=".9"') + K.txt(x, (y || 91.600) + 4.100, k, 4, '#5a2a1c'); }).join(''); };
  // the kids of a scaled graph can be sent as single kids, half a scoop's worth or a full scoop's worth
  var lots = function (key, halves) { var a = [key]; if (halves && key / 2 > 1) a.push(key / 2); a.push(1); return a; }, paySteps = function (n, a) { var out = [], v = n; a.forEach(function (k) { var t = Math.floor(v / k); if (t) out.push({ tap: 'k' + k, times: t }); v -= t * k; }); return out; };

  var JOBS = {
    /* ------------------------------------------------ slide scoops off the towers into the dish */
    take: {
      read: function (o, no, r) {
        var k = o.take, of = o.of || [], g = r.g, want = {}, slip = {}, n = 0; if (['more', 'both', 'rest'].indexOf(k) < 0 || of.length !== (k === 'rest' ? 1 : 2) || !of.every(function (q) { return g[q] > 0; })) no('needs `take` (more, both or rest) and `of`, flavors in the graph'); r.names.forEach(function (q) { if (!int(g[q], 1, 7)) no('needs whole scoops, 1 to 7'); want[q] = 0; slip[q] = 0; });
        if (k === 'more') { if (g[of[0]] <= g[of[1]]) no('`of` names the taller tower first'); want[of[0]] = g[of[0]] - g[of[1]]; slip[of[0]] = g[of[0]]; } else if (k === 'both') { want[of[0]] = g[of[0]]; want[of[1]] = g[of[1]]; slip[of[1]] = g[of[1]]; } else { r.names.forEach(function (q) { if (q !== of[0]) want[q] = g[q]; }); slip[of[0]] = g[of[0]]; }
        r.names.forEach(function (q) { n += want[q]; }); if (n > 16) no('needs 16 scoops or fewer in the dish'); r.kind = 'take' + k; r.take = k; r.of = of; r.want = want; r.slip = slip; r.n = n; r.few = !!o.few; return r;
      },
      data: function (G) { var c = {}; G.r.names.forEach(function (q) { c[q] = 0; }); return { cup: c }; }, action: 'Serve!', say: 'Tap a scoop. It slides off, and all above it.',
      ask: function (r) { return r.take === 'more' ? (r.few ? 'How many fewer ' + r.of[1] + ' than ' + r.of[0] + '? Serve that many ' + r.of[0] + '!' : 'How many more ' + r.of[0] + ' than ' + r.of[1] + '? Serve the extras!') : r.take === 'both' ? 'How many ' + r.of[0] + ' and ' + r.of[1] + ' in all? Serve them!' : 'How many are not ' + r.of[0] + '? Serve all of those!'; },
      win: function (r) { var g = r.g, a = r.of[0], b = r.of[1]; return r.take === 'more' ? g[a] + ' − ' + g[b] + ' = ' + r.n + '. ' + r.n + (r.few ? ' fewer ' + b + '.' : ' more ' + a + '.') : r.take === 'both' ? g[a] + ' + ' + g[b] + ' = ' + r.n + ' in all.' : r.names.filter(function (q) { return q !== a; }).map(function (q) { return g[q]; }).join(' + ') + ' = ' + r.n + ' that are not ' + a + '.'; },
      why: function (r) { return r.take === 'more' ? r.g[r.of[0]] + ' is all the ' + r.of[0] + '. We want only the extra ones.' : r.take === 'both' ? 'That is only ' + r.of[1] + '. Put the ' + r.of[0] + ' in too.' : 'Those are the ' + r.of[0] + '. We want all the others!'; },
      steps: function (r, slip) { var w = slip ? r.slip : r.want, out = []; r.names.forEach(function (q, i) { if (w[q]) out.push({ tap: 'c' + (i + 1), times: w[q] }); }); return out; },
      check: function (r, d) { return r.names.every(function (q) { return d.cup[q] === r.want[q]; }); }, trap: function (r, d) { return r.names.every(function (q) { return d.cup[q] === r.slip[q]; }); }, ready: function (r, d) { return r.names.some(function (q) { return d.cup[q] > 0; }); },
      how: function (r) { return r.take === 'more' ? [{ at: 0, say: 'The dotted line shows where ' + r.of[1] + ' stops.' }, { at: 1, say: 'Slide the scoops above it into the dish.' }] : [{ at: 0, say: 'Tap a tower. Its scoops slide into the dish.' }, { at: 2, say: 'The sign counts the scoops in the dish.' }]; },
      lesson: function (r) { var g = r.g, a = r.of[0], b = r.of[1]; return r.take === 'more' ? [{ at: 0, say: cap(a) + ' has ' + g[a] + '. ' + cap(b) + ' has ' + g[b] + '. Look at the dotted line.' }, { at: 1, say: 'Up to the line they are the same. Only the ones above are extra.' }, { at: r.n, say: g[a] + ' take away ' + g[b] + ' is ' + r.n + '.' }] : r.take === 'both' ? [{ at: 0, say: 'In all means put both together.' }, { at: 1, say: 'First all the ' + (r.names.indexOf(a) < r.names.indexOf(b) ? a : b) + '. Then all the other.' }, { at: r.n, say: g[a] + ' and ' + g[b] + ' make ' + r.n + '.' }] : [{ at: 0, say: 'Leave the ' + a + ' alone. Take all the others.' }, { at: r.n, say: 'That makes ' + r.n + ' that are not ' + a + '.' }]; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, hist = [], last = '', num = K.readout(X, 89.500, 103.500, 15, 9.500); stand(r, 18, r.names.length > 3 ? 75 : 68);
        var off = function (q) { return function () { var left = r.g[q] - d.cup[q]; if (!left) { sound('no'); X.say('This cone is empty!'); return; } d.cup[q] += 1; hist.push(q); d.moved = true; last = q; sound('pop'); fx.fly(st, '', [r.x[q], FIRST - (left - 1) * r.pitch], spot(hist.length - 1), { html: '<svg viewBox="0 0 14 14" style="width:100%">' + ball(7, 7, FL[q]) + '</svg>', size: 11, ms: 330, high: 6 }); }; };
        var spot = function (k) { return [10 + (k % 12) * 5.800, 102.200 - Math.floor(k / 12) * 4.400]; };
        r.names.forEach(function (q, i) { K.hot(X, 'c' + (i + 1), r.x[q], 93.500, 16, 10, 'The ' + q + ' tower. Tap its name to take the top scoop', off(q)); });
        K.touch(st, { x: 4, y: 37, w: 78, h: 49, z: 11, on: function () { return X.started() && !X.won(); }, tap: function (px, py) { var b = 0, dist = 99, q, left, k; r.names.forEach(function (n, i) { var z = Math.abs(px - r.x[n]); if (z < dist) { dist = z; b = i; } }); q = r.names[b]; left = r.g[q] - d.cup[q]; if (dist > 7.500 || !left || py < FIRST - (left - 1) * r.pitch - 7) return null; k = Math.max(0, Math.min(left - 1, Math.round((FIRST - py) / r.pitch))); for (var n = left - k; n > 1; n--) st.sprites['c' + (b + 1)].el.click(); return 'c' + (b + 1); } });
        X.key('undo', 'Put one back', 40, 44, false, 'Put the last scoop back', function () { if (!hist.length) { sound('no'); return; } d.cup[hist.pop()] -= 1; sound('tick'); }, 4.400, 115.200, 11);
        return {
          draw: function () {
            var s = '', show = X.teach >= 2 || X.help || X.won(), i, y;
            for (i = 1; i <= 7; i++) { y = FIRST - (i - 1) * r.pitch; if (y > 38) s += K.txt(7, y + 0.200, i, 3.600, ink(), 'middle', ' opacity=".75"'); }
            if (r.take === 'more') { y = FIRST - (r.g[r.of[1]] - 0.5) * r.pitch - 0.4; if (show) s += D.rect(r.x[r.of[0]] - 7.500, FIRST - (r.g[r.of[0]] - 0.5) * r.pitch - 3.400, 15, (r.g[r.of[0]] - r.g[r.of[1]]) * r.pitch + 3, 'rgba(255,226,122,.55)', 3); }
            r.names.forEach(function (q) { s += tower(r.x[q], r.g[q] - d.cup[q], FL[q], r.pitch); for (i = r.g[q] - d.cup[q]; i < r.g[q]; i++) s += D.circ(r.x[q], FIRST - i * r.pitch, 5.200, 'none', 'stroke="' + FL[q] + '" stroke-width=".5" stroke-dasharray="1.300 1.100" opacity=".9"'); s += cone(r.x[q]); });
            if (r.take === 'more' && show) s += D.line(9, y, 95, y, '#e23b45', 0.7, 'stroke-dasharray="2 1.400"'); X.over = r.take === 'more' && show ? D.text(88, y - 1.700, 'extra', 4, '#b3152c') + D.text(88, y + 4.300, 'same', 4, '#5a2a1c') : '';   // these two words stand in front of Gary's hat
            s += names(r, show ? r.of : null);
            // the dish
            s += D.path('M3.500 100h74q-1 8 -9 8h-56q-8 0 -9 -8z', 'rgba(255,255,255,.95)', 'stroke="#a9b4c8" stroke-width=".7"'); for (i = 0; i < hist.length; i++) { var p = spot(i); s += '<g transform="translate(' + p[0] + ' ' + p[1] + ') scale(.66)">' + ball(0, 0, FL[hist[i]]) + '</g>'; } s += D.path('M3.500 104q36 3.400 74 0 -2.200 4 -9 4h-56q-6.800 0 -9 -4z', '#dbe6f3') + D.path('M4.500 103.600q36 3.400 72 0', 'none', 'stroke="#ffffff" stroke-width=".9"');
            V.set(s); num.set(String(hist.length), '', 6);
          },
          point: function () { for (var i = 0; i < r.names.length; i++) { var q = r.names[i]; if (d.cup[q] > r.want[q]) return [44, 117]; } for (i = 0; i < r.names.length; i++) { q = r.names[i]; if (d.cup[q] < r.want[q]) return [r.x[q] + 1, FIRST - (r.take === 'more' ? r.g[r.of[1]] : 0) * r.pitch]; } return null; },
          miss: function () { var a = r.of[0], b = r.of[1], wrong = r.names.filter(function (q) { return d.cup[q] > r.want[q]; })[0], few = r.names.filter(function (q) { return d.cup[q] < r.want[q]; })[0]; X.say(r.take === 'more' && wrong === a ? 'Too many! Gary ate one. Keep ' + r.g[b] + ' on the ' + a + ' cone.' : wrong ? 'We did not ask for ' + wrong + '. Gary did.' : r.take === 'more' ? 'Still more ' + a + ' than ' + b + '. Take off more.' : 'Some ' + few + ' is still up there.'); },
          win: function () { return [38, 98]; }, tip: function () { var q = r.take === 'rest' ? r.of[0] : r.take === 'more' ? r.of[0] : r.names.filter(function (n) { return d.cup[n] === 0; })[0]; return [r.x[q], r.g[q] - d.cup[q]]; }
        };
      }
    },
    /* ------------------------------------------------ one cone in the box for every kid the scoops stand for */
    read: {
      read: function (o, no, r) { var q = o.read, v = r.g[q], n = v * o.key; if (!half(v) || !(v > 0)) no('`read` names a flavor in the graph'); if (!int(o.key, 2, 20) || n % 1) no('needs a `key` (2 to 20) that gives whole kids'); if (!int(o.trap, 1, 80) || o.trap === n) no('needs a `trap` that is not ' + n); r.kind = 'read'; r.of = q; r.v = v; r.key = o.key; r.n = n; r.trap = o.trap; r.lots = lots(o.key, true); return r; },
      data: function () { return { list: [], n: 0 }; }, action: 'Close the box!', say: 'Drag cones into the box. One for each kid.',
      ask: function (r) { return 'How many kids picked ' + r.of + '? One cone for each!'; }, win: function (r) { var a = rep(Math.floor(r.v), r.key); if (r.v % 1) a.push(r.key / 2); return a.join(' + ') + ' = ' + r.n + ' kids.'; }, why: function (r) { return 'You counted scoops. But every scoop is ' + r.key + ' kids!'; },
      steps: function (r, slip) { return slip ? [{ tap: 'k1', times: r.trap }] : paySteps(r.n, r.lots); },
      check: function (r, d) { return d.n === r.n; }, trap: function (r, d) { return d.n === r.trap; }, ready: function (r, d) { return d.n > 0; },
      how: function (r) { return [{ at: 0, say: 'This sign is the key: 1 scoop is ' + r.key + ' kids.' }, { at: 1, say: 'Fill one shelf of the box for each scoop.' }]; },
      lesson: function (r) { var w = Math.floor(r.v), a = [{ at: 0, say: 'Look at the key. One scoop is ' + r.key + ' kids.' }, { at: 1, say: w + (w === 1 ? ' scoop is ' : ' scoops are ') + rep(w, r.key).join(' + ') + ', so ' + w * r.key + '.' }]; if (r.v % 1) a.push({ at: w, say: 'Half a scoop is half of ' + r.key + ': ' + r.key / 2 + '. That makes ' + r.n + '.' }); return a; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, cw = Math.min(2.600, 26 / r.key), bx = 66; stand(r, 12, 42); r.x[r.of] = 47; r.names.filter(function (q) { return q !== r.of; }).forEach(function (q, i, a) { r.x[q] = a.length === 1 ? 20 : 12 + i * 17; });
        var into = function (v) { return function () { if (d.n + v > r.key * 7) { sound('no'); X.say('The box is full!'); return; } d.list.push(v); d.n += v; d.moved = true; sound('pop'); }; };
        r.lots.forEach(function (v, i) { var two = v > 5, n = two ? Math.ceil(v / 2) : v, k, m, f = '', w = 24, gap = Math.min(two ? 2.9 : 3.4, 21 / n); for (k = 0; k < v; k++) { m = two && k >= n ? v - n : n; f += mini((k % n - (m - 1) / 2) * gap, two ? (k < n ? -6.500 : -2.500) : -3.600, two ? Math.min(1.45, gap * 0.58) : 2, FL[r.of]); } item(X, 'k' + v, 15 + i * 26, 113, w, f, v + (v === 1 ? ' cone' : ' cones'), v === 1 ? '1 cone' : v + ' cones', function (x, y) { return y < 100 && x > 52; }, into(v)); }); undoKey(X, 91, 113, function () { if (!d.list.length) { sound('no'); return; } d.n -= d.list.pop(); sound('tick'); });
        return {
          draw: function () {
            var s = '', show = X.teach >= 2 || X.help || X.won(), i, k, rows = Math.max(Math.ceil(r.v), 1);
            r.names.forEach(function (q) { if (q === r.of) return; s += '<g opacity=".55">' + tower(r.x[q], r.g[q], FL[q], r.pitch) + cone(r.x[q]) + '</g>'; }); s += P.glow(47, 60, 22, '#fff3b0', NOW.dark ? 0.5 : 0.9) + tower(47, r.v, FL[r.of], r.pitch) + cone(47);
            // the box: one shelf beside every scoop, as wide as one scoop's worth of kids
            var top = FIRST - 6 * r.pitch - r.pitch / 2, bot = FIRST + r.pitch / 2; s += D.rect(bx - 2.200, top - 1.600, 30.400, bot - top + 3.200, '#c98a4b', 1.600) + D.rect(bx - 1, top - 0.6, 28, bot - top + 1.200, '#fff6e2', 1);
            for (i = 0; i < 7; i++) { var y = FIRST - i * r.pitch; s += D.line(bx - 1, y + r.pitch / 2, bx + 27, y + r.pitch / 2, '#e3b987', 0.5); if (show && i < rows) s += D.arrow(55, y, 62.500, y, '#e23b45', 0.55) + D.text(58.300, y - 1.200, i < Math.floor(r.v) ? r.key : r.key / 2, 3.400, '#b3152c'); }
            for (k = 0; k < d.n; k++) { var row = Math.floor(k / r.key), cx = bx + (k % r.key + 0.5) * cw * (26 / (cw * r.key)); s += mini(cx, FIRST - row * r.pitch - 0.2, Math.min(1.350, 26 / r.key / 1.700, r.pitch / 3.400), FL[r.of]); }
            s += names(r, [r.of]) + keySign(17, 47, r.key, show) + board(80, 95.500, 30, 8.600, '#fffdf5') + K.txt(80, 97.700, X.teach >= 1 || X.help || X.won() ? d.n + ' kids' : d.n ? '? kids' : '0 kids', 5.400, '#b3152c'); V.set(s);
          },
          point: function () { var v = r.n - d.n; if (!v) return null; if (v < 0) return [94, 118]; for (var i = 0; i < r.lots.length; i++) if (v >= r.lots[i]) return [18 + i * 26, 118]; return null; },
          miss: function () { X.say(d.n === r.trap ? 'Only ' + d.n + ' cones? ' + r.n + ' kids are waiting!' : d.n < r.n ? (r.n - d.n) + ' kids got no cone. Check the key!' : (d.n - r.n) + ' too many. Gary says thank you.'); },
          win: function () { return [80, 70]; }, tip: function () { return [47, r.v]; }
        };
      }
    },
    /* ------------------------------------------------ stack the scoops that a number needs */
    build: {
      read: function (o, no, r) { var q = o.build, v = o.n / o.key; if (r.g[q] == null) no('`build` names a flavor in the graph'); if (!int(o.key, 2, 20) || !half(v) || !v) no('needs `key` and `n` that give whole or half scoops, up to 7'); if (!half(o.trap) || o.trap === v) no('needs a `trap` in scoops that is not ' + v); r.kind = 'build'; r.of = q; r.key = o.key; r.n = o.n; r.v = v; r.trap = o.trap; return r; },
      data: function () { return { h: 0 }; }, action: 'Show the kids!', say: 'Drag scoops up to the empty cone.',
      ask: function (r) { return r.n + ' kids picked ' + r.of + '. Stack the scoops!'; }, win: function (r) { return words(r.v) + ' is ' + r.n + ' kids.'; }, why: function (r) { return 'That tower says ' + r.trap * r.key + ' kids. We need ' + r.n + '.'; },
      steps: function (r, slip) { var v = slip ? r.trap : r.v, out = []; if (Math.floor(v)) out.push({ tap: 'whole', times: Math.floor(v) }); if (v % 1) out.push({ tap: 'halfs', times: 1 }); return out; },
      check: function (r, d) { return d.h === r.v * 2; }, trap: function (r, d) { return d.h === r.trap * 2; }, ready: function (r, d) { return d.h > 0; },
      how: function (r) { return [{ at: 0, say: 'The key says 1 scoop is ' + r.key + ' kids.' }, { at: 1, say: 'Stack scoops until the tower says ' + r.n + '.' }]; },
      lesson: function (r) { var w = Math.floor(r.v), a = [{ at: 0, say: 'One scoop is ' + r.key + ' kids. Count up by ' + r.key + '.' }, { at: Math.max(1, w), say: w + (w === 1 ? ' scoop is ' : ' scoops are ') + w * r.key + ' kids.' }]; if (r.v % 1) a.push({ at: w, say: r.key / 2 + ' more is half of ' + r.key + '. So half a scoop!' }); return a; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, fresh = -1; r.names.filter(function (q) { return q !== r.of; }).forEach(function (q, i) { r.x[q] = 15 + i * 17; }); r.x[r.of] = 64;
        var add = function (h) { return function () { if (d.h + h > 14) { sound('no'); return; } fresh = Math.floor(d.h / 2); d.h += h; d.moved = true; sound('pop'); fx.boom(st, 'spark', 64, FIRST - fresh * r.pitch, { n: 8, colors: [FL[r.of], '#ffffff'] }); }; }, hit = function (x, y) { return y < 100; };
        item(X, 'whole', 20, 113, 28, '<g transform="translate(0 -3.200) scale(.72)">' + ball(0, 0, FL[r.of]) + '</g>', 'One scoop', '1 scoop', hit, add(2)); item(X, 'halfs', 52, 113, 28, '<g transform="translate(1 -3.200) scale(.72)">' + ball(0, 0, FL[r.of], 0.5) + '</g>', 'Half a scoop', 'half', hit, add(1)); undoKey(X, 88, 113, function () { if (!d.h) { sound('no'); return; } d.h -= d.h % 2 ? 1 : 2; fresh = -1; sound('tick'); });
        return {
          draw: function () {
            var s = '', show = X.teach >= 1 || X.help || X.won(), i, v = d.h / 2; r.names.forEach(function (q) { if (q !== r.of) s += '<g opacity=".7">' + tower(r.x[q], r.g[q], FL[q], r.pitch) + cone(r.x[q]) + '</g>'; }); s += P.glow(64, 62, 20, '#fff3b0', NOW.dark ? 0.5 : 0.9) + tower(64, v, FL[r.of], r.pitch, { from: fresh < 0 ? 99 : fresh }) + cone(64);
            if (show) for (i = 0; i < Math.ceil(v); i++) s += D.text(76, FIRST - i * r.pitch + 1.400, v - i >= 1 ? (i + 1) * r.key : v * r.key, 4, '#b3152c');
            s += names(r, [r.of]) + keySign(86, 48, r.key, X.teach >= 1 || X.help) + board(88, 73, 17, 10, '#fffdf5') + K.txt(88, 74.200, r.n, 5.600, '#b3152c') + K.txt(88, 77, 'kids', 2.900, '#5a2a1c'); V.set(s);
          },
          point: function () { return d.h > r.v * 2 ? [92, 118] : r.v * 2 - d.h >= 2 ? [24, 118] : r.v * 2 - d.h === 1 ? [56, 118] : null; },
          miss: function () { var n = d.h / 2 * r.key; X.say('That tower says ' + n + ' kids. ' + r.n + ' kids came!'); },
          win: function () { return [64, 60]; }, tip: function () { return [64, r.v]; }
        };
      }
    },
    /* ------------------------------------------------ send kids until the short tower has caught up. Then watch it grow */
    catch: {
      read: function (o, no, r) { var c = o['catch'], a = c[0], b = c[1], n; if (!half(r.g[a]) || !half(r.g[b]) || r.g[a] <= r.g[b]) no('`catch` names the taller flavor first, then the shorter'); n = (r.g[a] - r.g[b]) * o.key; if (!int(o.key, 2, 20) || n % 1) no('needs a `key` that gives whole kids'); if (!int(o.trap, 1, 80) || o.trap === n) no('needs a `trap` that is not ' + n); r.kind = 'catch'; r.a = a; r.b = b; r.key = o.key; r.dif = r.g[a] - r.g[b]; r.n = n; r.trap = o.trap; r.few = !!o.few; r.lots = lots(o.key, r.dif % 1 > 0); return r; },
      data: function () { return { list: [], n: 0 }; }, action: 'Open up!', say: 'Send kids to the short tower. Then watch it grow!',
      ask: function (r) { return r.few ? 'How many fewer kids picked ' + r.b + ' than ' + r.a + '? Send them!' : 'How many more kids picked ' + r.a + ' than ' + r.b + '? Send them!'; }, win: function (r) { return r.dif % 1 ? words(r.dif) + ' is ' + r.n + ' kids.' : r.dif + ' scoops more, ' + r.key + ' kids each: ' + r.n + ' kids.'; }, why: function (r) { return 'They are ' + words(r.dif) + ' apart. Every scoop is ' + r.key + ' kids!'; },
      steps: function (r, slip) { return slip ? [{ tap: 'k1', times: r.trap }] : paySteps(r.n, r.lots); },
      check: function (r, d) { return d.n === r.n; }, trap: function (r, d) { return d.n === r.trap; }, ready: function (r, d) { return d.n > 0; },
      how: function (r) { return [{ at: 0, say: 'The key says ' + r.key + ' kids make 1 scoop.' }, { at: 1, say: 'Every van of ' + r.key + ' makes the short tower grow.' }]; },
      lesson: function (r) { var w = Math.floor(r.dif), a = [{ at: 0, say: cap(r.b) + ' needs ' + words(r.dif) + ' more to be as tall.' }, { at: 1, say: 'One scoop is ' + r.key + ' kids. ' + (w > 1 ? rep(w, r.key).join(' + ') + ' = ' + w * r.key + '.' : 'So send ' + r.key + ' kids.') }]; if (r.dif % 1) a.push({ at: w, say: 'Half a scoop is ' + r.key / 2 + ' kids. ' + r.n + ' in all.' }); else a.push({ at: w, say: r.dif + ' scoops of ' + r.key + ' is ' + r.n + ' kids.' }); return a; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, open = false, tip = false; r.names.filter(function (q) { return q !== r.a && q !== r.b; }).forEach(function (q, i) { r.x[q] = 13 + i * 15; }); var o = r.names.length - 2; r.x[r.a] = o ? 38 : 26; r.x[r.b] = o ? 58 : 52;
        var into = function (v) { return function () { open = false; tip = false; if (d.list.length >= 9 || d.n + v > 90) { sound('no'); X.say('The line is too long!'); return; } d.list.push(v); d.n += v; d.moved = true; sound(v > 1 ? 'toot' : 'pop'); }; };
        r.lots.forEach(function (v, i) { item(X, 'k' + v, 15 + i * 26, 114, 24, '<g transform="translate(0 .2) scale(.86)">' + van(v, ['#e23b45', '#2f6fdb', '#0c9a9a'][i]) + '</g>', v + (v === 1 ? ' kid' : ' kids'), v + (v === 1 ? ' kid' : ' kids'), function (x, y) { return y < 106; }, into(v)); }); undoKey(X, 91, 114, function () { open = false; tip = false; if (!d.list.length) { sound('no'); return; } d.n -= d.list.pop(); sound('tick'); });
        return {
          draw: function () {
            var s = '', on = open || X.won() || X.teach >= 2 || X.demo, show = X.teach >= 1 || X.help || X.won(), i, now = r.g[r.b] + (on ? Math.min(d.n / r.key, 7 - r.g[r.b]) : 0), x = r.x[r.b], y = FIRST - (r.g[r.a] - 0.5) * r.pitch - 0.6;
            r.names.forEach(function (q) { if (q === r.b) return; s += (q === r.a ? '' : '<g opacity=".55">') + tower(r.x[q], r.g[q], FL[q], r.pitch) + cone(r.x[q]) + (q === r.a ? '' : '</g>'); });
            for (i = Math.ceil(now); i < r.g[r.a]; i++) s += show ? D.circ(x, FIRST - i * r.pitch, 5.200, 'rgba(255,255,255,.35)', 'stroke="' + FL[r.b] + '" stroke-width=".6" stroke-dasharray="1.300 1.100"') : '';
            s += '<g' + (tip ? ' transform="rotate(22 ' + x + ' 88)"' : '') + '>' + tower(x, now, FL[r.b], r.pitch, { from: open || X.won() ? Math.floor(r.g[r.b] + 0.01) : 99 }) + cone(x) + '</g>' + D.line(r.x[r.a] - 7, y, x + 9, y, '#e23b45', 0.7, 'stroke-dasharray="2 1.400"');
            if (show) for (i = Math.floor(r.g[r.b]); i < r.g[r.a]; i++) { var part = Math.min(1, r.g[r.a] - i) - Math.max(0, r.g[r.b] - i); if (part > 0) s += D.text(x + 7.500, FIRST - i * r.pitch + 1.300, '+' + part * r.key, 3.800, '#b3152c', 'start'); }
            s += names(r, [r.a, r.b]) + keySign(83, 47, r.key, show);
            // the line of kids
            var at = 6; s += D.rect(-1, 98.600, 102, 7.200, NOW.dark ? '#2f2650' : '#7d8498') + D.line(1, 105, 99, 105, '#ffffff', 0.4, 'stroke-dasharray="3 2"'); d.list.forEach(function (v, k) { var w = v === 1 ? 7 : 12.500; s += '<g' + (k === d.list.length - 1 ? ' class="k-pop"' : '') + '><g transform="translate(' + (at + w / 2 - 3) + ' 104.700) scale(.7)">' + van(v, v === r.key ? '#e23b45' : v === 1 ? '#0c9a9a' : '#2f6fdb') + '</g></g>'; at += w * 0.74 + 0.8; });
            s += board(83, 62, 24, 10.500, '#fffdf5') + K.txt(83, 63.300, d.n, 6, '#b3152c') + K.txt(83, 66.300, d.n === 1 ? 'kid sent' : 'kids sent', 2.900, '#5a2a1c'); V.set(s);
          },
          point: function () { var v = r.n - d.n; if (!v) return null; if (v < 0) return [94, 119]; for (var i = 0; i < r.lots.length; i++) if (v >= r.lots[i]) return [18 + i * 26, 119]; return null; },
          miss: function () { open = true; tip = d.n > r.n; X.say(d.n === r.trap && d.n < r.key ? d.n + ' kids are not even one scoop!' : d.n < r.n ? 'It grew, but it is still too short.' : 'Too tall! It tips over. Gary loves it.'); X.later(6000, function () { open = false; tip = false; X.say(X.askFor()); }); },
          win: function () { return [r.x[r.b], FIRST - r.g[r.a] * r.pitch]; }, tip: function () { return [r.x[r.b], r.g[r.a]]; }
        };
      }
    }
  };

  S.shell.add('icetruck', function (spec) {
    NOW = LOOKS[spec.time] || LOOKS.beach;
    var J = function (G) { return JOBS[G.r.job]; }, of = function (k) { return function (G) { var v = J(G)[k]; return typeof v === 'function' ? v(G.r, G) : v; }; };
    return K.build('icetruck', spec, {
      picks: ['🍒', '🍓', '⭐', '🍪', '🌈', '☂️'], pickKey: 'tops', pickLabel: 'Put this on top of the truck', lines: ['What goes on top?', 'Ring the bell 3 times!'], intro: 'Pick a topping. Then ring the bell!',
      host: '🐮', hostLabel: 'Moo, who drives the truck', emoji: '🍦', done: 'The truck sings again!', last: 'Last customer. You run the truck!', askSize: 4.500, cheerAt: [50, 42], pickY: 112, finale: 4400,
      read: function (o, name) {
        var no = function (m) { fail('icetruck', name + ' ' + m); }, job = '', k, r = { g: o.graph || {}, x: {} }; for (k in JOBS) if (o[k] != null) job = k; if (!job) no('needs a job: ' + Object.keys(JOBS).join(', '));
        r.names = Object.keys(r.g); if (r.names.length < 2 || r.names.length > 4 || !r.names.every(function (q) { return FL[q] && half(r.g[q]); })) no('needs `graph`: 2 to 4 flavors (' + ORDER.join(' ') + ') with 0 to 7 scoops'); r.pitch = 5.250; JOBS[job].read(o, no, r); r.job = job; return r;
      },
      data: function (G) { return J(G).data(G); }, say: of('say'), ask: of('ask'), action: of('action'), win: of('win'), why: of('why'), lesson: function (G) { return J(G).lesson(G.r); }, how: function (G) { return J(G).how(G.r); }, steps: function (G, slip) { return J(G).steps(G.r, slip); },
      check: function (r, d) { return JOBS[r.job].check(r, d); }, trap: function (r, d) { return JOBS[r.job].trap(r, d); }, ready: function (r, d) { return JOBS[r.job].ready(r, d); },
      scene: function (X) {
        var st = X.stage, roof = K.view(X, 0, 22, 100, 18, 3, true), show = K.view(X, 0, 26, 100, 98, 5, true), V = K.view(X, 0, 26, 100, 98, 4), bird = K.view(X, 70, 56, 30, 34, 6, true), rung = 0, steal = false, H, G0 = [92, 86];
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 50, h: 46, x: 50, y: 66, label: 'The truck bell', hand: [56, 72], onTap: function (n) { rung = n; sound('ding'); fx.boom(st, 'ring', 50, 64, { colors: ['#ffd23f'], size: 1.300 }); fx.shake(st, 0.4); fx.note(st, 40 + n * 10, 48, ['Ding!', 'Dong!', 'Honk!'][n - 1], '#ffe27a'); } });
        H = JOBS[X.r.job].scene(X, V);
        var garyHere = function () { return X.started() && (X.r.job === 'take' || X.won() || steal); };
        return {
          draw: function () {
            var i, s = awning(23.500), open = X.index + (X.won() ? 1 : 0); for (i = 0; i < 5; i++) { var x = 22 + i * 14, y = 29.500 + [1, -1, 0.4, -1.400, -0.6][i]; s += i < open ? '<g' + (X.won() && i === X.index ? ' class="k-pop"' : '') + '>' + D.circ(x, y, 4.300, '#fff3b0', 'stroke="#ffb02e" stroke-width=".6"') + D.path('M' + (x + 0.6) + ' ' + (y + 1.500) + 'v-4.300l2 .9', 'none', 'stroke="#5a2a1c" stroke-width=".8"') + D.oval(x - 0.5, y + 1.600, 1.350, 1, '#5a2a1c', 'transform="rotate(-18 ' + x + ' ' + y + ')"') + '</g>' : D.circ(x, y, 3.500, 'rgba(255,255,255,.55)', 'stroke="' + P.dark(NOW.awn[0], 0.2) + '" stroke-width=".45" stroke-dasharray="1 .8"'); } roof.set(s);
            var g = Math.min(4, X.index);
            if (!X.started()) {
              s = ''; if (X.step() === 0) { s = '<g class="k-bob"><g transform="translate(50 100) scale(1.350) translate(-50 -88)">' + tower(50, 1, FL.cherry, 5.200) + ball(50, FIRST - 5.200, FL.lemon) + ball(50, FIRST - 10.400, FL.mint) + cone(50) + '</g></g>' + '<g transform="translate(18 86)">' + gull(0, 'side') + '</g>' + D.text(18, 64, 'Free?', 4.600, '#b3152c'); }
              else { s = D.pic(X.pick(), 50, 43, 9) + '<g' + (rung ? ' class="k-shake"' : ' class="k-bob"') + ' style="animation-iteration-count:' + (rung ? 2 : 'infinite') + '">' + D.path('M50 47v6', 'none', 'stroke="#8a6a4a" stroke-width="1.200"') + bell(50, 53) + '</g><g transform="translate(' + (16 + rung * 5) + ' 86)">' + gull(0, 'side') + '</g>' + (rung === 3 ? '' : D.text(17 + rung * 5, 64, ['Free?', 'Now free?', 'Pretty please?'][rung] || '', 4.200, '#b3152c')); }
              show.set(s); bird.set(''); return;
            }
            H.draw(); var tp = X.won() ? H.tip() : null; show.set(tp ? '<g class="k-fall">' + D.pic(X.pick(), tp[0], FIRST - (Math.ceil(tp[1]) - 1) * X.r.pitch - 8.200, 8.500) + '</g>' : ''); bird.set(garyHere() ? '<g class="' + (X.won() && g === 4 ? 'k-bob' : steal ? 'k-shake' : '') + '"><g transform="translate(' + G0[0] + ' ' + G0[1] + ') scale(.86)">' + gull(g, X.won() && g === 4 || steal ? 'yum' : 'side') + (X.won() && g === 4 ? '<g transform="translate(-7.500 -4) scale(.55)">' + D.poly([[-4, 2], [4, 2], [0, 12]], '#e0a14e') + ball(0, 0, FL.cherry) + '</g>' : '') + '</g></g>' + (X.over || '') : '');
          },
          point: function () { return X.teach >= 2 || X.help || (X.teach >= 1 && !X.d.moved) ? H.point() : null; },
          miss: function () { steal = true; sound('toot'); fx.shake(st, 0.6); H.miss(); var f = X.r.job === 'take' ? FL[X.r.names.filter(function (q) { return X.d.cup[q] > 0; })[0]] : FL[X.r.of && typeof X.r.of === 'string' ? X.r.of : X.r.b || 'mint']; fx.fly(st, '', [40, 96], [90, 74], { html: '<svg viewBox="0 0 14 14" style="width:100%">' + ball(7, 7, f || FL.mint) + '</svg>', size: 11, ms: 620, high: 16, then: function () { fx.boom(st, 'spark', 90, 72, { n: 10, colors: [f || FL.mint, '#ffffff'] }); } }); X.sk.after(2600, function () { steal = false; if (!X.won()) X.draw(); }); },
          win: function () {
            var at = H.win() || [50, 60], i; fx.punch(st, at[0], at[1], 1.080); fx.boom(st, 'confetti', at[0], at[1], { n: 44 }); X.sk.after(350, function () { fx.fly(st, '🎵', at, [22 + X.index * 14, 29], { size: 9, ms: 560, high: 12, then: function () { fx.boom(st, 'ring', 22 + X.index * 14, 29.500, { colors: ['#ffd23f'] }); } }); });
            for (i = 0; i <= X.index; i++) X.sk.after(900 + i * 190, function () { sound('pop'); }); X.say(LINES[X.index % 5]); X.sk.after(2300, function () { if (X.index < X.total - 1) X.say(NOPE[X.index % 5]); else X.say(NOPE[4]); }); if (X.index === X.total - 1) fx.finale(X, ['#ff4f81', '#ffd63d', '#5fd0a6', '#ffffff']);
          }
        };
      }
    });
  });
  function bell(x, y) { var g = P.grad(['#ffe88a', '#f2b11d', '#c07a08'], 'flat'); return g.def + D.path('M' + (x - 15) + ' ' + (y + 24) + 'q4 -4 4 -12 0 -12 11 -12t11 12q0 8 4 12z', g.url) + D.rect(x - 17, y + 23, 34, 4, '#ffd95a', 2) + D.circ(x, y + 29.500, 3.600, '#b3700a') + D.oval(x - 5, y + 9, 1.800, 5, '#fff6cf', 'opacity=".8"'); }
})();
