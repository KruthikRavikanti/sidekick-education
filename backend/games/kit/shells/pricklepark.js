/* Sidekick game shell: pricklepark. Prickle Park: fuzzy shapes itch on every side, and porcupines scratch. It sits on core.js, look.js, pieces.js.
   A shape TUMBLES over a row the child pulls out of the grass. Every side comes down once, also the side he sits on, so a count is SEEN and heard.
     kind: 'sides', shape: 'square'                 one porcupine for each side. One too few and his bottom still itches: he scoots across the lawn on it.
                                                    One too many and the first side is scratched twice: a bald spot. The trap (one side left out) makes itself.
     kind: 'corners', shape: 'triangle'             one balloon for each corner, every corner pops one. One too few and he is stuck on his last corner,
                                                    one too many and the balloon carries him up into the sky. The trap (one corner left out) makes itself.
     kind: 'twin', friend: 'square', shape: 'rect'  a friend, best with just as many sides, already has his row. Lay short and long porcupines for the other one, any order.
                                                    Too short and his long side still itches. The trap (the friend's row again, or all short) makes itself.
                                                    square and kite (a rhombus) need the SAME row: a good last round (give it another tag)
   Shapes: triangle, talltri, flattri, square, rect, lampshade, kite, pentagon, house, tallhouse, hexagon, longhex, gem. (All sides are short or long: long is 1.6 times short.)
   Round keys: kind, shape, friend; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), hats (six emoji), park ('day' or 'evening'), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#3b2340', PARK = 'day', LL = 1.6, faces = 0;
  // corners from the left end of the side he sits on, then round to the right and up. One short side is 1, a long one 1.6
  var h3 = Math.sqrt(3) / 2, tt = Math.sqrt(LL * LL - 0.25), ap = function (w) { return Math.sqrt(1 - w * w / 4); }, sn = function (d) { return Math.sin(d * Math.PI / 180); }, cs = function (d) { return Math.cos(d * Math.PI / 180); };
  var SH = {
    triangle: ['triangle', '#ff8f6b', [[0, 0], [1, 0], [0.5, h3]]], talltri: ['tall triangle', '#f7b32b', [[0, 0], [1, 0], [0.5, tt]]], flattri: ['flat triangle', '#e86a92', [[0, 0], [LL, 0], [LL / 2, ap(LL)]]],
    square: ['square', '#4fb3e8', [[0, 0], [1, 0], [1, 1], [0, 1]]], rect: ['rectangle', '#9a7bea', [[0, 0], [LL, 0], [LL, 1], [0, 1]]], lampshade: ['lampshade', '#f2885a', [[0, 0], [LL, 0], [LL - 0.3, ap(0.6)], [0.3, ap(0.6)]]],
    kite: ['rhombus', '#46bfa5', [[0, 0], [1, 0], [1 + cs(68), sn(68)], [cs(68), sn(68)]]],
    pentagon: ['pentagon', '#5ac18e', [[0, 0], [1, 0], [1 + cs(72), sn(72)], [0.5, sn(72) + sn(36)], [-cs(72), sn(72)]]],
    house: ['wide house', '#ef6f6c', [[0, 0], [LL, 0], [LL, 1], [LL / 2, 1 + ap(LL)], [0, 1]]], tallhouse: ['tall house', '#5b8def', [[0, 0], [1, 0], [1, LL], [0.5, LL + h3], [0, LL]]],
    hexagon: ['hexagon', '#ffb547', [[0, 0], [1, 0], [1.5, h3], [1, 2 * h3], [0, 2 * h3], [-0.5, h3]]], longhex: ['long hexagon', '#c774d8', [[0, 0], [LL, 0], [LL + 0.5, h3], [LL, 2 * h3], [0, 2 * h3], [-0.5, h3]]],
    gem: ['tall hexagon', '#2fb5c4', [[0, 0], [1, 0], [1 + LL / 2, LL * h3], [1, 2 * LL * h3], [0, 2 * LL * h3], [-LL / 2, LL * h3]]]
  };
  Object.keys(SH).forEach(function (k) {
    var q = SH[k], v = q[2], n = v.length, xs = v.map(function (p) { return p[0]; }), o = { key: k, name: q[0], c: q[1], v: v, n: n, len: [], ang: [], mid: [], nor: [] }, i;
    for (i = 0; i < n; i++) { var a = v[i], b = v[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), t = Math.atan2(dy, dx) * 180 / Math.PI; while (i && t < o.ang[i - 1]) t += 360; o.len.push(l > 1.3 ? LL : 1); o.ang.push(t); o.mid.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]); o.nor.push([dy / l, -dx / l]); }
    o.x0 = Math.min.apply(null, xs); o.x1 = Math.max.apply(null, xs); o.h = Math.max.apply(null, v.map(function (p) { return p[1]; })); o.all = o.len.reduce(function (a, b) { return a + b; }, 0); o.long = o.len.filter(function (l) { return l > 1; }).length;
    o.mx = v.reduce(function (a, p) { return a + p[0] / n; }, 0); o.my = v.reduce(function (a, p) { return a + p[1] / n; }, 0); if (n === 5 && o.long) o.my *= 0.92;
    o.r = Math.min.apply(null, o.mid.map(function (m, i) { return Math.abs((m[0] - o.mx) * o.nor[i][0] + (m[1] - o.my) * o.nor[i][1]); })); SH[k] = o;
  });
  var tween = function (X, ms, fn, then) { if (fx.calm) { fn(1); if (then) then(); return; } var t0 = 0, go = function (t) { if (!X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(go); else if (then) then(); }; window.requestAnimationFrame(go); };
  var ease = function (k) { return k * k * (3 - 2 * k); };

  // ---- a porcupine lying on his tummy, (x, y) is the middle of the ground under him. w: how long he is. o: look (awake), flat (somebody lies on him), mood
  var porc = function (x, y, w, o) {
    o = o || {}; var hw = w / 2, i, n = Math.max(6, Math.round(w * 0.95)), s = '', q1 = '', q2 = '', hh = o.h || 5.600, c = o.c || '#9b6890'; if (o.shade !== false) s += D.oval(0, 0.200, hw * 0.980, 0.800, 'rgba(40,20,20,.22)');
    for (i = 0; i <= n; i++) { var px = -hw + 0.700 + i * (w - 4.600) / n, up = i % 2 ? hh : hh - 0.800, lean = -0.900 + (i / n) * 0.500; q1 += 'M' + (px - 0.750) + ' -2l' + (lean + 0.750) + ' ' + (-(up - 2)) + 'l' + (0.750 - lean) + ' ' + (up - 2) + 'z'; q2 += 'M' + (px + lean - 0.190) + ' ' + -(up - 0.900) + 'L' + (px + lean) + ' ' + -up + 'L' + (px + lean + 0.190) + ' ' + -(up - 0.900) + 'z'; }
    s += D.path(q1, P.dark(c, 0.350)) + D.path(q2, '#fff3dc', 'stroke="#fff3dc" stroke-width=".35"') + D.path('M' + -hw + ' -1.200q.2 -2.300 2.400 -2.400h' + (w - 5.500) + 'q2.600 .2 3 2.200l-.6 1.300h-' + (w - 1.400) + 'z', c);
    for (i = 0; i < (w > 15 ? 3 : 2); i++) s += D.oval(-hw + 2.300 + i * (w - 6.400) / (w > 15 ? 2 : 1), -0.100, 1.050, 0.560, '#4a2c42');
    var f = o.h ? 1.500 : 1.250, e = D.path('M-4.900 -.3q-.5 -3.700 2.300 -3.800q2.300 .2 2.900 2.500q.1 1.300 -1.300 1.400z', '#f6d3ae', 'stroke="' + P.dark(c, 0.350) + '" stroke-width=".25"') + D.circ(-4.200, -3.300, 0.850, c) + D.circ(-0.100, -1.700, 0.600, INK);
    e += o.flat || o.mood === 'yay' ? D.path('M-3.100 -2.200q.65 -1 1.300 0', 'none', 'stroke="' + INK + '" stroke-width=".45"') : D.circ(-2.300, -2.500, 0.620, INK) + D.circ(-2.100, -2.720, 0.220, '#ffffff'); s += P.at(hw, 0, f, e + D.path('M-1.900 -.95q.5 .4 1 0', 'none', 'stroke="' + INK + '" stroke-width=".3"') + D.circ(-3, -1.100, 0.500, '#ff9fae', 'opacity=".7"'));
    return P.at(x, y, 1, '<g ' + (o.more || '') + '><g transform="scale(1 ' + (o.flat ? 0.800 : 1) + ')">' + s + '</g></g>');
  };
  var bal = function (x, y, c, more) { return P.at(x, y, 1, '<g ' + (more || '') + '>' + D.oval(0, 0.100, 2.600, 0.600, 'rgba(40,20,20,.2)') + D.path('M0 -.9l-.8 .9h1.600z', P.dark(c, 0.200)) + D.oval(0, -4.300, 3.300, 3.700, c) + D.oval(-1.200, -5.700, 0.800, 1.200, '#ffffff', 'opacity=".7"') + '</g>'); };
  var BC = ['#ff5d73', '#ffc93c', '#3bceac', '#4d9de0', '#b388eb', '#ff9f43', '#ff7ac0', '#7bc950'];
  // ---- a fuzzy shape. 0, 0 is the left end of the side he sits on, one short side is s long. o: mood, hat, itch [sides], pink [sides], num (show numbers), touch {side or corner: 1}, cor [corners that glow], big
  var fuzz = function (q, s, o) {
    o = o || {}; var c = q.c, g = P.grad([P.light(c, 0.300), c, P.dark(c, 0.140)]), i, j, t = g.def, v = q.v.map(function (p) { return [p[0] * s, -p[1] * s]; }), hair = '', itch = o.itch || [], pink = o.pink || [], hl = o.big ? 1.700 : 0.950, m = o.mood || 'calm';
    for (i = 0; i < q.n; i++) { if (pink.indexOf(i) >= 0) continue; var a = v[i], b = v[(i + 1) % q.n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.round(L / (o.big ? 1.900 : 1.150)); for (j = 1; j < k; j++) { var u = j / k, w = ((j * 7 + i * 3) % 5 - 2) * 0.220 * hl; hair += 'M' + (a[0] + (b[0] - a[0]) * u).toFixed(2) + ' ' + (a[1] + (b[1] - a[1]) * u).toFixed(2) + 'l' + (q.nor[i][0] * hl + w).toFixed(2) + ' ' + (-q.nor[i][1] * hl + w * 0.500).toFixed(2); } }
    t += D.path(hair, 'none', 'stroke="' + P.dark(c, 0.140) + '" stroke-width="' + (o.big ? 0.800 : 0.480) + '"') + D.poly(v, g.url, 'stroke="' + P.dark(c, 0.140) + '" stroke-width="' + (o.big ? 1 : 0.700) + '"');
    var mx = q.mx * s, my = -q.my * s, f = q.r * s / 6.200;
    for (i = 0; i < q.n; i++) { var a2 = v[i], b2 = v[(i + 1) % q.n], mm = [(a2[0] + b2[0]) / 2, (a2[1] + b2[1]) / 2], nx = q.nor[i][0], ny = -q.nor[i][1], z = o.big ? 1.500 : 1;
      if (o.touch && o.touch[i]) t += D.line(a2[0], a2[1], b2[0], b2[1], '#fff27a', o.big ? 2.400 : 1.400);
      if (pink.indexOf(i) >= 0) t += D.line(a2[0] + (b2[0] - a2[0]) * 0.120, a2[1] + (b2[1] - a2[1]) * 0.120, a2[0] + (b2[0] - a2[0]) * 0.880, a2[1] + (b2[1] - a2[1]) * 0.880, '#ffc2c9', 2.600) + D.pic('🩹', mm[0] - nx * 0.600, mm[1] - ny * 0.600, 3.600);
      if (itch.indexOf(i) >= 0) { var ax = (b2[0] - a2[0]), ay = (b2[1] - a2[1]), zz = '', kk = 6; for (j = 0; j <= kk; j++) { var e = 0.140 + 0.720 * j / kk, d2 = (j % 2 ? 2.300 : 0.900) * z; zz += (j ? 'L' : 'M') + (a2[0] + ax * e + nx * d2).toFixed(2) + ' ' + (a2[1] + ay * e + ny * d2).toFixed(2); } t += D.path(zz, 'none', 'stroke="#ff2d46" stroke-width="' + 0.900 * z + '" class="k-glow"'); } }
    (o.cor || []).forEach(function (k2) { t += D.circ(v[k2][0], v[k2][1], o.big ? 2.200 : 1.500, '#ff2d46', 'stroke="#ffffff" stroke-width=".5" class="k-glow"'); }); if (o.dot) for (i in o.dot) if (o.dot[i]) t += D.circ(v[i][0], v[i][1], 2.300, '#fff27a', 'stroke="' + INK + '" stroke-width=".4"');
    var ey = function (x) { return m === 'yay' ? D.path('M' + (x - 1.300) + ' -.4q1.300 -1.900 2.600 0', 'none', 'stroke="' + INK + '" stroke-width=".75"') : m === 'itch' ? D.path(x < 0 ? 'M' + (x - 1.200) + ' -1.600l2.200 1.100l-2.200 1.100' : 'M' + (x + 1.200) + ' -1.600l-2.200 1.100l2.200 1.100', 'none', 'stroke="' + INK + '" stroke-width=".75"') : D.circ(x, -0.600, m === 'wow' ? 2 : 1.700, '#ffffff') + D.circ(x + 0.250, -0.500, m === 'wow' ? 0.700 : 1, INK) + D.circ(x + 0.550, -0.950, 0.350, '#ffffff'); };
    var mouth = m === 'yay' ? D.path('M-1.700 1.900h3.400q-.2 2.300 -1.700 2.300t-1.700 -2.300z', '#7a2740') + D.oval(0, 3.500, 0.900, 0.500, '#ff8fa3') : m === 'wow' ? D.oval(0, 2.900, 1, 1.300, '#7a2740') : m === 'itch' ? D.path('M-1.900 2.800l.95 -.8 .95 .8 .95 -.8 .95 .8', 'none', 'stroke="' + INK + '" stroke-width=".7"') : D.path('M-1.300 2.300q1.300 1.100 2.600 0', 'none', 'stroke="' + INK + '" stroke-width=".7"');
    t += P.at(mx, my, f, ey(-2.300) + ey(2.300) + D.oval(-3.900, 1.600, 0.900, 0.600, '#ffffff', 'opacity=".4"') + D.oval(3.900, 1.600, 0.900, 0.600, '#ffffff', 'opacity=".4"') + mouth);
    return t;
  };
  // rolled: he has tipped over k times and is part t (0 to 1) of the way to the next. x is where his first left end stood, y the ground
  var rolled = function (q, s, x, y, k, t, o) { var cum = 0, i, n = q.n, turns = Math.floor(k / n) * 360, j = k % n, a = q.ang[j] + turns, b = j === n - 1 ? 360 + turns : q.ang[j + 1] + turns, pv = q.v[(j + 1) % n]; for (i = 0; i <= k; i++) cum += q.len[i % n]; return '<g transform="translate(' + (x + cum * s).toFixed(2) + ' ' + y.toFixed(2) + ') rotate(' + (a + (b - a) * t).toFixed(2) + ') translate(' + (-pv[0] * s).toFixed(2) + ' ' + (pv[1] * s).toFixed(2) + ')">' + fuzz(q, s, o) + '</g>'; };
  var spotAt = function (q, s, x, k) { var c = 0, i; for (i = 0; i < k; i++) c += q.len[i % q.n]; return x + c * s; };   // where the k-th side begins on the ground
  var hatOn = function (q, s, e, big) { var top = q.v.reduce(function (a, p) { return p[1] > a[1] + 0.010 ? p : a; }, [0, -1]), flat = q.v.filter(function (p) { return Math.abs(p[1] - top[1]) < 0.010; }), x = flat.reduce(function (a, p) { return a + p[0] / flat.length; }, 0); return D.pic(e, x * s, -top[1] * s - (big ? 3.300 : 1.900), big ? 9 : 5); };

  K.look('pricklepark', { world: 'none|none|0||pluck|3', host: '🦔', fx: 'whoosh',
    face: function (mood) { var id = 'ppf' + (faces += 1), i, s = '', yay = mood === 'yay', wow = mood === 'oh'; for (i = 0; i < 15; i++) { var a = (-200 + i * 220 / 14) * Math.PI / 180; s += D.path('M' + (50 + Math.cos(a - 0.130) * 24) + ' ' + (56 + Math.sin(a - 0.130) * 24) + 'L' + (50 + Math.cos(a) * (i % 2 ? 46 : 41)) + ' ' + (56 + Math.sin(a) * (i % 2 ? 46 : 41)) + 'L' + (50 + Math.cos(a + 0.130) * 24) + ' ' + (56 + Math.sin(a + 0.130) * 24) + 'z', i % 2 ? '#fff3dc' : '#54324b'); }
      return '<clipPath id="' + id + '"><circle cx="50" cy="50" r="47"/></clipPath><circle cx="50" cy="50" r="47" fill="' + (PARK === 'day' ? '#bfe9d6' : '#ffc98a') + '"/><g clip-path="url(#' + id + ')">' + s + D.circ(50, 60, 27, '#7a4f6d') + D.oval(50, 66, 22, 20, '#f0c9a4') + [41, 59].map(function (x) { return yay ? D.path('M' + (x - 5) + ' 62q5 -7 10 0', 'none', 'stroke="' + INK + '" stroke-width="3"') : D.circ(x, 60, wow ? 6.500 : 5, wow ? '#ffffff' : INK) + (wow ? D.circ(x, 60, 2.600, INK) : D.circ(x + 1.500, 58, 1.700, '#ffffff')); }).join('') + D.oval(50, 69, 4.500, 3.300, INK) + (yay ? D.path('M43 74h14q-1 8 -7 8t-7 -8z', '#8a2f45') : wow ? D.oval(50, 78, 3.500, 4, '#8a2f45') : D.path('M45 76q5 4 10 0', 'none', 'stroke="' + INK + '" stroke-width="2.200"')) + '</g><circle cx="50" cy="50" r="47" fill="none" stroke="#ffffff" stroke-width="4"/>'; },
    art: function (p) {
      var T = p.T, t = p.top, day = PARK === 'day', s = '', i, g = P.grad(day ? ['#62c3e8', '#b5e8ee', '#fdf3d0'] : ['#4a3f8f', '#c0628f', '#ffb27a']), l1 = P.grad(day ? ['#9fd86b', '#6fb94d'] : ['#8a9a58', '#5e7a48']), l2 = P.grad(day ? ['#7cc653', '#4f9a3c'] : ['#6c8a4a', '#42633a']); s += g.def + l1.def + l2.def + D.rect(0, 0, 100, T, g.url);
      s += day ? P.sun(84, 12, 5) + P.cloud(30, 14, 0.900) + P.cloud(62, 21, 0.600) : P.moon(83, 13, 5) + P.glow(83, 13, 20, '#fff3cf', 0.400);
      // trees cut into balls and cones, a hedge, and the gate with quills on it
      var hedge = day ? '#3f9a72' : '#3c6a63', y = t + 15; [[8, 1.100], [24, 0.800], [78, 0.900], [93, 1.150]].forEach(function (q, k) { var c = day ? ['#58b368', '#f0a04b', '#e8734a', '#58b368'][k] : ['#4b7f62', '#b86a4a', '#a3526a', '#4b7f62'][k], b = P.grad([P.light(c, 0.400), c, P.dark(c, 0.200)], 'ball'), z = q[1]; s += b.def + D.rect(q[0] - 0.700, y - 9 * z, 1.400, 10 * z, '#7a5230') + (k % 2 ? D.path('M' + (q[0] - 5 * z) + ' ' + (y - 5 * z) + 'L' + q[0] + ' ' + (y - 21 * z) + 'L' + (q[0] + 5 * z) + ' ' + (y - 5 * z) + 'z', b.url, 'stroke="' + c + '" stroke-width="1"') : D.circ(q[0], y - 8 * z, 5 * z, b.url) + D.circ(q[0], y - 15 * z, 3.700 * z, b.url) + D.circ(q[0], y - 20 * z, 2.300 * z, b.url)); });
      s += D.rect(-2, y - 4, 104, 12, hedge, 2) + D.rect(-2, y - 4, 104, 2.400, P.light(hedge, 0.250), 1.200); for (i = 0; i < 17; i++) s += D.circ(3 + i * 6, y + 1 + (i * 5) % 4, 0.800, ['#ffd1dc', '#fff2a8', '#ffffff'][i % 3], 'opacity=".9"');
      s += D.path('M0 ' + (y + 6) + 'Q26 ' + (y + 2) + ' 52 ' + (y + 5) + 'T100 ' + (y + 4) + 'V' + T + 'H0z', l1.url); for (i = 0; i < 26; i++) s += P.grass((i * 0.618 + 0.05) % 1 * 95, y + 16 + (i * 0.7548 + 0.3) % 1 * 60, 4, day ? '#5dab45' : '#4f7040', 2);
      if (!day) [5, 95].forEach(function (x) { s += P.lamp(x, y + 16, 1.150, true) + P.glow(x, y - 2, 16, '#ffe2a0', 0.550); });
      return s + D.path('M0 ' + (t + 80) + 'Q30 ' + (t + 77.500) + ' 60 ' + (t + 80) + 'T100 ' + (t + 79) + 'V' + T + 'H0z', l2.url) + P.flower(4, t + 96, 0.550, '#ff9fb8') + P.flower(96, t + 97, 0.600, '#ffd166');
    } });

  var cap1 = function (t) { return t.charAt(0).toUpperCase() + t.slice(1); }, an = function (q) { return 'a ' + q.name; };
  // the shape on the hill hops down to the lane: from his big self to his small self
  var MOUND = 76, LANE = 103.500, BOX = 5.200, TALL = 7, X0 = 3;
  var tumble = {
    read: function (o, no) { var q = SH[o.shape]; if (!q || q.friend) no('needs `shape`: one of ' + Object.keys(SH).join(', ')); return { kind: o.kind, shape: o.shape, ans: q.n, trap: q.n - 1, cor: o.kind === 'corners' }; },
    data: function () { return { n: 0 }; }, action: 'Roll!',
    say: function (r) { return r.cor ? 'Pull out balloons. Each corner pops one!' : 'Pull porcupines out of the grass. One for each side!'; },
    ask: function (r) { var q = SH[r.shape]; return r.cor ? 'Party! The ' + q.name + ' pops one balloon with each corner.' : 'The ' + q.name + ' itches on every side! One scratch for each side.'; },
    win: function (r) { var q = SH[r.shape]; return r.cor ? 'Pop! The ' + q.name + ' has ' + r.ans + ' corners.' : 'Aaah! The ' + q.name + ' has ' + r.ans + ' sides.'; },
    why: function (r) { return r.cor ? 'One corner got no balloon. Count the corners at the bottom too.' : 'He sits on a side too! Count the one at the bottom.'; },
    tell: function (r, d) { return d.n === r.trap ? null : d.n > r.ans ? (r.cor ? 'Too many balloons! Touch each corner once and count.' : 'Too many! One side was scratched two times.') : 'Too few! Go all the way around him and count.'; },
    how: function (r) { return r.cor ? ['Pull along the grass. Balloons pop up.', { at: r.ans, say: 'He rolls, and each corner pops one!' }] : ['Pull along the grass. Porcupines pop up.', { at: r.ans, say: 'He rolls, and each one scratches a side!' }]; },
    lesson: function (r) { return r.cor ? ['A corner is where two sides meet. Go around and count.', { at: r.ans - 1, say: 'Not done! There is one more at the bottom.' }, { at: r.ans, say: r.ans + ' corners. ' + r.ans + ' balloons!' }] : ['Start on one side. Go around and count each side once.', { at: r.ans - 1, say: 'Not done! He sits on a side too.' }, { at: r.ans, say: r.ans + ' sides. ' + r.ans + ' porcupines!' }]; },
    steps: function (r, slip) { return [{ tap: 'more', times: slip ? r.trap : r.ans }]; },
    check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; }, ready: function (r, d) { return d.n > 0; },
    scene: function (X, V) {
      var r = X.r, d = X.d, st = X.stage, q = SH[r.shape], cor = r.cor, s = Math.min(13.500, 91 / (q.len[0] + q.all + LL)), B = Math.min(38 / q.h, 50 / (q.x1 - q.x0), 30), bx = 50 - (q.x0 + q.x1) / 2 * B, x0 = X0 - q.x0 * s * (q.x0 < 0 ? 1 : 0), GY = cor ? LANE : LANE - TALL, ph = 'sit', k = 0, t = 0, hop = 0, off = [0, 0, 0], mark = {}, run = 0, fresh = -1, CAP = 0, boops = 0, awake = !X.gate || X.started();
      while (CAP < 9 && spotAt(q, s, x0, CAP + 1) + (cor ? 3 : q.len[(CAP + 1) % q.n] * s) < 98.500) CAP += 1;
      var at = function (i) { return cor ? spotAt(q, s, x0, i + 1) : spotAt(q, s, x0, i + 1) + q.len[(i + 1) % q.n] * s / 2; };   // the middle of the i-th porcupine, or the i-th balloon
      var home = function () { run += 1; ph = 'sit'; k = 0; t = 0; off = [0, 0, 0]; };
      var set = function (v) { if (v < 0 || v > CAP) { sound('no'); return; } if (ph !== 'sit') home(); if (v > d.n) { fresh = v - 1; sound('pop'); fx.boom(st, 'dust', at(v - 1), LANE - 1, { n: 7, colors: ['#8fd45f', '#5dab45', '#c9ef9a'] }); if (X.teach >= 1 || X.help) fx.note(st, at(v - 1), LANE - 14, v, '#ffffff'); } else { fresh = -1; sound('tick'); } d.n = v; d.moved = v > 0; };
      X.key('less', cor ? '− 🎈' : '− 🦔', 25, 38, false, cor ? 'One balloon less' : 'One porcupine less', function () { set(d.n - 1); }, 6.200, 115.500); X.key('more', cor ? '+ 🎈' : '+ 🦔', 73, 46, true, cor ? 'One more balloon' : 'One more porcupine', function () { set(d.n + 1); }, 6.200, 115.500);
      K.touch(st, { x: 1, y: 88, w: 98, h: 19, z: 11, dir: 'h', on: function () { return X.started() && !X.won(); }, value: function () { return d.n; }, want: function (x) { var n = 0; while (n < CAP && x > at(n) - 4) n += 1; return n; }, set: function (v) { set(v); X.say(X.askFor()); X.draw(); st.changed(); } });
      // touch him: the side or the corner under the finger lights up, so nothing is counted twice or left out
      st.el.addEventListener('click', function (e) {
        if (X.demo || !X.started() || X.won() || ph !== 'sit') return; if (!awake) { awake = true; return; } var b = st.el.getBoundingClientRect(), u = b.width / 100, x = (e.clientX - b.left) / u, y = (e.clientY - b.top) / u, best = -1, far = 1e9, i; if (y < 26 || y > 84) return;
        for (i = 0; i < q.n; i++) { var a = cor ? q.v[i] : q.mid[i], px = bx + a[0] * B, py = MOUND - a[1] * B, w; if (cor) w = Math.hypot(px - x, py - y); else { var v1 = q.v[i], v2 = q.v[(i + 1) % q.n], ax = bx + v1[0] * B, ay = MOUND - v1[1] * B, dx = (v2[0] - v1[0]) * B, dy = -(v2[1] - v1[1]) * B, m = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))); w = Math.hypot(ax + dx * m - x, ay + dy * m - y); } if (w < far) { far = w; best = i; } }
        if (far > 6.500) { if (x > bx + q.x0 * B && x < bx + q.x1 * B) { sound('toot'); fx.boom(st, 'star', x, y, { n: 6, size: 0.600 }); X.say(['Hihi! That is my tummy!', 'Boop!', 'Scratch my sides, please!'][(boops += 1) % 3]); X.later(1700, function () { X.say(X.askFor()); }); } return; }
        mark[best] = !mark[best]; sound(mark[best] ? 'ding' : 'tick'); X.draw();
      });
      var laid = function (n) { var o = '', i; for (i = 0; i < n; i++) { var dn = ph !== 'sit' && (cor ? k + (t > 0.300 ? 1 : 0) > i : k - 1 >= i), now = ph !== 'sit' && !cor && k - 1 === i && t < 0.300, pop = i === fresh && ph === 'sit' && !fx.calm ? 'class="k-pop"' : ''; if (cor) { if (!dn && !(ph === 'up' && i === n - 1)) o += bal(at(i), LANE, BC[i % 8], pop); else if (dn) o += D.path('M' + (at(i) - 1.500) + ' ' + (LANE - 0.200) + 'q1 -1.500 1.600 -.3t1.500 -.2', 'none', 'stroke="' + BC[i % 8] + '" stroke-width="1"'); } else o += porc(at(i), LANE, q.len[(i + 1) % q.n] * s, { h: 7.400, flat: now, mood: dn || X.won() ? 'yay' : '', more: pop }); if ((X.teach >= 1 || X.help || X.won()) && ph === 'sit') o += K.txt(at(i), LANE + 4.700, i + 1, 4, '#ffffff'); } return o; };
      var paint = function () {
        var o = '', i, won = X.won(), H = X.pick(), left = [], itch = [], pink = [], n = d.n; for (i = 1; i <= q.n; i++) if (ph === 'sit' ? (X.help && !won && i === q.n) : k < i) itch.push(i % q.n); for (i = q.n + 1; i <= k; i++) pink.push(i % q.n);
        // the ones who feel fine again watch from the lawn
        (X.memo.club || []).forEach(function (key, j) { var c = SH[key], z = 6.500, cx = [9.500, 90.500, 20, 80, 9.500][j] - (c.x0 + c.x1) / 2 * z, cy = [47, 47, 35.500, 35.500, 62][j]; if (won && ph !== 'sit' && key === r.shape && j === X.memo.club.length - 1) return; o += D.oval(cx + (c.x0 + c.x1) / 2 * z, cy + 0.300, 5.500, 0.900, 'rgba(40,20,20,.18)') + P.at(cx, cy, 1, '<g class="k-bob" style="animation-delay:-' + j * 0.6 + 's">' + fuzz(c, z, { mood: 'yay' }) + '</g>'); });
        // the little hill he sits on, and the lane
        o += D.path('M12 85Q14 ' + (MOUND + 0.500) + ' 34 ' + MOUND + 'H66Q86 ' + (MOUND + 0.500) + ' 88 85z', PARK === 'day' ? '#8fd45f' : '#7d9450') + D.path('M30 ' + (MOUND + 0.300) + 'h40l3 4h-46z', '#ff9db5') + D.path('M36 ' + (MOUND + 0.300) + 'h5l-1.500 4h-5.500zM47 ' + (MOUND + 0.300) + 'h6l.5 4h-7zM59 ' + (MOUND + 0.300) + 'h5l2 4h-5.500z', '#fff5ea');
        o += D.rect(-1, LANE - 0.400, 102, 7.200, '#c9935c', 2) + D.rect(-1, LANE - 0.400, 102, 1.600, '#e2b47d', 0.800); if (!cor) o += D.rect(x0 - 0.600, LANE - TALL, q.len[0] * s + 0.800, TALL, '#b5703c', 0.800) + D.rect(x0 - 0.600, LANE - TALL, q.len[0] * s + 0.800, 1.300, '#dba06a', 0.600); else o += D.rect(x0 - 0.300, LANE - 0.400, q.len[0] * s, 1.600, '#ff9db5', 0.600);
        if (!n && ph === 'sit') for (i = 0; i < 9; i++) o += P.grass(spotAt(q, s, x0, 1) + 3 + i * 8.500, LANE + 0.200, 6, '#4f9a3c', 4);
        o += laid(n);
        var cr = cor ? [] : null; if (cor) { for (i = 1; i <= q.n; i++) if (ph === 'sit' ? (X.help && !won && i === q.n) : k < i && !(k === i - 1 && t > 0.300 && i <= n)) cr.push(i % q.n); }
        var show = { mood: won ? 'yay' : X.help ? 'itch' : cor ? 'calm' : 'itch', big: true, touch: cor ? null : mark, dot: cor ? mark : null, itch: cor ? [] : itch, cor: cr || [] };
        if (ph === 'sit' || ph === 'hop') {
          var e = ph === 'hop' ? ease(hop) : 0, z = B + (s - B) * e, x = bx + (x0 - bx) * e, y = MOUND + (GY - MOUND) * e - Math.sin(e * Math.PI) * 14; if (ph === 'hop') { show.itch = []; show.cor = []; show.touch = show.dot = null; }
          o += D.oval(50, MOUND + 1.500, (q.x1 - q.x0) * B * 0.500, 1.200, 'rgba(40,20,20,' + (0.200 * (1 - e)) + ')') + P.at(x, y, 1, '<g class="' + (ph === 'sit' && !cor && !fx.calm ? 'pp-wig' : '') + '">' + fuzz(q, z, show) + hatOn(q, z, H, e < 0.500) + '</g>');
          if (ph === 'sit' && (X.help || won)) for (i = 0; i < q.n; i++) { var j = cor ? i : (i + 1) % q.n, m0 = cor ? q.v[j] : q.mid[j], nn = cor ? [q.v[j][0] - q.mx, q.v[j][1] - q.my] : q.nor[j], nl = Math.hypot(nn[0], nn[1]), nx = bx + m0[0] * B + nn[0] / nl * 6, ny = MOUND - m0[1] * B - nn[1] / nl * 6; if (ny > MOUND + 1) ny = MOUND + 4.300; var num = cor ? (j === 0 ? q.n : j) : (j === 0 ? q.n : j); o += D.circ(nx, ny, 3, num === q.n && !won ? '#ff2d46' : '#ffffff', 'stroke="' + INK + '" stroke-width=".5"') + K.txt(nx, ny + 1.600, num, 4.400, num === q.n && !won ? '#ffffff' : INK); }
        } else if (ph === 'roll') o += rolled(q, s, x0, GY, k, t, { mood: k >= q.n ? 'yay' : 'wow', itch: cor ? [] : itch, pink: pink, cor: cr || [] });
        else if (ph === 'stuck') o += D.path('M' + (at(n) - 4) + ' ' + (LANE + 0.500) + 'l2.500 2 1.500 -1.500 2 2 2.500 -2.500', 'none', 'stroke="#6b4129" stroke-width="1"') + rolled(q, s, x0, GY + 2.600, k, t, { mood: 'wow', cor: cr });
        else {   // on his own feet again: scooting, or up in the air
          o += P.at(off[0], (ph === 'up' ? GY : LANE) + off[1], 1, (ph === 'up' ? D.line(q.mx * s, -q.h * s, q.mx * s, -q.h * s - 8, '#ffffff', 0.500) + P.at(q.mx * s, -q.h * s - 7, 1.500, bal(0, 0, BC[(n - 1) % 8])) : '') + '<g transform="rotate(' + off[2] + ' ' + q.mx * s + ' 0)">' + fuzz(q, s, { mood: ph === 'up' ? 'wow' : ph === 'bald' ? 'wow' : 'itch', itch: cor || ph === 'bald' ? [] : itch, pink: pink }) + hatOn(q, s, H) + '</g>');
        }
        V.set(o);
      };
      // roll over what lies there: one tip for each. `n` tips, then `then`
      var roll = function (n, then) {
        var me = run += 1; ph = 'hop'; hop = 0; k = 0; t = 0; mark = {}; sound('toot');
        tween(X, 520, function (v) { if (me !== run) return; hop = v; paint(); }, function () { if (me !== run) return; ph = 'roll'; sound('chop'); var step = function () { if (me !== run) return; if (k >= n) { then(me); return; } var bang = false; tween(X, k > 2 ? 330 : 420, function (v) { if (me !== run) return; t = v * v; if (cor && t > 0.300 && !bang) { bang = true; sound('pop'); fx.boom(st, 'confetti', at(k), LANE - 4, { n: 16, size: 0.600, colors: [BC[k % 8], '#ffffff'] }); fx.boom(st, 'ring', at(k), LANE - 4, { size: 0.500 }); fx.note(st, at(k), LANE - 21, k + 1, '#ffffff'); } paint(); }, function () { if (me !== run) return; k += 1; t = 0; if (!cor) { sound('chop'); fx.boom(st, 'dust', at(k - 1), LANE - 5, { n: 8, colors: ['#fff3dc', q.c] }); fx.note(st, at(k - 1), LANE - 24, k, '#ffffff'); } paint(); X.sk.after(90, step); }); }; X.sk.after(160, step); });
      };
      var stand = function (x) { return Math.max(2 - q.x0 * s, Math.min(97 - q.x1 * s, x)); };
      return { draw: function () { if (ph === 'sit') paint(); },
        point: function () { return X.help ? d.n < r.ans ? [76, 122] : d.n > r.ans ? [28, 122] : null : X.teach >= 1 && !d.moved ? [76, 122] : null; },
        miss: function () {
          var n = d.n;
          if (n < q.n) roll(n, function (me) {
            if (cor) { ph = 'stuck'; sound('no'); fx.shake(st, 0.900); X.say('Stuck on his last corner! No balloon there.'); var a0 = 0.500; tween(X, 2600, function (v) { if (me !== run) return; t = Math.min(a0, v * 6) + (v > 0.080 ? Math.sin(v * 26) * 0.090 * (1 - v * 0.500) : 0); paint(); }); return; }
            ph = 'scoot'; sound('no'); X.say(n === q.n - 1 ? 'His bottom still itches! He scoots.' : 'He still itches! He scoots.'); var from = stand(spotAt(q, s, x0, n + 1) + 1), room = stand(200), a = Math.min(from, room - 26), b = room;
            tween(X, 3300, function (v) { if (me !== run) return; var w = (1 - Math.cos(v * Math.PI * 6)) / 2; off = [from + (v < 0.120 ? 0 : (a + (b - a) * w - from) * Math.min(1, (v - 0.120) * 6)), 0, Math.sin(v * 50) * 5]; if (Math.random() < 0.350) fx.boom(st, 'dust', off[0] + q.mx * s, LANE, { n: 3, colors: ['#e2b47d', '#8fd45f'] }); paint(); });
          });
          else roll(cor ? q.n : n, function (me) {
            if (cor) { ph = 'up'; var x = stand(spotAt(q, s, x0, q.n)); X.say('One is not popped. Up he goes!'); sound('toot'); tween(X, 3000, function (v) { if (me !== run) return; off = [x - v * 12, -Math.sin(v * Math.PI) * 38, Math.sin(v * 14) * 12]; paint(); }); return; }
            ph = 'bald'; sound('no'); fx.shake(st, 0.700); X.say('Scratched two times! Now he has a bald side.'); var x2 = stand(spotAt(q, s, x0, n)); off = [x2, 0, 0]; tween(X, 2200, function (v) { if (me !== run) return; off = [x2, -Math.abs(Math.sin(v * 14)) * 3, Math.sin(v * 20) * 6]; paint(); });
          });
          X.later(6400, function () { home(); X.say(X.askFor()); });
        },
        win: function () { roll(q.n, function (me) { sound('ding'); fx.boom(st, 'star', spotAt(q, s, x0, q.n) + 6, 80, { n: 24 }); fx.punch(st, 60, 90, 1.050); X.memo.club = (X.memo.club || []).concat([r.shape]).slice(-5); X.sk.after(700, function () { if (me !== run) return; home(); paint(); if (X.solo && !X.demo) ball(); }); }); } };
      // the round one has no sides to scratch and no corners to pop: he rolls right past
      function ball() { var c = '<svg viewBox="-6 -6 12 12" style="width:100%">' + D.circ(0, 0, 5.500, '#ffd23f', 'stroke="#e2a11c" stroke-width=".7"') + D.circ(-1.700, -1, 0.800, INK) + D.circ(1.700, -1, 0.800, INK) + D.path('M-1.500 1.200q1.500 1.600 3 0', 'none', 'stroke="' + INK + '" stroke-width=".7"') + '</svg>'; X.sk.after(2600, function () { X.say(cor ? 'Circle has no corners. He pops nothing!' : 'Circle just rolls. He is round!'); fx.fly(st, '', [-8, 92], [110, 92], { html: c, size: 15, ms: 2600, high: 0, spin: 1080 }); }); }
    }
  };

  // ------------------------------------------------------------------ as many sides as his friend, but not the same sides
  var twin = {
    read: function (o, no) {
      var a = SH[o.friend], b = SH[o.shape]; if (!a || !b) no('needs `friend` and `shape`: two of ' + Object.keys(SH).join(', ')); var eq = a.n === b.n; if (eq && a.long === b.long && (a === b || a.long)) no('needs two shapes that do not need the same row, or two different ones with all sides short'); if (!eq && !b.long) no('needs a `shape` with a long side when the two do not have as many sides');
      return { kind: 'twin', friend: o.friend, shape: o.shape, l: b.long, s: b.n - b.long, same: eq && a.long === b.long, tl: eq && a.long === b.long ? 2 : eq ? a.long : 0, ts: eq && a.long === b.long ? b.n - 2 : eq ? a.n - a.long : b.n, n: b.n, eq: eq, fn: a.n };
    },
    data: function () { return { row: [] }; }, action: 'Roll!',
    say: function () { return 'Lay short or long porcupines. Each side needs one that fits.'; },
    ask: function (r) { return 'The ' + SH[r.friend].name + ' has his row. What does the ' + SH[r.shape].name + ' need?'; },
    win: function (r) { var q = SH[r.shape]; if (r.same) return 'The same row fits both! Same sides, but the ' + q.name + ' leans over.'; if (!r.eq) return 'The ' + SH[r.friend].name + ' has ' + r.fn + ' sides. The ' + q.name + ' has ' + r.n + ', and ' + r.l + (r.l === 1 ? ' is long.' : ' are long.'); return 'Both have ' + r.n + ' sides. ' + (r.l ? 'But the ' + q.name + ' has ' + r.l + ' long ' + (r.l === 1 ? 'one.' : 'ones.') : 'But the ' + q.name + ' has all sides the same.'); },
    why: function (r) { return r.same ? 'He looks different, yes! But look how long his sides are.' : (r.eq ? 'Yes, both have ' + r.n + ' sides!' : 'Yes, he has ' + r.n + ' sides!') + ' But look how long his sides are.'; },
    tell: function (r, d) { if (twin.trap(r, d)) return null; var n = d.row.length; return n < r.n ? 'Not all sides got a scratch. Count his sides.' : n > r.n ? 'Too many porcupines. Count his sides.' : 'Just as many as his sides! But are they all as long as his sides?'; },
    how: function (r) { return ['Look at each side. Is it short or long?', { at: 1, say: 'Lay one porcupine that fits each side.' }]; },
    lesson: function (r) { var q = SH[r.shape]; return [r.eq ? 'Both have ' + r.n + ' sides. That is the same!' : 'His friend has ' + r.fn + ' sides. He has ' + r.n + '.', { at: r.s, say: r.s === r.n ? 'All ' + r.n + ' sides here are short. No long ones!' : 'Here ' + r.s + (r.s === 1 ? ' side is' : ' sides are') + ' short.' }, { at: r.n, say: r.l ? 'And ' + r.l + (r.l === 1 ? ' is' : ' are') + ' long. That is different!' : r.same ? 'The same row as his friend. Only his corners lean.' : 'All the same. That is how they are different.' }]; },
    steps: function (r, slip) { var o = []; if (slip ? r.ts : r.s) o.push({ tap: 'short', times: slip ? r.ts : r.s }); if (slip ? r.tl : r.l) o.push({ tap: 'long', times: slip ? r.tl : r.l }); return o; },
    check: function (r, d) { return cnt(d.row, 0) === r.s && cnt(d.row, 1) === r.l; }, trap: function (r, d) { var s = cnt(d.row, 0), l = cnt(d.row, 1); return s === r.ts && l === r.tl; }, ready: function (r, d) { return d.row.length > 0; },
    scene: function (X, V) {
      var r = X.r, d = X.d, st = X.stage, A = SH[r.friend], Q = SH[r.shape], tot = function (q) { return q.len[0] + q.all - Math.min(0, q.x0) + 0.200; }, s = Math.min(13, 92 / tot(A), 92 / tot(Q), 27 / A.h, 27 / Q.h), YA = 62.500, YB = 99, xa = X0 - Math.min(0, A.x0) * s, xb = X0 - Math.min(0, Q.x0) * s, ph = 'sit', k = 0, t = 0, run = 0, fit = null, off = [0, 0, 0], fresh = false, slid = false, dn = null, GAP = 0;
      var wid = function (l) { return (l ? LL : 1) * s; }, end = function () { return spotAt(Q, s, xb, 1) + d.row.reduce(function (a, l) { return a + wid(l); }, 0); }, home = function () { run += 1; ph = 'sit'; k = 0; t = 0; fit = null; };
      var add = function (l) { if (ph !== 'sit') home(); if (end() + wid(l) > 99.500) { sound('no'); X.say('No more room on the grass!'); return; } d.row = d.row.concat([l]); d.moved = true; fresh = true; sound('pop'); fx.boom(st, 'dust', end() - wid(l) / 2, YB - 1, { n: 7, colors: ['#8fd45f', '#c9ef9a'] }); X.say(X.askFor()); };
      st.zone({ id: 'lane', x: 2, y: 84, w: 96, h: 17, look: 'ghost', layout: 'free', label: 'His row', showLabel: false, onDrop: function (sp) { sp.home(); if (!X.won() && X.started()) { add(sp.value); X.draw(); } } });
      [['short', 0, 20], ['long', 1, 53]].forEach(function (z) {
        var w = wid(z[1]), W = Math.max(15, w + 6), sp = X.g(st.sprite({ id: z[0], html: '<svg viewBox="' + [-W / 2, -7.500, W, 12.500].join(' ') + '" style="width:100%;height:100%;overflow:visible">' + D.rect(-W / 2 + 0.300, -7.200, W - 0.600, 12, 'rgba(255,252,240,.94)', 3, 'stroke="#c9935c" stroke-width=".6"') + porc(0, 1.900, w, {}) + '</svg>', w: W, h: 12.500, x: z[2], y: 114.500, z: 14, drag: true, value: z[1], kind: 'porc', label: z[1] ? 'A long porcupine' : 'A short porcupine', tap: function () { if (st.picked) st._pick(null); if (slid || X.won() || !X.started() || X.busy) return; X.wave += 1; add(z[1]); X.draw(); } }));
        sp.el.addEventListener('pointerdown', function (e) { dn = [e.clientX, e.clientY]; slid = false; }); sp.el.addEventListener('pointermove', function (e) { if (dn && Math.abs(e.clientX - dn[0]) + Math.abs(e.clientY - dn[1]) > 7) slid = true; });
      });
      X.key('undo', '↩', 86, 16, false, 'Take the last porcupine back', function () { if (!d.row.length) { sound('no'); return; } if (ph !== 'sit') home(); d.row = d.row.slice(0, -1); d.moved = d.row.length > 0; fresh = false; sound('tick'); }, 5.500, 114.500);
      // every porcupine runs to a side he fits. What is left over takes the sides that are left
      var match = function () { var pool = d.row.slice(), out = [], i, sd = function (i) { return Q.len[(i + 1) % Q.n] > 1 ? 1 : 0; }; for (i = 0; i < Q.n; i++) { var p = pool.indexOf(sd(i)); if (p >= 0) { out[i] = pool.splice(p, 1)[0]; } else out[i] = null; } for (i = 0; i < Q.n; i++) if (out[i] === null && pool.length) out[i] = pool.shift(); return { at: out, more: pool }; };
      var bad = function () { var o = { none: [], small: [], big: [] }; fit.at.forEach(function (l, i) { var j = (i + 1) % Q.n, want = Q.len[j] > 1 ? 1 : 0; if (l === null) o.none.push(j); else if (l < want) o.small.push(j); else if (l > want) o.big.push(j); }); return o; };
      var base = function (y, x, q) { return D.rect(-1, y - 0.400, 102, 5.400, '#c9935c', 1.800) + D.rect(-1, y - 0.400, 102, 1.400, '#e2b47d', 0.700) + D.rect(x - 0.600, y - BOX, q.len[0] * s + 0.800, BOX, '#b5703c', 0.800) + D.rect(x - 0.600, y - BOX, q.len[0] * s + 0.800, 1.300, '#dba06a', 0.600); };
      var ruler = function (q, x, y) { var o = '', i, m; for (i = 0; i < q.n; i++) { m = q.mid[i]; var L = q.len[i] > 1, nx = x + (m[0] - q.nor[i][0] * 0) * s, ny = y - m[1] * s, a = q.v[i], b = q.v[(i + 1) % q.n]; o += D.line(x + a[0] * s, y - a[1] * s, x + b[0] * s, y - b[1] * s, L ? '#ff8a00' : '#ffffff', 1.500, L ? 'class="k-glow"' : 'opacity=".9"'); } return o; };
      var paint = function () {
        var o = base(YA, xa, A) + base(YB, xb, Q), i, won = X.won(), x, H = X.pick(), help = X.help || won; for (i = 0; i < A.n; i++) o += porc(spotAt(A, s, xa, i + 1) + A.len[(i + 1) % A.n] * s / 2, YA, A.len[(i + 1) % A.n] * s, { mood: 'yay', flat: ph === 'roll' && k - 1 === i && t < 0.300 }) + (help ? K.txt(spotAt(A, s, xa, i + 1) + A.len[(i + 1) % A.n] * s / 2, YA + 3.900, i + 1, 3.900, '#ffffff') : '');
        if (!d.row.length) for (i = 0; i < 8; i++) o += P.grass(spotAt(Q, s, xb, 1) + 3 + i * 8.500, YB + 0.200, 6, '#4f9a3c', 4);
        if (fit) { fit.at.forEach(function (l, i) { if (l !== null) o += porc(spotAt(Q, s, xb, i + 1) + Q.len[(i + 1) % Q.n] * s / 2, YB, wid(l), { flat: k - 1 === i && t < 0.300 && ph === 'roll', mood: k > i ? 'yay' : '' }); }); x = spotAt(Q, s, xb, Q.n + 1); fit.more.forEach(function (l) { if (x + wid(l) < 100) o += porc(x + wid(l) / 2, YB, wid(l), {}); x += wid(l); }); if (won) for (i = 0; i < Q.n; i++) o += K.txt(spotAt(Q, s, xb, i + 1) + Q.len[(i + 1) % Q.n] * s / 2, YB + 3.900, i + 1, 3.900, Q.len[(i + 1) % Q.n] > 1 ? '#ffd23f' : '#ffffff'); }
        else { x = spotAt(Q, s, xb, 1); d.row.forEach(function (l, i) { o += porc(x + wid(l) / 2, YB, wid(l), { more: fresh && i === d.row.length - 1 && !fx.calm ? 'class="k-pop"' : '' }) + (X.teach >= 1 || X.help ? K.txt(x + wid(l) / 2, YB + 3.900, i + 1, 3.900, '#ffffff') : ''); x += wid(l); }); }
        var itch = [], b = fit ? bad() : null; if (b) for (i = 0; i < Q.n; i++) { var j = (i + 1) % Q.n; if (ph !== 'sit' && (k <= i || b.none.indexOf(j) >= 0 || b.small.indexOf(j) >= 0)) itch.push(j); }
        var ga = YA - BOX, gb = YB - BOX;
        if (ph === 'sit') o += P.at(xa, ga, 1, fuzz(A, s, { mood: 'yay' }) + hatOn(A, s, '🌼')) + P.at(xb, gb, 1, '<g class="' + (won || fx.calm ? '' : 'pp-wig') + '">' + fuzz(Q, s, { mood: won ? 'yay' : 'itch' }) + hatOn(Q, s, H) + '</g>') + (X.help && !won ? ruler(Q, xb, gb) : '');
        else { o += rolled(A, s, xa, ga, Math.min(k, A.n), k >= A.n ? 0 : t, { mood: 'yay' }); if (ph === 'roll') o += rolled(Q, s, xb, gb, k, t, { mood: won ? 'yay' : 'wow', itch: itch }); else o += P.at(off[0], YB + off[1], 1, '<g transform="rotate(' + off[2] + ' ' + Q.mx * s + ' 0)">' + fuzz(Q, s, { mood: ph === 'sneeze' ? 'wow' : 'itch', itch: ph === 'sneeze' ? [] : itch }) + hatOn(Q, s, H) + '</g>'); }
        V.set(o);
      };
      var roll = function (then) {
        var me = run += 1; fit = match(); ph = 'roll'; k = 0; t = 0; sound('toot'); var step = function () { if (me !== run) return; if (k >= Q.n) { then(me); return; } tween(X, k > 2 ? 330 : 420, function (v) { if (me !== run) return; t = v * v; paint(); }, function () { if (me !== run) return; k += 1; t = 0; var l = fit.at[k - 1], L = Q.len[k % Q.n] > 1, x = spotAt(Q, s, xb, k) + Q.len[k % Q.n] * s / 2; sound(l === null || l < (L ? 1 : 0) ? 'no' : 'chop'); fx.boom(st, 'dust', x, YB - 5, { n: L ? 14 : 7, colors: ['#fff3dc', Q.c] }); fx.note(st, x, YB - 24, k, L ? '#ffd23f' : '#ffffff'); paint(); X.sk.after(80, step); }); }; paint(); X.sk.after(420, step);
      };
      return { draw: function () { if (ph === 'sit') paint(); },
        point: function () { if (X.help) { var a = cnt(d.row, 0), b = cnt(d.row, 1); return a > r.s || b > r.l ? [88, 121] : a < r.s ? [23, 121] : b < r.l ? [56, 121] : null; } return X.teach >= 1 && !d.moved ? [37, 116] : null; },
        miss: function () {
          roll(function (me) {
            var b = bad(), x = Math.max(2 - Q.x0 * s, Math.min(97 - Q.x1 * s, spotAt(Q, s, xb, Q.n) + 4)), a = Math.max(2 - Q.x0 * s, x - 26); sound('no');
            if (b.big.length && !b.small.length && !b.none.length) { ph = 'sneeze'; X.say('Too long! It tickles his nose. Achoo!'); fx.shake(st, 0.800); fx.boom(st, 'spark', x + Q.mx * s, YB - 14, { n: 20 }); tween(X, 2600, function (v) { if (me !== run) return; off = [x - 10 * Math.min(1, v * 3), -Math.abs(Math.sin(v * 13)) * 7 * (1 - v), Math.sin(v * 26) * 12 * (1 - v)]; paint(); }); return; }
            if (!b.small.length && !b.none.length) { ph = 'sneeze'; X.say('Some porcupines have nobody to scratch!'); tween(X, 1800, function (v) { if (me !== run) return; off = [x, -Math.abs(Math.sin(v * 9)) * 3, 0]; paint(); }); return; }
            ph = 'scoot'; X.say(b.small.length ? 'Too short! His long ' + (b.small.length === 1 ? 'side still itches.' : 'sides still itch.') : 'One side got no scratch. It still itches!'); tween(X, 3300, function (v) { if (me !== run) return; var w = (1 - Math.cos(v * Math.PI * 6)) / 2; off = [x + (a - x) * w, 0, Math.sin(v * 50) * 5]; if (Math.random() < 0.350) fx.boom(st, 'dust', off[0] + Q.mx * s, YB, { n: 3, colors: ['#e2b47d', '#8fd45f'] }); paint(); });
          });
          X.later(6800, function () { home(); X.say(X.askFor()); });
        },
        win: function () { roll(function (me) { sound('ding'); fx.boom(st, 'star', 60, 80, { n: 26 }); fx.punch(st, 50, 80, 1.050); X.sk.after(600, function () { if (me !== run) return; ph = 'sit'; paint(); if (X.solo && !X.demo) fx.finale(X, ['#ffd23f', '#ff7ac0', '#ffffff']); }); }); } };
    }
  };
  var cnt = function (a, v) { return a.filter(function (x) { return x === v; }).length; };
  var KIND = { sides: tumble, corners: tumble, twin: twin };

  S.shell.add('pricklepark', function (spec) {
    PARK = spec.park === 'evening' ? 'evening' : 'day'; var M = function (G) { return KIND[G.r.kind]; };
    return K.build('pricklepark', spec, {
      picks: ['🎩', '👑', '🧢', '🎀', '🌻', '🍓'], pickKey: 'hats', pickLabel: 'He wears this', lines: ['Pick a hat for the itchy one!', 'Scratch his tummy 3 times!'], intro: 'Pick a hat for the itchy one.',
      host: '🦔', hostLabel: 'Pokey the porcupine', emoji: '🦔', done: 'Nobody itches now!', last: 'Last one. You can do it!', askSize: 4, cheerAt: [50, 32], finale: 3400, height: 124,
      read: function (o, name) { var no = function (t) { fail('pricklepark', name + ' ' + t); }; if (!KIND[o.kind]) no('needs `kind`: sides, corners or twin'); return KIND[o.kind].read(o, no); },
      data: function (G) { return M(G).data(G.r); }, say: function (G) { return M(G).say(G.r); }, ask: function (G) { return M(G).ask(G.r); }, action: function (G) { return M(G).action; }, win: function (G) { return M(G).win(G.r); }, why: function (G) { return M(G).why(G.r); }, tell: function (G, d) { return M(G).tell(G.r, d); },
      how: function (G) { return M(G).how(G.r); }, lesson: function (G) { return M(G).lesson(G.r); }, steps: function (G, slip) { return M(G).steps(G.r, slip); },
      check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready(r, d); },
      scene: function (X) {
        var V = K.view(X, 0, 24, 100, 100, 3), st = X.stage, q = SH.square, mood = 'itch'; if (!document.getElementById('pp-css')) { var c = document.createElement('style'); c.id = 'pp-css'; c.textContent = '.pp-wig{transform-box:fill-box;transform-origin:50% 100%;animation:ppwig 2.6s ease-in-out infinite}@keyframes ppwig{0%,62%,100%{transform:none}68%,80%{transform:rotate(-2.4deg)}74%,86%{transform:rotate(2.4deg)}}@media(prefers-reduced-motion:reduce){.pp-wig{animation:none}}'; document.head.appendChild(c); }
        var toy = function (step) { return '<svg viewBox="-20 -52 40 54" style="width:100%;height:100%;overflow:visible">' + D.oval(0, 0.500, 19, 2, 'rgba(40,20,20,.22)') + P.at(-15, 0, 1, fuzz(q, 30, { mood: mood, big: true }) + (step ? hatOn(q, 30, X.pick(), true) : '')) + '</svg>'; };
        if (X.gate) { X.play({ html: toy(1), w: 48, h: 62, x: 50, y: 62, hand: [56, 72], label: 'Scratch his tummy', onTap: function (n, sp) { mood = 'yay'; sp.set({ html: toy(1), w: 48, h: 62 }); fx.boom(st, 'dust', 50, 66, { n: 12, colors: ['#fff3dc', q.c] }); X.say(['', 'Aaah!', 'Oooh, more!', 'But my sides still itch!'][n] || 'Aaah!'); } }); var idle = K.view(X, 26, 31, 48, 62, 4, true), sync = function () { idle.set(X.step() === 0 ? '<svg x="26" y="31" width="48" height="62" viewBox="-20 -52 40 54" overflow="visible">' + toy(0).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '') + '</svg>' : ''); }; }
        var h = KIND[X.r.kind].scene(X, V), dr = h.draw; h.draw = function () { if (sync) sync(); if (X.started()) dr(); }; return h;
      }
    });
  });
})();
