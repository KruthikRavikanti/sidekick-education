/* Sidekick game shell: volcanocake. Volcano Birthday: Nana Lava is a very old volcano on a small island. It sits on core.js, look.js, pieces.js.
   Three sorts of cake stand on the table: big cakes with 100 candles, loaves with 10 and cupcakes with 1. Nana always becomes as old as the candles that burn:
   40 candles and she is a kid with a propeller cap, 4 and she sucks a pacifier, a thousand and it rains on the party.
     kind: 'light', n: 352, w: 0            the candle number 352 stands on the table and only its first digit burns (0 hundreds, 1 tens, 2 ones). Sweep the
                                            spark over the cakes until as many candles burn as that digit is worth. trap: the same count, one place off (30)
     kind: 'light', n: 434, w: [0, 2]       two digits burn
     kind: 'blow', n: 555, w: 1             555 candles burn, then the wind blows one digit out. Sweep out just the candles it was worth. trap: the place beside it
     kind: 'place', digits: [2, 6, 4], want: { 6: 60, 2: 200 }    drag the digits onto the three stands. trap: these two the other way round
     kind: 'order', n: 140                  a box holds 10 candles and lights one row of the cake. How many boxes for 140 candles? Pull boxes onto the raft, one at a time
                                            or a pallet of ten: one pallet and 4 boxes are 14. In round 1 and after a miss every box lands on its row at once.
                                            n is a full ten, 10 to 200. trap: 140 boxes, and then 140 boxes really come
     kind: 'came', n: 13                    the other way round: 13 boxes of ten came, how old is Nana? Light 1 big cake and 3 loaves: 130. trap: 13. n: 11 to 29
     kind: 'cut', n: 14                     14 boxes of ten came. Slide the cake server: 10 boxes are the hundred for the cake, the rest stay. trap: all 14. n: 11 to 19
   Round keys: kind, n, w, digits, want; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), guests (six emoji), sky ('sunset' | 'day'), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#3b2340', SKY = 'sunset', heads = 0;
  var UNIT = [100, 10, 1], NAME = ['big cakes', 'loaves', 'cupcakes'], ONE = ['big cake', 'loaf', 'cupcake'], WAX = ['#ff5d8f', '#4aa8ff', '#35c08b', '#ff9f43', '#a879f0'];
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, dig = function (n) { return [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10]; };
  var tween = function (X, ms, fn, then) { var t0 = 0; if (fx.calm) { fn(1); if (then) then(); return; } var go = function (t) { if (!X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(go); else if (then) then(); }; window.requestAnimationFrame(go); };
  var things = function (c, k) { return c + ' ' + (c === 1 ? ONE[k] : NAME[k]); };

  // ---- Nana Lava. (x, y) is the middle of her bottom edge, about 32 wide and 34 tall at size 1. age: she looks as old as this
  var nana = function (x, y, s, age, mood, o) {
    o = o || {}; var baby = age < 10, kid = age < 100, hot = age > 999, old = age >= 200, c = hot ? '#d9534f' : baby ? '#d58fb4' : kid ? '#b57aa6' : '#9a6aa0', g = P.grad([P.light(c, 0.25), c, P.dark(c, 0.25)]), l = P.grad(['#fff1a0', '#ffb02e', '#ff6a2b']), z = s * (baby ? 0.5 : kid ? 0.72 : 1), t = g.def + l.def, wow = mood === 'wow', yay = mood === 'yay';
    t += D.oval(0, 0, 18, 2, 'rgba(40,10,50,.25)') + P.glow(0, -28, hot ? 20 : 12, '#ffb02e', 0.6);
    if (old || hot) t += [[-8, -33, 4.500], [-3, -37, 5], [4, -37.500, 5], [9, -33, 4.500], [0, -33, 5]].map(function (q) { return D.circ(q[0], q[1], q[2], hot ? '#8d93ad' : '#f3f1fb'); }).join('');
    t += D.path('M-17 0q5 -5 7 -15 1.500 -9 3.500 -13h13q2 4 3.500 13 2 10 7 15 -17 3 -34 0z', g.url) + D.oval(0, -28, 6.600, 2, '#6b2f3a') + D.oval(0, -27.700, 5.400, 1.400, l.url);
    t += D.path('M-6 -28q-.6 5 -2.200 5.600 -1.500 .2 -1 -2.400 .4 -2 1 -3.400zM5.800 -28q.4 7 2 7.400 1.800 0 .8 -3.600l-1.400 -4z', l.url) + D.path('M-15.500 -1.500q3 -5 6 -1 3 -4 6 0 3 -4 6 0 3 -4 6 0 3 -3 6.500 1 -12 3 -24.500 0z', '#63b45f');
    [-4.600, 4.600].forEach(function (e) { if (yay) { t += D.path('M' + (e - 2.200) + ' -14.500q2.200 -3.400 4.400 0', 'none', 'stroke="' + INK + '" stroke-width="1"'); return; } t += D.circ(e, -15.300, wow ? 3.300 : 2.700, '#ffffff') + D.circ(e + (o.look || 0) * 0.9, -15, wow ? 1.100 : 1.500, INK) + D.circ(e + (o.look || 0) * 0.9 - 0.5, -15.600, 0.5, '#ffffff'); });
    if (!kid && !hot) t += D.circ(-4.600, -15.300, 3.900, 'none', 'stroke="#ffd45c" stroke-width=".9"') + D.circ(4.600, -15.300, 3.900, 'none', 'stroke="#ffd45c" stroke-width=".9"') + D.line(-0.800, -15.500, 0.800, -15.500, '#ffd45c', 0.900);
    t += D.oval(-9, -10.500, 2.200, 1.300, '#ff8fa8', 'opacity=".75"') + D.oval(9, -10.500, 2.200, 1.300, '#ff8fa8', 'opacity=".75"');
    if (baby) t += D.oval(0, -8.600, 4, 2.700, '#7fd4ff', 'stroke="#ffffff" stroke-width=".7"') + D.circ(0, -8.600, 1.500, '#ffd45c') + D.circ(0, -6.200, 1.600, 'none', 'stroke="#ffd45c" stroke-width=".8"');
    else t += wow ? D.oval(0, -8.300, 2.200, 2.900, '#7a2440') : D.path('M-4.500 -10q4.500 ' + (yay ? 8 : 5.500) + ' 9 0' + (yay ? 'z' : ''), yay ? '#7a2440' : 'none', 'stroke="' + INK + '" stroke-width=".9"');
    if (kid && !baby) t += D.path('M-7 -28q0 -7 7 -7t7 7z', '#ff5d5d') + D.path('M-2.300 -28q0 -7 2.300 -7t2.300 7z', '#ffd45c') + D.line(0, -35, 0, -37.500, INK, 0.900) + D.oval(-3.600, -37.800, 3.800, 1.100, '#4aa8ff') + D.oval(3.600, -37.800, 3.800, 1.100, '#35c08b');
    if (hot) t += [-9, -3, 3, 9].map(function (q, i) { return D.line(q, -28 + i % 2 * 3, q - 1.500, -23 + i % 2 * 3, '#6fc4ff', 1); }).join('');
    return '<g ' + (o.more || '') + '>' + P.at(x, y, z, t) + '</g>';
  };
  var flame = function (x, y, s) { return P.at(x, y, s, D.path('M0 0q-2 -.4 -2 -2.600 0 -1.800 2 -4.400 2 2.600 2 4.400 0 2.200 -2 2.600z', '#ff8a2b') + D.path('M0 -.3q-1 -.2 -1 -1.500 0 -1 1 -2.300 1 1.300 1 2.300 0 1.300 -1 1.500z', '#fff3a0')); };
  // a big wax digit with a wick. (x, y) is the middle of its foot, 13 tall
  var wax = function (x, y, d, on, c, o) { o = o || {}; return (on ? P.glow(x, y - 13, 9, '#ffd45c', 0.7) : '') + '<g ' + (o.more || '') + '>' + D.line(x, y - 11.500, x, y - 14.300, '#6b4a3a', 0.700) + '<g style="paint-order:stroke" stroke="' + (o.dim ? '#d5cfe0' : '#ffffff') + '" stroke-width="2.400" stroke-linejoin="round">' + K.txt(x, y - 0.600, d, 16, o.dim ? '#a79fb8' : c) + '</g>' + (on ? flame(x, y - 13.500, 0.900) : '') + (o.smoke ? D.path('M' + x + ' ' + (y - 15) + 'q-2 -2 0 -4t0 -4', 'none', 'stroke="#ffffff" stroke-width=".9" opacity=".8"') : '') + '</g>'; };
  // little candles as dots with round caps: cheap to draw, a hundred at a time
  var dots = function (x, y, cols, rows, dx, dy, c, w) { var p = '', i, j; for (j = 0; j < rows; j++) for (i = 0; i < cols; i++) p += 'M' + (x + i * dx).toFixed(2) + ' ' + (y + j * dy).toFixed(2) + 'h.01'; return p ? D.path(p, 'none', 'stroke="' + c + '" stroke-width="' + w + '"') : ''; };
  // the three sorts of cake, middle at (x, y). k 0: 100 candles, 1: 10, 2: 1
  var cake = function (k, x, y, on) {
    var s = on ? D.oval(x, y - 1, 6.200, [8, 6, 6.500][k], '#ffe27a', 'opacity=".55"') : '';
    if (k === 0) return s + D.rect(x - 4.700, y - 5.500, 9.400, 11.500, '#b5487a', 1) + D.rect(x - 4.700, y - 6.500, 9.400, 9.200, on ? '#fff0b8' : '#ffd3e4', 0.900) + dots(x - 3.870, y - 5.600, 10, 10, 0.860, 0.830, on ? '#ff7a1f' : '#c08aa6', 0.560) + K.txt(x, y + 5.400, '100', 3, '#ffffff');
    if (k === 1) return s + D.rect(x - 4.700, y - 1.200, 9.400, 5.400, '#c98238', 1.200) + D.rect(x - 4.700, y - 1.700, 9.400, 1.900, '#ffe9c4', 0.900) + dots(x - 3.870, y - 2.900, 10, 1, 0.860, 1, '#7fb4ea', 0.500) + dots(x - 3.870, y - 2.300, 10, 1, 0.860, 1, '#7fb4ea', 0.500) + (on ? dots(x - 3.870, y - 4.100, 10, 1, 0.860, 1, '#ff7a1f', 0.850) : '') + K.txt(x, y + 3.500, '10', 3.200, '#ffffff');
    return s + D.path('M' + (x - 3) + ' ' + y + 'h6l-.9 4.800h-4.200z', '#35a88b') + D.oval(x, y - 0.500, 3.600, 2, '#fff3f7') + D.line(x, y - 2, x, y - 4.300, '#4aa8ff', 0.800) + (on ? flame(x, y - 4.200, 0.500) : '') + K.txt(x, y + 4, '1', 3.200, '#ffffff');
  };
  // a flat box with ten candles in it
  var box = function (x, y, s, more) { return P.at(x, y, s, D.rect(-4.400, -6, 8.800, 12, '#3b6fc9', 1) + D.rect(-3.600, -5.200, 7.200, 5.600, '#eaf3ff', 0.600) + dots(-3, -4.300, 5, 1, 1.500, 1, '#ff7a1f', 0.900) + dots(-3, -1.900, 5, 1, 1.500, 1, '#ff7a1f', 0.900) + dots(-3, -3.300, 5, 1, 1.500, 1, '#ff8fb5', 0.900) + dots(-3, -0.900, 5, 1, 1.500, 1, '#ff8fb5', 0.900) + K.txt(0, 5, '10', 5, '#ffffff'), more); };
  // the big birthday cake seen from above: ten rows of ten holes. rows: how many are lit, of: how many rows it has, hide: a napkin lies on it
  var slab = function (x, y, w, rows, of, o) {
    o = o || {}; var d = w / 10.800, s = D.oval(x + w / 2, y + w + 2.600, w * 0.600, 2, 'rgba(40,10,50,.2)') + D.rect(x - 1.200, y + w - 1, w + 2.400, 5, '#b5487a', 1.600) + D.rect(x - 1.200, y - 1.200, w + 2.400, w + 2.400, '#ffd3e4', 1.800, 'stroke="#ffffff" stroke-width=".8"'), i;
    s += dots(x + d * 0.900, y + d * 0.900, 10, of, d, d, '#c78fac', d * 0.420);
    for (i = 0; i < Math.min(rows, of); i++) s += D.rect(x + d * 0.350, y + d * (0.460 + i), d * 10.100, d * 0.880, '#ffe27a', d * 0.440, 'opacity=".9"') + dots(x + d * 0.900, y + d * (0.900 + i), 10, 1, d, d, '#ff7a1f', d * 0.520);
    if (o.num) for (i = 0; i < Math.min(rows, of); i++) s += K.txt(x - 3.200, y + d * (1.200 + i), i + 1, 2.600, INK);
    if (o.hide) s += D.rect(x + 0.600, y + 0.600, w - 1.200, w - 1.200, '#ffffff', 1.600, 'opacity=".96"') + K.txt(x + w / 2, y + w / 2 + 3.400, '100', 9.500, '#ff5d8f') + K.txt(x + w / 2, y + w / 2 + 8, 'candles', 3.600, INK);
    return s;
  };
  var guests = function (X, y) { return (X.memo.come || []).map(function (e, i) { return D.pic(e, 95 - i * 7, y - (i % 2), 6.500, 'class="k-bob" style="animation-delay:-' + i * 0.43 + 's"'); }).join(''); };

  K.look('volcanocake', { world: 'none|none|0||bell|-2', host: '🌋', fx: 'whoosh', face: function (mood) { var id = 'vcf' + (heads += 1); return '<clipPath id="' + id + '"><circle cx="50" cy="50" r="47"/></clipPath><circle cx="50" cy="50" r="47" fill="#8fdcf2"/><g clip-path="url(#' + id + ')">' + nana(50, 98, 2.300, 482, mood === 'yay' ? 'yay' : mood === 'oh' ? 'wow' : 'calm') + '</g><circle cx="50" cy="50" r="47" fill="none" stroke="#ffffff" stroke-width="4"/>'; }, art: function (p) {
    var T = p.T, t = p.top, day = SKY === 'day', g = P.grad(day ? ['#5cc3f2', '#a9e6f7', '#fdf3cf'] : ['#5a3f9e', '#d8659a', '#ffb27a', '#ffe2a6']), sand = P.grad(['#ffe3a8', '#eebd74']), s = g.def + sand.def + D.rect(0, 0, 100, t + 36, g.url);
    s += P.sun(80, t + 9, 5.500, day ? '#ffd23f' : '#ffcf6b') + P.cloud(20, 8, 0.800, day ? '#ffffff' : '#ffd0d8') + P.cloud(62, 15, 0.550, day ? '#ffffff' : '#ffc3c8') + P.bunting(0, 1.500, 100, 13, ['#ff5d8f', '#ffd45c', '#35c08b', '#4aa8ff', '#a879f0']);
    s += P.water(0, t + 23, 100, 16, day ? '#2fb1cf' : '#6a6fd0') + D.path('M0 ' + (t + 33) + 'Q26 ' + (t + 28) + ' 52 ' + (t + 31) + 'T100 ' + (t + 30) + 'V' + T + 'H0z', sand.url);
    for (var i = 0; i < 22; i++) s += D.circ((i * 41 + 7) % 100, t + 42 + (i * 29) % 80, 0.600, '#d79f55', 'opacity=".5"');
    return s + D.pic('🌴', 95, t + 22, 17) + D.pic('🐚', 5, T - 4, 5);
  } });

  var ROWY = [70.500, 88, 104.500], CX = function (i) { return 9 + i * 10.250; };
  var cnt = function (a) { return a.reduce(function (s, v) { return s + v; }, 0); }, tot = function (v) { return cnt(v[0]) * 100 + cnt(v[1]) * 10 + cnt(v[2]); }, full = function (c) { return [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (i) { return i < c ? 1 : 0; }); };
  var boxes = function (d) { return d.p * 10 + d.b; }, pallet = function (x, y, s) { var t = D.rect(-4.100, 2, 8.200, 1, '#a9683a', 0.300), i; for (i = 0; i < 10; i++) t += D.rect(-3.950 + (i % 5) * 1.600, -2.900 + Math.floor(i / 5) * 2.450, 1.450, 2.250, '#3b6fc9', 0.250) + D.rect(-3.650 + (i % 5) * 1.600, -2.600 + Math.floor(i / 5) * 2.450, 0.850, 0.900, '#ffd9a0', 0.150); return P.at(x, y, s, t); };
  var isAged = function (n) { return n === 0 ? 'No candles at all? Nana was never born!' : 'Only ' + n + ' candles? Nana turns ' + n + '!'; };
  // the table with 9 of each cake. The finger sweeps the spark over them, and each one it touches starts to burn (or goes out)
  var table = function (X, V, o) {
    var r = X.r, d = X.d, st = X.stage, out = false, mood = 'calm', age = null, mode = 1, cur = -1, api = {};
    var back = function () { out = false; mood = 'calm'; age = null; };
    var put = function (k, i, on) { if (out) back(); if (d.v[k][i] === on || !X.started() || X.won()) return; if (o.only != null && on !== o.only) return; d.v[k][i] = on; d.moved = true; X.ask.set(X.askFor()); sound(on ? 'pop' : 'tick'); fx.boom(st, on ? 'ember' : 'smoke', CX(i), ROWY[k] - 4, { n: on ? [16, 8, 4][k] : 5 }); if (X.teach >= 1 || X.help) fx.note(st, CX(i), ROWY[k] - 8, cnt(d.v[k]) * UNIT[k], '#ffffff'); X.draw(); st.changed(); };
    [0, 1, 2].forEach(function (k) { K.hot(X, 'row' + k, CX(0), ROWY[k], 10, 14, (o.only === 0 ? 'Blow out one more: ' : 'Light one more: ') + ONE[k] + ' with ' + UNIT[k], function () { var on = o.only === 0 ? 0 : 1, i = d.v[k].indexOf(1 - on); if (i >= 0) put(k, i, on); else sound('no'); }, 9); });
    var at = function (x, y) { var k = -1, i; ROWY.forEach(function (q, j) { if (Math.abs(y - q) < [8.700, 8, 8][j]) k = j; }); i = Math.round((x - 9) / 10.250); return k < 0 || i < 0 || i > 8 ? null : k * 9 + i; };
    K.touch(st, { x: 2, y: 61, w: 96, h: 53, z: 12, on: function () { return X.started() && !X.won() && !X.demo; }, start: function (p) { var q = at(p[0], p[1]); cur = -1; mode = o.only != null ? o.only : q == null ? 1 : d.v[Math.floor(q / 9)][q % 9] ? 0 : 1; }, value: function () { return cur; }, want: at, set: function (q) { cur = q; put(Math.floor(q / 9), q % 9, mode); } });
    var paint = function () {
      [0, 1, 2].forEach(function (k) { var sp = st.sprites['row' + k], i = d.v[k].indexOf(o.only === 0 ? 1 : 0); if (sp && i >= 0 && Math.abs(sp.x - CX(i)) > 0.1) sp.moveTo(CX(i), ROWY[k], { jump: true }); });   // the button waits at the next cake
      var s = '', k, i, n = tot(d.v), dg = dig(r.n), on = o.lit ? o.lit(X.won()) : [], show = X.teach >= 1 || X.help || out || X.won();
      s += nana(18.500, 60, 0.800, X.won() ? r.n : age == null ? 482 : age, mood, { look: 1 });
      s += D.oval(62, 59, 27, 2.200, 'rgba(40,10,50,.2)') + D.rect(36, 53.500, 52, 5, '#ffffff', 2.500) + D.rect(36, 52, 52, 3.500, '#ffb3cf', 1.700);
      if (o.top) s += o.top(X.won()); else dg.forEach(function (v, j) { s += wax(47 + j * 15, 53, v, on[j], WAX[j], { dim: !on[j] && !X.won(), smoke: o.gone === j && !X.won() }); });
      for (k = 0; k < 3; k++) { s += D.rect(2.500, ROWY[k] - 8.300 + (k ? 0.600 : 0), 95, k ? 15.700 : 16.500, k % 2 ? '#fff7ea' : '#ffffff', 3, 'opacity=".93" stroke="#f0c48a" stroke-width=".6"'); for (i = 0; i < 9; i++) s += cake(k, CX(i), ROWY[k], d.v[k][i]); }
      if (show) s += D.rect(70, 25.500, 28, 7.500, '#fffdf5', 2.500, 'stroke="#f0a85a" stroke-width=".6"') + K.txt(84, 30.900, n + (n === 1 ? ' candle' : ' candles'), 3.900, INK);
      s += guests(X, 117.500); V.set(s);
    };
    return Object.assign(api, { draw: paint, over: function (n, m) { out = true; age = n; mood = m; X.draw(); }, back: back, mood: function (m) { mood = m; },
      win: function () { mood = 'yay'; var go = 0; [0, 1, 2].forEach(function (k) { for (var i = 0; i < 9; i++) if (d.v[k][i]) (function (i, w) { X.sk.after(100 + w * 90, function () { fx.boom(st, 'spark', CX(i), ROWY[k] - 4, { n: 8 }); if (w % 2 === 0) sound('pop'); }); })(i, go++); }); } });
  };
  var beside = function (w) { return w === 0 ? 1 : w === 1 ? 0 : 1; }, same = function (v, c) { return [0, 1, 2].every(function (k) { return cnt(v[k]) === c[k]; }); }, worth = function (r) { return r.w.map(function (k) { return dig(r.n)[k] * UNIT[k]; }); };

  // one step for each cake, because the button moves on to the next one
  var taps = function (c) { var out = []; c.forEach(function (n, k) { for (var i = 0; i < n; i++) out.push({ tap: 'row' + k }); }); return out; };

  var KIND = {
    // ------------------------------------------------------------------ light what the burning digit is worth
    light: {
      read: function (o, no) { var w = [].concat(o.w), g = int(o.n, 100, 999) ? dig(o.n) : null; if (!g || !w.length || w.length > 2 || !w.every(function (k) { return int(k, 0, 2) && g[k] > 0; })) no('needs `n` (100 to 999) and `w`: which digit burns (0 hundreds, 1 tens, 2 ones), not a zero'); var c = [0, 0, 0], t = [0, 0, 0]; w.forEach(function (k, i) { c[k] = g[k]; t[i ? k : beside(k)] = g[k]; }); return { n: o.n, w: w, c: c, t: t, sort: w.length > 1 ? 'two' : 'one' }; },
      data: function () { return { v: [full(0), full(0), full(0)] }; }, height: 122, action: 'Happy birthday!',
      say: function () { return 'Sweep over the cakes to light them. Touch one again to put it out.'; },
      ask: function (r) { var g = dig(r.n); return r.w.length > 1 ? 'Nana is ' + r.n + '. Two digits burn! Light all the candles they are worth.' : 'Nana is ' + r.n + '. ' + (g.filter(function (v) { return v === g[r.w[0]]; }).length > 1 ? 'Look which ' + g[r.w[0]] + ' burns!' : 'The ' + g[r.w[0]] + ' burns.') + ' Light all the candles it is worth.'; },
      win: function (r) { var g = dig(r.n); return r.w.map(function (k, i) { return (i ? 'the ' : 'The ') + g[k] + ' is worth ' + g[k] * UNIT[k]; }).join(' and ') + ' in ' + r.n + '.'; },
      why: function (r) { var g = dig(r.n), k = r.w[0]; return 'That ' + g[k] + ' stands in the ' + ['hundreds', 'tens', 'ones'][k] + '. It is worth ' + g[k] * UNIT[k] + ', not ' + g[k] * UNIT[beside(k)] + '.'; },
      tell: function (r, d) { return same(d.v, r.t) ? null : r.w.length > 1 ? 'Read the number from the back: ones, tens, hundreds.' : 'Which place is the digit in? Then count: how many of that cake?'; },
      how: function (r) { var g = dig(r.n), k = r.w[0]; return ['The ' + g[k] + ' burns. Its place is the ' + ['hundreds', 'tens', 'ones'][k] + '.', { at: 1, say: 'So light ' + g[k] + ' cakes with ' + UNIT[k] + '.' }]; },
      lesson: function (r) { var g = dig(r.n), k = r.w[0]; return ['From the back: ' + g.map(function (v, j) { return v + ' ' + ['hundred', 'ten', 'one'][j] + (v === 1 ? '' : 's'); }).reverse().join(', ') + '.', { at: 1, say: g[k] + ' ' + ['hundreds', 'tens', 'ones'][k] + ' are ' + g[k] * UNIT[k] + ' candles.' }].concat(r.w.length > 1 ? [{ at: g[k] + 1, say: 'And the ' + g[r.w[1]] + ' at the end is ' + g[r.w[1]] + ' ones.' }] : []); },
      steps: function (r, slip) { return taps(slip ? r.t : r.c); },
      check: function (r, d) { return same(d.v, r.c); }, trap: function (r, d) { return same(d.v, r.t); }, ready: function (r, d) { return d.moved && tot(d.v) > 0; },
      scene: function (X, V) {
        var r = X.r, d = X.d, B = table(X, V, { lit: function (won) { return [0, 1, 2].map(function (k) { return won || r.w.indexOf(k) >= 0; }); } }), sum = worth(r).reduce(function (a, b) { return a + b; }, 0);
        return { draw: B.draw, point: function () { if (!X.help && !X.demo) return null; for (var k = 0; k < 3; k++) if (cnt(d.v[k]) < r.c[k]) return [CX(d.v[k].indexOf(0)) + 2, ROWY[k] + 3]; return null; },
          miss: function () { var n = tot(d.v); B.over(n > sum ? 1500 : n, n > sum ? 'wow' : 'calm'); fx.boom(X.stage, 'smoke', 19, 45, { n: 14 }); X.say(n > sum ? n + ' candles? Too hot! Now it rains on the party.' : isAged(n)); if (n > sum) fx.shake(X.stage, 0.900); X.later(6000, function () { B.back(); X.say(X.askFor()); }); }, win: B.win };
      }
    },
    // ------------------------------------------------------------------ the wind blew one digit out: put out what it was worth
    blow: {
      read: function (o, no) { var g = int(o.n, 100, 999) ? dig(o.n) : null; if (!g || !int(o.w, 0, 2) || !g[o.w] || !g[beside(o.w)]) no('needs `n` (100 to 999) and `w`: which digit went out, not a zero and not beside a zero'); var c = g.slice(), t = g.slice(); c[o.w] = 0; t[beside(o.w)] = 0; return { n: o.n, w: [o.w], c: c, t: t, sort: 'blow' }; },
      data: function (r) { return { v: dig(r.n).map(full) }; }, height: 122, action: 'All blown out!',
      say: function () { return 'Be the wind! Sweep over cakes to blow them out.'; },
      ask: function (r) { return 'The wind blew out one ' + dig(r.n)[r.w[0]] + '. Blow out the candles it was worth!'; },
      win: function (r) { return 'That ' + dig(r.n)[r.w[0]] + ' was worth ' + worth(r)[0] + '. Now ' + (r.n - worth(r)[0]) + ' candles burn.'; },
      why: function (r) { var g = dig(r.n), k = r.w[0]; return 'This ' + g[k] + ' stands in the ' + ['hundreds', 'tens', 'ones'][k] + '. It was worth ' + g[k] * UNIT[k] + '.'; },
      tell: function (r, d) { return same(d.v, r.t) ? null : 'Look at the digit that smokes. Blow out all it was worth, and no more.'; },
      how: function (r) { var g = dig(r.n), k = r.w[0]; return ['The ' + g[k] + ' in the ' + ['hundreds', 'tens', 'ones'][k] + ' went out.', { at: 1, say: 'So all ' + things(g[k], k) + ' go out too.' }]; },
      lesson: function (r) { var g = dig(r.n), k = r.w[0]; return [r.n + ' is ' + g[0] * 100 + ' and ' + g[1] * 10 + ' and ' + g[2] + '.', { at: 1, say: 'The one that smokes is worth ' + g[k] * UNIT[k] + '. Blow those out.' }]; },
      steps: function (r, slip) { var c = [0, 0, 0], k = slip ? beside(r.w[0]) : r.w[0]; c[k] = dig(r.n)[k]; return taps(c); },
      check: function (r, d) { return same(d.v, r.c); }, trap: function (r, d) { return same(d.v, r.t); }, ready: function (r, d) { return d.moved; },
      scene: function (X, V) {
        var r = X.r, d = X.d, w = r.w[0], B = table(X, V, { only: 0, gone: w, lit: function () { return [0, 1, 2].map(function (k) { return k !== w; }); } }), redo = function () { d.v = dig(r.n).map(full); d.moved = false; };
        return { draw: B.draw, point: function () { if (!X.help && !X.demo) return null; var i = d.v[w].indexOf(1); return i < 0 ? null : [CX(i) + 2, ROWY[w] + 3]; },
          miss: function () { var n = tot(d.v); B.over(n, 'wow'); fx.shake(X.stage, 0.700); X.say(n + ' candles still burn. The number shows ' + (r.n - worth(r)[0]) + '! All lit again.'); X.later(4200, function () { B.back(); redo(); X.say(X.askFor()); X.stage.changed(); }); },
          win: function () { fx.boom(X.stage, 'smoke', 47 + w * 15, 40, { n: 12 }); B.win(); } };
      }
    },
    // ------------------------------------------------------------------ put the digits where they are worth this much
    place: {
      read: function (o, no) { var g = o.digits, want = o.want || {}, ks = Object.keys(want); if (!Array.isArray(g) || g.length !== 3 || !g.every(function (v, i) { return int(v, 1, 9) && g.indexOf(v) === i; })) no('needs `digits`: three different ones from 1 to 9'); if (ks.length !== 2 || !ks.every(function (k) { return g.indexOf(+k) >= 0 && UNIT.indexOf(want[k] / +k) >= 0; })) no('needs `want` for two of them, like { 6: 60, 2: 200 }'); var at = [0, 0, 0], tr; ks.forEach(function (k) { at[UNIT.indexOf(want[k] / +k)] = +k; }); var rest = g.filter(function (v) { return at.indexOf(v) < 0; })[0]; at = at.map(function (v) { return v || rest; }); if (cnt(at) !== cnt(g)) no('wants two digits in the same place'); tr = at.map(function (v) { return v === +ks[0] ? +ks[1] : v === +ks[1] ? +ks[0] : v; }); return { digits: g, want: want, ks: ks.map(Number), at: at, tr: tr, n: at[0] * 100 + at[1] * 10 + at[2], sort: 'place' }; },
      data: function () { return { s: [0, 0, 0] }; }, height: 119, action: 'Light them!',
      say: function () { return 'Drag every digit onto a stand.'; },
      ask: function (r) { return 'Make the ' + r.ks[0] + ' worth ' + r.want[r.ks[0]] + ' and the ' + r.ks[1] + ' worth ' + r.want[r.ks[1]] + '!'; },
      win: function (r) { return r.n + '! The ' + r.ks[0] + ' is worth ' + r.want[r.ks[0]] + ' and the ' + r.ks[1] + ' is worth ' + r.want[r.ks[1]] + '.'; },
      why: function (r) { var a = r.ks[0]; return 'There the ' + a + ' is worth ' + a * UNIT[r.tr.indexOf(a)] + '. ' + r.want[a] + ' means ' + a + ' ' + ['hundreds', 'tens', 'ones'][r.at.indexOf(a)] + '.'; },
      tell: function (r, d) { return d.s.join() === r.tr.join() ? null : 'First stand: hundreds. Then tens. Then ones.'; },
      how: function (r) { return ['Hundreds, tens, ones: that is how the stands go.', { at: 1, say: r.at[1] + ' tens are ' + r.at[1] * 10 + '.' }]; },
      lesson: function (r) { return ['The first stand is for hundreds: ' + r.at[0] + ' there is ' + r.at[0] * 100 + '.', { at: 1, say: 'The middle one is for tens: ' + r.at[1] + ' there is ' + r.at[1] * 10 + '.' }, { at: 2, say: 'The last one is for ones: just ' + r.at[2] + '.' }]; },
      steps: function (r, slip) { return (slip ? r.tr : r.at).map(function (v, i) { return { drag: 'w' + r.digits.indexOf(v), to: 'st' + i }; }); },
      check: function (r, d) { return d.s.join() === r.at.join(); }, trap: function (r, d) { return d.s.join() === r.tr.join(); }, ready: function (r, d) { return d.s.every(function (v) { return v > 0; }); },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, SX = [24, 50, 76], out = false, mood = 'calm', sp = [], num = function () { return d.s[0] * 100 + d.s[1] * 10 + d.s[2]; }, back = function () { out = false; mood = 'calm'; };
        SX.forEach(function (x, k) { st.zone({ id: 'st' + k, x: x - 12, y: 56, w: 24, h: 34, look: 'ghost', layout: 'free', label: 'Stand ' + (k + 1), showLabel: false, accepts: 'wax', onDrop: function (q) { q.home(); if (X.won() || !X.started()) return; X.act(function () { if (out) back(); var was = d.s.indexOf(q.value), old = d.s[k]; if (was >= 0) d.s[was] = old; d.s[k] = q.value; d.moved = true; sound('pop'); fx.boom(st, 'dust', x, 78, { n: 8 }); })(); } }).el.style.opacity = 0; });
        r.digits.forEach(function (v, i) { sp.push(X.g(st.sprite({ id: 'w' + i, html: '<svg viewBox="-8 -17 16 19" style="width:100%;height:100%;overflow:visible">' + wax(0, 0, v, false, WAX[i]) + '</svg>', w: 16, h: 19, x: 28 + i * 22, y: 108, z: 15, drag: true, kind: 'wax', value: v, label: 'Digit ' + v }))); });
        var paint = function () {
          var s = nana(50, 57, 0.800, X.won() ? r.n : out ? num() : 482, mood, {}), help = X.teach >= 1 || X.help, done = out || X.won();
          s += D.oval(50, 95, 46, 2.600, 'rgba(40,10,50,.2)') + D.rect(5, 80, 90, 14, '#ffd3e4', 4) + D.rect(5, 87, 90, 7.500, '#b5487a', 3.500); for (var i = 0; i < 15; i++) s += D.circ(9 + i * 5.850, 87, 2, '#ffd3e4');
          SX.forEach(function (x, k) { var v = d.s[k]; s += D.oval(x, 81.500, 10, 2.600, '#ffffff', 'stroke="#ff9ec1" stroke-width=".8"' + (v ? '' : ' stroke-dasharray="2 1.500"')); if (v) s += wax(x, 81.500, v, done, WAX[r.digits.indexOf(v)], { more: out && r.want[v] && r.want[v] !== v * UNIT[k] ? 'class="k-shake"' : '' }); if (done) s += K.txt(x, 92.600, v * UNIT[k], 5, '#ffffff'); else if (help) s += K.txt(x, 92.600, ['hundreds', 'tens', 'ones'][k], 4.200, '#ffffff'); });
          s += D.rect(14, 97.500, 72, 20, 'rgba(255,255,255,.55)', 4); r.digits.forEach(function (v, i) { if (sp[i]) sp[i].el.style.opacity = d.s.indexOf(v) >= 0 ? 0.250 : 1; }); V.set(s + (X.memo.come || []).map(function (e, i) { return D.pic(e, 6 + (i % 2) * 88, 104 + Math.floor(i / 2) * 7, 6.500, 'class="k-bob"'); }).join(''));
        };
        return { draw: paint, point: function () { if (!X.help && !X.demo) return null; for (var k = 0; k < 3; k++) if (d.s[k] !== r.at[k]) return [30 + r.digits.indexOf(r.at[k]) * 22, 112]; return null; },
          miss: function () { out = true; mood = 'wow'; var a = r.ks.filter(function (v) { return d.s.indexOf(v) !== r.at.indexOf(v); })[0]; fx.shake(st, 0.700); fx.boom(st, 'ember', 50, 32, { n: 22 }); X.say('Whoosh! That is ' + num() + '. The ' + a + ' is worth ' + a * UNIT[d.s.indexOf(a)] + ' there.'); X.draw(); X.later(6000, function () { back(); X.say(X.askFor()); }); },
          win: function () { mood = 'yay'; SX.forEach(function (x, k) { X.sk.after(150 + k * 260, function () { sound('pop'); fx.boom(st, 'spark', x, 68, { n: 14 }); fx.note(st, x, 58, d.s[k] * UNIT[k]); }); }); } };
      }
    },
    // ------------------------------------------------------------------ how many boxes of ten?
    order: {
      read: function (o, no) { if (!int(o.n, 10, 200) || o.n % 10) no('needs `n`: a full ten from 10 to 200'); return { n: o.n, ans: o.n / 10, t: o.n, sort: 'order' }; },
      data: function () { return { b: 0, p: 0 }; }, height: 122, action: 'Bring the boxes!',
      say: function () { return 'Pull boxes up onto the raft, one or ten at a time.'; },
      ask: function (r) { return 'Nana turns ' + r.n + '! One box holds 10 candles. How many boxes?'; },
      win: function (r) { return r.ans + (r.ans === 1 ? ' ten is ' : ' tens are ') + r.n + '.' + (r.n === 100 ? ' Ten boxes make one hundred!' : r.n === 200 ? ' Each hundred took 10 boxes.' : r.n > 100 ? ' Ten for the hundred, and ' + (r.ans - 10) + ' more.' : ''); },
      why: function (r) { return r.n + ' boxes hold 10 candles each. We need ' + r.n + ' candles, not ' + r.n + ' boxes!'; },
      tell: function (r, d) { return boxes(d) === r.t ? null : 'One box fills one row of ten. How many rows are there?'; },
      how: function (r) { return ['One box fills one row: 10 candles.', { at: 1, say: r.ans > 10 ? 'Now a row for every box that comes.' : 'Go on, until every row is full.' }]; },
      lesson: function (r) { return r.ans <= 10 ? ['Every row has 10 holes. One box fills one row.', { at: Math.max(2, r.ans - 4), say: 'Look, the cake closes up, row by row.' }, { at: r.ans, say: r.ans + ' rows, ' + r.ans + ' boxes: ' + r.n + ' candles.' }] : ['Ten boxes fill ten rows. That is a whole cake: 100.', { at: 1, say: 'Now one box for every row that is left.' }, { at: Math.floor(r.ans / 10) + r.ans % 10, say: r.n + ' has ' + r.ans + ' rows of ten. ' + r.ans + ' boxes!' }]; },
      steps: function (r, slip) { var n = slip ? r.t : r.ans, p = n > 10 ? Math.floor(n / 10) : 0, out = []; if (p) out.push({ tap: 'ten', times: p }); if (n - p * 10) out.push({ tap: 'one', times: n - p * 10 }); return out; },
      check: function (r, d) { return boxes(d) === r.ans; }, trap: function (r, d) { return boxes(d) === r.t; }, ready: function (r, d) { return boxes(d) > 0; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, rows = 0, pile = 0, out = false, mood = 'calm', hist = [], two = r.n > 100, SX = [22, 64], back = function () { out = false; rows = 0; pile = 0; mood = 'calm'; };
        var live = function () { return X.teach >= 2 || X.help || X.demo; };   // every box lands on its row at once
        var load = function (n) { return function () { if (out) back(); if (n > 1 ? d.p >= 20 : d.b >= 20) { sound('no'); X.say('The raft is full!'); return; } if (n > 1) d.p += 1; else d.b += 1; hist.push(n); d.moved = true; sound(n > 1 ? 'chop' : 'pop'); fx.fly(st, '', [SX[n > 1 ? 1 : 0], 104], [50, 80], { html: '<svg viewBox="-14 -9 28 18" style="width:100%">' + (n > 1 ? pallet(0, 0, 3) : box(0, 0, 1.250)) + '</svg>', size: n > 1 ? 22 : 14, ms: 300, high: 8 }); if (live()) fx.note(st, two ? 62 : 67, 40, '+' + 10 * n, '#ffffff'); }; };
        K.hot(X, 'one', SX[0], 105, 28, 24, 'One box with ten candles onto the raft', load(1), 9); K.hot(X, 'ten', SX[1], 105, 38, 24, 'Ten boxes onto the raft', load(10), 9);
        SX.forEach(function (x, k) { var id = k ? 'ten' : 'one', w = k ? 40 : 34; K.touch(st, { x: x - w / 2, y: 92, w: w, h: 26, z: 12, on: function () { return X.started() && !X.won(); }, up: id, left: id, right: id, tap: id }); });
        X.key('undo', '↩', 91.500, 13, false, 'Take the last ones off the raft', function () { if (out) back(); if (!hist.length) { sound('no'); return; } if (hist.pop() > 1) d.p -= 1; else d.b -= 1; d.moved = boxes(d) > 0; sound('tick'); }, 5, 104, 14);
        var paint = function () {
          var s = '', w = two ? 31 : 34, k, i, x0 = two ? 32 : 50, n = boxes(d), see = out || X.won(), full = see ? rows : live() ? Math.min(n, r.ans) : 0, spill = see ? pile : live() ? Math.min(40, Math.max(0, n - r.ans)) : 0, px = 9, py = 85.500;
          s += nana(two ? 14.500 : 21, 63, two ? 0.780 : 0.880, out ? Math.min(n * 10, 1500) : X.won() ? r.n : 482, mood, { look: 0.8 });
          for (k = 0; k < (two ? 2 : 1); k++) s += slab(x0 + k * 35, 27 + (two ? 1.500 : 0), w, Math.max(0, full - k * 10), Math.min(10, r.ans - k * 10), { num: (see || live()) && !two && !spill });
          // the raft with everything that is on it, and the sign that counts the boxes
          s += D.path('M3 90q2 -2.500 4 0t4 0 4 0 4 0 4 0 4 0 4 0 4 0 4 0 4 0 4 0 4 0 4 0 4 0 4 0 4 0 4 0 4 0 4 0 4 0 4 0 4 0 4 0', 'none', 'stroke="#2fb1cf" stroke-width="1.600"') + D.rect(4, 87, 70, 3, '#a9683a', 1.400) + D.rect(4, 87, 70, 1, '#d79a5c', 0.500);
          if (!see) { for (i = 0; i < d.p; i++) { if (px > 69) { px = 9; py -= 6.200; } s += pallet(px, py - 1.800, 1); px += 8.500; } px -= d.p ? 1.500 : 0; for (i = 0; i < d.b; i++) { if (px > 71) { px = 8; py -= 6.200; } s += box(px, py - 1.600, 0.480); px += 4.700; } }
          s += D.rect(76.500, 72.500, 21, 15.500, '#fffdf2', 3, 'stroke="#f0a85a" stroke-width=".8"') + K.txt(87, 81.200, n, 8.500, n ? '#d63d78' : '#d9bfa0') + K.txt(87, 86, n === 1 ? 'box' : 'boxes', 3.700, INK);
          // the pier: one box, or a pallet with ten of them
          s += D.rect(3, 93, 81, 25.500, 'rgba(255,253,242,.85)', 4, 'stroke="#f0c48a" stroke-width=".7"') + D.line(41, 96, 41, 116, '#f0c48a', 0.600) + box(SX[0], 103, 1.250) + K.txt(SX[0], 116.300, '1 box', 3.900, INK) + pallet(SX[1], 103.500, 3.100) + K.txt(SX[1], 116.300, '10 boxes', 3.900, INK);
          for (i = 0; i < spill; i++) s += box((i * 37 + 11) % 97 + 1, (see ? 116 : 68) - Math.floor(i / 11) * 8.400 - (i % 3) * 1.500, see ? 0.950 : 0.500);
          s += guests(X, 23.500 + 44); V.set(s);
        };
        var pour = function (n, then) { tween(X, Math.min(2200, 250 * n), function (k) { var q = Math.round(k * n); if (q !== rows) { rows = q; if (q <= 20) { sound('pop'); fx.boom(st, 'spark', 60, 30 + (q % 10) * 3, { n: 5 }); } paint(); } }, then); };
        return { draw: paint, point: function () { if (!X.help && !X.demo) return X.teach >= 2 && !d.moved ? [SX[0] + 4, 110] : null; var k = r.ans - boxes(d); return k > 9 && r.ans > 10 ? [SX[1] + 4, 110] : k > 0 ? [SX[0] + 4, 110] : k < 0 ? [93, 112] : null; },
          miss: function () { var n = boxes(d), m = n * 10; out = true; mood = 'wow'; if (m > r.n) { X.say(n + ' boxes hold ' + (m >= 1000 ? m.toLocaleString('en-US') : m) + ' candles. ' + (n > 30 ? 'Help, we are full of boxes!' : 'Too many!')); rows = r.ans; fx.shake(st, 1); tween(X, 1200, function (k) { pile = Math.round(k * Math.min(99, n - r.ans)); paint(); }); } else { mood = 'calm'; X.say(n + (n === 1 ? ' box fills ' : ' boxes fill ') + (n === 1 ? '1 row' : n + ' rows') + '. That is only ' + m + '!'); pour(n); } X.later(6400, function () { back(); X.say(X.askFor()); }); },
          win: function () { mood = 'yay'; pour(r.ans, function () { fx.boom(st, 'confetti', 65, 40, { n: 30 }); sound('ding'); }); } };
      }
    },
    // ------------------------------------------------------------------ the other way round: 13 boxes came, so how many candles are that?
    came: {
      read: function (o, no) { if (!int(o.n, 11, 29) || !(o.n % 10)) no('needs `n`: 11 to 29 boxes, not 20'); var h = Math.floor(o.n / 10), e = o.n % 10; return { n: o.n * 10, came: o.n, w: [0], c: [h, e, 0], t: [0, h, e], sort: 'came' }; },
      data: function () { return { v: [full(0), full(0), full(0)] }; }, height: 122, action: 'Happy birthday!',
      say: function () { return 'Sweep over the cakes to light them. Touch one again to put it out.'; },
      ask: function (r) { return r.came + ' boxes came, 10 candles in each. Light them all! How old is Nana?'; },
      win: function (r) { return r.came + ' tens are ' + r.n + '. ' + (r.c[0] > 1 ? 'Twenty of them make 200.' : 'Ten of them make the hundred.'); },
      why: function (r) { return r.came + ' is how many boxes came. Every box has 10 candles in it!'; },
      tell: function (r, d) { return same(d.v, r.t) ? null : 'Ten boxes light one big cake. Every other box lights one loaf.'; },
      how: function (r) { return ['One box has 10 candles, just like one loaf.', { at: 1, say: 'Ten boxes are 100: one big cake!' }]; },
      lesson: function (r) { return ['Ten boxes are 10 tens. That is 100: one big cake.', { at: r.c[0], say: (r.came - r.c[0] * 10) + ' more ' + (r.c[1] === 1 ? 'box. Light 1 loaf.' : 'boxes. Light ' + r.c[1] + ' loaves.') }, { at: r.c[0] + r.c[1], say: r.came + ' tens are ' + r.n + '.' }]; },
      steps: function (r, slip) { return taps(slip ? r.t : r.c); },
      check: function (r, d) { return same(d.v, r.c); }, trap: function (r, d) { return same(d.v, r.t); }, ready: function (r, d) { return d.moved && tot(d.v) > 0; },
      scene: function (X, V) {
        var r = X.r, d = X.d, B = table(X, V, { top: function (won) { var s = '', i, k = Math.floor(r.came / 10), help = X.help || X.demo || won; for (i = 0; i < r.came; i++) s += box(38.500 + (i % 10) * 5.200, 48.300 - Math.floor(i / 10) * 7, 0.540); if (help) for (i = 0; i < k; i++) s += D.rect(35.500, 44.600 - i * 7, 52.800, 7.200, 'none', 1.500, 'stroke="#ff5d8f" stroke-width=".8"') + K.txt(92.500, 49.800 - i * 7, '100', 3.600, '#d63d78'); return s; } });
        return { draw: B.draw, point: function () { if (!X.help && !X.demo) return null; for (var k = 0; k < 3; k++) if (cnt(d.v[k]) < r.c[k]) return [CX(d.v[k].indexOf(0)) + 2, ROWY[k] + 3]; return null; },
          miss: function () { var n = tot(d.v); B.over(n > r.n ? 1500 : n, n > r.n ? 'wow' : 'calm'); fx.boom(X.stage, 'smoke', 19, 45, { n: 14 }); X.say(n > r.n ? n + ' candles? So many did not come!' : n === r.came ? 'Only ' + n + ' candles? But ' + r.came + ' whole boxes came!' : 'Only ' + n + '? Some boxes are still shut!'); if (n > r.n) fx.shake(X.stage, 0.900); X.later(6000, function () { B.back(); X.say(X.askFor()); }); }, win: B.win };
      }
    },
    // ------------------------------------------------------------------ 14 boxes came: which of them are the hundred?
    cut: {
      read: function (o, no) { if (!int(o.n, 11, 19)) no('needs `n`: 11 to 19 boxes'); return { n: o.n, left: o.n - 10, sort: 'cut' }; },
      data: function () { return { k: 0 }; }, height: 119, action: 'On the cake!',
      say: function () { return 'Slide the cake server along the boxes. Pink ones go on the cake.'; },
      ask: function (r) { return r.n + ' boxes of 10 came. Put 1 hundred on the cake. Keep the rest!'; },
      win: function (r) { return r.n + ' tens are 1 hundred and ' + (r.left === 1 ? '1 ten' : r.left + ' tens') + '.'; },
      why: function (r) { return 'Ten boxes of 10 are 100 already. All ' + r.n + ' are ' + r.n * 10 + '!'; },
      tell: function (r, d) { return d.k === r.n ? null : 'One box is 10. Count by tens until you say 100.'; },
      how: function () { return ['Count by tens: 10, 20, 30 ...', { at: 9, say: 'Ten boxes are 100. Stop there!' }]; },
      lesson: function (r) { return ['One box is 10. Two boxes are 20.', { at: 6, say: 'Go on: 70, 80, 90 ...' }, { at: 10, say: 'Ten tens are 1 hundred. ' + (r.left === 1 ? '1 ten stays.' : r.left + ' tens stay.') }]; },
      steps: function (r, slip) { return [{ tap: 'more', times: slip ? r.n : 10 }]; },
      check: function (r, d) { return d.k === 10; }, trap: function (r, d) { return d.k === r.n; }, ready: function (r, d) { return d.k > 0; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, W = 90 / r.n, rows = 0, out = false, mood = 'calm', back = function () { out = false; rows = 0; mood = 'calm'; }, BY = 85, ex = function () { return 5 + d.k * W; };
        var set = function (k) { if (k < 0 || k > r.n || k === d.k) return; if (out) back(); d.k = k; d.moved = true; sound('tick'); if (X.teach >= 1 || X.help) fx.note(st, Math.max(8, ex() - W / 2), BY - 12, k * 10); };
        X.key('less', '◀', 14, 20, false, 'One box less on the cake', function () { set(d.k - 1); }, 5, 110, 11); X.key('more', '▶', 86, 20, false, 'One more box on the cake', function () { set(d.k + 1); }, 5, 110, 11);
        K.touch(st, { x: 2, y: 71, w: 96, h: 32, z: 12, dir: 'h', on: function () { return X.started() && !X.won(); }, value: function () { return d.k; }, want: function (x) { return Math.max(0, Math.min(r.n, Math.round((x - 5) / W))); }, inc: 'more', dec: 'less', at: function () { return [Math.max(5, Math.min(95, ex())), 99]; } });
        var paint = function () {
          var s = '', i, x = ex(), help = X.teach >= 1 || X.help, done = out || X.won(); s += nana(21, 65, 0.900, out ? d.k * 10 : X.won() ? 100 : 482, mood, { look: 0.8 }) + slab(52, 27, 34, rows, 10, { hide: !done });
          s += D.rect(2, 72, 96, 23, 'rgba(255,255,255,.75)', 3, 'stroke="#f0c48a" stroke-width=".6"'); if (d.k) s += D.rect(4, 73.500, x - 4, 20, '#ff9ec1', 2.500);
          for (i = 0; i < r.n; i++) { if (done && i < d.k) continue; s += '<g transform="translate(' + (5 + (i + 0.500) * W).toFixed(2) + ' ' + (BY - 2) + ') scale(' + (W / 9.200).toFixed(3) + ' ' + Math.min(1.150, W / 9.200 * 1.600).toFixed(3) + ')">' + box(0, 0, 1) + '</g>'; }
          s += D.line(x, 73, x, 96, '#8a90a8', 1.400) + D.path('M' + (x - 3) + ' 72h6l-3 5z', '#c9cfe0', 'stroke="#8a90a8" stroke-width=".5"') + D.rect(x - 1.800, 95, 3.600, 9, '#c23b5a', 1.800);
          if (d.k > 0) s += K.txt(Math.max(18, 5 + d.k * W / 2), 92.800, 'on the cake', 3.400, '#8f1f4f'); if (d.k < r.n - 2) s += K.txt((x + 95) / 2, 92.800, 'stay', 3.400, INK);
          if (help && d.k && !done) s += D.rect(39, 104.500, 22, 9, '#fffdf5', 3, 'stroke="#f0a85a" stroke-width=".6"') + K.txt(50, 111, d.k * 10, 6, INK);
          s += guests(X, 68); V.set(s);
        };
        var pour = function (n, then) { tween(X, 160 * n + 100, function (k) { var q = Math.round(k * n); if (q !== rows) { rows = q; sound('pop'); fx.boom(st, 'spark', 69, 29 + Math.min(10, q) * 3, { n: 5 }); paint(); } }, then); };
        return { draw: paint, point: function () { if (!X.help && !X.demo && (!X.teach || d.moved)) return null; return d.k < 10 ? [88, 113] : d.k > 10 ? [16, 113] : null; },
          miss: function () { var k = d.k; out = true; mood = k > 10 ? 'wow' : 'calm'; if (k > 10) { X.say('The cake is full after 10 boxes! ' + (k - 10 === 1 ? 'One falls' : k - 10 + ' fall') + ' in the sea.'); pour(10, function () { for (var i = 10; i < k; i++) (function (i) { X.sk.after((i - 10) * 140, function () { sound('toot'); fx.fly(st, '', [84, 40], [104, 58 + i], { html: '<svg viewBox="-6 -8 12 16">' + box(0, 0, 1) + '</svg>', size: 11, ms: 800, high: 14, spin: 300, then: function () { fx.boom(st, 'splash', 97, 58, { n: 10 }); } }); }); })(i); }); } else { X.say(k === 1 ? 'Only 1 row burns. That is 10, not a hundred yet!' : 'Only ' + k + ' rows burn. That is ' + k * 10 + ', not a hundred yet!'); pour(k); } X.draw(); X.later(6600, function () { back(); X.say(X.askFor()); }); },
          win: function () { mood = 'yay'; pour(10, function () { fx.boom(st, 'confetti', 69, 42, { n: 30 }); sound('ding'); }); } };
      }
    }
  };

  S.shell.add('volcanocake', function (spec) {
    var of = function (G) { return KIND[G.r.kind]; }; SKY = spec.sky || 'sunset';
    return K.build('volcanocake', spec, {
      picks: ['🦀', '🐢', '🦜', '🐙', '🦩', '🐧'], pickKey: 'guests', pickLabel: 'This guest comes first', lines: ['Who comes to the party first?', 'Nana wants to blow. Tap her 3 times!'], intro: 'Pick the first guest. Then tap Nana 3 times!',
      host: '🌋', hostLabel: 'Nana Lava', emoji: '🌋', done: 'Happy birthday, Nana Lava!', last: 'Last one. You can do it!', askSize: 4.150, cheerAt: [50, 50],
      read: function (o, nm) { var no = function (t) { fail('volcanocake', nm + ' ' + t); }, k = KIND[o.kind], r; if (!k) no('needs `kind`: ' + Object.keys(KIND).join(', ')); r = k.read(o, no); r.kind = o.kind; return r; },
      like: function (r) { return r.kind + ' ' + r.sort; },
      data: function (G) { return of(G).data(G.r); }, say: function (G) { return of(G).say(G.r); }, ask: function (G) { return of(G).ask(G.r); }, action: function (G) { return of(G).action; }, win: function (G) { return of(G).win(G.r); }, why: function (G) { return of(G).why(G.r); }, tell: function (G, d) { return of(G).tell(G.r, d); }, height: function (G) { return of(G).height; },
      how: function (G) { return of(G).how(G.r); }, lesson: function (G) { return of(G).lesson(G.r); }, steps: function (G, slip) { return of(G).steps(G.r, slip); }, check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready(r, d); },
      scene: function (X) {
        var V = K.view(X, 0, 24, 100, 100, 3), H = KIND[X.r.kind].scene(X, V), win = H.win, toy = function (m) { return '<svg viewBox="-24 -44 48 47" style="pointer-events:none;width:100%;height:100%;overflow:visible">' + nana(0, 0, 1.050, 482, m) + '</svg>'; };
        X.play({ html: toy('calm'), w: 58, h: 57, x: 50, y: 68, label: 'Nana Lava', hand: [57, 62], onTap: function (k, s) { X.sk.after(10, function () { s.set({ html: toy(k < 3 ? 'wow' : 'yay'), w: 58, h: 57 }); }); sound(k < 3 ? 'toot' : 'ding'); fx.boom(X.stage, 'ember', 50, 48, { n: 14 + k * 12 }); fx.boom(X.stage, 'smoke', 50, 46, { n: 4 }); fx.punch(X.stage, 50, 66, 1.030); } });
        var V0 = K.view(X, 0, 24, 100, 100, 3, true), draw = H.draw; H.draw = function () { V0.set(X.step() === 0 ? nana(50, 92, 1.350, 482, 'calm') : ''); draw(); };
        H.picked = function () { var s = X.stage.sprites.play; if (s) s.set({ html: toy('calm'), w: 58, h: 57 }); };
        H.win = function () { win(); if (!X.demo) X.memo.come = (X.memo.come || []).concat([X.PICKS[(X.memo.kind + (X.memo.come || []).length) % X.PICKS.length]]).slice(0, 5); if (X.solo) fx.finale(X, ['#ff5d8f', '#ffd45c', '#4aa8ff', '#35c08b']); };
        return H;
      }
    });
  });
})();
