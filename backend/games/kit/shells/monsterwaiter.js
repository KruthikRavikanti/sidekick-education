/* Sidekick game shell: monsterwaiter. Monster Waiter: Nelly the lake monster does the room service in a castle hotel. It sits on core.js, look.js, pieces.js.
   The castle stands in the lake. The water line is the x-axis (0 to 8), the tower at the left is the y-axis (0 to 6), and there is a window at every point.
   When a point of the game does not fit, the whole castle grows by itself: 0 to 10 across and 0 to 8 up.
   Nelly swims along the water, her neck stretches up the wall. At any other window somebody is in the bath.
     kind: 'pull', orders: [[0, 4]]                      pull her head anywhere with a finger, then leave the tray there. At least one order has one 0. The trap makes
                                                         itself: a point with x = 0 is put on the x-axis, (0, 4) at (4, 0). A 0 needs a partner from 1 to 8
     kind: 'pull', orders: [[4, 0, 'x-axis, 4 from the corner']]     an order in words
     kind: 'strokes', from: [2, 1], orders: [[4, 3]]     fog: no numbers. Swipe or drag right for strokes, up for floors, Home starts at the corner again. The trap makes
                                                         itself: every order is counted from the window before it (from is where she is at first), so (6, 4)
   Round keys: kind, orders (1 to 3), from; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), menu (six emoji to serve), night (true: dark and foggy), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#23304a', ACROSS = '#d9601a', UP = '#0b7f8c', dark = false, GX = 8, GY = 6, CX = 9.800, CY = 9.600;
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; };
  var px = function (x) { return 16 + x * CX; }, py = function (y) { return 90.500 - y * CY; }, f2 = function (v) { return Math.round(v * 100) / 100; };
  var pair = function (q) { return '(' + q[0] + ', ' + q[1] + ')'; }, name = function (q) { return q[2] || pair(q); };
  var GUEST = ['🦉', '🐰', '🦊', '🐼', '🐨', '🐯', '🐵', '🐸', '🐷', '🐔'], who = function (q) { return GUEST[(q[0] * 3 + q[1] * 7) % 10]; };

  // ---- Nelly. (x, y) is the middle of her head, w the water line. She is green, polite, and wears a bow tie
  var head = function (mood, dish) {
    var g = P.grad(['#8fe3b4', '#3fae83', '#2a8468'], 'ball'), wow = mood === 'wow', yay = mood === 'yay', t = g.def;
    t += D.path('M-3.600 -3.200l-1.600 -3.400M.6 -4l.4 -3.500', 'none', 'stroke="#2a8468" stroke-width="1.200"') + D.circ(-5.300, -7, 1.100, '#ffd23f') + D.circ(1, -8, 1.100, '#ffd23f');
    t += D.path('M-5.800 1.500q-1 -6.300 4.500 -6.500 3.500 0 4.600 3 3.700 .2 4.200 2.600 .3 3.200 -4.800 3.400h-4.700q-3.200 0 -3.800 -2.500z', g.url) + D.oval(5.700, -0.200, 0.500, 0.600, '#1f6a53') + D.oval(-3.600, 1.600, 1.300, 0.800, '#ff9fb0', 'opacity=".7"');
    t += D.circ(-1.300, -2.200, 1.900, '#ffffff') + D.circ(-0.900, -2, wow ? 0.600 : 1, '#1c2340') + D.circ(-1.200, -2.500, 0.350, '#ffffff') + D.path('M-3.200 -3.400q1.700 -1.500 3.600 -.7', 'none', 'stroke="#1f6a53" stroke-width=".6"');
    t += wow ? D.oval(3.300, 2, 1.100, 1.200, '#6a2340') : D.path('M.8 1.600q2.600 ' + (yay ? 2.600 : 1.300) + ' 5.200 -.6', yay ? '#6a2340' : 'none', 'stroke="#1f6a53" stroke-width=".6"');
    if (dish) t += D.oval(-1.800, -5.400, 5.500, 0.900, '#dfe6f2', 'stroke="#8f9cb8" stroke-width=".3"') + (dish === 'lid' ? D.path('M-6 -5.700a4.300 4 0 0 1 8.400 0z', '#eef3fb', 'stroke="#8f9cb8" stroke-width=".4"') + D.circ(-1.800, -10.300, 0.800, '#ffd23f') : D.pic(dish, -1.800, -9, 6.500));
    return t;
  };
  var nelly = function (x, y, w, mood, o) {
    o = o || {}; var g = P.grad(['#2f9676', '#7fdcaa', '#3fae83'], 'flat'), s = g.def, i, n = Math.max(0, w - y), hump = function (dx, k) { return D.path('M' + f2(x + dx - 6 * k) + ' ' + (w + 3) + 'q' + 6 * k + ' ' + -11 * k + ' ' + 12 * k + ' 0z', '#3fae83') + D.circ(x + dx - 1.500, w - 0.800, 0.800 * k, '#8fe3b4') + D.circ(x + dx + 1.800, w + 0.300, 0.600 * k, '#8fe3b4'); };
    s += '<g ' + (o.still ? '' : 'class="k-bob"') + '>' + hump(-11, 0.900) + hump(11, 0.800) + D.path('M' + f2(x + 18) + ' ' + (w + 2) + 'q2 -5 4.500 -5.500 -1 3 .2 6z', '#3fae83') + '</g>';
    if (n > 1) { s += D.path('M' + f2(x - 3.600) + ' ' + (w + 3) + 'C' + f2(x - 2.400) + ' ' + f2(w - n * 0.350) + ' ' + f2(x - 3.400) + ' ' + f2(w - n * 0.600) + ' ' + f2(x - 4) + ' ' + f2(y) + 'H' + f2(x + 1) + 'C' + f2(x + 1.600) + ' ' + f2(w - n * 0.600) + ' ' + f2(x + 2.300) + ' ' + f2(w - n * 0.350) + ' ' + f2(x + 3.200) + ' ' + (w + 3) + 'z', g.url); for (i = 5; i < n - 6; i += 5) s += D.circ(x + (i % 2 ? 0.400 : -2), w - i, 0.700, '#2a8468', 'opacity=".55"'); if (n > 8) s += D.path('M' + f2(x - 1.500) + ' ' + f2(y + 5.500) + 'l-3.200 -1.600v3.200zM' + f2(x - 1.500) + ' ' + f2(y + 5.500) + 'l3.200 -1.600v3.200z', '#e0325a') + D.circ(x - 1.500, y + 5.500, 0.800, '#a81f42'); }
    return s + P.at(x, y - (n < 1 ? 2.500 : 0), 1, mood === 'wow' ? '<g class="k-shake">' + head(mood, o.dish) + '</g>' : head(mood, o.dish));
  };
  // a window with its middle on (x, y). lit: warm light and a guest
  var pane = function (x, y, lit, more) { return GX > 8 ? P.at(x, y, 0.780, pane0(0, 0, lit, more)) : pane0(x, y, lit, more); };
  var pane0 = function (x, y, lit, more) { return '<g ' + (more || '') + '>' + D.path('M' + f2(x - 3.500) + ' ' + f2(y + 3.900) + 'v-4.600q0 -3.500 3.500 -3.500t3.500 3.500v4.600z', lit ? '#ffe48a' : dark ? '#1c2547' : '#5d7fa6', 'stroke="' + (lit ? '#ffffff' : dark ? '#59638f' : '#f5ead6') + '" stroke-width=".9"') + (lit ? '' : D.path('M' + f2(x) + ' ' + f2(y - 4) + 'v7.500M' + f2(x - 3.200) + ' ' + f2(y) + 'h6.400', 'none', 'stroke="' + (dark ? '#59638f' : '#f5ead6') + '" stroke-width=".4"')) + D.rect(x - 4.200, y + 3.700, 8.400, 1, dark ? '#59638f' : '#c9a878', 0.400) + '</g>'; };

  K.look('monsterwaiter', { world: 'none|none|0||bubble|-2', host: '🐢', fx: 'splash', face: function (mood) { return '<circle cx="50" cy="50" r="47" fill="' + (dark ? '#2f3f7a' : '#bfe6f5') + '"/>' + P.at(50, 58, 5.400, head(mood === 'oh' ? 'wow' : mood === 'yay' ? 'yay' : 'happy', '')) + '<circle cx="50" cy="50" r="47" fill="none" stroke="#ffffff" stroke-width="4"/>'; }, art: function (p) {
    var T = p.T, t = p.top, g = P.grad(dark ? ['#121a3f', '#27336b', '#4a4f8f'] : ['#7cc7ee', '#c8ebf7', '#fdf3d8']), w = P.grad(dark ? ['#5a5f8a', '#484c78'] : ['#ecd9b4', '#d8bd8e']), k = P.grad(dark ? ['#4c5280', '#5f6596', '#434875'] : ['#d3b583', '#ecd6ab', '#c4a26d'], 'flat'), r = P.grad(dark ? ['#4a3d7a', '#372c60'] : ['#d9574a', '#b53b3b']), s = g.def + w.def + k.def + r.def + D.rect(0, 0, 100, T, g.url), i, j, x, y;
    if (dark) { for (i = 0; i < 26; i++) s += D.circ(p.rnd() * 100, p.rnd() * 24, 0.200 + p.rnd() * 0.400, '#ffffff', 'opacity=".8"'); s += P.moon(83, 8, 4.500); } else s += P.cloud(30, 7, 0.900) + P.cloud(70, 11, 1.200) + P.sun(90, 7, 4);
    s += P.mountain(12, t + 40, 60, 34, dark ? '#38427a' : '#9cc6a0') + P.mountain(80, t + 40, 70, 30, dark ? '#323b70' : '#84b893');
    // the castle: a wall with a window at every point, and the tower that is the y-axis
    [[38, 14], [64, 11], [90, 15]].forEach(function (q) { s += D.rect(q[0] - 5, t - q[1] + 4, 10, 30, w.url) + D.poly([[q[0] - 6.500, t - q[1] + 4.500], [q[0], t - q[1] - 6], [q[0] + 6.500, t - q[1] + 4.500]], r.url) + P.flag(q[0], t - q[1] - 5, 0.400, '#ffd23f'); });
    s += D.rect(9, t + 25, 91, 70, w.url); for (i = 0; i < 13; i++) s += D.rect(22 + i * 6.200, t + 22.500, 3.600, 4, w.url); for (i = 0; i < 60; i++) { x = 24 + p.rnd() * 74; y = t + 28 + p.rnd() * 60; s += D.rect(x, y, 3.400, 1.500, dark ? '#3c4170' : '#c9ab78', 0.300, 'opacity=".4"'); }
    s += D.rect(10.500, t + 18, 11, 76, k.url) + D.poly([[8.500, t + 18.500], [16, t + 4], [23.500, t + 18.500]], r.url); for (i = 0; i <= GX; i++) for (j = 1; j <= GY; j++) s += pane(px(i), t + py(j), false);
    s += P.water(0, t + 90.500, 100, T, dark ? '#24508c' : '#3f9fc9'); for (i = 0; i < 12; i++) s += D.oval((i * 37 + 9) % 100, t + 99 + (i * 13) % 30, 4, 0.400, '#ffffff', 'opacity=".25"'); return s;
  } });

  var ZERO = function (q) { return q[0] === 0 || q[1] === 0; };
  var KIND = {
    // ------------------------------------------------------------------ pull her head to the point
    pull: {
      read: function (o, no) { o.orders.forEach(function (q) { if (ZERO(q) && (q[0] || q[1]) && q[0] + q[1] > GY) no('needs a partner from 1 to 8 for a 0'); }); var t = o.orders.map(function (q) { return ZERO(q) ? [q[1], q[0]] : [q[0], q[1]]; }); return { t: t, from: [0, 0], z: o.orders.findIndex(function (q) { return ZERO(q) && q[0] !== q[1]; }) }; },
      why: function (r) { return r.orders[r.z][0] === 0 ? 'Across 0: she does not swim. So this one is on the tower, the y-axis.' : 'Up 0: her head stays on the water. So this one is on the x-axis.'; },
      how: function () { return ['The first number: how far along the water.', { at: 1, say: 'The second: how far up. Then leave the tray.' }]; },
      lesson: function (r) { var q = r.orders[r.z], z = r.z * 2; return (z ? ['First number across, second number up.'] : []).concat([{ at: z, say: q[0] === 0 ? 'Here across is 0. She does not swim at all.' : 'Across ' + q[0] + '. Then up 0: her head stays low.' }, { at: z + 1, say: q[0] === 0 ? 'Up ' + q[1] + ', on the tower. That is the y-axis.' : 'On the water line. That is the x-axis.' }]); },
      steps: function (r, slip) { var out = []; (slip ? r.t : r.orders).forEach(function (q) { out.push({ tap: 'c' + q[0] + q[1] }); out.push({ tap: 'serve' }); }); return out; }
    },
    // ------------------------------------------------------------------ count strokes and floors in the fog
    strokes: {
      read: function (o, no) { var c = o.from || [0, 0], t = o.orders.map(function (q) { c = [c[0] + q[0], c[1] + q[1]]; if (c[0] > GX || c[1] > GY) no('has a slip that leaves the castle: keep the sums up to (10, 8)'); return c; }); return { t: t, from: (o.from || [0, 0]).slice(0, 2) }; },
      why: function () { return 'A pair always counts from the corner, (0, 0), not from the last window.'; },
      how: function () { return ['Home takes her back to the corner, (0, 0).', { at: 1, say: 'Swim the first number. Stretch the second.' }]; },
      lesson: function (r) { var q = r.orders[0], n = 1 + q[0] + q[1]; return ['Every pair starts at the corner. So first go home.', { at: 1, say: 'Now ' + q[0] + ' across and ' + q[1] + ' up. That is ' + pair(q) + '.' }].concat(r.orders.length > 1 ? [{ at: n + 1, say: 'New order? Back to the corner, and count again.' }] : [{ at: n, say: 'It does not matter where she was before.' }]); },
      steps: function (r, slip) { var out = []; r.orders.forEach(function (q) { if (!slip) out.push({ tap: 'home' }); if (q[0]) out.push({ tap: 'swim', times: q[0] }); if (q[1]) out.push({ tap: 'up', times: q[1] }); out.push({ tap: 'serve' }); }); return out; }
    }
  };
  var flat = function (l) { return l.map(function (q) { return q[0] + ',' + q[1]; }).join(' '); };

  S.shell.add('monsterwaiter', function (spec) {
    dark = !!spec.night;
    // how big a castle do these points need? One castle for the whole game
    var far = [0, 0], see = function (o) { if (!o) return; (o.alt || []).forEach(see); var c = o.from || [0, 0]; (o.orders || []).forEach(function (q) { if (!Array.isArray(q)) return; c = o.kind === 'strokes' ? [c[0] + q[0], c[1] + q[1]] : q[0] ? q : [q[0], q[1]]; far = [Math.max(far[0], q[0], c[0]), Math.max(far[1], q[1], c[1], o.kind === 'pull' && !q[1] ? q[0] : 0)]; }); };
    (spec.rounds || []).concat(spec.spares || []).forEach(see); var grow = far[0] > 8 || far[1] > 6; GX = grow ? 10 : 8; GY = grow ? 8 : 6; CX = grow ? 7.850 : 9.800; CY = grow ? 7.250 : 9.600;
    return K.build('monsterwaiter', spec, {
      picks: ['🍲', '🍕', '🍰', '🌮', '🧇', '🍩'], pickKey: 'menu', pickLabel: 'Today Nelly serves this', lines: ['What is for dinner today?', 'Pull Nelly out of the lake! Tap 3 times.'], intro: 'Pick the dinner. Then wake up Nelly!', pickY: 104,
      host: '🐢', hostLabel: 'Nelly', emoji: '🛎', done: 'All rooms are full and happy!', last: 'Last one. You can do it!', askSize: 4.150, cheerAt: [50, 40],
      read: function (o, nm) {
        var no = function (t) { fail('monsterwaiter', nm + ' ' + t); }, k = KIND[o.kind], r; if (!k) no('needs `kind`: pull or strokes'); if (!Array.isArray(o.orders) || !o.orders.length || o.orders.length > 3 || !o.orders.every(function (q) { return Array.isArray(q) && int(q[0], 0, GX) && int(q[1], 0, GY); })) no('needs `orders`: 1 to 3 points from (0, 0) to (10, 8)');
        if (o.from && !(int(o.from[0], 0, GX) && int(o.from[1], 0, GY))) no('needs `from` on the wall'); if (flat(o.orders).split(' ').some(function (q, i, a) { return a.indexOf(q) !== i; })) no('has the same order twice'); r = k.read(o, no); r.kind = o.kind; r.orders = o.orders; if (flat(r.t) === flat(r.orders)) no('has no trap: use a 0 (pull), or start away from the corner (strokes)'); return r;
      },
      like: function (r) { return r.kind; }, height: function (G) { return G.r.kind === 'pull' ? 118 : 126; },
      data: function (G) { return { x: G.r.from[0], y: G.r.from[1], sx: G.r.from[0], sy: G.r.from[1], at: [] }; },
      say: function (G) { return G.r.kind === 'pull' ? 'Pull her head along the water and up the wall. Then leave the tray.' : 'Pull right to swim. Pull up to stretch. Home is the corner.'; },
      ask: function (G) { var l = G.r.orders; return l.length === 1 ? 'Room service for ' + name(l[0]) + '! ' + (G.r.kind === 'pull' ? 'Where is that?' : 'It is so foggy.') : 'Room service! ' + l.length + ' trays, ' + l.length + ' places.'; },
      action: function () { return 'Lids off!'; },
      win: function (G) { var r = G.r, q; if (r.kind === 'strokes') { q = r.orders[r.orders.length - 1]; return pair(q) + ': ' + q[0] + ' across and ' + q[1] + ' up, from the corner.'; } q = r.orders[r.z]; return q[0] === 0 ? pair(q) + ' is on the y-axis: 0 across, ' + q[1] + ' up.' : pair(q) + ' is on the x-axis: ' + q[0] + ' across, 0 up.'; },
      why: function (G) { return KIND[G.r.kind].why(G.r); },
      tell: function (G, d) { var r = G.r, i = 0; if (flat(d.at) === flat(r.t)) return null; while (i < r.orders.length - 1 && d.at[i] && d.at[i][0] === r.orders[i][0] && d.at[i][1] === r.orders[i][1]) i += 1; return d.at[i] ? 'The tray for ' + name(r.orders[i]) + ' landed at ' + pair(d.at[i]) + '.' : null; },
      how: function (G) { return KIND[G.r.kind].how(G.r); }, lesson: function (G) { return KIND[G.r.kind].lesson(G.r); }, steps: function (G, slip) { return KIND[G.r.kind].steps(G.r, slip); },
      check: function (r, d) { return flat(d.at) === flat(r.orders); }, trap: function (r, d) { return flat(d.at) === flat(r.t); }, ready: function (r, d) { return d.at.length === r.orders.length; },
      scene: function (X) {
        var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 102, 3), pull = r.kind === 'pull', N = r.orders.length, RY = pull ? 109.500 : 106, out = false, mood = 'happy', at = [d.x, d.y], from = null, t0 = 0, busy = false, i, j;
        // her neck and her body follow, a little later than the finger
        var run = function () { if (busy) return; if (fx.calm) { at = [d.x, d.y]; return; } if (Math.abs(at[0] - d.x) + Math.abs(at[1] - d.y) < 0.020) { at = [d.x, d.y]; return; } busy = true; window.requestAnimationFrame(function go() { if (!st.el.isConnected) { busy = false; return; } at[0] += (d.x - at[0]) * 0.280; at[1] += (d.y - at[1]) * 0.280; if (Math.abs(at[0] - d.x) + Math.abs(at[1] - d.y) < 0.020) { at = [d.x, d.y]; busy = false; } else window.requestAnimationFrame(go); paint(); }); };
        var tidy = function () { if (!out) return; out = false; mood = 'happy'; var k = 0; while (k < d.at.length && d.at[k][0] === r.orders[k][0] && d.at[k][1] === r.orders[k][1]) k += 1; if (k < d.at.length) d.at = d.at.slice(0, k); }, full = function () { return d.at.length >= N; };
        var move = function (x, y) { if (x === d.x && y === d.y) return; if (y > d.y) sound('pop'); else if (x !== d.x) { sound('tick'); if (d.y === 0 || y === 0) fx.boom(st, 'splash', px(x), 92, { n: 5, size: 0.600 }); } else sound('tick'); d.x = x; d.y = y; d.moved = true; };
        var serveSp, okay = function () { if (full()) { sound('no'); X.say('All trays are out. Take the lids off!'); return false; } return true; };
        if (pull) {
          for (i = 0; i <= GX; i++) for (j = 0; j <= GY; j++) (function (x, y) { K.hot(X, 'c' + x + y, px(x), py(y), 9.600, 9.600, 'The point ' + pair([x, y]), function () { tidy(); if (okay()) move(x, y); }, 6); })(i, j);
          K.touch(st, { x: 9, y: 26, w: 91, h: 71, z: 11, dir: 'h', on: function () { return X.started() && !X.won(); }, value: function () { return d.x * 10 + d.y; }, want: function (x, y) { return Math.max(0, Math.min(GX, Math.round((x - 16) / CX))) * 10 + Math.max(0, Math.min(GY, Math.round((90.500 - y) / CY))); }, set: function (v) { X.wave += 1; X.say(X.askFor()); tidy(); if (!full()) move(Math.floor(v / 10), v % 10); else { d.x = Math.floor(v / 10); d.y = v % 10; } X.draw(); st.changed(); } });
        } else {
          var bump = function (dx, dy) { return function () { tidy(); if (!okay()) return; if (d.x + dx > GX || d.y + dy > GY) { sound('no'); fx.shake(st, 0.6); X.say(dx ? 'Bump! The lake ends here.' : 'Bonk! That is the roof.'); return; } if (dx) { fx.boom(st, 'splash', px(d.x + 1), 92, { n: 8, size: 0.700 }); sound('whoosh'); } else sound('pop'); d.x += dx; d.y += dy; d.moved = true; if (X.teach >= 1 || X.help) fx.note(st, px(d.x), dx ? 84 : py(d.y) - 5, dx ? d.x - d.sx : d.y - d.sy, '#ffffff'); }; };
          X.key('home', '🏠 Home', 17, 31, false, 'Swim home to the corner', function () { tidy(); if (full()) d.at = []; d.x = d.y = d.sx = d.sy = 0; d.moved = true; sound('toot'); fx.boom(st, 'splash', px(0), 92, { n: 16 }); }, 5, 118.500); X.key('swim', 'Swim ▶', 50, 31, true, 'Swim one stroke to the right', bump(1, 0), 5, 118.500); X.key('up', 'Stretch ▲', 83, 31, true, 'Stretch up one floor', bump(0, 1), 5, 118.500);
          // one long pull is many strokes, a pull back to the left or down is the way home
          var g0 = null, spotOf = function (e) { return [e.clientX, e.clientY, st.el.getBoundingClientRect().width / 100]; }, field = K.touch(st, { x: 9, y: 26, w: 91, h: 71, z: 11, on: function () { return X.started() && !X.won(); }, per: Math.min(CX, CY), scrub: { x: ['', 'swim'], y: ['', 'up'] }, tap: function () { return null; } });
          if (field) { field.addEventListener('pointerdown', function (e) { g0 = spotOf(e); g0[3] = d.x * 100 + d.y; }); field.addEventListener('pointerup', function (e) { if (!g0) return; var q = spotOf(e), dx = (q[0] - g0[0]) / g0[2], dy = (q[1] - g0[1]) / g0[2]; g0 = [0, 0, 0, g0[3] !== d.x * 100 + d.y]; if (g0[3]) { g0 = null; return; } g0 = null; if (dx < -5 && Math.abs(dx) > Math.abs(dy) || dy > 5 && dy > Math.abs(dx)) st.sprites.home.el.click(); else if (dx > 3.500 && dx > Math.abs(dy)) st.sprites.swim.el.click(); else if (dy < -3.500) st.sprites.up.el.click(); }); }
        }
        X.key('undo', '↩', 9.500, 13, false, 'Take the last tray back', function () { if (out) { tidy(); return; } if (!d.at.length) { sound('no'); return; } d.at = d.at.slice(0, -1); sound('tick'); }, 5, RY);
        serveSp = X.key('serve', '🛎 Leave it', 80, 36, true, 'Leave the tray here', function () { tidy(); if (!okay()) return; d.at = d.at.concat([[d.x, d.y]]); d.sx = d.x; d.sy = d.y; d.moved = true; sound('ding'); fx.boom(st, 'ring', px(d.x), py(d.y), { colors: ['#ffd23f'], size: 0.900 }); }, 4.800, RY);
        var lit = function () { return (X.memo.lit || []).filter(function (q) { return !r.orders.concat(r.t, d.at).some(function (o) { return o[0] === q[0] && o[1] === q[1]; }); }); };
        var paint = function () {
          var s = '', help = X.teach >= 1 || X.help || X.won(), nums = pull || out || X.won() || (X.help && !X.solo) || X.demo, show = out || X.won(), k, q, o, ok, w = 90.500, now = r.orders[d.at.length];
          if (X.step() < 2) { V.set(''); return; }
          lit().forEach(function (q) { s += q[1] ? pane(px(q[0]), py(q[1]), true) + D.pic(who(q), px(q[0]), py(q[1]) + 0.600, 5.600) : D.pic('🦆', px(q[0]), w - 2, 6); });
          if (r.from[1]) s += pane(px(r.from[0]), py(r.from[1]), true) + D.pic(who(r.from), px(r.from[0]), py(r.from[1]) + 0.600, 5.600);
          // soft lines that carry the numbers to her head
          if (pull && help) s += D.line(px(0), py(d.y), px(d.x), py(d.y), '#ffffff', 0.700, 'stroke-dasharray="1.400 1.400" opacity=".9"');
          if ((X.help || X.demo) && !X.solo && now && !show) s += D.circ(px(now[0]), py(now[1]), 6, 'none', 'stroke="#ffd23f" stroke-width="1.300" class="k-glow"');
          s += nelly(px(at[0]) + (show ? (d.x < 2 ? 9 : -9) : 0), py(at[1]), w, show ? mood : 'happy', { dish: show || full() ? '' : X.pick() });
          if (X.memo.duck && !show) s += D.pic('🦆', 94, w - 1.500, 6, 'class="k-bob"');
          s += D.rect(0, w + 0.500, 100, 9.500, dark ? '#24508c' : '#3f9fc9', 0, 'opacity=".72"') + D.line(0, w + 0.500, 100, w + 0.500, '#ffffff', 0.500, 'opacity=".8"');
          // the two axes with their numbers, or the fog
          for (k = 0; k <= GX; k++) if (nums || !k) s += D.circ(px(k), 96, 3.300, k === at[0] && help ? '#ffffff' : '#fff1e2', 'stroke="' + ACROSS + '" stroke-width="' + (k === d.x && help ? 1.300 : 0.700) + '"') + K.txt(px(k), 97.700, k, 4.700, ACROSS);
          for (k = 1; k <= GY; k++) if (nums) s += D.rect(1.700, py(k) - 3.200, 6.400, 6.400, '#e8f8f8', 1.600, 'stroke="' + UP + '" stroke-width="' + (k === d.y && help ? 1.300 : 0.700) + '"') + K.txt(4.900, py(k) + 1.700, k, 4.700, UP);
          if (!nums) { for (k = 0; k < 4; k++) s += P.cloud(18 + k * 26, 97.500, 1.500, '#c9cfe6', 'opacity=".55"'); for (k = 0; k < 4; k++) s += P.cloud(3, 40 + k * 13, 0.900, '#c9cfe6', 'opacity=".6"');
          // her own strokes since she began to count
            for (k = d.sx + 1; k <= d.x; k++) s += D.oval(px(k) - CX / 2, 96.500, 3.600, 2.700, '#ffffff', 'opacity=".95"') + K.txt(px(k) - CX / 2, 98, k - d.sx, 4.400, ACROSS); for (k = d.sy + 1; k <= d.y && k <= at[1] + 0.600; k++) s += D.circ(px(at[0]) + 6.700, py(k) + CY / 2, 2.500, '#ffffff', 'opacity=".95"') + K.txt(px(at[0]) + 6.700, py(k) + CY / 2 + 1.500, k - d.sy, 4.200, UP); }
          if (pull) s += D.text(91.500, 102.600, 'x-axis', 3.900, ACROSS, 'middle', '#fff1e2') + D.text(1.200, 28.300, 'y-axis', 3.500, UP, 'start', '#e8f8f8');
          // the trays
          d.at.forEach(function (q, k) {
            o = r.orders[k]; ok = q[0] === o[0] && q[1] === o[1]; var x = px(q[0]), y = py(q[1]);
            if (!show) { s += (q[1] ? '' : D.oval(x, w + 0.400, 5, 1.300, '#d98a4a')) + P.at(x, y + (q[1] ? 3.200 : -0.500), 0.800, D.oval(0, 0, 5.500, 0.900, '#dfe6f2', 'stroke="#8f9cb8" stroke-width=".3"') + D.path('M-4.300 -.3a4.300 4 0 0 1 8.600 0z', '#eef3fb', 'stroke="#8f9cb8" stroke-width=".4"') + D.circ(0, -4.900, 0.800, '#ffd23f')); return; }
            if (ok) s += (q[1] ? pane(x, y, true) : D.oval(x, w, 5, 1.600, '#ffd23f')) + D.pic(who(q), x, y - (q[1] ? 0.200 : 3), 7, 'class="k-bob"') + D.pic(X.pick(), x + 3.400, y + (q[1] ? 3 : 0), 4.500); else s += (q[1] ? pane(x, y, true) + D.circ(x, y, 7.500, '#fff3c4', 'opacity=".9"') + D.pic('🐻', x, y - 1.500, 9, 'class="k-shake"') + D.pic('🛁', x, y + 3.600, 11) : D.pic('🦆', x, y - 3.500, 11, 'class="k-shake"') + D.pic(X.pick(), x - 2, y - 10.500, 7, 'class="k-shake"'));
          });
          if (out && X.help && !X.solo) r.orders.forEach(function (q, k) { if (d.at[k] && flat([d.at[k]]) !== flat([q])) s += D.circ(px(q[0]), py(q[1]), 5.600, 'none', 'stroke="#ffd23f" stroke-width="1.300" class="k-glow"') + K.txt(px(q[0]), py(q[1]) + 2.700, '?', 8, '#ffe48a'); });
          // the order cards
          if (!full()) { var words = now[2], wide = words ? 42 : 30; s += D.rect(39 - wide / 2, RY - 5.500, wide, 11.500, '#fffdf2', 1.600, 'stroke="#c9a878" stroke-width=".7"') + (words ? K.txt(39, RY + 1.600, words, words.length > 18 ? 3.500 : 4.700, INK) : '<text x="39" y="' + (RY + 3) + '" font-size="7.6" font-weight="700" text-anchor="middle" font-family="Fredoka,sans-serif" fill="' + INK + '">(<tspan fill="' + ACROSS + '">' + now[0] + '</tspan>, <tspan fill="' + UP + '">' + now[1] + '</tspan>)</text>'); if (N > 1) s += D.circ(39 - wide / 2, RY - 5, 2.900, '#e0325a') + K.txt(39 - wide / 2, RY - 3.500, d.at.length + 1, 4.200, '#ffffff'); }
          V.set(s);
        };
        X.play({ html: toy(0), w: 60, h: 66, x: 50, y: 66, label: 'Nelly', hand: [58, 66], onTap: function (k, sp) { sp.set({ html: toy(k), w: 60, h: 66 }); sound(k < 3 ? 'pop' : 'ding'); fx.boom(st, 'splash', 50, 92, { n: 12 + k * 6 }); } });
        function toy(k) { return '<svg viewBox="-28 -56 60 66" style="pointer-events:none;width:100%;height:100%;overflow:visible">' + nelly(0, [2, -14, -30, -44][k], 4, k === 3 ? 'yay' : 'happy', { dish: X.pick() }) + D.rect(-34, 4.500, 74, 8, '#3f9fc9', 0, 'opacity=".7"') + '</svg>'; }
        var V0 = K.view(X, 0, 24, 100, 102, 3, true);
        return {
          draw: function () { V0.set(X.step() === 0 ? P.at(48, 92, 1.300, nelly(0, -26, 0, 'happy', { dish: 'lid' })) + D.rect(0, 92.500, 100, 9, '#3f9fc9', 0, 'opacity=".6"') : ''); run(); paint(); if (X.step() === 2) { if (full() && !out) { serveSp.hide(); X.go([64, RY, 64, 12], 'Lids off!'); } else { X.go(null); if (!X.won()) serveSp.show(); } if (X.won()) serveSp.hide(); } },
          picked: function () { var s = st.sprites.play; if (s) s.set({ html: toy(0), w: 60, h: 66 }); },
          point: function () { if (!X.help && !X.demo) return X.teach >= 1 && !d.moved ? pull ? [px(d.x) + 4, py(d.y) + 2] : r.from[0] + r.from[1] ? null : [55, 124] : null; if (full() || out) return null; var q = r.orders[d.at.length]; if (d.x === q[0] && d.y === q[1]) return [84, RY + 6]; if (pull) return [px(q[0]) + 3, py(q[1]) + 5]; if (d.x > q[0] || d.y > q[1] || (d.sx || d.sy)) return [22, 124]; return d.x < q[0] ? [55, 124] : [88, 124]; },
          miss: function () { out = true; mood = 'wow'; var bad = d.at.filter(function (q, k) { return flat([q]) !== flat([r.orders[k]]); })[0] || [0, 1]; X.say(bad[1] ? 'Eek! Somebody is in the bath here.' : 'Quack! The duck wears the dinner now.'); if (!bad[1]) X.memo.duck = true; sound('toot'); fx.boom(st, bad[1] ? 'bubble' : 'splash', px(bad[0]), py(bad[1]), { n: 22 }); fx.shake(st, 1); X.later(6000, function () { tidy(); d.x = d.y = d.sx = d.sy = 0; X.say(X.askFor()); }); },
          win: function () { mood = 'yay'; X.say(['Mmm! Thank you, Nelly!', 'Knock knock! Dinner by monster.', 'Five stars for the green waiter!'][X.index % 3]); r.orders.forEach(function (q, k) { X.sk.after(200 + k * 320, function () { sound('ding'); fx.boom(st, 'star', px(q[0]), py(q[1]), { n: 14 }); }); }); if (!X.demo) X.memo.lit = (X.memo.lit || []).concat(r.orders.map(function (q) { return [q[0], q[1]]; })); if (X.solo) fx.finale(X, ['#ffd23f', '#3fae83', '#e0325a', '#7cc7ee']); }
        };
      }
    });
  });
})();
