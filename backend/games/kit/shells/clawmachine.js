/* Sidekick game shell: clawmachine. Claw Machine, on the pier. Captain Pinch the crab runs it. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   The claw puts every prize in a column, and the columns are a graph the child built. Then the child answers by moving things.
     { want: 'fewer', of: ['🧸', 'bears', 5], my: ['🦆', 'ducks', 8], trap: 6 }          make the second column fewer, more or same. trap: how many ducks the slip makes
     { count: [['🐸', 'frogs', 3], ['🦆', 'ducks', 2]], rest: [0, 1, 0] }                   put the rest in the columns, then roll each number. trap: every number counts all
     { groups: ['pets', 'toys', 'foods'], items: [['🐶', 0], ['⚽', 1], ...], trap: [4, 0] }  sort them all. trap: [item, column], or [item, -1] left out
     { graph: [['🍎', 'apples', 4], ...], pack: 1, ask: ..., trap: [1, 5] }                  read the graph and pack that many of fruit 1 in the drawer
     { graph: [...], tip: [0, 1, 2], trap: [2] }                                            tip these columns into the tray of ten and roll how many
     { graph: [...], extra: [0, 1], less: false, trap: 5 }                                  how many more: lift the extra ones off column 0
   Round keys: one of the sets above; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), booth ('coral' 'teal' 'violet' 'gold' 'mint' 'night'), charms (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, BOOTH = 'coral';
  var BOOTHS = { coral: { sky: ['#4fbdea', '#bfeefb', '#fff0d8'], cab: '#ee5a5a', wall: ['#fff0f5', '#ffc9dc'], dot: '#ff9dbd' }, teal: { sky: ['#ff8a66', '#ffc18c', '#ffeabf'], cab: '#139f9c', wall: ['#e9fbff', '#b2e6f5'], dot: '#7fcfe8' }, violet: { sky: ['#6a6ee0', '#b9a8f2', '#ffd6e6'], cab: '#8558ea', wall: ['#f6f0ff', '#d9c8ff'], dot: '#b99bff' }, gold: { sky: ['#3fb6d9', '#a9e8ea', '#fff6cf'], cab: '#f29b1d', wall: ['#fffbe6', '#ffe6a6'], dot: '#ffce5c' }, mint: { sky: ['#5aa9ee', '#c5e6ff', '#fff3e0'], cab: '#2fae69', wall: ['#f0fdeb', '#c4efc9'], dot: '#8edb9d' }, night: { sky: ['#171c54', '#3d3a94', '#b0609f'], cab: '#e84a8a', wall: ['#4a4fae', '#6b55b8'], dot: '#8f86e6' } };

  // Captain Pinch: two claws, two eyes on stalks and a captain's cap
  var pinch = function (m) {
    var b = P.grad(['#ff9a76', '#f4553f', '#cf3238'], 'ball'), up = m === 'yay', oh = m === 'oh', cy = up ? 30 : oh ? 44 : 56, i, s = b.def;
    for (i = 0; i < 3; i++) s += '<path d="M' + (28 + i * 3) + ' ' + (80 + i * 4) + 'q-12 0 -15 10M' + (72 - i * 3) + ' ' + (80 + i * 4) + 'q12 0 15 10" fill="none" stroke="#c22f36" stroke-width="4.4" stroke-linecap="round"/>';
    [0, 1].forEach(function (k) { s += '<g transform="' + (k ? 'translate(100 0) scale(-1 1)' : '') + '"><path d="M26 70Q10 74 13 ' + (cy + 12) + '" fill="none" stroke="#d63a3a" stroke-width="7" stroke-linecap="round"/><path d="M14 ' + (cy + 13) + 'q-13 -3 -11 -17 1 -8 8 -11 -1 8 4 11 0 -8 6 -12 8 7 5 18 -3 10 -12 11z" fill="' + b.url + '"/></g>'; });
    s += D.line(40, 56, 38, 42, '#d63a3a', 5) + D.line(60, 56, 62, 42, '#d63a3a', 5) + D.oval(50, 72, 31, 22, b.url) + D.oval(42, 63, 12, 5, '#ffffff', 'opacity=".25"');
    s += [37, 63].map(function (x) { return D.circ(x, 38, 10, '#ffffff') + (up ? '<path d="M' + (x - 5) + ' 40q5 -8 10 0" fill="none" stroke="#33202c" stroke-width="3" stroke-linecap="round"/>' : D.circ(x + (x < 50 ? 1.6 : -1.6), 39, oh ? 4.2 : 5.2, '#33202c') + D.circ(x + (x < 50 ? 3 : 0), 36.6, 1.8, '#ffffff')); }).join('');
    s += '<path d="M33 25q0 -13 17 -14 17 1 17 14l-3 5h-28z" fill="#ffffff"/><path d="M34 25h32l-1.6 5.6h-28.8z" fill="#28407c"/><path d="M36 30.6q14 5 28 0l1 3q-15 5 -30 0z" fill="#1b2c58"/><circle cx="50" cy="21" r="4" fill="#ffd23f"/><path d="M50 18.2v5.4M47.6 21.4q2.4 3 4.8 0" stroke="#28407c" stroke-width="1" fill="none"/>';
    return s + D.oval(30, 74, 4.6, 3, '#ffb0a0', 'opacity=".8"') + D.oval(70, 74, 4.6, 3, '#ffb0a0', 'opacity=".8"') + (oh ? D.oval(50, 79, 4, 5, '#6d1f2c') : '<path d="M38 74q12 5 24 0 -2 12 -12 12t-12 -12z" fill="#6d1f2c"/><path d="M44 82q6 -4 12 0 -6 5 -12 0z" fill="#ff8f9d"/>');
  };
  K.look('clawmachine', { world: 'sky|none|0||chip|2', host: '🦀', fx: 'coin', face: pinch, art: function (p) {
    var L = BOOTHS[BOOTH], T = p.T, t = p.top, g = P.grad(L.sky), c = P.grad([P.light(L.cab, 0.18), L.cab, P.dark(L.cab, 0.2)]), w = P.grad(L.wall), i, s = g.def + c.def + w.def + '<rect width="100" height="' + T + '" fill="' + g.url + '"/>', night = BOOTH === 'night';
    if (night) for (i = 0; i < 30; i++) s += D.circ(p.rnd() * 100, p.rnd() * 48, 0.2 + p.rnd() * 0.35, '#fff', 'opacity="' + (0.5 + p.rnd() * 0.5) + '"');
    s += night ? P.moon(14, t - 5, 4.6) : P.sun(14, t - 5, 4.8) + P.face(14, t - 5.6, 0.58, 'happy', '#8a4b12');
    // the big wheel at the end of the pier
    s += '<g class="k-spin" style="animation-duration:60s">' + D.circ(56, t + 8, 19, 'none', 'stroke="#ffffff" stroke-width="1.1" opacity=".9"'); for (i = 0; i < 8; i++) { var a = i / 8 * 6.2832; s += D.line(56, t + 8, 56 + 19 * Math.cos(a), t + 8 + 19 * Math.sin(a), '#ffffff', 0.5, 'opacity=".75"') + D.circ(56 + 19 * Math.cos(a), t + 8 + 19 * Math.sin(a), 2.5, ['#ff5d73', '#ffd23f', '#3bceac', '#4d9de0'][i % 4]); } s += '</g>';
    if (!night) s += D.path('M30 ' + (t - 1) + 'q1.6 -2 3 0 1.4 -2 3 0M37 ' + (t + 3) + 'q1.2 -1.6 2.4 0 1.2 -1.6 2.4 0', 'none', 'stroke="#ffffff" stroke-width=".6"');
    // the machine: a rounded cabinet, a glass room with a papered wall, a panel below
    s += D.rect(0.8, t + 24.4, 98.4, T - t, P.dark(L.cab, 0.42), 5) + D.rect(1.4, t + 23.4, 97.2, T - t, c.url, 5) + D.rect(4.4, t + 27.4, 91.2, 72, P.dark(L.cab, 0.5), 3) + D.rect(5.4, t + 28.4, 89.2, 70, w.url, 2.4);
    for (i = 0; i < 40; i++) { var x = 10 + (i % 8) * 11.4 + (Math.floor(i / 8) % 2) * 5.7, y = t + 34 + Math.floor(i / 8) * 13; if (x < 93) s += BOOTH === 'night' || BOOTH === 'violet' ? P.at(x, y, 0.36, '<path d="M0 -4l1.2 2.7 2.9 .3 -2.2 2 .7 2.9 -2.6 -1.5 -2.6 1.5 .7 -2.9 -2.2 -2 2.9 -.3z" fill="' + L.dot + '" opacity=".6"/>') : BOOTH === 'teal' ? D.path('M' + (x - 2.4) + ' ' + y + 'q1.2 -1.4 2.4 0t2.4 0', 'none', 'stroke="' + L.dot + '" stroke-width=".7" opacity=".7"') : D.circ(x, y, 0.9, L.dot, 'opacity=".55"'); }
    s += D.rect(5.4, t + 28.4, 89.2, 3, '#5b6488', 1) + D.rect(5.4, t + 28.4, 89.2, 1, '#97a2c9', 0.5) + D.rect(5.4, t + 95.4, 89.2, 3, P.dark(L.wall[1], 0.18), 1);
    for (i = 0; i < 17; i++) s += D.circ(5 + i * 5.62, t + 25.6, 1, i % 2 ? '#fff6c9' : '#ffd23f', i % 2 ? 'class="k-glow"' : '') ; for (i = 0; i < 12; i++) s += D.circ(3, t + 32 + i * 5.8, 0.9, i % 2 ? '#ffd23f' : '#fff6c9', i % 2 ? '' : 'class="k-glow"') + D.circ(97, t + 32 + i * 5.8, 0.9, i % 2 ? '#ffd23f' : '#fff6c9', i % 2 ? '' : 'class="k-glow"');
    return s + D.poly([[62, t + 32], [74, t + 32], [46, t + 95], [34, t + 95]], '#ffffff', 'opacity=".12"') + D.poly([[79, t + 32], [83, t + 32], [55, t + 95], [51, t + 95]], '#ffffff', 'opacity=".1"');
  } });

  var INK = '#4a2412', CELL = 8, BASE = 94.6, TOYS = ['🧸', '🦄', '🚀', '🐙', '🦖'];
  var claw = function (open, charm, held, big) {
    var s = '<rect x="-.55" y="-80" width="1.1" height="81" fill="#8d97bd"/><rect x="-.15" y="-80" width=".3" height="81" fill="#c9d0ea"/>', a = open ? 14 : -6;
    s += held ? D.pic(held, 0, big ? 17.5 : 14.2, 8.4 * (big || 1)) : ''; [-1, 1].forEach(function (k) { s += '<g transform="scale(' + k + ' 1) rotate(' + -a + ' 3 6)"><path d="M2.6 5.6Q8.6 7.4 7.2 12.6 6.6 15.6 3.4 17.2" fill="none" stroke="#6b7487" stroke-width="2" stroke-linecap="round"/><path d="M2.6 5.6Q8.2 7.4 6.9 12.4" fill="none" stroke="#c7cee6" stroke-width=".8" stroke-linecap="round"/></g>'; });
    return '<svg viewBox="-10 0 20 20" style="position:absolute;left:-10cqw;top:0;width:20cqw;height:20cqw;overflow:visible">' + s + '<path d="M-3.6 1h7.2l1.4 5.6q-5 2.6 -10 0z" fill="#ffd23f" stroke="#d99a1d" stroke-width=".5"/>' + D.pic(charm, 0, 4.3, 4.4) + '</svg>';
  };
  var cap = function (t) { return t.charAt(0).toUpperCase() + t.slice(1); }, one = function (n, t) { return n === 1 ? t.replace(/ies$/, 'y').replace(/s$/, '') : t; };

  S.shell.add('clawmachine', function (spec) {
    BOOTH = BOOTHS[spec.booth] ? spec.booth : 'coral';
    return K.build('clawmachine', spec, {
      picks: ['⭐', '❤️', '🌈', '⚡', '🍀', '🦋'], pickKey: 'charms', pickLabel: 'Stick this on the claw', lines: ['Pick a sticker for the claw!', 'Drop a coin in. Tap 3 times!'], intro: 'Pick a sticker for the claw. Then drop a coin in!', ear: true,
      host: '🦀', hostLabel: 'Captain Pinch', emoji: '🕹️', done: 'You won the whole machine!', last: 'Last coin. You can do it!', askSize: 4.4, cheerAt: [50, 36],
      like: function (r) { return r.kind === 'cmp' ? (r.n > r.b ? 'add' : 'take') : r.kind; },   // an example adds when the child has to add
      read: function (o, name) {
        var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, bad = function (t) { fail('clawmachine', name + ' ' + t); }, r = {}, sum = function (l) { return l.reduce(function (a, b) { return a + b; }, 0); };
        if (o.want) { r.kind = 'cmp'; r.want = o.want; r.of = o.of; r.my = o.my; r.a = o.of && o.of[2]; r.b = o.my && o.my[2]; r.ok = function (b) { return r.want === 'fewer' ? b < r.a : r.want === 'more' ? b > r.a : b === r.a; }; if (!int(r.a, 1, 7) || !int(r.b, 0, 7) || !/^(fewer|more|same)$/.test(o.want) || r.ok(r.b)) bad('needs `want`, `of` and `my` (0 to 7), and a start that is not the answer'); r.n = r.ok(r.b) ? r.b : r.want === 'fewer' ? r.a - 1 : r.want === 'more' ? r.a + 1 : r.a; r.trap = o.trap; if (!int(o.trap, 0, 7) || r.ok(o.trap) || o.trap === r.b) bad('needs a `trap` count that does not fit'); }
        else if (o.count) { r.kind = 'count'; r.g = o.count; r.rest = o.rest || []; r.items = r.rest.map(function (c) { return [r.g[c][0], c]; }); r.n = r.g.map(function (g, i) { return g[2] + r.rest.filter(function (c) { return c === i; }).length; }); r.all = sum(r.n); if (r.g.length < 2 || r.g.length > 3 || r.n.some(function (v) { return !int(v, 0, 7); }) || r.all > 12 || r.rest.length > 6) bad('needs `count` with 2 or 3 groups up to 7'); }
        else if (o.groups) { r.kind = 'sort'; r.g = o.groups.map(function (t, i) { return [o.icons ? o.icons[i] : '', t, 0]; }); r.items = o.items; r.trap = o.trap || [o.items.length - 1, -1]; r.n = r.g.map(function (g, i) { return r.items.filter(function (q) { return q[1] === i; }).length; }); if (r.g.length !== 3 || !Array.isArray(r.items) || r.items.length < 4 || r.items.length > 12 || r.n.some(function (v) { return v > 7; }) || r.items[r.trap[0]][1] === r.trap[1]) bad('needs three `groups`, 4 to 12 `items` and a `trap` that is not right'); }
        else if (o.graph) { r.g = o.graph; if (r.g.length !== 3 || r.g.some(function (g) { return !int(g[2], 0, 7); })) bad('needs a `graph` with three columns up to 7'); r.v = r.g.map(function (g) { return g[2]; }); r.max = r.v.indexOf(Math.max.apply(null, r.v));
          if (o.pack != null) { r.kind = 'pack'; r.k = o.pack; r.n = r.v[r.k]; r.q = o.q || 'how'; r.trap = o.trap || [r.max, r.v[r.max]]; if (r.trap[0] === r.k && r.trap[1] === r.n) bad('needs a different `trap`'); }
          else if (o.tip) { r.kind = 'tip'; r.t = o.tip; r.n = sum(o.tip.map(function (i) { return r.v[i]; })); r.trap = o.trap || (o.tip.length === 3 ? [r.max] : [0, 1, 2]); r.trapN = sum(r.trap.map(function (i) { return r.v[i]; })); if (r.trapN === r.n || r.n > 20) bad('needs a different `trap`'); }
          else if (o.extra) { r.kind = 'extra'; r.hi = o.extra[0]; r.lo = o.extra[1]; r.less = !!o.less; r.n = r.v[r.hi] - r.v[r.lo]; r.trap = o.trap != null ? o.trap : r.v[r.hi]; if (r.n < 1 || r.trap === r.n || !int(r.trap, 1, r.v[r.hi])) bad('needs `extra`: [taller, shorter]'); } else bad('needs pack, tip or extra'); }
        else bad('needs one of want, count, groups, graph');
        return r;
      },
      data: function (G) { var r = G.r; return { b: r.b || 0, at: (r.items || []).map(function () { return -1; }), hold: -1, num: [0, 0, 0], box: [0, 0, 0], tip: [0, 0, 0], off: [0, 0, 0] }; },
      how: function (G) { var r = G.r; return { cmp: r.kind === 'cmp' ? ['The ' + r.of[1] + ' stay. You change the ' + r.my[1] + '.', r.n > r.b ? 'Tap the pile to add one.' : 'Tap the column to take one away.'] : 0, count: r.kind === 'count' ? ['Drag the loose prizes to their columns.', { at: r.items.length * 2, say: 'Now roll the number under each column.' }] : 0, sort: ['Drag a prize to the column where it belongs.', 'Go on until the pit is empty.'], pack: r.kind === 'pack' ? ['One picture on the poster is one kid.', 'Tap a crate to pack one. We need ' + r.n + '.'] : 0, tip: r.kind === 'tip' ? ['Tap a column to tip it into the tray.', { at: r.t.length, say: 'Count the tray. Then roll the number.' }] : 0, extra: ['Look at two columns, side by side.', 'Tap the tall one to lift off the extra ones.'] }[r.kind]; },
      say: function (G) { var r = G.r; return { cmp: r.n > r.b ? 'Tap the pile to add one. Tap the column to take one away!' : 'Tap the column to take one away. Tap the pile to add one!', count: 'Put the rest in their columns. Then roll the numbers!', sort: 'Drag each prize to its column. Leave nothing out!', pack: 'Read the graph. One picture is one kid!', tip: 'Tap a column to tip it into the tray. Then roll how many!', extra: 'Match them side by side. Lift off the extra ones!' }[r.kind]; },
      ask: function (G) {
        var r = G.r, g = r.g;
        if (r.kind === 'cmp') return r.want === 'same' ? 'Make the same: as many ' + r.my[1] + ' as ' + r.of[1] + '!' : 'Make ' + r.want + ' ' + r.my[1] + ' than ' + r.of[1] + '!';
        if (r.kind === 'count') return 'How many ' + g.map(function (q) { return q[1]; }).join('? How many ') + '?'; if (r.kind === 'sort') return 'What a mess! Sort ' + g[0][1] + ', ' + g[1][1] + ' and ' + g[2][1] + '.';
        if (r.kind === 'pack') return r.q === 'most' ? 'What did the most kids pick? Pack that many!' : r.q === 'least' ? 'What did the fewest kids pick? Pack that many!' : 'How many kids picked ' + g[r.k][0] + ' ' + g[r.k][1] + '? Pack that many!';
        if (r.kind === 'tip') return r.t.length === 3 ? 'I want them all! How many in all? ' + g.map(function (q) { return q[0]; }).join('') : 'Only the ' + r.t.map(function (i) { return g[i][1]; }).join(' and ') + ', please! How many' + (r.t.length > 1 ? ' together?' : '?');
        return r.less ? 'How many fewer ' + g[r.lo][1] + ' than ' + g[r.hi][1] + '?' : 'How many more ' + g[r.hi][1] + ' than ' + g[r.lo][1] + '?';
      },
      action: function (G) { return { cmp: 'Check it!', count: 'Check it!', sort: 'All done!', pack: 'Send the box!', tip: 'Check it!', extra: 'That many!' }[G.r.kind]; },
      win: function (G) {
        var r = G.r, g = r.g, d = G.now || {};
        if (r.kind === 'cmp') return r.want === 'same' ? r.a + ' and ' + r.a + '. The same!' : 'Yes, ' + r.want + ' ' + r.my[1] + ' than ' + r.of[1] + '!';
        if (r.kind === 'count' || r.kind === 'sort') return g.map(function (q, i) { return r.n[i] + ' ' + one(r.n[i], q[1]); }).join(', ') + '.';
        if (r.kind === 'pack') return r.n + ' ' + (r.n === 1 ? 'kid' : 'kids') + ' picked ' + g[r.k][1] + '.'; if (r.kind === 'tip') return r.t.length > 1 ? r.t.map(function (i) { return r.v[i]; }).join(' + ') + ' = ' + r.n + '.' : 'There ' + (r.n === 1 ? 'is 1 ' : 'are ' + r.n + ' ') + one(r.n, g[r.t[0]][1]) + '.';
        return r.v[r.hi] + ' and ' + r.v[r.lo] + '. That is ' + r.n + (r.less ? ' fewer ' + g[r.lo][1] : ' more ' + one(r.n, g[r.hi][1])) + '.';
      },
      lesson: function (G) {
        var r = G.r, g = r.g;
        if (r.kind === 'cmp') return r.want === 'same' ? ['There are ' + r.a + ' ' + r.of[1] + '.', 'Every one needs a partner. Add ' + r.my[1] + ' until nobody is alone.', 'Now both have ' + r.a + '. The same!'] : r.want === 'more' ? ['Match them in pairs, side by side.', 'More means some are left with no partner.', 'So we need ' + r.n + ' ' + r.my[1] + '. That is more than ' + r.a + '.'] : ['Match them in pairs, side by side.', 'Fewer means not enough to go around.', 'So we stop at ' + r.n + ' ' + r.my[1] + '. That is fewer than ' + r.a + '.'];
        if (r.kind === 'count') return ['First every prize goes to its own column.', { at: r.items.length * 2, say: 'Now count only one column at a time: ' + r.n[0] + ' ' + g[0][1] + '.' }, { at: r.items.length * 2 + r.n[0], say: 'Then the next one: ' + r.n[1] + ' ' + g[1][1] + '.' }];
        if (r.kind === 'sort') return ['Ask: what is it? Then find its column.', 'Every prize goes in one column. Only one!', { at: r.items.length * 2 - 2, say: 'Look for the last one. Nothing stays out.' }];
        if (r.kind === 'pack') return r.q === 'how' ? ['We want ' + g[r.k][1] + '. Look only at that column.', 'Count it: ' + r.n + '. So pack ' + r.n + '.'] : [r.q === 'most' ? 'The most is the tallest column.' : 'The fewest is the shortest column.', 'That is ' + g[r.k][1] + '. Count them: ' + r.n + '.', 'So pack ' + r.n + '.'];
        if (r.kind === 'tip') return r.t.length > 1 ? [(r.t.length === 3 ? 'In all means every column. ' : 'Together means both columns. ') + 'Tip them in.', { at: r.t.length, say: 'Now count them all: ' + r.t.map(function (i) { return r.v[i]; }).join(' and ') + ' make ' + r.n + '.' }] : ['We want only the ' + g[r.t[0]][1] + '.', { at: 1, say: 'Count them: ' + r.n + '.' }];
        return ['Look at ' + g[r.hi][1] + ' and ' + g[r.lo][1] + '. Match them in pairs.', r.v[r.lo] + ' have a partner. The rest are extra.', 'Lift off the extra ones: ' + r.n + '. That is how many ' + (r.less ? 'fewer' : 'more') + '.'];
      },
      why: function (G) { var r = G.r; return r.kind === 'cmp' ? (r.want === 'fewer' ? 'Fewer means not as many. Take some away!' : r.want === 'more' ? 'More means some are left over. Add some!' : 'The same means nobody is left over.') : { count: 'That counts everybody. Count only one column!', sort: 'Every prize goes in one column. Look again!', pack: r.q === 'least' ? 'That is the tallest. The fewest is the shortest!' : r.q === 'most' ? 'The most is the tallest column.' : 'That is the tallest one. Look at the ' + (r.g ? r.g[r.k || 0][1] : '') + '!', tip: r.kind === 'tip' && r.t.length === 3 ? 'That is only a part. In all means every column.' : 'Tip only what the Captain asks for.', extra: 'Those with a partner stay. Lift only the extra ones.' }[r.kind]; },
      steps: function (G, slip) {
        var r = G.r, out = [], t = function (id, n) { if (n > 0) out.push({ tap: id, times: n }); }, each = function (id, n) { for (var i = 0; i < n; i++) out.push({ tap: id }); };
        if (r.kind === 'cmp') { var v = (slip ? r.trap : r.n) - r.b; each(v > 0 ? 'pile' : 'c1', Math.abs(v)); }
        if (r.kind === 'count' || r.kind === 'sort') r.items.forEach(function (q, i) { var c = slip && r.kind === 'sort' && i === r.trap[0] ? r.trap[1] : q[1]; if (c < 0) return; t('g' + i, 1); t('c' + c, 1); });
        if (r.kind === 'count') r.n.forEach(function (n, i) { t('u' + i, slip ? r.all : n); });
        if (r.kind === 'pack') t('g' + (slip ? r.trap[0] : r.k), slip ? r.trap[1] : r.n);
        if (r.kind === 'tip') { (slip ? r.trap : r.t).forEach(function (i) { t('c' + i, 1); }); t('u0', slip ? r.trapN : r.n); }
        if (r.kind === 'extra') each('c' + r.hi, slip ? r.trap : r.n);
        return out;
      },
      ready: function (r, d) { return d.moved && d.hold < 0; },
      check: function (r, d) { return r.kind === 'cmp' ? r.ok(d.b) : r.kind === 'sort' ? sorted(r, d) : r.kind === 'count' ? sorted(r, d) && r.n.every(function (n, i) { return d.num[i] === n; }) : r.kind === 'pack' ? d.box.every(function (n, i) { return n === (i === r.k ? r.n : 0); }) : r.kind === 'tip' ? d.num[0] === r.n && tipped(d, r.t) : d.off.every(function (n, i) { return n === (i === r.hi ? r.n : 0); }); },
      trap: function (r, d) { return r.kind === 'cmp' ? d.b === r.trap : r.kind === 'sort' ? r.items.every(function (q, i) { return d.at[i] === (i === r.trap[0] ? r.trap[1] : q[1]); }) : r.kind === 'count' ? r.n.every(function (n, i) { return d.num[i] === r.all; }) : r.kind === 'pack' ? d.box.every(function (n, i) { return n === (i === r.trap[0] ? r.trap[1] : 0); }) : r.kind === 'tip' ? d.num[0] === r.trapN && tipped(d, r.trap) : d.off.every(function (n, i) { return n === (i === r.hi ? r.trap : 0); }); },
      scene: function (X) { return SCENES[X.r.kind](X); }
    });
  });
  function sorted(r, d) { return r.items.every(function (q, i) { return d.at[i] === q[1]; }); }
  function tipped(d, list) { return d.tip.every(function (v, i) { return !!v === (list.indexOf(i) >= 0); }); }

  // ---- what all games share: the claw (it runs on its own layer), the coin, the shelf of prizes won
  function common(X) {
    var st = X.stage, V = K.view(X, 0, 26, 100, 98, 2), M = { V: V, held: null, lost: false }, run = 0, live = function () { return X.started() && !X.won() && !st.locked; };
    var box = X.g(st.sprite({ html: '<div style="position:absolute;inset:0;overflow:hidden;border-radius:2cqw"><div class="cw" style="position:absolute;left:44cqw;top:3cqw;width:0;height:0"></div></div>', w: 89, h: 70, x: 50, y: 63.4, z: 3, label: 'The claw' })); box.el.style.pointerEvents = 'none';
    var cw = box.el.querySelector('.cw'), to = function (x, y, ms) { cw.style.transition = 'left ' + (ms || 0) + 'ms ease-in-out,top ' + (ms || 0) + 'ms ease-in-out'; cw.style.left = (Math.max(9, Math.min(91, x)) - 5.5) + 'cqw'; cw.style.top = (y - 28.4) + 'cqw'; }, dress = function (open, big) { cw.innerHTML = claw(open, X.pick(), M.held, big); };
    M.rest = function () { to(M.home || 50, 32, 300); }; M.live = live; M.to = to; M.dress = dress; dress(true); to(50, 32);
    // the claw fetches: down to a, close, up, over to b, open. What happened is already true; this only shows it
    M.trip = function (a, b, e, then) { var me = run += 1; M.held = null; dress(true); to(a[0], a[1] - 13, fx.calm ? 0 : 130); X.sk.after(140, function () { if (me !== run) return; M.held = e; dress(false); to(a[0], 33, 110); }); X.sk.after(260, function () { if (me !== run) return; to(b[0], Math.max(32, b[1] - 15), 170); }); X.sk.after(450, function () { if (me !== run) return; M.held = null; dress(true); if (then) then(); X.sk.after(260, function () { if (me === run) M.rest(); }); }); };
    M.grab = function (a, e) { run += 1; M.held = e; to(a[0], a[1] - 13, 0); dress(false); to(a[0], 34, 180); };
    M.drop = function (b) { var me = run += 1; to(b[0], Math.max(32, b[1] - 15), 150); X.sk.after(160, function () { if (me !== run) return; M.held = null; dress(true); }); X.sk.after(420, function () { if (me === run) M.rest(); }); };
    // hands on the glass. find(x, y, holding) says which key is under the finger; a drag takes the claw along
    M.hands = function (find, two) {
      var from = null, id = null, moved = false, el = K.touch(st, { x: 5, y: 28, w: 90, h: 70, z: 12, relative: true, on: live, value: function () { return 0; }, start: function (p) { from = p; moved = false; id = find(p[0], p[1], X.d.hold >= 0); if (two && id && id[0] === 'g' && X.d.hold < 0) { press(id); id = 'held'; } },
        want: function (x, y) { if (!from) return null; if (Math.hypot(x - from[0], y - from[1]) > 4) moved = true; if (moved) { run += 1; to(x, Math.max(31, y - 13), 0); } return null; } });
      var press = function (k) { var sp = st.sprites[k]; if (sp && !sp.el.classList.contains('sk-hidden')) sp.el.click(); };
      if (el) el.addEventListener('pointerup', function (e) { if (!live()) { from = null; return; } var b = st.el.getBoundingClientRect(), u = b.width / 100, x = (e.clientX - b.left) / u, y = (e.clientY - b.top) / u, k = id; if (!from) { k = find(x, y, X.d.hold >= 0); if (k) press(k); return; } from = null; if (two && X.d.hold >= 0) { if (id !== 'held' || moved) { k = find(x, y, true); if (k) press(k); else if (moved) press('pit'); } return; } if (k) press(k); else { to(x, Math.max(31, y - 13), 200); sound('tick'); fx.boom(st, 'dust', x, y, { n: 4, size: 0.6, colors: ['#ffffff'] }); X.sk.after(420, function () { if (X.d.hold < 0) M.rest(); }); } });
      return el;
    };
    // coin first
    var token = function (n) { return '<svg viewBox="-12 -12 24 24">' + P.coin(0, 0, 10, null) + D.path('M0 -5.4l1.6 3.6 3.9 .4 -2.9 2.6 .9 3.9 -3.5 -2 -3.5 2 .9 -3.9 -2.9 -2.6 3.9 -.4z', '#fff3b0', 'stroke="#c98a1d" stroke-width=".6"') + (n ? '<path d="M-6 -6l3 3" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>' : '') + '</svg>'; };
    X.play({ html: token(1), w: 34, h: 34, x: 50, y: 62, label: 'The gold coin', hand: [59, 72], onTap: function (n) { sound(n < 3 ? 'ding' : 'toot'); fx.boom(st, 'coin', 50, 60, { n: 6 + n * 5 }); fx.shake(st, 0.3 * n); if (n === 3) { fx.fly(st, '', [50, 62], [88, 112], { html: token(1), size: 14, ms: 480, spin: 720 }); fx.flash(st, 'rgba(255,240,170,.7)'); } } });
    var nap = X.gate ? K.view(X, 0, 26, 100, 72, 3, true) : null; if (nap && X.step() === 0) nap.set(TOYS.map(function (e, i) { return '<g class="k-bob" style="animation-delay:-' + i * 0.5 + 's">' + D.pic(e, 16 + i * 17, 84 - (i % 2) * 11, 15) + '</g>'; }).join('') + '<g transform="translate(50 32) scale(1.5)">' + claw(true, '⭐', null).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '').replace(/y="-80"/g, 'y="-3"').replace(/height="81"/g, 'height="4"') + '</g>');
    M.picked = function () { if (nap) nap.set(''); dress(true); }; M.begin = function () { dress(true); };
    M.shelf = function () { if (!M.homed) { M.homed = true; M.rest(); } var s = '', i, n = X.index + (X.won() ? 1 : 0); for (i = 0; i < n; i++) s += '<g class="' + (X.won() ? 'k-bob' : '') + '" style="animation-duration:.8s;animation-delay:-' + i * 0.2 + 's">' + D.pic(TOYS[i], 29 + i * 9, 4.6, 8) + '</g>'; return s; };
    M.item = function (e, x, y, o) { o = o || {}; return '<g ' + (o.cls ? 'class="' + o.cls + '" style="' + (o.style || '') + '"' : '') + '>' + D.pic(e, x, y, o.s || 7.8) + '</g>'; };
    M.slot = function (x, i) { return [x, BASE - 4.2 - i * CELL]; };
    // a column: a shelf, cells to scale, and its name on a plank below the glass
    M.col = function (x, w, name, n, o) { o = o || {}; var s = D.rect(x - w / 2, BASE - 7 * CELL - 0.6, w, 7 * CELL + 0.6, o.hot ? 'rgba(255,241,160,.9)' : 'rgba(255,255,255,' + (BOOTH === 'night' ? '.62' : '.5') + ')', 2), i; for (i = 1; i < 7; i++) s += D.line(x - w / 2 + 1.4, BASE - i * CELL, x + w / 2 - 1.4, BASE - i * CELL, 'rgba(90,60,110,.16)', 0.35); return s + D.rect(x - w / 2 - 0.6, BASE - 0.2, w + 1.2, 1.8, '#a8693a', 0.8) + (name ? P.plank(x, o.ny || 104.4, w + (o.wide || 1), 7.4, name, Math.min(4.4, (w + (o.wide || 1) - 3.6) / name.length / 0.56)) : ''); };
    M.rollers = function (list) { list.forEach(function (q, i) { K.hot(X, 'u' + i, q[0], q[1] - 5.2, q[2], 10, 'One more', function () { if (X.d.num[i] >= 20) { sound('no'); return; } X.d.num[i] += 1; X.d.moved = true; sound('tick'); }); K.hot(X, 'n' + i, q[0], q[1] + 5.2, q[2], 10, 'One less', function () { if (X.d.num[i] <= 0) { sound('no'); return; } X.d.num[i] -= 1; sound('tick'); });
      var v0 = 0, y0 = 0; K.touch(st, { x: q[0] - q[2] / 2, y: q[1] - 10, w: q[2], h: 20, z: 12, relative: true, on: live, start: function (p) { v0 = X.d.num[i]; y0 = p[1]; }, value: function () { return X.d.num[i]; }, want: function (x, y) { return Math.abs(y0 - y) < 2.4 ? null : Math.max(0, Math.min(20, v0 + Math.round((y0 - y) / 3.4))); }, set: function (v) { X.d.num[i] = v; X.d.moved = true; sound('tick'); X.wave += 1; X.say(X.askFor()); X.draw(); st.changed(); y0 = y0; } }).addEventListener('pointerup', function (e) { if (X.d.num[i] !== v0 || !live()) return; var b = st.el.getBoundingClientRect(), y = (e.clientY - b.top) / b.width * 100; if (Math.abs(y - y0) < 2.4) st.sprites[(y < q[1] ? 'u' : 'n') + i].el.click(); }); }); };
    M.roller = function (q, n, glow) { var x = q[0], y = q[1], w = q[2], g = P.grad(['#c9c2d6', '#ffffff', '#ffffff', '#c9c2d6']), id = 'rl' + (uid += 1); return g.def + D.rect(x - w / 2 - 0.8, y - 9.8, w + 1.6, 19.6, glow ? '#ffd23f' : '#4a2f5a', 3) + '<clipPath id="' + id + '"><rect x="' + (x - w / 2) + '" y="' + (y - 9) + '" width="' + w + '" height="18" rx="2.4"/></clipPath><g clip-path="url(#' + id + ')">' + D.rect(x - w / 2, y - 9, w, 18, g.url) + K.txt(x, y + 3.8, n, 10.6, '#4a2f5a') + K.txt(x, y - 5.8, n < 20 ? n + 1 : '', 6, 'rgba(74,47,90,.3)') + K.txt(x, y + 12, n > 0 ? n - 1 : '', 6, 'rgba(74,47,90,.3)') + '</g>' + D.poly([[x + w / 2 - 3.6, y - 5], [x + w / 2 - 0.8, y - 5], [x + w / 2 - 2.2, y - 7.2]], '#ff7a4d') + D.poly([[x + w / 2 - 3.6, y + 5], [x + w / 2 - 0.8, y + 5], [x + w / 2 - 2.2, y + 7.2]], '#ff7a4d'); };
    // a miss: the claw dives, comes up very proud, and it is an old sock
    M.miss = function (t) {
      var me = run += 1, k = X.memo.junk = (X.memo.junk || 0) + 1, junk = [['🧦', 'a sock?!'], ['👟', 'a shoe?!'], ['🧅', 'an onion?!']][(k - 1) % 3], h = M.home || 50;
      M.lost = true; X.say(t); fx.shake(st, 1); fx.boom(st, 'smoke', h, 58, { n: 8 });
      if (!fx.calm) { M.held = null; dress(true); to(h, 62, 260); X.sk.after(300, function () { if (me !== run) return; M.held = junk[0]; dress(false, 1.7); to(h, 40, 420); }); X.sk.after(760, function () { if (me === run) { fx.note(st, h, 72, junk[1], '#ff5d73'); sound('toot'); } }); X.sk.after(2500, function () { if (me !== run) return; M.held = null; dress(true); fx.fly(st, junk[0], [h, 50], [h + 30, 128], { size: 9, high: 12, ms: 700, spin: 400 }); M.rest(); }); } X.later(4200, function () { M.lost = false; X.say(X.askFor()); }); };
    M.win = function (t) { run += 1; M.held = null; dress(true); to(M.home || 50, 32, 200); fx.flash(st, 'rgba(255,240,170,.6)'); fx.punch(st, 50, 64, 1.06); [0, 1, 2, 3].forEach(function (k) { X.sk.after(100 + k * 200, function () { fx.boom(st, k % 2 ? 'coin' : 'star', 14 + k * 24, 60 + (k % 2) * 30, { n: 14 }); }); }); fx.boom(st, 'confetti', 50, 100, { n: 50 }); X.say(t); if (X.index === X.total - 1) fx.finale(X, ['#ffd23f', '#ff5d73', '#3bceac', '#ffffff']); };
    return M;
  }
  var uid = 0;

  var SCENES = {
    // ------------------------------------------------ make fewer, more, or the same
    cmp: function (X) {
      var r = X.r, d = X.d, st = X.stage, M = common(X), cx = [59, 81], w = 17, last = -1, tot = 8, px = function (i) { return [12 + (i % 4) * 9.4, 88.6 - Math.floor(i / 4) * 9.6]; };
      M.home = 51;
      K.hot(X, 'pile', 12, 88.6, 11, 11, 'The pile of ' + r.my[1] + '. Take one', function () { if (d.b >= 7) { sound('no'); return; } var a = px(tot - d.b - 1), b = M.slot(cx[1], d.b); last = d.b; d.b += 1; d.moved = true; M.lost = false; sound('pop'); M.trip(a, b, r.my[0]); });
      K.hot(X, 'c1', cx[1], 90, w, 10, 'The column of ' + r.my[1] + '. Take one away', function () { if (d.b <= 0) { sound('no'); return; } var a = M.slot(cx[1], d.b - 1), b = px(tot - d.b); d.b -= 1; last = -1; d.moved = true; M.lost = false; sound('chop'); M.trip(a, b, r.my[0]); });
      K.hot(X, 'c0', cx[0], 66, w, 58, 'The column of ' + r.of[1], function () { sound('tick'); fx.note(st, cx[0], 48, '!', '#ffffff'); });
      M.hands(function (x, y) { var i; if (Math.abs(x - cx[1]) < w / 2 + 1) return d.b && y > M.slot(0, d.b - 1)[1] - 6 ? 'c1' : null; if (Math.abs(x - cx[0]) < w / 2 + 1) return y > M.slot(0, r.a - 1)[1] - 6 ? 'c0' : null; for (i = 0; i < tot - d.b; i++) if (Math.hypot(px(i)[0] - x, px(i)[1] - y) < 7) return 'pile'; return null; });
      // the keys sit on the prize that goes next
      var sit = function () { var p = px(Math.max(0, tot - d.b - 1)), q = M.slot(cx[1], Math.max(0, d.b - 1)); st.sprites.pile.moveTo(p[0], p[1], { jump: true }); st.sprites.c1.moveTo(q[0], q[1], { jump: true }); };
      return { picked: M.picked, begin: M.begin,
        draw: function () {
          var s = M.shelf(), i, show = X.teach >= 1 || X.help || X.won(), won = X.won(), p; sit(); if (!X.started()) { M.V.set(''); return; }
          s += M.col(cx[0], w, r.of[1], r.a, { wide: 4 }) + M.col(cx[1], w, r.my[1], d.b, { wide: 4, hot: X.teach >= 2 && !won }) + P.plank(25, 104.4, 36, 7.4, 'pile', 4.2);
          // the word, and what it looks like: the first bar and mine
          s += D.rect(8.6, 36.6, 34, 21, '#c2476f', 3) + D.rect(8.6, 35.8, 34, 21, '#fffdf4', 3) + K.txt(r.want === 'same' ? 23.4 : 25.6, 43.2, r.want === 'same' ? 'the same' : r.want, r.want === 'same' ? 5.2 : 6.4, '#8a2f55');
          { var hb = r.want === 'same' ? 3 : r.want === 'more' ? 4 : 2; for (i = 0; i < 4; i++) { if (i < 3) s += D.rect(18.6, 53 - i * 2.5, 5.4, 2.1, '#b99bff', 0.5); if (i < hb) s += D.rect(27.2, 53 - i * 2.5, 5.4, 2.1, '#ffb52e', 0.5); } s += D.pic(r.of[0], 14.8, 51.6, 5) + D.pic(r.my[0], 36.6, 51.6, 5); }
          for (i = 0; i < 7; i++) { var A = i < r.a, B = i < d.b, ya = M.slot(cx[0], i)[1]; if (A && B && show) s += D.line(cx[0] + 4.6, ya, cx[1] - 4.6, ya, '#ffffff', 2.2) + D.line(cx[0] + 4.6, ya, cx[1] - 4.6, ya, '#8558ea', 0.9, 'stroke-dasharray=".1 1.8"'); if (A !== B && show) s += '<g class="k-glow">' + D.circ(A ? cx[0] : cx[1], ya, 5.2, '#fff27a') + '</g>'; }
          for (i = 0; i < r.a; i++) { p = M.slot(cx[0], i); s += M.item(r.of[0], p[0], p[1], won ? { cls: 'k-bob', style: 'animation-duration:.7s;animation-delay:-' + i * 0.1 + 's' } : {}); }
          for (i = 0; i < d.b; i++) { p = M.slot(cx[1], i); s += M.item(r.my[0], p[0], p[1], won ? { cls: 'k-bob', style: 'animation-duration:.7s;animation-delay:-' + i * 0.13 + 's' } : i === last && !fx.calm ? { cls: 'k-pop', style: 'animation-delay:.42s' } : {}); }
          for (i = 0; i < tot - d.b; i++) { p = px(i); s += M.item(r.my[0], p[0], p[1], { s: 8.6 }); }
          if (won) s += '<g class="k-pop">' + P.ribbon(50, 116, 36, r.want === 'same' ? 'the same!' : r.want + '!', '#ff5d73', 5.4) + '</g>';
          M.V.set(s);
        },
        point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved) || X.help) || r.ok(d.b)) return null; var p = px(Math.max(0, tot - d.b - 1)); return d.b < r.n ? [p[0] + 3, p[1] + 5] : [cx[1] + 4, M.slot(0, d.b - 1)[1] + 5]; },
        miss: function () { M.miss(d.b === r.a ? 'Now it is the same. I said ' + r.want + '!' : r.want === 'same' ? 'Someone has no partner!' : 'That is ' + (d.b > r.a ? 'more' : 'fewer') + '. I said ' + r.want + '!'); },
        win: function () { M.win(r.want === 'same' ? 'Snip snap! Everyone has a partner.' : 'Snip snap! That is ' + r.want + '.'); } };
    },
    // ------------------------------------------------ sort with the claw (and, for counting, roll the numbers)
    sort: function (X) {
      var r = X.r, d = X.d, st = X.stage, M = common(X), n = r.g.length, cnt = r.kind === 'count', cx = n === 2 ? [60, 82] : [57.4, 73.2, 89].map(function (x) { return x - 1.6; }), w = n === 2 ? 17 : 13.6, fresh = -1, many = r.items.length, mixd = cnt ? r.items.map(function (q, i) { return i; }) : K.mix(r.items.map(function (q, i) { return i; }), 'claw' + many + r.items[0][0] + X.index), big = many > 9 ? 10 : many > 3 ? 12.6 : 15.5;
      var px = function (i) { var k = mixd[i], per = many > 9 ? 4 : 3; return many <= 3 ? [28 + (k - (many - 1) / 2) * 14, 83.6] : [many > 9 ? 12.5 + (k % 4) * 10.2 : 14.6 + (k % 3) * 13.4, 86.6 - Math.floor(k / per) * (many > 9 ? 10.6 : 14)]; }, top = many <= 3 ? 66 : 94 - Math.ceil(many / (many > 9 ? 4 : 3)) * (many > 9 ? 11 : 14.4), inCol = function (c) { return d.at.map(function (v, i) { return v === c ? i : -1; }).filter(function (i) { return i >= 0; }); }, order = [];
      var height = function (c) { return r.g[c][2] + inCol(c).length; }, list = function (c) { return order.filter(function (i) { return d.at[i] === c; }); }, R = cx.map(function (x) { return [x, 113.4, w - 1]; }); M.home = 28;
      var upd = function () { r.items.forEach(function (q, i) { var sp = st.sprites['g' + i]; if (d.at[i] < 0 && d.hold !== i) sp.show(); else sp.hide(); }); };
      r.items.forEach(function (q, i) { var p = px(i); K.hot(X, 'g' + i, p[0], p[1], big, big, 'A prize', function () { if (d.at[i] >= 0) return; d.hold = i; fresh = -1; M.lost = false; sound('pop'); M.grab(p, q[0]); upd(); }); });
      r.g.forEach(function (g, c) { K.hot(X, 'c' + c, cx[c], 66, w, 58, 'The column for ' + g[1], function () {
        if (d.hold >= 0) { if (height(c) >= 7) { sound('no'); return; } var i = d.hold, b = M.slot(cx[c], height(c)); d.at[i] = c; order = order.filter(function (v) { return v !== i; }).concat(i); d.hold = -1; d.moved = true; fresh = i; sound('chop'); M.drop(b); fx.boom(st, 'dust', b[0], b[1] + 4, { n: 5, size: 0.6 }); }
        else { var L = list(c); if (!L.length) { sound('no'); return; } var k = L[L.length - 1]; M.grab(M.slot(cx[c], height(c) - 1), r.items[k][0]); d.at[k] = -1; d.hold = k; fresh = -1; sound('pop'); } upd(); }); });
      K.hot(X, 'pit', 26, 48, 38, 12, 'Put it back in the pit', function () { if (d.hold < 0) { sound('tick'); return; } var i = d.hold; d.hold = -1; sound('tick'); M.drop(px(i)); upd(); });
      M.hands(function (x, y, holding) { var c; if (x > cx[0] - w / 2 - 1.8) { for (c = 0; c < n; c++) if (x < cx[c] + w / 2 + (c === n - 1 ? 9 : 1.2)) return holding || list(c).length && y > M.slot(0, height(c) - 1)[1] - 6 ? 'c' + c : null; } if (holding) return null; var best = null, m = 8.5; r.items.forEach(function (q, i) { if (d.at[i] >= 0) return; var p = px(i), h = Math.hypot(p[0] - x, p[1] - y); if (h < m) { m = h; best = 'g' + i; } }); return best; }, true);
      if (cnt) M.rollers(R);
      var out = function () { return r.items.filter(function (q, i) { return d.at[i] < 0; }).length; };
      return { picked: M.picked, begin: M.begin,
        draw: function () {
          var s = M.shelf(), c, i, p, won = X.won(), show = X.teach >= 2 || X.help; if (!X.started()) { M.V.set(''); return; }
          s += D.rect(7, top, 42, 96 - top, 'rgba(255,255,255,.34)', 3, 'stroke="#ffffff" stroke-width=".7" stroke-dasharray="1.8 1.6"');
          for (c = 0; c < n; c++) { s += M.col(cx[c], w, cnt ? null : r.g[c][1], 0, { wide: 1.4, hot: show && d.hold >= 0 && r.items[d.hold][1] === c }); for (i = 0; i < r.g[c][2]; i++) { p = M.slot(cx[c], i); s += M.item(r.g[c][0], p[0], p[1]); } list(c).forEach(function (k, j) { p = M.slot(cx[c], r.g[c][2] + j); var off = M.lost && r.items[k][1] !== c; s += M.item(r.items[k][0], p[0], p[1], off ? { cls: 'k-shake' } : k === fresh && !fx.calm ? { cls: 'k-pop', style: 'animation-delay:.14s' } : won ? { cls: 'k-bob', style: 'animation-duration:.7s;animation-delay:-' + j * 0.12 + 's' } : {}); }); }
          if (cnt) for (c = 0; c < n; c++) s += K.txt(cx[c], 102.6, r.g[c][1], 4, '#ffffff') + M.roller(R[c], d.num[c], show && !out() && !won && d.num[c] !== r.n[c]);
          else for (c = 0; c < n; c++) s += r.g[c][0] ? D.pic(r.g[c][0], cx[c], 114.4, 10.4) : '';
          if (won && !cnt) for (c = 0; c < n; c++) s += '<g class="k-pop">' + D.circ(cx[c] + 5, 119.4, 3.6, '#ffffff') + K.txt(cx[c] + 5, 121.4, r.n[c], 5.4, INK) + '</g>';
          r.items.forEach(function (q, i) { if (d.at[i] >= 0 || d.hold === i) return; p = px(i); s += M.item(q[0], p[0], p[1], M.lost ? { s: big - 0.6, cls: 'k-shake' } : { s: big - 0.6 }); });
          s += '<g>' + P.plank(28, cnt ? 106 : 104.4, 34, 7.4, out() ? out() + ' to go' : 'all in!', 4.2) + '</g>' + (cnt ? K.txt(28, 117.6, 'roll the numbers ▶', 3.6, '#ffffff') : '');
          M.V.set(s);
        },
        point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved) || X.help)) return null; var i, c; if (d.hold >= 0) return [cx[r.items[d.hold][1]] + 3, 74]; for (i = 0; i < many; i++) if (d.at[i] >= 0 && d.at[i] !== r.items[i][1]) return [cx[d.at[i]] + 3, 74]; for (i = 0; i < many; i++) if (d.at[i] < 0) { var p = px(i); return [p[0] + 3, p[1] + 5]; } if (cnt) for (c = 0; c < n; c++) if (d.num[c] !== r.n[c]) return [cx[c] + 3, d.num[c] < r.n[c] ? 112 : 122]; return null; },
        miss: function () { var o = out(), odd = r.items.some(function (q, i) { return d.at[i] >= 0 && d.at[i] !== q[1]; }); M.miss(odd ? 'One prize sits with strangers. See it shake?' : o ? (o === 1 ? 'Someone is still in the pit. Alone!' : o + ' are still in the pit!') : r.n.every(function (v, c) { return d.num[c] === r.all; }) ? 'That is all of them! Count one column.' : 'Count each column again. One number each.'); },
        win: function () { M.win(cnt ? 'Snip snap! Every column has its number.' : 'Snip snap! You built a graph.'); } };
    },
    count: function (X) { return SCENES.sort(X); },
    // ------------------------------------------------ read the graph, pack the drawer
    pack: function (X) {
      var r = X.r, d = X.d, st = X.stage, M = common(X), g = r.g, cx = [57, 72.4, 87.8].map(function (x) { return x - 1; }), w = 13.4, cy = [51, 67.6, 84.2], order = [], total = function () { return order.length; }, box = function (i) { return [13 + i * 10.6, 113.6]; }; M.home = 43;
      g.forEach(function (q, k) { K.hot(X, 'g' + k, 27, cy[k], 38, 15.4, 'The crate of ' + q[1] + '. Take one', function () { if (total() >= 8) { sound('no'); return; } order.push(k); d.box[k] += 1; d.moved = true; M.lost = false; sound('pop'); var b = box(total() - 1); M.trip([27, cy[k]], [Math.min(88, b[0]), 95], q[0]); }); });
      K.hot(X, 'back', 50, 113.6, 88, 16, 'The drawer. Take the last one out', function () { if (!order.length) { sound('no'); return; } var k = order.pop(); d.box[k] -= 1; d.moved = order.length > 0; M.lost = false; sound('tick'); fx.fly(st, g[k][0], box(order.length), [27, cy[k]], { size: 9, ms: 380 }); });
      M.hands(function (x, y) { for (var k = 0; k < 3; k++) if (x > 6 && x < 47.6 && Math.abs(y - cy[k]) < 8.3) return 'g' + k; return null; });
      return { picked: M.picked, begin: M.begin,
        draw: function () {
          var s = M.shelf(), k, i, p, won = X.won(), show = X.teach >= 2 || X.help; if (!X.started()) { M.V.set(''); return; }
          // the graph is a poster: one picture for one kid
          s += D.rect(48.4, 35, 45.4, 62.4, '#ffffff', 2, 'stroke="#e0cfe8" stroke-width=".6"') + K.txt(71, 40.4, 'What kids like', 4, '#6b4a7c');
          for (k = 0; k < 3; k++) { s += D.rect(cx[k] - w / 2, 42.4, w, 46, show && k === r.k && !won ? '#fff2a8' : '#f6effa', 1.4); for (i = 0; i < 7; i++) s += D.line(cx[k] - w / 2 + 1, 88.4 - i * 6.5, cx[k] + w / 2 - 1, 88.4 - i * 6.5, '#e3d6ea', 0.35); for (i = 0; i < g[k][2]; i++) s += D.pic(g[k][0], cx[k], 85 - i * 6.5, 6.3); s += K.txt(cx[k], 94, g[k][1], Math.min(3.6, 21.5 / g[k][1].length), '#6b4a7c'); }
          // the question as a picture: the one we want, the tallest, or the shortest
          s += D.rect(7.4, 32.6, 29.6, 10.2, '#fffdf4', 2.6, 'stroke="#e79b2d" stroke-width=".7"'); if (r.q === 'how') s += D.pic(g[r.k][0], 14.6, 37.6, 8.4) + K.txt(27, 40.4, '= ?', 7, '#8a4b12'); else { var hs = r.q === 'most' ? [2, 3, 1] : [2, 3, 1], want = r.q === 'most' ? 1 : 2; for (i = 0; i < 3; i++) s += D.rect(11 + i * 6.4, 41.2 - hs[i] * 2, 4.6, hs[i] * 2, i === want ? '#ff7a4d' : '#d9cbe4', 0.6); s += D.poly([[11 + want * 6.4 + 2.3, 40.6 - hs[want] * 2], [11 + want * 6.4 + 0.4, 38.2 - hs[want] * 2], [11 + want * 6.4 + 4.2, 38.2 - hs[want] * 2]], '#ff7a4d') + K.txt(33, 40.4, '?', 7, '#8a4b12'); }
          for (k = 0; k < 3; k++) { s += P.crate(27, cy[k] + 7.4, 38, 11, '#d29a5c'); for (i = 0; i < 4; i++) s += D.pic(g[k][0], 13.6 + i * 9, cy[k] - 2.4 - (i % 2) * 0.8, 9); s += D.rect(8.4, cy[k] + 0.4, 37.2, 6.8, '#c98a4a', 0.8) + K.txt(27, cy[k] + 5.3, g[k][1], 4.4, '#fff6e6'); }
          s += D.rect(5, 103.6, 90, 19, '#3b2348', 3) + D.rect(6.4, 105, 87.2, 16.2, '#5c3a6e', 2.2); if (total()) for (i = 0; i < 8; i++) { p = box(i); s += D.circ(p[0], p[1], 4.6, 'rgba(255,255,255,.12)', 'stroke="rgba(255,255,255,.4)" stroke-width=".5" stroke-dasharray="1.2 1.1"'); } else s += K.txt(50, 115.2, '▼ pack here ▼', 5, '#ffe9a8');
          order.forEach(function (k, i) { p = box(i); s += M.item(g[k][0], p[0], p[1], won ? { s: 9.6, cls: 'k-bob', style: 'animation-duration:.7s;animation-delay:-' + i * 0.1 + 's' } : i === total() - 1 && d.moved && !fx.calm ? { s: 9.6, cls: 'k-pop', style: 'animation-delay:.4s' } : { s: 9.6, cls: M.lost && k !== r.k ? 'k-shake' : '' }); });
          M.V.set(s);
        },
        point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved) || X.help)) return null; var other = d.box.some(function (n, i) { return i !== r.k && n; }); if (other || d.box[r.k] > r.n) return [box(total() - 1)[0] + 2, 118]; return d.box[r.k] < r.n ? [33, cy[r.k] + 5] : null; },
        miss: function () { var other = d.box.some(function (n, i) { return i !== r.k && n; }); M.miss(other ? (r.q === 'most' ? 'Hmm, was that the most?' : r.q === 'least' ? 'Hmm, was that the fewest?' : 'I asked for ' + g[r.k][1] + '!') : d.box[r.k] > r.n ? 'Too many! Only ' + r.n + (r.n === 1 ? ' kid' : ' kids') + ' picked them.' : 'One kid gets none! Count again.'); },
        win: function () { M.win('Snip snap! One for each kid.'); } };
    },
    // ------------------------------------------------ tip columns into the tray of ten, then roll how many
    tip: function (X) {
      var r = X.r, d = X.d, st = X.stage, M = common(X), g = r.g, cx = [18, 40, 62], w = 17, R = [[84, 64, 15]], fell = []; M.home = 40;
      var tray = function (i) { return [10.4 + (i % 10) * 8.8 + (i % 10 > 4 ? 0.6 : 0), 107.4 + Math.floor(i / 10) * 9.4]; };
      g.forEach(function (q, c) { K.hot(X, 'c' + c, cx[c], 80, w, 16, 'The column of ' + q[1] + '. Tip it into the tray', function () { d.tip[c] = d.tip[c] ? 0 : 1; d.moved = true; M.lost = false; fell = d.tip[c] ? fell.concat(c) : fell.filter(function (v) { return v !== c; }); var at = fell.reduce(function (a, v) { return a + (v === c ? 0 : g[v][2]); }, 0), i; sound(d.tip[c] ? 'chop' : 'pop'); M.to(cx[c], 34, 160); X.sk.after(500, M.rest); if (d.tip[c]) for (i = 0; i < g[c][2]; i++) fx.fly(st, q[0], M.slot(cx[c], i), tray(at + i), { size: 8, ms: 300 + i * 50, high: 4 }); }); });
      M.rollers(R); K.touch(st, { x: 7, y: 36, w: 66, h: 61, z: 12, on: M.live, tap: function (x, y) { for (var c = 0; c < 3; c++) if (Math.abs(x - cx[c]) < w / 2 + 0.6) return d.tip[c] ? (y > 48 && y < 70 ? 'c' + c : null) : y > M.slot(0, g[c][2] - 1)[1] - 6 ? 'c' + c : null; return null; } });
      var sit = function () { g.forEach(function (q, c) { st.sprites['c' + c].moveTo(cx[c], d.tip[c] ? 60 : (M.slot(0, 0)[1] + M.slot(0, Math.max(0, q[2] - 1))[1]) / 2, { jump: true }); }); };
      return { picked: M.picked, begin: M.begin,
        draw: function () {
          var s = M.shelf(), c, i, n = 0, won = X.won(), show = X.teach >= 2 || X.help; sit(); if (!X.started()) { M.V.set(''); return; }
          for (c = 0; c < 3; c++) { s += M.col(cx[c], w, null, 0, { hot: show && !won && r.t.indexOf(c) >= 0 && !d.tip[c] }) + D.rect(cx[c] - w / 2, 95.2, w, 5.6, '#fff6e6', 1.2) + K.txt(cx[c], 99.4, g[c][1], g[c][1].length > 7 ? 3.6 : 4.2, INK); if (!d.tip[c]) for (i = 0; i < g[c][2]; i++) { var p = M.slot(cx[c], i); s += M.item(g[c][0], p[0], p[1] - 1, M.lost && r.t.indexOf(c) >= 0 ? { cls: 'k-shake' } : {}); } else s += '<g class="k-pop">' + D.path('M' + (cx[c] - 5) + ' 60l5 6 5 -6M' + cx[c] + ' 65v-14', 'none', 'stroke="#b99bcf" stroke-width="1.6"') + '</g>'; }
          s += D.rect(4.6, 101.8, 90.8, 20.8, '#3b2348', 2.6) + D.rect(5.6, 102.8, 88.8, 18.8, '#5c3a6e', 2); for (i = 0; i < 20; i++) { p = tray(i); s += D.circ(p[0], p[1], 3.9, 'rgba(255,255,255,.12)', 'stroke="rgba(255,255,255,.36)" stroke-width=".4"'); } s += D.line(50, 103.6, 50, 121, 'rgba(255,255,255,.35)', 0.5);
          fell.forEach(function (c, k) { for (i = 0; i < g[c][2]; i++) { p = tray(n); s += M.item(g[c][0], p[0], p[1], won ? { s: 8.2, cls: 'k-bob', style: 'animation-duration:.7s;animation-delay:-' + n * 0.07 + 's' } : k === fell.length - 1 && !fx.calm && !d.num[0] ? { s: 8.2, cls: 'k-pop', style: 'animation-delay:' + (0.28 + i * 0.05) + 's' } : { s: 8.2 }); n += 1; } });
          s += K.txt(83.6, 51, 'how many?', 3.6, BOOTH === 'night' ? '#ffffff' : INK) + M.roller(R[0], d.num[0], (show && n > 0 && !won && d.num[0] !== r.n) || won);
          M.V.set(s);
        },
        point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved) || X.help)) return null; var c; for (c = 0; c < 3; c++) if (!!d.tip[c] !== (r.t.indexOf(c) >= 0)) return [cx[c] + 3, 86]; return d.num[0] === r.n ? null : [87, d.num[0] < r.n ? 62 : 73]; },
        miss: function () { var ok = tipped(d, r.t); M.miss(!ok ? (r.t.length === 3 ? 'In all? Some are still up there!' : fell.length ? 'I did not ask for all of those!' : 'The tray is empty!') : 'Count the tray again. The top row holds ten.'); },
        win: function () { M.win('Snip snap! ' + r.n + (r.t.length === 3 ? ' in all.' : '!')); } };
    },
    // ------------------------------------------------ line two columns up and lift off the extra ones
    extra: function (X) {
      var r = X.r, d = X.d, st = X.stage, M = common(X), g = r.g, cx = [22, 50, 78], w = 19, order = [], box = function (i) { return [13 + i * 10.6, 113.6]; }; M.home = 36;
      g.forEach(function (q, c) { K.hot(X, 'c' + c, cx[c], 80, w, 10, 'The column of ' + q[1] + '. Lift one off', function () { if (d.off[c] >= g[c][2] || order.length >= 8) { sound('no'); return; } var a = M.slot(cx[c], g[c][2] - d.off[c] - 1); d.off[c] += 1; order.push(c); d.moved = true; M.lost = false; sound('pop'); M.trip(a, [box(order.length - 1)[0], 95], q[0]); }); });
      K.hot(X, 'back', 50, 113.6, 88, 16, 'The drawer. Put the last one back', function () { if (!order.length) { sound('no'); return; } var c = order.pop(); d.off[c] -= 1; d.moved = order.length > 0; M.lost = false; sound('tick'); fx.fly(st, g[c][0], box(order.length), M.slot(cx[c], g[c][2] - d.off[c] - 1), { size: 8, ms: 380 }); });
      M.hands(function (x, y) { for (var c = 0; c < 3; c++) if (Math.abs(x - cx[c]) < w / 2 + 1) { var n = g[c][2] - d.off[c]; return n && y > M.slot(0, n - 1)[1] - 6 ? 'c' + c : null; } return null; });
      var sit = function () { g.forEach(function (q, c) { st.sprites['c' + c].moveTo(cx[c], M.slot(0, Math.max(0, q[2] - d.off[c] - 1))[1], { jump: true }); }); };
      return { picked: M.picked, begin: M.begin,
        draw: function () {
          var s = M.shelf(), c, i, p, won = X.won(), show = X.teach >= 1 || X.help || won, a = Math.min(r.hi, r.lo), b = Math.max(r.hi, r.lo), y = BASE - g[r.lo][2] * CELL; sit(); if (!X.started()) { M.V.set(''); return; }
          for (c = 0; c < 3; c++) s += '<g opacity="' + (show && c !== r.hi && c !== r.lo ? 0.45 : 1) + '">' + M.col(cx[c], w, null, 0, { hot: show && c === r.hi && !won }) + D.rect(cx[c] - w / 2, 95.2, w, 5.6, '#fff6e6', 1.2) + K.txt(cx[c], 99.4, g[c][1], g[c][1].length > 7 ? 3.8 : 4.4, INK) + '</g>';
          // partners are tied together; a line runs over the shorter column
          if (show) { for (i = 0; i < Math.min(g[r.lo][2], g[r.hi][2] - d.off[r.hi]); i++) { p = M.slot(0, i)[1] - 1; s += D.line(cx[a] + 5, p, cx[b] - 5, p, '#ffffff', 2.4) + D.line(cx[a] + 5, p, cx[b] - 5, p, '#8558ea', 1, 'stroke-dasharray=".1 2"'); } s += D.line(cx[a] - w / 2 - 2, y - 0.8, cx[b] + w / 2 + 2, y - 0.8, '#ff5d73', 0.9, 'stroke-dasharray="2.4 1.8"'); }
          for (c = 0; c < 3; c++) for (i = 0; i < g[c][2] - d.off[c]; i++) { p = M.slot(cx[c], i); s += M.item(g[c][0], p[0], p[1] - 1, { cls: M.lost && c === r.hi && i >= g[r.lo][2] ? 'k-shake' : show && !won && c === r.hi && i >= g[r.lo][2] ? 'k-bob' : '' }); }
          if (d.off[r.hi] > r.n && M.lost) s += '<g class="k-pop">' + D.rect(cx[r.lo] - 10, y - 10, 20, 7.6, '#ffffff', 3.6) + K.txt(cx[r.lo], y - 4.5, 'Alone!', 5, '#d9480f') + '</g>';
          s += D.rect(5, 103.6, 90, 19, '#3b2348', 3) + D.rect(6.4, 105, 87.2, 16.2, '#5c3a6e', 2.2); if (order.length) for (i = 0; i < 8; i++) { p = box(i); s += D.circ(p[0], p[1], 4.6, 'rgba(255,255,255,.12)', 'stroke="rgba(255,255,255,.4)" stroke-width=".5" stroke-dasharray="1.2 1.1"'); } else s += K.txt(50, 115.2, '▼ extra ones go here ▼', 5, '#ffe9a8');
          order.forEach(function (c, i) { p = box(i); s += M.item(g[c][0], p[0], p[1], won ? { s: 9.6, cls: 'k-bob', style: 'animation-duration:.7s;animation-delay:-' + i * 0.1 + 's' } : i === order.length - 1 && !fx.calm ? { s: 9.6, cls: 'k-pop', style: 'animation-delay:.4s' } : { s: 9.6 }); });
          if (won) s += '<g class="k-pop">' + P.ribbon(76, 113.4, 22, r.n + (r.less ? ' fewer' : ' more'), '#ff5d73', 5) + '</g>';
          M.V.set(s);
        },
        point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved) || X.help)) return null; var odd = d.off.some(function (n, i) { return i !== r.hi && n; }); if (odd || d.off[r.hi] > r.n) return [box(order.length - 1)[0] + 2, 118]; return d.off[r.hi] < r.n ? [cx[r.hi] + 4, M.slot(0, g[r.hi][2] - d.off[r.hi] - 1)[1] + 5] : null; },
        miss: function () { var odd = d.off.some(function (n, i) { return i !== r.hi && n; }); M.miss(odd ? 'Only lift from ' + g[r.hi][1] + '. They have extra ones.' : d.off[r.hi] > r.n ? 'Oh no, now some ' + g[r.lo][1] + ' lost a partner!' : 'Still not even. Lift one more!'); },
        win: function () { M.win(r.less ? 'Snip snap! ' + r.n + ' fewer.' : 'Snip snap! ' + r.n + ' more.'); } };
    }
  };
})();
