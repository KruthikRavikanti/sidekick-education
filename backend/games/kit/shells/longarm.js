/* Sidekick game shell: longarm. The Long Arm of Lou (grades 6 to 8). It sits on core.js, look.js, pieces.js.
   Lou has not left his couch since Tuesday. For every snack he orders a telescope arm, cut to length. The map is a coordinate plane with a wall at x = 0 and a floor at y = 0.
     kind: 'bend', lou: [-2, 1], at: [3, 4], get: '🍕'       an arm with an elbow: one part goes along, the other goes up or down. 5 and 3. Then the lights go on and the arm rolls out.
                                         The slip makes itself: the minus is dropped, so -2 to 3 is 1. At least one of the two has to cross 0, and the slip may not be 0 long.
                                         lit: true shows the grid and the snack from the start (else only after the first try).
     kind: 'straight', lou: [1, 1], at: [5, 4], get: '🍩'    a straight arm, in long pieces of 10 and short pieces of 1. The distance has to be whole, up to 17.
                                         The slip makes itself: the square root is forgotten, 25 for 5. That arm goes around the world and taps Lou on the shoulder.
                                         legs: true shows the two short sides from the start.
   Coordinates are whole numbers from -15 to 15. get: 🍕 🍩 🧀 🎮 📱 🥪 🍌 🧃 🍦 🍫 🍿 🥤 🧦 🍪
   Round keys: kind and its keys; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), slippers (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, GOLD = '#ffb238', MINT = '#5fd8c4', ROSE = '#ff7d8e', INK = '#10202b', PAPER = '#fff6e6', serial = 0;
  K.look('longarm', { sound: 'chip|-4', fx: 'whoosh', sleek: { bg: ['#24485a', '#122630'], acc: GOLD, acc2: MINT, light: false, pattern: 'none', crew: { style: 'curls', gear: 'phones', skin: '#e2ab82', hair: '#5a2e1b', top: '#5fd8c4' } }, art: function (p) {
    var t = p.top, H = p.T, i, s = '', w = P.grad(['#1a3543', '#24485a']), f = P.grad(['#5a3f35', '#33241f']); s += w.def + f.def + D.rect(0, 0, 100, t + 56, w.url); for (i = 0; i < 13; i++) s += D.path('M' + (i * 8 + 1) + ' 0v' + (t + 55), 'none', 'stroke="#ffffff" stroke-width="2.600" opacity=".028"');
    // a window with a moon who has seen it all, a lamp, and the floor
    s += D.rect(66, 3, 24, 20, '#0d1b26', 1) + P.moon(82, 11, 4.200) + D.circ(72, 8, 0.4, '#fff') + D.circ(75, 16, 0.3, '#fff') + D.circ(88, 19, 0.35, '#fff') + D.path('M66 13h24M78 3v20', 'none', 'stroke="#3b6478" stroke-width="1"') + D.rect(65, 2, 26, 22, 'none', 1, 'stroke="#3b6478" stroke-width="1.600"') + P.glow(14, 12, 24, '#ffcf7a', 0.5) + D.path('M9 14l3 -9h7l3 9z', '#ffcf7a') + D.rect(15, 14, 1.200, 12, '#3b6478');
    s += D.rect(0, t + 56, 100, H, f.url); for (i = 0; i < 9; i++) s += D.line(0, t + 60 + i * 8, 100, t + 60 + i * 8, '#1f1613', 0.5, 'opacity=".6"') + D.line((i * 37) % 90 + 5, t + 60 + i * 8, (i * 37) % 90 + 5, t + 68 + i * 8, '#1f1613', 0.5, 'opacity=".6"'); return s;
  } });
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, clip = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, ease = function (k) { return k * k * (3 - 2 * k); }, neg = function (v) { return v < 0 ? '−' + -v : String(v); }, pt = function (p) { return '(' + neg(p[0]) + ',\u00a0' + neg(p[1]) + ')'; };
  var tween = function (X, ms, fn, then) { var t0 = 0; if (fx.calm || !window.requestAnimationFrame) { fn(1); if (then) then(); return; } var go = function (t) { if (!X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(go); else if (then) then(); }; window.requestAnimationFrame(go); };
  var THINGS = { '🍕': 'pizza', '🍩': 'donut', '🧀': 'cheese', '🎮': 'controller', '📱': 'phone', '🥪': 'sandwich', '🍌': 'banana', '🧃': 'juice', '🍦': 'ice cream', '🍫': 'chocolate', '🍿': 'popcorn', '🥤': 'soda', '🧦': 'sock', '🍪': 'cookie' };

  /* ================================================================ Lou, his couch and his arms */
  // 0, 0 is his shoulder. mood: '', glad, eek. q: 1 looks right, -1 left
  var lou = function (mood, q, pet) {
    var c = '#3f8f7a', d = '#2b6a5a', sk = '#f0c3a0', s = '<g transform="scale(' + (q || 1) + ' 1)">' + D.oval(-3, 6.700, 9.500, 1.100, 'rgba(0,0,0,.3)') + D.rect(-12, -4.500, 18, 9, d, 2.400) + D.rect(-12.500, 0.500, 19, 5.500, c, 1.800) + D.rect(-13.500, -1.500, 3.400, 7.800, P.light(c, 0.12), 1.600) + D.rect(4.300, -1.500, 3.400, 7.800, P.light(c, 0.12), 1.600);
    s += D.path('M-8.500 3.500q-.5 -5.300 5 -5.500t6.500 5.500z', '#8fb7d9') + D.path('M-9.500 5.500q1 -3.700 6 -3.300t8 3.300z', '#d96a5a') + [[-6, 4.400], [-2.500, 3.600], [1, 4.400]].map(function (v) { return D.circ(v[0], v[1], 0.6, '#ffe2a8'); }).join('');
    s += D.circ(-3.500, -5.200, 3.500, sk) + D.path('M-7.200 -5q-.6 -4.600 3.700 -4.700t3.700 4.300q-1.300 -2.300 -2.600 -2.300t-4 .2z', '#4a2f22') + D.circ(-5, -9.300, 0.900, '#4a2f22') + D.path('M-6.300 -3.700q2.600 3.700 5.600 0v.8q-2.700 3.300 -5.600 0z', '#8a6a58', 'opacity=".5"');
    s += mood === 'eek' ? D.circ(-4.600, -5.300, 0.950, '#fff') + D.circ(-2.200, -5.300, 0.950, '#fff') + D.circ(-4.600, -5.300, 0.400, INK) + D.circ(-2.200, -5.300, 0.400, INK) + D.oval(-3.300, -3.200, 0.700, 0.9, '#7a1230') : [-4.600, -2.200].map(function (x) { return D.circ(x, -5.100, 0.750, '#fff') + D.rect(x - 0.900, -6, 1.800, 0.9, P.dark(sk, 0.12)) + D.circ(x + 0.200, -4.900, 0.350, INK); }).join('') + D.path(mood === 'glad' ? 'M-4.700 -3.500q1.300 1.700 2.600 0z' : 'M-4.300 -3.100h1.800', mood === 'glad' ? '#7a1230' : 'none', 'stroke="#7a2f2a" stroke-width=".4"');
    return s + '</g>' + (pet ? D.pic(pet, (q || 1) * 8.500, 5, 4.600) : '');
  };
  // a white cartoon glove. It points to the right at 0 degrees; shut: it holds something
  var glove = function (x, y, a, k, shut) { return '<g transform="translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') rotate(' + a.toFixed(1) + ') scale(' + (k || 1) + ')">' + D.rect(-1.800, -1.700, 1.800, 3.400, ROSE, 0.6) + D.path(shut ? 'M0 -1.900q3.200 -.8 3.800 .6 .6 1.300 0 2.600 -.6 1.400 -3.800 .6z' : 'M0 -1.700q1.600 -.7 3 -.5l2.300 -.1q.7 .1 .6 .7t-.8 .6h-1.600l2.200 .3q.7 .2 .6 .8t-.8 .5l-2.200 -.1 1.900 .5q.6 .3 .4 .8t-.8 .4l-2.200 -.4q-1.200 .6 -2.600 .1z', '#ffffff', 'stroke="#33454f" stroke-width=".4"') + D.path('M1 -1.900q.4 -1.700 1.500 -1.600t.5 1.600', '#ffffff', 'stroke="#33454f" stroke-width=".4"') + '</g>'; };
  // a tube from (x1, y1) to (x2, y2), n pieces
  var tube = function (x1, y1, x2, y2, n, c, w) { var s = D.line(x1, y1, x2, y2, P.dark(c, 0.35), w + 0.7) + D.line(x1, y1, x2, y2, c, w), i, L = Math.hypot(x2 - x1, y2 - y1), dx = (y2 - y1) / (L || 1) * w * 0.5, dy = -(x2 - x1) / (L || 1) * w * 0.5; if (n > 1 && L / n > 0.9) for (i = 1; i < n; i++) { var x = x1 + (x2 - x1) * i / n, y = y1 + (y2 - y1) * i / n; s += D.line(x - dx, y - dy, x + dx, y + dy, P.dark(c, 0.35), Math.min(0.6, L / n * 0.25)); } return s; };

  /* ================================================================ the map */
  var MX = 1.5, MY = 26, MW = 97, MH = 55;
  var plan = function (r) { var a = Math.min(r.lou[0], r.at[0], 0) - 1, b = Math.max(r.lou[0], r.at[0], 0) + 1, c = Math.min(r.lou[1], r.at[1], 0) - 1, d = Math.max(r.lou[1], r.at[1], 0) + 1; r.U = Math.min((MW - 16) / (b - a), (MH - 20) / (d - c), 9); r.ox = MX + MW / 2 - (a + b) / 2 * r.U; r.oy = MY + MH / 2 + (c + d) / 2 * r.U + 0.5; r.p = [r.ox + r.lou[0] * r.U, r.oy - r.lou[1] * r.U]; r.q = [r.ox + r.at[0] * r.U, r.oy - r.at[1] * r.U]; };
  var map = function (r, lit, inner) {
    var id = 'lm' + (serial += 1), s = '<clipPath id="' + id + '"><rect x="' + (MX + 0.8) + '" y="' + (MY + 0.8) + '" width="' + (MW - 1.600) + '" height="' + (MH - 1.600) + '" rx="1.600"/></clipPath>' + D.rect(MX, MY, MW, MH, '#0b171f', 2.200, 'stroke="#3b6478" stroke-width=".8"') + '<g clip-path="url(#' + id + ')">', i, g = P.grad([lit ? '#e9d9bb' : '#16303d', lit ? '#dcc7a2' : '#10232d']);
    s += g.def + D.rect(MX, MY, MW, MH, g.url); if (lit) { for (i = Math.ceil((MX - r.ox) / r.U); i <= (MX + MW - r.ox) / r.U; i++) s += D.line(r.ox + i * r.U, MY, r.ox + i * r.U, MY + MH, '#b99f74', 0.250); for (i = Math.ceil((r.oy - MY - MH) / r.U); i <= (r.oy - MY) / r.U; i++) s += D.line(MX, r.oy - i * r.U, MX + MW, r.oy - i * r.U, '#b99f74', 0.250); } else s += P.glow(r.p[0], r.p[1], 26, '#6fb7ff', 0.4);
    var c = lit ? '#7a4a35' : '#4f7f92'; s += D.rect(r.ox - 0.8, MY, 1.600, MH, c) + D.rect(MX, r.oy - 0.8, MW, 1.600, c) + D.text(r.ox + 3, clip(r.oy + 5, MY + 6, MY + MH - 1.500), '0', 4.200, lit ? '#7a4a35' : '#a9d3e2', 'middle', lit ? '#e9d9bb' : '#10232d'); return s + inner + '</g>';
  };
  var name = function (x, y, t, lit) { var w = t.length * 2 + 3; x = clip(x, MX + w / 2 + 1, MX + MW - w / 2 - 1); y = clip(y, MY + 4.500, MY + MH - 2.500); return D.rect(x - w / 2, y - 3.600, w, 5.200, INK, 1.500, 'opacity=".88"') + K.txt(x, y + 0.200, t, 3.500, '#ffffff'); };
  // how one part of the way is made: up to the wall and then on
  var crosses = function (a, b) { return a * b < 0; }, way = function (a, b, wall) { return crosses(a, b) ? 'From ' + neg(a) + ' to ' + wall + ' at 0 is ' + Math.abs(a) + ', and on to ' + neg(b) + ' is ' + Math.abs(b) + ' more: ' + Math.abs(a - b) + '.' : 'From ' + neg(a) + ' to ' + neg(b) + ' is ' + Math.abs(a - b) + '. It does not cross 0.'; };
  var lanes = [[82.5, 15], [98.5, 15]], LX = 4;

  var common = {
    height: 116, action: 'Send the arm',
    ready: function (r, d) { return r.kind === 'bend' ? d.a > 0 && d.b > 0 : d.a + d.b > 0; }, data: function () { return { a: 0, b: 0 }; }
  };
  var BEND = Object.assign({}, common, {
    say: function (r) { return 'Pull out both parts of the arm on the workbench. One piece is one step on the map.'; },
    ask: function (r) { return 'Lou is at ' + pt(r.lou) + ', the ' + r.it + ' at ' + pt(r.at) + '. How long is each part?'; },
    win: function (r) { return 'Along ' + r.ans[0] + ', ' + (r.at[1] > r.lou[1] ? 'up ' : 'down ') + r.ans[1] + '. The arm fits, and Lou did not move.'; },
    why: function (r) { var i = r.ans[0] !== r.slip[0] ? 0 : 1; return way(r.lou[i], r.at[i], i ? 'the floor' : 'the wall') + ' Not ' + r.slip[i] + '.'; },
    tell: function (r, d) { if (d.a === r.slip[0] && d.b === r.slip[1]) return null; var i = d.a !== r.ans[0] ? 0 : 1, v = i ? d.b : d.a; return (i ? 'Up or down' : 'Along') + ': ' + (v === r.ans[i] + 1 ? 'one too long. Count the steps between the points, not the points.' : way(r.lou[i], r.at[i], i ? 'the floor' : 'the wall')); },
    how: function (r) { return ['Pull out the part that goes along.', { at: r.ans[0], say: 'Then the part that goes ' + (r.at[1] > r.lou[1] ? 'up.' : 'down.') }]; },
    lesson: function (r) { return ['First along, from ' + neg(r.lou[0]) + ' to ' + neg(r.at[0]) + '.', { at: r.ans[0], say: way(r.lou[0], r.at[0], 'the wall') }, { at: r.ans[0] + r.ans[1], say: way(r.lou[1], r.at[1], 'the floor') }]; },
    check: function (r, d) { return d.a === r.ans[0] && d.b === r.ans[1]; }, trap: function (r, d) { return !BEND.check(r, d) && [d.a, d.b].every(function (v, i) { return v === r.ans[i] || v === r.slip[i]; }); }   // the minus dropped on one part only is the same mistake
  });
  var STRAIGHT = Object.assign({}, common, {
    say: function () { return 'Build the arm out of pieces of 10 and pieces of 1.'; },
    ask: function (r) { return 'Lou is at ' + pt(r.lou) + ', the ' + r.it + ' at ' + pt(r.at) + '. How long is a straight arm?'; },
    win: function (r) { return r.legs[0] + '² + ' + r.legs[1] + '² = ' + r.sq + ', and √' + r.sq + ' = ' + r.ans + '. Straight to the ' + r.it + '.'; },
    why: function (r) { return r.legs[0] + '² + ' + r.legs[1] + '² = ' + r.sq + ' is a square, not a length. The arm is only one side of that square.'; },
    tell: function (r, d) { if (STRAIGHT.trap(r, d)) return null; var n = 10 * d.a + d.b; if (n === r.legs[0] + r.legs[1]) return r.legs[0] + ' + ' + r.legs[1] + ' goes along and then up. A straight arm is shorter.'; var q = [Math.max(r.legs[0], r.legs[1]), Math.min(r.legs[0], r.legs[1])].map(function (v) { return v * v; }); if (n === q[0] - q[1]) return q[0] + ' − ' + q[1] + ' takes a square away. Put both together: ' + q[0] + ' + ' + q[1] + ' = ' + r.sq + ' is the square on the arm.'; if (n < Math.max(r.legs[0], r.legs[1]) + 0.500) return 'The straight way is longer than each of the two short sides, ' + r.legs[0] + ' and ' + r.legs[1] + '.'; return n + '² is ' + n * n + '. But ' + r.legs[0] + '² + ' + r.legs[1] + '² is ' + r.sq + '.'; },
    how: function (r) { return ['Lay out short pieces of 1 and long pieces of 10.', { at: 1, say: 'Together they are one straight arm.' }]; },
    lesson: function (r) { var n = r.ans > 9 ? 1 + r.ans % 10 : r.ans; return [{ at: 0, say: 'Along it is ' + r.legs[0] + ', up or down ' + r.legs[1] + '. A right triangle!' }, { at: 0, say: r.legs[0] + '² + ' + r.legs[1] + '² = ' + r.sq + '. That is the square on the arm.' }, { at: n, say: r.ans + ' × ' + r.ans + ' = ' + r.sq + '. So one side, the arm, is ' + r.ans + '.' }]; },
    check: function (r, d) { return 10 * d.a + d.b === r.ans; }, trap: function (r, d) { return 10 * d.a + d.b === r.sq; }
  });
  var steps = function (r, slip) { var v = r.kind === 'bend' ? (slip ? r.slip : r.ans) : [Math.floor((slip ? r.sq : r.ans) / 10), (slip ? r.sq : r.ans) % 10], out = [], n = v[0]; while (n > 0) { out.push({ tap: 'ap', times: Math.min(12, n) }); n -= 12; } if (v[1]) out.push({ tap: 'bp', times: v[1] }); return out; };

  function scene(X) {
    var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 93, 3), bend = r.kind === 'bend', show = null, run = 0, max = bend ? [15, 15] : [30, 12], unit = bend ? [4.700, 4.700] : [2.400, 4.700], sx = r.at[0] >= r.lou[0] ? 1 : -1, sy = r.at[1] >= r.lou[1] ? 1 : -1, names = bend ? ['along', sy > 0 ? 'up' : 'down'] : ['pieces of 10', 'pieces of 1'], pet = X.pick();
    var home = function () { if (show) { run += 1; show = null; } }, set = function (k, v) { home(); var i = k === 'a' ? 0 : 1; v = clip(v, 0, max[i]); if (v === d[k]) { sound('no'); return; } sound(v > d[k] ? 'pop' : 'tick'); d[k] = v; d.moved = d.a + d.b > 0; };
    ['a', 'b'].forEach(function (k, i) { var y = lanes[i][0] + 7.500; X.key(k + 'm', '−', 82, 10.5, false, 'One less: ' + names[i], function () { set(k, d[k] - 1); }, 6, y, 11.5); X.key(k + 'p', '+', 93, 10.5, true, 'One more: ' + names[i], function () { set(k, d[k] + 1); }, 6, y, 11.5);
      K.touch(st, { x: 2, y: lanes[i][0], w: 74.500, h: 15, z: 11, on: function () { return X.started() && !X.won() && !show; }, value: function () { return d[k]; }, want: function (x) { return clip(Math.round((x - LX - 1) / unit[i]), 0, max[i]); }, set: function (v) { X.wave += 1; set(k, v); X.say(X.askFor()); X.draw(); st.changed(); } }); });
    // everybody pulls at Lou first. That draws a dashed way on the map: straight, or along and then up. It says nothing about how long it is
    var way = null, pull = false; K.touch(st, { x: MX, y: MY, w: MW, h: MH, z: 10, on: function () { return X.started() && !X.won() && !show && !X.demo; }, start: function (p) { pull = Math.hypot(p[0] - r.p[0], p[1] - r.p[1] + 1) < 13; if (pull) { sound('pop'); way = p; paint(); } else { if (way) { way = null; paint(); } K.nope(st, p[0], p[1]); } }, value: function () { return -1; }, want: function (x, y) { if (pull) { way = [clip(x, MX + 2, MX + MW - 2), clip(y, MY + 2, MY + MH - 2)]; paint(); } return null; }, set: function () {} });
    var L = Math.hypot(r.q[0] - r.p[0], r.q[1] - r.p[1]), ux = (r.q[0] - r.p[0]) / L, uy = (r.q[1] - r.p[1]) / L, ang = Math.atan2(uy, ux) * 57.29578;
    var edge = function (dx, dy) { var a = dx > 0 ? (MX + MW + 3 - r.p[0]) / dx : dx < 0 ? (MX - 3 - r.p[0]) / dx : 1e9, b = dy > 0 ? (MY + MH + 3 - r.p[1]) / dy : dy < 0 ? (MY - 3 - r.p[1]) / dy : 1e9; return Math.min(a, b); };
    // the square that stands on the arm, on the side with more room
    var onArm = function () { var c = r.ans, U = r.U, s = '', i, q = -1, mx = r.p[0] + ux * L / 2, my = r.p[1] + uy * L / 2; if (Math.hypot(mx + uy * L / 2 - 50, my - ux * L / 2 - 53.5) < Math.hypot(mx - uy * L / 2 - 50, my + ux * L / 2 - 53.5)) q = 1; s = '<g transform="translate(' + r.p[0].toFixed(2) + ' ' + r.p[1].toFixed(2) + ') rotate(' + ang.toFixed(2) + ')">' + D.rect(0, q > 0 ? -L : 0, L, L, 'rgba(255,125,142,.30)', 0, 'stroke="' + ROSE + '" stroke-width=".6"'); for (i = 1; i < c; i++) s += D.line(i * U, 0, i * U, -q * L, '#c2475a', 0.200) + D.line(0, -q * i * U, L, -q * i * U, '#c2475a', 0.200); return s + '</g>' + D.text(clip(mx + q * uy * L * 0.7 + sx * 5, 14, 86), clip(my - q * ux * L * 0.7 + 2, 36, 77), r.sq + ' squares', 4.600, '#8e2438', 'middle', '#fff6e6'); };
    function paint() {
      var s = '', i, k = show ? show.k : 0, back = show ? show.back : 0, help = X.help || X.demo, lit = !!show || help || X.won() || r.kind === 'straight' || r.lit, inner = '', ok = X.won(), mood = show ? show.mood : '', cx = r.p[0] + (r.q[0] - r.p[0]), glad = show && back >= 1;
      // the two short sides, and what they are made of
      if (help || r.showLegs || (show && !ok && !bend)) {
        var leg = function (x1, y1, x2, y2, a, b, up) { var z = crosses(a, b), o = '', w = up ? [r.p[0], r.oy] : [r.ox, y1], c1 = '#1b7a6c', c2 = '#8e4fc0'; if (z) { o += D.line(x1, y1, up ? x1 : w[0], up ? w[1] : y1, c1, 1.100, 'stroke-dasharray="2 1.600"') + D.line(up ? x1 : w[0], up ? w[1] : y1, x2, y2, c2, 1.100, 'stroke-dasharray="2 1.600"'); if (bend) { var m1 = up ? (y1 + r.oy) / 2 : (x1 + r.ox) / 2, m2 = up ? (y2 + r.oy) / 2 : (x2 + r.ox) / 2, side = up ? (x1 > 50 ? 4 : -4) : 0; o += up ? D.text(x1 + side, m1 + 1.600, Math.abs(a), 4.600, c1, 'middle', '#fff6e6') + D.text(x1 + side, m2 + 1.600, Math.abs(b), 4.600, c2, 'middle', '#fff6e6') : D.text(m1, y1 + 5.200, Math.abs(a), 4.600, c1, 'middle', '#fff6e6') + D.text(m2, y1 + 5.200, Math.abs(b), 4.600, c2, 'middle', '#fff6e6'); return o; } } else o += D.line(x1, y1, x2, y2, c1, 1.100, 'stroke-dasharray="2 1.600"'); return o + D.text(up ? x1 + (sx > 0 ? 4 : -4) : (x1 + x2) / 2, up ? (y1 + y2) / 2 + 1.600 : y1 + (sy > 0 ? 5.200 : -2.200), Math.abs(a - b), 4.800, c1, 'middle', '#fff6e6'); };
        if (!bend && help && !ok) inner += onArm(); inner += leg(r.p[0], r.p[1], r.q[0], r.p[1], r.lou[0], r.at[0], false) + leg(r.q[0], r.p[1], r.q[0], r.q[1], r.lou[1], r.at[1], true);
      }
      var hx = r.p[0], hy = r.p[1], ga = bend ? (sx > 0 ? 0 : 180) : ang, n = 10 * d.a + d.b, arms = '', far = false;
      if (show) {
        if (bend) { var e = back ? 1 - ease(back) : 1, k1 = clip(k * 2, 0, 1) * clip(e * 2, 0, 1), k2 = clip(k * 2 - 1, 0, 1) * clip(e * 2 - 1, 0, 1), ex = hx + sx * d.a * r.U * ease(k1), ey = hy - sy * d.b * r.U * ease(k2); arms += tube(hx, hy, ex, hy, d.a, GOLD, 2.200) + (k2 > 0 ? tube(ex, hy, ex, ey, d.b, MINT, 2.200) : '') + D.circ(ex, hy, 1.500, '#ffffff', 'stroke="#33454f" stroke-width=".4"'); ga = k2 > 0 ? (sy > 0 ? -90 : 90) : ga; hx = ex; hy = ey; }
        else { var want = n * r.U, lim = edge(ux, uy), len = want * ease(back ? 1 - back : clip(k * 1.500, 0, 1)); far = want > lim + 12; if (far) { len = Math.min(lim, lim * k * 2.200); arms += tube(hx, hy, hx + ux * len, hy + uy * len, 0, GOLD, 2.400); if (k > 0.62) { var b2 = edge(-ux, -uy), l2 = b2 - (b2 - 5.500) * ease((k - 0.62) / 0.38); arms += tube(r.p[0] - ux * b2, r.p[1] - uy * b2, r.p[0] - ux * l2, r.p[1] - uy * l2, 0, GOLD, 2.400) + glove(r.p[0] - ux * (l2 - 0.500), r.p[1] - uy * (l2 - 0.500), ang, 1.250); } if (k > 0.45 && k < 0.8) arms += D.pic('🌍', 50, 53, 26); } else arms += tube(hx, hy, hx + ux * len, hy + uy * len, n, GOLD, 2.400); hx += ux * len; hy += uy * len; }
      }
      var near = ok && show && (back > 0 || k >= 1), tx = near ? hx + (bend ? 0 : ux * 2.500) : r.q[0], ty = near ? hy - (bend ? sy * 2.500 : -uy * 2.500) : r.q[1];
      if (way && !show) inner += D.path('M' + r.p[0].toFixed(1) + ' ' + r.p[1].toFixed(1) + (bend ? 'H' + way[0].toFixed(1) + 'V' + way[1].toFixed(1) : 'L' + way[0].toFixed(1) + ' ' + way[1].toFixed(1)), 'none', 'stroke="' + ROSE + '" stroke-width="1.200" stroke-dasharray="2.200 1.600"') + glove(way[0], way[1], bend ? (way[1] < r.p[1] ? -90 : 90) : Math.atan2(way[1] - r.p[1], way[0] - r.p[0]) * 57.29578, 0.900);
      inner += P.at(r.p[0], r.p[1] + 1.500, 0.880, lou(glad ? 'glad' : mood, sx, pet)) + arms;
      if (lit) { if (!near) inner += D.circ(r.q[0], r.q[1], 5.200, 'rgba(255,255,255,.35)'); if (!(near && back >= 1)) inner += D.pic(r.o.get, tx, ty, 8); } else inner += '';
      if (show && !far && !(near && back >= 1)) inner += glove(hx, hy, ga, 1.250, near);
      if (!show) { inner += name(r.p[0] - sx * 2, sy > 0 ? r.p[1] - 11.500 : r.p[1] + 13.500, 'Lou ' + pt(r.lou)); if (lit) inner += !bend && help ? name(r.q[0] + sx * 13, r.q[1] + 1.500, pt(r.at)) : name(r.q[0], r.q[1] + (sy > 0 ? -5.500 : 8.500), pt(r.at)); else inner += K.txt(sx > 0 ? 82 : 18, 74, 'dark in here', 3.600, '#6fa3b8'); }
      s += map(r, lit, inner);
      // the workbench: two parts, or long and short pieces
      s += D.rect(MX, 82, MW, 32.500, '#1a323f', 2.200, 'stroke="#3b6478" stroke-width=".6"');
      [d.a, d.b].forEach(function (v, i) { var y = lanes[i][0], c = i ? MINT : GOLD, u = unit[i], x1 = LX + 1 + v * u, yy = y + 10; s += K.txt(LX, y + 4.600, names[i] + (v ? ': ' + v : ''), 3.700, c, 'start') + (bend ? D.arrow(LX + 25, y + 3.400 + (i ? sy * 2 : 0), LX + 25 + (i ? 0 : sx * 5), y + 3.400 - (i ? sy * 2 : 0), c, 0.7) : ''); for (var j = 1; j <= max[i]; j++) s += D.line(LX + 1 + j * u, yy + 2.600, LX + 1 + j * u, yy + 3.700, '#3b6478', 0.300); s += D.line(LX + 1, yy - 2, LX + 1, yy + 2, '#8aa7b4', 0.8) + (v ? tube(LX + 1, yy, x1, yy, v, c, 3.400) : ''); s += i || bend ? glove(x1 + 0.800, yy, 0, 0.850) : D.circ(x1 + 1, yy, 1.300, '#ffffff', 'stroke="#33454f" stroke-width=".4"'); if (i === 0) s += D.line(3, 98, 97, 98, '#3b6478', 0.400); });
      if (!bend && (d.a || d.b)) s += D.rect(50, 83.800, 25.500, 6.200, PAPER, 1.600) + K.txt(62.800, 88.400, 'arm: ' + n, 4.200, INK);
      V.set(s); ['am', 'ap', 'bm', 'bp'].forEach(function (id) { var sp = st.sprites[id]; if (sp && X.started()) { if (show || X.won()) sp.hide(); else sp.show(); } });
    }
    var send = function (then) { var me = run += 1, n = 10 * d.a + d.b, far = !bend && n * r.U > edge(ux, uy) + 12; show = { k: 0, back: 0, mood: '' }; sound('toot'); paint(); tween(X, far ? 2600 : bend ? 1700 : 1300, function (k) { if (me === run && show) { show.k = k; if (far && k > 0.95) show.mood = 'eek'; paint(); } }, function () { if (me !== run) return; show.k = 1; if (!X.won()) show.mood = 'eek'; paint(); then(me, far, n); }); };
    X.play({ html: toy(0), w: 70, h: 50, x: 50, y: 62, label: 'The arm of the catalog', hand: [56, 70], onTap: function (n, sp) { sp.set({ html: toy(n), w: 70, h: 50 }); sound(n > 2 ? 'ding' : 'pop'); if (n > 2) fx.boom(st, 'star', 82, 58, { n: 14, colors: [GOLD, MINT, '#ffffff'] }); } });
    var V0 = X.gate ? K.view(X, 0, 24, 100, 74, 2, true) : null, hall = function () { if (V0) V0.set(X.step() === 0 ? P.glow(50, 66, 44, '#6fb7ff', 0.450) + D.rect(4, 88, 92, 1.600, '#1f1613') + P.at(53, 68, 2.900, lou('', 1)) : ''); }; hall();
    return {
      draw: function () { hall(); paint(); }, picked: function () { pet = X.pick(); hall(); },
      begin: function () { pet = X.pick(); },
      point: function () { if (show) return null; var v = bend ? r.ans : [Math.floor(r.ans / 10), r.ans % 10], i; if (!X.help) return X.teach >= 2 && !d.moved ? [24, 97] : null; if (!bend && 10 * d.a + d.b === r.ans) return null; for (i = 0; i < 2; i++) if ((i ? d.b : d.a) !== v[i]) return [(i ? d.b : d.a) < v[i] ? 95 : 84, lanes[i][0] + 13]; return null; },
      miss: function () { send(function (me, far, n) {
        sound('no'); fx.shake(st, far ? 1.400 : 0.700); if (far) { fx.boom(st, 'star', r.p[0], r.p[1] - 6, { n: 14, colors: [GOLD, '#ffffff'] }); X.say(['Around the world, and somebody taps Lou on the shoulder. It is Lou.', 'The arm waves hello in Peru and comes in through the back door.', 'Lou has now shaken hands with himself.'][X.index % 3]); }
        else if (bend) { var short = d.a < r.ans[0] && crosses(r.lou[0], r.at[0]) && d.a <= Math.abs(r.lou[0]); X.say(short ? 'Still in his own room. He is holding the cactus. Ow.' : ['He caught a lamp. It was on.', 'He is petting a cat. He has no cat.', 'That was the neighbor. She says good evening.'][X.index % 3]); }
        else X.say(n * r.U > L + 1 ? 'Right through it, and into grandma’s cake.' : 'Too short. The glove waves at the ' + r.it + '.');
        X.later(8000, function () { if (me === run) { home(); X.say(X.askFor()); } }); }); },
      win: function () { X.say('Whirrr.'); send(function (me) { sound('ding'); fx.boom(st, 'ring', r.q[0], r.q[1], { size: 0.8, colors: [GOLD] }); tween(X, 1100, function (k) { if (me === run && show) { show.back = k; paint(); } }, function () { if (me !== run || !show) return; show.back = 1; paint(); fx.boom(st, 'confetti', r.p[0], r.p[1], { n: 28, colors: [GOLD, MINT, ROSE, '#ffffff'] }); X.say(['“I went nowhere, and I have ' + (/^[aeiou]/.test(r.it) ? 'an ' : 'a ') + r.it + '.”', '“That was my exercise for today.”', '“Tell the stairs I miss them. No, do not.”', 'He high fives himself. From far away.', '“Tomorrow I might stand up. Might.”'][X.solo ? 4 : Math.min(3, X.index)]); if (X.solo) fx.finale(X, [GOLD, MINT, ROSE, '#ffffff']); }); }); }
    };
  }
  function toy(n) { var x = [-14, -4, 8, 21][n]; return '<svg viewBox="-34 -25 70 50" style="width:100%;height:100%;overflow:visible;pointer-events:none">' + D.rect(-32, -9, 15, 18, '#d96a5a', 2) + D.rect(-30.500, -7.500, 12, 15, '#b9503f', 1.500) + D.text(-24.500, 2.300, 'ARM', 5, '#fff6e6', 'middle', '#8a3528') + tube(-17, 0, x, 0, [1, 3, 5, 8][n], GOLD, 5) + glove(x + 1, 0, n === 3 ? -14 : 0, 2.200, false) + '</svg>'; }

  var KIND = { bend: BEND, straight: STRAIGHT }, of = function (r) { return KIND[r.kind]; };
  S.shell.add('longarm', function (spec) {
    return K.build('longarm', spec, {
      picks: ['🦆', '🐢', '🐙', '🦩', '🐸', '🦔'], pickKey: 'slippers', pickLabel: 'These slippers', lines: ['Which slippers is Lou wearing?', 'A new arm! Tap it 3 times.'], intro: 'Pick slippers for Lou.', emoji: '🛋️', host: '🛋️', done: 'Lou is full. Lou is still on the couch.', last: 'Last snack. It is far away.', askSize: 4.1,
      height: 116, action: 'Send the arm',
      read: function (o, nm) {
        var no = function (m) { fail('longarm', nm + ' ' + m); }, r = { kind: o.kind, lou: o.lou, at: o.at, o: o, lit: !!o.lit, showLegs: !!o.legs }; if (!KIND[o.kind]) no("needs `kind`: 'bend' or 'straight'"); if (![o.lou, o.at].every(function (p) { return Array.isArray(p) && p.length === 2 && int(p[0], -15, 15) && int(p[1], -15, 15); })) no('needs `lou` and `at`, two points like [-2, 1]'); r.it = THINGS[o.get]; if (!r.it) no('needs `get`: ' + Object.keys(THINGS).join(' '));
        r.legs = [Math.abs(o.at[0] - o.lou[0]), Math.abs(o.at[1] - o.lou[1])]; if (!r.legs[0] || !r.legs[1]) no('has two points in one line. There is no triangle'); if (o.kind === 'bend') { r.ans = r.legs; r.slip = [0, 1].map(function (i) { return Math.abs(Math.abs(o.at[i]) - Math.abs(o.lou[i])); }); if (r.slip.join() === r.ans.join()) no('has to cross 0 somewhere'); if (!r.slip[0] || !r.slip[1]) no('has a slip that is 0 long'); if (r.ans[0] > 15 || r.ans[1] > 15) no('has a part longer than 15'); }
        else { r.sq = r.legs[0] * r.legs[0] + r.legs[1] * r.legs[1]; r.ans = Math.sqrt(r.sq); if (r.ans % 1 || r.ans > 17) no('needs a whole distance up to 17'); } plan(r); return r;
      },
      like: function (r) { return r.kind; }, data: function (G) { return of(G.r).data(G.r); }, say: function (G) { return of(G.r).say(G.r); }, ask: function (G) { return of(G.r).ask(G.r); }, win: function (G) { return of(G.r).win(G.r); }, why: function (G) { return of(G.r).why(G.r); }, tell: function (G, d) { return of(G.r).tell(G.r, d); },
      how: function (G) { return of(G.r).how(G.r); }, lesson: function (G) { return of(G.r).lesson(G.r); }, steps: function (G, slip) { return steps(G.r, slip); }, check: function (r, d) { return of(r).check(r, d); }, trap: function (r, d) { return of(r).trap(r, d); }, ready: function (r, d) { return of(r).ready(r, d); }, scene: scene
    });
  });
})();
