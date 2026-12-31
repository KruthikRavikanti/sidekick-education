/* Sidekick game shell: puppyhotel. Puppy Hotel. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   WHICH MATH IS THIS, for children who can not read yet. The story is a strip of small pictures: pups who are here, pups who come (an arrow to the
   hotel) or go home (an arrow away from it). No plus, no minus, no words like "more" or "left". The child does what the pictures show, and that IS the
   math. Then the pups are out of sight, and the child makes the answer by hand. At the end the story really happens.
     kind: 'doors'    up to 10. Front door: they check in. Back door: they go home. Then light one window for every pup in bed.
                        { kind: 'doors', a: 6, b: 3, way: 'out', trap: 9 }                       way: 'in' or 'out'
     kind: 'walk'     up to 20 (both numbers together up to 30, so 15 take away 6 fits). Pups play in the garden. The bone calls pups in, the ball sends them off. Then pull a leash with one collar for every pup.
                        { kind: 'walk', a: 13, b: 5, way: 'out', by: '🚗', trap: 18 }
     kind: 'limo'     up to 20 (both numbers together up to 28, so 14 and 8 fit). One number is hidden: how many rode in the limo? The pups in the lobby are the big picture. The blanket covers the ones that did not
                      ride, the basket brings pups back. Then stretch the limo until everybody has a seat.
                        { kind: 'limo', story: 'came', lobby: 12, other: 5, trap: 17 }           5 were here, the limo brought ?, now 12
                        { kind: 'limo', story: 'left', lobby: 14, other: 6, trap: 20 }           14 were here, the limo took ?, now 6
                        { kind: 'limo', story: 'first', lobby: 12, other: 5, trap: 7 }           the limo brought ?, 5 went home, now 12
   Round keys: kind, a, b, way, by, story, lobby, other, trap; ask, why, win, say, hint or hints, teach, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), toys (six emoji), place ('front' | 'garden' | 'lobby'), rounds (3 to 6). */
