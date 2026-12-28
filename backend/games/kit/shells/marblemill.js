/* Sidekick game shell: marblemill. Marble Mill. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Pico the woodpecker builds wooden marble machines. The child drops sorters in (fair chutes, side by side), opens trapdoors and picks
   the cup. Release: every marble rolls through the machine. Behind an open door it goes on, behind a shut one it stays.
     { of: [2, 3], n: 12, cups: [8, 4, 18], trap: 18 }          2/3 of 12: 3 chutes, 2 doors open. Which cup will be just full?
     { of: [1, 2], by: [3, 4], n: 8, cups: [3, 4, 6], trap: 4 }  two sorters in a row: 1/2, then 3/4 of those.
     { fill: 9, n: 12, build: [[3, 4]], slip: [[2, 3]] }        the cup is there already. Build a machine that fills it to the top.
   Round keys: of, by, n (6 to 30), cups (three, one of them right), trap (a cup); or fill, n, build, slip (one or two [open, chutes]);
               sorters (three of 2 to 6; made from the round if left out); teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), sky (mint, plum, sun), charms (six emoji), rounds. */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound;
  var WALLS = { mint: ['#5fc2ad', '#a9e3cf', '#3f9a88'], plum: ['#7a6bc4', '#b9aef0', '#5a4b9e'], sun: ['#f0a452', '#ffd59a', '#c97c34'] }, WALL = WALLS.mint;
  var GLASS = [['#ff5d73', '#ffc2cb'], ['#3f8cff', '#bcd8ff'], ['#ffb400', '#ffe9a8'], ['#22b573', '#b8f0d2'], ['#9b5de5', '#dcc6fb'], ['#ff8a3d', '#ffd6b8']];

  K.look('marblemill', { world: 'wall:#5fc2ad:peg|none|0||wood|2', host: '🔨', fx: 'chomp', face: function (m) {
    // Pico the woodpecker: red crest, round goggles, a pencil behind the ear
    var a = P.grad(['#5fd0c0', '#2a9d8f', '#1f756b'], 'ball'), k = P.grad(['#ffd97a', '#f2a51c']), e = function (x) { return D.circ(x, 48, 12.5, '#c98a52') + D.circ(x, 48, 10, '#ffffff') + (m === 'yay' ? D.path('M' + (x - 6) + ' 50q6 -9 12 0', 'none', 'stroke="#1b2a3a" stroke-width="3.8"') : D.circ(x + 1, 48.5, m === 'oh' ? 6.6 : 5, '#1b2a3a') + D.circ(x + 3, 46, 1.9, '#ffffff')); };
    return a.def + k.def + D.path('M16 102q2 -26 34 -26t34 26z', '#c98a52') + D.path('M36 78l3 24M64 78l-3 24', 'none', 'stroke="#8a5528" stroke-width="5"') + D.path('M30 34Q24 8 36 2q0 12 8 14 -4 -12 6 -16 0 12 8 16 2 -8 10 -8 -6 14 4 24z', '#e8413c') + D.oval(50, 54, 33, 31, a.url) + D.path('M24 66q12 18 26 18t26 -18q-10 8 -26 8t-26 -8z', '#e9fff8') + D.path('M20 47h60', 'none', 'stroke="#8a5528" stroke-width="3"') + e(35) + e(64)
      + (m === 'yay' || m === 'oh' ? D.path('M41 58q26 -8 53 3 -26 4 -52 3z', k.url) + D.path('M43 65q22 2 42 1 -16 10 -38 6z', '#d98a10') : D.path('M40 57q28 -7 58 6 -30 11 -55 3 -5 -4 -3 -9z', k.url) + D.path('M44 63q24 3 50 0', 'none', 'stroke="#c77f0c" stroke-width="1.8"')) + '<g transform="rotate(-24 82 36)">' + D.rect(72, 33, 24, 5, '#ffd23f', 1) + D.poly([[72, 33], [66, 35.5], [72, 38]], '#ffe9c4') + D.rect(93, 33, 5, 5, '#ff8fa8', 1) + '</g>';
  }, art: function (p) {
    var c = WALL, T = p.T, g = P.grad([c[2], c[0], c[1]]), w = P.grad(['#d9a066', '#9a6234']), s = g.def + w.def + D.rect(0, 0, 100, T, g.url), x, y, i, r = p.rnd, b = T - 26;
    for (y = 3; y < b; y += 5) for (x = 2.5; x < 100; x += 5) s += D.circ(x, y, 0.5, P.dark(c[0], 0.35), 'opacity=".45"');
    // a window onto the garden, tools on their pegs, wood shavings on the bench
    s += D.rect(35, 2, 30, 22, '#8a5528', 1.4) + D.rect(36.5, 3.5, 27, 19, '#bfeaff', 0.6) + D.path('M36.5 22.5v-5q7 -5 13 -1t14 -2v8z', '#7ccf7a') + P.sun(57, 9, 2.4) + D.line(50, 3, 50, 23, '#8a5528', 1.1) + D.line(36, 13, 64, 13, '#8a5528', 1.1);
    [['🔨', 9, 27], ['🪚', 91, 28], ['📐', 7, 46], ['🔧', 94, 48], ['🪛', 6.5, 66], ['🧲', 94, 68]].forEach(function (t) { s += D.circ(t[1], t[2] + p.top - 27 - 5.500, 0.8, '#7a4a2a') + '<g opacity=".9">' + p.pic(t[0], t[1], t[2] + p.top - 27, 9.5) + '</g>'; });
    s += D.rect(0, b, 100, 26, w.url) + D.rect(0, b, 100, 1.3, '#f0c18c'); for (i = 0; i < 4; i++) s += D.path('M0 ' + (b + 6 + i * 6) + 'q28 -1.500 54 .3t46 -.5', 'none', 'stroke="#7a4a2a" stroke-width=".45" opacity=".6"');
    for (i = 0; i < 16; i++) { x = r() * 100; y = b + 3 + r() * 20; s += D.path('M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'q1.600 -1.800 2.400 0t-1 .8', 'none', 'stroke="#ffe3b8" stroke-width=".8"'); } return s;
  } });

  // one glass marble, round (0, 0)
  var R = 1.42, Z = 1.4, marble = function (c, more) { return '<g transform="scale(' + Z + ')" ' + (more || '') + '>' + D.circ(0, 0, R, P.dark(c[0], 0.28)) + D.circ(-0.08, -0.12, R * 0.9, c[0]) + D.path('M-.9 .3q.8 -1.300 1.800 -.2', 'none', 'stroke="' + c[1] + '" stroke-width=".5"') + D.circ(-0.45, -0.55, 0.32, '#ffffff') + '</g>'; };
  var put = function (x, y, c) { return '<g transform="translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')">' + marble(c) + '</g>'; };
  // a cup with room for exactly n marbles: its size, and where marble q rests (x is the middle, y the bottom)
  var shape = function (n) { var cols = Math.min(9, Math.max(1, Math.ceil(Math.sqrt(n * 1.7)))), rows = Math.ceil(n / cols); return { cols: cols, rows: rows, w: cols * 2.9 * Z + 1.8, h: rows * 2.8 * Z + 1.4 }; };
  var rest = function (q, cols, x, y) { return [x - (cols - 1) * 1.45 * Z + (q % cols) * 2.9 * Z, y - 0.3 - 1.42 * Z - Math.floor(q / cols) * 2.75 * Z]; };
  var cup = function (x, y, n, t, more) { var z = shape(n), w = z.w, h = z.h, s = '<g ' + (more || '') + '>', i; s += D.path('M' + (x - w / 2 - 0.6) + ' ' + (y - h - 0.8) + 'v' + h + 'q0 1.6 1.6 1.6h' + (w - 2) + 'q1.6 0 1.6 -1.6v' + -h, 'rgba(255,255,255,.6)', 'stroke="#8a5528" stroke-width="2"') + D.path('M' + (x - w / 2 - 0.6) + ' ' + (y - h - 0.8) + 'v' + h + 'q0 1.6 1.6 1.6h' + (w - 2) + 'q1.6 0 1.6 -1.6v' + -h, 'none', 'stroke="#ffd23f" stroke-width="1"'); for (i = 0; i < n; i++) { var p = rest(i, z.cols, x, y); s += D.circ(p[0], p[1], 1.2 * Z, 'rgba(120,70,10,.10)', 'stroke="#b97a1e" stroke-width=".35" stroke-dasharray="1 .7"'); } return s + (t == null ? '' : D.circ(x, y + 3.6, 2.9, '#fffaf0', 'stroke="#b97a1e" stroke-width=".4"') + K.txt(x, y + 5, t, t > 9 ? 3.5 : 4, '#6b3f0a')) + '</g>'; };
  // a dragged thing also sends a click when it is let go. still(sprite) is true only for a real tap
  var still = function (sp) { var x = 0, y = 0, far = false, on = false; sp.el.addEventListener('pointerdown', function (e) { x = e.clientX; y = e.clientY; far = false; on = true; }); sp.el.addEventListener('pointermove', function (e) { if (on && Math.abs(e.clientX - x) + Math.abs(e.clientY - y) > 7) far = true; }); sp.el.addEventListener('pointerup', function () { on = false; }); sp.still = function () { return !far; }; return sp; };
  // what the machine does with n marbles. rows: [{ b: chutes, o: [open or not] }]. path: for every marble, the chute it takes in each row it reaches
  var sim = function (n, rows) { var seen = rows.map(function (r) { return r.o.map(function () { return 0; }); }), into = rows.map(function () { return 0; }), gold = 0, path = [], fair = true, i, k; for (i = 0; i < n; i++) { var way = [], q = 0; for (k = 0; k < rows.length; k++) { var c = into[k] % rows[k].b; into[k] += 1; q = seen[k][c]; seen[k][c] += 1; way.push(c); if (!rows[k].o[c]) break; } var home = k === rows.length; path.push({ way: way, gold: home, q: home ? gold : q }); if (home) gold += 1; } rows.forEach(function (r, z) { if (into[z] % r.b) fair = false; }); return { path: path, gold: gold, fair: fair, seen: seen, into: into }; };

  S.shell.add('marblemill', function (spec) {
    WALL = WALLS[spec.sky] || WALLS.mint; var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, fr = function (f) { return Array.isArray(f) && int(f[1], 2, 6) && int(f[0], 1, f[1] - 1); }, F = function (f) { return '{' + f[0] + '/' + f[1] + '}'; };
    return K.build('marblemill', spec, {
      picks: ['🍒', '🌊', '🍋', '🍀', '🫐', '🔥'], pickKey: 'charms', pickLabel: 'Marbles of this color', lines: ['Pick your marbles!', 'Roll the marble! Tap it 3 times!'], intro: 'Pick your marbles. Then roll one!',
      host: '🔨', hostLabel: 'Pico the woodpecker', emoji: '🔨', done: 'The whole mill is singing!', last: 'Last machine. You can do it!', askSize: 4.3, cheerAt: [50, 32],
      read: function (o, name) {
        var bad = function (t) { fail('marblemill', name + ' ' + t); }, r = { n: o.n }; if (!int(o.n, 6, 30)) bad('needs `n`: 6 to 30 marbles');
        if (o.of) { r.kind = 'cup'; r.f = o.by ? [o.of, o.by] : [o.of]; if (!r.f.every(fr)) bad('needs `of` (and `by`) as [open, chutes], 2 to 6 chutes'); }
        else if (o.fill) { r.kind = 'build'; r.f = o.build; r.slip = o.slip; if (!Array.isArray(r.f) || !r.f.every(fr) || !Array.isArray(r.slip) || r.slip.length !== r.f.length || !r.slip.every(fr)) bad('needs `build` and `slip`: lists of [open, chutes] of the same length'); } else bad('needs `of` or `fill`');
        var made = function (l) { return sim(r.n, l.map(function (f) { var a = []; for (var i = 0; i < f[1]; i++) a.push(i < f[0]); return { b: f[1], o: a }; })); }, m = made(r.f); if (!m.fair) bad(': these marbles do not share fairly in every sorter'); r.ans = m.gold;
        if (r.kind === 'cup') { r.cups = o.cups; if (!Array.isArray(r.cups) || r.cups.length !== 3 || r.cups.indexOf(r.ans) < 0) bad('needs three `cups`, one of them ' + r.ans); r.trap = o.trap == null ? r.cups.filter(function (c) { return c !== r.ans; })[0] : o.trap; if (r.cups.indexOf(r.trap) < 0 || r.trap === r.ans || !r.cups.every(function (c) { return int(c, 1, 30); })) bad('needs a `trap` that is one of the other cups'); }
        else { if (o.fill !== r.ans) bad(': that `build` sends ' + r.ans + ' marbles, not ' + o.fill); if (made(r.slip).gold === r.ans) bad(': the `slip` machine fills the cup too'); }
        var need = r.f.concat(r.slip || []).map(function (f) { return f[1]; }).filter(function (v, i, l) { return l.indexOf(v) === i; }); r.sorters = o.sorters || need.concat([3, 2, 4, 5].filter(function (v) { return need.indexOf(v) < 0; })).slice(0, Math.max(3, need.length)).sort(); if (!need.every(function (v) { return r.sorters.indexOf(v) >= 0; }) || r.sorters.length > 4) bad('needs `sorters` with every sorter the round uses, 4 at most'); return r;
      },
      data: function (G) { return { rows: G.r.f.map(function () { return { b: 0, o: [] }; }), cup: G.r.kind === 'build' ? G.r.ans : 0 }; },
      say: function (G) { return 'Drag in a sorter. ' + (G.r.f.length > 1 ? 'Then add the second one. ' : '') + 'Tap doors open.' + (G.r.kind === 'cup' ? ' Then pick the cup!' : ' Fill the cup to the top!'); },
      ask: function (G) { var r = G.r, who = ['Frog', 'Mouse', 'Fox', 'Owl', 'Beetle'][G.index % 5]; return r.kind === 'build' ? who + ' ordered ' + r.ans + ' of the ' + r.n + ' marbles. Build the machine!' : r.f.length > 1 ? F(r.f[0]) + ' of the ' + r.n + ' roll on. ' + who + ' gets ' + F(r.f[1]) + ' of those. Which cup?' : who + ' gets ' + F(r.f[0]) + ' of ' + r.n + ' marbles. Which cup will be full?'; },
      how: function (G) { var r = G.r, n = r.f.reduce(function (a, f) { return a + 1 + f[0]; }, 0); return ['Drop a sorter in. It shares the marbles fairly.', { at: 1, say: 'Marbles go on through open doors. Shut doors keep them.' }].concat(r.kind === 'cup' ? [{ at: n, say: 'Pick the cup that will be just full. Then release!' }] : []); },
      action: 'Release!',
      win: function (G) { var r = G.r, a = r.f[0], b = r.f[1], g = function (x, y) { return y ? g(y, x % y) : x; }; return b ? a[0] + '/' + a[1] + ' × ' + b[0] + '/' + b[1] + ' = ' + a[0] * b[0] + '/' + a[1] * b[1] + '. That is ' + r.ans + ' of ' + r.n + ' marbles!' : r.n + ' ÷ ' + a[1] + ' = ' + r.n / a[1] + ' in each chute. ' + a[0] + ' × ' + r.n / a[1] + ' = ' + r.ans + '!'; },
      why: function (G) { var r = G.r, a = r.f[0]; return r.kind === 'build' ? 'Count how many land in each chute. Then open enough doors.' : r.f.length > 1 ? 'First ' + a[0] + '/' + a[1] + ' go on: ' + r.n * a[0] / a[1] + ' marbles. Then take ' + r.f[1][0] + '/' + r.f[1][1] + ' of those.' : 'Each chute gets ' + r.n / a[1] + ' marbles. Then count the open doors.'; },
      lesson: function (G) {
        var r = G.r, a = r.f[0], b = r.f[1], e = r.n / a[1], on = e * a[0], out = [(r.kind === 'build' ? 'We need ' + r.ans + ' of ' + r.n + '. ' : '') + 'The bottom is ' + a[1] + ': make ' + a[1] + ' fair chutes.', { at: 1, say: r.n + ' ÷ ' + a[1] + ' is ' + e + ' each. Open ' + a[0] + ': ' + on + ' marbles go on.' }];
        if (b) out.push({ at: 1 + a[0], say: 'Now ' + F(b) + ' of those ' + on + '. ' + b[1] + ' chutes of ' + on / b[1] + ', open ' + b[0] + '.' }); if (r.kind === 'cup') out.push({ at: 1 + a[0] + (b ? 1 + b[0] : 0), say: 'So ' + r.ans + ' marbles land. Take the cup for ' + r.ans + '.' }); return out;
      },
      steps: function (G, slip) { var r = G.r, out = [], l = slip && r.kind === 'build' ? r.slip : r.f; l.forEach(function (f, i) { out.push({ drag: 's' + f[1], to: 'row' + i }); for (var j = 0; j < f[0]; j++) out.push({ tap: 'd' + i + '_' + j }); }); if (r.kind === 'cup') out.push({ drag: 'k' + (slip ? r.trap : r.ans), to: 'spot' }); return out; },
      check: function (r, d) { if (!d.rows.every(function (q) { return q.b; })) return false; var m = sim(r.n, d.rows); return m.fair && m.gold === r.ans && d.cup === r.ans; },
      trap: function (r, d) { if (!d.rows.every(function (q) { return q.b; })) return false; var m = sim(r.n, d.rows); return r.kind === 'cup' ? m.gold === r.ans && d.cup === r.trap : m.gold === sim(r.n, r.slip.map(function (f) { var a = []; for (var i = 0; i < f[1]; i++) a.push(i < f[0]); return { b: f[1], o: a }; })).gold; },
      ready: function (r, d) { return d.cup > 0 && d.rows.every(function (q) { return q.b && q.o.some(Boolean); }); },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 24, 100, 76, 3, true), two = r.f.length > 1, size0 = Z = two ? 1.16 : 1.4, rolls = 0, last = '', run = null, fin = false, big = r.kind === 'build' ? r.ans : Math.max.apply(null, r.cups), CY = 97.5;
        var ROW = two ? [[40, 57.5], [62, 79.5]] : [[41, 65]], x0 = 13, WW = 74, free = function () { return X.started() && !X.won() && !run; }, C = function () { return GLASS[X.memo.kind] || GLASS[0]; };
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 72, h: 60, x: 50, y: 64, z: 13, label: 'A marble on its track', hand: [62, 70], onTap: function (n) { rolls = n; sound(['pop', 'ding', 'yes'][n - 1]); fx.boom(st, 'spark', [80, 20, 50][n - 1], [54, 72, 92][n - 1], { n: 12 + n * 6, colors: C() }); if (n === 3) fx.boom(st, 'star', 50, 90, { n: 24, colors: C() }); } });
        var kids = [], hold = function (sp) { kids.push(sp); return sp; }, doors = [[], []], sign = K.readout(X, 14, 92, 21, 11);

        // ---- the hands: sorters into rows, doors open and shut, a cup under the spout
        var setRow = function (i, b) { if (!free()) return; X.wave += 1; X.say(X.askFor()); d.rows[i] = { b: b, o: [] }; for (var j = 0; j < b; j++) d.rows[i].o.push(false); d.moved = true; last = 's' + i; sound('toot'); fx.shake(st, 0.6); fx.boom(st, 'dust', 50, ROW[i][1], { n: 16 }); doors[i].forEach(function (sp) { sp.remove(); }); doors[i] = []; for (j = 0; j < b; j++) door(i, j, b); };
        var door = function (i, j, b) { var w = WW / b; doors[i].push(X.g(st.sprite({ id: 'd' + i + '_' + j, html: '<div class="lk-hot"></div>', w: Math.max(9.6, w - 1), h: ROW[i][1] - ROW[i][0] + 2, x: x0 + (j + 0.5) * w, y: (ROW[i][0] + ROW[i][1]) / 2, z: 12, label: 'Trapdoor ' + (j + 1), tap: X.act(function () { if (run) return; d.rows[i].o[j] = !d.rows[i].o[j]; d.moved = true; last = 'd' + i + '_' + j; sound(d.rows[i].o[j] ? 'pop' : 'chop'); if (d.rows[i].o[j]) fx.boom(st, 'spark', x0 + (j + 0.5) * w, ROW[i][1], { n: 7, colors: ['#ffe08a', '#ffffff'] }); }) }))); };
        ROW.forEach(function (R0, i) { var z = st.zone({ id: 'row' + i, x: x0, y: R0[0] - 1, w: WW, h: R0[1] - R0[0] + 2, look: 'ghost', showLabel: false, label: 'Sorter place ' + (i + 1), layout: 'free', accepts: 'sorter', onDrop: function (sp) { sp.home(); setRow(i, sp.value); X.draw(); } }); z.el.style.boxShadow = 'none'; });
        var tray = r.kind === 'cup', ns = r.sorters.length, sw = tray ? 15 : 22, sx = function (i) { return tray ? 9.5 + i * (sw + 0.6) : 50 + (i - (ns - 1) / 2) * (sw + 3); };
        r.sorters.forEach(function (b, i) { var s = '', j, w = 14 / b, a = P.grad(['#f0c18c', '#c98a52']); for (j = 0; j <= b; j++) s += D.rect(1 + j * w - 0.5, 2.4, 1, 9, '#8a5528', 0.3); s = a.def + D.rect(0, 0.4, 16, 2.6, a.url, 0.8, 'stroke="#7a4a2a" stroke-width=".3"') + s + D.rect(0.5, 11, 15, 1.2, '#8a5528', 0.4); for (j = 0; j < b; j++) s += D.circ(1 + (j + 0.5) * w, 8.8, Math.min(1.5, w * 0.36), C()[0]);
          hold(X.g(still(st.sprite({ id: 's' + b, html: '<div class="lk-key" style="font-size:' + (tray ? 5.4 : 4) + 'cqw;align-items:end;padding-bottom:' + (tray ? 0.6 : 1) + 'cqw"><svg viewBox="-1 -.4 18 13" style="position:absolute;left:6%;top:4%;width:88%;height:64%">' + s + '</svg><span' + (tray ? ' style="padding:0 .9cqw;background:#fffaf0;border-radius:1cqw;line-height:1.05">' + b : ' style="white-space:nowrap">' + b + ' chutes') + '</span></div>', w: sw, h: 15, x: sx(i), y: 110, z: 14, drag: true, kind: 'sorter', value: b, label: 'A sorter with ' + b + ' chutes', tap: function (sp) { st._pick(null); if (!free() || !sp.still()) return; setRow(d.rows[0].b && two && !d.rows[1].b ? 1 : 0, b); X.draw(); } })))); });
        if (tray) {
          // the two groups in the tray carry their names
          [['chutes', sx((ns - 1) / 2)], ['marbles in a cup', (ns > 3 ? 66 : 58.500) + 1 * ((ns > 3 ? 11 : 15) + 0.6)]].forEach(function (q) { hold(X.g(st.sprite({ html: '<div style="width:100%;height:100%;display:grid;place-items:center;font:600 4cqw/1 Fredoka,sans-serif;color:#fffaf0;text-shadow:0 .4cqw 0 #6b3d18,0 0 .8cqw #6b3d18">' + q[0] + '</div>', w: 34, h: 5, x: q[1], y: 120.4, z: 9, label: q[0] }))).el.style.pointerEvents = 'none'; });
          var zc = st.zone({ id: 'spot', x: 30, y: two ? 82 : 70, w: 40, h: two ? 17 : 29, look: 'ghost', showLabel: false, label: 'Under the spout', layout: 'free', accepts: 'cup', onDrop: function (sp) { sp.home(); setCup(sp.value); X.draw(); } }); zc.el.style.boxShadow = 'none';
          var setCup = function (n) { if (!free()) return; X.wave += 1; X.say(X.askFor()); d.cup = n; d.moved = true; last = 'k'; sound('ding'); };
          r.cups.forEach(function (n, i) { var u = ns > 3 ? 11 : 15, cx = (ns > 3 ? 66 : 58.500) + i * (u + 0.6); hold(X.g(still(st.sprite({ id: 'k' + n, html: '<div class="lk-key" style="font-size:5.4cqw;align-items:end;padding-bottom:.6cqw"><svg viewBox="0 0 14 9" style="position:absolute;left:10%;top:6%;width:80%;height:56%">' + D.path('M2 .8l1.200 6.400q.2 1 1.200 1h5.200q1 0 1.200 -1l1.200 -6.400', 'rgba(255,214,90,.5)', 'stroke="#e0a63c" stroke-width="1"') + '</svg><span>' + n + '</span></div>', w: u, h: 15, x: cx, y: 110, z: 14, drag: true, kind: 'cup', value: n, label: 'A cup for ' + n + ' marbles', tap: function (sp) { st._pick(null); if (!free() || !sp.still()) return; setCup(n); X.draw(); } })))); });
        }

        // ---- the run. Every marble gets its own way, all planned before the first one drops
        var chx = function (i, c) { return x0 + (c + 0.5) * WW / d.rows[i].b; }, last1 = ROW[ROW.length - 1][1], pile = function (i, c, q) { var w = WW / d.rows[i].b; return rest(q, Math.max(1, Math.min(5, Math.floor((w - 1.8) / (2.9 * Z)))), chx(i, c), ROW[i][1] - 0.2); };
        var spill = function (q) { return [q % 2 ? 92 - Math.floor(q / 2) * 2.95 * Z : 28.5 + Math.floor(q / 2) * 2.95 * Z, 97.6 - (Z - 1) * 1.4]; };
        var landing = function (m) { if (!m.gold) return pile(m.way.length - 1, m.way[m.way.length - 1], m.q); if (m.q < d.cup) return rest(m.q, shape(d.cup).cols, 50, CY); var s = spill(m.q - d.cup); return [s[0], s[1]]; };
        var way = function (m) { var p = 'M50 33', x = 50, y = 35.5; m.way.forEach(function (c, i) { var cx = chx(i, c); p += 'L' + x + ' ' + y + 'Q' + cx.toFixed(1) + ' ' + (ROW[i][0] - 1.6) + ' ' + cx.toFixed(1) + ' ' + (ROW[i][0] + 3); x = 50; y = ROW[i][1] + 2.6; if (d.rows[i].o[c]) p += 'L' + cx.toFixed(1) + ' ' + ROW[i][1] + 'L50 ' + y; }); var e = landing(m); if (m.gold && m.q >= d.cup) { var z = shape(d.cup), dir = (m.q - d.cup) % 2 ? 1 : -1; p += 'L50 ' + (CY - z.h - 2) + 'q' + dir * (z.w / 2 + 3) + ' -5 ' + dir * (z.w / 2 + 4) + ' ' + (z.h + 1.5); } else if (m.gold) p += 'L50 ' + (CY - shape(d.cup).h - 1); return p + 'L' + e[0].toFixed(2) + ' ' + e[1].toFixed(2); };
        var release = function (then) {
          var m = sim(r.n, d.rows), gap = Math.max(70, Math.min(150, 2400 / r.n)), sec = two ? 1.7 : 1.35, c = C(), total = r.n * gap + sec * 1000 + 150, body = '', i; fin = false; if (fx.calm) { run = m; fin = true; X.draw(); then(m); return; }
          for (i = 0; i < r.n; i++) body += '<g opacity="0"><set attributeName="opacity" to="1" begin="' + (i * gap / 1000).toFixed(2) + 's" fill="freeze"/><animateMotion dur="' + (sec * (m.path[i].gold ? 1 : 0.55 + 0.35 * (m.path[i].way.length - 1))).toFixed(2) + 's" begin="' + (i * gap / 1000).toFixed(2) + 's" fill="freeze" calcMode="linear" path="' + way(m.path[i]) + '"/>' + marble(c) + '</g>';
          run = m; run.svg = machine(true) + body + front(); var got = 0; m.path.forEach(function (q, z) { X.sk.after(z * gap + 120, function () { if (run === m) sound('tick'); }); if (q.gold) X.sk.after(z * gap + sec * 960, function () { if (run !== m) return; got += 1; sound(got > d.cup ? 'chop' : 'pop'); sign.set(got, 'in the cup', 5.4); if (got === d.cup + 1) { fx.boom(st, 'splash', 50, CY - 10, { n: 18, colors: c }); } }); });
          X.sk.after(total, function () { if (run !== m) return; fin = true; X.draw(); then(m); }); X.draw();
        };

        // ---- the machine
        var machine = function (going) {
          var b = P.grad(['#f6d9ae', '#e3b57c', '#cf9a5c']), w = P.grad(['#a86b38', '#8a5528']), s = b.def + w.def, i, j, lab = X.teach >= 2 || X.help; s += D.rect(5, 26, 90, 74, 'rgba(60,30,8,.3)', 5) + D.rect(4, 25, 92, 74.5, b.url, 5, 'stroke="#8a5528" stroke-width="1"'); for (i = 0; i < 6; i++) s += D.path('M7 ' + (33 + i * 12) + 'q30 -2 52 .6t34 -.6', 'none', 'stroke="#b97a42" stroke-width=".35" opacity=".5"');
          s += P.gear(90.6, 34, 4.6, '#e0a63c', going ? 'class="k-spin" style="animation-duration:1.200s"' : '') + P.gear(9.400, 34, 4.6, '#e0a63c', going ? 'class="k-spin" style="animation-duration:1.200s;animation-direction:reverse"' : '');
          // little bells: one more rings for every machine that works
          for (i = 0; i < X.total; i++) { var bx = i % 2 ? 72 + (i - 1) * 3 : 28 - i * 3; s += D.path('M' + (bx - 2.2) + ' 33.400q.6 -1 .6 -2.800 0 -2 1.600 -2t1.600 2q0 1.800 .6 2.800z', i < X.memo.wins ? '#ffd23f' : '#c9ab84', 'stroke="#8a5528" stroke-width=".35"') + D.circ(bx, 34, 0.6, '#8a5528'); }
          s += D.path('M31 25.500h38l-14 10.500h-10z', w.url, 'stroke="#6b3f1c" stroke-width=".5"');
          ROW.forEach(function (q, k) {
            var row = d.rows[k], f = r.f[k], y0 = q[0], y1 = q[1]; s += D.rect(x0 - 1.4, y0 - 0.6, WW + 2.8, y1 - y0 + 1.6, '#7a4a2a', 1.6) + D.rect(x0, y0 + 0.4, WW, y1 - y0 - 0.6, '#4d2c16', 1);
            if (!row.b) { s += D.rect(x0 + 2, y0 + 2, WW - 4, y1 - y0 - 4, 'rgba(255,240,210,.12)', 2, 'stroke="#ffe3b8" stroke-width=".6" stroke-dasharray="2.200 1.500" class="k-glow"') + K.txt(two || r.kind === 'cup' ? 46 : 50, (y0 + y1) / 2 + 1.6, (two ? k + 1 + '. ' : '') + 'drop a sorter here', 4.6, '#ffe3b8') + (r.kind === 'cup' && (X.teach >= 1 || X.help) ? D.rect(x0 + WW - 13, (y0 + y1) / 2 - 6, 9, 12, '#fffaf0', 1.6) + D.frac(x0 + WW - 8.5, (y0 + y1) / 2 - 0.8, f[0], f[1], 4.6, '#c2410c') : ''); }
            for (j = 0; j < row.b; j++) { var cw = WW / row.b, cx = x0 + (j + 0.5) * cw, op = row.o[j]; s += '<g ' + (last === 's' + k && !fx.calm && !going ? 'class="k-pop" style="animation-delay:' + j * 0.05 + 's"' : '') + '>' + D.rect(cx - cw / 2 + 0.7, y0 + 0.9, cw - 1.4, y1 - y0 - 1.6, op ? '#8f5f34' : '#5f3a1e', 0.8) + (j ? D.rect(cx - cw / 2 - 0.7, y0 - 0.4, 1.4, y1 - y0 + 0.8, '#e9b97f', 0.6) : '');
              s += op ? '<g ' + (last === 'd' + k + '_' + j && !fx.calm && !going ? 'class="k-pop"' : '') + '>' + D.rect(cx - cw / 2 + 0.6, y1 - 4.4, 1.1, 5.4, '#ffd23f', 0.5) + D.rect(cx + cw / 2 - 1.7, y1 - 4.4, 1.1, 5.4, '#ffd23f', 0.5) + D.arrow(cx, y1 - 6.4, cx, y1 - 0.6, '#ffe27a', 1) + '</g>' : D.rect(cx - cw / 2 + 0.7, y1 - 1.3, cw - 1.4, 1.6, '#e8413c', 0.6); s += '</g>'; if (!going && !fin) s += K.txt(cx, y0 + 6.2, op ? 'open' : 'shut', Math.min(3.4, cw * 0.24), op ? '#ffe27a' : '#d9b08a'); }
            // the slide under a row brings everything that goes on back to the middle
            s += D.path('M' + (x0 - 1) + ' ' + (y1 + 1.4) + 'L47.600 ' + (y1 + 3.8) + 'v.8h4.800v-.8L' + (x0 + WW + 1) + ' ' + (y1 + 1.4), 'none', 'stroke="#8a5528" stroke-width="1.200"');
          });
          if (d.cup) { s += cup(50, CY, d.cup, null, last === 'k' && !fx.calm && !going ? 'class="k-pop"' : ''); if (!going && !fin) s += K.txt(50 + shape(d.cup).w / 2 + 3, CY - 1.4, 'holds ' + d.cup, 4, '#7a3d0c', 'start'); } else s += D.rect(34, two ? 86 : 76, 32, two ? 11 : 18, 'rgba(255,240,210,.35)', 2.4, 'stroke="#8a5528" stroke-width=".6" stroke-dasharray="2 1.400"') + K.txt(50, two ? 93 : 86.500, 'which cup?', 4.2, '#8a5528');
          return s;
        }, front = function () { return ''; };
        return {
          draw: function () {
            var s = '', i, on = X.started(), c = C(); kids.forEach(function (sp) { if (on) { if (X.won() || run) sp.hide(); else sp.show(); } }); doors.forEach(function (l) { l.forEach(function (sp) { if (run || X.won()) sp.hide(); else sp.show(); }); });
            if (!on) { // a zigzag track and one marble
              var pts = [[18, 42], [82, 54], [18, 72], [50, 90]], bd = P.grad(['#f6d9ae', '#cf9a5c']); s += bd.def + D.rect(6, 28, 88, 70, bd.url, 5, 'stroke="#8a5528" stroke-width="1"'); [[12, 45, 86, 57], [88, 63, 14, 75], [12, 81, 48, 93]].forEach(function (l) { s += D.line(l[0], l[1], l[2], l[3], '#7a4a2a', 3) + D.line(l[0], l[1] - 0.7, l[2], l[3] - 0.7, '#e9b97f', 1.1); }); s += cup(54, 97, 3); var p = pts[Math.min(3, rolls)];
              V.set(s + '<g transform="translate(' + p[0] + ' ' + p[1] + ') scale(3.200)"><g class="' + (X.step() === 1 ? 'k-bob' : '') + '">' + marble(c) + '</g></g>'); return; }
            if (run && !fin) { V.set(run.svg); return; }
            s = machine(false);
            if (run && fin) {
              run.path.forEach(function (m) { var e = landing(m); s += put(e[0], e[1], c); }); ROW.forEach(function (q, k) { run.seen[k].forEach(function (v, j) { s += D.text(chx(k, j), q[0] + 6, v, 5.4, d.rows[k].o[j] ? '#c2410c' : '#5a2f12', 'middle', '#fff3d6'); }); });
            } else { // the marbles that wait lie in the funnel: a short row at the tip, longer ones on top
              var left = r.n, hy = 34.2, gap = 2.65 * Z; while (left > 0) { var m = Math.min(left, Math.max(1, Math.floor((8 + 28 * (36 - hy) / 10.5) / gap))); for (i = 0; i < m; i++) s += put(50 + (i - (m - 1) / 2) * gap, hy, c); left -= m; hy -= gap * 0.88; } }
            V.set(s); if (!run) sign.set(r.n, 'marbles', 5.4); else if (fin) sign.set(run.gold, 'of ' + r.n, 5.4);
          },
          point: function () {
            if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || run) return null; for (var i = 0; i < r.f.length; i++) { var f = r.f[i], w = d.rows[i]; if (w.b !== f[1]) return [sx(r.sorters.indexOf(f[1])), 112]; var n = w.o.filter(Boolean).length, j; if (n !== f[0]) for (j = 0; j < w.b; j++) if (w.o[j] === (n > f[0])) return [chx(i, j), ROW[i][1] - 6]; } return d.cup === r.ans ? null : [(ns > 3 ? 66 : 58.500) + r.cups.indexOf(r.ans) * (ns > 3 ? 11.6 : 15.6), 112];
          },
          miss: function () {
            X.say('Here they come!'); release(function (m) {
              fx.shake(st, 1); X.say(!m.fair ? 'Not fair! The chutes got different piles.' : r.kind === 'cup' && m.gold !== r.ans ? 'That machine sent ' + m.gold + '. Look at the doors again.' : m.gold > d.cup ? 'It runs over! ' + m.gold + ' marbles, but room for ' + d.cup + '.' : 'Not full. ' + m.gold + ' marbles in a cup for ' + d.cup + '.');
              X.later(5200, function () { run = null; fin = false; X.say(X.askFor()); }); if (fx.calm) return; });
          },
          win: function () {
            X.say('Here they come!'); release(function (m) { var c = C(); X.say(['Full to the top! Tok tok tok!', 'Not one marble too many!', 'Click, clack, perfect!', 'Pico does a happy peck!', 'The best machine in the shop!'][X.index % 5]); sound('yes'); fx.punch(st, 50, 90, 1.08); fx.boom(st, 'star', 50, 88, { n: 30, colors: c.concat('#ffe27a') }); fx.boom(st, 'firework', 26, 44, { colors: c.concat('#ffffff') }); fx.boom(st, 'firework', 74, 44, { colors: c.concat('#ffffff') }); if (X.index === X.total - 1 && !X.demo) fx.finale(X, c.concat('#ffe27a')); });
          }
        };
      }
    });
  });
})();
