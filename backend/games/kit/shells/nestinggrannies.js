/* Sidekick game shell: nestinggrannies. Nesting Grannies, a tall narrow house at tea time (grades 3 to 5). It sits on core.js, look.js, pieces.js.
   Grannies like nesting dolls: pop one open and smaller grannies hop out, always the same number. So × 3 is something that happens to EVERY granny.
     start: 2, times: 3, terms: 2       2 grannies in the attic. Pull out the tea table on every floor before they pop: 6 seats, then 18.
                                        The slip: + 3 instead of × 3, so 5 and 8 seats. The shell works it out itself. Who has no seat sits down on the mailman.
     table: 3, show: [2, 6], out: 12    an in and out table. 12 came out. How many went in?   Sweep them back into big ones: 4.   slip: pops them open, 36
     table: 4, show: [3, 12], in: 5     5 go in. How many come out?                            Sweep and pop them: 20.              slip: packs them up
     kind: 'both', table: 3, show: [2, 6], in: 6, out: 24     both lines are open. Touch a line to work on it.                                 slip: 24 is popped open too
                                        The slip: input and output are swapped, so the rule runs the wrong way round.
   Limits: seats up to 60, times 2 to 5, two or three floors; in up to 12, out up to 30 and a multiple of the rule (in too, when it stands alone).
   Round keys: start, times, terms or table, show, in, out; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), gifts (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#3d2438';
  var f2 = function (v) { return Math.round(v * 100) / 100; }, clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, uid = 0;
  var SHAWL = ['#d6456b', '#2f8fb3', '#e8902c', '#6d9b3a'], DARK = ['#97234a', '#1c617d', '#a85f12', '#466a1e'];

  /* ---------------------------------------------------------------- a granny in a box 10 wide and 17 tall, feet on 0, 0. plain: for a crowd */
  var granny = function (k, mood, plain) {
    var c = SHAWL[k % 4], d = DARK[k % 4], s = D.path('M-4.900 -.3Q-6 -7.500 -2.900 -9.600H2.900Q6 -7.500 4.900 -.3Q0 .8 -4.900 -.3Z', c, 'stroke="' + d + '" stroke-width=".5"') + D.circ(0, -15.8, 1.7, '#eceaf0', 'stroke="#b9b4c4" stroke-width=".35"') + D.circ(0, -11.7, 3.7, '#eceaf0', 'stroke="#b9b4c4" stroke-width=".35"') + D.oval(0, -11.1, 2.9, 2.9, '#f3c9a5');
    s += D.path('M-2.500 -8.200Q0 -5.600 2.500 -8.200L1.900 -1Q0 -.4 -1.900 -1Z', '#fff6ea') + D.line(-5.2, -4.6, 5.2, -4.6, d, 0.45);
    if (plain) return s + D.circ(-1.1, -11.3, 0.5, INK) + D.circ(1.1, -11.3, 0.5, INK) + D.path('M-1 -9.700q1 .9 2 0', 'none', 'stroke="#a3483d" stroke-width=".5"');
    s += D.circ(-2, -10.1, 0.65, '#f09c8f', 'opacity=".8"') + D.circ(2, -10.1, 0.65, '#f09c8f', 'opacity=".8"') + D.circ(-1.25, -11.5, 1.05, '#ffffff', 'stroke="#5b4a66" stroke-width=".35"') + D.circ(1.25, -11.5, 1.05, '#ffffff', 'stroke="#5b4a66" stroke-width=".35"') + D.circ(-1.15, -11.4, 0.42, INK) + D.circ(1.35, -11.4, 0.42, INK);
    s += mood === 'oh' ? D.oval(0, -9.3, 0.7, 0.8, '#8c2f3a') : mood === 'cross' ? D.path('M-1 -9q1 -.9 2 0M-2.300 -13.100l1.700 .6M2.300 -13.100l-1.700 .6', 'none', 'stroke="#8c2f3a" stroke-width=".4"') : D.path('M-1.200 -9.700q1.200 1.300 2.400 0', 'none', 'stroke="#8c2f3a" stroke-width=".45"');
    return s + D.circ(-3.4, -5.7, 0.8, '#f3c9a5') + D.circ(3.4, -5.7, 0.8, '#f3c9a5') + [0, 1, 2].map(function (i) { return D.circ(-2.4 + i * 2.4, -2.4, 0.5, '#fff6ea', 'opacity=".7"'); }).join('');
  };
  // the two empty halves of a granny who has popped open
  var shells = function (k) { var c = SHAWL[k % 4], d = DARK[k % 4]; return D.path('M-5 -.2Q-5.700 -3 -5.200 -4.400H5.200Q5.700 -3 5 -.2Q0 .8 -5 -.2Z', c, 'stroke="' + d + '" stroke-width=".5"') + D.oval(0, -4.4, 5.2, 1, d); };
  // many grannies: drawn once, used many times
  var crowd = function (k, list, w, plain, mood, more) { uid += 1; var id = 'gn' + uid, z = w / 11.4; return '<defs><g id="' + id + '">' + (mood === 'shells' ? shells(k) : granny(k, mood, plain)) + '</g></defs>' + list.map(function (p, i) { var one = '<use href="#' + id + '" transform="translate(' + f2(p[0]) + ' ' + f2(p[1]) + ') scale(' + f2(z) + ')"/>', m = more ? more(i) : ''; return m ? '<g ' + m + '>' + one + '</g>' : one; }).join(''); };
  // the mailman, flat on his back, feet on the left
  var mailman = function (x, y, k) { return P.at(x, y, k, D.oval(11, 0.3, 13, 1.2, 'rgba(60,20,40,.25)') + D.rect(1, -4, 9, 3.4, '#24415f', 1.6) + D.rect(-1.4, -5.6, 3, 5.2, '#2b2230', 1.2) + D.rect(9, -5, 9, 4.8, '#3f78b5', 2) + D.rect(10, -3.6, 4.4, 3.4, '#c98a4a', 0.6) + D.path('M10 -3.600l2.200 1.600 2.200 -1.600', 'none', 'stroke="#8a5a28" stroke-width=".4"') + D.circ(20.4, -3, 2.9, '#c68a5e') + D.path('M22.200 -5.400q2.600 2.400 .8 5.200l1.900 -.4q1 -2.400 -.4 -5z', '#24415f') + D.path('M19.300 -4.200l1 .8m0 -.8l-1 .8M19.300 -2l1 .8m0 -.8l-1 .8', 'none', 'stroke="#2b1a14" stroke-width=".4"') + D.oval(18.6, -2.8, 0.5, 0.7, '#7a2f2a')); };

  K.look('nestinggrannies', { world: 'none|none|0||bell|2', host: '👵', fx: 'whoosh', art: function (p) {
    var T = p.T, g = P.grad(['#8fc9e8', '#cfe9f2', '#ffe9cf']), s = g.def + D.rect(0, 0, 100, T, g.url), i; s += P.cloud(12, p.top - 16, 0.9) + P.cloud(84, p.top - 10, 0.8) + P.cloud(52, p.top - 21, 0.6);
    for (i = 0; i < 7; i++) s += D.rect(i * 15 - 3, p.top + 78 - (i * 7 % 13), 13, 60, i % 2 ? '#c3b3d6' : '#b3a3cb', 1); return s + D.rect(0, p.top + 98, 100, T, '#9c8f86') + D.rect(0, p.top + 98, 100, 1.4, '#c9beb4');
  } });
  var tween = function (X, ms, fn, then) { var t0 = 0, live = true; if (fx.calm) { fn(1); if (then) then(); return function () {}; } var go = function (t) { if (!live || !X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) requestAnimationFrame(go); else if (then) then(); }; requestAnimationFrame(go); return function () { live = false; }; };
  var list = function (a) { return a.length < 3 ? a.join(' and ') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; };

  S.shell.add('nestinggrannies', function (spec) {
    return K.build('nestinggrannies', spec, {
      picks: ['🧶', '🍪', '🥧', '🧣', '🍵', '🐈'], pickKey: 'gifts', pickLabel: 'Grannies always bring this', lines: ['What do the grannies bring?', 'Knock, knock! Tap her 3 times.'], intro: 'Pick what the grannies bring. Then see who is inside.', host: '👵', hostLabel: 'The first granny', emoji: '👵', done: 'Tea is ready! Everybody eats seconds.', last: 'Last tea of the day! You know the rule.', askSize: 4.2, cheerAt: [50, 45], height: 122, pickY: 108,
      like: function (r) { return r.kind; },
      read: function (o, name) {
        var no = function (t) { fail('nestinggrannies', name + ' ' + t); }, int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, r, i;
        if (o.table) {
          r = { kind: o.in && o.out ? 'both' : o.out ? 'out' : 'in', job: 'table', k: o.table, show: o.show, x: o.in || 0, y: o.out || 0 }; if (!int(r.k, 2, 5)) no('needs `table` from 2 to 5'); if (!Array.isArray(r.show) || r.show[0] * r.k !== r.show[1]) no('needs `show`, a finished line such as [2, ' + 2 * r.k + ']');
          if (!r.x && !r.y) no('needs `in` or `out`'); if (r.x && !int(r.x, 2, 12)) no('needs `in` from 2 to 12'); if (r.y && (!int(r.y, 4, 30) || r.y % r.k)) no('needs `out` up to 30, a multiple of the rule'); if (r.kind === 'in' && r.x % r.k) no('needs an `in` that is a multiple of the rule, or nobody could pack it up'); return r;
        }
        r = { kind: 'floors', job: 'floors', s: o.start, k: o.times, n: o.terms || 3, ans: [], trap: [] }; if (!int(r.s, 1, 12) || !int(r.k, 2, 5) || !int(r.n, 2, 3)) no('needs `start`, `times` (2 to 5) and `terms` (2 or 3)');
        for (i = 0; i < r.n; i++) { r.ans.push((i ? r.ans[i - 1] : r.s) * r.k); r.trap.push((i ? r.trap[i - 1] : r.s) + r.k); } r.top = r.ans[r.n - 1]; if (r.top > 60) no('ends at ' + r.top + '. At most 60 seats'); if (r.ans[0] === r.trap[0]) no('starts with 2 × 2, where + 2 is just the same'); return r;
      },
      data: function (G) { var r = G.r; return r.job === 'floors' ? { t: r.ans.map(function () { return 0; }), on: 0 } : { on: r.y ? 'y' : 'x', x: { tool: '', done: [] }, y: { tool: '', done: [] } }; },
      say: function (G) { return G.r.job === 'floors' ? 'Pull out every tea table. Then the grannies pop!' : 'Pick pop or pack. Then sweep over the grannies.'; },
      ask: function (G) { var r = G.r; return r.job === 'floors' ? 'Start with ' + r.s + (r.s === 1 ? ' granny' : ' grannies') + '. Rule: × ' + r.k + '. How many seats on each floor?' : r.kind === 'out' ? r.y + ' grannies came out. How many went in?' : r.kind === 'in' ? r.x + ' grannies go in. How many come out?' : 'Rule: × ' + r.k + '. Fill in both empty places!'; },
      action: function (G) { return G.r.job === 'floors' ? 'Pop!' : 'Ring the bell'; },
      win: function (G) { var r = G.r; return r.job === 'floors' ? [r.s].concat(r.ans).join(', ') + '. Every time × ' + r.k + '.' : (r.x ? r.x + ' in: ' + r.x + ' × ' + r.k + ' = ' + r.x * r.k + ' out. ' : '') + (r.y ? r.y + ' out: ' + r.y + ' ÷ ' + r.k + ' = ' + r.y / r.k + ' in.' : ''); },
      why: function (G) { var r = G.r; return r.job === 'floors' ? '× ' + r.k + ' is not ' + r.k + ' more. EVERY granny has ' + r.k + ' inside.' : r.kind === 'in' ? 'In is before the pop. Those ' + r.x + ' still have ' + r.k + ' each inside.' : r.y + ' is the OUT number. They popped already. Pack them up again!'; },
      tell: function (G, d) {
        var r = G.r, i; if (this.trap(r, d)) return null; if (r.job === 'floors') { for (i = 0; i < r.n; i++) if (d.t[i] !== r.ans[i]) return 'Look at floor ' + (i + 1) + '. ' + (i ? r.ans[i - 1] : r.s) + ' grannies pop, ' + r.k + ' out of each.'; return null; }
        if (r.x && d.x.tool !== 'pop') return r.x + ' go IN. So they still have to pop.'; return r.y ? r.y + ' came OUT. So they popped already.' : null;
      },
      how: function (G) { var r = G.r; return r.job === 'floors' ? ['Every granny has ' + r.k + ' smaller ones inside.', 'Pull each table so everybody gets a seat.'] : ['In is before the pop. Out is after.', 'Pop makes more. Pack puts them back together.']; },
      lesson: function (G) {
        var r = G.r; if (r.job === 'floors') return ['Every granny opens, and ' + r.k + ' hop out of each.', r.s + ' × ' + r.k + ' = ' + r.ans[0] + '. Then ' + r.ans[0] + ' × ' + r.k + ' = ' + r.ans[1] + '.', 'Always use × ' + r.k + ' on the newest number.'];
        return r.kind === 'in' ? ['In is before the pop.', 'So pop every one: ' + r.x + ' × ' + r.k + ' = ' + r.x * r.k + '.'] : ['Out is after the pop. Go backward!', 'Pack ' + r.k + ' into each: ' + r.y + ' ÷ ' + r.k + ' = ' + r.y / r.k + '.'].concat(r.x ? ['In still has to pop: ' + r.x + ' × ' + r.k + ' = ' + r.x * r.k + '.'] : []);
      },
      steps: function (G, slip) {
        var r = G.r, out = []; if (r.job === 'floors') { (slip ? r.trap : r.ans).forEach(function (v, i) { out.push({ tap: 'floor' + (i + 1) }); if (v > 9) out.push({ tap: 'ten', times: Math.floor(v / 10) }); if (v % 10) out.push({ tap: 'one', times: v % 10 }); }); return out; }
        var go = function (line, tool) { var n = tool === 'pop' ? r[line] : r[line] / r.k; if (r.kind === 'both') out.push({ tap: line === 'x' ? 'lineIn' : 'lineOut' }); out.push({ tap: tool }); while (n-- > 0) out.push({ tap: 'spot' }); };
        if (r.y) go('y', slip ? 'pop' : 'pack'); if (r.x) go('x', slip && r.kind === 'in' ? 'pack' : 'pop'); return out;
      },
      check: function (r, d) { return r.job === 'floors' ? r.ans.every(function (v, i) { return d.t[i] === v; }) : full(r, d, 'x') && full(r, d, 'y') && (!r.x || d.x.tool === 'pop') && (!r.y || d.y.tool === 'pack'); },
      trap: function (r, d) { return r.job === 'floors' ? r.trap.every(function (v, i) { return d.t[i] === v; }) : full(r, d, 'x') && full(r, d, 'y') && (r.kind === 'in' ? d.x.tool === 'pack' : d.y.tool === 'pop' && (!r.x || d.x.tool === 'pop')); },
      ready: function (r, d) { return r.job === 'floors' ? d.t.every(Boolean) : full(r, d, 'x') && full(r, d, 'y'); },
      scene: function (X) { return X.r.job === 'floors' ? floors(X) : table(X); }
    });
  });
  function units(r, d, line) { return !r[line] ? 0 : d[line].tool === 'pack' ? Math.floor(r[line] / r.k) : r[line]; }
  function full(r, d, line) { return !r[line] || (!!d[line].tool && d[line].done.length === units(r, d, line)); }

  /* ---------------------------------------------------------------- the warm-up: a granny in a granny in a granny */
  var knock = function (X) {
    var n = 0, hop = 0, me = { draw: function () {}, svg: function () { var s = D.rect(20, 28, 60, 72, '#f7d9c4', 3) + D.rect(20, 28, 60, 72, 'none', 3, 'stroke="#a85f4a" stroke-width="1.2"') + D.rect(20, 92, 60, 8, '#b9774a') + D.oval(50, 94, 26, 3, '#d6456b') + D.oval(50, 94, 22, 2.2, '#f2a0b0'), i; for (i = 0; i < n; i++) s += P.at(33 + i * 17, 98, 1.5 - i * 0.3, shells(i)); return s + P.at(50, 93 - hop, 3 - n * 0.62, granny(n, n ? 'oh' : 'ok')) + (n ? D.text(50, 36, ['', 'Another granny!', 'And another one!', ''][n], 4.6, INK, 'middle', '#ffffff') : ''); } };
    X.play({ html: '<div style="width:100%;height:100%"></div>', w: 40, h: 52, x: 50, y: 68, label: 'A granny', hand: [58, 76], onTap: function (k) { n = k; sound('ding'); fx.boom(X.stage, 'spark', 50, 66, { n: 14 + k * 8 }); fx.fly(X.stage, X.pick(), [50, 60], [k % 2 ? 14 : 86, 44], { size: 11, spin: 200, ms: 700 }); tween(X, 420, function (q) { hop = Math.sin(q * Math.PI) * 8; me.draw(); }); } });
    return me;
  };

  /* ---------------------------------------------------------------- game 1: a tea table on every floor */
  function floors(X) {
    var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 79, 3, true), warm = knock(X), live = function () { return X.started() && !X.won(); };
    var cap = Math.min(66, Math.round(r.top * 1.12) + 2), X0 = 10.6, u = Math.min(5.2, 86 / cap), ATT = 41.5, H = (99.6 - ATT) / r.n, WALL = ['#f6c9cf', '#bfe0dc', '#f7e0a6'], STRIPE = ['#efb3bd', '#a9d3cf', '#f0d388'], popped = 0, run = null, end = '';
    var feet = function (i) { return i < 0 ? ATT - 0.8 : ATT + H * (i + 1) - 1; }, seat = function (j) { return X0 + (j + 0.5) * u; }, gw = function (i) { return i < 0 ? Math.min(8, 60 / r.s) : Math.min(Math.max(u * 1.25, 4.3), r.n < 3 ? [8, 6.4][i] : [6, 5.2, 4.6][i]); };
    var home = function () { if (run) { run(); run = null; } popped = 0; end = ''; };
    var put = function (i, v) { v = clamp(v, 0, cap); if (v === d.t[i]) return false; home(); d.t[i] = v; d.on = i; d.moved = true; return true; };
    [['ten0', '−10', 13, -10, 'Ten seats less'], ['one0', '−1', 37.6, -1, 'One seat less'], ['one', '+1', 62.4, 1, 'One more seat'], ['ten', '+10', 87, 10, 'Ten more seats']].forEach(function (k) { X.key(k[0], k[1], k[2], 22.5, k[3] > 0, k[4], function () { sound(put(d.on, d.t[d.on] + k[3]) ? 'pop' : 'no'); }, 5, 111); });
    r.ans.forEach(function (v, i) {
      K.hot(X, 'floor' + (i + 1), 5.2, ATT + H * (i + 0.5), 10, Math.min(H, 14), 'Floor ' + (i + 1), function () { d.on = i; sound('tick'); }, 10);
      K.touch(st, { x: X0, y: ATT + H * i, w: 98 - X0, h: H, z: 8, dir: 'h', on: live, at: function () { return end || run || d.on !== i ? null : [clamp(X0 + d.t[i] * u + 4, 14, 95), feet(i) - 4]; }, value: function () { return d.t[i]; }, want: function (x) { return clamp(Math.round((x - 4 - X0) / u), 0, cap); }, set: function (v) { if (put(i, v)) { sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } } });
    });
    // the lowest floor without enough seats: that is where the mailman comes in
    var shortAt = function () { var i, at = -1; for (i = 0; i < r.n; i++) if (d.t[i] < r.ans[i]) at = i; return at; };
    var draw = function () {
      if (!X.started()) { V.set(warm.svg()); return; }
      var s = '', i, j, help = X.demo || X.help || X.won();
      // the attic
      s += D.poly([[2, ATT], [20, 27.5], [80, 27.5], [98, ATT]], '#e9c79c', 'stroke="#b5533c" stroke-width="2.4"') + D.rect(70, 25.4, 5, 7, '#b5533c');
      var a = [], b = []; for (j = 0; j < r.s; j++) a.push([46 + (j - (r.s - 1) / 2) * Math.min(9.6, 54 / r.s), feet(-1)]); s += crowd(0, a, gw(-1), gw(-1) < 4, popped && popped < r.n ? 'oh' : 'ok');
      s += D.rect(76, 31.8, 17, 8, '#fffaf0', 1.6, 'stroke="#b5533c" stroke-width=".8"') + K.txt(84.5, 37.6, '× ' + r.k, 5.4, '#b5213f');
      for (i = 0; i < r.n; i++) {
        var y = ATT + H * i, f = feet(i), n = d.t[i], th = Math.min(4, H * 0.2), on = d.on === i && !end && !run && !X.won(); s += D.rect(2, y, 96, H, WALL[i]); for (j = 0; j < 12; j++) s += D.rect(4 + j * 8, y, 3, H, STRIPE[i], 0, 'opacity=".55"'); s += D.rect(26 + i * 25, y + 2.6, 9, Math.min(9, H * 0.42), '#c98a4a', 0.8) + D.rect(27.2 + i * 25, y + 3.8, 6.6, Math.min(9, H * 0.42) - 2.4, '#fff6ea', 0.4) + D.circ(30.5 + i * 25, y + 2.6 + Math.min(9, H * 0.42) / 2, 1.5, SHAWL[i], 'opacity=".7"') + D.rect(2, f - 0.4, 96, 1.6, '#8a5638') + D.rect(2, y, 96, 0.7, '#fff6ea');
        if (help && !popped) { var up = i ? r.ans[i - 1] : r.s, m = Math.min(up, Math.ceil(n / r.k)); if (i === d.on && (!i || d.t[i - 1] === up)) for (j = 0; j < Math.min(m, 24); j++) s += D.rect(X0 + j * r.k * u + 0.25, f - th - Math.min(8, H * 0.4), Math.min(r.k, n - j * r.k) * u - 0.5, Math.min(7.4, H * 0.38), j % 2 ? 'rgba(255,255,255,.75)' : 'rgba(214,69,107,.24)', 1); }
        // who is on this floor by now
        if (popped > i) {
          var w = gw(i), lie = end === 'short' && i === shortAt(), mk = Math.min(1.1, H / 17), mx = Math.min(X0 + n * u + 1, 95 - 24 * mk); a = [[], []]; b = [[], []];
          for (j = 0; j < r.ans[i]; j++) { var sx = seat(j), up = j % 2 ? w * 0.42 : 0; if (j < n) a[j % 2].push([sx, f - th + 1.2 - up]); else b[j % 2].push([sx, f - 0.2 - up - (lie && sx > mx && sx < mx + 23 * mk ? 3.6 * mk : 0)]); }
          if (b[0].length || b[1].length) s += (lie ? mailman(mx, f, mk) : '') + [1, 0].map(function (q) { return crowd(i + 1, b[q], w, w < 4.4, 'cross', function () { return end === 'short' ? 'class="k-shake"' : ''; }); }).join('');
          s += crowd(i + 1, a[1], w, w < 4.4, 'ok') + crowd(i + 1, a[0], w, w < 4.4, 'ok'); if (n > r.ans[i] && end) s += D.pic('🐈', X0 + (r.ans[i] + n) / 2 * u, f - th - 2.6, 8);
        }
        // the tea table: one cup for every seat, a darker line after every ten
        if (n) { s += D.rect(X0, f - th, n * u, th - 0.6, '#fffaf0', 0.6, 'stroke="' + (on ? '#b5213f' : '#b99a86') + '" stroke-width="' + (on ? 0.7 : 0.45) + '"') + D.rect(X0, f - 1.5, n * u, 0.9, '#d6456b', 0.4); for (j = 0; j < n; j++) s += D.circ(seat(j), f - th * 0.62, Math.min(0.95, u * 0.3), Math.floor(j / r.k) % 2 && help ? '#e8902c' : '#2f8fb3'); for (j = 10; j < n; j += 10) s += D.line(X0 + j * u, f - th - 0.8, X0 + j * u, f - 0.8, '#7a3b52', 0.6); }
        s += D.rect(2.8, y + H / 2 - 4.6, 7, 9.2, on ? '#fff3b0' : '#fffaf0', 1.4, 'stroke="' + (on ? '#e8902c' : '#b99a86') + '" stroke-width="' + (on ? 0.9 : 0.5) + '"') + K.txt(6.3, y + H / 2 + 1.7, n || '?', 4.7, n ? INK : '#b99a86');
      }
      s += D.rect(2, ATT, 96, 99.8 - ATT, 'none', 0.6, 'stroke="#b5533c" stroke-width="1.4"'); V.set(s);
    };
    warm.draw = function () { if (!X.started()) V.set(warm.svg()); };
    // one floor after the other
    var pop = function (then) { home(); var go = function (i) { if (i >= r.n) { run = null; then(); return; } run = tween(X, i ? 800 : 380, function () {}, function () { popped = i + 1; sound(i % 2 ? 'ding' : 'pop'); (i ? [15, 45, 75] : [36, 46, 56]).forEach(function (x) { fx.boom(st, 'spark', x, feet(i - 1) - 3, { n: 8 }); }); fx.boom(st, 'dust', 50, feet(i), { n: 14 }); draw(); go(i + 1); }); }; run = function () {}; go(0); };
    return {
      draw: draw,
      point: function () { if (end || run) return null; if (!X.help && !X.demo) return X.teach && !d.moved ? [X0 + 7, feet(0) + 1] : null; var i, bad = -1; for (i = r.n - 1; i >= 0; i--) if (d.t[i] !== r.ans[i]) bad = i; if (bad < 0) return null; if (d.on !== bad) return [8, ATT + H * (bad + 0.5) + 5]; if (!d.moved) return [X0 + 7, feet(0) + 1]; var v = r.ans[bad] - d.t[bad]; return v >= 10 ? [91, 117] : v > 0 ? [66, 117] : v > -10 ? [41, 117] : [17, 117]; },
      begin: function () { draw(); },
      miss: function () {
        X.say('Pop! Pop! Pop! Here they come...'); pop(function () { if (X.won()) return; var i = shortAt(); if (i < 0) { i = 0; while (i < r.n - 1 && d.t[i] === r.ans[i]) i += 1; } var gone = r.ans[i] - d.t[i]; end = gone > 0 ? 'short' : 'long'; sound(gone > 0 ? 'toot' : 'no'); if (gone > 0) fx.shake(st, 1); X.say(gone > 0 ? gone + (gone === 1 ? ' granny has' : ' grannies have') + ' no seat on floor ' + (i + 1) + '. Poor mailman!' : (-gone) + ' empty seats on floor ' + (i + 1) + '. The cat likes it.'); draw(); });
        X.later(8000, home);
      },
      win: function () { X.say('Pop! Pop! A seat for every granny.'); pop(function () { end = 'right'; draw(); fx.boom(st, 'confetti', 50, 70, { n: 44 }); for (var i = 0; i < 4; i++) fx.fly(st, X.pick(), [46, 36], [18 + i * 22, 92], { size: 9, spin: 200, ms: 700 + i * 140 }); if (X.index === X.total - 1) fx.finale(X, ['#d6456b', '#2f8fb3', '#e8902c']); }); }
    };
  }

  /* ---------------------------------------------------------------- game 2: the in and out table */
  function table(X) {
    var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 79, 3, true), warm = knock(X), live = function () { return X.started() && !X.won(); }, run = null, end = '', at = -1, poke = -1;
    var Y0 = 65.5, Y1 = 99.4, per = function (line) { return r[line] <= 6 ? (line === 'y' ? Math.max(r.k, Math.min(6, Math.floor(6 / r.k) * r.k)) : r[line]) : Math.floor(10 / r.k) * r.k; };
    var cells = function (line) { var n = r[line], p = Math.min(per(line), n), rows = Math.ceil(n / p), h = Math.min(17, (Y1 - Y0) / rows), w = Math.min(92 / p, 15), i, a = []; for (i = 0; i < n; i++) { var row = Math.floor(i / p); a.push({ x: 50 + (i % p - (p - 1) / 2) * w, y: Y1 - (Y1 - Y0 - rows * h) / 2 - (rows - 1 - row) * h, w: w, h: h }); } return a; };
    // one thing to sweep over: a granny to pop, or a bunch that fits into one big granny
    var unit = function (line, i) { var c = cells(line); if (d[line].tool !== 'pack') return c[i]; var g = c.slice(i * r.k, (i + 1) * r.k), a = g[0], b = g[g.length - 1]; return { x: (a.x + b.x) / 2, y: a.y, w: b.x - a.x + a.w, h: a.h }; };
    var home = function () { if (run) { run(); run = null; } end = ''; };
    var result = function (line) { var q = d[line]; return !q.tool || !q.done.length ? 0 : q.tool === 'pop' ? q.done.length * r.k : q.done.length; };
    var use = function (i) { var q = d[d.on]; if (!q.tool) { poke = i; sound('toot'); X.say(['Hello, dear! Pop me or pack me?', 'Eat something! Then choose: pop or pack?'][(i || 0) % 2]); return false; } poke = -1; if (i == null || q.done.indexOf(i) >= 0) return false; home(); q.done.push(i); d.moved = true; sound(q.tool === 'pop' ? 'pop' : 'tick'); var c = unit(d.on, i); fx.boom(st, 'spark', c.x, c.y - c.h / 2, { n: 7 }); if (q.done.length % 4 === 0 || q.done.length === units(r, d, d.on)) fx.note(st, c.x, c.y - c.h, result(d.on), '#fff3b0'); return true; };
    var next = function () { var i, n = units(r, d, d.on); for (i = 0; i < n; i++) if (d[d.on].done.indexOf(i) < 0) return i; return null; };
    var spot = K.hot(X, 'spot', 50, 80, 9.6, 9.6, 'The next granny', function () { use(next()); }, 7);
    [['pop', 'Pop open', 26.5], ['pack', 'Pack up', 73.5]].forEach(function (k) {
      var pic = k[0] === 'pop' ? P.at(-13, 6.4, 0.72, granny(0, 'ok')) + D.arrow(-6.6, 0.6, -1.6, 0.6, INK, 0.9) : '', j; for (j = 0; j < r.k; j++) pic += P.at((k[0] === 'pop' ? 1.4 : -17) + j * (r.k > 3 ? 3.7 : 4.6), 6.2, 0.38, granny(1, 'ok', true)); if (k[0] === 'pack') pic += D.arrow(2.4, 0.6, 7.4, 0.6, INK, 0.9) + P.at(13.6, 6.4, 0.72, granny(0, 'ok'));
      X.g(st.sprite({ id: k[0], html: '<svg viewBox="-22.500 -9 45 18" style="width:100%;height:100%;overflow:visible">' + D.rect(-22, -8.6, 44, 17, '#fff6e6', 3, 'stroke="#b5533c" stroke-width=".8"') + pic + '</svg>', w: 45, h: 18, x: k[2], y: 111, z: 9, label: k[1], tap: X.act(function () { home(); if (d[d.on].tool !== k[0]) { d[d.on].tool = k[0]; d[d.on].done = []; } sound('ding'); }) }));
    });
    if (r.kind === 'both') [['lineOut', 'y', 58], ['lineIn', 'x', 49]].forEach(function (q) { K.hot(X, q[0], 18, q[2], 31, 9.6, q[1] === 'x' ? 'The line with a number in' : 'The line with a number out', function () { home(); d.on = q[1]; sound('tick'); }, 12); });
    K.touch(st, { x: 2, y: Y0 - 1, w: 96, h: Y1 - Y0 + 2, z: 11, on: live, start: function () { at = -1; }, value: function () { return at; }, want: function (x, y) { var n = units(r, d, d.on), best = null, far = 3, i; for (i = 0; i < n; i++) { var c = unit(d.on, i), e = Math.max(Math.abs(x - c.x) - c.w / 2, Math.abs(y - (c.y - c.h / 2)) - c.h / 2, 0); if (e < far) { far = e; best = i; } } return best; }, set: function (v) { at = v; if (use(v)) X.say(X.askFor()); X.draw(); st.changed(); } });
    var house = function (big, n) {
      var s = '', y = 60.6, j; s += D.oval(68, y + 0.6, 33, 1.4, 'rgba(60,30,50,.25)') + D.rect(46, 39, 44, 21.6, '#f6c9cf', 1, 'stroke="#b5533c" stroke-width=".9"') + (big ? '' : D.poly([[42, 39.4], [68, 26.6], [94, 39.4]], '#b5533c'));
      if (big) { s += crowd(1, [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (i) { return [48 + i * 5, 41 - (i % 3) * 2.4]; }), 7, true, 'oh') + '<g transform="rotate(-9 68 30)">' + D.poly([[42, 33.4], [68, 21], [94, 33.4]], '#b5533c') + '</g>'; }
      [[50, 'in'], [79, 'out']].forEach(function (q) { s += D.rect(q[0], 46.4, 8.6, 14.2, '#7a3b52', 1.4) + D.circ(q[0] + 7, 54, 0.6, '#ffd86b') + D.rect(q[0] - 1.6, 41.4, 11.8, 4.8, '#fffaf0', 1, 'stroke="#b5533c" stroke-width=".4"') + K.txt(q[0] + 4.3, 45, q[1], 3.6, INK); });
      s += D.rect(61.6, 45, 13.6, 9.6, '#fff3b0', 1.4, 'stroke="#e8902c" stroke-width=".7"') + K.txt(68.4, 51.6, '× ' + r.k, 5.4, '#b5213f'); s += D.arrow(38, 55, 48, 55, '#7a3b52', 0.9) + D.arrow(89.6, 55, 97.6, 55, '#7a3b52', 0.9); return s;
    };
    var draw = function () {
      if (!X.started()) { V.set(warm.svg()); return; }
      var s = '', help = X.demo || X.help || X.won(), lines = [[r.show[0], r.show[1], '']], q = d[d.on], c, i, j, n = units(r, d, d.on); if (r.x) lines.push([r.x, result('x') || '?', 'x']); if (r.y) lines.push([result('y') || '?', r.y, 'y']);
      s += D.rect(0, 60.6, 100, 40, '#d9b48a') + D.rect(0, 60.6, 100, 1, '#b5835a'); for (i = 0; i < 5; i++) s += D.line(0, 68 + i * 7.6, 100, 68 + i * 7.6, '#c79f74', 0.5); s += house(end === 'burst');
      // the table: in on the left, out on the right
      s += D.rect(2.4, 26.4, 31.4, 8.2, '#b5533c', 1.6) + K.txt(10.4, 32.2, 'in', 4.6, '#ffffff') + K.txt(25.8, 32.2, 'out', 4.6, '#ffffff'); lines.forEach(function (l, i) { var y = 35 + i * 9, on = l[2] && l[2] === d.on && !X.won(); if (r.kind === 'both') y = [35, 44.2, 53.4][i]; s += D.rect(2.4, y, 31.4, 8.6, on ? '#fff3b0' : '#fffaf0', 1, 'stroke="' + (on ? '#e8902c' : '#d9b9a2') + '" stroke-width="' + (on ? 0.9 : 0.5) + '"') + D.line(18.1, y + 1, 18.1, y + 7.6, '#d9b9a2', 0.5) + K.txt(10.4, y + 6.1, l[0], 5.2, l[2] === 'y' ? '#b5213f' : INK) + K.txt(25.8, y + 6.1, l[1], 5.2, l[2] === 'x' ? '#b5213f' : INK); });
      if (help) s += K.txt(38, 64.8, d.on === 'x' ? 'They go in. Before the pop.' : 'They came out. After the pop.', 3.6, '#6b3a22', 'start');
      // the crowd of the line the child works on. In is big, out is small
      c = cells(d.on); var small = d.on === 'y', w = Math.min(c[0].w * 0.95, c[0].h * 0.6) * (small ? 0.78 : 1), whole = [], kids = [], big = []; c.forEach(function (p, i) { var u = q.tool === 'pack' ? Math.floor(i / r.k) : i; if (q.done.indexOf(u) < 0 && !(i === poke && !q.tool)) whole.push([p.x, p.y]); });
      if (poke >= 0 && !q.tool && c[poke]) big.push([c[poke].x, c[poke].y - 2.4]);   // the one who was just touched hops up
      if (q.tool === 'pack' && !X.won()) for (i = 0; i < n; i++) if (q.done.indexOf(i) < 0) { var b = unit(d.on, i); s += D.rect(b.x - b.w / 2 + 0.6, b.y - b.h + 0.4, b.w - 1.2, b.h - 0.2, 'rgba(255,255,255,.35)', 2, 'stroke="#a8683c" stroke-width=".5" stroke-dasharray="1.4 1"'); }
      q.done.forEach(function (i) { var p = unit(d.on, i); if (q.tool === 'pack') big.push([p.x, p.y]); else for (j = 0; j < r.k; j++) kids.push([p.x + (j - (r.k - 1) / 2) * p.w * 0.94 / r.k, p.y - (j % 2) * p.h * 0.12]); });
      s += crowd(small ? 1 : 0, whole, w, w < 4, 'ok') + (kids.length ? crowd(small ? 2 : 1, kids, Math.min(c[0].w / r.k * 1.05, w * 0.8), true, 'ok') : '') + (big.length ? crowd(q.tool ? small ? 0 : 3 : small ? 1 : 0, big, q.tool ? Math.min(c[0].h * 0.64, c[0].w * r.k * 0.8, 10) : w * 1.12, false, q.tool ? 'ok' : 'oh') : '');
      V.set(s); i = next(); if (i != null && n) { var m = unit(d.on, i); if (spot.x !== m.x || spot.y !== m.y - m.h / 2) spot.moveTo(m.x, m.y - m.h / 2, { jump: true }); }
      ['pop', 'pack'].forEach(function (t) { var e = st.get(t); if (e) { e.el.style.filter = q.tool === t ? 'drop-shadow(0 0 1.200cqw #fff27a) drop-shadow(0 0 .6cqw #ff7a00)' : 'none'; e.el.style.opacity = !q.tool || q.tool === t ? 1 : 0.8; } });
    };
    warm.draw = function () { if (!X.started()) V.set(warm.svg()); };
    // a few grannies walk in on the left, and more of them come out on the right
    var walk = function (n, then) { home(); var i, k = 0, m = Math.min(n, 5), t = 0, all = m * 170 + 1100; run = tween(X, all, function (q) { while (k < m && q * all > t) { (function (j) { fx.fly(st, '', [36, 56], [54, 55], { html: '<svg viewBox="-6 -17 12 18" style="width:100%">' + granny(0, 'ok') + '</svg>', size: 8, ms: 420, high: 5, then: function () { sound(j % 2 ? 'pop' : 'tick'); for (i = 0; i < r.k; i++) fx.fly(st, '', [83, 55], [92 + i * 4, 40 + (i * 13 + j * 7) % 22], { html: '<svg viewBox="-6 -17 12 18" style="width:100%">' + granny(1, 'ok', true) + '</svg>', size: 5.4, ms: 480 + i * 60, high: 9 }); } }); })(k); k += 1; t += 170; } }, function () { run = null; then(); }); };
    return {
      draw: draw,
      point: function () { if (end || run) return null; var hint = X.help || X.demo, q = d[d.on], tool = d.on === 'x' ? 'pop' : 'pack'; if (!hint && (!X.teach || d.moved)) return null; if (hint && q.tool !== tool) return tool === 'pop' ? [30, 118] : [77, 118]; var i = next(); if (i == null) return null; var c = unit(d.on, i); return [c.x + 2, c.y - c.h / 2 + 5]; },
      begin: function () { draw(); },
      miss: function () {
        var inn = d.y.tool === 'pop' && r.y ? r.y * r.k : r.x ? r.x : 0, burst = !!(r.y && d.y.tool === 'pop'); X.say('Ding dong! In they go...');
        walk(burst ? inn : r.x, function () { if (X.won()) return; end = burst ? 'burst' : 'few'; sound(burst ? 'toot' : 'no'); if (burst) { fx.shake(st, 1.4); fx.boom(st, 'smoke', 68, 38, { n: 18 }); fx.boom(st, 'confetti', 68, 34, { n: 18 }); } X.say(burst ? inn + ' went in, so ' + inn * r.k + ' come out! The roof is off.' : 'But ' + r.x * r.k + ' came out! The table says ' + result('x') + '.'); draw(); });
        X.later(7600, home);
      },
      win: function () { X.say('Ding dong! In they go, out they hop.'); walk(r.y ? r.y / r.k : r.x, function () { end = 'right'; draw(); fx.boom(st, 'confetti', 68, 46, { n: 40 }); fx.fly(st, X.pick(), [83, 54], [22, 86], { size: 11, spin: 300 }); if (X.index === X.total - 1) fx.finale(X, ['#d6456b', '#2f8fb3', '#e8902c']); }); }
    };
  }
})();
