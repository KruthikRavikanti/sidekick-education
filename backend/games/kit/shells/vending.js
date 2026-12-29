/* Sidekick game shell: vending. Snack Machine, for what a function is (grade 8). It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Night bus platform, 2:07 a.m. A snack machine with an LED face takes ONE coin and has ONE hatch, so every slot must give exactly ONE snack.
   The child drops a coin into a slot and watches what comes out. One snack: good. Two snacks at once: they wedge in the hatch, jam. Then the child pulls
   out one plug. Two slots may well give the same snack. A possum eats whatever comes out, and it shows.
     pairs: [[0, 1], [1, 1], [2, 0], [2, 2]]     slot A gives snack 1, B gives snack 1, C is wired to 0 AND 2. Wires with plugs that can be pulled out.
                                                  A machine that already works is left alone: the child feeds EVERY slot to prove it, then switches on.
     table: true     the same pairs as a table of x and y. The coin goes on an x: every column with that x lights up. Pull a column up to take it out.
     graph: true     the same pairs as dots on a grid. The coin goes on an x: a light shines straight up from it. Pull a dot off the grid.
   The known slip is the opposite test: taking away a pair because two inputs share an output, which leaves one input with nothing. Every round needs one
   shared output so that slip is possible. A miss plays out: the machine serves the whole queue, slot by slot, up to the one that jams or gives nothing.
   Teaching fades: in round 1 an arrow shows the slot, and the plugs wait until something has jammed. Round 2 one arrow, then nothing until a miss.
   Round keys: pairs (3 to 8 pairs [x, y] with x and y from 0 to 4, at most two y for one x, and one y shared by two x), table or graph (true), teach, ask,
               why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6), snacks (six emoji). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, SNACKS = ['🍪', '🍎', '🥨', '🧃', '🍌'], LET = 'ABCDE';
  var AMBER = '#ffc83d', LED = '#7dfbe4', HOT = '#ff5a4e', GLASS = '#0d1c2b', CREAM = '#fff1d8', WIRE = ['#ffd166', '#4cc9f0', '#ff7ab5', '#8ce99a', '#c3a6ff'];

  // ------------------------------------------------------------ the platform, at night
  K.look('vending', { sound: 'chip|-3', fx: 'coin', host: '🥨', sleek: { bg: ['#0f2a36', '#1a4552'], acc: AMBER, acc2: '#ff7a6b', light: false, pattern: 'none', crew: { style: 'beanie', gear: 'none', skin: '#c68a5e', hair: '#26202e', top: '#35d0ba' } }, art: function (p) {
    var H = p.T, t = p.top, w = P.grad(['#0b222d', '#174352', '#1d5160']), f = P.grad(['#2a3f4b', '#101d26']), s = w.def + f.def + D.rect(0, 0, 100, H, w.url), i, j;
    for (j = 0; j < 17; j++) for (i = -1; i < 11; i++) s += D.rect(i * 10 + (j % 2) * 5 + 0.3, j * 5.4 + 0.3, 9.4, 4.8, (i * 7 + j * 5) % 11 === 0 ? 'rgba(255,255,255,.07)' : 'rgba(255,255,255,.03)', 0.5);
    s += D.rect(0, t - 8.4, 100, 3, '#ff7a6b', 0, 'opacity=".75"') + D.rect(0, t - 5, 100, 0.8, CREAM, 0, 'opacity=".6"');
    // the clock, a sign and a lamp that has seen better days
    s += D.circ(13, t - 4, 8.4, '#081820') + D.circ(13, t - 4, 7.4, '#f8f3e4') + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(function (k) { var a = k * Math.PI / 6; return D.line(13 + 6 * Math.sin(a), t - 4 - 6 * Math.cos(a), 13 + 6.8 * Math.sin(a), t - 4 - 6.8 * Math.cos(a), '#081820', k % 3 ? 0.35 : 0.7); }).join('') + D.line(13, t - 4, 13 + 3.6 * Math.sin(1.11), t - 4 - 3.6 * Math.cos(1.11), '#081820', 1.1) + D.line(13, t - 4, 13 + 5.6 * Math.sin(0.73), t - 4 - 5.6 * Math.cos(0.73), '#081820', 0.7) + D.circ(13, t - 4, 0.8, HOT);
    s += D.rect(28, t - 12, 36, 10.6, '#081820', 1.4) + D.rect(28.7, t - 11.3, 34.6, 9.2, '#123848', 1) + K.txt(46, t - 5.1, 'NIGHT BUS  N7', 4.3, CREAM) + D.rect(33, t - 16.5, 0.8, 5, '#081820') + D.rect(58.200, t - 16.5, 0.8, 5, '#081820');
    s += P.glow(50, t + 60, 62, '#ffb36b', 0.3);
    s += D.rect(0, t + 104, 100, H, f.url) + D.rect(0, t + 104, 100, 0.8, 'rgba(255,255,255,.25)') + D.rect(0, t + 121.5, 100, 3, AMBER, 0, 'opacity=".5"'); for (i = 0; i < 25; i++) s += D.circ(2 + i * 4, t + 123, 0.6, '#0f2a36', 'opacity=".7"');
    return s + D.poly([[8, t + 106], [92, t + 106], [99, t + 124], [1, t + 124]], '#ff9a6b', 'opacity=".10"');
  } });

  // ------------------------------------------------------------ who waits here
  // the possum. fat 1 is hungry, 2 is a cushion. mood: want, eat, shock, nap
  var possum = function (x, y, s, fat, mood) {
    var rx = 3.6 * fat, ry = 4 * Math.pow(fat, 0.6), hy = -ry * 1.7, a = P.grad(['#b9c0cc', '#8b93a3', '#5e6576'], 'ball'), k = '#1b1a26', t = a.def, e = mood === 'nap' ? D.path('M-2.900 -.4q1 1 2 0M.9 -.4q1 1 2 0', 'none', 'stroke="' + k + '" stroke-width=".55"') : D.circ(-1.9, -0.6, mood === 'shock' ? 1.15 : 0.9, k) + D.circ(1.9, -0.6, mood === 'shock' ? 1.15 : 0.9, k) + D.circ(-1.6, -0.9, 0.3, '#fff') + D.circ(2.2, -0.9, 0.3, '#fff');
    t += D.oval(0, 0.3, rx + 2, 0.9, 'rgba(0,0,0,.35)') + D.path('M' + -rx * 0.7 + ' -1q-6 .8 -6.500 -3.600t-2.600 -2.400', 'none', 'stroke="#f0a3b0" stroke-width="1.100"') + D.oval(0, -ry, rx, ry, a.url) + D.oval(0.2, -ry * 0.86, rx * 0.62, ry * 0.7, '#e9e6ea', 'opacity=".8"') + D.oval(-rx * 0.5, -0.2, 1.5, 0.7, '#f0a3b0') + D.oval(rx * 0.5, -0.2, 1.5, 0.7, '#f0a3b0');
    t += mood === 'eat' || mood === 'nap' ? D.oval(-1.8, -ry * 1.1, 1, 0.8, '#f0a3b0') + D.oval(1.8, -ry * 1.1, 1, 0.8, '#f0a3b0') : D.line(-rx * 0.8, -ry * 1.2, -rx - 1.6, hy + (mood === 'shock' ? -1 : 2), '#8b93a3', 1.2) + D.circ(-rx - 1.6, hy + (mood === 'shock' ? -1 : 2), 0.75, '#f0a3b0') + D.line(rx * 0.8, -ry * 1.2, rx + 1.2, hy + (mood === 'shock' ? -1 : 2.6), '#8b93a3', 1.2) + D.circ(rx + 1.2, hy + (mood === 'shock' ? -1 : 2.6), 0.75, '#f0a3b0');
    t += '<g transform="translate(0 ' + (hy - 0.6) + ')">' + D.circ(-3.3, -3.2, 1.6, '#2c2a38') + D.circ(3.3, -3.2, 1.6, '#2c2a38') + D.circ(-3.3, -3, 0.8, '#f0a3b0') + D.circ(3.3, -3, 0.8, '#f0a3b0') + D.path('M-4 -1.400Q-3.600 -4.400 0 -4.400T4 -1.400Q3.600 1.600 0 4.200Q-3.600 1.600 -4 -1.400z', '#f7f4f1') + D.oval(-1.9, -0.7, 1.5, 1.7, '#8b93a3', 'opacity=".45"') + D.oval(1.9, -0.7, 1.5, 1.7, '#8b93a3', 'opacity=".45"') + e + D.oval(0, 3.5, 1, 0.8, '#f0828f') + (mood === 'shock' ? D.oval(0, 5.2, 0.8, 0.9, k) : mood === 'eat' ? D.path('M-1.200 2q1.200 1 2.400 0', 'none', 'stroke="' + k + '" stroke-width=".4"') : '') + '</g>';
    return P.at(x, y, s, t);
  };
  // the face of the machine: two eyes and a mouth made of light. mood: off, idle, good, jam, none, busy
  var led = function (x, y, mood) {
    var c = mood === 'jam' || mood === 'none' ? '#ff8f7d' : LED, e = { off: 'M-6 .4h4M2 .4h4', idle: 'M-4 -1.800v3.600M4 -1.800v3.600', busy: 'M-5 -1.600h2.400v2.800M3 -1.600h2.400v2.800', good: 'M-6.200 .8l2.200 -2.600 2.200 2.600M1.800 .8l2.200 -2.600 2.200 2.600', jam: 'M-5.600 -1.800l3.200 3.600M-2.400 -1.800l-3.200 3.600M2.400 -1.800l3.200 3.600M5.600 -1.800l-3.200 3.600', none: 'M-6 -1.600l3.600 1.400M6 -1.600l-3.600 1.400' }[mood], m = { off: '', idle: 'M-1.600 3.200h3.200', busy: 'M-1 3.200h2', good: 'M-2.400 2.600q2.400 2.200 4.800 0', jam: 'M-2.600 3.600l1.300 -1 1.300 1 1.300 -1 1.300 1', none: 'M-1.800 3.800q1.800 -1.400 3.600 0' }[mood];
    return '<g transform="translate(' + x + ' ' + y + ')" opacity="' + (mood === 'off' ? 0.35 : 1) + '">' + D.path(e + m, 'none', 'stroke="' + c + '" stroke-width="3" opacity=".22"') + D.path(e + m, 'none', 'stroke="' + c + '" stroke-width="1.200"') + '</g>';
  };
  var run = function (st, ms, step, done) { if (fx.calm) { step(1); if (done) done(); return; } var t0 = null, tick = function (t) { if (!st.el.isConnected) return; if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / ms); step(k); if (k < 1) window.requestAnimationFrame(tick); else if (done) done(); }; window.requestAnimationFrame(tick); };
  var lim = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, num = function (v) { return v + 1; };
  var cable = function (a, b) { var h = Math.max(6, Math.abs(b[1] - a[1]) * 0.62); return [a, [a[0], a[1] + h], [b[0], b[1] - h], b]; }, onCable = function (c, t) { var u = 1 - t, f = function (i) { return u * u * u * c[0][i] + 3 * u * u * t * c[1][i] + 3 * u * t * t * c[2][i] + t * t * t * c[3][i]; }; return [f(0), f(1)]; };

  S.shell.add('vending', function (spec) {
    var count = function (r, d, x) { return r.pairs.filter(function (p, i) { return p[0] === x && !d.off[i]; }).length; };
    var nameX = function (r, x) { return r.mode === 'machine' ? LET.charAt(x) : 'x = ' + num(x); };
    return K.build('vending', spec, {
      picks: ['🍪', '🍎', '🥨', '🧃', '🍌', '🍫'], pickKey: 'snacks', pickLabel: 'Stock this snack', lines: ['Pick a snack to stock.', 'The machine is asleep. Knock 3 times.'], intro: 'Pick a snack to stock. Knock on the machine.',
      hostLabel: 'The one who keeps the machine running', emoji: '🥨', done: 'Every machine works. The possum needs a nap.', last: 'Last machine. No help this time.', askSize: 4, cheerAt: [50, 31],
      read: function (o, name) {
        var int = function (v) { return typeof v === 'number' && v % 1 === 0 && v >= 0 && v <= 4; }, p = o.pairs, seen = {}, per = {}, xs = [], extra = [], slipW = -1, ok = Array.isArray(p) && p.length >= 3 && p.length <= 8;
        if (ok) p.forEach(function (q, i) {
          if (!Array.isArray(q) || q.length !== 2 || !int(q[0]) || !int(q[1]) || seen[q.join()]) { ok = false; return; }
          seen[q.join()] = 1; per[q[0]] = (per[q[0]] || 0) + 1; if (per[q[0]] === 2) extra.push(i); if (per[q[0]] > 2) ok = false; if (xs.indexOf(q[0]) < 0) xs.push(q[0]);
        });
        if (ok) p.forEach(function (q, i) { if (slipW < 0 && per[q[0]] === 1 && p.some(function (t) { return t[1] === q[1] && t[0] !== q[0]; })) slipW = i; });
        if (!ok || slipW < 0) fail('vending', name + ' needs `pairs`: 3 to 8 different [x, y] from 0 to 4, at most two y for one x, and one y that two x share');
        xs.sort(function (a, b) { return a - b; });
        return { pairs: p, xs: xs, extra: extra, slipW: slipW, fn: !extra.length, mode: o.graph ? 'graph' : o.table ? 'table' : 'machine', kind: (o.graph ? 'graph' : o.table ? 'table' : 'machine') + (extra.length ? '' : ' that works') };
      },
      data: function (G) { return { off: G.r.pairs.map(function () { return false; }), tried: {} }; },
      say: function (G) { return { machine: 'Drop the coin into a slot. Watch what comes out. If it jams, pull out one plug.', table: 'Drop the coin on an x. Watch what comes out. If it jams, pull one column up and out.', graph: 'Drop the coin on an x. A light shines straight up. If it jams, pull one dot off the grid.' }[G.r.mode]; },
      ask: function (G) { return { machine: ['One coin, one snack. Which slot jams? Fix it.', 'The bus comes in 5 minutes. Make every slot give exactly ONE snack.', 'Somebody says this one is broken. Is it? Test every slot.', 'This one is a mess. Make every slot give exactly ONE snack.', 'Make every slot give exactly ONE snack.'], table: ['Same machine, as a table. Every x may give only ONE y.', 'Every x may give only ONE y. Fix this table.', 'Is this table a function? Test every x, and fix it if not.', 'Every x may give only ONE y. Fix this table.', 'Make it a function: every x gives exactly ONE y.'], graph: ['Same machine, as dots. Every x may give only ONE y.', 'Now the machine is a graph. Every x may give only ONE y.', 'Is this graph a function? Test every x, and fix it if not.', 'Every x may give only ONE y. Fix this graph.', 'Make it a function: every x gives exactly ONE y.'] }[G.r.mode][G.index % 5]; }, action: 'Switch on!',
      win: function (G) { return 'Every ' + (G.r.mode === 'machine' ? 'slot gives exactly one snack' : 'x gives exactly one y') + '. That is a function.'; },
      why: function (G) { return G.r.mode === 'machine' ? 'Two slots may give the same snack. One slot with two snacks is what jams.' : 'Two x may share a y. One x with two y is what jams.'; },
      how: function (G) {
        var r = G.r, m = r.mode === 'machine', g = r.mode === 'graph', one = m ? 'slot' : 'x';
        return r.fn ? ['Drop the coin ' + (m ? 'into a slot' : 'on an x') + '. One snack? Good.', { at: r.xs.length, say: 'Every ' + one + ' works. Switch it on!' }] : ['Drop the coin ' + (m ? 'into a slot.' : 'on an x.'), { at: 1, say: 'Two at once? Jam! Pull one ' + (m ? 'plug.' : g ? 'dot off.' : 'column out.') }, { at: 2 * r.extra.length, say: 'Now it gives one. Switch it on!' }];
      },
      lesson: function (G) {
        var r = G.r, m = r.mode === 'machine', g = r.mode === 'graph', nm = function (x) { return nameX(r, x); }, left = r.pairs.filter(function (p, i) { return r.extra.indexOf(i) < 0; }), two = null, x, ys;
        left.forEach(function (p, i) { left.forEach(function (q, j) { if (!two && j > i && p[1] === q[1]) two = [p[0], q[0]]; }); });
        var end = g ? 'Dots side by side are fine. Two x may share a y.' : two ? nm(two[0]) + ' and ' + nm(two[1]) + (m ? ' give the same snack. That is fine!' : ' share a y. That is fine!') : 'Now every ' + (m ? 'slot' : 'x') + ' gives exactly ONE. That is a function.';
        if (r.fn) return ['Maybe nothing is broken. Test them one at a time.', { at: 1, say: nm(r.xs[0]) + (g ? ' has one dot above it. Good. Next.' : ' gives one. Good. Next.') }, { at: r.xs.length, say: g ? 'The same y again and again? Fine! Each x has ONE dot.' : end + ' Take nothing out.' }];
        x = r.pairs[r.extra[0]][0]; ys = r.pairs.filter(function (p) { return p[0] === x; }).map(function (p) { return p[1] + 1; });
        return [m ? 'Slot ' + nm(x) + ' has TWO wires. One coin, two snacks: jam.' : g ? 'Go straight up from ' + nm(x) + '. Two dots: two answers!' : nm(x) + ' gives y = ' + ys[0] + ' and y = ' + ys[1] + '. Two answers!', { at: 1, say: 'Take one away. Now ' + nm(x) + ' gives exactly one.' }, { at: 2 * r.extra.length, say: end }];
      },
      // feed the slot that jams, then pull: so the hand shows the jam before it mends it
      steps: function (G, slip) {
        var r = G.r, out = [], L = plan(r), pull = function (i) { return { drag: 'w' + (i + 1), toXY: L.away(i) }; }; if (r.fn) out = r.xs.map(function (x, k) { return { drag: 'coin', to: 'in' + (k + 1) }; }); else r.extra.forEach(function (i) { out.push({ drag: 'coin', to: 'in' + (r.xs.indexOf(r.pairs[i][0]) + 1) }, pull(i)); });
        return slip ? out.concat([pull(r.slipW)]) : out;
      },
      check: function (r, d) { return r.xs.every(function (x) { return count(r, d, x) === 1 && (!r.fn || d.tried[x]); }); },
      trap: function (r, d) { return r.xs.some(function (x) { return count(r, d, x) === 0; }); },
      ready: function (r, d) { return !!d.moved; },
      scene: function (X) { return scene(X, count, nameX); }
    });
  });

  // ------------------------------------------------------------ where everything is. All three machines: inputs above, what they give below
  function plan(r) {
    var L = { mode: r.mode }, n = r.pairs.length, m = r.xs.length, i;
    if (r.mode === 'machine') {
      var gapX = Math.min(23, 86 / m), ys = [], q = [], x = 0, w = Math.min(14, 84 / n); L.slot = r.xs.map(function (v, k) { return [50 + (k - (m - 1) / 2) * gapX, 44.5]; });
      r.pairs.forEach(function (p) { if (ys.indexOf(p[1]) < 0) ys.push(p[1]); }); ys.sort(function (a, b) { return a - b; });
      L.shelf = []; ys.forEach(function (y) { var mine = []; r.pairs.forEach(function (p, j) { if (p[1] === y) mine.push(j); }); mine.sort(function (a, b) { return r.pairs[a][0] - r.pairs[b][0]; }); L.shelf.push({ y: y, x: x, w: mine.length * w }); mine.forEach(function (j) { q[j] = x + w / 2; x += w; }); });
      var tot = x; L.shelf.forEach(function (s) { s.x += 50 - tot / 2; }); L.at = q.map(function (v) { return [v + 50 - tot / 2, 72]; });
      var twin = function (j) { var a = r.pairs.map(function (p, k) { return p[0] === r.pairs[j][0] ? k : -1; }).filter(function (k) { return k >= 0; }); return a.length < 2 ? 0 : a[0] === j ? -5.4 : 5.4; };
      L.away = function (j) { return [L.slot[r.xs.indexOf(r.pairs[j][0])][0] + twin(j), 61]; }; L.w = 10; L.h = 11;
    } else if (r.mode === 'table') {
      // the columns are mixed, so a child has to look for the x that comes twice
      var o = null, t = 0, all = r.pairs.map(function (p, j) { return j; }), ok = function (l) { return l.every(function (j, k) { return !k || r.pairs[j][0] !== r.pairs[l[k - 1]][0]; }); }; do { o = K.mix(all, 'table' + t + JSON.stringify(r.pairs)); t += 1; } while (!ok(o) && t < 60);
      w = Math.max(9.8, Math.min(14, 72 / n)); L.at = []; o.forEach(function (j, k) { L.at[j] = [56.5 + (k - (n - 1) / 2) * w, 75.5]; }); L.away = function (j) { return [L.at[j][0], 52.5]; }; L.w = w - 0.6; L.h = 30; L.slot = r.xs.map(function (v) { var j = r.pairs.map(function (p) { return p[0]; }).indexOf(v); return [L.at[j][0], 71]; });
    } else {
      L.px = function (v) { return 21 + v * 14; }; L.py = function (v) { return 85.5 - v * 10; }; L.at = r.pairs.map(function (p) { return [L.px(p[0]), L.py(p[1])]; }); L.away = function (j) { return [91, 82 - (j % 4) * 10.5]; }; L.w = 10; L.h = 10; L.slot = r.xs.map(function (v) { return [L.px(v), 93]; });
    }
    return L;
  }

  var scene = function (X, count, nameX) {
    var r = X.r, st = X.stage, d = X.d, M = X.memo, L = plan(r), mach = r.mode === 'machine', graph = r.mode === 'graph', table = r.mode === 'table', N = r.pairs.length, HATCH = [50, 102.4];
    var act = null, lies = null, mood = 'idle', word = null, jam = -1, fat = M.fat || 1, belly = 'want', taps = 0, woken = X.teach < 2, done = false, hidden = false, show = null, plugs = [], last = null, settle = 0;
    var stock = function () { var p = X.pick(); return p ? [p].concat(SNACKS.filter(function (e) { return e !== p; })) : SNACKS; }, nm = function (x) { return nameX(r, x); }, live = function (x) { var l = []; r.pairs.forEach(function (p, i) { if (p[0] === x && !d.off[i]) l.push(i); }); return l; };
    var VB = K.view(X, 0, 24, 100, 102, 2, true), VW = K.view(X, 0, 24, 100, 102, 8), VT = K.view(X, 0, 24, 100, 102, 12);
    X.play({ html: '<div style="width:100%;height:100%"></div>', w: 84, h: 66, x: 50, y: 64, label: 'The sleeping machine', hand: [62, 74], onTap: function (n) { taps = n; mood = ['off', 'busy', 'good'][n - 1]; fx.shake(st, 0.7 + n * 0.3); fx.note(st, 34 + n * 12, 56, ['Knock.', 'Knock!', 'Hello.'][n - 1], AMBER); sound(n === 3 ? 'ding' : 'chop'); } });

    // ---- hands. One coin to test with, and plugs, columns or dots that can be pulled out and put back
    var out = st.zone({ id: 'out', x: -4, y: 36, w: 108, h: 88, z: 2, look: 'ghost', layout: 'free', showLabel: false, label: 'Anywhere outside', accepts: 'pair', onDrop: function (sp) { free(sp); pull(sp.value); } });
    r.xs.forEach(function (x, k) { var s = L.slot[k], w = mach ? 14 : table ? L.w : 13, h = mach ? 13 : table ? 30 : 15; inlet('in' + (k + 1), x, s[0], table ? 75.5 : graph ? 91 : s[1], w, h); });
    if (table) r.extra.forEach(function (i) { inlet('also' + (i + 1), r.pairs[i][0], L.at[i][0], 75.5, L.w, 30); });
    function inlet(id, x, cx, cy, w, h) { st.zone({ id: id, x: cx - w / 2, y: cy - h / 2, w: w, h: h, z: 3, look: 'ghost', layout: 'free', showLabel: false, label: nm(x), accepts: function (sp) { return sp.kind === 'coin' && X.started() && !X.won(); }, onDrop: function (sp) { free(sp); feed(x); }, onReject: function (sp) { if (sp.kind === 'pair') pull(sp.value); } }); }
    function free(sp) { if (sp.zoneRef) sp.zoneRef._remove(sp); }
    var held = function (sp) { return sp.el.classList.contains('sk-held'); };
    var coin = X.g(st.sprite({ id: 'coin', html: '<svg viewBox="-6 -6 12 12">' + P.coin(0, 0, 5.4, mach ? null : 'x', AMBER) + (mach ? D.poly([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (q) { var a = q * Math.PI / 5 - Math.PI / 2, z = q % 2 ? 1.2 : 2.7; return [z * Math.cos(a), z * Math.sin(a)]; }), '#a86f1c') : '') + '</svg>', w: 12.5, h: 12.5, x: 13, y: 114.6, z: 14, drag: true, kind: 'coin', label: 'The coin' }));
    r.pairs.forEach(function (p, i) {
      var sp = X.g(st.sprite({ id: 'w' + (i + 1), html: '', w: L.w, h: L.h, x: L.at[i][0], y: L.at[i][1], z: 10, drag: true, kind: 'pair', value: i, label: (mach ? 'The plug from ' + nm(p[0]) + ' to snack ' + num(p[1]) : nm(p[0]) + ', y = ' + num(p[1])) + ': pull it out or put it back' })); plugs.push(sp);
      sp.el.addEventListener('pointerdown', function () { last = null; if (sp.locked && X.started() && !X.won()) { X.say('Test first. Drop the coin ' + (mach ? 'into a slot.' : 'on an x.')); coin.shake(); } });
      sp.el.addEventListener('pointermove', function () { if (!held(sp)) return; last = [sp.x, sp.y]; if (!hidden) { hidden = true; hush(); } VW.set(flow()); }); ['pointerup', 'pointercancel'].forEach(function (t) { sp.el.addEventListener(t, function () { hidden = false; settle = Date.now() + 500; soon(); }); });
    });
    coin.el.addEventListener('pointermove', function () { if (held(coin) && !hidden) { hidden = true; hush(); VW.set(flow()); } }); ['pointerup', 'pointercancel'].forEach(function (t) { coin.el.addEventListener(t, function () { hidden = false; setTimeout(function () { if (st.el.isConnected && !X.won()) VW.set(flow()); }, 0); }); });
    // the wires follow the plugs until everything lies still
    var soon = function () { if (fx.calm) { VW.set(flow()); return; } var go = function () { if (!st.el.isConnected) return; if (!act) VW.set(flow()); if (Date.now() < settle) window.requestAnimationFrame(go); }; window.requestAnimationFrame(go); };
    var hush = function () { if (show) { show = null; X.wave += 1; act = null; lies = null; jam = -1; word = null; mood = 'idle'; belly = 'want'; X.say(X.askFor()); VB.set(back()); } };

    // a pair is pulled out, or dropped near its own place and back in
    var pull = function (i) {
      if (X.won() || !X.started()) return; var a = L.at[i], b = last, home = b ? Math.hypot((b[0] - a[0]) * (table ? 0.6 : 1), b[1] - a[1]) < (table ? 9 : graph ? 5.5 : 7) : d.off[i], was = d.off[i], x = r.pairs[i][0]; last = null; hush(); X.wave += 1; X.say(X.askFor()); d.off[i] = !home; d.moved = true; if (d.off[i] === was) { X.draw(); return; }
      settle = Date.now() + 500; soon(); sound(home ? 'pop' : 'chop'); if (!home) { fx.boom(st, 'spark', a[0], mach ? 77 : a[1], { n: 12, colors: [WIRE[r.xs.indexOf(x)], '#ffffff'] }); }
      // the jam comes loose
      if (act && act.x === x) { act = null; jam = x; }
      if (jam !== x && word && word.x === x) { word = null; mood = 'idle'; belly = 'want'; lies = null; }
      if (jam === x) { var c = live(x); jam = -1; if (c.length === 1) { lies = { x: x, l: c }; tell(x); X.say(nm(x) + ' gives one now. The hatch is free.'); eat(500); } else { lies = null; word = null; mood = 'idle'; } }
      X.draw();
    };
    var tell = function (x) { var c = live(x); word = { x: x, l: c.slice() }; mood = c.length === 1 ? 'good' : c.length ? 'jam' : 'none'; };
    // the possum eats what lies in the hatch
    var eat = function (ms) {
      var it = lies, bite = function () { fat = Math.min(2.2, fat + 0.055); if (!X.demo) M.fat = fat; belly = 'want'; }; if (fx.calm) { lies = null; bite(); return; }
      X.sk.after(ms, function () { if (lies !== it || !it || jam >= 0) return; lies = null; belly = 'eat'; VW.set(flow()); var y = r.pairs[it.l[0]][1]; fx.fly(st, mach ? stock()[y] : '', [HATCH[0], HATCH[1]], [86, 110], { size: 9, ms: 380, high: 9, html: mach ? null : ball(y), then: function () { bite(); sound('tick'); fx.note(st, 84, 97, 'chomp', '#ffffff'); if (!act) VW.set(flow()); } }); });
    };
    // one coin goes in. ms: how long it takes; then: what happens when all is said
    var feed = function (x, ms, then) {
      var c = live(x), mine; if (!then) { X.wave += 1; hush(); X.say(X.askFor()); d.moved = true; d.tried[x] = true; if (c.length > 1 || r.xs.every(function (q) { return d.tried[q]; })) woken = true; }
      lies = null; jam = -1; word = null; mood = 'busy'; act = mine = { x: x, l: c, k: 0 }; sound('ding'); VB.set(back()); if (!then && !fx.calm) { coin.hide(); X.sk.after(520, function () { if (X.started() && !X.won()) { coin.moveTo(13, 114.6, { jump: true }); coin.show(); coin.pop(); } }); } if (fx.calm) coin.moveTo(13, 114.6, { jump: true });
      run(st, ms || 950, function (k) { if (act !== mine) return; act.k = k; if (!fx.calm) VW.set(flow()); }, function () {
        if (act !== mine) return; act = null; tell(x); if (c.length) lies = { x: x, l: c }; if (c.length > 1) { jam = x; woken = true; sound('no'); belly = 'shock'; fx.boom(st, 'smoke', HATCH[0] - 13, HATCH[1] - 6, { n: 5, size: 0.7 }); fx.boom(st, 'smoke', HATCH[0] + 13, HATCH[1] - 6, { n: 5, size: 0.7 }); fx.shake(st, 0.8); } else if (c.length) { sound('pop'); eat(then ? 0 : 420); } else { sound('no'); belly = 'shock'; }
        if (r.xs.every(function (q) { return d.tried[q]; })) woken = true;
        if (!then) X.say(c.length === 1 ? nm(x) + ' gives one. Good.' : c.length ? 'Jam! ' + nm(x) + ' gives two at once. ' + (X.solo ? '' : mach ? 'Pull out one plug.' : graph ? 'Pull one dot off.' : 'Pull one column out.') : nm(x) + ' gives nothing. Somebody paid for that.');
        X.draw(); if (then) then(c.length);
      }); if (!then) X.draw();
    };

    // ---- pictures
    var ball = function (y, s) { return '<svg viewBox="-5 -5 10 10" style="width:100%;height:100%">' + orb(0, 0, y, s || 1) + '</svg>'; }, orb = function (x, y, v, s, a) { var g = P.grad(['#ffd9a0', '#ff9f43', '#c65f16'], 'ball'); return '<g transform="translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') rotate(' + (a || 0) + ') scale(' + (s || 1) + ')">' + g.def + D.circ(0, 0, 4.4, g.url, 'stroke="#7a3608" stroke-width=".5"') + K.txt(0, 2, num(v), 5.4, '#3a1604') + '</g>'; };
    var thing = function (y, x0, y0, s, a) { return mach ? '<g transform="translate(' + x0.toFixed(2) + ' ' + y0.toFixed(2) + ') rotate(' + (a || 0) + ')">' + D.pic(stock()[y], 0, 0, 9 * (s || 1)) + '</g>' : orb(x0, y0, y, s, a); };
    var spots = function (i) { return plugs[i] && held(plugs[i]) ? [plugs[i].x, plugs[i].y] : null; };
    var where = function (i) { if (fx.calm) return d.off[i] ? L.away(i) : L.at[i]; var a = st.el.getBoundingClientRect(), b = plugs[i].el.getBoundingClientRect(), u = a.width / 100 || 1; return spots(i) || (Date.now() < settle ? [(b.left + b.width / 2 - a.left) / u, (b.top + b.height / 2 - a.top) / u] : d.off[i] ? L.away(i) : L.at[i]); };
    var help = function () { return !X.won() && !X.solo && (X.teach >= 2 || (X.teach >= 1 && !d.moved) || X.help) || X.solo && X.help && !X.won(); };
    // what a tutor would point at now: a slot to feed or a pair to pull
    var next = function () { var j = r.extra.filter(function (i) { return count(r, d, r.pairs[i][0]) > 1; })[0]; if (j != null) { var x = r.pairs[j][0]; return jam === x || d.tried[x] ? { pull: j } : { feed: x }; } var z = r.xs.filter(function (q) { return count(r, d, q) === 0; })[0]; if (z != null) return { back: r.pairs.map(function (p, i) { return p[0] === z && d.off[i] ? i : -1; }).filter(function (i) { return i >= 0; })[0] }; if (r.fn) { z = r.xs.filter(function (q) { return !d.tried[q]; })[0]; if (z != null) return { feed: z }; } return null; };
    var plugArt = function (i) {
      var p = r.pairs[i], c = WIRE[r.xs.indexOf(p[0])], sleepy = !woken && !X.won(), hotNow = (jam === p[0] || word && word.x === p[0] && word.l.length > 1) && !d.off[i], o = sleepy ? 0.75 : 1;
      if (mach) return '<svg viewBox="-5 -5.500 10 11">' + (hotNow ? D.circ(0, 0, 5.4, HOT, 'opacity=".45" class="k-glow"') : '') + '<g opacity="' + o + '"><path d="M-1.700 3.200v2.600M1.700 3.200v2.600" stroke="#dfe7ee" stroke-width="1.100" stroke-linecap="round"/><rect x="-3.400" y="-2.600" width="6.800" height="6.200" rx="1.800" fill="' + c + '" stroke="' + P.dark(c, 0.45) + '" stroke-width=".6"/><rect x="-2.400" y="-1.700" width="4.800" height="1.300" rx=".6" fill="#ffffff" opacity=".45"/><rect x="-1.200" y="-5" width="2.400" height="3" rx=".9" fill="' + P.dark(c, 0.3) + '"/></g></svg>';
      if (graph) return '<svg viewBox="-5 -5 10 10">' + (hotNow ? D.circ(0, 0, 4.8, HOT, 'opacity=".55" class="k-glow"') : '') + D.circ(0, 0.5, 3.2, 'rgba(0,0,0,.4)') + D.circ(0, 0, 3.1, d.off[i] ? '#6f8794' : hotNow ? '#ffd0c4' : AMBER, 'stroke="' + (hotNow ? HOT : '#7a4a05') + '" stroke-width=".7"') + D.circ(-1, -1, 0.8, '#ffffff', 'opacity=".7"') + '</svg>';
      var w = L.w, h = L.h, hot = hotNow || act && act.x === p[0]; return '<svg viewBox="' + -w / 2 + ' ' + -h / 2 + ' ' + w + ' ' + h + '"><g opacity="' + (d.off[i] ? 0.72 : 1) + '">' + D.rect(-w / 2 + 0.3, -h / 2 + 0.6, w - 0.6, h - 0.6, 'rgba(0,0,0,.4)', 1.6) + D.rect(-w / 2 + 0.3, -h / 2, w - 0.6, h - 0.8, hot ? '#ffe2b0' : CREAM, 1.6, 'stroke="' + (hotNow ? HOT : '#b98f55') + '" stroke-width="' + (hotNow ? 0.9 : 0.4) + '"') + D.rect(-w / 2 + 0.7, -h / 2 + 0.5, w - 1.4, h / 2 - 1.2, hot ? AMBER : '#cfe8ee', 1.2) + K.txt(0, -h / 2 + 10.3, num(p[0]), 8.4, '#0f2a36') + D.line(-w / 2 + 1.4, -0.4, w / 2 - 1.4, -0.4, '#b98f55', 0.4, 'stroke-dasharray=".8 1"') + K.txt(0, h / 2 - 4.5, num(p[1]), 8.4, '#a8480a') + '</g></svg>';
    };
    // the machine itself: what does not move
    var back = function () {
      var on = X.started(), dark = X.step() < 1 || (X.step() === 1 && taps < 2), b = P.grad(['#ff8068', HOT, '#c2352f']), g = P.grad([P.light(GLASS, 0.1), GLASS]), s = b.def + g.def, i, m = X.step() === 0 ? 'off' : mood;
      s += D.rect(2.6, 26.4, 96, 81, 'rgba(0,0,0,.35)', 5) + D.rect(2, 24.6, 96, 81.6, b.url, 5, 'stroke="#7a1a1c" stroke-width=".6"') + D.rect(3.4, 25.6, 92.8, 1.3, '#ffffff', 0.6, 'opacity=".35"') + [7, 87].map(function (x) { return D.rect(x, 105.6, 6, 2.6, '#3a1216', 0.8); }).join('');
      // the strip of light at the top is its face. Next to it: what went in, and what came out
      s += D.rect(5.4, 27.4, 89.2, 9.4, '#071219', 2, 'stroke="#7a1a1c" stroke-width=".5"') + led(17, 31.6, m); if (on) { var w = word, c = w && (w.l.length === 1 ? LED : '#ff9c8c'); s += w ? K.txt(47, 33.7, mach ? nm(w.x) : 'x = ' + num(w.x), 5, c) + D.arrow(56, 32, 62, 32, c, 0.8) + (w.l.length ? w.l.map(function (j, k) { return mach ? D.pic(stock()[r.pairs[j][1]], 68 + k * 11, 32, 8) : K.txt(68 + k * 13, 33.9, num(r.pairs[j][1]), 5.6, c); }).join('') + (w.l.length > 1 ? K.txt(74.3, 33.6, mach ? '' : 'and', 3, c) : '') : K.txt(74, 33.7, 'nothing', 4.6, c)) : X.won() && done ? K.txt(60, 33.9, 'IT IS A FUNCTION', 5.4, LED) : K.txt(60, 33.7, mach ? 'one coin, one snack' : 'one x, one y', 4.8, LED); }
      s += D.rect(5.4, 38, 89.2, 58, g.url, 2.4, 'stroke="#7a1a1c" stroke-width=".6"');
      if (!on) { for (i = 0; i < 12; i++) s += '<g opacity="' + (dark ? 0.25 : 1) + '">' + D.pic(stock()[i % 5], 17 + (i % 4) * 22, 49 + Math.floor(i / 4) * 17, 11) + D.rect(8, 56 + Math.floor(i / 4) * 17, 84, 1.2, '#3b5566', 0.6) + '</g>'; }
      else if (mach) {
        L.slot.forEach(function (q, k) { var x = r.xs[k], c = d.tried[x] ? count(r, d, x) : -1, lamp = c < 0 ? '#2d4454' : c === 1 ? '#6ff0a0' : HOT, lit = act && act.x === x || word && word.x === x; s += D.rect(q[0] - 7, 39.4, 14, 10.6, lit ? '#345a6e' : '#213a4a', 2.2, 'stroke="' + (lit ? AMBER : '#4d6b7c') + '" stroke-width="' + (lit ? 0.9 : 0.5) + '"') + K.txt(q[0] - 3, 47, LET.charAt(x), 6.6, WIRE[k]) + D.rect(q[0] + 2, 41.4, 1.7, 6.6, '#050c12', 0.8, 'stroke="#8ba3b1" stroke-width=".4"') + D.circ(q[0] + 5.3, 41.4, 0.95, lamp) + (c > 0 ? D.circ(q[0] + 5.3, 41.4, 2, lamp, 'opacity=".3"') : ''); });
        L.shelf.forEach(function (q) { var cx = q.x + q.w / 2, hot = word && word.l.some(function (j) { return r.pairs[j][1] === q.y; }); s += D.rect(q.x + 0.5, 76.4, q.w - 1, 17.6, hot ? '#3b5a66' : '#1c3342', 1.6, 'stroke="#4d6b7c" stroke-width=".4"') + D.pic(stock()[q.y], cx, 86.6, 11.4); }); L.at.forEach(function (a) { s += D.rect(a[0] - 3.6, 75.2, 7.2, 3, '#8ba3b1', 0.9) + D.rect(a[0] - 2.3, 75.9, 1.2, 1.7, '#0a141c', 0.4) + D.rect(a[0] + 1.1, 75.9, 1.2, 1.7, '#0a141c', 0.4); });
      } else if (table) {
        var x0 = Math.min.apply(null, L.at.map(function (a) { return a[0]; })) - L.w / 2, x1 = Math.max.apply(null, L.at.map(function (a) { return a[0]; })) + L.w / 2; s += D.rect(x0 - 12.6, 59, x1 - x0 + 14, 33, '#1c3342', 2, 'stroke="#4d6b7c" stroke-width=".5"') + K.txt(x0 - 6.2, 70.6, 'x', 8.4, '#a9dbe6') + K.txt(x0 - 6.2, 86, 'y', 8.4, '#ffb36b') + (d.off.some(function (q) { return q; }) ? '' : D.text(50, 46.500, 'x goes in, y comes out', 4.4, '#7fa0ae', 'middle', GLASS) + D.arrow(50, 49, 50, 55, '#4d6b7c', 0.9)) + L.at.map(function (a) { return D.rect(a[0] - L.w / 2 + 0.6, 61.5, L.w - 1.2, 28, '#0a1721', 1.4, 'stroke="#35505f" stroke-width=".4" stroke-dasharray="1.200 1"'); }).join('');
        r.xs.forEach(function (x) { if (!d.tried[x]) return; var c = count(r, d, x); r.pairs.forEach(function (p, j) { if (p[0] === x && !d.off[j]) s += D.circ(L.at[j][0], 93.9, 1.2, c === 1 ? '#6ff0a0' : HOT); }); });
      } else {
        for (i = 0; i < 5; i++) s += D.line(L.px(i), L.py(0) + 3, L.px(i), L.py(4) - 3.6, '#35505f', 0.4) + D.line(L.px(0) - 4, L.py(i), L.px(4) + 4, L.py(i), '#35505f', 0.4) + K.txt(L.px(0) - 7.6, L.py(i) + 1.3, num(i), 3.8, '#ffb36b');
        s += D.line(L.px(0) - 4, L.py(0) + 3, L.px(4) + 5, L.py(0) + 3, '#a9c3cf', 0.6) + D.line(L.px(0) - 4, L.py(0) + 3, L.px(0) - 4, L.py(4) - 4, '#a9c3cf', 0.6) + K.txt(L.px(0) - 11.6, L.py(4) + 1.4, 'y', 5, '#ffb36b') + K.txt(L.px(0) - 11.6, 94.3, 'x', 5, '#a9dbe6');
        r.xs.forEach(function (x, k) { var c = d.tried[x] ? count(r, d, x) : -1, lit = act && act.x === x || word && word.x === x; s += D.rect(L.px(x) - 5, 89.6, 10, 6, lit ? '#345a6e' : '#213a4a', 1.8, 'stroke="' + (lit ? AMBER : c < 0 ? '#4d6b7c' : c === 1 ? '#6ff0a0' : HOT) + '" stroke-width=".7"') + K.txt(L.px(x), 94.2, num(x), 4.6, '#d9f3f8'); });
        s += D.rect(84.6, 40, 9, 53.6, 'rgba(180,220,235,.10)', 2.4, 'stroke="#4d6b7c" stroke-width=".5"') + K.txt(89.1, 46.400, 'out', 3.4, '#8ba3b1');
      }
      // the one hatch: only one thing fits through
      s += D.rect(35, 97, 30, 10.4, '#7a1a1c', 2) + D.rect(36.4, 98, 27.2, 8.6, '#0a0f16', 1.6);
      return s;
    };
    // what moves: wires, light, snacks, the possum
    var flow = function () {
      var s = '', k = act ? act.k : 0, x, w = {};
      if (!X.started()) return '';
      if (mach) {
        r.pairs.forEach(function (p, j) { var q = where(j), c = cable([L.slot[r.xs.indexOf(p[0])][0], 50], [q[0], q[1] - 4.6]), col = WIRE[r.xs.indexOf(p[0])], pth = 'M' + c[0].join(' ') + 'C' + c[1].join(' ') + ' ' + c[2].join(' ') + ' ' + c[3].join(' '); w[j] = c; s += D.path(pth, 'none', 'stroke="#050c12" stroke-width="3" opacity=".55"') + D.path(pth, 'none', 'stroke="' + (d.off[j] ? P.mix(col, '#3a5160', 0.35) : col) + '" stroke-width="1.700"'); });
        if (act) act.l.forEach(function (j) { if (k < 0.5) { var q = onCable(w[j], k / 0.5); s += P.glow(q[0], q[1], 5, '#ffffff', 0.9) + D.circ(q[0], q[1], 1.5, '#ffffff'); } });
      } else if (graph) {
        x = act ? act.x : word ? word.x : -1; if (x >= 0) { var top = L.py(4) - 5, y1 = 88 - (88 - top) * (act ? Math.min(1, k / 0.45) : 1); s += D.rect(L.px(x) - 4.4, y1, 8.8, 88.6 - y1, (act ? '#ffffff' : word.l.length > 1 ? HOT : LED), 1.4, 'opacity=".26"') + D.rect(L.px(x) - 0.5, y1, 1, 88.6 - y1, '#ffffff', 0.5, 'opacity=".7"'); (act ? act.l : word.l).forEach(function (j) { var q = L.at[j]; if (d.off[j] || q[1] < y1) return; s += D.line(L.px(0) - 5, q[1], q[0] - 4, q[1], '#ffb36b', 0.8, 'stroke-dasharray="1.400 1.200"') + D.circ(L.px(0) - 7.6, q[1], 3.2, 'none', 'stroke="#ffb36b" stroke-width=".7"'); }); }
      } else if (act && k < 0.45) act.l.forEach(function (j) { var q = L.at[j]; s += P.glow(q[0], 66 + 18 * k / 0.45, 8, '#ffffff', 0.8); });
      // out it falls
      if (act && k >= 0.5) act.l.forEach(function (j, n) { var q = L.at[j], e = (k - 0.5) / 0.5, two = act.l.length > 1, y0 = mach ? 86 : table ? 85 : q[1], x2 = HATCH[0] + (two ? (n ? 6 : -6) : 0), y2 = two ? 97.6 : HATCH[1]; s += thing(r.pairs[j][1], q[0] + (x2 - q[0]) * e, y0 + (y2 - y0) * e * e - Math.sin(e * Math.PI) * 4, 1, (n ? 1 : -1) * 260 * e); });
      if (lies && !act) { var two = lies.l.length > 1; lies.l.forEach(function (j, n) { s += thing(r.pairs[j][1], HATCH[0] + (two ? (n ? 6 : -6) : 0), two ? 98.4 : HATCH[1], two ? 1.25 : 1, two ? (n ? 24 : -20) : 0); }); if (two && mach) s += D.rect(56.5 - 23, 91, 7, 5, HOT, 1.6) + K.txt(37, 94.8, '1', 4, '#ffffff') + D.rect(59.5, 91, 7, 5, HOT, 1.6) + K.txt(63, 94.8, '2', 4, '#ffffff'); }
      s += '<g ' + (belly === 'shock' && !fx.calm ? 'class="k-shake"' : '') + '>' + possum(86, 123, 1.24, fat, belly) + '</g>';
      VT.set(notes()); return s;
    };
    var notes = function () {
      var s = '', tip = help() && !act && !show && !hidden && !X.demo ? next() : null;
      // the slip, played out: this one had its answer, and it is allowed to share it
      if (show && show.gone != null) { var a = L.at[show.gone], o = L.at[show.twin]; if (o) s += (mach ? '' : '<g class="k-glow">' + (graph ? D.line(a[0], a[1], o[0], o[1], '#6ff0a0', 1, 'stroke-dasharray="2 1.600"') : D.path('M' + a[0] + ' 91.500q' + (o[0] - a[0]) / 2 + ' 6 ' + (o[0] - a[0]) + ' 0', 'none', 'stroke="#6ff0a0" stroke-width="1" stroke-dasharray="2 1.600"')) + '</g>') + (graph ? D.circ(a[0], a[1], 4, 'none', 'stroke="#6ff0a0" stroke-width=".9" stroke-dasharray="1.600 1.200"') : D.rect(a[0] - (mach ? 5 : L.w / 2), mach ? 70 : 60.5, mach ? 10 : L.w, mach ? 9 : 30, 'none', 2, 'stroke="#6ff0a0" stroke-width=".9" stroke-dasharray="1.600 1.200" class="k-glow"')); if (o && !d.off[show.twin]) s += graph ? D.circ(o[0], o[1], 4.4, 'none', 'stroke="#6ff0a0" stroke-width=".9"') : D.rect(o[0] - (mach ? 5 : L.w / 2), mach ? 66.500 : 60.5, mach ? 10 : L.w, mach ? 12 : 30, 'none', 2, 'stroke="#6ff0a0" stroke-width=".9"'); var tx = lim((a[0] + (o ? o[0] : a[0])) / 2, 24, 76), ty = graph ? a[1] - 9 : mach ? 69 : 56; s += D.rect(tx - 20, ty - 5, 40, 7, '#6ff0a0', 2.4) + K.txt(tx, ty, 'sharing is fine', 4.2, '#0c2a1b'); }
      if (tip) { if (tip.feed != null) { var q2 = L.slot[r.xs.indexOf(tip.feed)], tx2 = q2[0], ty2 = mach ? 53 : table ? 92.5 : 98; s += '<g class="k-glow">' + D.path('M20 108Q' + (tx2 < 30 ? 12 : 24) + ' ' + (ty2 + 8) + ' ' + tx2 + ' ' + (ty2 + 1.5), 'none', 'stroke="' + AMBER + '" stroke-width="1.100" stroke-dasharray="2.400 2"') + D.poly([[tx2, ty2 - 1.5], [tx2 - 2.6, ty2 + 3], [tx2 + 2.6, ty2 + 3]], AMBER) + '</g>'; } else if (tip.pull != null || tip.back != null) { var j2 = tip.pull != null ? tip.pull : tip.back, a2 = L.at[j2], up = tip.pull != null, ax = a2[0] + (graph ? 5 : 0); s += '<g class="k-glow">' + (graph ? (up ? D.arrow(ax, a2[1], 84, a2[1], AMBER, 1.1) : D.arrow(84, L.away(j2)[1], a2[0] + 5, a2[1], AMBER, 1.1)) : up ? D.arrow(ax, mach ? 65 : 58, ax, mach ? 53 : 42, AMBER, 1.2) : D.arrow(ax, mach ? 60 : 64, ax, mach ? 73 : 73, AMBER, 1.2)) + '</g>'; } }
      return s;
    };
    return {
      picked: function () {},
      draw: function () {
        var on = X.started(); coin.lock(!!act); VB.set(back()); plugs.forEach(function (sp, i) {
          var a = plugArt(i), at = d.off[i] ? L.away(i) : L.at[i]; if (sp.__a !== a) { sp.__a = a; sp.set({ html: a, w: L.w, h: L.h }); } sp.lock(!woken || X.won()); if (!held(sp)) { sp.moveTo(at[0], at[1]); sp.turn(d.off[i] ? (mach ? (i % 2 ? 9 : -9) : table ? (i % 2 ? 5 : -5) : 0) : 0); sp.el.style.zIndex = d.off[i] ? 9 : 10; }
        });
        VW.set(flow()); if (on && X.won()) coin.hide(); X.go(on && !X.demo && (d.moved || X.won()) ? [46, 115, 46, 12] : null, 'Switch on!');
      },
      point: function () { if (!help() || act || show) return null; var n = next(); if (!n) return null; if (n.feed != null) return [14, 116]; var j = n.pull != null ? n.pull : n.back, a = n.pull != null ? L.at[j] : L.away(j); return [a[0] + 1, a[1] + 2]; },
      miss: function () {
        // it serves the queue, slot by slot, until something goes odd
        var q = r.xs.slice(), zero = r.xs.filter(function (x) { return count(r, d, x) === 0; })[0], odd = zero != null ? zero : r.xs.filter(function (x) { return count(r, d, x) > 1; })[0], wv = X.wave; show = { x: odd };
        if (odd == null) { show = null; X.say('Looks fine? Prove it. Drop the coin ' + (mach ? 'into EVERY slot.' : 'on EVERY x.')); coin.shake(); return; }
        q = q.filter(function (x) { return x !== odd; }).slice(0, 1).concat([odd]); X.say('It serves the queue. Watch.');
        var step = function (k) { if (!show || X.wave !== wv) return; feed(q[k], 760, function (c) { if (!show || X.wave !== wv) return; if (q[k] !== odd) { X.sk.after(fx.calm ? 1 : 420, function () { step(k + 1); }); return; }
          if (!c) { var gone = r.pairs.map(function (p, i) { return p[0] === odd && d.off[i] ? i : -1; }).filter(function (i) { return i >= 0; })[0], y = r.pairs[gone][1], twin = r.pairs.map(function (p, i) { return p[1] === y && p[0] !== odd ? i : -1; }).filter(function (i) { return i >= 0; }).sort(function (a, b) { return d.off[a] - d.off[b]; })[0]; show = { x: odd, gone: gone, twin: twin }; X.say(nm(odd) + ' gives nothing. ' + (X.solo ? 'Somebody paid for that.' : mach ? 'Two slots may share a snack.' : 'Two x may share a y.')); } else X.say('Jam. ' + nm(odd) + ' still gives two at once.'); VW.set(flow()); }); };
        step(0); X.later(9000, function () { show = null; lies = null; jam = -1; word = null; mood = 'idle'; belly = 'want'; X.say(X.askFor()); });
      },
      win: function () {
        var end = X.index === X.total - 1 && !X.demo, k = 0; hush(); show = null; lies = null; X.say('One in, one out. Every time.'); fx.boom(st, 'coin', 50, 40, { n: 16 });
        var fin = function () { act = null; done = true; word = null; lies = null; mood = 'good'; belly = end ? 'nap' : 'eat'; VB.set(back()); VW.set(flow()); sound('yes'); fx.boom(st, 'confetti', 50, 60, { n: 40, colors: [AMBER, HOT, LED, '#ffffff'] }); X.say(end ? 'Every machine works. The possum cannot move.' : ['The possum approves.', 'It is a function. The possum is a fan.', 'Nothing was broken. Good call.', 'Works like new. The possum had seconds.'][X.index % 4]); if (end) fx.finale(X, [AMBER, HOT, LED]); };
        if (fx.calm) { fin(); return; } var step = function () { if (k >= r.xs.length) { X.sk.after(300, fin); return; } var x = r.xs[k]; k += 1; feed(x, 420, function () { X.sk.after(120, step); }); }; X.sk.after(250, step);
      }
    };
  };
})();
