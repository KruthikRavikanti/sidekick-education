/* Sidekick game shell: stickynight. Sticky Note Night: two raccoons, a pad of sticky notes and a principal who sleeps with his head in the drawer. It sits on core.js, look.js, pieces.js.
   One note is one square. Four jobs:
     kind: 'cover', shape: ['.AB.', 'A##B', '####'], thing: 'birdhouse'      sweep over the squares to stick notes on. A = ◢ B = ◣ C = ◤ D = ◥ are half squares. A line from one half to
                                another cuts a note in two and covers both (or: scissors, then tap two halves). The trap makes itself: a whole note for every half, and they flap over the edge
     kind: 'pad', shape: [...], thing: 'boat'      the same, but first pull just enough notes off the pad. Trap: one for every square that is touched, and the notes left over stick to
                                the raccoons' own faces
     kind: 'order', n: 4, unit: 'foot', thing: 'door'      "cover 4 square feet of his door". Take the pad with notes that are 1 foot long and pull a sheet of them out by its corner. Every
                                rectangle of 4 wins. Trap: 4 by 4
     kind: 'side', n: 3, unit: 'foot', thing: 'tv'         "a square, 3 feet long on every side": 3 by 3. Trap: 3 notes
   shape: up to 7 wide and 6 high, 3 to 24 squares, an even number of halves. n: 3 to 7. Units: cm, inch, foot, meter. Things for order and side: phone, cookie, laptop, tv, door, bed, bus, book.
   Round keys: kind, shape, thing, n, unit, pads (three units to choose from); teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), snacks (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#2a2440', YEL = '#ffe14d', serial = 0;
  var HUES = ['#ff9ec4', '#8fe3a8', '#8fd3ff', '#ffb86b', '#c9a8ff', '#f7f09a'], UNIT = { cm: [1, 'centimeter', 'centimeters'], inch: [2.54, 'inch', 'inches'], foot: [30.5, 'foot', 'feet'], meter: [100, 'meter', 'meters'] };
  // picture, how tall it is in cm, its name, and where the picture really begins (left, top, tall), so that a corner of the sheet lies on a corner of the thing
  var THING = { phone: ['📱', 15, 'phone', 0.182, 0.061, 0.879], cookie: ['🍪', 7, 'cookie', 0.061, 0.061, 0.879], laptop: ['💻', 28, 'laptop', 0.061, 0.061, 0.879], tv: ['📺', 95, 'TV', 0.106, 0.061, 0.879], door: ['🚪', 205, 'door', 0.242, 0.068, 0.879], bed: ['🛏️', 150, 'bed', 0.061, 0.311, 0.629], bus: ['🚌', 480, 'school bus', 0.061, 0.250, 0.689], book: ['📕', 24, 'book', 0.152, 0.061, 0.879] };
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, f2 = function (v) { return Math.round(v * 100) / 100; }, clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, notes = function (n) { return n + (n === 1 ? ' note' : ' notes'); };
  var tween = function (X, ms, fn, then) { var t0 = 0, dead = false; if (fx.calm) { fn(1); if (then) then(); return function () {}; } var go = function (t) { if (dead || !X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(go); else if (then) then(); }; window.requestAnimationFrame(go); return function () { dead = true; }; };

  // ---- a sticky note, z wide, its top left corner at (x, y)
  var note = function (x, y, z, c, more) { return '<g ' + (more || '') + '>' + D.rect(x + z * 0.05, y + z * 0.07, z * 0.94, z * 0.94, 'rgba(10,8,40,.28)', z * 0.03) + D.path('M' + f2(x + z * 0.03) + ' ' + f2(y + z * 0.03) + 'h' + f2(z * 0.94) + 'v' + f2(z * 0.72) + 'l' + f2(-z * 0.22) + ' ' + f2(z * 0.22) + 'h' + f2(-z * 0.72) + 'z', c) + D.path('M' + f2(x + z * 0.97) + ' ' + f2(y + z * 0.75) + 'l' + f2(-z * 0.22) + ' 0 0 ' + f2(z * 0.22) + 'z', P.dark(c, 0.2)) + D.rect(x + z * 0.03, y + z * 0.03, z * 0.94, z * 0.14, P.light(c, 0.4), 0) + '</g>'; };
  // the four half squares
  var half = function (k, x, y, z, i) { i = i || 0; var a = x + i, b = y + i, c = x + z - i, d = y + z - i; return { A: [[a + i, d], [c, d], [c, b + i]], B: [[a, b + i], [a, d], [c - i, d]], C: [[a, b], [c - i, b], [a, d - i]], D: [[a + i, b], [c, b], [c, d - i]] }[k]; };
  var core = function (k, x, y, z) { var p = half(k, x, y, z); return [(p[0][0] + p[1][0] + p[2][0]) / 3, (p[0][1] + p[1][1] + p[2][1]) / 3]; };
  // ---- the principal. up: awake. hit: how many notes stick to him. (x, y) is the middle of the desk's bottom edge
  var principal = function (x, y, up, mood, hit) {
    var b = P.grad(['#4a4560', '#262238'], 'ball'), w = P.grad(['#c98a52', '#9a6234']), s = b.def + w.def, i, pink = '#f3a9a0', q;
    s += D.oval(x, y + 0.5, 23, 1.8, 'rgba(5,5,25,.35)') + D.path('M' + (x - 12) + ' ' + (y - 14) + 'q-7 -3 -8 -9 5 1 7 3 -2 -6 1 -9 4 2 5 6z', '#f4f1ff') + D.oval(x - 5, y - 16, 10.5, 7.5, b.url) + D.path('M' + (x - 12) + ' ' + (y - 17) + 'q5 -5 12 -1 -3 6 -12 1z', '#f4f1ff', 'opacity=".9"');
    if (up) {
      s += D.path('M' + (x + 3) + ' ' + (y - 16) + 'q5 -4 4 -15', 'none', 'stroke="' + pink + '" stroke-width="3.4"') + D.path('M' + (x + 5.2) + ' ' + (y - 16.5) + 'l3 0 -.6 3.5 1 4.5 -1.900 1.500 -1.900 -1.500 1 -4.500z', '#e4572e') + D.oval(x + 7.5, y - 33.5, 5.2, 4.3, pink) + D.path('M' + (x + 10.5) + ' ' + (y - 33.5) + 'q6 .4 6.500 1.800 -3 1.700 -6.800 1.100z', '#ffb02e', 'stroke="#d9861a" stroke-width=".4"') + (mood === 'wow' ? D.oval(x + 11.5, y - 30, 1.8, 1.1, '#7a2338') : '');
      s += [4.8, 9.6].map(function (e) { return D.circ(x + e, y - 36, 2.700, '#ffffff', 'stroke="' + INK + '" stroke-width=".7"') + D.circ(x + e + 0.4, y - 35.700, mood === 'wow' ? 0.800 : 1.200, INK) + (mood === 'wow' ? '' : D.line(x + e - 2.400, y - 38.900 + (e > 6 ? 0.9 : -0.3), x + e + 2.400, y - 38.900 + (e > 6 ? -0.3 : 0.9), INK, 0.900)); }).join('') + D.path('M' + (x + 5) + ' ' + (y - 37.500) + 'q-1 -4 1 -5M' + (x + 7.500) + ' ' + (y - 37.800) + 'q0 -4 1.500 -5', 'none', 'stroke="#4a4560" stroke-width=".8"');
    } else s += D.path('M' + (x + 3) + ' ' + (y - 17) + 'q3 -13 9 -12 6 1 4.500 16', 'none', 'stroke="' + pink + '" stroke-width="3.4"') + K.txt(x + 21, y - 21, 'z', 5, '#ffffff', 'middle', ' opacity=".9" class="k-bob"') + K.txt(x + 24.500, y - 26, 'z', 3.600, '#ffffff', 'middle', ' opacity=".7" class="k-bob"');
    s += D.rect(x - 22, y - 12, 44, 2.600, '#dca468', 0.800) + D.rect(x - 20, y - 9.600, 40, 9.600, w.url, 0.800) + D.rect(x - 18, y - 8.300, 15, 6.500, '#b57440', 0.600) + D.circ(x - 10.500, y - 5, 0.700, '#ffe08a');
    s += up ? D.rect(x + 3, y - 8.300, 15, 6.500, '#b57440', 0.600) + D.circ(x + 10.500, y - 5, 0.700, '#ffe08a') : D.rect(x + 6.500, y - 14, 16, 5, '#6b4122', 0.600) + D.path('M' + (x + 14.200) + ' ' + (y - 14.500) + 'v3.500h4.600v-3.500', pink) + D.rect(x + 5.500, y - 10.500, 18, 8, '#c98a52', 0.800, 'stroke="#8a5428" stroke-width=".4"') + D.circ(x + 14.500, y - 6.500, 0.800, '#ffe08a');
    for (i = 0; i < Math.min(hit || 0, 14); i++) { q = [[7, -34], [-6, -17], [3, -20], [11, -31], [-10, -14], [0, -13], [-3, -22], [8, -26], [14, -11], [-15, -11], [5, -38], [-17, -19], [18, -14], [-1, -8]][i]; s += note(x + q[0] - 2.600, y + q[1] - 2.600, 5.200, YEL, 'transform="rotate(' + (i * 37 % 50 - 25) + ' ' + (x + q[0]) + ' ' + (y + q[1]) + ')"'); }
    return s;
  };
  // the two of them. face: notes on their own foreheads
  var gang = function (x, y, face, mood, snack) { var s = D.oval(x, y, 8, 1.200, 'rgba(5,5,25,.3)') + D.oval(x + 13, y, 8, 1.200, 'rgba(5,5,25,.3)') + D.pic('🦝', x, y - 7, 14.500, mood === 'yay' ? 'class="k-bob"' : mood === 'wow' ? 'class="k-shake"' : '') + D.pic('🦝', x + 13, y - 6, 12.500, mood === 'yay' ? 'class="k-bob" style="animation-delay:-.4s"' : '') + D.pic(snack, x + 6.500, y - 2.500, 5), i; for (i = 0; i < Math.min(8, face || 0); i++) s += note(x - 3.600 + (i % 2) * 12.500 + (i > 1 ? ((i >> 1) % 2 ? 3 : -3) : 0), y - 13 + (i >> 1) * 2.600, 6.400, YEL, 'transform="rotate(' + [-9, 8, 14, -12, -4, 6, 20, -18][i] + ' ' + (x + (i % 2) * 12.500) + ' ' + (y - 9) + ')"'); return s; };

  K.look('stickynight', { world: 'none|none|0||wood|-2', host: '🦝', fx: 'snip', art: function (p) {
    var T = p.T, t = p.top, g = P.grad(['#2b2f63', '#3d3f7d']), f = P.grad(['#5a4a78', '#43385f']), s = g.def + f.def + D.rect(0, 0, 100, T, g.url), i;
    for (i = 0; i < 8; i++) s += D.rect(i * 13, 0, 6, T, '#ffffff', 0, 'opacity=".035"');
    s += D.rect(63, 2, 31, 22, '#141a45', 1, 'stroke="#c98a52" stroke-width="1.6"') + P.moon(84, 9, 4) + [[68, 7], [73, 13], [78, 6], [69, 18], [90, 17]].map(function (q) { return D.circ(q[0], q[1], 0.450, '#ffffff'); }).join('') + D.line(78.500, 2, 78.500, 24, '#c98a52', 1.200);
    s += D.rect(6, 5, 26, 14, '#2f6b57', 1, 'stroke="#c98a52" stroke-width="1.200"') + D.path('M9 10h14M9 13.500h18', 'none', 'stroke="#ffffff" stroke-width=".7" opacity=".6"') + D.path('M37 4h14v13l-7 5 -7 -5z', '#e4572e') + D.circ(44, 10.500, 3.200, '#ffe08a');
    return s + D.rect(0, t + 104, 100, T, f.url) + D.rect(0, t + 102.800, 100, 1.800, '#8d7bb5', 0) + P.glow(28, t + 104, 26, '#ffe9a8', 0.18);
  } });

  var read = function (o, no) {
    var sh = o.shape, F = 0, H = 0, W = 0, cells = []; if (!Array.isArray(sh) || !sh.length || sh.length > 6 || !sh.every(function (q) { return typeof q === 'string' && /^[.#ABCD]{1,7}$/.test(q); })) no('needs `shape`, up to 6 rows of the signs . # A B C D, at most 7 wide');
    sh.forEach(function (q, j) { W = Math.max(W, q.length); q.split('').forEach(function (c, i) { if (c === '.') return; if (c === '#') F += 1; else H += 1; cells.push([i, j, c]); }); }); if (H % 2 || H < 2 || F + H < 3 || F + H > 24) no('needs an even number of half squares, and 3 to 24 squares in all'); if (!o.thing) no('needs `thing`: what it is, such as "boat"');
    return { cells: cells, W: W, H: sh.length, F: F, h: H, ans: F + H / 2, trap: F + H, thing: o.thing };
  };
  var KIND = {
    // ------------------------------------------------------------------ a note on every square, and one note for two halves
    cover: {
      read: read, data: function (r) { return { on: r.cells.map(function () { return 0; }), cut: false, first: -1, p: 0 }; }, action: 'Lights on!', height: 122,
      say: 'Sweep over the squares to stick notes on. The scissors cut one note for two spots.', ask: function (r) { return 'Cover his ' + r.thing + ' just right. No note may flap over the edge!'; },
      win: function (r) { return r.F + ' whole squares, and ' + r.h + ' halves make ' + r.h / 2 + '. The area is ' + r.ans + ' squares.'; },
      why: function (r) { return 'A half square is not a whole one. Two halves make 1, so ' + r.h + ' halves make ' + r.h / 2 + '.'; },
      tell: function (r, d) { if (KIND.cover.trap(r, d)) return null; var bare = d.on.filter(function (v) { return !v; }).length; return bare ? (bare === 1 ? '1 spot is' : bare + ' spots are') + ' still bare.' : 'Some halves have a whole note. Let two halves share one!'; },
      how: function (r) { return ['Sweep over the whole squares. One note each.', { at: r.F + 1, say: 'For the halves: scissors, then tap two of them.' }]; },
      lesson: function (r) { return ['Whole squares first: ' + r.F + ' notes.', { at: r.F + 1, say: 'Two halves fill one square. They share one note.' }, { at: r.F + 1 + r.h, say: r.h + ' halves make ' + r.h / 2 + '. ' + r.F + ' + ' + r.h / 2 + ' = ' + r.ans + ' squares.' }]; },
      steps: function (r, slip) { var a = [], b = []; r.cells.forEach(function (c, i) { (c[2] === '#' ? a : b).push({ tap: 's' + i }); }); return slip ? a.concat(b) : a.concat([{ tap: 'cut' }], b); },
      check: function (r, d) { return d.on.every(function (v, i) { return r.cells[i][2] === '#' ? v : v > 1; }); }, trap: function (r, d) { return d.on.every(function (v) { return v; }) && d.on.some(function (v, i) { return r.cells[i][2] !== '#' && v === 1; }); }, ready: function (r, d) { return d.on.some(function (v) { return v; }); },
      scene: function (X, V) { return shape(X, V, false); }
    },
    // ------------------------------------------------------------------ take just enough notes, then they do it
    pad: {
      read: read, data: function () { return { n: 0 }; }, action: 'Stick them on!', height: 122,
      say: 'Pull notes up off the pad. Take just enough.', ask: function (r) { return 'How many notes cover his ' + r.thing + '? None may be left over!'; },
      win: function (r) { return r.F + ' whole squares and ' + r.h + ' halves: ' + r.F + ' + ' + r.h / 2 + ' = ' + r.ans + ' squares.'; },
      why: function (r) { return 'You took a whole note for each half. Two halves need just 1, so ' + r.h + ' halves need ' + r.h / 2 + '.'; },
      tell: function (r, d) { return d.n === r.trap ? null : d.n < r.ans ? 'Not enough. Count the whole squares, then the halves two by two.' : (d.n - r.ans === 1 ? '1 note' : d.n - r.ans + ' notes') + ' too many. Two halves share one note.'; },
      how: function () { return ['Pull up: every note covers one whole square.', { at: 2, say: 'Look at the halves, too. Then stop.' }]; },
      lesson: function (r) { return ['Count the whole squares: ' + r.F + '.', { at: r.F, say: 'Now the halves, two by two. ' + r.h + ' halves make ' + r.h / 2 + '.' }, { at: r.ans, say: r.F + ' + ' + r.h / 2 + ' = ' + r.ans + ' notes.' }]; },
      steps: function (r, slip) { var n = slip ? r.trap : r.ans; return n > 20 ? [{ tap: 'more', times: 20 }, { tap: 'more', times: n - 20 }] : [{ tap: 'more', times: n }]; },
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; }, ready: function (r, d) { return d.n > 0; },
      scene: function (X, V) { return shape(X, V, true); }
    },
    // ------------------------------------------------------------------ 4 square feet are 4 squares, not a square that is 4 feet long
    order: {
      read: function (o, no, side) { var u = UNIT[o.unit], t = THING[o.thing], pads = o.pads || (o.unit === 'cm' ? ['cm', 'foot', 'meter'] : ['inch', 'foot', 'meter']), c; if (!int(o.n, 3, 7)) no('needs `n` from 3 to 7'); if (!u) no('needs `unit`: ' + Object.keys(UNIT).join(', ')); if (!t) no('needs `thing`: ' + Object.keys(THING).join(', ')); if (pads.length !== 3 || pads.indexOf(o.unit) < 0 || !pads.every(function (q) { return UNIT[q]; })) no('needs `pads`, three units with the right one'); c = Math.floor(Math.sqrt(o.n)); while (o.n % c) c -= 1; return { n: o.n, unit: o.unit, u: pads.indexOf(o.unit), pads: pads, t: t, side: !!side, one: u[1], many: u[2], all: side ? o.n * o.n : o.n, c: side ? o.n : c, r: side ? o.n : o.n / c, sort: side ? 'side' : 'area' }; },
      data: function () { return { u: -1, c: 1, r: 1 }; }, action: 'Stick it on!', height: 122,
      say: 'Take one pad. Then pull the sheet of notes out by its corner.', ask: function (r) { return r.side ? 'The plan: a square on his ' + r.t[2] + ', ' + r.n + ' ' + r.many + ' long on every side.' : 'The plan: cover ' + r.n + ' square ' + r.many + ' of his ' + r.t[2] + '.'; },
      win: function (r) { return r.side ? r.n + ' rows of ' + r.n + ' notes: that square is ' + r.all + ' square ' + r.many + '.' : r.n + ' notes, each 1 ' + r.one + ' by 1 ' + r.one + ': ' + r.n + ' square ' + r.many + '.'; },
      why: function (r) { return r.side ? r.n + ' notes are ' + r.n + ' square ' + r.many + '. Every side has to be ' + r.n + ' ' + r.many + ' long.' : r.n + ' square ' + r.many + ' means ' + r.n + ' squares in all. You took ' + r.n * r.n + '!'; },
      tell: function (r, d) { if (KIND.order.trap(r, d)) return null; if (d.u !== r.u) return 'Those notes are 1 ' + UNIT[r.pads[d.u]][1] + ' long. The plan says ' + (r.side ? '' : 'square ') + r.many + '.'; return r.side ? 'This is ' + d.r + ' by ' + d.c + '. The plan says ' + r.n + ' on every side.' : 'That is ' + d.c * d.r + ' square ' + r.many + '. The plan says ' + r.n + '.'; },
      how: function (r) { return ['Take the pad that fits the plan.', { at: 1, say: 'Pull the corner. Every note is 1 square ' + r.one + '.' }]; },
      lesson: function (r) { return r.side ? ['A square note, 1 ' + r.one + ' on each side, is 1 square ' + r.one + '.', { at: 1, say: 'Every side is ' + r.n + ' ' + r.many + ' long, so ' + r.n + ' notes along each side.' }, { at: r.c + r.r - 1, say: r.n + ' rows of ' + r.n + ' make ' + r.all + ' square ' + r.many + '.' }] : ['1 square ' + r.one + ' is one note: 1 ' + r.one + ' by 1 ' + r.one + '.', { at: 1, say: r.n + ' square ' + r.many + ' are ' + r.n + ' of these notes in all.' }, { at: r.c + r.r - 1, say: 'Just ' + r.n + '. Any rectangle of ' + r.n + ' notes is fine.' }]; },
      steps: function (r, slip) { var c = slip ? (r.side ? 1 : r.n) : r.c, k = slip ? r.n : r.r, out = [{ tap: 'u' + r.u }]; if (c > 1) out.push({ tap: 'wide', times: c - 1 }); if (k > 1) out.push({ tap: 'tall', times: k - 1 }); return out; },
      check: function (r, d) { return d.u === r.u && (r.side ? d.c === r.n && d.r === r.n : d.c * d.r === r.n); }, trap: function (r, d) { return d.u === r.u && (r.side ? d.c * d.r === r.n : d.c === r.n && d.r === r.n); }, ready: function (r, d) { return d.u >= 0 && d.c * d.r > 1; },
      scene: function (X, V) { return sheet(X, V); }
    }
  };
  KIND.side = Object.assign({}, KIND.order, { read: function (o, no) { return KIND.order.read(o, no, true); } });

  // ==================================================================== his wooden thing on the squares of the board
  function shape(X, V, pad) {
    var r = X.r, d = X.d, st = X.stage, z = Math.min(11.500, 60 / r.W, 56 / r.H), x0 = 37 - r.W * z / 2, y0 = 56 - r.H * z / 2, ph = 'set', stop = null, laid = 0, last = -1, wipe = false, from = -1, over = -1, tip = [0, 0], up = false, via = [];   // via: whole squares under a line that began on a half. A sweep along the row covers them too
    var live = function () { return X.started() && !X.won(); }, at = function (i) { return [x0 + r.cells[i][0] * z, y0 + r.cells[i][1] * z]; }, mid = function (i) { var q = at(i), c = r.cells[i][2]; return c === '#' ? [q[0] + z / 2, q[1] + z / 2] : core(c, q[0], q[1], z); }, isHalf = function (i) { return r.cells[i][2] !== '#'; };
    var find = function (x, y) { var c = Math.floor((x - x0) / z), k = Math.floor((y - y0) / z), i; for (i = 0; i < r.cells.length; i++) if (r.cells[i][0] === c && r.cells[i][1] === k) return i; return null; }, back = function () { if (ph !== 'set') { if (stop) stop(); ph = 'set'; laid = 0; up = false; } };
    var count = function () { if (pad) return d.n; var seen = {}, n = 0; d.on.forEach(function (v) { if (v === 1) n += 1; else if (v > 1 && !seen[v]) { seen[v] = 1; n += 1; } }); return n; }, moved = function () { d.moved = d.on.some(function (v) { return v; }); };
    var free = function (i) { var v = d.on[i]; if (v > 1) d.on.forEach(function (q, k) { if (q === v) d.on[k] = 0; }); d.on[i] = 0; };
    var puff = function (i, c) { var q = mid(i); fx.boom(st, 'spark', q[0], q[1], { n: 5, colors: [c || YEL, '#ffffff'] }); };
    var lay = function () { via.forEach(function (i) { d.on[i] = 1; puff(i); }); via = []; }, pair = function (a, b) { back(); free(a); free(b); d.p += 1; d.on[a] = d.on[b] = d.p + 1; d.first = -1; moved(); sound('chop'); puff(a, '#ff9ec4'); puff(b, '#ff9ec4'); };
    // one tap on square i
    var hit = function (i) { back(); if (d.cut && isHalf(i)) { if (d.on[i] > 1) { free(i); d.first = -1; sound('tick'); } else if (d.first < 0 || d.first === i) { free(i); d.first = d.first === i ? -1 : i; sound('tick'); } else { pair(d.first, i); return; } moved(); return; } if (d.on[i]) { free(i); sound('tick'); } else { d.on[i] = 1; sound('pop'); puff(i); } d.first = -1; moved(); };
    if (!pad) {
      r.cells.forEach(function (c, i) { var q = mid(i); K.hot(X, 's' + i, q[0], q[1], z * 0.8, z * 0.8, isHalf(i) ? 'A half square' : 'A whole square', function () { hit(i); }); });
      X.key('cut', '✂️', 86, 22, false, 'Scissors: one note for two halves', function () { back(); d.cut = !d.cut; d.first = -1; sound(d.cut ? 'chop' : 'tick'); }, 7, 112, 12.500);
      var press = function (id) { var sp = st.sprites[id]; if (sp) sp.el.click(); };
      var el = K.touch(st, { x: x0, y: y0, w: r.W * z, h: r.H * z, z: 12, on: live, start: function (p) { last = -1; from = -1; over = -1; via = []; tip = p; var i = find(p[0], p[1]); if (i == null) { K.nope(st, p[0], p[1]); return; } if (isHalf(i)) from = i; else wipe = !!d.on[i]; }, value: function () { return last; }, want: function (x, y) { var i, t, w; if (from >= 0) for (t = 1; t <= 6; t++) { w = find(tip[0] + (x - tip[0]) * t / 6, tip[1] + (y - tip[1]) * t / 6); if (w != null && !isHalf(w) && !d.on[w] && via.indexOf(w) < 0) via.push(w); } tip = [x, y]; i = find(x, y); if (from >= 0) { over = i == null ? -1 : i; paint(); return null; } return i; },
        set: function (i) { last = i; if (!!d.on[i] === !wipe) return; if (d.cut && isHalf(i)) return; back(); if (wipe) free(i); else { d.on[i] = 1; puff(i); } sound(wipe ? 'tick' : 'pop'); moved(); X.say(X.askFor()); X.draw(); st.changed(); } });
      if (el) { el.addEventListener('pointerup', function () { if (from < 0 || !live()) { from = -1; return; } var a = from, b = over, far = z * 1.100; if (b < 0 || !isHalf(b)) { var hitB = -1; r.cells.forEach(function (c, i) { if (!isHalf(i) || i === a) return; var m = mid(i), e = Math.hypot(m[0] - tip[0], m[1] - tip[1]); if (e < far) { far = e; hitB = i; } }); if (hitB >= 0 && b !== a) b = hitB; } from = -1; over = -1; if (b >= 0 && b !== a && isHalf(b)) { X.act(function () { pair(a, b); lay(); })(); st.changed(); } else if (b === a || b < 0 && find(tip[0], tip[1]) === a) press('s' + a); else if (via.length) { X.act(function () { back(); lay(); moved(); sound('pop'); })(); st.changed(); } else { sound('no'); X.say('End the line on another half.'); X.draw(); } }); el.addEventListener('pointercancel', function () { from = -1; X.draw(); }); }
    } else {
      var set = function (v) { back(); v = clamp(v, 0, 26); if (v === d.n) { sound('no'); return; } d.n = v; d.moved = v > 0; sound('tick'); };
      X.key('less', '−', 78, 14, false, 'Put one note back', function () { set(d.n - 1); }, 6.500, 112, 12); X.key('more', '+', 93, 14, false, 'Pull one more note', function () { set(d.n + 1); }, 6.500, 112, 12);
      K.touch(st, { x: 72, y: 26, w: 27, h: 77, z: 12, dir: 'v', on: live, relative: true, start: function (p) { last = d.n; tip = p; }, value: function () { return d.n; }, want: function (x, y) { return clamp(last + Math.round((tip[1] - y) / 2.200), 0, 26); }, set: function (v) { set(v); X.say(X.askFor()); X.draw(); st.changed(); }, at: function () { return [96, 91 - d.n * 2.200]; } });
    }
    var paint = function () {
      if (X.step() < 2) { V.set(principal(50, 117, false, '', 0)); return; }
      var s = '', i, q, k, won = X.won(), done = ph !== 'set', H = [], n = count(), left = 0;
      s += D.rect(2, 25, 69, 62, '#23285a', 2, 'stroke="#c98a52" stroke-width="1.400"'); for (i = Math.ceil((3 - x0) / z); x0 + i * z < 70; i++) s += D.line(x0 + i * z, 26, x0 + i * z, 86, '#ffffff', 0.250, 'opacity=".16"'); for (i = Math.ceil((26 - y0) / z); y0 + i * z < 86; i++) s += D.line(3, y0 + i * z, 70, y0 + i * z, '#ffffff', 0.250, 'opacity=".16"');
      r.cells.forEach(function (c, j) { q = at(j); s += c[2] === '#' ? D.rect(q[0], q[1], z, z, '#c0905c', 0, 'stroke="#7d5530" stroke-width=".6"') : D.poly(half(c[2], q[0], q[1], z), '#c0905c', 'stroke="#7d5530" stroke-width=".6"'); });
      if (pad) { // laid notes, one after the other: the whole squares, then two halves for each note
        var whole = [], hs = []; r.cells.forEach(function (c, j) { (c[2] === '#' ? whole : hs).push(j); }); for (i = 0; i < laid; i++) { if (i < whole.length) { q = at(whole[i]); s += note(q[0], q[1], z, YEL); } else for (k = 0; k < 2; k++) { var j2 = hs[(i - whole.length) * 2 + k]; if (j2 != null) { q = at(j2); s += D.poly(half(r.cells[j2][2], q[0], q[1], z, z * 0.040), HUES[(i - whole.length) % 6]); } } } left = done ? Math.max(0, d.n - r.ans) : 0;
      } else {
        r.cells.forEach(function (c, j) { var v = d.on[j]; q = at(j); if (!v || c[2] === '#') { if (v) s += note(q[0], q[1], z, YEL); return; } if (v > 1) s += D.poly(half(c[2], q[0], q[1], z, z * 0.040), HUES[(v - 2) % 6], 'stroke="#ffffff" stroke-width=".3"'); });
        r.cells.forEach(function (c, j) { if (d.on[j] !== 1 || c[2] === '#') return; q = at(j); s += '<g transform="rotate(' + (j % 2 ? 7 : -7) + ' ' + f2(q[0] + z / 2) + ' ' + f2(q[1] + z / 2) + ')">' + note(q[0], q[1], z, YEL, done ? 'class="k-shake"' : '') + '</g>'; });
        if (d.first >= 0) { q = mid(d.first); s += D.poly(half(r.cells[d.first][2], at(d.first)[0], at(d.first)[1], z, 0.300), 'none', 'stroke="#ffffff" stroke-width="1.200" class="k-glow"'); }
        if (from >= 0) { q = mid(from); s += D.line(q[0], q[1], tip[0], tip[1], '#ff9ec4', 1.600, 'stroke-dasharray="2.500 2"') + D.circ(q[0], q[1], 1.700, '#ff9ec4') + D.pic('✂️', tip[0], tip[1] - 5, 8); }
      }
      // the pad, and the notes that were pulled off it
      if (pad) { s += D.rect(75, 97, 21, 6, '#e0b92a', 1) + ''; for (i = 0; i < (done ? 0 : d.n); i++) s += D.path('M' + (76 + (i % 2) * 1.200) + ' ' + f2(96.500 - i * 2.200) + 'l16 -1 2 -3.200 -16.500 1z', i % 5 === 4 ? '#ffc72e' : YEL, 'stroke="#c99a12" stroke-width=".3"'); s += D.rect(75, 97, 21, 6.500, YEL, 0.800, 'stroke="#c99a12" stroke-width=".5"') + D.line(75.500, 99, 95.500, 99, '#c99a12', 0.300) + D.line(75.500, 101, 95.500, 101, '#c99a12', 0.300) + K.txt(82.500, Math.max(33, 90 - (done ? 0 : d.n) * 2.200), done ? notes(d.n) : d.n || '?', done ? 5 : 8, '#ffffff'); }
      else s += note(77, 34, 18, YEL) + K.txt(86, 47.500, n, 9.500, INK) + K.txt(86, 58, n === 1 ? 'note' : 'notes', 4.400, '#ffffff') + (d.cut ? D.rect(73.500, 104.300, 25, 15.400, 'none', 3, 'stroke="#ff9ec4" stroke-width="1.400"') : '') + K.txt(86, 102.500, d.cut ? 'tap 2 halves' : 'cut a note', 3.700, d.cut ? '#ffb9d5' : '#ffffff');
      s += principal(46, 119, up, won ? 'wow' : 'cross', 0) + gang(8, 119, left, won ? 'yay' : up ? 'wow' : '', X.pick()); V.set(s);
    };
    return { draw: paint,
      point: function () { var i; if (!X.help && !X.demo) return X.teach >= 2 && !d.moved ? (pad ? [88, 96] : [mid(r.cells.length - 1)[0] + 2, mid(r.cells.length - 1)[1] + 4]) : null; if (pad) return d.n < r.ans ? [95, 118] : d.n > r.ans ? [80, 118] : null; for (i = 0; i < r.cells.length; i++) if (!isHalf(i) && !d.on[i]) return [mid(i)[0] + 2, mid(i)[1] + 4]; for (i = 0; i < r.cells.length; i++) if (isHalf(i) && d.on[i] < 2) return d.cut ? (i === d.first ? null : [mid(i)[0] + 1, mid(i)[1] + 3]) : [89, 118]; return null; },
      miss: function () {
        ph = 'done'; var lone = pad ? 0 : d.on.filter(function (v, i) { return v === 1 && isHalf(i); }).length, bare = pad ? 0 : d.on.filter(function (v) { return !v; }).length, wake = function () { up = true; sound('no'); fx.shake(st, 0.900); paint(); };
        if (pad) { if (stop) stop(); laid = 0; stop = tween(X, 900, function (k) { laid = Math.round(k * Math.min(d.n, r.ans)); paint(); }, wake); X.say(d.n > r.ans ? (d.n - r.ans === 1 ? '1 is left over. It sticks' : d.n - r.ans + ' are left over. They stick') + ' to our own faces!' : 'Too few! He sees bare wood and wakes up.'); }
        else { X.sk.after(350, wake); X.say(bare ? 'Bare spots! He wakes up.' : lone + ' notes flap over the edge. Flap, flap. He wakes up!'); } X.later(6500, function () { back(); X.say(X.askFor()); }); },
      win: function () { ph = 'done'; var end = function () { up = true; sound('toot'); fx.boom(st, 'confetti', 37, 50, { n: 40, colors: [YEL].concat(HUES) }); paint(); X.say('Good morning! ' + r.ans + ' notes, and none left over.'); if (X.index === X.total - 1) fx.finale(X, [YEL].concat(HUES)); }; if (pad) { laid = 0; stop = tween(X, 1100, function (k) { laid = Math.round(k * r.ans); paint(); }, end); } else X.sk.after(300, end); } };
  }

  // ==================================================================== a sheet of notes on a thing, drawn to scale
  function sheet(X, V) {
    var r = X.r, d = X.d, st = X.stage, U = 7, x0 = 6, y0 = 29, ph = 'set', stop = null, see = 0, zoom = null, up = false, hit = 0, base = [0, 0, 1, 1], live = function () { return X.started() && !X.won(); }, back = function () { if (ph !== 'set') { if (stop) stop(); ph = 'set'; up = false; hit = 0; } };
    var full = function (u) { return u < 0 ? 30 : clamp(r.t[1] / UNIT[r.pads[u]][0] * U / r.t[5], 2.500, 600); }; see = full(-1);
    var take = function (u) { back(); if (d.u === u) { sound('tick'); return; } d.u = u; d.c = d.r = 1; d.moved = true; sound('whoosh'); if (zoom) zoom(); var a = see, b = full(u); zoom = tween(X, 520, function (k) { see = a * Math.pow(b / a, k); paint(); }, function () { zoom = null; }); };
    var size = function (c, k) { back(); if (d.u < 0) { sound('no'); X.say('First take a pad.'); return; } c = clamp(c, 1, 8); k = clamp(k, 1, 8); if (c === d.c && k === d.r) { sound('no'); return; } d.c = c; d.r = k; d.moved = true; sound('tick'); };
    r.pads.forEach(function (q, i) { K.hot(X, 'u' + i, 86, 59.500 + i * 14.500, 24, 13, 'A pad of notes that are 1 ' + UNIT[q][1] + ' long', function () { take(i); }, 13); });
    X.key('slim', '◀', 72.500, 9.600, false, 'Fewer across', function () { size(d.c - 1, d.r); }, 4, 113, 11); X.key('wide', '▶', 82, 9.600, false, 'More across', function () { size(d.c + 1, d.r); }, 4, 113, 11); X.key('short', '▲', 91.500, 9.600, false, 'Fewer rows', function () { size(d.c, d.r - 1); }, 4, 107.500, 9.800) ; X.key('tall', '▼', 91.500, 9.600, false, 'More rows', function () { size(d.c, d.r + 1); }, 4, 117, 9.800);
    K.touch(st, { x: 2, y: 25, w: 69, h: 62, z: 12, on: function () { return live() && d.u >= 0; }, value: function () { return d.c * 10 + d.r; }, want: function (x, y) { return clamp(Math.round((x - x0) / U), 1, 8) * 10 + clamp(Math.round((y - y0) / U), 1, 8); }, set: function (v) { size(Math.floor(v / 10), v % 10); X.say(X.askFor()); X.draw(); st.changed(); }, at: function () { return [x0 + d.c * U + 1.500, y0 + d.r * U + 1.500]; } });
    var paint = function () {
      if (X.step() < 2) { V.set(principal(50, 117, false, '', 0)); return; }
      var s = '', i, j, won = X.won(), done = ph !== 'set', id = 'sn' + (serial += 1), n = d.c * d.r, words = r.side ? ['a square,', r.n + ' ' + r.many, 'on every side'] : ['cover', String(r.n), 'square ' + r.many];
      s += D.rect(2, 25, 69, 62, '#dfe3f5', 2, 'stroke="#c98a52" stroke-width="1.400"') + '<clipPath id="' + id + '"><rect x="2.700" y="25.700" width="67.600" height="60.600" rx="1.500"/></clipPath><g clip-path="url(#' + id + ')">'; for (i = 0; i < 10; i++) s += D.rect(2 + i * 7.500, 25, 3.700, 62, '#ffffff', 0, 'opacity=".35"');
      s += P.at(x0 + see * (0.485 - r.t[3]), y0 + see * (0.422 - r.t[4]), 1, '<g transform="scale(' + (see / 24).toFixed(3) + ')">' + D.pic(r.t[0], 0, 0, 24) + '</g>');
      if (d.u >= 0) for (j = 0; j < d.r; j++) for (i = 0; i < d.c; i++) s += note(x0 + i * U, y0 + j * U, U, (i + j) % 2 ? '#ffd42e' : YEL, done && !won && d.u === r.u && !r.side && j * d.c + i >= r.n ? 'class="k-shake"' : '');
      s += '</g>'; if (d.u >= 0) s += D.rect(4, 78, 22, 7.500, 'rgba(42,36,64,.86)', 2) + K.txt(15, 83.500, notes(n), 4.600, '#ffffff');
      // the plan, and the three pads
      s += '<g transform="rotate(2 86 38)">' + D.rect(73.500, 26, 25, 24, '#fffdf0', 1) + D.circ(86, 27, 1.200, '#e4572e') + K.txt(86, 33.500, words[0], 3.900, INK) + K.txt(86, r.side ? 40.300 : 41.800, words[1], r.side ? 5.200 : 8.500, '#d23c55') + K.txt(86, 47, words[2], r.side ? 3.400 : words[2].length > 15 ? 2.300 : words[2].length > 12 ? 3.200 : 3.700, INK) + '</g>';
      r.pads.forEach(function (q, k) { var y = 59.500 + k * 14.500, w = [6, 8.500, 11.500][[1, 2.540, 30.500, 100].indexOf(UNIT[q][0]) < 2 ? 0 : [1, 2.540, 30.500, 100].indexOf(UNIT[q][0]) - 1], on = d.u === k; s += D.rect(74, y - 6.500, 24.500, 13, on ? '#fff6c4' : 'rgba(255,255,255,.14)', 2, 'stroke="' + (on ? '#ff9ec4' : 'rgba(255,255,255,.35)') + '" stroke-width="' + (on ? 1.300 : 0.500) + '"') + note(81 - w / 2, y - w / 2, w, YEL) + K.txt(92.700, y - 0.300, '1', 5, on ? INK : '#ffffff') + K.txt(92.900, y + 4, q === 'cm' ? 'cm' : UNIT[q][1], 3.500, on ? INK : '#ffffff'); });
      s += principal(43, 119, up, won ? 'wow' : 'cross', hit) + gang(7, 119, 0, won ? 'yay' : up ? 'wow' : '', X.pick()); V.set(s);
    };
    return { draw: paint,
      point: function () { if (!X.help && !X.demo) return X.teach >= 2 && d.u >= 0 && d.c * d.r === 1 ? [x0 + U + 4, y0 + U + 6] : null; if (d.u !== r.u) return [88, 64 + r.u * 14.500]; if (!r.side && d.c * d.r === r.n) return null; return d.c < r.c ? [84, 119] : d.c > r.c ? [75, 119] : d.r < r.r ? [94, 121] : d.r > r.r ? [94, 111] : null; },
      miss: function () { ph = 'done'; var n = d.c * d.r, right = d.u === r.u; if (right && !r.side && n > r.n) { for (var i = 0; i < Math.min(12, n - r.n); i++) (function (i) { X.sk.after(i * 90, function () { fx.fly(st, '', [x0 + 20 + i * 2, y0 + 25], [43 + (i % 3) * 4, 96], { html: '<svg viewBox="0 0 10 10">' + note(1, 1, 8, YEL) + '</svg>', size: 8, ms: 600, high: 10, spin: 200 }); }); })(i); X.sk.after(fx.calm ? 10 : 900, function () { hit = n - r.n; up = true; sound('no'); fx.shake(st, 1); paint(); }); X.say(n - r.n + ' too many! They land on the principal.'); } else { X.sk.after(350, function () { up = true; sound('no'); fx.shake(st, 0.800); paint(); }); X.say(!right ? (UNIT[r.pads[d.u]][0] > UNIT[r.unit][0] ? 'Those notes are huge! He wakes up under them.' : 'Those notes are tiny! Nobody will even see them.') : r.side ? 'That is ' + d.r + ' by ' + d.c + '. The plan was much more daring!' : 'Only ' + n + '. The plan was bigger!'); } X.later(6500, function () { back(); X.say(X.askFor()); }); },
      win: function () { ph = 'done'; X.sk.after(300, function () { up = true; sound('toot'); fx.boom(st, 'confetti', 30, 55, { n: 40, colors: [YEL].concat(HUES) }); paint(); X.say(r.all + ' square ' + r.many + ' of fun. Good morning, sir!'); if (X.index === X.total - 1) fx.finale(X, [YEL].concat(HUES)); }); } };
  }

  S.shell.add('stickynight', function (spec) {
    var of = function (G) { return KIND[G.r.kind]; };
    return K.build('stickynight', spec, {
      picks: ['🍕', '🧀', '🍩', '🍪', '🥨', '🍒'], pickKey: 'snacks', pickLabel: 'The snack for tonight', lines: ['Pick a snack for the night!', 'Tap the principal 3 times. Is he asleep?'], intro: 'Pick a snack for the night. Then see if the principal sleeps!',
      host: '🦝', hostLabel: 'The boss of the raccoons', emoji: '📝', done: 'What a night!', last: 'Last one. You can do it!', askSize: 4.050, cheerAt: [37, 44],
      read: function (o, nm) { var no = function (t) { fail('stickynight', nm + ' ' + t); }, k = KIND[o.kind], r; if (!k) no('needs `kind`: cover, pad, order or side'); r = k.read(o, no); r.kind = o.kind; return r; },
      like: function (r) { return r.kind; },
      data: function (G) { return of(G).data(G.r); }, say: function (G) { return of(G).say; }, ask: function (G) { return of(G).ask(G.r); }, action: function (G) { return of(G).action; }, win: function (G) { return of(G).win(G.r); }, why: function (G) { return of(G).why(G.r); }, tell: function (G, d) { return of(G).tell(G.r, d); }, height: function (G) { return of(G).height; },
      how: function (G) { return of(G).how(G.r); }, lesson: function (G) { return of(G).lesson(G.r); }, steps: function (G, slip) { return of(G).steps(G.r, slip); }, check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready(r, d); },
      scene: function (X) {
        var V = K.view(X, 0, 24, 100, 98, 3), H = KIND[X.r.kind].scene(X, V), toy = function (k) { return '<svg viewBox="-26 -44 54 48" style="pointer-events:none;width:100%;height:100%;overflow:visible">' + principal(0, 0, k === 2, 'cross', k) + '</svg>'; };
        X.play({ html: toy(0), w: 76, h: 66, x: 50, y: 66, label: 'The sleeping principal', hand: [54, 78], onTap: function (k, s) { s.set({ html: toy(Math.min(3, k)), w: 76, h: 66 }); sound(k === 2 ? 'no' : k < 3 ? 'toot' : 'ding'); fx.boom(X.stage, 'dust', 50, 88, { n: 8 }); if (k === 2) fx.shake(X.stage, 0.600); } }); return H;
      }
    });
  });
})();
