/* Sidekick game shell: whaleband. Whale Band. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   A marching band of frogs stands on a long plank, and the plank lies on the water spout of a whale. Every place on the plank has a number, 1 to 10
   from the middle out. A frog on 6 pulls like 6, so 8 frogs on 6 pull 8 × 6. That is how a real lever works: the way out is drawn to scale.
   The child moves frog towers, presses Let go! and WATCHES. Level: the band plays. Not level: the plank tips, everybody slides off and splashes.
     walrus: 48, right: [[8, 0]], trap: 5       the walrus pulls on the left like 48. 8 frogs: on which place? (0: the child finds it)
     walrus: 63, right: [[0, 7]], trap: 8       everybody sits on 7. How many frogs?
     left: [[8, 7]], right: [[8, 5], [8, 0]]    a tower of 8 on 7, against 8 on 5 and 8 on ?. trap: the second tower still sits in the middle.
     left: [[6, 9]], right: [[6, 0], [6, 0]]    both towers are free: any two places that make 9.
     left: [[1, 4], [1, 5]], right: [[1, 3], [1, 0]], plus: true, trap: 9      one frog on each place: 4 + 5 = 3 + ?.
   Towers are [how many frogs, place]. Everything the child sets starts at 0: the middle of the plank, where nobody pulls.
   Round keys: the ones above; story (the line in the card), teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), sky ('noon', 'dusk', 'candy'), tunes (six emoji), rounds. */
