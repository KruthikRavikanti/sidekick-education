/* Sidekick game shell: snowroll. Snowball Roll. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   A snowy hill in warm light. Snowballs are as tall as their number, so three balls make the same snowman in any order.
     kind: 'hat', nums: [4, 6, 3], trap: 10         slide the hat up a measuring pole to where three stacked balls will end. trap: two of them
     kind: 'pair', nums: [7, 5, 3]                  roll one ball into another. The pair that makes 10 turns gold; do that one first.  trap: left to right
     kind: 'same', nums: [2, 6, 4], keep: 2, trap: 8     2 + 6 + 4 = 2 + _. Roll one new ball so both snowmen are equally tall
     kind: 'sled', nums: [18, 35, 12]               load two-digit balls on a sled. A first pair that ends in 0 rides smoothly.   trap: written order
     kind: 'shift', a: 38, b: 25, trap: [40, 25]    move snow from one pile to the other until one is a round number. trap: brings new snow
                                                    fresh: false  no new snow key, only the scarf (a first round; trap is then a stop too soon, [35, 28])
     kind: 'match', left: [19, 6], first: 20, trap: 6    19 + 6 = 20 + _ on a see-saw
   Round keys: the ones above; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, sky ('gold' | 'blue' | 'rose' | 'aurora' | 'dusk'), hats (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, sound = K.sound, SKY = 'gold';
  var fail = function (t) { K.fail('snowroll', t); };
  var SKIES = { gold: ['#7fb2e0', '#ffd9b8', '#ffedcf', '#c9d8f2'], blue: ['#7cc0ec', '#c9e8f6', '#fff6e2', '#cfe2f5'], rose: ['#7c86cc', '#f0a6b4', '#ffdcb8', '#cfd0ee'], aurora: ['#0e1f47', '#26507f', '#79b9b2', '#8fa9d6'], dusk: ['#3e4a8f', '#a679ae', '#ffbf9c', '#aeb7e2'] };

  K.look('snowroll', { world: 'sky|none|0||bell|2', host: '🐧', fx: 'whoosh', art: function (p) {
    var c = SKIES[SKY] || SKIES.gold, dark = SKY === 'aurora' || SKY === 'dusk', g = P.grad(c.slice(0, 3)), sn = P.grad(['#f4f8ff', c[3], P.mix(c[3], '#8ea9dc', 0.45)]), hl = P.grad(['#ffffff', P.mix(c[3], '#ffffff', 0.35), c[3]]), T = p.T, y = p.top, s = g.def + sn.def + hl.def, i;
    s += '<rect width="100" height="' + T + '" fill="' + g.url + '"/>'; if (dark) for (i = 0; i < 44; i++) s += D.circ(p.rnd() * 100, p.rnd() * (y + 14), 0.14 + p.rnd() * 0.36, '#fff', 'opacity="' + (0.4 + p.rnd() * 0.6) + '"');
    if (SKY === 'aurora') s += D.path('M-4 34Q22 6 48 24T104 10L104 30Q74 28 48 44T-4 56Z', '#7dffc8', 'opacity=".25"') + D.path('M-4 24Q26 2 54 16T104 2L104 14Q76 16 54 30T-4 40Z', '#c7b6ff', 'opacity=".22"');
    s += dark ? P.moon(24, 14, 4.6) : P.glow(24, 16, 34, '#fff3c4', 0.95) + D.circ(24, 16, 5, '#fffbe8'); s += P.cloud(66, 12, 1, '#ffffff', 'opacity="' + (dark ? 0.25 : 0.8) + '"') + P.cloud(90, 24, 0.7, '#ffffff', 'opacity="' + (dark ? 0.2 : 0.6) + '"') + P.cloud(12, y + 28, 0.8, '#ffffff', 'opacity="' + (dark ? 0.16 : 0.5) + '"');
    var h = y + 25, tree = function (q) { return P.pine(q[0], q[1], q[2], dark ? '#2b5a6b' : '#4b8f86') + D.path('M' + (q[0] - 2.4 * q[2]) + ' ' + (q[1] - 11 * q[2]) + 'q' + 2.4 * q[2] + ' -' + 7 * q[2] + ' ' + 4.8 * q[2] + ' 0q-' + 2.4 * q[2] + ' 1.6 -' + 4.8 * q[2] + ' 0zM' + (q[0] - 4.4 * q[2]) + ' ' + (q[1] - 5.6 * q[2]) + 'q' + 4.4 * q[2] + ' -3 ' + 8.8 * q[2] + ' 0q-' + 4.4 * q[2] + ' 1.8 -' + 8.8 * q[2] + ' 0z', '#ffffff', 'opacity=".88"'); };
    s += P.mountain(22, h + 24, 74, 55, P.mix('#7f93c9', c[1], 0.3)) + P.mountain(74, h + 24, 70, 36, P.mix('#8fa1d2', c[1], 0.36)) + P.mountain(48, h + 24, 46, 26, P.mix('#9aaad6', c[1], 0.42));
    s += D.path('M0 ' + (h + 20) + 'Q18 ' + (h + 12) + ' 40 ' + (h + 18) + 'T82 ' + (h + 14.4) + 'T100 ' + (h + 15) + 'V' + (h + 50) + 'H0Z', hl.url);
    // the cabin with smoke and warm windows
    s += P.glow(49, h + 13, 14, '#ffcf80', 0.75) + P.house(49, h + 18.6, 0.82, '#b77a4a', '#7c4a33', true) + D.path('M42.7 ' + (h + 11.7) + 'l6.3 -6 6.3 6q-1.6 .6 -3 -.6t-3.3 -1 -3.3 1 -3 .6z', '#ffffff') + '<g opacity=".7">' + [0, 1, 2, 3].map(function (k) { return D.circ(52 + k * 1.7, h + 4 - k * 3.4, 1 + k * 0.7, '#ffffff', 'opacity="' + (0.8 - k * 0.17) + '"'); }).join('') + '</g>';
    [[4, h + 21, 0.95], [11, h + 19, 0.7], [59, h + 19, 0.62], [38, h + 19.6, 0.56], [96, h + 19, 0.9]].forEach(function (q) { s += tree(q); });
    s += D.path('M0 ' + (h + 25) + 'Q30 ' + (h + 17) + ' 58 ' + (h + 25) + 'T100 ' + (h + 21) + 'V' + T + 'H0Z', sn.url) + D.path('M0 ' + (h + 46) + 'Q34 ' + (h + 38) + ' 66 ' + (h + 46) + 'T100 ' + (h + 42) + 'V' + T + 'H0Z', '#ffffff', 'opacity=".28"') + D.path('M0 ' + (h + 72) + 'Q30 ' + (h + 66) + ' 62 ' + (h + 72) + 'T100 ' + (h + 69) + 'V' + T + 'H0Z', '#ffffff', 'opacity=".34"');
    s += P.glow(40, h + 30, 40, dark ? '#bfe3ff' : '#ffe0a8', 0.55); for (i = 0; i < 9; i++) s += D.oval(8 + i * 5.2, h + 30 + Math.sin(i * 0.9) * 1.6 + (i % 2) * 1.6, 1, 0.5, 'rgba(110,140,195,.35)');
    for (i = 0; i < 26; i++) s += D.circ(p.rnd() * 100, h + 28 + p.rnd() * (T - h - 30), 0.2 + p.rnd() * 0.35, '#ffffff', 'opacity=".95"');
    return s;
  } });

  // ------------------------------------------------------------------ snow, hats and signs
  var INK = '#2b4678', int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, sum = function (l) { return l.reduce(function (a, b) { return a + b; }, 0); }, wrap = function (g, more) { return more ? '<g ' + more + '>' + g + '</g>' : g; };
  // ring: a rim of ten places with n of them filled, so 7 and 3 are seen to close the circle
  var rim = function (x, y, r, n, c) { var i, s = ''; for (i = 0; i < 10; i++) { var a = (i * 36 - 84) * Math.PI / 180, b = a + 28 * Math.PI / 180; s += '<path d="M' + (x + Math.cos(a) * r).toFixed(2) + ' ' + (y + Math.sin(a) * r).toFixed(2) + 'A' + r + ' ' + r + ' 0 0 1 ' + (x + Math.cos(b) * r).toFixed(2) + ' ' + (y + Math.sin(b) * r).toFixed(2) + '" fill="none" stroke="' + (i < n ? c || '#ff8f5a' : '#d3dff2') + '" stroke-width="' + (r * 0.17).toFixed(2) + '" stroke-linecap="round"/>'; } return s; };
  // one snowball centered at (x, y). o: t (label), ring, gold, lump, face, size
  var ball = function (x, y, r, o) {
    o = o || {}; var g = P.grad(o.gold ? ['#fffef6', '#fff0c4', '#f0c67c'] : o.warm ? ['#ffffff', '#ffeedd', '#f0b98c'] : ['#ffffff', '#eaf2ff', '#a9c1e8'], 'ball'), s = g.def, i, e = o.gold ? '#d9a13c' : o.warm ? '#d9975f' : '#7f9ccf';
    if (o.lump) { for (i = 0; i < 9; i++) { var a = i * 0.7; s += D.circ(x + Math.cos(a) * r * 0.86, y + Math.sin(a) * r * 0.86, r * (0.24 + (i * 7 % 4) * 0.05), '#dbe7fa', 'stroke="' + e + '" stroke-width=".5"'); } }
    s += D.circ(x, y, r, g.url, 'stroke="' + e + '" stroke-width=".6"'); if (o.ring != null) s += rim(x, y, r * 0.82, Math.min(10, o.ring), o.gold ? '#f2a63a' : null);
    if (o.ring > 10) for (i = 0; i < o.ring - 10; i++) s += D.circ(x + Math.cos(i * 0.42 - 1.4) * r * 1.12, y + Math.sin(i * 0.42 - 1.4) * r * 1.12, r * 0.1, '#ff8f5a');
    if (o.gold && !fx.calm) s += '<g class="k-glow">' + D.path('M' + (x - r * 0.7) + ' ' + (y - r * 0.95) + 'l.6 1.4 1.4 .6 -1.4 .6 -.6 1.4 -.6 -1.4 -1.4 -.6 1.4 -.6zM' + (x + r * 0.9) + ' ' + (y - r * 0.6) + 'l.5 1.1 1.1 .5 -1.1 .5 -.5 1.1 -.5 -1.1 -1.1 -.5 1.1 -.5z', '#ffffff') + '</g>';
    if (o.face) s += D.circ(x - r * 0.3, y - r * 0.18, r * 0.1, '#2b2a3a') + D.circ(x + r * 0.3, y - r * 0.18, r * 0.1, '#2b2a3a') + D.path('M' + x + ' ' + (y - r * 0.04) + 'l' + r * 0.62 + ' ' + r * 0.16 + ' -' + r * 0.62 + ' ' + r * 0.14 + 'z', '#ff8c42') + D.path('M' + (x - r * 0.34) + ' ' + (y + r * 0.34) + 'q' + r * 0.34 + ' ' + r * 0.3 + ' ' + r * 0.68 + ' 0', 'none', 'stroke="#2b2a3a" stroke-width="' + (r * 0.09).toFixed(2) + '"');
    if (o.t != null) s += D.text(x, y + (o.size || r * 0.95) * 0.36, o.t, o.size || r * 0.95, o.gold ? '#8a5310' : INK, 'middle', '#ffffff');
    return wrap(s, o.more);
  };
  var shade = function (x, y, r) { return D.oval(x, y + 0.4, r * 0.95, Math.max(0.6, r * 0.14), 'rgba(60,85,140,.28)'); };
  var pop = function (r, o) { r = Math.max(4.9, r); return '<svg viewBox="' + [-r - 1, -r - 1, 2 * r + 2, 2 * r + 2].join(' ') + '" style="width:100%;height:100%;overflow:visible">' + ball(0, 0, o.r || r - 0.4, o) + '</svg>'; };
  var tag = function (x, y, t, w, size, hot) { return D.rect(x - w / 2, y - 3.6, w, 7.2, '#fffdf5', 2.6, 'stroke="' + (hot ? '#f2a63a' : '#7f9ccf') + '" stroke-width=".6"') + K.txt(x, y + (size || 5) * 0.35, t, size || 5, INK); };
  // the family on the hill: a small snowman for every round that is done
  var family = function (X) { var m = X.memo.men || [], cs = ['#ef6f6c', '#f2a63a', '#5aa786', '#5d8fd6', '#a678c9'], s = '', i; for (i = 0; i < m.length; i++) { var x = 91 - i * 7.6, y = 42 + (i % 2) * 0.9; s += '<g class="k-bob" style="animation-delay:-' + i * 0.6 + 's">' + shade(x, y, 3.4) + ball(x, y - 2.9, 3.1) + ball(x, y - 7.4, 2.2, { face: true }) + D.path('M' + (x - 2.2) + ' ' + (y - 5.6) + 'q2.2 1.3 4.4 0', 'none', 'stroke="' + cs[i % 5] + '" stroke-width="1.1"') + D.pic(m[i], x, y - 11, 4.6) + '</g>'; } return s; };
  var soon = function (X, ms, fn) { X.later(ms || 4600, function () { if (fn) fn(); X.say(X.askFor()); }); };
  var ruler = function (x, base, u) { var g = P.grad(['#c98952', '#8e5a30'], 'flat'), s = g.def + D.rect(x - 2.2, base - 20 * u - 3, 4.4, 20 * u + 4, g.url, 1), i; for (i = 0; i <= 20; i++) { var y = base - i * u; s += D.line(x + 2.2 - (i % 5 ? 1.6 : 4), y, x + 2.2, y, '#fff6e4', i % 5 ? 0.35 : 0.7); if (i % 5 === 0) s += D.text(x - 5, y + 1.5, i, 4.2, INK, 'middle', '#ffffff'); } return s; };

  // a touch area that is live the moment the warm-up ends (the shared timer would take up to 140 ms and could swallow a tap)
  var touch = function (X, o) { var el = K.touch(X.stage, o); if (el) (X.areas = X.areas || []).push(el); return el; }, wake = function (X) { return function () { (X.areas || []).forEach(function (el) { el.style.pointerEvents = 'auto'; }); }; };
  var MODES = {
    // ---------------------------------------------------------------- how tall will three balls be?
    hat: {
      how: function (G) { var r = G.r; return ['Stack the three balls by the pole.', { at: 3, say: 'Now slide the hat up to the top.' }]; },
      lesson: function (G) { var r = G.r; var n = r.nums, t = n[0] + n[1]; return ['Three snowballs, so three numbers: ' + n.join(', ') + '.', { at: 3 + t, say: n[0] + ' + ' + n[1] + ' = ' + t + '. That is only two of them!' }, { at: 3 + r.ans, say: 'Add the last one: ' + t + ' + ' + n[2] + ' = ' + r.ans + '.' }]; },
      read: function (o, nm) { var n = o.nums; if (!Array.isArray(n) || n.length !== 3 || !n.every(function (v) { return int(v, 1, 9); }) || sum(n) > 20 || !int(o.trap, 1, 20) || o.trap === sum(n)) fail(nm + ' needs three `nums` (1 to 9, 20 at most together) and a `trap`'); return { nums: n, ans: sum(n), trap: o.trap, who: o.who || ['🦊', '🐻', '🐰'] }; },
      data: function () { return { n: 0, on: [] }; },
      say: function (G) { return G.solo ? '' : 'Stack the snowballs. Then slide the hat up to the top!'; },
      ask: function (G) { var n = G.r.nums; return 'Three friends rolled ' + n[0] + ', ' + n[1] + ' and ' + n[2] + '. How high is the hat?'; },
      action: function () { return 'Build it!'; },
      win: function (G) { return G.r.nums.join(' + ') + ' = ' + G.r.ans + '. All three balls count!'; },
      why: function (G) { var n = G.r.nums; return n[0] + ' + ' + n[1] + ' = ' + G.r.trap + ' is only two balls. Add the ' + n[2] + ' too!'; },
      steps: function (G, slip) { var up = { tap: 'up', times: slip ? G.r.trap : G.r.ans }; return G.solo ? [up] : (slip ? [0, 1] : [0, 1, 2]).map(function (i) { return { drag: 'b' + i, to: 'stack' }; }).concat(up); },   // on its own the balls are too heavy to lift
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, base = 96, u = 2.86, sx = 33, demo = false, sp = [], home = [], heavy = X.solo;
        var w = r.nums.map(function (v) { return v * u; }), one = sum(w) + 6 <= 46, x = one ? 76.5 - (sum(w) + 4) / 2 : 0; r.nums.forEach(function (v, i) { if (one) { home[i] = [x + w[i] / 2, base - w[i] / 2]; x += w[i] + 2; } else home[i] = i < 2 ? [i ? 97 - w[1] / 2 : 95 - w[1] - w[0] / 2, base - w[i] / 2] : [75, base - Math.max(w[0], w[1]) - 1.6 - w[2] / 2]; });
        var move = function (dv) { return function () { var v = d.n + dv; if (v < 0 || v > 20) { sound('no'); return; } d.n = v; d.moved = v > 0; demo = false; sound('tick'); }; };
        X.key('down', '▼', 13, 18, false, 'Hat down one', move(-1), 6, 108); X.key('up', '▲', 34, 18, true, 'Hat up one', move(1), 6, 108);
        touch(X, { x: 1, y: 30, w: 23, h: 70, z: 13, dir: 'v', on: function () { return X.started() && !X.won(); }, value: function () { return d.n; }, inc: 'up', dec: 'down', want: function (px, py) { return Math.max(0, Math.min(20, Math.round((base - py) / u))); }, at: function () { return [15.4, base - d.n * u]; } });
        var zone = st.zone({ id: 'stack', x: 23, y: 34, w: 21, h: 63, look: 'ghost', layout: 'free', label: 'The snowman', showLabel: false, onDrop: function () { sync(); sound('pop'); fx.boom(st, 'dust', sx, base, { n: 10, colors: ['#ffffff', '#dbe7fa'] }); X.say(X.askFor()); X.draw(); } }), sync = function () { d.on = zone.sprites.map(function (q) { return +q.id.slice(1); }); };
        r.nums.forEach(function (v, i) { var s = Math.max(10, w[i] + 1), o = { id: 'b' + i, html: pop(s / 2, { t: v, r: w[i] / 2, size: Math.max(5, Math.min(9, w[i] * 0.5)) }), w: s, h: s, x: home[i][0], y: home[i][1], z: 12, label: 'A snowball ' + v + ' tall' }; if (heavy) o.tap = X.act(function (q) { q.shake(); sound('tick'); X.say('Too big to lift! Add the numbers.'); }); else o.drag = true; sp[i] = X.g(st.sprite(o)); });
        st.on('change', function () { var was = d.on.join(); sync(); if (was !== d.on.join()) X.draw(); });
        return {
          draw: function () {
            var s = ruler(9, base, u), i, all = demo || X.won(), order = d.on.concat(all ? [0, 1, 2].filter(function (i) { return d.on.indexOf(i) < 0; }) : []), y = base, hy = base - d.n * u, top; s += D.oval(sx, base + 0.6, 13, 1.7, 'rgba(60,85,140,.28)');
            for (i = 0; i < 3; i++) if (order.indexOf(i) < 0) { s += shade(home[i][0], home[i][1] + w[i] / 2, w[i] / 2) + D.pic(r.who[i], home[i][0], one || i === 2 ? home[i][1] - w[i] / 2 - 3.6 : base + 5.4, 8.6, 'class="k-bob" style="animation-delay:-' + i * 0.7 + 's"'); if (!heavy) sp[i].moveTo(home[i][0], home[i][1]); }
            order.forEach(function (i) { y -= w[i] / 2; sp[i].moveTo(sx, y); y -= w[i] / 2; }); top = y; if (all) top = base - sum(w);
            s += D.line(11, hy, 50.4, hy, '#ef6f6c', 0.7, 'stroke-dasharray="1.8 1.4"') + tag(50.4, hy, d.n, 11, 5.4, true); if (all && !X.won()) s += D.line(sx, top, 60, top, '#5aa786', 0.6, 'stroke-dasharray="1 1"') + tag(63, Math.abs(top - hy) < 7.4 && top !== hy ? (top < hy ? hy - 7.6 : hy + 7.6) : top, r.ans, 11, 5.4); return s; },
          over: function () { var hy = base - d.n * u, s = D.pic(X.pick(), sx, hy - 3.6, 10.6, X.won() ? 'class="k-pop"' : ''); if (X.won()) { var i = d.on.concat([0, 1, 2].filter(function (i) { return d.on.indexOf(i) < 0; }))[2], h = w[i], y = base - r.ans * u + h / 2; s += D.circ(sx, y, h / 2 - 0.5, '#f4f8ff') + ball(sx, y, h / 2, { face: true }); } return s; },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; if (X.teach >= 2) for (var i = 0; i < 3; i++) if (d.on.indexOf(i) < 0 && !d.moved) return [home[i][0] + 2, home[i][1] + 4]; return d.n < r.ans ? [37, 114] : d.n > r.ans ? [16, 114] : null; },
          miss: function () { demo = true; fx.boom(st, 'dust', sx, base, { n: 16, colors: ['#ffffff', '#dbe7fa'] }); X.say(d.n < r.ans ? 'Haha! The hat is on his tummy. Count all three!' : 'The hat floats in the air! Bring it down.'); soon(X, 5000, function () { demo = false; }); },
          win: function () { fx.boom(st, 'dust', sx, base, { n: 20, size: 1.3, colors: ['#ffffff', '#dbe7fa'] }); X.sk.after(300, function () { fx.boom(st, 'star', sx, base - r.ans * u, { n: 16 }); }); X.say('It fits! ' + r.nums.join(' + ') + ' = ' + r.ans + '.'); }
        };
      }
    },
    // ---------------------------------------------------------------- the pair that makes ten rolls first
    pair: {
      how: function (G) { var r = G.r; return ['Drag one snowball into another to join them.', { at: 1, say: 'A gold ball is a perfect 10!' }]; },
      lesson: function (G) { var r = G.r; var n = r.nums, a = n[r.p[0]], b = n[r.p[1]], c = n[r.k]; return ['You may start anywhere. ' + a + ' and ' + b + ' make 10!', { at: 1, say: 'A gold 10. Now roll in the ' + c + '.' }, { at: 2, say: '10 + ' + c + ' = ' + r.ans + '. Tens are easy to add to.' }]; },
      read: function (o, nm) { var n = o.nums, i, j, p = null; if (!Array.isArray(n) || n.length !== 3 || !n.every(function (v) { return int(v, 1, 9); })) fail(nm + ' needs three `nums` from 1 to 9'); for (i = 0; i < 3; i++) for (j = i + 1; j < 3; j++) if (n[i] + n[j] === 10) p = p || [i, j]; if (!p || n[0] + n[1] === 10) fail(nm + ': one pair must make 10, and it must not be the first two'); return { nums: n, p: p, k: 3 - p[0] - p[1], ans: sum(n) }; },
      data: function (G) { return { v: G.r.nums.slice(), live: [1, 1, 1], first: 0, left: 3 }; },
      say: function () { return 'Drag one snowball into another. Two that make 10 turn gold!'; },
      ask: function (G) { return G.r.nums.join(' + ') + '. Roll a golden 10 first!'; },
      action: function () { return 'Roll it home!'; },
      win: function (G) { var r = G.r; return r.nums[r.p[0]] + ' + ' + r.nums[r.p[1]] + ' = 10. Then 10 + ' + r.nums[r.k] + ' = ' + r.ans + '.'; },
      why: function (G) { var n = G.r.nums; return n[0] + ' and ' + n[1] + ' make ' + (n[0] + n[1]) + '. You may start anywhere. Find a 10!'; },
      steps: function (G, slip) { var p = slip ? [0, 1] : G.r.p, k = 3 - p[0] - p[1]; return [{ drag: 'b' + p[0], to: 'z' + p[1] }, { drag: 'b' + k, to: 'z' + p[1] }]; },
      check: function (r, d) { return d.left === 1 && d.first === 10; }, trap: function (r, d) { return d.left === 1 && d.first === r.nums[0] + r.nums[1]; }, ready: function (r, d) { return d.left === 1; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, at = [[21, 63], [50, 86], [79, 63]], sp = [], hist = [], wob = false, home = false, rad = function (v) { return 5.6 + Math.sqrt(v) * 2.15; }, face = function (i) { var v = d.v[i], one = v === r.nums[i], ringy = X.teach >= 1 || X.help || !one; return { t: d.left === 1 && X.teach < 1 && !X.help && !X.won() ? '?' : v, ring: ringy ? v : null, gold: v === 10 || (d.left === 1 && d.first === 10), lump: !one && v !== 10 && d.first !== 10, size: rad(v) * 0.86, more: wob && !one ? 'class="k-shake"' : '' }; };
        var dress = function (i) { var R = rad(d.v[i]); sp[i].set({ html: pop(R, face(i)), w: 2 * R + 2, h: 2 * R + 2 }); };
        at.forEach(function (p, i) { st.zone({ id: 'z' + i, x: p[0] - 12.5, y: p[1] - 12.5, w: 25, h: 25, look: 'ghost', layout: 'free', label: 'Snowball spot ' + (i + 1), showLabel: false, accepts: function (q) { return d.live[i] && q.id !== 'b' + i; }, onDrop: function (q) { var j = +q.id.slice(1); q.home(); join(j, i); X.draw(); } }); });
        r.nums.forEach(function (v, i) { var R = rad(v); sp[i] = X.g(st.sprite({ id: 'b' + i, html: pop(R, { t: v, ring: X.teach >= 1 ? v : null, size: R * 0.86 }), w: 2 * R + 2, h: 2 * R + 2, x: at[i][0], y: at[i][1], z: 12, drag: true, kind: 'ball', label: 'Snowball ' + v })); });
        var join = function (j, i) { if (!d.live[j] || !d.live[i] || X.won()) return; hist.push([j, i, d.v[j], d.v[i], d.first]); var v = d.v[j] + d.v[i]; d.v[i] = v; d.live[j] = 0; d.left -= 1; if (!d.first) d.first = v; d.moved = true; wob = false; sp[j].hide(); sp[j].lock(); X.wave += 1; fx.boom(st, 'dust', at[i][0], at[i][1] + 6, { n: 14, size: 1.2, colors: ['#ffffff', '#dbe7fa'] }); if (v === 10) { sound('ding'); fx.boom(st, 'ring', at[i][0], at[i][1], { colors: ['#ffd45c'], size: 1.3 }); fx.boom(st, 'star', at[i][0], at[i][1], { n: 18 }); fx.note(st, at[i][0], at[i][1] - 14, '10!', '#ffe08a'); X.say(d.left > 1 ? 'A perfect 10! Now roll in the last one.' : X.askFor()); } else { sound('pop'); if (d.left > 1) X.say('A lumpy ' + v + '. Is there a pair that makes 10?'); else X.say(X.askFor()); } };
        X.key('apart', 'Break it apart', 50, 46, false, 'Break the last ball apart again', function () { if (!hist.length) { sound('no'); return; } var h = hist.pop(); d.live[h[0]] = 1; d.v[h[0]] = h[2]; d.v[h[1]] = h[3]; d.first = h[4]; d.left += 1; d.moved = hist.length > 0; sp[h[0]].show(); sp[h[0]].lock(false); wob = false; sound('chop'); fx.boom(st, 'splash', at[h[1]][0], at[h[1]][1], { n: 14, colors: ['#ffffff', '#c9dcf6'] }); }, 4.4, 109, 11);
        return {
          draw: function () { var s = '', i; if (home) s += shade(50, 54, 6) + ball(50, 47.4, 6, { gold: true, t: r.ans, size: 5.4 }); for (i = 0; i < 3; i++) if (d.live[i] && !home) { s += shade(at[i][0], at[i][1] + rad(d.v[i]) - 0.4, rad(d.v[i])); dress(i); } else s += D.oval(at[i][0], at[i][1] + 5, 6, 1.4, 'rgba(110,140,195,.35)');
            // tracks in the snow between the balls
            for (i = 0; i < 3; i++) { var a = at[i], b = at[(i + 1) % 3]; s += D.line(a[0] + (b[0] - a[0]) * 0.36, a[1] + (b[1] - a[1]) * 0.36, a[0] + (b[0] - a[0]) * 0.64, a[1] + (b[1] - a[1]) * 0.64, 'rgba(110,140,195,.45)', 1, 'stroke-dasharray=".3 2.4"'); }
            var n = r.nums, done = hist.length, t = n.join(' + '); if (done) { var h = hist[0], k = 3 - h[0] - h[1]; t = d.first + ' + ' + n[k] + (X.won() ? ' = ' + r.ans : ''); } s += tag(29, 32.6, t, 44, 6, d.first === 10); return s; },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; if (d.left === 3) return [at[r.p[0]][0] + 3, at[r.p[0]][1] + 5]; if (d.left === 2) return d.first === 10 ? [at[r.k][0] + 3, at[r.k][1] + 5] : [54, 115]; return d.first === 10 ? null : [54, 115]; },
          miss: function () { wob = true; fx.shake(st, 0.8); X.say('Wobble, wobble! You started with ' + d.first + '. Break it, find a 10!'); soon(X, 5000, function () { wob = false; }); },
          win: function () { var i = d.live.indexOf(1); fx.boom(st, 'firework', at[i][0], at[i][1], { colors: ['#ffd45c', '#ffffff', '#ffb27a'] }); fx.punch(st, at[i][0], at[i][1], 1.08); var t = '10 + ' + r.nums[r.k] + ' = ' + r.ans + '. '; X.say(t + 'So easy!'); if (!fx.calm) X.sk.after(1300, function () { sp[i].hide(); fx.fly(st, '', at[i], [50, 47], { html: '<svg viewBox="-7 -7 14 14" style="width:100%">' + ball(0, 0, 6.4, { gold: true, t: r.ans, size: 6 }) + '</svg>', size: 17, ms: 620, high: 9, spin: 720, then: function () { home = true; X.draw(); sound('chop'); fx.shake(st, 0.8); fx.boom(st, 'dust', 50, 43, { n: 22, size: 1.2, colors: ['#ffffff', '#dbe7fa'] }); X.say(t + ['Bonk! Sorry, house!', 'Bonk! Grandma says come in.', 'Bonk! The chimney sneezed.', 'Bonk! Who left a ball here?', 'Bonk! What a roll!'][X.index % 5]); } }); }); }
        };
      }
    },
    // ---------------------------------------------------------------- two snowmen, the same height
    same: {
      how: function (G) { var r = G.r; return ['The first snowman has three balls. His twin gets two.', { at: 1, say: 'Swipe to roll the missing ball bigger.' }]; },
      lesson: function (G) { var r = G.r; var n = r.nums, i, j, p = [n[0], n[1]]; for (i = 0; i < 3; i++) for (j = i + 1; j < 3; j++) if (n[i] + n[j] === 10) p = [n[i], n[j]]; return r.keep === 10 ? [p[0] + ' and ' + p[1] + ' make 10. That ball is ready.', { at: 1, say: 'Only the ' + r.ans + ' is left to roll.' }, { at: r.ans, say: '10 + ' + r.ans + ' = ' + r.tot + ', the same as ' + n.join(' + ') + '.' }] : ['The first snowman is ' + n.join(', ') + '. The ' + r.keep + ' is here.', { at: 1, say: 'The other two are ' + p[0] + ' and ' + p[1] + '. Together that is 10.' }, { at: r.ans, say: r.keep + ' + 10 = ' + r.tot + ', the same as ' + n.join(' + ') + '.' }]; },
      read: function (o, nm) { var n = o.nums, t = Array.isArray(n) ? sum(n) : 0; if (!Array.isArray(n) || n.length !== 3 || t > 20 || !(n.indexOf(o.keep) >= 0 || o.keep === 10) || !int(o.trap, 1, 18) || o.trap === t - o.keep) fail(nm + ' needs three `nums` (20 at most together), `keep` (one of them, or 10) and a `trap`'); return { nums: n, keep: o.keep, ans: t - o.keep, trap: o.trap, tot: t }; },
      data: function () { return { n: 0 }; },
      say: function () { return 'Swipe to roll a new snowball. Make both snowmen the same height!'; },
      ask: function (G) { return 'Build his twin! ' + G.r.nums.join(' + ') + ' = ' + G.r.keep + ' + ?'; },
      action: function () { return 'Stack them!'; },
      win: function (G) { return G.r.nums.join(' + ') + ' = ' + G.r.keep + ' + ' + G.r.ans + '. Same snow, easier sum!'; },
      why: function (G) { var r = G.r; return r.keep + ' + ' + r.trap + ' is ' + (r.keep + r.trap) + '. The first snowman is ' + r.tot + '. Which two make 10?'; },
      steps: function (G, slip) { return [{ tap: 'more', times: slip ? G.r.trap : G.r.ans }]; },
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, base = 96, u = 2.86, show = false, spin = 0, lx = 20, rx = 55, kx = 84, move = function (dv) { return function () { var v = d.n + dv; if (v < 0 || v > 18) { sound('no'); return; } d.n = v; d.moved = v > 0; show = false; spin += dv * 40; sound(v === 10 ? 'ding' : 'tick'); fx.boom(st, 'dust', rx, base, { n: 5, size: 0.8, colors: ['#ffffff', '#dbe7fa'] }); }; };
        X.key('less', 'Smaller', 27, 34, false, 'Make the ball one smaller', move(-1), 4.6, 108); X.key('more', 'Roll it!', 71, 44, true, 'Roll the ball one bigger', move(1), 4.8, 108);
        touch(X, { x: 38, y: 50, w: 60, h: 48, z: 11, on: function () { return X.started() && !X.won(); }, tap: function (x, y) { var R = d.n ? d.n * u / 2 : 7; return Math.abs(x - rx) < Math.max(7, R + 2) && Math.abs(y - base + R) < Math.max(8, R + 2) ? 'more' : null; }, scrub: { x: ['less', 'more'] }, per: 5 });
        return {
          draw: function () {
            var s = '', i, y = base, up = show || X.won(), hint = X.teach >= 2 || X.help, R = d.n * u / 2, kr = r.keep * u / 2, topL = base - r.tot * u, topR = base - (up ? (d.n + r.keep) * u : 0); s += shade(lx, base, 11);
            // which two can be one ball: they glow while help is on
            var a = -1, b = -1, m = r.nums; if (hint) for (i = 0; i < 3; i++) for (var j = i + 1; j < 3; j++) if (m[i] + m[j] === 10 && a < 0) { a = i; b = j; }
            for (i = 0; i < 3; i++) { var h = m[i] * u / 2; y -= h; s += ball(lx, y, h, { t: m[i], gold: i === a || i === b, size: Math.max(4.4, Math.min(9, h)), face: false }); y -= h; }
            if (hint && !up) s += D.line(lx, topL, 96, topL, '#5aa786', 0.6, 'stroke-dasharray="1.6 1.4"');
            s += shade(rx, base, Math.max(3, R)); if (d.n) s += ball(rx, base - R, Math.max(1.6, R), { t: d.n > 1 ? d.n : null, gold: d.n === 10, size: Math.max(4.4, Math.min(10, R)) }) + (up ? '' : '<g transform="rotate(' + spin + ' ' + rx + ' ' + (base - R) + ')">' + D.path('M' + rx + ' ' + (base - R * 1.75) + 'a' + R * 0.75 + ' ' + R * 0.75 + ' 0 0 1 ' + R * 0.62 + ' ' + R * 0.4, 'none', 'stroke="#a9c1e8" stroke-width=".9"') + '</g>'); else s += D.circ(rx, base - 7, 7, 'rgba(255,255,255,.4)', 'stroke="#7f9ccf" stroke-width=".6" stroke-dasharray="1.6 1.3"') + K.txt(rx, base - 4.6, '?', 7, INK);
            if (up) s += ball(rx, base - d.n * u - kr, kr, { t: r.keep, gold: r.keep === 10, size: Math.max(4.4, Math.min(9, kr)) }); else s += shade(kx, base, kr) + ball(kx, base - kr, kr, { t: r.keep, gold: r.keep === 10, size: Math.max(4.4, Math.min(9, kr)) });
            if (up) { var ang = Math.atan2(topR - topL, rx - lx) * 180 / Math.PI, bx = topL === topR ? (lx + rx) / 2 : topL < topR ? rx - 3 : lx + 3; s += '<g>' + D.line(lx - 9, topL - (rx - lx > 0 ? Math.tan(ang * Math.PI / 180) * 9 : 0) - 0.7, rx + 9, topR + Math.tan(ang * Math.PI / 180) * 9 - 0.7, '#a86f3c', 1.8) + '</g>' + D.pic(X.pick(), bx, (topL === topR ? topL : topL + (topR - topL) * (bx - lx) / (rx - lx)) - 5.4, 9, topL === topR ? 'class="k-bob"' : 'class="k-shake"'); }
            s += tag(33, 30.4, m.join(' + ') + ' = ' + r.keep + ' + ' + (X.won() || (d.n && X.teach >= 1) ? d.n : '?'), 58, 5.6, X.won()); return s; },
          point: function () { return X.teach >= 2 || (X.teach >= 1 && !d.moved) ? d.n < r.ans ? [76, 114] : d.n > r.ans ? [30, 114] : null : null; },
          miss: function () { show = true; fx.boom(st, 'dust', rx, base, { n: 14, colors: ['#ffffff', '#dbe7fa'] }); X.say(d.n < r.ans ? 'The board tips! Your snowman is too short.' : 'The board tips! Your snowman is too tall.'); soon(X, 5000, function () { show = false; }); },
          win: function () { show = true; X.sk.after(260, function () { fx.boom(st, 'star', (lx + rx) / 2, base - r.tot * u, { n: 18 }); }); X.say('Perfectly level! Both are ' + r.tot + ' tall.'); }
        };
      }
    },
    // ---------------------------------------------------------------- a friendly pair rides first
    sled: {
      how: function (G) { var r = G.r; return ['Drag two snowballs onto the sled first.', { at: 2, say: 'Tall bars are tens. Little balls are ones.' }]; },
      lesson: function (G) { var r = G.r; var n = r.nums, a = n[r.p[0]], b = n[r.p[1]], rest = n.filter(function (v, i) { return r.p.indexOf(i) < 0; }); return ['Look at the last digits. ' + a % 10 + ' and ' + b % 10 + ' make ten.', { at: 1, say: 'So ' + a + ' and ' + b + ' ride first.' }, { at: 2, say: a + ' + ' + b + ' = ' + (a + b) + '. No loose bits!' }, { at: n.length, say: (a + b) + ' + ' + rest.join(' + ') + ' = ' + r.ans + '.' }]; },
      read: function (o, nm) { var n = o.nums, i, j, p = null; if (!Array.isArray(n) || n.length < 3 || n.length > 4 || !n.every(function (v) { return int(v, 10, 99); }) || sum(n) > 99) fail(nm + ' needs 3 or 4 two-digit `nums`, 99 at most together'); for (i = 0; i < n.length; i++) for (j = i + 1; j < n.length; j++) if (!p && (n[i] + n[j]) % 10 === 0) p = [i, j]; if (!p || (n[0] + n[1]) % 10 === 0) fail(nm + ': one pair must end in 0, and not the first two'); return { nums: n, p: p, ans: sum(n) }; },
      data: function () { return { on: [] }; },
      say: function () { return 'Load an easy pair first. A pair that ends in 0!'; },
      ask: function (G) { return ['Snow for the party! ', 'Snow for the ice cave! ', 'Now a big fort! ', 'Snow for the slide! ', 'Last ride! '][G.index % 5] + G.r.nums.join(' + ') + '. Which two ride first?'; },
      action: function () { return 'Let it slide!'; },
      win: function (G) { var r = G.r, a = r.nums[r.p[0]], b = r.nums[r.p[1]], rest = r.nums.filter(function (v, i) { return r.p.indexOf(i) < 0; }); return a + ' + ' + b + ' = ' + (a + b) + '. ' + (a + b) + ' + ' + rest.join(' + ') + ' = ' + r.ans + '.'; },
      why: function (G) { var n = G.r.nums; return n[0] + ' + ' + n[1] + ' = ' + (n[0] + n[1]) + ' is fiddly. Find ones that make ten!'; },
      steps: function (G, slip) { var l = G.r.nums.map(function (v, i) { return i; }), p = G.r.p; if (!slip) l = p.concat(l.filter(function (i) { return p.indexOf(i) < 0; })); return l.map(function (i) { return { drag: 'b' + i, to: 'sled' }; }); },
      check: function (r, d) { return d.on.length === r.nums.length && (r.nums[d.on[0]] + r.nums[d.on[1]]) % 10 === 0; }, trap: function (r, d) { return d.on.length === r.nums.length && d.on[0] === 0 && d.on[1] === 1; }, ready: function (r, d) { return d.on.length === r.nums.length; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, n = r.nums.length, sp = [], tip = false, rad = function (v) { return 4.4 + Math.sqrt(v) * 0.92; }, at = function (i) { return [50 + (i - (n - 1) / 2) * (n > 3 ? 23.4 : 29), 56]; };
        st.zone({ id: 'sled', x: 6, y: 68, w: 88, h: 32, look: 'ghost', layout: 'free', label: 'The sled', showLabel: false, onDrop: function (q) { var i = +q.id.slice(1); q.home(); if (d.on.indexOf(i) < 0) { d.on.push(i); d.moved = true; tip = false; q.hide(); q.lock(); X.wave += 1; var two = d.on.length === 2, t = sum(d.on.map(function (k) { return r.nums[k]; })); fx.boom(st, 'dust', 50, 94, { n: 14, colors: ['#ffffff', '#dbe7fa'] }); if (two && t % 10 === 0) { sound('ding'); fx.boom(st, 'star', 50, 80, { n: 18 }); fx.note(st, 50, 70, t + '!', '#ffe08a'); X.say('Smooth! ' + t + ' has no loose bits. Load the rest.'); } else { sound('pop'); X.say(two ? 'Lots of loose bits. Is there an easier pair?' : X.askFor()); } } X.draw(); } });
        r.nums.forEach(function (v, i) { var R = rad(v), p = at(i); sp[i] = X.g(st.sprite({ id: 'b' + i, html: pop(R, { t: v, size: R * 0.92 }), w: 2 * R + 2, h: 2 * R + 2, x: p[0], y: p[1], z: 12, drag: true, kind: 'ball', label: 'Snowball ' + v })); });
        X.key('off', 'Take the last one off', 50, 58, false, 'Take the last snowball off the sled', function () { if (!d.on.length) { sound('no'); return; } var i = d.on.pop(); d.moved = d.on.length > 0; tip = false; sp[i].show(); sp[i].lock(false); sound('tick'); }, 4.4, 109.5, 11);
        return {
          draw: function () {
            var s = '', i, l = d.on.map(function (i) { return r.nums[i]; }), t = sum(l), tens = 0, ones = 0, won = X.won(), show = X.teach >= 1 || X.help || won, clean = d.on.length >= 2 && (l[0] + l[1]) % 10 === 0; l.forEach(function (v) { tens += Math.floor(v / 10); ones += v % 10; });
            var made = Math.floor(ones / 10), loose = ones % 10; for (i = 0; i < n; i++) { var p = at(i); s += d.on.indexOf(i) < 0 ? shade(p[0], p[1] + rad(r.nums[i]), rad(r.nums[i])) : D.oval(p[0], p[1] + 7, 6, 1.3, 'rgba(110,140,195,.35)'); }
            // the load, in ice bars of ten and loose snowballs
            var load = '', w = Math.min(4.2, 58 / Math.max(1, tens + made)), x = 13; for (i = 0; i < tens + made; i++) { var gold = i >= tens; load += D.rect(x + i * w, 76, w - 0.7, 15, gold ? '#ffd98a' : '#cfe6fb', 0.9, 'stroke="' + (gold ? '#d9a13c' : '#6f95cf') + '" stroke-width=".45"' + (gold && !fx.calm ? ' class="k-pop"' : '')); for (var j = 1; j < 10; j++) load += D.line(x + i * w + 0.3, 76 + j * 1.5, x + i * w + w - 1, 76 + j * 1.5, gold ? '#d9a13c' : '#8fb0e0', 0.2); }
            for (i = 0; i < loose; i++) load += D.circ(x + (tens + made) * w + 3 + (i % 5) * 4, 89 - Math.floor(i / 5) * 4, 1.7, '#ffffff', 'stroke="#6f95cf" stroke-width=".45"' + (tip ? ' class="k-shake"' : ''));
            var g = P.grad(['#e0574a', '#a8332b']); s += g.def + (tip ? '<g transform="rotate(172 91 62)">' + D.pic('🐧', 91, 62, 12, 'class="k-shake"') + '</g>' + D.oval(90.4, 68, 8.6, 2.6, '#f7fbff') + D.oval(86, 67, 3.4, 1.8, '#ffffff') : '') + (tip ? '<g transform="rotate(4 50 92)">' : '<g class="snow-sled">') + D.oval(50, 100, 44, 1.6, 'rgba(60,85,140,.28)') + load + D.path('M8 88q-3 10 5 10h76q5 0 5 -5', 'none', 'stroke="#c98a35" stroke-width="1.5"') + D.path('M22 93v5M50 93v5M78 93v5', 'none', 'stroke="#c98a35" stroke-width="1.3"') + D.rect(9, 91, 82, 3.6, g.url, 1.5) + (l.length ? K.txt(x + (tens + made) * w / 2, 94, 'tens', 3.2, '#ffffff') + (loose ? K.txt(x + (tens + made) * w + 11, 94, 'ones', 3.2, '#ffffff') : '') : '') + (won ? D.pic('🐧', 83, 85.4, 12) + D.pic(X.pick(), 83, 78.4, 6.6) : '') + '</g>';
            if (!l.length) s += D.rect(20, 76, 26, 13, 'rgba(255,255,255,.35)', 3, 'stroke="#6f95cf" stroke-width=".6" stroke-dasharray="1.8 1.3"') + D.rect(54, 76, 26, 13, 'rgba(255,255,255,.35)', 3, 'stroke="#6f95cf" stroke-width=".6" stroke-dasharray="1.8 1.3"') + K.txt(33, 84.8, '1st', 5, INK) + K.txt(67, 84.8, '2nd', 5, INK); else s += tag(50, 71.4, l.join(' + ') + (show && l.length > 1 ? ' = ' + t : ''), Math.max(20, l.length * 15 + (show ? 14 : 4)), 5, clean); return s; },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; if (d.on.length === 1 && r.p.indexOf(d.on[0]) < 0 || d.on.length >= 2 && !((r.nums[d.on[0]] + r.nums[d.on[1]]) % 10 === 0)) return [58, 115]; var want = r.p.concat([0, 1, 2, 3]).filter(function (i) { return i < n && d.on.indexOf(i) < 0; })[0]; return want == null ? null : [at(want)[0] + 3, at(want)[1] + 5]; },
          miss: function () { tip = true; fx.shake(st, 0.9); fx.boom(st, 'splash', 74, 88, { n: 18, colors: ['#ffffff', '#c9dcf6'] }); X.say('Oof! ' + (r.nums[d.on[0]] + r.nums[d.on[1]]) + ' was a bumpy start. Find a pair that ends in 0!'); soon(X, 5200, function () { tip = false; }); },
          win: function () { [0, 160, 320, 480].forEach(function (ms, i) { X.sk.after(700 + ms, function () { fx.boom(st, 'dust', 16 + i * 22, 98, { n: 14, size: 1.3, colors: ['#ffffff', '#dbe7fa'] }); }); }); X.sk.after(700, function () { var g = st.el.querySelector('.snow-sled'); sound('toot'); if (g && g.animate && !fx.calm) g.animate([{ transform: 'translateX(0px)' }, { transform: 'translateX(-5px)', offset: 0.12 }, { transform: 'translateX(112px)', offset: 0.46 }, { transform: 'translateX(-112px)', offset: 0.47 }, { transform: 'translateX(5px)', offset: 0.9 }, { transform: 'translateX(0px)' }], { duration: 1900, easing: 'ease-in-out' }); }); X.say(['Wheee! ', 'Again, again! ', 'Hold on to your hat! ', 'No brakes! '][X.index % 4] + r.nums.join(' + ') + ' = ' + r.ans + '.'); }
        };
      }
    },
    // ---------------------------------------------------------------- move snow, keep the total
    shift: {
      how: function (G) { return ['The long bar is all the snow. The scarf splits it.', { at: 1, say: 'Slide the scarf until one pile ends in 0.' }]; },
      lesson: function (G) { var r = G.r; var k = Math.abs(r.k), up = r.k > 0; return [up ? r.a + ' is almost ' + (r.a + k) + '. It needs ' + k + ' more.' : r.a + ' is ' + k + ' more than ' + (r.a - k) + '.', { at: 1, say: up ? 'Take the ' + k + ' from the other pile, not from outside.' : 'Give the ' + k + ' to the other pile.' }, { at: k, say: (r.a + r.k) + ' + ' + (r.b - r.k) + ' = ' + r.tot + '. The same snow!' }]; },
      read: function (o, nm) { var tr = o.trap, own = o.fresh === false; if (!int(o.a, 11, 89) || !int(o.b, 11, 89) || o.a + o.b > 99 || !(o.a % 10) || !(o.b % 10) || !Array.isArray(tr) || (own ? tr[0] + tr[1] !== o.a + o.b || tr[0] === o.a || !(tr[0] % 10) || !(tr[1] % 10) || !int(tr[0], 1, 98) || tr[1] < 1 : tr[1] !== o.b || !int(tr[0] - o.a, 1, 9))) fail(nm + ' needs `a` and `b` (two-digit, not round, 99 at most together) and `trap` [a and a bit more, b], or with fresh: false two piles of the same snow that are not round'); var up = (10 - o.a % 10), dn = o.a % 10, k = up <= dn ? up : -dn; return { a: o.a, b: o.b, k: k, tot: o.a + o.b, trap: o.trap, own: own }; },
      // the example that opens the game has no new snow when its first round has none
      data: function (G) { if (G.demo && G.index === 0) G.r.own = G.spec.rounds[0].fresh === false; return { a: G.r.a, b: G.r.b }; },
      say: function () { return 'Slide the scarf until one pile ends in 0!'; },
      ask: function (G) { return G.r.a + ' + ' + G.r.b + ' is hard to add. Make one pile end in 0!'; },
      action: function () { return 'Done moving!'; },
      win: function (G) { var r = G.r; return r.a + ' + ' + r.b + ' = ' + (r.a + r.k) + ' + ' + (r.b - r.k) + '. Both make ' + r.tot + '.'; },
      why: function (G) { var r = G.r; return r.own ? r.trap[0] + ' and ' + r.trap[1] + ' do not end in 0 yet. Slide a bit more!' : r.trap[0] + ' + ' + r.b + ' has new snow in it. What one pile gets, the other gives.'; },
      steps: function (G, slip) { var m = G.r.trap[0] - G.r.a; return slip && G.r.own ? [{ tap: m > 0 ? 'toA' : 'toB', times: Math.abs(m) }] : slip ? [{ tap: 'fresh', times: G.r.trap[0] - G.r.a }] : [{ tap: G.r.k > 0 ? 'toA' : 'toB', times: Math.abs(G.r.k) }]; },
      check: function (r, d) { return d.a + d.b === r.tot && (d.a % 10 === 0 || d.b % 10 === 0); }, trap: function (r, d) { return d.a === r.trap[0] && d.b === r.trap[1]; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, x0 = 7, u = 86 / Math.max(r.tot + 9, 60), by = 78, shaky = false, rad = function (v) { return 4 + Math.sqrt(v) * 1.42; };
        var mv = function (k) { return function () { if (k > 0 && d.b <= 1 || k < 0 && d.a <= 1) { sound('no'); return; } d.a += k; d.b -= k; d.moved = d.a !== r.a || d.b !== r.b; shaky = false; var round = d.a % 10 === 0 || d.b % 10 === 0; sound(round ? 'ding' : 'tick'); fx.fly(st, '', k > 0 ? [72, 50] : [28, 50], k > 0 ? [28, 48] : [72, 48], { html: '<svg viewBox="-3 -3 6 6" style="width:100%">' + ball(0, 0, 2.4) + '</svg>', size: 5, ms: 300, high: 9 }); if (round) fx.boom(st, 'star', d.a % 10 === 0 ? 27 : 73, 50, { n: 12 }); }; };
        // each key shows the scarf and the way it slides, so finger, key and picture agree
        var slide = function (dir) { var a = 13.5 + dir * 3, b = 13.5 + dir * 9.5; return '<svg viewBox="0 0 27 12" style="width:27cqw;height:12cqw;display:block">' + D.rect(12.3 - dir * 3, 1.4, 2.8, 9.2, '#ef6f6c', 1.2, 'stroke="#ffffff" stroke-width=".5"') + D.line(12.4 - dir * 3, 4.4, 15 - dir * 3, 4.4, '#ffffff', 0.7) + D.line(12.4 - dir * 3, 7.6, 15 - dir * 3, 7.6, '#ffffff', 0.7) + D.arrow(a, 6, b, 6, INK, 1.3) + '</svg>'; };
        X.key('toB', slide(-1), r.own ? 27 : 17, r.own ? 42 : 27, false, 'Slide the scarf left. One snowball goes to the right pile', mv(-1), 5, 108); X.key('toA', slide(1), r.own ? 73 : 47, r.own ? 42 : 27, false, 'Slide the scarf right. One snowball goes to the left pile', mv(1), 5, 108); if (!r.own) X.key('fresh', 'New snow', 80, 33, false, 'Scoop one new snowball onto the left pile', function () { if (d.a + d.b >= r.tot + 9) { sound('no'); X.say('That is a lot of new snow!'); return; } d.a += 1; d.moved = true; shaky = false; sound('pop'); fx.boom(st, 'dust', 27, 60, { n: 10, colors: ['#ffffff', '#dbe7fa'] }); }, 4.4, 108);
        touch(X, { x: 3, y: by - 7, w: 94, h: 23, z: 11, dir: 'h', on: function () { return X.started() && !X.won(); }, value: function () { return d.a; }, want: function (px) { var t = d.a + d.b; return Math.max(1, Math.min(t - 1, Math.round((px - x0) / u))); }, relative: true, inc: 'toA', dec: 'toB', at: function () { return [x0 + d.a * u, by + 12.6]; } });
        return {
          draw: function () {
            var s = '', t = d.a + d.b, i, end = x0 + r.tot * u, over = t - r.tot, cut = x0 + d.a * u, g1 = P.grad(['#ffffff', '#c3d8f5']), g2 = P.grad(['#fff6ec', '#f7cfb0']), show = X.teach >= 1 || X.help || X.won(), ra = d.a % 10 === 0, rb = d.b % 10 === 0;
            s += shade(27, 49 + rad(d.a), rad(d.a)) + ball(27, 49, rad(d.a), { t: d.a, gold: ra, size: 8 }) + shade(73, 49 + rad(d.b), rad(d.b)) + ball(73, 49, rad(d.b), { t: d.b, gold: rb, warm: true, size: 8 }) + K.txt(50, 52, '+', 9, INK);
            // all the snow in one long bar: moving snow slides the scarf, new snow makes the bar too long
            s += g1.def + g2.def + D.rect(x0, by, d.a * u, 8, g1.url, 1.4, 'stroke="#7f9ccf" stroke-width=".5"') + D.rect(cut, by, d.b * u, 8, g2.url, 1.4, 'stroke="#d9975f" stroke-width=".5"'); if (over > 0) s += D.rect(end, by, over * u, 8, 'rgba(239,111,108,.55)', 0.8);
            for (i = 10; i < t; i += 10) s += D.line(x0 + i * u, by + (i % 50 ? 5.4 : 3.4), x0 + i * u, by + 8, '#5d7fbd', 0.4) + (show && Math.abs(x0 + i * u - cut) > 3.4 ? K.txt(x0 + i * u, by + 12.4, i, 3.2, INK) : '');
            s += D.line(end, by - 7, end, by + 9.4, '#5aa786', 0.9) + D.poly([[end, by - 7.2], [end - 9, by - 5], [end, by - 2.8]], '#5aa786') + tag(Math.min(90, end), by - 10.6, r.tot, 12, 5) + D.rect(cut - 1.1, by - 2.4, 2.2, 12.6, '#ef6f6c', 1) + D.line(cut - 1.1, by + 1.6, cut + 1.1, by + 1.6, '#ffffff', 0.6) + D.line(cut - 1.1, by + 5, cut + 1.1, by + 5, '#ffffff', 0.6);
            if (show || shaky) s += tag(28, by - 10.6, d.a + ' + ' + d.b + ' = ' + t, 42, 4.8, t === r.tot); return shaky ? '<g class="k-shake">' + s + '</g>' : s; },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || (d.a % 10 === 0 || d.b % 10 === 0) && d.a + d.b === r.tot) return null; return d.a + d.b > r.tot ? null : [x0 + d.a * u + 2, by + 19]; },
          miss: function () { shaky = true; var t = d.a + d.b; X.say(t > r.tot ? 'Past the flag! New snow made it ' + t + '. Move it, do not add it.' : 'No round pile yet. Slide until one ends in 0.'); if (t > r.tot) fx.boom(st, 'splash', x0 + t * u, by, { n: 16, colors: ['#ef6f6c', '#ffffff'] }); soon(X, 5200, function () { shaky = false; if (d.a + d.b > r.tot) { d.a = r.a; d.b = r.b; d.moved = false; } }); },
          win: function () { fx.boom(st, 'star', d.a % 10 === 0 ? 27 : 73, 49, { n: 20 }); fx.punch(st, 50, 60, 1.05); X.say(d.a + ' + ' + d.b + ' = ' + r.tot + '. The same as ' + r.a + ' + ' + r.b + '!'); }
        };
      }
    },
    // ---------------------------------------------------------------- the see-saw of sums
    match: {
      how: function (G) { var r = G.r; return ['Both sides of the see-saw must weigh the same.', { at: 1, say: 'Make the last ball just big enough.' }]; },
      lesson: function (G) { var r = G.r; var k = r.first - r.left[0], n = Math.floor(r.ans / 10) + r.ans % 10; return [r.left[0] + ' + ' + r.left[1] + ' is ' + r.tot + '. Both sides must be ' + r.tot + '.', { at: 1, say: r.first + ' is ' + k + ' more than ' + r.left[0] + ', so the other is ' + k + ' less.' }, { at: n, say: r.left[1] + ' − ' + k + ' = ' + r.ans + '. ' + r.first + ' + ' + r.ans + ' = ' + r.tot + '. Level!' }]; },
      read: function (o, nm) { var l = o.left, t; if (!Array.isArray(l) || l.length !== 2 || !l.every(function (v) { return int(v, 1, 60); }) || !int(o.first, 1, 60)) fail(nm + ' needs `left` [a, b] and `first`'); t = l[0] + l[1]; if (t - o.first < 1 || t - o.first > 45 || !int(o.trap, 1, 48) || o.trap === t - o.first) fail(nm + ': first must leave 1 to 45, and `trap` must be another number'); return { left: l, first: o.first, tot: t, ans: t - o.first, trap: o.trap }; },
      data: function () { return { n: 0 }; },
      say: function () { return 'Make the see-saw level. Roll the last ball!'; },
      ask: function (G) { return 'Make the see-saw fair! How big is the last ball?'; },
      action: function () { return 'Let it go!'; },
      win: function (G) { var r = G.r, k = r.first - r.left[0]; return 'True! ' + k + ' moved over, so ' + r.left.join(' + ') + ' = ' + r.first + ' + ' + r.ans + '.'; },
      why: function (G) { var r = G.r, k = r.first - r.left[0]; return r.first + ' is ' + k + ' more than ' + r.left[0] + ', so the other must be ' + k + ' less.'; },
      steps: function (G, slip) { var v = slip ? G.r.trap : G.r.ans, out = []; if (v >= 10) out.push({ tap: 'ten', times: Math.floor(v / 10) }); if (v % 10) out.push({ tap: 'one', times: v % 10 }); return out; },
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, free = false, rad = function (v) { return 2.6 + Math.sqrt(v) * 1.5; }, live = function () { return X.teach >= 1 || X.help || free || X.won(); }, mv = function (k) { return function () { var v = d.n + k; if (v < 0 || v > 48) { sound('no'); return; } d.n = v; d.moved = v > 0; free = false; sound(Math.abs(k) > 1 ? 'pop' : 'tick'); }; };
        X.key('back', '− 1', 18, 28, false, 'One smaller', mv(-1), 5, 108); X.key('one', '+ 1', 50, 30, true, 'Roll one more on', mv(1), 5, 108); X.key('ten', '+ 10', 82, 30, true, 'Roll ten more on', mv(10), 5, 108);
        touch(X, { x: 50, y: 48, w: 48, h: 46, z: 11, on: function () { return X.started() && !X.won(); }, tap: function (x, y) { var R = d.n ? rad(d.n) : 7; return Math.abs(x - 84.5) < R + 3 && Math.abs(y - 79 + R) < R + 6 ? 'one' : null; }, scrub: { x: ['back', 'one'] }, per: 4 });
        return {
          draw: function () {
            var s = '', t = r.first + d.n, a = live() ? Math.max(-9, Math.min(9, (t - r.tot) * (r.tot > 40 ? 0.7 : 1.1))) : 0, g = P.grad(['#d9a066', '#a86f3c']), show = X.teach >= 1 || X.help || X.won(), y = 79, bl = function (x, v, o) { o = o || {}; var R = rad(v); return ball(x, y - R, R, { t: o.t != null ? o.t : v, gold: v % 10 === 0 && v > 0, size: Math.max(5, R * 0.86), more: o.more }); };
            s += g.def + D.oval(50, 97.6, 16, 1.7, 'rgba(60,85,140,.28)') + D.path('M41 97q1.4 -10 9 -15.4 7.6 5.4 9 15.4z', g.url, 'stroke="#7a4a2a" stroke-width=".5"') + '<g transform="rotate(' + a.toFixed(2) + ' 50 ' + (y + 2) + ')">' + D.rect(4, y, 92, 3.8, g.url, 1.8, 'stroke="#7a4a2a" stroke-width=".5"') + bl(15.5, r.left[0]) + bl(37, r.left[1]) + bl(63, r.first);
            s += (d.n ? bl(84.5, d.n) : D.circ(84.5, y - 7, 6.6, 'rgba(255,255,255,.45)', 'stroke="#7f9ccf" stroke-width=".6" stroke-dasharray="1.6 1.3"') + K.txt(84.5, y - 4.6, '?', 7, INK)) + K.txt(26.8, y - 1, '+', 5.4, INK) + K.txt(74.6, y - 1, '+', 5.4, INK) + '</g>'; if (!live()) s += D.rect(44, y - 1.6, 3, 9, '#ef6f6c', 1) + D.rect(53, y - 1.6, 3, 9, '#ef6f6c', 1);
            return s + tag(33, 33, r.left.join(' + ') + ' = ' + r.first + ' + ' + (d.n && show ? d.n : '?'), 58, 5.6, X.won()) + (X.teach >= 2 || X.help || X.won() ? tag(27, 91.6, r.tot, 13, 5) + tag(74, 91.6, t, 13, 5) : ''); },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || d.n === r.ans) return null; return d.n > r.ans ? [21, 114] : r.ans - d.n >= 10 ? [85, 114] : [53, 114]; },
          miss: function () { free = true; fx.shake(st, 0.8); var t = r.first + d.n; X.say(t > r.tot ? 'Clonk! Your side is ' + (t - r.tot) + ' too heavy.' : 'Up you go! Your side is ' + (r.tot - t) + ' too light.'); soon(X, 5000); },
          win: function () { free = true; fx.boom(st, 'star', 50, 74, { n: 20 }); X.say('Level! Both sides are ' + r.tot + '.'); }
        };
      }
    }
  };

  var via = function (k) { return function (G, slip) { return MODES[G.r.kind][k](G, slip); }; };
  S.shell.add('snowroll', function (spec) {
    SKY = SKIES[spec.sky] ? spec.sky : 'gold';
    return K.build('snowroll', spec, {
      picks: ['🎩', '👑', '🎀', '🧢', '🎓', '🌸'], pickKey: 'hats', pickLabel: 'Take this hat', lines: ['Pick a hat for your snowman!', 'Roll the snowball! Tap 3 times!'], intro: 'Pick a hat. Then roll a snowball!',
      host: '🐧', hostLabel: 'Penguin, who loves snow', emoji: '⛄', done: 'The whole snow family is here!', last: 'Last snowman. You can do it!', askSize: 4.4, cheerAt: [50, 34],
      read: function (o, name) { var m = MODES[o.kind]; if (!m) fail(name + ' needs a `kind`: ' + Object.keys(MODES).join(', ')); var r = m.read(o, name); r.kind = o.kind; return r; },
      data: via('data'), say: via('say'), ask: via('ask'), action: via('action'), win: via('win'), why: via('why'), steps: via('steps'), lesson: via('lesson'), how: via('how'),
      check: function (r, d) { return MODES[r.kind].check(r, d); }, trap: function (r, d) { return MODES[r.kind].trap(r, d); }, ready: function (r, d) { var m = MODES[r.kind]; return m.ready ? m.ready(r, d) : !!d.moved; },
      scene: function (X) {
        var st = X.stage, V = K.view(X, 0, 24, 100, 92, 3, true), F = K.view(X, 0, 24, 100, 92, 20, true), n = 0, hooks;
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 60, h: 50, x: 50, y: 74, label: 'A little snowball', hand: [58, 88], onTap: function (k) { n = k; fx.boom(st, 'dust', 50, 94, { n: 16, size: 1.4, colors: ['#ffffff', '#dbe7fa'] }); fx.boom(st, 'spark', 50, 80, { n: 8, colors: ['#ffffff', '#fff3c4'] }); } });
        hooks = MODES[X.r.kind].scene(X); fx.weather(st, 'snow', { rate: 0.6, z: 2 });
        var draw = hooks.draw, win = hooks.win;
        hooks.begin = wake(X); hooks.draw = function () { var R = 8 + n * 4.4; V.set(family(X) + (X.started() ? draw() : shade(50, 95, R) + D.path('M' + (6 + n * 6) + ' 96Q30 93 50 95.6', 'none', 'stroke="rgba(110,140,195,.4)" stroke-width="3"') + ball(50, 95 - R, R, { face: X.step() === 1 }) + (X.step() === 1 ? D.pic(X.pick(), 50, 95 - 2 * R - 4, 11) : ''))); F.set(X.started() && hooks.over ? hooks.over() : ''); };
        hooks.win = function () { X.memo.men = X.memo.men || []; if (X.memo.men.length <= X.index) X.memo.men.push(X.pick()); win(); fx.boom(st, 'spark', 91 - (X.memo.men.length - 1) * 7.6, 34, { n: 14 }); if (X.index === X.total - 1) X.sk.after(900, function () { fx.finale(X, ['#ffd45c', '#ff9f7a', '#ffffff', '#9ecbff']); }); };
        return hooks;
      }
    });
  });
})();
