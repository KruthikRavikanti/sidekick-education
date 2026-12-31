/* Sidekick game shell: stainedglass. Stained Glass. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   A dark castle hall. Blaze the glass dragon needs new windows. When a window is right the sun comes up and throws colored light on the floor,
   and every hall mouse dances in its own patch of light. Five things to do, one per round kind:
     lead: 3, shape: 'rect'       carry lead strips onto the window until it has 3 equal panes. shape: rect or round. at: [3, 6] strips that are there
                                  already (twelfths, left to right; or like hours on a clock). trap: the right number of panes, not equal.
     paint: ['third'], shape      turn the crank to 1, 2, 3 or 4 equal panes, then paint a third (half, third, fourth). Two or more words use one color each.
                                  trap: 3 panes painted for "a third".
     swing: 'triRect'             a hole in the window, two glasses of other windows of the same size. One is the same amount but looks different: hang it, then
                                  swing its loose corner into the hole. kinds: triRect, rectRect, squareStrip, triSquare, rectTri.   trap: the glass of the same shape, too small.
     mosaic: 'Aabb/AAbc/cccc'     color the little panes so that every color covers the same area. Capital letters are there already, small ones are one answer.
                                  slip: 'Aabb/AAbb/cccc' one unequal try. shape: 'grid' or 'tri' (a square of 8 triangles, clockwise from the top left).
     name: 'hex', tiles: [6, 1, 5]     one pane is colored. Stamp copies until the window is full, then build its name from number tiles. trap: 6 on top.
                                  windows: hex, pie8, bars3, bars8, uneven4 (3 panes, the colored one is 1/4), uneven6, uneven8.   slip: [1, 3] another name a child may build.
   Round keys: one of the above; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), hall ('night', 'rose', 'sea', 'forest', 'amber'), charms (six emoji), rounds. */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, HALL = 'night';
  var HALLS = { night: ['#1c1740', '#3a2f74', '#5a4a9c', '#251d52'], rose: ['#3a1238', '#6d2556', '#9a4276', '#2b0d2c'], sea: ['#0b2b45', '#165372', '#2b7d9b', '#082136'], forest: ['#10302c', '#1f5a4c', '#3b8268', '#0b2421'], amber: ['#3b1d16', '#6e3a22', '#a0602f', '#2a130f'] };

  K.look('stainedglass', { world: 'night|none|0||bell|-2', host: '🐲', fx: 'zing',
    face: function (m) {
      var eye = function (x) { return m === 'yay' ? '<path d="M' + (x - 8) + ' 47q8 -10 16 0" fill="none" stroke="#1d3b2c" stroke-width="4" stroke-linecap="round"/>' : '<ellipse cx="' + x + '" cy="46" rx="9" ry="' + (m === 'oh' ? 11 : 9.500) + '" fill="#fff"/><ellipse cx="' + (x + 1) + '" cy="47" rx="4.600" ry="6" fill="#1d3b2c"/><circle cx="' + (x + 2.600) + '" cy="44" r="1.800" fill="#fff"/>'; };
      return '<path d="M18 102q2 -26 32 -26t32 26z" fill="#e4572e"/><path d="M36 80q14 12 28 0" fill="none" stroke="#fff" stroke-width="3" opacity=".6"/><path d="M27 26q-10 -8 -9 -22 14 4 17 16zM73 26q10 -8 9 -22 -14 4 -17 16z" fill="#ffc857"/><path d="M12 54q-10 -8 -9 -18 12 2 16 10zM88 54q10 -8 9 -18 -12 2 -16 10z" fill="#2fa36b"/><ellipse cx="50" cy="49" rx="36" ry="33" fill="#3fbf7f"/><ellipse cx="42" cy="34" rx="16" ry="8" fill="#7fe3a8" opacity=".6"/>'
        + '<path d="M44 16l6 -9 6 9zM35 20l5 -8 6 7zM54 19l6 -7 5 8z" fill="#ffc857"/>' + eye(35) + eye(65) + '<ellipse cx="50" cy="68" rx="25" ry="15.500" fill="#a8efc0"/><ellipse cx="41" cy="61.500" rx="2.800" ry="2" fill="#23684a"/><ellipse cx="59" cy="61.500" rx="2.800" ry="2" fill="#23684a"/><ellipse cx="22" cy="60" rx="5" ry="3.400" fill="#ff8f8f" opacity=".55"/><ellipse cx="78" cy="60" rx="5" ry="3.400" fill="#ff8f8f" opacity=".55"/>'
        + (m === 'yay' ? '<path d="M35 69q15 5 30 0 -3 13 -15 13t-15 -13z" fill="#8c2f3c"/><path d="M40 71l3 4 3 -3.600M54 71.500l3 3.600 3 -4" fill="#fff"/>' : m === 'oh' ? '<ellipse cx="50" cy="74" rx="5" ry="6" fill="#8c2f3c"/><g fill="#e8e4f4" opacity=".9"><circle cx="38" cy="53" r="3"/><circle cx="34" cy="47" r="4"/><circle cx="62" cy="53" r="3"/><circle cx="67" cy="46" r="4.500"/></g>' : '<path d="M38 71q12 8 24 0" fill="none" stroke="#23684a" stroke-width="3" stroke-linecap="round"/><path d="M42 73.500l2.600 4 2.800 -2.600z" fill="#fff"/>');
    },
    art: function (p) {
      var c = HALLS[HALL] || HALLS.night, T = p.T, y = p.top + 83, g = P.grad([c[3], c[1], c[0]]), f = P.grad([c[2], c[0]]), s = g.def + f.def + '<rect width="100" height="' + T + '" fill="' + g.url + '"/>', i, j, r;
      for (j = 0; j < 16; j++) for (i = -1; i < 9; i++) { r = p.rnd(); if (r < 0.5) s += D.rect(i * 13 + (j % 2) * 6.5 + 0.4, j * 7 + 0.4, 12.2, 6.2, r < 0.25 ? '#ffffff' : '#000000', 1, 'opacity="' + (0.03 + r * 0.1).toFixed(3) + '"'); }
      // high arches and two columns
      s += D.path('M-4 ' + (p.top + 6) + 'Q50 ' + (p.top - 52) + ' 104 ' + (p.top + 6), 'none', 'stroke="' + c[2] + '" stroke-width="4" opacity=".6"') + D.path('M-4 ' + (p.top + 6) + 'Q50 ' + (p.top - 52) + ' 104 ' + (p.top + 6), 'none', 'stroke="' + P.light(c[2], 0.3) + '" stroke-width=".7" opacity=".7"');
      // the floor: big tiles that run away from you
      s += D.rect(0, y, 100, T - y, f.url); for (i = -9; i <= 9; i++) s += D.line(50 + i * 7, y, 50 + i * 20, T, '#000', 0.5, 'opacity=".28"'); [2.5, 7, 14, 24, 37].forEach(function (d) { s += D.line(0, y + d, 100, y + d, '#000', 0.5, 'opacity=".28"'); }); s += D.rect(0, y - 2.4, 100, 2.6, c[3]) + D.rect(0, y - 2.6, 100, 0.8, P.light(c[2], 0.25), 0, 'opacity=".7"');
      [[-1, 1], [101, -1]].forEach(function (q) { var x = q[0], col = P.grad([c[3], P.light(c[2], 0.25), c[1]], 'flat'); s += col.def; void x; void col; });
      return s + P.glow(50, p.top + 52, 62, c[2], 0.75);
    } });

  var GLASS = ['#ff3b5c', '#2f80ff', '#ffc21a', '#17c98a', '#a855f7', '#ff8a1f', '#22d3ee'], CNAME = ['red', 'blue', 'gold', 'green', 'purple', 'orange'], TAU = Math.PI * 2, KOF = { half: 2, third: 3, fourth: 4 }, MANY = { 1: 'whole', 2: 'halves', 3: 'thirds', 4: 'fourths', 5: 'fifths', 6: 'sixths', 8: 'eighths' }, WORD = { 2: 'half', 3: 'third', 4: 'fourth', 5: 'fifth', 6: 'sixth', 8: 'eighth' };
  var f2 = function (v) { return Math.round(v * 100) / 100; }, dOf = function (p) { return 'M' + p.map(function (q) { return f2(q[0]) + ' ' + f2(q[1]); }).join('L') + 'Z'; };
  var area = function (p) { var s = 0, i, n = p.length; for (i = 0; i < n; i++) { var q = p[(i + 1) % n]; s += p[i][0] * q[1] - q[0] * p[i][1]; } return Math.abs(s) / 2; }, mid = function (p) { var x = 0, y = 0, a = 0, i, n = p.length; for (i = 0; i < n; i++) { var q = p[(i + 1) % n], c = p[i][0] * q[1] - q[0] * p[i][1]; a += c; x += (p[i][0] + q[0]) * c; y += (p[i][1] + q[1]) * c; } return a ? [x / (3 * a), y / (3 * a)] : [0, 0]; };
  var box = function (x0, y0, x1, y1) { return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; };
  // a slice of a round window from turn a to turn b (1 is all the way round, 0 is the top)
  var wedge = function (r, a, b) { var o = b - a > 0.999 ? [] : [[0, 0]], i, n = Math.max(2, Math.ceil((b - a) * 72)); for (i = 0; i <= n; i++) { var t = (a + (b - a) * i / n) * TAU; o.push([r * Math.sin(t), -r * Math.cos(t)]); } return o; };
  var WIN = { rect: [64, 36], round: [42, 42] };
  // the panes that lead strips make. at: numbers from 0 to 12, null for a strip on the rack
  var panesOf = function (shape, at) {
    var l = at.filter(function (v) { return v != null; }).map(function (v) { return shape === 'round' ? v % 12 : v; }).filter(function (v, i, a) { return a.indexOf(v) === i; }).sort(function (a, b) { return a - b; }), w = WIN[shape][0], h = WIN[shape][1];
    if (shape === 'round') return l.length < 2 ? [wedge(w / 2, 0, 1)] : l.map(function (v, i) { return wedge(w / 2, v / 12, (i + 1 < l.length ? l[i + 1] : l[0] + 12) / 12); });
    l = [0].concat(l, [12]); return l.slice(1).map(function (v, i) { return box(-w / 2 + l[i] / 12 * w, -h / 2, -w / 2 + v / 12 * w, h / 2); });
  };
  var fair = function (l) { var a = l.map(area), m = Math.max.apply(null, a), n = Math.min.apply(null, a); return m - n < m * 0.03; };
  var equalAt = function (shape, n) { var o = [], i; if (shape === 'round') for (i = 0; i < n; i++) o.push(i * 12 / n); else for (i = 1; i < n; i++) o.push(i * 12 / n); return o; };
  var equal = function (shape, n) { return shape === 'round' ? (n === 1 ? [wedge(WIN.round[0] / 2, 0, 1)] : equalAt('round', n).map(function (v) { return wedge(WIN.round[0] / 2, v / 12, v / 12 + 1 / n); })) : panesOf('rect', equalAt('rect', n)); };
  // the same amount in two shapes. In a square of side 1: a stays, b swings round the hinge by turn degrees into the hole. fake: the same shape as the hole, but less.
  var SWING = {
    triRect: { n: 2, a: [[0, 0], [0.5, 0.5], [0.5, 1], [0, 1]], b: [[0.5, 0.5], [1, 1], [0.5, 1]], h: [0.5, 0.5], t: 180, hole: box(0, 0, 0.5, 1), rest: [box(0.5, 0, 1, 1)], fake: box(0, 0, 1 / 3, 1), line: [[0, 0], [1, 1]], fl: 3 },
    rectRect: { n: 2, a: box(0, 0, 0.5, 0.5), b: box(0.5, 0, 1, 0.5), h: [0.5, 0.5], t: 180, hole: box(0, 0, 0.5, 1), rest: [box(0.5, 0, 1, 1)], fake: box(0, 0, 0.25, 1), line: [[0, 0.5], [1, 0.5]], fl: 4 },
    squareStrip: { n: 4, a: box(0, 0, 0.25, 0.5), b: box(0.25, 0, 0.5, 0.5), h: [0.25, 0.5], t: 180, hole: box(0, 0, 0.25, 1), rest: [box(0.25, 0, 0.5, 1), box(0.5, 0, 0.75, 1), box(0.75, 0, 1, 1)], fake: box(0, 0, 1 / 8, 1), line: 'plus', fl: 8 },
    triSquare: { n: 4, a: [[0, 0], [0.5, 0], [0.5, 0.5]], b: [[0.5, 0], [1, 0], [0.5, 0.5]], h: [0.5, 0.5], t: 270, hole: box(0, 0, 0.5, 0.5), rest: [box(0.5, 0, 1, 0.5), box(0, 0.5, 0.5, 1), box(0.5, 0.5, 1, 1)], fake: box(0, 0, 1 / 3, 1 / 3), line: 'cross', fl: 9 },
    rectTri: { n: 2, a: [[0, 0], [0.5, 0.5], [0.5, 1], [0, 1]], b: [[0, 0], [0.5, 0], [0.5, 0.5]], h: [0.5, 0.5], t: 180, hole: [[0, 0], [1, 1], [0, 1]], rest: [[[0, 0], [1, 0], [1, 1]]], fake: [[0, 0.3], [0.7, 1], [0, 1]], line: [[0.5, 0], [0.5, 1]], fl: 0 }
  };
  // the little panes of a mosaic, in units round the middle
  var cellsOf = function (rows, shape) { var o = [], u; if (shape === 'tri') { u = 21; var pt = [[-u, -u], [0, -u], [u, -u], [u, 0], [u, u], [0, u], [-u, u], [-u, 0]], i; for (i = 0; i < 8; i++) o.push([[0, 0], pt[i], pt[(i + 1) % 8]]); return o; } var c = rows[0].length, n = rows.length; u = Math.min(14.5, 62 / c, 44 / n); rows.forEach(function (row, j) { row.split('').forEach(function (q, k) { o.push(box((k - c / 2) * u, (j - n / 2) * u, (k + 1 - c / 2) * u, (j + 1 - n / 2) * u)); }); }); return o; };
  var touchOf = function (a, b) { var n = 0; a.forEach(function (p) { if (b.some(function (q) { return Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) < 0.01; })) n += 1; }); return n >= 2; };
  // the windows of the name rounds: the slots (all the same size; slot 0 is the colored pane) and which slots look like one big pane
  var NAMES = {
    hex: { n: 6, slots: [0, 1, 2, 3, 4, 5].map(function (i) { var q = function (k) { return [22 * Math.sin(k / 6 * TAU), -22 * Math.cos(k / 6 * TAU)]; }; return [[0, 0], q(i), q(i + 1)]; }), big: [] },
    pie8: { n: 8, slots: [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return wedge(22, i / 8, (i + 1) / 8); }), big: [] },
    bars8: { n: 8, slots: [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { var c = i % 4, r = Math.floor(i / 4); return box(-22 + c * 11, -18 + r * 18, -11 + c * 11, r * 18); }), big: [] },
    bars3: { n: 3, slots: [0, 1, 2].map(function (i) { return box(-22.5 + i * 15, -18, -7.5 + i * 15, 18); }), big: [] },
    uneven4: { n: 4, slots: [box(-21, -21, 0, 0), box(-21, 0, 0, 21), box(0, -21, 21, 0), box(0, 0, 21, 21)], big: [[2, 3]] },
    uneven6: { n: 6, slots: [0, 1, 2, 3, 4, 5].map(function (i) { var c = i % 3, r = Math.floor(i / 3); return box(-22.5 + c * 15, -17 + r * 17, -7.5 + c * 15, r * 17); }), big: [[1, 2], [4, 5]] },
    uneven8: { n: 8, slots: cellsOf(null, 'tri'), big: [[1, 2], [3, 4], [5, 6]] }
  };
  var serial = 0;

  S.shell.add('stainedglass', function (spec) {
    HALL = HALLS[spec.hall] ? spec.hall : 'night';
    return K.build('stainedglass', spec, {
      picks: ['🌹', '🐠', '🌙', '🦋', '🍀', '⭐'], pickKey: 'charms', pickLabel: 'Put this picture in the small windows', lines: ['Pick a picture for the little windows!', 'Blow the hot glass! Tap 3 times!'], intro: 'Pick a picture for the little windows. Then blow some hot glass!',
      host: '🐲', hostLabel: 'Blaze the glass dragon', emoji: '🪟', done: 'The whole hall glows!', last: 'Last window. Make it shine!', askSize: 4.4, cheerAt: [50, 34],
      read: function (o, name) { var r = this.read0(o, name); ['words', 'slip', 'at', 'ans'].forEach(function (k) { r[k] = r[k] || []; }); return r; },
      read0: function (o, name) {
        var bad = function (m) { fail('stainedglass', name + ' ' + m); }, shape = o.shape || 'rect';
        if (o.lead) { if ([2, 3, 4].indexOf(o.lead) < 0 || !WIN[shape]) bad('needs `lead` 2, 3 or 4 and `shape` rect or round'); var need = shape === 'round' ? o.lead : o.lead - 1; return { kind: 'lead', n: o.lead, shape: shape, need: need, at: o.at || [], strips: Math.max(need + 1, (o.at || []).length) }; }
        if (o.paint) { var k = KOF[o.paint[0]]; if (!k || !WIN[shape] || o.paint.some(function (w) { return KOF[w] !== k; }) || o.paint.length > 3) bad('needs `paint`: up to 3 times half, third or fourth'); return { kind: 'paint', n: k, words: o.paint, shape: shape }; }
        if (o.swing) { if (!SWING[o.swing]) bad('needs `swing`: ' + Object.keys(SWING).join(', ')); return { kind: 'swing', q: SWING[o.swing], left: o.left !== false }; }
        if (o.mosaic) { var rows = o.mosaic.split('/'), slip = String(o.slip || '').split('/'), flat = rows.join(''), cells = cellsOf(rows, shape === 'tri' ? 'tri' : 'grid'), let0 = flat.toLowerCase().split('').filter(function (c, i, a) { return a.indexOf(c) === i; }).sort(); if (cells.length !== flat.length || slip.join('').length !== flat.length || flat.length % let0.length) bad('needs `mosaic` and `slip` with one letter for each little pane'); var num = function (s) { return s.toLowerCase().split('').map(function (c) { return let0.indexOf(c); }); };
          return { kind: 'mosaic', cells: cells, n: let0.length, each: flat.length / let0.length, fixed: flat.split('').map(function (c) { return c !== c.toLowerCase(); }), ans: num(flat), slip: num(slip.join('')) }; }
        if (o.name) { var N = NAMES[o.name]; if (!N) bad('needs `name`: ' + Object.keys(NAMES).join(', ')); return { kind: 'name', n: N.n, w: N, tiles: o.tiles || [1, N.n, N.n - 1], slip: o.slip || [N.n, 1] }; }
        return bad('needs one of lead, paint, swing, mosaic, name');
      },
      data: function (G) { var r = G.r, i, a = []; if (r.kind === 'lead') { for (i = 0; i < r.strips; i++) a.push(r.at[i] == null ? null : r.at[i]); return { s: a }; } if (r.kind === 'paint') return { n: 1, c: [-1] }; if (r.kind === 'swing') return { g: '', t: 0 }; if (r.kind === 'mosaic') return { g: r.ans.map(function (v, k) { return r.fixed[k] ? v : -1; }) }; return { on: r.w.slots.map(function (x, k) { return k === 0 ? 1 : 0; }), top: 0, bot: 0 }; },
      say: function (G) { return { lead: G.r.at.length ? 'Slide the lead strips!' : 'Carry lead strips onto the window!', paint: 'Set the panes. Then tap a pane to paint it!', swing: 'Drag one glass up to the hole!', mosaic: 'Pick a color. Then paint the little panes!', name: 'Tap the window to stamp copies. Then build the name!' }[G.r.kind]; },
      ask: function (G) {
        var r = G.r; if (r.kind === 'lead') return r.at.length ? 'Are these ' + MANY[r.n] + '? Give ' + r.n + ' mice the same light!' : r.n + ' mice want the same light. Make ' + r.n + ' equal panes!';
        if (r.kind === 'paint') { var t = function (w) { return w === 'half' ? 'half' : 'a ' + w; }; return r.words.length === 1 ? 'The queen wants ' + t(r.words[0]) + ' of her window red!' : 'The queen wants ' + r.words.map(function (w, i) { return t(w) + ' ' + CNAME[i]; }).join(', ') + '!'; }
        if (r.kind === 'swing') return 'Brrr! One ' + WORD[r.q.n] + ' fell out. Which glass is just as much?';
        if (r.kind === 'mosaic') return r.n + ' mice want equal parts of the light. Any shape is fine!'; return 'The red pane needs a name. What part of the window is it?';
      },
      action: function (G) { return { lead: 'Let the sun in!', paint: 'Let the sun in!', swing: 'Close the hole!', mosaic: 'Let the sun in!', name: 'Hang the name!' }[G.r.kind]; },
      win: function (G) { var r = G.r; return { lead: 'Yes! ' + r.n + ' equal panes are ' + MANY[r.n] + '.', paint: r.n === 2 ? 'Yes! 1 of 2 equal shares is a half.' : 'Yes! 1 of ' + r.n + ' equal shares is a ' + WORD[r.n] + '.', swing: 'Same amount, new shape! Equal shares can look different.', mosaic: 'Yes! Each part is {1/' + r.n + '}, whatever its shape.', name: 'Yes! ' + r.n + ' equal parts, so one part is {1/' + r.n + '}.' }[r.kind]; },
      why: function (G) { var r = G.r; return { lead: 'There are ' + r.n + ' panes, but they are not equal. Look at the light!', paint: r.n === 2 ? 'A half is ONE of 2 equal panes.' : 'A ' + WORD[r.n] + ' is ONE of ' + r.n + ' equal panes, not ' + r.n + ' of them.', swing: 'It has the same shape, but it is less glass. Try the other one!', mosaic: 'Count the little panes of each color. Every color needs ' + r.each + '.', name: r.slip[0] === 1 ? 'The panes are not all equal. Stamp copies of the red one and count!' : 'The top counts red panes. The bottom counts all equal panes.' }[r.kind]; },
      // the opening example: what to do, and what the parts are
      how: function (G) {
        var r = G.r, w = WORD[r.kind === 'swing' ? r.q.n : r.n]; if (r.kind === 'lead') return r.shape === 'round' ? ['A lead strip turns like the hand of a clock.', 'Turn them until every mouse gets the same light.'] : ['Each mouse gets the light of one pane.', 'A lead strip cuts the glass. Carry it up!'];
        if (r.kind === 'paint') return ['Plus cuts the window into more equal panes. We need ' + r.n + '.', { at: r.n - 1, say: 'Now paint 1 of the ' + r.n + '. That is a ' + w + '!' }];
        if (r.kind === 'swing') return ['This glass is a ' + w + ' too. It just looks different!', { at: 1, say: 'Hang it up. Then swing its loose corner into the hole.' }];
        if (r.kind === 'mosaic') return ['Each color is one part. Dip into a pot, then paint.', 'Every part needs ' + r.each + ' little panes that touch.'];
        return ['Stamp copies of the red pane until the window is full.', { at: r.n - 1, say: 'Top: 1 red pane. Bottom: all the equal parts.' }];
      },
      lesson: function (G) {
        var r = G.r, w = WORD[r.kind === 'swing' ? r.q.n : r.n], m = MANY[r.n];
        if (r.kind === 'lead') return r.shape === 'round' ? [m.charAt(0).toUpperCase() + m.slice(1) + ' are ' + r.n + ' panes of the same size.', 'A clock has 12 hours. 12 shared by ' + r.n + ' is ' + 12 / r.n + '.', 'So the strips are ' + 12 / r.n + ' hours apart. All equal!'] : [m.charAt(0).toUpperCase() + m.slice(1) + ' are ' + r.n + ' panes of the same size.', r.n - 1 + (r.n === 2 ? ' strip makes ' : ' strips make ') + r.n + ' panes.', r.n === 2 ? 'Put it in the middle. Both sides are equal!' : r.n === 4 ? 'One in the middle. Then halve each side.' : 'Leave the same room on each side of a strip.'];
        if (r.kind === 'paint') return ['A ' + w + ' is a share from ' + r.n + ' equal shares.', 'So first set ' + r.n + ' equal panes.', { at: r.n - 1, say: r.words.length > 1 ? 'One ' + w + ' for each color. One pane each!' : 'A ' + w + ' is just 1 of them. Paint 1 pane.' }];
        if (r.kind === 'swing') return ['Both little windows are the same size.', 'This glass is 1 of ' + r.q.n + ' equal shares: a ' + w + '.', { at: 1, say: 'It looks different. Swing the corner and see: it fits!' }];
        if (r.kind === 'mosaic') return ['Count all the little panes: ' + r.cells.length + '.', r.cells.length + ' shared by ' + r.n + ' colors is ' + r.each + ' for each.', 'So each color gets ' + r.each + ' panes. The shape may bend!'];
        return ['How many red panes fill the window? Stamp copies.', { at: r.n - 1, say: r.n + ' copies fill it. So the window is ' + r.n + ' equal parts.' }, { at: r.n, say: '1 red pane on top, ' + r.n + ' equal parts at the bottom.' }];
      },
      steps: function (G, slip) {
        var r = G.r, out = []; if (r.kind === 'lead') {
          var to = slip ? (r.shape === 'round' ? { 2: [0, 4], 3: [0, 3, 6], 4: [0, 3, 6, 8] } : { 2: [4], 3: [3, 6], 4: [3, 6, 8] })[r.n] : equalAt(r.shape, r.n), k;
          if (r.at.length && slip && to.join() === r.at.join()) to = r.shape === 'round' ? [0, 2, 6, 9].slice(0, r.n) : to.map(function (v) { return v + 1; });
          for (k = 0; k < to.length; k++) if (r.at[k] !== to[k]) out.push({ drag: 's' + k, toXY: r.shape === 'round' ? [50 + 25 * Math.sin(to[k] / 12 * TAU), 56 - 25 * Math.cos(to[k] / 12 * TAU)] : [18 + to[k] / 12 * 64, 74] }); return out;
        }
        if (r.kind === 'paint') { out.push({ tap: 'more', times: r.n - 1 }); if (slip) { for (k = 0; k < r.n; k++) out.push({ tap: 'p' + k }); return out; } r.words.forEach(function (w, i) { if (r.words.length > 1) out.push({ tap: 'pot' + i }); out.push({ tap: 'p' + i }); }); return out; }
        if (r.kind === 'swing') return slip ? [{ drag: 'fake', to: 'win' }] : [{ drag: 'real', to: 'win' }, { tap: 'turn', times: r.q.t / 90 }];
        if (r.kind === 'mosaic') { var m = slip ? r.slip : r.ans, c; for (c = 0; c < r.n; c++) { var mine = m.map(function (v, i) { return v === c && !r.fixed[i] ? i : -1; }).filter(function (i) { return i >= 0; }); if (mine.length) out.push({ tap: 'pot' + c }); mine.forEach(function (i) { out.push({ tap: 'c' + i }); }); } return out; }
        for (k = 1; k < r.n && !slip; k++) out.push({ tap: 'c' + k }); var pair = slip ? r.slip : [1, r.n]; out.push({ drag: 'n' + r.tiles.indexOf(pair[0]), to: 'top' }); out.push({ drag: 'n' + r.tiles.indexOf(pair[1]), to: 'bot' }); return out;
      },
      check: function (r, d) {
        if (r.kind === 'lead') { var l = panesOf(r.shape, d.s); return l.length === r.n && fair(l); }
        if (r.kind === 'paint') return d.n === r.n && d.c.filter(function (v) { return v >= 0; }).length === r.words.length && r.words.every(function (w, i) { return d.c.filter(function (v) { return v === i; }).length === 1; });
        if (r.kind === 'swing') return d.g === 'real' && d.t === r.q.t;
        if (r.kind === 'mosaic') { var c, ok = true; for (c = 0; c < r.n; c++) ok = ok && d.g.filter(function (v) { return v === c; }).length === r.each && whole(r, d.g, c); return ok; }
        return d.top === 1 && d.bot === r.n;
      },
      trap: function (r, d) {
        if (r.kind === 'lead') { var l = panesOf(r.shape, d.s); return l.length === r.n && !fair(l); } if (r.kind === 'paint') return d.c.filter(function (v) { return v >= 0; }).length === r.n && r.n > r.words.length || d.c.filter(function (v) { return v === 0; }).length === r.n; if (r.kind === 'swing') return d.g === 'fake';
        if (r.kind === 'mosaic') return d.g.every(function (v) { return v >= 0; }) && !d.g.every(function (v) { return d.g.filter(function (w) { return w === v; }).length === r.each; }); return d.top === r.slip[0] && d.bot === r.slip[1];
      },
      ready: function (r, d) { return r.kind === 'paint' ? d.c.some(function (v) { return v >= 0; }) : r.kind === 'swing' ? !!d.g : r.kind === 'mosaic' ? d.g.every(function (v) { return v >= 0; }) : r.kind === 'name' ? d.top > 0 && d.bot > 0 : !!d.moved; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, id = 'sg' + (serial += 1), V = K.view(X, 0, 24, 100, 78, 3, true), shown = false, fresh = -1, color = r.kind === 'mosaic' ? firstFree() : 0, cx = r.kind === 'name' ? 38.5 : 50, cy = r.kind === 'swing' ? 47 : 56, nid = 0, strips = [], num = [], glass = {}, SQ = 30, blow = 1;
        function firstFree() { var c; for (c = 0; c < r.n; c++) if (!r.fixed.some(function (v, i) { return v && r.ans[i] === c; })) return c; return 0; }
        var live = function () { return X.started() && !X.won() && !X.busy; }, touched = function () { shown = false; d.moved = true; };
        X.play({ html: '', w: 46, h: 46, x: 50, y: 58, label: 'A ball of hot glass', hand: [58, 74], onTap: function (n, sp) { blow = n + 1; sp.set({ html: ball(n), w: 46, h: 46 }); fx.boom(st, 'ember', 50, 62, { n: 10 + n * 8 }); fx.boom(st, 'smoke', 50, 34, { n: 5 }); if (n === 3) { fx.flash(st, '#ffd9a0'); fx.boom(st, 'star', 50, 56, { n: 22, colors: GLASS }); } } });
        function ball(n) { var c = ['#ff8a1f', '#ffb02e', '#ff5c8a', '#7fe3ff'][n]; return '<svg viewBox="0 0 46 46" style="width:100%;height:100%;overflow:visible;pointer-events:none">' + P.glow(23, 25, 14 + n * 3.4, c, 0.8) + D.rect(21.8, 30, 2.4, 20, '#8a8fb0', 1) + D.circ(23, 24, 7 + n * 3, c, 'opacity=".9"') + D.circ(23, 24, 5 + n * 2.6, P.light(c, 0.35), 'opacity=".7"') + D.oval(23 - 2.4 - n, 20 - n * 1.2, 1.6 + n * 0.5, 2.6 + n * 0.7, '#fff', 'opacity=".75" transform="rotate(28 ' + (20 - n) + ' 20)"') + '</svg>'; }
        if (st.sprites.play) st.sprites.play.set({ html: ball(0), w: 46, h: 46 });

        /* ---- lead strips: each strip is a gold knob the child can carry */
        var where = function (v, i) { return v == null ? [50 + (i - (r.strips - 1) / 2) * 15, 109] : r.shape === 'round' ? [cx + 26.4 * Math.sin(v / 12 * TAU), cy - 26.4 * Math.cos(v / 12 * TAU)] : [cx - 32 + v / 12 * 64, cy + 23.4]; };
        if (r.kind === 'lead') {
          st.zone({ id: 'win', x: 3, y: 25, w: 94, h: 74, look: 'ghost', showLabel: false, label: 'The window', layout: 'free', accepts: 'strip', z: 2, onDrop: function (sp) { sp.zoneRef._remove(sp); sp.drop(); } }).el.style.opacity = 0;
          d.s.forEach(function (v0, i) {
            var p = where(v0, i), sp = X.g(st.sprite({ id: 's' + i, html: '', w: 12.5, h: 12.5, x: p[0], y: p[1], z: 10, drag: true, kind: 'strip', label: 'Lead strip ' + (i + 1) }));
            var snap = function () { if (sp.y > 100) return null; if (r.shape === 'round') return ((Math.round(Math.atan2(sp.x - cx, cy - sp.y) / TAU * 12) % 12) + 12) % 12; return Math.max(1, Math.min(11, Math.round((sp.x - cx + 32) / 64 * 12))); };
            var go = function (end) { if (!live()) return; var v = snap(); if (v !== d.s[i]) { d.s = d.s.map(function (q, k) { return k === i ? v : q; }); touched(); fresh = i; sound(v == null ? 'tick' : 'pop'); X.draw(); } if (end) { d.moved = true; X.wave += 1; X.say(X.askFor()); sound('chop'); var q = where(d.s[i], i); fx.boom(st, 'ember', q[0], q[1], { n: 10 }); X.draw(); } };
            sp.el.addEventListener('pointermove', function () { if (sp.el.classList.contains('sk-held')) go(); }); sp.drop = function () { go(true); }; strips.push(sp);
            sp.el.addEventListener('pointerup', function () { X.sk.after(30, function () { if (live() && sp.y > 100 && d.s[i] != null) { go(); X.draw(); } }); });
          });
        }
        /* ---- paint pots, used by two kinds */
        var pot = function (i, x, w) { return X.g(st.sprite({ id: 'pot' + i, html: '', w: w, h: 14, x: x, y: 109, z: 12, label: 'Paint ' + CNAME[i], tap: X.act(function (sp) { color = i; sound('tick'); sp.pop(); }) })); }, pots = [];
        var potArt = function (i, on) { var g = P.grad([P.light(GLASS[i], 0.45), GLASS[i], P.dark(GLASS[i], 0.2)]); return '<svg viewBox="0 0 14 14" style="width:100%;height:100%;overflow:visible">' + g.def + (on ? D.circ(7, 7.4, 7.6, '#fff', 'opacity=".9"') : '') + D.path('M2 5h10l-1 7.600q-4 1.400 -8 0z', '#e9e4f5', 'stroke="#4a3f78" stroke-width=".5"') + D.oval(7, 5, 5, 1.8, g.url, 'stroke="#4a3f78" stroke-width=".5"') + D.path('M9.400 5.300q.4 3 -.4 4.600 -1.200 .8 -1.400 -.6 0 -2 -.4 -3.800z', GLASS[i]) + '</svg>'; };
        if (r.kind === 'paint') {
          var set = function (dv) { return function () { var n = d.n + dv; if (n < 1 || n > 4) { sound('no'); return; } d.n = n; d.c = [-1, -1, -1, -1].slice(0, n); d.moved = false; shown = false; fresh = 9; sound(dv > 0 ? 'pop' : 'tick'); fx.shake(st, 0.4); }; };
          var many = r.words.length > 1, x0 = many ? 12 : 24; X.key('fewer', '−', x0, 14, false, 'Fewer panes', set(-1), 6.4, 109); X.key('more', '+', x0 + 38, 14, true, 'More panes', set(1), 6.4, 109);
          if (many) r.words.forEach(function (w, i) { pots.push(pot(i, 92 - (r.words.length - 1 - i) * 14, 13)); }); else pots.push(X.g(st.sprite({ html: potArt(0, false), w: 14, h: 14, x: 82, y: 109, z: 12, label: 'Red paint' })));
          [0, 1, 2, 3].forEach(function (k) { var hs = K.hot(X, 'p' + k, 50, 56, 12, 12, 'Pane ' + (k + 1), function () { if (k >= d.n) return; var c = d.c.slice(); c[k] = c[k] === color ? -1 : color; d.c = c; touched(); fresh = k; sound(c[k] < 0 ? 'tick' : 'pop'); var m = mid(equal(r.shape, d.n)[k]); if (c[k] >= 0) fx.boom(st, 'splash', cx + m[0], cy + m[1], { n: 12, colors: [GLASS[color], '#fff'], size: 0.7 }); }); hs.el.style.transition = 'none'; glass[k] = hs; });
          var where2 = function (x, y) { var l = equal(r.shape, d.n), hit = null; l.forEach(function (p, k) { if (inside(p, x - cx, y - cy)) hit = 'p' + k; }); return hit; };
          K.touch(st, { x: 16, y: 34, w: 68, h: 45, z: 11, on: live, tap: where2 });
        }
        var inside = function (p, x, y) { var i, k = p.length - 1, o = false; for (i = 0; i < p.length; k = i++) if ((p[i][1] > y) !== (p[k][1] > y) && x < (p[k][0] - p[i][0]) * (y - p[i][1]) / (p[k][1] - p[i][1]) + p[i][0]) o = !o; return o; };
        /* ---- two glasses, one hole */
        var sq = function (p) { return p.map(function (q) { return [(q[0] - 0.5) * SQ, (q[1] - 0.5) * SQ]; }); }, HOME = r.kind === 'swing' ? (r.left ? { real: [26, 84], fake: [74, 84] } : { real: [74, 84], fake: [26, 84] }) : null;
        if (r.kind === 'swing') {
          st.zone({ id: 'win', x: 30, y: 28, w: 40, h: 38, look: 'ghost', showLabel: false, label: 'The window with a hole', layout: 'free', accepts: 'glass', z: 2, onDrop: function (sp) { sp.zoneRef._remove(sp); sp.moveTo(sp.homeX, sp.homeY, { jump: true }); if (!live()) return; d.g = sp.id; d.t = 0; touched(); fresh = 1; X.wave += 1; sound('ding'); X.say(sp.id === 'real' ? 'A corner sticks out! Swing it round.' : X.askFor()); fx.boom(st, 'spark', 50, 47, { n: 14 }); X.draw(); } }).el.style.opacity = 0;
          ['real', 'fake'].forEach(function (k) { glass[k] = X.g(st.sprite({ id: k, html: '', w: SQ, h: SQ, x: HOME[k][0], y: HOME[k][1], z: 10, drag: true, kind: 'glass', label: k === HOME.real ? 'A glass' : 'A glass from another window' })); });
          var RC = X.index % 2, swingKey = X.key('turn', '↩ Swing', 50, 40, false, 'Swing the loose corner', function () { if (d.g !== 'real') { sound('no'); X.say('Hang a glass in the hole first!'); return; } d.t = (Math.floor(d.t / 90) * 90 + 90) % 360; touched(); X.say(d.t === r.q.t ? 'It fits!' : 'Keep swinging!'); sound(d.t === r.q.t ? 'ding' : 'tick'); }, 5, 110);
          K.touch(st, { x: 32, y: 29, w: 36, h: 36, z: 15, on: function () { return live() && d.g === 'real'; }, dir: 'turn', at: function () { var c = mid(sq(r.q.b)), h = sq([r.q.h])[0], a = d.t / 360 * TAU, x = c[0] - h[0], y = c[1] - h[1]; return [cx + h[0] + x * Math.cos(a) - y * Math.sin(a), cy + h[1] + x * Math.sin(a) + y * Math.cos(a)]; }, value: function () { return d.t; },
            want: function (x, y) { var c = mid(sq(r.q.b)), h = sq([r.q.h])[0], a0 = Math.atan2(c[1] - h[1], c[0] - h[0]), a = Math.atan2(y - cy - h[1], x - cx - h[0]); if (Math.abs(x - cx - h[0]) + Math.abs(y - cy - h[1]) < 3) return null; return ((Math.round((a - a0) / TAU * 24) * 15) % 360 + 360) % 360; }, set: function (v) { d.t = v; touched(); sound(v === r.q.t ? 'ding' : 'tick'); X.say(v === r.q.t ? 'It fits!' : 'Keep swinging!'); X.draw(); st.changed(); } });
        }
        /* ---- little panes */
        if (r.kind === 'mosaic') {
          var pw = Math.min(14.5, 90 / r.n); for (var c0 = 0; c0 < r.n; c0++) pots.push(pot(c0, 50 + (c0 - (r.n - 1) / 2) * pw, Math.min(13.4, pw - 0.6)));
          var paint = function (k) { if (r.fixed[k]) { sound('no'); fx.note(st, cx + mid(r.cells[k])[0], cy + mid(r.cells[k])[1], '🔒', '#fff'); return; } var g = d.g.slice(); g[k] = g[k] === color ? -1 : color; d.g = g; touched(); fresh = k; sound(g[k] < 0 ? 'tick' : 'pop'); };
          r.cells.forEach(function (p, k) { var m = mid(p); K.hot(X, 'c' + k, cx + m[0], cy + m[1], 10, 10, 'Little pane ' + (k + 1), function () { paint(k); }); });
          var over = -1, find = function (x, y) { var h = -1; r.cells.forEach(function (p, k) { if (inside(p, x - cx, y - cy)) h = k; }); return h; }, brush = false, erase = false, el = K.touch(st, { x: 16, y: 32, w: 68, h: 48, z: 11, on: live, start: function (p) { brush = true; over = find(p[0], p[1]); if (over >= 0) { erase = d.g[over] === color; X.wave += 1; X.say(X.askFor()); paint(over); X.draw(); st.changed(); } } });
          if (el) { el.addEventListener('pointermove', function (e) { if (!brush || !live()) return; var b = st.el.getBoundingClientRect(), u = b.width / 100, h = find((e.clientX - b.left) / u, (e.clientY - b.top) / u); if (h >= 0 && h !== over) { over = h; if (!r.fixed[h] && (d.g[h] === color) === erase) { paint(h); X.draw(); st.changed(); } } }); ['pointerup', 'pointercancel'].forEach(function (n) { el.addEventListener(n, function () { brush = false; }); }); }
        }
        /* ---- a name for one pane */
        if (r.kind === 'name') {
          r.w.slots.forEach(function (p, k) { var m = mid(p); K.hot(X, 'c' + k, cx + m[0], cy + m[1], 10, 10, 'Spot ' + (k + 1), function () { stamp(k); }); });
          var stamp = function (k) { if (k === 0) { sound('ding'); return; } d.on = d.on.map(function (v, i) { return i === k ? (v ? 0 : 1) : v; }); d.moved = true; shown = false; fresh = k; sound(d.on[k] ? 'pop' : 'tick'); if (d.on[k]) { var m = mid(r.w.slots[k]); fx.note(st, cx + m[0], cy + m[1] - 2, d.on.reduce(function (a, b) { return a + b; }, 0), '#fff3b0'); } };
          K.touch(st, { x: cx - 24, y: cy - 24, w: 48, h: 48, z: 11, on: live, tap: function (x, y) { var h = null; r.w.slots.forEach(function (p, k) { if (inside(p, x - cx, y - cy)) h = 'c' + k; }); return h; } });
          [['top', 44], ['bot', 66]].forEach(function (q) { st.zone({ id: q[0], x: 70, y: q[1] - 7.5, w: 15, h: 15, look: 'ghost', showLabel: false, label: q[0] === 'top' ? 'The top number' : 'The bottom number', layout: 'grid', cols: 1, pad: 0, accepts: 'num', capacity: 1, swap: true, z: 5, onDrop: function () { sound('ding'); } }).el.style.opacity = 0.01; });
          r.tiles.forEach(function (v, i) { num.push(X.g(st.sprite({ id: 'n' + i, html: '<svg viewBox="0 0 13 13" style="width:100%;height:100%">' + P.block(0.6, 0.6, 11.8, 11, '#ffc857', 2.4) + K.txt(6.5, 8.9, v, 7, '#5a2f05') + '</svg>', w: 13, h: 13, x: 50 + (i - (r.tiles.length - 1) / 2) * 17, y: 109, z: 10, drag: true, kind: 'num', value: v, label: 'The number ' + v }))); });
          st.on('change', function () { var a = st.zones.top.sprites[0], b = st.zones.bot.sprites[0], t = a ? a.value : 0, u = b ? b.value : 0; if (t !== d.top || u !== d.bot) { d.top = t; d.bot = u; d.moved = true; shown = false; if (!X.won()) X.draw(); } });
        }

        /* ---- drawing glass */
        var pane = function (p, c, o) { o = o || {}; var on = o.lit, g; if (c < 0) return '<path d="' + dOf(p) + '" fill="' + (o.blank || 'rgba(190,205,255,.20)') + '"/>'; var C = GLASS[c]; g = P.grad(on ? [P.light(C, 0.55), P.light(C, 0.12), C] : [P.dark(P.light(C, 0.12), 0.1), P.dark(C, 0.32)]); return g.def + '<path d="' + dOf(p) + '" fill="' + g.url + '" ' + (o.more || '') + '/>'; };
        var lead = function (p, w) { return '<path d="' + dOf(p) + '" fill="none" stroke="#15122b" stroke-width="' + (w || 1.5) + '" stroke-linejoin="round"/><path d="' + dOf(p) + '" fill="none" stroke="#9aa0c8" stroke-width="' + (w || 1.5) * 0.24 + '" stroke-linejoin="round" opacity=".7"/>'; };
        // a stone frame with the sky in it. body: drawn round the middle
        var frame = function (x, y, out, body, lit, thick) { nid += 1; var c = id + 'f' + nid, sky = P.grad(lit ? ['#ffe9a8', '#ffc46b', '#ff9f6b'] : ['#0e1034', '#27306e']), t = thick || 5, i, s = ''; if (!lit) for (i = 0; i < 9; i++) s += D.circ(-28 + (i * 37) % 57, -18 + (i * 23) % 36, 0.3 + (i % 3) * 0.14, '#fff', 'opacity=".8"'); else s = P.glow(0, 0, 30, '#fffbe0', 0.95); return '<g transform="translate(' + x + ' ' + y + ')">' + sky.def + (lit ? P.glow(0, 0, 44, '#ffdf8a', 0.75) : '') + '<path d="' + dOf(out) + '" fill="#8f86b8" stroke="#3a3163" stroke-width="' + (t + 1.4) + '" stroke-linejoin="round"/><path d="' + dOf(out) + '" fill="none" stroke="#b9b0dc" stroke-width="' + t + '" stroke-linejoin="round"/><path d="' + dOf(out) + '" fill="none" stroke="#d9d2f2" stroke-width="' + t * 0.4 + '" stroke-linejoin="round" opacity=".7"/><clipPath id="' + c + '"><path d="' + dOf(out) + '"/></clipPath><g clip-path="url(#' + c + ')"><path d="' + dOf(out) + '" fill="' + sky.url + '"/>' + s + body + '<g fill="#fff" opacity="' + (lit ? 0.2 : 0.09) + '"><path d="M-30 30L6 -30h7L-23 30zM-14 30L22 -30h2.600L-11.400 30z"/></g></g></g>'; };
        // colored light on the floor: the panes again, flat on the stones, with a mouse in each
        var floor = function (list, k, x, y, mice, w) { var s = '<g transform="translate(' + x + ' ' + y + ') skewX(-24) scale(' + (w || 1.12) + ' .36)" style="mix-blend-mode:screen">'; list.forEach(function (p, i) { s += '<path class="k-pop" style="animation-delay:' + i * 120 + 'ms" d="' + dOf(p) + '" fill="' + GLASS[k[i] % 7] + '" opacity=".85"/>'; }); s += '</g>'; if (mice) { var a = list.map(area), m = a.reduce(function (q, v) { return q + v; }, 0) / a.length; list.forEach(function (p, i) { var c = mid(p), yy = c[1] * 0.36; s += D.pic('🐭', x + c[0] * (w || 1.12) - Math.tan(0.419) * yy, y + yy - 2.4, Math.max(4, Math.min(11, 8 * Math.sqrt(a[i] / m))), 'class="k-bob" style="animation-delay:-' + i * 0.4 + 's;animation-duration:' + (X.won() ? 0.7 : 2.4) + 's"'); }); } return s; };
        var beams = function (x, y) { return P.beam(x - 20, y, 14, 100, 34) + P.beam(x, y, 50, 102, 46) + P.beam(x + 20, y, 86, 100, 34); };
        // the small windows of the hall: two more shine after every round
        var hall = function () { var s = '', lit = X.index + (X.won() ? 1 : 0), spots = [[8, 40, 0], [92, 40, 1], [8, 61, 2], [92, 61, 3], [8, 82, 4], [92, 82, 4]], arch = function (x, y, w, h) { return 'M' + (x - w) + ' ' + (y + h) + 'v' + -h * 1.2 + 'q0 ' + -h * 0.6 + ' ' + w + ' ' + -h * 0.9 + 'q' + w + ' ' + h * 0.3 + ' ' + w + ' ' + h * 0.9 + 'v' + h * 1.2 + 'z'; }; spots.forEach(function (q, i) { if (r.kind === 'swing' && i > 3) return; var on = q[2] < lit, g = P.grad(on ? [P.light(GLASS[i], 0.6), GLASS[i]] : ['#0e1034', '#27306e']); s += '<g ' + (on && q[2] === lit - 1 && X.won() && !fx.calm ? 'class="k-pop"' : '') + '>' + (on ? P.glow(q[0], q[1], 12, GLASS[i], 0.6) : '') + g.def + D.path(arch(q[0], q[1], 4.6, 7), '#8f86b8', 'stroke="#3a3163" stroke-width=".7"') + D.path(arch(q[0], q[1] + 0.2, 3.5, 6), g.url, 'stroke="#15122b" stroke-width=".6"') + (on ? D.pic(X.pick(), q[0], q[1] + 0.4, 5.4) : D.line(q[0], q[1] - 7, q[0], q[1] + 6, '#15122b', 0.5) + D.line(q[0] - 3.4, q[1], q[0] + 3.4, q[1], '#15122b', 0.5)) + '</g>'; }); return s; };
        var tag = function (x, y, t, s, c) { return D.text(x, y, t, s || 4.4, c || '#ffffff', 'middle', '#241a4d'); }, sign = function (x, y, w, t, s) { return P.plank(x, y, w, 6.4, t, s || 4); };

        return {
          draw: function () {
            var s = hall(), lit = shown || X.won(), won = X.won(), i, l; nid = 0;
            if (X.step() < 2) { if (X.step() === 0) { s += frame(50, 53, box(-32, -18, 32, 18), D.line(0, -18, 0, 18, '#15122b', 1.4) + D.line(-32, 0, 32, 0, '#15122b', 1.4), false); [26, 38, 50, 62, 74].forEach(function (x, k) { s += D.oval(x, 95.4, 5, 1, 'rgba(0,0,0,.35)') + D.pic('🐭', x, 91 - k % 2, 9, 'class="k-bob" style="animation-delay:-' + k * 0.7 + 's" opacity=".8"'); }); s += P.plank(50, 80, 40, 6.6, 'So dark in here!', 4.2); } V.set(s); return; }
            if (won) s += beams(cx, cy);
            if (r.kind === 'lead') {
              l = panesOf(r.shape, d.s); var none = l.length === 1, out = r.shape === 'round' ? wedge(21, 0, 1) : box(-32, -18, 32, 18), body = '';
              l.forEach(function (p, k) { body += pane(p, none ? -1 : k, { lit: lit }); }); if (!none) l.forEach(function (p) { body += lead(p); }); if (r.shape === 'round') { d.s.forEach(function (v) { if (v != null) body += D.line(0, 0, 21 * Math.sin(v / 12 * TAU), -21 * Math.cos(v / 12 * TAU), '#15122b', 1.8); }); body += D.circ(0, 0, 1.8, '#c9cdf0', 'stroke="#15122b" stroke-width=".6"'); }
              if ((X.teach >= 2 || X.help) && !lit) equalAt(r.shape, r.n).forEach(function (v) { if (d.s.indexOf(v) < 0) body += r.shape === 'round' ? D.line(0, 0, 21 * Math.sin(v / 12 * TAU), -21 * Math.cos(v / 12 * TAU), '#ffe9a8', 0.9, 'stroke-dasharray="2 1.8" class="k-glow"') : D.line(-32 + v / 12 * 64, -18, -32 + v / 12 * 64, 18, '#ffe9a8', 0.9, 'stroke-dasharray="2 1.8" class="k-glow"'); });
              s += frame(cx, cy, out, body, lit); if (lit && !none) s += floor(l, [0, 1, 2, 3, 4, 5, 6], 50, 92, true, r.shape === 'round' ? 1.6 : 1.12);
              if (!lit && X.teach >= 1 && !none) s += sign(50, 90, 26, l.length + ' panes'); if (won) l.forEach(function (p) { var m = mid(p); s += tag(cx + m[0], cy + m[1] + 1.6, WORD[r.n], r.n > 3 ? 3.7 : r.shape === 'round' && r.n > 2 ? 3.8 : 4.6); });
              strips.forEach(function (sp, k) { var p = where(d.s[k], k), v = d.s[k]; sp.set({ html: '<svg viewBox="0 0 12.5 12.5" style="width:100%;height:100%;overflow:visible">' + (v == null ? D.rect(4.8, -1.6, 2.9, 15.6, '#8a90b8', 1, 'stroke="#15122b" stroke-width=".6"') + D.rect(5.5, -0.8, 0.8, 14, '#d5d9f2', 0.4) : '') + D.circ(6.25, 6.25, 5, '#ffc857', 'stroke="#7a4a05" stroke-width=".8"') + D.path(v == null ? 'M6.250 9v-5M4 6l2.250 -2.200 2.250 2.200' : r.shape === 'round' ? 'M3.600 7.400a3 3 0 1 1 5.300 0M8.900 7.400l1.200 -1.400M8.900 7.400l-1.700 -.7' : 'M4.600 4.600l-1.800 1.700 1.800 1.700M7.900 4.600l1.800 1.700 -1.800 1.700', 'none', 'stroke="#7a4a05" stroke-width="1.100"') + '</svg>', w: 12.5, h: 12.5 }); if (lit && d.s[k] != null) sp.hide(); else if (X.started()) sp.show(); if (!sp.el.classList.contains('sk-held')) { sp.setHome(p[0], p[1]); sp.moveTo(p[0], p[1], { jump: true }); } });
              s += D.rect(50 - r.strips * 7.5 - 3, 99.4, r.strips * 15 + 6, 1.6, 'rgba(255,255,255,.18)', 0.8);
            }
            if (r.kind === 'paint') {
              l = equal(r.shape, d.n); [0, 1, 2, 3].forEach(function (k) { if (k < d.n) glass[k].show(); else glass[k].hide(); }); var o2 = r.shape === 'round' ? wedge(21, 0, 1) : box(-32, -18, 32, 18), b2 = ''; l.forEach(function (p, k) { b2 += pane(p, d.c[k], { lit: lit, more: fresh === k ? 'class="k-pop"' : '' }); }); if (d.n > 1) l.forEach(function (p) { b2 += lead(p); });
              s += frame(cx, cy, o2, b2, lit); l.forEach(function (p, k) { var m = mid(p); glass[k].moveTo(cx + m[0], cy + m[1], { jump: true }); if (d.c[k] >= 0 && (won || X.teach >= 1 && !lit)) s += tag(cx + m[0], cy + m[1] + 1.6, won ? WORD[d.n] : '1', won && (r.shape === 'round' || d.n > 3) ? 3.7 : 4.6); });
              if (lit) s += floor(l.filter(function (p, k) { return d.c[k] >= 0; }), d.c.filter(function (v) { return v >= 0; }), 50, 92, won, r.shape === 'round' ? 1.6 : 1.12);
              s += P.plank(r.words.length > 1 ? 31 : 43, 109, 24, 9, d.n + (d.n > 1 ? ' panes' : ' pane'), 4.2); if (X.teach >= 1 || X.help) s += sign(50, 86.5, 44, d.n === 1 ? '1 whole window' : d.n + ' equal: ' + MANY[d.n], 4);
              if (r.words.length > 1) pots.forEach(function (sp, k) { sp.set({ html: potArt(k, color === k), w: 13, h: 14 }); });
            }
            if (r.kind === 'swing') {
              var q = r.q, S0 = box(-15, -15, 15, 15), b3 = '', a = d.t / 360 * TAU, h = sq([q.h])[0], turnP = function (p) { return p.map(function (e) { var x = e[0] - h[0], y = e[1] - h[1]; return [h[0] + x * Math.cos(a) - y * Math.sin(a), h[1] + x * Math.sin(a) + y * Math.cos(a)]; }); }, fits = d.g === 'real' && d.t === q.t, top = '';
              q.rest.forEach(function (p, k) { b3 += pane(sq(p), 2 + k, { lit: lit }) + lead(sq(p)); }); if (!fits) b3 += '<path d="' + dOf(sq(q.hole)) + '" fill="none" stroke="#fff" stroke-width=".7" stroke-dasharray="1.6 1.4" class="k-glow"/>';
              if (d.g === 'fake') b3 += pane(sq(q.fake), 1 - RC, { lit: lit }) + lead(sq(q.fake)); if (d.g === 'real') { b3 += pane(sq(q.a), RC, { lit: lit }) + lead(sq(q.a)); top = '<g transform="translate(' + cx + ' ' + cy + ')">' + pane(turnP(sq(q.b)), RC, { lit: lit, more: fits ? '' : 'opacity=".94"' }) + lead(turnP(sq(q.b))) + D.circ(h[0], h[1], 1.3, '#ffc857', 'stroke="#7a4a05" stroke-width=".5"') + '</g>'; }
              s += frame(cx, cy, S0, b3, lit, 4) + top; if (shown && !won && !fits) s += '<g class="k-shake">' + D.pic('🐦', cx + mid(sq(q.hole))[0] + (d.g === 'fake' ? 5 : 0), cy + 2, 9) + '</g>' + D.path('M4 40q12 -4 20 0t10 0M2 50q10 -3 16 0t12 0', 'none', 'stroke="#fff" stroke-width=".8" opacity=".6"');
              ['real', 'fake'].forEach(function (k) {
                var H = HOME[k], g = '', used = d.g === k, poly = k === 'real' ? [q.a, q.b] : [q.fake], c = k === 'real' ? RC : 1 - RC, ln = ''; if (k === 'real') { if (q.line === 'plus') ln = D.line(0, -15, 0, 15, '#15122b', 1.2) + D.line(-15, 0, 15, 0, '#15122b', 1.2); else if (q.line === 'cross') ln = D.line(-15, -15, 15, 15, '#15122b', 1.2) + D.line(-15, 15, 15, -15, '#15122b', 1.2); else { var e = sq(q.line); ln = D.line(e[0][0], e[0][1], e[1][0], e[1][1], '#15122b', 1.2); } } else if (q.fl) for (i = 1; i < (q.fl === 9 ? 3 : q.fl); i++) { ln += D.line(-15 + i * 30 / (q.fl === 9 ? 3 : q.fl), -15, -15 + i * 30 / (q.fl === 9 ? 3 : q.fl), 15, '#15122b', 0.9); if (q.fl === 9) ln += D.line(-15, -15 + i * 10, 15, -15 + i * 10, '#15122b', 0.9); } else ln = lead(sq(q.fake), 1);
                s += frame(H[0], H[1], S0, ln, false, 2.6);
                if (!used) { poly.forEach(function (p) { g += pane(sq(p), c, { lit: true }); }); g += lead(k === 'real' ? sq(outer(q)) : sq(q.fake), 1.3); if (X.teach >= 1 && k === 'real') { var m2 = mid(sq(q.a)); g += tag(m2[0] + 1, m2[1] + 1.4, WORD[q.n], 3.6); } } glass[k].set({ html: used ? '<i></i>' : '<svg viewBox="-15 -15 30 30" style="width:100%;height:100%;overflow:visible">' + g + '</svg>', w: SQ, h: SQ });
              });
              swingKey.set({ html: K.tile('↩ Swing', d.g === 'real' && !fits, 5), w: 40, h: 12 });
              if (won) s += tag(cx + mid(sq(q.hole))[0], cy + mid(sq(q.hole))[1] + 1.4, WORD[q.n], 4.2);
            }
            if (r.kind === 'mosaic') {
              var xs = [], ys = [], b4 = '', count = [], k2; r.cells.forEach(function (p) { p.forEach(function (e) { xs.push(e[0]); ys.push(e[1]); }); }); var mx = Math.max.apply(null, xs), my = Math.max.apply(null, ys), o4 = box(-mx, -my, mx, my);
              r.cells.forEach(function (p, k) { b4 += pane(p, d.g[k], { lit: lit, more: fresh === k ? 'class="k-pop"' : '' }); }); r.cells.forEach(function (p) { b4 += '<path d="' + dOf(p) + '" fill="none" stroke="rgba(255,255,255,' + (lit ? 0.35 : 0.5) + ')" stroke-width=".4" stroke-dasharray="1.2 1"/>'; });
              r.cells.forEach(function (p, k) { r.cells.forEach(function (e, j) { if (j > k && d.g[k] !== d.g[j] && (d.g[k] >= 0 || d.g[j] >= 0)) { var com = p.filter(function (z) { return e.some(function (y) { return Math.abs(z[0] - y[0]) + Math.abs(z[1] - y[1]) < 0.01; }); }); if (com.length >= 2) b4 += D.line(com[0][0], com[0][1], com[1][0], com[1][1], '#15122b', 1.7) + D.line(com[0][0], com[0][1], com[1][0], com[1][1], '#9aa0c8', 0.4); } }); });
              s += frame(cx, cy, o4, b4, lit); for (k2 = 0; k2 < r.n; k2++) count.push(d.g.filter(function (v) { return v === k2; }).length);
              if (won) for (k2 = 0; k2 < r.n; k2++) { var ix = d.g.indexOf(k2), big = r.cells[ix], m4 = mid(big); s += D.rect(cx + m4[0] - 3, cy + m4[1] - 5, 6, 10, '#fffaf0', 1.4) + D.frac(cx + m4[0], cy + m4[1] - 0.4, 1, r.n, 4, '#3a2a6b'); }
              pots.forEach(function (sp, k) { sp.set({ html: potArt(k, color === k), w: Math.min(13.4, 90 / r.n - 0.6), h: 14 }); }); var gap0 = Math.min(14.5, 90 / r.n);
              for (k2 = 0; k2 < r.n; k2++) { var px = 50 + (k2 - (r.n - 1) / 2) * gap0, up = lit ? count[k2] * (r.each > 3 ? 1.9 : 2.6) : 0; s += (lit ? D.rect(px - 4.4, 96.4 - up, 8.8, up + 5.4, GLASS[k2], 1.4, 'opacity=".95" class="k-pop"') + D.pic('🐭', px, 93.4 - up, 7, 'class="k-bob" style="animation-delay:-' + k2 * 0.3 + 's;animation-duration:' + (won ? 0.7 : 2.4) + 's"') : '') + D.rect(px - 4.4, 96.4, 8.8, 5.4, '#241a4d', 1.4, 'stroke="' + GLASS[k2] + '" stroke-width=".7"') + (X.teach >= 1 || X.help || lit ? K.txt(px, 100.4, count[k2], 4, '#ffffff') : D.circ(px, 99, 1, GLASS[k2])); }
            }
            if (r.kind === 'name') {
              var W = r.w, made = d.on.reduce(function (e, v) { return e + v; }, 0), b5 = '', hidden = function (k) { return W.big.some(function (g) { return g.indexOf(k) >= 0; }); };
              W.slots.forEach(function (p, k) { b5 += k === 0 ? pane(p, 0, { lit: lit || !won }) : d.on[k] ? pane(p, 0, { lit: lit, more: 'opacity=".5"' + (fresh === k ? ' class="k-pop"' : '') }) : pane(p, -1, {}); });
              W.slots.forEach(function (p, k) { if (!hidden(k)) b5 += lead(p, 1.3); }); W.big.forEach(function (g) { g.forEach(function (k) { var p = W.slots[k]; p.forEach(function (e, j) { var z = p[(j + 1) % p.length], in2 = g.some(function (o) { return o !== k && W.slots[o].some(function (y) { return Math.abs(e[0] - y[0]) + Math.abs(e[1] - y[1]) < 0.01; }) && W.slots[o].some(function (y) { return Math.abs(z[0] - y[0]) + Math.abs(z[1] - y[1]) < 0.01; }); }); if (!in2) b5 += D.line(e[0], e[1], z[0], z[1], '#15122b', 1.5); else if (d.on[k] || won) b5 += D.line(e[0], e[1], z[0], z[1], '#fff', 0.7, 'stroke-dasharray="1.6 1.2"'); }); }); });
              var o5 = r.w === NAMES.hex ? W.slots.map(function (p) { return p[1]; }) : r.w === NAMES.pie8 ? wedge(22, 0, 1) : r.w === NAMES.bars8 ? box(-22, -18, 22, 18) : r.w === NAMES.uneven6 ? box(-22.5, -17, 22.5, 17) : box(-21, -21, 21, 21);
              s += frame(cx, cy, o5, b5, lit); W.slots.forEach(function (p, k) { if (d.on[k] && (made > 1 || won)) { var m = mid(p), no = 0; for (i = 0; i <= k; i++) no += d.on[i]; s += tag(cx + m[0], cy + m[1] + 1.5, no, 4); } });
              if (won) s += floor(W.slots, W.slots.map(function (p, k) { return k; }), 40, 98.5, false, 1); s += sign(cx, 88, 44, 'Copies: ' + made + (made === r.n ? '. Full!' : ''), 4);
              // the name plate
              s += D.rect(68.2, 33.4, 18.8, 43.6, '#7a4a05', 3) + D.rect(68.2, 32.6, 18.800, 43.2, '#e9a92f', 3) + D.rect(69.6, 34, 16, 40.4, '#ffd98a', 2.2) + D.line(71.2, 55, 84, 55, '#5a2f05', 1.5) + [44, 66].map(function (y, k) { return (k ? d.bot : d.top) ? '' : D.rect(71.2, y - 6.4, 12.8, 12.8, 'rgba(255,255,255,.55)', 2.4, 'stroke="#7a4a05" stroke-width=".6" stroke-dasharray="1.6 1.2"'); }).join('') + P.plank(77.6, 82, 17, 5.6, 'name', 3.8);
              if (shown && !won) { var v2 = d.top / d.bot, tx = v2 >= 1 ? v2 + (v2 === 1 ? ' whole window' : ' whole windows') : d.top + ' of ' + d.bot; s += sign(50, 97, 62, 'This says ' + tx + '!', 3.8); }
            }
            V.set(s); fresh = -1;
          },
          point: function () {
            if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || shown) return null; var i, m;
            if (r.kind === 'lead') { var want = equalAt(r.shape, r.n), bad = -1; for (i = 0; i < r.strips; i++) if (d.s[i] == null ? want.some(function (v) { return d.s.indexOf(v) < 0; }) : want.indexOf(d.s[i]) < 0) { bad = i; break; } if (bad < 0) return null; m = where(d.s[bad], bad); return [m[0] + 2, m[1] + 8]; }
            if (r.kind === 'paint') return d.n < r.n ? [(r.words.length > 1 ? 52 : 64), 117] : d.n > r.n ? [26, 117] : d.c.filter(function (v) { return v >= 0; }).length ? null : [cx + mid(equal(r.shape, d.n)[0])[0] + 2, cy + mid(equal(r.shape, d.n)[0])[1] + 6];
            if (r.kind === 'swing') return d.g !== 'real' ? [HOME.real[0], HOME.real[1] + 10] : d.t === r.q.t ? null : [54, 118];
            if (r.kind === 'mosaic') { i = d.g.findIndex(function (v, k) { return v !== r.ans[k]; }); if (i < 0) return null; if (color !== r.ans[i]) return [50 + (r.ans[i] - (r.n - 1) / 2) * Math.min(14.5, 90 / r.n) + 2, 117]; m = mid(r.cells[i]); return [cx + m[0] + 2, cy + m[1] + 6]; }
            i = d.on.indexOf(0); if (i >= 0) { m = mid(r.w.slots[i]); return [cx + m[0] + 2, cy + m[1] + 6]; } if (d.top !== 1) return [num[r.tiles.indexOf(1)].homeX + 2, 117]; return d.bot === r.n ? null : [num[r.tiles.indexOf(r.n)].homeX + 2, 117];
          },
          miss: function () {
            shown = true; fresh = -1; var line = 'Hmm! Look at the light.', l; fx.boom(st, 'smoke', 50, 60, { n: 6 });
            if (r.kind === 'lead') { l = panesOf(r.shape, d.s); line = l.length < r.n ? 'Only ' + l.length + (l.length === 1 ? ' pane' : ' panes') + '! It needs ' + r.n + '.' : l.length > r.n ? 'That is ' + l.length + ' panes! Take a strip off.' : 'One mouse got a tiny light. Not fair!'; }
            if (r.kind === 'paint') { var c = d.c.filter(function (v) { return v >= 0; }).length; line = d.n !== r.n ? 'The window has ' + d.n + (d.n === 1 ? ' pane.' : ' equal panes.') + ' That is not ' + MANY[r.n] + '.' : c === d.n && r.words.length < r.n ? 'Whoa! That is the whole window.' : 'You painted ' + c + (c === 1 ? ' pane' : ' panes') + '. Look at the order again!'; }
            if (r.kind === 'swing') { line = d.g === 'fake' ? 'Brrr! A bird flew in. There is still a hole!' : 'The corner still sticks out. Swing it!'; sound('toot'); }
            if (r.kind === 'mosaic') { var n = [], k, split = -1; for (k = 0; k < r.n; k++) { n.push(d.g.filter(function (v) { return v === k; }).length); if (split < 0 && !whole(r, d.g, k)) split = k; } var hi = n.indexOf(Math.max.apply(null, n)); line = n.every(function (v) { return v === r.each; }) ? 'The ' + CNAME[split] + ' part is in two places. Keep it together!' : 'The ' + CNAME[hi] + ' part is too big: ' + n[hi] + ' little panes.'; }
            if (r.kind === 'name') line = d.top / d.bot >= 1 ? 'Ha! The red pane is not that big.' : d.top !== 1 ? 'Only 1 pane is red. Look at the top number.' : 'Do ' + d.bot + ' red panes fill the window? Stamp them!';
            X.say(line); X.later(4800, function () { shown = false; X.say(X.askFor()); });
          },
          win: function () {
            shown = true; fx.flash(st, '#ffe9a8'); sound('ding'); fx.punch(st, cx, cy, 1.05); [0, 1, 2].forEach(function (k) { X.sk.after(200 + k * 260, function () { sound('ding'); fx.boom(st, 'spark', cx - 20 + k * 20, cy, { n: 16, colors: GLASS }); }); });
            fx.weather(st, 'dust', { rate: 2 }); X.say({ lead: 'Every mouse got the same light!', paint: 'Look at it shine!', swing: 'It fits! Same amount of glass.', mosaic: 'Equal parts, funny shapes!', name: 'That is its name!' }[r.kind]); if (X.index === X.total - 1) fx.finale(X, GLASS);
          }
        };
      }
    });
  });
  // the whole outline of the glass that swings: the shape it has in its own window
  function outer(q) { return q === SWING.triRect ? [[0, 0], [1, 1], [0, 1]] : q === SWING.rectRect ? box(0, 0, 1, 0.5) : q === SWING.squareStrip ? box(0, 0, 0.5, 0.5) : q === SWING.triSquare ? [[0, 0], [1, 0], [0.5, 0.5]] : box(0, 0, 0.5, 1); }
  // is the color c in one piece?
  function whole(r, g, c) { var all = g.map(function (v, i) { return v === c ? i : -1; }).filter(function (i) { return i >= 0; }), seen = all.slice(0, 1), k; for (k = 0; k < seen.length; k++) all.forEach(function (i) { if (seen.indexOf(i) < 0 && touchOf(r.cells[seen[k]], r.cells[i])) seen.push(i); }); return seen.length === all.length; }
})();
