/* Sidekick game shell: junk. Space Junk Sort, for sorting and counting groups (K). It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   A little planet is a mess. Junk floats around it, really floats: a child grabs a piece and carries it, or throws it, into the open mouth of a
   hungry rocket. The picture over a rocket says what it eats. By shape: every rocket is silver and the sign shows a shape. By color: the whole rocket
   has that color. A piece in a tummy can be pulled out again. "Lift off!" and the rockets take the junk away, and the planet is one spot cleaner.
     items: ['star red', 'ring blue', 'star blue', 'bolt red', 'ring red', 'bolt blue'], by: 'shape'
     by: 'color'                    the same pile can be sorted the other way
     most: true                     when everything is sorted, a crown floats in: it goes to the rocket that ate the most. A piece that is touched is counted.
     trap: { item: 3, bin: 2 }      the known slip: piece 3 goes into rocket 2 (the rest go right)
     trap: { most: 1 }              or: sorted right, but rocket 1 gets the crown
     a piece can be 'big': 'star red big'. Big pieces take more room, so a rocket can look full with few pieces.
   A miss plays out: a rocket with the wrong food inside sneezes it out again. The wrong crown: all pieces line up side by side, one against one, and the
   ones that are left over wave. Teaching fades: in round 1 only three pieces are near, an arrow shows where, and a rocket with a tummy ache looks like it.
   Round 2 one arrow, then nothing until a miss. The numbers on the rockets count along in rounds 1 and 2.
   Round keys: items (5 to 9, each 'shape color' with shape star, ring, bolt or cube and color red, blue, green or yellow, plus an optional 'big'), by, most,
               trap, teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6), helpers (six emoji). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#231a4a', GOLD = '#ffd45c';
  var HUE = { red: '#f2545b', blue: '#4fb3ff', green: '#5fcf6f', yellow: '#ffcf3f' }, SHAPES = { star: 1, ring: 1, bolt: 1, cube: 1 }, SMALL = 7.6, BIG = 11.4;

  // ------------------------------------------------------------ the junk: shiny, bold, easy to tell apart. 0, 0 is the middle, z is its size
  var piece = function (shape, c, x, y, z, flat) {
    var g = flat ? { def: '', url: c } : P.grad([P.light(c, 0.45), c, P.dark(c, 0.18)], 'ball'), k = P.dark(c, 0.5), st = 'stroke="' + k + '" stroke-width="7" stroke-linejoin="round"', b;
    if (shape === 'star') b = '<polygon points="0,-46 13,-15 46,-13 20,8 29,42 0,22 -29,42 -20,8 -46,-13 -13,-15" fill="' + g.url + '" ' + st + '/>' + (flat ? '' : '<path d="M-22 -8l12 -1.500 4 -11" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/>');
    else if (shape === 'ring') b = '<circle r="33" fill="none" stroke="' + k + '" stroke-width="31"/><circle r="33" fill="none" stroke="' + g.url + '" stroke-width="19"/>' + (flat ? '' : '<path d="M-31 -10a33 33 0 0 1 17 -20" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity=".75"/>');
    else if (shape === 'bolt') b = '<polygon points="10,-47 -31,8 -5,8 -14,47 32,-11 5,-11" fill="' + g.url + '" ' + st + '/>' + (flat ? '' : '<path d="M2 -28l-17 25" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity=".7"/>');
    else b = '<rect x="-36" y="-36" width="72" height="72" rx="11" fill="' + g.url + '" ' + st + '/>' + (flat ? '' : '<path d="M-22 -8v-14h14" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/><path d="M-36 14h72" stroke="' + k + '" stroke-width="3" opacity=".35"/>');
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (z / 100).toFixed(4) + ')">' + g.def + b + '</g>';
  };
  // what a rocket eats, on a round sign. A shape has no color, a color has no shape
  var sign = function (by, name, x, y, r, lit) {
    var s = (lit ? D.circ(x, y, r + 2.4, GOLD, 'opacity=".6" class="k-glow"') : '') + D.circ(x, y + 0.5, r, 'rgba(10,8,40,.4)') + D.circ(x, y, r, '#ffffff', 'stroke="' + (lit ? GOLD : '#8f97c9') + '" stroke-width=".9"');
    return s + (by === 'shape' ? piece(name, '#7079a8', x, y, r * 1.5, true) : P.at(x, y, r / 7, '<path d="M-4.600 -1.500q-1 -3.600 2.600 -3.300 1.400 -1.800 3.500 -.5 3.400 -.4 3.300 2.600 1.200 2.400 -.7 3.800v2.300q-.9 1.300 -1.700 0v-1.300q-1.300 .6 -2.200 0v2.500q-1 1.400 -1.900 0v-3q-3.600 .5 -2.900 -3.100z" fill="' + HUE[name] + '" stroke="' + P.dark(HUE[name], 0.35) + '" stroke-width=".5"/><ellipse cx="-1.600" cy="-2.500" rx="1.200" ry=".7" fill="#ffffff" opacity=".7"/>'));
  };

  // ------------------------------------------------------------ a hungry rocket. Its mouth is open at the top, its tummy is glass. LIP and FLOOR: where they are
  var LIP = 71, FLOOR = 101.5, body = function (by, name) { return by === 'color' ? HUE[name] : '#e4e1ff'; }, fin = function (by, name) { return by === 'color' ? HUE[name] : '#9a86f5'; };
  var rocketBack = function (cx, W, by, name, o) {
    o = o || {}; var c = body(by, name), g = P.grad([P.dark(c, 0.3), P.light(c, 0.3), c, P.dark(c, 0.32)], 'flat'), t = P.grad(['#2a2560', '#4b4390']), f = P.grad([fin(by, name), P.dark(fin(by, name), 0.35)]), h = W / 2, s = g.def + t.def + f.def;
    if (o.fire) s += '<g class="k-glow" style="animation-duration:.25s">' + D.path('M' + (cx - 6) + ' ' + (FLOOR + 3) + 'q1 ' + 14 * o.fire + ' 6 ' + 20 * o.fire + 'q5 -' + 6 * o.fire + ' 6 -' + 20 * o.fire + 'z', '#ff8a3c') + D.path('M' + (cx - 3) + ' ' + (FLOOR + 3) + 'q.6 ' + 8 * o.fire + ' 3 ' + 12 * o.fire + 'q2.400 -' + 4 * o.fire + ' 3 -' + 12 * o.fire + 'z', '#fff3b0') + '</g>';
    s += D.line(cx, LIP - 2, cx, 63, '#8f97c9', 1.4) + D.path('M' + (cx - h + 2) + ' 80q-6.500 8 -3.600 25.500l8.600 -5zM' + (cx + h - 2) + ' 80q6.500 8 3.600 25.500l-8.600 -5z', f.url, 'stroke="' + P.dark(c, 0.5) + '" stroke-width=".6"') + D.path('M' + (cx - 6) + ' ' + (FLOOR + 0.5) + 'h12l2.400 5h-16.800z', '#4a4380', 'stroke="' + P.dark(c, 0.5) + '" stroke-width=".6"');
    s += D.rect(cx - h + 1, LIP, W - 2, FLOOR - LIP + 1.4, g.url, 8, 'stroke="' + P.dark(c, 0.5) + '" stroke-width=".7"') + D.rect(cx - h + 2.6, LIP + 0.4, W - 5.2, FLOOR - LIP - 0.8, t.url, 6.6);
    return s + D.oval(cx, LIP, h - 0.6, 3.6, P.dark(c, 0.45)) + D.oval(cx, LIP + 0.3, h - 2.2, 2.7, '#1a1440') + sign(by, name, cx, 58.6, 7, o.lit);
  };
  // mood: hungry, gulp, ache, sneeze, full. lx, ly: where it looks (-1 to 1)
  var rocketFront = function (cx, W, by, name, o) {
    o = o || {}; var c = body(by, name), h = W / 2, ex = h * 0.62, m = o.mood || 'hungry', s = '', sq = m === 'gulp' ? 1.6 : 0;
    s += D.path('M' + (cx - h + 0.6) + ' ' + LIP + 'q' + (h - 0.6) + ' ' + (7.6 + sq * 2) + ' ' + (W - 1.2) + ' 0l-.6 3.600q-' + (h - 1) + ' ' + (7 + sq) + ' -' + (W - 2.4) + ' 0z', P.light(c, 0.18), 'stroke="' + P.dark(c, 0.5) + '" stroke-width=".6"');
    s += D.path('M' + (cx - h + 5) + ' 82q-1 8 .8 13', 'none', 'stroke="#ffffff" stroke-width="1.700" opacity=".55"') + D.path('M' + (cx + h - 4.6) + ' 80v7', 'none', 'stroke="#ffffff" stroke-width="1" opacity=".35"');
    if (m === 'ache' || m === 'sneeze') s += D.rect(cx - h + 2.6, LIP + 5, W - 5.2, FLOOR - LIP - 5.4, '#7bd36b', 6.6, 'opacity=".22"');
    [-1, 1].forEach(function (q) { var x = cx + q * ex, y = LIP - 3.2; s += D.circ(x, y, 3.7, '#ffffff', 'stroke="' + P.dark(c, 0.5) + '" stroke-width=".6"'); s += m === 'gulp' || m === 'sneeze' ? D.path('M' + (x - 2) + ' ' + (y - 1.2 * (m === 'sneeze' ? 1 : -0.4)) + 'l' + (q < 0 ? '4 1.400 -4 1.400' : '0 0') + (q > 0 ? 'M' + (x + 2) + ' ' + (y - 1.2) + 'l-4 1.400 4 1.400' : ''), 'none', 'stroke="' + INK + '" stroke-width=".9"') : D.circ(x + (o.lx || 0) * 1.4, y + (o.ly || 0) * 1.4, 1.7, INK) + D.circ(x + (o.lx || 0) * 1.4 - 0.5, y + (o.ly || 0) * 1.4 - 0.6, 0.5, '#ffffff'); if (m === 'ache') s += D.path('M' + (x - 3.4 * q) + ' ' + (y - 6.4) + 'l' + 5 * q + ' 1.600', 'none', 'stroke="' + INK + '" stroke-width=".9"'); if (m === 'full') s += D.path('M' + (x - 3.7) + ' ' + (y - 0.4) + 'a3.700 3.700 0 0 1 7.400 0z', P.light(c, 0.1), 'stroke="' + P.dark(c, 0.5) + '" stroke-width=".6"'); });
    if (o.n) s += D.rect(cx - 5.4, FLOOR - 1.8, 10.8, 7.2, '#ffffff', 2.4, 'stroke="' + P.dark(c, 0.5) + '" stroke-width=".7"') + K.txt(cx, FLOOR + 3.9, o.n, 6, INK);
    return s;
  };

  // ------------------------------------------------------------ the planet, with a face. clean: how many of its spots are clean already
  var DIRT = [[-0.44, -0.76, 1], [0.47, -0.74, 1.1], [0.02, -0.9, 0.8], [-0.5, 0.52, 1.2], [0.52, 0.48, 1.3]], GROW = [-27, 27, 0, -52, 52];
  var planet = function (cx, cy, r, f, mood, clean, fresh, hue, cool) {
    var c = hue, g = P.grad([P.light(c, 0.35), c, P.dark(c, 0.3)], 'ball'), id = 'jp' + Math.round(cx * 10 + cy * 100 + r), s = g.def, i, k = INK, z = 0.5 + (60 - r) * 0.028, fy = cy + f * r;
    s += D.circ(cx, cy, r * 1.09, P.light(c, 0.5), 'opacity=".22"');
    for (i = 0; i < 5; i++) if (i < clean) { var a = GROW[i] * Math.PI / 180, tx = cx + Math.sin(a) * r * 0.985, ty = cy - Math.cos(a) * r * 0.985, sz = r / 60 * (r > 50 ? 0.85 : 1.35); s += '<g transform="translate(' + tx.toFixed(2) + ' ' + ty.toFixed(2) + ') rotate(' + GROW[i] + ') scale(' + sz.toFixed(3) + ')"><g' + (i === fresh ? ' class="k-grow" style="transform-origin:50% 100%"' : '') + '>' + (i % 2 ? P.flower(-3, 0.6, 1.2, '#ff7aa2') + P.flower(2.6, 0.6, 1.5, '#ffd23f') : P.tree(0, 0.8, 0.85)) + '</g></g>'; }
    s += '<clipPath id="' + id + '"><circle cx="' + cx + '" cy="' + cy.toFixed(2) + '" r="' + r.toFixed(2) + '"/></clipPath>' + D.circ(cx, cy, r, g.url) + '<g clip-path="url(#' + id + ')">' + D.oval(cx - r * 0.35, cy - r * 0.45, r * 0.42, r * 0.1, '#ffffff', 'opacity=".18"') + D.oval(cx + r * 0.3, cy + r * 0.45, r * 0.5, r * 0.13, P.dark(c, 0.2), 'opacity=".5"') + D.oval(cx - r * 0.4, cy + r * 0.1, r * 0.3, r * 0.08, P.dark(c, 0.2), 'opacity=".4"');
    DIRT.forEach(function (q, j) { if (j < clean) return; var x = cx + q[0] * r, y = cy + q[1] * r, u = q[2] * r / 60 * (r > 50 ? 1 : 1.5); s += '<g transform="translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') scale(' + u.toFixed(3) + ')"><path d="M-8 1q-2 -4 3 -5 3 -3 7 -1 6 -1 6 3 2 4 -4 4.500 -4 2.500 -8 .5 -4 .5 -4 -2z" fill="#6b5a4a" opacity=".75"/><circle cx="-2" cy="-1.500" r="2.400" fill="none" stroke="#33304a" stroke-width="1.500"/><rect x="2" y="-3.600" width="3" height="4.600" rx=".7" fill="#aab2c4" transform="rotate(24 3 -1)"/></g>'; });
    s += '</g>';
    if (clean < 2) [-0.3, 0.34].forEach(function (q, j) { var x = cx + q * r, y = cy - Math.sqrt(1 - q * q) * r - 1; s += '<g class="k-bob" style="animation-delay:' + j * 0.5 + 's">' + D.path('M' + x.toFixed(2) + ' ' + y.toFixed(2) + 'q-2.400 -2.600 0 -5t0 -5', 'none', 'stroke="#a7c957" stroke-width="1.100" opacity=".8"') + '</g>'; });
    var e = function (x) { return mood === 'yay' ? D.path('M' + (x - 3.4) + ' 1.200q3.400 -5 6.800 0', 'none', 'stroke="' + k + '" stroke-width="1.700"') : D.oval(x, 0, 2.9, mood === 'wow' ? 3.8 : 3.3, '#ffffff') + D.circ(x, 0.4 - (mood === 'look' ? 1.2 : 0), 1.8, k) + D.circ(x - 0.6, -0.4 - (mood === 'look' ? 1.2 : 0), 0.6, '#ffffff'); };
    s += P.at(cx, fy, z * 1.5, (cool ? D.path('M-13 -2.600h26l-1.200 4.600q-1 2.600 -4.600 2.600t-5 -3.600q-1.700 -1 -3.200 0 -1.300 3.600 -5 3.600t-4.800 -2.600z', k) + D.path('M-10 -1.200l3 4M4 -1.200l3 4', 'none', 'stroke="#ffffff" stroke-width="1" opacity=".5"') : e(-7) + e(7)) + D.oval(-12, 4.4, 2.4, 1.5, '#ff8fa8', 'opacity=".7"') + D.oval(12, 4.4, 2.4, 1.5, '#ff8fa8', 'opacity=".7"') + (mood === 'yay' || cool ? D.path('M-4.600 5q4.600 1.600 9.200 0 -.8 5.400 -4.600 5.400t-4.600 -5.400z', '#7a1f3a', 'stroke="' + k + '" stroke-width=".8"') : mood === 'wow' ? D.oval(0, 6.8, 1.8, 2.3, '#7a1f3a') : D.path(clean < 3 ? 'M-3 7.200q3 -2.200 6 0' : 'M-3 6q3 2.400 6 0', 'none', 'stroke="' + k + '" stroke-width="1.300"')));
    return s;
  };
  var crownArt = function (s) { var g = P.grad(['#fff2b0', '#ffd23f', '#e09a1c']); return g.def + '<g transform="scale(' + (s || 1) + ')">' + D.path('M-6 4.500l-1.600 -8.500 4.300 3.400 3.300 -5.600 3.300 5.600 4.300 -3.400 -1.600 8.500z', g.url, 'stroke="#8a5a10" stroke-width=".7"') + D.circ(-7.6, -4.4, 1.1, '#ff5d73') + D.circ(0, -6.6, 1.2, '#4fb3ff') + D.circ(7.6, -4.4, 1.1, '#5fcf6f') + D.rect(-6, 2.6, 12, 2.2, '#e09a1c', 0.6) + '</g>'; };

  K.look('junk', { world: 'space|none|0||chip|-3', host: '👩‍🚀', fx: 'whoosh', art: function (p) {
    var H = p.T, t = p.top, w = P.grad(['#130f3a', '#2b2170', '#5a3a9a', '#a5559f']), s = w.def + D.rect(0, 0, 100, H, w.url), i, r = 17;
    s += P.glow(20, t + 40, 44, '#7fd8ff', 0.2) + P.glow(84, t + 66, 48, '#ff9fd0', 0.26) + D.path('M-6 ' + (t + 30) + 'Q40 ' + (t + 6) + ' 106 ' + (t + 34) + 'Q60 ' + (t + 22) + ' -6 ' + (t + 46) + 'z', '#ffffff', 'opacity=".06"');
    for (i = 0; i < 90; i++) { r = (r * 73 + 41) % 997; var x = r / 9.97, y = (r * 31 % 997) / 997 * (t + 92); s += D.circ(x, y, 0.2 + (i % 4) * 0.13, i % 7 ? '#ffffff' : '#ffe9a8', 'opacity="' + (0.4 + (i % 5) * 0.12).toFixed(2) + '"'); }
    // far away: a planet with a ring, a moon with a nap, a comet
    s += P.at(30, t - 6, 1, D.circ(0, 0, 6, '#ff9f6b') + D.circ(-1.6, -1.8, 2, '#ffc59b', 'opacity=".8"') + D.path('M-10.500 2.500Q0 6.500 10.500 -2.500', 'none', 'stroke="#ffe3b0" stroke-width="1.500"')) + P.moon(56, t - 5, 5) + P.face(56, t - 5, 0.62, 'sleep', '#8a6a2a') + D.path('M76 ' + (t - 11) + 'l-9 4', 'none', 'stroke="#ffffff" stroke-width="1.200" opacity=".5"') + D.circ(77, t - 11.4, 1.3, '#ffffff');
    return s;
  } });

  var lim = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, many = function (r, j, n) { var b = r.bins[j]; return n + ' ' + b + (r.by === 'shape' && n !== 1 ? 's' : ''); };
  // an example is short: most pieces are in their rockets already and two are left, a plain one and then the one a child has to think about
  var todo = function (G) { var r = G.r, all = r.items.map(function (q, i) { return i; }), k = 0; if (!G.demo) return all; if (r.trap.item) k = r.trap.item - 1; else { k = all.filter(function (i) { return r.items[i].big; }).pop(); if (k == null) k = all.length - 1; } var other = all.filter(function (i) { return i !== k && r.home[i] !== r.home[k]; })[0]; return [other, k]; };
  S.shell.add('junk', function (spec) {
    return K.build('junk', spec, {
      picks: ['🤖', '🛸', '🚀', '🛰', '🧑‍🚀', '🪐'], pickKey: 'helpers', pickLabel: 'Pick this helper', lines: ['Who comes along?', 'The rocket is hungry! Tap 3 times.'], intro: 'Pick who comes along. Feed the rocket!',
      host: '👩‍🚀', hostLabel: 'The captain', emoji: '🛰', done: 'The planet is clean!', last: 'Last pile. You can do it!', cheerAt: [50, 31],
      read: function (o, name) {
        var by = o.by === 'color' ? 'color' : 'shape', items = (o.items || []).map(function (t) { var w = String(t).split(/\s+/); if (!SHAPES[w[0]] || !HUE[w[1]]) fail('junk', name + ' has a piece it cannot draw: ' + t); return { shape: w[0], color: w[1], big: w[2] === 'big' }; });
        if (items.length < 5 || items.length > 9) fail('junk', name + ' needs 5 to 9 `items`');
        var bins = []; items.forEach(function (it) { if (bins.indexOf(it[by]) < 0) bins.push(it[by]); });
        if (bins.length < 2 || bins.length > 3) fail('junk', name + ' must sort into 2 or 3 bins by ' + by);
        var counts = bins.map(function (b) { return items.filter(function (it) { return it[by] === b; }).length; }), top = Math.max.apply(null, counts), most = o.most ? counts.indexOf(top) + 1 : 0, t = o.trap || {};
        if (o.most && counts.filter(function (c) { return c === top; }).length > 1) fail('junk', name + ' with `most` needs one bin that holds more than the others');
        if (t.most ? (!o.most || !(t.most >= 1 && t.most <= bins.length) || t.most === most) : (!(t.item >= 1 && t.item <= items.length) || !(t.bin >= 1 && t.bin <= bins.length) || bins[t.bin - 1] === items[t.item - 1][by])) fail('junk', name + ' needs a `trap`: { item, bin } with the piece in a bin it does not belong in, or { most } naming a bin that is not the fullest');
        return { items: items, by: by, bins: bins, most: most, trap: t, counts: counts, home: items.map(function (it) { return bins.indexOf(it[by]) + 1; }) };
      },
      like: function (r) { return r.by + (r.most ? ' crown' : ''); },
      data: function (G) { return { put: G.r.items.map(function () { return 0; }).join(''), flag: 0 }; },
      say: function (G) { return 'Feed the junk to the rockets. Look at the round signs.' + (G.r.most ? ' Then crown the rocket with the most.' : ''); },
      ask: function (G) { return ['The planet is a mess! ', 'More junk! ', 'Yuck! ', 'So much junk! ', ''][G.index % 5] + 'Same ' + G.r.by + ', same rocket.'; }, action: 'Lift off!',
      win: function (G) { var r = G.r; return r.most ? r.counts.map(function (c, j) { return many(r, j, c); }).join(', ') + '. ' + r.counts[r.most - 1] + ' is the most!' : 'All tidy! Every rocket has the same ' + r.by + ' inside.'; },
      why: function (G) { return G.r.most ? 'Count the pieces in each rocket. A big piece is still just one.' : 'Keep the same rule for every piece: only the ' + G.r.by + ' matters.'; },
      how: function (G) { var r = G.r, out = ['The sign shows what a rocket eats.', { at: 1, say: 'Same ' + r.by + ', same rocket.' }]; if (r.most) out.push({ at: 2, say: 'The one with the most gets the crown.' }); return out; },
      lesson: function (G) {
        var r = G.r, s = r.by === 'shape', k = r.trap.item ? r.trap.item - 1 : 0, it = r.items[k], top = r.bins[r.most - 1];
        if (!r.most) return [s ? 'The rule is shape. The color does not matter.' : 'The rule is color. The shape does not matter.', { at: 1, say: s ? 'A ' + it.color + ' ' + it.shape + '! Still a ' + it.shape + ', so in with the ' + it.shape + 's.' : 'A ' + it.color + ' ' + it.shape + '! Only ' + it.color + ' counts. In with the ' + it.color + ' ones.' }, { at: 2, say: 'One rule, from the first piece to the last.' }];
        return ['First, sort them all by ' + r.by + '.', { at: 1, say: 'This one is big. It still counts as one!' }, { at: 2, say: 'Do not guess. Count: ' + r.counts.map(function (c, j) { return many(r, j, c); }).join(', ') + '. ' + top.charAt(0).toUpperCase() + top.slice(1) + (s ? 's win!' : ' wins!') }];
      },
      steps: function (G, slip) {
        var r = G.r, out = todo(G).map(function (i) { return { drag: 'p' + (i + 1), to: 'b' + (slip && r.trap.item === i + 1 ? r.trap.bin : r.home[i]) }; });
        if (r.most) out.push({ drag: 'crown', to: 'b' + (slip && r.trap.most ? r.trap.most : r.most) }); return out;
      },
      check: function (r, d) { return d.put === r.home.join('') && (!r.most || d.flag === r.most); },
      trap: function (r, d) { var want = r.home.map(function (b, i) { return r.trap.item === i + 1 ? r.trap.bin : b; }).join(''); return d.put === want && (!r.most || d.flag === (r.trap.most || r.most)); },
      ready: function (r, d) { return d.put.length === r.items.length && d.put.indexOf('0') < 0 && (!r.most || d.flag > 0); },
      scene: function (X) { return scene(X, spec); }
    });
  });

  var scene = function (X, spec) {
    var r = X.r, st = X.stage, d = X.d, n = r.items.length, nb = r.bins.length, W = nb === 3 ? 30 : 41, cx = function (j) { return 50 + (j - (nb - 1) / 2) * (nb === 3 ? 32.4 : 47); }, crowned = (spec.rounds || []).some(function (o) { return o.most; }), HUEP = crowned ? '#ff9d5c' : '#43c6b9', wave = 0;
    var rest = todo(X.G), put = r.items.map(function (q, i) { return rest.indexOf(i) < 0 ? r.home[i] : 0; }), came = r.items.map(function (q, i) { return i; }).filter(function (i) { return put[i]; }), pos = [], sps = [], mood = r.bins.map(function () { return 'hungry'; }), off = r.bins.map(function () { return 0; }), fire = 0, counted = {}, taps = 0, puff = 0, line = false, shown = false, gone = false, reveal = 0, fresh = -1, gazeAt = null, busy = false, burp = 0;
    var VP = K.view(X, 0, 24, 100, 101, 3, true), VB = K.view(X, 0, 24, 100, 101, 6), VF = K.view(X, 0, 24, 100, 101, 12), VT = K.view(X, 0, 24, 100, 101, 13);
    X.play({ html: '<div style="width:100%;height:100%"></div>', w: 70, h: 66, x: 50, y: 66, label: 'The hungry rocket', hand: [60, 74], onTap: function (k, sp) { taps = k; var it = [['star', 'red'], ['ring', 'blue'], ['bolt', 'yellow']][k - 1]; fx.fly(st, '', [[16, 84, 22][k - 1], 34], [50, 60], { html: '<svg viewBox="-50 -50 100 100" style="width:100%;overflow:visible">' + piece(it[0], HUE[it[1]], 0, 0, 100) + '</svg>', size: 13, ms: 420, high: 10, then: function () { puff = 1; sound('pop'); fx.note(st, 68, 44, ['Gulp!', 'Yum!', 'Burp!'][k - 1], GOLD); if (X.step() < 2) VP.set(warm()); X.sk.after(260, function () { puff = 0; if (X.step() < 2) VP.set(warm()); }); } }); } });
    // the warm-up: one big rocket and three things to eat
    var warm = function () { return planet(50, 158, 60, -0.72, 'look', 0, -1, HUEP) + '<g transform="translate(50 104) scale(1.35) translate(-50 -106)">' + rocketBack(50, 34, 'shape', 'star', {}).replace(/<circle[^>]*r="7"[^>]*>/g, '') + [0, 1, 2].slice(0, X.step() === 1 ? taps : 0).map(function (k) { return piece(['star', 'ring', 'bolt'][k], [HUE.red, HUE.blue, HUE.yellow][k], 41.6 + k * 8.4, 95, 8); }).join('') + rocketFront(50, 34, 'shape', 'star', { mood: puff ? 'gulp' : 'hungry', lx: 0, ly: -0.9 }) + '</g>'; };

    // ---- the pieces. They are real things: grab, carry, throw
    var size = function (i) { return r.items[i].big ? BIG : SMALL; }, all = function () { return put.every(function (b) { return b > 0; }); }, sorted = function () { return put.join('') === r.home.join(''); }, held = function (sp) { return sp.el.classList.contains('sk-held'); };
    // in round 1 only three pieces are near. The others wait far away
    var near = function (i) { if (X.teach < 2 || put[i]) return true; var k = 0, j; for (j = 0; j < i; j++) if (!put[j]) k += 1; return k < 3; };
    var numbers = function () { return r.most ? X.teach >= 1 || X.help : X.teach >= 1; };
    var asks = function () { return !r.most || !all() ? X.askFor() : 'Who ate the most? That one gets the crown!'; };
    r.items.forEach(function (it, i) {
      var cols = Math.min(5, Math.ceil(n / 2)), row = i < cols ? 0 : 1, inRow = row ? n - cols : cols, k = row ? i - cols : i, q = { x: 50 + (k - (inRow - 1) / 2) * (88 / Math.max(cols, 4)) + (row ? 3 : -2), y: row ? 47 : 34, vx: (i % 2 ? 1 : -1) * (1.2 + i % 3 * 0.5), vy: (i % 3 - 1) * 0.9, a: i * 47 % 50 - 25, va: (i % 2 ? 1 : -1) * (5 + i % 4 * 2), hot: false }; pos.push(q);
      var b = it.big ? 12 : 10.2, art = function (far) { return '<svg viewBox="' + [-b / 2, -b / 2, b, b].join(' ') + '">' + piece(it.shape, HUE[it.color], 0, 0, size(i) * (far ? 0.6 : 1)) + '</svg>'; }, sp = X.g(st.sprite({ id: 'p' + (i + 1), html: art(false), w: b, h: b, x: q.x, y: q.y, z: 10, drag: 'free', kind: 'junk', value: i, label: (it.big ? 'big ' : '') + it.color + ' ' + it.shape })); sp.__art = art; sp.__b = b; sps.push(sp);
      var track = [], pulled = false; sp.el.addEventListener('pointerdown', function () { track = []; pulled = false; sp.__in = false; });
      sp.el.addEventListener('pointermove', function (e) { if (!held(sp)) return; pulled = true; track.push([e.timeStamp || Date.now(), sp.x, sp.y]); if (track.length > 6) track.shift(); gazeAt = [sp.x, sp.y]; if (line) unline(); faces(); });
      ['pointerup', 'pointercancel'].forEach(function (t) { sp.el.addEventListener(t, function (e) {
        gazeAt = null; if (track.length < 2 || X.won()) return; var a = track[0], z = track[track.length - 1], dt = Math.max(16, z[0] - a[0]) / 1000, late = (e.timeStamp || Date.now()) - z[0] > 90, vx = late ? 0 : (z[1] - a[1]) / dt, vy = late ? 0 : (z[2] - a[2]) / dt, sp0 = Math.hypot(vx, vy); track = [];
        if (sp.__in) { sp.__in = false; return; }   // it landed in a rocket
        var was = put[i]; if (was) { put[i] = 0; came = came.filter(function (q) { return q !== i; }); d.flag = 0; counted = {}; mood[was - 1] = 'hungry'; sound('tick'); }
        q.x = lim(sp.x, 6, 94); q.y = lim(sp.y, 28, 96); q.vx = lim(vx, -130, 130); q.vy = lim(vy, -130, 130); q.hot = sp0 > 26; q.va = lim(vx * 3, -260, 260) || 8; if (fx.calm) { q.hot = false; q.y = Math.min(50, q.y); }
        // thrown: it flies to the rocket the finger pointed at
        if (q.hot && vy > 8) { var x1 = q.x + vx / vy * (LIP - q.y), best = -1, w = 1e9; r.bins.forEach(function (b2, j) { var e2 = Math.abs(cx(j) - x1); if (e2 < w) { w = e2; best = j; } }); if (w < W / 2 + 8 && q.y < LIP) { var T = Math.max(0.12, (LIP - q.y) / Math.max(60, q.vy)); q.vy = (LIP + 2 - q.y) / T; q.vx = (cx(best) - q.x) / T; q.aim = best + 1; q.ms = 0; } } if (q.hot) sound('air');
        X.wave += 1; X.say(asks()); X.draw(); st.changed();
      }); });
      // when all is sorted, a touch counts: 1, 2, 3
      sp.el.addEventListener('click', function () { if (pulled || !X.started() || X.won() || st.locked || !put[i] || !all() || !r.most || line) return; if (st.picked) st._pick(null); if (counted[i]) return; var j = put[i], c = 1; Object.keys(counted).forEach(function (k2) { if (put[k2] === j) c += 1; }); counted[i] = c; sp.pop(); sound('ding'); fx.note(st, sp.x, sp.y - 6, String(c), GOLD); X.draw(); });
    });
    r.bins.forEach(function (name, j) { st.zone({ id: 'b' + (j + 1), x: cx(j) - W / 2 - 1, y: 51, w: W + 2, h: 56, z: 2, look: 'ghost', layout: 'free', showLabel: false, label: 'The rocket that eats ' + name, accepts: function () { return X.started() && !X.won() && !busy; }, onDrop: function (sp) { if (sp.zoneRef) sp.zoneRef._remove(sp); if (sp.kind === 'crown') { X.wave += 1; if (line) unline(); d.flag = j + 1; d.moved = true; sound('ding'); mood[j] = 'gulp'; X.sk.after(300, function () { if (!X.won()) { mood[j] = 'full'; faces(); } }); X.say(asks()); X.draw(); return; } sp.__in = true; into(sp.value, j); } }); });
    var crown = r.most ? X.g(st.sprite({ id: 'crown', html: '<svg viewBox="-9 -8.500 18 15">' + crownArt() + '</svg>', w: 18, h: 15, x: 50, y: 38, z: 15, drag: true, kind: 'crown', label: 'The crown' })) : null;
    if (crown) crown.el.addEventListener('pointermove', function () { if (held(crown)) { gazeAt = [crown.x, crown.y]; faces(); } });

    var into = function (i, j) {
      if (X.won()) return; X.wave += 1; if (line) unline(); put[i] = j + 1; came = came.filter(function (q) { return q !== i; }).concat([i]); d.moved = true; d.flag = 0; counted = {}; pos[i].hot = false; pos[i].aim = 0; sound('pop'); gazeAt = null; burp += 1;
      mood[j] = 'gulp'; X.sk.after(fx.calm ? 1 : 340, function () { if (X.won() || busy) return; mood[j] = X.teach >= 2 && !X.demo && put.some(function (b, q) { return b === j + 1 && r.home[q] !== b; }) ? 'ache' : all() ? 'full' : 'hungry'; faces(); });
      if (!fx.calm) { sps[i].el.classList.remove('sk-nomove'); fx.note(st, cx(j) + (burp % 2 ? 9 : -9), 62, ['gulp', 'yum', 'gulp', 'burp', 'nom'][burp % 5], '#ffffff'); }
      if (all()) mood = mood.map(function (m, q) { return q === j ? m : 'full'; }); X.say(asks()); if (all() && r.most) { sound('ready'); fx.boom(st, 'star', 50, 38, { n: 14 }); } X.draw();
    };
    // where a piece lies in a glass tummy: rows from the bottom up
    var lie = function () {
      var out = []; r.bins.forEach(function (b, j) { var w = W - 6.6, rows = [[]], sum = 0; came.forEach(function (i) { if (put[i] !== j + 1) return; var z = size(i) + 0.7; if (rows[rows.length - 1].length && sum + z > w + 0.2) { rows.push([]); sum = 0; } rows[rows.length - 1].push(i); sum += z; }); var y = FLOOR - 1.4; rows.forEach(function (l) { if (!l.length) return; var h = Math.max.apply(null, l.map(size)), tot = l.reduce(function (a, i) { return a + size(i) + 0.7; }, -0.7), x = cx(j) - tot / 2; l.forEach(function (i) { out[i] = [x + size(i) / 2, y - size(i) / 2]; x += size(i) + 0.7; }); y -= h + 0.5; }); }); return out;
    };
    // the fair way to compare: everything in a line, one against one
    var rowY = function (j) { return nb === 3 ? 31.5 + j * 11 : 34 + j * 14; }, spotIn = function (i) { var j = put[i] - 1, k = 0, q; for (q = 0; q < i; q++) if (put[q] === j + 1) k += 1; return [23 + k * 11.8, rowY(j), k + 1]; };
    var unline = function () { line = false; X.wave += 1; X.say(asks()); X.draw(); };

    // ---- pictures
    var gaze = function (j) { var g = gazeAt, x, y, a; if (!g) { var best = null, w = 1e9; if (!X.won() && !line) pos.forEach(function (q, i) { if (put[i] || !near(i)) return; var e = Math.hypot(q.x - cx(j), q.y - 68); if (e < w) { w = e; best = [q.x, q.y]; } }); g = best || [50, 40]; } x = g[0] - cx(j); y = g[1] - 68; a = Math.hypot(x, y) || 1; return [Math.round(x / a * 5) / 5, Math.round(y / a * 5) / 5]; };
    var front = '', faces = function () {
      if (!X.started() || gone) { VF.set(''); return; } var s = '', num = numbers(); r.bins.forEach(function (b, j) { var g = gaze(j), c = num ? put.filter(function (q) { return q === j + 1; }).length : Object.keys(counted).filter(function (q) { return put[q] === j + 1; }).length; s += '<g transform="translate(0 ' + (-off[j]).toFixed(2) + ')" ' + (off[j] > 40 ? 'opacity="' + Math.max(0, 1 - (off[j] - 40) / 14).toFixed(2) + '"' : '') + '>' + (mood[j] === 'sneeze' && !fx.calm ? '<g class="k-shake">' : '<g>') + rocketFront(cx(j), W, r.by, b, { mood: mood[j], lx: g[0], ly: g[1], n: line ? 0 : c }) + '</g></g>'; }); VF.set(s);
    };
    var target = function () { if (all()) return r.most && !d.flag ? r.most : 0; var i = put.indexOf(0); return i < 0 ? 0 : r.home[i]; }, helps = function () { return !X.won() && !line && !busy && (X.teach >= 2 || (X.teach >= 1 && !d.moved) || X.help); };
    var backs = function () { if (gone) return ''; var lit = helps() ? target() : 0, s = ''; r.bins.forEach(function (b, j) { s += '<g transform="translate(0 ' + (-off[j]).toFixed(2) + ')" ' + (off[j] > 40 ? 'opacity="' + Math.max(0, 1 - (off[j] - 40) / 14).toFixed(2) + '"' : '') + '>' + rocketBack(cx(j), W, r.by, b, { lit: lit === j + 1, fire: fire * (off[j] > 0 || fire < 0.5 ? 1 : 0.4) }) + '</g>'; }); return s; };
    var LINES = ['Ahh! That feels better.', 'Hihi, that tickles!', 'I can see the stars again!', 'I smell like flowers!', 'I am clean! Thank you!'];
    var ground = function () {
      var end = X.index === X.total - 1 && !X.demo, k = reveal * reveal * (3 - 2 * reveal), base = X.demo ? 0 : end && reveal ? 5 : Math.min(X.index, 4), clean = base + (fresh >= 0 && !end ? 1 : 0); if (!X.started()) return warm();
      var s = planet(50, 158 - 78 * k, 60 - 27 * k, -0.72 + 0.62 * k, reveal ? 'yay' : busy ? 'wow' : 'look', clean, reveal >= 1 ? clean - 1 : -1, HUEP, end && reveal >= 1);
      if (reveal >= 1) s += '<g class="k-pop">' + D.rect(50 - 34, 27.6, 68, 10, '#ffffff', 4.6) + D.poly([[46, 37], [54, 37], [50, 42]], '#ffffff') + K.txt(50, 34.6, LINES[end ? 4 : X.index % 4], 4.9, INK) + '</g>'; else if (!reveal) s += '<g class="k-bob">' + D.pic(X.pick(), nb === 3 ? 34 : 50, 99, 8.6) + '</g>';
      if (reveal >= 1) s += '<g class="k-bob">' + D.pic(X.pick(), 88, 58, 12) + '</g>'; return s;
    };
    // arrows, numbers and the line-up lie on top
    var notes = function () {
      var s = '', i, j; if (!X.started() || gone) return '';
      if (line) {
        s += D.rect(3, 25.4, 94, nb === 3 ? 35 : 31, 'rgba(20,14,60,.72)', 4, 'stroke="#ffffff" stroke-width=".6"'); r.bins.forEach(function (b, q) { s += sign(r.by, b, 11, rowY(q), 5, false) + K.txt(94, rowY(q) + 2, r.counts[q], 6.4, r.counts[q] === r.counts[r.most - 1] ? GOLD : '#ffffff', 'end'); });
        // one against one. The ones that are left over glow
        var top = r.most - 1, next = Math.max.apply(null, r.counts.filter(function (c, q) { return q !== top; })), k; for (k = 0; k < next; k++) for (j = 1; j < nb; j++) if (r.counts[j] > k && r.counts[j - 1] > k) s += D.line(23 + k * 11.8, rowY(j - 1) + 5, 23 + k * 11.8, rowY(j) - 5, '#ffffff', 0.6, 'opacity=".55" stroke-dasharray="1 1.200"');
        for (k = next; k < r.counts[top]; k++) s += D.circ(23 + k * 11.8, rowY(top), 6, GOLD, 'opacity=".5" class="k-glow"') + K.txt(23 + k * 11.8 + 5, rowY(top) - 2.4, '+1', 4.4, GOLD);
        return s;
      }
      Object.keys(counted).forEach(function (q) { var a = sps[q]; s += D.circ(a.x + 2.6, a.y - 2.8, 2.7, INK, 'stroke="#ffffff" stroke-width=".5"') + K.txt(a.x + 2.6, a.y - 1.3, counted[q], 4.2, GOLD); });
      if (helps() && !X.demo && !gazeAt) { var t = target(); if (t) { i = put.indexOf(0); var a2 = all() ? [50, 45] : [pos[i].x, pos[i].y + 5], x1 = cx(t - 1), y1 = 50.5; if (!all() || r.most) s += '<g class="k-glow">' + D.path('M' + a2[0].toFixed(1) + ' ' + a2[1].toFixed(1) + 'Q' + ((a2[0] + x1) / 2 + (x1 > a2[0] ? 5 : -5)).toFixed(1) + ' ' + Math.min(a2[1], 44).toFixed(1) + ' ' + x1 + ' ' + (y1 - 3.4), 'none', 'stroke="' + GOLD + '" stroke-width="1.200" stroke-dasharray="2.400 2"') + D.poly([[x1, y1], [x1 - 2.8, y1 - 5], [x1 + 2.8, y1 - 5]], GOLD) + '</g>'; } }
      return s;
    };

    // ---- everything floats. One loop moves the pieces, bounces them off the edges, and lets a thrown one fly into a mouth
    var place = function (i, x, y, a) { var sp = sps[i]; sp.x = x; sp.y = y; sp.el.classList.add('sk-nomove'); sp.el.style.setProperty('--x', x.toFixed(2)); sp.el.style.setProperty('--y', y.toFixed(2)); sp.el.style.setProperty('--r', a.toFixed(1) + 'deg'); };
    var last = 0, tips = 0, loop = function (t) {
      if (last && !st.el.isConnected) return; var dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016); last = t;
      if (X.started() && !X.won() && !line) {
        pos.forEach(function (q, i) {
          if (put[i] || held(sps[i]) || st.picked === sps[i]) { if (held(sps[i])) { q.x = sps[i].x; q.y = sps[i].y; } return; }
          var v = Math.hypot(q.vx, q.vy), slow = X.demo ? 0.25 : helps() ? 0.4 : 1, lo = 28 + size(i) / 2, hi = 51 - size(i) / 2 + 2; q.x += q.vx * dt * (q.hot ? 1 : slow); q.y += q.vy * dt * (q.hot ? 1 : slow); q.a += q.va * dt * slow;
          if (q.aim) { q.ms += dt; if (q.y > LIP - 5 && Math.abs(q.x - cx(q.aim - 1)) < W / 2) { var j = q.aim - 1; q.aim = 0; into(i, j); st.changed(); return; } if (q.ms > 1.5) { q.aim = 0; } }
          else if (v > 3.4) { q.vx *= Math.pow(0.2, dt); q.vy *= Math.pow(0.2, dt); q.va *= Math.pow(0.4, dt); if (v < 14) q.hot = false; } else if (v < 1.2) { q.vx += (i % 2 ? 0.4 : -0.4) * dt * 10; q.vy += (i % 3 - 1) * 0.3 * dt * 10; }
          if (q.x < 7 || q.x > 93) { q.vx = Math.abs(q.vx) * (q.x < 7 ? 1 : -1) * 0.9; q.x = lim(q.x, 7, 93); if (q.hot) sound('tick'); } if (!q.aim && (q.y < lo || q.y > hi)) { if (q.y > hi + 1.5 && !q.hot) q.vy = Math.min(q.vy, -16); else q.vy = Math.abs(q.vy) * (q.y < lo ? 1 : -1) * 0.9; q.y = q.y < lo ? lo : q.y > hi + 1.5 && !q.hot ? q.y : Math.min(q.y, hi + 1.5); if (q.hot) sound('tick'); }
          pos.forEach(function (p, k) { if (k <= i || put[k] || q.aim || p.aim) return; var dx = q.x - p.x, dy = q.y - p.y, g = Math.hypot(dx, dy) || 1, m = (size(i) + size(k)) / 2 + 3; if (g < m) { var f = (m - g) * 1.6 * dt * 8; q.vx += dx / g * f; q.vy += dy / g * f; p.vx -= dx / g * f; p.vy -= dy / g * f; } });
          place(i, q.x, q.y, q.a);
        });
        tips += 1; if (tips % 4 === 0) { if (helps() && !X.demo && !all()) { var h = put.indexOf(0); if (h >= 0) X.hand.moveTo(pos[h].x + 1, pos[h].y + 2); } faces(); VT.set(notes()); if (crown && all() && !d.flag && !held(crown) && st.picked !== crown) crown.turn(Math.sin(t / 400) * 7); }
      }
      window.requestAnimationFrame(loop);
    };
    if (!fx.calm) window.requestAnimationFrame(loop);

    return {
      picked: function () {},
      draw: function () {
        var L = lie(), on = X.started(), i; d.put = put.join('');
        VP.set(ground()); VB.set(backs()); faces(); VT.set(notes());
        sps.forEach(function (sp, k) {
          if (!on) return; if (gone) { sp.hide(); return; } sp.show(); var far = !near(k); sp.lock(far || busy); sp.el.style.opacity = far ? 0.5 : ''; if (!sp.__far !== !far) { sp.__far = far; sp.set({ html: sp.__art(far), w: sp.__b, h: sp.__b }); if (!far && !fx.calm) sp.pop(); } if (held(sp)) return; sp.el.style.zIndex = line ? 14 : 10;
          if (line) { var a = spotIn(k); sp.el.classList.remove('sk-nomove'); sp.turn(0); sp.moveTo(a[0], a[1]); } else if (put[k] && L[k]) { sp.el.classList.remove('sk-nomove'); sp.turn(((k * 37) % 5 - 2) * 5); sp.moveTo(L[k][0], L[k][1] - off[put[k] - 1]); } else if (fx.calm) sp.moveTo(pos[k].x, pos[k].y);
        });
        if (crown) { var show = on && !gone && all() && !line && !busy; if (show) crown.show(); else crown.hide(); crown.lock(!show || X.won()); if (!held(crown)) { if (d.flag) { crown.turn(0); crown.setHome(cx(d.flag - 1), 50.4 - off[d.flag - 1]); } else crown.setHome(50, 38); crown.moveTo(crown.homeX, crown.homeY); } }
        X.go(on && !X.demo && (X.won() ? reveal >= 1 || fx.calm : all() && (!r.most || d.flag) && !line && !busy) ? (X.won() ? [50, 116.5, 56, 12] : [50, r.most ? 34 : 38, 58, 13]) : null, 'Lift off!');
      },
      point: function () { if (!helps() || gazeAt) return null; if (all()) return r.most && !d.flag ? [52, 41] : null; var i = put.indexOf(0); return [pos[i].x + 1, pos[i].y + 2]; },
      miss: function () {
        var bad = []; put.forEach(function (b, i) { if (b && b !== r.home[i]) bad.push(i); });
        if (bad.length) {
          var j = put[bad[0]] - 1, it = r.items[bad[0]], name = r.bins[j]; busy = true; mood[j] = 'sneeze'; d.flag = 0; counted = {}; X.say('Ah... ah...'); fx.boom(st, 'smoke', cx(j), LIP - 4, { n: 6, size: 0.6 });
          var out = function () {
            busy = false; sound('toot'); fx.shake(st, 1.2); fx.boom(st, 'splash', cx(j), LIP - 4, { n: 26, colors: ['#d7f5ff', '#ffffff', '#b9f6ca'] }); fx.note(st, cx(j), 52, 'ACHOO!', GOLD);
            bad.forEach(function (i, k) { var q = pos[i]; if (fx.calm) { q.y = 38; q.x = lim(cx(put[i] - 1) + k * 12, 10, 90); } else { q.x = cx(put[i] - 1); q.y = LIP - 6; q.vx = (k % 2 ? 1 : -1) * (14 + k * 8) + (50 - q.x) * 0.5; q.vy = -88; q.va = 220; q.hot = true; q.aim = 0; } put[i] = 0; came = came.filter(function (z) { return z !== i; }); });
            mood = mood.map(function () { return 'hungry'; }); X.say(X.solo ? 'Achoo! One piece does not belong in there.' : r.by === 'shape' ? 'Achoo! A ' + it.shape + '? This rocket only eats ' + name + 's.' : 'Achoo! A ' + it.color + ' one? This rocket only eats ' + name + '.'); X.draw(); st.changed();
          };
          if (fx.calm) out(); else { X.draw(); X.sk.after(750, function () { if (busy && !X.won()) out(); }); } X.later(6500, function () { X.say(asks()); }); return;
        }
        // the wrong crown: line them up, one against one
        line = true; d.flag = 0; counted = {}; sound('page'); X.say(X.solo ? 'Line up! Now you can see it.' : 'Line up! A big piece is still just one.'); X.draw();
        X.sk.after(40, function () { st.changed(); }); X.later(7500, function () { line = false; X.say(asks()); });
      },
      begin: function () { X.draw(); },
      win: function () {
        var end = X.index === X.total - 1 && !X.demo; busy = false; line = false; mood = mood.map(function () { return 'full'; }); X.say(r.most ? 'All hail the ' + r.bins[r.most - 1] + ' rocket! Lift off!' : '3, 2, 1, lift off!'); fire = 0.4;
        var land = function () { gone = true; reveal = 1; fresh = X.index; X.draw(); sound('yes'); fx.boom(st, 'star', 50, 60, { n: 24 }); fx.boom(st, 'petal', 50, 48, { n: 22 }); if (end) { fx.finale(X, ['#ff5d73', '#ffd23f', '#4fb3ff', '#5fcf6f']); } };
        if (fx.calm) { land(); return; }
        VB.set(backs()); fx.shake(st, 0.8); fx.boom(st, 'smoke', cx(0), 106, { n: 12 }); fx.boom(st, 'smoke', cx(nb - 1), 106, { n: 12 }); sound('go');
        var t0 = null, fly = function (t) {
          if (!st.el.isConnected) return; if (t0 == null) t0 = t; var k = (t - t0) / 1000, done = true; fire = 1;
          off = off.map(function (o, j) { var q = Math.max(0, k - 0.35 - j * 0.22); q = 90 * q * q; if (q < 60) done = false; return q; }); VB.set(backs()); faces(); VT.set('');
          sps.forEach(function (sp, i) { var L = lie()[i], j = put[i] - 1; if (!L) return; place(i, L[0], L[1] - off[j], ((i * 37) % 5 - 2) * 5); if (off[j] > 40) sp.el.style.opacity = Math.max(0, 1 - (off[j] - 40) / 14); }); if (crown && d.flag) { crown.moveTo(cx(d.flag - 1), 50.4 - off[d.flag - 1], { jump: true }); if (off[d.flag - 1] > 24) crown.el.style.opacity = 0; }
          if (!done) { window.requestAnimationFrame(fly); return; }
          gone = true; VB.set(''); faces(); sps.forEach(function (sp) { sp.hide(); }); var t1 = null, rise = function (u) { if (!st.el.isConnected) return; if (t1 == null) t1 = u; reveal = Math.min(0.999, (u - t1) / 700); VP.set(ground()); if (reveal < 0.999) window.requestAnimationFrame(rise); else land(); }; window.requestAnimationFrame(rise);
        }; window.requestAnimationFrame(fly);
      }
    };
  };
})();
