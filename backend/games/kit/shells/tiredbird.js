/* Sidekick game shell: tiredbird. Tired Bird Air, an airline for birds who are tired of flying (grades 6 to 8). It sits on core.js, look.js, pieces.js.
     job: 'climb'   two planes, each with its climb on a card: 3 across, 2 up. Carry the flock to the one that climbs more for every step across, then hang
                    cloud rings on its path. A plane really flies its own ratio, a straight line from (0, 0), and at the end stands a giant blow-up chicken:
                    the better plane passes over its comb, the other one bonks into it.
     job: 'fuel'    the same with fuel: across is water, up is syrup. More syrup for each water climbs more. This is "which mix tastes juicier?"
     job: 'dots'    no cards. The radar saw each plane once, as a point on the chart
     planes: [[3, 2], [5, 3]], rings: [9, 15]      [across, up] for plane A and plane B. A ring hangs at each of these numbers across; the chicken stands at the last one.
                    The slip is made by the shell: the plane with the bigger up number, so that plane must be the one that climbs LESS.
     plain: true    here the bigger up number really climbs more. One or two of these keep a child comparing. Give such a round its own tag
     by: 50, words: ['hours', 'miles']     big up numbers: planes: [[3, 150], [4, 160]], every line of the chart is worth 50. words also names other mixes: ['water', 'juice']
     job: 'seats'   birds: 15, percent: 30, cabins: 10    15 birds are 30% of the plane, which has 10 cabins of the same size (10% each). Rope off a group
                    of waddling passengers and send one group into every empty cabin until the plane is 100% full. The slip: 1 bird for every 1%.
   climb, fuel, dots: at every ring the better plane has a whole number up, at most 14. At the last ring the two planes are at least 1 apart.
   seats: 100 / cabins divides percent, birds divide evenly over the full cabins, at most 25 in a cabin (also for the slip: at least 4 cabins).
   Round keys: job, planes, rings, birds, percent, cabins, who ('pigeon', 'duck', 'flamingo', 'penguin', 'parrot'); teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), bags (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound;
  var RED = '#e4472f', TEAL = '#14807f', INK = '#1e2a3a', PLANE = [TEAL, '#d8512f'];
  var T = K.look('tiredbird', { sound: 'chip|2', fx: 'whoosh', sleek: { bg: ['#fff1dc', '#f9c9a0'], acc: RED, acc2: TEAL, light: true, pattern: 'none', crew: { style: 'bun', gear: 'none', skin: '#8d5a3b', hair: '#1d1a22', top: TEAL } }, art: function (p) {
    var y = p.top + 60, g = P.grad(['#fdd9a8', '#f7a97c', '#ef8a6d']), r = P.grad(['#8a94a3', '#6a7484']), s = g.def + r.def + '<rect width="100" height="' + (y + 4) + '" fill="' + g.url + '"/>', i;
    [30, 24, 18, 12].forEach(function (q, k) { s += D.circ(74, y - 2, q, ['#fbe2b0', '#fdd07f', '#fbb765', '#ff9a5a'][k], 'opacity=".75"'); });
    s += P.cloud(16, p.top - 10, 1.1, '#fff6e6') + P.cloud(60, p.top - 17, 0.8, '#fff6e6') + P.cloud(92, p.top - 2, 0.9, '#fff6e6') + P.cloud(6, p.top + 16, 0.8, '#fff0dc');
    // the terminal: three swooping roofs, very modern in 1962
    for (i = 0; i < 3; i++) s += D.path('M' + (2 + i * 15) + ' ' + (y - 8) + 'Q' + (9.5 + i * 15) + ' ' + (y - 22) + ' ' + (17 + i * 15) + ' ' + (y - 8) + 'Z', i % 2 ? '#f6efe2' : '#ffffff', 'stroke="#d6c4a8" stroke-width=".4"') + D.rect(4 + i * 15, y - 8, 11, 8.5, '#2b7f86', 0) + D.line(7.6 + i * 15, y - 8, 7.6 + i * 15, y, '#bfe6e2', 0.4) + D.line(11.4 + i * 15, y - 8, 11.4 + i * 15, y, '#bfe6e2', 0.4);
    s += '<rect y="' + y + '" width="100" height="' + (p.T - y) + '" fill="' + r.url + '"/>' + D.rect(0, y, 100, 1.2, '#f3e3c6'); for (i = 0; i < 7; i++) s += D.rect(3 + i * 15, y + 8, 8, 1, '#f9ecd2', 0.3, 'opacity=".55"');
    return s;
  } });

  /* ---- birds: 3.4 wide, 5 tall, standing on 0, 0. All of them need a nap */
  var FEATHER = { pigeon: ['#8894ad', '#c3cad8', '#f2a53a'], duck: ['#ffd34d', '#fff0b8', '#f08a24'], flamingo: ['#ff86a8', '#ffc4d3', '#3c3440'], penguin: ['#2f3a52', '#ffffff', '#f2a53a'], parrot: ['#38b26f', '#c9f0b5', '#e4472f'] }, FLOCK = ['pigeon', 'duck', 'flamingo', 'penguin', 'parrot'], PILLOW = ['#e4472f', '#14807f', '#7a5cc7', '#f2a53a'];
  var bird = function (kind, i) {
    var c = FEATHER[kind] || FEATHER.pigeon; return D.path('M-.6 0v-.7M.6 0v-.7', 'none', 'stroke="' + c[2] + '" stroke-width=".4"') + D.oval(0, -2.1, 1.55, 1.85, c[0]) + D.oval(0.25, -1.8, 0.95, 1.3, c[1]) + D.circ(0.1, -4, 1.15, c[0]) + D.path('M-1.200 -3.100q1.200 1 2.500 0', 'none', 'stroke="' + PILLOW[(i || 0) % 4] + '" stroke-width=".75"')
      + D.poly([[1, -4.2], [2, -3.8], [1, -3.4]], c[2]) + D.circ(0.45, -4.15, 0.36, '#ffffff') + D.circ(0.5, -4.05, 0.17, INK) + D.path('M.05 -4.250q.4 -.35 .8 0', 'none', 'stroke="' + P.dark(c[0], 0.35) + '" stroke-width=".32"');
  };
  var birdSvg = function (kind, i) { return '<svg viewBox="-2.6 -5.6 5.200 5.900" style="width:100%;height:100%;overflow:visible">' + bird(kind, i) + '</svg>'; };
  // a plane from the side, nose to the right: 30 long, standing on 0, 0
  var plane = function (c, letter, card) {
    var g = P.grad(['#ffffff', '#fff8ea', '#e6d9c2']), s = g.def, i; s += D.line(-6, -1.6, -6, -0.6, '#5a6472', 0.8) + D.line(9, -1.6, 9, -0.6, '#5a6472', 0.8) + D.circ(-6, -0.7, 0.9, INK) + D.circ(9, -0.7, 0.9, INK) + D.path('M-15 -9.500L-18.500 -15.500h4.200L-8 -9.700z', c) + D.path('M-16.500 -8.800Q-14 -10.300 -8 -10.400H8q6.200 .3 8.800 3.900 -2.600 3.600 -9 3.900H-7q-6 -.6 -9.500 -6.200z', g.url, 'stroke="#c9b695" stroke-width=".35"') + D.path('M-14.500 -6.200H16.500q-2.400 3.200 -8.700 3.500H-7q-4.500 -.4 -7.500 -3.500z', c, 'opacity=".92"') + D.path('M11.500 -9.200q2.800 .6 4 2.300h-4.600z', '#9fd4e6', 'stroke="' + INK + '" stroke-width=".25"');
    for (i = 0; i < 6; i++) s += D.circ(-7.5 + i * 3, -8.1, 0.75, '#9fd4e6', 'stroke="' + INK + '" stroke-width=".2"'); s += D.path('M-2 -4.600L-9 -.9h4.500L4 -4.600z', P.dark(c, 0.25)); return s + (letter ? D.circ(-13.2, -12.3, 1.9, '#ffffff') + K.txt(-13.2, -11.2, letter, 3.1, c) : '') + (card || '');
  };
  // the blow-up chicken, 15 tall and 15 wide, standing on 0, 0. squash 0 to 1
  var chicken = function (sq) {
    var g = P.grad(['#fffdf2', '#ffe9a6', '#f5c451'], 'ball'); return '<g transform="scale(' + (1 + sq * 0.25).toFixed(3) + ' ' + (1 - sq * 0.35).toFixed(3) + ')">' + g.def + D.path('M-7 -3.500q-2.400 -4 -1 -6 1.400 1.200 3 1.600l1 4z', '#f0b43a') + D.oval(0, -4.9, 6.2, 5, g.url, 'stroke="#d99e2b" stroke-width=".35"') + D.path('M1 -14.300q-1.200 -1.600 .4 -1.700 .3 -1.300 1.700 -.5 1.300 -.9 1.800 .5 1.500 .2 .3 1.700z', RED) + D.circ(2.9, -10.9, 3.5, g.url, 'stroke="#d99e2b" stroke-width=".35"') + D.poly([[5.8, -11.3], [9, -10.3], [5.6, -9.2]], '#f08a24') + D.path('M5.200 -9.100q1.300 1.400 .2 2.400 -1.400 -.6 -.9 -2.300z', RED) + D.circ(2.4, -11.6, 0.95, '#ffffff', 'stroke="#d99e2b" stroke-width=".2"') + D.circ(4.6, -11.6, 0.95, '#ffffff', 'stroke="#d99e2b" stroke-width=".2"') + D.circ(2.8, -11.5, 0.42, INK) + D.circ(4.2, -11.5, 0.42, INK) + D.path('M-3 -5.500q2.500 3 5.500 .6', 'none', 'stroke="#d99e2b" stroke-width=".6"') + D.oval(-2.6, -7.6, 1.3, 0.8, '#ffffff', 'opacity=".8" transform="rotate(-30 -2.6 -7.6)"') + D.path('M-2 0h1.500M1 0h1.500', 'none', 'stroke="#f08a24" stroke-width=".9"') + '</g>';
  };
  var ring = function (on, hit) { var c = hit ? '#37b26b' : on ? RED : '#8fb8c9'; return D.oval(0, 0, 2.5, 4.3, 'none', 'stroke="' + c + '" stroke-width="2.4" opacity=".28"') + D.oval(0, 0, 2.5, 4.3, 'none', 'stroke="#ffffff" stroke-width="1.9"') + D.oval(0, 0, 2.5, 4.3, 'none', 'stroke="' + c + '" stroke-width=".7" stroke-dasharray="1.6 1.1"'); };
  var WHERE = ['Nap Island', 'The Couch', 'Quiet Beach', 'Grandma’s Attic', 'Bed'], r2 = function (v) { return Math.round(v * 100) / 100; }, nm = function (i) { return i ? 'Plane B' : 'Plane A'; };

  S.shell.add('tiredbird', function (spec) {
    var W = function (r) { return r.words || (r.job === 'fuel' ? ['water', 'syrup'] : ['across', 'up']); };
    return K.build('tiredbird', spec, {
      picks: ['🧳', '🎧', '🥨', '☕', '🕶', '📖'], pickKey: 'bags', pickLabel: 'Pack this for the flight', lines: ['What goes in the hand luggage?', 'Wake up a passenger. Tap 3 times.'], intro: 'Pick one thing to pack. Then wake up a passenger.', host: '✈', hostLabel: 'The purser', emoji: '✈', done: 'All flights gone. Nobody flapped once.', last: 'Last flight tonight. No help this time.', askSize: 4, cheerAt: [50, 34],
      like: function (r) { return r.job; },
      read: function (o, name) {
        var no = function (t) { fail('tiredbird', name + ' ' + t); }, int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; };
        if (o.job === 'seats') {
          var c = 100 / o.cabins, j = o.percent / c, per = o.birds / j, r = { job: 'seats', b: o.birds, pc: o.percent, k: o.cabins, c: c, j: j, per: per, free: o.cabins - j, all: per * o.cabins, who: o.who || 'pigeon' };
          if (!int(o.cabins, 4, 10) || c % 1 || !int(j, 1, o.cabins - 1) || !int(per, 2, 24) || c > 25 || per === c) no('needs `birds`, `percent` and `cabins` (4 to 10) that give the same whole number of birds, 2 to 24, in every cabin, and not one bird for each percent'); if (!FEATHER[r.who]) no('has no such bird in `who`'); return r;
        }
        if (!/^(climb|fuel|dots)$/.test(o.job)) no('needs `job`: climb, fuel, dots or seats'); var by = o.by || 1, q = (o.planes || []).map(function (a) { return [a[0], a[1] / by]; }), x = o.rings; if (!Array.isArray(q) || q.length !== 2 || !Array.isArray(x) || !x.length || x.length > 3) no('needs `planes`: two pairs, and 1 to 3 `rings`');
        var k = q.map(function (a) { return a[1] / a[0]; }), best = k[0] > k[1] ? 0 : 1, big = q[0][1] > q[1][1] ? 0 : 1, X = x[x.length - 1], ys = x.map(function (v) { return K.nice(v * k[best]); }), low = x.map(function (v) { return Math.max(1, Math.round(v * k[1 - best])); });
        if (k[0] === k[1] || (big === best) !== !!o.plain || q[0][1] === q[1][1]) no('needs the bigger up number on the plane that climbs less (or plain: true, when it climbs more)'); if (ys.some(function (v) { return !int(v, 1, 14); }) || !int(X, 2, 16)) no('must give whole heights up to 14 at every ring, and at most 16 across'); if (X * (k[best] - k[1 - best]) < 0.99) no('has planes less than 1 apart at the last ring');
        return { job: o.job, by: by, words: o.words, plain: !!o.plain, q: q, k: k, best: best, x: x, X: X, ys: ys, low: low, mx: Math.max(X, o.job === 'dots' ? Math.max(q[0][0], q[1][0]) : 0) + 1.5, my: Math.max(ys[ys.length - 1], o.job === 'dots' ? Math.max(q[0][1], q[1][1]) : 0) + 1.6 };
      },
      data: function (G) { var r = G.r; return r.job === 'seats' ? { g: 1, w: [] } : { p: -1, y: r.x.map(function () { return 0; }), on: 0 }; },
      say: function (G) { return { climb: 'Drag the flock to the plane that climbs more. Then hang the rings on its path.', fuel: 'Drag the flock to the plane with the stronger fuel. Then hang the rings on its path.', dots: 'Drag the flock to the plane that climbs more. Then hang the rings on its path.', seats: 'Slide the rope to make a group. Send one group into every empty cabin.' }[G.r.job]; },
      ask: function (G) { var r = G.r; return r.job === 'seats' ? r.b + ' birds sit in the plane. It is ' + r.pc + '% full. Fill all the seats!' : { climb: 'Which plane climbs more for its distance? It must clear the chicken.', fuel: 'More syrup for each water climbs more. Which fuel is stronger?', dots: 'The radar saw each plane once. Which one climbs more?' }[r.job]; },
      action: function (G) { return G.r.job === 'seats' ? 'Close the doors' : 'Take off'; },
      win: function (G) { var r = G.r, b = r.best, h = r.job === 'seats' ? 0 : K.nice(r.X * r.k[1 - b]); return r.job === 'seats' ? r.c + '% is ' + r.per + ' birds, so 100% is ' + r.k + ' × ' + r.per + ' = ' + r.all + ' seats.' : 'At ' + r.X + ' ' + W(r)[0] + ', ' + nm(b) + ' has ' + r.ys[r.ys.length - 1] * r.by + ' ' + W(r)[1] + '. ' + nm(1 - b) + ' has only ' + near(h * r.by) + '.'; },
      why: function (G) { var r = G.r, q = r.job === 'seats' ? 0 : r.q[1 - r.best]; return r.plain ? 'Less is not always more! Compare both at the same ' + (r.job === 'fuel' ? 'water' : 'distance') + '.' : r.job === 'seats' ? 'That is one bird for every percent. But on this plane ' + r.c + '% is only ' + r.per + ' birds.' : r.job === 'fuel' ? nm(1 - r.best) + ' has more ' + W(r)[1] + ', but a lot more ' + W(r)[0] + ' too. Compare with the same ' + W(r)[0] + '.' : K.nice(q[1] * r.by) + ' ' + W(r)[1] + ' is more, but it takes ' + q[0] + ' ' + W(r)[0] + ' to get there. Compare at the same ' + (r.words ? W(r)[0] : 'distance') + '.'; },
      tell: function (G, d) {
        var r = G.r, n; if (r.job === 'seats') { n = r.b + sum(d.w); return n === r.b + 100 - r.pc || n === r.all ? null : 'Every cabin has the same number of seats. ' + r.b + ' birds fill ' + (r.j > 1 ? r.j + ' cabins.' : 'one cabin.'); }
        if (d.p !== r.best) return null; for (n = 0; n < r.x.length; n++) if (d.y[n] !== r.ys[n]) return 'Good plane! But at ' + r.x[n] + ' ' + W(r)[0] + ' it is not at ' + d.y[n] * r.by + ' ' + W(r)[1] + '. Step along its path.'; return null;
      },
      how: function (G) { var r = G.r; return r.job === 'seats' ? ['All cabins are the same size. ' + r.b + ' birds fill ' + (r.j > 1 ? r.j + ' of them.' : 'one.'), 'Rope off as many birds as one cabin holds.', { at: r.per - 1, say: 'Send one group into every empty cabin.' }] : ['See how far each plane goes for its climb.', 'Carry the flock to the one that wins at the same distance.', { at: 1, say: 'It flies in a straight line. Hang the rings there.' }]; },
      lesson: function (G) {
        var r = G.r, w = W(r); if (r.job === 'seats') return [r.pc + '% is ' + (r.j > 1 ? r.j + ' cabins' : 'one cabin') + ' of ' + r.c + '%. That is ' + r.b + ' birds.', r.j > 1 ? r.b + ' ÷ ' + r.j + ' = ' + r.per + ' birds in each cabin.' : 'So every cabin holds ' + r.per + ' birds.', { at: r.per - 1, say: 'All ' + r.k + ' cabins: ' + r.k + ' × ' + r.per + ' = ' + r.all + ' seats.' }];
        var at = function (i) { var h = K.nice(r.X * r.k[i]); return nm(i) + ' at ' + r.X + ' ' + w[0] + ': ' + near(h * r.by) + ' ' + w[1] + '.'; }, b = r.best; return ['Compare with the same ' + (r.job === 'fuel' || r.words ? w[0] : 'distance') + '. ' + at(0), at(1) + ' So ' + nm(b) + ' climbs more.', { at: 1, say: 'Its path is one straight line from (0, 0). The rings go on it.' }];
      },
      steps: function (G, slip) {
        var r = G.r, out = []; if (r.job === 'seats') { var g = slip ? r.c : r.per; for (var n = g - 1; n > 0; n -= 12) out.push({ tap: 'more', times: Math.min(12, n) }); out.push({ tap: 'send', times: r.free }); return out; }
        out.push({ drag: 'flock', to: (slip ? 1 - r.best : r.best) ? 'gateB' : 'gateA' }); (slip ? r.low : r.ys).forEach(function (y, i) { if (i) out.push({ tap: 'ring' + i }); out.push({ tap: 'up', times: y }); }); return out;
      },
      check: function (r, d) { return r.job === 'seats' ? r.b + sum(d.w) === r.all : d.p === r.best && r.ys.every(function (y, i) { return d.y[i] === y; }); },
      trap: function (r, d) { return r.job === 'seats' ? sum(d.w) === 100 - r.pc : d.p === 1 - r.best; },
      ready: function (r, d) { return r.job === 'seats' ? d.w.length === r.free : d.p >= 0 && d.y.every(function (y) { return y > 0; }); },
      scene: function (X) { return X.r.job === 'seats' ? cabins(X) : chart(X, W(X.r)); }
    });
  });
  function near(h) { h = Math.round(h * 100) / 100; return h % 1 ? 'about ' + Math.round(h * 10) / 10 : String(h); }
  function sum(a) { return a.reduce(function (t, v) { return t + v; }, 0); }

  /* ---- what both jobs share: the split-flap board, the frame clock, a layer for things that move, the passenger who will not wake up */
  function base(X) {
    var st = X.stage, B = {};
    B.board = function (y) { var t = 'TB ' + (X.index + 1) + '  ' + WHERE[X.index % 5], s = D.rect(4, y, 44, 7, INK, 1.6) + K.txt(6.6, y + 4.9, t, 3.7, '#ffd34d', 'start'), i; for (i = 0; i < X.memo.wins; i++) s += P.at(53 + i * 5, y + 6.6, 1.1, bird(FLOCK[i % 5], i)); return s; };
    B.loop = function (fn) { var last = 0, go = function (t) { if (!st.el.isConnected) return; var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t; fn(dt); requestAnimationFrame(go); }; if (!fx.calm) requestAnimationFrame(go); };
    B.box = function (z, y, h, names) { var sp = st.sprite({ html: '<svg viewBox="0 ' + y + ' 100 ' + h + '" style="width:100%;height:100%;overflow:visible">' + names.map(function (n) { return '<g data-l="' + n + '"></g>'; }).join('') + '</svg>', w: 100, h: h, x: 50, y: y + h / 2, z: z, label: 'The picture' }), L = {}; sp.el.style.pointerEvents = 'none'; X.g(sp); Array.prototype.forEach.call(sp.el.querySelectorAll('[data-l]'), function (e) { L[e.getAttribute('data-l')] = e; }); return L; };
    var nap = function (n) { return '<svg viewBox="-9 -17 18 18" style="pointer-events:none;width:100%;height:100%;overflow:visible">' + D.oval(0, 0.2, 6, 1, 'rgba(30,42,58,.25)') + P.at(0, 0, 3, bird('pigeon', 0)) + (n < 3 ? D.path('M-.2 -12.700q1.500 1.200 3 0', 'none', 'stroke="#5a6680" stroke-width="1"') : '') + (n < 2 ? K.txt(6.5, -14, n ? 'z' : 'zzz', 3.4, INK) : '') + (n ? D.pic(X.pick(), -5.5, -3, 5) : '') + '</svg>'; };
    X.play({ html: nap(0), w: 50, h: 50, x: 50, y: 66, label: 'A sleepy passenger', hand: [56, 72], onTap: function (n, sp) { sp.set({ html: nap(n), w: 50, h: 50 }); fx.boom(st, 'petal', 50, 58, { n: 8 + n * 6, colors: ['#8894ad', '#c3cad8', '#ffffff'] }); if (n === 3) sound('toot'); } });
    return B;
  }

  /* ---- climb, fuel, dots: a chart, two planes, a chicken */
  function chart(X, words) {
    var r = X.r, d = X.d, st = X.stage, B = base(X), V = K.view(X, 0, 26, 100, 72, 3), L = B.box(6, 26, 72, ['path', 'chick', 'rings', 'plane']), x0 = 10.5, y0 = 88.5, u = 73 / r.mx, v = 49.5 / r.my, px = function (a) { return x0 + a * u; }, py = function (b) { return y0 - b * v; }, go = null, sq = 0, clock = 0, live = function () { return X.started() && !X.won(); }, topY = X.r.X * (r.k[0] + r.k[1]) / 2;
    var home = function () { if (go) { go = null; sq = 0; } };
    // the planes at their gates, and the flock with its luggage
    var card = function (i) { return r.job === 'dots' ? 'radar: (' + r.q[i][0] + ', ' + r.q[i][1] + ')' : r.job === 'fuel' || r.words ? K.nice(r.q[i][1] * r.by) + ' ' + words[1] + ', ' + r.q[i][0] + ' ' + words[0] : r.q[i][0] + ' ' + words[0] + ', ' + r.q[i][1] + ' ' + words[1]; };
    [0, 1].forEach(function (i) { var x = i ? 80 : 20; st.zone({ id: i ? 'gateB' : 'gateA', x: x - 18.5, y: 98.5, w: 37, h: 23, look: 'ghost', layout: 'free', label: nm(i), showLabel: false, z: 5, onDrop: function (sp) { sp.home(); home(); d.p = i; d.moved = true; sound('ding'); fx.boom(st, 'petal', x, 108, { n: 16, colors: ['#8894ad', '#ffd34d', '#ff86a8', '#ffffff'] }); X.say(X.askFor()); X.draw(); } });
      X.g(st.sprite({ id: 'jet' + i, html: '', w: 37, h: 23, x: x, y: 110, z: 6, label: nm(i) })).el.style.pointerEvents = 'none'; });
    X.g(st.sprite({ id: 'flock', html: '<svg viewBox="-7.500 -8 15 11" style="width:100%;height:100%;overflow:visible">' + D.oval(0, 1, 7, 1.2, 'rgba(30,42,58,.3)') + P.at(-4, 0.6, 1.15, bird('duck', 1)) + P.at(3.8, 0.4, 1.15, bird('flamingo', 2)) + P.at(0, 1, 1.35, bird('pigeon', 0)) + D.pic(X.pick(), 5.8, 0.6, 3.6) + '</svg>', w: 17, h: 13, x: 50, y: 111, z: 14, drag: true, kind: 'flock', label: 'The flock' }));
    // the rings: each one slides up and down its own rope
    var lift = function (i, y) { y = Math.max(0, Math.min(Math.floor(r.my), y)); if (y === d.y[i]) return false; home(); d.y[i] = y; d.on = i; d.moved = true; return true; };
    r.x.forEach(function (x, i) { K.hot(X, 'ring' + i, px(x), 86, 9.6, 9.6, 'The ring at ' + x, function () { d.on = i; sound('pop'); }, 9); });
    X.key('up', '▲', 92.5, 11.5, false, 'Ring up', function () { sound(lift(d.on, d.y[d.on] + 1) ? 'tick' : 'no'); }, 4.6, 52, 13); X.key('down', '▼', 92.5, 11.5, false, 'Ring down', function () { sound(lift(d.on, d.y[d.on] - 1) ? 'tick' : 'no'); }, 4.6, 68, 13);
    K.touch(st, { x: 6, y: 34, w: 79, h: 60, z: 11, dir: 'v', on: live, start: function (p) { var best = 0; r.x.forEach(function (x, i) { if (Math.abs(px(x) - p[0]) < Math.abs(px(r.x[best]) - p[0])) best = i; }); d.on = best; }, at: function () { return [Math.min(83, px(r.x[d.on]) + 5.6), py(d.y[d.on])]; }, value: function () { return d.y[d.on]; }, want: function (a, b) { return Math.max(0, Math.min(Math.floor(r.my), Math.round((y0 - b) / v))); }, set: function (y) { if (lift(d.on, y)) { sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } } });
    // ---- the flight
    var fly = function (t) {
      var k = r.k[d.p], good = d.p === r.best, e = Math.min(1, t / 1.7), a = (r.X + (good ? 1.4 : -0.7 * 5 / u)) * e, tilt = -Math.atan2(k * v, u) * 57.3, x = px(a), y = py(a * k);
      L.path.innerHTML = D.line(px(0), py(0), x, y, PLANE[d.p], 0.9, 'stroke-dasharray="2 1.3"'); if (!good && e >= 1) { var f = Math.min(1, (t - 1.7) / 1.3); if (!go.bonk) { go.bonk = true; sq = 1; sound('toot'); fx.shake(st, 1.2); fx.boom(st, 'petal', x, y, { n: 40, colors: ['#ffe9a6', '#ffffff', '#ffd34d'] }); } x -= f * 13; y += (y0 - 2 - y) * f * f - Math.sin(f * Math.PI) * 6; tilt = f * 380 - 20; if (f >= 1) tilt = 0; }
      r.x.forEach(function (q, i) { if (a >= q && !go.seen[i]) { go.seen[i] = 1; var hit = Math.abs(d.y[i] - q * k) < 0.01; go.hit[i] = hit; sound(hit ? 'ding' : 'tick'); if (hit) fx.boom(st, 'ring', px(q), py(d.y[i]), { colors: ['#37b26b'] }); rings(); } });
      L.plane.innerHTML = '<g transform="translate(' + r2(x) + ' ' + r2(y) + ') rotate(' + r2(tilt) + ') scale(.56)">' + P.at(0, 6.5, 1, plane(PLANE[d.p], d.p ? 'B' : 'A')) + '</g>';
    };
    var rings = function () { L.rings.innerHTML = r.x.map(function (x, i) { return P.at(px(x), py(d.y[i]), 1, ring(d.on === i && live() && !go, go && go.hit[i])); }).join(''); };
    var bump = function () { L.chick.innerHTML = D.rect(px(r.X) - 1.6, py(topY) + 14, 3.2, y0 - py(topY) - 14, '#f6efe2', 0, 'stroke="#c9b695" stroke-width=".35"') + D.rect(px(r.X) - 4.6, py(topY) + 13.6, 9.2, 2.6, TEAL, 0.8) + '<g transform="translate(' + r2(px(r.X)) + ' ' + r2(py(topY) + 14) + ') scale(.86) rotate(' + r2(Math.sin(clock * 1.6) * 2.2) + ')">' + chicken(sq) + '</g>'; };
    B.loop(function (dt) { clock += dt; if (sq && go && go.t > 1.8) sq = Math.max(0, sq - dt * 1.6); if (go) { go.t += dt; if (go.t < 3.4) fly(go.t); } if (X.started()) bump(); });
    var start = function () { go = { t: 0, seen: {}, hit: {} }; sound('chop'); if (fx.calm) { fly(1.69); fly(9); sq = 0; bump(); } };
    return {
      draw: function () {
        var s = B.board(27), i, help = X.help || X.demo || X.won(), q, a, stepX = r.mx > 10 ? (r.X % 3 === 0 ? 3 : 2) : 1, stepY = r.my > 9 ? 2 : 1;
        s += D.rect(1.5, 35, 84.5, 63, 'rgba(255,253,246,.93)', 2.4, 'stroke="#e2cfae" stroke-width=".4"'); for (i = 0; i <= r.mx; i++) s += D.line(px(i), y0, px(i), 37.5, i % stepX ? 'rgba(20,128,127,.12)' : 'rgba(20,128,127,.3)', 0.3) + (i && i % stepX === 0 || r.x.indexOf(i) >= 0 && i % stepX === 0 ? K.txt(px(i), y0 + 4.2, i, 3.5, INK) : ''); for (i = 0; i <= r.my; i++) s += D.line(x0, py(i), 85, py(i), i % stepY ? 'rgba(20,128,127,.12)' : 'rgba(20,128,127,.3)', 0.3) + (i && i % stepY === 0 ? K.txt(x0 - 1.4, py(i) + 1.2, i * r.by, r.by > 1 ? 2.900 : 3.5, INK, 'end') : '');
        s += D.line(x0, y0, 85, y0, INK, 0.7) + D.line(x0, y0, x0, 37.5, INK, 0.7) + K.txt(x0 - 2, y0 + 4.2, '0', 3.5, INK) + K.txt(84.5, y0 + 7.8, words[0], 3.7, TEAL, 'end') + K.txt(x0 + 1.4, 40.6, words[1], 3.7, TEAL, 'start');
        r.x.forEach(function (x) { s += D.line(px(x), y0, px(x), 38, '#d0a86c', 0.45, 'stroke-dasharray="1 1"'); });
        // the radar dots, each with its letter
        if (r.job === 'dots') [0, 1].forEach(function (k) { s += D.circ(px(r.q[k][0]), py(r.q[k][1]), 2.9, PLANE[k], 'opacity=".25" class="k-glow"') + D.circ(px(r.q[k][0]), py(r.q[k][1]), 1.7, PLANE[k]) + K.txt(px(r.q[k][0]) - 3.4, py(r.q[k][1]) - 1.4, k ? 'B' : 'A', 4.4, PLANE[k]); });
        // the steps of a plane: across, up, across, up. All of them after a miss, one step in rounds 1 and 2
        (X.help || X.won() ? [0, 1] : d.p >= 0 ? [d.p] : []).forEach(function (k) { if (!(help || X.teach >= 1)) return; q = r.q[k]; var n = help ? Math.floor(r.X / q[0] + 0.001) : 1; for (a = 0; a < n; a++) s += D.path('M' + r2(px(a * q[0])) + ' ' + r2(py(a * q[1])) + 'H' + r2(px((a + 1) * q[0])) + 'V' + r2(py((a + 1) * q[1])), 'none', 'stroke="' + PLANE[k] + '" stroke-width=".7" opacity=".75"') + D.circ(px((a + 1) * q[0]), py((a + 1) * q[1]), 1.1, PLANE[k]); });
        V.set(s); rings(); if (fx.calm || !clock) bump(); if (!go) { L.path.innerHTML = ''; L.plane.innerHTML = d.p >= 0 ? '<g transform="translate(' + r2(px(0)) + ' ' + r2(py(0)) + ') scale(.56)">' + P.at(0, 2, 1, plane(PLANE[d.p], d.p ? 'B' : 'A')) + '</g>' : ''; }
        [0, 1].forEach(function (k) { var on = d.p === k; st.sprites['jet' + k].set({ html: '<svg viewBox="-18.500 -16 37 23" style="width:100%;height:100%;overflow:visible">' + D.rect(-18, -15.6, 36, 22, on ? '#fff3cf' : 'rgba(255,255,255,.28)', 2.4, 'stroke="' + (on ? RED : '#ffffff') + '" stroke-width="' + (on ? 0.8 : 0.4) + '"' + (on ? '' : ' stroke-dasharray="1.6 1.2"')) + P.at(1.5, -0.4, 0.82, plane(PLANE[k], k ? 'B' : 'A')) + (on ? P.at(-3, -7.6, 0.8, bird('pigeon', 0)) + P.at(1, -7.6, 0.8, bird('duck', 1)) + P.at(5, -7.6, 0.8, bird('flamingo', 2)) : '') + D.rect(-17.6, 0.2, 35.2, 5.6, '#ffffff', 1.4) + K.txt(0, 4.2, card(k), Math.min(3.7, 58 / card(k).length), PLANE[k]) + '</svg>', w: 37, h: 23 }); });
        r.x.forEach(function (x, i2) { st.sprites['ring' + i2].moveTo(px(x), Math.min(88, py(d.y[i2]))); }); if (d.p >= 0) st.sprites.flock.hide(); else if (X.started()) st.sprites.flock.show();
      },
      point: function () { if (go || !(X.help || X.demo || (X.teach && !d.moved))) return null; if (d.p !== r.best) return [53, 116]; var i, k = -1; for (i = 0; i < r.x.length; i++) if (d.y[i] !== r.ys[i]) { k = i; break; } return k < 0 ? null : d.on !== k ? [px(r.x[k]) + 3, Math.min(88, py(d.y[k])) + 4] : [95, d.y[k] < r.ys[k] ? 58 : 74]; },
      miss: function () { start(); X.later(5600, function () { home(); d.p = d.p === r.best ? d.p : -1; }); },
      win: function () { start(); X.sk.after(1500, function () { fx.boom(st, 'confetti', px(r.X), 60, { n: 40 }); }); if (X.solo) X.sk.after(1900, function () { fx.finale(X, [RED, TEAL, '#ffd34d']); }); },
      begin: function () { X.draw(); }
    };
  }

  /* ---- seats: rope off a group, send it in */
  function cabins(X) {
    var r = X.r, d = X.d, st = X.stage, B = base(X), V = K.view(X, 0, 26, 100, 78, 3), L = B.box(6, 26, 78, ['jet', 'queue']), C0 = 13.5, CW = 72 / r.k, FLOOR = 72, live = function () { return X.started() && !X.won(); }, go = null, fresh = -1, clock = 0, PIT = 3.5, Q0 = 5, QY = 96.5, MAX = 25;
    var spot = function (c, i) { var cols = Math.max(1, Math.floor((CW - 0.4) / 3.55)), row = Math.floor(i / cols); return [C0 + CW * (c + 0.5) + (i % cols - (cols - 1) / 2) * 3.5, FLOOR - 0.8 - row * 4.7]; };
    var home = function () { go = null; };
    var inCabin = function (c) { return c < r.j ? r.per : d.w[c - r.j] || 0; };
    var jet = function () {
      var g = P.grad(['#ffffff', '#fff6e4', '#e8d8bb']), s = g.def, c, i, help = X.help || X.demo || X.won() || !!go, n, x;
      s += D.path('M9 50L1 33h9.500L21 48z', TEAL) + D.path('M6 ' + (FLOOR - 13) + 'Q5 48 18 47.500H84q11 1 14.500 13.500 -2.500 12.500 -15 13H20q-10 -.5 -14 -15z', g.url, 'stroke="#c9b695" stroke-width=".5"') + D.path('M88 52q6 1.500 8.300 7h-9.300z', '#9fd4e6', 'stroke="' + INK + '" stroke-width=".35"') + D.path('M9 ' + (FLOOR - 0.6) + 'Q14 74 20 74H83.500q8 -.4 11.500 -5H12z', RED);
      for (c = 0; c < r.k; c++) { x = C0 + c * CW; n = inCabin(c); var shut = c < r.j && !help; s += D.rect(x + 0.25, 50.5, CW - 0.5, FLOOR - 50.5, c < r.j ? '#ffe9b8' : '#dff0ee', 0.9, 'stroke="' + (c < r.j ? '#e3b65c' : '#8fbdb9') + '" stroke-width=".35"');
        if (shut) { for (i = 0; i < 4; i++) s += D.path('M' + r2(x + 0.5 + (CW - 1) * i / 4) + ' 50.800v' + (FLOOR - 51.4) + 'q' + r2((CW - 1) / 8) + ' .9 ' + r2((CW - 1) / 4) + ' 0v-' + (FLOOR - 51.4) + 'z', i % 2 ? '#f0a63a' : '#e4472f', 'opacity=".9"'); continue; }
        if (help) for (i = 0; i < r.per; i++) { var a = spot(c, i); s += D.rect(a[0] - 1.6, a[1] - 3, 3.2, 3.3, c < r.j ? '#f2cf86' : '#b9dcd8', 0.9); }
        for (i = 0; i < n; i++) { var b = spot(c, i), over = i >= r.per && go; s += '<g ' + (over && !fx.calm ? 'class="k-bob" style="animation-delay:-' + i * 0.17 % 1 + 's"' : c === fresh && !fx.calm ? 'class="k-pop" style="animation-delay:' + r2(0.25 + i * 0.02) + 's"' : '') + '>' + P.at(b[0], b[1], 0.98, bird(c < r.j ? r.who : FLOCK[(c + i) % 5], i)) + '</g>'; } }
      L.jet.innerHTML = '<g data-j="1">' + s + '</g>'; place();
    };
    var place = function () { var e = L.jet.firstChild; if (!e) return; var t = go ? go.t : 0, over = go && !go.good && sum(d.w) > r.per * r.free, a = 0, y = 0, x = 0; if (go && go.good) { var k = Math.max(0, Math.min(1, (t - 0.5) / 1.6)); a = -9 * Math.sin(k * Math.PI); y = -9 * Math.sin(k * Math.PI) - Math.abs(Math.sin(t * 9)) * 0.3 * (1 - k); } else if (over) { a = -5 * Math.min(1, t / 0.5) + Math.sin(t * 20) * Math.max(0, 1 - t) * 1.2; y = 2 * Math.min(1, t / 0.5); } else if (go) y = -Math.abs(Math.sin(t * 7)) * 1.6 * Math.max(0, 1 - t / 1.6); e.setAttribute('transform', 'translate(' + x + ' ' + r2(y) + ') rotate(' + r2(a) + ' 50 74)'); };
    var queue = function () { var s = D.rect(1, QY - 9.6, 98, 12.4, 'rgba(255,253,246,.9)', 2.4, 'stroke="#e2cfae" stroke-width=".4"') + D.rect(1.8, QY - 8.8, d.g * PIT + 2.2, 10.8, '#ffe08a', 2), i; for (i = 0; i < MAX + 1; i++) s += P.at(Q0 + i * PIT, QY + 0.8, 0.92, bird(FLOCK[(i + d.w.length * 2) % 5], i), i < d.g ? '' : 'opacity=".5"'); var x = Q0 + (d.g - 0.5) * PIT; L.queue.innerHTML = s + D.line(x, QY - 10.6, x, QY + 2.4, INK, 1.1) + D.circ(x, QY - 11, 1.3, RED) + D.path('M' + r2(x) + ' ' + (QY - 8) + 'Q' + r2(x - 2) + ' ' + (QY - 4) + ' ' + r2(x - 4.4) + ' ' + (QY - 7), 'none', 'stroke="' + RED + '" stroke-width=".9"'); };
    B.loop(function (dt) { clock += dt; if (go) { go.t += dt; place(); } });
    // ---- hands
    var rope = function (g) { g = Math.max(1, Math.min(MAX, g)); if (g === d.g) return false; home(); d.g = g; return true; };
    X.key('less', '−', 10.5, 16, false, 'One bird less in the group', function () { sound(rope(d.g - 1) ? 'tick' : 'no'); }, 6, 111); X.key('more', '+', 28.5, 16, false, 'One bird more in the group', function () { sound(rope(d.g + 1) ? 'tick' : 'no'); }, 6, 111);
    X.key('send', 'Send them ▲', 60, 40, true, 'Send this group into the next empty cabin', function () { home(); if (d.w.length >= r.free) { sound('no'); X.say('No empty cabin left. Close the doors, or call one back.'); return; } var c = r.j + d.w.length, i, m = Math.min(6, d.g); d.w.push(d.g); d.moved = true; fresh = c; sound('pop'); for (i = 0; i < m; i++) fx.fly(st, '', [Q0 + i * PIT * d.g / m, QY - 3], spot(c, i), { html: birdSvg(FLOCK[i % 5], i), size: 6, ms: 340 + i * 60, high: 10 }); }, 4.4, 111);
    X.key('undo', '↩', 91.5, 13.5, false, 'Call the last group back', function () { home(); if (!d.w.length) { sound('no'); return; } d.w.pop(); fresh = -1; d.moved = d.w.length > 0; sound('tick'); }, 5, 111);
    var y0 = 0, x9 = 0, up = false; K.touch(st, { x: 1, y: QY - 12.5, w: 98, h: 17.5, z: 11, dir: 'h', on: live, at: function () { return [Math.min(95, Q0 + (d.g - 0.5) * PIT), QY + 3.4]; }, start: function (p) { y0 = p[1]; x9 = p[0]; up = false; }, value: function () { return d.g; }, want: function (px, py) { if (up) return null; if (y0 - py > 7) { if (Math.abs(px - x9) < 16) { up = true; var q = st.sprites.send; if (q) q.el.click(); } return null; } if (y0 - py > 3) return null; x9 = px; return Math.max(1, Math.min(MAX, Math.round((px - Q0) / PIT + 0.5))); }, set: function (g) { if (rope(g)) { sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } } });
    return {
      draw: function () {
        var n = r.b + sum(d.w), a = C0, b = C0 + r.j * CW, s = B.board(27), m = (a + b) / 2; m = Math.max(33, m);
        s += D.path('M' + a + ' 45.500v-2.200H' + r2(b) + 'v2.200', 'none', 'stroke="' + INK + '" stroke-width=".6"') + D.rect(m - 16, 35.6, 32, 6.6, '#ffffff', 1.8, 'stroke="' + RED + '" stroke-width=".5"') + K.txt(m, 40.4, r.pc + '% = ' + r.b + ' birds', 4, RED);
        if (d.w.length) s += D.rect(66, 35.6, 32, 6.6, INK, 1.8) + K.txt(82, 40.4, r.b + ' + ' + sum(d.w) + ' = ' + n, 4, '#ffd34d'); if ((X.teach >= 1 || X.help) && !go) s += K.txt(C0 + (r.j + 0.5) * CW + 0.8, 45.9, r.c + '%', 3.1, INK);
        s += D.rect(0, 81, 100, 1, 'rgba(255,255,255,.35)') + K.txt(97, 84.4, d.g + (d.g === 1 ? ' bird' : ' birds') + ' in the group', 3.9, '#ffffff', 'end'); V.set(s); jet(); queue();
      },
      point: function () { if (go) return null; if (!X.help && !X.demo) return X.teach && !d.moved && d.g === 1 ? [31, 117] : null; if (d.w.some(function (g) { return g !== r.per; })) return [94, 117]; return d.g < r.per ? [31, 117] : d.g > r.per ? [13, 117] : d.w.length < r.free ? [63, 117] : null; },
      miss: function () { var over = sum(d.w) > r.per * r.free; go = { t: 0, good: false }; sound(over ? 'toot' : 'no'); if (over) { fx.shake(st, 1); X.sk.after(420, function () { fx.boom(st, 'petal', 60, 46, { n: 46, colors: ['#8894ad', '#ffd34d', '#ff86a8', '#ffffff'] }); fx.boom(st, 'smoke', 14, 74, { n: 14 }); }); } if (fx.calm) go.t = 2; X.later(6200, home); },
      win: function () { go = { t: 0, good: true }; sound('chop'); X.sk.after(600, function () { fx.boom(st, 'smoke', 12, 72, { n: 22, size: 1.2 }); }); if (fx.calm) go.t = 5; if (X.solo) X.sk.after(1500, function () { fx.finale(X, [RED, TEAL, '#ffd34d']); }); },
      begin: function () { X.draw(); }
    };
  }
})();