(function () {
  'use strict';
  var root = typeof window !== 'undefined' ? window : globalThis, S = root.Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, SKY = 'noon';
  var SKIES = { noon: ['#27a8e8', '#8fdcff', '#fff6d6', '#1c8fd0', '#0a5a9c'], dusk: ['#5b3fa8', '#ff7d8f', '#ffd58a', '#5a4bb5', '#2c2370'], candy: ['#ff7ab8', '#ffc1dd', '#fff3c4', '#2fb7b0', '#0f6f78'] };
  var STEP = 4.4, PY = 82, HIGH = 4.5, HATS = ['#ff4d5e', '#2f7bff', '#ff4d5e'], SKIN = [['#58c24d', '#6fd35f', '#3f9c3a'], ['#3fb5f0', '#6bcbfa', '#1f84c0'], ['#f5b52e', '#ffcb5c', '#c9850c']], serial = 0;

  // one frog of the band, standing on (0, 0): 4.2 wide, 4.5 tall. k picks the instrument
  var frog = function (hat, k, mood, skin) {
    var c = skin || SKIN[0];
    var e = function (x) { return D.circ(x, -3.500, 0.88, c[1]) + D.circ(x, -3.560, 0.62, '#fff') + D.circ(x + 0.1, -3.500, mood === 'wow' ? 0.36 : 0.300, '#17301b'); };
    return D.oval(-1.2, -0.25, 0.95, 0.42, c[2]) + D.oval(1.2, -0.25, 0.95, 0.42, c[2]) + D.path('M-1.9 -1.500q-.1 -2.200 1.900 -2.200t1.900 2.200q0 1.500 -1.900 1.500t-1.900 -1.500z', c[0]) + D.oval(0, -1.1, 1.15, 0.9, '#d9f7b0') + e(-0.95) + e(0.95) + (mood === 'wow' ? D.oval(0, -2.150, 0.42, 0.5, '#7a1f3d') : D.path('M-.8 -2.300q.8 .7 1.600 0', 'none', 'stroke="#17301b" stroke-width=".26"'))
      + D.rect(-1.25, -4.650, 2.5, 0.75, hat, 0.25) + D.rect(-1.250, -4.050, 2.5, 0.300, '#fff') + D.rect(-0.25, -5.2, 0.5, 0.6, '#ffe27a', 0.2)
      + (k % 3 === 0 ? D.rect(-1.05, -1.650, 2.1, 1.15, '#fff', 0.2) + D.rect(-1.05, -1.7, 2.1, 0.3, hat) + D.rect(-1.05, -0.8, 2.1, 0.3, hat) + D.line(-1.8, -2.3, -0.6, -1.7, '#8a5128', 0.24) + D.line(1.8, -2.3, 0.6, -1.7, '#8a5128', 0.24) : k % 3 === 1 ? D.path('M.6 -1.900h1.500l.9 -.7v1.900l-.9 -.7h-1.500z', '#ffd23f', 'stroke="#b57a08" stroke-width=".14"') : D.oval(-1.6, -1.6, 0.5, 0.85, '#ffd23f', 'stroke="#b57a08" stroke-width=".14"') + D.oval(1.6, -1.6, 0.5, 0.85, '#ffd23f', 'stroke="#b57a08" stroke-width=".14"'));
  };
  // the walrus in his number shirt. (0, 0) is where the water cuts him
  var walrus = function (n, mood) { var g = P.grad(['#c99476', '#a56d52']); return g.def + D.path('M-7.400 4q-1.200 -13 7.400 -13t7.400 13z', g.url) + D.path('M-7 0.500q7 -3 14 0l.4 4h-14.800z', '#ff4d5e') + K.txt(0, 4, n, 4.4, '#fff') + D.circ(-2.3, -5.4, 0.8, '#2a1a14') + D.circ(2.3, -5.4, 0.8, '#2a1a14') + D.circ(-2.05, -5.7, 0.26, '#fff') + D.circ(2.55, -5.7, 0.26, '#fff') + D.rect(-1.9, -2.3, 1, 3, '#fffbe8', 0.4) + D.rect(0.9, -2.3, 1, 3, '#fffbe8', 0.4) + D.oval(-1.5, -2.9, 1.9, 1.4, '#e3bba0') + D.oval(1.5, -2.9, 1.9, 1.4, '#e3bba0') + D.oval(0, -4, 1, 0.7, '#4a2a20') + (mood === 'wow' ? D.oval(0, -1.3, 0.8, 1, '#7a1f3d') : ''); };

  K.look('whaleband', { world: 'sky|none|0||wood|0', host: '🐳', fx: 'splash',
    face: function (m) {
      var eye = function (x) { return m === 'yay' ? '<path d="M' + (x - 6) + ' 58q6 -8 12 0" fill="none" stroke="#12305c" stroke-width="3.600" stroke-linecap="round"/>' : '<circle cx="' + x + '" cy="57" r="' + (m === 'oh' ? 7 : 5.600) + '" fill="#12305c"/><circle cx="' + (x + 2) + '" cy="54.800" r="2" fill="#fff"/>'; };
      return '<path d="M50 24q-3 -10 -14 -12M50 24q3 -10 14 -12M50 24v-14" fill="none" stroke="#9be4ff" stroke-width="' + (m === 'yay' ? 6 : 4) + '" stroke-linecap="round"/><path d="M8 100q-8 -64 42 -64t42 64z" fill="#4a86e8"/><path d="M18 102q-2 -24 32 -24t32 24z" fill="#e6f3ff"/><path d="M30 88v14M40 84v18M50 83v19M60 84v18M70 88v14" stroke="#b9d6f2" stroke-width="2"/>' + eye(27) + eye(73)
        + '<ellipse cx="18" cy="67" rx="5.500" ry="3.600" fill="#ff9db0" opacity=".75"/><ellipse cx="82" cy="67" rx="5.500" ry="3.600" fill="#ff9db0" opacity=".75"/>' + (m === 'yay' ? '<path d="M34 66q16 6 32 0 -3 14 -16 14t-16 -14z" fill="#8c2f3c"/>' : m === 'oh' ? '<ellipse cx="50" cy="71" rx="6" ry="7" fill="#8c2f3c"/>' : '<path d="M35 67q15 11 30 0" fill="none" stroke="#12305c" stroke-width="3.400" stroke-linecap="round"/>')
        + '<path d="M31 40q0 -18 19 -18t19 18q-19 -7 -38 0z" fill="#ff4d5e"/><path d="M31 40q19 -7 38 0l-1 4q-18 -6 -36 0z" fill="#ffd23f"/><path d="M50 22q-3 -7 0 -12 4 5 0 12z" fill="#fff"/><circle cx="50" cy="31" r="3.600" fill="#ffd23f"/>';
    },
    art: function (p) {
      var c = SKIES[SKY] || SKIES.noon, T = p.T, t = p.top, y = t + 66, g = P.grad([c[0], c[1], c[2]]), w = P.grad([c[3], c[4]]), i, s = g.def + w.def + '<rect width="100" height="' + T + '" fill="' + g.url + '"/>';
      for (i = 0; i < 12; i++) s += D.poly([[50, y], [50 + 140 * Math.cos((i + 0.1) / 12 * 3.1416 + 3.1416), y + 140 * Math.sin((i + 0.1) / 12 * 3.1416 + 3.1416)], [50 + 140 * Math.cos((i + 0.55) / 12 * 3.1416 + 3.1416), y + 140 * Math.sin((i + 0.55) / 12 * 3.1416 + 3.1416)]], '#fff', 'opacity=".13"');
      s += D.circ(50, y, 26, c[2], 'opacity=".8"') + D.circ(50, y, 20, '#fffbe6', 'opacity=".9"') + P.cloud(14, t + 4, 1.3) + P.cloud(84, t - 2, 1.1) + P.cloud(70, t + 20, 0.7, '#ffffff', 'opacity=".8"') + P.cloud(26, t + 24, 0.6, '#ffffff', 'opacity=".8"');
      // an island with palms and a band tent
      s += D.path('M-6 ' + (y + 1) + 'Q8 ' + (y - 9) + ' 24 ' + (y + 1) + 'Z', '#ffe0a0') + p.pic('🌴', 5, y - 9, 13) + P.tent(16, y - 2, 0.55, '#ff4d5e') + D.path('M80 ' + (y + 1) + 'Q92 ' + (y - 7) + ' 106 ' + (y + 1) + 'Z', '#ffe0a0') + p.pic('🌴', 95, y - 8, 12);
      s += D.rect(0, y, 100, T - y, w.url) + D.rect(0, y, 100, 0.7, '#fff', 0, 'opacity=".6"'); for (i = 0; i < 22; i++) { var x = p.rnd() * 94, yy = y + 2 + p.rnd() * (T - y - 4); s += D.path('M' + x.toFixed(1) + ' ' + yy.toFixed(1) + 'q1.500 -1 3 0t3 0', 'none', 'stroke="#fff" stroke-width=".4" opacity=".35"'); }
      return s + P.bunting(0, t - 3, 100, 12, ['#ff4d5e', '#ffd23f', '#3bceac', '#ff9f43', '#4d9de0']);
    } });

  var pull = function (l) { return l.reduce(function (a, q) { return a + q[0] * q[1]; }, 0); }, at = function (side, p) { return 50 + side * p * STEP; };

  S.shell.add('whaleband', function (spec) {
    SKY = SKIES[spec.sky] ? spec.sky : 'noon';
    return K.build('whaleband', spec, {
      picks: ['🎵', '🌟', '🐚', '🐠', '🍉', '🌺'], pickKey: 'tunes', pickLabel: 'This flies out of the spout', lines: ['What should the whale spout?', 'Tickle the whale! Tap 3 times!'], intro: 'Pick what the whale spouts. Then tickle her!',
      host: '🐳', hostLabel: 'Wanda the whale', emoji: '🐳', done: 'The best band at sea!', last: 'Last song. The whole bay is listening!', askSize: 4.2, cheerAt: [50, 40],
      read: function (o, name) {
        var bad = function (m) { fail('whaleband', name + ' ' + m); }, int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, R = o.right || [], free = [], L;
        if (!Array.isArray(R) || R.length < 1 || R.length > 2 || R.some(function (q) { return !int(q[0], 0, 10) || !int(q[1], 0, 10); })) bad('needs `right`: one or two towers [frogs, place]');
        R.forEach(function (q, i) { if (!q[0]) free.push(['n', i]); if (!q[1]) free.push(['p', i]); }); if (!free.length || (free.length === 2 && (free[0][0] === 'n' || free[1][0] === 'n'))) bad('needs something to find: a 0 in `right`');
        if (o.walrus) { if (!int(o.walrus, 1, 100)) bad('needs `walrus` 1 to 100'); L = [[o.walrus, 1]]; } else { L = o.left || []; if (!L.length || L.some(function (q) { return !int(q[0], 1, 10) || !int(q[1], 1, 10); })) bad('needs `walrus` or `left`'); }
        var W = pull(L), rest = W - pull(R), ans; if (free.length === 1) { ans = free[0][0] === 'n' ? rest / R[free[0][1]][1] : rest / R[free[0][1]][0]; if (!int(ans, 1, 10)) bad('has no whole answer from 1 to 10'); } else if (R[0][0] !== R[1][0] || W % R[0][0]) bad('needs two towers of the same height that can balance');
        if (o.trap != null && (!int(o.trap, 1, 10) || o.trap === ans)) bad('needs a `trap` from 1 to 10 that is not the answer'); if (free.length === 1 && R.length === 1 && o.trap == null) bad('needs a `trap`');
        return { walrus: o.walrus || 0, L: L, R: R, W: W, free: free, ans: ans || 0, trap: o.trap == null ? -1 : o.trap, plus: !!o.plus, story: o.story || '' };
      },
      data: function (G) { return { r: G.r.R.map(function (q) { return q.slice(); }) }; },
      say: function (G) { return G.r.free[0][0] === 'n' ? 'Pull the tower up: more frogs climb on!' : 'Slide the frogs to a place on the plank!'; },
      how: function (G) { var r = G.r; return r.plus ? ['A frog on 5 pulls like 5. Out there he pulls more.', 'Both sides must pull the same.'] : r.walrus ? ['The number is how hard a place pulls. A frog on 6 pulls 6.', r.free[0][0] === 'n' ? 'More frogs on the same place pull more.' : 'So ' + r.R[0][0] + ' frogs on 6 pull ' + r.R[0][0] + ' × 6.', 'Make it the same as the walrus.'] : ['The big tower pulls ' + r.L[0][0] + ' × ' + r.L[0][1] + '.', 'Two small bands must pull the same together.']; },
      ask: function (G) { var r = G.r; return r.story || (r.walrus ? (r.free[0][0] === 'n' ? 'How many frogs on ' + r.R[0][1] + ' balance ' + r.walrus + '?' : 'Where do ' + r.R[0][0] + ' frogs balance ' + r.walrus + '?') : 'Balance both sides!'); },
      action: 'Let go!',
      win: function (G) { var r = G.r; if (r.plus) return 'Yes! Both sides are ' + r.W + '.'; if (r.walrus) return 'Yes! ' + (r.free[0][0] === 'n' ? r.ans + ' × ' + r.R[0][1] : r.R[0][0] + ' × ' + r.ans) + ' = ' + r.W + '.'; var k = r.L[0][0] * (r.R[0][1] || r.R[1][1]); return r.free.length === 2 ? 'Yes! Two small parts make ' + r.W + ' too.' : 'Yes! ' + k + ' + ' + (r.W - k) + ' = ' + r.W + '. Both parts count!'; },
      why: function (G) { var r = G.r; if (r.plus) return r.trap === pull(r.L) ? r.trap + ' is the whole left side. Another frog is pulling on the right too!' : 'Add up both sides. They must be the same.'; if (r.walrus) return 'Count by ' + (r.R[0][0] || r.R[0][1]) + 's until you reach ' + r.walrus + '. How many steps?'; return 'One band alone is not enough. The second one pulls too!'; },
      lesson: function (G) {
        var r = G.r, a = r.R[0], b = r.R[1]; if (r.plus) return ['Left side: ' + r.L.map(function (q) { return q[1]; }).join(' + ') + ' = ' + r.W + '.', 'Right side has ' + b.concat(a).filter(function (v, i) { return i % 2 && v; })[0] + ' so far.', { at: 3, say: 'It needs ' + r.ans + ' more, because ' + (r.W - r.ans) + ' + ' + r.ans + ' = ' + r.W + '.' }];
        if (r.walrus) { var k = a[0] || a[1], l = [], i; for (i = 1; i <= r.ans; i++) l.push(i * k); return [r.walrus + ' is how hard the walrus pulls.', a[0] ? 'One step out: ' + k + ' frogs pull ' + k + ' more.' : 'One more frog on ' + k + ' pulls ' + k + ' more.', { at: Math.max(2, r.ans - 1), say: 'Count: ' + l.slice(-4).join(', ') + '. That is ' + r.ans + ' times ' + k + '!' }]; }
        var m = r.L[0], p = r.free.length === 2 ? Math.min(5, m[1] - 1) : r.R[0][1] || r.R[1][1]; var u = m[1] - p, a1 = m[0] * p, a2 = m[0] * u; return r.free.length === 2 ? ['Break the ' + m[1] + ' into ' + p + ' and ' + u + '.', { at: p, say: m[0] + ' × ' + p + ' = ' + a1 + '. That one is easy.' }, { at: p + u, say: m[0] + ' × ' + u + ' = ' + a2 + '. And ' + a1 + ' + ' + a2 + ' = ' + r.W + '!' }] : [m[0] + ' × ' + p + ' = ' + a1 + '. But ' + m[0] + ' × ' + m[1] + ' is ' + r.W + '.', { at: u, say: a2 + ' more is ' + m[0] + ' × ' + u + '. So ' + m[1] + ' is ' + p + ' and ' + u + '!' }];
      },
      steps: function (G, slip) {
        var r = G.r, out = [], f = r.free, tap = function (id, n) { if (n > 0) out.push({ tap: id, times: n }); };
        if (f.length === 2) { var m = r.L[0][1], p = Math.min(5, m - 1); if (slip) { tap('up0', p); return out; } tap('up0', p); tap('up1', m - p); return out; }
        if (slip && r.trap < 0) { tap('up' + f[0][1], 1); tap('dn' + f[0][1], 1); return out; } tap('up' + f[0][1], slip ? r.trap : r.ans); return out;
      },
      check: function (r, d) { return pull(d.r) === r.W && d.r.every(function (q) { return q[0] > 0 && q[1] > 0; }); },
      trap: function (r, d) { if (r.trap >= 0) { var f = r.free[0]; return d.r[f[1]][f[0] === 'n' ? 0 : 1] === r.trap; } return d.r.some(function (q) { return q[0] === 0 || q[1] === 0; }) && pull(d.r) < r.W; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, id = 'wb' + (serial += 1), V = K.view(X, 0, 24, 100, 100, 3, true), F = K.view(X, 0, 24, 100, 100, 7, true), sign = K.readout(X, 50, 30.4, r.walrus ? 44 : 60, 8.4), run = null, tilt = 0, big = r.plus ? 1.6 : 1, tall = HIGH * big, TAPS = 0, fresh = -1, after = null;
        var live = function () { return X.started() && !X.won() && !X.busy; };
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 70, h: 44, x: 50, y: 84, label: 'Wanda the whale', hand: [56, 98], onTap: function (n) { TAPS = n; sound(n === 3 ? 'toot' : 'pop'); fx.boom(st, 'splash', 50, 84 - n * 5, { n: 16 + n * 16, size: 0.9 + n * 0.4 }); if (n === 3) { fx.shake(st, 1.3); for (var i = 0; i < 6; i++) fx.fly(st, X.pick(), [50, 80], [12 + i * 15, 40 + (i % 2) * 16], { size: 11, high: 26, ms: 900, spin: 200 }); } } });
        /* ---- keys and fingers. up: one more, dn: one less */
        var change = function (i, what, v) { var q = d.r[i], k = what === 'n' ? 0 : 1; if (v < 0 || v > 10) { sound('no'); return false; } if (v === q[k]) return false; var up = v > q[k]; d.r = d.r.map(function (e, j) { var c = e.slice(); if (j === i) c[k] = v; return c; }); d.moved = true; tilt = 0; after = null; fresh = i; sound(up ? 'pop' : 'tick'); return true; };
        r.free.forEach(function (f, j) {
          var i = f[1], n = f[0] === 'n', x = r.free.length === 1 ? 50 : j ? 74 : 26, cur = function () { return d.r[i][n ? 0 : 1]; };
          X.key('dn' + i, n ? '− frog' : '◀', x - (n ? 17 : 10.6), n ? 30 : 18, false, n ? 'One frog less' : 'One place toward the middle', function () { change(i, f[0], cur() - 1); }, n ? 4.6 : 6, 114.6, 11.4); X.key('up' + i, n ? '+ frog' : '▶', x + (n ? 17 : 10.6), n ? 30 : 18, true, n ? 'One more frog' : 'One place out', function () { change(i, f[0], cur() + 1); }, n ? 4.6 : 6, 114.6, 11.4);
        });
        if (r.free[0][0] === 'n') K.touch(st, { x: 50, y: 36, w: 48, h: 50, z: 11, on: live, dir: 'v', at: function () { var q = d.r[r.free[0][1]]; return [at(1, q[1]) + (q[1] > 8 ? -6 : 6), Math.max(38, PY - 4 - q[0] * tall)]; }, value: function () { return d.r[r.free[0][1]][0]; }, want: function (x, y) { return Math.max(0, Math.min(10, Math.round((PY - 2 - y) / tall))); }, set: function (v) { if (change(r.free[0][1], 'n', v)) { X.draw(); st.changed(); } } });
        else { var hold = r.free[0][1]; K.touch(st, { x: 47, y: 38, w: 51, h: 54, z: 11, on: live, dir: 'h', start: function (p) { var best = 99; r.free.forEach(function (f) { var dist = Math.abs(at(1, d.r[f[1]][1]) - p[0]); if (dist < best) { best = dist; hold = f[1]; } }); if (r.free.length === 2 && d.r[0][1] === d.r[1][1]) hold = d.r[0][1] ? 1 : 0; }, at: function () { return [at(1, d.r[hold][1]), PY + 9]; }, value: function () { return d.r[hold][1]; }, want: function (x) { return Math.max(0, Math.min(10, Math.round((x - 50) / STEP))); }, set: function (v) { if (change(hold, 'p', v)) { X.draw(); st.changed(); } } }); }

        /* ---- drawing */
        var hatOf = function (side, i) { return side < 0 ? HATS[2] : HATS[i]; };
        // every tower: { side, i, n, p, x, y0 (how many frogs are below it) }
        var towers = function () { var l = [], base = {}, add = function (side, list) { list.forEach(function (q, i) { var key = side * q[1] + (q[1] ? '' : 'm'), y0 = base[key] || 0; base[key] = y0 + q[0]; l.push({ side: side, i: i, n: q[0], p: q[1], x: at(side, q[1]), y0: y0 }); }); }; if (!r.walrus) add(-1, r.L); add(1, d.r); return l; };
        var whale = function () { var g = P.grad(['#6ba5f5', '#3f78dc', '#2c58b5']), up = X.won(); return g.def + D.path('M80 101q10 -3 12 -14 -7 1 -9 5 -4 -5 -10 -4 1 10 7 13z', g.url) + D.path('M13 110q-2 -21 37 -21t37 21z', g.url) + D.path('M24 95q14 -5 30 -4', 'none', 'stroke="#fff" stroke-width="1.400" opacity=".4"') + D.circ(25, 100.500, 1.9, '#fff') + D.circ(25.300, 100.700, 1.200, '#12305c') + D.circ(25.800, 100.100, 0.4, '#fff') + D.path(up ? 'M16.500 104.500q6 5 13 1.500' : 'M17 105q6 2.600 12 .4', 'none', 'stroke="#12305c" stroke-width="1"') + D.oval(31, 103.500, 1.8, 1.1, '#ff9db0', 'opacity=".8"') + D.oval(50, 89.300, 3.4, 1, '#1c3f86'); };
        var spout = function () { var s = '', i; for (i = 0; i < 5; i++) s += D.path('M' + (48 + i) + ' 89.500q' + (i - 2) * 0.4 + ' -3 ' + (i - 2) * 0.9 + ' -6', 'none', 'stroke="' + (i % 2 ? '#ffffff' : '#a9ecff') + '" stroke-width="1.500" opacity=".9" class="k-bob" style="animation-delay:-' + i * 0.2 + 's;animation-duration:.7s"'); return s + D.circ(45.8, 85.400, 0.8, '#fff') + D.circ(54.4, 85.800, 0.7, '#fff'); };
        var boats = function () { var s = '', i, n = Math.min(6, X.index + (X.won() ? 1 : 0)); for (i = 0; i < n; i++) { var x = [30, 70, 40, 61, 24, 78][i], y = [66.500, 66.800, 65.800, 66, 65.400, 65.600][i] - 0; s += '<g class="k-bob" style="animation-delay:-' + i * 0.5 + 's">' + P.crowd(x - 5, y - 2.400, 10, 3, X.won(), 7 + i * 3) + D.path('M' + (x - 6) + ' ' + y + 'h12l-1.800 2.600h-8.400z', CAP[i], 'stroke="#fff" stroke-width=".4"') + '</g>'; } return s; }, CAP = ['#ff4d5e', '#ffb02e', '#3bceac', '#b388eb', '#ff9f43', '#4d9de0'];
        var plank = function () {
          var s = '', i, k, act = {}, g = P.grad(['#f0b873', '#c98549', '#9a5a2c']); d.r.forEach(function (q) { act[q[1]] = 1; }); s += g.def + D.rect(3.2, PY + 0.7, 93.6, 5.200, '#7a4522', 1.6) + D.rect(3.2, PY, 93.6, 5.200, g.url, 1.6) + D.rect(3.8, PY + 0.300, 92.400, 0.7, '#ffe0b0', 0.3, 'opacity=".8"');
          for (i = 1; i <= 10; i++) for (k = -1; k < 2; k += 2) { var on = k > 0 ? act[i] : !r.walrus && r.L.some(function (q) { return q[1] === i; }), x = at(k, i); s += (on ? D.circ(x, PY + 2.7, 2.15, '#fff6d6', 'stroke="#7a3b12" stroke-width=".3"') : '') + K.txt(x, PY + 3.9, i, i === 10 ? 2.9 : 3.300, on ? '#b3123f' : '#5a2f12'); }
          return s + D.poly([[50, PY + 0.8], [51.6, PY + 4.4], [48.4, PY + 4.4]], '#ffd23f', 'stroke="#7a3b12" stroke-width=".3"');
        };
        var tower = function (t, k) { var s = '', j; for (j = 0; j < t.n; j++) s += '<g id="' + id + 'f' + k + '_' + j + '" transform="translate(' + t.x.toFixed(2) + ' ' + (PY - (t.y0 + j) * tall).toFixed(2) + ') scale(' + big + ')">' + frog(hatOf(t.side, t.i), j + t.i, tilt ? 'wow' : 'happy', SKIN[t.side < 0 ? 2 : t.i]) + '</g>'; return '<g id="' + id + 't' + k + '"' + (fresh === t.i && t.side > 0 && !fx.calm ? ' class="k-bob" style="animation:kpop .22s"' : '') + '>' + s + '</g>'; };
        var paint = function (mode) {
          var s = boats() + whale(), f = '', T = towers(), n = pull(d.r); if (X.step() < 2) { if (TAPS) s += D.path('M50 89q-8 -' + TAPS * 12 + ' -16 -' + TAPS * 7 + 'M50 89q8 -' + TAPS * 12 + ' 16 -' + TAPS * 7 + 'M50 89v-' + TAPS * 13, 'none', 'stroke="#c9f4ff" stroke-width="3" opacity=".9"'); V.set(s + wave()); F.set(''); return; }
          s += spout() + '<g id="' + id + 'P" transform="rotate(' + tilt + ' 50 ' + (PY + 3) + ')">' + plank() + T.map(function (t, k) { return tower(t, k); }).join('') + '</g>';
          if (r.walrus) { var e = ends(tilt); s += D.line(e[0], e[1], 9, 100, '#fff3d6', 0.9, 'id="' + id + 'R"') + '<g id="' + id + 'W" transform="translate(9 103) scale(1.12)">' + walrus(r.walrus, tilt ? 'wow' : '') + '</g>'; }
          if (!mode && !X.won()) [4.2, 95.8].forEach(function (x, k) { if (r.walrus && !k) return; s += D.line(x, PY + 5, x, 101, '#fff3d6', 0.7, 'stroke-dasharray="1.200 .8"') + D.pic('🦀', x, 102.400, 7); });
          V.set(s + wave());
          // names on the picture
          if (!mode && !r.plus) T.forEach(function (t) { if (t.n) f += D.text(Math.max(7, Math.min(93, t.x)), Math.max(39, PY - (t.y0 + t.n) * tall - 3.4 - (t.side > 0 && t.i ? 4.900 : 0)), t.n + (t.n === 1 ? ' frog' : ' frogs'), 4, '#12305c', 'middle', '#ffffff'); });
          // one frog on each place: every frog holds up a sign with the number of his place, so nobody has to find it on the plank
          if (!mode && r.plus) { var lx = -99, lh = 0; T.slice().sort(function (a, b) { return a.x - b.x || a.y0 - b.y0; }).forEach(function (t) { var same = Math.abs(t.x - lx) < 0.1, h = !same && t.x - lx < 9.6 && !lh ? 9.4 : 0, cx = t.x + (same ? 9.4 : 0), cy = PY - tall - 7.6 - h, c = t.side < 0 ? '#a8650a' : t.i ? '#1f6fae' : '#2c7d2a'; lx = t.x; lh = h; f += D.line(cx, cy + 3, t.x + 1.6, PY - (t.y0 + 0.5) * tall, '#7a4522', 0.8) + D.circ(cx, cy, 4.5, '#fffaf0', 'stroke="' + c + '" stroke-width="1"') + K.txt(cx, cy + 2.4, t.p || '?', 6.6, c); }); }
          if (!mode && (X.teach >= 1 || X.help || X.won() || after != null)) f += pullSign(76, n, n === r.W ? '#0f9d63' : '#b3123f') + (r.walrus ? '' : pullSign(24, r.W, '#7a3b12')); if (!mode && r.walrus) f += pullSign(31, r.walrus, '#7a3b12');
          if (!mode && r.free.length === 2) f += r.free.map(function (q, k) { return '<g transform="translate(' + (k ? 74 : 26) + ' 109.500) scale(1.150)">' + frog(HATS[q[1]], q[1], 'happy', SKIN[q[1]]) + '</g>'; }).join('');
          F.set(f); fresh = -1;
        };
        var pullSign = function (x, n, c) { return D.rect(x - 12, 98, 24, 5.600, '#fff6e2', 1.4, 'stroke="#c98a52" stroke-width=".6"') + K.txt(x, 102.100, 'pulls ' + n, 3.900, c); };
        var wave = function () { return '<g opacity=".88">' + P.water(0, 103, 100, 21, SKIES[SKY][3]) + '</g>'; };
        var ends = function (a) { var q = a * Math.PI / 180; return [50 - 45 * Math.cos(q), PY + 3 - 45 * Math.sin(q)]; };
        var board = function (plain) { var t = function (q, i) { var f = r.free.filter(function (e) { return e[1] === i; })[0]; if (r.plus) return q[1] || '?'; return (f && f[0] === 'n' && !q[0] ? '?' : q[0]) + ' × ' + (f && f[0] === 'p' && !q[1] ? '?' : q[1]); }, R = d.r.map(t).join(' + ').replace(/ \+ (\d+|\?) × /g, ' + $1 × '); var open = d.r.some(function (q) { return !q[0] || !q[1]; }), end = open || plain || X.won() ? '' : ' ?'; return r.walrus ? R + ' = ' + r.walrus + end : r.L.map(function (q) { return r.plus ? q[1] : q[0] + ' × ' + q[1]; }).join(' + ') + ' = ' + R + end; };

        /* ---- let go: what the plank does, frame by frame */
        var find = function (n) { return V.sprite.el.querySelector('#' + id + n); };
        var go = function (won, done) {
          var L = r.W, R = pull(d.r), T = R - L, off = T / Math.max(L, R, 1), max = won ? 0 : (T > 0 ? 1 : -1) * Math.min(27, 9 + 40 * Math.abs(off)), soft = !won && Math.abs(off) < 0.13;
          if (fx.calm) { tilt = max; paint('run'); X.sk.after(20, done); return; }
          X.busy = true; tilt = 0.001; paint('run'); var ang = 0, w = won ? (Math.random() < 0.5 ? 16 : -16) : 0, t0 = null, was = null, slide = 0, v = 0, bits = [], TT = towers(), alive = true, over = false, splash = {}, wal = { x: 9, y: 103, vx: 0, vy: 0, free: false };
          TT.forEach(function (t, k) { for (var j = 0; j < t.n; j++) bits.push({ el: find('f' + k + '_' + j), t: t, j: j, x: t.x, y: PY - (t.y0 + j) * tall, on: true, vx: 0, vy: 0, a: 0, wet: 0 }); });
          var pl = find('P'), rope = find('R'), wEl = find('W');
          var step = function (now) {
            if (!alive || !st.el.isConnected || !pl || !pl.isConnected) { X.busy = false; return; } if (t0 == null) { t0 = now; was = now; } var dt = Math.min(0.04, (now - was) / 1000), t = (now - t0) / 1000; was = now;
            // the plank: a spring that pulls it to where the weights want it
            w += ((max - ang) * (won ? 60 : 26) - w * (won ? 3.4 : 4.6)) * dt; ang += w * dt; pl.setAttribute('transform', 'rotate(' + ang.toFixed(2) + ' 50 ' + (PY + 3) + ')');
            var q = ang * Math.PI / 180, dir = max > 0 ? 1 : -1; if (!won && t > 0.5) { v += Math.abs(Math.sin(q)) * (soft ? 9 : 115) * dt; if (soft) v *= 0.93; slide += v * dt; }
            if (rope) { var e = ends(ang); if (!wal.free) { wal.y = 103 + (max > 0 ? Math.min(0, (e[1] - ends(0)[1]) * 1.15) : 0); if (max > 0 && !soft && t > 1.5) { wal.free = true; wal.vx = 26; wal.vy = -46; sound('toot'); } } else { wal.vy += 78 * dt; wal.x += wal.vx * dt; wal.y += wal.vy * dt; if (wal.y > 104 && wal.vy > 0) { if (!splash.w) { splash.w = 1; fx.boom(st, 'splash', wal.x, 102, { n: 46, size: 1.7 }); fx.shake(st, 1.4); sound('chop'); } wal.vy = 0; wal.vx = 0; wal.y = 104 + Math.sin(t * 5) * 0.6; } } wEl.setAttribute('transform', 'translate(' + wal.x.toFixed(2) + ' ' + wal.y.toFixed(2) + ') scale(1.12) rotate(' + (wal.free && wal.vy ? (t * 260 % 360).toFixed(0) : 0) + ')'); rope.setAttribute('x1', e[0]); rope.setAttribute('y1', e[1]); rope.setAttribute('x2', wal.free ? e[0] + Math.sin(t * 8) * 3 : wal.x); rope.setAttribute('y2', wal.free ? e[1] + 9 : wal.y - 3); }
            bits.forEach(function (b, n) {
              if (!b.el) return; var up = (b.t.y0 + b.j) * tall;
              if (b.on) {
                var hop = won ? Math.abs(Math.sin(t * 6.500 + b.t.i * 1.3 + (b.t.side < 0 ? 0.7 : 0))) * Math.min(1.5, Math.max(0, t - 0.9)) * (1 + (b.t.y0 + b.j) * 0.14) : 0, lean = won ? 0 : Math.min(1, slide / 22) * (up * 0.5) * dir, px = b.t.x + dir * slide + lean, py = PY - up - hop;
                b.el.setAttribute('transform', 'translate(' + px.toFixed(2) + ' ' + py.toFixed(2) + ') scale(' + big + ') rotate(' + (won ? Math.sin(t * 6.5 + b.j) * 5 * Math.min(1, Math.max(0, t - 0.9)) : dir * Math.min(28, slide * 0.8)).toFixed(1) + ')');
                if (!won && (soft ? b.j === b.t.n - 1 && t > 0.9 + n * 0.06 && b.t.y0 + b.j > 0 : (px - 50) * dir > 45)) { b.on = false; var rx = px - 50, ry = py - PY - 3; b.x = 50 + rx * Math.cos(q) - ry * Math.sin(q); b.y = PY + 3 + rx * Math.sin(q) + ry * Math.cos(q); pl.parentNode.insertBefore(b.el, pl.nextSibling); b.vx = dir * (6 + Math.random() * 10) - dir * b.x * 0; b.vy = -20 - Math.random() * 22 - b.j * 2; b.vx = -dir * (4 + Math.random() * 26); b.spin = (Math.random() < 0.5 ? -1 : 1) * (180 + Math.random() * 300); }
              } else { if (!b.wet) { b.vy += 92 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.spin * dt; if (b.y > 105 && b.vy > 0) { b.wet = t; b.a = 0; b.y = 106.500; fx.boom(st, 'splash', b.x, 102.500, { n: 9, size: 0.8 }); if (n % 2 === 0) sound('pop'); } } b.x = Math.max(4, Math.min(96, b.x)); b.el.setAttribute('transform', 'translate(' + b.x.toFixed(2) + ' ' + (b.wet ? b.y + Math.sin((t - b.wet) * 5 + n) * 0.5 : b.y).toFixed(2) + ') scale(' + big * 1.15 + ') rotate(' + b.a.toFixed(0) + ')'); }
            });
            if (won && t > 0.9 && !over) { over = true; sound('toot'); fx.boom(st, 'ring', 50, 80, { size: 1.6 }); }
            if (won ? t < 7 : t < (soft ? 3.2 : 4.4)) { root.requestAnimationFrame(step); return; } X.busy = false; if (won) return; tilt = 0; done();
          }; root.requestAnimationFrame(step);
        };

        return {
          draw: function () { if (X.busy) return; paint(tilt && !X.won() ? 'run' : ''); if (X.started()) { sign.sprite.show(); var many = after != null && !X.won(); if (!many) sign.set(board(), '', r.walrus ? 5.2 : 4.8); else if (r.walrus) sign.set(board(true).replace(/= \d+$/, '= ' + after), 'the walrus pulls ' + r.walrus, 4.4); else sign.set(r.W + ' is not ' + after, board(true).replace(' = ', ' and '), 4.4); } else sign.sprite.hide(); },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || X.busy) return null; var f = r.free, n = d.r[f[0][1]][f[0][0] === 'n' ? 0 : 1], x = f.length === 1 ? 50 : 26, w = f[0][0] === 'n' ? 17 : 10.6; if (f.length === 1) return n === r.ans ? null : n > r.ans ? [x - w + 2, 120] : [x + w + 2, 120]; return pull(d.r) === r.W ? null : !d.r[0][1] ? [x + w + 2, 120] : [74 + w + 2, 120]; },
          miss: function () {
            var R = pull(d.r), L = r.W, line = R === L ? 'Even, but somebody is not on the plank yet.' : R > L ? 'Too much! ' + R + ' beats ' + L + '. Whoaaa!' : R === 0 ? 'In the middle nobody pulls. Slide them out!' : 'Not enough! ' + R + ' against ' + L + '. Hold on!'; X.say(line); sound('toot'); after = R; var near = Math.abs(R - L) / Math.max(R, L, 1) < 0.13;
            go(false, function () { X.say((near ? 'So close! ' : 'Splash! ') + R + (R > L ? ' is more than ' : R < L ? ' is less than ' : ' is the same as ') + L + '.'); X.busy = false; if (fx.calm) { X.later(3000, function () { tilt = 0; X.say(X.askFor()); }); } else { X.draw(); X.later(3200, function () { X.say(X.askFor()); }); } });
          },
          win: function () {
            sign.set(board(), '', r.walrus ? 5.2 : 4.8); X.say('Level! Hit it, band!'); sound('ding'); go(true, function () { return null; }); if (!fx.calm) [0, 1, 2, 3, 4, 5, 6, 7].forEach(function (k) { X.sk.after(1000 + k * 330, function () { if (k % 2 === 0) sound(k % 4 ? 'pop' : 'toot'); fx.fly(st, X.pick(), [50, 80], [10 + (k * 37) % 82, 36 + (k * 23) % 24], { size: 9, high: 22, ms: 800, spin: k % 2 ? 120 : -120, then: function () { fx.boom(st, 'star', 10 + (k * 37) % 82, 36 + (k * 23) % 24, { n: 7, size: 0.7 }); } }); }); });
            X.sk.after(1100, function () { fx.boom(st, 'splash', 50, 78, { n: 40, size: 1.8 }); fx.boom(st, 'confetti', 14, 100, { n: 26 }); fx.boom(st, 'confetti', 86, 100, { n: 26 }); }); if (X.index === X.total - 1) X.sk.after(900, function () { fx.finale(X, ['#ff4d5e', '#ffd23f', '#9be4ff']); });
          }
        };
      }
    });
  });
})();
