/* Sidekick game shell: choco. Chocolate Bar. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   A chocolate workshop. The child slides a cutter wheel along a real bar of chocolate: where it stops is where the FIRST piece ends, and
   when the finger lets go the wheel zips on by itself and cuts pieces of that same size, all the way along. So one fourth is the piece
   that fits 4 times. If the pieces do not come out even, a mouse gets the bit that is left over. Then the child drags pieces down onto the tray.
   The guest brings a box made for just the share that was asked for, drawn to scale: too little rattles, too much pops the lid and lands
   on somebody's head. When it fits, the guest eats it, gets a chocolate moustache, and the photo goes up on the wall for the rest of the game.

     of: [[a, b]]            "Give a/b of the bar." The whole bar is there to cut.
     of: [[a, b], [c, d]]    "c/d is yours. Give a/b of it." The bar has d rows. c of them are the child's, the others are in foil (a sister's).
                             The cutter cuts across all rows, so a/b x c/d shows as an area: little squares of the whole bar.

     Any cut that shows the same share is right (4 of 6 pieces for 2/3). No number is typed: the answer is the chocolate on the tray.
     Help fades: teach 2 (round 1) says how many pieces there are and points the way, teach 1 (round 2) says how many pieces, then nothing until a miss.

     Round keys: of (fractions less than 1 with bottoms from 2 to 6), trap ([pieces cut, pieces given] in the known slip),
                 teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no pouring first), rounds (3 to 6).
     The last round is the solo one and may be { alt: [...] }. */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, PHOTOS = [];
  // the flavors: face, side, shine
  var FLAV = [['#7d4626', '#4c2712', '#b57747'], ['#46271b', '#210f08', '#7a4c39'], ['#f8e8c8', '#cfb07c', '#fffdf4'], ['#f08fb2', '#b9527a', '#ffd0e0'], ['#86d3ae', '#43916f', '#cdf5e1'], ['#ea9c3e', '#a9631a', '#ffd394']];
  var X0 = 8, W = 84, BY = 41, KY = 33, TB = 100, GX = 26, GY = 113;
  var FIT = [10, 12, 15, 20, 30, 60], NEAR = [1, 1.3, 1.8, 2.5, 3.6, 14];   // sizes of a first piece, in sixtieths of the bar, that fit in the bar with nothing left over
  var f2 = function (v) { return Math.round(v * 100) / 100; };
  var snapTo = function (u) { u = Math.max(9, Math.min(60, u)); var best = null, far = 99; FIT.forEach(function (v, i) { var q = Math.abs(u - v); if (q <= NEAR[i] && q < far) { far = q; best = v; } }); return best == null ? Math.round(u) : best; };

  /* ---------------------------------------------------------------- the guests. Head in the middle of (0, 0), about 11 units each way.
     m: look, yum, oh, sad, chew     tache: the color of the chocolate moustache, or null */
  var NAMES = ['Gran', 'the pirate', 'the bus driver', 'the dragon', 'your friend', 'the mail carrier'];
  var SKIN = ['#f8d0aa', '#dc9d6c', '#8f5b3b', '#7fcb6c', '#ffdcbc', '#c98a5e'], COAT = ['#b388eb', '#e63946', '#3f7fc9', '#4fa05a', '#ffb02e', '#4d6fa8'];
  var TACHE = ['M0 3.6q-2.6 -2 -5 .2q-2.200 2 -4.600 .2q0 3.600 4 3.600q3.600 0 5.600 -2.400q2 2.400 5.600 2.400q4 0 4 -3.600q-2.400 1.800 -4.600 -.2q-2.400 -2.200 -5 -.2z', 'M0 3.400q-2 -1.600 -4 0q-2.600 2 -4.200 4.600q3.200 .8 5.200 -.8q1.800 -1.200 3 -1.200q1.200 0 3 1.200q2 1.600 5.200 .8q-1.600 -2.600 -4.200 -4.600q-2 -1.600 -4 0z', 'M0 3.600q-3 -1.800 -6 .4q-1.400 1.600 -1 3.200q2.600 -1.600 7 -1.500q4.400 -.1 7 1.500q.4 -1.600 -1 -3.200q-3 -2.200 -6 -.4z'];
  function guest(i, m, tache) {
    i = i % 6; var c = SKIN[i], g = P.grad([P.light(c, 0.3), c, P.dark(c, 0.14)], 'ball'), ink = '#3a2013', s = g.def, front = '', ey = i === 3 ? -4 : -2.4, dx = 4.4;
    var up = m === 'look' ? -0.9 : m === 'sad' ? 0.5 : 0, eye = function (x) {
      if (m === 'yum' || m === 'chew') return D.path('M' + (x - 2) + ' ' + (ey + 0.4) + 'q2 -2.8 4 0', 'none', 'stroke="' + ink + '" stroke-width="1"');
      return D.oval(x, ey, m === 'oh' ? 2.7 : 2.4, m === 'oh' ? 3.1 : 2.7, '#ffffff') + D.circ(x, ey + up, 1.5, ink) + D.circ(x + 0.5, ey + up - 0.6, 0.5, '#fff') + (i === 3 && m !== 'oh' ? D.path('M' + (x - 2.7) + ' ' + (ey - 0.2) + 'q0 -3 2.700 -3t2.700 3z', P.dark(c, 0.1)) : ''); };
    // what is in the back of the head
    if (i === 0) s += D.circ(0, -13, 4.8, '#e7e1ec') + D.oval(0, -3, 12.8, 12, '#d8d0de');
    if (i === 2 || i === 5 || i === 1 || i === 4) s += D.circ(-10.8, 0.6, 2.5, P.dark(c, 0.1)) + D.circ(10.8, 0.6, 2.5, P.dark(c, 0.1));
    if (i === 3) s += D.path('M-7 -9q-4 -5 -2.500 -8q3.500 1.500 6 6zM7 -9q4 -5 2.500 -8q-3.500 1.500 -6 6z', '#fff0c9') + D.poly([[-2.6, -10], [0, -14.6], [2.6, -10]], '#ff9f43') + D.path('M-10 -1q-6 -4 -7 1q2 4 7 4zM10 -1q6 -4 7 1q-2 4 -7 4z', P.dark(c, 0.16));
    if (i === 4) [[-9, -6], [-7, -10], [-2.5, -12], [3, -12], [7.500, -9.500], [9.500, -5]].forEach(function (q) { s += D.circ(q[0], q[1], 4, '#d9532c'); });
    if (i === 5) s += D.path('M8 -8q9 1 7 12q-5 -2 -7 -7z', '#3b2419');
    s += D.oval(0, 0, 11, 10.4, g.url);
    // hair, hats and glasses
    if (i === 0) s += D.path('M-10.800 -2q.6 -9 10.800 -9t10.800 9q-4 -5.500 -10.800 -5.500t-10.800 5.500z', '#e7e1ec');
    if (i === 0) front = D.circ(-dx, ey, 3.7, 'rgba(255,255,255,.28)', 'stroke="#7a4fb0" stroke-width=".8"') + D.circ(dx, ey, 3.7, 'rgba(255,255,255,.28)', 'stroke="#7a4fb0" stroke-width=".8"') + D.line(-0.8, ey, 0.8, ey, '#7a4fb0', 0.8);
    if (i === 1) front = D.path('M-12.500 -5.500q12.500 -13 25 0q-6 -2.600 -12.500 -2.600t-12.500 2.600z', '#2c2c38') + D.circ(0, -9, 1.6, '#fff') + D.path('M-1.900 -7.200l3.800 1M1.900 -7.200l-3.800 1', 'none', 'stroke="#fff" stroke-width=".7"') + D.path('M' + (dx - 2.8) + ' ' + (ey - 2.2) + 'h5.600q.4 5.200 -2.800 5.200t-2.800 -5.200z', '#2c2c38') + D.line(-10, -4.4, 10.4, -3.6, '#2c2c38', 0.6) + D.circ(-10.8, 4, 1.3, 'none', 'stroke="#ffd23f" stroke-width=".7"');
    if (i === 2) front = D.path('M-11 -5.400q0 -8.600 11 -8.600t11 8.600z', '#2f64ab') + D.path('M-11.400 -5.600q11.400 -3.600 22.800 0l1.400 2.200q-12.800 -3.400 -25.600 0z', '#1d3f74') + D.rect(-3, -11.4, 6, 3.6, '#ffd23f', 0.8);
    if (i === 3) front = D.circ(-1.8, 1.6, 0.6, '#2d6b34') + D.circ(1.8, 1.6, 0.6, '#2d6b34') + D.circ(-8, 2.6, 1.7, '#ff9aa2', 'opacity=".6"') + D.circ(8, 2.6, 1.7, '#ff9aa2', 'opacity=".6"');
    if (i === 4) front = '<g fill="#d98a5a"><circle cx="-6.500" cy="1.800" r=".5"/><circle cx="-8" cy="2.800" r=".5"/><circle cx="-5.200" cy="3" r=".5"/><circle cx="6.500" cy="1.800" r=".5"/><circle cx="8" cy="2.800" r=".5"/><circle cx="5.200" cy="3" r=".5"/></g>';
    if (i === 5) front = D.path('M-11 -5q0 -8 11 -8t11 8z', '#4d6fa8') + D.path('M-1 -5.800q11 -2.200 15 1.400q-7 .8 -15 .6z', '#334c78') + D.rect(-3.4, -11, 6.8, 4.4, '#fff', 0.6) + D.path('M-3.400 -11l3.400 2.600 3.400 -2.600', 'none', 'stroke="#d9534f" stroke-width=".7"');
    if (i !== 3) front += D.oval(0, 1.4, i === 5 ? 2.2 : 1.5, i === 5 ? 1.7 : 1.1, P.dark(c, 0.16)) + D.circ(-7.4, 3.2, 1.7, '#ff7f7f', 'opacity=".35"') + D.circ(7.4, 3.2, 1.7, '#ff7f7f', 'opacity=".35"');
    s += eye(-dx) + (i === 1 ? '' : eye(dx)) + front;
    // the mouth
    if (m === 'look') s += D.path('M-3.400 4.600q3.400 1 6.800 0q-.4 4 -3.400 4t-3.400 -4z', '#7a2331') + D.oval(1.6, 7.8, 1.5, 1.2, '#ff8fa3');
    else if (m === 'yum') s += D.path('M-4.200 5q4.200 1.600 8.400 0q-.6 4 -4.200 4t-4.200 -4z', '#7a2331');
    else if (m === 'chew') s += '<g class="k-bob" style="animation-duration:.42s">' + D.circ(-5.6, 5, 2.8, P.light(c, 0.12)) + D.circ(5.6, 5, 2.8, P.light(c, 0.12)) + D.path('M-2.600 6.400q1.300 1.400 2.600 0t2.600 0', 'none', 'stroke="' + ink + '" stroke-width="1"') + '</g>';
    else if (m === 'oh') s += D.oval(0, 6.4, 2.3, 2.8, '#7a2331'); else s += D.path('M-3.600 7.400q3.600 -3.400 7.200 0', 'none', 'stroke="' + ink + '" stroke-width="1"');
    if (tache) s += '<g class="k-pop">' + D.path(TACHE[i % 3], '#fff3dc', 'stroke="#fff3dc" stroke-width="1.300"') + D.path(TACHE[i % 3], tache, 'stroke="' + P.dark(tache, 0.35) + '" stroke-width=".35"') + D.oval(-3, 4.7, 1.4, 0.4, '#fff', 'opacity=".4"') + '</g>';
    return s;
  }
  // a photo of a guest with a chocolate moustache, hanging from its top middle
  function photo(x, y, k, who, tache, tilt) { return '<g transform="translate(' + f2(x) + ' ' + f2(y) + ') rotate(' + (tilt || 0) + ') scale(' + k + ')">' + D.rect(-8, 0.6, 16, 19, 'rgba(60,25,20,.25)', 0.8) + D.rect(-8, 0, 16, 18.6, '#fffdf6', 0.8) + D.rect(-6.8, 1.3, 13.6, 13.4, ['#ffd6e0', '#c9ecff', '#fff0b8', '#dcd0ff', '#ffdcb8', '#d3f5dc'][who % 6], 0.4) + '<g transform="translate(0 9.200) scale(.5)">' + guest(who, 'yum', tache) + '</g></g>'; }

  /* ---------------------------------------------------------------- the place */
  K.look('choco', { world: 'wall:#9fd8cb:stripes|none|0||wood|0', host: '🧑‍🍳', fx: 'chomp',
    // Monsieur Bean: a cocoa bean with the finest moustache in town
    face: function (m) {
      var g = P.grad(['#c98253', '#8d4d2a', '#5e2f17'], 'ball'), eye = function (x) { return m === 'yay' ? '<path d="M' + (x - 6) + ' 53q6 -8 12 0" fill="none" stroke="#2b140a" stroke-width="3.4" stroke-linecap="round"/>' : '<ellipse cx="' + x + '" cy="52" rx="7.200" ry="' + (m === 'oh' ? 9 : 8) + '" fill="#fff"/><circle cx="' + (x + 1) + '" cy="53" r="4.200" fill="#2b140a"/><circle cx="' + (x + 2.400) + '" cy="51" r="1.500" fill="#fff"/>'; };
      return g.def + '<path d="M50 24C82 21 91 46 86 68 81 93 62 101 43 98 20 94 10 75 14 56 18 36 30 26 50 24z" fill="' + g.url + '"/><path d="M71 33q12 14 9 34" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".28"/>'
        + '<g transform="rotate(-5 50 26)"><path d="M31 27q-15 -1 -13 -14t18 -8q5 -9 16 -6 9 1 11 8 15 -1 14 11 -1 9 -13 9z" fill="#fff" stroke="#e8dccb" stroke-width="1.500"/><rect x="29" y="24" width="38" height="11" rx="3.500" fill="#fff" stroke="#e8dccb" stroke-width="1.500"/><path d="M41 22v-9M50 22v-11M59 22v-9" stroke="#e8dccb" stroke-width="2" stroke-linecap="round"/></g>' + eye(37) + eye(64)
        + (m === 'yay' ? '<path d="M40 77q10 4 20 0 -2 12 -10 12t-10 -12z" fill="#8c2f3c"/>' : m === 'oh' ? '<ellipse cx="50" cy="83" rx="5" ry="6" fill="#4a1420"/>' : '')
        + '<path d="M50 68q-8 -6 -15 0 -8 7 -19 -1 -1 14 13 15 13 1 21 -8 8 9 21 8 14 -1 13 -15 -11 8 -19 1 -7 -6 -15 0z" fill="#2b140a"/><path d="M30 74q8 2 14 -4M56 70q6 6 14 4" fill="none" stroke="#7a5140" stroke-width="1.600" stroke-linecap="round"/>';
    },
    art: function (p) {
      var T = p.T, y = p.top, i, s, wall = P.grad(['#5fb3a6', '#a7ddd0', '#d9f3ea']), top = P.grad(['#fffaf0', '#f3e2cc']), front = P.grad(['#d8506f', '#a72f52']), choc = P.grad(['#8a4d2a', '#5a2d17']);
      s = wall.def + top.def + front.def + choc.def + D.rect(0, 0, 100, T, wall.url); for (i = 0; i < 13; i++) s += D.rect(i * 8, 0, 3.6, y + 40, '#ffffff', 0, 'opacity=".12"');
      // shelves with jars of beans, and the copper pipe
      s += D.path('M96 0v' + (y + 4) + 'q0 6 -6 6h-2', 'none', 'stroke="#c8763d" stroke-width="3.400"') + D.path('M95 0v' + (y + 4) + 'q0 5 -5 5', 'none', 'stroke="#ffc08a" stroke-width=".8" opacity=".8"');
      // the string of photos: one for every guest who has eaten
      s += D.path('M-2 ' + (y - 13.6) + 'Q34 ' + (y - 8) + ' 71 ' + (y - 13.6), 'none', 'stroke="#7a4a2a" stroke-width=".5"');
      for (i = 0; i < 6; i++) { var x = 8 + i * 11.4, q = y - 13.6 + 5.6 * (1 - Math.pow((x - 34.5) / 36.5, 2)) * 0.5; if (PHOTOS[i]) s += photo(x, q - 0.2, 0.68, PHOTOS[i][0], FLAV[PHOTOS[i][1]][0], [-5, 4, -3, 5, -4, 3][i]); else s += D.rect(x - 4.6, q, 9.2, 10.6, 'rgba(255,255,255,.22)', 0.6, 'stroke="rgba(255,255,255,.55)" stroke-width=".4" stroke-dasharray="1.2 1"'); s += D.rect(x - 0.7, q - 1.1, 1.4, 2.6, '#ffd23f', 0.4); }
      // the marble counter and its front
      s += D.rect(0, y + 25, 100, 60, top.url) + D.rect(0, y + 25, 100, 1, '#ffffff') + D.path('M4 ' + (y + 36) + 'q14 6 20 18t24 16M60 ' + (y + 27) + 'q6 12 20 14t18 16M30 ' + (y + 28) + 'q3 5 10 6', 'none', 'stroke="#e0c7ab" stroke-width=".7" opacity=".7"');
      s += D.rect(0, y + 84, 100, T, front.url) + D.rect(0, y + 83, 100, 2.2, '#ffd98a') + D.rect(0, y + 85.2, 100, 1, 'rgba(60,10,25,.3)'); for (i = 0; i < 5; i++) s += D.rect(i * 21 - 3, y + 90, 18, 60, 'rgba(255,255,255,.07)', 2, 'stroke="rgba(60,10,25,.25)" stroke-width=".5"');
      // chocolate runs down from the ceiling
      s += D.path('M0 0H100V3q-2 5 -5 1t-6 3q-2 4 -4.500 -1t-7 1q-2 3 -4 0t-7 2q-2.500 6 -5 -1t-8 0q-2 3 -4 -1t-7 3q-2.500 5 -5 -2t-7 0q-2 3 -4 -1t-8 4q-2.500 5 -5 -2t-7 0q-2 2 -6.500 -2z', choc.url);
      return s;
    } });

  // a piece of chocolate w by h, with `rows` little squares, drawn from its top left corner
  function slab(w, h, rows, k) {
    var f = FLAV[k], g = P.grad([f[2], f[0]]), i, ch = (h - 1.2) / rows, s = g.def + D.rect(0, 0, w, h, f[1], 1.3) + D.rect(0.2, 0.1, w - 0.4, h - 1.2, f[0], 1.2);
    for (i = 0; i < rows; i++) { var y = 0.1 + i * ch, m = Math.min(w, ch); s += D.rect(1, y + 0.9, w - 2, ch - 1.8, f[1], 1, 'opacity=".5"') + D.rect(1.4, y + 1.3, w - 2.8, ch - 2.7, g.url, 0.8) + D.path('M2.200 ' + f2(y + ch - 2.4) + 'V' + f2(y + 2.1) + 'H' + f2(w - 2.4), 'none', 'stroke="#fff" stroke-width=".55" opacity=".5"'); if (m > 7) s += '<g transform="translate(' + f2(w / 2) + ' ' + f2(y + ch / 2) + ') scale(' + f2(Math.min(1, m / 15)) + ')">' + D.path('M0 4.400q-5.600 -3.600 -4.600 -6.800q1.800 -3 4.600 0q2.800 -3 4.600 0q1 3.200 -4.600 6.800z', f[1], 'opacity=".38"') + '</g>'; }
    return s;
  }
  function foil(x, y, w, h, rows) {
    var g = P.grad(['#f3f8fc', '#b9c6d3', '#e6eef5']), i, s = g.def + D.rect(x, y, w, h, '#8f9daa', 1) + D.rect(x + 0.2, y + 0.1, w - 0.4, h - 0.7, g.url, 1), r = 5;
    for (i = 0; i < 26; i++) { r = (r * 73 + 41) % 997; var a = x + 2 + r % (w - 10), b = y + 0.8 + (r * 7) % Math.max(1, h - 2); s += D.path('M' + f2(a) + ' ' + f2(b) + 'l' + (2 + r % 5) + ' ' + (r % 3 - 1), 'none', 'stroke="' + (i % 2 ? '#ffffff' : '#93a2b0') + '" stroke-width=".4" opacity=".8"'); }
    for (i = 1; i < rows; i++) s += D.line(x, y + h * i / rows, x + w, y + h * i / rows, '#8494a3', 0.5); return s;
  }
  // the mouse that gets what is left over. Stands on (x, y)
  function mouse(x, y, k, happy) { return '<g transform="translate(' + f2(x) + ' ' + f2(y) + ') scale(' + k + ')">' + D.path('M5 -1q6 1 5 -5', 'none', 'stroke="#e79aa8" stroke-width=".8"') + D.oval(0, -4, 5, 4.4, '#a9b0bd') + D.circ(-3.8, -11, 2.9, '#a9b0bd') + D.circ(3.8, -11, 2.9, '#a9b0bd') + D.circ(-3.8, -11, 1.8, '#ffc6d2') + D.circ(3.8, -11, 1.8, '#ffc6d2') + D.oval(0, -7.6, 4.2, 3.8, '#bcc3cf') + (happy ? D.path('M-2.800 -8q1 -1.400 2 0M.8 -8q1 -1.400 2 0', 'none', 'stroke="#2b2230" stroke-width=".7"') : D.circ(-1.7, -8.2, 0.75, '#2b2230') + D.circ(1.7, -8.2, 0.75, '#2b2230')) + D.circ(0, -6.2, 0.8, '#ff7f9a') + D.line(-1.2, -5.6, -4.8, -6, '#7f8794', 0.2) + D.line(1.2, -5.6, 4.8, -6, '#7f8794', 0.2) + '</g>'; }
  var WHEEL = '<svg viewBox="0 0 13 17" style="width:100%;height:100%;overflow:visible;pointer-events:none"><g data-w="1">' + D.oval(6.5, 16.8, 4, 0.7, 'rgba(50,20,10,.25)') + D.rect(4.3, -1, 4.4, 10, '#e2364f', 2.2, 'stroke="#8e1c33" stroke-width=".5"') + D.rect(5.1, 0, 1.1, 7, '#ffffff', 0.5, 'opacity=".45"') + D.path('M4.400 13v-4.600h4.200v4.600', 'none', 'stroke="#6f7b88" stroke-width="1"') + D.circ(6.5, 12.6, 4.3, '#eef3f7', 'stroke="#77838f" stroke-width=".6"') + D.circ(6.5, 12.6, 3.1, 'none', 'stroke="#b4c0ca" stroke-width=".5"') + D.circ(6.5, 12.6, 1.1, '#e2364f') + D.path('M3.900 11.200q.8 -1.700 2.400 -1.800', 'none', 'stroke="#fff" stroke-width=".8"') + '</g></svg>';

  S.shell.add('choco', function (spec) {
    PHOTOS = [];
    var whole = function (v) { return typeof v === 'number' && v % 1 === 0; };
    return K.build('choco', spec, {
      picks: FLAV.map(function (f) { return '<svg viewBox="0 0 20 20" style="width:9cqw;height:9cqw;display:block">' + D.rect(1.5, 3, 17, 15, f[1], 3) + D.rect(1.5, 2, 17, 14.4, f[0], 3) + D.rect(4, 4.2, 12, 9.6, f[2], 2, 'opacity=".55"') + D.path('M10 13q-4 -2.600 -3.300 -5q1.400 -2 3.300 0q1.900 -2 3.300 0q.7 2.400 -3.300 5z', f[1], 'opacity=".55"') + '</svg>'; }), pickKey: 'flavors', pickLabel: 'Use this chocolate', lines: ['Pick your chocolate!', 'Pour it in! Tap 3 times.'], intro: 'Pick your chocolate. Pour it in!',
      host: '🧑‍🍳', hostLabel: 'Monsieur Bean, the chocolate maker', emoji: '🍫', done: 'So many chocolate moustaches!', last: 'Last bar. Make it a good one!', askSize: 4.4, cheerAt: [70, 96], star: function () { return '🍫'; },
      read: function (o, name) {
        var f = o.of, ok = Array.isArray(f) && (f.length === 1 || f.length === 2);
        if (ok) f.forEach(function (x) { if (!Array.isArray(x) || !whole(x[0]) || !whole(x[1]) || x[1] < 2 || x[1] > 6 || x[0] < 1 || x[0] >= x[1]) ok = false; });
        if (!ok) fail('choco', name + ' needs `of`: [[a, b]] or [[a, b], [c, d]], fractions less than 1 with bottoms from 2 to 6');
        var t = o.trap, r = { a: f[0][0], b: f[0][1], c: f[1] ? f[1][0] : 1, d: f[1] ? f[1][1] : 1 }; r.part = r.d > 1; r.kind = (r.part ? 'part' : 'one') + (r.a === 1 ? '1' : 's');
        if (!Array.isArray(t) || !whole(t[0]) || !whole(t[1]) || t[0] < 2 || t[0] > 6 || t[1] < 1 || t[1] > t[0] || t[1] * r.b === r.a * t[0]) fail('choco', name + ' needs a `trap`: [pieces cut, pieces given] that is not the right share');
        r.trap = t; return r;
      },
      data: function () { return { s: 60, n: 1, left: 0, give: 0 }; },
      say: function () { return 'Slide the cutter and let go. Then drag pieces onto the tray.'; },
      ask: function (G) {
        var r = G.r, w = G.index % 6, f = '{' + r.a + '/' + r.b + '}', y = '{' + r.c + '/' + r.d + '}';
        if (r.part) return 'Your part is ' + y + '. Give ' + ['Gran', 'the pirate', 'the bus driver', 'the dragon', 'your friend', 'the mail carrier'][w] + ' ' + f + ' of YOUR part!';
        return ['Gran wants ' + f + ' of the bar for her skateboard trip!', 'The pirate wants ' + f + ' of the bar. Arrr!', 'The bus driver wants ' + f + ' of the bar for the ride!', 'The sleepy dragon wants ' + f + ' of the bar. Yawn!', 'Your best friend wants ' + f + ' of the bar!', 'The mail carrier wants ' + f + ' of the bar!'][w];
      },
      action: 'Box it!',
      win: function (G) { var r = G.r; return r.part ? 'Yes! {' + r.a + '/' + r.b + '} of {' + r.c + '/' + r.d + '} is {' + r.a * r.c + '/' + r.b * r.d + '} of the whole bar.' : 'Yes! That is {' + r.a + '/' + r.b + '} of the bar.'; },
      why: function (G) { var r = G.r; return 'Cut ' + r.b + ' equal pieces. Then give ' + r.a + ' of them.'; },
      how: function (G) { var r = G.r; return [(r.part ? 'The foil is not yours. ' : '') + 'Slide the cutter: all pieces come out the same.', { at: 1, say: 'Drag ' + (r.a === 1 ? 'a piece' : 'pieces') + ' down onto the tray.' }]; },
      lesson: function (G) {
        var r = G.r, f = '{' + r.a + '/' + r.b + '}';
        if (r.part) return ['Only ' + r.c + ' of the ' + r.d + ' rows are yours. They want ' + f + ' of that.', { at: 1, say: 'So cut ' + r.b + ' equal pieces and give ' + r.a + '.' }, { at: 1 + r.a, say: 'Count little squares: ' + r.a * r.c + ' of ' + r.b * r.d + ' in the whole bar.' }];
        return ['The bottom number is ' + r.b + '. Cut ' + r.b + ' pieces, all the same size.', { at: 1, say: 'The top number is ' + r.a + '. Give ' + r.a + (r.a === 1 ? ' piece.' : ' pieces.') }, { at: 1 + r.a, say: r.a + ' of ' + r.b + ' equal pieces is ' + f + ' of the bar.' }];
      },
      steps: function (G, slip) { var r = G.r, n = slip ? r.trap[0] : r.b, k = slip ? r.trap[1] : r.a, out = [{ drag: 'knife', toXY: [X0 + W / n, KY] }], i; for (i = 0; i < k; i++) out.push({ drag: 'p' + (i + 1), to: 'tray' }); return out; },
      check: function (r, d) { return d.give > 0 && d.give * d.s * r.b === r.a * 60; },
      trap: function (r, d) { return d.left === 0 && d.n === r.trap[0] && d.give === r.trap[1]; },
      ready: function (r, d) { return d.give > 0; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 24, 100, 100, 3, true), F = K.view(X, 0, 24, 100, 100, 14, true), BH = r.part ? 30 : 24, ph = BH * r.c / r.d, who = X.index % 6, poured = 0;
        var hold = null, served = null, act = 0, mood = null, cutNow = 0, live = function () { return X.started() && !X.won() && !X.busy; }, fl = function () { return X.memo.kind % 6; }, pw = function (s) { return W * (s == null ? d.s : s) / 60; }, kx = function (s) { return Math.min(X0 + W, X0 + pw(s)); };
        var css = '<style>@keyframes chsep{from{transform:translateX(var(--d))}}@keyframes chup{to{transform:translate(' + f2(8 + X.index * 11.4 - 24.8) + 'px,-26px) scale(.4)}}@keyframes chpour{from{transform:scaleY(0)}}@keyframes chrat{0%,100%{transform:none}25%{transform:translateX(-1.500px) rotate(-1.500deg)}75%{transform:translateX(1.500px) rotate(1.500deg)}}</style>';
        X.play({ html: '<svg viewBox="0 0 46 40" style="width:100%;height:100%;overflow:visible"><g class="k-bob">' + D.path('M4 12h30q1 20 -15 20t-15 -20z', '#c8763d', 'stroke="#8a4a20" stroke-width=".8"') + D.path('M8 15q0 13 8 15', 'none', 'stroke="#ffc08a" stroke-width="1.600" opacity=".8"') + D.oval(19, 12, 15.2, 3.4, '#8a4a20') + D.oval(19, 12.3, 13.6, 2.6, '#5e2f17') + D.path('M33 14l9 -4 .8 2.400 -9.500 6z', '#c8763d', 'stroke="#8a4a20" stroke-width=".6"') + D.path('M4 13q-7 1 -5 8t8 5', 'none', 'stroke="#8a4a20" stroke-width="2.200"') + '</g></svg>', w: 46, h: 40, x: 46, y: 46, label: 'The pot of warm chocolate. Tap to pour.', hand: [54, 62],
          onTap: function (n) { poured = n; sound('pop'); fx.boom(st, 'splash', 62, 88, { n: 12, size: 0.7, colors: [FLAV[fl()][0], FLAV[fl()][2]] }); if (n === 3) { fx.boom(st, 'star', 50, 60, { n: 18 }); fx.punch(st, 50, 60, 1.05); } } });

        /* ---- the pieces, the tray and the cutter */
        var tray = st.zone({ id: 'tray', x: 3, y: 73, w: 94, h: 30, look: 'ghost', showLabel: false, label: 'The tray', layout: 'free', accepts: 'piece', z: 2, onDrop: function () { sound('pop'); sync(); } }); tray.el.style.opacity = 0;
        var rail = st.zone({ id: 'rail', x: 2, y: 24, w: 96, h: BY + BH - 23, look: 'ghost', showLabel: false, label: 'The bar', layout: 'free', accepts: ['piece', 'cutter'], z: 2, onDrop: function (sp) { rail._remove(sp); if (sp.kind === 'cutter') { cut(hold == null ? snapTo((sp.x - X0) / W * 60) : hold); return; } sound('tick'); sync(); } }); rail.el.style.opacity = 0;
        var bits = [], i0; for (i0 = 0; i0 < 6; i0++) bits.push(st.sprite({ id: 'p' + (i0 + 1), html: '', w: 14, h: 24, x: 50, y: 53, z: 10, drag: true, hidden: true, kind: 'piece', label: 'Piece ' + (i0 + 1) + ' of the bar' }));
        var knife = X.g(st.sprite({ id: 'knife', html: WHEEL, w: 13, h: 17, x: X0 + W, y: KY, z: 12, drag: true, kind: 'cutter', label: 'The cutter. Slide it along the bar. Arrow keys work too.' }));
        // the pieces lie on the bar, a little apart, or side by side on the tray
        var arrange = function (fresh) {
          var w = pw(), open = d.n > 1 || d.left > 0;
          bits.forEach(function (sp, i) {
            var on = tray.sprites.indexOf(sp); if (!open || i >= d.n || hold != null || !X.started() || (act >= 2 && on >= 0)) { sp.hide(); sp.face = ''; if (on >= 0 && !act) tray._remove(sp); return; }
            var t = 0, spread = (i - (d.n - 1) / 2) * (d.left ? 0.5 : 0.8), html = [w.toFixed(2), ph, r.c, fl(), fresh ? cutNow : 0].join(); if (fresh) t = 190 * i;
            if (sp.face !== html) { sp.face = html; sp.set({ html: '<svg viewBox="0 0 ' + f2(w) + ' ' + ph + '" style="width:100%;height:100%;overflow:visible"><g' + (fresh && !fx.calm ? ' style="--d:' + f2(-spread) + 'px;animation:chsep .2s ' + t + 'ms cubic-bezier(.3,1.6,.5,1) backwards"' : '') + '>' + slab(w, ph, r.c, fl()) + '</g></svg>', w: w, h: ph }); }
            sp.setHome(X0 + (i + 0.5) * w + spread, BY + BH - ph / 2); sp.show(); if (sp.el.classList.contains('sk-held')) return;
            var x = on >= 0 ? X0 + (on + 0.5) * w : sp.homeX, y = on >= 0 ? TB - ph / 2 : sp.homeY, tilt = 0; if (served === 'long' && act === 1.5 && on === tray.sprites.length - 1) { x = GX + 2; y = GY - 12 - ph * 0.22; tilt = 28; } if (sp.angle !== tilt) sp.turn(tilt); if (Math.abs(sp.x - x) + Math.abs(sp.y - y) > 0.02) sp.moveTo(x, y, { jump: !!fresh });
          });
        };
        var sync = function () { var n = tray.sprites.length; if (n === d.give) { arrange(); return; } d.give = n; served = null; act = 0; mood = null; X.wave += 1; X.say(X.askFor()); X.draw(); };
        st.on('change', function () { if (live()) sync(); });
        // the wheel runs on by itself: down, along, up, along ... a line for every piece of the same size
        var run = function () {
          var g = knife.el.querySelector('[data-w]'), w = pw(), k = d.n - (d.left ? 0 : 1), pts = [[0, 0, 0]], t = 0, i; if (k < 1) return;
          for (i = 0; i < k; i++) { if (i) { t += 60; pts.push([i * w, i % 2 ? BH + 1 : 0, t]); } t += 130; pts.push([i * w, i % 2 ? 0 : BH + 1, t]); (function (at, x) { X.sk.after(at, function () { sound('chop'); fx.boom(st, 'dust', x, BY + BH / 2, { n: 7, size: 0.7, colors: [FLAV[fl()][0], FLAV[fl()][1]] }); }); })(t - 90, X0 + (i + 1) * w); }
          if (fx.calm || !g || !g.animate) return; t += 240; pts.push([0, 0, t]); g.animate(pts.map(function (p) { return { transform: 'translate(' + f2(p[0]) + 'px,' + f2(p[1]) + 'px)', offset: Math.min(1, p[2] / t) }; }), { duration: t });
        };
        var cut = function (s) {
          hold = null; if (!live()) { X.draw(); return; } tray.sprites.slice().forEach(function (sp) { tray._remove(sp); }); bits.forEach(function (sp) { sp.face = ''; if (sp.zoneRef) sp.zoneRef._remove(sp); });
          d.s = s; d.n = Math.floor(60 / s + 1e-9); d.left = 60 - d.n * s; d.give = 0; d.moved = true; served = null; act = 0; mood = null; X.wave += 1; cutNow += 1; X.say(d.left ? 'A bit is left over. Make every piece the same!' : X.askFor()); arrange(true); X.draw(); run(); st.changed();
        };
        var grab = function (u) { var v = snapTo(u); if (hold === v) return; var first = hold == null; hold = v; served = null; act = 0; mood = null; if (first) { d.give = 0; tray.sprites.slice().forEach(function (sp) { tray._remove(sp); }); } sound('tick'); X.draw(); };
        knife.el.addEventListener('pointermove', function () { if (!knife.el.classList.contains('sk-held') || !live()) return; grab((knife.x - X0) / W * 60); knife.x = kx(hold); knife.y = KY; knife._place(false); });
        knife.el.addEventListener('pointerup', function () { if (hold != null) { cut(hold); } });
        knife.el.addEventListener('pointercancel', function () { if (hold != null) { hold = null; X.draw(); } });
        knife.el.addEventListener('keydown', function (e) { var dv = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0; if (!dv || !live()) return; e.preventDefault(); var i = FIT.indexOf(d.s); if (i < 0) i = 4; cut(FIT[Math.max(0, Math.min(5, i + dv))]); });
        // an uncut bar can also be touched itself: the cutter follows the finger
        var area = K.touch(st, { x: 4, y: BY, w: 92, h: BH, z: 11, on: function () { return live() && d.s === 60; }, value: function () { return hold == null ? 60 : hold; }, want: function (px) { return snapTo((px - X0) / W * 60); }, set: function (v) { grab(v); knife.moveTo(kx(v), KY, { jump: true }); } });
        if (area) area.addEventListener('pointerup', function () { if (hold != null) cut(hold); });

        /* ---- the picture */
        var arms = function (up) { return ['-1', '1'].map(function (q) { q = +q; return D.path('M' + (GX + q * 11) + ' 125Q' + (GX + q * 19) + ' 118 ' + (GX + q * 17) + ' ' + (up ? 105 : 103), 'none', 'stroke="' + COAT[who] + '" stroke-width="5.500"') + D.circ(GX + q * 17, up ? 104 : 102.4, 2.9, SKIN[who]); }).join(''); };
        var dash = function (x, y1, y2) { return D.line(x, y1, x, y2, 'rgba(40,15,5,.5)', 1.3) + D.line(x, y1, x, y2, '#fffdf2', 0.8, 'stroke-dasharray="2 1.500"'); };
        var tag = function (x, y, t, s, c) { return D.text(x, y, t, s || 4.4, c || '#5b1d33', 'middle', '#fffaf0'); };
        var pic = function () {
          var s = css, front = '', i, step = X.step(), w = pw(), x, boxW = W * r.a / r.b, won = X.won();
          if (step < 2) {   // pouring the bar
            s += D.rect(5, 74, 90, 24, '#b9c6d3', 3) + D.rect(6.4, 75.2, 87.2, 21, '#dfe8f0', 2); if (step === 1 && poured) { var lv = 21 * poured / 3; s += D.rect(6.4, 96.2 - lv, 87.2, lv, FLAV[fl()][0], 2) + D.rect(8, 97.4 - lv, 84, 1, FLAV[fl()][2], 0.5, 'opacity=".7"'); if (poured < 3 || !fx.calm) s += '<g style="transform-origin:50% 0;transform-box:fill-box;animation:chpour .25s ease-out">' + D.path('M64 37q3 2 3 8V' + (96 - lv) + 'h-3.400V46q0 -5 -2.400 -6z', FLAV[fl()][0]) + '</g>'; }
            if (step === 0) s += '<g transform="translate(23 26)">' + D.path('M4 12h30q1 20 -15 20t-15 -20z', '#c8763d', 'stroke="#8a4a20" stroke-width=".8"') + D.path('M8 15q0 13 8 15', 'none', 'stroke="#ffc08a" stroke-width="1.600" opacity=".8"') + D.oval(19, 12, 15.2, 3.4, '#8a4a20') + D.oval(19, 12.3, 13.6, 2.6, '#5e2f17') + D.path('M33 14l9 -4 .8 2.400 -9.500 6z', '#c8763d', 'stroke="#8a4a20" stroke-width=".6"') + D.path('M4 13q-7 1 -5 8t8 5', 'none', 'stroke="#8a4a20" stroke-width="2.200"') + '</g>';
            V.set(s); F.set(''); return;
          }
          // the board under the bar
          s += D.rect(3.4, BY - 1, 93.2, BH + 4.4, 'rgba(90,45,20,.28)', 3) + D.rect(3.4, BY - 2.4, 93.2, BH + 4.6, '#d79a62', 3) + D.rect(4.4, BY - 1.6, 91.2, BH + 3, '#eab87f', 2.4) + D.path('M10 ' + (BY + 3) + 'q30 2 78 0M8 ' + (BY + BH - 3) + 'q40 -2 82 1', 'none', 'stroke="#d79a62" stroke-width=".5"');
          var see = hold == null ? d.s : hold, n = Math.floor(60 / see + 1e-9), left = 60 - n * see, sw = pw(see), split = hold == null && (d.n > 1 || d.left > 0), fh = BH - ph;
          if (r.part) { s += foil(X0, BY, W, fh, r.d - r.c); if (split) for (i = 1; i <= n - (left ? 0 : 1); i++) s += D.line(X0 + i * sw, BY, X0 + i * sw, BY + fh, '#5e6c7a', 0.8); }
          if (!split) {   // the bar in one, or being measured: every piece as long as the first one
            s += '<g transform="translate(' + X0 + ' ' + (BY + fh) + ')">' + slab(W, ph, r.c, fl()) + '</g>';
            if (hold != null && see < 60) { s += D.rect(X0, BY, sw, BH, '#ffe27a', 1.2, 'opacity=".42"'); for (i = 1; i * see < 60; i++) s += dash(X0 + i * sw, BY - 1.6, BY + BH + 1.6); if (X.teach >= 1 || X.help) for (i = 0; i < n; i++) s += tag(X0 + (i + 0.5) * sw, BY + BH / 2 + 2, i + 1, 5.4); }
          } else {   // empty places of the pieces that are on the tray
            bits.forEach(function (sp, k) { if (k < d.n && tray.sprites.indexOf(sp) >= 0) s += D.rect(sp.homeX - w / 2 + 0.4, BY + fh + 0.4, w - 0.8, ph - 0.8, 'rgba(120,70,30,.16)', 1.2, 'stroke="#a9693a" stroke-width=".5" stroke-dasharray="1.600 1.200"'); });
            if (left) s += '<g transform="translate(' + f2(X0 + n * sw + 0.9) + ' ' + (BY + fh) + ')">' + slab(pw(left) - 0.9, ph, r.c, fl()) + '</g>';
          }
          if (left) { x = X0 + n * sw + pw(left) / 2; front += '<g class="k-pop">' + mouse(x, BY + BH - 1, Math.min(1.25, Math.max(0.72, pw(left) / 12)), hold == null) + '</g>'; if (hold == null) front += '<g class="k-pop">' + D.rect(x - 7, BY + 0.6, 14, 6.6, '#fff', 3) + K.txt(x, BY + 5.4, 'Mine!', 4.2, '#5b1d33') + '</g>'; }
          if (r.part && !split && hold == null) { s += P.plank(X0 + W / 2, BY + fh / 2, 26, Math.min(6.4, fh - 0.8), "sister's", Math.min(4.2, fh * 0.62)) + P.plank(X0 + W / 2, BY + fh + ph / 2, 20, 6.8, 'yours', 4.6); }
          if ((X.teach >= 1 || X.help) && !won && (hold != null ? see < 60 : split)) { x = kx(see); var rt = x < 62, lab = n + (n === 1 ? ' piece' : ' pieces') + (left ? ' and a bit' : ''); s += D.text(x + (rt ? 8.4 : -8.4), KY + 1.6, lab, 5, left ? '#a03a2a' : '#0d5a4c', rt ? 'start' : 'end', '#ffffff'); }
          // the tray, held up by the guest
          s += D.rect(3, 101.4, 94, 2.6, 'rgba(50,10,20,.35)', 1.3) + D.rect(3, 74.4, 94, 28.2, '#cfd9e3', 3) + D.rect(4, 75.2, 92, 26, '#f1f6fa', 2.4) + D.rect(3, 100.4, 94, 2.6, '#aab7c4', 1.3);
          if (!d.give && !won && !act) s += D.rect(X0, TB - 24, W, 23, 'none', 2, 'stroke="#b4c2d0" stroke-width=".7" stroke-dasharray="2.400 1.800"') + (X.teach >= 2 && split && !d.left && d.n === r.b ? D.arrow(50, 80, 50, 92, '#8aa0b4', 1.4, 'class="k-bob"') : '');
          var m = mood || (d.give ? 'look' : 'look'); s += D.path('M' + (GX - 15) + ' 126q2 -9 15 -9t15 9z', COAT[who]) + '<g transform="translate(' + GX + ' ' + GY + ')">' + guest(who, m, act >= 3 ? FLAV[fl()][0] : null) + '</g>'; front += arms(served === 'fit');
          // the box that was made for just this share
          if (served) {
            var by = TB - ph - 1.4, bh = ph + 2.4, fit = served === 'fit', tint = ['#ffd98a', '#d9a441', '#a8740c'];
            if (act < 2) {
              s += '<g ' + (fx.calm ? '' : 'class="k-pop"') + '>' + D.rect(X0 - 1.6, by, boxW + 3.2, bh, tint[1], 1.4) + D.rect(X0 - 0.6, by + 0.8, boxW + 1.2, bh - 1.6, '#fff3d6', 1) + '</g>';
              if (served === 'short') { var g0 = d.give * w; s += D.rect(X0 + g0 + 0.6, by + 1.4, Math.max(1, boxW - g0 - 0.8), bh - 2.8, '#ffe3a6', 1, 'stroke="' + tint[2] + '" stroke-width=".6" stroke-dasharray="1.600 1.200"'); if (boxW - g0 > 17) s += tag(X0 + (g0 + boxW) / 2, TB - ph / 2 + 1.8, 'room left', Math.min(4.2, (boxW - g0) / 6), '#8a5a10'); }
              if (served === 'long') front += '<g ' + (act === 1.5 ? 'transform="translate(' + (X0 + boxW + 12) + ' ' + (by - 3) + ') rotate(38)"' : 'class="k-shake"') + '>' + D.rect(act === 1.5 ? -boxW * 0.2 : X0 - 2, act === 1.5 ? -2 : by - 4.4, act === 1.5 ? boxW * 0.4 : boxW + 4, 4.2, tint[0], 1.4, 'stroke="' + tint[2] + '" stroke-width=".5"') + '</g>'; if (served === 'long') s += D.line(X0 + boxW + 1.6, by - 2, X0 + boxW + 1.6, TB + 1, '#d9364f', 1);
              if (fit) front += '<g class="k-fall">' + D.rect(X0 - 2, by - 1.6, boxW + 4, 4.4, tint[0], 1.4, 'stroke="' + tint[2] + '" stroke-width=".5"') + '</g><g class="k-pop" style="animation-delay:.45s">' + D.rect(X0 + boxW / 2 - 1.3, by - 1.6, 2.6, bh + 1.6, '#e2364f') + D.path('M' + (X0 + boxW / 2) + ' ' + (by - 1.6) + 'q-8 -7 -9 -1t9 1q8 -7 9 -1t-9 1z', '#ff5d73', 'stroke="#a71f38" stroke-width=".5"') + '</g>';
              var fx1 = X0 + boxW + 7.4; if (fx1 < 95) front += '<g class="k-pop">' + D.rect(fx1 - 4.4, TB - 14.4, 8.8, 13.6, '#fffdf2', 1.6, 'stroke="' + tint[2] + '" stroke-width=".6"') + D.frac(fx1, TB - 8, r.a, r.b, 4.6, '#5b1d33') + '</g>'; else front += '<g class="k-pop">' + D.rect(X0 + boxW / 2 - 4.4, by - 10.6, 8.8, 13, '#fffdf2', 1.6, 'stroke="' + tint[2] + '" stroke-width=".6"') + D.frac(X0 + boxW / 2, by - 4.6, r.a, r.b, 4.4, '#5b1d33') + '</g>';
            }
          }
          if (won && r.part) {   // the little squares: how many of the whole bar?
            var k0 = 0, cw = W / d.n, chh = BH / r.d; for (var a = 0; a < d.n; a++) for (var b = 0; b < r.d; b++) { var mine = b >= r.d - r.c && tray.sprites.indexOf(bits[a]) >= 0; if (!mine) continue; k0 += 1; front += '<g' + (act === 1 && !fx.calm ? ' class="k-pop" style="animation-delay:' + (300 + k0 * 90) + 'ms"' : '') + '>' + D.rect(X0 + a * cw + 0.8, BY + b * chh + 0.6, cw - 1.6, chh - 1.2, '#ffd23f', 1, 'stroke="#a8740c" stroke-width=".5"') + K.txt(X0 + (a + 0.5) * cw, BY + (b + 0.5) * chh + Math.min(1.7, chh * 0.3), k0, Math.min(4.8, chh * 0.8), '#5b1d33') + '</g>'; }
            s += D.text(50, KY + 1.4, k0 + ' of ' + d.n * r.d + ' little squares', 5.2, '#0d5a4c', 'middle', '#ffffff');
          }
          if (act === 4) front += '<g class="k-pop">' + photo(62, 72, 1.7, who, FLAV[fl()][0], -5) + '</g>'; if (act === 5 && !fx.calm) front += '<g style="animation:chup .7s ease-in forwards">' + photo(62, 72, 1.7, who, FLAV[fl()][0], -5) + '</g>';
          V.set(s); F.set(front);
        };
        var got = function () { return '{' + d.give + '/' + d.n + '}'; };
        return {
          draw: function () {
            arrange(); if (!knife.el.classList.contains('sk-held')) { var x = kx(hold == null ? d.s : hold); if (knife.x !== x || knife.y !== KY) knife.moveTo(x, KY); knife.setHome(x, KY); } if (X.won()) knife.hide();
            pic(); if (X.started()) X.go([72, 113, 46, 14], 'Box it!'); if (X.demo && st.game) st.game.checkButton.disabled = !d.give;   // in a lesson the hand presses the same button
          },
          point: function () {
            if (hold != null || !(X.teach >= 2 || X.help || (X.teach >= 1 && !d.moved))) return null; var n = X.teach >= 1 || X.help;
            if (n && (d.n !== r.b || d.left) && !(d.give && d.give * d.s * r.b === r.a * 60)) return [knife.x + 1, KY + 4]; if (d.give < r.a) { var q = bits.filter(function (sp, i) { return i < d.n && tray.sprites.indexOf(sp) < 0; })[0]; return q ? [q.homeX, BY + BH - ph * 0.35] : null; }
            return null;
          },
          miss: function () {
            var amount = d.give * d.s * r.b, want = r.a * 60; served = amount < want ? 'short' : 'long'; act = 1; mood = served === 'short' ? 'sad' : 'look';
            if (served === 'short') { [0, 260, 520].forEach(function (t) { X.sk.after(t, function () { sound('tick'); }); }); tray.sprites.forEach(function (sp) { sp.shake(); }); X.say(d.left ? 'Rattle, rattle! Too little for the box.' : 'Rattle, rattle! ' + got() + ' is too little. The box holds {' + r.a + '/' + r.b + '}.'); }
            else { sound('pop'); X.later(1100, function () { act = 1.5; mood = 'oh'; sound('chop'); fx.shake(st, 1.1); fx.boom(st, 'star', GX, GY - 14, { n: 12 }); X.say('Bonk! Too much chocolate for this box.'); }); X.say(d.left ? 'Too much! The lid will not close.' : 'Pop! ' + got() + ' is too much. The box holds {' + r.a + '/' + r.b + '}.'); }
            X.later(5600, function () { served = null; act = 0; mood = null; X.say(X.askFor()); });
          },
          win: function () {
            served = 'fit'; act = 1; mood = 'yum'; if (!X.demo) PHOTOS[X.index] = [who, fl()];   // right away: a child who taps Next early still finds the photo on the wall
            var go = function (ms, fn) { X.sk.after(ms, function () { fn(); X.draw(); }); }, t0 = r.part ? 900 + r.a * r.c * 90 : 0; X.say(r.part ? 'It fits! Now count the little squares.' : 'Click! It fits the box.'); sound('ding');
            go(1300 + t0, function () { act = 2; mood = 'look'; var i, n = tray.sprites.length; for (i = 0; i < n; i++) (function (i) { X.sk.after(i * 130, function () { fx.fly(st, '🍫', [X0 + (i + 0.5) * pw(), TB - ph / 2], [GX, GY + 5], { size: 9, high: 6, ms: 380, html: '<svg viewBox="0 0 10 10" style="width:100%">' + slab(10, 10, 1, fl()) + '</svg>', then: function () { sound('chop'); fx.boom(st, 'dust', GX, GY + 5, { n: 5, size: 0.6, colors: [FLAV[fl()][0]] }); } }); }); })(i); });
            go(1900 + t0, function () { mood = 'chew'; X.say('Munch, munch, munch!'); });
            go(2900 + t0, function () { act = 3; mood = 'yum'; sound('pop'); X.say('Say chocolate!'); fx.boom(st, 'spark', GX, GY + 4, { n: 10 }); });
            go(3600 + t0, function () { act = 4; fx.flash(st, '#ffffff'); sound('ding'); });
            if (X.index < X.total - 1) go(5200 + t0, function () { act = 5; X.say('Up on the wall it goes!'); });
            if (X.index === X.total - 1 && !X.demo) X.sk.after(700, function () { fx.finale(X); });
          }
        };
      }
    });
  });
})();
