/* Sidekick game shell: butterflytwins. Butterfly Twins. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Boing is a caterpillar with a spring in his back. He works for the butterflies: ground crew, berry bus and dance partner.
     kind: 'near', a: 6, b: 7, trap: 14     drop a double stamp on the wings (6 and 6 at once), tap on the 1 dot that has no twin, then put Boing on the
                                            last flower that will wake up. One dot wakes one flower. a and b are the same or 1 apart.    trap: any other number
     kind: 'tip', a: 9, b: 6, trap: 14      9 berries and 6 berries. Press a wing down and a berry rolls over until one wing holds ten. Then pull Boing
                                            so long that every berry gets a seat. From teach 0 on, leaves cover the berries.             trap: any other number
     kind: 'ball', n: 16                    16 guests dance in twos. Open a lantern: a ten is always five pairs, the ones land on the floor. Pair them up.
                                            One left alone? Send in Boing. (trap: the child looks at the tens digit, so the two digits must not match, odd or even)
   Round keys: kind, a, b, trap, n; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), hats (six emoji), time ('morning' | 'gold' | 'night'), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, PI = Math.PI, TIME = 'morning';
  var WINGS = ['#ff8fb1', '#7db4ff', '#ffb04f', '#b79bff', '#4fc7a2'], INK = '#3b2450';
  var SKY = { morning: ['#8fd3f4', '#d3f1ee', '#fff3c9', '#a9dc8f', '#7cc46a', '#5aa64f'], gold: ['#ff9a76', '#ffc48a', '#ffe9b8', '#d7b45c', '#a9a04a', '#7d8a3c'], night: ['#1c1746', '#3a2c78', '#8a5aa8', '#2c3f78', '#23305f', '#1a2550'] };

  // ------------------------------------------------------------------ Boing. His feelers are springs
  var coil = function (x, y, side, h) { var s = 'M' + x + ' ' + y, i; for (i = 0; i < 4; i++) s += 'q' + side * 2.6 + ' ' + -h * 0.09 + ' 0 ' + -h * 0.18 + 't' + side * 0.5 + ' ' + -h * 0.07; return D.path(s, 'none', 'stroke="#5d8f2c" stroke-width=".8"') + D.circ(x + side * 2.2, y - h * 1.04, 1.5, '#ffd23f') + D.circ(x + side * 2.2 - 0.4, y - h * 1.04 - 0.4, 0.45, '#ffffff'); };
  var head = function (x, y, s, mood, hat, more) {
    var g = P.grad(['#d6f08a', '#a6da56', '#74b23a'], 'ball'), eye = function (q) { return mood === 'yay' ? D.path('M' + (q - 1.3) + ' -.4q1.3 -2 2.6 0', 'none', 'stroke="#2f2440" stroke-width=".8"') : D.oval(q, -0.8, 1.5, mood === 'oh' ? 2.1 : 1.8, '#ffffff') + D.circ(q + 0.2, -0.5, mood === 'oh' ? 0.8 : 1.1, '#2f2440') + D.circ(q + 0.55, -0.95, 0.35, '#ffffff'); };
    return '<g ' + (more || '') + '>' + P.at(x, y, s, g.def + coil(-2, -4, -1, 5.5) + coil(2, -4, 1, 5.5) + D.circ(0, 0, 5.4, g.url, 'stroke="#5d8f2c" stroke-width=".35"') + eye(-2.1) + eye(2.1) + D.oval(-3.7, 1.7, 1, 0.65, '#ff9db0', 'opacity=".8"') + D.oval(3.7, 1.7, 1, 0.65, '#ff9db0', 'opacity=".8"') + (mood === 'yay' ? D.path('M-1.9 1.5h3.8q-.3 2.600 -1.900 2.600t-1.900 -2.600z', '#7a2f45') : mood === 'oh' ? D.oval(0, 2.7, 0.9, 1.2, '#7a2f45') : D.path('M-1.500 1.900q1.500 1.500 3 0', 'none', 'stroke="#2f2440" stroke-width=".7"')) + (hat ? D.pic(hat, 0, -6.6, 6.6) : '')) + '</g>';
  };
  // the same head for the ask card and the front page, with a little bow tie
  var face = function (m) { return P.at(50, 56, 6.6, head(0, 0, 1, m === 'idle' ? '' : m)) + D.path('M50 93l-13 -7v14zM50 93l13 -7v14z', '#ff5d73') + D.circ(50, 93, 3.4, '#d9304a'); };
  // the long Boing: n soft rings on a spring. A ten is green with a line in the middle, then he goes gold
  var X0 = 15.6, PITCH = 4.2, seat = function (i, y, k) { return [X0 + i * PITCH * (k || 1), y]; };
  var long = function (y, n, o) {
    var s = '', i, k = o.k || 1, g = P.ball ? '' : '', a = P.grad(['#cdec82', '#93cb45', '#6aa534']), b = P.grad(['#ffe48a', '#ffc13a', '#e0941c']); s += a.def + b.def + D.oval(X0 + (n - 1) * PITCH * k / 2 - 2, y + 5.6, n * PITCH * k / 2 + 7, 1.2, 'rgba(40,20,60,.2)');
    for (i = n - 1; i >= 0; i--) { var q = seat(i, y, k), dy = o.wave ? Math.sin(o.wave + i * 0.7) * 1.1 : 0; s += D.line(q[0], q[1] + 3.4 + dy, q[0] + (i % 2 ? 0.6 : -0.6), y + 5.4, '#ff8a5c', 1.1) + D.oval(q[0], q[1] + dy, 2.7, 4, i < 10 ? a.url : b.url, 'stroke="' + (i < 10 ? '#5d8f2c' : '#b9730f') + '" stroke-width=".3"') + D.oval(q[0] - 0.5, q[1] - 1.8 + dy, 0.8, 1.1, '#ffffff', 'opacity=".45"'); if (i === 5) s += D.line(q[0] - PITCH * k / 2, y - 3.4 + dy, q[0] - PITCH * k / 2, y + 3.4 + dy, '#4c7a22', 0.7); if (i === 10) s += D.line(q[0] - PITCH * k / 2, y - 4.6 + dy, q[0] - PITCH * k / 2, y + 4.4 + dy, INK, 0.8); }
    return s + head(8.6, y - 1.4, 1, o.mood, o.hat);
  };

  // ------------------------------------------------------------------ the butterflies
  var UP = 'M2 -4C7 -21 26 -25 40 -21C48 -18 46 -3 37 1C25 5 8 3 2 0Z', LOW = 'M2 -1C10 1 29 0 36.500 5C42 12 34 23 23 22.500C12 22 5 13 2 4Z';
  // ten places on a wing: five on top, five below, counted from the body, so every place has a twin on the other side
  var spot = function (i) { return i < 5 ? [8.4 + i * 7, -10 - Math.sin((i + 0.6) / 4.6 * PI) * 1.4] : [7.8 + (i - 5) * 6.3, 9.8 + Math.sin((i - 4.6) / 5 * PI) * 1.6]; };
  var dot = function (x, y, r, c, more) { return D.circ(x, y, r, c, 'stroke="#ffffff" stroke-width=".6" ' + (more || '')) + D.circ(x - r * 0.3, y - r * 0.35, r * 0.25, '#ffffff', 'opacity=".7"'); };
  var berry = function (x, y, r, more) { return '<g ' + (more || '') + '>' + D.circ(x, y, r, '#4a5bd4', 'stroke="#2c3691" stroke-width=".4"') + D.circ(x - r * 0.32, y - r * 0.36, r * 0.3, '#aebcff', 'opacity=".9"') + D.path('M' + (x - r * 0.34) + ' ' + (y + r * 0.1) + 'l' + r * 0.34 + ' ' + r * 0.3 + ' ' + r * 0.34 + ' ' + -r * 0.3 + '', 'none', 'stroke="#2c3691" stroke-width=".4"') + '</g>'; };
  // o: c color, L and R what a side holds (0 to 10), hL and hR how many holes a side has, lone(side, i) true for a dot without a twin, tilt, flap, mood, berries, cover [text, text], gold
  var fly = function (x, y, s, o) {
    var c = o.c, u = P.grad([P.light(c, 0.45), c, P.dark(c, 0.08)]), l = P.grad([P.light(c, 0.15), P.dark(c, 0.12)]), e = P.dark(c, 0.38), out = u.def + l.def, fl = 1 - 0.42 * (o.flap || 0);
    var wing = function (side) {
      var n = side < 0 ? o.L : o.R, h = side < 0 ? o.hL : o.hR, w = D.path(LOW, l.url, 'stroke="' + e + '" stroke-width="1"') + D.path(UP, u.url, 'stroke="' + e + '" stroke-width="1"') + D.path('M6 -5C12 -17 26 -21 38 -18', 'none', 'stroke="#ffffff" stroke-width=".9" opacity=".5"') + [0, 1, 2].map(function (k) { return D.circ(43 - k * 1.8, -15 + k * 5.4, 0.9, '#fff7d6', 'opacity=".9"'); }).join(''), i, q;
      if (o.gold && n === 10) w += D.path(UP, 'none', 'stroke="#ffe066" stroke-width="1.6" class="k-glow"') + D.path(LOW, 'none', 'stroke="#ffe066" stroke-width="1.6" class="k-glow"');
      for (i = 0; i < (h || 0); i++) if (i >= n) { q = spot(i); w += D.circ(q[0], q[1], 2.7, 'rgba(255,255,255,.35)', 'stroke="' + e + '" stroke-width=".45" stroke-dasharray="1.300 1"' + (o.call ? ' class="k-glow"' : '')); }
      for (i = 0; i < n && !o.cover; i++) { if (o.gone && o.gone(side, i)) continue; q = spot(i); w += o.berries ? berry(q[0], q[1], 2.75) : o.lone && o.lone(side, i) ? dot(q[0], q[1], 2.8, '#ffc928', h != null && i >= h ? 'class="k-shake" style="animation-iteration-count:infinite"' : '') : dot(q[0], q[1], 2.8, P.dark(c, 0.55)); }
      if (o.cover) { q = P.grad(['#a5d86e', '#5d9f43']); w += q.def + D.path('M4 -3C10 -19 26 -22 40 -18C46 -10 44 10 32 17C20 21 8 14 4 -3Z', q.url, 'stroke="#3f7a30" stroke-width=".7"') + D.path('M5 -2Q22 -4 41 -10M14 -3.400l4 -9M24 -5l5 -8M16 -3l7 11M26 -5l7 8', 'none', 'stroke="#3f7a30" stroke-width=".5" opacity=".6"'); }
      return '<g transform="scale(' + (side * fl).toFixed(3) + ' 1)">' + w + '</g>' + (o.cover ? D.text(side * 24, 4.6, side < 0 ? o.cover[0] : o.cover[1], 14, '#ffffff', 'middle', '#2f5f24') : '');
    };
    out += wing(-1) + wing(1) + D.path('M-1.400 -17q-2 -5 -6 -5.600M1.400 -17q2 -5 6 -5.600', 'none', 'stroke="' + INK + '" stroke-width=".7"') + D.circ(-7.6, -22.4, 1, INK) + D.circ(7.6, -22.4, 1, INK) + D.oval(0, 2, 2.7, 14, '#5a3b7a') + D.path('M-2.400 -2h4.800M-2.600 3h5.200M-2.300 8h4.600', 'none', 'stroke="#8a63b0" stroke-width=".8"') + D.circ(0, -13.6, 5, '#6d4a90');
    out += o.mood === 'yay' ? D.path('M-3 -14q1.100 -1.900 2.200 0M.8 -14q1.100 -1.900 2.200 0M-1.800 -11.600q1.800 2.400 3.600 0z', 'none', 'stroke="#ffffff" stroke-width=".7"') : D.circ(-1.9, -14, 1.35, '#ffffff') + D.circ(1.9, -14, 1.35, '#ffffff') + D.circ(-1.6, -13.8, 0.75, INK) + D.circ(2.1, -13.8, 0.75, INK) + D.path('M-1.300 -11q1.300 1.100 2.600 0', 'none', 'stroke="#ffffff" stroke-width=".6"');
    return '<g transform="translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') rotate(' + (o.tilt || 0).toFixed(2) + ') scale(' + s.toFixed(3) + ')">' + out + '</g>';
  };
  // a small one: a guest at the ball, an old friend in the sky
  var mini = function (x, y, s, c, more) { var e = P.dark(c, 0.35); return '<g ' + (more || '') + '>' + P.at(x, y, s, [-1, 1].map(function (q) { return '<g transform="scale(' + q + ' 1)"><path d="M.5 -.6C1.500 -4 5 -4.600 5.600 -3 6 -1 4 .4 .5 .2Z" fill="' + c + '" stroke="' + e + '" stroke-width=".35"/><path d="M.5 0C3 0 4.800 1.200 4.200 2.800 3 4 1.200 3 .5 1Z" fill="' + P.light(c, 0.25) + '" stroke="' + e + '" stroke-width=".35"/><path d="M.3 -2.600q.6 -1.600 1.700 -1.900" fill="none" stroke="' + INK + '" stroke-width=".3"/></g>'; }).join('') + D.oval(0, 0.4, 0.75, 2.6, INK) + D.circ(0, -2, 1.25, '#6d4a90') + D.circ(-0.45, -2.1, 0.32, '#ffffff') + D.circ(0.45, -2.1, 0.32, '#ffffff')) + '</g>'; };
  // a numbered flower. asleep: a bud. awake: wide open. c: petals
  var bloom = function (x, y, n, on, c, k) {
    var s = D.line(x, y + 2, x, y + 6.4, '#4b8f3c', 0.9) + D.path('M' + x + ' ' + (y + 5.6) + 'q2.600 -2.800 3.800 -.8 -1.400 1.700 -3.800 .8z', '#6dbb52'), i, z = k == null ? 1 : k;
    if (on) { for (i = 0; i < 8; i++) s += '<ellipse cx="' + x + '" cy="' + (y - 3.4 * z).toFixed(2) + '" rx="1.700" ry="2.500" fill="' + (i % 2 ? c : P.light(c, 0.3)) + '" transform="rotate(' + i * 45 + ' ' + x + ' ' + y + ')"/>'; return s + D.circ(x, y, 2.9, '#fffbe6') + K.txt(x, y + 1.35, n, 3.7, INK); }
    return s + D.path('M' + (x - 3.7) + ' ' + (y + 0.6) + 'C' + (x - 4.3) + ' ' + (y - 3) + ' ' + (x - 2.6) + ' ' + (y - 4.4) + ' ' + (x - 1.7) + ' ' + (y - 4.7) + 'Q' + (x - 0.9) + ' ' + (y - 3.6) + ' ' + x + ' ' + (y - 5.3) + 'Q' + (x + 0.9) + ' ' + (y - 3.6) + ' ' + (x + 1.7) + ' ' + (y - 4.7) + 'C' + (x + 2.6) + ' ' + (y - 4.4) + ' ' + (x + 4.3) + ' ' + (y - 3) + ' ' + (x + 3.7) + ' ' + (y + 0.6) + 'Q' + x + ' ' + (y + 5) + ' ' + (x - 3.7) + ' ' + (y + 0.6) + 'Z', c || '#e6f3c4', 'stroke="#7fae56" stroke-width=".5"') + K.txt(x, y + 1.5, n, 4.1, '#36561f');
  };

  // the wings Boing dreams of. flap 0 to 1 folds them
  var dream = function (x, y, s, flap) { var w = P.grad(['#ffc2d4', '#ff8fb1', '#e76a92']), w2 = P.grad(['#ffd9a0', '#ffab5c']); return w.def + w2.def + [-1, 1].map(function (q) { return '<g transform="translate(' + x + ' ' + y.toFixed(2) + ') scale(' + (q * s * (1 - flap * 0.5)).toFixed(3) + ' ' + s + ')">' + D.path(LOW, w2.url, 'stroke="#c9642f" stroke-width="1"') + D.path(UP, w.url, 'stroke="#b8436c" stroke-width="1"') + D.path('M6 -5C12 -17 26 -21 38 -18', 'none', 'stroke="#ffffff" stroke-width=".9" opacity=".6"') + [2, 3, 4, 7, 8, 9].map(function (k) { var z = spot(k); return dot(z[0], z[1], 2.6, k < 5 ? '#8c2f55' : '#c9642f'); }).join('') + '</g>'; }).join(''); };

  // ------------------------------------------------------------------ the garden, at three times of the day
  K.look('butterflytwins', { world: 'sky|none|0||wood|2', host: '🐛', fx: 'whoosh', face: face, art: function (p) {
    var c = SKY[TIME] || SKY.morning, T = p.T, y = p.top + 44, g = P.grad(c.slice(0, 3)), h1 = P.grad([P.light(c[3], 0.2), c[3]]), h2 = P.grad([c[4], c[5]]), s = g.def + h1.def + h2.def + '<rect width="100" height="' + T + '" fill="' + g.url + '"/>', i, night = TIME === 'night';
    if (night) { for (i = 0; i < 46; i++) s += D.circ(p.rnd() * 100, p.rnd() * (y - 6), 0.15 + p.rnd() * 0.4, '#ffffff', 'opacity="' + (0.4 + p.rnd() * 0.6).toFixed(2) + '"'); s += P.glow(50, p.top + 38, 26, '#fff3cf', 0.35) + P.moon(50, p.top + 38, 10.5); } else s += P.sun(TIME === 'gold' ? 50 : 82, TIME === 'gold' ? y - 12 : p.top - 8, TIME === 'gold' ? 9 : 5, TIME === 'gold' ? '#ffe08a' : '#ffd23f') + P.cloud(20, p.top - 7, 1, '#ffffff', 'opacity=".9"') + P.cloud(56, p.top + 2, 0.7, '#ffffff', 'opacity=".75"');
    s += D.path('M0 ' + (y - 6) + 'Q22 ' + (y - 20) + ' 48 ' + (y - 8) + 'T100 ' + (y - 13) + 'V' + T + 'H0Z', h1.url) + D.path('M0 ' + (y + 4) + 'Q30 ' + (y - 7) + ' 58 ' + (y + 2) + 'T100 ' + (y - 3) + 'V' + T + 'H0Z', h2.url);
    if (night) { s += P.water(0, y + 14, 100, T, '#33509a') + D.oval(50, y + 16.5, 10, 0.8, '#fff3cf', 'opacity=".6"') + D.oval(50, y + 19, 6, 0.6, '#fff3cf', 'opacity=".45"'); for (i = 0; i < 9; i++) { var lx = i * 12.5, ly = p.top - 4 + Math.abs(Math.sin(lx / 100 * PI * 2)) * 4; s += (i ? D.path('M' + (lx - 12.5) + ' ' + (p.top - 4 + Math.abs(Math.sin((lx - 12.5) / 100 * PI * 2)) * 4) + 'Q' + (lx - 6) + ' ' + (ly + 4) + ' ' + lx + ' ' + ly, 'none', 'stroke="#120e33" stroke-width=".4"') : '') + D.circ(lx, ly + 0.8, 2.6, ['#ffd76a', '#ff9fb8', '#9fe3ff'][i % 3], 'opacity=".25"') + D.circ(lx, ly + 0.8, 1, ['#ffe9a8', '#ffc4d4', '#d3f3ff'][i % 3]); } }
    [[3, 1.5], [97, 1.35]].forEach(function (q, k) { s += TIME === 'gold' ? P.tree(q[0], y + 8 + k * 3, q[1] * 1.15, '#c98a3a') : P.tree(q[0], y + 8 + k * 3, q[1] * 1.1, night ? '#2f6b70' : '#6fc05a'); });
    if (TIME === 'gold') for (i = 0; i < 4; i++) s += P.bush([14, 26, 76, 88][i], y + 13 + (i % 2) * 2, 1, '#8aa33e') + berry([12, 25, 74, 89][i], y + 10 + (i % 2) * 2, 0.9) + berry([15.500, 28, 78, 86][i], y + 11.500 + (i % 2) * 2, 0.9);
    s += P.grass(0, y + 9, 100, P.dark(c[5], 0.05), 40) + P.grass(0, T - 1, 100, P.dark(c[5], 0.18), 44); if (!night) for (i = 0; i < 6; i++) s += P.flower([5, 13, 22, 80, 88, 96][i], T - 1.5 + (i % 2), 0.8, WINGS[i % 5]);
    // the front page: Boing with the wings he dreams of
    if (p.H < 100) s += dream(50, 40, 1.06, 0);
    return s;
  } });

  // ------------------------------------------------------------------ small helpers
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, lim = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, ease = function (k) { k = lim(k, 0, 1); return k * k * (3 - 2 * k); };
  // a clock for one picture: calls step(ms) until `ms` is over, then done()
  var play = function (X, ms, step, done) { var me = { on: true }; if (fx.calm) { step(ms); if (done) done(); return me; } var t0 = null, tick = function (t) { if (!me.on || !X.stage.el.isConnected) return; if (t0 == null) t0 = t; var k = Math.min(ms, t - t0); step(k); if (k < ms) window.requestAnimationFrame(tick); else if (done) done(); }; window.requestAnimationFrame(tick); return me; };
  var arc = function (a, b, k, h) { k = lim(k, 0, 1); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - Math.sin(k * PI) * h]; };
  var tag = function (x, y, t, w, ok) { return D.path('M' + x + ' ' + (y - 8) + 'v3', 'none', 'stroke="#a07a4a" stroke-width=".6"') + D.rect(x - w / 2, y - 5.4, w, 10.8, ok ? '#e4f8c8' : '#fffaf0', 2.4, 'stroke="' + (ok ? '#6aa534' : '#d9b36c') + '" stroke-width=".8"') + K.txt(x, y + 3, t, 8.4, INK); };
  var words = function (a, b, y) { return D.text(50, y || 46, a, 11, INK) + (b ? D.text(50, (y || 46) + 11, b, 6, '#a3376a') : ''); };
  var both = function (X) { return X.teach >= 1 || X.help || X.won(); };

  var MODES = {
    // ---------------------------------------------------------------- 6 + 7: the double, and the one dot without a twin
    near: {
      read: function (o, nm) { if (!int(o.a, 2, 9) || !int(o.b, 2, 9) || Math.abs(o.a - o.b) > 1 || !int(o.trap, 1, 20) || o.trap === o.a + o.b) fail('butterflytwins', nm + ': near needs `a` and `b` (2 to 9, the same or 1 apart) and a `trap` up to 20'); return { a: o.a, b: o.b, sum: o.a + o.b, m: Math.min(o.a, o.b), trap: o.trap }; },
      data: function () { return { l: 0, r: 0, f: 0 }; },
      say: function () { return 'Stamp a double on the wings. Then put Boing on the last flower that wakes up!'; },
      ask: function (G) { return G.r.a + ' + ' + G.r.b + ' dots! Each dot wakes one flower. Which wakes up last?'; },
      action: 'Wake up!',
      how: function (G) { var r = G.r; return ['Drag a double onto her wings: ' + r.m + ' and ' + r.m + '.'].concat(r.a === r.b ? [] : [{ at: 1, say: 'One wing wants 1 more. Tap the empty hole.' }], [{ at: r.a === r.b ? 1 : 2, say: 'One dot wakes one flower. Put Boing on the last one.' }]); },
      lesson: function (G) { var r = G.r, m = r.m; return r.a === r.b ? [m + ' and ' + m + ' are twins. That is a double.', { at: 1, say: 'Double ' + m + ' is ' + 2 * m + '. No extra dot this time.' }] : [m + ' and ' + m + ' is a double. That makes ' + 2 * m + '.', { at: 1, say: (m + 1) + ' is just 1 more than ' + m + '. Tap on 1 dot.' }, { at: 2, say: 'So it is ' + 2 * m + ' and 1 more: ' + r.sum + '.' }]; },
      win: function (G) { var r = G.r; return r.a === r.b ? 'Twins! Double ' + r.a + ' is ' + r.sum + '.' : r.a + ' + ' + r.b + ' is ' + r.m + ' + ' + r.m + ' and 1 more: ' + r.sum + '!'; },
      why: function (G) { var r = G.r, m = r.m; return r.a === r.b ? 'Both wings are the same. Double ' + m + ' is ' + 2 * m + '.' : r.trap === 2 * m ? 'Double ' + m + ' is ' + 2 * m + '. One dot more is still there!' : 'Double ' + m + ' is ' + 2 * m + '. Only 1 dot is extra.'; },
      steps: function (G, slip) { var r = G.r, out = [{ drag: 's' + r.m, to: 'wings' }]; if (r.a > r.m) out.push({ tap: 'left' }); if (r.b > r.m) out.push({ tap: 'right' }); out.push({ tap: 'f' + (slip ? r.trap : r.sum) }); return out; },
      check: function (r, d) { return d.l === r.a && d.r === r.b && d.f === r.sum; }, trap: function (r, d) { return d.l === r.a && d.r === r.b && d.f === r.trap; }, ready: function (r, d) { return d.l === r.a && d.r === r.b && d.f > 0; },
      scene: function (X, V) {
        var r = X.r, st = X.stage, d = X.d, cy = 48, C = WINGS[X.index % 5], go = null, slam = null, flap = 0, at = function (n) { return [6.8 + ((n - 1) % 10) * 9.6, 80 + Math.floor((n - 1) / 10) * 12.6]; }, fixed = function () { return d.l === r.a && d.r === r.b; }, anim = null;
        var stop = function () { if (anim) anim.on = false; anim = null; go = null; slam = null; flap = 0; }, show = function () { V.set(draw()); };
        // where dot number i lives before it falls: twins first, the lone one last
        var home = function (i) { var pairs = Math.min(d.l, d.r); if (i < pairs * 2) return [i % 2 ? 1 : -1, Math.floor(i / 2)]; return [d.l > d.r ? -1 : 1, pairs + i - pairs * 2]; };
        var stamp = function (v) { stop(); d.l = v; d.r = v; d.moved = true; sound('chop'); slam = 0; fx.shake(st, 1); fx.boom(st, 'ring', 50, cy, { colors: [C], size: 2.4 }); fx.boom(st, 'dust', 50, cy + 14, { n: 16, size: 1.4, colors: [P.light(C, 0.4), '#ffffff'] }); if (both(X)) X.sk.after(480, function () { if (!X.won() && d.l === v) fx.note(st, 50, cy + 15, v + ' + ' + v + ' = ' + 2 * v, '#ffe066'); }); anim = play(X, 620, function (t) { slam = t / 620; show(); }, function () { slam = null; if (fixed()) wake(); show(); }); };
        var wake = function () { sound('ding'); X.say(r.a + ' + ' + r.b + ' flowers wake up. Put Boing on the last one!'); flap = 0.01; anim = play(X, 760, function (t) { var k = t / 760; flap = Math.abs(Math.sin(k * PI * 3)) * (1 - k) + (folds() ? 1.55 * ease(k * 2 - 1) : 0); show(); }, function () { flap = 0; show(); }); },
          folds = function () { return X.teach < 1 && !X.help && !X.won() && !go && fixed(); };
        // the hole that still waits, or the dot that sticks out: one touch fills it or pops it off
        var mend = function (side) { return function () { var f = side < 0 ? 'l' : 'r', want = side < 0 ? r.a : r.b; if (!d.l && !d.r) { sound('no'); X.say('First drop a double stamp on her wings!'); return; } if (d[f] === want) { sound('tick'); return; } stop(); var up = d[f] < want, q = spot(up ? d[f] : d[f] - 1); d[f] += up ? 1 : -1; d.moved = true; sound(up ? 'pop' : 'tick'); fx.boom(st, up ? 'star' : 'smoke', 50 + side * q[0], cy + q[1], { n: 8, size: 0.7 }); if (both(X)) fx.note(st, 50 + side * q[0], cy + q[1] - 6, up ? '+1' : '−1', '#ffe066'); if (fixed()) wake(); }; };
        var hL = K.hot(X, 'left', 27, cy, 9.6, 9.6, 'The next dot on the left wing', mend(-1), 12), hR = K.hot(X, 'right', 73, cy, 9.6, 9.6, 'The next dot on the right wing', mend(1), 12);
        // three heavy stamps. Each one prints both wings at once
        var zone = st.zone({ id: 'wings', x: 4, y: 26, w: 92, h: 46, look: 'ghost', layout: 'free', label: 'Her wings', showLabel: false, onDrop: function (sp) { sp.home(); if (X.won() || !X.started()) return; X.wave += 1; X.say(X.askFor()); stamp(sp.value); X.draw(); } }), slid = false, dn = null, lo = lim(r.m - 1, 1, 8);
        [lo, lo + 1, lo + 2].forEach(function (v, i) {
          var g = P.grad(['#e9bd86', '#c48a4e']), tip = both(X) ? D.rect(1, -10.4, 13.4, 7, '#ffe066', 1.8, 'stroke="#b9730f" stroke-width=".4"') + K.txt(7.7, -5.2, '= ' + 2 * v, 5.2, INK) : '';
          var sp = X.g(st.sprite({ id: 's' + v, html: '<svg viewBox="-14 -9 28 18" style="width:100%;height:100%;overflow:visible">' + g.def + D.rect(-13, -4.6, 26, 12.6, '#8a5a2c', 2.4) + D.rect(-13, -5.6, 26, 12, g.url, 2.4, 'stroke="#8a5a2c" stroke-width=".5"') + D.rect(-5, -8.8, 5, 4, '#a86f38', 1.4) + D.rect(-11, -3.7, 22, 8.2, '#fffaf0', 1.6) + K.txt(0, 2.8, v + ' + ' + v, 6.4, INK) + tip + '</svg>', w: 28, h: 18, x: 18 + i * 32, y: 111, z: 14, drag: true, value: v, kind: 'stamp', label: 'Double stamp ' + v + ' and ' + v, tap: function () { if (st.picked) st._pick(null); if (slid || X.won() || !X.started()) return; X.wave += 1; X.say(X.askFor()); stamp(v); X.draw(); } }));
          sp.el.addEventListener('pointerdown', function (e) { dn = [e.clientX, e.clientY]; slid = false; }); sp.el.addEventListener('pointermove', function (e) { if (dn && Math.abs(e.clientX - dn[0]) + Math.abs(e.clientY - dn[1]) > 7) slid = true; });
        });
        // the flowers: Boing sits on the one that will wake up last
        var sit = function (n) { stop(); if (d.f !== n) sound('pop'); d.f = n; d.moved = true; }, i;
        for (i = 1; i <= 20; i++) (function (n) { var q = at(n); K.hot(X, 'f' + n, q[0], q[1], 9.6, 12, 'Flower ' + n, function () { if (!fixed()) { sound('no'); X.say(d.l || d.r ? 'Look at the tags. Her wings are not done yet!' : 'First her wings! Drop a double stamp on them.'); return; } sit(n); fx.boom(st, 'dust', q[0], q[1] + 3, { n: 6 }); }, 9); })(i);
        K.touch(st, { x: 2, y: 73.6, w: 96, h: 25.4, z: 11, on: function () { return X.started() && !X.won() && fixed(); }, value: function () { return d.f; }, want: function (px, py) { return lim(Math.round((px - 6.8) / 9.6), 0, 9) + 1 + (py > 86.3 ? 10 : 0); }, set: function (v) { X.wave += 1; X.say(X.askFor()); sit(v); X.draw(); st.changed(); } });
        var END = r.sum * 75 + 640, FLY = 720;
        var run = function (then) { stop(); go = { t: 0 }; var last = -1; anim = play(X, END + FLY, function (t) { go.t = t; var n = Math.floor((t - 420) / 75); if (n > last && n < r.sum) { last = n; sound('tick'); } show(); }, then); };
        var draw = function () {
          var s = '', i, t = go ? go.t : 0, awake = go ? lim(Math.floor((t - 420) / 75) + 1, 0, r.sum) : 0, m2 = r.m * 2, land = go ? ease((t - END) / FLY) : 0, won = X.won(), f = d.f ? at(d.f) : null, q;
          // the flower bed
          s += D.path('M-2 74Q50 70 102 74V101Q50 103 -2 101Z', '#7a5230') + D.path('M-2 74Q50 70 102 74V76.500Q50 72.500 -2 76.500Z', '#96683f'); for (i = 1; i <= 20; i++) { q = at(i); s += bloom(q[0], q[1] - 0.6, i, i <= awake, i <= awake ? (i <= m2 ? '#ff8fb1' : '#ffc928') : i > 10 ? '#dcebf7' : null); }
          if (f) { var late = go && land >= 1 && d.f !== r.sum, hop = go && land >= 1 ? Math.abs(Math.sin(t / 90)) * 0 : 0; s += D.circ(f[0], f[1] - 0.4, 5, 'none', 'stroke="#ffe066" stroke-width="1"') + '<g class="k-bob">' + head(f[0], f[1] - 7.4 - hop, 0.66, go && land >= 1 ? (late ? 'oh' : 'yay') : '', X.pick()) + '</g>'; }
          // she stands in the sky, prints her dots on the flowers one by one, and flies to the last one
          var to = at(r.sum), px = 50 + (to[0] - 50) * land, py = cy + (to[1] - (d.f === r.sum ? 17.5 : 9) - cy) * land - Math.sin(land * PI) * 9, sc = 1 - 0.83 * land;
          if (go && land > 0.5) s += won ? words(r.a + ' + ' + r.b + ' = ' + r.sum, r.a === r.b ? 'double ' + r.a : r.m + ' + ' + r.m + ' + 1', 42) : words(r.a === r.b ? 'double ' + r.a : r.m + ' + ' + r.m + ' + 1', '', 42);
          if (won && go && land > 0.5) for (i = 0; i <= X.index; i++) s += mini(14 + i * 18, 62 + (i % 2) * 4, 1.25, WINGS[i % 5], 'class="k-bob" style="animation-delay:-' + i * 0.4 + 's"');
          s += fly(px, py, sc, { c: C, L: d.l, R: d.r, hL: go ? 0 : r.a, hR: go ? 0 : r.b, call: (X.teach >= 1 || X.help) && (d.l || d.r), lone: function (side, k) { return k >= Math.min(d.l, d.r) || k >= (side < 0 ? r.a : r.b); }, gone: go ? function (side, k) { var pairs = Math.min(d.l, d.r), n = k < pairs ? k * 2 + (side > 0 ? 1 : 0) : pairs * 2 + k - pairs; return t > n * 75; } : null, flap: go ? (land > 0 && land < 1 ? Math.abs(Math.sin(t / 60))   : 0.12 * Math.abs(Math.sin(t / 130))) : flap || (folds() ? 1.55 : 0), mood: won || flap ? 'yay' : '' });
          if (go) for (i = 0; i < r.sum; i++) { var k = (t - i * 75) / 420; if (k <= 0 || k >= 1) continue; var hm = home(i), z = spot(hm[1]), b = arc([50 + hm[0] * z[0], cy + z[1]], at(i + 1), k, 7); s += dot(b[0], b[1], 2.4, i < m2 ? P.dark(C, 0.55) : '#ffc928'); }
          else { s += tag(8.4, cy + 19, r.a, 13, d.l === r.a) + tag(91.6, cy + 19, r.b, 13, d.r === r.b); if (slam != null && slam < 0.55) { k = slam / 0.55; z = 1 + Math.max(0, 0.9 - k * 3); s += '<g opacity="' + (k < 0.7 ? 0.96 : (1 - k) / 0.3).toFixed(2) + '" transform="translate(50 ' + (cy - 26 * Math.max(0, k - 0.55)).toFixed(1) + ') scale(' + z.toFixed(2) + ')">' + D.rect(-34, -13, 68, 26, '#c48a4e', 5, 'stroke="#8a5a2c" stroke-width="1"') + D.rect(-30, -10, 60, 20, '#fffaf0', 4) + K.txt(0, 5, d.l + ' + ' + d.r, 15, INK) + '</g>'; } }
          return s;
        };
        return {
          draw: function () {
            [[hL, -1, d.l, r.a], [hR, 1, d.r, r.b]].forEach(function (h) { var busy = !d.l && !d.r, q = spot(h[2] < h[3] ? h[2] : Math.max(0, h[2] - 1)); if (X.step() < 2 || busy || h[2] === h[3]) h[0].hide(); else { h[0].show(); h[0].moveTo(50 + h[1] * q[0], cy + q[1], { jump: true }); } });
            show(); },
          point: function () { if (go || !(X.teach >= 2 || X.help || (X.teach >= 1 && !d.f))) return null; if (!d.l && !d.r) return [18 + (r.m - lo) * 32 + 4, 116]; if (!fixed()) { var s = d.l !== r.a ? -1 : 1, v = s < 0 ? d.l : d.r, w = s < 0 ? r.a : r.b, q = spot(v < w ? v : v - 1); return [50 + s * q[0] + 2, cy + q[1] + 5]; } if (d.f === r.sum || X.teach < 2) return null; var z = at(r.sum); return [z[0] + 2, z[1] + 5]; },
          miss: function () { var by = d.f - r.sum; run(function () { sound('toot'); }); X.say(by > 0 ? 'Flower ' + d.f + ' is still asleep! Zzz. Too far, Boing!' : (by === -1 ? 'One more flower' : -by + ' more flowers') + ' woke up after Boing!'); X.later(END + FLY + 2600, function () { stop(); X.say(X.askFor()); }); },
          win: function () { run(function () { var q = at(r.sum); fx.boom(st, 'petal', q[0], q[1] - 6, { n: 26, colors: ['#ff8fb1', '#ffc928', '#ffffff'] }); fx.punch(st, q[0], q[1], 1.06); sound('ding'); }); X.say(r.a === r.b ? 'Double ' + r.a + ' wakes ' + r.sum + ' flowers!' : r.m + ' + ' + r.m + ' and 1 more. ' + r.sum + ' flowers!'); }
        };
      }
    },

    // ---------------------------------------------------------------- 9 + 6: tip a wing until it holds ten, then every berry needs a seat
    tip: {
      read: function (o, nm) { if (!int(o.a, 0, 9) || !int(o.b, 0, 9) || !int(o.a + o.b, 3, 18) || !int(o.trap, 1, 19) || o.trap === o.a + o.b) fail('butterflytwins', nm + ': tip needs `a` and `b` (0 to 9) and a `trap` up to 19'); return { a: o.a, b: o.b, sum: o.a + o.b, trap: o.trap }; },
      data: function (G) { return { l: G.r.a, r: G.r.b, n: 0 }; },
      say: function () { return 'Pull Boing until every berry has a seat! Press a wing to roll the berries.'; },
      ask: function (G) { return G.r.a + ' + ' + G.r.b + ' berries! Every berry needs one seat. How long is Boing?'; },
      action: 'All aboard!',
      how: function (G) { var r = G.r, q = lean(r); return ['Press the ' + (q.side < 0 ? 'left' : 'right') + ' wing. Berries roll over to it.', { at: q.n, say: 'Now one wing holds ten. That is easy to add!' }, { at: q.n + 1, say: 'Pull Boing long: one seat for each berry.' }]; },
      lesson: function (G) { var r = G.r, q = lean(r), big = Math.max(r.a, r.b), rest = r.sum - 10; return r.sum <= 10 ? ['Roll them all together.', { at: q.n, say: r.a + ' and ' + r.b + ' is ' + r.sum + '.' }] : [big + ' is close to ten. It wants ' + (10 - big) + ' more.', { at: q.n, say: 'Ten here and ' + rest + ' there. Still the same berries!' }, { at: q.n + 1, say: '10 and ' + rest + ' is ' + r.sum + '. So ' + r.sum + ' seats!' }]; },
      win: function (G) { var r = G.r; return r.sum > 10 ? r.a + ' + ' + r.b + ' is the same as 10 + ' + (r.sum - 10) + ': ' + r.sum + '!' : r.a + ' + ' + r.b + ' = ' + r.sum + '!'; },
      why: function (G) { var r = G.r; return r.sum > 10 ? 'Make a ten first. Then it is 10 and ' + (r.sum - 10) + '.' : 'Roll them all onto one wing. Then look again.'; },
      steps: function (G, slip) { var r = G.r, q = lean(r), v = slip ? r.trap : r.sum, out = []; if (q.n && !slip) out.push({ tap: q.side < 0 ? 'left' : 'right', times: q.n }); if (v >= 5) out.push({ tap: 'five', times: Math.floor(v / 5) }); if (v % 5) out.push({ tap: 'one', times: v % 5 }); return out; },
      check: function (r, d) { return d.n === r.sum; }, trap: function (r, d) { return d.n === r.trap; }, ready: function (r, d) { return d.n > 0; },
      scene: function (X, V) {
        var r = X.r, st = X.stage, d = X.d, cy = 49, by = 91, C = WINGS[(X.index + 2) % 5], roll = null, go = null, anim = null, wob = 0, cap = 19;
        var stop = function () { if (anim) anim.on = false; anim = null; roll = null; go = null; wob = 0; }, show = function () { V.set(draw()); }, hid = function () { return X.teach < 1 && !X.help && !X.won() && !go; };
        var press = function (side) { return function () { var a = side < 0 ? 'l' : 'r', b = side < 0 ? 'r' : 'l'; if (go) stop(); if (!d[b]) { sound('no'); X.say('That wing is empty. Nothing left to roll!'); return; } if (d[a] >= 10) { sound('no'); fx.boom(st, 'spark', 50 + side * 25, cy, { n: 10 }); X.say('Ten! This wing is full.'); return; }
          stop(); d[b] -= 1; d[a] += 1; d.rolled = true; sound('chop'); roll = { side: side, k: 0 }; anim = play(X, 520, function (t) { roll.k = t / 520; show(); }, function () { roll = null; if (d[a] === 10) { sound('ding'); fx.boom(st, 'ring', 50 + side * 24, cy, { colors: ['#ffe066'], size: 2 }); if (both(X)) fx.note(st, 50 + side * 24, cy - 4, 'ten!', '#ffe066'); } show(); }); }; };
        K.hot(X, 'left', 27, cy, 42, 40, 'Press the left wing down', press(-1)); K.hot(X, 'right', 73, cy, 42, 40, 'Press the right wing down', press(1));
        var pull = function (v) { v = lim(v, 0, cap); if (v === d.n) { sound('no'); return; } stop(); sound(v > d.n ? 'pop' : 'tick'); d.n = v; d.moved = true; anim = play(X, 380, function (t) { var k = t / 380; wob = Math.sin(k * PI * 4) * (1 - k) * 0.05; show(); }, function () { wob = 0; show(); }); };
        X.key('less', '− 1', 20, 26, false, 'One seat shorter', function () { pull(d.n - 1); }, 5.4, 109, 11); X.key('one', '+ 1', 50, 26, false, 'One seat longer', function () { pull(d.n + 1); }, 5.4, 109, 11); X.key('five', '+ 5', 80, 26, true, 'Five seats longer', function () { pull(d.n + 5); }, 5.4, 109, 11);
        K.touch(st, { x: 11, y: 80, w: 88, h: 20, z: 11, on: function () { return X.started() && !X.won(); }, value: function () { return d.n; }, want: function (px) { return lim(Math.round((px - X0) / PITCH + 0.2), 0, cap); }, set: function (v) { X.wave += 1; X.say(X.askFor()); pull(v); X.draw(); st.changed(); }, at: function () { return [Math.min(96.5, X0 + Math.max(0, d.n - 1) * PITCH + 4.6), by]; } });
        // Boing is ticklish
        var jokes = ['Hee hee! That tickles!', 'Boing!', 'In my dreams I am 100 rings long.', 'One day I will have wings!'], told = 0; K.hot(X, 'nose', 6, by - 2, 9.6, 11, 'Tickle Boing', function () { sound('toot'); fx.boom(st, 'star', 8, by - 6, { n: 8, size: 0.7 }); X.say(jokes[told % 4]); told += 1; });
        var LAG = 70, END = r.sum * LAG + 520;
        var run = function (then) { stop(); go = { t: 0 }; var last = -1; anim = play(X, END + 900, function (t) { go.t = t; var n = Math.floor((t - 420) / LAG); if (n > last && n < r.sum) { last = n; sound(n < d.n ? 'tick' : 'no'); } show(); }, then); };
        var draw = function () {
          var s = '', i, t = go ? go.t : 0, k, q, z, tilt = 0, after = go ? lim((t - END) / 900, 0, 1) : 0, n = d.n, won = X.won(), len = n, sq = 1 + wob;
          // too long: once everybody sits, he snaps back to the length the berries need
          if (go && n > r.sum && after > 0.25) { k = (after - 0.25) / 0.75; len = r.sum; sq = 1 + Math.cos(k * PI * 5) * (1 - k) * (n / r.sum - 1) * 0.55; }
          if (roll) { k = roll.k; tilt = roll.side * 12 * Math.sin(Math.min(1, k * 1.25) * PI) * (k < 0.8 ? 1 : 0.4) - roll.side * Math.sin(k * PI * 3) * 2 * k; }
          var gone = go ? function (side, i) { return t > (side < 0 ? i : d.l + i) * LAG; } : roll ? function (side, i) { return side === roll.side && i === (side < 0 ? d.l : d.r) - 1; } : null;
          // the road
          s += D.path('M-2 86Q50 82 102 86V103Q50 106 -2 103Z', '#e8c98f') + D.path('M-2 86Q50 82 102 86V88Q50 84 -2 88Z', '#f6e2b8');
          s += fly(50, cy, 1, { c: C, L: d.l, R: d.r, hL: 10, hR: 10, berries: true, gone: gone, tilt: tilt, gold: true, cover: hid() ? [d.l, d.r] : null, mood: won ? 'yay' : '', flap: go ? 0.1 * Math.abs(Math.sin(t / 110)) : 0 });
          if (roll) { z = spot(Math.max(0, (roll.side < 0 ? d.r : d.l))); q = spot((roll.side < 0 ? d.l : d.r) - 1); k = ease(roll.k); var a = [-roll.side * z[0], z[1]], b = [roll.side * q[0], q[1]], w = tilt * PI / 180, bx = a[0] + (b[0] - a[0]) * k, bw = a[1] + (b[1] - a[1]) * k - Math.sin(k * PI) * 3; s += berry(50 + bx * Math.cos(w) - bw * Math.sin(w), cy + bx * Math.sin(w) + bw * Math.cos(w), 2.9, 'transform="rotate(0)"'); }
          if (!hid()) s += tag(8.4, cy + 21, d.l, 13, d.l === 10) + tag(91.6, cy + 21, d.r, 13, d.r === 10);
          s += D.text(50, 78.6, r.a + ' + ' + r.b + (won ? ' = ' + r.sum : ''), 7, INK);
          s += long(by, len, { k: sq, hat: X.pick(), mood: go && t > END ? (d.n === r.sum ? 'yay' : 'oh') : '', wave: won ? t / 70 : 0 });
          // the seats that nobody took
          if (go) for (i = 0; i < r.sum; i++) { k = (t - i * LAG) / 420; if (k <= 0) continue; var side = i < d.l ? -1 : 1, from = spot(side < 0 ? i : i - d.l), A = [50 + side * from[0], cy + from[1]]; if (i < d.n) { q = seat(i, by - 5.6, k < 1 ? 1 : sq); q = k < 1 ? arc(A, q, k, 10) : [q[0], q[1] + (won ? Math.sin(t / 70 + i * 0.7) * 1.1 : 0)]; } else { q = [X0 + d.n * PITCH + 1 + (i - d.n) * 1.5, by - 2]; q = k < 1 ? arc(A, q, k, 10) : [q[0] + Math.min(4, (k - 1) * 5) + (i - d.n) * 4, by + 6 + (i % 2) * 2.400 - Math.abs(Math.sin(k * 4)) * 5 * Math.max(0, 1.6 - k)]; if (q[0] > 96) q[0] = 96 - (i % 3) * 3; } s += berry(q[0], q[1], 2.1); }
          if (n && !go) { q = seat(n - 1, by); s += D.rect(q[0] - 5, by - 13.4, 10, 7.4, '#fffaf0', 2, 'stroke="#d9b36c" stroke-width=".7"') + D.path('M' + (q[0] - 1.2) + ' ' + (by - 6.2) + 'l1.200 1.700 1.200 -1.700z', '#d9b36c') + K.txt(q[0], by - 7.8, n, 5.8, INK); }
          if (go && after > 0.4 && n > r.sum) s += D.text(80, by - 7, 'boing!', 6, '#ff5d73');
          return s;
        };
        return {
          draw: function () { show(); },
          point: function () { if (go || !(X.teach >= 2 || X.help || (X.teach >= 1 && !d.moved))) return null; if (d.l < 10 && d.r < 10 && d.l && d.r && !d.n) return lean({ a: d.l, b: d.r, sum: r.sum }).side < 0 ? [30, cy + 8] : [76, cy + 8]; if (X.teach < 2) return null; return d.n < r.sum ? (r.sum - d.n >= 5 ? [84, 114] : [54, 114]) : d.n > r.sum ? [24, 114] : null; },
          miss: function () { var by2 = d.n - r.sum; run(function () { sound('toot'); }); X.say(by2 > 0 ? (by2 === 1 ? 'One empty seat!' : by2 + ' empty seats!') + ' Boing snaps back. Boing!' : (by2 === -1 ? 'One berry has' : -by2 + ' berries have') + ' no seat. Bonk!'); X.later(END + 900 + 2400, function () { stop(); X.say(X.askFor()); }); },
          win: function () { run(function () { fx.boom(st, 'confetti', 50, by, { n: 34 }); fx.punch(st, 50, by, 1.06); sound('ding'); }); X.say(r.sum > 10 ? 'Everybody sits! 10 and ' + (r.sum - 10) + ' is ' + r.sum + '.' : 'Everybody sits! ' + r.sum + ' berries.'); }
        };
      }
    },

    // ---------------------------------------------------------------- 16: a ten is always pairs, so the ones tell it
    ball: {
      read: function (o, nm) { if (!int(o.n, 10, 99) || (Math.floor(o.n / 10) + o.n) % 2 === 0) fail('butterflytwins', nm + ': ball needs `n` (10 to 99) with one odd and one even digit'); return { n: o.n, t: Math.floor(o.n / 10), o: o.n % 10, odd: o.n % 2 === 1, need: Math.floor(o.n % 10 / 2) }; },
      data: function () { return { a: 0, b: 0, p: [], m: 0 }; },
      say: function () { return 'Open the lantern that tells you. Pair the guests. Send in Boing if one is alone!'; },
      ask: function (G) { return G.r.n + ' guests dance in twos. Does Boing have to help?'; },
      action: 'Music!',
      how: function (G) { var r = G.r; return ['Look! A ten is always 5 pairs.', { at: 1, say: 'So the ones tell you. Open that lantern.' }].concat(r.o === 1 ? [] : [{ at: 2, say: r.o ? 'Tap a guest to find a partner.' : 'Zero! Only a moth comes out.' }], [{ at: 2 + r.need, say: r.odd ? 'One is alone! Boing has to dance.' : 'Nobody is alone. Boing can rest.' }]); },
      lesson: function (G) { var r = G.r; return ['Every ten is 5 pairs. Nobody is ever alone there.', { at: 1, say: 'So look only at the ones: ' + r.o + '.' }, { at: 2 + r.need, say: r.odd ? r.o + ' leaves one alone. ' + r.n + ' is odd.' : r.o + ' leaves nobody alone. ' + r.n + ' is even.' }]; },
      win: function (G) { var r = G.r; return r.odd ? 'The ones digit is ' + r.o + '. One was alone, so ' + r.n + ' is odd!' : 'The ones digit is ' + r.o + '. All in pairs, so ' + r.n + ' is even!'; },
      why: function (G) { return 'The ' + G.r.t + ' means tens, and tens are always pairs. Look at the ones: ' + G.r.o + '.'; },
      steps: function (G, slip) { var r = G.r, out = [], i, send = slip ? !r.odd : r.odd; if (G.teach === 2 && !G.gate && !slip) out.push({ tap: 'tens' }); out.push({ tap: slip ? 'tens' : 'ones' }); if (!slip) for (i = 0; i < r.need; i++) out.push({ tap: 'g' + i }); if (send) out.push({ drag: 'boing', to: 'floor' }); return out; },
      check: function (r, d) { return !!d.b && d.p.length === r.need && !!d.m === r.odd; }, trap: function (r, d) { return !d.b && !!d.a && !!d.m !== r.odd; }, ready: function (r, d) { return !!(d.a || d.b); },
      scene: function (X, V) {
        var r = X.r, st = X.stage, d = X.d, go = null, anim = null, out = { a: 1, b: 1 }, LX = { a: 21, b: 79 }, hue = function (i) { return WINGS[(i * 2 + X.index) % 5]; }, show = function () { V.set(draw()); }, stop = function () { if (anim) anim.on = false; anim = null; go = null; out.a = out.b = 1; };
        var cnt = r.need + (r.odd ? 1 : 0), pitch = cnt <= 3 ? 25 : cnt === 4 ? 19 : 17.6, big = cnt <= 3 ? 1.5 : cnt === 4 ? 1.22 : 1.12, off = cnt === 5 ? -3 : cnt === 4 ? -8 : cnt ? -4 : 0;
        var slot = function (i) { return [50 + (i - (cnt - 1) / 2) * pitch + off, 86.4 + (i % 2) * 2.6]; }, apart = function (i) { var q = slot(Math.floor(i / 2)); return [q[0] + (i % 2 ? 4.4 : -4.2) * big, q[1] + (i % 2 ? 3 : -3.2) * big]; }, lonely = function () { return r.odd ? slot(r.need) : null; }, boingAt = function () { var q = lonely(); return q ? [q[0] + 7.4 * big, q[1]] : [cnt ? Math.min(90, slot(cnt - 1)[0] + pitch * 0.9) : 50, 87]; };
        // every ten sits in its own leaf boat: five pairs, side by side. Up to four boats in a row
        var per = r.t <= 4 ? r.t : Math.ceil(r.t / 2), bk = r.t <= 4 ? 1.32 : 0.94, boat = function (j) { var row = Math.floor(j / per), many = Math.min(per, r.t - row * per); return [50 + (j - row * per - (many - 1) / 2) * 17.4 * bk, r.t <= 4 ? 66.4 : 62.6 + row * 7.8]; };
        var open = function (f) { return function () { if (d[f]) { sound('tick'); return; } stop(); d[f] = 1; d.moved = true; sound('ding'); fx.boom(st, 'spark', LX[f], 42, { n: 18 }); out[f] = 0; anim = play(X, f === 'a' ? 900 : 700, function (t) { out[f] = t / (f === 'a' ? 900 : 700); show(); }, function () { out[f] = 1; if (f === 'a') X.say(r.t === 1 ? 'A ten is 5 pairs. Nobody is alone!' : r.t + ' tens. All in pairs already!'); else if (!r.o) { X.say('Zero! Only a tiny moth lives here.'); sound('toot'); } show(); }); }; };
        K.hot(X, 'tens', LX.a, 41, 24, 24, 'Open the tens lantern', open('a')); K.hot(X, 'ones', LX.b, 41, 24, 24, 'Open the ones lantern', open('b'));
        var hots = [], i; for (i = 0; i < r.need; i++) (function (i) { var q = slot(i); hots.push(K.hot(X, 'g' + i, q[0], q[1], Math.min(pitch - 0.6, 14 * big), 18, 'Two guests: help them hold hands', function () { if (d.p.indexOf(i) >= 0) { sound('tick'); return; } stop(); d.p.push(i); d.moved = true; sound('pop'); fx.boom(st, 'star', q[0], q[1] - 3, { n: 8, size: 0.7, colors: ['#ffc4d4', '#ffe9a8', '#ffffff'] }); if (both(X)) fx.note(st, q[0], q[1] - 9, 'pair ' + d.p.length, '#ffc4d4'); })); })(i);
        var send = function (v) { stop(); d.m = v; d.moved = true; sound(v ? 'pop' : 'tick'); var q = boingAt(); if (v) { fx.boom(st, 'dust', q[0], q[1] + 6, { n: 10 }); fx.shake(st, 0.4); } }, slid = false, dn = null;
        st.zone({ id: 'floor', x: 3, y: 75.5, w: 94, h: 24.5, look: 'ghost', layout: 'free', label: 'The dance floor', showLabel: false, onDrop: function (sp) { sp.home(); if (X.won() || !X.started()) return; X.wave += 1; X.say(X.askFor()); send(1); X.draw(); } });
        var bs = X.g(st.sprite({ id: 'boing', html: '<svg viewBox="0 0 24 22" style="width:100%;height:100%;overflow:visible">' + stand(12, 20, 1, '', X.PICKS[X.memo.kind]) + '</svg>', w: 22, h: 20.2, x: 14, y: 109, z: 14, drag: true, kind: 'boing', label: 'Send Boing to the dance floor', tap: function () { if (st.picked) st._pick(null); if (slid || X.won() || !X.started()) return; X.wave += 1; X.say(X.askFor()); send(1); X.draw(); } }));
        bs.el.addEventListener('pointerdown', function (e) { dn = [e.clientX, e.clientY]; slid = false; }); bs.el.addEventListener('pointermove', function (e) { if (dn && Math.abs(e.clientX - dn[0]) + Math.abs(e.clientY - dn[1]) > 7) slid = true; });
        var bq = boingAt(), back = K.hot(X, 'rest', bq[0], bq[1] - 2, 12, 18, 'Let Boing rest again', function () { send(0); }, 13);
        var lamp = function (x, digit, word, lit, c) { var g = P.grad(lit ? ['#fff6cf', c, P.dark(c, 0.15)] : [P.light(c, 0.1), P.dark(c, 0.25)]); return g.def + D.line(x, 26, x, 31, '#120e33', 0.7) + (lit ? P.glow(x, 41, 22, c, 0.8) : '') + D.path('M' + (x - 6) + ' 31.500h12q7.500 9.500 0 19h-12q-7.500 -9.500 0 -19z', g.url, 'stroke="#120e33" stroke-width=".7"') + D.path('M' + (x - 3) + ' 31.500q-4 9.500 0 19M' + (x + 3) + ' 31.500q4 9.500 0 19', 'none', 'stroke="#ffffff" stroke-width=".5" opacity=".45"') + D.rect(x - 6.6, 30, 13.2, 2.4, '#4a3a8a', 1) + D.rect(x - 6.6, 49.8, 13.2, 2.4, '#4a3a8a', 1) + K.txt(x, 46.4, digit, 14, lit ? '#4a2a10' : '#ffffff') + P.plank(x, 55.4, 17, 5.2, word, 3.9); };
        var duo = function (x, y, a, c1, c2, sp) { return '<g ' + (sp && !fx.calm ? 'class="k-spin" style="animation-duration:1.600s;transform-box:fill-box;transform-origin:center"' : 'class="k-bob"') + '>' + mini(x - 3.3 * a, y, a, c1) + mini(x + 3.3 * a, y, a, c2) + '</g>' + (sp ? '' : D.path('M' + x + ' ' + (y - 4.4 * a) + 'c-1.800 -1.600 -2.600 -.2 -1.700 1l1.700 1.600 1.700 -1.600c.9 -1.200 .1 -2.600 -1.700 -1z', '#ff8fb1')); };
        var run = function (then) { stop(); go = { t: 0 }; anim = play(X, 1500, function (t) { go.t = t; show(); }, then); };
        var draw = function () {
          var s = '', i, j, k, q, t = go ? go.t / 1500 : 0, won = X.won(), on = !!go, a = d.a || on, b = d.b || on;
          // the tens float by in leaf boats. The floor is one great lily leaf on the pond
          var g = P.grad(['#7fd08f', '#3f9a72']); s += g.def + D.oval(50, 89.4, 47.5, 12.6, 'rgba(10,8,40,.35)') + D.oval(50, 88, 47.5, 12.4, g.url, 'stroke="#2b7a5c" stroke-width=".7"') + D.path('M50 88L20 79M50 88L80 79M50 88L8 91M50 88L92 91M50 88L36 99.600M50 88L64 99.600', 'none', 'stroke="#ffffff" stroke-width=".5" opacity=".25"') + D.oval(50, 87, 34, 8, '#ffffff', 'opacity=".1"');
          s += lamp(LX.a, r.t, 'tens', a, '#ff9f6b') + lamp(LX.b, r.o, 'ones', b, '#ffd76a');
          if (a) for (j = 0; j < r.t; j++) { k = d.a ? ease(out.a * 2.2 - j * 0.12) : ease(t * 2.4 - j * 0.12); if (k <= 0) continue; q = arc([LX.a, 46], boat(j), k, 5); s += '<g transform="translate(' + q[0].toFixed(2) + ' ' + q[1].toFixed(2) + ') scale(' + (bk * (0.2 + 0.8 * k)).toFixed(2) + ')"><g ' + (on ? 'class="k-bob" style="animation-duration:.8s;animation-delay:-' + j * 0.2 + 's"' : '') + '>' + D.path('M-8.600 .6C-6 -4.600 5 -4.800 8.600 -1.400C7 4 -4.600 5.200 -8.600 .6ZM-8.600 .6l-1.600 .9', '#57b77c', 'stroke="#1f5f47" stroke-width=".5"') + [0, 1, 2, 3, 4].map(function (i) { return D.oval((i - 2) * 3.02, 0, 1.4, 2.9, '#2f8f62', 'opacity=".7"') + mini((i - 2) * 3.02, -1.35, 0.265, '#ffb7cb') + mini((i - 2) * 3.02, 1.55, 0.265, '#ffe08a'); }).join('') + '</g></g>'; }
          if (b) for (i = 0; i < r.o; i++) { var pair = Math.floor(i / 2), held = d.p.indexOf(pair) >= 0 || (on && !d.b && t > 0.5), alone = pair >= r.need; if (held && !alone) { if (i % 2) { q = slot(pair); s += duo(q[0], q[1], big, hue(i - 1), hue(i), on && t > 0.55); } continue; } q = alone ? lonely() : apart(i); k = d.b ? ease(out.b * 1.7 - i * 0.07) : ease(t * 3 - i * 0.05); q = arc([LX.b, 42], q, k, 6); if (k > 0) s += mini(q[0], q[1], big, hue(i), 'class="k-bob" style="animation-delay:-' + i * 0.3 + 's"'); if (alone && k >= 1 && !d.m) s += D.circ(q[0] + 7.4, q[1] - 9, 3.2, '#ffffff') + D.circ(q[0] + 4.4, q[1] - 5.6, 0.9, '#ffffff') + K.txt(q[0] + 7.4, q[1] - 7.3, '?', 5.2, '#d9304a'); }
          if (d.b && !r.o && out.b >= 1) s += mini(62, 84, 0.6, '#d9d3f2', 'class="k-bob"') + K.txt(69, 83, 'hi', 4, INK);
          if (d.m) { q = boingAt(); s += '<g ' + (on && !fx.calm ? 'class="k-bob" style="animation-duration:.4s"' : '') + '>' + stand(q[0], q[1] + 7, 0.95, on ? (won ? 'yay' : 'oh') : 'yay', X.pick()) + '</g>'; if (on && !r.odd && t > 0.6) s += D.pic('🍰', q[0] - 0.4, q[1] + 4.6, 7); }
          else if (on && won) s += D.pic('🍰', 27, 109, 9, 'class="k-bob"');
          // what the child is saying about the number
          var said = d.m || (d.b ? d.p.length >= r.need && (X.teach < 2 || !r.odd) : d.a && X.teach < 2); s += D.rect(35, 103.4, 50, 12.4, '#fffaf0', 3, 'stroke="#d9b36c" stroke-width=".8"') + K.txt(60, 109.8, r.n + ' is ' + (said ? (d.m ? 'odd' : 'even') : '?'), 6.4, INK) + K.txt(60, 114, said ? (d.m ? 'Boing dances' : 'Boing rests') : 'odd or even?', 3.4, '#6d5a80'); return s;
        };
        return {
          draw: function () { var live = X.step() === 2; hots.forEach(function (h, i) { if (live && d.b && d.p.indexOf(i) < 0) h.show(); else h.hide(); }); if (live && !d.m && !(X.won() && go)) bs.show(); else bs.hide(); if (live && d.m) back.show(); else back.hide(); show(); },
          point: function () { if (go || !(X.teach >= 2 || X.help || (X.teach >= 1 && !d.b))) return null; if (!d.b) return [LX.b + 3, 48]; for (var i = 0; i < r.need; i++) if (d.p.indexOf(i) < 0) return [slot(i)[0] + 2, slot(i)[1] + 8]; if (X.teach < 2) return null; return r.odd && !d.m ? [18, 114] : !r.odd && d.m ? [boingAt()[0] + 2, boingAt()[1] + 8] : null; },
          miss: function () { var late = d.b && d.p.length < r.need; run(function () { sound('toot'); }); X.say(late ? 'Wait! Some guests still need a partner. Tap them!' : r.odd ? 'One guest has nobody to dance with!' : 'Everybody has a partner. Boing dances with cake!'); X.later(5200, function () { stop(); X.say(X.askFor()); }); },
          win: function () { run(function () { fx.boom(st, 'firework', 50, 36, { size: 1, colors: ['#ffc4d4', '#ffe9a8', '#9fe3ff'] }); sound('ding'); }); fx.punch(st, 50, 86, 1.05); X.say(r.odd ? 'Boing saves the dance! ' + r.n + ' is odd.' : 'All in twos! ' + r.n + ' is even. Boing gets cake!'); }
        };
      }
    }
  };
  // Boing on his feet: a head on a stack of rings. (x, y) is where he stands. k squashes him
  function stand(x, y, s, mood, hat, k) { var g = P.grad(['#cdec82', '#93cb45', '#6aa534']), o = g.def + D.oval(0, 0.4, 5, 0.9, 'rgba(20,10,40,.3)'), i; k = k || 1; for (i = 0; i < 4; i++) o += D.oval((i % 2 ? 0.5 : -0.5), -1.6 - i * 2 * k, 4, 1.7, g.url, 'stroke="#5d8f2c" stroke-width=".35"'); return P.at(x, y, s, o + D.path('M0 ' + (-8.2 * k) + 'l-2.600 -1.300v2.600zM0 ' + (-8.2 * k) + 'l2.600 -1.300v2.600z', '#ff5d73') + head(0, -7.4 * k - 4.8, 0.95, mood, hat)); }
  // which wing gets to ten first, and with how many berries
  function lean(r) { var side = r.a >= r.b ? -1 : 1, big = Math.max(r.a, r.b), small = Math.min(r.a, r.b); return { side: side, n: Math.min(10 - big, small) }; }

  S.shell.add('butterflytwins', function (spec) {
    TIME = SKY[spec.time] ? spec.time : 'morning';
    var of = function (name) { return function (G, slip) { var m = MODES[G.r.kind][name]; return typeof m === 'function' ? m(G, slip) : m; }; }, cfg = {
      picks: ['🎩', '👑', '🎀', '🧢', '🎓', '🍓'], pickKey: 'hats', pickLabel: 'Put this on Boing', lines: ['Pick a hat for Boing!', 'Tap Boing 3 times. Boing, boing!'], intro: 'Pick a hat for Boing. Then tap him!', height: 121, pickY: 104,
      host: '🐛', hostLabel: 'Boing the caterpillar', emoji: '🦋', done: 'What a day for wings!', last: 'Last one. You can do it!', askSize: 4.3, cheerAt: [50, 30],
      read: function (o, name) { var m = MODES[o.kind], r; if (!m) fail('butterflytwins', name + ' needs a `kind`: near, tip or ball'); r = m.read(o, name); r.kind = o.kind; return r; },
      check: function (r, d) { return MODES[r.kind].check(r, d); }, trap: function (r, d) { return MODES[r.kind].trap(r, d); }, ready: function (r, d) { return MODES[r.kind].ready(r, d); },
      scene: function (X) {
        var st = X.stage, V = K.view(X, 0, 24, 100, 96, 3, true), sq = 1, up = 0;
        var toy = function () { return stand(50, 92 - up, 3, up > 2 || X.step() === 0 ? 'yay' : '', X.step() ? X.pick() : '', sq); };
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 44, h: 60, x: 50, y: 68, label: 'Boing the caterpillar', hand: [60, 88], onTap: function (n) { sound('toot'); fx.boom(st, 'dust', 50, 92, { n: 12 }); play(X, 620, function (t) { var k = t / 620; sq = 1 + Math.sin(k * PI * 5) * (1 - k) * (0.25 + n * 0.16); up = Math.sin(Math.min(1, k * 1.6) * PI) * (4 + n * 5); if (X.step() < 2) V.set(toy()); }, function () { sq = 1; up = 0; }); } });
        var h = MODES[X.r.kind].scene(X, V), draw = h.draw, win = h.win; if (TIME === 'night') fx.weather(st, 'fireflies', { rate: 0.4, z: 2 }); else if (TIME === 'morning') fx.weather(st, 'petals', { rate: 0.25, z: 2 }); else fx.weather(st, 'leaves', { rate: 0.2, z: 2 });
        h.draw = function () { if (X.started()) draw(); else V.set(toy()); };
        h.win = function () { win(); if (X.index !== X.total - 1 || X.demo) return; var top = K.view(X, 0, 24, 100, 96, 30, true);
          X.sk.after(3000, function () { fx.finale(X, WINGS); sound('toot'); play(X, 9000, function (t) { var k = ease(t / 1300), y = 128 - 72 * k + Math.sin(t / 420) * 1.6, f = Math.abs(Math.sin(t / 150)); top.set('<g opacity="' + Math.min(1, t / 300).toFixed(2) + '">' + D.rect(0, 23.6, 100, 100, TIME === 'night' ? '#2b2266' : '#fff6da', 0, 'opacity=".86"') + P.glow(50, y - 2, 52, '#fffbe6', 0.9) + '</g>' + dream(50, y, 0.98, f) + stand(50, y + 19, 2, 'yay', X.pick()) + D.text(50, 106, 'Boing has wings!', 8.4 * Math.min(1, t / 900), '#d9304a')); }); }); };
        return h;
      }
    };
    ['data', 'say', 'ask', 'win', 'why', 'steps', 'lesson', 'how', 'action'].forEach(function (k) { cfg[k] = of(k); });
    return K.build('butterflytwins', spec, cfg);
  });
})();
