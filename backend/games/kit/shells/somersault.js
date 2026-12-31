/* Sidekick game shell: somersault. Somersault House: a house that moves by tumbling over, side by side, while Uncle Snooze the sloth sleeps in his bath. It sits on core.js, look.js, pieces.js.
   Every side of the house lies on the lawn once in one whole somersault, so the lawn for one somersault is as long as the perimeter. The house rolls until the lawn ends, whatever the child built:
   the pose at the end is worked out side by side, never made up.
     kind: 'lawn', house: [6, 4]          a house 6 wide and 4 tall. Push the roll of lawn out. trap: 6 + 4 = 10, and the house stands on its head
     kind: 'lawn', house: [4, 5, 6]       a tent with three sides (the first one lies on the ground). trap: the first two sides, and the tent lies on its side
     kind: 'lawn', house: [6]             a square house, only one side has its number. trap: 6 + 6
     by: 4 (with 'lawn')                  every mark on the road is worth 4, so house: [20, 12] fits (all sides must be in the table of 4). 2, 3, 4, 5 or 10
     kind: 'grow', lawn: 30, wide: 5      the lawn lies there. The house is 5 wide: pull the roof up until ONE somersault uses up the lawn. trap: 30 / 5 = 6, as if 30 was the rooms inside
     kind: 'grow', lawn: 24, tall: 8      the same with a house 8 tall: pull the wall out. trap: 24 / 8 = 3
     kind: 'grow', lawn: 36, square: true     pull the corner, all sides grow. trap: 6, because 6 x 6 = 36
   Limits: a lawn of 8 to 34 marks for 'lawn' (times `by`), 10 to 40 for 'grow', house sides 2 to 12, whole numbers.
   Round keys: kind and the ones above; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), toys (six emoji for the garden), time ('day' | 'evening'), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#3f2a4d', TIME = 'day', BY = 1, GY = 88, X0 = 9.5;
  // wall, dark trim, wallpaper stripe
  var WALL = [['#ff8f7a', '#c9503f', '#ffd9cc'], ['#6fc3e8', '#2f83ad', '#d8f1fb'], ['#ffc64d', '#cf8a14', '#fff0c4'], ['#b99af0', '#7c57bd', '#ece2ff'], ['#7ed6a5', '#36946a', '#d9f7e6']];
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, f2 = function (v) { return Math.round(v * 100) / 100; }, clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var tween = function (X, ms, fn, then) { var t0 = 0; if (fx.calm) { fn(1); if (then) then(); return; } var go = function (t) { if (!X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(go); else if (then) then(); }; window.requestAnimationFrame(go); };
  var many = function (id, n) { var out = []; for (var i = 0; i < n; i++) out.push({ tap: id }); return out; };

  // ---- the rolling. sides: how long each side is, the first one on the ground. Corners go round against the clock from the bottom left, y up is minus
  var corners = function (sd) {
    if (sd.length === 4) return [[0, 0], [sd[0], 0], [sd[0], -sd[1]], [0, -sd[1]]];
    var a = sd[0], b = sd[1], c = sd[2], x = (a * a + c * c - b * b) / (2 * a); return [[0, 0], [a, 0], [x, -Math.sqrt(c * c - x * x)]];
  };
  var turns = function (V) { var n = V.length, dir = V.map(function (p, i) { var q = V[(i + 1) % n]; return Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI; }); return dir.map(function (a, i) { return ((a - dir[(i + 1) % n]) % 360 + 360) % 360; }); };
  // the house rolls until the lawn ends: k sides have touched the grass. flat: the lawn ended just where a side ended. Else it hangs over the edge
  var trip = function (sd, n) { var x = 0, k = 0, N = sd.length, at = [0]; while (x + sd[k % N] <= n && k < 40) { x += sd[k % N]; k += 1; at.push(x); if (x === n) return { k: k, flat: true, at: at, sides: N, up: k % N === 0 }; } return { k: k, flat: false, at: at, sides: N, over: x + sd[k % N] - n, up: false }; };
  // where a house is while it tips from its side k to the next one. m: how far over, 0 to 1
  var pose = function (sd, at, k, m, s) { var V = corners(sd), T = turns(V), N = sd.length, rot = 0, i, p = V[(k + 1) % N], px = (at[k] == null ? 0 : at[k]) + sd[k % N]; for (i = 0; i < k; i++) rot += T[i % N]; rot += T[k % N] * m; return 'translate(' + f2(X0 + px * s) + ' ' + GY + ') rotate(' + f2(rot) + ') translate(' + f2(-p[0] * s) + ' ' + f2(-p[1] * s) + ')'; };

  // ---- Uncle Snooze. mood: sleep, happy (hangs there and likes it), wow
  var sloth = function (x, y, r, mood) {
    var k = r / 6, eye = function (e) { return mood === 'sleep' ? D.path('M' + (e - 1) + ' -.4q1 1.100 2 0', 'none', 'stroke="' + INK + '" stroke-width=".7"') : D.circ(e, -0.300, 1.050, '#ffffff') + D.circ(e + 0.100, -0.200, 0.650, INK); };
    return P.at(x, y, k, D.oval(0, 0.300, 6, 5.600, '#9a7657') + D.path('M-3.400 -4.500q3.400 -2.600 6.800 0', 'none', 'stroke="#7d5c41" stroke-width="1.300"') + D.oval(0, 0.700, 4.900, 4.300, '#f6e6cd') + D.oval(-2.500, 0.200, 1.900, 1.350, '#7d5c41', 'transform="rotate(24 -2.500 .2)"') + D.oval(2.500, 0.200, 1.900, 1.350, '#7d5c41', 'transform="rotate(-24 2.500 .2)"')
      + eye(-2.200) + eye(2.200) + D.oval(0, 1.600, 1, 0.700, INK) + D.path('M-1.900 2.700q1.900 ' + (mood === 'sleep' ? 1.100 : 2.100) + ' 3.800 0', mood === 'happy' ? '#c4606d' : 'none', 'stroke="' + INK + '" stroke-width=".5"'));
  };
  var arm = function (x, y, k) { return P.at(x, y, k, D.path('M0 0v3.200', 'none', 'stroke="#9a7657" stroke-width="2.200"') + D.path('M-.700 3.400v1M0 3.600v1M.700 3.400v1', 'none', 'stroke="#f6e6cd" stroke-width=".5"')); };
  // his bath, q wide, standing on (x, y). dry: the water has gone
  var bath = function (x, y, q, mood, dry) {
    var k = q / 16; return P.at(x, y, k, (dry ? '' : D.oval(0, -7.200, 7, 1.100, '#8fdcf5')) + sloth(-2.800, -9.300, 3.700, mood) + (dry ? '' : D.circ(3, -8, 1.300, '#ffffff') + D.circ(4.800, -7.900, 1, '#ffffff') + D.circ(1.400, -7.700, 0.900, '#ffffff'))
      + D.path('M-8 -7.400h16q-.300 6 -4 6h-8q-3.700 0 -4 -6z', '#ffffff', 'stroke="#c9c3dd" stroke-width=".5"') + D.rect(-8.600, -8, 17.200, 1.300, '#ffffff', 0.650, 'stroke="#c9c3dd" stroke-width=".4"') + D.circ(-5, -0.800, 0.800, '#d9a441') + D.circ(5, -0.800, 0.800, '#d9a441') + arm(-5.300, -7.700, 0.700) + arm(0, -7.700, 0.700));
  };
  // a house in stage units, bottom left at 0, 0. sd: sides, s: one step. o: coat, mood, dry, stain [how many sides are green], windows
  var house = function (sd, s, o) {
    var V = corners(sd).map(function (p) { return [p[0] * s, p[1] * s]; }), C = WALL[o.coat % WALL.length], tri = sd.length === 3, w = sd[0] * s, h = tri ? -V[2][1] : sd[1] * s, id = 'sh' + (house.n = (house.n || 0) + 1), i, d = '', t = Math.min(0.900, s * 0.300), out = '<clipPath id="' + id + '"><polygon points="' + V.map(function (p) { return f2(p[0]) + ',' + f2(p[1]); }).join(' ') + '"/></clipPath>', q;
    out += D.poly(V, C[2]) + '<g clip-path="url(#' + id + ')">'; for (i = 0; i < 9; i++) d += 'M' + f2(w * (i + 0.500) / 9) + ' 0V' + f2(-h); out += D.path(d, 'none', 'stroke="' + C[0] + '" stroke-width="' + f2(w / 26) + '" opacity=".28"');
    if (o.windows) {   // one window for every room of one step by one step
      d = ''; var e = ''; for (i = 0; i < sd[0]; i++) for (var j = 0; j < sd[1]; j++) d += 'M' + f2((i + 0.260) * s) + ' ' + f2(-(j + 0.760) * s) + 'h' + f2(s * 0.480) + 'v' + f2(s * 0.500) + 'h' + f2(-s * 0.480) + 'z';
      out += D.rect(0, -h, w, h, C[0], 0, 'opacity=".55"') + D.path(d, '#fff3b8', 'stroke="' + C[1] + '" stroke-width=".25"') + e; q = Math.min(w * 0.620, h * 0.620, 11); out += D.rect(w / 2 - q / 2, -h / 2 - q * 0.420, q, q * 0.840, C[2], 1, 'stroke="' + C[1] + '" stroke-width=".5"') + bath(w / 2, -h / 2 + q * 0.360, q * 0.780, o.mood, o.dry);
    } else {
      q = tri ? Math.min(w * 0.460, h * 0.620) : Math.min(w * 0.560, h * 1.050); var bx = tri ? (V[0][0] + V[1][0] + V[2][0]) / 3 : w * 0.420;
      if (!tri) { out += D.rect(0, -h * 0.090, w, h * 0.090, '#b9825a') + (w > h * 1.150 ? D.rect(w * 0.780, -h * 0.780, w * 0.150, h * 0.360, '#bfe9fb', 0.500, 'stroke="' + C[1] + '" stroke-width=".5"') : '') + D.line(w * 0.200, -h, w * 0.200, -h * 0.850, C[1], 0.400) + D.path('M' + f2(w * 0.200 - h * 0.080) + ' ' + f2(-h * 0.760) + 'q' + f2(h * 0.080) + ' ' + f2(-h * 0.180) + ' ' + f2(h * 0.160) + ' 0z', '#ffd84d'); }
      out += bath(bx, tri ? -0.300 : -h * 0.060, q, o.mood, o.dry);
    }
    out += '</g>' + D.poly(V, 'none', 'stroke="' + C[1] + '" stroke-width="' + f2(t * 1.500) + '"');
    if (!tri) out += D.line(V[3][0], V[3][1], V[2][0], V[2][1], C[1], t * 2.400);
    (o.stain ? sd : []).forEach(function (L, k) { if (k >= o.stain) return; var a = V[k], b = V[(k + 1) % sd.length], ux = (b[0] - a[0]) / (L * s), uy = (b[1] - a[1]) / (L * s), n, gr = ''; for (n = 0; n < L * s - 0.500; n += 1.700) gr += 'M' + f2(a[0] + ux * (n + 0.300)) + ' ' + f2(a[1] + uy * (n + 0.300)) + 'l' + f2(ux * 0.400 - uy * 0.900) + ' ' + f2(uy * 0.400 + ux * 0.900); out += D.line(a[0], a[1], b[0], b[1], '#3fa34d', 1) + D.path(gr, 'none', 'stroke="#57c063" stroke-width=".5"'); });
    return out;
  };
  // the number of a side, just outside of it. big: the size of the disk
  var tag = function (sd, s, k, txt, big, hot) { var V = corners(sd), a = V[k], b = V[(k + 1) % sd.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, x = (a[0] + b[0]) / 2 * s + nx * (big + 1.800), y = (a[1] + b[1]) / 2 * s + ny * (big + 1.800); return D.circ(x, y, big, hot || '#ffffff', 'stroke="' + INK + '" stroke-width=".5"') + K.txt(x, y + big * 0.520, txt, big * 1.450, INK); };

  // ---- the ground. n steps of lawn, road: how many steps can be seen, s: one step
  var ground = function (n, road, s, o) {
    var i, d = '', q = 1 / Math.min(1, o && o.z || 1), out = D.rect(-60, GY, 300, 60, TIME === 'evening' ? '#8a5b4c' : '#c08a5e') + D.rect(-60, GY, 300, 1, TIME === 'evening' ? '#6f463b' : '#a26f45'), y = GY + 2.400;
    for (i = 0; i < 16; i++) d += 'M' + f2((i * 37 + 11) % 100) + ' ' + f2(GY + 9 + (i * 23) % 21) + 'h1.600'; out += D.path(d, 'none', 'stroke="rgba(60,30,20,.25)" stroke-width="1"');
    for (i = 0; i < n; i++) out += D.rect(X0 + i * s, GY, s + 0.050, 2.600, i % 2 ? '#58b955' : '#7bd06b'); d = ''; for (i = 0; i < n * s; i += 1.100) d += 'M' + f2(X0 + i + 0.300) + ' ' + GY + 'l' + (i % 2 > 1 ? '.3' : '-.2') + ' -1.300'; if (d) out += D.path(d, 'none', 'stroke="#4aa84b" stroke-width=".5"');
    d = ''; for (i = 0; i <= road; i++) d += 'M' + f2(X0 + i * s) + ' ' + f2(y + 0.600) + 'v' + (i % 5 ? 1.100 : 2.200); out += D.path(d, 'none', 'stroke="#fff3dc" stroke-width=".45"'); if (!o || !o.bare) for (i = 0; i <= road; i += 5) out += K.txt(X0 + i * s, y + 2.900 + 3.400 * Math.min(q, 1.300), i * BY, 3.500 * Math.min(q, 1.300), '#fff3dc'); return out;
  };
  // the roll of lawn, r big, and what is written on it
  var turf = function (x, r) { var d = 'M' + f2(x) + ' ' + f2(GY - r), i, a, q; for (i = 1; i <= 40; i++) { a = i / 40 * Math.PI * 5; q = r * 0.860 * (1 - i / 44); d += 'L' + f2(x + Math.sin(a) * q) + ' ' + f2(GY - r - Math.cos(a) * q); } return D.circ(x, GY - r, r, '#58b955') + D.circ(x, GY - r, r * 0.860, '#a9764a') + D.path(d, 'none', 'stroke="#6cc95f" stroke-width="' + f2(r * 0.150) + '"') + D.circ(x, GY - r, r, 'none', 'stroke="#3c8f45" stroke-width=".5"'); };
  var pill = function (x, y, t, w) { x = clamp(x, w / 2 + 1, 99 - w / 2); return D.rect(x - w / 2, y - 3.700, w, 7.200, '#ffffff', 3.600, 'stroke="' + INK + '" stroke-width=".5"') + K.txt(x, y + 1.500, t, 4.200, INK); };
  // the garden where the house wants to stand
  var garden = function (x, w, toy) { return D.rect(x, GY - 0.200, w, 2.900, '#d8d2e4', 0.800) + D.rect(x, GY - 0.200, w, 1, '#f4f0fb', 0.500) + (toy ? D.pic('📫', x + w + 3, GY - 3.200, 6.600) + D.pic(toy, x + w + 8, GY - 2, 4.200) : ''); };

  K.look('somersault', { world: 'none|none|0||wood|1', host: '🐻', fx: 'thud',
    face: function (mood) { return '<circle cx="50" cy="50" r="47" fill="#cdeee6"/>' + D.path('M14 66h72q-2 26 -22 27h-28q-20 -1 -22 -27z', '#ffffff') + sloth(50, 47, 28, mood === 'oh' ? 'wow' : mood === 'yay' ? 'happy' : 'sleep') + D.circ(26, 70, 7, '#ffffff', 'stroke="#d8eef6" stroke-width="1"') + D.circ(72, 71, 9, '#ffffff', 'stroke="#d8eef6" stroke-width="1"') + D.circ(60, 75, 6, '#ffffff', 'stroke="#d8eef6" stroke-width="1"'); },
    art: function (p) {
      var T = p.T, eve = TIME === 'evening', sky = P.grad(eve ? ['#5a4a8f', '#d97b93', '#ffd3a1'] : ['#86d3f2', '#cdeefb', '#fff6da']), g = p.top + GY, a = P.grad(eve ? ['#7a6db0', '#665a9c'] : ['#a7dfc3', '#8ed0ae']), b = P.grad(eve ? ['#5d8f86', '#4a7a72'] : ['#8edb8a', '#69c275']), s = sky.def + a.def + b.def + D.rect(0, 0, 100, T, sky.url), i;
      s += eve ? P.moon(9, 62, 4.500) : P.sun(9, 63, 4); s += P.cloud(24, 58, 0.700) + P.cloud(67, 48, 0.650) + P.cloud(94, 60, 0.800);
      s += D.path('M0 ' + (g - 26) + 'q18 -14 38 -3t34 -5 28 2V' + (g + 1) + 'H0z', a.url) + D.path('M0 ' + (g - 12) + 'q26 -11 52 -3t48 -3V' + (g + 1) + 'H0z', b.url);
      for (i = 0; i < 6; i++) s += P.pine([4, 13, 57, 72, 80, 97][i], g - [16, 18, 17, 20, 19, 17][i], [0.500, 0.380, 0.400, 0.520, 0.360, 0.480][i], eve ? '#3e6f6b' : '#4aa583');
      s += P.bush(30, g - 1, 0.600, eve ? '#4f8a78' : '#5fbf63') + P.bush(92, g - 1, 0.800, eve ? '#4f8a78' : '#5fbf63') + D.rect(0, g, 100, T - g, eve ? '#8a5b4c' : '#c08a5e'); return s;
    } });

  // how long each side was, laid one after the other under the road
  var bars = function (at, k, s, z) { var out = '', i, L, q = 1 / Math.min(1, z || 1); for (i = 0; i < k; i++) { L = at[i + 1] - at[i]; out += D.rect(X0 + at[i] * s + 0.200, GY + 7 + 3 * q, L * s - 0.400, 3.800 * q, WALL[(i + 1) % 5][0], 0.900, 'stroke="' + INK + '" stroke-width=".3"') + K.txt(X0 + (at[i] + L / 2) * s, GY + 7 + 6 * q, L * BY, 3.200 * q, INK); } return out; };

  // the houses that have arrived stand on the far hill
  var village = function (X) { return (X.memo.town || []).map(function (q, i) { var s = 7 / Math.max(q.sd[0], q.sd[1], q.sd[2] || 0); return P.at(91 - i * 13.500, 78 - (i % 2) * 2.200, 1, house(q.sd, s, { coat: q.coat, mood: 'sleep' }) + D.pic('🌻', -2, -1.600, 3.600)); }).join(''); };

  // ---- both sorts of round roll the same way
  var roller = function (X, V, o) {
    var r = X.r, st = X.stage, coat = X.index, run = null, me = { stain: 0 }, toy = X.pick();
    var s = o.s, base = function () { return o.sides(); };
    // the camera: the ground stays where it is, and it comes closer to the house
    var cam = function (z, cx, body) { return '<g transform="translate(' + f2(50 - cx * z) + ' ' + f2(GY - GY * z) + ') scale(' + f2(z) + ')">' + body + '</g>'; };
    var mid = function (sd, at, k, m) { return X0 + ((at[k] || 0) + sd[k % sd.length] * (0.500 + 0.500 * m) + sd[(k + 1) % sd.length] * 0.500 * m) * s; };
    me.running = function () { return run; };
    me.clear = function () { run = null; };
    me.paint = function (extra) {
      var sd = base(), n = o.lawn(), out = '';
      if (!run) { V.set(village(X) + ground(n, o.road, s) + '<g transform="translate(' + X0 + ' ' + GY + ')">' + house(sd, s, { coat: coat, mood: 'sleep', windows: o.windows, stain: X.help || X.demo ? me.stain : 0 }) + '</g>' + (extra || '') + (X.demo ? bars(trip(sd, n).at, Math.min(trip(sd, n).k, sd.length), s) : X.help && me.last ? bars(me.last.at, Math.min(me.last.k, sd.length), s) : '')); return; }
      var T = run.T, over = run.done, wet = run.k + run.m >= 1.500 && !X.won(), z = run.z, cx = run.cx || clamp(mid(sd, T.at, run.k, run.m), 50 / z, 1e3), i;
      out += ground(n, Math.max(o.road, n + 14), s, { z: z }) + garden(X0 + n * s, sd[T.k % sd.length] * s, toy);
      // each side leaves its number under the road
      out += bars(T.at, Math.min(T.at.length - 1, run.k + (run.m > 0.500 ? 1 : 0)), s, z);
      out += '<g transform="' + pose(sd, T.at, run.k, run.m, s) + '">' + house(sd, s, { coat: coat, mood: !over ? 'sleep' : T.up && T.k === T.sides ? 'sleep' : 'happy', dry: over && !T.up || run.k >= 2 && !X.won() && !(T.up && T.k === T.sides), windows: o.windows, stain: Math.min(T.sides, run.k + (run.m > 0.500 ? 1 : 0)) }) + '</g>';
      if (over && !T.up) { var w = sd[T.k % sd.length] * s, px = X0 + n * s + w / 2; out += D.oval(px, GY + 0.100, w * 0.600 + 1.500, 1.100, '#8fdcf5') + D.oval(px - w * 0.200, GY - 0.100, w * 0.160, 0.300, '#ffffff', 'opacity=".8"') + D.pic('🦆', px + w * 0.500 + 1.500, GY - 1.700, 3.800, 'class="k-bob"'); }
      if (over && X.won()) { var top = pose(sd, T.at, run.k, run.m, s); out += D.pic('💤', X0 + (n + sd[0] * 0.500) * s + 3, GY - o.high() * s - 3, 4.200, 'class="k-bob"'); }
      V.set(cam(z, cx, out));
    };
    me.go = function (then) {
      var sd = base(), T = trip(sd, o.lawn()), far = Math.max.apply(null, sd) * s, z1 = clamp(40 / far, 1, 1.900), k = 0; run = { T: T, k: 0, m: 0, z: 1, done: false }; X.busy = true; sound('pop');
      var end = function () {
        run.done = true; X.busy = false; me.stain = Math.min(T.sides, T.k); me.last = T; me.paint(); if (then) then(T);
        // the camera steps back, so that all the sides can be read along the road
        var mine = run, z0 = run.z, c0 = clamp(mid(sd, T.at, run.k, run.m), 50 / z0, 1e3), wide = X0 + (o.lawn() + sd[T.k % sd.length]) * s + 13, z2 = clamp(100 / wide, 0.7, z0), c2 = 50 / z2; X.sk.after(fx.calm ? 0 : 1100, function () { if (run !== mine) return; tween(X, 700, function (q) { if (run !== mine) return; q = q * q * (3 - 2 * q); run.z = z0 + (z2 - z0) * q; run.cx = c0 + (c2 - c0) * q; me.paint(); }); });
      };
      var step = function () {
        var last = k === T.k; if (last && T.flat) { end(); return; }
        run.k = k; var to = last ? 0.300 : 1;   // the lawn ends under this side: it only tips over the edge
        tween(X, last ? 520 : k < 4 ? 520 : 330, function (q) { run.m = to * (last ? Math.sin(q * Math.PI * 2.500) * (1 - q) * 0.350 + q : q * q * (1.400 - 0.400 * q)); run.z = Math.min(z1, run.z + 0.035); me.paint(); }, function () {
          if (last) { run.m = to; end(); return; }
          k += 1; run.k = k; run.m = 0; run.z = Math.min(z1, run.z + 0.100); sound('chop'); fx.shake(st, 0.350); fx.boom(st, 'dust', clamp(50, 10, 90), GY, { n: 5, colors: ['#8fdc7d', '#6cc95f'] }); if (k === 2) fx.boom(st, 'splash', 50, GY - 12, { n: 12 }); me.paint(); X.sk.after(fx.calm ? 0 : 130, step);
        });
      };
      if (fx.calm) { run.k = T.flat ? T.k : T.k; run.m = T.flat ? 0 : 0.300; run.z = z1; end(); } else step();
    };
    me.back = function () { X.later(6800, function () { me.clear(); X.say(X.askFor()); }); };
    me.win = function () { me.go(function () { X.memo.town = (X.memo.town || []).concat([{ sd: base(), coat: coat }]); fx.boom(st, 'petal', 50, GY - 16, { n: 26 }); fx.punch(st, 50, 70, 1.050); sound('ding'); if (X.index === X.total - 1) fx.finale(X); }); };
    return me;
  };
  // what the end of a trip looks like, in one line
  var ends = function (T, n) { if (T.up) return T.k > T.sides ? 'That was ' + (T.k / T.sides) + ' somersaults! One is plenty.' : ''; if (!T.flat) return T.k >= T.sides ? 'One somersault is done, and there is lawn left over!' : 'No more lawn! The house trips over the edge.'; return T.sides === 4 && T.k % 4 === 2 ? 'On its head! The bath is empty. Uncle Snooze likes it.' : 'It lies on its side! The bath is empty.'; };

  var sum = function (l) { return l.reduce(function (a, b) { return a + b; }, 0); };
  var KIND = {
    lawn: {
      read: function (o, no) {
        var by = o.by || 1, q = (o.house || []).map(function (v) { return v / by; }); if (!int(by, 1, 10)) no('needs `by` from 1 to 10'); var sd = q.length === 1 ? [q[0], q[0], q[0], q[0]] : q.length === 2 ? [q[0], q[1], q[0], q[1]] : q.slice(), P0 = sum(sd); if (!q.length || q.length > 3 || !q.every(function (v) { return int(v, 2, 12); }) || P0 < 8 || P0 > 34) no('needs `house`: [side], [wide, tall] or three sides, whole numbers from 2 to 12, and 8 to 34 all the way round (with `by`: after dividing)');
        if (q.length === 3 && 2 * Math.max.apply(null, q) >= P0) no('three sides like these do not close'); return { by: by, A: P0 * by, T: (sd[0] + sd[1]) * by, H: o.house, S: sd.map(function (v) { return v * by; }), house: q, sides: sd, ans: P0, t: sd[0] + sd[1], two: q.length === 3 ? [q[0] + q[1], q[1] + q[2], q[0] + q[2]] : [sd[0] + sd[1]] };
      },
      data: function () { return { n: 1 }; }, action: 'Roll!', height: 118,
      say: function () { return 'Push the roll of lawn along the road, or pull it back.'; },
      ask: function (r) { return (r.house.length === 3 ? 'A tent with sides ' + r.H[0] + ', ' + r.H[1] + ' and ' + r.H[2] + '.' : r.house.length === 1 ? 'A square house. One side is ' + r.H[0] + '.' : 'A house ' + r.H[0] + ' wide and ' + r.H[1] + ' tall.') + ' How much lawn for ONE somersault?'; },
      win: function (r) { return r.S.join(' + ') + ' = ' + r.A + '. That is the way around: the perimeter.'; },
      why: function (r) { return r.house.length === 3 ? r.T + ' is only two sides. The third side has no grass on it yet.' : r.T + ' is only two sides. Look: two more sides have no grass on them.'; },
      tell: function (r, d) { return d.n === r.t ? null : r.two.indexOf(d.n) >= 0 ? d.n * r.by + ' is only two of the three sides. The other one needs a turn, too.' : d.n < r.ans ? 'Some sides did not touch the lawn. Every side needs a turn.' : 'Every side needs just ONE turn on the lawn.'; },
      how: function () { return ['Push the roll and the lawn gets longer. The house will roll on it.', { at: 2, say: 'It rolls until the lawn ends.' }]; },
      lesson: function (r) { return ['Every side lies down on the lawn once.', { at: 1, say: 'Count all ' + r.sides.length + ' sides: ' + r.S.join(' + ') + '.' }, { at: 2, say: r.A + ' steps of lawn, and he stands right way up.' }]; },
      steps: function (r, slip) { var n = (slip ? r.t : r.ans) - 1; return many('ten', Math.floor(n / 10)).concat(many('one', n % 10)); },
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return r.two.indexOf(d.n) >= 0; },   // of a tent any two sides
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, road = 36, s = 86 / road, R = roller(X, V, { s: s, road: road, sides: function () { return r.sides; }, lawn: function () { return d.n; }, high: function () { return -Math.min.apply(null, corners(r.sides).map(function (p) { return p[1]; })); } });
        var rr = function () { return 3.500 - 1.300 * d.n / road; }, tipx = function (n) { return X0 + n * s; };
        // the house seen close up, with the numbers a drawing would have
        var plan = function () {
          var C = corners(r.sides), xs = C.map(function (p) { return p[0]; }), h = -Math.min.apply(null, C.map(function (p) { return p[1]; })), x0 = Math.min.apply(null, xs), w = Math.max.apply(null, xs) - x0, b = Math.min(44 / w, 23 / h, 6), show = X.help || X.demo, px = 53 - (w / 2 + x0) * b, py = 45.500 + h * b / 2, i, out = '';
          out += '<g opacity=".92">' + D.path('M22 ' + (GY - r.sides[1] * s - 2.500) + 'L31 58L42 62z', '#ffffff') + D.rect(17, 25.500, 72, 41, '#ffffff', 7) + '</g>' + '<g transform="translate(' + f2(px) + ' ' + f2(py) + ')">' + house(r.sides, b, { coat: X.index, mood: 'sleep', stain: show ? R.stain : 0 });
          var given = r.house.length === 1 ? [2] : r.house.length === 2 ? [2, 3] : [0, 1, 2]; for (i = 0; i < r.sides.length; i++) if (given.indexOf(i) >= 0 || show) out += tag(r.sides, b, i, r.S[i], 2.900, show && R.stain ? i < R.stain ? '#c9f2bd' : '#ffd6a8' : '');
          return out + '</g>';
        };
        var set = function (v) { v = clamp(v, 1, road); if (R.running()) { R.clear(); X.wave += 1; X.say(X.askFor()); } if (v === d.n) return; sound(v % 5 ? 'tick' : 'pop'); d.n = v; d.moved = true; };
        K.hot(X, 'ten', 50, GY - 4, 9.6, 9.6, 'Ten steps longer', function () { set(d.n + 10); }); K.hot(X, 'one', 14, GY - 4, 9.6, 9.6, 'One step longer', function () { set(d.n + 1); });
        K.touch(st, { x: 0, y: GY - 16, w: 100, h: 27, z: 12, on: function () { return X.started() && !X.won() && !X.busy && !X.demo; }, value: function () { return R.running() ? -1 : d.n; }, want: function (x) { return clamp(Math.round((x - X0) / s), 1, road); }, set: function (v) { set(v); X.draw(); st.changed(); } });
        return {
          draw: function () { [['ten', Math.min(road, d.n + 10)], ['one', Math.min(road, d.n + 1)]].forEach(function (q) { var sp = st.sprites[q[0]], x = clamp(tipx(q[1]), 5, 95); if (sp && Math.abs(sp.x - x) > 0.1) sp.moveTo(x, GY - 4, { jump: true }); }); var q = rr(); R.paint(plan() + turf(tipx(d.n) + q * 0.900, q) + pill(tipx(d.n) + q, GY - q * 2 - 5, d.n * r.by + (d.n * r.by === 1 ? ' step' : ' steps'), 20)); },
          point: function () { return R.running() ? null : X.teach >= 1 && !d.moved ? [tipx(d.n) + 9, GY + 1] : null; },
          miss: function () { R.go(function (T) { X.say(ends(T, d.n)); fx.shake(st, 1); fx.boom(st, 'splash', 50, GY - 3, { n: 24 }); sound('no'); }); R.back(); }, win: R.win };
      }
    },
    grow: {
      read: function (o, no) {
        var n = o.lawn, way = o.square ? 'both' : o.wide != null ? 'up' : 'out', a = o.square ? null : way === 'up' ? o.wide : o.tall, ans = o.square ? n / 4 : n / 2 - a, t = o.square ? Math.sqrt(n) : n / a;
        if (!int(n, 10, 40) || (!o.square && !int(a, 2, 12)) || !int(ans, 2, 12) || !int(t, 2, 12) || t === ans) no('needs `lawn` (10 to 40) and `wide`, `tall` or `square: true`: the other side and the trap (lawn / side, or the square root) are whole, 2 to 12, and not the same');
        return { lawn: n, way: way, side: a, ans: ans, t: t };
      },
      data: function () { return { n: 2 }; }, action: 'Roll!', height: 118,
      say: function (r) { return r.way === 'up' ? 'Pull the roof up or push it down.' : r.way === 'out' ? 'Pull the wall out or push it back.' : 'Pull the corner of the roof. The house stays a square.'; },
      ask: function (r) { return 'Lawn: ' + r.lawn + ' steps. ' + (r.way === 'both' ? 'A square house. How big' : 'House: ' + r.side + (r.way === 'up' ? ' wide. How tall' : ' tall. How wide')) + ', for ONE somersault?'; },
      win: function (r) { return r.way === 'both' ? '4 sides of ' + r.ans + ' make ' + r.lawn + '. One somersault!' : r.side + ' + ' + r.ans + ' + ' + r.side + ' + ' + r.ans + ' = ' + r.lawn + '. One somersault!'; },
      why: function (r) { var a = r.way === 'both' ? r.t : r.side; return a + ' × ' + r.t + ' = ' + r.lawn + ' counts the rooms INSIDE. Rolling goes AROUND, and that is ' + 2 * (a + r.t) + '.'; },
      tell: function (r, d) { if (d.n === r.t) return null; var p = 2 * ((r.way === 'both' ? d.n : r.side) + d.n); return p < r.lawn ? 'One somersault took only ' + p + ' steps. A bigger house needs more.' : 'One somersault needs ' + p + ' steps. A smaller house needs less.'; },
      how: function (r) { return [r.way === 'up' ? 'Pull the roof. The house gets taller.' : r.way === 'out' ? 'Pull the wall. The house gets wider.' : 'Pull the corner. All sides grow.', { at: 1, say: 'Then it rolls until the lawn ends.' }]; },
      lesson: function (r) { return r.way === 'both' ? ['Four sides share ' + r.lawn + ' steps of lawn.', { at: 1, say: 'The sides are all the same: ' + r.lawn + ' ÷ 4.' }, { at: 2, say: 'Each side gets ' + r.ans + '.' }] : ['Two sides are ' + r.side + '. They use ' + 2 * r.side + ' steps of lawn.', { at: 1, say: r.lawn + ' − ' + 2 * r.side + ' = ' + (r.lawn - 2 * r.side) + ' steps are for the two other sides.' }, { at: 2, say: 'Each of them gets ' + r.ans + '.' }]; },
      steps: function (r, slip) { return many('more', (slip ? r.t : r.ans) - 2); },
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.t; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, road = r.lawn + 1, s = Math.min(3.600, 78 / road), w = function () { return r.way === 'up' ? r.side : d.n; }, h = function () { return r.way === 'out' ? r.side : d.n; }, sides = function () { return [w(), h(), w(), h()]; };
        var R = roller(X, V, { s: s, road: road, windows: true, sides: sides, lawn: function () { return r.lawn; }, high: h });
        var set = function (v) { v = clamp(v, 1, 12); if (R.running()) { R.clear(); X.wave += 1; X.say(X.askFor()); } if (v === d.n) return; sound(v > d.n ? 'pop' : 'tick'); d.n = v; d.moved = true; };
        var grip = function () { return r.way === 'up' ? [X0 + w() * s / 2, GY - h() * s - 2.500] : r.way === 'out' ? [X0 + w() * s + 2.500, GY - h() * s / 2] : [X0 + w() * s + 1.500, GY - h() * s - 1.500]; };
        K.hot(X, 'more', 20, 70, 9.6, 9.6, 'One step bigger', function () { set(d.n + 1); });
        K.touch(st, { x: 0, y: 26, w: 100, h: GY - 24, z: 12, dir: r.way === 'up' ? 'v' : 'h', on: function () { return X.started() && !X.won() && !X.busy && !X.demo; }, at: function () { return R.running() ? null : grip(); }, value: function () { return R.running() ? -1 : d.n; },
          want: function (x, y) { var a = (x - 2 - X0) / s, b = (GY - y - 2) / s; return clamp(Math.round(r.way === 'up' ? b : r.way === 'out' ? a : Math.max(a, b)), 1, 12); }, set: function (v) { set(v); X.draw(); st.changed(); } });
        return {
          draw: function () {
            var sp = st.sprites.more, g = grip(), sd = sides(), show = X.help || X.demo, n = r.lawn, out = garden(X0 + n * s, 3, X.pick()), i; var m = Math.min(12, d.n + 1) * s, px = r.way === 'up' ? X0 + w() * s / 2 : X0 + 2 + m, py = r.way === 'out' ? GY - 5 : GY - 2 - m; if (sp && (Math.abs(sp.x - px) > 0.1 || Math.abs(sp.y - py) > 0.1)) sp.moveTo(px, py, { jump: true });   // where the finger would be for one step more
            var no = function (x, y, v, hot) { return D.circ(x, y, 2.700, hot ? '#fff0a8' : '#ffffff', 'stroke="' + INK + '" stroke-width=".5"') + K.txt(x, y + 1.400, v, 3.900, INK); }, W = w() * s, Hh = h() * s;
            out += no(X0 - 4.600, GY - Hh / 2, h(), r.way !== 'out') + no(X0 + W / 2, GY - Hh - (r.way === 'up' ? 9.500 : r.way === 'both' ? 6 : 4.600), w(), r.way !== 'up'); if (show && R.stain) out += no(X0 + W + 4.600 + (r.way === 'up' ? 0 : 4), GY - Hh / 2, h(), r.way !== 'out');
            out += pill(60, GY + 20, n + ' steps of lawn', 38); R.paint(out);
          },
          point: function () { var g = grip(); return R.running() ? null : X.teach >= 1 && !d.moved ? [g[0] + 1, g[1] + 3] : null; },
          miss: function () { R.go(function (T) { X.say(ends(T, r.lawn)); fx.shake(st, 1); fx.boom(st, 'splash', 50, GY - 3, { n: 24 }); sound('no'); }); R.back(); }, win: R.win };
      }
    }
  };

  S.shell.add('somersault', function (spec) {
    TIME = spec.time === 'evening' ? 'evening' : 'day';
    return K.build('somersault', spec, {
      picks: ['🌻', '🎈', '🪴', '🧸', '🍪', '🐌'], pickKey: 'toys', pickLabel: 'Put this in the garden', lines: ['Pick something for the garden!', 'It fell over! Tap 3 times.'], intro: 'Pick something for the garden.', emoji: '🏡', done: 'What a street!', last: 'Last house!', askSize: 4.200,
      host: '🐻', hostLabel: 'Uncle Snooze',
      read: function (o, nm) { var no = function (t) { fail('somersault', nm + ' (' + (o.kind || 'no kind') + ') ' + t); }; if (!KIND[o.kind]) no('needs `kind`: lawn or grow'); var r = KIND[o.kind].read(o, no); r.kind = o.kind; return r; },
      height: function (G) { return KIND[G.r.kind].height; }, action: function (G) { return KIND[G.r.kind].action; }, data: function (G) { return KIND[G.r.kind].data(G.r); },
      say: function (G) { return KIND[G.r.kind].say(G.r); }, ask: function (G) { return KIND[G.r.kind].ask(G.r); }, win: function (G) { return KIND[G.r.kind].win(G.r); }, why: function (G) { return KIND[G.r.kind].why(G.r); }, tell: function (G, d) { return KIND[G.r.kind].tell(G.r, d); },
      how: function (G) { return KIND[G.r.kind].how(G.r); }, lesson: function (G) { return KIND[G.r.kind].lesson(G.r); }, steps: function (G, slip) { return KIND[G.r.kind].steps(G.r, slip); },
      check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); },
      scene: function (X) {
        var V = K.view(X, 0, 24, 100, 94), W = null, warm = null, sd = [5, 4, 5, 4], s = 6, k = 1, off = 0;
        // the warm-up: the house lies on its side. Every tap rolls it over one side more, and after three it stands
        if (X.gate) { var at = [0, 5, 9, 14, 18]; W = K.view(X, 0, 24, 100, 94, 4, true);
          var show = function (m) { off = X.step() < 2 ? 1 : 0; W.set(off ? D.rect(-10, GY, 120, 50, TIME === 'evening' ? '#5d9c62' : '#6cc95f') + P.grass(0, GY + 0.500, 100, '#4aa84b', 40) + '<g transform="translate(' + f2(40 - (at[k] + (m ? sd[k % 4] * m : 0)) * s) + ' 0)">' + '<g transform="' + pose(sd, at, k, m || 0, s) + '">' + house(sd, s, { coat: 0, mood: k === 2 ? 'happy' : 'sleep', dry: k === 2 && !m }) + '</g></g>' + (k === 4 ? D.pic('💤', 70, 62, 7, 'class="k-bob"') : '') : ''); };
          var svg = '<div class="lk-hot"></div>'; X.play({ html: svg, w: 60, h: 42, x: 60, y: 70, label: 'Tip the house over', hand: [70, 80], onTap: function (n) { var from = n; k = from; tween(X, 300, function (q) { if (k === from) show(q); }, function () { if (k !== from) return; k = n + 1; sound('chop'); fx.boom(X.stage, 'dust', 62, GY, { n: 6 }); show(0); }); } });
          warm = show; }
        BY = X.r.by || 1; var H = KIND[X.r.kind].scene(X, V), draw = H.draw; H.draw = function () { if (W && X.step() < 2) { if (!off) warm(0); } else if (W) W.set(''); draw(); }; return H;
      }
    });
  });
})();
