/* Sidekick game shell: clubfair. The club fair on the school lawn (grade 8). It sits on core.js, look.js, pieces.js.
   Every kid carries two facts you can see: a shirt (which row) and maybe a club balloon (which column). So a two-way table is one crowd, sorted twice.
   Two kinds of round:
     table: [12, 8, 4, 6]      the lawn is the table: top left, top right, bottom left, bottom right. The ends of the rows and columns are the totals.
       cards: [['a', 'text'], ['r1', 'text'], ['b']]   the number signs to hang and where they belong. With a text it is a fact, without one the child works it out.
                               places: a b c d (the four corners of the lawn), r1 r2 (row totals), c1 c2 (column totals), all
       trap: ['r1', 'a', 'b']  where the known slip hangs the same signs.        Places without a card are there from the start.
     share: [[12, 20], [4, 10]]   two groups: 12 of 20, 4 of 10. Pull both banners to 100%, then finish the headline: more, just as or less likely.
       load: true              the size of each group has to be picked first (its own total, or everyone at the fair, which is the slip)
       who: ['8th graders', '7th graders'], end: 'to join.', from: 'why each side of the headline reads right'
   Round keys: the ones above; club: ['Nap Club', '😴'], rows: ['8th grade', '7th grade'], cols: ['in the club', 'not in it']; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), balloons (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, sound = K.sound;
  var no = function (t) { K.fail('clubfair', t); };
  var ORANGE = '#ff7a1a', INDIGO = '#4a3fd6', INK = '#14181f', PAPER = '#fffdf6', SHIRT = [ORANGE, INDIGO], FLOOR = ['#ffe0b8', '#d9d6ff'];
  var BALL = ['#f0353f', '#ffc21a', '#1fae5e', '#9b4de0', '#ff6fae', '#23a8f2'], SKIN = ['#8d5a3b', '#f0c3a0', '#c68a5e', '#5e3a26', '#e2ab82'], HAIR = ['#1d1a22', '#3b2419', '#7a3b1b', '#26202e', '#c98a2b'];
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, int = function (v) { return typeof v === 'number' && v % 1 === 0 && v >= 0; };

  // a kid: feet on (x, y), about 7 high. up: arms in the air (0 to 1)
  var kid = function (x, y, s, shirt, i, ball, up) {
    var sk = SKIN[i % 5], hr = HAIR[(i * 3 + 1) % 5], h = (up || 0) * 2.2, o = '<ellipse cx="0" cy=".1" rx="1.900" ry=".45" fill="rgba(20,40,10,.25)"/><g transform="translate(0 ' + (-h).toFixed(2) + ')"><path d="M-1 0v-1.700M1 0v-1.700" stroke="#2b3350" stroke-width="1" stroke-linecap="round"/><path d="M-1.700 -1.300v-1.900q0 -1.500 1.700 -1.500t1.700 1.500v1.900z" fill="' + shirt + '"/>';
    o += up > 0.3 ? '<path d="M-1.500 -3.900l-1.200 -2.300M1.500 -3.900l1.200 -2.300" stroke="' + sk + '" stroke-width=".8" stroke-linecap="round"/>' : '';
    o += (i % 4 === 2 ? '<path d="M-1.700 -5.900q0 3 .5 3.200h2.400q.5 -.2 .5 -3.200z" fill="' + hr + '"/>' : '') + '<circle cx="0" cy="-5.900" r="1.500" fill="' + sk + '"/><path d="M-1.600 -5.800a1.600 1.650 0 0 1 3.200 0q-1.600 -1.300 -3.200 0z" fill="' + hr + '"/>';
    if (ball) o += '<path d="M1.600 -3.300q.9 -2 .5 -4.200" stroke="#5b6472" stroke-width=".22" fill="none"/><ellipse cx="2.100" cy="-9.100" rx="1.550" ry="1.850" fill="' + ball + '"/><ellipse cx="1.600" cy="-9.700" rx=".4" ry=".6" fill="#fff" opacity=".7"/>';
    return '<g transform="translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') scale(' + s.toFixed(2) + ')">' + o + '</g></g>';
  };
  // a club booth: a striped roof over a table
  var booth = function (x, y, s, c, e) { var i, o = '<rect x="-7" y="-9" width=".8" height="9" fill="#b9c2cf"/><rect x="6.200" y="-9" width=".8" height="9" fill="#b9c2cf"/><rect x="-6.400" y="-4" width="12.800" height="4" rx=".5" fill="' + P.dark(c, 0.12) + '"/><rect x="-7" y="-4.600" width="14" height="1.100" rx=".4" fill="#fff"/>'; for (i = 0; i < 6; i++) o += '<path d="M' + (-8 + i * 2.67).toFixed(2) + ' -9.200l' + (i < 3 ? 0.7 : i > 2 ? 0.2 : 0.4) + ' -3.600h2.400l' + (i < 3 ? 0.1 : 0.400) + ' 3.600a1.330 1.200 0 0 1 -2.670 0z" fill="' + (i % 2 ? '#ffffff' : c) + '"/>'; return P.at(x, y, s, o + (e ? D.pic(e, 0, -6.700, 4) : '')); };

  var T = K.look('clubfair', { sound: 'wood|2', fx: 'bell', host: '📣', sleek: { bg: ['#d9f0bf', '#8ecb86'], acc: ORANGE, acc2: INDIGO, light: true, pattern: 'none', crew: { style: 'braids', gear: 'none', skin: '#8d5a3b', top: INDIGO } }, art: function (p) {
    var T2 = p.T, cover = T2 < 120, sky = P.grad(['#7fd0f5', '#d8f3ff']), wall = P.grad(['#f6c9a0', '#e79f77']), lawn = P.grad(['#a5dc7c', '#5fb565']), y = cover ? 40 : 47, i, s = sky.def + wall.def + lawn.def + D.rect(0, 0, 100, y + 4, sky.url);
    s += P.cloud(18, cover ? 8 : 13, 1.1) + P.cloud(80, cover ? 6 : 17, 0.9) + D.rect(4, y - 23, 92, 24, wall.url) + D.rect(2, y - 25, 96, 3, '#c4694c', 0.6) + D.rect(40, y - 33, 20, 34, wall.url) + D.poly([[38, y - 32.500], [50, y - 40], [62, y - 32.500]], '#c4694c') + D.circ(50, y - 28, 3.400, '#fffdf6', 'stroke="#c4694c" stroke-width=".8"') + D.line(50, y - 28, 50, y - 30.300, INK, 0.5) + D.line(50, y - 28, 51.500, y - 27.300, INK, 0.5);
    for (i = 0; i < 10; i++) if (i !== 4 && i !== 5) s += D.rect(7.500 + i * 8.900, y - 18, 5, 8, '#8fd3f0', 0.6, 'stroke="#fffdf6" stroke-width=".8"') + D.line(10 + i * 8.900, y - 18, 10 + i * 8.900, y - 10, '#fffdf6', 0.5);
    s += D.rect(0, y, 100, T2 - y, lawn.url); for (i = 0; i < 6; i++) s += D.poly([[i * 18 - 4, y], [i * 18 + 5, y], [i * 26 - 16, T2], [i * 26 - 32, T2]], '#ffffff', 'opacity=".09"');
    s += P.bush(4, y + 2.500, 1, '#4fa35a') + P.bush(96, y + 2.500, 1, '#4fa35a') + P.tree(1, y + 1, 1.200, '#4fa35a') + P.tree(99, y + 1, 1.200, '#4fa35a');
    if (cover) { s += booth(17, y + 12, 1.300, ORANGE, '😴') + booth(83, y + 12, 1.300, INDIGO, '🧦'); for (i = 0; i < 7; i++) s += kid([6, 13, 27, 72, 79, 89, 95][i], y + 15 + i % 2 * 2, 1.05, SHIRT[i % 2], i, i % 3 ? BALL[i % 6] : '', i % 2); s += P.bunting(0, 3, 100, 14, [ORANGE, '#ffc21a', INDIGO, '#1fae5e', '#ff6fae']); }
    else s += P.bunting(0, 23.500, 74, 12, [ORANGE, '#ffc21a', INDIGO, '#1fae5e', '#ff6fae']) + D.rect(73, 26, 26.500, 6, 'rgba(255,255,255,.86)', 3);
    return s;
  } });

  // ---- the lawn: four corners, and the ends where the totals hang
  var RX = [15.500, 48.500], RY = [33.500, 60], RW = 32, RH = 25.500, EX = 82, EY = 87;
  var SPOT = { a: [RX[0] + 6.200, RY[0] + 5.400], b: [RX[1] + 6.200, RY[0] + 5.400], c: [RX[0] + 6.200, RY[1] + 5.400], d: [RX[1] + 6.200, RY[1] + 5.400], r1: [90, RY[0] + 14.500], r2: [90, RY[1] + 14.500], c1: [RX[0] + 16, 92.500], c2: [RX[1] + 16, 92.500], all: [90, 92.500] };
  var AREA = { a: [RX[0], RY[0], RW, RH], b: [RX[1], RY[0], RW, RH], c: [RX[0], RY[1], RW, RH], d: [RX[1], RY[1], RW, RH], r1: [EX, RY[0], 16, RH], r2: [EX, RY[1], 16, RH], c1: [RX[0], EY, RW, 11], c2: [RX[1], EY, RW, 11], all: [EX, EY, 16, 11] };
  var ALL = ['a', 'b', 'c', 'd', 'r1', 'r2', 'c1', 'c2', 'all'], inside = function (p) { return p.length === 1; };
  var truth = function (t) { return { a: t[0], b: t[1], c: t[2], d: t[3], r1: t[0] + t[1], r2: t[2] + t[3], c1: t[0] + t[2], c2: t[1] + t[3], all: t[0] + t[1] + t[2] + t[3] }; };
  var same = function (u, v) { return ALL.every(function (p) { return u[p] === v[p]; }); };
  var LINES = { r1: ['a', 'b'], r2: ['c', 'd'], c1: ['a', 'c'], c2: ['b', 'd'] };
  // where kid number i of n stands in a corner of the lawn: right of the sign first, then the rows in front
  var seats = {}, plan = function (n) { if (seats[n]) return seats[n]; var g, f, m, k; for (g = 4.700; g > 1.900; g -= 0.1) { f = Math.floor(26 / g) + 1; m = Math.floor(16 / g) + 1; if (f + 2 * m >= n) break; } if (n < 7) return (seats[n] = { g: 4.300, k: [n, 0, 0], h: 7, s: 1 }); var a = Math.min(f, Math.max(Math.ceil(n * 0.56), n - 2 * m)), rest = n - a, two = rest > m; k = [a, two ? Math.ceil(rest / 2) : rest, two ? Math.floor(rest / 2) : 0]; return (seats[n] = { g: g, k: k, h: two ? 5.700 : 7.700, s: clamp(g / 4.300, 0.62, 1) }); };
  var stand = function (p, i, n) { var A = AREA[p], q = plan(n), row = i < q.k[2] ? 2 : i < q.k[2] + q.k[1] ? 1 : 0, j = row === 2 ? i : row === 1 ? i - q.k[2] : i - q.k[2] - q.k[1]; return { x: A[0] + RW - 2.800 - (q.k[row] - 1 - j) * q.g - (row % 2 ? q.g * 0.4 : 0), y: A[1] + RH - 1.700 - row * q.h, s: q.s }; };

  // one steady motion, about 30 pictures a second. A new touch stops it
  var run = function (X, ms, step, done) { if (fx.calm) { step(1); if (done) done(); return; } var t0 = null, seen = 0, mine = X.wave, tick = function (t) { if (!X.stage.el.isConnected || mine !== X.wave) return; if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / ms); if (t - seen > 30 || k === 1) { seen = t; step(k); } if (k < 1) window.requestAnimationFrame(tick); else if (done) done(); }; window.requestAnimationFrame(tick); };
  var VERD = { more: 'more likely', same: 'just as likely', less: 'less likely' }, cmp = function (x, y) { return Math.abs(x - y) < 1e-9 ? 'same' : x > y ? 'more' : 'less'; };
  var low = function (t) { return t.charAt(0).toLowerCase() + t.slice(1); };
  var pct = function (g) { return K.nice(g[0] / g[1] * 100); }, tidy = function (v) { return (v % 1 ? v.toFixed(1) : v) + '%'; };

  S.shell.add('clubfair', function (spec) {
    return K.build('clubfair', spec, {
      picks: ['🔴', '🟡', '🟢', '🟣', '🩷', '🩵'], pickKey: 'balloons', pickLabel: 'Pick this balloon color', lines: ['Pick the balloon color. Club members get a balloon.', 'One crowd, two questions. Tap the megaphone 3 times.'], intro: 'Pick a balloon color. Then sort the crowd.',
      hostLabel: 'The student council president', emoji: '📣', done: 'Best club fair in years.', last: 'Last club. No help this time.', askSize: 4, cheerAt: [50, 111], height: function () { return 124; },
      read: function (o, nm) {
        var r = { club: o.club || ['Nap Club', '😴'], rows: o.rows || ['8th grade', '7th grade'], cols: o.cols || ['in the club', 'not in it'] }, i;
        if (o.share) {
          r.kind = 'share'; r.g = o.share; r.load = !!o.load; r.who = o.who || ['8th graders', '7th graders']; r.end = o.end || 'to join.'; if (!Array.isArray(o.share) || o.share.length !== 2 || !o.share.every(function (q) { return int(q[0]) && int(q[1]) && q[0] <= q[1] && q[1] > 1 && q[1] <= 50; })) no(nm + ' needs `share`: [[part, whole], [part, whole]], wholes up to 50');
          r.sum = r.g[0][1] + r.g[1][1]; r.ans = cmp(r.g[0][0] / r.g[0][1], r.g[1][0] / r.g[1][1]); r.count = cmp(r.g[0][0], r.g[1][0]); r.p = r.g.map(pct); if (r.p.some(function (v) { return v % 1; })) no(nm + ': the shares must come out as whole percents'); r.nat = r.load ? [r.g[0][1], r.g[1][1], r.sum] : r.g.map(function (q) { return q[1]; }); r.u = 62 / Math.max.apply(null, r.nat); return r;
        }
        r.kind = 'table'; if (!Array.isArray(o.table) || o.table.length !== 4 || !o.table.every(int)) no(nm + ' needs `table` (4 counts) or `share`'); r.v = truth(o.table); if (!Array.isArray(o.cards) || o.cards.length < 3 || o.cards.length > 6 || !Array.isArray(o.trap) || o.trap.length !== o.cards.length) no(nm + ' needs 3 to 6 `cards` and a `trap` with as many places');
        r.cards = o.cards.map(function (c) { if (ALL.indexOf(c[0]) < 0) no(nm + ': no place called ' + c[0]); return { p: c[0], n: r.v[c[0]], t: c[1] || '' }; }); r.free = r.cards.map(function (c) { return c.p; }); if (r.free.slice().sort().join() !== o.trap.slice().sort().join()) no(nm + ': `trap` must use the same places as `cards`');
        r.slip = truth(o.table); o.trap.forEach(function (p, j) { r.slip[p] = r.cards[j].n; }); r.trapAt = o.trap; if (same(r.slip, r.v)) no(nm + ': the trap is the same table'); r.max = Math.max.apply(null, o.table); if (r.v.all > 60) no(nm + ': 60 kids at most'); r.cue = ''; return r;
      },
      data: function (G) { var r = G.r, v = {}; if (r.kind === 'share') return { whole: r.load ? [0, 0] : r.g.map(function (q) { return q[1]; }), len: [0, 0], say: '' }; ALL.forEach(function (p) { v[p] = r.free.indexOf(p) < 0 ? r.v[p] : -1; }); return { v: v }; },
      say: function (G) { var r = G.r; return r.kind === 'share' ? (r.load ? 'First, how big is each group? Drag its number to the banner. Then pull both to 100%.' : 'Pull both banners to the 100% pole. Then finish the headline.') : 'Drag each sign to its place on the lawn. Totals hang at the ends.'; },
      ask: function (G) { var r = G.r; return r.kind === 'share' ? 'Are ' + low(r.who[0]) + ' and ' + low(r.who[1]) + ' just as likely ' + r.end.replace('.', '') + '?' : r.cue || 'Hang every sign.'; },
      action: function (G) { return G.r.kind === 'share' ? 'Print it' : 'Do the wave'; },
      win: function (G) { var r = G.r; return r.kind === 'share' ? tidy(r.p[0]) + ' and ' + tidy(r.p[1]) + (r.ans === 'same' ? '. Same share, so no link.' : '. Different shares, so there is a link.') : 'Every row and every column adds up to its total.'; },
      why: function (G) { var r = G.r; return r.kind === 'share' ? (r.load ? 'Each banner is one group. Use that group’s own total, not everyone at the fair.' : r.g[0][0] + ' and ' + r.g[1][0] + ' are counts from different sized groups. Pull both to 100% first.') : 'A total counts a whole row or a whole column. It hangs at the end, never inside.'; },
      steps: function (G, slip) {
        var r = G.r, out = []; if (r.kind === 'table') return r.cards.map(function (c, i) { return { drag: 's' + i, to: slip ? r.trapAt[i] : c.p }; });
        if (r.load) [0, 1].forEach(function (i) { out.push({ drag: slip ? 'n2' : 'n' + i, to: 'size' + i }); });
        if (!slip || r.load) [0, 1].forEach(function (i) { out.push({ tap: 'pull' + i, times: pulls(r, slip ? r.sum : r.g[i][1]) }); }); out.push({ drag: 'v_' + (slip ? r.count : r.ans), to: 'blank' }); return out;
      },
      how: function (G) { var r = G.r, k; if (r.kind === 'table') return ['A shirt picks the row. A balloon picks the column.', { at: 1, say: 'Drag each number to the kids it counts.' }, { at: 2, say: 'The ends say how many in all.' }]; k = (r.load ? 2 : 0); return ['One tile is one kid. A balloon means joined.', { at: Math.max(1, k), say: 'Pull both banners to the pole. That is 100%.' }, { at: k + pulls(r, r.g[0][1]) + pulls(r, r.g[1][1]), say: 'Now finish the headline.' }]; },
      lesson: function (G) {
        var r = G.r, out = [], met = {}, v = r.v, nm = { r1: r.rows[0], r2: r.rows[1], c1: r.cols[0], c2: r.cols[1] };
        if (r.kind === 'share') { var k = pulls(r, r.g[0][1]), j = pulls(r, r.g[1][1]), b = r.load ? 2 : 0; if (r.load) out.push(r.who[0] + ': ' + r.g[0][0] + ' joined, ' + (r.g[0][1] - r.g[0][0]) + ' did not. ' + r.g[0][1] + ' in all.'); out.push({ at: b, say: r.g[0][1] + ' kids and ' + r.g[1][1] + ' kids are not a fair race. Make both 100%.' }); out.push({ at: b + k, say: r.g[0][0] + ' of ' + r.g[0][1] + ' is ' + tidy(r.p[0]) + '.' }); out.push({ at: b + k + j, say: r.g[1][0] + ' of ' + r.g[1][1] + ' is ' + tidy(r.p[1]) + '. ' + (r.ans === 'same' ? 'Same share: no link.' : 'Not the same share: a link.') }); return out; }
        r.cards.forEach(function (c, i) {
          var p = c.p, k2 = p === 'all' ? 'all' : inside(p) ? (c.t ? 'fact' : 'rest') : p.charAt(0), L = LINES[p], t = ''; if (met[k2] || out.length > 3) return; met[k2] = true;
          if (L) t = (p.charAt(0) === 'r' ? 'Across: ' : 'Down: ') + nm[p] + '. ' + v[L[0]] + ' + ' + v[L[1]] + ' = ' + c.n + '. It hangs at the end.'; if (k2 === 'all') t = 'Everyone goes in the corner: ' + c.n + '.';
          if (k2 === 'fact') t = c.n + ' has two facts: ' + r.rows[p === 'a' || p === 'b' ? 0 : 1] + ', ' + r.cols[p === 'a' || p === 'c' ? 0 : 1] + '. Find the spot with both.'; if (k2 === 'rest') { var q = p === 'a' || p === 'b' ? 'r1' : 'r2', o2 = LINES[q][0] === p ? LINES[q][1] : LINES[q][0]; t = 'The row has ' + v[q] + '. ' + v[o2] + ' are next door. ' + v[q] + ' − ' + v[o2] + ' = ' + c.n + '.'; }
          out.push({ at: i, say: t });
        }); return out;
      },
      check: function (r, d) { return r.kind === 'table' ? same(d.v, r.v) : d.say === r.ans && d.len[0] === 1 && d.len[1] === 1 && d.whole[0] === r.g[0][1] && d.whole[1] === r.g[1][1]; },
      trap: function (r, d) { return r.kind === 'table' ? same(d.v, r.slip) : d.say === r.count && (r.load ? d.whole[0] === r.sum && d.whole[1] === r.sum : d.len[0] < 1 && d.len[1] < 1); },
      ready: function (r, d) { return r.kind === 'table' ? ALL.every(function (p) { return d.v[p] >= 0; }) : !!d.say && d.whole[0] > 0 && d.whole[1] > 0; },
      scene: function (X) { return X.r.kind === 'share' ? share(X) : table(X); }
    });
  });
  // how many taps bring a banner of n kids to the pole (a tap pulls a quarter)
  var pulls = function (r, n) { return Math.max(1, Math.ceil((1 - n * r.u / 78) / 0.25 - 1e-6)); };

  // the warm-up: one crowd. Tap 1: they look up. Tap 2: club members left, the others right. Tap 3: 8th grade up, 7th grade down. That is the table
  var opening = function (X, V) {
    var st = X.stage, taps = 0, k = 1, N = 26, who = [], i, seed = 7, rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, n = [0, 0, 0, 0];
    for (i = 0; i < N; i++) { var g = i % 5 < 3 ? 0 : 1, c = (i * 7 + 2) % 10 < (g ? 4 : 6) ? 0 : 1, q = g * 2 + c; who.push({ g: g, c: c, q: q, j: n[q]++, x: 12 + (i * 37 % 100) * 0.76, y: 46 + (i * 23 % 40) }); }
    var at = function (w, t) { var a = [w.x, w.y]; if (t === 0 || t === 1) return a; if (t === 2) return [(w.c ? 56 : 8) + (w.x - 12) * 0.46, w.y]; return [(w.c ? 56 : 10) + (w.j % 5) * 7.400, (w.g ? 75 : 52) + Math.floor(w.j / 5) * 9]; };
    X.play({ html: '<svg viewBox="0 0 20 16"><path d="M2 6l10 -5v14l-10 -5z" fill="#ff7a1a"/><path d="M12 1q5 2 5 7t-5 7z" fill="#ffb37a"/><rect x="0" y="5.600" width="3" height="4.800" rx="1" fill="#4a3fd6"/><path d="M4 11l1.600 4.400h2.400l-1 -3.400z" fill="#4a3fd6"/></svg>', w: 30, h: 24, x: 50, y: 107, label: 'The megaphone', hand: [58, 112], onTap: function (t) { taps = t; k = 0; sound('toot'); fx.boom(st, 'ring', 60, 100, { colors: [ORANGE], size: 1 + t * 0.3 }); run(X, 520, function (f) { k = f * f * (3 - 2 * f); X.draw(); }); } });
    return function () {
      var s = D.rect(3, 32, 94, 62, 'rgba(255,255,255,.18)', 3, 'stroke="#ffffff" stroke-width=".9" stroke-dasharray="3 1.500"'), b = BALL[X.memo.kind], list = who.map(function (w, j) { var a = at(w, Math.max(0, taps - 1)), z = at(w, taps); return { w: w, j: j, x: a[0] + (z[0] - a[0]) * k, y: a[1] + (z[1] - a[1]) * k }; }).sort(function (u, v) { return u.y - v.y; });
      if (taps >= 2) s += D.line(50, 33, 50, 93, '#ffffff', 1.200) + D.text(26, 38, 'balloon', 4.200, INK, 'middle', '#ffffff') + D.text(74, 38, 'no balloon', 4.200, INK, 'middle', '#ffffff'); if (taps >= 3) s += D.line(4, 64, 96, 64, '#ffffff', 1.200);
      list.forEach(function (q) { s += kid(q.x, q.y, 1.150, SHIRT[q.w.g], q.j, q.w.c ? '' : b, taps === 1 ? 1 - k : k < 1 ? 0.5 * Math.abs(Math.sin(k * 9 + q.j)) : 0); }); return s;
    };
  };
  // pennants at the bottom: one for every club that has opened
  var CLUBS = function (X) { var s = '', l = X.memo.open || [], i; for (i = 0; i < l.length; i++) s += D.poly([[4 + i * 9, 118], [12 + i * 9, 118], [8 + i * 9, 124.500]], [ORANGE, '#ffc21a', INDIGO, '#1fae5e', '#ff6fae'][i % 5]) + D.pic(l[i], 8 + i * 9, 120.300, 3.600); return s + (l.length ? D.line(0, 118, 5 + l.length * 9, 118, '#7a5a3a', 0.4) : ''); };
  var opened = function (X) { X.memo.open = (X.memo.open || []).slice(0, X.index).concat([X.r.club[1]]); };

  // ==================================================================== hang the signs of a two-way table
  var table = function (X) {
    var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 100, 3, true), first = opening(X, V), n = r.cards.length, cur = 0, wave = null, hop = null, bad = '', where = {}, sp = [], C = function () { return BALL[X.memo.kind]; };
    var home = function (i) { return [50 + (i - (n - 1) / 2) * Math.min(18, 94 / n), 108.500]; };
    var face = function (c, on) { return '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;border-radius:2.200cqw;background:' + (c.t ? '#ffffff' : '#fff3c9') + ';border:.6cqw solid ' + (on ? ORANGE : '#14181f') + ';box-shadow:0 .8cqw 0 rgba(20,24,31,.35);font:700 5.400cqw/1 Lexend,sans-serif;color:#14181f">' + c.n + '</div>'; };
    var cue = function () { var c = r.cards[cur], left = r.cards.some(function (q, i) { return where[i] == null; }); r.cue = !left ? 'All signs are up. Do the wave to check them.' : !c ? '' : c.t || (n === r.cards.filter(function (q) { return !q.t; }).length ? 'Rows go across, columns go down. Which one adds up to ' + c.n + '?' : 'No clue on this one. Where does ' + c.n + ' make things add up?'); };
    var sync = function () { ALL.forEach(function (p) { if (r.free.indexOf(p) >= 0) d.v[p] = -1; }); var i; for (i = 0; i < n; i++) if (where[i]) d.v[where[i]] = r.cards[i].n; d.moved = Object.keys(where).some(function (k) { return where[k]; }); if (where[cur]) { for (i = 0; i < n; i++) if (!where[i]) { cur = i; break; } } cue(); };
    var changed = function () { if (X.won()) return; X.wave += 1; wave = null; hop = null; bad = ''; sync(); X.say(X.askFor()); X.draw(); };
    r.free.forEach(function (p) { var A = AREA[p]; var z = st.zone({ id: p, x: A[0], y: A[1], w: A[2], h: A[3], look: 'ghost', layout: 'free', capacity: 1, swap: true, accepts: 'sign', showLabel: false, label: inside(p) ? 'A spot on the lawn' : 'A total', z: 6, onDrop: function (q) { q.moveTo(SPOT[p][0], SPOT[p][1]); sound('chop'); fx.boom(st, 'dust', SPOT[p][0], SPOT[p][1] + 5, { n: 8, colors: ['#ffffff', '#d8f0c0'] }); } }); X.g({ hide: function () { z.el.style.display = 'none'; }, show: function () { z.el.style.display = ''; } }); });
    r.cards.forEach(function (c, i) { var h = home(i), q = st.sprite({ id: 's' + i, html: face(c), w: 12.500, h: 10, x: h[0], y: h[1], z: 12, drag: true, kind: 'sign', label: 'Sign ' + c.n + (c.t ? '. ' + c.t : '') }); sp.push(X.g(q)); q.el.addEventListener('pointerdown', function () { if (X.won() || !X.started() || cur === i) return; cur = i; cue(); X.say(X.askFor()); X.draw(); }); });
    st.on('change', function () { if (!X.started() || X.won()) return; var now = {}, diff = false; sp.forEach(function (q, i) { now[i] = q.zone || null; if ((where[i] || null) !== now[i]) diff = true; }); if (diff) { where = now; changed(); } });
    cue(); if (X.step() === 2) X.say(X.askFor());
    // tap a spot and its kids cheer
    ['a', 'b', 'c', 'd'].forEach(function (p) { var A = AREA[p]; cheerAt(p, A); });
    function cheerAt(p, A) { K.touch(st, { x: A[0] + 13, y: A[1] + 11, w: RW - 14, h: RH - 12, z: 4, on: function () { return X.started() && !X.won() && !wave && !hop && d.v[p] > 0; }, tap: function () { X.wave += 1; bad = ''; sound('toot'); run(X, 620, function (k) { hop = k < 1 ? { p: p, k: k } : null; V.set(lawn() + CLUBS(X)); }); return ''; } }); }

    var crowd = function (p, val) { // the kids of one corner. A fact brings its own kids, so a sign in the odd corner shows
      var i, s = '', card = null, k, g = p === 'a' || p === 'b' ? 0 : 1, c = p === 'a' || p === 'c' ? 0 : 1, m = Math.min(val, 40); for (k in where) if (where[k] === p) card = r.cards[k];
      var from = card && card.t ? card.p : p; for (i = 0; i < m; i++) { var q = stand(p, i, m), gg = g, cc = c, up = 0; if (from.length === 1) { gg = from === 'a' || from === 'b' ? 0 : 1; cc = from === 'a' || from === 'c' ? 0 : 1; } else { gg = from === 'r1' ? 0 : from === 'r2' ? 1 : i % 2; cc = from === 'c1' ? 0 : from === 'c2' ? 1 : i * 7 % 3 ? 1 : 0; }
        if (hop) up = hop.p === p ? Math.abs(Math.sin(hop.k * 9.400 + i)) * (1 - hop.k * 0.5) : 0; else if (wave) { var w = wave.dir === 'r' ? (q.x - 14) / 68 : (q.y - 34) / 52; up = clamp(1 - Math.abs(w - wave.k * 1.15 + 0.05) * 7, 0, 1); } else if (X.won() && !fx.calm) up = (i + X.index) % 3 ? 0.35 : 0.8; s += kid(q.x, q.y, q.s, SHIRT[gg], i + g * 3 + c * 7, cc ? '' : C(), up); } return s;
    };
    var counted = function (line) { var t = 0; LINES[line].forEach(function (p) { var m = d.v[p], i; for (i = 0; i < m; i++) { var q = stand(p, i, m), w = line.charAt(0) === 'r' ? (q.x - 14) / 68 : (q.y - 34) / 52; if (w <= wave.k * 1.15 - 0.05) t += 1; } }); return wave.k >= 1 ? LINES[line].reduce(function (a, p) { return a + d.v[p]; }, 0) : t; };
    var plate = function (p, given) { var A = SPOT[p]; return D.rect(A[0] - 6.200, A[1] - 5, 12.400, 10, given ? '#e9edf2' : 'rgba(255,255,255,.35)', 2, given ? 'stroke="#8b95a5" stroke-width=".5"' : 'stroke="' + (inside(p) ? '#5b6472' : '#ffffff') + '" stroke-width=".7" stroke-dasharray="1.600 1.200"') + (given ? K.txt(A[0], A[1] + 1.900, d.v[p], 5.200, '#3a4352') : ''); };
    var lawn = function () {
      var s = D.rect(1, 25.400, 98, 73.200, '#4f9e58', 2.400, 'opacity=".55"'), i, done = X.won() && !wave;
      // names: the two questions, and "in all" at both ends
      [0, 1].forEach(function (c) { s += D.rect(RX[c], 26.400, RW, 6.200, '#ffffff', 1.400) + (c ? '' : '<g transform="translate(' + (RX[c] + 2.900) + ' 31.200) scale(.46)"><ellipse cx="0" cy="-4.600" rx="3" ry="3.500" fill="' + C() + '"/><path d="M0 -1v2.600" stroke="#5b6472" stroke-width=".5"/></g>') + K.txt(RX[c] + (c ? 16 : 18), 30.700, r.cols[c], Math.min(3.600, 43 / r.cols[c].length), INK); });
      [0, 1].forEach(function (g) { var w = r.rows[g].split(' '); s += D.rect(2, RY[g], 12.600, RH, SHIRT[g], 1.400) + w.map(function (t, k) { return K.txt(8.300, RY[g] + RH / 2 + 1.200 + (k - (w.length - 1) / 2) * 4.400, t, Math.min(3.800, 19 / t.length), '#ffffff'); }).join(''); });
      s += K.txt(90, 31, 'in all', 3.700, '#ffffff') + K.txt(8.300, 93.800, 'in all', 3.700, '#ffffff');
      ['a', 'b', 'c', 'd'].forEach(function (p) { var A = AREA[p]; s += D.rect(A[0], A[1], RW, RH, FLOOR[p === 'a' || p === 'b' ? 0 : 1], 1.200) + D.rect(A[0] + 0.7, A[1] + 0.7, RW - 1.400, RH - 1.400, 'none', 0.9, 'stroke="#ffffff" stroke-width=".7"'); });
      ['r1', 'r2', 'c1', 'c2', 'all'].forEach(function (p) { var A = AREA[p]; s += D.rect(A[0], A[1], A[2], A[3], p === 'all' ? '#14181f' : '#2f7d49', 1.400); });
      ALL.forEach(function (p) { s += plate(p, r.free.indexOf(p) < 0); });
      ['a', 'b', 'c', 'd'].forEach(function (p) { if (d.v[p] > 0) s += crowd(p, d.v[p]); if (d.v[p] === 0) s += K.txt(AREA[p][0] + 21, AREA[p][1] + 13.500, 'nobody', 3.600, '#6b6f7c'); });
      // the wave counts, and each end compares with its sign
      ['r1', 'r2', 'c1', 'c2'].forEach(function (p) { var A = SPOT[p], row = p.charAt(0) === 'r', on = wave && wave.dir === p.charAt(0), was = done || (wave && wave.dir === 'c' && row); if (on || bad === p || was) { var t = on ? counted(p) : LINES[p].reduce(function (a, q) { return a + d.v[q]; }, 0); s += D.rect(A[0] + (row ? -6.500 : 7), A[1] + (row ? -12.300 : -3.400), row ? 13 : 8.500, row ? 6 : 6.800, bad === p ? '#ff7a1a' : was ? '#1fae5e' : '#ffffff', 1.200, bad === p ? 'class="k-glow"' : '') + K.txt(A[0] + (row ? 0 : 11.200), A[1] + (row ? -7.800 : 1.500), t, 4.300, bad === p || was ? '#ffffff' : INK); } });
      return s;
    };
    // the first sign that hangs in the odd place, and one line about it
    var why = function () {
      var i, p, c, L; for (i = 0; i < n; i++) { c = r.cards[i]; p = where[i]; if (p === c.p || r.v[p] === c.n) continue; if (c.t && inside(p) && !inside(c.p)) return [p, c.n + ' is a total. It counts a whole ' + (c.p.charAt(0) === 'c' ? 'column' : c.p === 'all' ? 'fair' : 'row') + ', so it hangs at an end.']; if (c.t && !inside(p) && inside(c.p)) return [p, c.n + ' has two facts, so it goes inside, where both are true.']; if (c.t && inside(p)) return [p, 'Those ' + c.n + ' kids stand out here. Check the shirts and the balloons.']; if (c.t) return [p, 'Row or column? Read who ' + c.n + ' counts.']; }
      for (L in LINES) if (d.v[LINES[L][0]] + d.v[LINES[L][1]] !== d.v[L]) return [L, 'This ' + (L.charAt(0) === 'r' ? 'row' : 'column') + ' has ' + d.v[LINES[L][0]] + ' + ' + d.v[LINES[L][1]] + ' kids. The sign says ' + d.v[L] + '.']; return ['all', 'Two signs are in each other’s place.'];
    };
    var off = function (dir) { var l; for (l in LINES) if (l.charAt(0) === dir && d.v[LINES[l][0]] + d.v[LINES[l][1]] !== d.v[l]) return l; return ''; };
    var go = function (good) {
      bad = ''; hop = null; wave = { dir: 'r', k: 0 }; sound('tick'); run(X, 1500, function (k) { wave = { dir: 'r', k: k }; V.set(lawn() + CLUBS(X)); }, function () {
        var b = off('r'), w = good ? null : why(); if (b) { wave = null; bad = b; end(w); return; } sound('ding'); wave = { dir: 'c', k: 0 }; run(X, 1300, function (k) { wave = { dir: 'c', k: k }; V.set(lawn() + CLUBS(X)); }, function () { wave = null; b = off('c'); bad = b; if (good) { X.draw(); sound('ding'); fx.boom(st, 'confetti', 50, 60, { n: 46, colors: [ORANGE, INDIGO, C(), '#ffffff'] }); X.say(X.index === X.total - 1 ? 'Five clubs. Zero lost kids. A new record.' : ['Nobody lost. The Nap Club slept through it.', 'Doors open. Snacks ran out in four minutes.', 'Every head counted, every head once.', 'The teachers want a club now.'][X.index % 4]); } else end(w); });
      });
    };
    var end = function (w) { sound('no'); fx.shake(st, 0.8); if (w) X.say(w[1]); X.draw(); };
    return {
      draw: function () { if (!X.started()) { V.set(first()); return; } sp.forEach(function (q, i) { var on = i === cur && !where[i] && !X.won(), f = face(r.cards[i], on); if (q.__f !== f) { q.__f = f; q.set({ html: f, w: 12.500, h: 10 }); } }); V.set(lawn() + CLUBS(X)); X.go(X.won() || sp.every(function (q, i) { return where[i]; }) ? [50, 107.5, 70, 12.5] : null, 'Do the wave'); },   // the tray is empty: the button takes its place
      begin: function () { cue(); X.say(X.askFor()); },
      point: function () { if (X.teach < 1 && !X.help) return null; if (where[cur]) return null; var h = home(cur); return X.teach >= 2 || !d.moved || X.help ? [h[0] + 1, h[1] + 3] : null; },
      miss: function () { X.say('Here comes the wave. Watch the counters.'); go(false); if (fx.calm) X.say(why()[1]); },
      win: function () { opened(X); X.say('Here comes the wave.'); go(true); if (X.index === X.total - 1) fx.finale(X, [ORANGE, INDIGO, C(), '#ffffff']); }
    };
  };

  // ==================================================================== pull two groups to the same length, then write the headline
  var share = function (X) {
    var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 100, 3, true), first = opening(X, V), x0 = 11, W = 78, BY = [50.100, 80.400], print = null, C = function () { return BALL[X.memo.kind]; }, grab = [0, 0];
    var live = function () { return X.started() && !X.won(); }, nat = function (j) { return d.whole[j] * r.u / W; }, len = function (j) { return d.len[j] || nat(j); }, hooked = function (j) { return d.len[j] === 1; };
    var touch = function () { X.wave += 1; print = null; d.moved = true; };
    var pull = function (j, v) { var was = d.len[j]; if (!d.whole[j]) { sound('no'); return; } v = clamp(v, nat(j), 1); if (v > 0.965) v = 1; d.len[j] = v; if (v === 1 && was !== 1) { sound('ding'); fx.boom(st, 'spark', x0 + W, BY[j], { n: 16, colors: [SHIRT[j], '#ffffff'] }); fx.note(st, x0 + W * d.whole[j] * 0 + W * r.g[j][0] / d.whole[j], BY[j] - 14, tidy(K.nice(Math.round(r.g[j][0] / d.whole[j] * 1000) / 10)), '#ffffff'); } };
    [0, 1].forEach(function (j) {
      K.hot(X, 'pull' + j, 93.500, BY[j] - 4, 11, 17, 'Pull the ' + r.who[j] + ' banner to the pole', function () { touch(); if (d.whole[j]) { pull(j, len(j) + 0.25); if (d.len[j] < 1) sound('pop'); } else sound('no'); });
      K.touch(st, { x: 2, y: BY[j] - 12, w: 85.500, h: 18, z: 11, dir: 'h', on: function () { return live() && d.whole[j] > 0 && !hooked(j); }, at: function () { return [x0 + len(j) * W + 1, BY[j] + 1.600]; }, value: function () { return -1; }, relative: true, start: function (p) { grab = [p[0], len(j)]; }, want: function (px) { return grab[1] + (px - grab[0]) / W * 1.150; }, set: function (v) { var a = len(j); touch(); pull(j, v); if (Math.abs(len(j) - a) > 0.02) sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
      if (r.load) { var z = st.zone({ id: 'size' + j, x: 2, y: BY[j] - 20, w: 96, h: 28, look: 'ghost', layout: 'free', accepts: 'size', showLabel: false, label: 'The ' + r.who[j] + ' banner', z: 7, onDrop: function (q) { if (!live()) { q.home(); return; } touch(); d.whole[j] = r.nat[+q.id.slice(1)]; d.len[j] = 0; q.home(); sound('chop'); X.say(X.askFor()); X.draw(); } }); gate(z); }
    });
    function gate(z) { X.g({ hide: function () { z.el.style.display = 'none'; }, show: function () { z.el.style.display = ''; } }); }
    gate(st.zone({ id: 'blank', x: 2, y: 90.500, w: 96, h: 16, look: 'ghost', layout: 'free', accepts: 'verdict', showLabel: false, label: 'The blank in the headline', z: 7, onDrop: function (q) { if (!live()) { q.home(); return; } touch(); d.say = q.id.slice(2); q.home(); sound('chop'); X.say(X.askFor()); X.draw(); } }));
    var tile = function (t, size, bg, c) { return '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;text-align:center;border-radius:2.200cqw;background:' + bg + ';border:.5cqw solid #14181f;box-shadow:0 .8cqw 0 rgba(20,24,31,.35);font:700 ' + size + 'cqw/1.05 Lexend,sans-serif;color:' + c + '">' + t + '</div>'; };
    var vs = ['more', 'same', 'less'].map(function (k, j) { var q = X.g(st.sprite({ id: 'v_' + k, html: tile(VERD[k], 4, '#ffffff', INK), w: 29, h: 9.800, x: 19 + j * 31, y: 112.300, z: 12, drag: true, kind: 'verdict', label: VERD[k] })); q.el.style.transition = 'none'; return q; });
    var ns = !r.load ? [] : r.nat.map(function (v, j) { var q = X.g(st.sprite({ id: 'n' + j, html: tile(v, 5.200, '#fff3c9', INK), w: 29, h: 10.500, x: 19 + [2, 0, 1][j] * 31, y: 112.300, z: 12, drag: true, kind: 'size', label: v + ' kids' })); q.el.style.transition = 'none'; return q; });

    var banner = function (j) {
      var g = r.g[j], n = d.whole[j], y = BY[j], L = len(j) * W, s = '', k, done = X.won(), w = n ? L / n : r.u, up = done && !fx.calm, m = n || g[0], sz = clamp(w / 4.300, 0.44, 1.050);
      s += D.rect(2, y - 19.300, 42, 4.900, SHIRT[j], 1.400) + K.txt(4, y - 15.700, r.who[j], Math.min(3.600, 58 / r.who[j].length), '#ffffff', 'start') + D.text(97.500, y - 15.900, (n ? g[0] + ' of ' + n + ' joined' : g[0] + ' joined, ' + (g[1] - g[0]) + ' did not'), 3.700, INK, 'end', '#ffffff');
      if (!n) { s += D.rect(x0, y, W, 5, 'rgba(255,255,255,.35)', 1, 'stroke="#ffffff" stroke-width=".6" stroke-dasharray="1.600 1.200"') + K.txt(x0 + W / 2 + 12, y + 3.700, 'how many in all?', 3.300, INK); }
      // the pole at 100%, the elastic from the banner to it
      s += D.line(x0 + W + 1.500, y - 12.500, x0 + W + 1.500, y + 5.500, '#5b6472', 1.200) + D.circ(x0 + W + 1.500, y - 12.700, 1.200, ORANGE); if (n && !hooked(j)) s += D.path('M' + (x0 + L) + ' ' + (y + 2.500) + 'H' + (x0 + W + 1), 'none', 'stroke="#ffffff" stroke-width=".5" stroke-dasharray="1.400 1.400"');
      if (n) { s += D.rect(x0, y, L, 5, '#ffffff', 0.8, 'stroke="#14181f" stroke-width=".4"') + D.rect(x0, y, L * g[0] / n, 5, SHIRT[j], 0.8); for (k = 1; k < n; k++) s += D.line(x0 + k * w, y + 0.3, x0 + k * w, y + 4.700, 'rgba(20,24,31,.28)', 0.25); if (hooked(j)) { for (k = 1; k < 10; k++) s += D.line(x0 + W * k / 10, y + 5.200, x0 + W * k / 10, y + 6.200, INK, 0.35); var q = r.g[j][0] / n, qx = x0 + W * q; s += D.rect(qx - 6, y + 5.500, 12, 4.500, INK, 1.200) + D.poly([[qx - 1.300, y + 5.800], [qx + 1.300, y + 5.800], [qx, y + 4.200]], INK) + K.txt(qx, y + 9, tidy(Math.round(q * 1000) / 10), 3.600, '#ffffff'); } }
      for (k = 0; k < m; k++) s += kid(x0 + (k + 0.5) * w, y, sz, SHIRT[j], k + j * 5, k < g[0] ? C() : '', up ? (k % 3 ? 0.2 : 0.8) : 0);
      return s;
    };
    var paper = function () {
      var y = 91.300, s = D.rect(3.500, y + 0.8, 94, 14.500, 'rgba(20,24,31,.3)', 0.8) + D.rect(3, y, 94, 14.500, PAPER, 0.6), L = r.who[0], sg = d.say, fs = Math.min(4, 47 / Math.max(L.length + 4, r.end.length)), mid = 50, bad = print === 'bad'; s += K.txt(50, y + 3.800, 'THE LAWN TIMES', 2.900, '#5b6472') + D.line(5, y + 4.900, 95, y + 4.900, '#c9c2ae', 0.3);
      s += K.txt(33, y + 11.300, L + ' are', fs, INK, 'end') + (sg ? D.rect(mid - 15, y + 6.200, 30, 7.400, '#ffe39a', 0.8) + K.txt(mid, y + 11.300, VERD[sg], 4, INK) : D.rect(mid - 15, y + 6.200, 30, 7.400, '#ffffff', 0.8, 'stroke="' + ORANGE + '" stroke-width=".6" stroke-dasharray="1.600 1.200"') + K.txt(mid, y + 11.400, '?', 5, ORANGE)) + K.txt(67, y + 11.300, r.end, fs, INK, 'start');
      if (X.won()) s += '<g class="k-pop"><g transform="rotate(-9 82 ' + (y + 3) + ')">' + D.rect(68, y - 1.500, 27, 7, 'rgba(255,253,246,.9)', 1, 'stroke="#d3202f" stroke-width=".8"') + K.txt(81.500, y + 3.500, r.ans === 'same' ? 'NO LINK' : 'LINKED', 4.300, '#d3202f') + '</g></g>'; if (bad) s += '<g class="k-pop"><g transform="rotate(-6 50 ' + (y + 7) + ')">' + D.rect(24, y + 2, 52, 9, 'rgba(255,253,246,.92)', 1, 'stroke="#d9480f" stroke-width=".9"') + K.txt(50, y + 8.200, 'CORRECTION', 5.200, '#d9480f') + '</g></g>'; return s;
    };
    var field = function () {
      var s = D.rect(1, 25, 98, 65.800, '#4f9e58', 2.400, 'opacity=".4"'), both = hooked(0) && hooked(1), a = r.g[0][0] / (d.whole[0] || 1), b = r.g[1][0] / (d.whole[1] || 1); s += K.txt(x0, 29.200, '0%', 3.300, INK) + K.txt(x0 + W, 29.200, '100%', 3.600, INK);
      if (both) s += D.line(x0 + W * a, BY[0] + 5, x0 + W * b, BY[1], '#14181f', 1.600, 'opacity=".85"') + D.line(x0 + W * a, BY[0] + 5, x0 + W * b, BY[1], Math.abs(a - b) < 1e-9 ? '#ffffff' : '#ffd23f', 0.9); return s + banner(0) + banner(1) + paper();
    };
    var miss = function () {
      var j; for (j = 0; j < 2; j++) if (d.whole[j] !== r.g[j][1]) return d.whole[j] === r.sum ? r.sum + ' is everyone here. This banner is only the ' + low(r.who[j]) + '.' : 'Add the two parts of this banner: ' + r.g[j][0] + ' joined, ' + (r.g[j][1] - r.g[j][0]) + ' did not.'; if (!hooked(0) || !hooked(1)) return 'Not a fair race yet. Pull both to 100%, then compare.';
      return r.ans === 'same' ? 'Both marks sit at ' + tidy(r.p[0]) + '. That is the same share.' : tidy(r.p[0]) + ' of the ' + low(r.who[0]) + ', ' + tidy(r.p[1]) + ' of the ' + low(r.who[1]) + '. Which is more?';
    };
    return {
      draw: function () { if (!X.started()) { V.set(first()); return; } var load = r.load && !(d.whole[0] && d.whole[1]); ns.forEach(function (q) { if (load) q.show(); else q.hide(); }); vs.forEach(function (q) { if (load) q.hide(); else q.show(); }); V.set(field() + CLUBS(X)); },
      point: function () { if (X.teach < 1 && !X.help) return null; var j; for (j = 0; j < 2; j++) if (!d.whole[j]) return X.teach >= 2 ? [20 + [2, 0][j] * 31, 115] : null; for (j = 0; j < 2; j++) if (!hooked(j)) return [x0 + len(j) * W + 2, BY[j] + 4]; return d.say || X.teach < 2 ? null : [19 + ['more', 'same', 'less'].indexOf(r.ans) * 31, 115]; },
      miss: function () { print = 'bad'; X.say(miss()); fx.shake(st, 0.8); X.later(5200, function () { print = null; X.say(X.askFor()); }); },
      win: function () { opened(X); fx.flash(st, 'rgba(255,255,255,.8)'); fx.boom(st, 'confetti', 50, 84, { n: 46, colors: [ORANGE, INDIGO, C(), '#ffffff'] }); X.say(X.index === X.total - 1 ? 'Front page. The principal framed it.' : r.ans === 'same' ? 'No link. The paper sold out anyway.' : ['Linked. Not caused. The pillow is innocent.', 'Front page news. Grandparents bought ten copies.', 'Linked. Nobody knows why. The paper is on it.', 'Extra, extra. Read all about percents.'][X.index % 4]); if (X.index === X.total - 1) fx.finale(X, [ORANGE, INDIGO, C(), '#ffffff']); }
    };
  };
})();
