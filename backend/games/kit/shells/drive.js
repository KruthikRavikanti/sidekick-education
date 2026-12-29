/* Sidekick game shell: drive. City Driver. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   The whole screen is a town seen from the air, laid out on a coordinate grid. A passenger names a corner by its two numbers.
   The child puts a finger on the taxi and steers it along the streets. The road behind it is painted: blue for every block across,
   pink for every block up, so (3, 1) is SEEN as 3 blue and 1 pink. Drop off at the right corner and a house lights up and stays lit.
   At any other corner the passenger steps out into something else: the octopus car wash, cow yoga, the drum school.
     goal [x, y], start [x, y] (default [0, 0], the garage), size (corners along each side, 4 to 7, default 6),
     trap [x, y] (default: the goal with x and y swapped)
   Teaching fades: teach 2 (round 1) counts "3 across, 1 up" while the taxi drives, teach 1 shows only the pair, then only the street signs.
   Round keys: the ones above; ask, why, win, say, hint or hints, tag, teach.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), signs (six emoji for the roof of the taxi), rounds (3 to 6).
   The last round is the solo trip and may be { alt: [...] }. */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, str = K.str, sound = K.sound, BLUE = '#2478c7', PINK = '#e0407b', INK = '#2b2145', TAXI = '#ffc531';
  var clip = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, pair = function (p) { return '(' + p[0] + ', ' + p[1] + ')'; };
  var RIDER = ['🐰', '🐻', '🦊', '🐼', '🐸', '🦉'], HOME = ['Home! I can smell the carrots.', 'Home! Who ate my honey?', 'Home! My socks missed me.', 'Home! Straight back to bed.', 'Home! The sofa is still wet. Good.', 'Home! Just in time for not sleeping.'], ROOF = ['#ff8a5c', '#7a5bd6', '#e0407b', '#2f9a8a', '#58a63c', '#3f6fd0'];
  // what stands at every other corner. The passenger always gets out before looking
  var ELSE = [['🐙', 'the octopus car wash', '#bfe9f7'], ['🐄', 'cow yoga', '#d9f3b8'], ['🥁', 'the drum school', '#ffd9b0'], ['🦆', 'the duck pond', '#9fdcf5'], ['🐧', 'the frozen pizza shop', '#dcecff'], ['🐐', 'a goat who eats signs', '#e6f0c0'], ['👻', 'the ghost hotel', '#cfc4ee'], ['🦖', 'the dino nursery', '#d4efb8'], ['🐘', 'the trumpet lesson', '#ffe0c4'], ['🦀', 'the crab hairdresser', '#ffd0c4'], ['🐢', 'the slowest snack bar', '#cfeccb'], ['🐔', 'the egg museum', '#fff0c0'], ['🦩', 'the one leg club', '#ffd3e4'], ['🧦', 'the lost sock office', '#e2dbff'], ['🐊', 'a dentist for crocodiles', '#c8ecd4']];
  var place = function (p) { return ELSE[(p[0] * 4 + p[1] * 7 + 2) % ELSE.length]; };

  // the taxi from the front: headlights for eyes and a grille that smiles. It stands on (x, y), about 20 wide
  var front = function (x, y, s, mood, top) {
    var a = P.grad(['#ffe68a', TAXI, '#e89a12']), g = P.grad(['#dff5ff', '#8fcdf0']), eye = function (ex) { return D.circ(ex, -7.4, 2.7, '#ffffff', 'stroke="#c98412" stroke-width=".6"') + (mood === 'yay' ? D.path('M' + (ex - 1.500) + ' -7q1.500 -2 3 0', 'none', 'stroke="' + INK + '" stroke-width=".9"') : D.circ(ex + 0.2, -7.200, mood === 'oh' ? 0.9 : 1.4, INK) + D.circ(ex + 0.7, -7.9, 0.5, '#ffffff')); };
    return P.at(x, y, s, a.def + g.def + D.oval(0, 0.4, 11, 1.4, 'rgba(30,20,50,.25)') + D.rect(-9, -3, 4.4, 3.6, '#2b2145', 1) + D.rect(4.6, -3, 4.4, 3.6, '#2b2145', 1) + (top ? D.rect(-0.5, -19.5, 1, 2, '#8a5a34') + D.pic(top, 0, -23, 8) : '') + D.path('M-7.200 -11l1.600 -6q.5 -1.800 2.400 -1.800h6.400q1.900 0 2.400 1.800l1.600 6z', a.url) + D.path('M-5.800 -11.200l1.200 -4.700q.3 -1.200 1.500 -1.200h6.200q1.200 0 1.500 1.200l1.200 4.700z', g.url) + D.path('M-10 -2.400q-.7 -5.500 .6 -7.400 1 -1.400 3 -1.500h12.800q2 .1 3 1.500 1.300 1.900 .6 7.400 -.1 1.200 -1.400 1.200h-17.200q-1.300 0 -1.400 -1.200z', a.url)
      + D.rect(-10.6, -10.8, 1.9, 2.4, TAXI, 0.8) + D.rect(8.7, -10.8, 1.9, 2.4, TAXI, 0.8) + D.path('M-3.600 -5.300q3.600 1.500 7.200 0 -.4 3 -3.600 3t-3.600 -3z', '#7a3a10') + D.path('M-2.600 -4.600q2.600 .8 5.200 0v.9q-2.600 .8 -5.200 0z', '#ffffff') + [0, 1, 2, 3, 4, 5].map(function (i) { return D.rect(-9 + i * 3, -1.9, 1.5, 0.8, INK); }).join('') + eye(-6) + eye(6) + D.oval(-3.4, -5.6, 0.9, 0.6, '#ff8a5c', 'opacity=".6"') + D.oval(3.4, -5.6, 0.9, 0.6, '#ff8a5c', 'opacity=".6"'));
  };
  // the same taxi from the air, nose to the right, 13 long. Whatever stands on the roof stays upright
  var above = function (x, y, s, deg, top, wob) {
    var a = P.grad(['#ffe27a', TAXI, '#f0a51c']), up = ((deg % 360) + 360) % 360; return '<g transform="translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') scale(' + s + ')"><g transform="rotate(' + deg.toFixed(1) + ')">' + a.def + D.rect(-6.2, -3.4, 13.2, 7.6, 'rgba(30,20,50,.28)', 2.4) + [[-4.6, -4], [3.2, -4], [-4.6, 2.8], [3.2, 2.8]].map(function (w) { return D.rect(w[0], w[1], 2.6, 1.2, INK, 0.5); }).join('') + D.rect(-6.6, -3.7, 13.2, 7.4, a.url, 2.4) + D.rect(-6, -3.1, 1.1, 6.2, '#ff5d5d', 0.5, 'opacity=".85"') + D.path('M1.200 -2.800q1.500 2.800 0 5.600h-1.500v-5.600z', '#a9dcf5') + D.rect(-4.6, -2.6, 4, 5.2, '#ffd65c', 0.9) + D.circ(4.6, -2, 1.45, '#ffffff') + D.circ(4.6, 2, 1.45, '#ffffff') + D.circ(5, -1.9 + (wob || 0), 0.75, INK) + D.circ(5, 2.1 + (wob || 0), 0.75, INK) + '</g>' + (top ? D.pic(top, up > 90 && up < 270 ? 2.2 : up === 90 || up === 270 ? 0 : -2.2, up === 270 ? 1 : up === 90 ? -3.4 : -2.4, 6.4) : '') + '</g>';
  };

  K.look('drive', { world: 'none|none|0||chip|0', host: '🚕', fx: 'vroom',
    face: function (m) { return D.circ(50, 54, 42, '#bfe6ff') + front(50, 84, 3.5, m, null); },
    art: function (p) {
      var T = p.T, o = p.top, g = P.grad(['#8ed9f7', '#d7f3ee', '#fff0cf']), w = P.grad(['#9ddf8a', '#74c56b', '#57ad5f']), s = g.def + w.def + D.rect(0, 0, 100, o + 4, g.url), i, x;
      s += P.sun(83, o - 11, 4) + P.cloud(24, o - 12, 0.9) + P.cloud(58, o - 6, 0.6) + D.path('M0 ' + o + 'Q22 ' + (o - 12) + ' 46 ' + (o - 2) + 'T100 ' + (o - 6) + 'V' + (o + 6) + 'H0z', '#a5dba0') + D.rect(0, o + 1, 100, T, w.url);
      for (i = 0; i < 60; i++) { x = p.rnd() * 100; s += D.circ(x, o + 4 + p.rnd() * (T - o), 0.3 + p.rnd() * 0.5, p.rnd() < 0.5 ? '#c9f0a8' : '#4c9f58', 'opacity=".5"'); } return s;
    } });

  // a handle the finger, the robot and the lesson's hand can all drag. rest() says where it waits, pull(x, y) is told where the finger holds it, tap() is a touch without a drag
  var handle = function (X, id, w, h, label, rest, pull, tap) {
    var p = rest(), sp = X.g(X.stage.sprite({ id: id, html: '<div class="lk-hot"></div>', w: w, h: h, x: p[0], y: p[1], z: 12, drag: 'free', label: label })), last = null, from = null;
    var back = function () { p = rest(); sp.setHome(p[0], p[1]); sp.moveTo(p[0], p[1], { jump: true }); }, live = function () { return X.started() && !X.won() && !X.busy; };
    sp.el.addEventListener('pointerdown', function () { last = null; from = live() ? [sp.x, sp.y] : null; }); sp.el.addEventListener('pointermove', function () { if (!from || !live() || (sp.x === from[0] && sp.y === from[1])) return; if (!last) { X.held = true; X.draw(); } last = [sp.x, sp.y]; pull(sp.x, sp.y); });
    ['pointerup', 'pointercancel'].forEach(function (t) { sp.el.addEventListener(t, function () { X.held = false; if (from && last) pull(last[0], last[1]); else if (from && t === 'pointerup') { X.stage._pick(null); if (tap) tap(); } from = last = null; back(); X.draw(); X.stage.changed(); }); });
    sp.rest = back; return sp;
  };

  S.shell.add('drive', function (spec) {
    return K.build('drive', spec, {
      picks: ['🍕', '🦆', '👑', '🌵', '🍩', '🎈'], pickKey: 'signs', pickLabel: 'This goes on the roof', lines: ['What goes on the roof of the taxi?', 'Honk! Tap the taxi 3 times.'], intro: 'Pick a roof sign. Then honk!', host: function (G) { return RIDER[G.index % 6]; }, hostLabel: 'The passenger', emoji: '🚕', done: 'Everyone is home!', last: 'Last passenger. You can do it!', askSize: 4.6, cheerAt: [53, 36],
      read: function (o, name) {
        var bad = function (t) { K.fail('drive', name + ' ' + t); }, n = o.size == null ? 6 : o.size, ok = function (p) { return Array.isArray(p) && p.length === 2 && p.every(function (v) { return typeof v === 'number' && v % 1 === 0 && v >= 0 && v < n; }); };
        if (typeof n !== 'number' || n % 1 || n < 4 || n > 7) bad('needs a `size` from 4 to 7'); var start = o.start || [0, 0], trap = o.trap || (ok(o.goal) ? [o.goal[1], o.goal[0]] : null);
        if (!ok(o.goal) || !ok(start) || !ok(trap)) bad('needs a `goal`, `start` and `trap` that are corners on the grid'); if (str(trap) === str(o.goal)) bad('has a trap equal to the goal: pick a goal whose two numbers differ, or give a `trap`');
        if (Math.abs(o.goal[0] - start[0]) + Math.abs(o.goal[1] - start[1]) < (/last/.test(name) ? 3 : 2)) bad('is too short a trip to be a real choice'); if (str(trap) === str(start)) bad('has a trap on the starting corner'); return { goal: o.goal, start: start, trap: trap, n: n, home: !start[0] && !start[1] };
      },
      like: function (r) { return r.home ? 'garage' : 'on the way'; },
      data: function (G) { return { at: G.r.start.slice() }; }, say: 'Put a finger on the taxi and drive.', ask: function (G) { return 'Take me to ' + pair(G.r.goal) + ', please!'; }, action: 'Drop off!',
      win: function (G) { var g = G.r.goal; return 'Home! ' + pair(g) + ' is ' + g[0] + ' across and ' + g[1] + ' up.'; }, why: function (G) { return 'That is ' + pair(G.r.trap) + '. The first number is across, the second is up.'; },
      how: function () { return ['Two numbers name one corner. The first one: that far across.', { at: 1, say: 'The second one: that far up.' }]; },
      lesson: function (G) {
        var g = G.r.goal, s = G.r.start, dx = g[0] - s[0], dy = g[1] - s[1], b = function (n) { return Math.abs(n) === 1 ? '1 block' : Math.abs(n) + ' blocks'; };
        if (G.r.home) return ['First number ' + g[0] + ': ' + (g[0] ? 'go ' + b(g[0]) + ' across. Those are blue.' : 'do not go across at all.'), { at: g[0] ? 1 : 0, say: 'Second number ' + g[1] + ': ' + (g[1] ? 'go ' + b(g[1]) + ' up. Those are pink.' : 'do not go up at all.') }];
        return ['Look at the street signs. Across must say ' + g[0] + '. ' + (dx ? 'We are on ' + s[0] + ', so go ' + b(dx) + (dx > 0 ? ' on.' : ' back.') : 'It does already!'), { at: dx ? 1 : 0, say: 'Up must say ' + g[1] + '. ' + (dy ? 'We are on ' + s[1] + ', so go ' + b(dy) + (dy > 0 ? ' up.' : ' down.') : 'It does already!') }];
      },
      steps: function (G, slip) { var r = G.r, to = slip ? r.trap : r.goal, m = map(r.n), out = []; if (to[0] !== r.start[0]) out.push({ drag: 'cab', toXY: [m.x(to[0]), m.y(r.start[1])] }); if (to[1] !== r.start[1]) out.push({ drag: 'cab', toXY: [m.x(to[0]), m.y(to[1])] }); return out; },
      check: function (r, d) { return d.at[0] === r.goal[0] && d.at[1] === r.goal[1]; }, trap: function (r, d) { return d.at[0] === r.trap[0] && d.at[1] === r.trap[1]; },
      scene: scene
    });
  });
  var map = function (n) { var U = 71 / (n - 1); return { U: U, x: function (v) { return 18 + v * U; }, y: function (v) { return 102 - v * U; } }; };

  function scene(X) {
    var r = X.r, d = X.d, st = X.stage, n = r.n, m = map(n), U = m.U, R = Math.min(4.6, U * 0.32), last = n - 1, B = K.view(X, 0, 24, 100, 100, 2), V = K.view(X, 0, 24, 100, 100, 5), C = K.view(X, 0, 24, 100, 100, 7, true), W = K.view(X, 0, 24, 100, 100, 8), route = [r.start.slice()], pop = null, taps = 0, honks = 0, k;
    X.memo.homes = X.memo.homes || []; var homes = X.memo.homes.slice();
    var sign = function (x, y, t, c, on) { return D.line(x, y, x, y + 4.4, '#7a5a3a', 0.8) + D.rect(x - 3.6, y - 3.4, 7.2, 6.4, on ? c : '#ffffff', 1.6, 'stroke="' + c + '" stroke-width=".8"') + K.txt(x, y + 1.5, t, 4.6, on ? '#ffffff' : c); };
    // the town: streets on every line, something different in every block
    var town = function () {
      var s = '', i, j, x0 = m.x(0), y0 = m.y(0), L = last * U, q, z = U / 14.2;
      s += D.rect(x0 - R - 1.2, y0 - L - R - 1.2, L + 2 * R + 2.4, L + 2 * R + 2.4, '#e9efe0', 3) + D.rect(x0, y0 - L, L, L, '#8fd483');
      for (i = 0; i < last; i++) for (j = 0; j < last; j++) {
        var cx = m.x(i) + U / 2, cy = m.y(j) - U / 2, h = U / 2 - R / 2 - 0.4, c = (i * 7 + j * 5 + X.index * 3) % 11, foot = cy + h * 0.82; q = D.rect(cx - h, cy - h, 2 * h, 2 * h, ['#a8e08f', '#e8e3d2', '#a8e08f', '#9fdca0', '#e8e3d2'][c % 5], 1.6);
        q += c === 0 || c === 6 ? P.tree(cx - 2.2 * z, foot, 0.42 * z) + P.tree(cx + 2.4 * z, foot - 1, 0.34 * z, '#7cc45a') : c === 1 ? P.house(cx, foot, 0.56 * z, '#ffe3b8', '#e4572e') : c === 2 ? D.oval(cx, cy + 0.6, h * 0.8, h * 0.6, '#5fc0e8', 'stroke="#ffffff" stroke-width=".7"') + D.pic('🦆', cx + 0.6, cy, 4.4 * z, 'class="k-bob"') : c === 3 ? P.tower(cx, foot, 7 * z, 9.6 * z, '#7f8fd0', 0.6, i + j) : c === 4 ? P.house(cx, foot, 0.56 * z, '#d8ecff', '#3f8fc9') : c === 5 ? P.tent(cx, foot, 0.44 * z, '#e0407b') : c === 7 ? P.house(cx, foot, 0.56 * z, '#ffe0ea', '#8e5bb5') : c === 8 ? P.flower(cx - 2.6 * z, foot, 0.5 * z) + P.flower(cx, foot - 1.4, 0.6 * z, '#ffd23f') + P.flower(cx + 2.6 * z, foot, 0.5 * z, '#b388eb') : c === 9 ? P.tower(cx, foot, 6 * z, 8.6 * z, '#d98a6a', 0.7, i * 3 + j) : P.bush(cx - 1.6 * z, foot, 0.5 * z) + P.tree(cx + 2 * z, foot, 0.42 * z, '#3f9a6a'); s += q;
      }
      for (i = 0; i < n; i++) s += D.line(m.x(i), y0, m.x(i), y0 - L, '#59607f', R) + D.line(x0, m.y(i), x0 + L, m.y(i), '#59607f', R); for (i = 0; i < n; i++) s += D.line(m.x(i), y0, m.x(i), y0 - L, '#ffe58a', 0.45, 'stroke-dasharray="1.600 1.600"') + D.line(x0, m.y(i), x0 + L, m.y(i), '#ffe58a', 0.45, 'stroke-dasharray="1.600 1.600"');
      for (i = 0; i < n; i++) for (j = 0; j < n; j++) s += D.circ(m.x(i), m.y(j), R * 0.42, '#c9cfe6') + D.circ(m.x(i), m.y(j), R * 0.24, '#8c94b8'); if (r.home) s += D.rect(x0 - R * 0.8, y0 - R * 0.8, R * 1.6, R * 1.6, '#ffe58a', 0.8, 'opacity=".9"');
      homes.forEach(function (o) { if (o.c[0] < n && o.c[1] < n) s += lit(o, 0.52); }); return s;
    };
    var lit = function (o, k) { var x = m.x(o.c[0]) + 0.3, y = m.y(o.c[1]) - R * 0.45; return P.glow(x, y - 5 * k, 13 * k, '#fff3a6', 0.8) + P.house(x, y, k, '#fff0cf', ROOF[o.i % 6], true) + D.pic(RIDER[o.i % 6], x + 0.4 * k, y - 4.4 * k, 6.6 * k); };
    // driving: always along a street, one block after the other. Coming back to a corner takes the paint of the loop away
    var vis = r.start.slice(), queue = [], deg = r.start[0] === last ? 180 : 0, want = deg, on = false, stop = function () { pop = null; };
    var step = function (dx, dy) { var x = d.at[0] + dx, y = d.at[1] + dy, was = -1; if (x < 0 || y < 0 || x > last || y > last) return false; route.forEach(function (q, i) { if (was < 0 && q[0] === x && q[1] === y) was = i; }); if (was >= 0) { route.length = was + 1; sound('tick'); } else { route.push([x, y]); sound('pop'); } stop(); d.at = [x, y]; d.moved = true; queue.push([x, y]); return true; };
    var roll = function () { if (!X.stage.el.isConnected) return; var t = queue[0], v = 0.17 + Math.max(0, queue.length - 1) * 0.12; if (!t) { on = false; C.set(cab()); W.set(over()); return; } var dx = t[0] - vis[0], dy = t[1] - vis[1], far = Math.abs(dx) + Math.abs(dy); if (far > 0.001) want = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 0 : 180) : dy > 0 ? 270 : 90; if (far <= v) { vis = t.slice(); queue.shift(); } else { vis[0] += clip(dx, -v, v); vis[1] += clip(dy, -v, v); } var a = ((want - deg) % 360 + 540) % 360 - 180; deg += a * 0.42; C.set(cab()); window.requestAnimationFrame(roll); };
    var go = function () { if (fx.calm) { var a = route[route.length - 2]; if (a) want = d.at[0] !== a[0] ? (d.at[0] > a[0] ? 0 : 180) : d.at[1] > a[1] ? 270 : 90; deg = want; vis = d.at.slice(); queue = []; C.set(cab()); return; } if (!on) { on = true; window.requestAnimationFrame(roll); } };
    var cab = function () { return X.step() < 2 ? D.oval(50, 88, 34, 4, 'rgba(30,20,50,.18)') + front(50, 86, 2.7, taps % 2 ? 'oh' : taps ? 'yay' : 'idle', X.step() ? X.pick() : null) : above(m.x(vis[0]), m.y(vis[1]), Math.min(1.02, U / 13), deg, X.pick(), X.won() ? 0.3 : 0); };
    var pull = function (x, y) {
      var gx = clip(Math.round((x - m.x(0)) / U), 0, last), gy = clip(Math.round((m.y(0) - y) / U), 0, last), guard = 0, any = false, fx0 = (x - m.x(d.at[0])) / U, fy0 = (m.y(d.at[1]) - y) / U;
      while ((d.at[0] !== gx || d.at[1] !== gy) && guard++ < 20) { fx0 = gx - d.at[0]; fy0 = gy - d.at[1]; if (Math.abs(fx0) >= Math.abs(fy0)) step(fx0 > 0 ? 1 : -1, 0); else step(0, fy0 > 0 ? 1 : -1); any = true; } if (!any) return; X.wave += 1; X.say(X.askFor()); go(); X.draw(); st.changed();
    };
    var grip = handle(X, 'cab', Math.max(12, Math.min(16, U)), Math.max(12, Math.min(16, U)), 'The taxi. Drag it along the streets', function () { return [m.x(d.at[0]), m.y(d.at[1])]; }, pull, function () { honks += 1; sound('toot'); fx.note(st, m.x(d.at[0]), m.y(d.at[1]) - 7, 'Honk!', TAXI); X.say(['Honk! The ducks honk back.', 'Honk! Please do not wake the llama.', 'Honk! Honk! That is taxi for hello.'][honks % 3]); });
    // for keyboards: the four edges of the town drive one block that way
    [['go-left', 5.4, 66, 10, 40, -1, 0, 'left'], ['go-right', 94.6, 66, 10, 40, 1, 0, 'right'], ['go-up', 53, 27.6, 40, 9.8, 0, 1, 'up'], ['go-down', 53, 113, 40, 9.8, 0, -1, 'down']].forEach(function (q) { K.hot(X, q[0], q[1], q[2], q[3], q[4], 'Drive one block ' + q[7], function () { if (!step(q[5], q[6])) { sound('no'); return; } go(); }); });
    X.play({ html: '<div style="width:100%;height:100%"></div>', w: 62, h: 52, x: 50, y: 64, label: 'The taxi', hand: [64, 84], onTap: function (t) { taps = t; sound('toot'); fx.shake(st, 0.7); fx.note(st, 74, 42, 'Honk!', TAXI); fx.boom(st, 'dust', 50, 86, { n: 12 }); fx.fly(st, '🦆', [22 + t * 14, 88], [t % 2 ? 108 : -8, 34], { size: 11, high: 12, ms: 900 }); C.set(cab()); st.after(320, function () { if (X.step() === 1) { taps = 0; C.set(cab()); } }); } });
    // the painted road: blue across, pink up
    var paint = function () {
      var s = '', i, help = X.teach >= 1 || X.help || X.won(), at = d.at, x = m.x(at[0]), y = m.y(at[1]), run = [];
      if (help) s += D.line(x, y, x, m.y(0) + 5, BLUE, 0.7, 'stroke-dasharray="1.400 1.200" opacity=".8"') + D.line(x, y, m.x(0) - 6, y, PINK, 0.7, 'stroke-dasharray="1.400 1.200" opacity=".8"');
      for (i = 1; i < route.length; i++) { var a = route[i - 1], b = route[i], c = a[1] === b[1] ? BLUE : PINK; run.push(D.line(m.x(a[0]), m.y(a[1]), m.x(b[0]), m.y(b[1]), '#ffffff', R * 0.92) + D.line(m.x(a[0]), m.y(a[1]), m.x(b[0]), m.y(b[1]), c, R * 0.6)); } s += run.join('');
      // from the garage the blocks are counted on the road itself
      if (r.home && (X.teach >= 2 || X.help || X.won()) && route.length - 1 === at[0] + at[1]) { var nx = 0, ny = 0; for (i = 1; i < route.length; i++) { var a2 = route[i - 1], b2 = route[i], ac = a2[1] === b2[1], v = ac ? (nx += b2[0] - a2[0]) : (ny += b2[1] - a2[1]); s += D.circ((m.x(a2[0]) + m.x(b2[0])) / 2, (m.y(a2[1]) + m.y(b2[1])) / 2, 2.7, ac ? BLUE : PINK, 'stroke="#ffffff" stroke-width=".7"') + K.txt((m.x(a2[0]) + m.x(b2[0])) / 2, (m.y(a2[1]) + m.y(b2[1])) / 2 + 1.3, v, 3.7, '#ffffff'); } }
      for (i = 0; i < n; i++) s += sign(m.x(i), m.y(0) + 9.4, i, BLUE, help && i === at[0]) + sign(m.x(0) - 11, m.y(i) - 0.4, i, PINK, help && i === at[1]);
      s += K.txt(3, 121.2, 'across', 3.8, BLUE, 'start') + D.arrow(16.5, 120, 25, 120, BLUE, 0.9) + K.txt(2.6, 113.6, 'up', 3.8, PINK, 'start') + D.arrow(11, 114.4, 11, 107.4, PINK, 0.9);
      if (help) { var t2 = X.teach >= 2 || X.help || X.won(), w = t2 ? 46 : 24; s += D.rect(57 - w / 2, 116.4, w, 6.8, '#ffffff', 3.4, 'stroke="' + INK + '" stroke-width=".5"') + (t2 ? '<text x="57" y="121.4" font-size="4.4" font-weight="700" text-anchor="middle" font-family="Fredoka,sans-serif"><tspan fill="' + BLUE + '">' + at[0] + ' across</tspan><tspan fill="' + INK + '">, </tspan><tspan fill="' + PINK + '">' + at[1] + ' up</tspan></text>' : '<text x="57" y="121.6" font-size="5" font-weight="700" text-anchor="middle" font-family="Fredoka,sans-serif" fill="' + INK + '">(<tspan fill="' + BLUE + '">' + at[0] + '</tspan>, <tspan fill="' + PINK + '">' + at[1] + '</tspan>)</text>'); }
      return s;
    };
    // over the taxi: what is at this corner after all, or the new house
    var over = function () {
      var x = m.x(d.at[0]), y = m.y(d.at[1]); if (X.won()) return '<g class="k-grow">' + lit({ c: d.at, i: X.index }, Math.min(1.25, U / 11)) + '</g>'; if (!pop) return '';
      var cx = clip(x, 24, 82), cy = y < 62 ? y + 24 : y - 24, dy = y < 62 ? 1 : -1, a = P.grad([P.light(pop.w[2], 0.4), pop.w[2]]); return '<g class="k-pop">' + a.def + D.poly([[x, y + dy * 5], [cx - 6, cy - dy * 13], [cx + 6, cy - dy * 13]], '#ffffff') + D.circ(cx, cy, 17.4, '#ffffff') + D.circ(cx, cy, 16, a.url) + D.pic(pop.w[0], cx + 2.6, cy - 3, 19, 'class="k-bob" style="animation-duration:.8s"') + '<g class="k-shake">' + D.pic(RIDER[X.index % 6], cx - 9, cy + 6.4, 10) + '</g>' + D.text(cx - 9, cy - 1.6, '?!', 5.4, PINK, 'middle', '#ffffff') + '</g>';
    };
    X.stage.on('change', function () { if (!X.held) grip.rest(); });
    return {
      picked: function () { C.set(cab()); }, begin: function () { C.set(cab()); },
      draw: function () {
        B.set(town()); V.set(paint()); if (!on) C.set(cab()); W.set(over()); if (!X.held) grip.rest(); var x = m.x(d.at[0]), y = m.y(d.at[1]);
        // the button waits beside the taxi, right under the finger, once the finger lets go
        if (!X.demo && !X.held && !pop && (d.moved || X.won())) X.go(X.won() ? [clip(x, 19, 81), y > 90 ? y - 24 : y + 11, 34, 10.4] : y > 42 ? [clip(x, 19, 81), y - 12, 34, 10.4] : [x < 58 ? x + 26 : x - 26, y, 34, 10.4], 'Drop off!'); else X.go(null);
      },
      point: function () { return X.held || !(X.teach >= 2 || X.help || (X.teach === 1 && !d.moved)) || (d.at[0] === r.goal[0] && d.at[1] === r.goal[1]) ? null : [m.x(d.at[0]) + 3, m.y(d.at[1]) + 5]; },
      miss: function () { var w = place(d.at); pop = { w: w }; sound('toot'); X.say(X.solo ? 'This is ' + w[1] + '. I do not live here!' : 'This is ' + pair(d.at) + ', ' + w[1] + '! I said ' + pair(r.goal) + '.'); X.later(5200, function () { pop = null; X.say(X.askFor()); }); },
      win: function () { pop = null; vis = d.at.slice(); queue = []; if (!X.demo) X.memo.homes = homes.concat([{ c: d.at.slice(), i: X.index }]); var x = m.x(d.at[0]), y = m.y(d.at[1]); X.say(HOME[X.index % 6]); fx.boom(st, 'star', x, y - 6, { n: 16 }); fx.boom(st, 'confetti', x, y - 4, { n: 30 }); fx.punch(st, x, y, 1.06);
        if (X.index === X.total - 1 && !X.demo) X.sk.after(1300, function () { X.memo.homes.forEach(function (o, i) { X.sk.after(260 * i, function () { sound('ding'); fx.boom(st, 'firework', m.x(o.c[0]), m.y(o.c[1]) - 8, { size: 0.8 }); }); }); }); }
    };
  }
})();
