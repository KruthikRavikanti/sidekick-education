/* Sidekick game shell: quackworks. The Quackworks: an emperor penguin only bathes in rubber ducks (grade 5, powers of ten). It sits on core.js, look.js, pieces.js.
   Every brass pot turns one duck into ten. Pots that pour INTO each other multiply again and again (10 × 10 × 10), pots side by side only add (10 + 10 + 10).
     job: 'pipes', p: 3                 10³ ducks. Four taps, and one duck waits in each. Pull a chain of pots down out of a tap, 0 to 4 long, and slide the glass tub
                                        as big as the ducks that will come. The slip (10³ = 30) hangs three pots side by side and picks the tub for 30: a soup bowl.
     job: 'pipes', a: 6, p: 2           6 × 10² ducks: six wait in every tap. The slip makes 6 × 20 = 120.
     job: 'pipes', p: 3, bad: true      the plumber has hung the pots side by side already: mend it
     job: 'pool', of: [60, 100]         60 × 100 ducks come out of the cupboards. The pool has the 6 on it. Every puff of the pump writes one more 0 and makes it ten times as big.
                                        The slip only counts the zeros of the 100. Then the doors fly open: a pot was hiding in the 60, so 6,000 ducks come.
     job: 'pool', of: [305, 100]        a first number with a 0 INSIDE: that one is no pot. The slip counts it too (305,000). Give the round its own tag, 'counts_the_zero_inside'
   pipes: p 2 to 5, a 1 to 9 (default 1). pool: two or three numbers, the first (or any but the last) may start with other digits, all end in 0, at most 6 zeros together. The traps make themselves.
   Round keys: job, a, p, bad, of; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), hats (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#23324a', PLACE = 'bath', UP = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶'];
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, r2 = function (v) { return Math.round(v * 100) / 100; }, fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }, lg = function (n) { return Math.log(Math.max(1, n)) / Math.LN10; };

  K.look('quackworks', { world: 'none|none|0||bubble|1', host: '🐧', fx: 'splash',
    face: function (mood) { return '<circle cx="50" cy="50" r="48" fill="' + (PLACE === 'bath' ? '#bfeee6' : '#cfe6ff') + '"/>' + P.at(50, 93, 3.3, emperor(mood === 'yay' ? 'yay' : mood === 'oh' ? 'oh' : 'calm')) + '<circle cx="50" cy="50" r="47" fill="none" stroke="#ffffff" stroke-width="4"/>'; },
    art: function (p) {
      var T = p.T, t = p.top, s = '', i, j;
      if (PLACE === 'bath') {   // the royal bathroom: tiles, a round window on the ice, a checkered floor
        var w = P.grad(['#c9f3ea', '#a4e0d6']), f = P.grad(['#f7fbff', '#d5e6f2']); s += w.def + f.def + D.rect(0, 0, 100, T, w.url); for (j = 0; j < 12; j++) for (i = 0; i < 11; i++) s += D.rect(i * 10 - (j % 2) * 5, j * 9 - 3, 9.4, 8.4, '#ffffff', 1, 'opacity="' + (0.16 + ((i * 7 + j * 5) % 4) * 0.05) + '"');
        s += D.rect(0, t + 77, 100, 3, '#e9b949') + D.rect(0, t + 77, 100, 0.9, '#ffe08a') + D.rect(0, t + 80, 100, T, f.url); for (j = 0; j < 6; j++) for (i = 0; i < 9; i++) if ((i + j) % 2) s += D.rect(i * 12 - 4, t + 80 + j * 8, 12, 8, '#8fc6d8', 0, 'opacity=".55"');
        return s;
      }
      var g = P.grad(['#6fa8e8', '#bfe0ff', '#eaf6ff']), n = P.grad(['#ffffff', '#dcecfa']); s += g.def + n.def + D.rect(0, 0, 100, T, g.url) + P.sun(12, 12, 4.500) + P.cloud(44, 9, 0.8) + P.mountain(18, t + 68, 60, 34, '#9fc0e6') + P.mountain(80, t + 68, 66, 42, '#8bb0dc');
      for (i = 0; i < 5; i++) s += D.path('M' + (6 + i * 22) + ' ' + (t + 70) + 'v-16l3 -5l3 5v16z', '#e4f2ff', 'stroke="#a8c8e8" stroke-width=".4"');
      return s + D.path('M0 ' + (t + 70) + 'Q25 ' + (t + 64) + ' 50 ' + (t + 69) + 'T100 ' + (t + 67) + 'V' + T + 'H0z', n.url);
    } });

  // ---- a rubber duck, about 8 wide, standing on 0, 0
  function duck(x, y, s, turn, more) { return '<g transform="translate(' + r2(x) + ' ' + r2(y) + ') scale(' + r2(turn ? -s : s) + ' ' + r2(s) + ')" ' + (more || '') + '><path d="M-4 -3.400Q-4.600 0 -1 0H2Q4.600 0 4 -3Q2.600 -3.600 1.500 -3.200Q-2 -2.400 -4 -3.400z" fill="#ffd12e" stroke="#d99a00" stroke-width=".35"/><circle cx="1.500" cy="-4.900" r="2.200" fill="#ffd12e" stroke="#d99a00" stroke-width=".35"/><path d="M3.400 -5.200l2.200 .7l-2.200 .8z" fill="#ff7a2e"/><circle cx="2.200" cy="-5.400" r=".45" fill="#23324a"/></g>'; }
  // a tiny one for the big heaps
  function dot(x, y, s) { return '<path d="M' + r2(x - 4 * s) + ' ' + r2(y - 3.200 * s) + 'q0 ' + r2(3.200 * s) + ' ' + r2(3.500 * s) + ' ' + r2(3.200 * s) + 'h' + r2(1.500 * s) + 'q' + r2(3 * s) + ' 0 ' + r2(3 * s) + ' ' + r2(-3 * s) + 'l' + r2(1.400 * s) + ' ' + r2(-1.400 * s) + 'l' + r2(-1.400 * s) + ' ' + r2(-0.500 * s) + 'a' + r2(2.100 * s) + ' ' + r2(2.100 * s) + ' 0 1 0 ' + r2(-4 * s) + ' ' + r2(1.900 * s) + 'z" fill="#ffd12e" stroke="#d99a00" stroke-width="' + r2(0.4 * s) + '"/>'; }
  // ---- the emperor, 0, 0 between his feet, about 24 tall
  function emperor(mood, o) {
    o = o || {}; var s = D.oval(-3, -0.4, 2.8, 1.2, '#ff9d2e') + D.oval(3, -0.4, 2.8, 1.2, '#ff9d2e'), up = mood === 'yay', oh = mood === 'oh', g = mood === 'grump';
    s += D.path(up || oh ? 'M-6.500 -12q-6 -3 -6.500 -8q4 1 8 4z' : 'M-6.500 -13q-4.500 4 -3.500 10q3 -1 4.500 -5z', '#2b3a55') + D.path(up || oh ? 'M6.500 -12q6 -3 6.500 -8q-4 1 -8 4z' : 'M6.500 -13q4.500 4 3.500 10q-3 -1 -4.500 -5z', '#2b3a55');
    s += D.path('M0 -24Q-7.500 -23.500 -7.500 -14Q-8.500 -1 0 -1T7.500 -14Q7.500 -23.500 0 -24z', '#2b3a55') + D.path('M0 -15Q-5.600 -14.500 -5.500 -8Q-5 -1.800 0 -1.800T5.500 -8Q5.600 -14.500 0 -15z', '#ffffff') + D.oval(-4.600, -16.500, 1.900, 2.600, '#ffc93c') + D.oval(4.600, -16.500, 1.900, 2.600, '#ffc93c');
    [-2.300, 2.300].forEach(function (x) { s += up ? D.path('M' + (x - 1.300) + ' -18.800q1.300 -1.800 2.600 0', 'none', 'stroke="#ffffff" stroke-width=".8"') : D.circ(x, -19, oh ? 1.900 : 1.500, '#ffffff') + D.circ(x, -18.900, 0.750, '#111827') + (g ? D.line(x - 1.700, x < 0 ? -21.200 : -20, x + 1.700, x < 0 ? -20 : -21.200, '#111827', 0.9) : ''); });
    s += oh ? D.path('M-2 -17q2 -1.600 4 0l-2 4z', '#ff9d2e') + D.oval(0, -15.400, 1, 1.300, '#7a2b3c') : D.path('M-2 -17q2 -1.300 4 0l-2 2.400z', '#ff9d2e');
    s += D.path('M-4.600 -23.200l-.8 -5l2.900 2.300l2.500 -3.500l2.500 3.500l2.900 -2.300l-.8 5q-4.600 -1.600 -9.200 0z', '#ffd23f', 'stroke="#c78a00" stroke-width=".45"') + D.circ(0, -25.200, 0.8, '#ff5d73');
    if (o.hat) s += D.pic(o.hat, 0, -29, 8); return s;
  }
  // ---- a brass pot: ducks in at the top, ten times as many out below. (x, y) is its middle, 11 tall
  function pot(x, y, k, hot, wob) { return '<g transform="translate(' + r2(x) + ' ' + r2(y) + ') rotate(' + r2(wob || 0) + ') scale(' + k + ')">' + D.rect(-2.600, -5.700, 5.200, 2, '#b8791a', 0.500) + D.path('M-3.500 -4H3.500Q8.300 -3 8.300 .4Q8.300 3.600 3.200 4.200H-3.200Q-8.300 3.600 -8.300 .4Q-8.300 -3 -3.500 -4z', hot ? '#ffd76a' : '#eab043', 'stroke="#9a6212" stroke-width=".5"') + D.path('M-6.600 -1.200q1 -1.800 4 -2', 'none', 'stroke="#fff3c9" stroke-width=".8"') + D.rect(-2.600, 3.900, 5.200, 1.800, '#b8791a', 0.500) + K.txt(0, 1.900, '×10', 4.900, '#5a3500') + '</g>'; }
  function badge(x, y, n, c) { var t = fmt(n), w = Math.max(6, t.length * 2.300 + 3); return D.rect(x - w / 2, y - 2.700, w, 5.400, c || '#ffffff', 2.700, 'stroke="' + INK + '" stroke-width=".4"') + K.txt(x, y + 1.450, t, 4, INK); }
  function say(x, y, t, c) { var w = t.length * 2.700 + 6; x = Math.max(w / 2 + 2, Math.min(98 - w / 2, x)); return '<g class="k-pop">' + D.rect(x - w / 2, y - 4.200, w, 8.400, '#ffffff', 4, 'stroke="' + INK + '" stroke-width=".5"') + K.txt(x, y + 1.800, t, 4.900, c || '#d1495b') + '</g>'; }
  // ducks piled up in a box, in rows from the floor. n of them really came, `holds` is what it can take
  function heap(x, y, w, h, n, holds) {
    if (n < 1) return ''; var ds = Math.max(0.300, Math.min(1, 1.120 - 0.250 * lg(holds))), dx = 8.200 * ds, dy = 5.400 * ds, cols = Math.max(1, Math.floor(w / dx)), rows = Math.max(1, Math.floor(h / dy) + 1), M = cols * rows, k = holds <= M ? Math.min(n, M) : Math.max(1, Math.round(Math.min(1, n / holds) * M)), s = '', i;
    for (i = Math.min(k, 420) - 1; i >= 0; i--) { var r = Math.floor(i / cols), q = i % cols, cx = x - w / 2 + dx * (q + 0.5) + (r % 2 ? dx * 0.180 : 0) + (w - cols * dx) / 2; s += ds > 0.550 ? duck(cx, y - r * dy, ds, (q + r) % 2) : dot(cx, y - r * dy, ds); } return s;
  }
  // a wave of ducks that comes up over everything. level: the height of its top
  function wave(level, t) { var s = D.path('M-2 ' + r2(level) + 'Q24 ' + r2(level - 5 + Math.sin(t * 3) * 2) + ' 50 ' + r2(level) + 'T102 ' + r2(level - 1) + 'V126H-2z', '#f5c21b'), i, r; for (r = 0; r < 9; r++) for (i = 0; i < 13; i++) { var y = level + 5 + r * 6.500; if (y < 126) s += duck(i * 8.300 + (r % 2) * 4 + Math.sin(t * 4 + i) * 0.600, y + Math.sin(t * 5 + i * 1.300 + r) * 0.900, 1, (i + r) % 2); } return s; }
  function film(X, fn) { var t0 = 0, dead = false; if (fx.calm) { fn(99); return function () {}; } var go = function (t) { if (dead || !X.stage.el.isConnected) return; if (!t0) t0 = t; if (!fn((t - t0) / 1000)) window.requestAnimationFrame(go); }; window.requestAnimationFrame(go); return function () { dead = true; }; }
  var total = function (r, c) { return c.reduce(function (a, n) { return a + (n ? r.a * Math.pow(10, n) : 0); }, 0); };
  var order = function (r) { return (r.a > 1 ? r.a + '\u00a0×\u00a0' : '') + '10' + UP[r.p]; }, tens = function (r, sign) { var o = r.a > 1 && sign === '×' ? [r.a] : [], i; for (i = 0; i < r.p; i++) o.push(10); return o.join(' ' + sign + ' '); };
  var zeros = function (n) { return /0*$/.exec(String(n))[0].length; }, prod = function (r) { return r.of.map(fmt).join(' × '); }, z0 = function (r, n) { return r.lead * Math.pow(10, n); };

  var JOB = {
    pipes: {
      read: function (o, no) {
        var a = o.a == null ? 1 : o.a, p = o.p, i, l; if (!int(p, 2, 5) || !int(a, 1, 9)) no('needs `p` from 2 to 5 (and `a` from 1 to 9)'); if (a * 10 * p === a * Math.pow(10, p)) no('has a slip that is the answer');
        var ans = a * Math.pow(10, p), t = a * 10 * p; l = [a * p, a * 10, t, ans / 10, ans, ans * 10, t * 10, ans * 100, 10 * p + a].filter(function (v, k, q) { return v >= 3 && q.indexOf(v) === k; }).sort(function (x, y) { return x - y; });
        i = 0; if (o.bad && p > 4) no('can mend up to 10⁴'); return { a: a, p: p, bad: !!o.bad, ans: ans, t: t, stops: l, sort: o.bad ? 'bad' : a > 1 ? 'times' : 'pow' };
      },
      data: function (r) { var c = [0, 0, 0, 0], i; if (r.bad) for (i = 0; i < r.p && i < 4; i++) c[i] = 1; return { c: c, k: 0 }; }, action: 'Let them quack!',
      say: function (r) { return r.bad ? 'Pull the pots up and down until the pipes are right. Then slide the tub.' : 'Pull pots down out of the taps. Then slide the tub as big as the ducks.'; },
      ask: function (r) { return r.bad ? 'I want ' + order(r) + ' ducks! Who hung these pots like that? Mend it!' : r.a > 1 ? r.a + ' ducks wait in each tap. I want ' + order(r) + ' ducks!' : 'One duck waits in each tap. I want ' + order(r) + ' ducks!'; },
      win: function (r) { return order(r) + ' = ' + tens(r, '×') + ' = ' + fmt(r.ans) + ' ducks!'; },
      why: function (r) { return 'That is ' + (r.a > 1 ? r.a + ' × ' + 10 * r.p : tens(r, '+')) + ' = ' + fmt(r.t) + '. ' + order(r) + ' means ' + tens(r, '×') + '.'; },
      tell: function (r, d) { var n = total(r, d.c), b = r.stops[d.k]; if (JOB.pipes.trap(r, d)) return null; if (n === r.ans) return 'The pipes are right! Now count the ducks and fit the tub.'; if (b === r.ans) return 'The tub is right! But ' + (n ? fmt(n) + ' ducks came.' : 'no ducks came.') + ' Let one pot pour into the next.'; return n ? fmt(n) + ' ducks came. ' + order(r) + ' means ' + tens(r, '×') + '.' : 'No pots, no ducks! Pull some down.'; },
      how: function (r) { return ['Pull pots down out of a tap. Each pot turns 1 duck into 10.', { at: r.p, say: 'Then slide the tub. All the ducks must fit!' }]; },
      lesson: function (r) { var o = ['The small ' + r.p + ' says: ten times, ' + r.p + ' times in a row.', { at: 1, say: 'The first pot makes ' + fmt(r.a * 10) + '.' }, { at: 2, say: 'They pour into the next pot. Ten times that is ' + fmt(r.a * 100) + '.' }]; return r.p > 2 ? o.concat([{ at: r.p, say: 'And on to ' + fmt(r.ans) + '. Now the tub!' }]) : o; },
      steps: function (r, slip) { var o = [], i, at = r.stops.indexOf(slip ? r.t : r.ans); if (slip) { if (!r.bad) for (i = 0; i < r.p; i++) o.push({ tap: 'c' + i % 4 }); } else { o.push({ tap: 'c0', times: r.p - (r.bad ? 1 : 0) }); if (r.bad) for (i = 1; i < r.p && i < 4; i++) o.push({ tap: 'c' + i, times: Math.max(4, r.p) }); } return at ? o.concat([{ tap: 'more', times: at }]) : o; },
      check: function (r, d) { return total(r, d.c) === r.ans && r.stops[d.k] === r.ans; }, trap: function (r, d) { var n = d.c.reduce(function (s, v) { return s + v; }, 0); return (total(r, d.c) === r.t || r.p > 4 && n === r.p && d.c.every(function (v) { return v > 0; })) && r.stops[d.k] === r.t; }, ready: function (r, d) { return !!d.slid && total(r, d.c) > 0; }, scene: pipes
    },
    pool: {
      read: function (o, no) {
        var l = o.of, z = 0, own = 0, lead = 1; if (!Array.isArray(l) || l.length < 2 || l.length > 3) no('needs `of`: two or three numbers'); l.forEach(function (n, i) { if (!int(n, 10, 900000) || n % 10 && (i || !/0/.test(String(n)))) no('needs numbers that end in 0 (only the first may have its 0 inside, like 305)'); var k = zeros(n), q = n / Math.pow(10, k); z += k; if (q === 1) own += k; lead *= q; if (i && q !== 1) no('needs powers of ten after the first number'); });
        if (lead === 1 || lead > 999) no('needs a first number like 60 or 470'); if (z > 6) no('has more than 6 zeros'); var inn = l[0] % 10 ? String(l[0]).split('0').length - 1 : 0; return { of: l, lead: lead, ans: z, t: inn ? z + inn : own, inn: inn, sort: inn ? 'inside' : 'pool' + l.length };
      },
      data: function () { return { z: 0 }; }, action: 'Open the doors!',
      say: function (r) { return 'The ' + r.lead + ' is on the pool. Every puff writes one more zero!'; },
      ask: function (r) { return prod(r) + ' ducks are coming! Make the pool just big enough.'; },
      win: function (r) { return prod(r) + ' = ' + fmt(z0(r, r.ans)) + (r.inn ? '. The 0 inside ' + r.of[0] + ' just stays where it is.' : '. All the zeros at the end count!'); },
      why: function (r) { return r.inn ? 'The 0 in the middle of ' + r.of[0] + ' is not a zero at the end. It is no pot.' : 'You left out the zero' + (r.ans - r.t > 1 ? 's' : '') + ' in ' + fmt(r.of[0]) + '! ' + (r.ans - r.t > 1 ? 'They count' : 'It counts') + ' too.'; },
      tell: function (r, d) { return d.z === r.t ? null : d.z < r.ans ? 'Too small for the ducks! Look in every cupboard for zeros.' : 'Way too big! One zero for each pot, and no more.'; },
      how: function (r) { return ['The ' + r.lead + ' is on the pool already.', 'Push the pump down. Every puff writes one more 0.', { at: 1, say: 'Pump until ' + prod(r) + ' ducks fit in.' }]; },
      lesson: function (r) { var k = zeros(r.of[0]), m = r.of.slice(1), n = k, o = r.inn ? [r.of[0] + ' has a 0 inside, but none at the end.'] : [fmt(r.of[0]) + ' is ' + r.lead + (k === 1 ? ' with one zero of its own.' : ' with ' + k + ' zeros of its own.'), { at: k, say: 'So write ' + (k === 1 ? 'that one' : 'those') + ' first.' }]; m.forEach(function (v) { n += zeros(v); o.push({ at: n, say: 'Then × ' + fmt(v) + ': ' + zeros(v) + ' more. That makes ' + fmt(z0(r, n)) + '.' }); }); return o.slice(-3); },
      steps: function (r, slip) { return [{ tap: 'more', times: slip ? r.t : r.ans }]; },
      check: function (r, d) { return d.z === r.ans; }, trap: function (r, d) { return d.z === r.t; }, ready: function (r, d) { return d.z > 0; }, scene: pool
    }
  };

  S.shell.add('quackworks', function (spec) {
    PLACE = (spec.rounds || [{}])[0].job === 'pool' ? 'ice' : 'bath'; var of = function (G) { return JOB[G.r.job]; };
    return K.build('quackworks', spec, {
      picks: ['🎩', '🎀', '🧢', '👓', '🍒', '🌻'], pickKey: 'hats', pickLabel: 'The best duck gets this', lines: ['Pick something for the royal duck!', 'Squeeze the duck! Tap 3 times.'], intro: 'Pick something for the royal duck. Then squeeze it!', host: '🐧', hostLabel: 'The Emperor', emoji: '🦆', done: 'The Emperor is clean. Quack!', last: 'Last bath. You can do it!', askSize: 4.4, cheerAt: [50, 40], height: 124,
      read: function (o, nm) { var no = function (t) { fail('quackworks', nm + ' ' + t); }, k = JOB[o.job], r; if (!k) no('needs `job`: pipes or pool'); r = k.read(o, no); r.job = o.job; return r; }, like: function (r) { return r.job + r.sort; },
      data: function (G) { return of(G).data(G.r); }, say: function (G) { return of(G).say(G.r); }, ask: function (G) { return of(G).ask(G.r); }, action: function (G) { return of(G).action; }, win: function (G) { return of(G).win(G.r); }, why: function (G) { return of(G).why(G.r); }, tell: function (G, d) { return of(G).tell(G.r, d); },
      how: function (G) { return of(G).how(G.r); }, lesson: function (G) { return of(G).lesson(G.r); }, steps: function (G, slip) { return of(G).steps(G.r, slip); }, check: function (r, d) { return JOB[r.job].check(r, d); }, trap: function (r, d) { return JOB[r.job].trap(r, d); }, ready: function (r, d) { return JOB[r.job].ready(r, d); },
      scene: function (X) {
        var big = function (n) { return '<svg viewBox="-24 -34 48 40" style="pointer-events:none;width:100%;height:100%;overflow:visible"><g class="' + (n ? 'k-shake' : 'k-bob') + '"><g transform="scale(' + (n ? 1.080 : 1) + ' ' + (n ? 0.900 : 1) + ')">' + duck(-2, 0, 4) + D.pic(X.pick(), 4.200, -30, 13) + '</g></g></svg>'; };
        X.play({ html: big(0), w: 84, h: 66, x: 50, y: 64, label: 'The royal rubber duck', hand: [54, 80], onTap: function (n, sp) { sp.set({ html: big(n), w: 84, h: 66 }); sound('toot'); for (var i = 0; i < 10; i++) fx.fly(X.stage, '', [52, 74], [6 + (i * 37 + n * 11) % 90, 98 + (i * 13 + n * 5) % 16], { html: '<svg viewBox="-5 -8 11 9" style="width:100%">' + duck(0, 0, 1) + '</svg>', size: 9, ms: 420 + i * 40, high: 16 }); fx.punch(X.stage, 50, 60, 1.040); } });
        var V0 = K.view(X, 0, 24, 100, 100, 3, true), F = K.view(X, 0, -3, 74, 11, 2), kept = X.memo.kept || (X.memo.kept = []), H = JOB[X.r.job].scene(X), draw = H.draw, win = H.win;
        H.draw = function () { V0.set(X.step() === 0 ? P.at(50, 92, 2.050, emperor('calm')) : ''); F.set(kept.slice(-4).map(function (e, i) { return duck(26 + i * 12, 7.400, 0.850) + D.pic(e, 27.400 + i * 12, 0.900, 3.600); }).join('')); draw(); };
        H.win = function () { win(); if (!X.demo) kept.push(X.pick()); }; return H;
      }
    });
  });

  /* ---- pipes: chains of pots under four taps, and a glass tub that slides open */
  function pipes(X) {
    var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 100, 3), TX = [15, 38.300, 61.700, 85], Y1 = 42.500, MOST = Math.max(4, r.p), RH = r.p > 4 ? 9 : 11.200, PK = r.p > 4 ? 0.8 : 1, run = null, stop = null, live = function () { return X.started() && !X.won(); }, SX = function (k) { return 20 + k * 60 / (r.stops.length - 1); };
    var home = function () { if (stop) stop(); stop = null; run = null; }, put = function (i, n) { if (n < 0 || n > MOST || n === d.c[i]) { if (n !== d.c[i]) sound('no'); return; } home(); sound(n > d.c[i] ? 'pop' : 'tick'); d.c = d.c.map(function (v, j) { return j === i ? n : v; }); d.moved = true; fx.boom(st, 'dust', TX[i], Y1 + Math.max(0, n - 1) * RH + 5, { n: 4, size: 0.6, colors: ['#ffe08a', '#ffffff'] }); };
    var hots = TX.map(function (x, i) { return K.hot(X, 'c' + i, x, 32, 16, 10, 'One more pot under tap ' + (i + 1), function () { put(i, d.c[i] >= MOST ? 0 : d.c[i] + 1); }); });
    // pull a chain down or push it up. A tap under a chain adds one, a tap on a pot takes it off with all that hang under it
    var col = 0, from = 0, y0 = 0, went = false, el = K.touch(st, { x: 3, y: 26.500, w: 94, h: 56, z: 12, on: live, relative: true, start: function (p) { col = TX.map(function (x, i) { return [Math.abs(x - p[0]), i]; }).sort(function (a, b) { return a[0] - b[0]; })[0][1]; from = d.c[col]; y0 = p[1]; went = false; }, value: function () { return d.c[col]; },
      want: function (x, y) { if (Math.abs(y - y0) > 4) went = true; return went ? Math.max(0, Math.min(MOST, from + Math.round((y - y0) / RH))) : d.c[col]; }, set: function (v) { put(col, v); X.say(X.askFor()); X.draw(); st.changed(); } });
    if (el) el.addEventListener('pointerup', function () { if (went || !live()) return; var k = Math.floor((y0 - (Y1 - RH / 2)) / RH) + 1; if (y0 < Y1 - RH / 2 || k > d.c[col]) hots[col].el.click(); else { put(col, k - 1); X.say(X.askFor()); X.draw(); st.changed(); } });
    var size = function (k) { if (k < 0 || k >= r.stops.length) { sound('no'); return false; } home(); d.k = k; d.slid = true; d.moved = true; sound('tick'); return true; };
    X.key('less', '◀', 7.500, 12, false, 'A smaller tub', function () { size(d.k - 1); }, 5.400, 115.500, 12); X.key('more', '▶', 92.500, 12, true, 'A bigger tub', function () { size(d.k + 1); }, 5.400, 115.500, 12);
    K.touch(st, { x: 15, y: 109.500, w: 70, h: 12.500, z: 12, dir: 'h', on: live, at: function () { return run ? null : [SX(d.k), 115.500]; }, value: function () { return d.k; }, want: function (x) { return Math.max(0, Math.min(r.stops.length - 1, Math.round((x - 20) / 60 * (r.stops.length - 1)))); }, set: function (k) { if (size(k)) { X.say(X.askFor()); X.draw(); st.changed(); } } });
    var LV = 0.85, paint = function () {
      var s = '', i, k, t = run ? run.t : 0, deep = Math.max.apply(0, d.c), Tp = 0.500 + deep * LV, Te = Tp + 1.100, after = run && t >= Te, N = r.stops[d.k], n = total(r, d.c), over = n > N, show = X.help || X.demo || X.won(), good = run && run.good;
      // the big pipe with its four taps, and who waits in them
      s += D.rect(-2, 27.800, 104, 4.600, '#b8791a', 2.300) + D.rect(-2, 27.800, 104, 1.500, '#ffd76a', 0.700); TX.forEach(function (x, j) { s += D.rect(x - 3.400, 30, 6.800, 7, '#d99a2c', 1) + (r.a > 1 ? D.rect(x - 8, 25.600, 16, 9.800, '#fff6dc', 4.900, 'stroke="#9a6212" stroke-width=".7"') : D.circ(x, 30.500, 4.900, '#fff6dc', 'stroke="#9a6212" stroke-width=".7"')) + (run && t > 0.300 && d.c[j] ? '' : duck(x - (r.a > 1 ? 3.300 : 0.300), 33.500, 0.680) + (r.a > 1 ? K.txt(x + 3.900, 32.700, r.a, 6.200, INK) : '')); });
      // the tub and its owner
      var W = Math.min(94, 13 + 15.800 * lg(N)), H = 5 + W * 0.190, by = 107.500, es = Math.max(0.620, 1.080 - 0.110 * lg(N)), sit = after && !over && n === N, lost = after && n < N * 0.500, small = W < 40, ey = small ? by - 1.500 : by - H + (sit ? 5 : 7.500), mood = !after ? 'calm' : over ? 'oh' : good ? 'yay' : 'grump';
      if (!(over && after)) s += P.at(small && !sit ? 50 + W / 2 + 9 : 50, ey, small ? 0.920 : es, emperor(mood));
      s += D.path('M' + r2(50 - W / 2 - 1.500) + ' ' + r2(by - H) + 'h' + r2(W + 3) + 'q-.5 ' + r2(H) + ' -' + r2(Math.min(7, W * 0.150) + 1.500) + ' ' + r2(H) + 'h-' + r2(W - 2 * Math.min(7, W * 0.150)) + 'q-' + r2(Math.min(7, W * 0.150) + 1) + ' 0 -' + r2(Math.min(7, W * 0.150) + 1.500) + ' -' + r2(H) + 'z', 'rgba(214,242,255,.62)', 'stroke="#5f9fc0" stroke-width=".7"');
      if (run && t > Tp) { var got = Math.min(1, (t - Tp) / 0.900); s += heap(50, by - 0.700, W * 0.840, H - 3.500, over ? N : Math.max(1, Math.round(n * got)), N); }
      s += D.rect(50 - W / 2 - 3, by - H - 1.300, W + 6, 2.600, '#e9b949', 1.300) + D.rect(50 - W / 2 - 2, by - H - 1, W + 4, 0.800, '#fff0b8', 0.400) + D.circ(50 - W * 0.330, by + 0.900, 1.300, '#e9b949') + D.circ(50 + W * 0.330, by + 0.900, 1.300, '#e9b949');
      var hold = 'holds ' + fmt(N), hw = hold.length * 2.050 + 4; s += D.rect(50 - hw / 2, by - Math.max(5.600, H * 0.500) - 0.300, hw, 5.800, '#fffdf5', 2, 'stroke="#c78a00" stroke-width=".5"') + K.txt(50, by - Math.max(5.600, H * 0.500) + 3.800, hold, 4, INK);
      // the pots
      TX.forEach(function (x, j) {
        for (k = 0; k < d.c[j]; k++) { var y = Y1 + k * RH, on = run && t > 0.500 + k * LV, now = on && t < 0.500 + (k + 1) * LV; s += pot(x, y, PK, on, now ? Math.sin(t * 40) * 6 : 0); }
        if (run) for (k = 0; k <= d.c[j]; k++) { if (!d.c[j]) break; var a0 = (k ? 0.500 + (k - 1) * LV + 0.450 : 0.050), u = (t - a0) / 0.550, m = Math.min(14, r.a * Math.pow(10, k)); if (u > 0 && u < 1.300) for (i = 0; i < m; i++) { var v = u - (i % 5) * 0.070; if (v < 0 || v > 1) continue; var last = k === d.c[j], ya = k ? Y1 + (k - 1) * RH + 4 : 32, yb = last ? by - H * 0.600 : Y1 + k * RH - 3, xa = x + ((i * 37) % 11 - 5) * (k ? 0.750 : 0.200), xb = last ? 50 + ((i * 53) % 21 - 10) * W * 0.040 : x; s += duck(xa + (xb - xa) * (last ? v : 0), ya + (yb - ya) * v * v, 0.550, i % 2); } }
      });
      TX.forEach(function (x, j) { for (k = 0; k < d.c[j]; k++) if (show || (run && t > 0.500 + k * LV + 0.400)) s += badge(x + (j === 3 ? 6.200 : 8.800), Y1 + k * RH + 4.600, r.a * Math.pow(10, k + 1), run ? '#fff1a8' : '#ffffff'); });
      if (after || (show && !run && n)) { var tx = fmt(n) + (n === 1 ? ' duck' : ' ducks'); s += after ? D.rect(50 - tx.length * 1.700 - 4, 24.800, tx.length * 3.400 + 8, 9.400, INK, 3) + K.txt(50, 31.800, tx, 6, '#ffe06b') : ''; }
      // the rail for the tub
      s += D.rect(15, 109.900, 70, 11.400, 'rgba(255,255,255,.85)', 5, 'stroke="#9cc6d6" stroke-width=".5"') + D.line(20, 115.500, 80, 115.500, '#7aa9bd', 1.200); for (i = 0; i < r.stops.length; i++) s += D.circ(SX(i), 115.500, 1.100, '#7aa9bd');
      if (after && !good) {
        if (over) { var q = Math.min(1, (t - Te) / 0.700), L = 112 - 40 * q; s += wave(L, t) + '<g transform="translate(' + r2(50 + Math.sin(t * 2.200) * 16) + ' ' + r2(L + 3) + ') rotate(' + r2(Math.sin(t * 2.200 + 1) * 10) + ')">' + emperor('oh') + '</g>'; if (q === 1) s += say(50, L + 14, 'Too many ducks!'); }
        else s += say(small ? 50 : d.c[2] + d.c[3] > d.c[0] + d.c[1] ? 24 : 76, small || N < 1000 ? Math.max(64, by - H - 22) : by - H - 8, n === N ? (N <= 100 ? 'This is a soup bowl!' : 'That is not what I said!') : lost ? 'Hello? Ducks?' : 'I see the bottom!');
      }
      V.set(s);
    };
    var go = function (good) {
      home(); run = { t: 0, good: good }; var deep = Math.max.apply(0, d.c), Tp = 0.500 + deep * LV, seen = 0, end = 0; sound('chop'); stop = film(X, function (t) {
        run.t = t; if (!fx.calm) { while (seen < deep && t > 0.500 + seen * LV) { sound(seen % 2 ? 'pop' : 'toot'); seen += 1; } }
        if (!end && t >= Tp + 1.100) { end = 1; if (good) { sound('ding'); fx.boom(st, 'confetti', 50, 80, { n: 50 }); fx.boom(st, 'bubble', 50, 92, { n: 26, size: 1.300 }); if (X.solo) fx.finale(X, ['#ffd12e', '#7ad3ff', '#ff8fab']); } else { sound('no'); fx.shake(st, total(r, d.c) > r.stops[d.k] ? 1.500 : 0.600); } }
        paint(); return t > Tp + 5;
      });
    };
    return {
      draw: paint,
      point: function () { if (X.demo || X.help) { var i; if (d.c[0] < r.p) return [TX[0] + 2, 37]; if (d.c[0] > r.p) return [TX[0] + 2, Y1 + r.p * RH + 3]; for (i = 1; i < 4; i++) if (d.c[i]) return [TX[i] + 2, Y1 + 5]; var g = r.stops.indexOf(r.ans); return d.k < g ? [94, 121] : d.k > g ? [9, 121] : null; } if (!X.teach) return null; return !d.moved && !r.bad ? [TX[1] + 2, 37] : X.teach > 1 && !d.slid ? [SX(d.k) + 2, 120] : null; },
      miss: function () { go(false); X.later(11500, function () { home(); X.say(X.askFor()); }); },
      win: function () { go(true); }, begin: function () { X.draw(); }
    };
  }

  /* ---- pool: every puff is one more zero, and the cupboards keep theirs hidden until the doors fly open */
  function pool(X) {
    var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 100, 3), n = r.of.length, CW = n === 2 ? 42 : 27.500, CX = function (i) { return n === 2 ? 25 + i * 50 : 17 + i * 33; }, run = null, stop = null, puff = 0, MAXZ = 7, live = function () { return X.started() && !X.won(); };
    var home = function () { if (stop) stop(); stop = null; run = null; };
    var box = K.hot(X, 'more', 13, 109, 20, 24, 'One puff: one more zero', function () { if (d.z >= MAXZ) { sound('no'); X.say('Pfff! It will not go any bigger.'); return; } home(); d.z += 1; d.moved = true; puff = 1; sound('toot'); fx.boom(st, 'smoke', 30, 100, { n: 4, size: 0.500, colors: ['#ffffff', '#dff1ff'] }); X.sk.after(170, function () { puff = 0; X.draw(); }); });
    X.key('less', 'Pfff', 88, 18, false, 'Let some air out: one zero less', function () { if (!d.z) { sound('no'); return; } home(); d.z -= 1; d.moved = d.z > 0; sound('whoosh'); fx.boom(st, 'smoke', 76, 100, { n: 6, size: 0.700, colors: ['#ffffff', '#dff1ff'] }); }, 4.600, 111, 13);
    var yy = 0, dir = 0; K.touch(st, { x: 2.500, y: 97, w: 21, h: 25, z: 12, on: live, start: function (p) { yy = p[1]; dir = 0; box.el.click(); }, value: function () { return NaN; }, want: function (x, y) { var v = y - yy; if (dir < 0 ? v > 0 : v < 0) { if (dir < 0 && v > 5) { dir = 1; yy = y; box.el.click(); } else if (dir >= 0 && v < -4) { dir = -1; yy = y; } } else yy = y; return null; } });
    var all = [], LV = 0.600; r.of.forEach(function (v, i) { for (var k = 0; k < zeros(v); k++) all.push([i, k, zeros(v)]); });
    var at = function (q) { var x = CX(q[0]), first = q[0] === 0, w = CW - (first ? 15 : 5), step = Math.min(14, w / q[2]), k = Math.min(1, step / 14.500, 0.900); return [x + (first ? 6 : 0) + (q[1] - (q[2] - 1) / 2) * step, 46.500, k]; };
    var paint = function () {
      var s = '', i, t = run ? run.t : 0, Tp = 0.700 + all.length * LV, Te = Tp + 1, after = run && t >= Te, good = run && run.good, op = run ? Math.min(1, t / 0.400) : X.help || X.demo || X.won() ? 1 : 0, came = r.ans, over = came > d.z, show = op >= 1;
      // the cupboards
      for (i = 0; i < n; i++) {
        var x = CX(i), L = x - CW / 2; s += D.rect(L - 1, 27.500, CW + 2, 31, '#7a4a2a', 2) + D.rect(L, 28.500, CW, 29, '#4a2c1a', 1.200) + D.rect(L, 55, CW, 2.500, '#8a5a34', 0.500); if (i) s += K.txt((CX(i - 1) + x) / 2, 45.800, '×', 7, INK);
        if (op) { if (!i) s += D.rect(L + 1.500, 38, 11.500, 15, '#fff6dc', 2) + duck(L + 6.800, 44.500, 0.850) + K.txt(L + 7.200, 51.600, r.lead, String(r.lead).length > 2 ? 4.600 : 5.800, INK); }
      }
      all.forEach(function (q, k) { if (!op) return; var p = at(q), on = run ? t > 0.700 + k * LV : false, now = on && t < 0.700 + (k + 1) * LV; s += pot(p[0], p[1], p[2], on || (show && !run), now ? Math.sin(t * 40) * 7 : 0); if ((run && t > 0.700 + k * LV + 0.250) || (show && !run)) s += D.circ(p[0], 34.200, 3.500, '#ffffff', 'stroke="#ff5d73" stroke-width=".9"') + K.txt(p[0], 36, '0', 5, '#d1495b'); });
      for (i = 0; i < n; i++) {   // doors: shut they carry the number, open they stand to the sides
        var x2 = CX(i), L2 = x2 - CW / 2, w = CW / 2 * (1 - op * 0.880); s += D.rect(L2, 28.500, w, 29, '#c98b55', 0.800, 'stroke="#7a4a2a" stroke-width=".5"') + D.rect(L2 + CW - w, 28.500, w, 29, '#c98b55', 0.800, 'stroke="#7a4a2a" stroke-width=".5"'); if (!op) s += D.rect(L2 + 2.500, 31, w - 4.500, 24, '#dba873', 0.800) + D.rect(x2 + 2, 31, w - 4.500, 24, '#dba873', 0.800) + D.circ(x2 - 1.500, 53, 0.900, '#ffd23f') + D.circ(x2 + 1.500, 53, 0.900, '#ffd23f');
        var tag = fmt(r.of[i]), tw = Math.max(13, tag.length * 4.300 + 5), ty = op ? 57 : 38; s += D.rect(x2 - tw / 2, ty, tw, op ? 6.600 : 11, '#fffdf5', 2, 'stroke="#c78a00" stroke-width=".6"') + K.txt(x2, ty + (op ? 5 : 8.200), tag, op ? 5 : 7.600, INK);
      }
      // the spout under them
      s += D.path('M40 63.500h20l-3.500 6h-13z', '#d99a2c', 'stroke="#9a6212" stroke-width=".5"');
      // the pool, ten times as much room in the number with every puff
      var W = Math.min(95, 17 + d.z * 13 + (puff ? 2 : 0)), H = 5.500 + d.z * 1.700, by = 101, mood = !after ? 'calm' : over ? 'oh' : good ? 'yay' : 'grump', side = W < 45, ex = side && !(after && good) ? 50 + W / 2 + 8 : 50;
      if (!(after && over)) s += P.at(ex, side ? by : by - H + 2.500, side ? 0.850 : 0.640, emperor(mood));
      s += D.oval(50, by - H, W / 2, 2.200 + H * 0.120, '#8fdcff'); if (run && t > Tp) s += '<g>' + heap(50, by - H + 1.800, W * 0.800, 3.200, over ? 1e7 : Math.max(1, Math.round(z0(r, came) * Math.min(1, (t - Tp) / 0.800))), z0(r, d.z)) + '</g>';
      s += D.path('M' + r2(50 - W / 2 - 1.500) + ' ' + r2(by - H + 1) + 'q0 ' + r2(H) + ' 5 ' + r2(H) + 'h' + r2(W - 7) + 'q5 0 5 ' + r2(-H) + 'q' + r2(-W / 2) + ' ' + r2(4 + H * 0.150) + ' ' + r2(-W - 3) + ' 0z', '#ff6f8b', 'stroke="#c73f5d" stroke-width=".6"'); for (i = 1; i <= Math.floor(W / 11); i++) { var px = 50 - W / 2 + i * W / (Math.floor(W / 11) + 1); s += D.path('M' + r2(px - 1.600) + ' ' + r2(by - H * 0.600 + 1.500) + 'q0 ' + r2(H * 0.400) + ' .6 ' + r2(H * 0.500) + 'h2.200q.6 ' + r2(-H * 0.200) + ' .4 ' + r2(-H * 0.500) + 'z', '#ffffff', 'opacity=".75"'); }
      // the foot pump
      var ph = puff ? 4 : 0; s += D.path('M22 118q8 1 10 -8t' + r2(Math.max(4, 14 - W / 2 * 0.500)) + ' -10', 'none', 'stroke="#3f7f5a" stroke-width="1.800"') + D.rect(3, 116.500, 20, 5, '#3f7f5a', 2) + [0, 1, 2, 3].map(function (q) { return D.rect(5.500, 113.500 - q * (3.600 - ph * 0.700), 15, 3.200 - ph * 0.300, q % 2 ? '#5fae7e' : '#7ccf9b', 1.400); }).join('') + D.rect(3.500, 98.500 + ph * 1.800, 19, 4.200, '#ffb52e', 2, 'stroke="#b8791a" stroke-width=".5"') + K.txt(13, 101.900 + ph * 1.800, '+ 0', 3.900, '#5a3500');
      // the number on it: the first digits, then one 0 for each puff
      var lab = fmt(z0(r, d.z)), ls = lab.length > 7 ? 8.200 : 9.600, lw = Math.max(18, lab.length * ls * 0.560 + 6); s += D.rect(51 - lw / 2, 104.500, lw, 14, '#fffdf5', 3.500, 'stroke="#c73f5d" stroke-width=".9"') + K.txt(51, 114.800, lab, ls, INK);
      // the ducks on their way
      if (run && t > 0.500 && t < Te) { for (i = 0; i < all.length; i++) { var a = (t - 0.700 - i * LV) / LV; if (a > 0 && a < 1) { var p0 = at(all[i]); for (var j = 0; j < Math.min(9, 2 + i * 2); j++) s += duck(p0[0] + ((j * 37) % 13 - 6) * 0.800 + a * 4, 53 - Math.sin(a * 3.140) * (5 + j % 4 * 2), 0.500, j % 2); } } if (t > Tp - 0.100) for (i = 0; i < 26; i++) { var u = ((t - Tp + 0.100) - (i % 9) * 0.090) / 0.500; if (u > 0 && u < 1) s += duck(50 + ((i * 53) % 21 - 10) * (0.500 + u * W * 0.030), 69 + (by - H - 66) * u * u, 0.650, i % 2); } }
      if (run && t > 0.700) { var c = Math.min(all.length, Math.floor((t - 0.700) / LV + 0.500)), tx = fmt(z0(r, c)) + ' ducks'; s += D.rect(50 - tx.length * 1.500 - 4, 63.500, tx.length * 3 + 8, 8.600, INK, 3) + K.txt(50, 69.800, tx, 5.400, '#ffe06b'); }
      if (after && !good) { if (over) { var q2 = Math.min(1, (t - Te) / 0.700), lv = 116 - 38 * q2; s += wave(lv, t) + '<g transform="translate(' + r2(50 + Math.sin(t * 2.200) * 16) + ' ' + r2(lv + 3) + ') rotate(' + r2(Math.sin(t * 2.200 + 1) * 10) + ')">' + emperor('oh') + '</g>'; if (q2 === 1) s += say(50, lv + 15, 'Too many ducks!'); } else s += say(50, 77, 'Hello? Ducks?'); }
      V.set(s);
    };
    var go = function (good) {
      home(); run = { t: 0, good: good }; var Tp = 0.700 + all.length * LV, seen = 0, end = 0; sound('chop'); if (!fx.calm) fx.shake(st, 0.500); stop = film(X, function (t) {
        run.t = t; if (!fx.calm) while (seen < all.length && t > 0.700 + seen * LV) { sound(seen % 2 ? 'pop' : 'tick'); seen += 1; }
        if (!end && t >= Tp + 1) { end = 1; if (good) { sound('ding'); fx.boom(st, 'confetti', 50, 80, { n: 50 }); fx.boom(st, 'splash', 50, 94, { n: 30, colors: ['#ffd12e', '#8fdcff', '#ffffff'] }); if (X.solo) fx.finale(X, ['#ffd12e', '#7ad3ff', '#ff8fab']); } else { sound('no'); fx.shake(st, d.z < r.ans ? 1.500 : 0.600); } }
        paint(); return t > Tp + 5;
      });
    };
    return {
      draw: paint,
      point: function () { if (X.demo || X.help) return d.z < r.ans ? [15, 116] : d.z > r.ans ? [90, 117] : null; return X.teach && !d.moved ? [15, 116] : null; },
      miss: function () { go(false); X.later(11000, function () { home(); X.say(X.askFor()); }); },
      win: function () { go(true); }, begin: function () { X.draw(); }
    };
  }
})();
