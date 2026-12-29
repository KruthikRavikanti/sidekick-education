/* Sidekick game shell: smoothie. A smoothie bar, for adding fractions. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Two glasses hold a pour each, the third one is empty, and all three are the same size. The same marks run across all of them.
   The child pulls the cord: more marks come down, and the pieces get smaller. A glass smiles when a mark lands right on the top of its pour.
   Marks that make BOTH glasses smile are a common bottom number. Now all the pieces are the same size, so they can be counted together.
   Then a swimmer in a rubber ring is hung on the mark where the top will be. Pour! Both glasses go into the third one:
   the swimmer floats, or it goes under (blub), or it is a long way down (splash).
     add: [[1, 2], [1, 3]]    1/2 cup and 1/3 cup in one glass. Marks: sixths. The swimmer goes on mark 5.      trap: [5, 2] (fifths, mark 2: tops and bottoms added)
     add: [[1, 5], [2, 5]]    the pieces are the same size already. Fifths, mark 3.                             trap: [10, 3] (the bottoms added too)
   Any marks that land on the top are right (3/6 for 1/2), so equal fractions come for free.
   Teaching fades. teach 2 (round 1): the pieces are numbered, the tags say 1/2 = 3/6, the hook reads out its fraction. teach 1 (round 2): tags and hook.
   In those two rounds a pale picture shows where the pours will be (`see: true` or `false` on a round overrides this). From round 3 the child has to count.
   Round keys: add (two fractions with bottoms from 2 to 12, adding up to 1 or less, with a common bottom of 12 or less), trap ([marks, mark of the swimmer]),
               see, teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, bar ('sunny' or 'evening'), play (false: no blender), rounds (3 to 6). The last round may be { alt: [...] }. */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, PI = Math.PI;
  var INK = '#3c2440', RED = '#e4413c', GREEN = '#2fa35c', BASE = 89, H = 56, WG = 18, XA = 29, XB = 50, XC = 75, bar = 'sunny';
  var FRUIT = { '🍓': '#f2647c', '🍌': '#f7d55a', '🥭': '#f5973a', '🫐': '#8475dd', '🥝': '#97cc55', '🍑': '#f9a98d' }, LIST = ['🍓', '🍌', '🥭', '🫐', '🥝', '🍑'];
  var NAMES = ['', '', 'halves', 'thirds', 'fourths', 'fifths', 'sixths', 'sevenths', 'eighths', 'ninths', 'tenths', 'elevenths', 'twelfths'];
  var SWIM = [['🐥', 'chick'], ['🐸', 'frog'], ['🐧', 'penguin'], ['🐷', 'pig'], ['🐹', 'hamster'], ['🐙', 'octopus']];
  var f2 = function (v) { return Math.round(v * 100) / 100; }, lim = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, One = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
  var whole = function (v) { return typeof v === 'number' && v % 1 === 0; }, gcd = function (a, b) { return b ? gcd(b, a % b) : a; }, yOf = function (f) { return BASE - H * f; }, cordY = function (m) { return 36 + (m - 2) * 4.8; };

  K.look('smoothie', { world: 'sky|none|0||bubble|4', host: '🐻', fx: 'splash', art: function (p) {
    var t = p.top, T = p.T, eve = bar === 'evening', wall = P.grad(eve ? ['#3d2a66', '#6a3f86', '#a8578f'] : ['#ffd9a0', '#ffe7c0', '#fff3dc']), top = P.grad(eve ? ['#2f8f9d', '#1f6677'] : ['#5fcdc0', '#38a79d']), s = wall.def + top.def + D.rect(0, 0, 100, T, wall.url), i, k, x;
    // big soft rays on the wall, tiles behind the counter
    for (i = 0; i < 12; i++) s += D.poly([[50, t + 74], [50 + 130 * Math.cos(PI + i * PI / 12), t + 74 + 130 * Math.sin(PI + i * PI / 12)], [50 + 130 * Math.cos(PI + (i + 0.5) * PI / 12), t + 74 + 130 * Math.sin(PI + (i + 0.5) * PI / 12)]], eve ? '#ff9ecb' : '#ffffff', 'opacity="' + (eve ? 0.09 : 0.36) + '"');
    for (i = 0; i < 4; i++) for (k = 0; k < 14; k++) s += D.rect(k * 7.4 - (i % 2 ? 3.7 : 0) + 0.3, t + 69 + i * 5, 6.8, 4.4, eve ? '#7d4a94' : k % 3 ? '#fffaf0' : '#ffeccb', 0.7, 'opacity=".75"');
    if (eve) { s += D.path('M0 ' + (t - 8) + 'Q25 ' + (t + 2) + ' 50 ' + (t - 6) + 'T100 ' + (t - 8), 'none', 'stroke="#2a1848" stroke-width=".6"'); for (i = 0; i < 12; i++) { x = 4 + i * 8.4; s += D.circ(x, t - 4.6 + Math.sin(x / 16) * 2.4, 2.6, ['#ffd45c', '#ff8ac2', '#7fe0ff'][i % 3], 'opacity=".3"') + D.circ(x, t - 4.6 + Math.sin(x / 16) * 2.4, 1.1, ['#ffe9a8', '#ffc4e2', '#d1f6ff'][i % 3]); } }
    else { s += D.path('M0 0h100v' + (t - 9) + 'q-5 5 -10 0t-10 0 -10 0 -10 0 -10 0 -10 0 -10 0 -10 0 -10 0 -10 0z', '#ff8d6b') + D.path('M0 0h100v' + (t - 13) + 'q-5 5 -10 0t-10 0 -10 0 -10 0 -10 0 -10 0 -10 0 -10 0 -10 0 -10 0z', '#ffb27f', 'opacity=".7"'); }
    // the counter
    s += D.rect(0, t + 86, 100, T, top.url) + D.rect(0, t + 85.4, 100, 2.2, eve ? '#e9b7d6' : '#fffaf0') + D.rect(0, t + 87.6, 100, 0.9, 'rgba(40,20,50,.18)'); for (i = 0; i < 6; i++) s += D.oval(10 + i * 17, t + 106 + (i % 2) * 5, 9, 0.7, '#ffffff', 'opacity=".13"');
    return s;
  } });

  // a glass, one cup high up to its line. It stands on (0, 0). o.layers: [[how much, color], ...], o.mood, o.face
  var glass = function (x, y, o) {
    var w = WG, id = 'sg' + (glass.n = (glass.n || 0) + 1), d = 'M' + -w / 2 + ' ' + (-H - 2.6) + 'V-3q0 3 3 3h' + (w - 6) + 'q3 0 3 -3V' + (-H - 2.6), s = '', at = 0;
    s += '<clipPath id="' + id + '"><path d="' + d + 'z"/></clipPath>' + D.path(d + 'z', bar === 'evening' ? 'rgba(255,250,255,.72)' : 'rgba(255,255,255,.5)') + '<g clip-path="url(#' + id + ')">';
    (o.layers || []).forEach(function (l) { var h = l[0] * H, y0 = o.pour ? -H - 2.6 + at : -at - h; if (h > 0.05) s += D.rect(-w / 2, y0, w, h + (o.pour ? 0 : 0.4), l[1]) + D.rect(-w / 2, y0, w, Math.min(1, h), P.light(l[1], 0.45)) + D.circ(-4 + (at * 7) % 9, y0 + h * 0.55, Math.min(1, h * 0.16), P.light(l[1], 0.35), 'opacity=".8"') + D.circ(5 - (at * 5) % 8, y0 + h * 0.3, Math.min(0.7, h * 0.12), P.light(l[1], 0.35), 'opacity=".8"'); at += h; });
    s += '</g>' + (o.inner || '') + D.path(d, 'none', 'stroke="' + (o.glow || '#8a7a9c') + '" stroke-width="' + (o.glow ? 1.1 : 0.7) + '"') + D.line(-w / 2 + 2, -H + 3, -w / 2 + 2, -7, '#ffffff', 1, 'opacity=".75"') + (o.face ? P.at(0, -8.2, 1.05, P.face(0, 0, 1, o.face)) : '');
    return '<g transform="translate(' + f2(x) + ' ' + f2(y) + ')' + (o.turn ? ' rotate(' + f2(o.turn) + ')' : '') + (o.s ? ' scale(' + f2(o.s) + ')' : '') + '">' + (o.turn ? '' : D.oval(0, 0.3, w * 0.56, 1, 'rgba(40,20,50,.22)')) + s + '</g>';
  };
  // a swimmer in a rubber ring, its water line at y
  var swimmer = function (e, x, y, o) {
    o = o || {}; var i, ring = '', s = '<g transform="translate(' + f2(x) + ' ' + f2(y) + ')' + (o.turn ? ' rotate(' + f2(o.turn) + ')' : '') + '">'; for (i = 0; i < 6; i++) ring += '<path d="M' + f2(6.6 * Math.cos(PI * i / 6)) + ' ' + f2(2.3 * Math.sin(PI * i / 6)) + 'A6.600 2.300 0 0 1 ' + f2(6.6 * Math.cos(PI * (i + 1) / 6)) + ' ' + f2(2.3 * Math.sin(PI * (i + 1) / 6)) + '" fill="none" stroke="' + (i % 2 ? '#ffffff' : RED) + '" stroke-width="2.600"/>';
    s += '<ellipse cx="0" cy="0" rx="6.600" ry="2.300" fill="none" stroke="#b8322e" stroke-width="2.400"/>' + D.pic(e, 0, -3.6, 9.2) + ring + (o.shades ? D.pic('🕶', 0, -4.6, 6.4) : '') + (o.goo ? D.path('M-4 -6.500q-.5 -3.600 4 -3.800t4.200 3.600q-.6 2.400 -1.600 .4 -1 -1.200 -1.800 .6 -.9 2 -1.700 0 -1 -1.400 -1.600 .2 -.8 1.600 -1.500 -1z', o.goo, 'stroke="#ffffff" stroke-width=".4"') : ''); return s + '</g>';
  };
  var roll = function (X, ms, step, done) { if (fx.calm) { step(1); if (done) done(); return; } var t0 = null, tick = function (t) { if (!X.stage.el.isConnected) return; if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / ms); if (step(k) === false) return; if (k < 1) window.requestAnimationFrame(tick); else if (done) done(); }; window.requestAnimationFrame(tick); };

  S.shell.add('smoothie', function (spec) {
    bar = spec.bar === 'evening' ? 'evening' : 'sunny'; var fr = function (a, b) { return '{' + a + '/' + b + '}'; }, by = function (n, top) { for (var l = [], v = n; v <= top; v += n) l.push(v); return l.join(', '); };
    return K.build('smoothie', spec, {
      picks: LIST, pickLabel: 'Pick this fruit', lines: ['Pick a fruit!', 'Blend it! Tap 3 times.'], intro: 'Pick a fruit! Then blend it.', host: '🐻', hostLabel: 'The customer', emoji: '🥤', done: 'All served!', last: 'Last order. You can do it!', askSize: 4.4, cheerAt: [50, 31],
      star: function () { return '🥤'; }, like: function (r) { return r.b === r.d ? 'same' : 'mixed'; },
      read: function (o, name) {
        var f = o.add, ok = Array.isArray(f) && f.length === 2;
        if (ok) f.forEach(function (x) { if (!Array.isArray(x) || !whole(x[0]) || !whole(x[1]) || x[1] < 2 || x[1] > 12 || x[0] < 1 || x[0] >= x[1]) ok = false; });
        if (!ok) fail('smoothie', name + ' needs `add`: [[a, b], [c, d]], two fractions less than 1');
        var a = f[0][0], b = f[0][1], c = f[1][0], d = f[1][1], den = b * d / gcd(b, d), num = a * den / b + c * den / d, t = o.trap;
        if (den > 12 || num > den) fail('smoothie', name + ' must add up to 1 or less, with a common bottom number of 12 or less');
        if (!Array.isArray(t) || !whole(t[0]) || !whole(t[1]) || t[0] < 2 || t[0] > 12 || t[1] < 1 || t[1] > t[0] || t[1] * den === num * t[0]) fail('smoothie', name + ' needs a `trap`: [marks, mark of the swimmer] that is not the answer');
        return { a: a, b: b, c: c, d: d, den: den, num: num, trap: t, A: a * den / b, C: c * den / d };
      },
      data: function () { return { m: 2, k: 0 }; },
      say: function (G) { return 'Pull the cord until the marks fit both glasses. Then hang the ' + SWIM[G.index % 6][1] + ' where the top will be.'; },
      ask: function (G) { var r = G.r; return fr(r.a, r.b) + ' cup and ' + fr(r.c, r.d) + ' cup in one glass. How full?'; },
      action: 'Pour!',
      win: function (G) { var r = G.r; return 'Yes! ' + fr(r.a, r.b) + ' + ' + fr(r.c, r.d) + ' = ' + fr(r.num, r.den) + '.'; },
      why: function (G) { var r = G.r; return r.b === r.d ? 'The pieces are the same size. Pouring does not make them smaller. Only count how many.' : 'The pieces are different sizes. First find marks that fit both.'; },
      how: function (G) { var r = G.r, w = SWIM[G.index % 6][1], z = r.den === 2 ? 0 : 1; return ['Pull the cord down. Stop when both glasses smile.', { at: z, say: 'Every piece is the same size now. Count ' + r.A + ' ...' }, { at: z + 1, say: '... and ' + r.C + ' more. The ' + w + ' waits at the top!' }]; },
      lesson: function (G) {
        var r = G.r, z = r.den === 2 ? 0 : 1, few = function (n) { return n + (n === 1 ? ' piece' : ' pieces'); };
        if (r.b === r.d) return ['Both are ' + NAMES[r.b] + '. The pieces are the same size!', { at: z, say: 'So we only count them. ' + few(r.a) + ' here ...' }, { at: z + 1, say: '... and ' + r.c + ' more: ' + r.num + '. Still ' + NAMES[r.b] + '!' }, { at: z + 2, say: 'Pouring does not make a piece smaller. ' + fr(r.num, r.den) + ' cup.' }];
        return [One(NAMES[r.b]) + ' and ' + NAMES[r.d] + ' are different sizes. Find marks that fit both.', { at: z, say: 'Count by ' + r.b + ': ' + by(r.b, r.den) + '. By ' + r.d + ': ' + by(r.d, r.den) + '. Both hit ' + r.den + '!' }, { at: z + 1, say: fr(r.a, r.b) + ' is ' + few(r.A) + ' now. ' + fr(r.c, r.d) + ' is ' + r.C + '.' }, { at: z + 2, say: r.A + ' + ' + r.C + ' = ' + few(r.num) + '. So ' + fr(r.num, r.den) + ' cup.' }];
      },
      // first the marks, then the swimmer: up over the first pour, and on over the second one
      steps: function (G, slip) { var r = G.r, m = slip ? r.trap[0] : r.den, k = slip ? r.trap[1] : r.num, out = []; if (m !== 2) out.push({ drag: 'cord', toXY: [9, cordY(m)] }); if (!slip && r.A < k) out.push({ drag: 'swimmer', toXY: [XC + 6, yOf(r.A / m)] }); out.push({ drag: 'swimmer', toXY: [XC + 6, yOf(k / m)] }); return out; },
      check: function (r, d) { return d.k > 0 && d.k * r.den === r.num * d.m; }, trap: function (r, d) { return d.m === r.trap[0] && d.k === r.trap[1]; }, ready: function (r, d) { return d.k > 0; },
      scene: function (X) { return scene(X); }
    });
  });

  var scene = function (X) {
    var r = X.r, st = X.stage, d = X.d, memo = X.memo, o = X.G.o, see = o.see == null ? X.index < 2 && !X.solo : !!o.see, who = SWIM[X.index % 6], act = null, ids = 0, whirs = 0, spin = 0, held = '', hy = null, wig = 0; if (X.demo) see = true; memo.done = memo.done || [];
    var e1 = LIST[memo.kind] || LIST[0], colorA = function () { return FRUIT[LIST[memo.kind]]; }, colorB = function () { return FRUIT[LIST[(memo.kind + 1) % 6]]; };
    var Vb = K.view(X, 0, 24, 100, 84, 3), Vw = K.view(X, 0, 24, 100, 84, 2, true), Vs = K.view(X, 0, 24, 100, 100, 5), know = function () { return X.teach >= 1 || X.help; }, open = function () { return !X.solo || X.help; };
    var fitA = function () { return d.m * r.a % r.b === 0; }, fitB = function () { return d.m * r.c % r.d === 0; }, fa = r.a / r.b, fb = r.c / r.d, top = r.num / r.den;
    X.play({ html: '<div style="width:100%;height:100%"></div>', w: 50, h: 62, x: 50, y: 66, label: 'The blender', hand: [58, 78], onTap: function (n) { whirs = n; sound('chop'); roll(X, 420, function (k) { spin = k < 1 ? k : 0; if (X.step() === 1) X.draw(); }); fx.boom(st, 'splash', 50, 44, { n: 10 + n * 6, colors: [colorA(), P.light(colorA(), 0.4), '#ffffff'] }); if (n >= 3) memo.splat = colorA(); } });

    // ---- two things to hold: the cord and the swimmer. See-through handles; the picture follows them while the finger moves
    var stop = function () { if (act) { ids += 1; act = null; } X.wave += 1; X.say(X.askFor()); };
    var setM = function (m) { m = lim(m, 2, 12); if (m === d.m) return; if (act) stop(); var was = [fitA(), fitB()], up = m > d.m; d.k = Math.round(d.k / d.m * m); d.m = m; sound(up ? 'chop' : 'tick'); wig += 1; if (open()) { if (fitA() && fitB() && !(was[0] && was[1])) { sound('ding'); if (!X.solo) [XA, XB].forEach(function (x, i) { fx.boom(st, 'star', x, yOf(i ? fb : fa), { n: 6 }); }); } else if (fitA() && !was[0] || fitB() && !was[1]) sound('pop'); } };
    var setK = function (k) { k = lim(k, 0, d.m); if (k === d.k) return; if (act) stop(); sound(k > d.k ? 'pop' : 'tick'); d.k = k; d.moved = true; };
    var grip = function (id, w, h, label, move, key) {
      var sp = X.g(st.sprite({ id: id, html: '<div class="lk-hot" style="cursor:grab"></div>', w: w, h: h, x: 50, y: 60, z: 14, drag: 'free', label: label }));
      sp.el.addEventListener('pointermove', function () { if (st.locked || !sp.el.classList.contains('sk-held')) return; if (!held) { X.wave += 1; X.say(X.askFor()); if (act) stop(); } held = id; hy = sp.y; move(sp.y); X.draw(); });
      ['pointerup', 'pointercancel'].forEach(function (t) { sp.el.addEventListener(t, function () { if (held) { held = ''; hy = null; seat(); X.draw(); } }); });
      sp.el.addEventListener('keydown', function (e) { var v = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0; if (!v || st.locked || !X.started() || X.won()) return; e.preventDefault(); key(v); X.draw(); st.changed(); }); return sp;
    };
    var cord = grip('cord', 17, 11, 'The cord. Pull it down for more marks, push it up for fewer.', function (y) { setM(Math.round((y - 36) / 4.8) + 2); }, function (v) { setM(d.m - v); });
    var swim = grip('swimmer', 28, 13, 'The ' + who[1] + '. Hang it on the mark where the top will be.', function (y) { setK(Math.round((BASE - y) / H * d.m)); }, function (v) { setK(d.k + v); });
    var seat = function () { if (held) return; [[cord, 9, cordY(d.m)], [swim, XC + 6, yOf(d.k / d.m)]].forEach(function (a) { if (a[0].x !== a[1] || Math.abs(a[0].y - a[2]) > 0.01) { a[0].moveTo(a[1], a[2], { jump: true }); a[0].setHome(a[1], a[2]); } }); };
    st.on('change', function () { if (X.started()) { seat(); X.draw(); } });

    // ---- pour the first glass, then the second one, and see where the swimmer ends up
    var play = function (end) {
      var id = (ids += 1); act = { a: 0, b: 0, ta: 0, tb: 0, up: 0, over: false }; var mine = function () { return id === ids && act; };
      var one = function (q, then) { roll(X, 330, function (k) { if (!mine()) return false; act['t' + q] = k; X.draw(); }, function () { if (!mine()) return; sound('go'); roll(X, 750, function (k) { if (!mine()) return false; act[q] = k; var L = act.a * fa + act.b * fb; if (!act.over && L > d.k / d.m + 0.012) { act.over = true; sound('air'); fx.boom(st, 'bubble', XC, yOf(d.k / d.m), { n: 12 }); } X.draw(); }, function () { if (!mine()) return; roll(X, 260, function (k) { if (!mine()) return false; act['t' + q] = 1 - k; X.draw(); }, function () { if (mine()) then(); }); }); }); };
      one('a', function () { one('b', function () { act.done = true; X.sk.after(180, function () { if (!mine()) return; end(); X.draw(); }); }); });
    };
    var settle = function (ms, then) { var id = ids; roll(X, ms, function (k) { if (id !== ids || !act) return false; act.up = k; X.draw(); }, function () { if (id === ids && act) { then(); X.draw(); } }); };

    var tag = function (x, a, b, eq) { var w = eq ? 16.6 : 10.5, y = 97.6, s = D.rect(x - w / 2, y - 4.8, w, 10.4, 'rgba(40,20,50,.22)', 2) + D.rect(x - w / 2, y - 5.4, w, 10.4, '#fffdf6', 2, 'stroke="' + INK + '" stroke-width=".45"'); return s + (a == null ? K.txt(x, y + 1.9, '?', 6.4, INK) : eq ? D.frac(x - 4.9, y - 0.6, a, b, 3.9, INK) + K.txt(x - 0.1, y + 1.3, '=', 5, INK) + D.frac(x + 4.7, y - 0.6, eq[0], eq[1], 3.9, GREEN) : D.frac(x, y - 0.6, a, b, 4.2, INK)); };
    // the same marks in every glass; a mark that lands on the top of the pour turns green
    var marks = function (x, hit, count) { var s = '', i, y; for (i = 1; i <= d.m; i++) { y = -H * i / d.m; s += D.line(-WG / 2 + 0.3, y, WG / 2 - 0.3, y, hit === i ? GREEN : INK, hit === i ? 1.5 : 0.42, hit === i ? '' : 'opacity=".62"'); } if (count) for (i = 1; i <= count[1]; i++) { y = -H * (i - 0.5) / d.m; if (H / d.m > 4) s += K.txt(6.7, f2(y + 1.3), count[0] + i, Math.min(4, H / d.m * 0.72), INK); } return s; };
    var pose = function (x, t) { return { x: x + (XC - 3 - x) * t, y: BASE + (39 - BASE) * t - Math.sin(t * PI) * 5, turn: 82 * t, s: 1 - 0.42 * t }; };
    var pouring = function (x, f, c, t, k, opt) { var q = pose(x, t); if (t < 0.02) return glass(x, BASE, Object.assign({ layers: [[f * (1 - k), c]] }, opt)); return glass(q.x - H * q.s * Math.sin(q.turn * PI / 180) * t, q.y, { layers: [[f * (1 - k), c]], turn: q.turn, s: q.s, pour: t > 0.6 }); };
    return {
      draw: function () {
        var s = '', i, won = X.won(), c1 = colorA(), c2 = colorB();
        if (memo.splat) s += '<g opacity=".8">' + D.path('M88 30q4 -3 6 1t3 5q-1 4 -5 2t-6 1 -2 -5q1 -3 4 -4z', memo.splat) + D.circ(84, 40, 1.2, memo.splat) + D.circ(96, 46, 0.9, memo.splat) + D.path('M91 38q.6 7 1.200 9t-1.800 .2z', memo.splat) + '</g>';
        if (!X.started()) {
          // the blender: a face, a lid that jumps, and more and more smoothie
          var n = X.step() === 1 ? whirs : 0, z = spin ? Math.sin(spin * 60) * 1.4 * (1 - spin) : 0, fruit = LIST[memo.kind], cp = 'bl' + (scene.n = (scene.n || 0) + 1), jar = 'M35 42h30l-3 34q-.4 3 -3.400 3h-17.200q-3 0 -3.400 -3z'; e1 = fruit;
          s += D.oval(50, 95, 22, 2, 'rgba(40,20,50,.22)') + '<g transform="translate(' + f2(z) + ' 0)">' + D.path('M64 48q10 0 9 9t-10 10', 'none', 'stroke="#c9bfd6" stroke-width="3"') + '<clipPath id="' + cp + '"><path d="' + jar + '"/></clipPath>' + D.path(jar, 'rgba(255,255,255,.6)') + '<g clip-path="url(#' + cp + ')">' + (n ? D.rect(34, 79 - n * 10.5, 32, 40, c1) + D.rect(34, 79 - n * 10.5, 32, 1.4, P.light(c1, 0.45)) : '') + '</g>' + (X.step() === 0 ? '' : n < 3 ? D.pic(fruit, 44 + z, 68 - n * 2, 11 - n * 2) + D.pic(fruit, 56 - z, 66 - n * 2, 11 - n * 2) + D.pic(fruit, 50, 57 - n, 10 - n * 2) : '') + D.path(jar, 'none', 'stroke="#8a7a9c" stroke-width=".9"') + D.line(39, 47, 41, 72, '#ffffff', 1.3, 'opacity=".8"') + D.rect(34, 37.4 - (spin ? Math.sin(spin * PI) * 7 : 0), 32, 4.6, INK, 1.6) + D.rect(46, 34.4 - (spin ? Math.sin(spin * PI) * 7 : 0), 8, 3.6, INK, 1.2)
            + D.path('M34 95l3.400 -15h25.200l3.400 15z', RED) + D.rect(33, 93, 34, 3, '#b8322e', 1.4) + P.at(50, 86.6, 1.5, P.face(0, 0, 1, spin ? 'wow' : n ? 'happy' : 'happy')) + '</g>'; Vw.set(s); X.go(null); return;
        }
        Vw.set(s); X.go(X.demo ? null : [50, 116, 56, 11.8], 'Pour!'); seat();
        var A = fitA(), B = fitB(), both = A && B, show = open(), L = act ? act.a * fa + act.b * fb : 0, num2 = X.teach >= 2 && both && !act || X.help && both && !act, m = d.m;
        // the roller the marks come down from, and pale lines from glass to glass
        var eve = bar === 'evening', knob = eve ? '#ffd45c' : '#6d4481', point = eve ? '#ffd45c' : RED; s = D.rect(15.5, 26, 71, 4.2, eve ? '#e58ac0' : '#8a5f9e', 2.1) + D.rect(15.5, 26, 71, 1.5, eve ? '#ffc4e2' : '#b48cc6', 0.8) + D.circ(15.5, 28.1, 2.5, knob) + D.circ(86.5, 28.1, 2.5, knob);
        for (i = 1; i <= m; i++) s += D.line(XA - 10.5, yOf(i / m), XC + 10.5, yOf(i / m), '#ffffff', 0.35, 'opacity=".75" stroke-dasharray=".6 1.100"');
        s += D.line(9, 26, 9, cordY(m) - 4, knob, 0.8) + D.line(9, 28, 15, 28, knob, 1.4);
        // the third glass, empty, with the pale picture of what will be in it
        var ghost = see && !act && !won || X.help && !act && !won, hitTop = m * top % 1 < 1e-6 || m * top % 1 > 1 - 1e-6;
        s += glass(XC, BASE, { layers: act ? [[act.a * fa, c1], [act.b * fb, c2]] : [], inner: (ghost ? D.rect(-WG / 2 + 0.6, -H * fa, WG - 1.2, H * fa - 1, c1, 0, eve ? 'opacity=".5"' : 'opacity=".28"') + D.rect(-WG / 2 + 0.6, -H * top, WG - 1.2, H * fb, c2, 0, eve ? 'opacity=".5"' : 'opacity=".32"') + D.line(-WG / 2 + 0.6, -H * top, WG / 2 - 0.6, -H * top, eve ? '#ffffff' : INK, 0.6, 'stroke-dasharray="1.200 1"') : '') + marks(XC, (won || ghost && show || X.help) && hitTop ? Math.round(m * top) : 0) });
        // the two pours
        var mood = function (fit) { return !show ? 'happy' : act ? 'happy' : fit ? 'happy' : d.m === 2 && !wig ? 'happy' : 'sad'; };
        s += pouring(XB, fb, c2, act ? act.tb : 0, act ? act.b : 0, { face: mood(B), glow: show && B && wig ? GREEN : '', inner: marks(XB, show && B ? Math.round(m * fb) : 0, num2 ? [Math.round(m * fa), Math.round(m * fb)] : null) });
        s += pouring(XA, fa, c1, act ? act.ta : 0, act ? act.a : 0, { face: mood(A), glow: show && A && wig ? GREEN : '', inner: marks(XA, show && A ? Math.round(m * fa) : 0, num2 ? [0, Math.round(m * fa)] : null) });
        ['a', 'b'].forEach(function (q) { if (act && act['t' + q] > 0.97 && act[q] < 0.995) s += D.path('M' + (XC - 1) + ' 40V' + f2(yOf(L)), 'none', 'stroke="' + (q === 'a' ? c1 : c2) + '" stroke-width="2.600"'); });
        // the sum under the glasses
        var eq = know() && show || won; s += tag(XA, r.a, r.b, eq && A && m !== r.b ? [m * fa, m] : null) + K.txt((XA + XB) / 2, 99.2, '+', 5.6, '#ffffff') + tag(XB, r.c, r.d, eq && B && m !== r.d ? [m * fb, m] : null) + K.txt((XB + XC) / 2 + 1, 99.4, '=', 6, '#ffffff') + tag(XC, won ? d.k : null, m);
        Vb.set(s);
        // the cord's handle, the swimmer on its hook, and the smoothies that are ready
        s = ''; var by = held === 'cord' && hy != null ? lim(hy, 34, 86) : cordY(m); s += D.rect(0.8, by - 4, 16.4, 8.8, 'rgba(40,20,50,.25)', 4.4) + D.rect(0.8, by - 4.7, 16.4, 8.8, '#ffd45c', 4.4, 'stroke="' + INK + '" stroke-width=".5"') + K.txt(9, f2(by + 1), NAMES[m], NAMES[m].length > 8 ? 2.9 : NAMES[m].length > 7 ? 3.2 : 3.7, INK) + D.path('M7.600 ' + f2(by - 5.8) + 'l1.400 -1.500 1.400 1.500M7.600 ' + f2(by + 5.6) + 'l1.400 1.500 1.400 -1.500', 'none', 'stroke="' + (eve ? '#ffffff' : INK) + '" stroke-width=".9"');
        var kf = d.k / m, hook = yOf(kf), sy = hook, turn = 0, under = act && act.over && !(act.up > 0);
        if (act && act.done) { var g = act.up, e = kf < top ? 1 - Math.pow(1 - g, 3) : g * g; sy = yOf(kf + (top - kf) * e); turn = Math.abs(kf - top) > 1e-6 && g < 1 ? (kf < top ? Math.sin(g * 9) * 14 : g * 360) : 0; }
        if (held === 'swimmer' && hy != null) sy = lim(hy, yOf(1) - 1, BASE);
        var hang = !(act && (act.up > 0 || won && act.done));
        s += D.line(XC + WG / 2, hook, XC + 13, hook, RED, 1.4) + D.poly([[XC + 9.6, hook], [XC + 13.4, hook - 3.4], [XC + 13.4, hook + 3.4]], RED) + D.rect(XC + 12.6, hook - 5.2, 11.6, 10.4, RED, 2) + (know() || won ? D.frac(XC + 18.4, hook - 0.6, d.k, m, 3.8, '#ffffff') : K.txt(XC + 18.4, f2(hook + 1.9), '?', 5.4, '#ffffff'));
        if (hang) s += D.line(XC + 6, sy - 0.6, XC + WG / 2, held === 'swimmer' ? sy : hook, '#ffffff', 0.7);
        s += '<g' + (under ? ' opacity=".55"' : '') + '>' + swimmer(who[0], XC, sy, { turn: turn, shades: won && act && act.done, goo: act && act.done && act.up >= 1 && kf < top - 1e-6 ? c2 : '' }) + '</g>';
        if (act && !won && act.up >= 1 && kf > top + 1e-6) s += D.pic('💫', XC, sy - 11, 7);
        if (won && act && act.done) s += D.line(XC - 6, 27, XC - 3, yOf(0.08), '#ffffff', 1.3) + D.line(XC - 6, 27, XC - 3, yOf(0.08), RED, 1.3, 'stroke-dasharray="1.500 1.500"');
        memo.done.forEach(function (q, k) { var x = [7, 16, 84, 93, 7][k] || 93, y = 122; s += D.path('M' + (x - 3) + ' ' + (y - 9) + 'h6l-.7 9h-4.600z', q[1], 'stroke="#ffffff" stroke-width=".6"') + D.pic(q[0], x, y - 11.4, 5.6); });
        if (!act && !won) {
          if (!wig && d.m === 2 && r.den !== 2) s += '<g class="k-glow">' + D.arrow(9, by + 9, 9, by + 21, point, 1.5) + '</g>';
          else if (!d.k && (both || X.solo)) s += '<g class="k-glow">' + D.arrow(XC, hook - 11, XC, hook - 23, point, 1.5) + '</g>';
        }
        Vs.set(s);
      },
      point: function () { if (act || held || !(X.teach >= 2 || X.help || X.teach >= 1 && !d.k)) return null; if (!(fitA() && fitB())) return [9, cordY(d.m) + 2]; return d.k * r.den === r.num * d.m ? null : [XC + 2, yOf(d.k / d.m) + 1]; },
      miss: function () {
        X.say('Here it comes!');
        play(function () {
          var kf = d.k / d.m, low = kf < top, fits = fitA() && fitB(); sound('no');
          if (low) { fx.boom(st, 'bubble', XC, yOf(kf), { n: 14 }); settle(700, function () { sound('toot'); fx.boom(st, 'splash', XC, yOf(top), { n: 22, colors: [colorB(), P.light(colorB(), 0.4), '#ffffff'] }); }); }
          else settle(520, function () { sound('chop'); fx.shake(st, 1); fx.boom(st, 'splash', XC, yOf(top), { n: 34, size: 1.2, colors: [colorB(), P.light(colorB(), 0.4), '#ffffff'] }); });
          X.say(X.solo ? (low ? 'Blub! The ' + who[1] + ' went under.' : 'Splash! That was a long way down.') : (low ? 'Blub! The ' + who[1] + ' went under. ' : 'Splash! A long way down. ') + (fits ? 'Count the pieces again.' : 'Do the marks fit both glasses?'));
        });
        X.later(8600, function () { ids += 1; act = null; X.say(X.askFor()); });
      },
      win: function () {
        var end = X.index === X.total - 1; X.say('Here it comes!');
        play(function () {
          memo.done.push([who[0], colorB()]); sound('ding'); fx.boom(st, 'confetti', XC, yOf(top), { n: 36 }); fx.punch(st, XC, 60, 1.05); X.say('{' + d.k + '/' + d.m + '} cup. ' + (end ? 'Pool party!' : ['Slurp!', 'The ' + who[1] + ' floats!', 'Just right!', 'Ahh, lovely!'][X.index % 4])); if (end) fx.finale(X, [colorA(), colorB(), '#ffffff', '#ffd45c']);
        });
      }
    };
  };
})();