(function () {
  'use strict';
  var taps = function (id, n) { var o = []; for (; n > 0; n -= 20) o.push({ tap: id, times: Math.min(20, n) }); return o; };   // one step taps 20 times at most
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, sound = K.sound, PLACE = 'front', INK = '#3b2140';
  var COAT = [['#f2b872', '#c97f3a', 0], ['#fff4e2', '#b98a5f', 1], ['#a8714a', '#74462a', 0], ['#cfd4e2', '#7f88a3', 2], ['#ffd98f', '#e0a04a', 1], ['#5d4a57', '#3a2c38', 2], ['#f7c9a8', '#d3825a', 0]];

  // a pup that sits on x, y: about 12 wide and 12 high. i picks the coat. mood: happy, sleep, sad, wow. head: only the head, its middle on y
  var pup = function (x, y, s, i, mood, head, more) {
    var c = COAT[i % 7], a = c[0], e = c[1], hy = head ? 0 : -7.6, o = '', eye = function (ex) { return mood === 'sleep' ? D.path('M' + (ex - 0.9) + ' ' + (hy - 0.2) + 'q.9 .9 1.8 0', 'none', 'stroke="' + INK + '" stroke-width=".55"') : D.circ(ex, hy - 0.2, mood === 'wow' ? 1.05 : 0.85, INK) + D.circ(ex + 0.3, hy - 0.5, 0.3, '#ffffff'); };
    if (!head) o += D.oval(0, 0.1, 4.6, 0.8, 'rgba(40,10,50,.2)') + D.path('M4 -2q3 -1 2.600 -4', 'none', 'stroke="' + a + '" stroke-width="1.500"') + D.path('M-3.600 0q-.800 -5 3.600 -5.200t3.600 5.200z', a, 'stroke="' + e + '" stroke-width=".3"') + D.oval(-1.8, -0.4, 1.3, 0.8, P.light(a, 0.4)) + D.oval(1.8, -0.4, 1.3, 0.8, P.light(a, 0.4));
    o += D.oval(0, hy, 4.7, 4.2, a, 'stroke="' + e + '" stroke-width=".3"') + (c[2] === 2 ? D.oval(1.9, hy - 0.6, 1.9, 1.9, e, 'opacity=".45"') : '') + D.path('M-3.600 ' + (hy - 3) + 'q-3.600 -.6 -3 4.200 .8 2.200 2.200 .6 .6 -2 1.600 -3.600zM3.600 ' + (hy - 3) + 'q3.600 -.6 3 4.200 -.8 2.200 -2.200 .6 -.6 -2 -1.600 -3.600z', e) + D.oval(0, hy + 1.7, 2.3, 1.7, '#fffaf2') + D.oval(0, hy + 0.9, 0.95, 0.7, INK) + eye(-1.9) + eye(1.9);
    o += mood === 'sad' ? D.path('M-1 ' + (hy + 2.9) + 'q1 -1 2 0', 'none', 'stroke="' + INK + '" stroke-width=".4"') : mood === 'sleep' ? '' : D.path('M-1 ' + (hy + 1.9) + 'q1 1 2 0', 'none', 'stroke="' + INK + '" stroke-width=".4"') + D.path('M-.5 ' + (hy + 2.3) + 'q.5 1.700 1 0z', '#ff7a95');
    return P.at(x, y, s, more ? '<g ' + more + '>' + o + '</g>' : o);
  };
  // the bellhop, for the cover and the desk
  var boss = function (x, y, s, mood) { return P.at(x, y, s, D.path('M-8 0q-1 -11 8 -11.500t8 11.500z', '#d8304a') + D.path('M-1.600 -11h3.200v11h-3.200z', '#ffd23f') + [0, 1, 2].map(function (i) { return D.circ(-4, -8.4 + i * 3, 0.7, '#ffd23f') + D.circ(4, -8.4 + i * 3, 0.7, '#ffd23f'); }).join('') + pup(0, -15.6, 1.75, 0, mood, true) + D.path('M-6 -21.600q6 -3 12 0l-.600 -5q-5.400 -2 -10.800 0z', '#d8304a') + D.path('M-6.200 -21.200q6.200 -3 12.400 0l0 1.500q-6.200 -3 -12.400 0z', '#ffd23f') + D.circ(0, -27.4, 1, '#ffd23f')); };
  var inn = function (x, y, s) { return P.at(x, y, s, D.rect(-7, -11, 14, 11, '#ff9fae', 0.8, 'stroke="#c7506b" stroke-width=".5"') + D.path('M-8.400 -10.600L0 -17 8.400 -10.600z', '#d8304a') + D.rect(-2, -5.6, 4, 5.6, '#7a2f4a', 1.8) + D.rect(-5.8, -8.8, 3, 3, '#ffe27a', 0.5) + D.rect(2.8, -8.8, 3, 3, '#ffe27a', 0.5) + D.pic('🐾', 0, -13, 3.6)); };
  var limo = function (x, y, n, w, heads, back) { // its tail stands on x, y. One seat is w wide
    var L = 7 + n * w + 13, s = '', i, g = P.grad(['#ffb3d1', '#ff6fa5', '#d8437f']); s += g.def + D.oval(x + L / 2, y + 0.8, L / 2, 1.2, 'rgba(30,10,40,.3)') + D.path('M' + (x + 0.6) + ' ' + (y - 2.6) + 'q-.6 -5 2.400 -5.400l3 -5.600q.6 -1 2 -1h' + (n * w + 1.4) + 'q1.600 0 2.400 1.200l3 5q7 .6 7.400 3.400v3.400q0 1 -1.200 1h' + (-L + 3) + 'q-1.400 0 -1.400 -2z', g.url, 'stroke="#a82c62" stroke-width=".6"') + D.path('M' + (x + 1) + ' ' + (y - 4.6) + 'h' + (L - 2), 'none', 'stroke="#ffffff" stroke-width=".7"');
    for (i = 0; i < n; i++) s += D.rect(x + 7 + i * w + 0.25, y - 13, w - 0.5, 5.6, '#fff3d6', 1) + (heads ? heads(i, x + 7 + (i + 0.5) * w, y - 10.2) : '');
    return s + [x + 8, x + L - 8].map(function (q) { return D.circ(q, y - 0.8, 2.6, '#2b2038') + D.circ(q, y - 0.8, 1.2, '#e9e3f2'); }).join('') + D.circ(x + L - 2.2, y - 5, 0.9, '#fff6b8') + D.rect(x + 0.4, y - 5.8, 1.2, 1.8, '#ff3b4f', 0.4);
  };

  K.look('puppyhotel', { world: 'none|none|0||bell|0', host: '🐶', fx: 'bell',
    face: function (mood) { return boss(50, 100, 3.5, mood === 'oh' ? 'wow' : 'happy'); },
    art: function (p) {
      var T = p.T, y = p.top, s = '', i, g;
      if (PLACE === 'garden') {
        g = P.grad(['#58b7f0', '#a9e0fb', '#eafbff']); s = g.def + '<rect width="100" height="' + T + '" fill="' + g.url + '"/>' + P.sun(88, 13, 5); [[14, 12, 0.8], [46, 7, 0.6], [70, 19, 0.7]].forEach(function (q) { s += P.cloud(q[0], q[1], q[2]); });
        s += D.path('M0 ' + (y + 40) + 'q26 -10 52 -2t48 -3v' + T + 'H0z', '#9bdc7a'); [[6, 52, 1.1, '#5fb04f'], [95, 51, 1.2, '#70bf58'], [18, 49, 0.7, '#7cc860']].forEach(function (q) { s += P.tree(q[0], y + q[1], q[2], q[3]); });
        for (i = 0; i < 17; i++) s += D.path('M' + i * 6.1 + ' ' + (y + 53) + 'v-7l2 -2 2 2v7z', '#ffffff', 'stroke="#cfe3d2" stroke-width=".3"'); g = P.grad(['#84d062', '#4fa646']); s += g.def + D.path('M0 ' + (y + 52) + 'h100v' + T + 'H0z', g.url) + P.grass(0, y + 60, 100, '#5fb64d', 40) + P.grass(0, T - 2, 100, '#3f9440', 40); return s + P.flower(5, y + 84, 0.7) + P.flower(95, y + 82, 0.7, '#ffd23f');
      }
      if (PLACE === 'lobby') {
        g = P.grad(['#7d2f5c', '#c7567f', '#ffb7a8']); s = g.def + '<rect width="100" height="' + T + '" fill="' + g.url + '"/>'; for (i = 0; i < 8; i++) s += D.path('M' + (i * 14 - 3) + ' ' + (y + 46) + 'V' + (y + 4) + 'q7 -9 14 0V' + (y + 46), 'none', 'stroke="#ffd98a" stroke-width=".5" opacity=".45"');
        g = P.grad(['#ffd9a8', '#e8a06a']); s += g.def + D.rect(0, y + 78, 100, T, g.url); for (i = 0; i < 12; i++) for (var j = 0; j < 5; j++) if ((i + j) % 2) s += D.rect(i * 9 - 2, y + 80 + j * 9, 9, 9, '#ffffff', 0, 'opacity=".22"'); return s + D.rect(0, y + 77, 100, 1.6, '#8a3b5c') + P.glow(50, y + 60, 40, '#ffe3a8', 0.4);
      }
      g = P.grad(['#2b2f77', '#6b4fa8', '#f08a8f', '#ffcf9a']); s = g.def + '<rect width="100" height="' + T + '" fill="' + g.url + '"/>'; for (i = 0; i < 30; i++) s += D.circ(p.rnd() * 100, p.rnd() * 34, 0.15 + p.rnd() * 0.4, '#fff', 'opacity=".85"'); s += P.moon(86, 14, 5);
      s += D.path('M0 ' + (y + 66) + 'q24 -14 50 -6t50 -6v' + T + 'H0z', '#5b6bb0') + P.tree(3, y + 101, 1.5, '#3f8f6a') + P.tree(97, y + 101, 1.5, '#3f8f6a'); g = P.grad(['#7bbf6a', '#3f8a52']); return s + g.def + D.rect(0, y + 101, 100, T, g.url) + D.path('M12 ' + (y + 102) + 'h16l4 30h-26zM72 ' + (y + 102) + 'h16l6 30h-26z', '#f3d9b0') + P.grass(0, y + 105, 100, '#2f7a48', 40);
    } });

  // ---- the story strip. A panel: { t: 'here' | 'in' | 'out' | 'ask', n (or '?'), by, seed }
  var bunch = function (n, x, y, w, h, seed, mood) { var fit = function (c) { return Math.min(w / c, h / Math.ceil(n / c) * 1.12, 7.4); }, cols = 1, c, k, s = '', i, rows; for (c = 2; c <= n; c++) if (fit(c) > fit(cols) + 0.01) cols = c; if (n > 5 && n <= 10 && fit(5) > fit(cols) * 0.9) cols = 5; k = fit(cols); rows = Math.ceil(n / cols); for (i = 0; i < n; i++) { var r = Math.floor(i / cols), m = Math.min(cols, n - r * cols); s += pup(x + (i % cols - (m - 1) / 2) * k, y + (r - (rows - 1) / 2) * k * 0.92, k / 10.4, i + seed, mood, true); } return s; };
  var strip = function (list, hot) {
    var k = list.length, w = (95 - (k - 1) * 2.6) / k, s = '', y = 25.4, h = 20.4; list.forEach(function (q, i) {
      var x = 2.5 + i * (w + 2.6), cx = x + w / 2, id = 'phc' + i, night = q.t === 'ask', num = function (nx, ny, t) { return D.circ(nx, ny, 3.7, t === '?' ? '#8e5bd0' : '#d8304a', 'stroke="#ffffff" stroke-width=".7"') + K.txt(nx, ny + 1.8, t, String(t).length > 1 ? 4.4 : 5.2, '#ffffff'); };
      s += D.rect(x + 0.5, y + 0.8, w, h, 'rgba(40,10,50,.3)', 2.6) + D.rect(x, y, w, h, q.t === 'here' ? '#ffe6c4' : night ? q.day ? '#7cc96a' : '#413a86' : '#c9ecff', 2.6, 'stroke="#ffffff" stroke-width="' + (hot === i ? 1.6 : 1) + '"');
      if (q.t === 'here') { s += D.rect(x + 0.8, y + h - 4, w - 1.6, 3.2, '#e0986a', 1) + D.path('M' + (x + 0.6) + ' ' + (y + 5) + 'l0 -2.600q0 -1.800 1.800 -1.800h' + (w - 4.8) + 'q1.800 0 1.800 1.800v2.600q-2 2 -' + (w - 1.2) / 4 + ' 0t-' + (w - 1.2) / 4 + ' 0 -' + (w - 1.2) / 4 + ' 0 -' + (w - 1.2) / 4 + ' 0z', '#d8304a') + bunch(q.n, cx - (q.n > 10 ? 1.6 : 0), y + 11.8, w - (q.n > 10 ? 7 : 4), 11.6, q.seed || 0, 'happy') + num(x + w - 4.6, y + 4.8, q.n); }
      else if (night) s += (q.day ? D.path('M' + (x + 2) + ' ' + (y + 5) + 'q8 6 14 1', 'none', 'stroke="#d8304a" stroke-width="1.1"') + D.circ(x + 17.4, y + 5.4, 1.9, 'none', 'stroke="#d8304a" stroke-width="1"') : D.circ(x + 6, y + 5.6, 2.6, '#fff1c1') + D.circ(x + 7.2, y + 4.8, 2.3, '#413a86') + D.circ(x + w - 6, y + 5, 0.5, '#ffffff') + D.circ(x + w - 11, y + 8, 0.35, '#ffffff')) + inn(cx - 4.6, y + h - 2.4, q.day ? 0.7 : 0.82) + num(cx + 8, y + h / 2 + 1, '?');
      else {
        s += D.rect(x + 0.8, y + h - 4.4, w - 1.6, 3.6, '#9bdc7a', 1); var hin = q.t === 'in', hx = hin ? x + w - 5.4 : x + 5.4, ox = hin ? x + 4.6 : x + w - 4.6, mid = cx + (hin ? -1.6 : 1.6); s += inn(hx, y + h - 2, 0.58);
        if (q.limo) s += P.at(mid - 7, y + h - 2.4, 0.6, limo(0, 0, 1, 7, function (a, sx, sy) { return ''; })) + num(mid - 0.6, y + 7, '?'); else s += (q.by ? D.pic(q.by, ox, y + h - 5.4, 6.6) : '') + bunch(q.n, mid + (hin ? 0.6 : -0.6), y + 8.8, w - 13.6, 11.4, q.seed || 0, 'happy') + num(hin ? x + 4.6 : x + w - 4.6, y + 4.8, q.n);
        s += '<g class="k-glow">' + (hin ? D.arrow(x + 9, y + h - 2.6, x + w - 10.6, y + h - 2.6, '#1f7a4d', 1.3) : D.arrow(x + 10.6, y + h - 2.6, x + w - 9, y + h - 2.6, '#e8590c', 1.3)) + '</g>';
      }
      if (i) s += D.path('M' + (x - 2) + ' ' + (y + h / 2 - 1.6) + 'l1.600 1.600 -1.600 1.600', 'none', 'stroke="#ffffff" stroke-width=".9"');
    }); return s;
  };
  var ride = function (i, mood) { return '<svg viewBox="-7 -13 14 14" style="width:100%;height:100%;overflow:visible">' + pup(0, 0, 1, i, mood || 'happy') + '</svg>'; };
  // k pups run from one place to another, one after the other
  var run = function (X, k, from, to, seed, high) { for (var i = 0; i < k; i++) (function (j) { X.sk.after(60 + j * 110, function () { sound(j % 2 ? 'tick' : 'pop'); fx.fly(X.stage, '', [from[0], from[1]], [to[0], to[1]], { html: ride(j + seed), size: 11, ms: 620, high: high == null ? 7 : high }); }); })(i); };
  var many = function (n) { return n + (n === 1 ? ' pup' : ' pups'); };
  var card = function (inner) { return '<svg viewBox="-20 -10 40 20" style="width:100%;height:100%;overflow:visible">' + D.rect(-19, -8.6, 38, 18, '#b7466b', 3.6) + D.rect(-19, -9.8, 38, 18, '#fffaf0', 3.6, 'stroke="#ffd98a" stroke-width=".9"') + inner + '</svg>'; };

  var MODES = {
    // ---------------------------------------------------------------- the front of the hotel at night, up to 10
    doors: {
      ask: 'How many pups sleep here tonight?', action: 'Good night!', say: 'Look at the pictures. Open a door. Then light a window for every pup.',
      how: function (G) { return [G.r.way === 'in' ? 'These pups come here. Open the front door!' : 'These pups go home. Open the back door!', { at: 1, say: 'One light for every pup in bed.' }]; },
      lesson: function (G) { var r = G.r; return [r.a + ' pups are here. ' + r.b + (r.b === 1 ? ' pup' : ' pups') + (r.way === 'in' ? ' come in.' : r.b === 1 ? ' goes home.' : ' go home.'), { at: 1, say: r.way === 'in' ? 'So more beds are full now.' : 'So some beds are empty now.' }, { at: 1 + r.ans, say: many(r.ans) + ' in bed. ' + r.ans + (r.ans === 1 ? ' light!' : ' lights!') }]; },
      steps: function (G, slip) { var r = G.r, n = slip ? r.trap : r.ans, o = [{ tap: (r.way === 'in') !== !!slip ? 'front' : 'back' }], i; for (i = 0; i < n; i++) o.push({ tap: 'w' + i }); return o; },
      panels: function (r) { return [{ t: 'here', n: r.a, seed: 0 }, { t: r.way, n: r.b, by: r.by, seed: r.way === 'in' ? r.a : 0 }, { t: 'ask' }]; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, shown = false, WX = function (i) { return 18 + (i % 5) * 16; }, WY = function (i) { return 62.4 + Math.floor(i / 5) * 14; }, busy = 0;
        d.lit = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
        var open = function (way) { return function () { if (d.door === way) { sound('no'); return; } d.door = way; d.lit = d.lit.map(function () { return 0; }); d.n = 0; d.moved = false; shown = false; busy += 1; sound('ding'); if (way === 'in') run(X, r.b, [-4, 104], [19, 97], r.a); else run(X, r.b, [81, 97], [104, 104], 0); }; };
        K.hot(X, 'front', 19, 94.6, 17, 18, 'The front door: pups come in', open('in'), 12); K.hot(X, 'back', 81, 94.6, 17, 18, 'The back door: pups go home', open('out'), 12);
        for (var i = 0; i < 10; i++) (function (k) { K.hot(X, 'w' + k, WX(k), WY(k), 14.6, 13, 'A window', function () { if (!d.door) { sound('no'); X.say('First open a door!'); return; } shown = false; d.lit[k] = d.lit[k] ? 0 : 1; d.n = d.lit.reduce(function (a, b) { return a + b; }, 0); d.moved = d.n > 0; sound(d.lit[k] ? 'pop' : 'tick'); }, 11); })(i);
        var win = function (x, y, on, inside, shut) { var s = D.rect(x - 6.4, y - 6, 12.8, 12, '#fffaf0', 1.6) + D.rect(x - 5.4, y - 5, 10.8, 10, on ? '#ffe27a' : '#2b2650', 1) + (on ? D.circ(x, y, 7, '#ffe27a', 'opacity=".18"') : ''); s += inside || ''; if (shut) s += D.rect(x - 5.4, y - 5, 10.8, 10, on ? '#ffd45c' : '#8a5fae', 1) + [0, 1, 2, 3].map(function (j) { return D.line(x - 4.6, y - 3.4 + j * 2.3, x + 4.6, y - 3.4 + j * 2.3, on ? '#fff3b8' : '#6e4790', 0.6); }).join('') + D.line(x, y - 5, x, y + 5, on ? '#e0a92e' : '#56347a', 0.6); return s + D.rect(x - 7, y + 5.4, 14, 1.4, '#ffd98a', 0.6); };
        var door = function (x, way, on) {
          var s = D.rect(x - 7.6, 85.6, 15.2, 18, '#fffaf0', 3) + D.rect(x - 6.4, 86.8, 12.8, 16.8, on ? '#ffe9a8' : '#2f8f7a', 2.4); if (!on) s += D.rect(x - 4.6, 89, 9.2, 5.4, '#a7e6d6', 1.4) + D.circ(x + 4, 96.6, 0.9, '#ffd23f') + D.pic('🐾', x, 91.7, 4); else s += D.path('M' + (x - 6.4) + ' 86.800l-4.600 2v16.400l4.600 -1.600z', '#24705f');
          return s + (way === 'in' ? D.arrow(x - 3.6, 100, x + 3.8, 100, '#1f7a4d', 1.4) : D.arrow(x - 3.6, 100, x + 3.8, 100, '#e8590c', 1.4)) + D.rect(x - 8.6, 83.6, 17.2, 2.8, way === 'in' ? '#1f7a4d' : '#e8590c', 1.2);
        };
        return {
          draw: function () {
            var s = strip(MODES.doors.panels(r)), i, g = P.grad(['#ffb3bd', '#f0798f']), ghosts = d.door && !shown && !X.won() && (X.teach >= 1 || X.help), now = d.door === 'in' ? r.a + r.b : Math.max(0, r.a - r.b), done = shown || X.won(), left = r.ans, o = '';
            s += g.def + D.rect(8, 53, 84, 51, g.url, 2, 'stroke="#c7506b" stroke-width=".7"') + D.path('M4 54L14 47.600H86L96 54z', '#d8304a', 'stroke="#a11f38" stroke-width=".6"') + D.rect(8, 83, 84, 1.2, '#ffd98a');
            for (i = 0; i < 10; i++) {
              var x = WX(i), y = WY(i), on = !!d.lit[i], inside = '';
              if (done) { if (on) { if (left > 0) { left -= 1; inside = pup(x, y + 0.8, 0.86, i, 'sleep', true) + D.rect(x - 5.4, y + 2.6, 10.8, 2.4, '#ff8fb0', 0.8) + K.txt(x + 4, y - 2, 'z', 3, '#a06a10'); } else inside = D.rect(x - 4.6, y + 1.6, 9.2, 3, '#ffffff', 1) + D.pic('🦋', x, y - 1.2, 5.6, 'class="k-bob"'); } o += win(x, y, on, inside, false); }
              else if (!d.door) o += win(x, y, i < r.a, i < r.a ? pup(x, y + 0.4, 0.9, i, 'happy', true) : '', false);
              else o += win(x, y, on, '', true) + (ghosts && i < now ? '<g opacity=".5">' + D.circ(x, y + 0.4, 2.7, INK) + D.oval(x - 3, y - 0.4, 1, 1.9, INK) + D.oval(x + 3, y - 0.4, 1, 1.9, INK) + '</g>' : '');
            }
            // pups who got no light sit in the dark: only their eyes show
            if (done && left > 0) for (i = 0; i < 10 && left > 0; i++) if (!d.lit[i]) { left -= 1; o += D.circ(WX(i) - 1.7, WY(i), 1.3, '#fff6b8') + D.circ(WX(i) + 1.7, WY(i), 1.3, '#fff6b8') + D.circ(WX(i) - 1.7, WY(i), 0.6, INK) + D.circ(WX(i) + 1.7, WY(i), 0.6, INK) + K.txt(WX(i) + 5, WY(i) - 3, '!', 5, '#ffe27a'); }
            s += o + door(19, 'in', d.door === 'in') + door(81, 'out', d.door === 'out') + boss(50, 104, 0.62, X.won() ? 'sleep' : shown ? 'wow' : 'happy') + D.rect(37, 96.6, 26, 7.6, '#8a4b2c', 1.4) + D.rect(36, 95.4, 28, 2, '#ffd98a', 0.8) + D.pic(X.pick(), 41, 92.8, 5) + D.pic('🛎', 59, 93, 5);
            if (d.door && (X.teach >= 1 || X.help || done)) s += D.circ(50, 100.8, 3.4, '#ffffff') + K.txt(50, 102.7, d.n, 5, INK); return s;
          },
          point: function () { if (!X.help && !X.demo) return X.teach < 1 || d.moved ? null : d.door ? [WX(0) + 3, WY(0) + 7] : null; if (d.door !== r.way) return [r.way === 'in' ? 22 : 84, 104]; for (var i = 0; i < 10; i++) if (i < r.ans && !d.lit[i]) return [WX(i) + 3, WY(i) + 7]; return null; },
          miss: function () { shown = true; if (d.n > r.ans) { sound('toot'); X.say('Hello? Nobody sleeps in these beds!'); } else X.say('Uh oh! Some pups sit in the dark.'); fx.shake(st, 0.6); X.later(6200, function () { shown = false; X.say(X.askFor()); }); },
          win: function () { fx.punch(st, 50, 72, 1.06); for (var i = 0; i < 10; i++) if (d.lit[i]) (function (k) { X.sk.after(80 + k * 90, function () { sound('tick'); fx.boom(st, 'star', WX(k), WY(k), { n: 6, size: 0.7 }); }); })(i); X.say('Sweet dreams, everybody!'); }
        };
      }
    },
    // ---------------------------------------------------------------- walkies, up to 20
    walk: {
      ask: 'How many pups go for a walk?', action: 'Walkies!', say: 'Look at the pictures. Drag the bone or the ball to the garden. Then pull out the leash.',
      how: function (G) { return [G.r.way === 'in' ? 'These pups come here. The bone calls them!' : 'These pups go away. Throw the ball!', { at: 1, say: 'Pull the leash: one collar for every pup.' }]; },
      lesson: function (G) { var r = G.r; return [many(r.a) + (r.a === 1 ? ' plays' : ' play') + ' here. ' + many(r.b) + (r.way === 'in' ? ' come too.' : ' go home.'), { at: 1, say: r.way === 'in' ? 'Start at ' + r.a + ' and count ' + r.b + ' on.' : 'Start at ' + r.a + ' and count ' + r.b + ' back.' }, { at: 1 + r.ans, say: r.a + (r.way === 'in' ? ' and ' + r.b + ' make ' : ' take away ' + r.b + ' is ') + r.ans + '.' }]; },
      steps: function (G, slip) { var r = G.r; return [{ drag: (r.way === 'in') !== !!slip ? 'bone' : 'ball', to: 'garden' }].concat(taps('more', slip ? r.trap : r.ans)); },
      panels: function (r) { return [{ t: 'here', n: r.a, seed: 0 }, { t: r.way, n: r.b, by: r.by, seed: r.way === 'in' ? r.a : 0 }, { t: 'ask', day: true }]; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, shown = false, LX = function (i) { return 13 + (i % 10) * 8.6; }, cap = r.a + r.b > 20 ? 30 : 20, step = cap > 20 ? 9.4 : 12.4, LY = function (i) { return (cap > 20 ? 88 : 91) + Math.floor(i / 10) * step; }, sp = {};
        st.zone({ id: 'garden', x: 2, y: 47, w: 96, h: 36, look: 'ghost', layout: 'free', label: 'The garden', showLabel: false, accepts: 'tool', onDrop: function (q) { q.home(); var way = q.id === 'bone' ? 'in' : 'out'; d.door = way; d.n = 0; d.moved = false; shown = false; sound('toot'); if (way === 'in') run(X, Math.min(8, r.b), [-4, 78], [46, 74], r.a, 5); else { fx.fly(st, '🥎', [50, 70], [106, 52], { size: 9, ms: 700, high: 22, spin: 500 }); run(X, Math.min(8, r.b), [54, 74], [106, 74], 0, 5); } X.say(X.askFor()); X.draw(); } }).el.style.opacity = 0;
        [['bone', 27, '🦴', true], ['ball', 73, '🥎', false]].forEach(function (q) { sp[q[0]] = X.g(st.sprite({ id: q[0], kind: 'tool', html: card(D.pic(q[2], -10, -0.6, 13) + inn(q[3] ? 12 : 4, 5.4, 0.62) + (q[3] ? D.arrow(-3, 3.6, 5.6, 3.6, '#1f7a4d', 1.5) : D.arrow(9.4, 3.6, 17.4, 3.6, '#e8590c', 1.5)) + pup(q[3] ? 1 : 13, -3.6, 0.52, 0, 'happy', true)), w: 40, h: 20, x: q[1], y: 99, z: 14, drag: true, label: q[3] ? 'A bone: pups come here' : 'A ball: pups run away' })); });
        var set = function (n) { n = Math.max(0, Math.min(cap, n)); if (n === d.n) return false; d.n = n; d.moved = n > 0; shown = false; return true; };
        var keys = [X.key('back', '↩', 11, 15, false, 'Back to the bone and the ball', function () { d.door = ''; d.n = 0; d.moved = false; shown = false; sound('chop'); }, 5, 116, 10.5), X.key('less', '◀', 41, 36, false, 'One collar less', function () { sound(set(d.n - 1) ? 'tick' : 'no'); }, 5.4, 116, 10.5), X.key('more', '▶', 80, 36, true, 'One collar more', function () { if (!set(d.n + 1)) { sound('no'); return; } sound(d.n % 10 ? 'pop' : 'ding'); }, 5.4, 116, 10.5)];
        K.touch(st, { x: 1, y: cap > 20 ? 83 : 84.6, w: 98, h: cap > 20 ? 27 : 25, z: 8, dir: 'h', on: function () { return X.started() && !X.won() && !!d.door; }, value: function () { return d.n; }, want: function (px, py) { var row = Math.max(0, Math.min(cap / 10 - 1, Math.floor((py - LY(0)) / step + 0.5))); return row * 10 + Math.max(0, Math.min(10, Math.round((px - 13) / 8.6 + 0.6))); }, set: function (n) { if (set(n)) { X.wave += 1; sound('tick'); X.draw(); st.changed(); } } });
        return {
          draw: function () {
            var s = strip(MODES.walk.panels(r)), i, done = shown || X.won(), help = X.teach >= 1 || X.help, now = d.door === 'in' ? r.a + r.b : r.a - r.b;
            if (!d.door) { for (i = 0; i < r.a; i++) s += pup(9.5 + (i % 10) * 9, 65 + Math.floor(i / 10) * 13, 0.84, i, 'happy', false, 'class="k-bob" style="animation-delay:-' + (i * 0.37).toFixed(2) + 's"'); return s; }
            // everybody waits in the big kennel
            s += D.oval(50, 82, 32, 2, 'rgba(20,60,20,.25)') + D.path('M22 60h56v22h-56z', '#ffc27a', 'stroke="#b8703a" stroke-width=".7"') + D.path('M17 61L50 47 83 61z', '#d8304a', 'stroke="#a11f38" stroke-width=".7"') + D.path('M38 82V72q0 -9 12 -9t12 9v10z', '#4a2138') + D.pic('🐾', 50, 55.6, 7);
            if (!done) for (i = 0; i < 3; i++) s += D.circ(42.6 + i * 7, 74 + (i % 2) * 2, 1.2, '#fff6b8') + D.circ(45.6 + i * 7, 74 + (i % 2) * 2, 1.2, '#fff6b8');
            if (help && !done) for (i = 0; i < Math.min(20, now); i++) s += pup(25.6 + (i % 10) * 5.4, i < 10 ? 78.4 : 69.6, 0.34, i, 'happy', true, 'opacity=".95"');
            // the leash with its collars, ten in each row
            for (var row = 0; row < cap / 10; row++) { var k = Math.max(0, Math.min(10, d.n - row * 10)); s += D.rect(3, LY(row * 10) - (cap > 20 ? 4.5 : 5.6), 94, cap > 20 ? 9 : 11.4, 'rgba(255,255,255,.35)', 5); for (i = 0; i < 10; i++) s += D.circ(LX(i), LY(row * 10), 2.7, 'none', 'stroke="#ffffff" stroke-width=".6" stroke-dasharray="1.2 1"'); if (k) s += D.line(3.6, LY(row * 10), LX(k - 1) + 2, LY(row * 10), row ? '#4d78d6' : '#d8304a', 1.6); for (i = 0; i < k; i++) if (!done) s += D.circ(LX(i), LY(row * 10), 3.3, '#fffaf0', 'stroke="' + (row ? '#4d78d6' : '#d8304a') + '" stroke-width="1.7"') + D.circ(LX(i), LY(row * 10) + 3.6, 1.1, '#ffd23f'); }
            if (done) for (i = 0; i < Math.max(r.ans, d.n); i++) { var x = LX(i), y = LY(i); if (i < r.ans && i < d.n) s += pup(x, y + 5, 0.84, i, 'happy') + D.path('M' + (x - 2.4) + ' ' + (y + 1.8) + 'q2.400 1.200 4.800 0', 'none', 'stroke="' + (i > 9 ? '#4d78d6' : '#d8304a') + '" stroke-width="1.1"'); else if (i >= r.ans) s += D.pic(['🦆', '🐸', '🐢', '🐧', '🐔', '🦎'][i % 6], x, y, 8, 'class="k-shake" style="animation-iteration-count:6"'); else s += pup(x, y - 1 + 5, 0.84, i, 'wow', false, 'class="k-shake" style="animation-iteration-count:10"') + K.txt(x + 3.6, y - 4.4, '!', 5, '#d8304a'); }
            if (d.n && (help || done)) s += D.circ(50, 72, 6.4, '#fffaf0', 'stroke="#d8304a" stroke-width="1"') + K.txt(50, 74.6, d.n, 7, INK); return s;
          },
          fit: function () { if (!X.started()) return; ['bone', 'ball'].forEach(function (id) { if (!d.door && !X.won()) sp[id].show(); else sp[id].hide(); }); keys.forEach(function (q) { if (d.door && !X.won()) q.show(); else q.hide(); }); },
          point: function () { if (!X.help && !X.demo) return X.teach < 1 || d.moved ? null : d.door ? [84, 121] : null; if (d.door !== r.way) return d.door ? [14, 121] : [r.way === 'in' ? 24 : 70, 107]; return d.n < r.ans ? [84, 121] : d.n > r.ans ? [45, 121] : null; },
          miss: function () { shown = true; if (d.n > r.ans) { sound('toot'); X.say('Those are not pups! Too many collars.'); } else X.say('Oh no! Some pups have no collar.'); fx.shake(st, 0.6); fx.boom(st, 'dust', 50, 84, { n: 16 }); X.later(6400, function () { shown = false; X.say(X.askFor()); }); },
          win: function () { fx.punch(st, 50, 92, 1.05); sound('toot'); fx.boom(st, 'confetti', 50, 80, { n: 40 }); X.say('Off they go! ' + many(r.ans) + ' on one leash.'); }
        };
      }
    },
    // ---------------------------------------------------------------- the stretch limo, up to 20
    limo: {
      ask: 'How many pups rode in the limo?', action: 'Honk honk!', say: 'Look at the pictures. Drag the blanket or the basket to the pups. Then stretch the limo.',
      how: function (G) { return [G.r.way === 'cover' ? 'These did not ride. Cover them with the blanket!' : 'These rode too. Bring them back in!', { at: 1, say: 'Stretch the limo: one seat for every rider.' }]; },
      lesson: function (G) { var r = G.r, L = r.lobby, o = r.other; return [r.story === 'came' ? 'Now there are ' + L + '. But ' + o + ' were here before.' : r.story === 'left' ? 'First there were ' + L + '. ' + o + ' are still here.' : L + ' are here now. ' + o + ' went home.', { at: 1, say: r.way === 'cover' ? 'Cover those ' + o + '. The rest rode in the limo!' : 'They rode in the limo too. Bring them back!' }, { at: 1 + r.ans, say: L + (r.way === 'cover' ? ' take away ' : ' and ') + o + (r.way === 'cover' ? ' is ' : ' make ') + r.ans + '.' }]; },
      steps: function (G, slip) { var r = G.r; return [{ drag: (r.way === 'cover') !== !!slip ? 'blanket' : 'basket', to: 'lobby' }].concat(taps('more', slip ? r.trap : r.ans)); },
      panels: function (r) { var L = r.lobby, o = r.other; return r.story === 'came' ? [{ t: 'here', n: o, seed: 0 }, { t: 'in', limo: true }, { t: 'here', n: L, seed: 0 }] : r.story === 'left' ? [{ t: 'here', n: L, seed: 0 }, { t: 'out', limo: true }, { t: 'here', n: o, seed: 0 }] : [{ t: 'in', limo: true }, { t: 'out', n: o, by: '🚗', seed: L }, { t: 'here', n: L, seed: 0 }]; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, shown = false, sp = {}, cap = r.lobby + r.other > 20 ? 28 : 20, per = cap > 20 ? 14 : 10, gap = cap > 20 ? 6.6 : 9, PX = function (i) { return (cap > 20 ? 7.1 : 9.5) + (i % per) * gap; }, PY = function (i) { return 62 + Math.floor(i / per) * 15; }, w = 76 / cap, y0 = 104, x0 = 2.6;
        st.zone({ id: 'lobby', x: 2, y: 47, w: 96, h: 36, look: 'ghost', layout: 'free', label: 'The pups in the lobby', showLabel: false, accepts: 'tool', onDrop: function (q) { q.home(); d.door = q.id === 'blanket' ? 'cover' : 'bring'; d.n = 0; d.moved = false; shown = false; sound(d.door === 'cover' ? 'chop' : 'toot'); if (d.door === 'bring') run(X, Math.min(8, r.other), [73, 96], [PX(r.lobby), PY(r.lobby)], r.lobby, 14); else fx.boom(st, 'dust', 28, 62, { n: 18, colors: ['#ffffff', '#cfe0ff'] }); X.say(X.askFor()); X.draw(); } }).el.style.opacity = 0;
        var heads = function (n, x, y, wd, seed, mood) { return bunch(n, x, y, wd, 7, seed, mood); };
        [['blanket', 27, D.rect(-17, -5.6, 22, 12, '#7aa7f0', 2, 'stroke="#4d78d6" stroke-width=".6"') + [0, 1, 2, 3].map(function (i) { return D.circ(-13.6 + i * 5, 2.8, 0.9, '#ffffff'); }).join('') + heads(r.other, -6, -3.8, 20, 0, 'sleep') + K.txt(12, 1.6, r.other, 9, INK) + K.txt(7.4, -4, 'z', 4, '#4d78d6')], ['basket', 73, heads(r.other, -6, -2.6, 20, r.lobby, 'happy') + D.path('M-17 0h22l-2.600 6.800h-16.800z', '#d99a55', 'stroke="#9a6430" stroke-width=".6"') + D.path('M-15 2.400h18M-14.400 4.600h16.800', 'none', 'stroke="#9a6430" stroke-width=".4"') + K.txt(12, 1.6, r.other, 9, INK)]].forEach(function (q) { sp[q[0]] = X.g(st.sprite({ id: q[0], kind: 'tool', html: card(q[2]), w: 40, h: 20, x: q[1], y: 99, z: 14, drag: true, label: q[0] === 'blanket' ? 'A blanket for ' + r.other + ' pups' : 'A basket with ' + r.other + ' pups' })); });
        var set = function (n) { n = Math.max(0, Math.min(cap, n)); if (n === d.n) return false; d.n = n; d.moved = n > 0; shown = false; return true; };
        var keys = [X.key('back', '↩', 11, 15, false, 'Back to the blanket and the basket', function () { d.door = ''; d.n = 0; d.moved = false; shown = false; sound('chop'); }, 5, 116, 10.5), X.key('less', '◀', 41, 36, false, 'One seat less', function () { sound(set(d.n - 1) ? 'tick' : 'no'); }, 5.4, 116, 10.5), X.key('more', '▶', 80, 36, true, 'One seat more', function () { if (!set(d.n + 1)) { sound('no'); return; } sound(d.n % 10 ? 'pop' : 'ding'); }, 5.4, 116, 10.5)];
        K.touch(st, { x: 1, y: 87, w: 98, h: 21, z: 8, dir: 'h', on: function () { return X.started() && !X.won() && !!d.door; }, value: function () { return d.n; }, want: function (px) { return Math.max(0, Math.min(cap, Math.round((px - x0 - 15) / w))); }, set: function (n) { if (set(n)) { X.wave += 1; sound('tick'); X.draw(); st.changed(); } }, at: function () { return shown ? null : [Math.min(97, x0 + 21 + d.n * w), 98]; } });
        return {
          draw: function () {
            var s = strip(MODES.limo.panels(r)), i, done = shown || X.won(), help = X.teach >= 1 || X.help, all = d.door === 'bring' ? r.lobby + r.other : r.lobby;
            s += D.oval(50, 73, 48, 13, '#a8385f', 'opacity=".55"') + D.oval(50, 73, 44, 11, '#e8738f', 'opacity=".5"');
            for (i = 0; i < Math.min(cap, all); i++) { var cov = d.door === 'cover' && i < r.other, add = i >= r.lobby; s += pup(PX(i), PY(i) + 4, cap > 20 ? 0.64 : 0.84, i, cov ? 'sleep' : 'happy', false, cov ? '' : add ? (d.n || shown || X.won() ? 'class="k-bob" style="animation-delay:-' + (i * 0.37).toFixed(2) + 's"' : 'class="k-pop"') : 'class="k-bob" style="animation-delay:-' + (i * 0.37).toFixed(2) + 's"'); if (add) s += D.path('M' + (PX(i) - 2.4) + ' ' + (PY(i) + 1.4) + 'q2.400 1.400 4.800 0', 'none', 'stroke="#1f7a4d" stroke-width="1.1"'); }
            if (d.door === 'cover') for (var row = 0; row < 2; row++) { var k = Math.max(0, Math.min(per, r.other - row * per)); if (k) { s += D.rect(PX(0) - gap / 2 - 0.5, PY(row * per) - 1.2, k * gap + 1, 7, '#7aa7f0', 2, 'stroke="#4d78d6" stroke-width=".6"'); for (i = 0; i < k; i++) s += D.circ(PX(i) - 2, PY(row * per) + 2.2, 0.9, '#ffffff') + D.circ(PX(i) + 2.4, PY(row * per) + 4, 0.7, '#dfeaff') + (i % 2 ? '' : K.txt(PX(i) + 4, PY(row * per) - 6, 'z', 3.6, '#ffffff')); } }
            if (!d.door) return s;
            // the limo. Riders without a seat sit on the roof, and cats love an empty seat
            var over = Math.max(0, r.ans - d.n), hs = done ? function (i, x, y) { return i < r.ans ? pup(x, y + 0.2, cap > 20 ? 0.3 : 0.4, i + (r.way === 'cover' ? r.other : 0), 'happy', true) : (i - r.ans) % 3 === 0 ? D.pic('🐱', x, y, 4.6) : ''; } : null;
            s += D.rect(0, 101, 100, 7, '#5b4a72', 0) + D.path('M0 104.500H100', 'none', 'stroke="#ffffff" stroke-width=".6" stroke-dasharray="4 3" opacity=".7"') + '<g' + (done && !X.won() ? ' class="k-shake" style="animation-iteration-count:4"' : '') + '>' + limo(x0, y0, d.n, w, hs) + '</g>';
            if (done && over) for (i = 0; i < over; i++) s += pup(x0 + 9.4 + (i % 10) * 4.8 + Math.floor(i / 10) * 2, y0 - 14.4 - Math.floor(i / 10) * 4.4, 0.44, i + d.n + (r.way === 'cover' ? r.other : 0), 'wow', false, 'class="k-shake" style="animation-iteration-count:10"');
            if (d.n && (help || done)) s += D.circ(93.6, 87.4, 4.6, '#fffaf0', 'stroke="#d8437f" stroke-width="1"') + K.txt(93.6, 89.4, d.n, 5.4, INK); return s;
          },
          fit: function () { if (!X.started()) return; ['blanket', 'basket'].forEach(function (id) { if (!d.door && !X.won()) sp[id].show(); else sp[id].hide(); }); keys.forEach(function (q) { if (d.door && !X.won()) q.show(); else q.hide(); }); },
          point: function () { if (!X.help && !X.demo) return X.teach < 1 || d.moved ? null : d.door ? [84, 121] : null; if (d.door !== r.way) return d.door ? [14, 121] : [r.way === 'cover' ? 24 : 70, 107]; return d.n < r.ans ? [84, 121] : d.n > r.ans ? [45, 121] : null; },
          miss: function () { shown = true; if (d.n > r.ans) X.say('So many empty seats! The cats like it.'); else X.say('Too short! Some pups ride on the roof.'); sound('toot'); fx.shake(st, 0.6); fx.boom(st, 'smoke', 5, 102, { n: 12 }); X.later(6400, function () { shown = false; X.say(X.askFor()); }); },
          win: function () { fx.punch(st, 50, 96, 1.05); sound('toot'); fx.boom(st, 'smoke', 4, 102, { n: 10 }); fx.boom(st, 'confetti', 50, 84, { n: 40 }); X.say('Honk! ' + many(r.ans) + ', and a seat for each.'); }
        };
      }
    }
  };

  S.shell.add('puppyhotel', function (spec) {
    PLACE = { front: 1, garden: 1, lobby: 1 }[spec.place] ? spec.place : 'front';
    var by = function (k) { return function (G, slip) { var v = MODES[G.r.kind][k]; return typeof v === 'function' ? v(G, slip) : v; }; };
    return K.build('puppyhotel', spec, {
      picks: ['🦴', '🥎', '🧸', '🎀', '🧦', '🦆'], pickKey: 'toys', pickLabel: 'A toy for the pups', lines: ['Pick a toy for the pups!', 'Ring the bell 3 times!'], intro: 'Pick a toy. Then ring the bell!',
      host: '🐶', hostLabel: 'The bellhop', emoji: '🐶', done: 'The hotel is full of happy pups!', last: 'Last one. You can do it!', askSize: 4.6, cheerAt: [50, 52], height: function (G) { return G.r.kind === 'doors' ? 112 : 123; },
      like: function (r) { return r.kind + r.way; },
      read: function (o, name) {
        var bad = function (t) { K.fail('puppyhotel', name + ' ' + t); }, int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, r = { kind: o.kind, by: o.by || '🚗' }; if (!MODES[o.kind]) bad('needs `kind`: doors, walk or limo');
        if (o.kind === 'limo') { if (!{ came: 1, left: 1, first: 1 }[o.story]) bad('needs `story`: came, left or first'); if (!int(o.lobby, 2, 19) || !int(o.other, 1, 18) || o.lobby <= o.other || o.lobby + o.other > 28 || o.story === 'first' && o.lobby + o.other > 20) bad('needs `lobby` over `other`, together up to 28 (first: up to 20)'); r.story = o.story; r.lobby = o.lobby; r.other = o.other; r.way = o.story === 'first' ? 'bring' : 'cover'; r.ans = r.way === 'bring' ? o.lobby + o.other : o.lobby - o.other; r.trap = r.way === 'bring' ? o.lobby - o.other : o.lobby + o.other; }
        else { var cap = o.kind === 'doors' ? 10 : 20, both = o.kind === 'doors' ? 10 : o.way === 'out' ? 30 : 20; if (o.way !== 'in' && o.way !== 'out') bad('needs `way`: in or out'); if (!int(o.a, 1, cap) || !int(o.b, 1, cap) || o.a === o.b || o.a + o.b > both || (o.way === 'out' && o.b > o.a)) bad('needs `a` and `b`, different, together up to ' + both); r.a = o.a; r.b = o.b; r.way = o.way; r.ans = o.way === 'in' ? o.a + o.b : o.a - o.b; r.trap = o.way === 'in' ? Math.abs(o.a - o.b) : o.a + o.b; }
        if (o.trap !== r.trap) bad('needs `trap`: what the other math gives, ' + r.trap); return r;
      },
      data: function () { return { door: '', n: 0 }; }, say: by('say'), ask: by('ask'), action: by('action'), how: by('how'), lesson: by('lesson'), steps: by('steps'),
      win: function (G) { var r = G.r; return r.kind !== 'limo' ? r.a + (r.way === 'in' ? ' + ' : ' − ') + r.b + ' = ' + r.ans + '. Woof!' : r.lobby + (r.way === 'bring' ? ' + ' : ' − ') + r.other + ' = ' + r.ans + '. Woof!'; },
      why: function (G) { var r = G.r; return r.kind === 'limo' ? r.story === 'came' ? 'Some pups were here before the limo came. They did not ride!' : r.story === 'left' ? 'Some pups are still here. They did not ride away!' : 'The ones who went home came in the limo too!' : r.way === 'in' ? 'See the arrow? They come to the hotel. They count too!' : 'See the arrow? They go home. They are not here now!'; },
      tell: function (G, d) { var r = G.r; return d.n === r.trap || d.n === r.ans ? null : d.door !== r.way ? 'Look at the arrows in the pictures. What happens?' : d.n > r.ans ? 'Good thinking! That is a bit too many.' : 'Good thinking! A few pups are missing.'; },
      check: function (r, d) { return !!d.door && d.n === r.ans; }, trap: function (r, d) { return !!d.door && d.n === r.trap; }, ready: function (r, d) { return !!d.door && d.n > 0; },
      scene: function (X) {
        var st = X.stage, V = K.view(X, 0, 24, 100, 86, 3, true), h, draw, win, bell = '<svg viewBox="-12 -12 24 24" style="width:100%;height:100%;overflow:visible;pointer-events:none">' + D.oval(0, 9.4, 11, 2.2, '#8a4b2c') + D.path('M-9 8q0 -13 9 -13t9 13z', '#ffd23f', 'stroke="#b8860b" stroke-width=".7"') + D.path('M-5.600 3q.6 -5 4 -6.400', 'none', 'stroke="#ffffff" stroke-width="1.500"') + D.rect(-1.4, -8, 2.8, 3.4, '#b8860b', 1) + D.circ(0, -8.6, 2, '#ffd23f', 'stroke="#b8860b" stroke-width=".6"') + '</svg>', rung = 0;
        X.play({ html: bell, w: 34, h: 34, x: 50, y: 86, label: 'The bell', onTap: function (n, sp) { rung = n; sound('ding'); sp.shake(); fx.boom(st, 'ring', 50, 80, { colors: ['#ffd23f'], size: 1.4 }); } });
        h = MODES[X.r.kind].scene(X); draw = h.draw; win = h.win;
        h.draw = function () { if (X.started()) V.set(draw()); else { var s = '', i; for (i = 0; i < rung * 3; i++) s += pup([14, 86, 26, 74, 8, 92, 36, 64, 20][i], [66, 66, 60, 60, 80, 80, 54, 54, 82][i], 1.2, i, 'wow', false, 'class="k-pop"'); V.set((X.step() ? s : '') + boss(50, X.step() ? 66 : 84, X.step() ? 1.2 : 1.9, 'happy')); } if (h.fit) h.fit(); };
        h.win = function () { ['back', 'less', 'more'].forEach(function (id) { if (st.sprites[id]) st.sprites[id].hide(); }); win(); if (X.index === X.total - 1) X.sk.after(900, function () { fx.finale(X, ['#d8304a', '#ffd23f', '#ff8fb0', '#ffffff']); }); };
        return h;
      }
    });
  });
})();
