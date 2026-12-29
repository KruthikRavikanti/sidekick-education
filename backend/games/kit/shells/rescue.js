/* Sidekick game shell: rescue. Fire Rescue. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Hiccup the baby dragon has the hiccups, and every hic lights a little fire. He hides behind one of the windows of a tall house.
   The only cure is a drink of water. Drops, the fire dog, stands in the basket of a real ladder: the child pulls it up or down with a finger.
   Spray at the right window and Hiccup drinks. Spray anywhere else and somebody in the tub gets very wet.
     station: 'ladder', min: 0, max: 40, step: 5, from: 25, ans: 15, trap: 35, unit: ' feet'      pull the ladder. `from` is where the story starts (left out: it starts at the bottom)
     station: 'hose', pieces: [7, 5, 9, 12], out: 8, ans: 12, trap: 28, unit: ' m'                 lay pieces of hose end to end until it reaches. `out` lies there already, so Hiccup is at out + ans
     station: 'tank', parts: 4, order: [1, 2], ans: 2, trap: 3                                     pull the rubber duck up: the water in the tank follows. Hiccup drinks it with a straw
   Every round also takes: ask (the problem in words; a tank with an `order` writes its own), why, win, say, hint or hints, tag, teach.
   Game keys: title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), rounds (3 to 6),
              crews (which rides the child may pick: 'truck', 'helicopter', 'boat', 'elephant', 'bike', 'ufo').
   The last round is the solo one and may be { alt: [...] }. */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, str = K.str, nice = K.nice, subset = K.subset, sound = K.sound;
  var RIDES = { truck: '🚒', helicopter: '🚁', boat: '🚤', elephant: '🐘', bike: '🚲', ufo: '🛸' }, INK = '#3b1f4a', GOLD = '#ffd45c';
  var clip = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, num = function (v) { return typeof v === 'number' && isFinite(v); }, whole = function (v) { return num(v) && v % 1 === 0; };

  // ------------------------------------------------------------ who lives here
  // Hiccup, a baby dragon about 16 wide and 18 tall. mood: hic (a flame), idle, drink, happy, wow, round (much too much water)
  var hiccup = function (x, y, s, mood, more) {
    var a = P.grad(['#b6f07c', '#63c85a', '#2f9a63'], 'ball'), w = P.grad(['#ffd0f0', '#c77be0']), fat = mood === 'round' ? 1.32 : mood === 'drink' ? 1.08 : 1, eye = function (ex) { return D.circ(ex, -12.4, 2.7, '#ffffff') + (mood === 'happy' || mood === 'round' ? D.path('M' + (ex - 1.6) + ' -12q1.600 -2.200 3.200 0', 'none', 'stroke="' + INK + '" stroke-width="1"') : D.circ(ex + 0.3, -12.1, mood === 'wow' ? 1 : 1.5, INK) + D.circ(ex + 0.9, -12.8, 0.55, '#ffffff')); };
    var mouth = mood === 'hic' ? D.oval(0.6, -7, 2.1, 2.3, '#7a1f3a') + '<g class="k-glow">' + D.path('M1 -7.6q5 -4.200 11.500 -2.600 -2.600 1.300 -2 2.600 3 .4 4 2.200 -8 1.600 -13.500 -1.200z', '#ff7a2e') + D.path('M1.500 -7.200q4 -2.400 8 -1.400 -1.500 1 -.6 1.800 -4 1.200 -7.400 -.4z', '#ffe27a') + '</g>' : mood === 'drink' ? D.oval(0.6, -7, 1.7, 1.5, '#7a1f3a') + D.circ(-4.4, -7.6, 2.1, '#8fe07a') + D.circ(5, -7.6, 2.1, '#8fe07a') : mood === 'wow' ? D.oval(0.4, -7, 1.3, 1.7, '#7a1f3a') : D.path('M-2.600 -7.900q3 1.400 6 0 -.6 3.200 -3 3.200t-3 -3.200z', '#7a1f3a') + D.path('M-1 -5.300q1.400 -1 2.800 0 -1.400 1 -2.800 0z', '#ff8aa0');
    return '<g ' + (more || '') + '>' + P.at(x, y, s, a.def + w.def + D.oval(0, 0.4, 8, 1.2, 'rgba(30,10,40,.24)') + D.path('M4 -2q7 2.400 9.500 -3.200l-2 .2 .6 -2.800q3 .2 3.400 2.600 -1.600 6.600 -10.500 5.600z', '#3fae5f') + D.path('M-6 -7q-6.500 -6 -8.500 -2.500 1.200 .8 1 2.600 1.600 -.2 2 1.600 2.200 -.8 5 1.800z', w.url) + D.path('M6 -7q6.500 -6 8.500 -2.500 -1.200 .8 -1 2.600 -1.600 -.2 -2 1.600 -2.200 -.8 -5 1.800z', w.url)
      + '<g transform="scale(' + fat + ' 1)">' + D.path('M-7.400 -1q-1.400 -5 0 -8.400 -.6 -8.200 7.400 -8.400 8 .2 7.400 8.400 1.400 3.400 0 8.400 -3.400 2 -7.400 2t-7.400 -2z', a.url) + D.oval(0, -2.4, 4.6, 3.2, '#fff3b8') + D.path('M-3.800 -3q3.800 1 7.600 0M-3.600 -1.200q3.600 1 7.200 0', 'none', 'stroke="#e6cf7c" stroke-width=".5"') + '</g>' + D.oval(-3.6, 0.2, 2.4, 1.3, '#2f9a63') + D.oval(3.6, 0.2, 2.4, 1.3, '#2f9a63')
      + D.path('M-4.600 -16.400q-1.800 -2.600 -.8 -4.400 2 .8 2.800 3.400zM4.600 -16.400q1.800 -2.600 .8 -4.400 -2 .8 -2.800 3.400z', '#ffd45c') + D.path('M-1.600 -17.600l1.600 -3 1.600 3z', '#2f9a63') + D.oval(-5.4, -8.6, 1.3, 0.8, '#ff8aa0', 'opacity=".7"') + D.oval(5.8, -8.6, 1.3, 0.8, '#ff8aa0', 'opacity=".7"') + eye(-2.7) + eye(3.1) + mouth) + '</g>';
  };
  // Drops, the fire dog: a spotted head with a red helmet, looking over the edge of something at (x, y)
  var drops = function (x, y, s, mood) {
    var h = P.grad(['#ff8a6a', '#e63b2e', '#b3201f']), wow = mood === 'wow' || mood === 'oh';
    return P.at(x, y, s, h.def + D.path('M-5.800 -8.500q-4.600 -.5 -4.400 5.500 .4 3 2.600 2.600 2 -.8 2.800 -4.600z', '#2b2438') + D.path('M5.800 -8.500q4.600 -.5 4.400 5.500 -.4 3 -2.600 2.600 -2 -.8 -2.800 -4.600z', '#2b2438') + D.path('M-6.200 -6q0 -6.500 6.200 -6.500t6.200 6.500q.4 6.600 -6.200 6.600t-6.200 -6.600z', '#ffffff') + D.oval(-4.2, -2.4, 1.3, 1, '#3a3048') + D.circ(4.6, -8.6, 1, '#3a3048') + D.circ(5, -1.8, 0.7, '#3a3048')
      + D.oval(0, -2.3, 3.4, 2.6, '#f3eef6') + D.oval(0, -3.9, 1.5, 1, '#2b2438') + (wow ? D.oval(0, -1.1, 1, 1.3, '#7a1f3a') : D.path('M-2 -1.800q2 1.800 4 0', 'none', 'stroke="#2b2438" stroke-width=".7"') + (mood === 'yay' ? D.path('M-.9 -1q.9 2.800 2 .2z', '#ff7a8a') : '')) + (mood === 'yay' ? D.path('M-3.900 -5.800q1.300 -1.900 2.600 0M1.300 -5.800q1.300 -1.900 2.600 0', 'none', 'stroke="#2b2438" stroke-width=".9"') : D.circ(-2.6, -6, wow ? 1.3 : 1.05, '#2b2438') + D.circ(2.6, -6, wow ? 1.3 : 1.05, '#2b2438') + D.circ(-2.3, -6.4, 0.38, '#fff') + D.circ(2.9, -6.4, 0.38, '#fff'))
      + D.path('M-6.400 -9q.2 -6.800 6.400 -6.800t6.400 6.800z', h.url) + D.path('M-8.200 -8.300q8.200 -3.400 16.400 0 .2 1.300 -1.200 1.300 -7 -2.300 -14 0 -1.400 0 -1.200 -1.300z', '#c22a26') + D.path('M0 -14.600l2.300 1.200v2.200q0 1.700 -2.300 2.500 -2.300 -.8 -2.300 -2.500v-2.200z', GOLD) + D.path('M-1 -10.900q0 -1 1 -2.300 1 1.300 1 2.300a1 1 0 0 1 -2 0z', '#3aa7d8') + D.path('M-4 -14q1.200 -1.200 2.600 -1.500', 'none', 'stroke="#ffffff" stroke-width=".8" opacity=".6"'));
  };
  // whoever lives behind the other windows. Nobody ordered a shower
  var HOME = [['🐮', 'Moo! I had a bath already!'], ['👵', 'My new hair! It was so dry!'], ['🐙', 'More water? Yes, please!'], ['🐱', 'Meow! Cats do not do water!'], ['🐷', 'My pizza is soup now!'], ['🦉', 'Whoo did that?'], ['🐔', 'Bok! My eggs are swimming!'], ['👻', 'Boo! Hoo! I am all wet!'], ['🐧', 'Aah, a bit colder, please!'], ['🐼', 'I was asleep. Was.'], ['🦄', 'My glitter! It is running!'], ['🐸', 'Finally! It rains inside!']];

  K.look('rescue', { world: 'none|none|0||chip|-3', host: '🐶', fx: 'splash',
    face: function (m) { return D.circ(50, 56, 42, '#ffe3b8') + drops(50, 92, 5, m === 'yay' ? 'yay' : m === 'oh' ? 'wow' : 'idle'); },
    art: function (p) {
      var T = p.T, o = p.top, g = P.grad(['#33246b', '#7b4699', '#e9788b', '#ffbf8a', '#ffd9a6']), s = g.def + D.rect(0, 0, 100, T, g.url), i, r = 5, x = -2, h;
      for (i = 0; i < 26; i++) s += D.circ(p.rnd() * 100, p.rnd() * (o + 14), 0.16 + p.rnd() * 0.36, '#ffffff', 'opacity="' + (0.35 + p.rnd() * 0.6) + '"'); s += P.moon(84, o - 9, 4.6) + P.cloud(26, o - 7, 0.9, '#f7a9b4', 'opacity=".75"') + P.cloud(64, o - 1, 0.6, '#f7a9b4', 'opacity=".6"') + P.cloud(10, o + 26, 0.8, '#ffc9a6', 'opacity=".7"');
      for (i = 0; x < 100; i++) { r = (r * 41 + 17) % 97; h = 22 + r % 30; s += D.rect(x, o + 80 - h, 9 + r % 5, h, '#a85a86', 0.6); if (r % 3 === 0) s += D.poly([[x + 1, o + 80 - h], [x + 5, o + 74 - h], [x + 9, o + 80 - h]], '#a85a86'); x += 9.6 + r % 5; }
      for (x = -4, i = 0, r = 13; x < 100; i++) { r = (r * 37 + 11) % 97; h = 10 + r % 22; var w = 8 + r % 6, j, k; s += D.rect(x, o + 80 - h, w, h, '#6d3a72', 0.6); for (j = 0; j < h / 4.5 - 1; j++) for (k = 0; k < 2; k++) if ((r + j * 5 + k * 3) % 4) s += D.rect(x + 1.6 + k * (w - 5), o + 82 - h + j * 4.5, 1.8, 2, '#ffd98a', 0.3, 'opacity=".85"'); x += w + 0.7; }
      var road = P.grad(['#7a6a92', '#574a72']); s += road.def + D.rect(0, o + 79, 100, 2.4, '#e9d3dc') + D.rect(0, o + 81.4, 100, T, road.url); for (i = 0; i < 9; i++) s += D.rect(i * 12.5 + 2, o + 98.6, 7, 1.2, '#ffe9b0', 0.6, 'opacity=".55"'); return s;
    } });

  // a handle the finger, the robot and the lesson's hand can all drag. rest() says where it waits, pull(x, y) is told where the finger holds it
  var handle = function (X, id, w, h, label, rest, pull) {
    var p = rest(), sp = X.g(X.stage.sprite({ id: id, html: '<div class="lk-hot"></div>', w: w, h: h, x: p[0], y: p[1], z: 12, drag: 'free', label: label })), last = null, from = null;
    var back = function () { p = rest(); sp.setHome(p[0], p[1]); sp.moveTo(p[0], p[1], { jump: true }); }, live = function () { return X.started() && !X.won() && !X.busy; };
    sp.el.addEventListener('pointerdown', function () { last = null; from = live() ? [sp.x, sp.y] : null; }); sp.el.addEventListener('pointermove', function () { if (!from || !live() || (sp.x === from[0] && sp.y === from[1])) return; last = [sp.x, sp.y]; X.held = true; pull(sp.x, sp.y); });
    ['pointerup', 'pointercancel'].forEach(function (t) { sp.el.addEventListener(t, function () { X.held = false; if (from && last) pull(last[0], last[1]); else if (from && t === 'pointerup') { X.stage._pick(null); } from = last = null; back(); X.draw(); X.stage.changed(); }); });
    sp.rest = back; return sp;
  };
  // a number that glides to where it should be, a little springy
  var glide = function (X, goal, paint) { var v = null, on = false, tick = function () { if (!X.stage.el.isConnected) return; var t = goal(), dv = t - v; if (Math.abs(dv) < 0.04) { v = t; on = false; paint(v); return; } v += dv * 0.3; paint(v); window.requestAnimationFrame(tick); }; return function () { if (v == null || fx.calm) { v = goal(); paint(v); return; } if (!on) { on = true; window.requestAnimationFrame(tick); } else return; paint(v); }; };
  var run = function (X, ms, step, done) { if (fx.calm) { step(1); if (done) done(); return; } var t0 = null, tick = function (t) { if (!X.stage.el.isConnected) return; if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / ms); step(k); if (k < 1) window.requestAnimationFrame(tick); else if (done) done(); }; window.requestAnimationFrame(tick); };
  var jet = function (d, k) { return D.path(d, 'none', 'stroke="#2e8fd6" stroke-width="' + 3.4 * k + '"') + D.path(d, 'none', 'stroke="#7fd4ff" stroke-width="' + 2.3 * k + '"') + D.path(d, 'none', 'stroke="#ffffff" stroke-width="' + 0.8 * k + '" stroke-dasharray="3 2.400"'); };
  // the neighbors who came down to watch. One more after every round, wrapped in a towel
  var street = function (X, x0, y, step) { var s = '', i, n = Math.min(X.index + (X.won() ? 1 : 0), 6); for (i = 0; i < n; i++) s += '<g class="k-bob" style="animation-delay:-' + (i * 0.4).toFixed(1) + 's' + (X.won() ? ';animation-duration:.5s' : '') + '">' + D.pic(HOME[(i * 5 + 1) % 12][0], x0 + i * step, y - 3.5, 7.4) + D.path('M' + (x0 + i * step - 3.4) + ' ' + (y + 0.6) + 'q3.400 -2.200 6.800 0l.6 4h-8z', ['#ff8a9a', '#7fd4ff', '#ffe27a', '#b6f07c', '#d7b0ff', '#ffb36b'][i]) + '</g>'; return s; };
  var plate = function (x, y, t, c, size) { size = size || 4.2; var w = str(t).length * size * 0.58 + 4; return D.rect(x - w / 2, y - size * 0.82, w, size * 1.64, c || '#ffffff', 1.8, 'stroke="#ffffff" stroke-width=".6"') + K.txt(x, y + size * 0.36, t, size, c ? '#ffffff' : INK); };

  // ------------------------------------------------------------ the three ways to bring water
  var KIND = {};
  KIND.ladder = {
    read: function (o, bad) {
      var n = (o.max - o.min) / o.step, at = function (v) { var k = (v - o.min) / o.step; return num(v) && Math.abs(k - Math.round(k)) < 1e-9 && k >= 0 && k <= n; };
      if (!num(o.min) || !num(o.max) || !num(o.step) || o.step <= 0 || Math.abs(n - Math.round(n)) > 1e-9 || n < 2 || n > 12) bad('needs `min`, `max` and `step` that make 2 to 12 steps');
      if (!at(o.ans) || !at(o.trap) || o.ans === o.min || o.trap === o.min) bad('needs `ans` and `trap` on the ruler, above `min`'); var from = o.from == null ? o.min : o.from; if (!at(from) || from === o.ans || from === o.trap) bad('has a `from` that is not on the ruler, or is the answer'); if (o.ask == null) bad('needs an `ask`');
      if (Math.abs(o.ans - from) / o.step < (o.solo ? 2 : 1)) bad('can be won with one lucky tap'); return { min: o.min, max: o.max, step: o.step, from: from, told: o.from != null, n: Math.round(n) };
    },
    data: function (r) { return { v: r.from }; }, value: function (r, d) { return d.v; }, ready: function (r, d) { return d.moved && d.v > r.min; }, height: 124,
    say: 'Pull the ladder with your finger. Then spray!', action: 'Spray!',
    steps: function (r, v) { return [{ drag: 'lift', toXY: [LX, high(r, v)] }]; },
    how: function (r) { return ['Pull the ladder up or down with your finger.', { at: 1, say: 'Stop at the height from the story. Then spray!' }]; },
    lesson: function (r) { var a = r.from, b = Math.abs(r.ans - a), up = r.ans > a, u = r.unit; return r.told ? ['The ladder is at ' + nice(a) + '. ' + (up ? 'Higher means up. Add ' : 'Lower means down. Take away ') + nice(b) + '.', { at: 1, say: nice(a) + (up ? ' + ' : ' − ') + nice(b) + ' = ' + nice(r.ans) + '. That is the window!' }] : ['The ladder starts at the bottom, at ' + nice(a) + '.', { at: 1, say: 'Stop at ' + nice(r.ans) + u + '. That is the window!' }]; }
  };
  var LX = 34, LOW = 101, TOPY = 39, high = function (r, v) { return LOW - (v - r.min) / (r.max - r.min) * (LOW - TOPY); };
  KIND.ladder.scene = function (X, B, V) {
    var r = X.r, d = X.d, st = X.stage, gap = (LOW - TOPY) / r.n, open = null, wet = 0, y0 = high(r, r.from), WX = 63, now = y0, wh = Math.min(6.6, gap * 0.74), C = ['#4d9de0', '#58c07a', '#ff8a5c', '#b388eb', '#ffc531', '#e4679f'], lab = Math.max(1, Math.ceil(5.2 / gap));
    var set = function (v) { v = clip(v, r.min, r.max); if (Math.abs(v - d.v) < 1e-9) return; X.wave += 1; open = null; d.v = nice(v); d.moved = true; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); };
    var by = function (k) { return function () { var v = d.v + k * r.step; if (v < r.min - 1e-9 || v > r.max + 1e-9) { sound('no'); return; } open = null; d.v = nice(v); d.moved = true; sound('pop'); }; };
    var grip = handle(X, 'lift', 19, 17, 'The basket of the ladder. Pull it up or down', function () { return [LX, high(r, d.v) - 2.5]; }, function (x, y) { set(r.min + Math.round((LOW - (y + 2.5)) / gap) * r.step); });
    X.key('down', '▼', 9, 13, false, 'Ladder down', by(-1), 4.4, 116, 10); X.key('up', '▲', 9, 13, false, 'Ladder up', by(1), 4.4, 103.500, 10);
    var ring = 0; K.hot(X, 'door', 64.5, 109, 11, 11, 'The door bell', function () { sound('ding'); X.say(['Ding dong! Nobody opens. They are all in the tub.', 'Ding dong! "Come back when I am dry!"', 'Ding dong! "Hic!" Who was that?'][ring++ % 3]); });
    // the house: a ruler up its side and closed shutters, all alike, so only the story tells which one
    var house = function () {
      var w = P.grad(['#b0476a', '#e27a6e', '#d9695f', '#a8436a'], 'flat'), s = w.def, i, y, top = TOPY - 8.5; s += D.rect(50, top, 41, 112 - top, w.url, 1) + D.rect(48.5, top - 2.4, 44, 3.6, '#7d2f55', 1) + D.rect(80, top - 9, 5, 7, '#8f3a5a', 0.6) + D.rect(79.3, top - 9.8, 6.4, 1.8, '#7d2f55', 0.5);
      for (i = 0; i < 46; i++) s += D.rect(52 + (i * 17) % 36, top + 3 + (i * 29) % (106 - top), 3, 1, '#ffffff', 0.3, 'opacity=".12"');
      for (i = 1; i <= r.n; i++) { y = high(r, r.min + i * r.step); s += D.rect(79, y - wh / 2, 7, wh, i % 3 === 1 ? '#5a2a5e' : '#ffe08a', 0.8, 'stroke="#7d2f55" stroke-width=".7"') + (i % 3 ? D.line(82.5, y - wh / 2, 82.5, y + wh / 2, '#7d2f55', 0.4) : '') + (i % 4 === 2 && wh > 5 ? D.pic('🪴', 82.5, y + 0.6, 4.4) : ''); }
      // the measuring stick
      s += D.rect(43.5, TOPY - 3, 8.6, LOW - TOPY + 6, '#fff3cf', 1.2, 'stroke="#c9964a" stroke-width=".6"'); for (i = 0; i <= r.n; i++) { y = high(r, r.min + i * r.step); s += D.line(43.5, y, 45.4, y, '#8a5a34', 0.7); if (i % lab === 0) s += K.txt(48.8, y + 1.5, nice(r.min + i * r.step), Math.min(4.2, String(r.max).length > 2 ? 3.2 : 4.2), INK); }
      return s + D.rect(60, 104, 9, 9, '#5a2a5e', 1.6) + D.circ(67, 109, 0.6, GOLD) + D.path('M57.500 104h14l-1.500 -3.400h-11z', '#4d9de0') + (r.unit ? P.plank(48, TOPY - 6.4, 13, 4.8, r.unit.trim(), 3.3) : '');
    };
    var win = function (i, how) { // how: 0 closed, 1 open
      var y = high(r, r.min + i * r.step), c = C[(i * 2 + X.index) % 6], s = D.rect(WX - 7.4, y - wh / 2 - 0.5, 14.8, wh + 1, '#7d2f55', 0.8);
      if (!how) { s += D.rect(WX - 6.8, y - wh / 2, 6.7, wh, c, 0.5) + D.rect(WX + 0.1, y - wh / 2, 6.7, wh, c, 0.5); for (var j = 1; j < 4; j++) s += D.line(WX - 5.8, y - wh / 2 + wh * j / 4, WX - 1.2, y - wh / 2 + wh * j / 4, P.dark(c, 0.22), 0.45) + D.line(WX + 1.2, y - wh / 2 + wh * j / 4, WX + 5.8, y - wh / 2 + wh * j / 4, P.dark(c, 0.22), 0.45); return s; }
      return s;
    };
    // the open window: it grows out of the wall, big enough to see who is home
    var show = function (o) {
      var y = clip(high(r, d.v), 44, 96), c = C[(Math.round((d.v - r.min) / r.step) * 2 + X.index) % 6], w = 13, h = 11, k = o.k, s = D.rect(WX - w * k, y - h * k, 2 * w * k, 2 * h * k, o.ok ? '#3d2a6b' : '#4a3560', 2, 'stroke="#fff3cf" stroke-width="1.200"'); if (k < 0.9) return s;
      s += D.poly([[WX - w, y - h], [WX - w - 5, y - h - 2.4], [WX - w - 5, y + h + 2.4], [WX - w, y + h]], c, 'stroke="#ffffff" stroke-width=".5"') + D.poly([[WX + w, y - h], [WX + w + 5, y - h - 2.4], [WX + w + 5, y + h + 2.4], [WX + w, y + h]], c, 'stroke="#ffffff" stroke-width=".5"') + D.circ(WX + 7, y - 6, 2, '#ffe9a8', 'opacity=".9"') + D.line(WX + 7, y - 11, WX + 7, y - 8, '#ffe9a8', 0.4);
      if (o.ok) s += hiccup(WX, y + 10, 1, wet < 0.45 ? 'hic' : wet < 0.98 ? 'drink' : 'happy', wet > 0.98 ? 'class="k-bob" style="animation-duration:.6s"' : '');
      else { s += '<g class="k-shake">' + D.pic(o.who[0], WX, y - 3.2, 15) + '</g>' + D.path('M' + (WX - 12) + ' ' + (y + 4.4) + 'h24q-.6 6.400 -5 6.400h-14q-4.400 0 -5 -6.400z', '#ffffff') + D.rect(WX - 12.8, y + 3.2, 25.6, 2.2, '#e8f4fb', 1.1); [[-9, 2.4, 2], [-5, 1.4, 1.6], [6, 1.8, 2.2], [10, 2.8, 1.6]].forEach(function (q) { s += D.circ(WX + q[0], y + q[1], q[2], '#ffffff', 'opacity=".95"') + D.circ(WX + q[0] - 0.5, y + q[1] - 0.5, 0.4, '#bfe6fb'); }); [-7, -2, 4, 8].forEach(function (q, i) { s += D.path('M' + (WX + q) + ' ' + (y - 8 + i % 2 * 2) + 'q1.300 2 0 3 -1.300 -1 0 -3z', '#7fd4ff'); }); }
      return s;
    };
    var paint = function (y) {
      now = y; var s = '', i, k = Math.round((d.v - r.min) / r.step), w = P.grad(['#ffe27a', '#ffc531', '#e59a1c']), help = X.teach >= 1 || X.help || X.won(), base = 113, diff = nice(d.v - r.from), u2 = r.unit.trim(), mood = X.won() ? 'yay' : open ? 'wow' : 'idle';
      for (i = 1; i <= r.n; i++) s += win(i, open && i === k ? 1 : 0); s += w.def;
      // where the story starts, and how far the ladder has gone from there
      if (r.told && help) { s += D.line(26, y0, 43, y0, '#ffffff', 0.7, 'stroke-dasharray="1.600 1.400"') + D.path('M26 ' + (y0 - 2.4) + 'h-10.500q-1.600 0 -1.600 1.600v1.600q0 1.600 1.600 1.600h10.500z', '#ffffff') + K.txt(20, y0 + 1.3, 'start', 3.4, INK); if (diff && !X.held) { var yb = high(r, d.v); s += D.arrow(22.5, y0 + (yb > y0 ? 3 : -3), 22.5, yb + (yb > y0 ? -0.6 : 0.6), '#ffffff', 1.1); } }
      // the ladder: rails that run down behind the ride, rungs that ride along with the basket
      s += D.line(LX - 3.6, y + 3, LX - 4.6, base, '#f4f6fb', 1.5) + D.line(LX + 3.6, y + 3, LX + 4.6, base, '#f4f6fb', 1.5); for (i = y + 7; i < base; i += 4) s += D.line(LX - 3.8, i, LX + 3.8, i, '#cfd6ea', 1.1); s += D.line(LX - 5.6, Math.max(y + 9, (y + base) / 2), LX - 5.8, base, '#d8584c', 2.2) + D.line(LX + 5.6, Math.max(y + 9, (y + base) / 2), LX + 5.8, base, '#d8584c', 2.2);
      // the dog in the basket, and the nozzle
      s += drops(LX, y - 0.6, 0.86, mood) + D.path('M' + (LX - 7.6) + ' ' + (y - 1) + 'h15.200l-1.400 7q-6.200 1.400 -12.400 0z', w.url) + D.rect(LX - 8.4, y - 1.9, 16.8, 2.2, '#fff0b0', 1.1) + D.line(LX - 3, y + 1.4, LX - 2.4, y + 5.6, '#c9801c', 0.5) + D.line(LX + 3, y + 1.4, LX + 2.4, y + 5.6, '#c9801c', 0.5) + D.rect(LX + 5, y - 3.6, 5.4, 2.6, '#8d96b5', 0.8) + D.rect(LX + 9.6, y - 4.1, 1.8, 3.6, '#5a6284', 0.5) + D.poly([[43.4, y], [40.6, y - 1.6], [40.6, y + 1.6]], '#ff5d4a');
      if (open) s += (open.k >= 0.3 && wet < 1 ? jet('M' + (LX + 11) + ' ' + (y - 2.4) + 'Q' + (LX + 17) + ' ' + (y - 6) + ' ' + (WX - 10) + ' ' + (clip(y, 44, 96) - 1), 1) : '') + show(open);
      s += (X.pick() === '🚤' ? P.water(-1, 112, 102, 16, '#3f8fd0') : '') + D.pic(X.pick(), LX - 1, 113, 17) + street(X, 62, 116, 6.6);
      if (r.told && help && diff && !X.held && !open) s += plate(12, (y0 + high(r, d.v)) / 2 + (diff > 0 ? 1 : -1), Math.abs(diff) + (diff > 0 ? ' up' : ' down'), diff > 0 ? '#2f9a63' : '#3a6fd0', 3.8);
      V.set(s);
    };
    var slide = glide(X, function () { return high(r, d.v); }, paint);
    var spray = function (ok) { var k = Math.round((d.v - r.min) / r.step), who = HOME[(k * 5 + X.index * 2 + 3) % 12]; open = { k: 0, ok: ok, who: who }; wet = 0; now = high(r, d.v); run(X, 260, function (q) { if (open) { open.k = q; paint(now); } }, function () { if (!open) return; fx.boom(st, 'splash', WX - 6, clip(now, 44, 96), { n: 34, size: 1.1 }); fx.shake(st, 0.7); if (ok) run(X, 1300, function (q) { wet = q; if (open) paint(now); }, function () { fx.boom(st, 'smoke', WX, clip(now, 44, 96) - 8, { n: 8 }); fx.boom(st, 'star', WX, clip(now, 44, 96), { n: 12 }); }); else wet = 0.5; paint(now); }); return who; };
    return {
      draw: function () { B.set(house()); if (!X.held) grip.rest(); slide(); if (!X.demo && (d.moved || X.won())) X.go([13, clip(high(r, d.v) + (high(r, d.v) < y0 ? -3 : 3.5), 33, 91), 24, 11], 'Spray!'); else X.go(null); },
      point: function () { if (d.v === r.ans || !(X.teach >= 2 || X.help || (X.teach === 1 && !d.moved))) return null; return [LX + 3, high(r, d.v) + 2]; },
      miss: function () { var up = d.v > r.ans, who = spray(false); X.say(who[1] + (X.solo ? ' Hiccup is not here.' : up ? ' Too high!' : ' Too low!')); X.later(4600, function () { open = null; X.say(X.askFor()); }); },
      win: function () { spray(true); X.say(X.index === X.total - 1 ? 'Glug, glug. Hiccup is all better!' : 'Glug, glug. Aah! No more... hic!'); }
    };
  };

  KIND.hose = {
    read: function (o, bad) {
      if (!Array.isArray(o.pieces) || o.pieces.length < 3 || o.pieces.length > 6 || !o.pieces.every(function (v) { return num(v) && v > 0; })) bad('needs 3 to 6 `pieces`'); if (!subset(o.pieces, o.ans) || !subset(o.pieces, o.trap)) bad('needs pieces that can add up to `ans`, and to `trap`');
      if (o.ask == null) bad('needs an `ask`'); if (o.solo && o.pieces.indexOf(o.ans) >= 0) bad('can be won with one lucky tap: no single piece may equal the answer'); if (o.out != null && !(num(o.out) && o.out >= 0)) bad('has an `out` that is not a length'); return { pieces: o.pieces.slice(), out: o.out || 0, goal: nice((o.out || 0) + o.ans), told: o.out != null };
    },
    data: function () { return { on: [] }; }, value: function (r, d) { return nice(d.on.reduce(function (t, i) { return t + r.pieces[i]; }, 0)); }, ready: function (r, d) { return d.on.length > 0; }, height: 124,
    say: 'Drag pieces of hose onto the end. Then turn the water on!', action: 'Water on!',
    steps: function (r, v) { return subset(r.pieces, v).map(function (i) { return { drag: 'h' + i, to: 'road' }; }); },
    how: function () { return ['Drag a piece of hose onto the end.', { at: 1, say: 'Stop when it reaches Hiccup. Then water on!' }]; },
    lesson: function (r) { var use = subset(r.pieces, r.ans).map(function (i) { return r.pieces[i]; }), u = r.unit; return r.told ? [nice(r.goal) + u + ' to Hiccup. ' + nice(r.out) + u + ' are out already. Take them away!', { at: 1, say: nice(r.goal) + ' − ' + nice(r.out) + ' = ' + nice(r.ans) + '. We still need ' + nice(r.ans) + u + '.' + (use.length > 1 ? ' ' + use.join(' + ') + '!' : '') }] : ['We need ' + nice(r.ans) + u + ' of hose.', { at: 1, say: (use.length > 1 ? use.join(' + ') + ' = ' : 'This piece is ') + nice(r.ans) + '. It reaches!' }]; }
  };
  KIND.hose.scene = function (X, B, V) {
    var r = X.r, d = X.d, st = X.stage, X0 = 13, far = Math.max(r.goal * 1.42, r.out + 1), u = 83 / far, Y = 80, HC = ['#e8453c', '#ff9f2e', '#2fa7d8', '#7a5bd6', '#35b06a', '#e4679f'], at = function (m) { return X0 + m * u; }, GX = at(r.goal), act = null, fog = X.teach < 1, serial = {}, hot = 0;
    var ends = function () { return nice(r.out + KIND.hose.value(r, d)); };
    // pieces hang rolled up on hooks. On the road each one lies as long as it really is
    var roll = function (i) { var c = HC[i % 6], g = P.grad([P.light(c, 0.35), c, P.dark(c, 0.2)], 'ball'); return '<svg viewBox="-7 -7.500 14 15" style="width:100%;height:100%;overflow:visible">' + g.def + D.oval(0, 6.2, 5, 0.9, 'rgba(30,10,40,.3)') + D.circ(0, 0, 6.4, g.url) + D.circ(0, 0, 5.1, 'none', 'stroke="' + P.dark(c, 0.3) + '" stroke-width=".5"') + D.circ(0, 0, 4.1, '#fff8e6') + D.rect(4.6, 3, 3, 3.4, '#ffd45c', 0.6, 'stroke="#b07a1c" stroke-width=".3"') + K.txt(0, 1.7, nice(r.pieces[i]), String(nice(r.pieces[i])).length > 2 ? 3.4 : 4.8, INK) + '</svg>'; };
    var laid = function (i, w) { var c = HC[i % 6], g = P.grad([P.light(c, 0.35), c, P.dark(c, 0.25)]); return '<svg viewBox="0 0 ' + w + ' 9.600" style="width:100%;height:100%;overflow:visible">' + g.def + D.rect(0.3, 2.7, Math.max(2, w - 0.6), 4.2, g.url, 1.8) + D.rect(1.6, 3.4, Math.max(1, w - 3.2), 0.7, '#ffffff', 0.35, 'opacity=".55"') + D.rect(w - 1.7, 2.1, 1.7, 5.4, '#ffd45c', 0.5) + D.circ(w / 2, 4.8, 3.5, '#fff8e6', 'stroke="' + P.dark(c, 0.2) + '" stroke-width=".6"') + K.txt(w / 2, 6.2, nice(r.pieces[i]), String(nice(r.pieces[i])).length > 2 ? 2.8 : 3.9, INK) + '</svg>'; };
    var n = r.pieces.length, hx = function (i) { return 50 + (i - (n - 1) / 2) * Math.min(18, 90 / n); }, sps = r.pieces.map(function (p, i) { return X.g(st.sprite({ id: 'h' + i, html: roll(i), w: 14, h: 15, x: hx(i), y: 109, z: 11, drag: true, kind: 'hose', value: i, label: 'A piece of hose, ' + nice(p) + r.unit })); });
    var road = st.zone({ id: 'road', x: 4, y: 62, w: 92, h: 30, look: 'ghost', showLabel: false, label: 'The end of the hose', layout: 'free', accepts: 'hose', z: 4, onDrop: function (sp) { var k = sp.value; if (X.won() || X.busy) return; d.on = d.on.filter(function (q) { return q !== k; }); d.on.push(k); touched('pop'); fx.boom(st, 'spark', Math.min(95, at(ends())), Y, { n: 9 }); } }); road.el.style.opacity = 0;
    K.hot(X, 'hic', GX, 65, 17, 17, 'Hiccup', function () { hot += 1; fx.note(st, GX + 8, 56, 'Hic!', '#ffb02e'); sound('toot'); fx.boom(st, 'petal', GX + 10, 62, { n: 16 + hot * 4, colors: ['#fff8e0', '#ffffff', '#ffe9a8'] }); X.say(['Hic! Popcorn for everybody!', 'Hic! Sorry! It is so hot in here.', 'Hic! Hic! Water, please!'][(hot - 1) % 3]); });
    var touched = function (s) { X.wave += 1; act = null; d.moved = d.on.length > 0; sound(s); X.say(X.askFor()); lay(); X.draw(); };
    // every piece on the road lies end to end after the last one; the others go back to their hooks
    var lay = function () { var m = r.out, pile = 0; d.on.forEach(function (i) { var sp = sps[i], a = at(m), z = at(m + r.pieces[i]), up = 0; if (z > 97) { a = Math.min(a, 87.5); z = 98; up = a === 87.5 ? 3.6 * (pile += 1) : 0; } var w = z - a, big = Math.max(9.8, w); if (serial[i] !== 'r' + w) { serial[i] = 'r' + w; sp.set({ html: '<div style="width:' + w + 'cqw;height:9.6cqw;margin:0 auto">' + laid(i, w) + '</div>', w: big, h: 9.6 }); } sp.moveTo((a + z) / 2, Y - up); m += r.pieces[i]; }); sps.forEach(function (sp, i) { if (d.on.indexOf(i) < 0 && serial[i] !== 'h') { serial[i] = 'h'; sp.set({ html: roll(i), w: 14, h: 15 }); } }); };
    st.on('change', function () { var gone = d.on.filter(function (i) { return sps[i].zone !== 'road'; }); if (!gone.length || X.won()) return; d.on = d.on.filter(function (i) { return gone.indexOf(i) < 0; }); touched('tick'); });
    var back = function () {
      var s = P.lamp(70, 72, 1) + P.tree(3, 72, 1, '#8a5aa0') + P.tree(97, 72, 1.1, '#9a5f9a') + D.rect(0, 71, 100, 23, '#6d6190') + D.rect(0, 70, 100, 1.8, '#f3dfe6') + D.rect(0, 93.4, 100, 1.8, '#f3dfe6'), i, big = far > 34 ? 5 : far > 16 ? 5 : 1;
      // the tape along the curb: 0 is at the ride
      s += D.rect(X0 - 2, 86.4, 87, 6, '#fff3cf', 1, 'stroke="#c9964a" stroke-width=".5"'); for (i = 0; i <= far; i++) s += D.line(at(i), 86.4, at(i), i % big ? 87.6 : 88.6, '#8a5a34', i % big ? 0.25 : 0.5); for (i = 0; i <= far; i += big) s += K.txt(at(i), 91.6, i, 3, INK);
      // two houses, and the things that a hose of the wrong length finds
      s += P.house(30, 71, 1.5, '#ffd9b0', '#8f4a86', true) + P.house(53, 71, 1.1, '#f7b7a8', '#5a4a9a', true) + D.pic('🌻', at(r.out + r.ans * 0.4), 70, 8); return s;
    };
    var paint = function () {
      var s = '', e = ends(), i, ex = Math.min(97, at(e)), won = X.won(), h = P.grad(['#ff7a6a', '#e63b2e', '#a81f22']), hide = fog && !X.help && !won && !act, cake = Math.min(90, at(r.goal + (far - r.goal) * 0.68));
      s += h.def + D.path('M8 74q-2 4 ' + (X0 - 8) + ' ' + (Y - 74), 'none', 'stroke="#c22a26" stroke-width="4"') + (r.out ? D.rect(X0 - 1, Y - 2.1, r.out * u + 1, 4.2, h.url, 1.6) + D.rect(X0 + 1, Y - 1.4, Math.max(0, r.out * u - 3), 0.7, '#ffffff', 0.3, 'opacity=".55"') + D.rect(at(r.out) - 1.6, Y - 2.7, 1.8, 5.4, '#ffd45c', 0.5) + (r.out * u > 8 ? D.circ(at(r.out / 2), Y, 3.5, '#fff8e6', 'stroke="#a81f22" stroke-width=".6"') + K.txt(at(r.out / 2), Y + 1.4, nice(r.out), 3.9, INK) : '') : D.rect(X0 - 1.6, Y - 2.7, 2.6, 5.4, '#ffd45c', 0.5)) + D.pic(X.pick(), 9, 68, 17);
      if (!d.on.length && !won) s += '<g class="k-glow">' + D.circ(ex + 1, Y, 3.6, 'none', 'stroke="#fff3b0" stroke-width="1" stroke-dasharray="1.800 1.400"') + '</g>';
      // Hiccup and his popcorn. Hic! Pop!
      var mood = won ? (act && act.k < 1 ? 'drink' : 'happy') : act && e > r.goal ? 'wow' : 'hic'; s += D.pic('🍿', GX - 9.5 < 20 ? GX + 10 : GX + 9.5, 66.500, 8) + hiccup(GX, 73.4, 1.06, mood, won ? 'class="k-bob" style="animation-duration:.6s"' : '');
      if (!(X.solo && r.goal === r.ans)) s += D.line(GX, 74, GX, 86, '#ffffff', 0.6, 'stroke-dasharray="1.400 1.200"') + plate(GX, 97.2, r.told ? nice(r.goal) + r.unit : '?', '#d8493a', 4.4);
      if (cake > GX + 11) s += D.pic('🎂', cake, 67, 11, act && e > r.goal ? 'class="k-shake"' : '');
      if (act && act.k > 0) { var to = e > r.goal ? Math.min(94, Math.max(cake, ex + 2)) : won ? GX : Math.min(GX - 8, ex + 3), ty = won ? 66.4 : e > r.goal ? 63 : 71, a = [ex, Y - 1], m = [(a[0] + to) / 2, Math.min(a[1], ty) - 12]; if (act.k < 1 || !won) s += jet('M' + a[0] + ' ' + a[1] + 'Q' + m[0] + ' ' + m[1] + ' ' + to + ' ' + ty, 0.9); if (!won) s += D.oval(to, 74, 6, 1.4, '#7fd4ff', 'opacity=".85"'); if (!won && e < r.goal) s += D.pic('🌻', to, 62, 17, 'class="k-grow"'); }
      if (hide) { for (i = 0; i < 9; i++) { var fx0 = at(r.out) + 6 + i * (90 - at(r.out)) / 8; s += '<g class="k-bob" style="animation-delay:-' + (i * 0.37).toFixed(2) + 's">' + P.cloud(fx0, Y + 1.5 + (i % 2) * 2.4, 1.05, i % 2 ? '#fff4ee' : '#ffffff', 'opacity=".97"') + '</g>'; } }
      V.set(s); T.set(hide && d.on.length ? tally() : ''); sps.forEach(function (sp, j) { sp.el.style.opacity = hide && d.on.indexOf(j) >= 0 ? 0 : 1; });
    };
    // in the steam nobody sees how far the hose goes. A card keeps count of what lies there; tap a piece on it to take that one back
    var T = K.view(X, 0, 26, 100, 22, 6), tally = function () { var t = [r.out].concat(d.on.map(function (i) { return r.pieces[i]; })).filter(Boolean), w = t.length * 11 + 4, s = D.rect(50 - w / 2, 30, w, 11, '#ffffff', 3, 'stroke="#c9964a" stroke-width=".7"'); t.forEach(function (v, i) { s += D.circ(50 - w / 2 + 7.5 + i * 11, 35.5, 4, i || !r.out ? HC[d.on[i - (r.out ? 1 : 0)] % 6] : '#e63b2e') + K.txt(50 - w / 2 + 7.5 + i * 11, 37.2, nice(v), 4.4, '#ffffff') + (i ? K.txt(50 - w / 2 + 2 + i * 11, 37.2, '+', 4.4, INK) : ''); }); return s; };
    var gush = function (ok) { act = { k: 0.01 }; paint(); run(X, 900, function (k) { if (!act) return; act.k = Math.max(0.01, k); if (k === 1 || k < 0.05) paint(); }, function () { var e = ends(); fx.boom(st, 'splash', ok ? GX : Math.min(92, at(e)) + (e < r.goal ? 3 : 0), 66, { n: 34, size: 1.1 }); fx.shake(st, 0.7); if (ok) { fx.boom(st, 'star', GX, 58, { n: 14 }); fx.boom(st, 'smoke', GX, 54, { n: 7 }); } paint(); }); };
    return {
      draw: function () { X.go(null); B.set(back()); paint(); },
      point: function () { if (!(X.teach >= 2 || X.help || (X.teach === 1 && !d.moved)) || KIND.hose.value(r, d) === r.ans) return null; var want = subset(r.pieces, r.ans), i = want.filter(function (q) { return d.on.indexOf(q) < 0; })[0]; if (i == null || d.on.some(function (q) { return want.indexOf(q) < 0; })) return null; return [hx(i) + 2, 113]; },
      miss: function () { gush(false); var more = ends() > r.goal; X.say(more ? 'Too long! Now the cake is soup.' : 'Too short! But the flower says thank you.'); X.later(4600, function () { act = null; X.say(X.askFor()); }); },
      win: function () { gush(true); X.say(X.index === X.total - 1 ? 'Glug, glug. Hiccup is all better!' : 'Glug, glug. Aah! No more... hic!'); }
    };
  };

  KIND.tank = {
    read: function (o, bad) {
      if (!whole(o.parts) || o.parts < 2 || o.parts > 10) bad('needs `parts` from 2 to 10'); if (!whole(o.ans) || o.ans < 1 || o.ans > o.parts || !whole(o.trap) || o.trap < 1 || o.trap > o.parts) bad('needs `ans` and `trap` from 1 to `parts`');
      if (o.order != null && !(Array.isArray(o.order) && o.order[0] * o.parts === o.ans * o.order[1])) bad('the `order` is not ' + o.ans + ' of ' + o.parts + ' parts'); if (o.order == null && o.ask == null) bad('needs an `order` or an `ask`'); if (o.solo && o.ans < 2) bad('can be won with one lucky tap'); return { parts: o.parts, order: o.order || null };
    },
    data: function () { return { v: 0 }; }, value: function (r, d) { return d.v; }, ready: function (r, d) { return d.v > 0; }, height: 124, say: 'Pull the duck up. The water comes too!', action: 'Drink!',
    steps: function (r, v) { return [{ drag: 'lift', toXY: [50, 102 - 64 * v / r.parts - 3.5] }]; },
    how: function (r) { return ['Pull the duck up. The water comes with it.', { at: 1, say: 'Fill as much as the story needs. Then press Drink!' }]; },
    lesson: function (r) { return r.order ? ['The tank has ' + r.parts + ' equal parts.', { at: 1, say: 'Cut it into ' + r.order[1] + ' and take ' + r.order[0] + ': that is ' + r.ans + ' of the ' + r.parts + ' parts.' }] : ['The tank has ' + r.parts + ' equal parts.', { at: 1, say: 'Fill ' + r.ans + ' of them.' }]; }
  };
  KIND.tank.scene = function (X, B, V) {
    var r = X.r, d = X.d, st = X.stage, x0 = 36, w = 28, y0 = 102, H = 64, act = null, lv = 0, at = function (v) { return y0 - H * v / r.parts; };
    var set = function (v) { v = clip(v, 0, r.parts); if (v === d.v) return; X.wave += 1; act = null; d.v = v; d.moved = v > 0; sound('pop'); fx.boom(st, 'bubble', 50, at(v) + 8, { n: 5 }); X.say(X.askFor()); X.draw(); st.changed(); };
    var by = function (k) { return function () { if (d.v + k < 0 || d.v + k > r.parts) { sound('no'); return; } act = null; d.v += k; d.moved = d.v > 0; sound('pop'); fx.boom(st, 'bubble', 50, at(d.v) + 8, { n: 5 }); }; };
    var grip = handle(X, 'lift', 24, 14, 'The rubber duck on the water. Pull it up', function () { return [50, clip(at(d.v) - 3.5, 30, 98)]; }, function (x, y) { set(Math.round((y0 - (y + 3.5)) / H * r.parts)); });
    X.key('down', '▼', 72, 13, false, 'One part less', by(-1), 4.4, 116, 10); X.key('up', '▲', 88, 13, false, 'One part more', by(1), 4.4, 116, 10);
    var paint = function (v) {
      lv = v; var y = at(v), g = P.grad(['#7fd8ff', '#3aa0e0', '#2472c0']), s = g.def, i, won = X.won(), help = X.teach >= 1 || X.help || won, dy = act ? H * Math.min(v, v) / r.parts * act.k : 0, yy = y + dy;
      s += D.rect(0, 108, 100, 20, '#6d6190') + D.oval(50, 108, 24, 2.2, 'rgba(30,10,40,.3)') + D.rect(x0, y0 - H - 4, w, H + 4, 'rgba(255,255,255,.26)', 3) + (v > 0.02 ? D.rect(x0 + 1, yy, w - 2, Math.max(0, y0 - yy), g.url, 1.6) + D.oval(50, yy, w / 2 - 1, 1.2, '#c5efff') : '');
      for (i = 1; i < r.parts; i++) s += D.line(x0, at(i), x0 + w, at(i), '#ffffff', 0.8, 'stroke-dasharray="2.200 1.600"'); s += D.rect(x0, y0 - H - 4, w, H + 4, 'none', 3, 'stroke="#ffffff" stroke-width="1.600"') + D.rect(x0 + 2.4, y0 - H, 1.4, H - 6, '#ffffff', 0.7, 'opacity=".55"') + D.rect(x0 - 3, y0, w + 6, 4.4, '#d8584c', 1.6) + D.rect(x0 + 1, y0 + 4, 5, 4, '#8d2f3c', 0.6) + D.rect(x0 + w - 6, y0 + 4, 5, 4, '#8d2f3c', 0.6);
      // the order: the same height, cut the way the fraction says
      if (r.order && help) { s += D.rect(x0 - 9, y0 - H, 5.4, H, '#fff8e6', 1, 'stroke="#c9964a" stroke-width=".5"') + D.rect(x0 - 8.6, y0 - H * r.order[0] / r.order[1], 4.6, H * r.order[0] / r.order[1], '#ffb347', 0.6); for (i = 1; i < r.order[1]; i++) s += D.line(x0 - 9, y0 - H * i / r.order[1], x0 - 3.6, y0 - H * i / r.order[1], '#8a5a34', 0.7); s += D.circ(x0 - 6.300, y0 - H - 7, 6, '#fff8e6', 'stroke="#c9964a" stroke-width=".6"') + D.frac(x0 - 6.3, y0 - H - 7.4, r.order[0], r.order[1], 4, INK); }
      s += D.pic('🦆', 50, yy - 3.6, 13, v > 0.02 && !act ? 'class="k-bob"' : '') + D.path('M58 ' + (y0 - 3) + 'V' + (y0 - H - 8) + 'q0 -4 5 -4h15q6 0 6 6V89', 'none', 'stroke="#ff8a9a" stroke-width="2.200"') + D.path('M58 ' + (y0 - 3) + 'V' + (y0 - H - 8) + 'q0 -4 5 -4h15q6 0 6 6V89', 'none', 'stroke="#ffffff" stroke-width="2.200" stroke-dasharray="2.400 2.800"');
      var big = act && d.v > r.ans, up = big ? act.k * 16 : 0; s += hiccup(82, 101 - up, big ? 1.3 + act.k * 0.35 : 1.3, act && act.k < 1 ? 'drink' : won ? 'happy' : big ? 'round' : 'hic', won ? 'class="k-bob" style="animation-duration:.6s"' : big ? 'class="k-bob"' : '') + D.pic(X.pick(), 15, 101, 20) + drops(15, 90, 1, won ? 'yay' : act ? 'wow' : 'idle') + street(X, 8, 116, 6.600);
      if ((X.teach >= 1 || X.help || won) && d.v > 0 && !act) s += D.circ(x0 + w + 6.6, clip(y, 44, 98), 6, '#fff8e6', 'stroke="#2472c0" stroke-width=".7"') + D.frac(x0 + w + 6.6, clip(y, 44, 98) - 0.4, d.v, r.parts, 4, '#2472c0'); V.set(s);
    };
    var slide = glide(X, function () { return d.v; }, paint), sip = function () { act = { k: 0 }; run(X, 1100, function (k) { if (act) { act.k = k; paint(d.v); } }, function () { fx.boom(st, X.won() ? 'star' : 'smoke', 84, 78, { n: 12 }); }); };
    return {
      draw: function () { B.set(''); if (!X.held) grip.rest(); if (!act) slide(); X.go(!X.demo && (d.moved || X.won()) ? [13.5, 62, 25, 11] : null, 'Drink!'); },
      point: function () { if (d.v === r.ans || !(X.teach >= 2 || X.help || (X.teach === 1 && !d.moved))) return null; return [53, clip(at(d.v), 34, 100)]; },
      miss: function () { sip(); X.say(d.v > r.ans ? 'Too much! Hiccup is a balloon now.' : 'Too little! Hic! He is still thirsty.'); X.later(4600, function () { act = null; X.say(X.askFor()); }); },
      win: function () { sip(); X.say(X.index === X.total - 1 ? 'Slurp! Hiccup is all better!' : 'Slurp! Aah! No more... hic!'); }
    };
  };

  S.shell.add('rescue', function (spec) {
    var menu = Object.keys(RIDES).filter(function (c) { return !Array.isArray(spec.crews) || spec.crews.indexOf(c) >= 0; }); if (!menu.length) K.fail('rescue', '`crews` must name truck, helicopter, boat, elephant, bike or ufo');
    var of = function (G) { return KIND[G.r.station]; };
    return K.build('rescue', spec, {
      picks: menu.map(function (c) { return RIDES[c]; }), pickKey: 'rides', pickLabel: 'Take this ride', lines: ['Pick a ride for Drops!', 'This is Hiccup. Tap him 3 times!'], intro: 'Pick a ride. Then meet Hiccup.', host: '🐶', hostLabel: 'Drops, the fire dog', emoji: '🚒', done: 'No more hiccups!', last: 'Last one. You can do it!', askSize: 4.3, cheerAt: [72, 31],
      read: function (o, name) {
        var bad = function (t) { K.fail('rescue', name + ' ' + t); }, k = KIND[o.station], q = Object.assign({}, o, { solo: /last/.test(name) }); if (!k) bad('needs a `station`: ladder, tank or hose'); if (!num(o.ans) || !num(o.trap) || o.ans === o.trap) bad('needs `ans` and a different `trap`');
        var r = k.read(q, bad); r.station = o.station; r.kind = o.station; r.ans = o.ans; r.trap = o.trap; r.unit = o.unit ? str(o.unit) : ''; return r;
      },
      data: function (G) { return of(G).data(G.r); }, say: function (G) { return of(G).say; }, action: function (G) { return of(G).action; }, height: function (G) { return of(G).height; },
      ask: function (G) { return 'Fill the tank {' + (G.r.order || []).join('/') + '} full for Hiccup!'; },
      win: function (G) { var r = G.r; return r.station === 'tank' ? 'Just right! {' + r.ans + '/' + r.parts + '} of the tank.' : 'Hiccup got his drink! It was ' + nice(r.ans) + r.unit + '.'; },
      why: function (G) { var r = G.r; return r.trap > r.ans ? 'That is too much. Read the story again.' : 'That is not enough. Read the story again.'; },
      how: function (G) { return of(G).how(G.r); }, lesson: function (G) { return of(G).lesson(G.r); }, steps: function (G, slip) { return of(G).steps(G.r, slip ? G.r.trap : G.r.ans); },
      check: function (r, d) { return KIND[r.station].value(r, d) === r.ans; }, trap: function (r, d) { return KIND[r.station].value(r, d) === r.trap; }, ready: function (r, d) { return KIND[r.station].ready(r, d); },
      scene: function (X) {
        var st = X.stage, V0 = K.view(X, 0, 26, 100, 98, 2, true), B = K.view(X, 0, 26, 100, 98, 3), V = K.view(X, 0, 26, 100, 98, 5), taps = 0, one, i;
        // fewer rides than six: put them in the middle
        for (i = 0; i < menu.length && menu.length < 6; i++) { var sp = st.sprites['pick' + (i + 1)]; if (sp) sp.moveTo(50 + (i - (menu.length - 1) / 2) * 15.4, sp.y, { jump: true }); }
        // the warm-up: meet Hiccup. Every hic pops a pan of popcorn
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 46, h: 48, x: 50, y: 68, label: 'Hiccup, the baby dragon', hand: [62, 82], onTap: function (n) { taps = n; fx.shake(st, 0.6); fx.note(st, 66, 44, 'Hic!', '#ffb02e'); fx.boom(st, 'ember', 72, 62, { n: 18 }); fx.boom(st, 'petal', 82, 74, { n: 8 + n * 8, colors: ['#fff8e0', '#ffffff', '#ffe9a8'] }); hello(true); st.after(420, function () { if (X.step() === 1) hello(false); }); } });
        var hello = function (hot) { var s = X.step() < 2 ? D.oval(50, 94, 30, 3, 'rgba(30,10,40,.25)') + hiccup(46, 92, 2.5, hot ? 'hic' : X.step() ? 'wow' : 'idle') + D.pic('🍿', 84, 86, 9 + taps * 4) : ''; V0.set(s); };
        one = KIND[X.r.station].scene(X, B, V); var draw = one.draw;
        one.draw = function () { hello(false); draw(); }; one.picked = function () { hello(false); }; var win = one.win; one.win = function () { win(); if (X.index === X.total - 1 && !X.demo) X.sk.after(1500, function () { fx.finale(X, ['#ffd45c', '#ff8a5c', '#8fe07a', '#7fd4ff']); }); };
        return one;
      }
    });
  });
})();
