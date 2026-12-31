/* Sidekick game shell: nestinggrannies. Nesting Grannies, a tall narrow house at tea time (grades 3 to 5). It sits on core.js, look.js, pieces.js.
   Grannies like nesting dolls: pop one open and smaller grannies hop out, always the same number. So × 3 is something that happens to EVERY granny.
     start: 2, times: 3, terms: 2       2 grannies in the attic. Pull out the tea table on every floor before they pop: 6 seats, then 18.
                                        The slip: + 3 instead of × 3, so 5 and 8 seats. The shell works it out itself. Who has no seat sits down on the mailman.
     start: 5, times: 2, terms: 3, done: true    the cat laid the tables already, with + 2 on every floor. The child mends them (say who in the ask)
     table: 3, show: [2, 6], out: 12    an in and out table. 12 came out. How many went in?   Send 4 in on scooters.              slip: 36, three buses and six scooters, and the roof flies off
     table: 4, show: [3, 12], in: 8     8 go in. How many come out?      Get rides home for 32.              slip: 2, and thirty have no ride
     kind: 'both', table: 3, show: [2, 6], in: 6, out: 24     both lines are open. Touch a line to work on it.           slip: 24 × 3 for the second one
                                        A bus takes 10, a scooter takes 1. The child makes the number, then the house plays it for real: in × 3 = out.
                                        The slip: input and output are swapped, so the rule runs the wrong way round.
   Limits: seats up to 60, times 2 to 5, two or three floors; in up to 12, out up to 30 and a multiple of the rule (in too, when it stands alone), and out × rule up to 99.
   The rule itself is never an answer or a slip: 3 for × 3 could be the rule, copied.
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
      like: function (r) { return r.kind + (r.done ? ' done' : ''); },
      read: function (o, name) {
        var no = function (t) { fail('nestinggrannies', name + ' ' + t); }, int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, r, i;
        if (o.table) {
          r = { kind: o.in && o.out ? 'both' : o.out ? 'out' : 'in', job: 'table', k: o.table, show: o.show, x: o.in || 0, y: o.out || 0 }; if (!int(r.k, 2, 5)) no('needs `table` from 2 to 5'); if (!Array.isArray(r.show) || r.show[0] * r.k !== r.show[1]) no('needs `show`, a finished line such as [2, ' + 2 * r.k + ']');
          if (!r.x && !r.y) no('needs `in` or `out`'); if (r.x && !int(r.x, 2, 12)) no('needs `in` from 2 to 12'); if (r.y && (!int(r.y, 4, 30) || r.y % r.k)) no('needs `out` up to 30, a multiple of the rule'); if (r.kind === 'in' && r.x % r.k) no('needs an `in` that is a multiple of the rule, or the slip is no whole number'); if (r.y * r.k > 99) no('has a slip over 99: choose a smaller `out`'); if (r.y === r.k * r.k || r.x === r.k * r.k) no('has the rule itself as an answer or a slip'); return r;
        }
        r = { kind: 'floors', job: 'floors', done: !!o.done, s: o.start, k: o.times, n: o.terms || 3, ans: [], trap: [] }; if (!int(r.s, 1, 12) || !int(r.k, 2, 5) || !int(r.n, 2, 3)) no('needs `start`, `times` (2 to 5) and `terms` (2 or 3)');
        for (i = 0; i < r.n; i++) { r.ans.push((i ? r.ans[i - 1] : r.s) * r.k); r.trap.push((i ? r.trap[i - 1] : r.s) + r.k); } r.top = r.ans[r.n - 1]; if (r.top > 60) no('ends at ' + r.top + '. At most 60 seats'); if (r.ans[0] === r.trap[0]) no('starts with 2 × 2, where + 2 is just the same'); return r;
      },
      data: function (G) { var r = G.r; return r.job === 'floors' ? { t: r.done ? r.trap.slice() : r.ans.map(function () { return 0; }), on: 0 } : { on: r.y ? 'y' : 'x', x: 0, y: 0 }; },
      say: function (G) { return G.r.job === 'floors' ? 'Pull out every tea table. Then the grannies pop!' : 'A bus takes 10 grannies, a scooter takes 1. Send as many as you need.'; },
      ask: function (G) { var r = G.r; return r.job === 'floors' ? 'Start with ' + r.s + (r.s === 1 ? ' granny' : ' grannies') + '. Rule: × ' + r.k + '. How many seats on each floor?' : r.kind === 'out' ? r.y + ' grannies came out. How many went in?' : r.kind === 'in' ? r.x + ' grannies go in. How many come out?' : 'Rule: × ' + r.k + '. Fill in both empty places!'; },
      action: function (G) { return G.r.job === 'floors' ? 'Pop!' : 'Ring the bell'; },
      win: function (G) { var r = G.r; return r.job === 'floors' ? [r.s].concat(r.ans).join(', ') + '. Every time × ' + r.k + '.' : (r.x ? r.x + ' in: ' + r.x + ' × ' + r.k + ' = ' + r.x * r.k + ' out. ' : '') + (r.y ? r.y + ' out: ' + r.y + ' ÷ ' + r.k + ' = ' + r.y / r.k + ' in.' : ''); },
      why: function (G) { var r = G.r; return r.job === 'floors' ? '× ' + r.k + ' is not ' + r.k + ' more. EVERY granny has ' + r.k + ' inside.' : r.kind === 'in' ? 'In is before the pop. Those ' + r.x + ' still have ' + r.k + ' each inside.' : r.y + ' is the OUT number. They popped already. Pack them up again!'; },
      tell: function (G, d) {
        var r = G.r, i; if (r.job === 'floors') { if (this.trap(r, d)) return null; for (i = 0; i < r.n; i++) if (d.t[i] !== r.ans[i]) return 'Look at floor ' + (i + 1) + '. ' + (i ? r.ans[i - 1] : r.s) + ' grannies pop, ' + r.k + ' out of each.'; return null; }
if (r.y && d.y !== r.y / r.k) return d.y === r.y * r.k ? r.y + ' is the OUT number. They popped already. Pack them up again!' : 'Out of ' + d.y + ' come ' + d.y * r.k + '. We want ' + r.y + ' to come out.';
        return r.x && d.x !== r.x * r.k ? d.x * r.k === r.x ? 'In is before the pop. Those ' + r.x + ' still have ' + r.k + ' each inside.' : r.x + ' go in, and ' + r.k + ' hop out of each. Count them all.' : null;
      },
      how: function (G) { var r = G.r; return r.job === 'floors' ? ['Every granny has ' + r.k + ' smaller ones inside.', 'Pull each table so everybody gets a seat.'] : ['In is before the pop. Out is after.', { at: 1, say: 'A bus takes 10, a scooter takes 1.' }]; },
      lesson: function (G) {
        var r = G.r; if (r.job === 'floors') return ['Every granny opens, and ' + r.k + ' hop out of each.', r.s + ' × ' + r.k + ' = ' + r.ans[0] + '. Then ' + r.ans[0] + ' × ' + r.k + ' = ' + r.ans[1] + '.', 'Always use × ' + r.k + ' on the newest number.'];
        return r.kind === 'in' ? ['In is before the pop.', 'So pop every one: ' + r.x + ' × ' + r.k + ' = ' + r.x * r.k + '.'] : ['Out is after the pop. Go backward!', 'Pack ' + r.k + ' into each: ' + r.y + ' ÷ ' + r.k + ' = ' + r.y / r.k + '.'].concat(r.x ? ['In still has to pop: ' + r.x + ' × ' + r.k + ' = ' + r.x * r.k + '.'] : []);
      },
      steps: function (G, slip) {
        var r = G.r, out = []; if (r.done) { if (slip) return [{ tap: 'one' }, { tap: 'one0' }]; r.ans.forEach(function (v, i) { var n = v - r.trap[i], a = Math.abs(n), m = n < 0 ? '0' : ''; if (!n) return; out.push({ tap: 'floor' + (i + 1) }); if (a > 9) out.push({ tap: 'ten' + m, times: Math.floor(a / 10) }); if (a % 10) out.push({ tap: 'one' + m, times: a % 10 }); }); return out; } if (r.job === 'floors') { (slip ? r.trap : r.ans).forEach(function (v, i) { out.push({ tap: 'floor' + (i + 1) }); if (v > 9) out.push({ tap: 'ten', times: Math.floor(v / 10) }); if (v % 10) out.push({ tap: 'one', times: v % 10 }); }); return out; }
var go = function (line, v) { if (r.kind === 'both') out.push({ tap: line === 'x' ? 'lineIn' : 'lineOut' }); if (v > 9) out.push({ tap: 'ten', times: Math.floor(v / 10) }); if (v % 10) out.push({ tap: 'one', times: v % 10 }); };
        if (r.y) go('y', slip ? r.y * r.k : r.y / r.k); if (r.x) go('x', slip && r.kind === 'in' ? r.x / r.k : r.x * r.k); return out;
      },
      check: function (r, d) { return r.job === 'floors' ? r.ans.every(function (v, i) { return d.t[i] === v; }) : d.x === r.x * r.k && d.y === r.y / r.k; },
      trap: function (r, d) { return r.job === 'floors' ? r.trap.every(function (v, i) { return d.t[i] === v; }) : slipped(r, d); },
      ready: function (r, d) { return r.done ? true : r.job === 'floors' ? d.t.every(Boolean) : (!r.x || d.x > 0) && (!r.y || d.y > 0); },
      scene: function (X) { return X.r.job === 'floors' ? floors(X) : table(X); }
    });
  });
  // the rule ran the wrong way on one line at least, and every other line is right
  function slipped(r, d) { var y = r.y && d.y === r.y * r.k, x = r.x && d.x * r.k === r.x; return !!(x || y) && (!r.y || y || d.y === r.y / r.k) && (!r.x || x || d.x === r.x * r.k); }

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

  /* ---------------------------------------------------------------- game 2: the in and out table. Buses of 10 and scooters of 1 bring the grannies in, or drive them home */
  // a bus for ten, 14.4 wide and 7.8 high, its wheels on y. n: how many sit in it. A scooter for one, about 4.6 wide
  var bus = function (x, y, n, k, c) { var s = D.rect(0, -7.4, 14.4, 6.4, c, 1.3, 'stroke="#5b2438" stroke-width=".45"') + D.circ(3.2, -0.9, 1.1, '#2b2230') + D.circ(11.2, -0.9, 1.1, '#2b2230') + D.rect(0.6, -4.4, 13.2, 0.5, '#fffaf0'), i; for (i = 0; i < 10; i++) { var wx = 0.9 + (i % 5) * 2.58, wy = i < 5 ? -6.9 : -3.7; s += D.rect(wx, wy, 2.2, 2.2, '#fff6e6', 0.4) + (i < n ? D.circ(wx + 1.1, wy + 0.8, 0.85, '#eceaf0') + D.circ(wx + 1.1, wy + 1.15, 0.7, '#f3c9a5') + D.rect(wx + 0.3, wy + 1.6, 1.6, 0.6, SHAWL[k], 0.2) : ''); } return P.at(x, y, 1, s); };
  var scooter = function (x, y, z, full, k) { return P.at(x, y, z, D.circ(-1.5, -0.7, 0.75, '#2b2230') + D.circ(1.6, -0.7, 0.75, '#2b2230') + D.path('M-2.300 -1.700h3.200l.9 -2.300h.8', 'none', 'stroke="#e8902c" stroke-width=".85"') + (full ? P.at(-0.7, -1.7, 0.3, granny(k, 'ok', true)) : D.rect(-2.2, -2.5, 2.2, 0.7, '#7a3b52', 0.3))); };
  function table(X) {
    var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 79, 3, true), warm = knock(X), live = function () { return X.started() && !X.won(); }, run = null, act = null, hist = { x: [], y: [] }, slid = false, dn = null, wore = '';
    // the yard: left of the middle stands who goes in, right of it who comes out
    var LEFT = 2.4, RIGHT = 52, WIDE = 45.6, TOP = 67.5, LOW = 99.2, need = function (line) { return line === 'x' ? r.x * r.k : r.y / r.k; };
    var home = function () { if (run) { run(); run = null; } act = null; }, open = function () { return ['y', 'x'].filter(function (l) { return r[l] && d[l] !== need(l); }); };
    var add = function (v) { var l = d.on; if (d[l] + v > 99) { sound('no'); X.say('The yard is full!'); return; } home(); d[l] += v; d.moved = true; hist[l].push(v); sound(v > 1 ? 'ding' : 'pop'); fx.boom(st, 'dust', l === 'x' ? 75 : 25, 97, { n: v > 1 ? 12 : 5 }); X.say(X.askFor()); };
    // where buses and scooters park on one side of the yard
    var park = function (x0, n) { var b = Math.floor(n / 10), o = n % 10, a = [], i, few = b <= 3; for (i = 0; i < b; i++) a.push({ x: x0 + 0.6 + (i % 3) * 15.2, y: (few ? 78 : 75.4) + Math.floor(i / 3) * 8.1, n: 10 }); for (i = 0; i < o; i++) a.push(few ? { x: x0 + 5 + (i % 5) * 9, y: 89 + Math.floor(i / 5) * 10, n: 1, z: 1.55 } : { x: x0 + 3 + i * 4.9, y: LOW, n: 1, z: 0.95 }); return a; };
    var rides = function (x0, n, sit, k, c) { return park(x0, n).map(function (p) { var q = clamp(sit, 0, p.n); sit -= q; return p.n > 1 ? bus(p.x, p.y, q, k, c) : scooter(p.x, p.y, p.z, q > 0, k); }).join(''); };
    // a crowd on one side: feet of every granny
    var spots = function (x0, n) { var p = n <= 6 ? n : n <= 12 ? 6 : n <= 30 ? Math.max(6, Math.floor(8 / r.k) * r.k) : 12, rows = Math.ceil(n / p), w = Math.min(9, WIDE / p), h = Math.min(15, (LOW - TOP) / rows), a = [], i; for (i = 0; i < n; i++) a.push([x0 + WIDE / 2 + (i % p - (Math.min(p, n) - 1) / 2) * w, LOW - (LOW - TOP - rows * h) / 2 - (rows - 1 - Math.floor(i / p)) * h, w, h, p]); return a; }, size = function (a) { return a.length ? Math.min(a[0][2] * 0.95, a[0][3] * 0.62) : 1; };

    st.zone({ id: 'yard', x: 2, y: 62, w: 96, h: 40, look: 'ghost', layout: 'free', label: 'The yard', showLabel: false, onDrop: function (sp) { sp.home(); sp.moveTo(sp.value > 1 ? 22 : 57, 111.5, { jump: true }); if (live()) { X.wave += 1; add(sp.value); X.draw(); } } });
    [['ten', 10, 22, 38], ['one', 1, 57, 28]].forEach(function (q) {
      var sp = X.g(st.sprite({ id: q[0], html: '', w: q[3], h: 15.5, x: q[2], y: 111.5, z: 14, drag: true, value: q[1], kind: 'ride', label: q[1] > 1 ? 'A bus for ten grannies' : 'A scooter for one granny', tap: function () { if (st.picked) st._pick(null); if (slid || !live()) return; X.wave += 1; add(q[1]); X.draw(); } }));
      sp.el.addEventListener('pointerdown', function (e) { dn = [e.clientX, e.clientY]; slid = false; }); sp.el.addEventListener('pointermove', function (e) { if (dn && Math.abs(e.clientX - dn[0]) + Math.abs(e.clientY - dn[1]) > 7) slid = true; });
    });
    // the pictures on the two: full when they bring grannies in, empty when they wait for the ones who come out
    var dress = function () { if (wore === d.on) return; wore = d.on; var full = d.on === 'y', k = full ? 0 : 1; [['ten', 38], ['one', 28]].forEach(function (q) { var sp = st.sprites[q[0]], w = q[1]; if (sp) sp.set({ html: '<svg viewBox="' + [-w / 2, -8, w, 15.5].join(' ') + '" style="width:100%;height:100%;overflow:visible;pointer-events:none">' + D.rect(-w / 2 + 0.4, -7.6, w - 0.8, 14.7, '#fff6e6', 3, 'stroke="#b5533c" stroke-width=".8"') + (q[0] === 'ten' ? P.at(-16.5, 5.6, 1.45, bus(0, 0, full ? 10 : 0, k, '#d6456b')) + K.txt(11.4, 2.2, '10', 6, INK) : scooter(-5, 5.4, 2.1, full, k) + K.txt(7.4, 2.2, '1', 6, INK)) + '</svg>', w: w, h: 15.5 }); }); };
    X.key('undo', '↩', 86, 20, false, 'Take the last one back', function () { var l = d.on; home(); if (!hist[l].length) { sound('no'); return; } d[l] -= hist[l].pop(); d.moved = d.x + d.y > 0; sound('tick'); }, 5.5, 111.5, 13);
    if (r.kind === 'both') [['lineIn', 'x', 48.6], ['lineOut', 'y', 57.8]].forEach(function (q) { K.hot(X, q[0], 18, q[2], 31, 9.6, q[1] === 'x' ? 'The line with a number in' : 'The line with a number out', function () { home(); d.on = q[1]; sound('tick'); X.say(X.askFor()); }, 12); });

    var house = function (big, more) {
      var s = '', y = 60.6; s += D.oval(68, y + 0.6, 33, 1.4, 'rgba(60,30,50,.25)') + D.rect(46, 39, 44, 21.6, '#f6c9cf', 1, 'stroke="#b5533c" stroke-width=".9"') + (big ? '' : D.poly([[42, 39.4], [68, 26.6], [94, 39.4]], '#b5533c'));
      if (big) { s += crowd(1, [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (i) { return [48 + i * 5, 41 - (i % 3) * 2.4]; }), 7, true, 'oh') + '<g transform="rotate(-9 68 30)">' + D.poly([[42, 33.4], [68, 21], [94, 33.4]], '#b5533c') + '</g>'; }
      [[50, 'in'], [79, 'out']].forEach(function (q) { s += D.rect(q[0], 46.4, 8.6, 14.2, '#7a3b52', 1.4) + D.circ(q[0] + 7, 54, 0.6, '#ffd86b') + D.rect(q[0] - 1.6, 41.4, 11.8, 4.8, '#fffaf0', 1, 'stroke="#b5533c" stroke-width=".4"') + K.txt(q[0] + 4.3, 45, q[1], 3.6, INK); });
      return '<g ' + (more || '') + '>' + s + D.rect(61.6, 45, 13.6, 9.6, '#fff3b0', 1.4, 'stroke="#e8902c" stroke-width=".7"') + K.txt(68.4, 51.6, '× ' + r.k, 5.4, '#b5213f') + D.arrow(38, 55, 48, 55, '#7a3b52', 0.9) + D.arrow(89.6, 55, 97.6, 55, '#7a3b52', 0.9) + '</g>';
    };
    var draw = function () {
      if (!X.started()) { V.set(warm.svg()); return; } dress();
      var s = '', help = X.demo || X.help || X.won(), l = act ? act.l : d.on, lines = [[r.show[0], r.show[1], '']], i, j, a, w, p = act ? act.p : 0, inn = l === 'x' ? r.x : d.y, out = inn * r.k, seats = l === 'x' ? d.x : r.y, over = act && p >= 1 ? Math.max(0, out - seats) : 0, back = act && p >= 1 ? Math.min(out, seats) : 0;
      if (r.x) lines.push([r.x, d.x || '?', 'x']); if (r.y) lines.push([d.y || '?', r.y, 'y']);
      s += D.rect(0, 60.6, 100, 41, '#d9b48a') + D.rect(0, 60.6, 100, 1, '#b5835a'); for (i = 0; i < 5; i++) s += D.line(0, 68 + i * 7.6, 100, 68 + i * 7.6, '#c79f74', 0.5); s += D.line(50, 63, 50, 101, '#fff6e6', 0.7, 'stroke-dasharray="2 1.6"');
      s += house(act && p >= 1 && over > 30, act && p > 0.3 && p < 1 ? 'class="k-shake" style="animation-iteration-count:infinite"' : '');
      // the table: in on the left, out on the right
      s += D.rect(2.4, 26.4, 31.4, 8.2, '#b5533c', 1.6) + K.txt(10.4, 32.2, 'in', 4.6, '#ffffff') + K.txt(25.8, 32.2, 'out', 4.6, '#ffffff'); lines.forEach(function (q, i) { var y = r.kind === 'both' ? [35, 44.2, 53.4][i] : 35 + i * 9, on = q[2] === l && !X.won(), mt = q[0] === '?' || q[1] === '?'; s += D.rect(2.4, y, 31.4, 8.6, on ? '#fff3b0' : '#fffaf0', 1, 'stroke="' + (on ? '#e8902c' : '#d9b9a2') + '" stroke-width="' + (on ? 0.9 : 0.5) + '"' + (mt && !on && d[l] ? ' class="k-glow"' : '')) + D.line(18.1, y + 1, 18.1, y + 7.6, '#d9b9a2', 0.5) + K.txt(10.4, y + 6.1, q[0], 5.2, q[2] === 'y' ? '#b5213f' : INK) + K.txt(25.8, y + 6.1, q[1], 5.2, q[2] === 'x' ? '#b5213f' : INK); });
      if (r.kind !== 'both') s += K.txt(4, 65.7, 'in', 4, '#8a5638', 'start') + K.txt(96, 65.7, 'out', 4, '#8a5638', 'end');
      // who goes in: a crowd when the table knows it, buses and scooters when the child brings them
      var gone = act ? clamp(p * 2, 0, 1) : 0;
      if (l === 'x') { a = spots(LEFT, r.x); w = size(a); s += crowd(0, a.map(function (q, i) { var u = clamp(gone * 1.6 - i / a.length * 0.6, 0, 1); return [q[0] + (54 - q[0]) * u, q[1] + (60 - q[1]) * u - Math.sin(u * Math.PI) * 8]; }).filter(function (q, i) { return gone * 1.6 - i / a.length * 0.6 < 1; }), w, w < 4, 'ok'); if (help && !act) a.forEach(function (q, i) { for (j = 0; j < r.k; j++) s += D.circ(q[0] + (j - (r.k - 1) / 2) * w / (r.k + 0.4), q[1] - w * 0.38, w * 0.12, SHAWL[1], 'stroke="#ffffff" stroke-width=".25"'); }); }
      else if (d.y) { s += rides(LEFT, d.y, Math.round(d.y * (1 - gone)), 0, '#d6456b'); if (gone > 0 && gone < 1) for (i = 0; i < 6; i++) { var u = (gone * 2 + i / 6) % 1; s += P.at(22 + 32 * u, 88 - 28 * u - Math.sin(u * Math.PI) * 6, 0.45, granny(0, 'ok', true)); } }
      // who comes out: the guests of the list on their mats, or the rides that wait for them
      if (l === 'x') { if (d.x) s += rides(RIGHT, d.x, back, 1, '#2f8fb3'); }
      else { a = spots(RIGHT, r.y); w = size(a); if (act) a.forEach(function (q, i) { if (i >= back) s += D.oval(q[0], q[1] - 0.6, q[2] * 0.4, 1.1, '#fff6e6', 'stroke="#b5533c" stroke-width=".35"'); }); s += crowd(1, act ? a.slice(0, back) : a, w, w < 4, 'ok');
        if (help && !act) for (i = 0; i < r.y; i += r.k) { var f = a[i], g = a[i + r.k - 1]; if (f[1] === g[1]) s += D.rect(f[0] - f[2] / 2 + 0.3, f[1] - Math.min(f[3], w * 1.75) - 0.4, g[0] - f[0] + f[2] - 0.6, Math.min(f[3], w * 1.75) + 1, 'none', 1.6, 'stroke="#b5213f" stroke-width=".6"'); } }
      // no ride, or not on the list: they sit down on the mailman
      if (over) { var m = Math.min(over, 60); s += D.rect(LEFT, 66.6, WIDE, 34, '#d9b48a') + mailman(8, LOW + 0.6, 1.3); a = spots(LEFT, m); w = Math.min(size(a), 7.5); s += crowd(2, a.map(function (q) { return [q[0], q[1] - 3.4]; }), w, w < 4.4, 'cross', m <= 24 ? function () { return 'class="k-shake"'; } : null); }
      if (act && p >= 1 && !over && back < seats) s += D.pic('🐈', RIGHT + WIDE - 6, LOW - 4, 9);
      if (act && p >= 1) s += D.rect(RIGHT + 0.6, 62, 37, 7, INK, 3) + K.txt(RIGHT + 19.1, 67.1, out + ' came out', 4.4, '#ffe27a');
      V.set(s);
    };
    warm.draw = function () { if (!X.started()) V.set(warm.svg()); };
    // the bell rings: in they go, the house wobbles, out they hop
    var play = function (line, then) { home(); act = { l: line, p: 0 }; var hit = 0; run = tween(X, 1900, function (q) { act.p = Math.min(0.99, q); var b = Math.floor(q * 9); if (b !== hit) { hit = b; sound(b % 2 ? 'pop' : 'tick'); if (b > 3) fx.boom(st, 'spark', 83, 52, { n: 6 }); } draw(); }, function () { run = null; if (act) act.p = 1; then(); draw(); }); };
    return {
      draw: draw,
      point: function () { if (act) return null; if (!X.help && !X.demo) return X.teach && !d.moved ? [41, 121] : null; var bad = open(); if (!bad.length) return null; if (bad.indexOf(d.on) < 0) return bad[0] === 'x' ? [20, 53] : [20, 62]; var v = need(d.on) - d[d.on]; return v >= 10 ? [28, 119] : v > 0 ? [62, 119] : [88, 119]; },
      begin: function () { draw(); },
      miss: function () {
        var line = open()[0], inn = line === 'x' ? r.x : d.y, out = inn * r.k, seats = line === 'x' ? d.x : r.y, more = out - seats; X.say('Ding dong! ' + inn + (inn === 1 ? ' granny goes' : ' grannies go') + ' in...');
        play(line, function () { if (X.won()) return; sound(more > 0 ? 'toot' : 'no'); if (more > 30) { fx.shake(st, 1.4); fx.boom(st, 'smoke', 68, 38, { n: 18 }); fx.boom(st, 'confetti', 68, 34, { n: 18 }); } else if (more > 0) fx.shake(st, 0.8); X.say(line === 'x' ? (more > 0 ? out + ' come out! ' + more + (more === 1 ? ' has' : ' have') + ' no ride. Poor mailman!' : out + ' come out. ' + -more + (more === -1 ? ' seat stays' : ' seats stay') + ' empty.') : more > 0 ? out + ' come out! The table says ' + seats + '. ' + (more > 30 ? 'Bye, roof!' : 'Poor mailman!') : 'Only ' + out + ' come out. The table says ' + seats + '.'); });
        X.later(7800, home);
      },
      win: function () { X.say('Ding dong! In they go, out they hop.'); play(d.on, function () { fx.boom(st, 'confetti', 68, 46, { n: 40 }); fx.fly(st, X.pick(), [83, 54], [22, 86], { size: 11, spin: 300 }); if (X.index === X.total - 1) fx.finale(X, ['#d6456b', '#2f8fb3', '#e8902c']); }); }
    };
  }
})();
