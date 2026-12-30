/* Sidekick game shell: constellation. Constellation, a hill under a sky full of stars. It sits on core.js, look.js, pieces.js.
   The sky is a grid. Across is always orange, up is always blue: the same two colors in every toy, on the axes and in the pair ( , ).
     { kind: 'rover', to: [3, 5], sky: 'crown', from: [0, 0] }        roll the star rover across, then beam up. slip: across and up trade places
     { kind: 'plot', sky: 'house', miss: [2, 3], slip: 'swap', bare }  drop the missing stars on the map. slip: 'swap', or 'one' (counts from 1). bare: no numbers on the axes
     { kind: 'name', to: [2, 6], trap: [6, 2], bare }                 a star blinks: write its pair. Two beams shoot from the axes and cross there
     { kind: 'story', scene: 'flower', to: [2, 6], max: [6, 8] }      make the scene match what the star says. scene: flower, tank, balloon, trail. slip: the two numbers trade places
     { kind: 'hops', a: 3, b: 6, max: 18, trap: 3 }                   two comets hop by two rules. trap: the hop used for the comet it does not fit
     { kind: 'pairs', a: 3, b: 6, n: 3, mixed }                       tie each A number to its partner in B; every pair becomes a star. slip: a partner one step off
     { kind: 'lens', a: 3, b: 6 }                                     one lens for all beams: × or +. trap: + that fits only the first pair
   Round keys: those above; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), pals (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, XC = '#ffb648', YC = '#6fe0ff', INK = '#1c1650';
  var clip = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  // the moon in a nightcap, drawn for the ask card and the cover
  var moon = function (m) { var g = P.grad(['#fffbe6', '#ffe9a6', '#f3c766'], 'ball'), c = P.grad(['#8f7bff', '#5b46d6']); return g.def + c.def + D.circ(50, 56, 47, '#fff3c4', 'opacity=".22"') + D.circ(50, 58, 36, g.url) + D.circ(28, 72, 5, '#eec66d', 'opacity=".55"') + D.circ(74, 76, 3.4, '#eec66d', 'opacity=".55"') + D.circ(70, 40, 2.6, '#eec66d', 'opacity=".5"') + (m === 'yay' ? '<path d="M31 57q6 -9 13 0M56 57q6 -9 13 0" fill="none" stroke="#3a2a66" stroke-width="4" stroke-linecap="round"/><path d="M38 67h24q-2 13 -12 13t-12 -13z" fill="#d9486e"/>' : m === 'oh' ? '<g fill="#3a2a66"><circle cx="38" cy="56" r="5.400"/><circle cx="62" cy="56" r="5.400"/></g><g fill="#fff"><circle cx="39.600" cy="54" r="1.800"/><circle cx="63.600" cy="54" r="1.800"/></g><ellipse cx="50" cy="73" rx="4.600" ry="5.600" fill="#d9486e"/>' : '<g fill="#3a2a66"><circle cx="38" cy="57" r="4.400"/><circle cx="62" cy="57" r="4.400"/></g><g fill="#fff"><circle cx="39.400" cy="55.400" r="1.500"/><circle cx="63.400" cy="55.400" r="1.500"/></g><path d="M41 69q9 7 18 0" fill="none" stroke="#3a2a66" stroke-width="3.400" stroke-linecap="round"/>') + D.oval(29, 66, 5, 3.2, '#ff9d8a', 'opacity=".6"') + D.oval(71, 66, 5, 3.2, '#ff9d8a', 'opacity=".6"') + '<path d="M17 42Q26 6 62 8q26 3 28 30 -8 -9 -14 -10 2 6 2 12Q48 22 17 42z" fill="' + c.url + '"/><path d="M15 42Q46 20 80 40l-2 8Q48 30 18 50z" fill="#ffffff"/>' + D.circ(90, 42, 6.4, '#ffffff') + D.path('M42 16l1.600 3.600 3.800 .4 -2.800 2.600 .8 3.800 -3.400 -2 -3.400 2 .8 -3.800 -2.800 -2.600 3.800 -.4z', '#ffe27a'); };
  K.look('constellation', { world: 'night|none|0||bell|0', host: '🌝', fx: 'zing', face: moon, art: function (p) {
    var T = p.T, g = P.grad(['#17124a', '#2b2a86', '#4b46b8', '#8d62c4', '#f0958f']), h = P.grad(['#4a3f9a', '#2b2768']), h2 = P.grad(['#2f2a72', '#191547']), s = g.def + h.def + h2.def + '<rect width="100" height="' + T + '" fill="' + g.url + '"/>', i, x, y;
    for (i = 0; i < 60; i++) { x = p.rnd() * 100; y = 78 - x * 0.62 + (p.rnd() + p.rnd() - 1) * 26; s += D.circ(x, y, 3 + p.rnd() * 6, i % 2 ? '#b9a4ff' : '#8fd0ff', 'opacity=".045"'); }
    for (i = 0; i < 90; i++) { x = p.rnd() * 100; y = p.rnd() * (T - 34); s += D.circ(x, y, 0.13 + p.rnd() * 0.42, i % 7 ? '#ffffff' : '#ffe9a6', 'opacity="' + (0.35 + p.rnd() * 0.65) + '"'); }
    y = T - 21; s += D.path('M0 ' + (y + 4) + 'Q16 ' + (y - 5) + ' 34 ' + (y + 2) + 'T70 ' + (y - 2) + 'T100 ' + (y + 3) + 'V' + T + 'H0z', h.url);
    // the observatory, its door light on
    s += P.glow(90, y - 1, 12, '#ffe27a', 0.45) + D.rect(83.5, y - 3, 13, 8, '#e9e4ff', 0.6) + D.path('M83 ' + (y - 3) + 'a7 7 0 0 1 14 0z', '#b9aef0') + D.poly([[88.5, y - 9.6], [91.5, y - 9.6], [92, y - 3], [88, y - 3]], '#ffe27a') + D.line(90, y - 6, 80.5, y - 12.5, '#d9d0ff', 1.6) + D.rect(88.6, y + 0.4, 2.8, 4.6, '#ffe27a', 0.4);
    return s + D.path('M0 ' + (y + 8) + 'Q30 ' + (y + 1) + ' 56 ' + (y + 7) + 'T100 ' + (y + 6) + 'V' + T + 'H0z', h2.url) + P.grass(0, y + 9, 100, '#463c94', 40);
  } });

  // the pictures in the sky, on a grid from 0 to 8
  var SKY = {
    kite: { e: '🪁', p: [[4, 8], [6, 5], [4, 2], [2, 5], [5, 1], [4, 0]], l: '01 12 23 30 02 31 24 45' }, fish: { e: '🐟', p: [[1, 4], [3, 6], [6, 4], [3, 2], [8, 6], [8, 2]], l: '01 12 23 30 24 45 52' },
    boat: { e: '⛵', p: [[1, 2], [7, 2], [6, 0], [2, 0], [4, 2], [4, 8], [7, 3]], l: '04 41 12 23 30 45 56 64' }, fox: { e: '🦊', p: [[1, 8], [3, 6], [5, 6], [7, 8], [7, 4], [4, 1], [1, 4]], l: '01 12 23 34 45 56 60' },
    house: { e: '🏠', p: [[2, 0], [6, 0], [6, 4], [4, 7], [2, 4]], l: '01 12 23 34 40 42' }, crown: { e: '👑', p: [[1, 2], [7, 2], [7, 7], [5, 5], [4, 8], [3, 5], [1, 7]], l: '01 12 23 34 45 56 60' },
    gem: { e: '💎', p: [[1, 5], [2, 7], [6, 7], [7, 5], [4, 1]], l: '01 12 23 34 40 03' }, heart: { e: '💖', p: [[4, 1], [1, 5], [2, 7], [4, 6], [6, 7], [7, 5]], l: '01 12 23 34 45 50' },
    rocket: { e: '🚀', p: [[4, 8], [6, 5], [6, 2], [7, 0], [1, 0], [2, 2], [2, 5]], l: '01 12 23 34 45 56 60 61 52' }, comet: { e: '☄️', p: [[0, 0], [2, 1], [3, 3], [5, 4], [6, 6], [8, 7]], l: '01 12 23 34 45' }
  };
  var spark = function (x, y, r, c, more) { return '<g ' + (more || '') + '>' + D.circ(x, y, r * 1.7, c || '#ffe27a', 'opacity=".28"') + D.path('M' + x + ' ' + (y - r) + 'q' + r * 0.16 + ' ' + r * 0.84 + ' ' + r + ' ' + r + 'q' + -r * 0.84 + ' ' + r * 0.16 + ' ' + -r + ' ' + r + 'q' + -r * 0.16 + ' ' + -r * 0.84 + ' ' + -r + ' ' + -r + 'q' + r * 0.84 + ' ' + -r * 0.16 + ' ' + r + ' ' + -r + 'z', c || '#fff3b0', 'stroke="#ffffff" stroke-width=".3"') + '</g>'; };
  var thread = function (a, b, c, more) { return D.line(a[0], a[1], b[0], b[1], c || '#ffe9a6', 1.6, 'opacity=".28"') + D.line(a[0], a[1], b[0], b[1], c || '#fff3c4', 0.55, more); };
  // a shooting star with a tail (the drawn emoji for it sits on a dark square)
  var SHOOT = '<svg viewBox="0 0 40 40" width="100%" height="100%">' + D.poly([[8, 22], [38, 2], [18, 32]], '#ffe27a', 'opacity=".22"') + D.poly([[10, 24], [30, 9], [16, 30]], '#fff3b0', 'opacity=".5"') + spark(12, 28, 7, '#ffe27a') + '</svg>';
  // the map: G(gx, gy) gives a place on the stage. o: n [across, up], u [size across, size up], step [across, up], bare, names [across, up]
  var map = function (ox, oy, u, n, o) {
    o = o || {}; var st = o.step || [1, 1], ux = u[0] / st[0], uy = u[1] / st[1]; return { at: function (x, y) { return [ox + x * ux, oy - y * uy]; }, ox: ox, oy: oy, ux: ux, uy: uy,
      svg: function () { var s = D.rect(ox - 2.4, oy - n[1] * u[1] - 2.8, n[0] * u[0] + 6, n[1] * u[1] + 5.4, 'rgba(20,14,74,.62)', 2.4, 'stroke="#8f86e8" stroke-width=".5"'), i, sz = o.size || 3.3; for (i = 1; i <= n[0]; i++) s += D.line(ox + i * u[0], oy, ox + i * u[0], oy - n[1] * u[1], '#8f9cff', 0.28, 'opacity=".6"'); for (i = 1; i <= n[1]; i++) s += D.line(ox, oy - i * u[1], ox + n[0] * u[0], oy - i * u[1], '#8f9cff', 0.28, 'opacity=".6"');
        s += D.arrow(ox, oy, ox + n[0] * u[0] + 3.2, oy, XC, 0.9) + D.arrow(ox, oy, ox, oy - n[1] * u[1] - 3, YC, 0.9);
        if (!o.bare) { for (i = 0; i <= n[0]; i++) s += K.txt(ox + i * u[0], oy + 4.2, i * st[0], sz, XC); for (i = 1; i <= n[1]; i++) s += K.txt(ox - 3.4, oy - i * u[1] + sz * 0.36, i * st[1], sz, YC); } else s += K.txt(ox, oy + 4.2, 0, sz, '#ffffff');
        var nm = o.names || ['across', 'up']; s += D.text(ox + n[0] * u[0] + (o.nx || 0), oy + (o.ny || 8), nm[0], 3.4, XC, 'end', INK) + D.text(ox - 1, oy - n[1] * u[1] - 4, nm[1], 3.4, YC, 'middle', INK); return s; } };
  };
  var lines = function (sky, M, upto) { var s = ''; sky.l.split(' ').forEach(function (q) { var a = sky.p[+q[0]], b = sky.p[+q[1]]; s += thread(M.at(a[0], a[1]), M.at(b[0], b[1])); }); return s; };
  // the pair ( x , y ), each number in its own color
  var pair = function (x, y, a, b, size, box) { size = size || 6; var w = size * 3.9; return (box === false ? '' : D.rect(x - w / 2, y - size * 0.82, w, size * 1.64, '#fffaf0', size * 0.4, 'stroke="#ffd76e" stroke-width=".8"')) + K.txt(x - size * 1.5, y + size * 0.36, '(', size, INK) + K.txt(x - size * 0.8, y + size * 0.36, a, size, '#d97a00') + K.txt(x, y + size * 0.36, ',', size, INK) + K.txt(x + size * 0.76, y + size * 0.36, b, size, '#0b84ad') + K.txt(x + size * 1.5, y + size * 0.36, ')', size, INK); };
  var whole = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, spot = function (q, m) { return Array.isArray(q) && whole(q[0], 0, m || 8) && whole(q[1], 0, m || 8); }, twist = function (q) { return [q[1], q[0]]; };
  var arrows = function (X, go, last) { [['left', '◀', -1, 0], ['right', '▶', 1, 0], ['down', '▼', 0, -1], ['up', '▲', 0, 1]].forEach(function (q, i) { X.key(q[0], '<b style="color:' + (i < 2 ? '#d97a00' : '#0b84ad') + '">' + q[1] + '</b>', (last ? 8.6 : 14) + i * (last ? 15.6 : 24), last ? 14.6 : 21, false, ['Back', 'Across', 'Down', 'Up'][i], go(q[2], q[3]), 5.4, 107, 11.6); }); };
  var toward = function (dx, dy, last) { var i = dx < 0 ? 0 : dx > 0 ? 1 : dy < 0 ? 2 : 3; return dx || dy ? [(last ? 8.6 : 14) + i * (last ? 15.6 : 24) + 3, 114] : null; };

  var KIND = {
    rover: {
      how: function (r) { return ['The orange line goes across. The blue line goes up.', 'Roll the rover across first. Then send the beam up.']; },
      lesson: function (r) { var t = r.to; return !t[0] && !t[1] ? ['The origin is the corner: (0, 0).', 'That is no steps across and no steps up.'] : ['Start at the corner, (0, 0).', 'The first number is ' + t[0] + '. ' + (t[0] ? 'Roll ' + t[0] + ' across.' : 'Do not roll at all.'), { at: t[0], say: 'The second number is ' + t[1] + '. ' + (t[1] ? 'Beam up ' + t[1] + '.' : 'So we stay down here.') }]; },
      read: function (o, bad) { var f = o.from || [0, 0], t = o.trap || twist(o.to || []); if (!spot(o.to) || !spot(f) || !spot(t) || !SKY[o.sky] || t.join() === o.to.join() || f.join() === o.to.join() || f.join() === t.join()) bad('needs `to` [across, up] from 0 to 8, a `sky`, and a start and trap that differ'); return { to: o.to, from: f, trap: t, sky: SKY[o.sky] }; },
      data: function (r) { return { x: r.from[0], y: r.from[1] }; }, say: 'Roll the rover across. Then beam up.', action: 'Light the star!',
      ask: function (r) { return 'One star fell from (' + r.to[0] + ', ' + r.to[1] + '). Put it back!'; }, win: function (r) { return r.to[0] || r.to[1] ? '(' + r.to[0] + ', ' + r.to[1] + ') means ' + r.to[0] + ' across, then ' + r.to[1] + ' up.' : 'The origin is (0, 0). No steps across, no steps up.'; }, why: function (r) { return r.to[0] || r.to[1] ? 'The first number goes across. The second goes up.' : 'The origin is where the two lines start: (0, 0).'; },
      steps: function (r, slip) { var t = slip ? r.trap : r.to, a = t[0] - r.from[0], b = t[1] - r.from[1], out = []; if (a) out.push({ tap: a > 0 ? 'right' : 'left', times: Math.abs(a) }); if (b) out.push({ tap: b > 0 ? 'up' : 'down', times: Math.abs(b) }); return out; },
      check: function (r, d) { return d.x === r.to[0] && d.y === r.to[1]; }, trap: function (r, d) { return d.x === r.trap[0] && d.y === r.trap[1]; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, M = map(21, 88, [7.2, 6.7], [8, 8], { size: 3.4 }), look = false;
        var go = function (a, b) { return function () { var x = d.x + a, y = d.y + b; if (x < 0 || x > 8 || y < 0 || y > 8) { sound('no'); return; } d.x = x; d.y = y; d.moved = true; look = false; sound(a ? 'tick' : 'pop'); }; }; arrows(X, go);
        var on = function () { return X.started() && !X.won(); }, put = function (k) { return function (v) { d[k] = v; d.moved = true; look = false; sound(k === 'x' ? 'tick' : 'pop'); X.say(X.askFor()); X.draw(); st.changed(); }; };
        K.touch(st, { x: 14, y: 84, w: 72, h: 15, dir: 'h', on: on, at: function () { return [M.at(d.x, 0)[0], 97]; }, value: function () { return d.x; }, want: function (px) { return clip(Math.round((px - M.ox) / M.ux), 0, 8); }, set: put('x') });
        K.touch(st, { x: 14, y: 28, w: 72, h: 55, dir: 'v', on: on, at: function () { var q = M.at(d.x, d.y); return [q[0] + 7, Math.min(82, q[1] - 0.5)]; }, value: function () { return d.y; }, want: function (px, py) { return clip(Math.round((M.oy - py) / M.uy), 0, 8); }, set: put('y') });
        return {
          draw: function () {
            var s = M.svg(), done = X.won(), a = M.at(0, 0), b = M.at(d.x, 0), c = M.at(d.x, d.y), show = X.teach >= 1 || X.help || done, i, q;
            if (done) s += lines(r.sky, M); r.sky.p.forEach(function (p, k) { if (p.join() !== r.to.join() || done) { q = M.at(p[0], p[1]); s += spark(q[0], q[1], done ? 2.6 : 1.9, '#fff3b0'); } });
            if (look && !done) { q = M.at(r.to[0], r.to[1]); s += D.circ(q[0], q[1], 2.8, 'none', 'stroke="#fff3b0" stroke-width=".7" stroke-dasharray="1.2 1"'); }
            if (!done) s += D.line(a[0], a[1], b[0], b[1], XC, 1.9) + D.line(b[0], b[1], c[0], c[1], YC, 3.4, 'opacity=".35"') + D.line(b[0], b[1], c[0], c[1], YC, 1.2);
            if (show && !done) { for (i = 1; i <= d.x; i++) s += D.circ(M.at(i, 0)[0], a[1], 0.9, '#ffffff'); for (i = 1; i <= d.y; i++) s += D.circ(b[0], M.at(0, i)[1], 0.9, '#ffffff'); }
            s += done ? spark(c[0], c[1], 4.6, '#ffe27a', 'class="k-pop"') : spark(c[0], c[1], 3.8, '#ffe27a', 'class="k-bob"');
            // the rover: a round little cart with a telescope for a neck
            s += P.at(b[0], 92.6, 1, D.rect(-4.600, -3.6, 9.2, 4.4, '#ff7a90', 2) + D.rect(-4.600, -3.6, 9.2, 1.4, '#ffc0ca', 0.7) + D.rect(-1.2, -5.4, 2.4, 2.4, '#e9e4ff', 0.6) + D.circ(-2.6, 1, 1.5, '#1c1650') + D.circ(2.6, 1, 1.5, '#1c1650') + D.circ(-2.6, 1, 0.6, '#ffffff') + D.circ(2.6, 1, 0.6, '#ffffff'));
            if (X.teach >= 2 || X.help) s += D.text(a[0] - 7, a[1] + 8.5, 'origin', 3.2, '#ffffff', 'middle', INK);
            if (show) s += pair(88, 33, d.x, d.y, 5);
            if (done) s += D.pic(r.sky.e, 88, 50, 17, 'class="k-pop"'); V.set(s);
          },
          point: function () { return X.teach >= 2 || (X.teach >= 1 && !d.moved) ? toward(r.to[0] - d.x, r.to[1] - d.y) : null; },
          miss: function () { look = true; X.say(d.x === r.trap[0] && d.y === r.trap[1] && r.to[0] + r.to[1] > 0 ? 'Oh! You went ' + d.x + ' across and ' + d.y + ' up.' : 'Not that spot. Look at both numbers.'); X.later(4600, function () { look = false; X.say(X.askFor()); }); },
          win: function () { X.say(r.to[0] || r.to[1] ? 'It is alive! Look what it was.' : 'Home sweet origin!'); }
        };
      }
    },
    plot: {
      how: function (r) { return ['The big star fell off the map. Drag it over the lines.', { at: r.to[0][0] + r.to[0][1], say: 'It sits at (' + r.to[0].join(', ') + '). Now stick it on.' }]; },
      lesson: function (r) { var n = 0, out = []; r.to.forEach(function (q, i) { out.push({ at: n, say: '(' + q[0] + ', ' + q[1] + ') is ' + q[0] + ' steps across, then ' + q[1] + ' up.' }); n += q[0] + q[1] + 1; }); return ['Start at the corner. Count the steps you take.'].concat(out); },
      read: function (o, bad) { var sk = SKY[o.sky], m = o.miss || []; if (!sk || !m.length || m.length > 3 || !m.every(function (i) { return sk.p[i]; })) bad('needs a `sky` and `miss`, one to three star numbers of it'); var to = m.map(function (i) { return sk.p[i]; }), t = to.map(function (q) { return o.slip === 'one' ? [Math.max(0, q[0] - 1), Math.max(0, q[1] - 1)] : twist(q); }); if (t.join() === to.join()) bad('the slip makes the same stars'); return { sky: sk, miss: m, to: to, trapAt: t, slip: o.slip || 'swap', bare: !!o.bare }; },
      data: function () { return { x: 0, y: 0, put: [] }; }, say: 'Drag the star over the map. Then stick it on.', action: 'Join the stars!',
      ask: function (r) { return 'This star fell from (' + r.to[0][0] + ', ' + r.to[0][1] + '). Stick it back!'; }, win: function (r) { return 'You placed ' + r.to.map(function (q) { return '(' + q.join(', ') + ')'; }).join(' and ') + '.'; }, why: function (r) { return r.slip === 'one' ? 'Start at 0. Count the steps you take, not the lines.' : 'The first number goes across. The second goes up.'; },
      steps: function (r, slip) { var out = [], x = 0, y = 0; (slip ? r.trapAt : r.to).forEach(function (q) { var a = q[0] - x, b = q[1] - y; if (a) out.push({ tap: a > 0 ? 'right' : 'left', times: Math.abs(a) }); if (b) out.push({ tap: b > 0 ? 'up' : 'down', times: Math.abs(b) }); out.push({ tap: 'stick' }); x = 0; y = 0; }); return out; },
      check: function (r, d) { return d.put.join() === r.to.join(); }, trap: function (r, d) { return d.put.join() === r.trapAt.join(); }, ready: function (r, d) { return d.put.length === r.to.length; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, M = map(19, 90, [7.6, 7], [8, 8], { size: 3.4, bare: r.bare }), n = r.to.length, look = false;
        var now = function () { var q = r.to[d.put.length]; return q ? (d.put.length ? 'The next one fell from (' : 'This star fell from (') + q[0] + ', ' + q[1] + '). Stick it back!' : 'All stuck on. Join them!'; };
        var go = function (a, b) { return function () { var x = d.x + a, y = d.y + b; if (d.put.length >= n || x < 0 || x > 8 || y < 0 || y > 8) { sound('no'); X.say(now()); return; } d.x = x; d.y = y; look = false; sound('tick'); X.say(now()); }; }; arrows(X, go, true);
        X.key('stick', 'Stick it', 73, 21, true, 'Stick the star here', function () { if (d.put.length >= n) { sound('no'); X.say(now()); return; } var q = M.at(d.x, d.y); d.put.push([d.x, d.y]); d.x = 0; d.y = 0; d.moved = true; look = false; sound('ding'); fx.boom(st, 'star', q[0], q[1], { n: 12, size: 0.7 }); X.say(now()); }, 4, 107, 11.6);
        X.key('undo', '↩', 92.4, 13.6, false, 'Take the last star off', function () { if (!d.put.length) { sound('no'); X.say(now()); return; } d.put.pop(); d.moved = d.put.length > 0; look = false; sound('tick'); X.say(now()); }, 5, 107, 11.6);
        K.touch(st, { x: 13, y: 28, w: 73, h: 67, on: function () { return X.started() && !X.won() && d.put.length < n; }, value: function () { return d.x * 10 + d.y; }, want: function (px, py) { return clip(Math.round((px - M.ox) / M.ux), 0, 8) * 10 + clip(Math.round((M.oy - py) / M.uy), 0, 8); }, set: function (v) { d.x = Math.floor(v / 10); d.y = v % 10; look = false; sound('tick'); X.say(now()); X.draw(); st.changed(); } });
        return {
          draw: function () {
            var s = M.svg(), done = X.won(), q, i, c = M.at(d.x, d.y), a = M.at(d.x, 0), b = M.at(0, d.y), pos = r.sky.p.map(function (p, k) { var j = r.miss.indexOf(k); return j < 0 ? p : d.put[j] || null; });
            // joined with the stars where the child put them: a slip makes a very funny animal
            if (done || look) r.sky.l.split(' ').forEach(function (e) { var u = pos[+e[0]], v = pos[+e[1]]; if (u && v) s += thread(M.at(u[0], u[1]), M.at(v[0], v[1]), look && !done ? '#ffb3c7' : null); });
            pos.forEach(function (p, k) { if (p) { q = M.at(p[0], p[1]); s += spark(q[0], q[1], r.miss.indexOf(k) >= 0 ? 3 : 1.9, r.miss.indexOf(k) >= 0 ? '#ffb3e6' : '#fff3b0', done ? 'class="k-pop"' : ''); } });
            if (d.put.length < n && !done) { s += D.line(a[0], a[1], c[0], c[1], YC, 0.8, 'stroke-dasharray="1.4 1.2"') + D.line(b[0], b[1], c[0], c[1], XC, 0.8, 'stroke-dasharray="1.4 1.2"') + '<g class="k-bob">' + spark(c[0], c[1], 7, '#ffe27a') + '</g>'; if (r.bare || X.teach >= 1) { for (i = 1; i <= d.x; i++) s += D.circ(M.at(i, 0)[0], M.oy, 0.8, '#ffffff'); for (i = 1; i <= d.y; i++) s += D.circ(M.ox, M.at(0, i)[1], 0.8, '#ffffff'); } if (X.teach >= 2 || X.help) s += pair(90.4, 32, d.x, d.y, 4); }
            // the stars still in the pocket
            for (i = 0; i < n; i++) s += spark(90, 58 + i * 9, i < d.put.length ? 1.4 : 3, i < d.put.length ? '#8f86e8' : '#ffb3e6'); s += K.txt(90, 52, done ? '' : 'stars', 3.4, '#ffffff');
            if (done) s += D.pic(r.sky.e, 90, 46, 17, 'class="k-pop"'); V.set(s);
          },
          ask: now,
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; var q = r.to[d.put.length]; return !q ? null : toward(q[0] - d.x, q[1] - d.y, true) || [77, 114]; },
          miss: function () { look = true; X.say('Ha! That is one funny ' + { '🏠': 'house', '⛵': 'boat', '🦊': 'fox', '🚀': 'rocket', '💎': 'gem', '👑': 'crown', '💖': 'heart', '🪁': 'kite', '🐟': 'fish', '☄️': 'comet' }[r.sky.e] + '! A star is off.'); X.later(5200, function () { look = false; X.say(now()); }); },
          win: function () { X.say('Look! The sky was hiding a picture.'); }
        };
      }
    },
    name: {
      how: function (r) { return ['A star shines on the map. We write its two numbers.', 'Orange is how far across. Blue is how far up.']; },
      lesson: function (r) { return ['Start at the corner. Count steps, not lines.', 'The star is ' + r.to[0] + ' steps across. Write ' + r.to[0] + ' first.', { at: r.to[0], say: r.to[1] ? 'It is ' + r.to[1] + ' steps up. Write ' + r.to[1] + ' next.' : 'It is not up at all. So we write 0.' }]; },
      read: function (o, bad) { var t = o.trap || twist(o.to || []); if (!spot(o.to) || !spot(t) || t.join() === o.to.join()) bad('needs `to` [across, up] and a different `trap`'); return { to: o.to, trap: t, bare: !!o.bare }; },
      data: function () { return { x: 0, y: 0 }; }, say: 'Count from the origin. Write how far across, and how far up.', action: 'Beam it!', ask: 'Look, a new star! Write its pair.',
      win: function (r) { return r.to[0] + ' across and ' + r.to[1] + ' up is written (' + r.to[0] + ', ' + r.to[1] + ').'; }, why: function (r) { return r.trap.join() === twist(r.to).join() ? 'Write across first. Then write up.' : 'Start at 0. Count the steps you take, not the lines.'; },
      steps: function (r, slip) { var t = slip ? r.trap : r.to, out = []; if (t[0]) out.push({ tap: 'right', times: t[0] }); if (t[1]) out.push({ tap: 'up', times: t[1] }); return out; },
      check: function (r, d) { return d.x === r.to[0] && d.y === r.to[1]; }, trap: function (r, d) { return d.x === r.trap[0] && d.y === r.trap[1]; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, M = map(24, 79, [6.8, 6], [8, 8], { size: 3.3, bare: r.bare, ny: 7.6 }), look = false;
        var go = function (a, b) { return function () { var x = d.x + a, y = d.y + b; if (x < 0 || x > 8 || y < 0 || y > 8) { sound('no'); return; } d.x = x; d.y = y; d.moved = true; look = false; sound('tick'); }; }; arrows(X, go);
        var at0 = 0, x0 = 0, slide = function (k, x) { K.touch(st, { x: x, y: 88, w: 15, h: 12, relative: true, on: function () { return X.started() && !X.won(); }, start: function (p) { at0 = d[k]; x0 = p; }, value: function () { return d[k]; }, want: function (px, py) { return clip(at0 + Math.round((Math.abs(px - x0[0]) > Math.abs(py - x0[1]) ? px - x0[0] : x0[1] - py) / 3), 0, 8); }, set: function (v) { d[k] = v; d.moved = true; look = false; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } }); }; slide('x', 31); slide('y', 52);
        return {
          draw: function () {
            var s = M.svg(), done = X.won(), q = M.at(r.to[0], r.to[1]), c = M.at(d.x, d.y), a = M.at(d.x, 0), b = M.at(0, d.y), i, show = X.teach >= 2 || X.help || done;
            if (show) { for (i = 1; i <= r.to[0]; i++) s += D.path('M' + M.at(i - 1, 0)[0] + ' ' + M.oy + 'q' + M.ux / 2 + ' -5 ' + M.ux + ' 0', 'none', 'stroke="' + XC + '" stroke-width=".9"'); for (i = 1; i <= r.to[1]; i++) s += D.path('M' + q[0] + ' ' + M.at(0, i - 1)[1] + 'q4 ' + -M.uy / 2 + ' 0 ' + -M.uy, 'none', 'stroke="' + YC + '" stroke-width=".9"'); }
            if (look || done) s += D.line(a[0], a[1], a[0], M.at(0, 8)[1], XC, 2, 'opacity=".8"') + D.line(b[0], b[1], M.at(8, 0)[0], b[1], YC, 2, 'opacity=".8"') + D.circ(c[0], c[1], 3.4, 'none', 'stroke="#ffffff" stroke-width=".9"');
            s += D.circ(q[0], q[1], 7, '#ffe27a', 'opacity=".3" class="k-glow"') + spark(q[0], q[1], done ? 5.4 : 4.4, '#ffe27a', done ? 'class="k-pop"' : 'class="k-bob"') + D.circ(M.ox, M.oy, 1.2, '#ffffff');
            if (r.bare || X.teach >= 2) s += D.text(M.ox - 8, M.oy + 4.4, 'origin', 3.2, '#ffffff', 'middle', INK);
            V.set(s + pair(50, 93.6, d.x, d.y, 8.4));
          },
          point: function () { return X.teach >= 2 || (X.teach >= 1 && !d.moved) ? toward(r.to[0] - d.x, r.to[1] - d.y) : null; },
          miss: function () { look = true; X.say('Swoosh! Your beams cross over there.'); X.later(4600, function () { look = false; X.say(X.askFor()); }); }, win: function () { X.say('Bullseye! The beams cross on the star.'); }
        };
      }
    },
    story: {
      how: function (r) { return ['The star on the graph tells about the ' + r.sc.who + '.', 'Set the orange number: ' + r.sc.x + '.', { at: r.to[0], say: 'Then set the blue number: ' + r.sc.y + '.' }]; },
      lesson: function (r) { return ['One star tells two things.', 'Look straight down: ' + r.to[0] + ' ' + r.sc.x + '.', { at: r.to[0], say: 'Look straight left: ' + r.to[1] + ' ' + r.sc.y + '.' }]; },
      read: function (o, bad) { var sc = STORY[o.scene], m = o.max, st = o.step || 1, t = o.trap || twist(o.to || []); if (!sc || !Array.isArray(m) || !whole(m[0], 3, 12) || !whole(m[1], 3, 30) || !o.to || !whole(o.to[0], 1, m[0]) || !whole(o.to[1], 1, m[1]) || t.join() === o.to.join() || !whole(t[0], 0, m[0]) || !whole(t[1], 0, m[1]) || o.to[1] % st || t[1] % st) bad('needs a `scene` (' + Object.keys(STORY).join(', ') + '), `max` [across, up], `to` inside it, and a `trap` that fits too'); return { sc: sc, scene: o.scene, to: o.to, max: m, step: st, trap: t }; },
      data: function () { return { x: 0, y: 0 }; }, say: 'Read the star. Then make the picture match it.', action: 'Is it true?', ask: function (r) { return 'What does the star say about the ' + r.sc.who + '?'; },
      win: function (r) { return r.sc.line(r.to[0], r.to[1]); }, why: function (r) { return 'Across is ' + r.sc.x + '. Up is ' + r.sc.y + '.'; },
      steps: function (r, slip) { var t = slip ? r.trap : r.to; return [{ tap: 'right', times: t[0] }, { tap: 'up', times: t[1] / r.step }].filter(function (q) { return q.times; }); },
      check: function (r, d) { return d.x === r.to[0] && d.y === r.to[1]; }, trap: function (r, d) { return d.x === r.trap[0] && d.y === r.trap[1]; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, c = r.sc, nx = r.max[0], ny = r.max[1] / r.step, M = map(12, 76, [35 / nx, 40 / ny], [nx, ny], { size: 3, step: [1, r.step], names: [c.x, c.y], ny: 8 }), base = 80, H = 44, look = false;
        var go = function (a, b) { return function () { var x = d.x + a, y = d.y + b * r.step; if (x < 0 || x > nx || y < 0 || y > r.max[1]) { sound('no'); return; } d.x = x; d.y = y; d.moved = true; look = false; sound(a ? 'tick' : 'pop'); }; }; arrows(X, go);
        var on = function () { return X.started() && !X.won(); }, h0 = 0, p0 = 0;
        K.touch(st, { x: 54, y: 30, w: 44, h: 52, dir: 'v', on: on, at: function () { return [92, base - d.y / r.max[1] * H]; }, value: function () { return d.y; }, want: function (px, py) { return clip(Math.round((base - py) / H * r.max[1] / r.step) * r.step, 0, r.max[1]); }, set: function (v) { d.y = v; d.moved = true; look = false; sound('pop'); X.say(X.askFor()); X.draw(); st.changed(); } });
        K.touch(st, { x: 4, y: 86, w: 53, h: 13, dir: 'h', relative: true, on: on, at: function () { return [52, 92.4]; }, start: function (p) { h0 = d.x; p0 = p[0]; }, value: function () { return d.x; }, want: function (px) { return clip(h0 + Math.round((px - p0) / 4), 0, nx); }, set: function (v) { d.x = v; d.moved = true; look = false; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
        return {
          draw: function () {
            var s = M.svg(), done = X.won(), q = M.at(r.to[0], r.to[1]), me = M.at(d.x, d.y), show = X.teach >= 1 || X.help || done, i, y;
            if (show) s += D.line(q[0], M.oy, q[0], q[1], YC, 0.7, 'stroke-dasharray="1.3 1.1"') + D.line(M.ox, q[1], q[0], q[1], XC, 0.7, 'stroke-dasharray="1.3 1.1"');
            if (look) s += D.circ(me[0], me[1], 2.4, 'none', 'stroke="#ffb3c7" stroke-width="1"');
            s += D.circ(q[0], q[1], 5.6, '#ffe27a', 'opacity=".35" class="k-glow"') + spark(q[0], q[1], done ? 4.6 : 3.8, '#ffe27a', 'class="k-bob"');
            // the living picture, with its ruler
            s += D.rect(53, 28, 45.5, 55.500, c.sky, 3, 'stroke="#8f86e8" stroke-width=".5"') + c.art(75, base, H * d.y / r.max[1], d.x, nx, H, done);
            for (i = 0; i <= ny; i++) { y = base - H * i / ny; s += D.line(56, y, i % (ny > 8 ? 2 : 1) ? 57.4 : 58.4, y, '#ffffff', 0.5); if (i % (ny > 8 ? 2 : 1) === 0) s += K.txt(61.600, y + 1.1, i * r.step, 3, '#ffffff'); }
            // the sentence, in the two colors
            s += D.rect(3, 86, 94, 12.6, '#fffaf0', 3, 'stroke="#ffd76e" stroke-width=".8"') + K.txt(6, 94.2, 'After', 4.6, INK, 'start') + D.rect(19, 87.6, 11, 9.4, XC, 2) + K.txt(24.5, 94.5, d.x, 6, INK) + K.txt(32, 94.2, c.x, 3.6, INK, 'start') + D.rect(58, 87.6, 12, 9.4, YC, 2) + K.txt(64, 94.5, d.y, 6, INK) + K.txt(72, 94.2, c.say, 4.4, INK, 'start');
            V.set(s);
          },
          point: function () { return X.teach >= 2 || (X.teach >= 1 && !d.moved) ? toward(r.to[0] - d.x, r.to[1] - d.y) : null; },
          miss: function () { look = true; X.say('The star does not say that. Look at both numbers.'); X.later(4600, function () { look = false; X.say(X.askFor()); }); }, win: function () { X.say('Yes! That is just what the star says.'); fx.boom(st, 'petal', 75, 50, { n: 20 }); }
        };
      }
    },
    hops: {
      how: function (r) { return ['The sign says how far each hop goes.', 'Pull the comet along that far. Then let it land.']; },
      lesson: function (r) { var one = Math.floor(r.a / 5) + r.a % 5 + 1; return ['Comet A adds ' + r.a + ' every time: ' + r.A.join(', ') + '.', { at: 3 * one, say: 'Comet B adds ' + r.b + ' every time: ' + r.B.join(', ') + '.' }]; },
      read: function (o, bad) { if (!whole(o.a, 1, 9) || !whole(o.b, 1, 9) || o.a === o.b || !whole(o.max, 9, 36) || o.a * 3 > o.max || o.b * 3 > o.max || (o.trap !== o.a && o.trap !== o.b)) bad('needs two different hops `a` and `b` (1 to 9), a `max` that holds 3 hops, and `trap`: one of the two hops'); var row = function (k) { return [k, 2 * k, 3 * k]; }; return { a: o.a, b: o.b, max: o.max, A: row(o.a), B: row(o.b), trapA: row(o.trap), trapB: row(o.trap) }; },
      data: function () { return { A: [], B: [], n: 0 }; }, say: 'Each comet has its own rule. Pull it along and let it land.', action: 'Check the trails',
      ask: function (r) { return 'Comet A: add ' + r.a + '. Comet B: add ' + r.b + '. Three hops each!'; }, win: function (r) { return 'A: 0, ' + r.A.join(', ') + '. B: 0, ' + r.B.join(', ') + '.'; }, why: 'Each comet has its own rule. Read the sign beside it.',
      steps: function (r, slip) { var out = [], both = [slip ? r.trapA : r.A, slip ? r.trapB : r.B]; both.forEach(function (L) { var was = 0; L.forEach(function (v) { var k = v - was; if (k >= 5) out.push({ tap: 'five', times: Math.floor(k / 5) }); if (k % 5) out.push({ tap: 'one', times: k % 5 }); out.push({ tap: 'land' }); was = v; }); }); return out; },
      check: function (r, d) { return d.A.join() === r.A.join() && d.B.join() === r.B.join(); }, trap: function (r, d) { return d.A.join() === r.trapA.join() && d.B.join() === r.trapB.join(); }, ready: function (r, d) { return d.A.length === 3 && d.B.length === 3; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, x0 = 8, u = 84 / r.max, Y = { A: 54, B: 86 }, COL = { A: XC, B: YC }, grab = null, fly = '';
        var row = function () { return d.A.length < 3 ? 'A' : d.B.length < 3 ? 'B' : ''; }, tip = function (k) { return d[k].length ? d[k][d[k].length - 1] : 0; };
        var aim = function (dv) { return function () { var k = row(); if (!k || tip(k) + d.n + dv > r.max) { sound('no'); return; } d.n += dv; d.moved = true; sound('tick'); }; };
        var land = function () { var k = row(); if (!k || !d.n) { sound('no'); if (k) X.say('Pull the comet along first!'); return; } var v = tip(k) + d.n; d[k].push(v); d.n = 0; d.moved = true; fly = k + (d[k].length - 1); sound('ding'); fx.boom(st, 'star', x0 + v * u, Y[k], { n: 10, size: 0.6, colors: [COL[k], '#ffffff'] }); if (d[k].length === 3 && row()) X.say('Now comet B! It adds ' + r.b + '.'); };
        X.key('one', '+1', 14, 22, false, 'Pull it one step', aim(1), 5, 109); X.key('five', '+5', 38, 22, false, 'Pull it five steps', aim(5), 5, 109); X.key('land', 'Land it', 64, 26, true, 'Let the comet land', land, 4.4, 109); X.key('undo', '↩', 89, 18, false, 'Take the last hop back', function () { fly = ''; if (d.n) { d.n = 0; sound('tick'); return; } var k = d.B.length ? 'B' : d.A.length ? 'A' : ''; if (!k) { sound('no'); return; } d[k].pop(); sound('tick'); }, 5, 109);
        var el = K.touch(st, { x: 2, y: 28, w: 96, h: 70, dir: 'h', on: function () { return X.started() && !X.won() && !!row(); }, at: function () { var k = row(); return k ? [x0 + (tip(k) + d.n) * u, Y[k] - 11.5] : null; }, start: function (p) { var k = row(); grab = k && Math.abs(p[1] - Y[k]) < 20 ? k : null; }, value: function () { return d.n; }, want: function (px) { var k = row(); if (!k || grab !== k) return d.n; return clip(Math.round((px - x0) / u) - tip(k), 0, r.max - tip(k)); }, set: function (v) { d.n = v; d.moved = true; fly = ''; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
        if (el) el.addEventListener('pointerup', function () { if (grab && d.n && X.started() && !X.won()) { X.say(X.askFor()); land(); X.draw(); st.changed(); } grab = null; });
        return {
          draw: function () {
            var s = '', done = X.won(), now = row(), i;
            ['A', 'B'].forEach(function (k) {
              var y = Y[k], c = COL[k], L = [0].concat(d[k]), rule = k === 'A' ? r.a : r.b; s += D.rect(1.5, y - 25, 97, 31.500, 'rgba(20,14,74,.62)', 3, 'stroke="' + (now === k && !done ? c : '#8f86e8') + '" stroke-width="' + (now === k && !done ? 1.1 : 0.5) + '"') + D.rect(4, y - 23.200, 35, 7.6, '#fffaf0', 3.6) + K.txt(21.500, y - 17.800, 'Comet ' + k + ': add ' + rule, 4, k === 'A' ? '#b96700' : '#0b6f94');
              s += D.line(x0, y, x0 + r.max * u, y, '#cfc9ff', 0.8); for (i = 0; i <= r.max; i++) s += D.line(x0 + i * u, y - (i % 5 ? 1 : 1.7), x0 + i * u, y + (i % 5 ? 1 : 1.7), '#cfc9ff', 0.35);
              for (i = 1; i < L.length; i++) s += '<g ' + (fly === k + (i - 1) && !fx.calm ? 'class="k-pop"' : '') + '>' + arcTo(x0 + L[i - 1] * u, x0 + L[i] * u, y, c, L[i] - L[i - 1], X.teach >= 1 || X.help || done) + '</g>';
              if (now === k && d.n) s += '<g opacity=".8">' + arcTo(x0 + tip(k) * u, x0 + (tip(k) + d.n) * u, y, '#ffffff', d.n, true) + '</g>';
              L.forEach(function (v, j) { s += spark(x0 + v * u, y, j ? 2.6 : 2, j ? c : '#ffffff') + D.text(x0 + v * u, y + 5.4, v, 4, '#ffffff', 'middle', INK); });
              var hx = x0 + (tip(k) + (now === k ? d.n : 0)) * u; if (d[k].length < 3) s += D.path('M' + (hx - 9) + ' ' + (y - 7.500) + 'L' + hx + ' ' + (y - 3) + 'L' + (hx - 6.500) + ' ' + (y - 1.400) + 'z', c, 'opacity=".35"') + D.circ(hx, y - 3.4, 2.6, c) + D.circ(hx - 0.8, y - 3.8, 0.5, INK) + D.circ(hx + 1, y - 3.8, 0.5, INK) + D.path('M' + (hx - 0.7) + ' ' + (y - 2.6) + 'q.8 .8 1.600 0', 'none', 'stroke="' + INK + '" stroke-width=".4"');
            }); V.set(s);
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; var k = row(); if (!k) return null; var need = (k === 'A' ? r.a : r.b) - d.n; return need === 0 ? [68, 116] : need < 0 ? [92, 116] : need >= 5 ? [42, 116] : [18, 116]; },
          miss: function () { X.say(d.A.length < 3 || d.B.length < 3 ? 'Three hops for each comet, please.' : d.A.join() === d.B.join() ? 'Same trail twice? B has its own rule!' : 'One hop does not fit its rule. Look at the arcs.'); fx.shake(st, 0.8); X.later(4600, function () { X.say(X.askFor()); }); },
          win: function () { X.say('Two rules, two trails. Beautiful!'); fx.boom(st, 'spark', 80, 50, { n: 20, colors: [XC, '#ffffff'] }); fx.boom(st, 'spark', 80, 82, { n: 20, colors: [YC, '#ffffff'] }); }
        };
      }
    },
    pairs: {
      how: function (r) { return ['Orange numbers are A. Blue numbers are B.', 'Tie each A to its partner. Every pair makes a star below.']; },
      lesson: function (r) { return ['First goes with first: ' + r.A[0] + ' and ' + r.B[0] + '.', { at: 2, say: 'Second goes with second: ' + r.A[1] + ' and ' + r.B[1] + '.' }, { at: 4, say: 'Third goes with third. See, a straight line!' }]; },
      read: function (o, bad) { var n = o.n || 3; if (!whole(o.a, 1, 9) || !whole(o.b, 1, 12) || o.a === o.b || !whole(n, 3, 4)) bad('needs two different rules `a` and `b`, and `n` 3 or 4'); var A = [], B = [], i; for (i = 0; i < n; i++) { A.push(i * o.a); B.push(i * o.b); } return { a: o.a, b: o.b, n: n, A: A, B: B, mixed: !!o.mixed, order: o.mixed ? [n - 1, 0].concat(n > 3 ? [2, 1] : [1]) : A.map(function (v, j) { return j; }) }; },
      data: function (r) { return { to: r.A.map(function () { return -1; }), sel: -1 }; }, say: 'Pull a thread from each A number to its partner in B.', action: 'Join the stars!',
      ask: function (r) { return 'A: add ' + r.a + '. B: add ' + r.b + '. Find out who goes with whom!'; }, win: function (r) { return 'Partners: ' + r.A.map(function (v, i) { return '(' + v + ', ' + r.B[i] + ')'; }).join(', ') + '. A straight line!'; }, why: 'First goes with first, second with second, third with third.',
      steps: function (r, slip) { var out = [], i, go = r.A.map(function (v, j) { return j; }); if (slip) { go[1] = 2; go[2] = 1; } for (i = 0; i < r.n; i++) out.push({ tap: 'a' + i }, { tap: 'b' + go[i] }); return out; },
      check: function (r, d) { return d.to.every(function (v, i) { return v === i; }); }, trap: function (r, d) { return d.to[0] === 0 && d.to[1] === 2 && d.to[2] === 1; }, ready: function (r, d) { return d.to.every(function (v) { return v >= 0; }); },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, n = r.n, gap = 74 / n, AX = function (i) { return 24 + (i + 0.5) * gap; }, BX = function (i) { return AX(r.order.indexOf(i)); }, YA = 34, YB = 53, big = Math.max.apply(null, r.B), M = map(17, 95, [r.a / r.A[n - 1] * 60, 27 / (n - 1)], [n - 1, n - 1], { size: 3.2, step: [r.a, r.b], names: ['A', 'B'], ny: 4, nx: 5 }), from = null, hand = null, last = -1;
        var tie = function (i, j) { var k = d.to.indexOf(j); if (k >= 0) d.to[k] = -1; d.to[i] = j; d.sel = -1; d.moved = true; last = i; sound('ding'); var p = M.at(r.A[i], r.B[j]); fx.fly(st, '⭐', [(AX(i) + BX(j)) / 2, 44], p, { size: 6, high: 4, ms: 420 }); };
        r.A.forEach(function (v, i) { K.hot(X, 'a' + i, AX(i), YA, 13, 11, 'A number ' + v, function () { d.sel = d.sel === i ? -1 : i; sound('pop'); }); K.hot(X, 'b' + i, BX(i), YB, 13, 11, 'B number ' + r.B[i], function () { if (d.sel < 0) { sound('no'); X.say('Pick an A number first.'); return; } tie(d.sel, i); }); });
        X.key('undo', '↩ Untie all', 50, 40, false, 'Untie every thread', function () { d.to = d.to.map(function () { return -1; }); d.sel = -1; d.moved = false; sound('tick'); }, 4.6, 107.8, 11);
        var near = function (p, list, y) { var b = -1; list.forEach(function (v, i) { if (Math.abs((y === YA ? AX(i) : BX(i)) - p[0]) < 8 && Math.abs(y - p[1]) < 8) b = i; }); return b; };
        var el = K.touch(st, { x: 18, y: 27, w: 80, h: 33, z: 12, on: function () { return X.started() && !X.won(); }, start: function (p) { from = near(p, r.A, YA); hand = p; }, value: function () { return 0; }, want: function (px, py) { hand = [px, py]; if (from >= 0) X.draw(); return 0; }, set: function () {} });
        if (el) el.addEventListener('pointerup', function () { if (!hand) return; var a = near(hand, r.A, YA), b = near(hand, r.B, YB), f = from; from = null; if (f >= 0 && b >= 0) { X.wave += 1; X.say(X.askFor()); tie(f, b); } else if (a >= 0) { d.sel = d.sel === a ? -1 : a; sound('pop'); } else if (b >= 0 && d.sel >= 0) tie(d.sel, b); hand = null; X.draw(); st.changed(); });
        return {
          draw: function () {
            var s = '', done = X.won(), pts = []; s += D.rect(1.5, 27, 97, 33, 'rgba(20,14,74,.62)', 3, 'stroke="#8f86e8" stroke-width=".5"') + D.rect(3.4, YA - 4, 16.500, 8, '#fffaf0', 2.6) + K.txt(11.600, YA + 1.300, 'A: +' + r.a, 4, '#b96700') + D.rect(3.4, YB - 4, 16.500, 8, '#fffaf0', 2.6) + K.txt(11.600, YB + 1.300, 'B: +' + r.b, 4, '#0b6f94');
            d.to.forEach(function (j, i) { if (j >= 0) s += thread([AX(i), YA + 4], [BX(j), YB - 4], '#ffe27a'); }); if (from != null && from >= 0 && hand) s += thread([AX(from), YA + 3], hand, '#ffffff');
            r.A.forEach(function (v, i) { var on = d.sel === i || from === i; s += (on ? D.circ(AX(i), YA, 7.4, '#ffffff', 'opacity=".5" class="k-glow"') : '') + D.circ(AX(i), YA, 5.2, XC) + D.circ(AX(i) - 1.6, YA - 1.8, 1.2, '#ffffff', 'opacity=".5"') + K.txt(AX(i), YA + 1.800, v, 5, INK); });
            r.B.forEach(function (v, i) { s += D.circ(BX(i), YB, 5.2, YC) + D.circ(BX(i) - 1.6, YB - 1.8, 1.2, '#ffffff', 'opacity=".5"') + K.txt(BX(i), YB + 1.800, v, 5, INK); });
            if (X.teach >= 2 && !done) r.A.forEach(function (v, i) { s += K.txt(AX(i) + 6.400, YA - 3.400, ['1st', '2nd', '3rd', '4th'][i], 3.2, '#ffffff'); s += K.txt(BX(i) + 6.400, YB - 3.400, ['1st', '2nd', '3rd', '4th'][i], 3.2, '#ffffff'); });
            s += M.svg(); r.A.forEach(function (v, i) { if (d.to[i] >= 0) pts.push([M.at(v, r.B[d.to[i]]), v, r.B[d.to[i]], i]); }); pts.forEach(function (p, i) { if (i) s += thread(pts[i - 1][0], p[0], done ? '#fff3b0' : '#ffb3e6'); });
            pts.forEach(function (p) {
              // the pair stands on a small plate, so the thread between the stars never runs through it
              var t = '(' + p[1] + ', ' + p[2] + ')', w = t.length * 1.9 + 1.8, right = p[0][0] > 70, tx = p[0][0] + (right ? -4 - w : 4), ty = p[0][1] - 2.4 + (p[0][1] < 70 && right ? 3 : 0);
              s += spark(p[0][0], p[0][1], done ? 3.6 : 3, '#ffe27a', p[3] === last && !done && !fx.calm ? 'class="k-pop" style="animation-delay:.4s"' : '') + D.rect(tx, ty - 3.7, w, 5.1, '#1b1650', 1.4, 'stroke="#ffe27a" stroke-width=".3"') + K.txt(tx + w / 2, ty + 0.1, t, 3.7, '#ffffff'); }); V.set(s);
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; var i = d.to.indexOf(-1); return i < 0 ? null : d.sel < 0 ? [AX(i) + 3, YA + 6] : [BX(d.sel) + 3, YB + 6]; },
          miss: function () { X.say('Crooked line! Some partners are mixed up.'); X.later(4600, function () { X.say(X.askFor()); }); }, win: function () { X.say('Look, a straight line of stars! They belong together.'); }
        };
      }
    },
    lens: {
      how: function (r) { return ['The thin orange beam is A. The dotted tower beside it is B.', 'Make them all grow until they are full. You can pull one up, too!']; },
      lesson: function (r) { return ['Look at two pairs: ' + r.A[1] + ' and ' + r.B[1] + ', ' + r.A[2] + ' and ' + r.B[2] + '.', r.k + ' × ' + r.A[1] + ' = ' + r.B[1] + ', and ' + r.k + ' × ' + r.A[2] + ' = ' + r.B[2] + '.', 'So × ' + r.k + ' fits every beam.']; },
      read: function (o, bad) { var k = o.b / o.a; if (!whole(o.a, 1, 9) || !whole(o.b, 2, 24) || !whole(k, 2, 6)) bad('needs `a` and `b`, where b is 2 to 6 times a'); return { a: o.a, b: o.b, k: k, add: o.b - o.a, A: [0, o.a, 2 * o.a, 3 * o.a], B: [0, o.b, 2 * o.b, 3 * o.b] }; },
      data: function () { return { m: 1, p: 0 }; }, say: 'Pull a tower up. All of them grow! Fill every B tower.', action: 'Shine it!', ask: 'Grow every A beam into its B tower. One rule for all!',
      win: function (r) { return 'B is always ' + r.k + ' times A. It works every time!'; }, why: function (r) { return '+ ' + r.add + ' fits one pair only. Find a rule that fits them all.'; },
      steps: function (r, slip) { return slip ? [{ tap: 'pMore', times: r.add }] : [{ tap: 'mMore', times: r.k - 1 }]; }, check: function (r, d) { return d.m === r.k && d.p === 0; }, trap: function (r, d) { return d.m === 1 && d.p === r.add; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, u = 54 / r.B[3], base = 92, look = false, CX = function (i) { return 22 + i * 21.5; };
        var go = function (k, dv, lo, hi) { return function () { var v = d[k] + dv; if (v < lo || v > hi) { sound('no'); return; } d[k] = v; d.moved = true; look = false; sound(k === 'm' ? 'ding' : 'pop'); if (r.A.every(function (a, i) { return a * d.m + d.p === r.B[i]; })) fx.boom(st, 'ring', 50, 60, { size: 2, colors: ['#ffe27a'] }); }; };
        X.key('mLess', '−', 8.4, 12.6, false, 'Fewer times', go('m', -1, 1, 6), 6, 110); X.key('mMore', '+', 40, 12.6, true, 'More times', go('m', 1, 1, 6), 6, 110); X.key('pLess', '−', 60, 12.6, false, 'Add less', go('p', -1, 0, 20), 6, 110); X.key('pMore', '+', 91.600, 12.6, true, 'Add more', go('p', 1, 0, 20), 6, 110);
        var h0 = 0, p0 = 0, knob = function (k, x, lo, hi, per) { K.touch(st, { x: x, y: 103, w: 17, h: 14, z: 12, relative: true, dir: 'h', on: function () { return X.started() && !X.won(); }, start: function (p) { h0 = d[k]; p0 = p; }, value: function () { return d[k]; }, want: function (px, py) { return clip(h0 + Math.round((px - p0[0] + p0[1] - py) / per), lo, hi); }, set: function (v) { d[k] = v; d.moved = true; look = false; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } }); }; knob('m', 15.700, 1, 6, 5); knob('p', 67.300, 0, 20, 2.4);
        // hands on the towers: pull any tower up. It grows by whole copies of its own A, and every other tower follows the same rule
        var pull = 3, topOf = function () { return base - Math.min(62, (r.A[pull] * d.m + d.p) * u); };
        K.touch(st, { x: 12, y: 34, w: 86, h: 58, z: 7, dir: 'v', on: function () { return X.started() && !X.won(); }, at: function () { return [CX(pull) + 1, Math.min(base - 3, topOf() + 3.6)]; }, start: function (p) { var i = Math.round((p[0] - 23) / 21.5); pull = clip(i, 1, 3); },
          value: function () { return d.m; }, want: function (px, py) { return clip(Math.round((base - d.p * u - py) / (r.A[pull] * u)), 1, 6); }, inc: 'mMore', dec: 'mLess' });
        var W = K.view(X, 0, 100, 100, 24, 10);
        return {
          draw: function () {
            var s = D.rect(1.5, 27, 97, 71, 'rgba(20,14,74,.6)', 3, 'stroke="#8f86e8" stroke-width=".5"') + D.line(5, base, 96, base, '#cfc9ff', 0.8), done = X.won();
            r.A.forEach(function (a, i) {
              var x = CX(i), bh = r.B[i] * u, got = a * d.m + d.p, y = base, j, over = got > r.B[i], hit = got === r.B[i];
              // the plain A beam stays beside the tower, so two times as tall can be seen
              s += (a ? D.rect(x - 11.5, base - a * u, 4.4, a * u, XC, 0.6) : D.line(x - 11.5, base, x - 7.1, base, XC, 1)) + D.text(x - 9.3, base - a * u - 1.6, a, 3.6, XC, 'middle', INK);
              for (j = 0; j < d.m; j++) if (a) { y -= a * u; if (y > 22) s += D.rect(x - 5.6, Math.max(27, y), 13.2, a * u - 0.4 - Math.max(0, 27 - y), j % 2 ? '#ffd48a' : XC, 0.8, 'opacity=".95"') + (a * u > 5 ? K.txt(x + 1, y + a * u / 2 + 1.300, a, 3.500, '#7a4300') : ''); }
              if (d.p) { y -= d.p * u; s += D.rect(x - 5.6, Math.max(27, y), 13.2, Math.max(1, d.p * u - 0.4 - Math.max(0, 27 - y)), '#7df0a8', 0.8) + (d.p * u > 5 && y > 27 ? K.txt(x + 1, y + d.p * u / 2 + 1.300, '+' + d.p, 3.500, '#0c5a34') : ''); }
              s += D.rect(x - 6.6, base - bh - (i ? 0 : 1), 15.2, bh + (i ? 0 : 1), hit ? 'rgba(255,243,176,.25)' : 'rgba(111,224,255,.12)', 1.2, 'stroke="' + (hit ? '#fff3b0' : over ? '#ff8fa3' : YC) + '" stroke-width="' + (hit ? 1.300 : 0.9) + '"' + (hit ? '' : ' stroke-dasharray="1.800 1.300"')) + D.text(x + 1, base - Math.max(bh, over ? got * u : 0) - 2.6, r.B[i], 4.4, YC, 'middle', INK); if (hit && got) s += spark(x + 8.6, base - bh, 2.2, '#ffe27a', done ? 'class="k-pop"' : ''); if (look && !hit) s += D.text(x + 1, base - Math.max(bh, over ? got * u : 0) - 7.4, over ? 'too tall' : 'too short', 3.2, '#ffffff', 'middle', '#a02750');
            });
            s += D.text(11, 33, 'A', 5, XC, 'middle', INK) + D.text(17, 33, 'to', 3.4, '#ffffff', 'middle', INK) + D.text(23, 33, 'B', 5, YC, 'middle', INK); V.set(s);
            W.set(D.rect(15.4, 104, 17.6, 12, '#fffaf0', 3, 'stroke="' + XC + '" stroke-width="1"') + K.txt(24.2, 111.800, '× ' + d.m, 6.400, '#b96700') + K.txt(24.2, 121, 'times', 3.4, '#ffffff') + D.rect(67, 104, 17.6, 12, '#fffaf0', 3, 'stroke="#43c97e" stroke-width="1"') + K.txt(75.8, 111.800, '+ ' + d.p, 6.400, '#0c6b3d') + K.txt(75.8, 121, 'add', 3.4, '#ffffff'));
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; return d.p ? [63, 117] : d.m < r.k ? [CX(pull) + 5, Math.min(base + 2, topOf() + 9)] : d.m > r.k ? [11, 117] : null; },
          miss: function () { look = true; var fit = r.A.filter(function (a, i) { return a * d.m + d.p === r.B[i]; }).length; X.say(fit ? 'That lens fits ' + (fit === 1 ? 'one beam' : fit + ' beams') + '. What about the others?' : 'No tower matches yet. Try another lens.'); X.later(5000, function () { look = false; X.say(X.askFor()); }); },
          win: function () { X.say('Every beam fits. One rule for all!'); r.B.forEach(function (b, i) { X.sk.after(120 * i + 80, function () { fx.boom(st, 'spark', CX(i) + 1, base - b * u, { n: 14, colors: ['#ffe27a', '#ffffff'] }); }); }); }
        };
      }
    }
  };
  function arcTo(a, b, y, c, n, tag) { var h = Math.min(11, 3 + Math.abs(b - a) * 0.28); return D.path('M' + a + ' ' + (y - 1) + 'Q' + (a + b) / 2 + ' ' + (y - 1 - h * 2) + ' ' + b + ' ' + (y - 1), 'none', 'stroke="' + c + '" stroke-width="1"') + (tag ? D.text((a + b) / 2, y - h - 1.4, '+' + n, 3.6, c, 'middle', INK) : ''); }
  // the scenes of the star stories. art(x, base, height now, time now, time max, full height, done)
  var STORY = {
    flower: { who: 'moon flower', x: 'weeks', y: 'cm tall', say: 'cm tall', sky: '#5a53c4', line: function (a, b) { return 'After ' + a + ' weeks the moon flower is ' + b + ' cm tall.'; },
      art: function (x, y, h, t, n, H, done) { var s = D.rect(53.500, y, 44.500, 3, '#5b3a6b', 0), i, k = Math.max(0.6, h); s += D.path('M' + x + ' ' + y + 'q' + (h > 8 ? 2 : 0.6) + ' ' + -k / 2 + ' 0 ' + -k, 'none', 'stroke="#6ee08f" stroke-width="1.600"'); for (i = 1; i * 8 < h; i++) s += D.path('M' + x + ' ' + (y - i * 8) + 'q' + (i % 2 ? 6 : -6) + ' -4 ' + (i % 2 ? 8 : -8) + ' 1 ' + (i % 2 ? -4 : 4) + ' 3 ' + (i % 2 ? -8 : 8) + ' -1z', '#54c97c'); if (h > 0) { s += P.glow(x, y - h, 9, '#fff3b0', 0.6); for (i = 0; i < 7; i++) s += D.oval(x, y - h - 2.7, 1.500, 3, i % 2 ? '#ffd0f0' : '#ffffff', 'transform="rotate(' + i * 360 / 7 + ' ' + x + ' ' + (y - h) + ')"'); s += P.at(x, y - h, 1, D.circ(0, 0, 1.900, '#ffd23f')); } return s; } },
    tank: { who: 'star juice tank', x: 'minutes', y: 'liters', say: 'liters', sky: '#4a5fc4', line: function (a, b) { return 'After ' + a + ' minutes there are ' + b + ' liters in the tank.'; },
      art: function (x, y, h, t, n, H) { var g = P.grad(['#ff9fe0', '#c26bff']); return g.def + D.rect(x - 11, y - H - 1, 22, H + 1, 'rgba(255,255,255,.16)', 2.4, 'stroke="#ffffff" stroke-width=".8"') + D.rect(x - 10.4, y - h, 20.8, h, g.url, 1.6) + (h > 3 ? D.oval(x, y - h, 10.4, 1, '#ffd6f4') + D.circ(x - 5, y - h * 0.4, 0.9, '#ffffff', 'opacity=".6" class="k-bob"') + D.circ(x + 4, y - h * 0.6, 0.6, '#ffffff', 'opacity=".6" class="k-bob"') : '') + D.rect(x - 3, 28.4, 6, 3.4, '#cfc9ff', 0.8) + (t > 0 ? D.line(x, 32, x, y - h, '#ffb8ec', 1.4) : ''); } },
    balloon: { who: 'night balloon', x: 'minutes', y: 'meters up', say: 'meters up', sky: '#3f4bb0', line: function (a, b) { return 'After ' + a + ' minutes the balloon is ' + b + ' meters up.'; },
      art: function (x, y, h) { return P.house(x + 14, y + 1, 0.8, '#ffe3b8', '#e4572e', true) + D.rect(53.500, y, 44.500, 3, '#2f2a72', 0) + '<g class="k-bob">' + P.at(x - 1, y - h, 0.58, '<path d="M-2.400 -5L-5 -9M2.400 -5L5 -9" stroke="#ffffff" stroke-width=".5"/>' + D.rect(-2.8, -5, 5.6, 4.6, '#b5703c', 1) + '<path d="M0 -7.500Q-9 -11 -8.500 -17a8.500 8.500 0 0 1 17 0Q9 -11 0 -7.500z" fill="#ff7a90"/><path d="M0 -7.500Q-4 -12 -3.500 -18.500 -3 -25 0 -25.500 3 -25 3.500 -18.500 4 -12 0 -7.500z" fill="#ffe27a"/>') + '</g>'; } },
    trail: { who: 'fox on the trail', x: 'hours', y: 'miles', say: 'miles', sky: '#3c7a8f', line: function (a, b) { return 'After ' + a + ' hours the fox has walked ' + b + ' miles.'; },
      art: function (x, y, h, t, n, H) { return D.rect(53.500, y, 44.500, 3, '#2f6b52', 0) + P.pine(66, y - 12, 0.7) + P.pine(86, y - 24, 0.7) + P.pine(66, y - 34, 0.6) + D.path('M' + x + ' ' + y + 'V' + (y - H), 'none', 'stroke="#f3d9a0" stroke-width="7" opacity=".9"') + D.path('M' + x + ' ' + y + 'V' + (y - H), 'none', 'stroke="#ffffff" stroke-width=".6" stroke-dasharray="1.600 1.600"') + (h > 0 ? D.path('M' + x + ' ' + y + 'V' + (y - h), 'none', 'stroke="#ff9e5e" stroke-width="2"') : '') + P.tent(x + 13, y - 1, 0.6, '#ff7a90') + D.pic('🦊', x, y - h - 0.5, 9); } }
  };
  var CAMP = ['🦊', '🐻', '🐰', '🦉', '🐼'];

  S.shell.add('constellation', function (spec) {
    var of = function (G) { return KIND[G.r.kind]; }, val = function (v, r) { return typeof v === 'function' ? v(r) : v; };
    return K.build('constellation', spec, {
      picks: ['⭐', '🌙', '🚀', '🪐', '☄️', '🛸'], pickKey: 'pals', pickLabel: 'Take this to the hill', lines: ['Pick a lucky charm!', 'Catch the star! Tap it 3 times.'], intro: 'Pick a lucky charm. Catch a falling star!',
      host: '🌝', hostLabel: 'Luna, the sleepy moon', emoji: '⭐', done: 'The whole hill is cheering!', last: 'Last star. You can do it!', askSize: 4.5, cheerAt: [50, 30],
      read: function (o, name) { if (!KIND[o.kind]) fail('constellation', name + ' needs a `kind`: ' + Object.keys(KIND).join(', ')); var r = KIND[o.kind].read(o, function (t) { fail('constellation', name + ' ' + t); }); r.kind = o.kind; return r; },
      data: function (G) { return of(G).data(G.r); }, say: function (G) { return of(G).say; }, ask: function (G) { return val(of(G).ask, G.r); }, action: function (G) { return of(G).action; }, win: function (G) { return val(of(G).win, G.r); }, why: function (G) { return val(of(G).why, G.r); },
      steps: function (G, slip) { return of(G).steps(G.r, slip); }, lesson: function (G) { return KIND[G.r.kind].lesson(G.r); }, how: function (G) { return KIND[G.r.kind].how(G.r); }, check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { var k = KIND[r.kind]; return k.ready ? k.ready(r, d) : d.moved; },
      scene: function (X) {
        var st = X.stage, B = K.view(X, 0, 98, 100, 26, 2, true), V = K.view(X, 0, 26, 100, 74, 3, true), taps = 0, was = '', me = KIND[X.r.kind].scene(X, V), AT = [[50, 60], [30, 48], [70, 52], [50, 58]];
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 86, h: 52, x: 50, y: 57, label: 'A star that will not hold still', hand: [56, 68], onTap: function (n) { taps = n; sound(n === 3 ? 'toot' : 'pop'); fx.boom(st, 'star', AT[n - 1][0], AT[n - 1][1], { n: 10 + n * 8 }); } }); fx.weather(st, 'stars', { rate: 0.6, z: 2 });
        if (X.r.kind !== 'lens') K.hot(X, 'camp', 35, 119, 62, 9.6, 'Friends on the hill', function () { sound('ding'); fx.fly(st, '', [104, 24], [4, 60], { html: SHOOT, size: 12, high: 4, ms: 1100 }); X.say('A shooting star! Make a wish.'); });
        // the sky is a harp once the round is won, Luna talks in her sleep, and the friends on the hill jump
        var notes = 0, doze = X.memo.doze || 0; st.el.addEventListener('click', function (e) {
          if (X.demo || X.step() < 2) return; var b = st.el.getBoundingClientRect(), u = b.width / 100, x = (e.clientX - b.left) / u, y = (e.clientY - b.top) / u;
          if (x < 19 && y > 6 && y < 25) { X.memo.doze = doze += 1; X.host.pop(); sound('ding'); fx.boom(st, 'star', 12, 15, { n: 9, size: 0.7, colors: ['#ffe9a6', '#ffffff', '#b9a4ff'] }); X.say(['Zzz... oh! Is it morning yet?', 'Luna is full tonight. Of light, not cheese.', 'Shh. The stars are counting you.', 'Luna forgot her pajamas. Again.'][(doze - 1) % 4]); X.later(2200, function () { X.say(X.askFor()); }); return; }
          if (!X.won()) return; if (y > 112) { sound('toot'); fx.boom(st, 'confetti', x, 116, { n: 16, size: 0.7 }); return; } if (y < 27) return;
          notes += 1; sound('pop'); fx.boom(st, 'star', x, y, { n: 8, size: 0.8, colors: ['#ffe27a', '#ffffff', '#8fe6ff', '#ffb3e6'] }); fx.boom(st, 'ring', x, y, { size: 0.6, colors: ['#ffe9a6'] });
          if (notes % 6 === 0) { fx.fly(st, '', [104, 24 + notes % 5 * 8], [-6, 60 + notes % 3 * 12], { html: SHOOT, size: 13, high: 6, ms: 1100 }); if (notes === 6) X.say('You are playing the sky like a harp!'); }
        });
        // friends climb the hill to watch: one more each round
        var hill = function () { var k = [X.started(), X.won(), X.index, X.memo.kind].join(), s = '', i; if (k === was || !X.started()) return; was = k; for (i = 0; i <= X.index; i++) s += D.pic(CAMP[i], 10 + i * 12.5, 119.500, 8, X.won() ? 'class="k-shake" style="animation-iteration-count:6"' : ''); B.set(X.r.kind === 'lens' ? '' : s + D.pic(X.pick(), 74, 119.500, 6.5)); };
        return {
          draw: function () { hill(); if (X.started()) me.draw(); else { var a = AT[taps] || AT[0]; V.set(P.glow(a[0], a[1], 26, '#ffe27a', 0.6) + spark(a[0], a[1], 13, '#ffe27a', X.step() ? 'class="k-shake" style="animation-iteration-count:infinite;animation-duration:1.200s"' : 'class="k-bob"') + P.face(a[0], a[1] + 0.6, 1.300, taps ? 'wow' : 'happy') + (X.step() > 0 ? D.pic(X.pick(), 84, 88, 11, 'class="k-bob"') : '')); } },
          point: function () { return me.point(); }, miss: function () { me.miss(); },
          win: function () { ['left', 'right', 'down', 'up', 'stick', 'undo', 'one', 'five', 'land', 'mLess', 'mMore', 'pLess', 'pMore'].forEach(function (id) { if (st.sprites[id]) st.sprites[id].hide(); }); me.win(); fx.punch(st, 50, 60, 1.05); fx.fly(st, '', [104, 20], [-6, 70], { html: SHOOT, size: 14, high: 6, ms: 1300 }); if (X.index === X.total - 1) fx.finale(X, ['#ffe27a', '#ffb3e6', '#8fe6ff', '#ffffff']); }
        };
      }
    });
  });
})();
