/* Sidekick game shell: pigsfly. When Pigs Fly: pigs jump out of a plane with pieces of a picnic blanket as parachutes. It sits on core.js, look.js, pieces.js.
   The more cloth a pig has, the slower it comes down. So equal shares land at the very same time, whatever they look like.
     cut: 2, shape: 'rect', used: [0]           cut the blanket into 2 equal shares in a NEW way. used: the ways that hang on the line already
                                                0 up and down, 1 from corner to corner (/), 2 across, 3 from corner to corner (\)
     cut: 4, shape: 'square', used: ['+']       the same with 4 equal shares: '+' or 'x'. Two strings turn around the middle button
                                                The slip: there is only one way to cut halves, so the old cut is made again. The shell makes it itself.
     patch: 4, need: [1, 2], shape: 'round'     Bruno has 1 of 2 equal shares (1 half). Take just as much cloth from a blanket that is cut into 4 (fourths).
                                                The slip: count the pieces, so 1 piece for 1 piece. The shell makes it itself. need and patch use 1, 2 or 4 shares
     way: 'x'                                   the fourths are cut from corner to corner
   shape: rect, square or round. Round keys: cut with used, or patch with need and way; shape, cloth (0 to 5, the color); teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), snacks (six emoji for the picnic), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#4a2b3d', serial = 0, CLOTH = ['#ff5d6c', '#3f8fe0', '#2fae7a', '#ff9f2e', '#a86be0', '#ef6fb0'];
  var r2 = function (v) { return Math.round(v * 100) / 100; }, abs = Math.abs, clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, FORM = { rect: 'rectangle', square: 'square', round: 'circle' }, NAME = { 1: 'whole', 2: 'half', 4: 'fourth' }, call = function (n, k) { return n + '\u00a0' + (n === 1 ? NAME[k] : k === 2 ? 'halves' : NAME[k] + 's'); };
  // Pip or Bruno, seen from the front. Feet on 0, 0, about 11 tall. mood: happy, wow, mud, arms: up when they hang on a parachute
  var pig = function (who, mood, up) {
    var b = who === 'bruno', c = b ? '#b5794f' : who % 2 ? '#ffb9c9' : '#ff9db4', k = P.dark(c, 0.22), g = P.grad([P.light(c, 0.3), c, P.dark(c, 0.1)], 'ball'), scarf = b ? '#3f8fe0' : ['#ffd23f', '#5fd0c0', '#ff7a59', '#b28dff'][(+who || 0) % 4], wow = mood === 'wow';
    var s = g.def + D.oval(-1.7, -0.5, 1.2, 0.8, k) + D.oval(1.7, -0.5, 1.2, 0.8, k) + (up ? D.path('M-2.600 -4.600L-4.300 -9.500M2.600 -4.600L4.300 -9.500', 'none', 'stroke="' + c + '" stroke-width="1.500"') + D.circ(-4.3, -9.7, 0.85, k) + D.circ(4.3, -9.7, 0.85, k) : D.path('M-3 -4.200q-1.500 .8 -1.500 2.200M3 -4.200q1.500 .8 1.500 2.200', 'none', 'stroke="' + c + '" stroke-width="1.400"'));
    s += D.oval(0, -3.1, 3.7, 3, g.url) + D.path('M-2.900 -5.400q2.900 1.700 5.800 0l.3 1.100q-3.100 1.800 -6.400 0zM2 -4.700l2.300 2.400 -1.700 .3z', scarf) + D.path('M-3.200 -10.400l-.6 -2.300 2.400 .9zM3.200 -10.400l.6 -2.300 -2.400 .9z', k) + D.oval(0, -8, 3.8, 3.4, g.url);
    s += D.rect(-3.8, -10.7, 7.6, 0.8, '#6b4a2f', 0.4) + D.circ(-1.5, -10.4, 1.35, '#8a5f3a') + D.circ(1.5, -10.4, 1.35, '#8a5f3a') + D.circ(-1.5, -10.4, 0.95, '#bfeaff') + D.circ(1.5, -10.4, 0.95, '#bfeaff');
    s += D.oval(-1.5, -8.2, 0.42, wow ? 0.75 : 0.55, '#2a1838') + D.oval(1.5, -8.2, 0.42, wow ? 0.75 : 0.55, '#2a1838') + (b ? D.path('M-2.600 -9.200l1.700 .5M2.600 -9.200l-1.700 .5', 'none', 'stroke="#5c3620" stroke-width=".55"') : D.oval(-2.6, -7, 0.7, 0.45, '#ff7f9d', 'opacity=".6"') + D.oval(2.6, -7, 0.7, 0.45, '#ff7f9d', 'opacity=".6"')) + D.oval(0, -6.9, 1.6, 1.1, k) + D.oval(-0.55, -6.9, 0.3, 0.45, '#8a3f55') + D.oval(0.55, -6.9, 0.3, 0.45, '#8a3f55') + (b ? D.path('M-1.300 -5.800l-.5 -1.100M1.300 -5.800l.5 -1.100', 'none', 'stroke="#ffffff" stroke-width=".6"') : '') + (wow ? D.oval(0, -5.1, 0.55, 0.6, '#7a2436') : D.path('M-.8 -5.400q.8 .7 1.600 0', 'none', 'stroke="#7a2436" stroke-width=".4"'));
    return s + (mood === 'mud' ? D.path('M-3.600 -8.500q-.4 2.600 .8 3 .3 1.900 1.300 .3 1 1.500 1.700 0 .5 -2.700 -1.300 -2.400 -.6 -2 -2.500 -.9z', '#7a4c2c') + D.oval(2.2, -2.6, 1.6, 1.2, '#7a4c2c') + D.oval(-2, -2, 1.1, 0.7, '#7a4c2c') : '');
  };
  var plane = function (x, y, s, turn) { return P.at(x, y, s, D.path('M-19 0q-6 -1 -7 -9l6 1.500q3 3 9 3h17q9 .2 11 4.500 -1 5 -11 5.500h-14q-8 -.5 -11 -5.500z', '#e4483a', 'stroke="#a62a22" stroke-width=".6"') + D.path('M-13 2.500h30', 'none', 'stroke="#fff3d6" stroke-width="1.700"') + D.rect(-7, -10.6, 20, 1.8, '#fff3d6', 0.9, 'stroke="#d8b98a" stroke-width=".4"') + D.line(-4, -9, -3, -3.6, '#8a5f3a', 0.6) + D.line(9, -9, 8, -3.6, '#8a5f3a', 0.6) + D.pic('🐔', 2.6, -5.6, 6.6) + D.circ(17.6, 0.4, 1.1, '#5c3620') + '<g transform="translate(17.900 .4) scale(1 ' + r2(turn) + ')">' + D.oval(0, 0, 0.7, 6.4, '#5c3620', 'opacity=".75"') + '</g>' + D.circ(-1, 6.6, 1.5, '#3a2b33') + D.line(-1, 4.6, -1, 6, '#3a2b33', 0.7)); };
  K.look('pigsfly', { world: 'none|none|0||bubble|1', host: '🐷', fx: 'whoosh', face: function (mood) { return P.at(50, 98, 7, pig(0, mood === 'oh' ? 'wow' : 'happy', mood === 'yay')); }, art: function (p) {
    var T = p.T, t0 = p.top, y = T - 24, g = P.grad(['#4db4f2', '#a7e0fb', '#fff0cf']), s = g.def + D.rect(0, 0, 100, T, g.url) + P.sun(88, t0 - 13, 4.6), i;
    [[14, 12, 1], [52, 5, 0.8], [30, t0 + 6, 0.8], [92, t0 + 30, 1.1], [4, t0 + 44, 1], [96, t0 + 66, 0.8]].forEach(function (c) { s += P.cloud(c[0], c[1], c[2], '#ffffff', 'opacity=".85"'); });
    s += D.path('M0 ' + (y + 2) + 'Q22 ' + (y - 11) + ' 50 ' + (y + 1) + 'T100 ' + (y - 5) + 'V' + T + 'H0Z', '#a8dc8a') + D.path('M0 ' + (y + 8) + 'Q30 ' + (y - 1) + ' 60 ' + (y + 7) + 'T100 ' + (y + 4) + 'V' + T + 'H0Z', '#7cc463'); for (i = 0; i < 4; i++) s += D.path('M' + (62 + i * 9) + ' ' + (y + 6) + 'L' + (54 + i * 13) + ' ' + T, 'none', 'stroke="#64ad4e" stroke-width="1.200" opacity=".55"');
    return s + P.house(84, y + 1, 0.75, '#e4574a', '#8a3a34') + P.tree(12, y + 3, 0.7, '#4fa24a') + P.tree(22, y + 1, 0.55, '#5fb557') + D.oval(50, T - 6, 34, 5, '#8a5a34') + D.oval(50, T - 6.8, 31, 3.8, '#a16d42');
  } });

  /* ---- cloth. The edge has 8 pins, 0 at the top middle and on clockwise. A piece is a list of points around 0, 0 */
  var SIZE = { rect: [28, 19], square: [21, 21], round: [22, 22] };
  var pin = function (sh, i) { i = ((i % 8) + 8) % 8; var w = SIZE[sh][0], h = SIZE[sh][1]; if (sh === 'round') { var a = i / 8 * 6.283185; return [w * Math.sin(a), -h * Math.cos(a)]; } return [[0, -h], [w, -h], [w, 0], [w, h], [0, h], [-w, h], [-w, 0], [-w, -h]][i]; };
  var arc = function (sh, a, b) { var o = [], n, k, q; a = ((a % 8) + 8) % 8; b = ((b % 8) + 8) % 8; if (b <= a) b += 8; for (k = a; k <= b; k++) { o.push(pin(sh, k)); if (sh === 'round' && k < b) for (n = 1; n < 6; n++) { q = (k + n / 6) / 8 * 6.283185; o.push([SIZE.round[0] * Math.sin(q), -SIZE.round[1] * Math.cos(q)]); } } return o; };
  var area = function (p) { var s = 0, i, q; for (i = 0; i < p.length; i++) { q = p[(i + 1) % p.length]; s += p[i][0] * q[1] - q[0] * p[i][1]; } return abs(s) / 2; };
  var ways = function (sh, k, a, b) {   // the pieces of a cut. k 2: a string from pin a to pin b. k 4: two strings through the middle, at a and b
    if (k === 1) return [arc(sh, 0, 0)]; if (k === 2) return a === b ? [arc(sh, a, a + 8), []] : [arc(sh, a, b), arc(sh, b, a)]; var l = [a % 4, b % 4, a % 4 + 4, b % 4 + 4].sort(function (x, y) { return x - y; }); return l.map(function (x, i) { var y = l[(i + 1) % 4]; return x === y ? [] : arc(sh, x, y).concat([[0, 0]]); }); };
  var share = function (sh, p) { return p.length < 3 ? 0 : area(p) / area(arc(sh, 0, 8)); };
  var fair = function (r, d) { return r.k === 2 ? (d.a - d.b + 8) % 8 === 4 : (d.a - d.b + 8) % 4 === 2; }, wayOf = function (r, d) { return r.k === 2 ? Math.min(d.a, d.b) : d.a % 2 ? 'x' : '+'; };
  var mid = function (p) { var x = p.map(function (q) { return q[0]; }), y = p.map(function (q) { return q[1]; }), a = Math.min.apply(0, x), b = Math.max.apply(0, x), c = Math.min.apply(0, y), e = Math.max.apply(0, y); return { x: (a + b) / 2, y: (c + e) / 2, w: b - a, h: e - c }; };
  // a checked picnic cloth. at: [x, y, scale]
  var piece = function (p, at, c, more) { if (p.length < 3) return ''; var id = 'pf' + (serial += 1), pts = p.map(function (q) { return [at[0] + q[0] * at[2], at[1] + q[1] * at[2]]; }), z = 5 * at[2]; return '<defs><pattern id="' + id + '" x="' + r2(at[0] - z / 2) + '" y="' + r2(at[1] - z / 2) + '" width="' + r2(z) + '" height="' + r2(z) + '" patternUnits="userSpaceOnUse"><rect width="' + r2(z) + '" height="' + r2(z) + '" fill="#fff8f0"/><rect width="' + r2(z) + '" height="' + r2(z / 2) + '" fill="' + c + '" opacity=".55"/><rect width="' + r2(z / 2) + '" height="' + r2(z) + '" fill="' + c + '" opacity=".55"/></pattern></defs>' + D.poly(pts, 'url(#' + id + ')', (more || '') + ' stroke="' + P.dark(c, 0.2) + '" stroke-width="' + r2(Math.max(0.4, 1.1 * at[2])) + '"'); };
  // a pig on its piece of cloth. y: where the feet are. land: 0 in the air, 1 on the ground
  var jumper = function (who, p, x, y, c, z, sway, land, mood) {
    var s = '', m, top; if (p.length && !land) { m = mid(p[0]); p.forEach(function (q) { var a = mid(q); m = { x: (Math.min(m.x - m.w / 2, a.x - a.w / 2) + Math.max(m.x + m.w / 2, a.x + a.w / 2)) / 2, y: (Math.min(m.y - m.h / 2, a.y - a.h / 2) + Math.max(m.y + m.h / 2, a.y + a.h / 2)) / 2, w: Math.max(m.x + m.w / 2, a.x + a.w / 2) - Math.min(m.x - m.w / 2, a.x - a.w / 2), h: Math.max(m.y + m.h / 2, a.y + a.h / 2) - Math.min(m.y - m.h / 2, a.y - a.h / 2) }; }); top = -13.5 - m.h * z / 2 - 1.5; s += p.map(function (q) { return piece(q, [-m.x * z, top - m.y * z, z], c); }).join('') + D.line(-4.3, -9.7, -Math.min(9, m.w * z * 0.42), top + m.h * z * 0.32, '#7a5a48', 0.35) + D.line(4.3, -9.7, Math.min(9, m.w * z * 0.42), top + m.h * z * 0.32, '#7a5a48', 0.35); }
    return '<g transform="translate(' + r2(x) + ' ' + r2(y) + ') rotate(' + r2(sway || 0) + ')">' + s + pig(who, mood || (land ? 'happy' : 'happy'), !land) + '</g>';
  };

  S.shell.add('pigsfly', function (spec) {
    return K.build('pigsfly', spec, {
      picks: ['🍉', '🧀', '🍓', '🥪', '🍰', '🍌'], pickKey: 'snacks', pickLabel: 'Pack this for the picnic', lines: ['Pick a snack for the picnic!', 'Start the plane! Tap 3 times.'], intro: 'Pick a snack for the picnic. Then start the plane!', host: '🐷', hostLabel: 'Pip the flying pig', emoji: '🐷', done: 'Pigs can fly! Picnic time!', last: 'Last jump! You can do it.', askSize: 4.4, cheerAt: [50, 40], height: 117,
      like: function (r) { return r.job + r.k; },
      read: function (o, name) {
        var no = function (t) { fail('pigsfly', name + ' ' + t); }, r = { job: o.cut ? 'cut' : 'patch', sh: o.shape || 'rect', c: CLOTH[(o.cloth || 0) % 6] }; if (!SIZE[r.sh]) no('needs `shape`: rect, square or round');
        if (r.job === 'cut') { r.k = o.cut; r.used = o.used || []; var all = r.k === 2 ? [0, 1, 2, 3] : ['+', 'x']; if (r.k !== 2 && r.k !== 4) no('needs `cut`: 2 or 4'); if (!r.used.length || r.used.some(function (u) { return all.indexOf(u) < 0; }) || r.used.length >= all.length) no('needs `used`: the ways that are taken, with at least one way left'); r.free = all.filter(function (u) { return r.used.indexOf(u) < 0; }); return r; }
        r.k = o.patch; r.n = (o.need || [])[0]; r.b = (o.need || [])[1]; if ([1, 2, 4].indexOf(r.k) < 0 || [1, 2, 4].indexOf(r.b) < 0 || !(r.n >= 1 && r.n <= r.b) || r.n % 1) no('needs `patch` (1, 2 or 4) and `need`: [how many, of how many shares]'); r.ans = r.n * r.k / r.b; r.slip = r.n; r.way = o.way === 'x' ? 1 : 0; if (r.ans % 1 || r.ans === r.slip || r.ans > 4 || r.slip > 4) no('must come out in whole pieces, and not in the same number of pieces'); return r;
      },
      data: function (G) { return G.r.job === 'cut' ? (G.r.k === 2 ? { a: 7, b: 2 } : { a: 0, b: 1 }) : { n: 0 }; },
      say: function (G) { return G.r.job === 'cut' ? 'Pull the pins around the edge.' : 'Give Pip as much cloth as Bruno.'; },
      ask: function (G) { var r = G.r; return r.job === 'cut' ? 'Cut ' + r.k + ' equal shares a new way!' : 'Bruno has ' + call(r.n, r.b) + '. Give Pip just as much cloth.'; },
      action: 'Jump!',
      win: function (G) { var r = G.r; return r.job === 'cut' ? 'That makes ' + (r.used.length + 1) + ' ways to cut the ' + FORM[r.sh] + ' in ' + (r.k === 2 ? 'halves' : 'fourths') + '. All are fair!' : call(r.ans, r.k) + ' of the ' + FORM[r.sh] + (r.ans === 1 ? ' is' : ' are') + ' as much as ' + call(r.n, r.b) + '.'; },
      why: function (G) { var r = G.r; return r.job === 'cut' ? 'That cut hangs on the line already. Turn the ' + (r.k === 2 ? 'string' : 'strings') + '. Slanted is fair too!' : 'Pip has as many pieces, but they are ' + (r.k > r.b ? 'smaller. Pip needs more.' : 'bigger. That is too much.'); },
      tell: function (G, d) { var r = G.r; if (r.job === 'cut') { if (!fair(r, d)) return r.k === 2 ? 'One share is bigger. The string has to go through the middle.' : 'Some shares are bigger. Turn the strings until all 4 match.'; return null; } return d.n === r.slip ? null : d.n < r.ans ? 'Pip needs more cloth. Look how big Bruno’s is.' : 'That is more cloth than Bruno has.'; },
      how: function (G) { var r = G.r; return r.job === 'cut' ? ['This cut is on the line already. Find a new one!', r.k === 2 ? 'Pull the pins. The string must cross the middle.' : 'Turn both strings around the button.'] : ['Look how much cloth Bruno has.', 'Take pieces until Pip has just as much.']; },
      lesson: function (G) { var r = G.r; return r.job === 'cut' ? [r.k === 2 ? 'Any cut through the middle makes two halves.' : 'Four equal shares can be squares or triangles.', { at: turns(r).reduce(function (n, q) { return n + q.times; }, 0) - 1, say: 'It looks new, but every pig gets as much cloth.' }] : ['Bruno has ' + call(r.n, r.b) + '. Do not count, look how big!', r.k > r.b ? NAME[r.k].charAt(0).toUpperCase() + NAME[r.k].slice(1) + 's are small, so Pip needs more of them.' : 'These pieces are big, so Pip needs fewer.', { at: Math.max(0, r.ans - 1), say: call(r.ans, r.k) + ' cover just as much as ' + call(r.n, r.b) + '.' }].map(function (q) { if (q.say && r.ans === 1) q.say = '1 ' + NAME[r.k] + ' covers just as much as ' + call(r.n, r.b) + '.'; return q; }); },
      steps: function (G, slip) {
        var r = G.r, out = []; if (r.job === 'patch') { for (var i = 0; i < (slip ? r.slip : r.ans); i++) out.push({ tap: 'piece' + i }); return out; }
        return turns(r, slip);
      },
      check: function (r, d) { return r.job === 'cut' ? fair(r, d) && r.used.indexOf(wayOf(r, d)) < 0 : d.n === r.ans; },
      trap: function (r, d) { return r.job === 'cut' ? fair(r, d) && r.used.indexOf(wayOf(r, d)) >= 0 : d.n === r.slip; },
      ready: function (r, d) { return r.job === 'cut' ? d.moved : d.n > 0; },
      scene: function (X) { return X.r.job === 'cut' ? cut(X) : patch(X); }
    });
  });

  // the presses that make a new way (or, for the slip, the first used one), the short way round
  function turns(r, slip) { var out = []; var w = slip ? r.used[0] : r.free[0], to = r.k === 2 ? [w + 4, w] : w === 'x' ? [1, 3] : [0, 2], from = r.k === 2 ? [7, 2] : [0, 1], m = r.k === 2 ? 8 : 4, go = function (id, n) { n = ((n % m) + m) % m; if (n) out.push({ tap: id, times: n }); }; if (r.k === 2) { var t1 = (to[0] - 7 + 8) % 8 + (to[1] - 2 + 8) % 8, t2 = (to[1] - 7 + 8) % 8 + (to[0] - 2 + 8) % 8; if (t2 < t1) to = [to[1], to[0]]; } go('pinA', to[0] - from[0]); go('pinB', to[1] - from[1]); return out; }

  /* ---- what both kinds share */
  function base(X) {
    var st = X.stage, B = { go: null, clock: 0, keys: [] }; B.loop = function (fn) { var last = 0, go = function (t) { if (!st.el.isConnected) return; var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t; B.clock += dt; fn(dt); requestAnimationFrame(go); }; if (!fx.calm) requestAnimationFrame(go); };
    B.V = K.view(X, 0, 26, 100, 90, 3); var sp = st.sprite({ html: '<svg viewBox="0 26 100 90" style="width:100%;height:100%;overflow:visible"><g data-l="a"></g></svg>', w: 100, h: 90, x: 50, y: 71, z: 10, label: 'The sky' }); sp.el.style.pointerEvents = 'none'; X.g(sp); B.air = sp.el.querySelector('[data-l]');
    B.add = function (k) { B.keys.push(k); return k; }; B.show = function (on) { B.keys.forEach(function (k) { if (on && X.started()) k.show(); else k.hide(); }); };
    var toy = function (n) { return '<svg viewBox="-32 -18 60 32" style="pointer-events:none;width:100%;height:100%;overflow:visible">' + plane(0, 0, 1, n ? 0.3 + n * 0.2 : 1) + D.pic(X.pick(), -9, -5.4, 6) + '</svg>'; };
    X.play({ html: toy(0), w: 76, h: 40, x: 50, y: 66, label: 'The plane', hand: [56, 76], onTap: function (n, sp2) { sp2.set({ html: toy(n), w: 76, h: 40 }); fx.boom(st, 'smoke', 20, 62, { n: 6 + n * 5 }); if (n === 3) fx.shake(st, 0.6); } });
    // the pigs of the rounds before sit in the mud and wait for the picnic
    B.herd = function () { var s = '', i, n = Math.min(9, X.memo.pigs || 0); for (i = 0; i < n; i++) s += P.at(9 + i * 10.2, 114.4 - (i % 2) * 1.4 - abs(Math.sin(B.clock * 3 + i)) * 0.6, 0.62, pig(i, 'mud')); if (n) s += D.pic(X.pick(), 95, 111.5, 6); return s; };
    /* jumps: [{ who, p: pieces, x, share, z, c }]. par: the share that lands on time */
    B.jump = function (list, par, good, then) { B.go = { t: 0, list: list, par: par, good: good, then: then }; list.forEach(function (q) { q.f = q.share / par; q.T = 0.75 + 2.1 * Math.min(2.6, q.f); }); B.show(false); sound('toot'); X.draw(); if (fx.calm) B.fly(9); };
    B.fly = function (dt) {
      var go = B.go, s = '', GY = 105, done = true, n = go.list.length; go.t += dt; var t = go.t, px = -30 + t * 62; if (px < 140) s += plane(px, 36 + Math.sin(t * 4) * 0.8, 0.9, abs(Math.sin(t * 40)) * 0.8 + 0.2);
      go.list.forEach(function (q, i) {
        var t0 = 0.45 + n * 0.02, u = (t - t0) / q.T; if (px < q.x - 4 && t < t0) { done = false; return; } u = clamp(u, 0, 1); if (u < 1) done = false; var y = 58 + (GY - 58) * u, flat = q.f < 0.75; if (u >= 1 && !q.hit) { q.hit = true; fx.boom(st, 'splash', q.x, GY - 1, { n: flat ? 34 : 12, size: flat ? 1.1 : 0.6, colors: ['#7a4c2c', '#a16d42', '#c08a5a'] }); sound(flat ? 'no' : 'ding'); if (flat) fx.shake(st, 0.6); }
        if (u >= 1 && q.p.length && !flat) { var m = mid(q.p[0]); s += '<g opacity=".95">' + q.p.map(function (w) { return piece(w, [q.x - m.x * q.z * 0.9, GY + 2 - m.y * q.z * 0.35, q.z * 0.9], q.c, 'transform="translate(0 ' + r2((GY + 2) * 0.62) + ') scale(1 .38)"'); }).join('') + '</g>'; }
        s += jumper(q.who, q.p, q.x, y - (u >= 1 && go.good ? abs(Math.sin(t * 7)) * 2.2 : 0), q.c, q.z, u < 1 ? Math.sin(t * 3 + i) * (q.f > 1.3 ? 7 : 3) : 0, u >= 1, u >= 1 && flat ? 'mud' : q.f < 0.75 ? 'wow' : 'happy');
      });
      if (done && !go.end) { go.end = t; if (go.good) { sound('yes'); fx.boom(st, 'confetti', 50, 80, { n: 36 }); } if (go.then) go.then(); }
      if (go.end && go.good) s += D.rect(24, 48, 52, 11, '#ffffff', 5, 'stroke="#ff9db4" stroke-width=".9"') + K.txt(50, 55.6, 'At the same time!', 5, INK); else if (go.end) s += D.rect(20, 48, 60, 11, '#ffffff', 5, 'stroke="#c9d6e8" stroke-width=".9"') + K.txt(50, 55.6, go.note || 'Not at the same time.', 4.8, INK);
      B.air.innerHTML = s; if (go.end && !go.good && t > go.end + 2.6) { B.home(); X.draw(); }
    };
    // a child who is done looking taps the sky and goes on patching
    st.el.addEventListener('pointerup', function () { if (B.go && B.go.end && !B.go.good) { B.home(); X.draw(); } });
    B.home = function () { if (!B.go) return; B.go = null; B.air.innerHTML = ''; B.show(true); };
    return B;
  }

  /* ---- cut: pins and a string, and the line with the photos */
  function cut(X) {
    var r = X.r, d = X.d, st = X.stage, B = base(X), live = function () { return X.started() && !X.won(); }, CX = 50, CY = 74, Z = r.sh === 'rect' ? 1 : 1.02, col = ['#ffc400', '#2456c8'], wag = 0, m = r.k === 2 ? 8 : 4, at = function (i) { var q = pin(r.sh, i); return [CX + q[0] * Z, CY + q[1] * Z]; };
    var put = function (key, v) { B.home(); v = ((v % 8) + 8) % 8; if (d[key] === v) return false; d[key] = v; d.moved = true; return true; }, turn = function (key) { return function () { put(key, d[key] + 1); sound('tick'); }; };
    [['pinA', 'a', 24, 'yellow'], ['pinB', 'b', 76, 'blue']].forEach(function (q, i) { B.add(X.key(q[0], '', q[2], 40, false, 'Move the ' + q[3] + (r.k === 2 ? ' pin' : ' string'), turn(q[1]), 5, 108.6, 13)); });
    var held = 'a', near = function (x, y, i) { var p = at(i); return Math.pow(p[0] - x, 2) + Math.pow(p[1] - y, 2); }, best = function (x, y) { var b = 0, l = 1e9, i, q; for (i = 0; i < 8; i++) { q = near(x, y, i); if (q < l) { l = q; b = i; } } return b; };
    K.touch(st, { x: 14, y: 45, w: 72, h: 56, z: 11, on: function () { return live() && !B.go; }, start: function (p) { var f = function (k) { return r.k === 2 ? near(p[0], p[1], d[k]) : Math.min(near(p[0], p[1], d[k]), near(p[0], p[1], d[k] + 4)); }; held = f('a') <= f('b') ? 'a' : 'b'; }, relative: true, value: function () { return d[held]; }, want: function (x, y) { return best(x, y); }, set: function (v) { if (r.k === 4 && v % 4 === d[held] % 4) return; if (put(held, v)) { sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } } });
    var photo = function (x, y, z, w, tone) { var p = r.k === 2 ? ways(r.sh, 2, w, w + 4) : ways(r.sh, 4, w === 'x' ? 1 : 0, w === 'x' ? 3 : 2); return P.at(x, y, 1, D.rect(-8, 0, 16, 15.4, '#ffffff', 1, 'stroke="#d8c9b8" stroke-width=".4"') + D.rect(-1, -1.4, 2, 3.4, '#c98a4a', 0.4) + (w == null ? K.txt(0, 11.4, '?', 9, '#ff7a94') : p.map(function (q, i) { var c = mid(q), l = Math.sqrt(c.x * c.x + c.y * c.y) || 1; return piece(q, [c.x / l * 0.55, 7.8 + c.y / l * 0.55, z], tone || r.c); }).join(''))); };
    var line = function (extra) { var s = D.path('M0 27.500Q50 33 100 27.500', 'none', 'stroke="#8a5f3a" stroke-width=".6"'), all = r.used.concat([extra]), n = all.length; all.forEach(function (w, i) { var x = 50 + (i - (n - 1) / 2) * 19.5, y = 30.2 - Math.pow((x - 50) / 50, 2) * 2.6; s += '<g transform="rotate(' + r2(wag && i < n - 1 ? Math.sin(wag * 16) * 9 : Math.sin(B.clock + i) * 1.2) + ' ' + r2(x) + ' ' + r2(y) + ')">' + photo(x, y, r.sh === 'rect' ? 0.25 : 0.27, w) + '</g>'; }); return s; };
    var still = function () {
      var a = r.k === 2 ? d.a : d.a % 4, b = r.k === 2 ? d.b : d.b % 4, ps = ways(r.sh, r.k, a, b), s = line(null), i, help = X.help || X.demo, same = fair(r, d);
      s += ps.map(function (p, j) { return piece(p, [CX, CY, Z], j % 2 ? P.dark(r.c, 0.18) : r.c); }).join('');
      for (i = 0; i < 8; i++) { var q = at(i); s += D.circ(q[0], q[1], 1.5, '#fff8e8', 'stroke="#c98a4a" stroke-width=".6"'); }
      var str = function (u, v, c) { var p = at(u), z = at(v); return D.line(p[0], p[1], z[0], z[1], '#ffffff', 2.2) + D.line(p[0], p[1], z[0], z[1], c, 1.2, 'stroke-dasharray="2.200 1.700"'); }, head = function (u, c) { var p = at(u); return D.circ(p[0], p[1] + 0.5, 3.7, 'rgba(60,28,8,.25)') + D.circ(p[0], p[1], 3.6, c, 'stroke="#ffffff" stroke-width="1"') + D.circ(p[0] - 1, p[1] - 1.1, 0.9, '#ffffff', 'opacity=".75"'); };
      s += r.k === 2 ? str(a, b, '#4a2b3d') + head(a, col[0]) + head(b, col[1]) : str(a, a + 4, '#b88700') + str(b, b + 4, col[1]) + D.circ(CX, CY, 2.4, '#ffffff', 'stroke="#4a2b3d" stroke-width=".8"') + head(a, col[0]) + head(a + 4, col[0]) + head(b, col[1]) + head(b + 4, col[1]);
      if (help && r.k === 2) s += D.circ(CX, CY, 1.7, same ? '#2fae7a' : '#ffffff', 'stroke="#4a2b3d" stroke-width=".7"');
      return s + [[24, col[0]], [76, col[1]]].map(function (q) { return D.circ(q[0] - 6, 108, 3.4, q[1], 'stroke="#ffffff" stroke-width=".9"') + D.path('M' + (q[0] + 1.5) + ' 109.400a4 4 0 1 1 6.800 1.200', 'none', 'stroke="' + INK + '" stroke-width="1.300"') + D.poly([[q[0] + 6.4, 109.4], [q[0] + 10.6, 109.6], [q[0] + 7.8, 112.8]], INK); }).join('');
    };
    var top = K.view(X, 0, 26, 100, 90, 12), knobs = function (s) { var i = s.lastIndexOf('<circle cx="18"'); return i < 0 ? ['', s] : [s.slice(i), s.slice(0, i)]; };
    B.loop(function (dt) { if (!X.started()) return; if (wag) { wag = Math.max(0, wag - dt); if (!wag) { B.home(); X.draw(); } } if (B.go) B.fly(dt); B.V.set(B.go ? line(X.won() ? wayOf(r, d) : null) + B.herd() : pre(wag ? still() : null)); });
    var cache = '', pre = function (s) { if (s) { cache = s; } return knobs(cache)[1]; };
    var jumpers = function () { var ps = ways(r.sh, r.k, r.k === 2 ? d.a : d.a % 4, r.k === 2 ? d.b : d.b % 4), n = r.k; return ps.map(function (p, i) { return { who: i, p: p.length > 2 && area(p) > 1 ? [p] : [], x: 50 + (i - (n - 1) / 2) * (n > 2 ? 23.5 : 44), share: share(r.sh, p), z: n > 2 ? 0.62 : 0.74, c: i % 2 ? P.dark(r.c, 0.18) : r.c }; }); };
    return {
      draw: function () { if (!X.started()) return; if (B.go) { top.set(''); if (fx.calm) B.V.set(line(X.won() ? wayOf(r, d) : null)); return; } cache = still(); var q = knobs(cache); B.V.set(q[1]); top.set(q[0]); },
      point: function () { if (B.go) return null; if (!X.help && !X.demo) return X.teach && !d.moved ? [at(d.b)[0] + 2, at(d.b)[1] + 4] : null; var w = r.free[0], t = r.k === 2 ? [w, w + 4] : w === 'x' ? [1, 3] : [0, 2]; if (r.k === 2) { if (fair(r, d) && r.used.indexOf(wayOf(r, d)) < 0) return null; var q = r.free.filter(function (u) { return u === d.a % 4; }).length; return q ? [79, 114] : [27, 114]; } if (d.a % 4 !== t[0] && d.a % 4 !== t[1]) return [27, 114]; return fair(r, d) ? null : [79, 114]; },
      miss: function () { if (fair(r, d)) { B.home(); wag = 2.4; sound('no'); fx.shake(st, 0.4); return; } B.jump(jumpers(), 1 / r.k, false); },
      win: function () { B.jump(jumpers(), 1 / r.k, true, function () { if (!X.demo) X.memo.pigs = (X.memo.pigs || 0) + r.k; if (X.solo && !X.demo) fx.finale(X); }); },
      begin: function () { X.draw(); }
    };
  }

  /* ---- patch: Bruno's cloth on one side, Pip's on the other, and a pile of pieces */
  function patch(X) {
    var r = X.r, d = X.d, st = X.stage, B = base(X), live = function () { return X.started() && !X.won(); }, Z = 0.56, n4 = r.k === 4, W = 23, sx = function (i) { return 50 + (i - 1.5) * W; }, SY = 100, mineC = CLOTH[(CLOTH.indexOf(r.c) + 1) % 6], held = 0;
    var parts = function (k, way, n) { var a = ways(r.sh, k, k === 4 ? way : 0, k === 4 ? way + 2 : 4), out = [], i; for (i = 0; i < n; i++) out.push(a[i % a.length]); return out; };
    var add = function (i) { return function () { B.home(); if (i < d.n) { d.n -= 1; d.moved = true; sound('tick'); return; } if (d.n >= 4) { sound('no'); return; } d.n += 1; d.moved = true; sound('pop'); fx.boom(st, 'petal', 73, 58, { n: 8, colors: [mineC, '#ffffff'] }); }; };
    for (var i0 = 0; i0 < 4; i0++) B.add(K.hot(X, 'piece' + i0, sx(i0), SY, W - 1, 22, 'Piece ' + (i0 + 1), add(i0)));
    var ghost = null, drop = function () { if (ghost) { ghost.remove(); ghost = null; } }, el = K.touch(st, { x: 3, y: 89, w: 94, h: 23, z: 12, on: function () { return live() && !B.go; }, start: function (p) { held = clamp(Math.round((p[0] - 50) / W + 1.5), 0, 3); }, tap: function (x, y) { drop(); if (y > 88) return abs(x - sx(held)) < W / 2 ? 'piece' + held : null; return x > 48 && held >= d.n ? 'piece' + held : null; } });
    if (el) { el.addEventListener('pointercancel', drop); el.addEventListener('pointermove', function (e) { if (!e.buttons || B.go || held < d.n) return; var b = st.el.getBoundingClientRect(), u = b.width / 100, p = parts(r.k, r.way, 4)[held], m = mid(p); if (!ghost) { ghost = document.createElement('div'); ghost.setAttribute('aria-hidden', 'true'); ghost.style.cssText = 'position:absolute;z-index:30;pointer-events:none;width:30cqw;height:30cqw;margin:-19cqw 0 0 -15cqw'; ghost.innerHTML = '<svg viewBox="-15 -15 30 30" style="width:100%;height:100%;overflow:visible">' + piece(p, [-m.x * Z, -m.y * Z, Z], mineC) + '</svg>'; st.el.appendChild(ghost); } ghost.style.left = (e.clientX - b.left) / u + 'cqw'; ghost.style.top = (e.clientY - b.top) / u + 'cqw'; }); }
    // two blankets when it is more than one whole: the second one hangs a little lower
    var cloth = function (x, y, k, way, n, c) { return parts(k, way, n).map(function (p, i) { var lap = Math.floor(i / k), m = mid(p), l = Math.sqrt(m.x * m.x + m.y * m.y) || 1, gapx = k > 1 ? m.x / l * 0.5 : 0, gapy = k > 1 ? m.y / l * 0.5 : 0; return piece(p, [x + gapx + lap * 3.4, y + gapy - lap * 3.4, Z], c); }).join(''); };
    var still = function () {
      var s = '', i, help = X.help || X.demo, SZ = SIZE[r.sh];
      [[26, 'Bruno'], [74, 'Pip']].forEach(function (q, j) {
        s += D.rect(q[0] - 23, 27, 46, 58.5, 'rgba(255,255,255,.5)', 4, 'stroke="#ffffff" stroke-width=".8"') + piece(arc(r.sh, 0, 8), [q[0], 45.5, Z], '#9fb6c9', 'opacity=".28"');
        s += D.line(q[0] - 4.2, 71.4, q[0] - SZ[0] * Z * 0.7, 45.5 + SZ[1] * Z * 0.75, '#7a5a48', 0.4) + D.line(q[0] + 4.2, 71.4, q[0] + SZ[0] * Z * 0.7, 45.5 + SZ[1] * Z * 0.75, '#7a5a48', 0.4);
        s += j ? cloth(q[0], 45.5, r.k, r.way, d.n, mineC) : cloth(q[0], 45.5, r.b, r.b === 4 ? r.way : 0, r.n, r.c); if (j && help && d.n !== r.ans) s += parts(r.b, r.b === 4 ? r.way : 0, r.n).map(function (p) { return D.poly(p.map(function (w) { return [q[0] + w[0] * Z, 45.5 + w[1] * Z]; }), 'none', 'stroke="' + INK + '" stroke-width=".7" stroke-dasharray="1.500 1.200"'); }).join('');
        s += P.at(q[0], 83.4, 1.18, '<g class="k-bob">' + pig(j ? 0 : 'bruno', 'happy', true) + '</g>') + D.rect(q[0] - 21, 76.4, 13, 6.6, '#ffffff', 2) + K.txt(q[0] - 14.5, 81.2, q[1], 4, INK);
      });
      s += D.rect(3, 88.6, 94, 23.4, '#b9793f', 3) + D.rect(3, 87.8, 94, 23.4, '#e8b478', 3, 'stroke="#a4682f" stroke-width=".6"'); var ps = parts(r.k, r.way, 4);
      for (i = 0; i < 4; i++) { var m = mid(ps[i]); s += D.rect(sx(i) - W / 2 + 0.8, 89.4, W - 1.6, 20.2, i < d.n ? 'rgba(120,70,30,.22)' : 'rgba(255,250,240,.6)', 2); if (i >= d.n) { var q = Math.min(Z, 19 / m.w, 13.5 / m.h); s += piece(ps[i], [sx(i) - m.x * q, 96.8 - m.y * q, q], mineC); } else s += K.txt(sx(i), 98.6, '↩', 6, '#8a5a30'); s += K.txt(sx(i), 108.6, '1 ' + NAME[r.k], 3.7, '#5c3a1a'); }
      return s;
    };
    B.loop(function (dt) { if (!X.started()) return; if (B.go) B.fly(dt); if (B.go) B.V.set(B.herd()); });
    var list = function () { return [{ who: 'bruno', p: over(parts(r.b, r.b === 4 ? r.way : 0, r.n), r.b), x: 27, share: r.n / r.b, z: 0.6, c: r.c }, { who: 0, p: over(parts(r.k, r.way, d.n), r.k), x: 73, share: d.n / r.k, z: 0.6, c: mineC }]; }, over = function (l, k) { return l.map(function (p, i) { var o = Math.floor(i / k) * 7; return o ? p.map(function (q) { return [q[0] + o, q[1] - o]; }) : p; }); };;
    var fly = function (good) { var l = list(); B.jump(l, l[0].share, good, function () { if (!good) { B.go.note = d.n / r.k < r.n / r.b ? 'Pip has less cloth!' : 'Pip has more cloth!'; return; } if (!X.demo) X.memo.pigs = (X.memo.pigs || 0) + 2; if (X.solo && !X.demo) fx.finale(X); }); };
    return {
      draw: function () { if (!X.started()) return; drop(); B.V.set(B.go ? '' : still()); },
      point: function () { if (B.go || !(X.demo || X.help || (X.teach && !d.moved)) || d.n === r.ans) return null; return [sx(clamp(d.n > r.ans ? d.n - 1 : d.n, 0, 3)) + 2, 104]; },
      miss: function () { fly(false); }, win: function () { fly(true); }, begin: function () { X.draw(); }
    };
  }
})();
