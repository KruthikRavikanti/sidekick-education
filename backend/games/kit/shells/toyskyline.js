/* Sidekick game shell: toyskyline. Toy Skyline. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   A toy city made of snap-together blocks. A brick is 1, a row is ten bricks clicked together, a floor is ten rows. All drawn to scale.
   Three jobs, one per game:
     add: [358, 276]              all the pieces of both houses lie in three trays. Click ten bricks into a row and ten rows into a
                                  floor, then roll the number plate. A wheel only holds 0 to 9.          trap: 524 (no new row, no new floor)
     trade: [128, 145]            the Trade Machine. Drag ten bricks in, a new row comes out with a little 1 on it. Drag the new
                                  row to the tray where it belongs: that is the 1 on top of the sum.     trap: made by the shell (the 1 put with the bricks)
     sell: [200, 103]             take away. A monster wants 103. Drag pieces into its box; open a row or a floor in the machine
                                  when a tray has not enough.                                            trap: made by the shell (nothing opened)
     tell: [46, 37]               show the mayor how 46 + 37 works: build the tens with rows, the ones with bricks.   trap: 20 (all bricks)
     less: [85, 30]               pull 3 rows off 85, not 3 bricks.                                      trap: 82
     same: [62, 5]                make 62 again, but with only 5 rows.                                   trap: 52
   Round keys: one of add, trade, sell, tell, less, same; trap (for add, tell, less, same); teach, ask, why, win, say, hint, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, time ('day', 'dusk', 'night'), hats (six emoji), play, rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound;
  var U = 2.7, RED = '#ef5b4c', TEAL = '#2f8fc4', GOLD = '#f5b52e', BROWN = '#6b3f1f', uid = 0;
  var SKY = { day: ['#8fd6e8', '#d6f1ea', '#fff3d6'], dusk: ['#5d5a9e', '#e58c86', '#ffd9a0'], night: ['#141b45', '#33407f', '#7d6fb0'] };

  // the shop: a striped awning over the window, and a long wooden counter in front of it
  K.look('toyskyline', { world: 'sky|none|0||wood|2', host: '🦆', fx: 'thud', face: function (m) { return D.circ(50, 52, 46, '#bfe6e4') + D.circ(50, 52, 46, 'none', 'stroke="#fff" stroke-width="3"') + duck(38, 99, 4.05, '🎩', m === 'oh' ? 'wow' : '', m === 'yay' ? 'transform="rotate(-7)"' : ''); }, art: function (p) {
    var T = p.T, y = p.top + 46, q = P.grad(SKY.day), w = P.grad(['#f0c48c', '#dca063', '#b97a42']), a = P.grad(['#ffffff', '#f3e2c4']), r = P.grad(['#f2695a', '#c93d36']), s = w.def + a.def + r.def + q.def, i;
    s += D.rect(0, 0, 100, y, q.url) + P.cloud(16, p.top + 6, 0.8) + P.cloud(86, p.top + 10, 0.7) + D.path('M0 ' + y + 'v-7q12 -5 25 -1t27 -2 25 2 23 -2v8z', '#bfe0d2');
    [[12, 4, 1], [26, 6, 0], [74, 7, 4], [89, 5, 2]].forEach(function (t) { s += tower(t[0], y, t[1] * 100, INK[t[2]], '', true); });
    s += D.rect(0, y, 100, T - y, w.url) + D.rect(0, y, 100, 1.4, '#ffe3b5') + D.rect(0, y + 1.4, 100, 0.5, 'rgba(90,45,15,.35)');
    for (i = 0; i < 9; i++) s += D.path('M' + (i * 13 - 4) + ' ' + (y + 6 + (i * 29) % 70) + 'q10 -1.4 22 0', 'none', 'stroke="#8a5426" stroke-width=".35" opacity=".35"');
    s += D.rect(0, 17, 100, 10.4, '#7a4320') + D.rect(0, 25.6, 100, 1.8, '#a8652f'); for (i = 0; i < 8; i++) s += '<path d="M' + i * 12.5 + ' 0h12.5v21a6.25 5 0 0 1 -12.5 0z" fill="' + (i % 2 ? a.url : r.url) + '"/>'; s += D.rect(0, 0, 100, 21, 'rgba(0,0,0,0)');
    return s + D.path('M0 21' + 'a6.25 5 0 0 0 12.5 0'.repeat(8), 'none', 'stroke="rgba(90,30,20,.35)" stroke-width=".5"');
  } });

  /* ------------------------------------------------ the pieces, seen from above: every cell is one brick with its stud */
  var pat = function (c) { var id = 'ty' + (uid += 1); return { url: 'url(#' + id + ')', def: '<defs><pattern id="' + id + '" width="' + U + '" height="' + U + '" patternUnits="userSpaceOnUse"><rect width="' + U + '" height="' + U + '" fill="' + c + '"/><path d="M0 0h' + U + 'M0 0v' + U + '" stroke="' + P.dark(c, 0.32) + '" stroke-width=".34"/><circle cx="1.42" cy="1.5" r=".82" fill="' + P.dark(c, 0.22) + '"/><circle cx="1.35" cy="1.35" r=".78" fill="' + P.light(c, 0.3) + '"/></pattern></defs>' }; };
  var piece = function (k, x, y, c, more) { var g = pat(c), w = k ? 10 * U : U, h = k === 2 ? 10 * U : U; return '<g transform="translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')"><g ' + (more || '') + '>' + g.def + D.rect(0.2, 0.7, w, h, P.dark(c, 0.45), 0.5) + D.rect(0, 0, w, h, g.url, 0.4, 'stroke="' + P.dark(c, 0.4) + '" stroke-width=".3"') + '</g></g>'; };
  // Mayor Duck: a rubber duck with a sash and the hat the child picked. He takes his job very seriously
  var duck = function (x, y, s, hat, mood, more) {
    var a = P.grad(['#fff3a6', '#ffd63b', '#f0a81c'], 'ball');
    return P.at(x, y, s, '<g ' + (more || '') + '>' + a.def + D.oval(0, 0.2, 9, 1.3, 'rgba(40,15,0,.25)') + '<path d="M-10.6 -8.6q2.4 2 6 1.2 2 -1.6 4 -1.8h6.6q4.4 2 2.4 6 -2 3.4 -8.6 3.2 -8.6 0 -10 -4.4 -.8 -2 -.4 -4.2z" fill="' + a.url + '"/><circle cx="3.4" cy="-11.4" r="5" fill="' + a.url + '"/><path d="M-5.4 -5.6q4 -2.4 7 .4 -2 4 -5.6 2.8 -1.8 -1 -1.4 -3.2z" fill="#f0a81c"/>'
      + '<path d="M-2 -7.8l9.6 5.8 1.2 -1.8 -8.4 -5.4z" fill="' + RED + '"/>' + (mood === 'wow' ? '<ellipse cx="9.6" cy="-9.6" rx="1.5" ry="2" fill="#a83212"/><path d="M7.6 -11.4q3 -1.6 4.6 .6z" fill="#ff8a2b"/><path d="M7.6 -8q2.4 1.8 4 -.2z" fill="#ff8a2b"/>' : '<path d="M7.4 -11.6q3.6 -.8 5 1.2 -2.4 2.4 -5.2 1.6z" fill="#ff8a2b"/><path d="M7.4 -10q2.600 .4 4.6 -.2" stroke="#c25510" stroke-width=".4" fill="none"/>')
      + '<circle cx="4.8" cy="-12.6" r="1" fill="#2a1b12"/><circle cx="5.1" cy="-13" r=".35" fill="#fff"/><circle cx="4.8" cy="-12.6" r="1.7" fill="none" stroke="#a87414" stroke-width=".35"/>' + (hat ? D.pic(hat, 2.6, -18.4, 7.4) : '') + '</g>');
  };
  // a finished toy tower for the skyline: `n` decides how tall it is
  var tower = function (x, y, n, c, more, plain, big) {
    big = big || n >= 100; var h = big ? 2 + Math.floor(n / 100) : 1 + Math.round(n / 25), w = big ? 9.4 : 10.6, fh = big ? 1.62 : 2.6, i, j, s = '', g = P.grad([P.dark(c, 0.12), P.light(c, 0.24), c, P.dark(c, 0.24)], 'flat');
    for (i = 0; i < h; i++) { s += D.rect(-w / 2, -(i + 1) * fh, w, fh - 0.2, g.url, 0.4); for (j = 0; j < 3; j++) s += D.rect(-w / 2 + 1.1 + j * (w - 2.2 - 1.6) / 2, -(i + 1) * fh + 0.55, 1.6, big ? 0.8 : 1.3, '#fff1b8', 0.2); }
    return P.at(x, y, 1, g.def + '<g ' + (more || '') + '>' + s + D.poly([[-w / 2 - 0.8, -h * fh], [w / 2 + 0.8, -h * fh], [w / 2 - 1.2, -h * fh - 1.8], [-w / 2 + 1.2, -h * fh - 1.8]], P.dark(c, 0.35)) + (plain ? '' : D.rect(-4.4, -h * fh - 6.6, 8.8, 4.4, '#fffaf0', 0.8, 'stroke="' + BROWN + '" stroke-width=".4"') + D.line(0, -h * fh - 2.2, 0, -h * fh - 1.6, BROWN, 0.6) + K.txt(0, -h * fh - 3.2, n, 3.5, '#4a1c04')) + '</g>');
  };
  var INK = [RED, TEAL, '#8e6bbf', '#e88a2d', '#4c86c9', '#d9578a'], TRAY = [68, 35.8, 3.6], NAMES = ['bricks', 'rows', 'floors'], PLACE = ['ones', 'tens', 'hundreds'], ONE = ['brick', 'row', 'floor'];
  var digits = function (n) { return [n % 10, Math.floor(n / 10) % 10, Math.floor(n / 100)]; }, many = function (n, k) { return n + ' ' + (n === 1 ? ONE[k] : NAMES[k]); };

  S.shell.add('toyskyline', function (spec) {
    return K.build('toyskyline', spec, {
      picks: ['🎩', '👑', '🎀', '🎓', '🧢', '🌸'], pickKey: 'hats', pickLabel: 'This hat for the mayor', lines: ['Pick a hat for Mayor Duck!', 'Squeeze the mayor 3 times!'], intro: 'Pick a hat for Mayor Duck. Then give him a squeeze!',
      host: '🦆', hostLabel: 'Mayor Duck', emoji: '🏙', done: 'What a city! Quack!', last: 'Last house. You can do it!', askSize: 4.3, cheerAt: [50, 60], height: 122, pickY: 108,
      read: function (o, name) {
        var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, kind = ['add', 'trade', 'sell', 'tell', 'less', 'same'].filter(function (k) { return Array.isArray(o[k]) && o[k].length === 2; })[0], v = kind && o[kind], a, b, r;
        if (!kind || !int(v[0], 1, 799) || !int(v[1], 1, 799)) fail('toyskyline', name + ' needs one of add, trade, sell, tell, less, same with two numbers');
        a = v[0]; b = v[1]; r = { kind: kind, a: a, b: b, ans: kind === 'add' || kind === 'trade' || kind === 'tell' ? a + b : kind === 'same' ? a : a - b, trap: o.trap };
        if (kind === 'add' || kind === 'trade') { if (r.ans > 799) fail('toyskyline', name + ': the sum must stay under 800'); if (digits(a)[1] + digits(b)[1] > 13) fail('toyskyline', name + ': at most 13 rows fit in the tray'); }
        if (kind === 'trade' && digits(a)[0] + digits(b)[0] < 10) fail('toyskyline', name + ': `trade` needs ten or more bricks'); if ((kind === 'sell' || kind === 'less') && b >= a) fail('toyskyline', name + ': take away less than there is');
        if (kind === 'sell' && !(digits(b)[0] > digits(a)[0] || digits(b)[1] > digits(a)[1])) fail('toyskyline', name + ': `sell` needs a tray that has not enough'); if (/tell|less|same/.test(kind) && a > 99) fail('toyskyline', name + ': use numbers under 100');
        if (kind === 'less' && b % 10) fail('toyskyline', name + ': `less` takes whole tens'); if (kind === 'same' && !(b < Math.floor(a / 10) && a - 10 * b <= 24)) fail('toyskyline', name + ': `same` needs fewer rows and at most 24 bricks');
        if (!/trade|sell/.test(kind) && (!int(o.trap, 1, 999) || o.trap === r.ans)) fail('toyskyline', name + ' needs a `trap` that is a different number'); return r;
      },
      data: function (G) { var r = G.r, x = digits(r.a), y = digits(r.b), k = r.kind, sum = k === 'add' || k === 'trade'; return { p: k === 'less' ? [x[0], x[1]] : /tell|same/.test(k) ? [0, k === 'same' ? r.b : 0] : x.map(function (v, i) { return v + (sum ? y[i] : 0); }), w: [0, 0, 0], box: [0, 0, 0], hold: -1, at: -1, opened: 0 }; },
      say: function (G) { return { add: 'Click ten together. Then roll the number plate.', trade: 'Feed ten to the machine. Put what comes out where it belongs.', sell: 'Drag blocks into the box. The machine opens rows and floors.', tell: 'Build it with rows and bricks. Show the mayor how it works.', less: 'Pull off the right blocks.', same: 'Make the same number a new way.' }[G.r.kind]; },
      ask: function (G) { var r = G.r; var i = G.index % 5; return { add: [r.a + ' red blocks and ' + r.b + ' blue ones make a duck pool. How many?', 'A bakery of ' + r.a + ' blocks gets a tower of ' + r.b + '. How many now?', 'The cinema is ' + r.a + ' blocks, the popcorn room ' + r.b + '. How many?', 'A castle of ' + r.a + ' blocks gets a slide of ' + r.b + '. How many now?', 'A bath of ' + r.a + ' blocks, and ' + r.b + ' for the bubbles. How many?'][i], trade: 'Two trucks bring ' + r.a + ' and ' + r.b + '. No tray may hold ten!', sell: ['Mops', 'Mops', 'Grumble', 'Bibble', 'Big Mops'][i] + ' buys ' + r.b + ' of our ' + r.a + ' blocks. Hand them over!', tell: r.a + [' ducks', ' frogs', ' bees', ' cats', ' owls'][i] + ' live here, ' + r.b + ' there. Show me how many that is!', less: r.a + ' ducks live here. ' + r.b + ' fly away. Show me who is left!', same: 'Make ' + r.a + ' again. But I only have ' + r.b + ' rows!' }[r.kind]; },
      action: function (G) { return { add: 'Open the house!', trade: 'All traded!', sell: 'Hand it over!' }[G.r.kind] || 'Show the mayor!'; },
      win: function (G) {
        var r = G.r, x = digits(r.a), y = digits(r.b), o = x[0] + y[0], t = x[1] + y[1];
        if (r.kind === 'add') return r.a + ' + ' + r.b + ' = ' + r.ans + '.' + (o >= 10 ? ' Ten bricks made a new row.' : '') + (t + (o >= 10 ? 1 : 0) >= 10 ? ' Ten rows made a new floor.' : ''); if (r.kind === 'trade') return o + ' bricks made 1 row and ' + many(o - 10, 0) + '. ' + (t + 1 >= 10 ? t + 1 + ' rows made 1 floor and ' + many(t - 9, 1) + '.' : 'The little 1 is that row of ten!');
        if (r.kind === 'sell') return r.a + ' − ' + r.b + ' = ' + r.ans + '. ' + (y[0] > x[0] && !x[1] ? 'The floor gave ten rows. A row gave ten bricks.' : 'An opened ' + (y[0] > x[0] ? 'row is ten bricks.' : 'floor is ten rows.'));
        if (r.kind === 'tell') return x[1] * 10 + ' + ' + y[1] * 10 + ' = ' + t * 10 + '. ' + x[0] + ' + ' + y[0] + ' = ' + o + '. ' + t * 10 + ' + ' + o + ' = ' + r.ans + '.';
        return r.kind === 'less' ? x[1] + ' tens take away ' + y[1] + ' tens is ' + (x[1] - y[1]) + ' tens. So ' + r.ans + '.' : r.b + ' rows and ' + (r.a - 10 * r.b) + ' bricks is ' + r.a + ' too.';
      },
      why: function (G) { return { add: 'Ten bricks are one more row. Ten rows are one more floor. Count the new ones too!', trade: 'The new piece is ten bricks long. It is a row, so it goes with the rows.', sell: 'Not enough bricks? Open a row in the machine. It gives ten bricks.', tell: 'A row is ten bricks. Use rows for the tens and bricks for the ones.', less: G.r.b + ' is ' + G.r.b / 10 + ' tens. Pull off rows, not bricks.', same: 'One row less means ten bricks more.' }[G.r.kind]; },
      // "Watch one first!": what to do, and what the parts are
      how: function (G) {
        var r = G.r, x = digits(r.a), y = digits(r.b), o = x[0] + y[0], n = (o >= 10 ? 1 : 0) + (x[1] + y[1] + (o >= 10 ? 1 : 0) >= 10 ? 1 : 0); if (r.kind === 'add') return [{ at: 0, say: 'A brick is 1. A row is 10. A floor is 100. Tap ten to click them!' }, { at: n, say: 'Now roll the house number. Floors, rows, bricks.' }];
        if (r.kind === 'trade') return [{ at: 0, say: 'Drag ten bricks into the machine.' }, { at: 1, say: 'Out comes 1 row. Drag it to the other rows.' }].concat(x[1] + y[1] + 1 >= 10 ? [{ at: 2, say: 'Ten rows? The machine makes 1 floor.' }] : []); if (r.kind === 'tell') return [{ at: 0, say: 'A row is ten. Stack a row for every ten you see.' }, { at: x[1] + y[1], say: 'A brick is one. Now stack the bricks.' }]; return ['A row is ten. A brick is one.'];
      },
      // "Let's do one together": the idea from zero, with this round's numbers
      lesson: function (G) {
        var r = G.r, x = digits(r.a), y = digits(r.b), o = x[0] + y[0], t = x[1] + y[1], c = o >= 10 ? 1 : 0, q = digits(r.ans), n = 0, L = [], k;
        if (r.kind === 'add') { if (c) { L.push({ at: 0, say: x[0] + ' and ' + y[0] + ' bricks is ' + o + '. Ten of them click into a row.' }); n += 1; } if (t + c >= 10) { L.push({ at: n, say: 'Now there are ' + (t + c) + ' rows. Ten rows click into a floor.' }); n += 1; } L.push({ at: n, say: 'Now read the trays: ' + many(q[2], 2) + ', ' + many(q[1], 1) + ', ' + many(q[0], 0) + '.' }); return L; }
        if (r.kind === 'trade') { L = [o + ' bricks are too many for the ones. Ten make 1 row.', { at: 1, say: 'The new block is a ten. So it goes with the tens.' }]; if (t + 1 >= 10) L.push({ at: 2, say: 'Now ten rows! They make 1 floor, one hundred.' }); L[0] = { at: 0, say: L[0] }; return L; }
        if (r.kind === 'sell') { if (y[0] > x[0]) { if (!x[1]) { L.push({ at: 0, say: 'He wants ' + many(y[0], 0) + '. No rows to open! Open a floor first.' }); n = 2; } L.push({ at: n, say: (n ? 'Now open 1 row' : 'He wants ' + many(y[0], 0) + '. We have ' + x[0] + '. Open 1 row') + ': ten more bricks!' }); n += 2; } if (y[1] > x[1] - (y[0] > x[0] ? 1 : 0) + (n > 2 ? 10 : 0)) { L.push({ at: n, say: 'Not enough rows. Open 1 floor: ten more rows!' }); n += 2; } L.push({ at: n, say: 'Now there is enough. Give ' + y[2] + ', ' + y[1] + ' and ' + y[0] + '.' }); return L; }
        if (r.kind === 'tell') return [{ at: 0, say: 'Tens first: ' + x[1] + ' tens and ' + y[1] + ' tens is ' + t + ' tens. That is ' + t + ' rows.' }, { at: t, say: 'Now the ones: ' + x[0] + ' and ' + y[0] + ' is ' + o + ' bricks.' }];
        if (r.kind === 'less') return [r.b + ' is ' + r.b / 10 + ' tens. A ten is a row.', 'Pull off ' + r.b / 10 + ' rows. The bricks stay.'];
        k = r.a - 10 * r.b; return [r.a + ' is ' + many(x[1], 1) + ' and ' + many(x[0], 0) + '.', 'Break ' + many(x[1] - r.b, 1) + ' into bricks. Now you need ' + k + ' bricks.'];
      },
      steps: function (G, slip) {
        var r = G.r, d = digits(slip && r.trap ? r.trap : r.ans), out = [], x = digits(r.a), y = digits(r.b), p, i, n, tap = function (id, t) { for (; t > 0; t -= 20) out.push({ tap: id, times: Math.min(20, t) }); };
        if (r.kind === 'add') { if (!slip) { if (x[0] + y[0] >= 10) tap('snap0', 1); if (x[1] + y[1] + (x[0] + y[0] >= 10 ? 1 : 0) >= 10) tap('snap1', 1); } for (i = 2; i >= 0; i--) if (d[i] > 5) tap('dn' + i, 10 - d[i]); else tap('up' + i, d[i]); }
        else if (r.kind === 'trade') { out.push({ drag: 'ten0', to: 'mouth' }, { drag: 'fresh', to: slip ? 't0' : 't1' }); if (!slip && x[1] + y[1] + 1 >= 10) out.push({ drag: 'ten1', to: 'mouth' }, { drag: 'fresh', to: 't2' }); }
        else if (r.kind === 'sell') { p = x.slice(); if (!slip) { if (y[0] > p[0]) { if (!p[1]) { out.push({ drag: 'one2', to: 'mouth' }, { drag: 'fresh', to: 't1' }); p[1] += 10; } out.push({ drag: 'one1', to: 'mouth' }, { drag: 'fresh', to: 't0' }); p[1] -= 1; p[0] += 10; } if (y[1] > p[1]) out.push({ drag: 'one2', to: 'mouth' }, { drag: 'fresh', to: 't1' }); p = [99, 99, 99]; } for (i = 2; i >= 0; i--) for (n = 0; n < Math.min(y[i], p[i]); n++) out.push({ drag: 'one' + i, to: 'box' }); }
        else if (r.kind === 'tell') { if (slip) tap('brick', r.trap); else { tap('row', x[1] + y[1]); tap('brick', x[0] + y[0]); } } else if (r.kind === 'less') { if (slip) tap('brick', r.a - r.trap); else tap('row', r.b / 10); } else tap('brick', (slip ? r.trap : r.a) - 10 * r.b); return out;
      },
      check: function (r, d) { return r.kind === 'add' ? d.w[2] * 100 + d.w[1] * 10 + d.w[0] === r.ans : r.kind === 'trade' ? d.hold < 0 && d.p.join() === digits(r.ans).join() : r.kind === 'sell' ? d.box.join() === digits(r.b).join() : d.p[1] * 10 + d.p[0] === r.ans && (r.kind !== 'same' || d.p[1] === r.b); },
      trap: function (r, d) { return r.kind === 'add' ? d.w[2] * 100 + d.w[1] * 10 + d.w[0] === r.trap : r.kind === 'trade' ? d.hold >= 0 && d.at >= 0 : r.kind === 'sell' ? !d.opened && d.box.join() !== digits(r.b).join() : d.p[1] * 10 + d.p[0] === r.trap; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, M = X.memo, kind = r.kind, V = K.view(X, 0, -1, 100, 131, 3, true), sky = SKY[spec.time] || SKY.day, tins = kind === 'add' || kind === 'trade' || kind === 'sell', TY = tins ? 46 : 56, TH = 39, squeeze = 0, burp = 0, bad = false, reveal = false, fresh = [0, 0, 0], hist = [], hand = {}, keys = [], quacks = 0, i;
        var A = digits(r.a), B = digits(r.b); M.city = M.city || [];
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 50, h: 44, x: 50, y: 66, label: 'Mayor Duck', hand: [58, 72], onTap: function (n) { squeeze = n; sound('toot'); fx.boom(st, 'bubble', 60, 52, { n: 6 + n * 3 }); fx.note(st, 66, 46, ['Quack!', 'Quack?', 'QUACK!'][n - 1], '#ffd63b'); } });
        // where a piece of kind k, number i, lies in its tray. Ten in a line are exactly as long as one row
        var spot = function (k, i) { var x = TRAY[k] + 0.7; return k === 0 ? [x + (i % 10) * U, TY + TH - 4.6 - Math.floor(i / 10) * 4.4] : k === 1 ? [x, TY + TH - 4.2 - i * U - (i >= 10 ? 1.4 : 0)] : [x, TY + TH - 1.5 - 10 * U - i * 2.05]; }, lip = function (k, i) { if (k !== 2 || !i) return ''; var a = spot(2, i); return D.rect(a[0] - 0.1, a[1] + 10 * U - 0.15, 10 * U + 0.2, 0.75, '#fff8e6', 0.3); };
        var colorOf = function (k, i) { if (!tins) return k ? RED : TEAL; if (kind === 'sell') return [TEAL, GOLD, RED][k]; var n = d.p[k] - fresh[k], a = Math.min(A[k], n); return i < a ? RED : i < n ? TEAL : GOLD; };
        var tray = function (k) { var x = TRAY[k], s = D.rect(x - 1, TY - 0.6, 30.4, TH + 1.6, BROWN, 2.4) + D.rect(x - 0.4, TY, 29.2, TH, '#fff3dc', 1.8) + D.rect(x - 0.4, TY, 29.2, 2, 'rgba(107,63,31,.16)', 1.8), i, n = d.p[k], a; for (i = 0; i < n; i++) { a = spot(k, i); s += piece(k, a[0], a[1], colorOf(k, i), i === n - 1 && hand.pop === k && !fx.calm ? 'class="k-pop"' : '') + lip(k, i); } if (kind === 'sell' && (n < 2 || spot(k, n - 1)[1] > TY + 7)) s += K.txt(x + 14.2, TY + 5, NAMES[k], 3.6, '#8a5426'); return s; };
        var ring = function (k) { var a = spot(k, 9); return D.rect(TRAY[k], a[1] - 0.8, 28.4, k ? 10 * U + 1.6 : U + 1.7, 'none', 1.2, 'stroke="#d6334a" stroke-width=".9" stroke-dasharray="2.2 1.4" class="k-glow"'); };
        var LOT = { add: [11, 30.5, 50, 69.5, 89], tell: [7.4, 92.6, 44.5, 55.5], less: [7.4, 92.6, 21, 79], same: [7.4, 92.6, 21, 79] }[kind] || [], city = function () { return M.city.slice(0, LOT.length).map(function (h, i) { return tower(LOT[i], kind === 'add' ? 41.6 : 46, h.n, INK[i % 6], '', false, tins); }).join(''); };
        // after a win the counter clears and the whole street is there: every house as tall as its number, the mayor on the newest roof
        var street = function () {
          var g = P.grad(sky), base = 112, unit = tins ? 100 : 10, per = tins ? 0.074 : 0.5, L = M.city.length, s = g.def + D.rect(0, -1, 100, base + 1, g.url), i, j; if (spec.time === 'night') for (i = 0; i < 40; i++) s += D.circ((i * 37 + 9) % 100, 24 + (i * 23) % 70, 0.24 + (i % 3) * 0.14, '#fff', 'opacity=".8"'); else s += P.cloud(18, 32, 0.9, '#ffffff', 'opacity=".8"') + P.cloud(84, 40, 0.7, '#ffffff', 'opacity=".7"');
          s += D.path('M0 ' + base + 'V84q12 -7 25 -2t27 -3 25 3 23 -3V' + base + 'z', P.mix(sky[1], '#3f8f8a', 0.45), 'opacity=".6"') + D.rect(0, base, 100, 20, '#dca063') + D.rect(0, base, 100, 1.4, '#ffe3b5') + D.path('M0 119h100', 'none', 'stroke="#fff6e0" stroke-width="1" stroke-dasharray="5 4" opacity=".8"');
          M.city.forEach(function (h, i) {
            var x = 50 + (i - (L - 1) / 2) * Math.min(19.4, 26 - L), c = INK[i % 6], H = Math.max(9, Math.min(50, h.n * per)), w = 15.6, y = base - H, f = P.grad([P.dark(c, 0.12), P.light(c, 0.24), c, P.dark(c, 0.24)], 'flat'), t = f.def + D.rect(x - w / 2, y, w, H, f.url, 0.8), st = unit * per, now = i === L - 1;
            for (j = st; j < H - 0.6; j += st) t += D.line(x - w / 2 + 0.2, base - j, x + w / 2 - 0.2, base - j, P.dark(c, 0.4), 0.35); for (j = 0; j < Math.floor(H / st - 0.35); j++) [-4.6, 0, 4.6].forEach(function (q, n) { if (!j && !n) return; if (!j && n === 1) return; t += D.rect(x + q - 1.2, base - (j + 1) * st + st * 0.24, 2.4, st * 0.52, (i * 7 + j * 5 + n * 3) % 4 ? '#fff1b8' : P.dark(c, 0.35), 0.4); });
            t += D.rect(x - 5.4, base - Math.min(5.4, H - 1), 4.4, Math.min(5.4, H - 1), '#fff6e0', 0.8) + D.circ(x - 2, base - 2.6, 0.45, BROWN); for (j = 0; j < 5; j++) t += D.rect(x - w / 2 + 0.9 + j * 2.9, y - 1.1, 2.1, 1.3, P.light(c, 0.2), 0.4);
            s += '<g ' + (now && !fx.calm ? 'class="k-fall"' : '') + '>' + t + (now ? duck(x - 1, y - 0.9, 0.78, X.pick(), 'wow', 'class="k-bob"') : '') + '</g>' + D.rect(x - 6.6, base + 2.2, 13.2, 6.4, '#fffaf0', 1.4, 'stroke="' + BROWN + '" stroke-width=".5"') + K.txt(x, base + 7, h.n, 4.6, '#4a1c04');
          }); return s;
        };
        var backdrop = function () { var g = P.grad(sky), s = g.def + D.rect(0, -1, 100, 47.4, g.url), i; if (spec.time === 'night') for (i = 0; i < 26; i++) s += D.circ((i * 37 + 9) % 100, 2 + (i * 17) % 33, 0.24 + (i % 3) * 0.12, '#fff', 'opacity=".8"'); else s += P.cloud(20, 30, 0.7, '#ffffff', 'opacity=".75"') + P.cloud(76, 27.5, 0.55, '#ffffff', 'opacity=".6"'); return s + D.path('M0 46.4V41q12 -5 25 -1t27 -2 25 2 23 -2V46.4z', P.mix(sky[1], '#3f8f8a', 0.45), 'opacity=".55"'); };
        var plate = function (x, y, w, t, c) { return D.rect(x - w / 2, y - 3, w, 6.4, c || '#fffaf0', 1.6, 'stroke="' + BROWN + '" stroke-width=".5"') + K.txt(x, y + 1.7, t, 4, '#4a1c04'); };
        var won = function (n) { // the skyline keeps every house
          M.city.push({ n: n }); };

        /* ---------- hands */
        if (kind === 'add') {
          var snap = function (k) { return function () { if (d.p[k] < 10) { sound('no'); X.say('Not ten yet. Only ' + many(d.p[k], k) + '.'); return; } d.p[k] -= 10; d.p[k + 1] += 1; fresh[k] = Math.min(fresh[k], d.p[k]); fresh[k + 1] += 1; d.moved = true; hand.pop = k + 1; sound('chop'); K.sound('ding'); var f = [TRAY[k] + 14, TY + 24], t = spot(k + 1, d.p[k + 1] - 1); fx.boom(st, 'spark', f[0], TY + TH - 8, { n: 22, colors: [GOLD, '#ffffff'] }); fx.fly(st, '', f, [t[0] + 13.5, t[1] + 1], { html: '<svg viewBox="0 0 27 27" style="width:100%;overflow:visible">' + piece(1, 0, 12, GOLD) + '</svg>', size: 27, ms: 420, high: 12 }); if (X.teach) X.say(k ? 'Click! Ten rows made 1 floor.' : 'Click! Ten bricks made 1 row.'); }; };
          [0, 1].forEach(function (k) { keys.push(K.hot(X, 'snap' + k, TRAY[k] + 14.2, k ? TY + TH - 4.2 + U - 5 * U : TY + TH - 5, 30, k ? 10 * U + 1 : 11.6, 'Click ten ' + NAMES[k] + ' together', function () { snap(k)(); })); });
          K.touch(st, { x: TRAY[0] + 2, y: TY + 4, w: 26, h: 23, z: 8, on: function () { return X.started() && !X.won(); }, tap: function () { quacks += 1; sound('toot'); fx.boom(st, 'bubble', TRAY[0] + 20, TY + 14, { n: 5 }); fx.note(st, TRAY[0] + 14, TY + 6, ['Quack!', 'Hey!', 'I am the mayor!'][quacks % 3], '#ffd63b'); X.draw(); } });
          [0, 1, 2].forEach(function (k) { var c = TRAY[k] + 14.2, roll = function (dv) { return function () { d.w[k] = (d.w[k] + dv + 10) % 10; d.moved = true; bad = false; sound('tick'); }; }; keys.push(X.key('dn' + k, '−', c - 7.6, 13.4, false, 'One less on the ' + NAMES[k] + ' wheel', roll(-1), 6.4, 112.6, 11)); keys.push(X.key('up' + k, '+', c + 7.6, 13.4, true, 'One more on the ' + NAMES[k] + ' wheel', roll(1), 6.4, 112.6, 11)); K.touch(st, { x: c - 14, y: 87, w: 28, h: 18, z: 9, on: function () { return X.started() && !X.won(); }, scrub: { y: ['dn' + k, 'up' + k] }, per: 4.5, tap: 'up' + k }); });
        }
        // a draggable piece. `drop(zone id)` decides what happens; the sprite then waits at its own place again
        var grab = function (id, drop) { var sp = X.g(st.sprite({ id: id, html: '', w: 27, h: 10, x: 50, y: 50, z: 14, drag: true, kind: 'block', label: 'Blocks to drag' })); sp.dropAt = drop; sp.lay = function (x, y, w, h, html) { sp.set({ html: html, w: w, h: h }); if (sp.zoneRef) sp.zoneRef._remove(sp); sp.setHome(x, y); if (!sp.el.classList.contains('sk-held')) sp.moveTo(x, y, { jump: true }); sp.show(); }; sp.hide(); return sp; };
        var zone = function (id, x, y, w, h) { return st.zone({ id: id, x: x, y: y, w: w, h: h, z: 2, look: 'ghost', layout: 'free', showLabel: false, label: id, accepts: 'block', onDrop: function (sp) { if (X.won() || !X.started()) { sp.home(); return; } X.wave += 1; X.say(X.askFor()); bad = false; sp.dropAt(id); if (sp.zoneRef) sp.zoneRef._remove(sp); X.draw(); } }); };
        if (kind === 'trade' || kind === 'sell') {
          zone('mouth', 42, 26, 30, 20); [0, 1, 2].forEach(function (k) { zone('t' + k, TRAY[k] - 1, TY, 30, TH); }); if (kind === 'sell') zone('box', 24, 88, 73, 31);
          var feed = function (k, open) { return function (z) {
            if (z === 'box' && open) { d.p[k] -= 1; d.box[k] += 1; d.moved = true; hand.box = k; sound('pop'); fx.boom(st, 'dust', 60, 104); return; } if (z !== 'mouth') { sound('no'); return; }
            if (d.hold >= 0) { sound('no'); X.say('First put the new blocks away.'); return; } if (open && !k) { sound('no'); X.say('Burp! A brick can not be opened.'); return; }
            d.p[k] -= open ? 1 : 10; if (fresh[k] > d.p[k]) fresh[k] = d.p[k]; d.hold = open ? k - 1 : k + 1; d.at = -1; d.opened += 1; d.moved = true; burp = 3; sound('chop'); X.sk.after(180, function () { sound('toot'); }); fx.boom(st, 'smoke', 74, 38, { n: 7, size: 0.7 }); fx.note(st, 80, 36, 'Burp!', '#ffffff'); X.say(open ? '1 ' + ONE[k] + ' is ten ' + NAMES[k - 1] + '. Where do they go?' : 'Ten ' + NAMES[k] + ' made 1 ' + ONE[k + 1] + '. Where does it go?');
          }; };
          if (kind === 'trade') { hand.ten0 = grab('ten0', feed(0, false)); hand.ten1 = grab('ten1', feed(1, false)); } else [0, 1, 2].forEach(function (k) { hand['one' + k] = grab('one' + k, feed(k, true)); });
          hand.fresh = grab('fresh', function (z) { var k = +z.charAt(1); if (z.charAt(0) !== 't') { sound('no'); return; } if (k === d.hold) { d.p[k] += kind === 'sell' ? 10 : 1; if (kind !== 'sell') fresh[k] += 1; d.hold = -1; d.at = -1; hand.pop = k; sound('ding'); fx.boom(st, 'spark', TRAY[k] + 14, TY + 20, { n: 24, colors: [GOLD, '#ffffff'] }); } else { d.at = k; sound('chop'); X.say(kind === 'sell' ? 'Hmm. Are those ' + NAMES[k] + '?' : 'Hmm. Is that a ' + ONE[k] + '?'); } d.moved = true; });
        }
        if (!tins) {
          var less = kind === 'less', sgn = less ? -1 : 1, put = function (k) { return function () { if (less ? d.p[k] < 1 : d.p[k] >= (k ? 9 : 24) || (k && kind === 'same')) { sound('no'); X.say(k && kind === 'same' ? 'Only ' + r.b + ' rows today. Use bricks!' : less ? 'None left to pull off.' : 'No more room.'); return; } d.p[k] += sgn; hist.push(k); d.moved = true; bad = false; hand.pop = less ? -1 : k; hand.crane = k; sound(k ? 'chop' : 'pop'); var a = less ? [50, 56] : [50, TY + 30]; fx.boom(st, 'dust', a[0], a[1], { n: k ? 12 : 5 }); if (X.teach >= 2) fx.note(st, k ? 76 : 40, 80, (less ? '−' : '+') + (k ? 10 : 1), GOLD); }; };
          var face = function (k) { return '<svg viewBox="0 0 27 5" style="display:block;width:' + (k ? 24 : 24) + 'cqw;margin:0 auto .6cqw;overflow:visible">' + piece(k, k ? 0 : 12.1, 1, k ? RED : TEAL) + '</svg>' + (less ? '− ' : '+ ') + ONE[k]; };
          keys.push(X.key('row', face(1), 21, 34, kind !== 'same', (less ? 'Pull off' : 'Add') + ' a row of ten', put(1), 4.6, 113.4, 12.6), X.key('brick', face(0), 57, 34, kind === 'same', (less ? 'Pull off' : 'Add') + ' one brick', put(0), 4.6, 113.4, 12.6), X.key('back', '↩', 87, 17, false, 'Undo the last block', function () { if (!hist.length) { sound('no'); return; } d.p[hist.pop()] -= sgn; d.moved = hist.length > 0; hand.pop = -1; sound('tick'); }, 6, 113.4, 12.6));
          var on = function () { return X.started() && !X.won(); }; [['row', 4], ['brick', 40]].forEach(function (q) { K.touch(st, { x: q[1], y: 107.2, w: 34, h: 12.4, z: 10, on: on, tap: q[0], up: q[0], left: q[0], right: q[0], down: q[0] }); });
          if (less) K.touch(st, { x: 41, y: 60, w: 34, h: 42, z: 8, on: on, tap: function (x, y) { var top = 99.4 - (d.p[1] - 1) * U; return x < 43 || x > 43 + 10 * U ? null : y > top - 0.4 && d.p[1] ? 'row' : y > top - 4.4 && d.p[0] && x < 44 + d.p[0] * U ? 'brick' : null; } });
        }

        /* ---------- pictures */
        var wheel = function (k) { var c = TRAY[k] + 14.2, g = P.grad(['#7a4a26', '#fffaf0', '#fffdf6', '#fffaf0', '#7a4a26']), hot = bad && d.w[k] !== digits(r.ans)[k], up = function (v) { return (v + 10) % 10; }; return g.def + D.rect(c - 9, 86.6, 18, 19.4, BROWN, 2.4) + D.rect(c - 7.6, 91.4, 15.2, 13.4, g.url, 1.4, hot ? 'stroke="#d6334a" stroke-width="1"' : '') + K.txt(c, 90.2, PLACE[k], 3.6, '#ffe3b5') + '<g class="k-pop">' + K.txt(c, 101.8, d.w[k], 10.5, '#4a1c04') + '</g>'; };
        var machine = function () { var a = P.grad(['#d6e6ee', '#8fb0c2', '#5d7f95']), b = P.grad(['#f2695a', '#c93d36']), open = burp > 0 ? 3.4 : 1.7; return a.def + b.def + D.rect(43, 28.4, 26, 17.8, a.url, 3) + D.rect(43, 28.4, 26, 3, b.url, 1.5) + D.poly([[46, 28.4], [66, 28.4], [63, 25.2], [49, 25.2]], '#3f5868') + P.gear(46.8, 42, 3, '#f5b52e', 'class="k-spin"') + '<g class="' + (burp > 0 ? 'k-shake' : '') + '">' + P.face(56, 35.4, 1, 'sleep', '#1f3340').replace(/<circle[^>]*>/g, '') + D.circ(53, 35, 2.1, '#fff') + D.circ(59, 35, 2.1, '#fff') + D.circ(53.5, 35.3, 1, '#1f3340') + D.circ(58.5, 35.3, 1, '#1f3340') + D.oval(56, 41, 5.4, open, '#5a1d2c') + (burp > 0 ? D.oval(56, 42.6, 3, 1.2, '#ff8fa3') : '') + '</g>' + D.rect(69, 41.4, 29, 4.8, '#5d7f95', 1.4) + D.rect(69, 41.4, 29, 1.2, '#d6e6ee', 0.6); };
        // the sum on paper keeps up with the hands: the little 1, or the crossed-out number
        var paper = function () {
          var s = D.rect(3, 25.6, 33, 21, '#fffdf4', 1.2, 'stroke="#d9c9a3" stroke-width=".4"') + D.path('M3 30h33M3 35.4h33M3 40.8h33', 'none', 'stroke="#bfe0ea" stroke-width=".3"'), cx = [30.5, 22, 13.5], ink = '#30405a', k, plus = kind === 'trade';
          for (k = 0; k < 3; k++) { s += K.txt(cx[k], 34.6, A[k], 5, ink) + K.txt(cx[k], 40.4, B[k], 5, ink); if (plus ? d.p[k] < 10 && (k === 0 || d.hold < 0) && d.opened > (A[1] + B[1] + 1 >= 10 ? 1 : 0) : X.won()) s += '<g class="k-pop">' + K.txt(cx[k], 46, digits(r.ans)[k] || (k === 2 ? '' : 0), 4.6, '#d6334a') + '</g>'; if (plus && fresh[k] > 0) s += '<g class="k-pop">' + D.circ(cx[k], 28, 2.2, GOLD) + K.txt(cx[k], 29.3, 1, 3.8, '#4a1c04') + '</g>'; if (!plus && d.opened && A[k] !== d.p[k] + d.box[k]) s += D.line(cx[k] - 2.4, 34.6, cx[k] + 2.4, 31, '#d6334a', 0.6) + K.txt(cx[k], 30, d.p[k] + d.box[k], 3.6, '#d6334a'); }
          return s + K.txt(6.6, 40.4, plus ? '+' : '−', 5, ink) + D.line(5, 41.8, 34, 41.8, ink, 0.5);
        };
        var bundle = function (k, n) { var s = '', i; for (i = 0; i < n; i++) s += k ? piece(k, 0, k === 1 ? i * U : 0, GOLD) : piece(0, i * U, 0, GOLD); return s; }, wrap = function (w, h, s) { return '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%;height:100%;overflow:visible;cursor:grab">' + D.rect(0, 0, w, h, 'rgba(0,0,0,0)') + s + '</svg>'; };
        var place = function () {
          if (!hand.fresh) return; var k, a, live = X.started() && !X.won();
          if (kind === 'trade') [0, 1].forEach(function (k) { var sp = hand['ten' + k]; if (!live || d.p[k] < 10) { sp.hide(); return; } a = spot(k, 9); if (k) sp.lay(TRAY[1] + 14.2, a[1] + 13.5, 28.4, 28.4, wrap(28.4, 28.4, D.rect(0.3, 0.2, 27.8, 28, 'rgba(255,255,255,.01)', 1.2, 'stroke="#d6334a" stroke-width=".9" stroke-dasharray="2.2 1.4"'))); else sp.lay(TRAY[0] + 14.2, a[1] + 1.3, 28.4, 10, wrap(28.4, 10, D.rect(0.3, 2.7, 27.8, 4.7, 'rgba(255,255,255,.01)', 1.2, 'stroke="#d6334a" stroke-width=".9" stroke-dasharray="2.2 1.4"'))); });
          else [0, 1, 2].forEach(function (k) { var sp = hand['one' + k], n = d.p[k]; if (!live || !n) { sp.hide(); return; } a = spot(k, n - 1); if (k === 2) sp.lay(a[0] + 13.5, a[1] + 13.5, 27, 27, wrap(27, 27, piece(2, 0, 0, RED))); else if (k === 1) sp.lay(a[0] + 13.5, a[1] + 1.3, 27, 10, wrap(27, 10, piece(1, 0, 3.7, GOLD))); else sp.lay(a[0] + 1.35, a[1] + 1.3, 10, 10, wrap(10, 10, piece(0, 3.65, 3.7, TEAL))); });
          if (!live || d.hold < 0) hand.fresh.hide(); else { k = d.hold; var ten = kind === 'sell', h = k === 2 || (ten && k === 1) ? 27 : 10, dy = h === 10 ? 3.7 : 0, x = d.at < 0 ? 84 : TRAY[d.at] + 14.2, q = h === 27 && d.at < 0 ? 0.62 : 1, y = d.at < 0 ? (h === 27 ? 33.4 : 38.6) : TY + 15; hand.fresh.lay(x, y, 27 * q, h * q, wrap(27, h, '<g transform="translate(0 ' + dy + ')' + (d.at < 0 ? '' : ' rotate(-9 13 2)') + '">' + bundle(k, ten ? 10 : 1) + (ten ? '' : D.circ(13.5, 1.3, 2.9, '#fffaf0', 'stroke="#d6334a" stroke-width=".6"') + K.txt(13.5, 2.9, 1, 4.6, '#d6334a')) + '</g>')); }
        };
        var box = function () { // the customer and the order box
          var s = P.monster(12, 118, 1.25, '#9b6fd0', X.won() ? 'happy' : bad ? 'sad' : 'wow', 3) + D.rect(24, 88, 73, 31, BROWN, 3) + D.rect(25.2, 89.2, 70.6, 28.6, '#ffe9c4', 2.2), i, k, show = X.teach || X.help, q = 0.62, at = function (k, i) { return k === 2 ? [29 + i * 3, 96.6 + i * 1.4] : k === 1 ? [54, 113.4 - i * 2.3] : [77 + (i % 5) * 3.4, 111.4 - Math.floor(i / 5) * 4]; };
          for (k = 0; k < 3; k++) { s += K.txt([84, 62, 38][k], 94, NAMES[k], 3.4, '#8a5426'); for (i = 0; i < Math.max(B[k], d.box[k]); i++) { var a = at(k, i); if (i < d.box[k]) s += '<g transform="translate(' + a + ') scale(' + (k ? q : 0.95) + ')">' + piece(k, 0, 0, i < B[k] ? [TEAL, GOLD, RED][k] : '#8d8d98', hand.box === k && i === d.box[k] - 1 ? 'class="k-pop"' : '') + '</g>'; else if (show) s += D.rect(a[0], a[1], k ? 27 * q : 2.6, k === 2 ? 27 * q : k ? 1.7 : 2.6, 'none', 0.4, 'stroke="#b98a52" stroke-width=".45" stroke-dasharray="1.2 .9"'); } } hand.box = -1; return s;
        };
        var cottage = function (x, n, c1, name) { var t = Math.floor(n / 10), o = n % 10, s = '', i, k = 0.86, y = 50.4; for (i = 0; i < t; i++) s += '<g transform="translate(' + (x - 11.6) + ' ' + (y - 2.3 - i * 2.32) + ') scale(' + k + ')">' + piece(1, 0, 0, c1) + '</g>'; for (i = 0; i < o; i++) s += '<g transform="translate(' + (x - 11.6 + i * 2.32) + ' ' + (y - 2.6 - t * 2.32) + ') scale(' + k + ')">' + piece(0, 0, 0, TEAL) + '</g>'; return s + plate(x, y + 2.6, 12, n); };
        // a green building plate with studs, the crane, the tower, and the mayor with his blackboard
        var site = function () {
          var s = '', i, top, n = d.p, show = X.teach || X.help || X.won(), base = 108, x0 = 43, rows = function (k) { return base - 3 - k * U; }, g = pat('#86c9a4');
          s += '<g transform="translate(0 -5.6)">' + g.def + '<g transform="translate(2.8 62.4)">' + D.rect(0, 1, 94.5, 48.6, '#3f7f60', 1.6) + D.rect(0, 0, 94.5, 48.6, g.url, 1.6, 'opacity=".95"') + D.rect(0, 0, 94.5, 48.6, '#d9f2dd', 1.6, 'opacity=".55"') + '</g>';
          s += D.rect(38, base, 38, 2.2, BROWN, 1) + D.path('M82 ' + base + 'V66.500H54', 'none', 'stroke="#e88a2d" stroke-width="1.8"') + D.path('M80.600 104l2.800 -4 -2.8 -4 2.8 -4 -2.8 -4 2.8 -4 -2.8 -4 2.8 -4 -2.8 -4 2.8 -4', 'none', 'stroke="#a85a14" stroke-width=".5"') + D.rect(76, base - 1, 12, 3.4, '#a85a14', 1) + D.line(56.5, 66.5, 56.5, 70, '#5b4636', 0.6) + D.path('M55 70h3q.6 2.6 -1.5 2.6', 'none', 'stroke="#5b4636" stroke-width="1"');
          for (i = 0; i < n[1]; i++) s += piece(1, x0, rows(i), RED, hand.pop === 1 && i === n[1] - 1 && !fx.calm ? 'class="k-fall"' : ''); top = rows(n[1]) - (n[1] ? 0.7 : 0);
          for (i = 0; i < n[0]; i++) s += piece(0, x0 + (i % 10) * U, top - Math.floor(i / 10) * (U + 0.5), TEAL, hand.pop === 0 && i === n[0] - 1 && !fx.calm ? 'class="k-fall"' : '');
          if (show && d.moved) s += (n[1] ? D.path('M71.600 ' + rows(n[1] - 1).toFixed(2) + 'h1v' + (n[1] * U).toFixed(2) + 'h-1', 'none', 'stroke="#4a1c04" stroke-width=".5"') + D.text(74, rows(n[1] / 2) + 3.6, n[1] * 10, 4.6, '#c93d36', 'start') : '') + (n[0] ? D.text(41.6, top + 2.4, n[0], 4.6, '#1c6a96', 'end') : '');
          return s + duck(20, 109.4, 1.1, X.pick(), bad ? 'wow' : '', bad ? 'class="k-shake"' : 'class="k-bob"') + board() + '</g>';
        };
        // the blackboard writes down what the hands did: tens with tens, ones with ones
        var board = function () {
          var w = X.won(), see = X.teach || X.help || w, t = A[1] + B[1], o = A[0] + B[0], tens = see && d.p[1] === t, ones = see && d.p[0] === o, c = ['#ffb3a8', '#9be3dc', '#ffe08a'], L;
          if (kind === 'tell') L = see ? [A[1] * 10 + ' + ' + B[1] * 10 + ' = ' + (tens || w ? t * 10 : '?'), A[0] + ' + ' + B[0] + ' = ' + (ones || w ? o : '?'), w ? t * 10 + ' + ' + o + ' = ' + r.ans : ''] : ['?', '?', '?'];
          else if (kind === 'less') L = [A[1] + ' tens − ' + B[1] + ' tens', w ? '= ' + (A[1] - B[1]) + ' tens' : '= ?', w ? A[1] * 10 - r.b + ' + ' + A[0] + ' = ' + r.ans : '']; else L = [A[1] + ' rows, ' + A[0] + (A[0] === 1 ? ' brick' : ' bricks'), 'or ' + r.b + ' rows,', (w ? r.a - 10 * r.b : '?') + ' bricks'];
          return D.rect(3.6, 65, 33, 20.6, '#a86a35', 1.6) + D.rect(4.8, 66.2, 30.6, 18.2, '#24443c', 0.8) + L.map(function (q, i) { return K.txt(20.1, 72 + i * 5.2, q, q === '?' ? 5 : q.length > 13 ? 3.6 : 4, c[i]); }).join('');
        };
        var pulled = function () { var s = plate(50, 47.4, 38, 'Take away ' + r.b, '#fffdf6'), a = A[1] - d.p[1], b = A[0] - d.p[0], i; for (i = 0; i < a; i++) s += piece(1, 5 + (i % 3) * 30.4, 52.2, GOLD, 'class="k-pop"'); for (i = 0; i < b; i++) s += piece(0, 36 + i * 4, 52.2, TEAL); return s; };

        return {
          draw: function () {
            var s = '', step = X.step(), i, k; if (reveal) { if (!street.svg) street.svg = street(); V.set(street.svg); place(); return; } s = backdrop() + city();
            if (!X.started()) { s += P.glow(50, 74, 40, '#fff6c9', 0.9) + piece(1, 36.5, 93, RED) + piece(1, 36.5, 90.3, TEAL) + piece(1, 36.5, 87.6, GOLD) + duck(48, 87.5, 1.7, step ? X.pick() : '', squeeze % 2 ? 'wow' : '', squeeze ? 'class="k-shake"' : 'class="k-bob"'); }
            else if (tins) {
              s += tray(0) + tray(1) + tray(2);
              if (kind === 'add') { for (k = 0; k < 3; k++) s += wheel(k); if (X.teach || X.help) [0, 1].forEach(function (k) { if (d.p[k] >= 10) s += ring(k); }); s += duck(TRAY[0] + 13, spot(0, Math.max(0, d.p[0] - 1))[1] - 0.6, 0.94, X.pick(), bad ? 'wow' : '', bad ? 'class="k-shake"' : 'class="' + (quacks % 2 ? 'k-pop' : 'k-bob') + '"'); for (k = 0; k < 3; k++) s += plate(TRAY[k] + 14.2, TY - 1, 21, X.teach >= 2 || X.help ? many(d.p[k], k) : NAMES[k], (X.teach || X.help) && d.p[k] > 9 ? '#ffd0c7' : '#fffaf0'); }
              else { s += '<g transform="translate(0 -1)">' + paper() + machine() + '</g>'; if (kind === 'sell') s += box(); else { for (k = 0; k < 3; k++) s += plate(TRAY[k] + 14.2, 88.6, 26, many(d.p[k], k), d.p[k] > 9 ? '#ffd0c7' : '#fffaf0'); s += duck(18, 117.5, 1.15, X.pick(), bad ? 'wow' : '', bad ? 'class="k-shake"' : 'class="k-bob"') + D.path('M33 101q0 -5 5 -5h52q5 0 5 5v9q0 5 -5 5H38q-5 0 -5 -5v-2l-4 -1.5 4 -2.5z', '#fffdf6', 'stroke="' + BROWN + '" stroke-width=".5"') + K.txt(64, 104, bad ? 'That is not a ' + ONE[Math.max(0, d.at)] + '!' : d.hold > 0 ? 'Where does the 1 go?' : d.p[0] > 9 || d.p[1] > 9 ? 'Too many! Quack!' : 'All neat. Quack!', 5, '#4a1c04') + K.txt(64, 110.5, d.p[2] * 100 + ' + ' + d.p[1] * 10 + ' + ' + d.p[0], 4.2, '#8a5426'); } }
              burp = Math.max(0, burp - 1);
            } else {
              if (kind === 'tell') s += cottage(27, r.a, RED) + cottage(73, r.b, RED) + K.txt(50, 53, '+', 9, '#4a1c04'); else if (kind === 'same') s += cottage(50, r.a, RED); else s += pulled();
              s += site();
            }
            V.set(s); place(); hand.pop = -1;
          },
          point: function () {
            if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved) || X.help)) return null; var k, q = digits(r.ans);
            if (kind === 'add') { for (k = 0; k < 2; k++) if (d.p[k] >= 10) return [TRAY[k] + 18, TY + (k ? 28 : 36)]; if (X.teach < 2) return null; for (k = 2; k >= 0; k--) if (d.w[k] !== q[k]) return [TRAY[k] + 14.2 + ((q[k] - d.w[k] + 10) % 10 > 5 ? -5 : 11), 117]; return null; }
            if (kind === 'trade') return d.hold >= 0 ? (X.teach >= 2 ? [TRAY[d.hold] + 16, TY + 12] : [88, 44]) : d.p[0] >= 10 ? [TRAY[0] + 14, TY + TH - 2] : d.p[1] >= 10 ? [TRAY[1] + 14, TY + TH - 8] : null;
            if (kind === 'sell') return d.hold >= 0 ? [88, 44] : B[0] > d.p[0] + d.box[0] ? [TRAY[d.p[1] ? 1 : 2] + 14, TY + 34] : B[1] > d.p[1] + d.box[1] ? [TRAY[2] + 14, TY + 30] : null;
            if (kind === 'tell') return d.p[1] < A[1] + B[1] ? [24, 118] : d.p[0] < A[0] + B[0] ? [60, 118] : null; if (kind === 'less') return d.p[1] > A[1] - B[1] ? [24, 118] : null; return d.p[0] < r.a - 10 * r.b ? [60, 118] : null;
          },
          miss: function () {
            bad = true; fx.shake(st, 1.3); sound('toot'); fx.note(st, 50, 60, 'Quack?!', '#ffd63b'); var n = d.p[1] * 10 + d.p[0], q = digits(r.ans), k;
            if (kind === 'add') { k = d.p[0] >= 10 ? 0 : d.p[1] >= 10 ? 1 : -1; X.say(k >= 0 ? many(d.p[k], k) + '! One wheel holds 9 at most. Click ten!' : 'The door will not open. Count the ' + NAMES[[2, 1, 0].filter(function (i) { return d.w[i] !== q[i]; })[0]] + ' again!'); }
            else if (kind === 'trade') X.say(d.hold >= 0 ? (d.at < 0 ? 'The new block still needs a home!' : 'It does not fit there! It is as long as ten bricks.') : 'One tray still holds ten. Feed the machine!');
            else if (kind === 'sell') X.say(d.box.join() === '0,0,0' ? 'The box is empty! He is so hungry.' : 'He asked for ' + B[2] + ', ' + B[1] + ' and ' + B[0] + '. Look in the box!');
            else X.say(kind === 'less' ? 'Hmm! Now it is ' + n + '. One brick is only 1.' : kind === 'same' ? 'That makes ' + n + ', not ' + r.a + '. Keep going!' : d.p[1] ? 'That is only ' + n + '. Count the ' + (d.p[1] < A[1] + B[1] ? 'rows' : 'bricks') + ' again!' : 'So tiny! Your tower is only ' + n + '.');
            X.later(4600, function () { bad = false; X.say(X.askFor()); });
          },
          win: function () {
            bad = false; won(r.ans); var last = X.index === X.total - 1, L; fx.boom(st, 'star', 50, 64, { n: 20 }); sound('ding');
            X.sk.after(1150, function () { L = M.city.length; reveal = true; keys.forEach(function (k) { k.hide(); }); X.draw(); var x = 50 + (L - 1) / 2 * Math.min(19.4, 26 - L); sound('chop'); fx.punch(st, x, 100, 1.08); fx.boom(st, 'dust', x, 111, { n: 26 }); X.sk.after(420, function () { sound('toot'); fx.boom(st, 'confetti', x, 70, { n: 50 }); fx.note(st, Math.min(84, x), 44, last ? 'QUACK!' : 'Quack!', '#ffd63b'); }); });
            X.say(last ? 'The whole city is done. Quack, quack!' : kind === 'sell' ? 'Yum! ' + r.ans + ' blocks are left for the city.' : 'Quack! A new house for the city.'); if (last) fx.finale(X, [RED, TEAL, GOLD]);
          }
        };
      }
    });
  });
})();
