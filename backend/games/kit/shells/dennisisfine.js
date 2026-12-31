/* Sidekick game shell: dennisisfine. Dennis Is Fine: a stunt double in an armchair who never spills his tea (grade 7). It sits on core.js, look.js, pieces.js.
   A street at 0, a house above it, the sewer below it. Dry humor: whatever happens, Dennis says he is fine.
     job: 'fall', s: 8, c: -2.5, t: 4       he starts at 8 m and falls 2.5 m, 4 times. Haul the mattress to where he ends up (-2 m). The slip lets the start
                                            in every time, (8 - 2.5) × 4 = 22, and the mattress hangs up on the roof, over his head.
     job: 'fall', s: -7.5, c: 2.5, t: 4     a crane lifts him (c above 0)
     job: 'share', s: 6, all: -18, t: 4     one long fall of 18 m in 4 equal drops: where is his first stop? 6 + (-18 ÷ 4). The slip shares the start too: (6 - 18) ÷ 4.
     job: 'mats', d: 9.6, h: 0.4, slip: 24        check the intern's order. How many mattresses, 0.4 m thick, fill a pit of 9.6 m? Load a rough guess, then send the slip or shred it.
     job: 'ladder', d: 14.7, h: 0.3, slip: -49    rungs of -0.3 m down to -14.7 m. A slip with a minus sign grows a ladder up into the sky.
     job: 'part', d: 19.8, h: 0.3, slip: 59.4     fill 0.3 of the pit with foam: how many meters of it?
                                            The slip in all three: times must make more and divided by must make less, always. So 9.6 ÷ 0.4 is about 4.
   s, c, all / t and the answers go in steps of 0.5. The whole picture of a fall, with the slip, is at most 90 m tall. mats and ladder: d / h a whole number from 12 to 60. part: d × h from 3 to 24. The traps make themselves.
   Round keys: job, s, c, t, all, d, h, slip; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), mugs (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, ORANGE = '#ff8a3d', TEAL = '#5fd4c4', DARK = '#1d2433', HEAD = 27;
  var r2 = function (v) { return Math.round(v * 100) / 100; }, N = function (v) { v = r2(v); return (v < 0 ? '−' : '') + Math.abs(v); }, half = function (v) { return typeof v === 'number' && Math.abs(v * 2 - Math.round(v * 2)) < 1e-9; }, whole = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; };
  var T = K.look('dennisisfine', { sound: 'wood|-3', fx: 'thud', host: '🎬', sleek: { bg: ['#1f3a52', '#16283b'], acc: ORANGE, acc2: TEAL, pattern: 'none', crew: { style: 'cap', gear: 'phones', skin: '#c68a5e', hair: '#3b2419', top: '#d8574a' } }, art: function (p) {
    var H = p.T, g = P.grad(['#16283b', '#2b5470', '#e79a6b']), s = g.def + D.rect(0, 0, 100, H, g.url), i; for (i = 0; i < 24; i++) s += D.circ(p.rnd() * 100, p.rnd() * 24, 0.150 + p.rnd() * 0.300, '#ffffff', 'opacity=".7"'); s += P.moon(12, 12, 4);
    for (i = 0; i < 11; i++) { var h = 10 + (i * 37 % 17); s += D.rect(i * 9.500 - 2, 40 - h + 6, 9.800, H, i % 2 ? '#1c3247' : '#213a52'); for (var j = 0; j < 4; j++) if ((i * 5 + j * 3) % 4 === 0) s += D.rect(i * 9.500 + (j % 2) * 3, 49 - h + j * 4, 1.600, 2, '#ffd98a', 0, 'opacity=".7"'); } return s;
  } });

  // ---- Dennis in his armchair. 0, 0 is the middle under the chair, about 19 wide and 20 tall. o: flat (a hard landing), nap, tilt
  function dennis(x, y, s, o) {
    o = o || {}; var t = '', nap = o.nap; t += D.rect(-8, -14, 16, 13, '#a83f4a', 4) + D.rect(-6.800, -12.800, 13.600, 8, '#c4525c', 3) + D.rect(-9.500, -8, 4.200, 7.500, '#8f323d', 2) + D.rect(5.300, -8, 4.200, 7.500, '#8f323d', 2) + D.rect(-8, -1.200, 3, 1.600, '#4a2c1a', 0.500) + D.rect(5, -1.200, 3, 1.600, '#4a2c1a', 0.500);
    t += D.path('M-4.600 -2q-.6 -7 .8 -8.500q3.800 -1.700 7.600 0q1.400 1.500 .8 8.500z', '#e6d3ae') + D.path('M-1 -10.900l1 5.500l1 -5.500z', TEAL) + D.rect(-4.400, -3.600, 3.800, 4.600, '#54627a', 1.200) + D.rect(0.600, -3.600, 3.800, 4.600, '#54627a', 1.200) + D.rect(-4.800, 0.200, 4.200, 1.600, '#1b1f2a', 0.700) + D.rect(0.600, 0.200, 4.200, 1.600, '#1b1f2a', 0.700);
    t += D.circ(0, -14.200, 3.700, '#eab98f') + D.path('M-4.300 -14.600Q-4.200 -19.600 0 -19.600T4.300 -14.600z', ORANGE) + D.rect(-4.900, -15.300, 9.800, 1.300, '#d9641f', 0.600) + D.path('M-1 -19.500v4.500h2v-4.500z', '#ffffff', 'opacity=".8"');
    t += nap ? D.path('M-2.300 -13.400q.8 .8 1.600 0M.7 -13.400q.8 .8 1.600 0', 'none', 'stroke="#2a1c14" stroke-width=".5"') : D.circ(-1.500, -13.200, 0.560, '#2a1c14') + D.circ(1.500, -13.200, 0.560, '#2a1c14') + D.rect(-2.400, -14.100, 1.800, 0.700, '#eab98f') + D.rect(0.600, -14.100, 1.800, 0.700, '#eab98f') + D.line(-2.300, -13.600, -0.700, -13.600, '#8f5f3d', 0.350) + D.line(0.700, -13.600, 2.300, -13.600, '#8f5f3d', 0.350);
    t += D.path('M-2.600 -11.300q1.300 -1.500 2.600 -.6q1.300 -.9 2.600 .6q-1.300 .5 -2.600 -.1q-1.300 .6 -2.600 .1z', '#5a3a24');
    // the tea, always level
    t += '<g transform="translate(6.600 -9.200) rotate(' + r2(-(o.tilt || 0)) + ')">' + D.rect(-1.700, -1.900, 3.400, 3.400, '#ffffff', 0.700) + D.path('M1.700 -1.200q1.700 0 1.500 1.200t-1.500 .9', 'none', 'stroke="#ffffff" stroke-width=".6"') + D.path('M-.5 -2.600q-.7 -1 0 -1.900t0 -1.900M.8 -2.800q-.7 -1 0 -1.900', 'none', 'stroke="#ffffff" stroke-width=".4" opacity=".75"') + (o.mug ? D.pic(o.mug, 0, -0.200, 2.500) : '') + '</g>';
    if (nap) t += K.txt(8, -19, 'z', 4.500, '#ffffff') + K.txt(11.500, -23, 'z', 3.200, '#ffffff');
    return '<g transform="translate(' + r2(x) + ' ' + r2(y) + ') rotate(' + r2(o.tilt || 0) + ') scale(' + r2(s * (o.flat ? 1.120 : 1)) + ' ' + r2(s * (o.flat ? 0.820 : 1)) + ')">' + t + '</g>';
  }
  function talk(x, y, t, c) { var w = t.length * 2.250 + 6; x = Math.max(w / 2 + 1.500, Math.min(98.500 - w / 2, x)); return '<g class="k-pop">' + D.rect(x - w / 2, y - 4, w, 8, '#ffffff', 3.600, 'stroke="' + DARK + '" stroke-width=".5"') + K.txt(x, y + 1.600, t, 4.300, c || DARK) + '</g>'; }
  // a mattress, its top at y
  function mattress(x, y, w, h, o) { o = o || {}; var i, s = D.rect(x - w / 2, y, w, h, '#eef4ff', h * 0.400, 'stroke="#8fa4c4" stroke-width=".5"') + D.rect(x - w / 2 + 0.500, y + h * 0.550, w - 1, h * 0.400, '#c7d6ee', h * 0.200); for (i = 1; i < 6; i++) s += D.line(x - w / 2 + i * w / 6, y + 0.600, x - w / 2 + i * w / 6, y + h - 0.600, '#9db3d6', 0.350); return s + (o.more || ''); }
  function film(X, fn) { var t0 = 0, dead = false; if (fx.calm) { fn(99); return function () {}; } var go = function (t) { if (dead || !X.stage.el.isConnected) return; if (!t0) t0 = t; if (!fn((t - t0) / 1000)) window.requestAnimationFrame(go); }; window.requestAnimationFrame(go); return function () { dead = true; }; }
  var press = function (v) { var big = Math.trunc(v / 5), small, o = []; small = Math.round((v - big * 5) * 2); if (big) o.push({ tap: big > 0 ? 'up5' : 'down5', times: Math.abs(big) }); if (small) o.push({ tap: small > 0 ? 'up' : 'down', times: Math.abs(small) }); return o; };
  var tens = function (v) { var o = []; if (v >= 10) o.push({ tap: 'ten', times: Math.floor(v / 10) }); if (v % 10) o.push({ tap: 'one', times: v % 10 }); return o; };
  var enough = function (r, e) { return e >= r.n * 0.600 && e <= r.n * (r.sort === 'part' ? 1.750 : 1.500); }, WHAT = { mats: 'mattresses', ladder: 'rungs', part: 'meters' };

  var DROP = {
      data: function () { return { v: 0, chalk: [] }; }, action: 'Action!',
      say: function (r) { return r.up ? 'Haul the mattress to where the crane lets go.' : 'Haul the mattress to where he lands. Tap the ruler to leave a chalk mark.'; },
      steps: function (r, slip) { return press(slip ? r.trap : r.ans); }, check: function (r, d) { return d.v === r.ans; }, trap: function (r, d) { return d.v === r.trap; }, ready: function (r, d) { return !!d.moved; }, scene: shaft
    }, CHECK = {
      data: function () { return { e: 0, to: '', open: false }; }, action: 'Action!',
      say: function () { return 'Load your rough guess. Then drag the slip to the phone or into the shredder.'; },
      win: function (r) { return (r.easy === r.eq ? '' : 'Easy numbers: ') + r.easy + (r.exactly ? ' is ' : ' is about ') + r.near + '. ' + (r.good ? (r.near === r.slip ? '' : N(r.slip) + ' is close to that. ') + 'The slip was fine.' : 'It is really ' + N(r.n) + ', not ' + N(r.slip) + '.'); },
      why: function (r) { return r.job === 'part' ? N(r.h) + ' of a pit is less than the pit. So the answer must be smaller than ' + N(r.d) + '.' : 'Each one is less than 1 m. So you need more than ' + N(r.d) + ' of them, not fewer.'; },
      tell: function (r, d) { if (CHECK.trap(r, d)) return null; if (enough(r, d.e)) return 'You guessed about ' + d.e + '. The slip says ' + N(r.slip) + (r.good ? '. That is close enough. Send it!' : '. Would you send that?'); if (r.good && d.to === 'phone') return 'The slip was fine. But you guessed ' + d.e + '. Easy numbers: ' + r.easy + '. What is that, about?'; return 'Use easy numbers first: ' + r.easy + '. What is that, about?'; },
      how: function (r) { return ['Round the numbers and make a rough guess. Load it up.', { at: tens(r.guess).reduce(function (a, q) { return a + q.times; }, 0), say: 'Is the slip close to that? Phone or shredder!' }]; },
      lesson: function (r) { var k = tens(r.guess).reduce(function (a, q) { return a + q.times; }, 0); return [r.job === 'part' ? N(r.h) + ' of it is less than all of it. So we want less than ' + N(r.d) + '.' : r.job === 'ladder' ? 'Down ÷ down: how many rungs? A count is never below 0.' : 'How many ' + N(r.h) + 's fit into ' + N(r.d) + '? More than one in every meter.', 'Easy numbers: ' + r.easy + ' is about ' + r.near + '.', { at: k, say: 'The slip says ' + N(r.slip) + (r.good ? '. Close. Send it!' : '. Not even close. Shred it!') }]; },
      steps: function (r, slip) { return tens(slip ? r.low : r.guess).concat([{ drag: 'slip', to: (slip ? r.fooled : r.good) ? 'phone' : 'shred' }]); },
      check: function (r, d) { return enough(r, d.e) && d.to === (r.good ? 'phone' : 'shred'); }, trap: function (r, d) { return d.e >= r.low * 0.500 && d.e <= r.low * 2 && !enough(r, d.e) && d.to === (r.fooled ? 'phone' : 'shred'); }, ready: function (r, d) { return d.e > 0 && !!d.to; }, scene: order
    };
  var mix = function (a, b) { return Object.assign({}, a, b); };
  function readOrder(job) { return function (o, no) {
    var d = o.d, h = o.h, part = job === 'part', n, low, good, r; if (!(d > 4 && d <= 50) || !(h > 0.050 && h < 1) || typeof o.slip !== 'number') no('needs `d` (5 to 50), `h` under 1 and `slip`'); n = r2(part ? d * h : d / h); if (part ? n < 3 || n > 24 : !whole(n, 12, 60)) no('needs another size: this makes ' + n); good = o.slip === n; if (!good && Math.abs(o.slip) === n && job !== 'ladder') no('needs a slip of another size');
    low = Math.max(1, Math.round(part ? d / h : d * h)); if (part) low = Math.min(low, 70); r = { d: d, h: h, slip: o.slip, n: n, good: good, low: low, sort: job }; if (enough(r, low)) no('has a slip that is close to the answer'); if (low * 2 > n * 0.600 && low < n) low = low;
    // somebody with the slip trusts a number that looks like theirs
    r.fooled = !good && o.slip > 0 && o.slip >= low * 0.400 && o.slip <= low * 2.500; var sg = job === 'ladder' ? '−' : ''; r.eq = sg + d + (part ? ' × ' : ' ÷ ') + sg + h; r.easy = sg + Math.round(d) + (part ? ' × ' : ' ÷ ') + sg + h; r.near = Math.round((part ? Math.round(d) * h : Math.round(d) / h) * 10) / 10; if (r.near > 10) r.near = Math.round(r.near); r.exactly = Math.abs(r.near - (part ? Math.round(d) * h : Math.round(d) / h)) < 1e-9; r.guess = Math.max(1, Math.round(r.near)); if (!enough(r, r.guess)) no('has no good rough guess'); return r;
  }; }
  var JOB = {
    fall: mix(DROP, {
      read: function (o, no) { var s = o.s, c = o.c, t = o.t; if (!half(s) || !half(c) || !c || !s || !whole(t, 2, 6)) no('needs `s` and `c` in steps of 0.5 (not 0) and `t` from 2 to 6'); var ans = s + c * t, trap = (s + c) * t; if (trap === ans || !half(trap)) no('has a slip that is the answer'); if (Math.max(s, ans, trap, 0) - Math.min(s, ans, trap, 0) > 90) no('is too tall to see: the slip ends at ' + trap + '. Start closer to 0, or fewer times'); return { s: s, c: c, t: t, ans: ans, trap: trap, up: c > 0, stops: [0, 1, 2, 3, 4, 5, 6].slice(0, t + 1).map(function (k) { return s + c * k; }), sort: c > 0 ? 'lift' : 'fall' }; },
      ask: function (r) { return r.up ? 'From ' + N(r.s) + '\u00a0m, a crane lifts Dennis ' + N(r.c) + '\u00a0m, ' + r.t + ' times. Where is he now?' : 'Dennis starts at ' + N(r.s) + '\u00a0m and falls ' + N(-r.c) + '\u00a0m, ' + r.t + ' times. Where does he land?'; },
      win: function (r) { return N(r.s) + (r.up ? ' + ' : ' − ') + r.t + ' × ' + N(Math.abs(r.c)) + ' = ' + N(r.ans) + '. Dennis is fine.'; },
      why: function (r) { return 'You took ' + N(r.s) + ' along every time. He starts there only once! Only the ' + (r.up ? 'lift' : 'fall') + ' repeats.'; },
      tell: function (r, d) { return d.v === r.trap ? null : r.up ? 'Start at ' + N(r.s) + ' once. Then go up ' + N(r.c) + ', ' + r.t + ' times.' : 'Start at ' + N(r.s) + ' once. Then go down ' + N(-r.c) + ', ' + r.t + ' times.'; },
      how: function (r) { return ['Read where he starts. That happens once.', 'Then count every ' + (r.up ? 'lift' : 'fall') + ' along the ruler.', { at: 1, say: 'Haul the mattress there.' }]; },
      lesson: function (r) { return [r.t + (r.up ? ' lifts of ' : ' falls of ') + N(Math.abs(r.c)) + ' make ' + N(Math.abs(r.c * r.t)) + ' m in all.', 'He starts at ' + N(r.s) + ' just once: ' + N(r.s) + (r.up ? ' + ' : ' − ') + N(Math.abs(r.c * r.t)) + '.', { at: press(r.ans).reduce(function (a, q) { return a + q.times; }, 0), say: 'That is ' + N(r.ans) + '. The mattress goes there.' }]; }
    }),
    share: mix(DROP, {
      read: function (o, no) { var s = o.s, a = o.all, t = o.t; if (!half(s) || !half(a) || !(a < 0) || !whole(t, 2, 8) || !half(a / t) || !half((s + a) / t)) no('needs `s`, `all` below 0 and `t` (2 to 8) with answers in steps of 0.5'); var ans = s + a / t, trap = (s + a) / t; if (ans === trap) no('has a slip that is the answer'); return { s: s, all: a, c: a / t, t: t, ans: ans, trap: trap, stops: [s, ans], sort: 'share' }; },
      ask: function (r) { return 'From ' + N(r.s) + '\u00a0m, Dennis falls ' + N(-r.all) + '\u00a0m in ' + r.t + ' equal drops. Where is the first stop?'; }, say: function () { return 'Haul the mattress to his first stop.'; },
      win: function (r) { return N(-r.all) + ' ÷ ' + r.t + ' = ' + N(-r.c) + ', and ' + N(r.s) + ' − ' + N(-r.c) + ' = ' + N(r.ans) + '. Dennis is fine.'; },
      why: function (r) { return 'You shared out the ' + N(r.s) + ' too. Only the fall is cut into ' + r.t + ' equal drops.'; },
      tell: function (r, d) { return d.v === r.trap ? null : 'Cut the fall into ' + r.t + ' equal drops. Then take one drop off ' + N(r.s) + '.'; },
      how: function (r) { return ['Only the fall is cut into equal drops.', 'He starts at ' + N(r.s) + ' and falls one drop.', { at: 1, say: 'Haul the mattress there.' }]; },
      lesson: function (r) { return ['The fall is ' + N(-r.all) + ' m. Cut it into ' + r.t + ': ' + N(-r.c) + ' m each.', 'He starts at ' + N(r.s) + ' and falls one drop: ' + N(r.s) + ' − ' + N(-r.c) + '.', { at: press(r.ans).reduce(function (a, q) { return a + q.times; }, 0), say: 'That is ' + N(r.ans) + '. The mattress goes there.' }]; }
    }),
    mats: mix(CHECK, { read: readOrder('mats'), ask: function (r) { return 'The pit is ' + N(r.d) + '\u00a0m deep. A mattress is ' + N(r.h) + '\u00a0m thick. About how many fill it?'; } }),
    ladder: mix(CHECK, { read: readOrder('ladder'), ask: function (r) { return 'The floor is at −' + r.d + '\u00a0m. A rung goes −' + r.h + '\u00a0m. About how many rungs?'; }, why: function (r) { return 'A rung is less than 1 m. So you need more than ' + N(r.d) + ' rungs, not fewer.'; } }),
    part: mix(CHECK, { read: readOrder('part'), ask: function (r) { return 'The pit is ' + N(r.d) + '\u00a0m deep. Fill ' + N(r.h) + ' of it with foam. About how many m?'; } })
  };

  S.shell.add('dennisisfine', function (spec) {
    var of = function (G) { return JOB[G.r.job]; };
    return K.build('dennisisfine', spec, {
      picks: ['🐱', '⭐', '🍋', '🌵', '👑', '🦆'], pickKey: 'mugs', pickLabel: 'This goes on the mug', lines: ['Pick a mug for Dennis.', 'Push him off. Tap 3 times.'], intro: 'Pick a mug for Dennis. Then push him off a roof.', emoji: '🎬', done: 'That is a wrap. Dennis is fine.', last: 'Last take of the night.', askSize: 4.1, cheerAt: [50, 40], height: 122,
      read: function (o, nm) { var no = function (t) { fail('dennisisfine', nm + ' ' + t); }, k = JOB[o.job], r; if (!k) no('needs `job`: ' + Object.keys(JOB).join(', ')); r = k.read(o, no); r.job = o.job; return r; }, like: function (r) { return r.sort; },
      data: function (G) { return of(G).data(G.r); }, say: function (G) { return of(G).say(G.r); }, ask: function (G) { return of(G).ask(G.r); }, action: function (G) { return of(G).action; }, win: function (G) { return of(G).win(G.r); }, why: function (G) { return of(G).why(G.r); }, tell: function (G, d) { return of(G).tell(G.r, d); },
      how: function (G) { return of(G).how(G.r); }, lesson: function (G) { return of(G).lesson(G.r); }, steps: function (G, slip) { return of(G).steps(G.r, slip); }, check: function (r, d) { return JOB[r.job].check(r, d); }, trap: function (r, d) { return JOB[r.job].trap(r, d); }, ready: function (r, d) { return JOB[r.job].ready(r, d); },
      scene: function (X) {
        // the warm-up: three pushes, three floors, one cup of tea
        var toy = function (n) { var i, s = D.rect(-34, -34, 68, 74, '#2d4a63', 3); for (i = 0; i < 8; i++) s += D.rect(-29 + (i % 2) * 48, -28 + Math.floor(i / 2) * 17, 10, 11, i % 3 ? '#ffd98a' : '#3d617f', 1); s += D.rect(-34, 36, 68, 5, '#4a5568', 1) + D.path('M-16 ' + (-6 + Math.max(0, n) * 14) + 'h32l-3 5h-26z', n ? '#c94f4f' : '#8fa4c4', n ? 'opacity=".5"' : ''); return '<svg viewBox="-36 -38 72 82" style="pointer-events:none;width:100%;height:100%;overflow:visible">' + s + '<g class="' + (n ? 'k-shake' : 'k-bob') + '">' + dennis(0, -5 + n * 14, 1.200, { mug: X.pick(), tilt: [0, -9, 8, 0][n] }) + '</g>' + (n ? talk(0, -26 + n * 14 - (n === 3 ? 6 : 0), ['', 'Fine.', 'Still fine.', 'I am fine.'][n]) : '') + '</svg>'; };
        X.play({ html: toy(0), w: 72, h: 82, x: 50, y: 65, label: 'Dennis in his armchair', hand: [58, 66], onTap: function (n, sp) { sp.set({ html: toy(n), w: 72, h: 82 }); fx.boom(X.stage, 'dust', 50, 60 + n * 12, { n: 12 }); fx.shake(X.stage, 0.700); sound('chop'); } });
        var V0 = K.view(X, 0, 24, 100, 98, 3, true), H = JOB[X.r.job].scene(X), draw = H.draw; H.draw = function () { V0.set(X.step() === 0 ? P.at(50, 88, 2.500, dennis(0, 0, 1, { mug: X.pick() })) + D.rect(22, 89, 56, 3, '#8fa4c4', 1) : ''); draw(); }; return H;
      }
    });
  });

  /* ---- the shaft: a ruler through the street, a mattress on a hoist, and Dennis */
  function shaft(X) {
    var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 98, 3), all = r.stops.concat([r.trap, 0]), hi = Math.max.apply(0, all) + 1, lo = Math.min.apply(0, all) - 1, Y0 = 41, Y1 = 99, U = (Y1 - Y0) / (hi - lo), y = function (v) { return Y0 + (hi - v) * U; }, run = null, stop = null, live = function () { return X.started() && !X.won(); }, step = [1, 2, 5, 10].filter(function (k) { return k * U >= 5.200; })[0] || 20, LEG = 0.850, DX = 58;
    var home = function () { if (stop) stop(); stop = null; run = null; }, put = function (v) { v = Math.max(Math.ceil(lo * 2) / 2, Math.min(Math.floor(hi * 2) / 2, v)); if (v === d.v) { if (d.moved) sound('no'); d.moved = true; return false; } home(); d.v = v; d.moved = true; sound('tick'); return true; };
    [['down5', '−5', 13, -5], ['down', '−0.5', 37.500, -0.500], ['up', '+0.5', 62.500, 0.500], ['up5', '+5', 87, 5]].forEach(function (q) { X.key(q[0], q[1], q[2], 23, false, 'Move the mattress by ' + q[1], function () { put(d.v + q[3]); }, 5, 113, 11.500); });
    K.touch(st, { x: 22, y: 27, w: 76, h: 77, z: 12, dir: 'v', on: live, at: function () { return run ? null : [91, y(d.v) + 1.500]; }, value: function () { return d.v; }, want: function (px, py) { return Math.round((hi - (py - 1.500 - Y0) / U) * 2) / 2; }, set: function (v) { if (put(v)) { X.say(X.askFor()); X.draw(); st.changed(); } } });
    // the ruler takes chalk marks, to count along
    K.touch(st, { x: 2, y: 27, w: 19, h: 77, z: 12, on: live, start: function (p) { var v = Math.round((hi - (p[1] - Y0) / U) * 2) / 2, k = d.chalk.indexOf(v); if (v < lo || v > hi) return; d.chalk = k < 0 ? d.chalk.concat([v]).slice(-8) : d.chalk.filter(function (c) { return c !== v; }); sound(k < 0 ? 'pop' : 'tick'); X.draw(); }, value: function () { return NaN; }, want: function () { return null; } });
    var paint = function () {
      var s = '', i, t = run ? run.t : 0, legs = r.stops.length - 1, Te = 0.500 + legs * LEG, after = run && t >= Te, good = run && run.good, g0 = y(0), help = X.help || X.demo || X.won();
      // the house above the street, the ground below it
      if (g0 > 27) { s += D.rect(22, 25, 76, g0 - 25, '#35566f') + D.rect(22, 25, 76, 0.900, '#4d7592'); for (i = 0; i < 16; i++) { var wy = g0 - 11 - Math.floor(i / 2) * 13, wx = i % 2 ? 82 : 27; if (wy > 26) s += D.rect(wx - 0.800, wy - 0.800, 12.600, 9.600, '#27435a', 0.800) + D.rect(wx, wy, 11, 8, (i * 7) % 5 < 2 ? '#ffd98a' : '#4f7690', 0.500) + D.line(wx + 5.500, wy, wx + 5.500, wy + 8, '#27435a', 0.600) + (i === 1 ? D.pic('🐱', wx + 3, wy + 5.200, 5) : i === 4 ? D.pic('🌵', wx + 8, wy + 5.200, 4.600) : ''); } }
      if (g0 < 104) { s += D.rect(22, g0, 76, 105 - g0, '#4a3a38') + D.rect(22, g0, 76, 2, '#77808f') + D.rect(22, g0 + 2, 76, 0.700, '#2f2627'); for (i = 0; i < 22; i++) { var py = g0 + 5 + (i * 17) % 60, px2 = 24 + (i * 29) % 72; if (py < 103) s += D.oval(px2, py, 1 + i % 3 * 0.500, 0.800, '#5f4c48'); }
        if (105 - g0 > 14) s += D.circ(31, g0 + 9.500, 5.400, '#2b2224') + D.circ(31, g0 + 9.500, 5.400, 'none', 'stroke="#7f8794" stroke-width="1.300"') + D.oval(31, g0 + 13, 3.800, 1, '#5fd4c4', 'opacity=".7"') + D.pic('🐭', 31, g0 + 10, 5); if (105 - g0 > 30) s += D.pic('🦴', 85, g0 + 18, 7, 'opacity=".55"'); if (105 - g0 > 42) s += D.rect(24, g0 + 30, 18, 8, '#2b2224', 2) + D.rect(25.500, g0 + 31.500, 15, 5, '#c94f4f', 1.500) + D.rect(27, g0 + 32.500, 3, 2, '#ffd98a') + D.rect(31.500, g0 + 32.500, 3, 2, '#ffd98a') + D.rect(36, g0 + 32.500, 3, 2, '#ffd98a'); }
      s += D.rect(DX - 14, 25, 28, 80, 'rgba(15,22,34,.42)');
      // the ruler
      s += D.rect(3, 25, 16.500, 80, '#f3e7c9', 1.500) + D.rect(17.300, 25, 2.200, 80, '#d9c797', 0.500); for (i = Math.ceil(lo); i <= hi; i++) { var big = i % step === 0; s += D.line(big ? 14.500 : 16.800, y(i), 19.500, y(i), DARK, big ? 0.600 : 0.300); if (big) s += K.txt(13.600, y(i) + 1.400, N(i), 4.100, i ? DARK : '#c23b2a', 'end'); } s += D.line(19.500, g0, 98, g0, '#ffd98a', 0.400, 'stroke-dasharray="1.400 1.200"');
      d.chalk.forEach(function (v) { s += D.line(17, y(v), 26, y(v), '#ffffff', 0.900) + K.txt(27, y(v) + 1.300, N(v), 3.500, '#ffffff', 'start'); });
      // the jumps, after a try
      if (help && !run) for (i = 0; i < legs; i++) { s += D.arrow(36.800, y(r.stops[i]), 36.800, y(r.stops[i + 1]), TEAL, 0.900) + D.rect(22.300, (y(r.stops[i]) + y(r.stops[i + 1])) / 2 - 2.200, 13, 4.400, DARK, 1.500) + K.txt(28.800, (y(r.stops[i]) + y(r.stops[i + 1])) / 2 + 1.300, (r.up ? '+' : '−') + N(Math.abs(r.c)), 3.700, TEAL); }
      // awnings, or the hook of the crane
      var k = run ? Math.max(0, Math.min(legs, Math.floor((t - 0.500) / LEG))) : 0, f = run ? Math.max(0, Math.min(1, (t - 0.500 - k * LEG) / LEG)) : 0, here = r.stops[0], tilt = 0; if (run) { if (t < 0.500) here = r.stops[0]; else if (k >= legs) here = r.ans; else { var u = r.up ? f * f * (3 - 2 * f) : f < 0.180 ? 0 : Math.pow((f - 0.180) / 0.820, 2); here = r.stops[k] + (r.stops[k + 1] - r.stops[k]) * u; tilt = r.up ? Math.sin(t * 5) * 5 : Math.sin(k * 2.300 + f * 3) * 9; } }
      var hy = y(here); s += D.rect(DX + 9, y(r.s), 5, 1.600, '#8fa4c4', 0.400) + D.rect(DX - 14, y(r.s), 5, 1.600, '#8fa4c4', 0.400); if (!run || t < 0.500) s += D.rect(DX - 14, y(r.s), 28, 1.600, '#8fa4c4', 0.400);
      if (run && !r.up) for (i = 1; i <= legs; i++) { var ay = y(r.stops[i]); if (i < legs || !good) { var torn = k >= i && t > 0.500 + i * LEG + 0.180 && i < legs; s += torn ? D.path('M' + (DX - 14) + ' ' + ay + 'l7 4l-2 2zM' + (DX + 14) + ' ' + ay + 'l-7 4l2 2z', '#c94f4f') : D.path('M' + (DX - 14) + ' ' + ay + 'h28l-2 3h-24z', '#e86a5c') + D.path('M' + (DX - 7) + ' ' + ay + 'h5v3h-5zM' + (DX + 3) + ' ' + ay + 'h5v3h-5z', '#ffffff', 'opacity=".8"'); } }
      if (r.up && (!run || !after || !good)) s += D.line(DX, 25, DX, hy - 15, '#ffd98a', 0.500) + D.path('M' + DX + ' ' + r2(hy - 15) + 'q2.600 .4 1.600 2.600q-1.200 1.400 -2.600 0', 'none', 'stroke="#ffd98a" stroke-width="1"');
      // the mattress on its two ropes, and whoever found it first
      var my = y(d.v), idle = after && !good; s += D.line(DX - 17, 25, DX - 17, my, '#d8c9a6', 0.400) + D.line(DX + 17, 25, DX + 17, my, '#d8c9a6', 0.400) + mattress(DX, my, 38, 3.400); if (!run) { var lab = N(d.v) + ' m', lw = lab.length * 2.500 + 4; s += D.rect(DX + 20 - (lw > 15 ? 1 : 0), my - 3.400 - 3.600, lw, 6.200, ORANGE, 2) + K.txt(DX + 20 - (lw > 15 ? 1 : 0) + lw / 2, my - 2.300, lab, 4.500, DARK); }
      if (idle) s += D.pic(d.v > 0 ? '🐦' : '🐭', DX - 12, my - 2.600, 7, 'class="k-bob"') + K.txt(DX - 7.500, my - 5, 'z', 3.600, '#ffffff');
      s += dennis(DX, hy + (after && good ? 0.900 : 0), 0.690, { mug: X.pick(), tilt: after ? 0 : tilt, flat: after && t < Te + 0.250 && !fx.calm, nap: after && good && t > Te + 1.800 });
      if (after && t > Te + 0.350 && !(good && t > Te + 1.800)) s += talk(DX - 26, hy - 9 < 31 ? 33 : hy - 9, 'I am fine.');
      V.set(s);
    };
    var go = function (good) {
      home(); run = { t: 0, good: good }; var legs = r.stops.length - 1, seen = 0; sound('chop'); stop = film(X, function (t) {
        run.t = t; while (seen < legs && t >= 0.500 + (seen + 1) * LEG) { seen += 1; if (!fx.calm) { var ly = y(r.stops[seen]); if (seen < legs) { sound(r.up ? 'tick' : 'pop'); fx.boom(st, 'dust', DX, ly, { n: 8 }); fx.shake(st, 0.500); } } if (seen === legs) { if (good) { sound('ding'); fx.boom(st, 'petal', DX, y(r.ans), { n: 20, colors: ['#ffffff', '#dfe9fb'] }); fx.boom(st, 'spark', DX, y(r.ans) - 4, { n: 24, colors: [ORANGE, TEAL, '#ffffff'] }); if (X.solo) fx.finale(X, [ORANGE, TEAL, '#ffffff']); } else { sound('chop'); fx.boom(st, 'smoke', DX, y(r.ans), { n: 18, size: 1.200 }); fx.shake(st, 1.200); } } }
        paint(); return t > 0.500 + legs * LEG + 4;
      });
    };
    return {
      draw: paint, point: function () { if (X.demo || X.help) { var g = r.ans - d.v; if (!g) return null; var big = Math.abs(g) > 2.500; return g > 0 ? [big ? 89 : 64, 119] : [big ? 15 : 39, 119]; } return X.teach && !d.moved ? [93, y(d.v) + 5] : null; },
      miss: function () { go(false); X.later(8600, function () { home(); X.say(X.askFor()); }); }, win: function () { go(true); }, begin: function () { X.draw(); }
    };
  }

  /* ---- the order: a rough guess on the trolley, the intern's slip in the hand, and a pit drawn to scale */
  function order(X) {
    var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 98, 3), G0 = 44, B0 = 101, U = (B0 - G0) / r.d, run = null, stop = null, live = function () { return X.started() && !X.won(); }, CX = 24, PW = 32, what = WHAT[r.job], hist = [];
    var home = function () { if (stop) stop(); stop = null; run = null; if (X.started()) slip.show(); }, set2 = function () { sound('no'); X.say('Your guess stands. Send the slip, or shred it?'); }, load = function (k) { return function () { if (d.open && !X.help) { set2(); return; } if (d.e + k > 99) { sound('no'); return; } home(); hist.push(d.e); d.e += k; d.moved = true; sound(k > 1 ? 'chop' : 'pop'); fx.boom(st, 'dust', 72, 92, { n: k > 1 ? 9 : 4, size: 0.700 }); }; };
    X.key('undo', '↩', 53, 14, false, 'Take the last load off', function () { if (d.open && !X.help) { set2(); return; } if (!hist.length) { sound('no'); return; } home(); d.e = hist.pop(); sound('tick'); }, 5, 113, 11.500); X.key('ten', '+10', 71, 19, false, 'Load ten', load(10), 5, 113, 11.500); X.key('one', '+1', 90, 16, false, 'Load one', load(1), 5, 113, 11.500);
    var zs = [['phone', 57, 'Phone it in'], ['shred', 82.500, 'The shredder']].map(function (q) { return st.zone({ id: q[0], x: q[1] - 12.500, y: 52, w: 25, h: 22, look: 'ghost', capacity: 1, swap: true, accepts: 'slip', pad: 0, showLabel: false, z: 6, label: q[2], onDrop: function (sp) { sp.pop(); sound(q[0] === 'phone' ? 'ding' : 'tick'); } }); });
    // the slip is folded: first the guess, then the intern's number. Who picks it up has made the guess
    var paper = function (open) { return '<svg viewBox="0 0 34 17" style="width:100%;height:100%;overflow:visible"><g transform="rotate(-2 17 8)"><path d="M1 1.500h32v13l-2 1.500l-2 -1.500l-2 1.500l-2 -1.500l-2 1.500l-2 -1.500l-2 1.500l-2 -1.500l-2 1.500l-2 -1.500l-2 1.500l-2 -1.500l-2 1.500l-2 -1.500l-2 1.500l-2 -1.500l-2 1.500z" fill="#fffdf0" stroke="#cbbf98" stroke-width=".4"/><circle cx="29" cy="11.500" r="2.900" fill="none" stroke="#b98a55" stroke-width=".7" opacity=".45"/>' + K.txt(open ? 17 : 14, 6.600, r.eq, !open && r.eq.length > 9 ? 3.8 : 4.500, '#4a5568') + (open ? K.txt(17, 13.200, '= ' + N(r.slip), 5.900, '#1d2b6b') : D.rect(0.400, 8.200, 33.200, 7.600, '#efe6c4', 0.600, 'stroke="#cbbf98" stroke-width=".4"') + D.path('M27 5.500v7.500q0 1.600 1.600 1.600t1.600 -1.600v-8.500q0 -1 -1 -1t-1 1v7.500', 'none', 'stroke="#7a8798" stroke-width=".7"') + K.txt(13, 13.600, '= ?', 4.600, '#8d8260')) + '</g></svg>'; };
    var slip = X.g(st.sprite({ id: 'slip', html: paper(d.open), w: 34, h: 17, x: 72, y: 38, z: 14, drag: true, kind: 'slip', label: 'The order slip of the intern: ' + r.eq }));
    var unfold = function () { if (d.open || !d.e) return; d.open = true; sound('tick'); slip.set({ html: paper(true), w: 34, h: 17 }); if (X.started() && !X.demo) X.say('It says ' + N(r.slip) + '. Close to your guess?'); };
    slip.el.addEventListener('pointerdown', function () { if (live()) unfold(); });
    st.on('change', function () { if (!live()) return; var to = zs[0].count ? 'phone' : zs[1].count ? 'shred' : ''; if (to === d.to) return; home(); if (to && !d.e) { slip.home(); sound('no'); X.say('First your own guess! Load it on the cart.'); return; } unfold(); d.to = to; if (to) { d.moved = true; X.say(X.askFor()); } X.draw(); });
    var comes = function (good) { return d.to === 'phone' ? r.slip : good ? r.n : d.e; };
    var paint = function () {
      var s = '', i, t = run ? run.t : 0, c = run ? run.c : 0, k = run ? Math.max(0, Math.min(1, (t - 0.700) / 1.600)) : 0, now = c * k, th = r.job === 'part' ? 1 : r.h, after = run && t > 2.500, good = run && run.good, goal = r.job === 'part' ? r.d * r.h : r.d;
      // sky, street and the pit, to scale
      s += D.rect(0, G0, 100, 80, '#4a3a38') + D.rect(0, G0, 100, 2, '#77808f') + D.rect(CX - PW / 2, G0, PW, B0 - G0, '#241c22') + D.rect(CX - PW / 2 - 1.200, G0 - 0.700, 1.200, B0 - G0 + 1.900, '#9aa3b2') + D.rect(CX + PW / 2, G0 - 0.700, 1.200, B0 - G0 + 1.900, '#9aa3b2') + D.rect(CX - PW / 2 - 1.200, B0, PW + 2.400, 1.200, '#9aa3b2'); for (i = 0; i < 16; i++) s += D.oval((i * 31) % 100, B0 + 4 + (i * 13) % 16, 1.200, 0.800, '#5f4c48');
      s += D.arrow(3.600, G0 + 24, 3.600, G0 + 1, '#ffd98a', 0.600) + D.arrow(3.600, G0 + 34, 3.600, B0 - 0.500, '#ffd98a', 0.600) + '<g transform="rotate(-90 3.600 ' + (G0 + 29) + ')">' + K.txt(3.600, G0 + 30.300, (r.job === 'ladder' ? '−' : '') + r.d + ' m', 3.700, '#ffd98a') + '</g>';
      // what came: mattresses or foam from the floor up, rungs from the street down (or up)
      var top, m = Math.floor(Math.abs(now) + 1e-6), px = th * U, side; if (r.job === 'ladder') { var dir = now < 0 ? -1 : 1, len = Math.abs(now) * px, end = G0 + dir * len; s += D.line(CX - 5, G0, CX - 5, Math.max(20, Math.min(B0, end)), '#d8c9a6', 1) + D.line(CX + 5, G0, CX + 5, Math.max(20, Math.min(B0, end)), '#d8c9a6', 1); for (i = 1; i <= m; i++) { var ry = G0 + dir * i * px; if (ry > 21 && ry <= B0 + 0.200) s += D.line(CX - 5, ry, CX + 5, ry, '#f0e2bd', Math.min(0.800, px * 0.500)); } top = run ? Math.max(38, Math.min(B0, end)) : G0; }
      else { var hgt = now * px; if (r.job === 'part') s += now > 0 ? D.rect(CX - PW / 2 + 0.400, Math.max(20, B0 - hgt), PW - 0.800, Math.min(hgt, B0 - 20), '#8fdccf', 1) + [0, 1, 2, 3, 4, 5, 6].map(function (q) { return D.circ(CX - 13 + q * 4.300, Math.max(20, B0 - hgt) + 0.800, 2.200, '#b6efe5'); }).join('') : ''; else for (i = 0; i < m; i++) { var ty = B0 - (i + 1) * px; if (ty > 18) s += D.rect(CX - PW / 2 + 0.800 + (i * 7 % 3) * 0.300, ty + px * 0.060, PW - 2, px * 0.880, i % 2 ? '#eef4ff' : '#c7d6ee', px * 0.300, 'stroke="#8fa4c4" stroke-width="' + r2(Math.min(0.300, px * 0.120)) + '"'); } top = B0 - hgt; }
      if (after && r.job === 'part') s += D.line(CX - PW / 2, B0 - goal * U, CX + PW / 2, B0 - goal * U, ORANGE, 0.700, 'stroke-dasharray="1.500 1"') + K.txt(CX, B0 - goal * U + 5, N(r.h) + ' of the pit', 3.900, now >= goal * 0.990 ? DARK : ORANGE);
      // Dennis: he waits on a plank over the pit, and then he goes wherever the order takes him
      var dy, tilt = 0, up = false; if (!run || t < 0.500) dy = G0; else if (r.job === 'ladder') dy = top; else { up = top < G0; var v = Math.max(0, Math.min(1, (t - 1.900) / 0.500)); dy = up ? Math.max(38, top) : G0 + (Math.min(top, B0) - G0) * v * v; tilt = v > 0 && v < 1 ? -10 : 0; } if (!run || t < 1.900 && r.job !== 'ladder' && !up) s += D.rect(CX - PW / 2 - 3, G0 - 0.300, PW + 6, 1.500, '#b98a55', 0.500);
      s += dennis(CX, dy, 0.620, { mug: X.pick(), tilt: tilt, flat: after && t < 2.750 && dy > G0 + 8 && !fx.calm, nap: after && good && t > 4.300 }); if (after && !good && dy <= 38) s += D.pic('🐦', CX + 11, dy - 5, 7, 'class="k-bob"') + P.cloud(CX - 11, dy + 1, 0.500); if (after && !(good && t > 4.300)) s += talk(CX + 2, dy - 15 < 29 ? dy + 7 : dy - 15.500, good ? 'I am fine.' : dy <= 38 ? 'Nice view.' : 'I am fine.');
      // the desk: a phone, a shredder, a trolley
      side = d.to; [['phone', 57, 'SEND'], ['shred', 82.500, 'SHRED']].forEach(function (q, j) { var on = side === q[0]; s += D.rect(q[1] - 12.500, 52, 25, 26.500, on ? 'rgba(255,138,61,.32)' : 'rgba(255,255,255,.1)', 3, 'stroke="' + (on ? ORANGE : 'rgba(255,255,255,.45)') + '" stroke-width=".6"' + (on ? '' : ' stroke-dasharray="1.600 1.200"')); if (j) s += D.rect(q[1] - 10, 62, 20, 9, '#aab4c4', 1.500) + D.rect(q[1] - 8, 63.500, 16, 1.600, '#2b3242', 0.700) + D.circ(q[1] + 7, 68.500, 0.900, '#ff5d5d') + [0, 1, 2, 3, 4, 5, 6].map(function (z) { return D.line(q[1] - 7 + z * 2.300, 71, q[1] - 7.400 + z * 2.300, 72.400 + (z % 2) * 0.700, '#fffdf0', 0.900); }).join(''); else s += '<g transform="translate(-1.5 0)">' + D.path('M50.500 71q0 -6 8 -6t8 6z', '#d8574a') + D.rect(49.500, 60.500, 18, 3.600, '#e86a5c', 1.800) + D.rect(49.500, 60.500, 4.500, 5.500, '#e86a5c', 1.500) + D.rect(63, 60.500, 4.500, 5.500, '#e86a5c', 1.500) + D.circ(58.500, 68, 1.900, '#ffffff') + '</g>'; s += K.txt(q[1], 77.400, q[2], 4.100, on ? '#ffd98a' : '#ffffff'); });
      s += D.rect(47, 98.500, 50, 1.900, '#ffb52e', 0.800) + D.circ(54, 102.200, 2, '#2b3242') + D.circ(90, 102.200, 2, '#2b3242') + D.path('M97 99V84', 'none', 'stroke="#ffb52e" stroke-width="1.300"'); var T1 = Math.floor(d.e / 10), O1 = d.e % 10; for (i = 0; i < T1; i++) { for (var j = 0; j < 10; j++) s += D.rect(48 + i * 4.500, 96.900 - j * 1.600, 4, 1.400, j % 2 ? '#eef4ff' : '#c7d6ee', 0.400); s += D.rect(49.300 + i * 4.500, 82.300, 1.200, 16.200, ORANGE, 0.200, 'opacity=".7"'); } for (i = 0; i < O1; i++) s += D.rect(48.600 + T1 * 4.500, 96.900 - i * 1.600, 4, 1.400, i % 2 ? '#eef4ff' : '#c7d6ee', 0.400);
      if (d.e || !run) s += D.rect(d.e > 50 ? 48 : 72, 80.400, 26, 5.600, DARK, 2) + K.txt((d.e > 50 ? 48 : 72) + 13, 84.500, d.e ? 'about ' + d.e : 'my guess?', 4.200, '#ffd98a');
      if (run && t > 0.700) { var tx = N(r.job === 'part' && k === 1 ? c : Math.round(now)) + ' ' + what, tw = tx.length * 2.250 + 5; s += D.rect(72 - tw / 2, 30, tw, 9, ORANGE, 3) + K.txt(72, 36.200, tx, 4.700, DARK); if (d.to === 'shred' && good) s += K.txt(72, 44.500 + 5, 'the intern tried again', 3.300, '#ffffff'); }
      V.set(s);
    };
    var go = function (good) {
      home(); run = { t: 0, good: good, c: comes(good) }; var said = 0; sound(d.to === 'phone' ? 'ding' : 'chop'); if (d.to === 'shred') slip.hide(); if (d.to === 'shred') fx.boom(st, 'confetti', 82.5, 74, { n: 26, colors: ['#fffdf0', '#e9e2c4'] }); stop = film(X, function (t) {
        run.t = t; if (t > 3.500 && !good) slip.show(); if (!fx.calm && t > 0.700 && t < 2.300 && Math.floor(t * 8) !== said) { said = Math.floor(t * 8); sound('tick'); } if (t > 2.500 && said !== -1) { said = -1; if (good) { sound('ding'); fx.boom(st, 'spark', CX, 60, { n: 30, colors: [ORANGE, TEAL, '#ffffff'] }); if (X.solo) fx.finale(X, [ORANGE, TEAL, '#ffffff']); } else { sound('no'); fx.boom(st, 'smoke', CX, r.job === 'ladder' ? Math.max(38, Math.min(B0, G0 + run.c * U * r.h)) : Math.max(40, Math.min(B0, B0 - run.c * U * (r.job === 'part' ? 1 : r.h))), { n: 18 }); fx.shake(st, 1.200); } }
        paint(); return t > 6.500;
      });
    };
    return {
      draw: function () { hist = d.e ? hist : []; paint(); },
      point: function () { if (X.demo || X.help) { if (!enough(r, d.e)) return d.e > r.n ? [55, 119] : r.guess - d.e >= 10 ? [73, 119] : [92, 119]; if (d.to !== (r.good ? 'phone' : 'shred')) return d.to || !X.demo ? null : [74, 44]; return null; } return X.teach && !d.e ? [81, 121] : null; },
      miss: function () { go(false); X.later(8000, function () { home(); X.say(X.askFor()); }); }, win: function () { go(true); }, begin: function () { X.draw(); }
    };
  }
})();
