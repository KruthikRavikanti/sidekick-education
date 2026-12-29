/* Sidekick game shell: stopmotion. Stop Motion, a shoebox film set under a desk lamp (grade 5). It sits on core.js, look.js, pieces.js.
   The star is Lump, a lump of clay. One snap of the camera is one step, and every step is the same size. The film really plays at the end.
     tiles: 3, snaps: 4                    3 tiles in 4 snaps: cut the tiles, drag Lump one step, shout Action. 3 ÷ 4 = 3/4 of a tile each.
                                           trap: [4, 3]  (4 parts of a tile cut in 3: 4/3, the numbers swapped)        cut: 4  the tiles are cut already
     tiles: 4, step: 3                     every step is 1/3 of a tile. Pull out enough film. 4 ÷ 1/3 = 12.
                                           trap: the number of film squares the slip gives      bare: true  only the first tile shows its cuts
   goal: '🥧'  what stands at the end        Round keys: those above; cuts (the choices), teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), clay (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, sound = K.sound, INK = '#3a2340';
  var no = function (t) { K.fail('stopmotion', t); }, clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; };
  var CLAY = ['#ff6b5e', '#ff9f3f', '#ffd23f', '#6fc95a', '#4da6ff', '#a97bff'];

  // Director Olive: an olive with a beret and opinions
  var olive = function (m) {
    var g = P.grad(['#d5e07a', '#9fb23c', '#6f8226'], 'ball'); return g.def + '<path d="M12 104q4 -20 38 -20t38 20z" fill="#2c2240"/><path d="M38 84l12 9 12 -9 -4 14h-16z" fill="#ff5d73"/><ellipse cx="50" cy="54" rx="35" ry="33" fill="' + g.url + '"/><ellipse cx="36" cy="38" rx="9" ry="5" fill="#fff" opacity=".4" transform="rotate(-28 36 38)"/><path d="M20 29q8 -20 34 -18 26 1 28 15 -8 9 -31 8 -20 -1 -31 -5z" fill="#2c2240"/><path d="M52 11q-1 -6 4 -8" stroke="#2c2240" stroke-width="4" stroke-linecap="round" fill="none"/>'
      + (m === 'yay' ? '<path d="M30 52q6 -8 13 0M57 52q6 -8 13 0" fill="none" stroke="#2c2240" stroke-width="4" stroke-linecap="round"/>' : '<circle cx="37" cy="51" r="7.500" fill="#fff"/><circle cx="63" cy="51" r="7.500" fill="#fff"/><circle cx="' + (m === 'oh' ? 36 : 39) + '" cy="' + (m === 'oh' ? 49 : 52) + '" r="3.800" fill="#2c2240"/><circle cx="' + (m === 'oh' ? 62 : 65) + '" cy="' + (m === 'oh' ? 49 : 52) + '" r="3.800" fill="#2c2240"/>' + (m === 'oh' ? '' : '<path d="M29 41l14 2M71 41l-14 2" stroke="#2c2240" stroke-width="3.200" stroke-linecap="round"/>'))
      + '<path d="M50 63q-7 -6 -16 0 -4 3 -8 -1 3 9 12 8 8 0 12 -5 4 5 12 5 9 1 12 -8 -4 4 -8 1 -9 -6 -16 0z" fill="#2c2240"/>' + (m === 'oh' ? '<ellipse cx="50" cy="76" rx="4" ry="4.500" fill="#7a2f3a"/>' : '<path d="M42 74q8 ' + (m === 'yay' ? 9 : 4) + ' 16 0" fill="' + (m === 'yay' ? '#ff8fa3' : 'none') + '" stroke="#7a2f3a" stroke-width="2.600" stroke-linecap="round"/>');
  };
  // Lump. Feet on (x, y), about 13 high. q: squash (0 flat, 1 normal). born: 0 a ball of clay, 1 feet, 2 eyes, 3 a smile
  var lump = function (x, y, s, c, o) {
    o = o || {}; var b = o.born == null ? 3 : o.born, q = o.q == null ? 1 : o.q, g = P.grad([P.light(c, 0.5), c, P.dark(c, 0.24)], 'ball'), k = P.dark(c, 0.3), m = o.mood || '', t = '';
    if (b > 0) t += D.oval(-2.700, -0.7, 2.300, 1.300, k) + D.oval(2.700, -0.7, 2.300, 1.300, k);
    t += '<path d="M-5.400 -1.200Q-7.200 -6 -4.600 -9.600 -2.600 -12.800 .6 -12.200 4.800 -12 5.700 -8 6.900 -3.600 5 -1.200 .2 .6 -5.400 -1.200z" fill="' + g.url + '"/><g fill="none" stroke="' + k + '" stroke-width=".3" opacity=".45"><path d="M2.700 -3.600q1.600 -.6 1.800 -2M2.400 -4.500q1.200 -.5 1.300 -1.600M-4.600 -4.200q.2 1.500 1.700 1.900M-3.800 -4.600q.1 1 1.100 1.300"/></g>' + D.oval(-2.400, -10.200, 1.500, 0.8, '#fff', 'opacity=".5" transform="rotate(-26 -2.400 -10.200)"');
    if (b > 1) t += D.circ(-1.300, -8, 1.900, '#fff') + D.circ(2.900, -8.200, 1.600, '#fff') + (m === 'sad' ? D.circ(-1.300, -7.200, 0.95, INK) + D.circ(2.900, -7.500, 0.85, INK) : m === 'wow' ? D.circ(-1.200, -8.500, 0.7, INK) + D.circ(3, -8.700, 0.65, INK) : D.circ(-0.7, -8, 1, INK) + D.circ(3.400, -8.200, 0.9, INK));
    if (b > 2) t += m === 'sad' ? '<path d="M-.4 -4.200q1.300 -1.300 2.600 0" fill="none" stroke="' + INK + '" stroke-width=".7" stroke-linecap="round"/>' : m === 'wow' ? D.oval(1, -4.300, 0.9, 1.200, '#7a2f3a') : '<path d="M-1 -5q2 .7 4 -.2 -.3 2.600 -2 2.700t-2 -2.500z" fill="#7a2f3a"/><path d="M.2 -3.100q.9 -.7 1.600 0 -.8 .6 -1.600 0z" fill="#ff8fa3"/>';
    if (o.hat) t += '<g transform="rotate(8 .5 -12)"><rect x="-3.400" y="-12.900" width="7.800" height="1.100" rx=".5" fill="' + INK + '"/><rect x="-2" y="-17.300" width="5" height="4.900" rx=".5" fill="' + INK + '"/><rect x="-2" y="-13.900" width="5" height="1.100" fill="#ff5d73"/></g>';
    return g.def + '<g transform="translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') rotate(' + (o.turn || 0) + ') scale(' + (s * (2 - q)).toFixed(3) + ' ' + (s * q).toFixed(3) + ')">' + D.oval(0, 0, 5.600, 0.8, 'rgba(20,10,35,.28)') + t + '</g>';
  };

  K.look('stopmotion', { world: 'night|none|0||pluck|-1', host: '🎬', fx: 'chomp', face: olive, art: function (p) {
    var T = p.T, t = p.top, w = P.grad(['#2a2350', '#4a3a78', '#7a5a8c']), d = P.grad(['#c98a52', '#a8683a', '#7e4a28']), s = w.def + d.def + D.rect(0, 0, 100, T, w.url), i;
    for (i = 0; i < 9; i++) s += D.rect(i * 12, 0, 5, t + 44, 'rgba(255,255,255,.035)');
    // a window with a moon, a shelf with paint pots, a pinned sketch
    s += D.rect(63, 3, 25, 17, '#141a3e', 1.500, 'stroke="#d9a066" stroke-width="1.400"') + P.moon(81, 9, 2.600) + D.line(75.500, 3, 75.500, 20, '#d9a066', 0.9); for (i = 0; i < 9; i++) s += D.circ(65 + p.rnd() * 21, 5 + p.rnd() * 13, 0.3, '#fff');
    // the desk
    s += D.rect(0, t + 40, 100, T, d.url) + D.rect(0, t + 40, 100, 1.300, '#e2ab74'); for (i = 0; i < 7; i++) s += D.path('M0 ' + (t + 50 + i * 12) + 'q25 ' + (i % 2 ? 3 : -3) + ' 50 0t50 0', 'none', 'stroke="#6b3d1f" stroke-width=".35" opacity=".5"');
    // the lamp and its light
    s += D.poly([[13, t + 1], [27, t - 4], [96, t + 66], [2, t + 66]], '#fff3c4', 'opacity=".16"') + D.path('M4 ' + (t + 40) + 'L5 ' + (t + 8) + 'L16 ' + (t - 8), 'none', 'stroke="#ff7a59" stroke-width="1.700"') + D.circ(5, t + 8, 1.500, '#ffb199') + D.path('M13 ' + (t - 11) + 'l7.500 -3.500 8 9.500q-7 6.500 -15.500 5z', '#ff7a59') + D.oval(20.500, t - 1.300, 7.600, 2.200, '#fff3b0', 'transform="rotate(-24 20.500 ' + (t - 1.300) + ')"');
    return s;
  } });

  // the painted cardboard at the back of the set: a new one for every scene
  var BACK = [
    function () { return ['#9edcf7', '#e8f8ff', P.sun(74, 35, 3.300) + P.cloud(26, 34, 0.7) + D.path('M4 58V50q18 -9 36 -1t56 -3V58z', '#8ccf6c') + P.tree(18, 57, 0.7) + P.tree(66, 57, 0.6)]; },
    function () { return ['#ffb48a', '#ffe6b0', P.tower(20, 58, 10, 18, '#c4668a', 0.6, 3) + P.tower(34, 58, 8, 13, '#8f5aa8', 0.6, 8) + P.tower(66, 58, 11, 21, '#7a5ab0', 0.6, 5) + P.tower(80, 58, 9, 14, '#c4668a', 0.6, 12)]; },
    function () { return ['#7fe0e6', '#d8fbf2', P.water(4, 50, 92, 8, '#35a7cf') + P.boat(68, 51, 0.7) + P.sun(24, 35, 3)]; },
    function () { return ['#1f1b57', '#5a3f9c', P.moon(74, 37, 4) + [12, 22, 33, 41, 52, 60, 86, 90].map(function (x, i) { return D.circ(x, 30 + i * 13 % 17, 0.5, '#fff'); }).join('') + D.path('M4 58v-5q20 -5 40 0t52 -1V58z', '#b9a7e0')]; },
    function () { var s = '', i; for (i = 0; i < 12; i++) s += D.rect(4 + i * 7.700, 26, 4, 32, '#a51c3c'); return ['#d9304f', '#ff6b7d', s + D.path('M4 26h92v3.500q-7.700 4 -15.300 0t-15.400 0 -15.300 0 -15.300 0 -15.400 0 -15.300 0z', '#ffd23f')]; }
  ];
  var run = function (X, ms, step, done) { if (fx.calm) { step(1); if (done) done(); return; } var t0 = null, mine = X.wave, tick = function (t) { if (!X.stage.el.isConnected || mine !== X.wave) return; if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / ms); step(k); if (k < 1) window.requestAnimationFrame(tick); else if (done) done(); }; window.requestAnimationFrame(tick); };
  var gcd = function (a, b) { return b ? gcd(b, a % b) : a; }, F = function (a, b) { return a % b ? a + '/' + b : String(a / b); };
  var GOAL = { '🥧': 'pie', '🎩': 'top hat', '🛹': 'board', '🍩': 'donut', '🏆': 'trophy', '🧦': 'sock', '🎂': 'cake', '🪀': 'yo-yo' };

  S.shell.add('stopmotion', function (spec) {
    // fractions in the words look the way a child writes them: one number above the other
    var pile = function (t) { return typeof t === 'string' ? t.replace(/(^|[^{\d\/])(\d+)\/(\d+)(?![\d\/}])/g, '$1{$2/$3}') : Array.isArray(t) ? t.map(pile) : t && t.say ? Object.assign({}, t, { say: pile(t.say) }) : t; };
    var stacked = function (c) { ['ask', 'win', 'why', 'how', 'lesson'].forEach(function (k) { var f = c[k]; if (f) c[k] = typeof f === 'function' ? function (G) { return pile(f.call(c, G)); } : pile(f); }); var tidy = function (o) { ['ask', 'hint', 'hints', 'why', 'win'].forEach(function (k) { if (o[k]) o[k] = pile(o[k]); }); (o.alt || []).forEach(tidy); }; tidy(spec); (spec.rounds || []).forEach(tidy); return c; };
    return K.build('stopmotion', spec, stacked({
      picks: ['🔴', '🟠', '🟡', '🟢', '🔵', '🟣'], pickKey: 'clay', pickLabel: 'Pick this clay', lines: ['Pick your clay!', 'Tap the clay 3 times. Make a movie star!'], intro: 'Pick your clay. Then shape a star.', host: '🎬', hostLabel: 'Director Olive', emoji: '🎬', done: 'What a movie!', last: 'Last scene! Then the whole movie plays.', askSize: 4.4, cheerAt: [50, 108], finale: 9000,
      read: function (o, nm) {
        var r; if (!int(o.tiles, 1, 6)) no(nm + ' needs `tiles` (1 to 6)'); r = { w: o.tiles, goal: o.goal || '🥧' };
        if (o.step) { r.kind = 'film'; r.c = o.step; r.ans = o.tiles * o.step; r.trap = o.trap; r.bare = !!o.bare; if (!int(o.step, 2, 8) || r.ans > 20) no(nm + ' needs `step` (2 to 8, for 1/step of a tile) and at most 20 snaps'); if (!int(o.trap, 1, 20) || o.trap === r.ans) no(nm + ' needs a `trap`, another number of squares'); return r; }
        r.kind = 'step'; r.n = o.snaps; r.cut = o.cut || 0; r.cuts = o.cuts || [2, 3, 4, 5, 6]; r.trap = o.trap; if (!int(o.snaps, 2, 8)) no(nm + ' needs `snaps` (2 to 8) or `step`'); var g = gcd(r.w, r.n); r.ans = r.cut ? [r.w * r.cut / r.n, r.cut] : r.cuts.indexOf(r.n) >= 0 ? [r.w, r.n] : [r.w / g, r.n / g];
        if (r.ans[0] % 1 || (!r.cut && r.cuts.indexOf(r.ans[1]) < 0)) no(nm + ': these tiles cannot be cut to fit ' + r.n + ' equal steps'); if (!Array.isArray(o.trap) || !int(o.trap[0], 1, 20) || (r.cut ? o.trap[1] !== r.cut : r.cuts.indexOf(o.trap[1]) < 0) || o.trap[0] * r.n === r.w * o.trap[1]) no(nm + ' needs a `trap` [parts, cut] that is another step'); return r;
      },
      data: function (G) { return G.r.kind === 'film' ? { n: 0 } : { cut: G.r.cut || 1, k: 0 }; },
      say: function (G) { return G.r.kind === 'film' ? 'Pull out one film square for every step.' : G.r.cut ? 'Drag Lump one step. All his steps will be that size.' : 'Cut the tiles. Then drag Lump one step.'; },
      ask: function (G) { var r = G.r, g = GOAL[r.goal] || 'goal'; return r.kind === 'film' ? 'The ' + g + ' is ' + r.w + ' tiles away. Each step is 1/' + r.c + ' tile. How much film?' : 'The ' + g + ' is ' + r.w + ' tiles away. We have ' + r.n + ' snaps. How big is a step?'; },
      action: 'Action!',
      win: function (G) { var r = G.r, a = F(r.w, r.n), q = gcd(r.w, r.n); return r.kind === 'film' ? r.w + ' ÷ 1/' + r.c + ' = ' + r.ans + '. Every tile takes ' + r.c + ' steps.' : r.w + ' ÷ ' + r.n + ' = ' + r.w + '/' + r.n + (q > 1 ? ', and that is ' + F(r.w / q, r.n / q) : '') + ' of a tile each step.'; },
      why: function (G) { var r = G.r; return r.kind === 'film' ? 'Small steps need more film, not less. One tile takes ' + r.c + ' steps.' : r.trap[0] === r.n && r.trap[1] === r.w ? F(r.n, r.w) + ' is ' + r.n + ' tiles for ' + r.w + ' snaps. We have ' + r.w + ' tiles for ' + r.n + ' snaps.' : r.n + ' steps of ' + F(r.trap[0], r.trap[1]) + ' make ' + F(r.n * r.trap[0], r.trap[1]) + ' tiles. The set has ' + r.w + '.'; },
      steps: function (G, slip) { var r = G.r, v = slip ? r.trap : r.ans, out = []; if (r.kind === 'film') { if (Math.floor(v / 5)) out.push({ tap: 'five', times: Math.floor(v / 5) }); if (v % 5) out.push({ tap: 'one', times: v % 5 }); return out; } if (!r.cut) out.push({ tap: 'cut' + v[1] }); out.push({ tap: 'more', times: v[0] }); return out; },
      how: function (G) { var r = G.r; return r.kind === 'film' ? ['One film square is one snap. One snap is one step.', { at: 2, say: 'Pull out film until Lump can reach the ' + (GOAL[r.goal] || 'goal') + '.' }] : ['Every snap is one step. All steps are the same.', { at: 1, say: (r.cut ? '' : 'The tiles are cut. ') + 'Now drag Lump one step.' }]; },
      lesson: function (G) {
        var r = G.r, c, all; if (r.kind === 'film') return ['Look at one tile. It takes ' + r.c + ' steps.', { at: Math.floor(r.ans / 5), say: r.w + ' tiles take ' + r.w + ' × ' + r.c + ' = ' + r.ans + ' steps.' }];
        c = r.ans[1]; all = r.w * c; return ['Cut every tile into ' + c + ' parts. ' + r.w + ' tiles make ' + all + ' parts.', { at: r.cut ? 1 : 2, say: 'Share ' + all + ' parts: ' + all + ' ÷ ' + r.n + ' = ' + r.ans[0] + ' for each step.' }, { at: 20, say: 'So ' + r.w + ' ÷ ' + r.n + ' is ' + F(r.ans[0], c) + ' of a tile.' }];
      },
      check: function (r, d) { return r.kind === 'film' ? d.n === r.ans : d.k * r.n === r.w * d.cut; }, trap: function (r, d) { return r.kind === 'film' ? d.n === r.trap : d.k * r.trap[1] === r.trap[0] * d.cut; }, ready: function (r, d) { return r.kind === 'film' ? d.n > 0 : d.k > 0; },
      scene: function (X) { var say = X.say; X.say = function (t) { say(pile(t)); }; return scene(X); }
    }));
  });

  var scene = function (X) {
    var r = X.r, d = X.d, st = X.stage, film = r.kind === 'film', B = K.view(X, 0, 24, 100, 100, 3, true), M = K.view(X, 0, 24, 100, 100, 5, true), Z = K.view(X, 0, 24, 100, 100, 30, true), X0 = 13, TW = 65 / r.w, FY = 60, shot = null, born = 0, movie = null, C = function () { return CLAY[X.memo.kind]; }, hat = X.memo.hat && X.index > 1;
    var N = function () { return film ? d.n : r.n; }, stepOf = function () { return film ? 1 / r.c : d.k / d.cut; }, sx = function (v) { return X0 + v * TW; }, EDGE = 87;
    X.play({ html: '<div style="width:100%;height:100%"></div>', w: 60, h: 50, x: 50, y: 66, label: 'The lump of clay', hand: [62, 72], onTap: function (n) { born = n; fx.boom(st, 'star', 50, 62, { n: 8 + n * 5, colors: [C(), '#fff3b0'] }); if (n === 3) fx.boom(st, 'confetti', 50, 70, { n: 40 }); } });
    var touched = function () { shot = null; movie = null; Z.set(''); };

    // ---- hands
    if (film) {
      X.key('less', '− 1', 53, 14, false, 'One square less', function () { if (d.n < 1) { sound('no'); return; } touched(); d.n -= 1; d.moved = d.n > 0; sound('tick'); }, 4.6, 112, 11); X.key('one', '+ 1', 69, 14, false, 'One more square', function () { add(1); }, 4.6, 112, 11); X.key('five', '+ 5', 87, 18, true, 'Five more squares', function () { add(5); }, 5, 112, 11);
      K.touch(st, { x: 3, y: 73, w: 94, h: 25, z: 8, on: function () { return X.started() && !X.won(); }, value: function () { return d.n; }, want: function (x, y) { var c = Math.floor((x - 5) / 9), row = y > 85.500 ? 1 : 0; return clamp(row * 10 + clamp(c, 0, 9) + 1, 0, 20); }, set: function (v) { X.wave += 1; touched(); d.n = v; d.moved = true; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
    } else {
      if (!r.cut) r.cuts.forEach(function (c, i) { var q = X.key('cut' + c, '<svg viewBox="0 0 12 10" style="width:10cqw;height:8.300cqw;display:block">' + cutPic(c) + '</svg>', 38 + i * 12.600, 11.600, false, 'Cut every tile into ' + c + ' parts', function () { if (d.cut === c) return; touched(); d.cut = c; d.k = 0; d.moved = true; sound('chop'); for (var j = 0; j < r.w; j++) fx.boom(st, 'dust', sx(j + 0.5), FY, { n: 5, colors: ['#ffe9c4', '#d8a868'] }); }, 4, 94.500, 11); return q; });
      X.key('fewer', '◀', 18.500, 15, false, 'A smaller step', function () { if (d.k < 1) { sound('no'); return; } touched(); d.k -= 1; d.moved = true; sound('tick'); }, 5, r.cut ? 104 : 111, 11.500); X.key('more', '▶', 81.500, 15, false, 'A bigger step', function () { if (d.k >= 20 || d.k + 1 > (r.w + 1) * d.cut) { sound('no'); return; } touched(); d.k += 1; d.moved = true; sound('tick'); }, 5, r.cut ? 104 : 111, 11.500);
      K.touch(st, { x: 5, y: 38, w: 88, h: 32, z: 8, dir: 'h', on: function () { return X.started() && !X.won() && !shot; }, at: function () { return [sx(stepOf()), FY + 4.500]; }, value: function () { return d.k; }, want: function (x) { return clamp(Math.round((x - X0) / TW * d.cut), 0, Math.min(20, r.w * d.cut)); }, set: function (v) { X.wave += 1; touched(); d.k = v; d.moved = true; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
    }
    function add(v) { if (d.n + v > 20) { sound('no'); return; } touched(); d.n += v; d.moved = true; sound(v > 1 ? 'pop' : 'tick'); }
    function cutPic(c) { var s = D.rect(0.5, 1, 11, 5, '#ffcf8a', 0.7, 'stroke="#8a5a2c" stroke-width=".5"'), i; for (i = 1; i < c; i++) s += D.line(0.5 + 11 * i / c, 1, 0.5 + 11 * i / c, 6, '#8a5a2c', 0.6); return s + '<text x="6" y="9.900" font-size="3.900" font-weight="700" text-anchor="middle" fill="#4a1c04" font-family="Fredoka,sans-serif">' + c + '</text>'; }

    // ---- the set
    var back = function (k) { var b = BACK[k % BACK.length](), g = P.grad([b[0], b[1]]); return g.def + '<svg x="4" y="26" width="92" height="33" viewBox="4 26 92 33">' + D.rect(4, 26, 92, 33, g.url) + b[2] + '</svg>'; };
    var tag = function (x, y, a, b) { var w = 12; x = clamp(x, 8, 92); return D.rect(x - w / 2, y - 4.700, w, 9.400, '#fffaf0', 2, 'stroke="' + INK + '" stroke-width=".5"') + (a % b ? D.frac(x, y - 0.2, a, b, 3.700, INK) : K.txt(x, y + 1.700, a / b, 5, INK)); };
    var set = function () {
      var s = D.rect(2, 24.300, 96, 37, '#8a5a34', 2) + back(X.index), i, j, c = film ? r.c : d.cut, g = P.grad(['#ffd79a', '#f0b566']), w = P.grad(['#b9773f', '#8a5228']);
      s += g.def + w.def + D.rect(4, FY - 1, EDGE - 4, 8, w.url, 0.8) + D.rect(4, FY - 1, EDGE - 4, 1, '#e2ab74', 0.4);
      for (i = 0; i < r.w; i++) { s += D.rect(sx(i) + 0.25, FY, TW - 0.5, 5.800, g.url, 0.7, 'stroke="#8a5a2c" stroke-width=".45"'); if (!film || !r.bare || i === 0 || X.help || X.won()) for (j = 1; j < c; j++) s += D.line(sx(i + j / c), FY + 0.4, sx(i + j / c), FY + 5.400, '#a5652c', 0.45, 'stroke-dasharray=".9 .5"'); }
      for (i = 0; i <= r.w; i++) s += K.txt(sx(i), FY + 11.300, i, 4.200, '#fff3dc'); s += K.txt(sx(r.w) + 3, FY + 11.300, r.w > 1 ? 'tiles' : 'tile', 3.200, '#ffe0b0', 'start');
      // the edge of the table and the mug of cocoa under it
      s += D.path('M89.500 63h8v6.500q0 2 -2 2h-4q-2 0 -2 -2z', '#ff7a59') + D.oval(93.500, 63, 4, 1.100, '#6b3d1f') + D.path('M89.500 64.500q-2.600 .4 -2 2.600 .5 1.700 2 1.500', 'none', 'stroke="#ff7a59" stroke-width=".9"');
      return s + D.pic(r.goal, sx(r.w) + 1, FY - 5.400, 10);
    };
    // the step the child chose, as a hop with its size on it
    var hop = function (a, b, c, wd) { var x1 = sx(a), x2 = sx(b), h = Math.min(9, 3 + (x2 - x1) * 0.28); return D.path('M' + x1 + ' ' + (FY - 0.6) + 'Q' + (x1 + x2) / 2 + ' ' + (FY - 0.6 - h * 2) + ' ' + x2 + ' ' + (FY - 0.6), 'none', 'stroke="' + c + '" stroke-width="' + (wd || 0.9) + '" stroke-dasharray="1.500 1.100"'); };
    // the film: one square for every snap
    var cell = function (x, y, w, h, i) {
      var s = D.rect(x, y, w, h, '#241a33') + D.rect(x + 0.5, y + 2, w - 1, h - 4, i < 0 ? '#3b2f4e' : '#fff6e0', 0.5), k; for (k = 0; k < 4; k++) s += D.rect(x + (k + 0.3) * w / 4, y + 0.5, w * 0.1, 0.9, '#fff6e0', 0.2) + D.rect(x + (k + 0.3) * w / 4, y + h - 1.400, w * 0.1, 0.9, '#fff6e0', 0.2);
      if (i >= 0 && shot && i < shot.done) { var v = (i + 1) * stepOf(), off = sx(v) > EDGE; s += D.rect(x + 0.5, y + h - 3.300, w - 1, 1.300, '#e0a45c') + (off ? D.pic('💦', x + w / 2, y + h / 2, h * 0.55) : lump(x + 1.600 + clamp(v / r.w, 0, 1) * (w - 3.200), y + h - 3, 0.36 * Math.min(1, w / 9), C(), { hat: hat })); } else if (i >= 0) s += K.txt(x + w / 2, y + h / 2 + 1.300, i + 1, 3.600, '#c9b48c');
      return s;
    };
    var strip = function () {
      var s = '', i; if (film) { s += D.rect(3, 73, 94, 25, 'rgba(36,26,51,.35)', 2); for (i = 0; i < 20; i++) s += i < d.n ? cell(5 + i % 10 * 9, 74.300 + Math.floor(i / 10) * 11.600, 9, 10.800, i) : D.rect(5.600 + i % 10 * 9, 75.300 + Math.floor(i / 10) * 11.600, 7.800, 8.800, 'none', 0.8, 'stroke="rgba(255,240,215,.35)" stroke-width=".35" stroke-dasharray="1 .9"'); if (!d.n) s += K.txt(50, 87.300, 'pull film out here', 4.400, '#ffe9c4'); return s; }
      var w = Math.min(11, 56 / r.n), x0 = 41 + (56 - w * r.n) / 2; for (i = 0; i < r.n; i++) s += cell(x0 + i * w, 74.500, w, 12.500, i); return s;
    };
    var clapper = function (x, y, w) {
      var s = '', i, t = film ? r.w + ' ÷ ' : r.w + ' ÷ ' + r.n, on = X.won(); s += D.rect(x, y + 3.400, w, 11, INK, 1.200) + '<g transform="rotate(' + (shot && !shot.done ? -9 : -3) + ' ' + x + ' ' + (y + 3) + ')">' + D.rect(x, y, w, 3.200, '#fff6e0', 0.5); for (i = 0; i < 5; i++) s += D.poly([[x + 1.500 + i * w / 5, y], [x + 4 + i * w / 5, y], [x + 2.500 + i * w / 5, y + 3.200], [x + i * w / 5, y + 3.200]], INK); s += '</g>';
      if (film) return s + K.txt(x + 3, y + 11, t, 5, '#ffffff', 'start') + D.frac(x + 17, y + 9.300, 1, r.c, 3.700, '#ffd23f') + K.txt(x + 20.500, y + 11, on ? '= ' + r.ans : '= ?', 5, on ? '#8ef0b0' : '#ffffff', 'start');
      return s + K.txt(x + 3, y + 11, t, 5.200, '#ffffff', 'start') + (on ? K.txt(x + 18.500, y + 11, '=', 5.200, '#8ef0b0', 'start') + D.frac(x + 27, y + 9.300, r.w, r.n, 3.900, '#8ef0b0') : K.txt(x + 18.500, y + 11, '= ?', 5.200, '#ffffff', 'start'));
    };
    var finder = function () { var s = '', c = shot && !shot.end ? '#ff3b4e' : '#ffffff', n = N(); [[6, 28, 1, 1], [94, 28, -1, 1], [6, 56, 1, -1], [94, 56, -1, -1]].forEach(function (q) { s += D.path('M' + q[0] + ' ' + (q[1] + q[3] * 4) + 'V' + q[1] + 'H' + (q[0] + q[2] * 5), 'none', 'stroke="' + c + '" stroke-width=".7" opacity=".9"'); }); if (shot && n) s += D.rect(38, 27.300, 24, 5.200, 'rgba(36,26,51,.8)', 2.600) + D.circ(41.500, 29.900, 1.100, '#ff3b4e', 'class="k-glow"') + K.txt(51.500, 31.200, 'snap ' + Math.min(n, shot.done + (shot.end ? 0 : 1)), 3.600, '#ffffff'); return s; };
    var still = function () {
      var s = set() + strip(); s += film ? clapper(4, 101.500, 36) : clapper(4, 72.300, 34);
      if (!film) { if (!r.cut) s += D.rect(3.500, 88.800, 93, 11.700, 'rgba(255,240,215,.22)', 2.400) + K.txt(17.800, 93.500, 'cut each', 3.700, '#fff3dc') + K.txt(17.800, 98, 'tile into', 3.700, '#fff3dc') + (d.cut > 1 ? D.rect(38 + r.cuts.indexOf(d.cut) * 12.600 - 6.700, 88.300, 13.400, 12.900, '#ffd23f', 3) : ''); var y = r.cut ? 104 : 111; s += D.rect(28.500, y - 5.800, 43, 11.600, '#fffaf0', 2.400, 'stroke="#c9a27c" stroke-width=".6"') + (d.k ? K.txt(31, y + 1.500, 'one step', 3.900, '#8a6a4a', 'start') + (d.k % d.cut ? D.frac(55.500, y - 0.4, d.k, d.cut, 4.300, INK) : K.txt(55.500, y + 1.900, d.k / d.cut, 6, INK)) + K.txt(60.500, y + 1.500, 'tile', 3.900, '#8a6a4a', 'start') : K.txt(50, y + 1.500, 'one step = ?', 4.400, '#8a6a4a')); }
      return s;
    };
    // where Lump is: waiting, or in the middle of a shot
    var actor = function () {
      var c = C(), s = '', v = stepOf(), i, t; 
      if (!shot) { if (X.won()) return lump(sx(r.w) - 1, FY + 0.4, 0.86, c, { hat: hat || r.goal === '🎩' }); if (film) return hop(0, 1 / r.c, '#ff5d73', 1) + tag(sx(1 / r.c) + 3, FY - 15.500, 1, r.c) + lump(X0, FY + 0.4, 0.86, c, { hat: hat }); return (d.k ? hop(0, v, '#ff5d73', 1.100) + '<g opacity=".4">' + lump(X0, FY + 0.4, 0.86, c, { hat: hat }) + '</g>' : '') + lump(sx(v), FY + 0.4, 0.86, c, { hat: hat }); }
      for (i = 0; i < shot.done; i++) if (sx(i * v) < EDGE) s += hop(i * v, Math.min((i + 1) * v, (EDGE + 6 - X0) / TW), i % 2 ? '#ffd23f' : '#ffffff', 0.9);
      if (shot.fell) { t = shot.fall; return s + (t < 1 ? lump(93.500, FY + t * 6 - 4 * (1 - t), 0.7, c, { mood: 'wow', turn: t * 40, hat: hat }) : lump(93.500, FY + 6.500, 0.6, c, { mood: 'wow', hat: hat }) + D.path('M89.500 64.500h8v5q0 2 -2 2h-4q-2 0 -2 -2z', '#ff7a59')); }
      if (shot.end) return s + lump(sx(shot.done * v), FY + 0.4, 0.86, c, { mood: X.won() ? '' : 'sad', hat: hat });
      var f = shot.f, a = shot.done * v, h = Math.sin(f * Math.PI); return s + lump(sx(a + v * f), FY + 0.4 - h * 8, 0.86, c, { q: f < 0.14 ? 0.8 : f > 0.9 ? 0.82 : 1.060, mood: f > 0.2 && f < 0.8 ? 'wow' : '', hat: hat });
    };
    // the shoot: hop, click, hop, click. A click is a small spark at the camera, never a flash over the whole stage: 5 a second is not safe for every child
    var shoot = function (after) {
      var n = N(), v = stepOf(), last = -1, ms = clamp(2600 / n, 190, 620), stop = n; while (stop > 1 && sx((stop - 1) * v) > EDGE) stop -= 1;
      shot = { done: 0, f: 0 }; run(X, stop * ms, function (k) {
        var q = k * stop, j = Math.min(stop, Math.floor(q)); if (j !== last) { last = j; if (j) { sound('tick'); fx.boom(st, 'spark', 90, 34, { n: 5, size: 0.7, colors: ['#ffffff', '#fff3b0'] }); } shot = { done: j, f: 0 }; B.set(still()); } shot.f = j < stop ? q - j : 0; M.set(actor() + finder());
      }, function () { if (sx(stop * v) > EDGE) { shot.fell = true; run(X, 380, function (k) { shot.fall = k * k; if (k === 1) { shot.done = n; shot.end = true; fx.boom(st, 'splash', 93.500, 62, { n: 26, colors: ['#6b3d1f', '#a5652c', '#fff3dc'] }); sound('no'); } M.set(actor() + finder()); }, function () { B.set(still()); after(); }); } else { shot.end = true; B.set(still()); M.set(actor() + finder()); after(); } });
    };
    // ---- the movie: every scene so far (only the newest one until the last round), on a screen with an audience
    var screen = function (sc, k, title) {
      var g = P.grad(['#fff6dc', '#e8d2a0']), v = 1 / sc.n, i = Math.min(sc.n - 1, Math.floor(k * sc.n)), f = k * sc.n - i, x = 20 + clamp((i + f) * v, 0, 1) * 55, flick = Math.floor(k * 30) % 7 ? 0 : 0.12, b = BACK[sc.i % BACK.length](), bg = P.grad([b[0], b[1]]), s = D.rect(0, 24, 100, 100, 'rgba(15,8,28,.86)') + D.poly([[50, 124], [8, 32], [92, 32]], '#fff3c4', 'opacity=".10"');
      s += g.def + bg.def + D.rect(8, 30, 84, 48, '#fff', 1.500) + '<svg x="9.500" y="31.500" width="81" height="45" viewBox="4 26 92 40" preserveAspectRatio="xMidYMid slice">' + D.rect(4, 26, 92, 33, bg.url) + b[2] + D.rect(4, 58, 92, 12, '#c98a52') + D.pic(sc.g, 82, 55, 9) + (title ? '' : lump(x, 60 - Math.sin(f * Math.PI) * 9, 1, sc.c, { hat: sc.hat || (sc.g === '🎩' && k > 0.96), q: f < 0.12 ? 0.82 : 1.050 })) + '</svg>' + D.rect(9.500, 31.500, 81, 45, '#7a4a10', 0, 'opacity="' + (0.13 + flick) + '"');
      if (title) s += D.rect(20, 43, 60, 20, 'rgba(36,26,51,.88)', 2) + K.txt(50, 52, title[0], 6.500, '#fff3b0') + K.txt(50, 59, title[1], 4.200, '#ffffff'); else s += D.line(24 + Math.floor(k * 40) * 7 % 50, 31.500, 24 + Math.floor(k * 40) * 7 % 50, 76.500, '#fff', 0.25, 'opacity=".5"');
      // the audience: one more toy for every scene
      var toys = ['🧸', '🤖', '🦖', '🪆', '🐙', '🦆'], j, m = Math.min(6, X.index + 2); for (j = 0; j < m; j++) s += D.pic(toys[j], 50 + (j - (m - 1) / 2) * 14.500, 95 - Math.abs(Math.sin(k * 14 + j * 1.700)) * 2, 13) + D.path('M' + (42.500 + (j - (m - 1) / 2) * 14.500) + ' 108v-6q0 -3 3 -3h9q3 0 3 3v6z', '#8f1d33');
      return s + D.rect(0, 106.500, 100, 18, '#5e1024');
    };
    var premiere = function () {
      var list = (X.memo.film || []).slice(0, X.total), all = X.index === X.total - 1 && !X.demo, show = all ? list : list.slice(-1), ms = all ? 1350 : 1700, n = show.length, lead = all ? 1500 : 0, tail = 1500, total = lead + n * ms + tail, seen = -1; if (!n) return;
      run(X, total, function (k) { var t = k * total - lead, i = Math.floor(t / ms); if (t < 0) movie = { svg: screen(show[0], (t + lead) / 4000, ['LUMP', 'the whole movie']) }; else if (i < n) { if (i !== seen) { seen = i; sound('pop'); } movie = { svg: screen(show[i], (t - i * ms) / ms) }; } else movie = { svg: screen(show[n - 1], 1, all ? ['THE END', 'made by you'] : ['SCENE ' + (X.index + 1), 'in the can!']) }; Z.set(movie.svg); }, function () { movie = null; shot = null; Z.set(''); X.draw(); });
    };
    return {
      draw: function () { if (!X.started()) { B.set(D.rect(12, 78, 76, 6, '#5b6488', 2) + D.rect(12, 78, 76, 1.600, '#8f9bb8', 1) + P.glow(50, 62, 36, '#fff3c4', 0.5)); M.set(lump(50, 80, 2.500 + born * 0.12, C(), { born: born, q: born ? 1 : 0.86 }) + (X.step() === 1 && born < 3 ? '' : '')); return; } B.set(still()); M.set(actor() + finder()); },
      point: function () { if (X.teach < 1 && !X.help) return null; if (film) return d.n >= r.ans ? null : d.n ? [88, 116] : [30, 82]; if (!r.cut && d.cut !== r.ans[1] && d.cut < 2) return X.teach > 1 || X.help ? [39 + r.cuts.indexOf(r.ans[1]) * 12.600, 97] : [50, 97]; return d.k ? null : [sx(r.w / r.n) - 2, FY + 1]; },
      miss: function () { var n = N(), v = stepOf(), far = n * v > r.w, one = function () { var up = film ? n : d.k * n, un = film ? r.c : d.cut, g = gcd(up % un || un, un), a = up < un || up % un === 0 ? F(up % un ? up / g : up, up % un ? un / g : un) : Math.floor(up / un) + ' ' + F(up % un / g, un / g); X.say(far ? n + ' steps go ' + a + ' tiles. That is past the ' + (GOAL[r.goal] || 'goal') + '.' : 'Cut! ' + n + (n > 1 ? ' steps go' : ' step goes') + ' only ' + a + (a === '1' ? ' tile.' : n * v < 1 ? ' of a tile.' : ' tiles.')); }; X.say('Lights. Camera. Action!'); shoot(one); if (fx.calm) one(); },
      win: function () { X.memo.film = (X.memo.film || []).slice(0, X.index); X.memo.film.push({ w: r.w, n: N(), g: r.goal, i: X.index, c: C(), hat: hat }); if (r.goal === '🎩') X.memo.hat = true; X.say('Lights. Camera. Action!'); shoot(function () { X.say(['Cut! Perfect. Lump ate the prop.', 'Cut! He will never take that off.', 'Cut! Olive is crying. Happy tears.', 'Cut! One take. Unheard of!', 'Cut! Now sit down. Here comes the movie.'][X.index % 5]); fx.boom(st, 'confetti', sx(r.w), 52, { n: 34 }); sound('yes'); X.sk.after(900, function () { if (X.stage.el.isConnected) premiere(); }); }); }
    };
  };
})();
