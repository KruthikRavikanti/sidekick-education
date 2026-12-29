/* Sidekick game shell: garden. Garden Plots. It sits on core.js, look.js and pieces.js. See KIT.md, "Game shells".
   A garden under a hill full of little doors. Bunnies live there, and every bunny has lunch in its own row, so "3 rows of 4" is 3 bunnies with 4 each.
     grow: [r, c]              "3 rows of 4". Pull the corner of the bed: it gets wider and longer, and plants pop up in it.   trap: [1, 7], one row of 3 + 4
     seeds: [r, c]             a bed with r rows of c holes. How many seeds?                                                    trap: a number, such as 12 for [3, 6] (one row short)
       fence: 5                a little fence cuts the bed in two after row 5: 6 × 7 is 5 × 7 and 1 × 7.                        trap: 35 (only the big part)
   seeds, round 1: lead a bunny along its row with a finger (or tap it) and it sows the row. After that the child gets the seeds ready first, on a tray with ten in
   a row, then lets go and watches: the bunnies run and sow, the plants shoot up, and lunch begins. In a bed of 6 rows the fence can be pulled down to cut it.
     too few seeds: somebody has an empty row      too many: a jungle grows in front of everything
     too few rows: bunnies without a row           rows too long: so full, they fall over          just right: crunch, and one more door on the hill opens
   Round keys: grow or seeds (1 to 6 rows, 1 to 9 in a row), fence (seeds only: rows above it), trap (grow: [rows, in a row]; seeds: 1 to 99), teach, ask, why, win, say,
               hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), plants (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, PI = Math.PI;
  var INK = '#3d2314', RMAX = 6, CMAX = 9, DOOR = ['#ff7d6b', '#ffc23d', '#4db6c9', '#b07fd6', '#ff9f5a'];
  var f = function (v) { return Math.round(v * 100) / 100; }, lim = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, n1 = function (n, a, b) { return n + ' ' + (n === 1 ? a : b || a + 's'); }, rowsOf = function (r, c) { return n1(r, 'row') + ' of ' + c; };

  // a round door in the hill. open: a bunny looks out
  var door = function (x, y, s, c, open) { return P.at(x, y, s, D.oval(0, 0.4, 5.4, 1, 'rgba(20,50,20,.25)') + '<path d="M-5 0v-4a5 5 0 0 1 10 0v4z" fill="#6b4a2f"/><path d="M-4 0v-3.900a4 4 0 0 1 8 0v3.900z" fill="' + (open ? '#ffe9a6' : P.dark(c, 0.1)) + '"/>' + (open ? '<path d="M-4 0v-3.900a4 4 0 0 1 1.700 -3.300l-3.600 1.200v6z" fill="' + c + '"/><path d="M-1.300 -3.600q-1.200 -3.900 -.3 -4 1 0 1.200 3.500zM1.300 -3.600q1.200 -3.900 .3 -4 -1 0 -1.200 3.500z" fill="#efe6e0" stroke="#cdbcb2" stroke-width=".15"/><circle cx="0" cy="-2.200" r="2.200" fill="#f6efe9"/><circle cx="-.8" cy="-2.500" r=".32" fill="#3b2114"/><circle cx=".8" cy="-2.500" r=".32" fill="#3b2114"/><path d="M-.35 -1.700h.7l-.35 .4z" fill="#ff8fa6"/>' : '<circle cx="2" cy="-3.300" r=".5" fill="#ffe27a"/><path d="M-1.300 -7.600v7.600M1.300 -7.600v7.600" stroke="' + P.dark(c, 0.3) + '" stroke-width=".3"/>')); };
  K.look('garden', { world: 'sky|none|0||pluck|2', host: '🐇', fx: 'chomp', art: function (p) {
    var T = p.T, y = p.top + 44, g = P.grad(['#5cc4d6', '#a9e4e0', '#f3f7d2']), h1 = P.grad(['#a6dc7c', '#6fbb62']), h2 = P.grad(['#8ed072', '#52a457']), l = P.grad(['#7ccf6a', '#58b25a', '#3f954d']), s = g.def + h1.def + h2.def + l.def, i, x;
    s += '<rect width="100" height="' + T + '" fill="' + g.url + '"/>' + P.sun(90, p.top - 8, 4.4, '#ffd84a') + P.cloud(16, p.top - 6, 0.9) + P.cloud(60, p.top - 8, 0.8) + P.cloud(36, p.top + 1, 0.55);
    s += D.path('M-2 ' + (y + 3) + 'Q8 ' + (y - 14) + ' 30 ' + (y - 13) + 'T66 ' + (y - 12) + 'T102 ' + (y - 6) + 'V' + (y + 12) + 'H-2z', h1.url) + D.path('M-2 ' + (y + 4) + 'Q20 ' + (y - 22) + ' 50 ' + (y - 20) + 'T102 ' + (y + 4) + 'z', h2.url);
    s += P.tree(4, y - 3, 0.62, '#4aa35a') + P.tree(97, y - 3, 0.7, '#4aa35a') + P.bush(91, y + 2, 0.6, '#5fbf63') + P.bush(9.5, y + 2, 0.5, '#5fbf63');
    s += D.path('M0 ' + (y + 1) + 'Q50 ' + (y - 3) + ' 100 ' + (y + 1) + 'V' + T + 'H0z', l.url); for (i = 0; i < 6; i++) s += D.path('M' + (i * 20 - 4) + ' ' + (y + 1) + 'l-9 ' + (T - y) + 'h12l5 ' + -(T - y) + 'z', '#ffffff', 'opacity=".07"');
    for (i = 0; i < 12; i++) { x = i % 2 ? 2 + p.rnd() * 4 : 94 + p.rnd() * 4; s += P.flower(x, y + 10 + i * 6.6, 0.36 + p.rnd() * 0.16, ['#ff8fb0', '#ffffff', '#ffd23f', '#b794f0'][i % 4]); }
    return s + P.grass(0, y + 2.4, 100, '#4fa84f', 40) + P.grass(0, T - 0.4, 100, '#2f7d43', 42);
  } });

  var bubble = function (x, y, t, c, big) { var s = big || 5.4, w = String(t).length * s * 0.62 + 4; return D.rect(x - w / 2, y - s * 0.8, w, s * 1.6, c || '#ff7d4d', s * 0.75, 'stroke="#ffffff" stroke-width=".8"') + K.txt(x, y + s * 0.36, t, s, '#ffffff'); };
  var board = function (x, y, t, size, c) { size = size || 4.2; var w = String(t).length * size * 0.56 + 4; return D.rect(x - w / 2, y - size * 0.86 + 0.7, w, size * 1.72, '#7a4a2a', 1.5) + D.rect(x - w / 2, y - size * 0.86, w, size * 1.72, c || '#ffe9bf', 1.5, 'stroke="#8a5a2c" stroke-width=".5"') + K.txt(x, y + size * 0.36, t, size, c ? '#ffffff' : INK); };
  var chalk = function (x, y, t) { var w = Math.max(18, t.length * 2.9 + 7); return D.rect(x - w / 2, y - 4.2, w, 8.4, '#245a3e', 3, 'stroke="#c98a52" stroke-width=".9"') + K.txt(x, y + 1.8, t, 5, '#ffd45c'); };
  // a raised bed: wooden sides, dark soil, one soft ridge for every row
  var bedBox = function (x, y, w, h, rows, c) { var a = P.grad(['#d99a5b', '#b5713a']), b = P.grad(['#6d4330', '#563224']), i, s = a.def + b.def + D.rect(x - 2, y - 1.4, w + 4, h + 4.6, 'rgba(15,50,20,.28)', 2.2) + D.rect(x - 1.8, y - 1.8, w + 3.6, h + 4, a.url, 1.4, 'stroke="#8f5428" stroke-width=".4"') + D.rect(x, y, w, h, b.url, 0.8); for (i = 0; i < rows; i++) s += D.rect(x + 0.4, y + i * c + c * 0.12, w - 0.8, c * 0.76, '#ffffff', c * 0.3, 'opacity="' + (i % 2 ? 0.05 : 0.11) + '"'); return s + D.line(x - 1.4, y + h + 1.2, x + w + 1.4, y + h + 1.2, '#f0bd83', 0.4, 'opacity=".7"'); };
  var pickets = function (x, y, w) { var i, n = Math.round(w / 3), s = D.rect(x, y - 2, w, 0.7, '#d9b98d', 0.3) + D.rect(x, y - 0.4, w, 0.7, '#d9b98d', 0.3), d = w / n; for (i = 0; i < n; i++) s += '<path d="M' + f(x + (i + 0.2) * d) + ' ' + f(y + 1) + 'v-3.300l' + f(d * 0.3) + ' -.9 ' + f(d * 0.3) + ' .9v3.300z" fill="#fffaf0" stroke="#d9b98d" stroke-width=".18"/>'; return s; };
  var seed = function (x, y, s, c) { return '<path d="M' + f(x) + ' ' + f(y - s) + 'q' + f(s * 1.1) + ' ' + f(s * 0.9) + ' ' + f(s * 0.6) + ' ' + f(s * 1.5) + 't' + f(-s * 1.2) + ' 0q' + f(-s * 0.5) + ' ' + f(-s * 0.6) + ' ' + f(s * 0.6) + ' ' + f(-s * 1.5) + 'z" fill="' + (c || '#ffd76a') + '" stroke="#a5711f" stroke-width=".25"/>'; };
  // a paper bag of seeds, held upside down
  var bag = function (x, y, s) { return P.at(x, y, s, '<g transform="rotate(148)"><path d="M-4 0h8l.8 -9h-9.600z" fill="#fff3dc" stroke="#c9a27c" stroke-width=".4"/><path d="M-4.250 -3h8.500l.35 -3.600h-9.200z" fill="#ff7d6b"/><path d="M-4.800 -9l1 -1.400 1 1.400 1 -1.400 1 1.400 1 -1.400 1 1.400 1 -1.400 1 1.400 1 -1.400 .6 1.400z" fill="#fff3dc"/><circle cx="0" cy="-4.800" r="1.200" fill="#ffd23f"/></g>'); };

  // sowing along the rows by hand (round 1), or the seeds first and then watch
  var bare = function (r) { return !r.grow && r.trap < r.p; }, byHand = function (G) { return !G.r.grow && G.index === 0 && !G.solo && (G.demo ? G.memo.hand !== false : bare(G.r)); };
  // counting by twos or fives goes down the bed when the rows are not 2 or 5 long
  var by = function (r) { return !r.fence && r.r <= 5 && r.c !== 2 && r.c !== 5 && (r.r === 2 || r.r === 5) ? { n: r.r, down: true } : { n: r.c, down: false }; };
  var list = function (n, to) { var a = [], i; for (i = n; i <= to; i += n) a.push(i); return a; };

  S.shell.add('garden', function (spec) {
    return K.build('garden', spec, {
      picks: ['🌻', '🥕', '🌷', '🍓', '🌽', '🥬'], pickKey: 'plants', pickLabel: 'Grow this', lines: ['Pick what to grow!', 'Water it 3 times!'], intro: 'Pick what to grow. Then water it!', host: '🐇', hostLabel: 'The oldest bunny', emoji: '🌻', done: 'What a garden!', last: 'Last bed. You can do it!', askSize: 4.3, cheerAt: [50, 34], finale: 5200,
      read: function (o, name) {
        var grow = Array.isArray(o.grow), q = grow ? o.grow : o.seeds, t = o.trap, r; if (!Array.isArray(q) || q.length !== 2) fail('garden', name + ' needs `grow`: [rows, in a row] or `seeds`: [rows, in a row]');
        if (!int(q[0], 1, RMAX) || !int(q[1], 1, CMAX) || q[0] * q[1] < 2) fail('garden', name + ' needs 1 to ' + RMAX + ' rows and 1 to ' + CMAX + ' in a row'); r = { grow: grow, r: q[0], c: q[1], p: q[0] * q[1], fence: 0 };
        if (grow) { if (!Array.isArray(t) || !int(t[0], 1, RMAX) || !int(t[1], 1, CMAX) || (t[0] === r.r && t[1] === r.c) || (t[0] === 1 && t[1] === 1)) fail('garden', name + ' needs a `trap`: [rows, in a row] that is not the answer'); r.trap = t; }
        else { if (!int(+t, 1, 99) || +t === r.p) fail('garden', name + ' needs a `trap` from 1 to 99 that is not the answer'); r.trap = +t; if (o.fence != null) { if (!int(o.fence, 1, r.r - 1)) fail('garden', name + ' needs a `fence` between two rows'); r.fence = o.fence; } } return r;
      },
      like: function (r) { return r.grow ? 'grow' : r.fence ? 'fence' : 'seeds'; },
      data: function (G) { if (G.index === 0 && !G.demo && !G.solo) G.memo.hand = bare(G.r); return { rows: 1, cols: 1, n: 0, cells: [], cut: G.r.fence }; },
      say: function (G) { var r = G.r; return r.grow ? 'Pull the corner of the bed.' : byHand(G) ? 'Lead every bunny along its row.' : r.r > 5 && !r.fence ? 'Pull the fence down to cut the big bed. Put the seeds on the tray.' : 'Put the seeds on the tray. Then watch!'; },
      ask: function (G) {
        var r = G.r, i = G.index % 5, e = G.PICKS[G.memo.kind]; if (r.grow) return G.solo ? r.r + ' × ' + r.c + ' ' + e + '. Grow the bed!' : [n1(r.r, 'bunny comes', 'bunnies come') + ' to lunch. Each one eats a row of ' + r.c + '!', r.r + ' × ' + r.c + ' is ' + rowsOf(r.r, r.c) + '. Grow it for ' + n1(r.r, 'bunny', 'bunnies') + '!', r.r + ' × ' + r.c + ' for lunch! Which bed is that?', 'More guests! They want ' + r.r + ' × ' + r.c + '.'][i % 4];
        if (byHand(G)) return r.fence ? 'Two easy beds! Lead every bunny along its row.' : 'Every bunny sows its own row. Lead them along!'; if (r.fence) return ['', 'The fence cuts the big bed in two. How many seeds in all?', 'Two easy beds again! How many seeds in all?', 'Two easy beds! How many seeds in all?'][i % 4 || 3];
        return ['', n1(r.r, 'bunny', 'bunnies') + ', and a row of ' + r.c + ' for each. How many seeds?', 'The holes are dug: ' + r.r + ' × ' + r.c + '. How many seeds?', 'A big lunch: ' + r.r + ' × ' + r.c + '! How many seeds?', 'Everybody comes! ' + r.r + ' × ' + r.c + ' holes. How many seeds?'][i || 4];
      },
      action: function (G) { return G.r.grow || byHand(G) ? 'Lunch!' : 'Plant!'; },
      win: function (G) { var r = G.r, k; if (r.grow) return rowsOf(r.r, r.c) + '. ' + r.r + ' × ' + r.c + ' = ' + r.p + '.'; k = r.fence || (r.r > 5 ? 5 : 0); return k ? k + ' × ' + r.c + ' is ' + k * r.c + ', and ' + (r.r - k) * r.c + ' more. ' + r.r + ' × ' + r.c + ' = ' + r.p + '.' : 'Every row is ' + r.c + '. ' + r.r + ' × ' + r.c + ' = ' + r.p + '.'; },
      why: function (G) { var r = G.r; return r.grow ? r.r + ' × ' + r.c + ' means ' + r.r + (r.r === 1 ? ' row' : ' rows') + ', with ' + r.c + ' in every row.' : r.fence ? 'Two beds! Find the seeds for both, then put them together.' : 'Every row needs ' + r.c + '. Count all ' + r.r + ' rows.'; },
      how: function (G) { var r = G.r; return r.grow ? ['Pull the corner down: one row for every bunny.', { at: 1, say: 'Then pull it wider: ' + r.c + ' in every row.' }] : byHand(G) ? ['Lead a bunny along its row. It sows ' + r.c + ' seeds!', { at: 2, say: r.fence ? 'The fence cuts the big bed into 2 easy beds.' : 'Every row gets ' + r.c + ' more.' }] : ['Slide over the tray to put seeds on it.', { at: 1, say: 'One for every hole: ' + rowsOf(r.r, r.c) + '.' }]; },
      lesson: function (G) {
        var r = G.r, q = by(r), k = r.fence || (r.r > 5 ? 5 : 0), sum = [], i; for (i = 0; i < r.r; i++) sum.push(r.c);
        if (r.grow) return [r.r + ' × ' + r.c + ' is ' + n1(r.r, 'row') + '. One row for every bunny.', { at: 1, say: 'Now ' + r.c + ' in every row.' }, { at: 9, say: sum.join(' + ') + ' = ' + r.p + '. That is ' + r.r + ' × ' + r.c + '.' }];
        if (k) return [r.fence ? 'Two easy beds! First: ' + k + ' × ' + r.c + ' = ' + k * r.c + '.' : 'A big bed! Cut it after row 5.', { at: r.fence ? 999 : 1, say: r.fence ? '' : k + ' × ' + r.c + ' = ' + k * r.c + '.' }, { at: r.fence ? 1 : 2, say: n1(r.r - k, 'more row') + ': ' + (r.r - k) * r.c + ' more.' }, { at: 99, say: k * r.c + ' + ' + (r.r - k) * r.c + ' = ' + r.p + ' seeds.' }].filter(function (l) { return l.say !== ''; });
        return [q.down ? 'Look down the bed. Every line down has ' + q.n + ' holes.' : 'Every row has ' + r.c + ' holes. Count by ' + r.c + 's.', { at: 1, say: list(q.n, r.p).join(', ') + '.' }, { at: 99, say: rowsOf(r.r, r.c) + ' is ' + r.p + ' seeds.' }];
      },
      steps: function (G, slip) {
        var r = G.r, g = geo(r, byHand(G)), out = [], v = slip ? r.trap : r.p, i, q = by(r), k = r.fence || (r.r > 5 ? 5 : 0);
        if (r.grow) { q = slip ? r.trap : [r.r, r.c]; if (G.demo) { if (q[0] > 1) out.push({ drag: 'knob', toXY: g.knob(q[0], 1) }); if (q[1] > 1) out.push({ drag: 'knob', toXY: g.knob(q[0], q[1]) }); return out; } return [{ drag: 'knob', toXY: g.knob(q[0], q[1]) }]; }
        if (byHand(G)) { for (i = 0; i < Math.floor(v / r.c); i++) { k = g.y + (i + 0.5) * g.c + (r.fence && i >= r.fence ? g.split : 0); out.push(G.demo && i < 2 ? { tap: 'b' + (i + 1), show: [g.x - 5, k, g.x + g.W, k] } : { tap: 'b' + (i + 1) }); } for (i = Math.floor(v / r.c) * r.c; i < v; i++) out.push({ tap: 'c' + i }); return out; }
        if (!G.demo) return [{ tap: 't' + v }]; if (k) { if (!r.fence) out.push({ tap: 'cut' }); return out.concat([{ tap: 't' + k * r.c }, { tap: 't' + r.p }]); } return list(q.n, r.p).map(function (n) { return { tap: 't' + n }; });
      },
      check: function (r, d) { return r.grow ? d.rows === r.r && d.cols === r.c : d.n === r.p; }, trap: function (r, d) { return r.grow ? d.rows === r.trap[0] && d.cols === r.trap[1] : d.n === r.trap; },
      scene: function (X) { return scene(X); }
    });
  });

  // where things are: (x, y) the top left corner of the bed, c one step, split how far a cut bed moves apart, and the tray of ten under it
  var geo = function (r, hand) {
    var g, R; if (r.grow) { g = { x: 17, y: 48, c: 8, split: 0 }; g.knob = function (a, b) { return [g.x + b * g.c + 2.4, g.y + a * g.c + 3]; }; return g; }
    R = hand ? 0 : lim(Math.ceil((Math.max(r.p, r.trap) + (r.p > 46 ? 1 : 3)) / 10), 3, 10); g = { split: 4.6, R: R, tw: 8.3, tx: 6.4, th: Math.min(7, (R > 5 ? 31.2 : 29) / Math.max(1, R)) }; g.ty = 121.4 - R * g.th; var room = (hand ? 116 : g.ty - 6) - 46 - (r.fence || r.r > 5 ? g.split : 0);
    g.c = Math.min(hand ? 11 : 9.6, (r.fence || r.r > 5 ? 53 : 59) / r.c, room / r.r); g.W = r.c * g.c; g.H = r.r * g.c; g.x = (r.fence || r.r > 5 ? 45 : 47) - g.W / 2; g.y = 46.5 + (room - g.H) / 2; return g;
  };

  var scene = function (X) {
    var r = X.r, d = X.d, st = X.stage, hand = byHand(X.G), g = geo(r, hand), c = g.c, grow = r.grow, job = 0, act = null, canCut = !grow && !hand && !r.fence && r.r > 5, wasFit = false, last = X.memo.homes || 0;
    var HILL = K.view(X, 0, 24, 100, 26, 3, true), BED = K.view(X, 0, 36, 100, 88, 3), TOP = K.view(X, 0, 26, 100, 98, 7), live = function () { return X.started() && !X.won(); }, help = function () { return X.teach >= 2 || X.help || X.won(); };
    var rowY = function (i) { return g.y + (i + 0.5) * c + (d.cut && i >= d.cut ? g.split : 0); }, colX = function (j) { return g.x + (j + 0.5) * c; };
    var run = function (ms, step, done) { var mine = job; if (fx.calm) { step(1); if (done) done(); return; } var t0 = null, tick = function (t) { if (!st.el.isConnected || mine !== job) return; if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / ms); step(k); if (k < 1) window.requestAnimationFrame(tick); else if (done) done(); }; window.requestAnimationFrame(tick); };
    var wait = function (ms, fn) { var mine = job; X.sk.after(ms, function () { if (mine === job && st.el.isConnected) fn(); }); };

    /* ---- the plants: every place keeps its own little picture, so nothing flickers while the bed grows */
    var LAYER = document.createElement('div'), cells = {}; LAYER.setAttribute('aria-hidden', 'true'); LAYER.style.cssText = 'left:0;top:0;width:100%;height:100%;z-index:4;pointer-events:none'; LAYER.innerHTML = '<style>.gp{position:absolute;display:grid;place-items:center;line-height:1;transform:translate(-50%,-50%)}.gp>b{display:grid;place-items:center;font-weight:400;width:100%;height:100%;animation:gpin .36s cubic-bezier(.3,1.7,.5,1) backwards;transform-origin:50% 85%}.gp svg{width:100%;height:100%;overflow:visible}@keyframes gpin{from{transform:scale(0)}}.gp.g{opacity:.55}.gp.up>b{animation:gpin .5s cubic-bezier(.3,1.9,.5,1) backwards}</style>'; st.el.appendChild(LAYER);
    var FACE = { seed: function () { return '<svg viewBox="-5 -5 10 10">' + seed(0, 0.4, 2) + '</svg>'; }, ghost: function () { return '<svg viewBox="-5 -5 10 10">' + seed(0, 0.4, 2, '#ffb14d') + '</svg>'; }, sprout: function () { return '🌱'; }, plant: function () { return X.pick(); }, stub: function () { return '<svg viewBox="-5 -5 10 10"><path d="M-1.600 3v-1.700M0 3v-2.300M1.600 3v-1.500" stroke="#8fd06a" stroke-width=".9" stroke-linecap="round"/><path d="M-2.600 3.400q2.600 -.9 5.200 0" stroke="#4a2c1f" stroke-width=".8" fill="none"/></svg>'; }, bad: function () { return '<svg viewBox="-5 -5 10 10"><circle r="3.500" fill="none" stroke="#ff6b4a" stroke-width=".9" stroke-dasharray="1.700 1.300"/></svg>'; } };
    var cell = function (key, x, y, s, state) { var q = cells[key]; if (!state) { if (q && q.state) { q.el.innerHTML = ''; q.state = null; } return; } if (!q) { q = cells[key] = { el: document.createElement('div'), state: null }; q.el.className = 'gp'; LAYER.appendChild(q.el); } var box = f(x) + '|' + f(y) + '|' + f(s); if (q.box !== box) { q.box = box; q.el.style.cssText = 'left:' + f(x) + 'cqw;top:' + f(y) + 'cqw;width:' + f(s) + 'cqw;height:' + f(s) + 'cqw;font-size:' + f(s * 0.8) + 'cqw'; } if (q.state !== state) { q.state = state; q.el.className = 'gp' + (state === 'ghost' ? ' g' : state === 'plant' ? ' up' : ''); q.el.innerHTML = '<b>' + FACE[state]() + '</b>'; } };
    var plants = function () {
      var i, j, s, id, q; if (grow) { for (i = 0; i < RMAX; i++) for (j = 0; j < CMAX; j++) { s = i < d.rows && j < d.cols ? 'plant' : null; if (s && act && act.eaten && act.eaten[i] > j) s = 'stub'; cell(i * CMAX + j, colX(j), rowY(i) - 0.4, c * 0.96, s); } return; }
      q = by(r); for (i = 0; i < r.r; i++) for (j = 0; j < r.c; j++) { id = i * r.c + j; s = null; if (act && act.fill) { s = act.fill(id); } else if (hand) s = d.cells.indexOf(id) >= 0 ? 'sprout' : null; else if (X.demo) s = (q.down ? j * r.r + i : id) < d.n ? 'ghost' : null; if (act && act.eaten && act.eaten[i] > j && s === 'plant') s = 'stub'; cell(id, colX(j), rowY(i) - (s === 'plant' ? c * 0.12 : 0), s === 'plant' ? c * 1.02 : s === 'sprout' ? c * 0.7 : c * 0.8, s); }
    };

    /* ---- the bunnies: one for every row */
    var team = [], RB = r.r, bs = lim(c * 1.35, 7.4, 10.5), makeBunny = function (i) { var sp = st.sprite({ html: '<div style="width:100%;height:100%;display:grid;place-items:center;font-size:' + f(bs * 0.86) + 'cqw;line-height:1">🐇</div>', w: bs, h: bs, x: 9, y: 60, z: 6, hidden: true, label: 'A bunny' }); sp.el.style.pointerEvents = 'none'; sp.el.style.transition = 'opacity .2s'; return { sp: sp, i: i, x: 9, y: 60, k: 1 }; }; for (var bi = 0; bi < RB; bi++) team.push(makeBunny(bi));
    var put = function (a, x, y, o) { o = o || {}; a.x = x; a.y = y; if (o.k != null) a.k = o.k; if (o.flip != null) a.flip = o.flip; if (o.turn != null) a.turn = o.turn; a.sp.x = x; a.sp.y = y; a.sp.el.style.setProperty('--x', f(x)); a.sp.el.style.setProperty('--y', f(y)); a.sp.el.style.setProperty('--k', f(a.k)); var q = a.sp.el.firstChild; if (q) q.style.transform = (a.flip ? 'scaleX(-1) ' : '') + 'rotate(' + f(a.turn || 0) + 'deg)'; };
    var go = function (a, x, y, ms, o) { o = o || {}; var x0 = a.x, y0 = a.y, k0 = a.k, mine = a.way = (a.way || 0) + 1, hops = o.hops || Math.max(1, Math.round(Math.hypot(x - x0, y - y0) / 9)), t0 = null, step = function (k) { put(a, x0 + (x - x0) * k, y0 + (y - y0) * k - Math.abs(Math.sin(k * hops * PI)) * (o.high == null ? 3 : o.high), { k: o.k ? k0 + (o.k - k0) * k : null, flip: Math.abs(x - x0) > 1 ? x > x0 : a.flip, turn: o.spin ? k * o.spin : k < 1 ? Math.sin(k * hops * 2 * PI) * 7 : 0 }); }; a.sp.show(); if (fx.calm) { step(1); if (o.then) o.then(); return; } var tick = function (t) { if (!st.el.isConnected || a.way !== mine) return; if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / ms); step(k); if (k < 1) window.requestAnimationFrame(tick); else if (o.then) o.then(); }; window.requestAnimationFrame(tick); };
    var seat = function (i) { return [g.x - (hand ? 7.6 : 6.4), rowY(i) - 0.6]; }, hidden = grow && X.teach < 1 && !X.help, settle = function () { hidden = grow && X.teach < 1 && !X.help; team.forEach(function (a, i) { a.way = (a.way || 0) + 1; var q = seat(i), done = hand && rowDone(i); put(a, done ? g.x + g.W + 5.5 : q[0], q[1], { k: 1, turn: 0, flip: !done }); if (hidden) a.sp.hide(); else a.sp.show(); }); };
    var rowDone = function (i) { for (var j = 0; j < r.c; j++) if (d.cells.indexOf(i * r.c + j) < 0) return false; return true; };

    /* ---- drawing */
    var hill = function () { var s = '', i, n = Math.min(5, X.memo.homes || 0); for (i = 0; i < 5; i++) s += '<g ' + (i === n - 1 && n > last ? 'class="k-pop"' : '') + '>' + door(18 + i * 16, 40 - [0, 3.4, 4.6, 3.4, 0][i] - 1.4, [0.86, 0.9, 0.94, 0.9, 0.86][i], DOOR[i], i < n) + '</g>'; return s; };
    var bed = function () {
      var s = '', i, j, q, R = grow ? d.rows : r.r, C = grow ? d.cols : r.c, W = C * c, cut = d.cut; if (cut) s += bedBox(g.x, g.y, W, cut * c, cut, c) + bedBox(g.x, g.y + cut * c + g.split, W, (R - cut) * c, R - cut, c) + pickets(g.x - 1.8, g.y + cut * c + g.split / 2 + 1.4, W + 3.6); else s += bedBox(g.x, g.y, W, R * c, R, c);
      if (!grow) for (i = 0; i < R; i++) for (j = 0; j < C; j++) s += D.oval(colX(j), rowY(i) + 0.5, c * 0.27, c * 0.2, '#2f1a12') + D.path('M' + f(colX(j) - c * 0.27) + ' ' + f(rowY(i) + 0.7) + 'q' + f(c * 0.27) + ' ' + f(c * 0.3) + ' ' + f(c * 0.54) + ' 0', 'none', 'stroke="#9a6a4c" stroke-width=".5"');
      if (grow) { q = ''; for (i = 0; i <= RMAX; i++) for (j = 0; j <= CMAX; j++) if (i > R || j > C) q += D.circ(g.x + j * c, g.y + i * c, 0.42, '#ffffff', 'opacity=".55"'); s = D.rect(g.x - 2, g.y - 2, CMAX * c + 4, RMAX * c + 4, 'rgba(22,84,46,.2)', 2.4) + q + s; }
      if (hidden) s += D.oval(8, 86, 9, 2, 'rgba(15,50,20,.25)') + '<path d="M-2 86q1 -16 11 -16t10 16z" fill="#8a5f3d"/><path d="M-2 78q3 -8.500 11 -8.600 7 .2 9.400 8 -9 -4.500 -20.400 .6z" fill="#63b85a"/><path d="M3 86v-3.600a5.500 5.500 0 0 1 11 0v3.600z" fill="#3a2116"/><g class="k-bob"><path d="M6.600 82q-1 -5 0 -5.200 1.100 0 1.300 4.800zM10.400 82q1 -5 0 -5.200 -1.100 0 -1.300 4.800z" fill="#efe6e0"/><circle cx="7.300" cy="83.600" r=".55" fill="#fff"/><circle cx="9.700" cy="83.600" r=".55" fill="#fff"/></g>'; return s;
    };
    var top = function () {
      var s = '', i, k, R = grow ? d.rows : r.r, C = grow ? d.cols : r.c, W = C * c, won = X.won(), y0 = g.y - 5.6, q, a;
      if (grow) {
        if ((X.teach >= 1 || X.help || won) && (d.moved || won)) s += board(g.x + Math.max(W / 2, X.teach >= 2 || X.help ? 12 : 3), y0, X.teach >= 2 || X.help || won ? C + ' in a row' : C, 4) + board(g.x + (X.teach >= 2 || X.help ? 6 : 3), g.y + R * c + (C < 3 && !act ? 14 : 7.4), X.teach >= 2 || X.help || won ? n1(R, 'row') : R, 4);
        if (help() && d.moved) { a = []; for (i = 0; i < R; i++) a.push(C); s += chalk(50, 115.5, (R > 1 ? a.join(' + ') + ' = ' : '') + R * C); }
        if (!won && !act) { q = g.knob(R, C); if (!d.moved) s += '<g class="k-glow">' + D.arrow(q[0] + 7, q[1] - 1, q[0] + 20, q[1] - 1, '#fff6d8', 1.500) + D.arrow(q[0] - 1, q[1] + 7, q[0] - 1, q[1] + 20, '#fff6d8', 1.500) + '</g>'; } return s;
      }
      s += board(g.x + (canCut ? W * 0.22 : W / 2), y0, X.teach >= 2 || hand ? C + ' in a row' : C, 4.2);
      if (d.cut) [[d.cut, 0], [R - d.cut, d.cut]].forEach(function (p, j) { var ym = (rowY(p[1]) + rowY(p[1] + p[0] - 1)) / 2, x = g.x + W + 2.6, h = p[0] * c / 2 - 0.6, tell = help(); s += D.path('M' + x + ' ' + f(ym - h) + 'q2.400 0 2.400 2.400v' + f(Math.max(0, 2 * h - 4.8)) + 'q0 2.400 -2.400 2.400', 'none', 'stroke="#fff6d8" stroke-width=".8"') + (X.teach >= 1 || X.help || won || canCut ? D.rect(x + 3.4, ym - (tell ? 5 : 3.2), 14, tell ? 10 : 6.4, ['#e0903a', '#3c9fb5'][j], 1.6, 'stroke="#ffffff" stroke-width=".6"') + K.txt(x + 10.4, ym + (tell ? -0.5 : 1.3), p[0] + ' × ' + C, 3.8, '#ffffff') + (tell ? K.txt(x + 10.4, ym + 3.9, '= ' + p[0] * C, 4, '#fff3b0') : '') : ''); });
      else if ((hand || (act && act.tot)) && !(act && act.jungle)) for (i = 0; i < R; i++) { k = hand ? rowDone(i) : act.tot > i; if (k) { for (a = 0, q = 0; q <= i; q++) a += (hand ? rowDone(q) : 1) ? C : 0; s += bubble(g.x + W + (hand ? 14 : 12.4), rowY(i), a, '#3c9f6a', Math.min(5, c * 0.62)); } }
      if (hand && d.n === r.p && !act) s += chalk(50, Math.min(119, g.y + g.H + (d.cut ? g.split : 0) + 8), d.cut ? d.cut * C + ' + ' + (R - d.cut) * C + ' = ' + r.p : rowsOf(R, C) + ' = ' + r.p);
      if (canCut && live() && !act) { q = grip(); s += (d.cut ? '' : pickets(g.x - 1.8, q[1] + 1.4, W + 3.6)) + D.circ(q[0], q[1] + 0.6, 4.4, 'rgba(15,50,20,.3)') + D.circ(q[0], q[1], 4.4, '#ffd23f', 'stroke="#ffffff" stroke-width=".9"') + D.path('M' + q[0] + ' ' + (q[1] - 2.6) + 'v5.200m-1.700 -1.500l1.700 1.700 1.700 -1.700m-3.400 -2.200l1.700 -1.700 1.700 1.700', 'none', 'stroke="#7a4a0a" stroke-width="1"'); }
      return s + (hand ? '' : tray());
    };
    // the tray: ten little pots in a row, the first row at the top
    var pot = function (i) { return [g.tx + (i % 10 + 0.5) * g.tw, g.ty + (Math.floor(i / 10) + 0.5) * g.th]; };
    var tray = function () {
      var s = '', i, q, n = act ? Math.max(0, d.n - (act.used || 0)) : d.n, H = g.R * g.th, a = P.grad(['#5cb8b2', '#2f8583']), group = X.demo || X.help, u = act ? act.used || 0 : 0, b = by(r), off; s += a.def + D.rect(g.tx - 1.6, g.ty - 1.2, 10 * g.tw + 3.2, H + 3.6, 'rgba(15,50,20,.35)', 2.4) + D.rect(g.tx - 1.6, g.ty - 1.6, 10 * g.tw + 3.2, H + 3.2, a.url, 2.2, 'stroke="#226a69" stroke-width=".4"');
      for (i = 0; i < g.R * 10; i++) { q = pot(i); off = i < u || i >= d.n; s += D.rect(q[0] - g.tw * 0.43, q[1] - g.th * 0.42, g.tw * 0.86, g.th * 0.84, '#1f5856', 1.5) + D.rect(q[0] - g.tw * 0.36, q[1] - g.th * 0.2, g.tw * 0.72, g.th * 0.56, '#5a3626', 1.2) + (off ? '' : seed(q[0], q[1] + 0.2, Math.min(2, g.th * 0.33), group && Math.floor(i / (d.cut && i < d.cut * r.c ? d.cut * r.c : b.n)) % 2 ? '#ff9c5a' : '#ffd76a')); }
      for (i = 1; i <= g.R; i++) s += D.rect(g.tx + 10 * g.tw + 2.1, g.ty + (i - 1) * g.th + 0.3, 7, g.th - 0.6, n >= i * 10 ? '#1f7a3d' : '#fff8e6', 1.4) + K.txt(g.tx + 10 * g.tw + 5.6, g.ty + (i - 0.5) * g.th + 1.3, i * 10, Math.min(3.6, g.th), n >= i * 10 ? '#ffffff' : '#2f4a33'); if (act) return s + (act.sum ? chalk(50, g.ty + H / 2, act.sum) : '');
      if (live()) { if (d.n) { q = pot(d.n - 1); s += bag(q[0] + 4.6, q[1] - 5.6, 0.8) + bubble(lim(q[0], 7, d.cut || canCut ? 70 : 90), g.ty - 5, d.n); } else { q = pot(0); s += bag(q[0] + 3.4, q[1] - 5.6, 0.8); if (!d.moved) s += '<g class="k-glow">' + D.arrow(q[0] + 8, q[1], q[0] + 30, q[1], '#ffe27a', 1.6) + '</g>'; } } return s;
    };
    var grip = function () { return [g.x + g.W * 0.62, d.cut ? g.y + d.cut * c + g.split / 2 : g.y - 0.6]; };

    /* ---- hands */
    var clear = function () { [].forEach.call(LAYER.querySelectorAll('.gj'), function (e) { e.remove(); }); [].forEach.call(st.el.querySelectorAll('.gj'), function (e) { e.remove(); }); }, stop = function () { job += 1; if (act) { act = null; clear(); settle(); } }, say = function () { X.wave += 1; X.say(X.askFor()); };
    var bump = function () { X.draw(); st.changed(); }, i, q;
    if (grow) {
      var knob = X.g(st.sprite({ id: 'knob', html: '<svg viewBox="-7 -7 14 14"><circle cy=".8" r="5.600" fill="rgba(15,50,20,.35)"/><circle r="5.600" fill="#ffd23f" stroke="#ffffff" stroke-width="1.100"/><path d="M-2.700 -2.700l5.400 5.400M2.900 -.4v3.300h-3.300M-2.900 .4v-3.300h3.300" fill="none" stroke="#7a4a0a" stroke-width="1.300" stroke-linecap="round" stroke-linejoin="round"/></svg>', w: 13, h: 13, x: 30, y: 60, z: 12, label: 'The corner of the bed. Pull it, or use the arrow keys', tap: function () {} }));
      knob.el.style.touchAction = 'none'; knob.el.style.cursor = 'grab'; knob.el.style.transition = 'opacity .2s'; var held = null;
      var size = function (R, C) { R = lim(R, 1, RMAX); C = lim(C, 1, CMAX); if (R === d.rows && C === d.cols) return; var more = R * C > d.rows * d.cols; stop(); d.rows = R; d.cols = C; d.moved = true; say(); sound(more ? 'pop' : 'tick'); bump(); };
      var at = function (e) { var b = st.el.getBoundingClientRect(), u = b.width / 100; return [(e.clientX - b.left) / u, (e.clientY - b.top) / u]; };
      knob.el.addEventListener('pointerdown', function (e) { if (!live() || (st.locked && !X.demo)) return; e.preventDefault(); try { knob.el.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } var p = at(e), k = g.knob(d.rows, d.cols); held = [k[0] - p[0], k[1] - p[1]]; });
      knob.el.addEventListener('pointermove', function (e) { if (!held || !live()) return; var p = at(e); size(Math.round((p[1] + held[1] - 3 - g.y) / c), Math.round((p[0] + held[0] - 2.4 - g.x) / c)); });
      ['pointerup', 'pointercancel'].forEach(function (t) { knob.el.addEventListener(t, function () { held = null; }); });
      knob.el.addEventListener('keydown', function (e) { var k = { ArrowDown: [1, 0], ArrowUp: [-1, 0], ArrowRight: [0, 1], ArrowLeft: [0, -1] }[e.key]; if (k && live() && !st.locked) { e.preventDefault(); size(d.rows + k[0], d.cols + k[1]); } });
    } else if (hand) {
      var sow = function (v) { if (d.cells.indexOf(v) >= 0) return false; d.cells.push(v); d.n = d.cells.length; d.moved = true; return true; }, ran = function (b, x) { var a = team[b]; if (a) put(a, x, seat(b)[1] - Math.abs(Math.sin(x * 0.7)) * 1.6, { flip: x >= a.x, turn: Math.sin(x) * 6 }); };
      team.forEach(function (a, b) { K.hot(X, 'b' + (b + 1), seat(b)[0], seat(b)[1], 11, c, 'Bunny ' + (b + 1) + '. Tap and it sows its row', function () { stop(); var j, any = false; for (j = 0; j < r.c; j++) any = sow(b * r.c + j) || any; if (!any) { sound('no'); return; } sound('ding'); go(a, g.x + g.W + 5.5, seat(b)[1], 460, { hops: Math.max(2, Math.round(r.c / 2)), high: 3.4 }); }, 8); });
      for (i = 0; i < r.p; i++) K.hot(X, 'c' + i, colX(i % r.c), rowY(Math.floor(i / r.c)), c, c, 'Hole ' + (i % r.c + 1) + ' in row ' + (Math.floor(i / r.c) + 1), (function (v) { return function () { stop(); if (sow(v)) sound('pop'); var b = Math.floor(v / r.c); ran(b, rowDone(b) ? g.x + g.W + 5.5 : colX(v % r.c)); }; })(i), 8);
      var lead = null; finger(X, [0, g.y - 3, 100, g.H + (d.cut ? g.split : 0) + 6], live, function (x, y, first) {
        var b = -1, k; for (k = 0; k < r.r; k++) if (Math.abs(y - rowY(k)) <= c / 2 + (first ? 0.6 : 0)) b = k; if (first) { lead = b; if (b < 0 || x > g.x + g.W + 2) { lead = null; K.nope(st, x, y); return; } if (Math.abs(x - team[b].x) < 6.5 && x < g.x) { sound('tick'); return; } } if (lead == null) return; if (b >= 0 && b !== lead) { if (!rowDone(lead)) go(team[lead], seat(lead)[0], seat(lead)[1], 260); lead = b; }
        b = lead; if (rowDone(b)) { ran(b, g.x + g.W + 5.5); return; } ran(b, lim(x, seat(b)[0], g.x + g.W + 5.5)); if (x < g.x || x > g.x + g.W) return; k = b * r.c + lim(Math.floor((x - g.x) / c), 0, r.c - 1); if (d.cells.indexOf(k) < 0) { st.sprites['c' + k].el.click(); if (rowDone(b)) sound('ding'); }
      }, function (x, moved) { if (lead == null) return; var b = lead; lead = null; if (!moved && x < g.x) { st.sprites['b' + (b + 1)].el.click(); return; } var a = team[b]; go(a, rowDone(b) ? g.x + g.W + 5.5 : seat(b)[0], seat(b)[1], 240, { hops: 1 }); });
    } else {
      var load = function (v) { stop(); var was = d.n; d.n = v; d.moved = v > 0; if (v !== was) sound(v > was ? 'pop' : 'tick'); };
      for (i = 0; i < g.R * 10; i++) { q = pot(i); K.hot(X, 't' + (i + 1), q[0], q[1], 9.6, 9.6, n1(i + 1, 'seed') + ' on the tray', (function (v) { return function () { load(v); }; })(i + 1), 6); }
      K.touch(st, { x: 0, y: g.ty - 2, w: 100, h: g.R * g.th + 4.6, z: 9, on: live, value: function () { return d.n; }, want: function (x, y) { return lim(lim(Math.floor((y - g.ty) / g.th), 0, g.R - 1) * 10 + lim(Math.floor((x - g.tx) / g.tw) + 1, 0, 10), 0, g.R * 10); }, set: function (v) { say(); load(v); bump(); } });
      if (canCut) { K.hot(X, 'cut', grip()[0], grip()[1], 10, 10, 'The little fence. It cuts the bed in two, one row further with every tap', function () { stop(); d.cut = X.demo ? 5 : (d.cut + 1) % r.r; sound('chop'); settle(); }, 8);
        hold(X, function () { var p = grip(); return [p[0], p[1], 13]; }, live, function (p) { var v = lim(Math.round((p[1] - g.y - (d.cut ? g.split / 2 : 0)) / c), 0, r.r - 1); if (v !== d.cut) { stop(); say(); d.cut = v; sound('chop'); settle(); bump(); } }, function () { st.sprites.cut.el.click(); }); }
    }
    // the warm-up: a pot, a watering can and, at the end, somebody who was asleep in it
    var potSvg = function (n) { var t = P.grad(['#f08a5a', '#c95a34']); return '<svg viewBox="0 0 50 54" style="width:100%;height:100%;overflow:visible;pointer-events:none">' + t.def + D.oval(25, 53, 15, 2, 'rgba(15,50,20,.3)') + (n >= 1 ? '<g class="k-pop"><path d="M25 35q-1 -5 0 -' + (6 + n * 4) + '" stroke="#4d9a4a" stroke-width="1.600" fill="none"/><path d="M25 30q-8 -1 -9 -7 8 0 9 7zM25 27q8 -1 9 -7 -8 0 -9 7z" fill="#6cc05a"/></g>' : D.circ(25, 33.5, 1.6, '#ffd76a')) + (n >= 2 ? '<g class="k-pop">' + D.pic(X.pick(), 25, 17, 15 + n * 3) + '</g>' : '') + D.rect(11, 34, 28, 5.4, t.url, 1.6) + '<path d="M13 39h24l-3 14h-18z" fill="' + t.url + '"/>' + D.oval(25, 34.2, 12.6, 1.7, '#5a3626') + P.face(25, 45, 1.3, n ? 'happy' : 'sleep') + '</svg>'; };
    X.play({ html: potSvg(0), w: 50, h: 54, x: 50, y: 74, label: 'The pot. Water it!', hand: [56, 92], onTap: function (n, sp) { sp.set({ html: potSvg(n), w: 50, h: 54 }); sound(n > 2 ? 'ding' : 'pop'); fx.boom(st, 'splash', 50, 70, { n: 16 + n * 6, size: 0.9 }); if (n === 3) { fx.boom(st, 'petal', 50, 58, { n: 26 }); fx.fly(st, '🐇', [50, 70], [seat(0)[0], seat(0)[1]], { size: 12, high: 30, ms: 700, spin: 360 }); } } });

    /* ---- what happens */
    // the bunnies run and sow what is on the tray, row after row
    var sowAll = function (then) {
      act = { used: 0, tot: 0, fill: function (v) { return v < act.used ? 'sprout' : null; } }; var n = Math.min(d.n, r.p); X.draw(); run(r.r * 260 + 240, function (k) {
        var t = k * (r.r + 0.35), v = 0, i; for (i = 0; i < r.r; i++) { var e = lim((t - i) * 1.15, 0, 1), mine = lim(n - i * r.c, 0, r.c), go2 = Math.min(mine, Math.floor(e * r.c + 0.001)); if (t > i) v = Math.max(v, i * r.c + go2); if (mine && t > i) put(team[i], seat(i)[0] + (g.x + g.W * mine / r.c + (mine === r.c ? 3.5 : -c * 0.2) - seat(i)[0]) * e, seat(i)[1] - Math.abs(Math.sin(e * r.c * PI / 2)) * 2.6, { flip: true, turn: e < 1 ? Math.sin(e * 20) * 6 : 0 }); if (mine === r.c && e >= 1 && act.tot === i) { act.tot = i + 1; sound('ding'); } }
        if (v !== act.used) { act.used = v; sound('pop'); } BED.set(bed()); TOP.set(top()); plants();
      }, function () { if (d.n >= r.p) act.used = d.n; then(); });
    };
    // everything shoots up, and then every bunny eats its own row. fed(i): how many plants bunny i gets
    var shoot = function (n, then) { act.fill = function (v) { return v < n ? 'plant' : act.bad ? 'bad' : null; }; sound('toot'); fx.boom(st, 'petal', g.x + g.W / 2, g.y + g.H / 2, { n: 20 }); X.draw(); wait(620, then); };
    var munch = function (fed, C, then) {
      act.eaten = team.map(function () { return 0; }); team.forEach(function (a, i) { a.way = (a.way || 0) + 1; a.sp.show(); }); var x0 = team.map(function (a) { return a.x; }), y0 = team.map(function (a) { return a.y; }), said = 0; run(240, function (k) { team.forEach(function (a, i) { if (fed(i)) put(a, x0[i] + (seat(i)[0] - x0[i]) * k, y0[i] + (seat(i)[1] - y0[i]) * k - Math.sin(k * PI) * 4, { flip: true }); }); }, function () { run(Math.max(700, C * 170), function (k) {
        team.forEach(function (a, i) { var m = fed(i), v = Math.min(m, k * C); if (!m) return; act.eaten[i] = Math.floor(v + 0.001); put(a, g.x + (v - 0.5) * c + (v >= m ? c * 0.9 : 0), seat(i)[1] - Math.abs(Math.sin(v * PI)) * 1.5, { k: 1 + 0.34 * v / Math.max(1, r.c), flip: true, turn: v < m ? Math.sin(v * 9) * 8 : 0 }); }); var q2 = Math.floor(k * C); if (q2 > said) { said = q2; sound('chop'); } plants();
      }, then); });
    };
    var sad = function (i) { var a = team[i]; if (!a) return; go(a, seat(i)[0], seat(i)[1], 420, { hops: 2, high: 3, then: function () { fx.note(st, a.x, a.y - 5, '?', '#fff3b0'); a.sp.shake(); } }); };
    var jungle = function (m) { act.jungle = true; for (var i = 0; i < Math.min(9, m); i++) (function (i) { var e = document.createElement('div'), s = [48, 40, 56, 44, 52, 38, 50, 42, 46][i]; e.className = 'gj'; e.style.cssText = 'left:' + f(((i * 0.618 + 0.12) % 1) * 66 - 6) + 'cqw;top:' + f(122 - s * [0.9, 1.15, 0.8][i % 3]) + 'cqw;width:' + s + 'cqw;height:' + s + 'cqw;font-size:' + f(s * 0.86) + 'cqw;line-height:1;z-index:8;pointer-events:none;transform-origin:50% 100%'; e.textContent = X.pick(); st.el.appendChild(e); if (e.animate && !fx.calm) e.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.150) rotate(4deg)', offset: 0.7 }, { transform: 'scale(1) rotate(' + (i % 2 ? 5 : -5) + 'deg)' }], { duration: 620, delay: i * 110, easing: 'ease-out', fill: 'both' }); wait(i * 110, function () { sound('pop'); }); })(i); };
    var feast = function () { X.memo.homes = X.index === X.total - 1 ? 5 : (X.memo.homes || 0) + (X.demo ? 0 : 1); HILL.set(hill()); };
    return {
      begin: function () { settle(); team.forEach(function (a, i) { var q = seat(i); if (hidden) return; put(a, 50, 84); go(a, q[0], q[1], 520 + i * 70, { hops: 2, high: 10 }); }); },
      draw: function () { HILL.set(hill()); if (!X.started()) return; if (grow) { q = g.knob(d.rows, d.cols); knob.el.style.visibility = X.won() || act ? 'hidden' : ''; knob.moveTo(q[0], q[1], { jump: true }); } if (canCut) { q = grip(); st.sprites.cut.moveTo(q[0], q[1], { jump: true }); } if (!wasFit) { wasFit = true; if (!X.gate) settle(); } BED.set(bed()); TOP.set(top()); plants(); },
      point: function () {
        if (act) return null; if (grow) { if (!(X.teach >= 2 || X.help ? d.rows !== r.r || d.cols !== r.c : X.teach >= 1 && !d.moved)) return null; q = g.knob(d.rows, d.cols); return [q[0] + 1, q[1] + 2]; }
        if (hand) { for (var b = 0; b < r.r; b++) if (!rowDone(b)) return d.n && X.teach < 2 ? null : [seat(b)[0] + 1, seat(b)[1] + 2]; return null; } if (!(X.teach >= 1 || X.help) || d.moved) return null; if (canCut && !d.cut) return [grip()[0] + 1, grip()[1] + 2]; q = pot(0); return [q[0] + 1, q[1] + 1];
      },
      miss: function () {
        stop(); if (grow) {
          var R = d.rows, C = d.cols; act = { eaten: null }; hidden = false; team.forEach(function (a, i) { a.sp.show(); }); X.say('You made ' + rowsOf(R, C) + '.'); X.draw(); munch(function (i) { return i < R ? Math.min(C, C > r.c && R >= r.r ? r.c : C) : 0; }, C, function () {
            X.say(R < r.r ? (X.solo ? 'Oh no! Some bunnies have no row.' : n1(r.r - R, 'bunny has', 'bunnies have') + ' no row!') : R > r.r ? 'Too many rows. Nobody eats that one!' : C < r.c ? 'Short rows! The bunnies want more.' : 'Long rows! So full, they fall over.');
            team.forEach(function (a, i) { if (i >= R) sad(i); else if (C > r.c) wait(i * 120, function () { go(a, a.x, a.y + 0.6, 380, { hops: 1, high: 5, spin: 180, k: C > r.c + 2 ? 1.9 : null }); }); else if (C < r.c) wait(i * 120, function () { go(a, a.x + 5, a.y, 420, { hops: 2, high: 3, then: function () { fx.note(st, a.x, a.y - 5, '?', '#fff3b0'); } }); }); }); X.draw();
          }); X.later(8000, function () { stop(); X.say(X.askFor()); }); return;
        }
        var n = d.n, k = r.p - n, full = Math.floor(Math.min(n, r.p) / r.c), after = function () {
          act.bad = k > 0; act.sum = X.solo ? null : n1(n, 'seed'); shoot(hand ? 0 : Math.min(n, r.p), function () {
            if (k < 0) { X.say((X.solo ? 'Too many!' : n1(-k, 'seed') + ' too many!') + ' It is a jungle!'); jungle(-k); return; } var hungry = hand ? r.r - team.filter(function (a, i) { return rowDone(i); }).length : r.r - full;
            X.say(X.solo ? 'Oh no! Somebody has no lunch.' : hungry === 1 ? '1 bunny has empty holes. No lunch!' : hungry + ' bunnies have empty holes. No lunch!'); munch(function (i) { return (hand ? rowDone(i) : i < full) ? r.c : 0; }, r.c, function () { }); team.forEach(function (a, i) { if (hand ? !rowDone(i) : i >= full) wait(300 + i * 90, function () { sad(i); }); });
          }); if (hand) { act.fill = function (v) { return d.cells.indexOf(v) >= 0 ? 'plant' : 'bad'; }; X.draw(); }
        };
        if (hand) { act = {}; after(); } else { X.say('Run, bunnies, run!'); sowAll(after); } X.later(hand ? 6400 : 9000, function () { stop(); X.say(X.askFor()); });
      },
      win: function () {
        var end = X.index === X.total - 1, C = r.c, yum = function () { X.say('Crunch, crunch!'); munch(function () { return C; }, C, function () { X.say(end ? 'All the doors are open. Bunny party!' : [n1(r.r, 'happy bunny', 'happy bunnies') + '. Hop!', 'All gone! Not one leaf left.', 'So good! They told their cousins.', 'Lunch is over. When is dinner?'][X.index % 4]); feast(); sound('toot'); team.forEach(function (a, i) { wait(i * 110, function () { fx.boom(st, 'star', a.x, a.y - 3, { n: 7, size: 0.7 }); go(a, a.x, a.y, 620, { hops: 2, high: 7, spin: i % 2 ? 360 : -360 }); }); }); if (end) fx.finale(X, ['#ffd23f', '#ff8fb0', '#8fe0a0', '#ffffff']); }); };
        stop(); hidden = false; if (grow) { act = {}; X.draw(); team.forEach(function (a, i) { var q = seat(i); if (!a.sp.el.classList.contains('sk-hidden')) return; put(a, 8, 84); go(a, q[0], q[1], 460, { hops: 2, high: 8 }); }); X.say(rowsOf(r.r, C) + '. Come and eat!'); wait(720, yum); return; }
        if (hand) { act = { fill: function () { return 'sprout'; } }; X.say('Look, it grows!'); wait(260, function () { shoot(r.p, yum); }); } else { X.say('Run, bunnies, run!'); sowAll(function () { act.sum = (d.cut ? d.cut * C + ' + ' + (r.r - d.cut) * C : r.r + ' × ' + C) + ' = ' + r.p; shoot(r.p, yum); }); }
      }
    };
  };

  // where a finger is, in stage units; and a layer that is live only while the round is
  var spot = function (st, e) { var b = st.el.getBoundingClientRect(), u = b.width / 100; return [(e.clientX - b.left) / u, (e.clientY - b.top) / u]; };
  var layer = function (st, on, place) { var el = document.createElement('div'); el.className = 'lk-touch'; el.setAttribute('aria-hidden', 'true'); el.style.zIndex = 9; st.el.appendChild(el); el.live = function () { return !st.locked && on(); }; var tick = setInterval(function () { if (!el.isConnected) { clearInterval(tick); return; } el.look(); }, 40); el.look = function () { if (place) place(el); el.style.pointerEvents = el.live() ? 'auto' : 'none'; }; el.look(); return el; };
  // a round thing to hold and pull: at() is [x, y, size]
  var hold = function (X, at, on, move, tap) {
    var st = X.stage, down = null, far = false, el = layer(st, on, function (el) { var q = at(); el.style.borderRadius = '50%'; el.style.left = (q[0] - q[2] / 2) + 'cqw'; el.style.top = (q[1] - q[2] / 2) + 'cqw'; el.style.width = el.style.height = q[2] + 'cqw'; });
    el.addEventListener('pointerdown', function (e) { if (!el.live()) return; e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } down = spot(st, e); far = false; }); el.addEventListener('pointermove', function (e) { if (!down || !el.live()) return; var p = spot(st, e); if (!far && Math.hypot(p[0] - down[0], p[1] - down[1]) < 2.5) return; far = true; move(p); });
    ['pointerup', 'pointercancel'].forEach(function (t) { el.addEventListener(t, function () { if (down && !far && t === 'pointerup' && el.live()) tap(); down = null; }); });
  };
  // a finger that goes along: every place on its way counts, also when it is fast
  var finger = function (X, box, on, touch, up) {
    var st = X.stage, at = null, p0 = null, far = false, el = layer(st, on, null); el.style.cssText += ';left:calc(' + box[0] + '*1cqw);top:calc(' + box[1] + '*1cqw);width:calc(' + box[2] + '*1cqw);height:calc(' + box[3] + '*1cqw)';
    el.addEventListener('pointerdown', function (e) { if (!el.live()) return; e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } p0 = at = spot(st, e); far = false; touch(at[0], at[1], true); });
    el.addEventListener('pointermove', function (e) { if (!at || !el.live()) return; var p = spot(st, e); if (!far && Math.hypot(p[0] - p0[0], p[1] - p0[1]) < 1.6) return; far = true; var n = Math.max(1, Math.ceil(Math.hypot(p[0] - at[0], p[1] - at[1]) / 2.5)), i; for (i = 1; i <= n; i++) touch(at[0] + (p[0] - at[0]) * i / n, at[1] + (p[1] - at[1]) * i / n, false); at = p; });
    ['pointerup', 'pointercancel'].forEach(function (t) { el.addEventListener(t, function () { if (at) up(at[0], far); at = null; }); });
  };
})();
