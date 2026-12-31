/* Sidekick game shell: shootout. Penalty Kicks, a foggy night game (grades 5 to 8). It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Two points on one line of the grid: the ball lies on the first, the goal pops up on the second. The child walks a pair of boots from the ball along the line,
   one square is one pace, and every pace sprays a bit of line: yellow up to 0, blue after it. Kick! flies exactly that far. The keeper (somebody in a bear suit)
   stands where the known slip lands, so the usual mistake drops into his gloves, on the wrong side of 0.
     from: [-4, 3], to: [2, 3]           one coordinate is the same in both. The answer and the slip make themselves (6, and 2 for "4 minus 2").
     from: [2, 1], to: [7, 1]            both on one side of 0: 5, and the slip is 9.
     trap: 3                             another slip, in paces.      q: 'How far from (−4, 3) to (2, 3)?' with ans and trap works too: the points are read from it.
     q: 'What is 7 − 12?', ans: -5, trap: 5, opts: [..]     any other short question: 4 answers hang in the goal (6 in the last round). The child pulls the ball toward one.
   The goal shows in round 1 (teach 2), only the grid in round 2 (teach 1). From round 3 on there is fog: only the grass around the boots can be seen, until a miss.
   Round keys: from, to (or q, ans), trap, opts, teach, ask, why, win, say, hint or hints, tag, teachMe.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, unit, keeper (an emoji, or the bear), balls (six emoji), sisters (rounds that only the lessons play), play (false: no warm-up), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, sound = K.sound, str = K.str, isNum = K.isNum, nice = K.nice, NEAR = '#ffd23f', FAR = '#4de1ff', INK = '#08211d', BOOT = '#ff4f8b', TOP = 35, LOW = 105;
  var no = function (t) { K.fail('shootout', t); }, neg = function (v) { return v < 0 ? '−' + -v : '' + v; }, pt = function (p) { return '(' + neg(p[0]) + ', ' + neg(p[1]) + ')'; }, lim = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  K.look('shootout', { sound: 'pluck|-2', fx: 'thud', sleek: { bg: ['#06201f', '#0c3a35'], acc: NEAR, acc2: FAR, light: false, pattern: 'none', crew: { style: 'cap', gear: 'phones', skin: '#8d5a3b', top: BOOT } }, art: function (p) {
    var t = p.top, T = p.T, sky = P.grad(['#04161c', '#0b3a44', '#1b6a63']), g = P.grad(['#2fa35c', '#1c8248', '#125c37']), s = sky.def + g.def + D.rect(0, 0, 100, t + TOP, sky.url), i, j;
    for (i = 0; i < 34; i++) s += D.circ(p.rnd() * 100, p.rnd() * (t - 4), 0.15 + p.rnd() * 0.25, '#ffffff', 'opacity=".7"');
    // four floodlights and the far stand
    [[9, 1], [91, -1]].forEach(function (q) { s += P.beam(q[0], t - 8, 50 + q[1] * 4, t + 84, 74, '#e9fff4') + D.line(q[0], t - 8, q[0] - q[1] * 1.5, t + TOP, '#2c5b5c', 1.1); for (i = 0; i < 3; i++) for (j = 0; j < 2; j++) s += D.circ(q[0] - 2.8 + i * 2.8, t - 9.6 + j * 2.8, 1.15, '#f6fff0'); s += P.glow(q[0], t - 8, 13, '#eafff2', 0.7); });
    s += D.path('M0 ' + (t + 21) + 'Q50 ' + (t + 15) + ' 100 ' + (t + 21) + 'V' + (t + TOP) + 'H0Z', '#0a2c33'); for (i = 0; i < 3; i++) s += D.path('M0 ' + (t + 24.5 + i * 3.4) + 'Q50 ' + (t + 20 + i * 3.8) + ' 100 ' + (t + 24.5 + i * 3.4), 'none', 'stroke="#164a50" stroke-width=".6"');
    s += D.rect(0, t + TOP, 100, T, g.url); for (i = 0; i < 7; i++) if (i % 2) s += D.rect(0, t + TOP + i * 10.2, 100, 10.2, '#ffffff', 0, 'opacity=".045"'); return s;
  } });

  // ------------------------------------------------------------ the things on the grass
  // one football boot from the side, its sole on (x, y), toes to the right (k = -1: to the left)
  var boot = function (x, y, k, c) { return '<g transform="translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') scale(' + k + ' 1)">' + D.path('M-2.500 -.9l.2 .9h.8l.2 -.9zM-.4 -.9l.2 .9h.8l.2 -.9zM2 -.9l.2 .9h.8l.2 -.9z', '#e8f3ef') + D.path('M-3 -8.400h3.800l.2 3.600q.8 .9 2.600 1.300 1.500 .5 1.200 2.700h-7.600q-.8 -2 -.4 -4z', c) + D.path('M-3 -8.400h3.800v1.700h-3.900z', '#ffffff') + D.path('M-3.300 -1.700h8.100l0 .9h-7.700z', P.dark(c, 0.4)) + D.path('M.9 -4.600l1.100 -.9M2 -3.900l1 -.9', 'none', 'stroke="#ffffff" stroke-width=".6"') + D.path('M-2.500 -2.200q1.600 -.2 2.400 -2.200', 'none', 'stroke="#ffffff" stroke-width=".7"') + '</g>'; };
  // the pair, with nobody in them. step: which one is in the air
  var pair = function (x, y, k, step, far) { return D.oval(x + 0.4, y + 0.6, 6.2, 1.6, 'rgba(0,20,10,.38)') + boot(x + 2.2 * k, y - 1.1 - (step === 1 ? 1.7 : 0), k, P.dark(BOOT, 0.22)) + boot(x - 1.8 * k, y + 0.5 - (step === 2 ? 1.7 : 0), k, BOOT); };
  // whoever is in the bear suit. pose: wait, jump, hug, sit
  var bear = function (x, y, s, pose, icon) {
    var up = pose === 'jump', f = '#a9693a', g = '#4de1ff', arm = function (k) { return D.path('M' + 2.6 * k + ' -5.400q' + (up ? 3.6 * k + ' -2.600 ' + 3.4 * k + ' -6.200' : pose === 'hug' ? 3.2 * k + ' 1.200 ' + -0.8 * k + ' 2.600' : 3 * k + ' .6 ' + 3.6 * k + ' 3.200'), 'none', 'stroke="' + P.dark(f, 0.12) + '" stroke-width="2.200"') + (up ? D.circ(6 * k, -12, 1.7, g) : pose === 'hug' ? D.circ(1.9 * k, -2.8, 1.6, g) : D.circ(6.2 * k, -2, 1.7, g)); };
    if (icon && icon !== '🐻') return P.at(x, y, s, D.oval(0, 0, 5, 1, 'rgba(0,0,0,.3)') + D.pic(icon, 0, -6, 13) + D.circ(-6, up ? -11 : -4, 1.8, g) + D.circ(6, up ? -11 : -4, 1.8, g));
    return P.at(x, y, s, D.oval(0, 0, 5, 1, 'rgba(0,0,0,.35)') + (pose === 'sit' ? D.line(-1.6, -1, -4.6, -0.6, f, 2.3) + D.line(1.6, -1, 4.6, -0.6, f, 2.3) : D.line(-1.6, -2, -2, -0.8, f, 2.3) + D.line(1.6, -2, 2, -0.8, f, 2.3)) + arm(-1) + D.rect(-3.4, -7, 6.8, 6.4, f, 2.8) + D.rect(-3.4, -6.6, 6.8, 3.4, BOOT, 1.2) + K.txt(-1.5, -4, '1', 2.8, '#ffffff') + D.line(1, -6.4, 1, -1, '#e8e2c8', 0.35, 'stroke-dasharray=".5 .4"') + D.rect(0.6, -6.6, 0.9, 1.2, '#e8e2c8', 0.3)
      + D.circ(-3.2, -13.2, 1.5, f) + D.circ(3.2, -13.2, 1.5, f) + D.circ(-3.2, -13.2, 0.8, '#e9b98c') + D.circ(3.2, -13.2, 0.8, '#e9b98c') + D.circ(0, -10.4, 4, f) + D.oval(0, -9.1, 2, 1.5, '#f0cfa4') + D.oval(0, -9.9, 0.8, 0.5, '#2a1712') + D.circ(-1.5, -11.3, 0.95, '#ffffff') + D.circ(1.5, -11.3, 0.95, '#ffffff') + D.circ(-1.5 + (up ? 0 : 0.25), up ? -11.8 : -11.2, 0.45, '#1a1010') + D.circ(1.5, up ? -11.8 : -11.4, 0.45, '#1a1010') + (pose === 'hug' ? D.path('M-1 -8.700q1 1 2 0', 'none', 'stroke="#2a1712" stroke-width=".45"') : up ? D.oval(0, -8.4, 0.5, 0.6, '#2a1712') : D.line(-0.8, -8.5, 0.8, -8.5, '#2a1712', 0.4)) + arm(1));
  };
  var goal = function (x, y, s, hit) { var i, z = '', b = hit ? 1.6 : 0; for (i = 0; i <= 6; i++) z += D.path('M' + (-7 + i * 2.33) + ' -9.400Q' + (-6 + i * 2) + ' ' + (-5 - b) + ' ' + (-7 + i * 2.33) + ' 0', 'none', 'stroke="#ffffff" stroke-width=".28" opacity=".8"'); for (i = 1; i < 5; i++) z += D.path('M-7 ' + (-9.4 + i * 1.9) + 'Q0 ' + (-9.4 + i * 1.9 - b * 1.5) + ' 7 ' + (-9.4 + i * 1.9), 'none', 'stroke="#ffffff" stroke-width=".28" opacity=".8"'); return P.at(x, y, s, D.oval(0, 0.3, 8, 1.2, 'rgba(0,0,0,.35)') + D.rect(-7, -9.4, 14, 9.4, 'rgba(8,33,29,.4)') + z + D.path('M-7.200 .2V-9.600H7.200V.2', 'none', 'stroke="#08211d" stroke-width="1.900"') + D.path('M-7.200 .2V-9.600H7.200V.2', 'none', 'stroke="#ffffff" stroke-width="1.300"')); };
  // the robot mower. It works nights, and it eats balls
  var mower = function (x, y, s, open) { return P.at(x, y, s, D.oval(0, 0.2, 7, 1.1, 'rgba(0,0,0,.35)') + D.circ(-4, -1.4, 1.5, '#1b2530') + D.circ(4, -1.4, 1.5, '#1b2530') + D.path('M-6.200 -1.800q-.6 -5 4 -5.600h4.600q4.200 .4 3.800 5.600z', '#ff8a2a') + D.path('M-6.200 -1.800q-.2 -1.800 .4 -3h12q.3 1.400 0 3z', '#e96d10') + D.circ(-3.2, -5.2, 1.3, '#0b1f2a') + D.circ(-3.4, -5.2, 0.6, '#8dffb0') + (open ? D.path('M-6.400 -3.800h4.200l-1 2.600h-3.300z', '#2a0f10') + D.path('M-6.200 -3.800l.6 .9 .6 -.9 .6 .9 .6 -.9 .6 .9 .6 -.9', '#ffffff') : D.line(-5.8, -2.8, -2.4, -2.8, '#8a3a00', 0.5)) + D.line(2.4, -7.4, 2.4, -9.6, '#1b2530', 0.4) + D.circ(2.4, -9.9, 0.6, '#ff4f4f')); };
  var plate = function (x, y, html, w, c, size) { return D.rect(x - w / 2, y - 3, w, 6, INK, 1.6, 'stroke="' + (c || '#ffffff') + '" stroke-width=".45"') + K.txt(x, y + 1.4, html, size || 4, '#ffffff'); };
  var run = function (X, ms, step, done) { if (fx.calm) { step(1); if (done) done(); return; } var t0 = null, mine = X.wave, tick = function (t) { if (!X.stage.el.isConnected || mine !== X.wave) return; if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / ms); step(k); if (k < 1) window.requestAnimationFrame(tick); else if (done) done(); }; window.requestAnimationFrame(tick); };

  // ------------------------------------------------------------ reading a round
  var two = function (o) { if (o.from && o.to) return [o.from, o.to]; var m = str(o.q).replace(/[−–]/g, '-').match(/\(\s*-?\d+\s*,\s*-?\d+\s*\)/g); return m && m.length === 2 ? m.map(function (t) { return t.match(/-?\d+/g).map(Number); }) : null; };
  var readPace = function (o, nm, ab) {
    var a = ab[0], b = ab[1], ax = a[1] === b[1] ? 0 : 1, r = { kind: 'pace', a: a, b: b, ax: ax }; if (a.length !== 2 || b.length !== 2 || a.concat(b).some(function (v) { return typeof v !== 'number' || v % 1 || Math.abs(v) > 12; }) || a[1 - ax] !== b[1 - ax] || a[ax] === b[ax]) no(nm + ' needs `from` and `to`: two points of whole numbers (−12 to 12) that share one coordinate');
    r.s = a[ax]; r.e = b[ax]; r.dir = r.e > r.s ? 1 : -1; r.ans = Math.abs(r.e - r.s); r.p = Math.abs(r.s); r.q = Math.abs(r.e); r.cross = r.s * r.e < 0; if (o.ans != null && Number(o.ans) !== r.ans) no(nm + ': the distance is ' + r.ans + ', not ' + o.ans);
    r.trap = o.trap != null ? Number(o.trap) : r.cross ? Math.abs(r.p - r.q) : r.p + r.q; if (!(r.trap >= 1 && r.trap <= 20 && r.trap % 1 === 0) || r.trap === r.ans) no(nm + ' needs a `trap`: whole paces, 1 to 20, and not the answer (' + r.ans + ')'); if (r.ans > 18) no(nm + ' is more than 18 paces long'); return r;
  };
  // the answers that hang in the goal: the right one, the known slip, and enough others that a guess rarely scores
  var readWall = function (o, nm, count) {
    var ans = str(o.ans), trap = str(o.trap), out = [ans], seen = {}; if (!o.q || o.ans == null || o.trap == null) no(nm + ' needs `from` and `to`, or `q`, `ans` and `trap`'); if (ans === trap) no(nm + ' has a trap equal to the answer'); seen[ans] = true;
    var add = function (v) { v = str(v); if (v !== '' && !seen[v] && out.length < count) { seen[v] = true; out.push(v); } }; add(trap); (Array.isArray(o.opts) ? o.opts : []).forEach(add);
    if (isNum(o.ans) && isNum(o.trap)) { var a = Number(o.ans), t = Number(o.trap), step = a % 1 === 0 && t % 1 === 0 ? 1 : 0.1; [a + step, a - step, a + t, Math.abs(a - t), a + 2 * step, a - 2 * step, t + step, a * 2, t - step, a + 3 * step, a + 4 * step, a + 5 * step].forEach(function (v) { v = nice(v); if (a >= 0 && t >= 0 && v < 0) return; add(v); }); }
    if (out.length < count) no(nm + ' needs ' + count + ' different answers to hang in the goal; add `opts`'); return { kind: 'wall', q: str(o.q), ans: ans, trap: trap, list: count === 6 ? S.shuffle(out) : K.mix(out, nm + o.q) };
  };

  S.shell.add('shootout', function (spec) {
    var unit = spec.unit ? str(spec.unit) : '', mineBall = 0;
    var cfg = {
      picks: ['⚽', '🥥', '🍉', '🏀', '🎃', '🧶'], pickKey: 'balls', pickLabel: 'Kick this one', lines: ['The match ball is lost. Pick something round.', 'Keep it up! Tap 3 times.'], intro: 'Pick something round to kick. Keep it up three times.', hostLabel: 'The night commentator', emoji: '⚽', done: 'Full time. The fog has gone home.', last: 'Last kick. The fog is thick tonight.', askSize: 4.2, cheerAt: [50, 31],
      like: function (r) { return r.kind === 'pace' ? (r.cross ? 'cross' : 'same') : 'wall'; },
      read: function (o, nm) { var ab = two(o); return ab ? readPace(o, nm, ab) : readWall(o, nm, /last round/.test(nm) ? 6 : 4); },
      data: function () { return { n: 0, aim: null }; },
      say: function (G) { return G.r.kind === 'pace' ? 'Walk the boots along the line. One square is one pace.' : 'Pull the ball toward your answer. Then kick.'; },
      ask: function (G) { var r = G.r; return r.kind === 'pace' ? 'Ball at ' + pt(r.a) + ', goal at ' + pt(r.b) + '. How long is the kick?' : r.q; },
      action: 'Kick!',
      win: function (G) { var r = G.r; if (r.kind !== 'pace') return 'Goal! ' + r.ans.replace(/^-(?=\d)/, '−') + unit + ' is right.'; return !r.cross && r.p * r.q ? 'Both on one side of 0: ' + Math.max(r.p, r.q) + ' − ' + Math.min(r.p, r.q) + ' = ' + r.ans + ' paces.' : !r.cross ? 'One point is on 0, so it is just ' + r.ans + ' paces.' : r.p + ' paces to 0, then ' + r.q + ' more. ' + r.p + ' + ' + r.q + ' = ' + r.ans + '.'; },
      why: function (G) { var r = G.r; return r.kind !== 'pace' ? 'The keeper was waiting for that one. Look again.' : r.cross ? 'That kick never crossed 0. Walk to 0 first, then on to ' + neg(r.e) + '.' : 'Both points are on one side of 0. Do not add them, walk from one to the other.'; },
      how: function (G) { var r = G.r; return r.kind !== 'pace' ? ['Read the question. The answers hang in the goal.', 'Pull the ball toward the right one. Then kick!'] : r.cross ? ['Hold the boots and walk. One square is one pace.', { at: 1, say: 'That is the 0 line: ' + r.p + ' paces. The goal is ' + r.q + ' past it.' }] : ['Hold the boots and walk. One square is one pace.', 'Stop where the goal will pop up, at ' + neg(r.e) + '.']; },
      lesson: function (G) {
        var r = G.r; if (r.kind !== 'pace') return [str(G.o.why || cfg.why(G)), 'So the answer is ' + r.ans + unit + '.']; var c = r.ax ? 'y' : 'x', same = r.ax ? 'x' : 'y';
        if (!r.cross) return ['Both have ' + same + ' = ' + neg(r.a[1 - r.ax]) + '. Only ' + c + ' changes: ' + neg(r.s) + ' to ' + neg(r.e) + '.', 'They are on the same side of 0. The kick never gets to 0.', { at: 9, say: 'So it is the rest: ' + Math.max(r.p, r.q) + ' − ' + Math.min(r.p, r.q) + ' = ' + r.ans + '.' }];
        return ['Only ' + c + ' changes. ' + neg(r.s) + ' is ' + r.p + ' away from 0.', { at: 1, say: 'Now we stand on 0. ' + neg(r.e) + ' is ' + r.q + ' more on the other side.' }, { at: 2, say: r.p + ' + ' + r.q + ' = ' + r.ans + ' paces.' }];
      },
      // the hand walks the boots: first to 0, then on. The slip is one short walk
      steps: function (G, slip) {
        var r = G.r; if (r.kind !== 'pace') { var c = spots(r.list.length)[r.list.indexOf(slip ? r.trap : r.ans)]; return [{ drag: 'ball', toXY: [c[0], c[1]] }]; } var M = map(r), go = function (n) { return { drag: 'boots', toXY: M.at(n) }; };
        return slip ? [go(r.trap)] : r.cross ? [go(r.p), go(r.ans)] : [go(r.ans)];
      },
      check: function (r, d) { return r.kind === 'pace' ? d.n === r.ans : d.aim === r.ans; }, trap: function (r, d) { return r.kind === 'pace' ? d.n === r.trap : d.aim === r.trap; }, ready: function (r, d) { return r.kind === 'pace' ? d.n > 0 : d.aim != null; },
      scene: function (X) { if (!X.demo && !X.gate) mineBall = X.memo.kind; X.ball = function () { return X.PICKS[X.demo ? mineBall : X.memo.kind]; }; return X.r.kind === 'pace' ? pace(X, spec, function (i) { mineBall = i; }) : wall(X, spec, unit, function (i) { mineBall = i; }); }
    };
    var out = K.build('shootout', spec, cfg), own = Array.isArray(spec.sisters) && spec.sisters.length ? spec.sisters : null, was = out.demo;
    // a game may bring rounds that only the lessons play: one with the same direction as the child's
    if (own) out.demo = function (i, easy) { var way = function (o) { var ab = o && two(o); return ab ? readPace(o, 'a round', ab) : null; }, o0 = spec.rounds[i], me = way(Array.isArray(o0.alt) ? null : o0), pick = me && own.filter(function (o) { var s = way(o); return s && s.ax === me.ax && s.cross === me.cross; })[0]; if (!pick && me && !me.cross) return was(i, easy); pick = pick || own[i % own.length]; return K.build('shootout', Object.assign({}, spec, { play: false, sisters: null, rounds: [pick, pick, pick], example: pick }), cfg).demo(0, easy); };
    return out;
  });

  // where a point of the grid is on the stage. The walk, 0 and the slip are all in the picture
  var map = function (r) {
    var o = r.a[1 - r.ax], b0 = r.s - r.dir * (r.ax ? 0.3 : 0.75), lo = Math.min(0, b0, r.e, r.s + r.dir * r.trap), hi = Math.max(0, b0, r.e, r.s + r.dir * r.trap), lo2 = Math.min(0, o), hi2 = Math.max(0, o), H = LOW - TOP, u = r.ax ? Math.min(8.2, (H - 2) / (hi - lo + 1.7), 92 / (hi2 - lo2 + 2)) : Math.min(8.6, 97 / (hi - lo + 1.5), (H - 12) / (hi2 - lo2 + 2)), mx = r.ax ? (lo2 + hi2) / 2 : (lo + hi) / 2, my = r.ax ? (lo + hi) / 2 : (lo2 + hi2) / 2, cy = (TOP + LOW) / 2 + (r.ax ? 0 : 3);
    var M = { u: u, x: function (v) { return 50 + (v - mx) * u; }, y: function (v) { return cy - (v - my) * u; } }; M.at = function (n) { var v = r.s + r.dir * n; return r.ax ? [M.x(o), M.y(v)] : [M.x(v), M.y(o)]; }; M.of = function (x, y) { var v = r.ax ? my + (cy - y) / u : mx + (x - 50) / u; return Math.round((v - r.s) * r.dir); };
    M.max = 0; while (M.max < 24) { var q = M.at(M.max + 1); if (q[0] < 1.5 || q[0] > 98.5 || q[1] < TOP + 1 || q[1] > LOW - 1) break; M.max += 1; } return M;
  };
  var fans = function (X) { var n = X.index + (X.won() ? 1 : 0), s = '', i; for (i = 0; i <= Math.min(3, n); i++) s += P.crowd(i % 2 ? -3 : 0, 25.6 + i * 2.9, i % 2 ? 106 : 100, 13 + i, X.won() || i < 1, 5 + i * 7); return s; };
  // the warm-up: a boot, a ball, three touches
  var juggle = function (X, st) { var h = 0, taps = 0; X.play({ html: '<div style="width:100%;height:100%"></div>', w: 60, h: 56, x: 50, y: 66, label: 'The ball', hand: [60, 84], onTap: function (n) { taps = n; sound('chop'); fx.boom(st, 'dust', 50, 88, { n: 8 }); run(X, 520, function (k) { h = Math.sin(k * Math.PI) * (10 + n * 5); if (X.step() === 1) X.draw(); }); } });
    return function () { var y = 82 - h, up = h > 2 ? -14 : 0; return P.glow(50, 70, 34, '#f4ffe8', 0.35) + D.oval(50, 97, 10 - h * 0.12, 1.8, 'rgba(0,0,0,.35)') + '<g transform="rotate(' + up + ' 36 94)">' + D.path('M22 70h11v14q8 1 16 5 5 3 3 7h-30z', BOOT) + D.path('M22 70h11v4h-11z', '#ffffff') + D.rect(20, 95, 33, 3, '#ffffff', 1.4) + D.path('M37 86l3 -3M41 88l3 -3M45 90l3 -3', 'none', 'stroke="#ffffff" stroke-width="1.100"') + '</g>' + '<g transform="rotate(' + h * 16 + ' 50 ' + y + ')">' + D.pic(X.ball(), 50, y, 17) + '</g>' + (X.step() === 1 && taps ? D.text(74, 62, taps, 14, NEAR) : ''); };
  };

  // ------------------------------------------------------------ walk it, then kick it that far
  var pace = function (X, spec, chosen) {
    var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 100, 3, true), M = map(r), act = null, warm = juggle(X, st), ang = r.ax ? (r.dir > 0 ? -90 : 90) : (r.dir > 0 ? 0 : 180), side = r.ax ? [1, 0] : [0, 1], A = M.at(0), B = M.at(r.ans), T = M.at(r.trap), help = function () { return X.teach >= 1 || X.help; }, clearAll = function () { return X.teach >= 1 || X.help || X.won(); };
    var stepTo = function (v) { v = lim(v, 0, M.max); if (v === d.n) return; var was = d.n; act = null; d.n = v; d.moved = v > 0; if (r.cross && was < r.p && v >= r.p) { sound('ding'); if (X.teach >= 1 || X.help) fx.note(st, M.at(r.p)[0], M.at(r.p)[1] - 9, '0 line', '#ffffff'); } else sound(v > was ? 'pop' : 'tick'); };
    var hold = X.g(st.sprite({ id: 'boots', html: '<div style="width:100%;height:100%"></div>', w: 15, h: 15, x: A[0], y: A[1], z: 12, drag: 'free', label: 'The boots. Walk them along the line' }));
    var follow = function (quiet) { if (st.locked || !X.started() || X.won()) return; var v = lim(M.of(hold.x, hold.y), 0, M.max); if (v === d.n && !act) return; X.wave += 1; act = null; X.say(X.askFor()); stepTo(v); X.draw(); if (!quiet) st.changed(); };
    hold.el.addEventListener('pointermove', function () { if (hold.el.classList.contains('sk-held')) follow(); }); st.on('change', function () { if (!hold.el.classList.contains('sk-held') && !act && X.started() && !X.won()) { var q = M.at(d.n); if (Math.abs(hold.x - q[0]) + Math.abs(hold.y - q[1]) > 0.1) { follow(true); seat(); } } });
    var seat = function () { if (hold.el.classList.contains('sk-held')) return; var q = M.at(d.n); if (hold.x !== q[0] || hold.y !== q[1]) hold.moveTo(q[0], q[1], { jump: true }); };
    var face = function (t) { return '<svg viewBox="-7 -5 14 10" style="width:76%;height:76%">' + (t > 0 ? '' : '<g transform="scale(-1 1)">') + '<g transform="translate(-1.6 3.6) scale(.86)">' + boot(0, 0, 1, BOOT) + '</g>' + D.path('M3.600 -2l2 2 -2 2', 'none', 'stroke="#ffffff" stroke-width="1"') + (t > 0 ? '' : '</g>') + '</svg>'; };
    X.key('back', face(-1), 9, 14, false, 'One pace back', function () { stepTo(d.n - 1); }, 4, 115.4, 12); X.key('on', face(1), 41, 14, false, 'One pace on', function () { stepTo(d.n + 1); }, 4, 115.4, 12);

    var kick = function (won) {
      var n = d.n, type = won ? 'goal' : n === r.trap ? 'slip' : n < r.ans ? 'short' : 'long'; act = { ph: 'back', k: 0, n: n, type: type, m: 0 }; X.wave += 1; X.say(won ? 'Off the boot. Up it goes.' : 'Up it goes. Everybody look.'); X.draw();
      run(X, 320, function (k) { act.k = k; X.draw(); }, function () {
        act.ph = 'fly'; act.k = 0; sound('chop'); fx.boom(st, 'dust', A[0], A[1], { n: 12, colors: ['#bff0c8', '#7ed497', '#ffffff'] }); fx.shake(st, 0.8);
        run(X, 900 + n * 60, function (k) { act.k = k; X.draw(); }, function () {
          act.ph = 'down'; act.k = 0; var L = M.at(n);
          if (type === 'goal') { var end = X.index === X.total - 1; X.say(end ? 'Goal! They will talk about this one for years.' : ['Goal! Right over the bear.', 'In the net. The bear waves it goodbye.', 'Goal! Nobody saw it, but everybody heard it.', 'Goal. Straight out of the fog.'][X.index % 4]); sound('yes'); fx.punch(st, L[0], L[1], 1.09); fx.boom(st, 'confetti', L[0], L[1] - 6, { n: 46, colors: [NEAR, FAR, BOOT, '#ffffff'] }); if (end) fx.finale(X, [NEAR, FAR, BOOT]); }
          else if (type === 'slip') { X.say(r.cross ? 'Saved. That kick never crossed 0.' : 'Saved, way past the goal.'); sound('no'); fx.boom(st, 'star', L[0], L[1] - 8, { n: 10 }); fx.shake(st, 1.1); }
          else if (type === 'long') { X.say('Too long. That was somebody’s popcorn.'); sound('no'); fx.boom(st, 'confetti', L[0], L[1] - 3, { n: 36, size: 0.8, colors: ['#fff6d8', '#ffe9a8', '#ffffff', '#ff6b5e'] }); }
          else { X.say('Too short. The mower eats well tonight.'); sound('no'); }
          run(X, type === 'short' ? 1100 : 450, function (k) { act.k = k; X.draw(); }, function () { if (type === 'short') { sound('chop'); fx.boom(st, 'smoke', L[0] + 3, L[1] - 6, { n: 8, size: 0.7 }); } act.k = 1; X.draw(); });
        });
      });
    };
    var restBall = function (x, y, s, a) { return D.oval(x + 0.6, y + 2.4 * s, 2.8 * s, 0.9 * s, 'rgba(0,20,10,.4)') + '<g transform="rotate(' + (a || 0) + ' ' + x + ' ' + y + ')">' + D.pic(X.ball(), x, y, 6.6 * s) + '</g>'; };
    var grid = function () {
      var s = '', i, u = M.u, x, y, w = 'rgba(255,255,255,.30)'; for (i = -14; i <= 14; i++) { x = M.x(i); y = M.y(i); if (x > 0.4 && x < 99.6) s += D.line(x, TOP, x, LOW, w, 0.25); if (y > TOP + 0.4 && y < LOW - 0.4) s += D.line(0, y, 100, y, w, 0.25); }
      s += '<ellipse cx="' + M.x(0).toFixed(2) + '" cy="' + M.y(0).toFixed(2) + '" rx="' + 2.5 * u + '" ry="' + 2.5 * u + '" fill="none" stroke="#ffffff" stroke-width=".6" opacity=".3"/>' + D.circ(M.x(0), M.y(0), 0.9, '#ffffff', 'opacity=".5"');
      // both axes, and the one the kick has to cross is the bright one
      var h = r.ax === 1; if (M.y(0) > TOP && M.y(0) < LOW) s += D.line(0, M.y(0), 100, M.y(0), '#ffffff', h ? 1.1 : 0.55, h ? '' : 'opacity=".75"'); if (M.x(0) > 0 && M.x(0) < 100) s += D.line(M.x(0), TOP, M.x(0), LOW, '#ffffff', h ? 0.55 : 1.1, h ? 'opacity=".75"' : ''); return s;
    };
    var nums = function () { var s = '', v, a, i, all = X.teach >= 2 || X.help; for (v = -14; v <= 14; v++) { a = r.ax ? M.y(v) : M.x(v); if (r.ax ? a < TOP + 2 || a > LOW - 1 : a < 2.5 || a > 97.5) continue; if (v && !all) continue; i = M.at(0); s += r.ax ? D.text(i[0] - 6.4, a + 1.3, neg(v), v ? 3.4 : 5.4, v ? '#ffffff' : NEAR, 'middle', INK) : D.text(a, i[1] + 8.6, neg(v), v ? 3.6 : 5.4, v ? '#ffffff' : NEAR, 'middle', INK); } return s; };
    // the sprayed line: one bit for every pace, yellow up to 0 and blue after it
    var spray = function (n) {
      var s = '', i, k, a, b, c, p0 = Math.min(n, r.cross ? r.p : 0), far = n - p0; for (i = 0; i < n; i++) { a = M.at(i); b = M.at(i + 1); c = r.cross && i < r.p ? NEAR : FAR; s += D.line(a[0], a[1], b[0], b[1], '#ffffff', 2.7) + D.line(a[0], a[1], b[0], b[1], c, 1.7); } for (i = 1; i <= n; i++) { a = M.at(i); s += D.circ(a[0], a[1], 1.25, '#ffffff') + D.circ(a[0], a[1], 0.7, r.cross && i <= r.p ? P.dark(NEAR, 0.3) : P.dark(FAR, 0.35)); }
      if (X.won()) return s; if (help()) [[0, p0, NEAR, r.p], [p0, n, FAR, r.q]].forEach(function (q) { var m = q[1] - q[0]; if (!m) return; a = M.at((q[0] + q[1]) / 2); k = r.ax ? [a[0] + 7.4, a[1] + 1.8] : [a[0], a[1] - 4]; s += D.text(k[0], k[1], m, 6.4, q[2], 'middle', INK); }); return s;
    };
    // after a goal: how far each point is from 0, and what the two make together
    var sums = function () {
      var z = '', o = M.at(r.p), a = A, b = B, bar = function (p, q, c) { return r.ax ? D.path('M' + (p[0] + 4.4) + ' ' + p[1] + 'h1.600V' + q[1] + 'h-1.600', 'none', 'stroke="' + INK + '" stroke-width="1.900"') + D.path('M' + (p[0] + 4.4) + ' ' + p[1] + 'h1.600V' + q[1] + 'h-1.600', 'none', 'stroke="' + c + '" stroke-width="1"') : D.path('M' + p[0] + ' ' + (p[1] + 11) + 'v1.600H' + q[0] + 'v-1.600', 'none', 'stroke="' + INK + '" stroke-width="1.900"') + D.path('M' + p[0] + ' ' + (p[1] + 11) + 'v1.600H' + q[0] + 'v-1.600', 'none', 'stroke="' + c + '" stroke-width="1"'); }, abs = function (v) { return '|' + neg(v) + '| = ' + Math.abs(v); };
      if (!r.cross) return bar(a, b, FAR) + (r.ax ? D.text(a[0] + 8, (a[1] + b[1]) / 2 + 1.6, r.ans, 5.4, FAR, 'start', INK) : D.text((a[0] + b[0]) / 2, a[1] + 18.4, Math.max(r.p, r.q) + ' − ' + Math.min(r.p, r.q) + ' = ' + r.ans, 5.2, FAR, 'middle', INK));
      if (r.ax) { z += bar([a[0], a[1]], [o[0], o[1] + 0.7 * r.dir], NEAR) + bar([o[0], o[1] - 0.7 * r.dir], b, FAR) + D.text(a[0] + 8, (a[1] + o[1]) / 2 + 1.6, abs(r.s), 5, NEAR, 'start', INK) + D.text(a[0] + 8, (b[1] + o[1]) / 2 + 1.6, abs(r.e), 5, FAR, 'start', INK); return z; }
      return bar(a, [o[0] - 0.7 * r.dir, o[1]], NEAR) + bar([o[0] + 0.7 * r.dir, o[1]], b, FAR) + D.text(o[0] - 2 * r.dir, a[1] + 18.4, abs(r.s), 5, NEAR, r.dir > 0 ? 'end' : 'start', INK) + D.text(o[0] + 2 * r.dir, a[1] + 18.4, abs(r.e), 5, FAR, r.dir > 0 ? 'start' : 'end', INK);
    };
    var fog = function () {
      if (clearAll() && !act) return ''; if (X.teach >= 1 || (X.help && !act)) return ''; var o = act ? (act.ph === 'back' ? 1 : act.ph === 'fly' ? Math.max(0, 1 - act.k * 2.2) : 0) : 1, q = M.at(d.n), id = 'fg' + (fogN += 1), z = '', i; if (!o || (act && X.help && !X.solo && X.sk.round.attempts > 1)) return '';
      for (i = 0; i < 9; i++) z += D.oval(8 + (i * 37) % 92, TOP + 6 + (i * 23) % (LOW - TOP - 8), 20 + i % 3 * 6, 5 + i % 2 * 2, '#ffffff', 'opacity="' + (0.1 + i % 3 * 0.06) + '" class="k-bob" style="animation-duration:' + (5 + i % 4) + 's"');
      return '<defs><radialGradient id="' + id + 'g" gradientUnits="userSpaceOnUse" cx="' + q[0].toFixed(2) + '" cy="' + q[1].toFixed(2) + '" r="19"><stop offset=".42" stop-color="#000"/><stop offset="1" stop-color="#fff"/></radialGradient><mask id="' + id + '" maskUnits="userSpaceOnUse" x="-5" y="20" width="110" height="110"><rect x="-5" y="20" width="110" height="110" fill="url(#' + id + 'g)"/></mask></defs><g mask="url(#' + id + ')" opacity="' + o.toFixed(2) + '">' + D.rect(-2, TOP - 1, 104, LOW - TOP + 2, '#bfe0dc', 0, 'opacity=".93"') + z + '</g>';
    }, fogN = Math.floor(X.index * 1000 + (X.demo ? 500 : 0));
    var draw = function () {
      var s = fans(X) + grid(), n = act && act.ph !== 'back' ? act.n : d.n, u = Math.max(0.72, M.u / 8), show = X.teach >= 2 || X.help || X.won() || (act && act.ph !== 'back'), L = act ? M.at(act.n) : null, q, i;
      s += nums() + spray(d.n) + fog();
      // where the goal waits under its hatch
      if (show && !(act && act.ph === 'down')) { q = D.rect(B[0] - 4.6 * u, B[1] - 1.7, 9.2 * u, 3.4, '#0f4a30', 0.8, 'stroke="#ffffff" stroke-width=".5" stroke-dasharray="1.300 .9"'); s += q; }
      var bx = lim(r.ax ? A[0] + 18.5 : A[0] - 8 * r.dir, 11.5, 88.5), over = !r.ax && A[1] - 13 < TOP + 3, by = r.ax ? A[1] : over ? A[1] + 13.6 : A[1] - 12.6, mark = function (p, c) { var a = neg(p[0]), b = neg(p[1]), h = function (t) { return '<tspan fill="' + c + '">' + t + '</tspan>'; }; return r.ax ? '(' + a + ', ' + h(b) + ')' : '(' + h(a) + ', ' + b + ')'; }, cA = r.cross ? NEAR : FAR;
      if (!act || act.ph === 'back') s += restBall(A[0], A[1], 1); if (!(over && X.won())) s += plate(bx, by, mark(r.a, cA), 21, cA); if (show) { var gx = X.won() ? -99 : lim(r.ax ? B[0] + 20 : B[0] + (act && act.ph === 'down' ? 0 : 2 * r.dir), 13, 87), gy = r.ax ? B[1] : B[1] + 13.5; s += plate(gx, gy, mark(r.b, FAR), 21, FAR); }
      // the boots stand where the walk has come to
      if (!act || act.ph === 'back') { var m = act ? act.n * (1 - act.k) : d.n, f = M.at(m), kk = r.ax ? 1 : r.dir, step = act ? 1 + Math.floor(m * 2) % 2 : d.n ? 1 + d.n % 2 : 0; if (!d.n && !act) f = r.ax ? [f[0] - 8.5, f[1] + 2] : [f[0] - 7 * r.dir, f[1] + 1.5]; else f = [f[0], f[1] + 1.5]; s += pair(f[0], f[1], kk, step);
        if (!act && !d.n) { q = r.ax ? [A[0], A[1] - 5 * r.dir, A[0], A[1] - 16 * r.dir] : [A[0] + 5 * r.dir, A[1] - 0.5, A[0] + 17 * r.dir, A[1] - 0.5]; s += '<g class="k-glow">' + D.arrow(q[0], q[1], q[2], q[3], '#ffffff', 1.3) + '</g>'; } }
      if (act && act.ph !== 'back') {
        var up = act.ph === 'fly' ? Math.sin(act.k * Math.PI) : 0, at = act.ph === 'fly' ? act.k : 1, c = [A[0] + (L[0] - A[0]) * at, A[1] + (L[1] - A[1]) * at], pop = act.ph === 'fly' ? lim((act.k - 0.62) / 0.2, 0, 1) : 1, near = r.ax ? T[1] > B[1] : true, sayBear = act.type === 'slip' ? (act.ph === 'down' ? 'hug' : 'wait') : act.ph === 'fly' && act.k > 0.25 && act.k < 0.8 ? 'jump' : act.type === 'goal' && act.ph === 'down' ? 'sit' : 'wait', bh = sayBear === 'jump' ? Math.sin((act.k - 0.25) / 0.55 * Math.PI) * 5 : 0, bearOn = act.ph === 'fly' ? lim((act.k - 0.05) / 0.14, 0, 1) : 1;
        var g = pop > 0 ? goal(B[0], B[1] + 1.5, (0.35 + 0.65 * pop) * (pop < 1 ? 1.12 : 1) * lim(u * 1.05, 0.85, 1.15), act.type === 'goal' && act.ph === 'down') : '', b = bearOn > 0 ? D.oval(T[0], T[1] + 0.6, 5 * u, 1.6, '#0a3323') + bear(T[0], T[1] + 1 - bh, 0.98 * bearOn * Math.max(0.85, u), sayBear, spec.keeper) : ''; s += near ? g + b : b + g;
        if (act.ph === 'fly') s += D.oval(c[0] + up * 5, c[1] + 2 + up * 4, 2.8 + up * 1.6, 1 + up * 0.5, 'rgba(0,20,10,.35)') + '<g transform="rotate(' + act.k * 700 * r.dir + ' ' + c[0].toFixed(2) + ' ' + (c[1] - up * (r.ax ? 6 : 15)).toFixed(2) + ')">' + D.pic(X.ball(), c[0], c[1] - up * (r.ax ? 6 : 15), 6.6 * (1 + up * 1.15)) + '</g>';
        else if (act.type === 'goal') s += D.pic(X.ball(), B[0], B[1] - 2.2, 6);
        else if (act.type === 'slip') s += D.pic(X.ball(), T[0], T[1] - 3, 5.6) + D.circ(T[0] - 2.6, T[1] - 1.8, 1.6, FAR) + D.circ(T[0] + 2.6, T[1] - 1.8, 1.6, FAR);
        else if (act.type === 'long') s += D.pic('🍿', lim(L[0], 7, 93), L[1] - 2, 12, 'class="k-shake"') + D.pic(X.ball(), lim(L[0], 7, 93) + 1, L[1] - 7, 5.6);
        else { var mx = act.k < 0.8 ? 106 - (106 - L[0] - 4) * lim(act.k / 0.75, 0, 1) : L[0] + 4; if (act.k < 0.8) s += restBall(L[0], L[1], 0.9); s += mower(mx, L[1] + 2.6, 1.25, act.k > 0.5 && act.k < 0.82); if (act.k >= 1) s += D.text(lim(L[0] + 20, 14, 90), L[1] + (L[0] > 70 ? -11 : 1), 'Yum.', 5, '#ffffff', 'middle', INK); }
        if (act.ph === 'down' && act.k > 0.3 && (act.type === 'short' || act.type === 'long')) { var a1 = L, b1 = B; s += r.ax ? '' : D.path('M' + a1[0] + ' ' + (A[1] + 4.4) + 'v2H' + b1[0] + 'v-2', 'none', 'stroke="#ffffff" stroke-width=".6"') ; }
      }
      if (X.won() && act && act.ph === 'down') s += sums();
      // the board along the pitch
      s += D.rect(0, LOW, 100, 20, '#04141a') + D.rect(0, LOW, 100, 0.9, '#2d6a68') + D.rect(17.6, LOW + 3, 15, 15, '#0b2a30', 2, 'stroke="#2d6a68" stroke-width=".5"'); var t = X.won() && act ? (r.cross ? '<tspan fill="' + NEAR + '">' + r.p + '</tspan> + <tspan fill="' + FAR + '">' + r.q + '</tspan>' : d.n) : d.n;
      s += K.txt(25.1, LOW + (X.won() && r.cross ? 11 : 11.6), t, X.won() && r.cross ? (r.p + r.q > 9 && (r.p > 9 || r.q > 9) ? 4.4 : 5.2) : 7.6, NEAR) + K.txt(25.1, LOW + 16, X.won() && r.cross ? '= ' + r.ans : d.n === 1 ? 'pace' : 'paces', X.won() && r.cross ? 4 : 3.3, '#cfe9e6'); if (!d.n) s += K.txt(75, LOW + 9.6, 'goal at', 3.6, '#8fc4bd') + K.txt(75, LOW + 15.6, mark(r.b, FAR), 5.4, '#ffffff'); return s;
    };
    return {
      picked: function () { chosen(X.memo.kind); },
      draw: function () { seat(); if (!X.started()) { V.set(warm()); return; } X.go([75, 115.2, 46, 14], 'Kick!'); V.set(draw()); },
      point: function () { if (act || (X.teach < 2 && !X.help) || d.n === r.ans) return null; var q = M.at(d.n + (d.n < r.ans ? 1 : -1)); return [q[0] + 2, q[1] + 7]; },
      miss: function () { kick(false); X.later(6200, function () { act = null; X.say(X.askFor()); }); }, win: function () { kick(true); }
    };
  };

  // ------------------------------------------------------------ any short question: the answers hang in the goal
  var spots = function (n) { var xs = n === 4 ? [28, 72] : [21, 50, 79], out = []; [45, 59].forEach(function (y) { xs.forEach(function (x) { out.push([x, y]); }); }); return out; };
  var wall = function (X, spec, unit, chosen) {
    var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 100, 3, true), list = r.list, C = spots(list.length), W = list.length === 4 ? 34 : 25, act = null, warm = juggle(X, st), HOME = [50, 96], look = null, near = function (x, y) { var b = null, m = 1e9; C.forEach(function (c, i) { var e = Math.abs(c[0] - x) / W * 20 + Math.abs(c[1] - y); if (e < m) { m = e; b = i; } }); return y < 80 && m < 16 ? b : null; };
    var ball = X.g(st.sprite({ id: 'ball', html: '<div style="width:100%;height:100%"></div>', w: 15, h: 15, x: HOME[0], y: HOME[1], z: 12, drag: 'free', label: 'The ball. Pull it toward an answer' })), held = function () { return ball.el.classList.contains('sk-held'); };
    var aim = function (i) { X.wave += 1; act = null; d.aim = i == null ? null : list[i]; d.moved = i != null; X.say(X.askFor()); };
    ball.el.addEventListener('pointermove', function () { if (!held() || X.won()) return; var i = near(ball.x, ball.y); if (i !== look) { look = i; if (i != null) sound('tick'); } if (act) { X.wave += 1; act = null; } X.draw(); });
    st.on('change', function () { if (held() || act || !X.started() || X.won()) return; if (Math.abs(ball.x - HOME[0]) + Math.abs(ball.y - HOME[1]) > 1) { var i = near(ball.x, ball.y); look = null; aim(i); sound(i == null ? 'no' : 'pop'); ball.moveTo(HOME[0], HOME[1], { jump: true }); X.draw(); } });
    C.forEach(function (c, i) { K.hot(X, 't' + i, c[0], c[1], W, 11, list[i] + unit, function () { aim(i); sound('pop'); }); });
    var kick = function (won) {
      var i = list.indexOf(d.aim), to = C[i], slip = !won && d.aim === r.trap; act = { k: 0, to: to, won: won, slip: slip, down: false }; X.wave += 1; sound('chop'); fx.shake(st, 0.8);
      run(X, 620, function (k) { act.k = k; X.draw(); }, function () { act.down = true; if (won) { sound('yes'); X.say(X.index === X.total - 1 ? 'Goal! They will talk about this one for years.' : 'Goal! The bear dived the other way.'); fx.punch(st, to[0], to[1], 1.08); fx.boom(st, 'confetti', to[0], to[1], { n: 44, colors: [NEAR, FAR, BOOT, '#ffffff'] }); if (X.index === X.total - 1) fx.finale(X, [NEAR, FAR, BOOT]); } else { sound('no'); fx.shake(st, 1.1); X.say(slip ? 'Saved. The bear was waiting for that one.' : 'Clang. It bounces off the sheet.'); } X.draw(); });
    };
    return {
      picked: function () { chosen(X.memo.kind); },
      draw: function () {
        if (!X.started()) { V.set(warm()); return; } X.go([50, 115.6, 60, 13], 'Kick!'); var s = fans(X), i, sel = held() ? look : list.indexOf(d.aim), tr = C[list.indexOf(r.trap)], bx = act ? (act.won ? tr[0] : act.to[0]) : 50 + (sel != null && sel >= 0 ? (C[sel][0] - 50) * 0.18 : 0), by = act ? 82 - 18 * Math.min(1, act.k * 1.5) + (act.down ? 6 : 0) : 84, b = act ? act.to : sel != null && sel >= 0 ? C[sel] : null;
        s += D.rect(6, 37, 88, 42, 'rgba(4,22,28,.45)'); for (i = 1; i < 22; i++) s += D.line(6 + i * 4, 37, 6 + i * 4, 79, 'rgba(255,255,255,.35)', 0.25); for (i = 1; i < 11; i++) s += D.line(6, 37 + i * 4, 94, 37 + i * 4, 'rgba(255,255,255,.35)', 0.25); s += D.path('M5 80V36H95V80', 'none', 'stroke="#ffffff" stroke-width="2.200"') + D.line(0, 80, 100, 80, 'rgba(255,255,255,.7)', 0.8);
        C.forEach(function (c, j) { var on = j === sel, t = list[j].replace(/^-(?=\d)/, '−') + unit, sz = lim((W - 5) / (Math.max(2, t.length) * 0.6), 3.2, 6.6), off = act && act.down && !act.won && list[j] === d.aim; s += '<g' + (off ? ' class="k-shake"' : '') + '>' + [-0.4, 0.4].map(function (q) { return D.line(c[0] + W * q, j < list.length / 2 ? 37 : C[0][1] + 5.6, c[0] + W * q, c[1] - 5, '#d9e6e3', 0.4); }).join('') + D.rect(c[0] - W / 2, c[1] - 5, W, 10.6, on ? NEAR : '#f5fbf7', 1.4, 'stroke="' + (on ? '#ffffff' : '#9ec4b8') + '" stroke-width=".7"') + (/^\{\d+\/\d+\}$/.test(list[j]) ? D.frac(c[0], c[1] + 0.4, list[j].match(/\d+/g)[0], list[j].match(/\d+/g)[1], 4, INK) : K.txt(c[0], c[1] + sz * 0.36, t, sz, INK)) + '</g>'; });
        s += bear(bx, by, 1.25, act ? (act.slip && act.down ? 'hug' : 'jump') : 'wait', spec.keeper); if (b && !act) s += D.line(HOME[0], HOME[1] - 5, b[0], b[1] + 7, '#ffffff', 0.9, 'stroke-dasharray="1.200 2.200"');
        var hx = held() ? HOME[0] + (ball.x - HOME[0]) * 0.18 : HOME[0], hy = held() ? HOME[1] + (ball.y - HOME[1]) * 0.18 : HOME[1]; s += D.oval(50, 100, 6, 1.4, 'rgba(255,255,255,.55)'); if (act) { var k = act.k, p = [HOME[0] + (act.to[0] - HOME[0]) * k, HOME[1] + (act.to[1] - HOME[1]) * k - Math.sin(k * Math.PI) * 8]; if (act.down && !act.won && !act.slip) p = [p[0] + 5, p[1] + 16]; s += D.pic(X.ball(), p[0], act.slip && act.down ? by - 4 : p[1], 9 - 3 * k); } else s += D.pic(X.ball(), hx, hy, 9); if (!act && d.aim == null && !held()) s += '<g class="k-glow">' + D.arrow(50, 88, 50, 72 + 6, '#ffffff', 1.1) + '</g>'; V.set(s);
      },
      point: function () { if (act || (X.teach < 2 && !X.help) || d.aim === r.ans) return null; var c = C[list.indexOf(r.ans)]; return d.aim == null && X.teach < 2 ? null : [c[0] + 3, c[1] + 7]; },
      miss: function () { kick(false); X.later(4200, function () { act = null; X.say(X.askFor()); }); }, win: function () { kick(true); }
    };
  };
})();
