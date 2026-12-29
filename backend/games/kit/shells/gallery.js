/* Sidekick game shell: gallery. Art Gallery. It sits on core.js, look.js and pieces.js. See KIT.md, "Game shells".
   The child runs an art gallery. Every round a visitor wants a painting. If it is just right, the visitor loves it so much that it jumps INTO the painting,
   and the painting, visitor and all, goes up on the gallery wall. The child picks the paint: that changes the colors, never the math.
   Three stations, each with its own job for the hands:
     canvas   pull a paint roller over the canvas: to the right it gets wider, down it rolls row after row. One pull makes the whole block of squares.
              cols, rows (the canvas), ans, trap (how many squares), block: [3, 4] (3 wide, 4 tall: then the shape counts, too, and ans is 12).
              Show it: the visitor claps its gold frame on. A square without paint is a hole, and the visitor looks through it.
     till     the painting is ready and costs 1¢ a square. Take coins out of the purse and lay them on it: a 5¢ coin turns into pennies for 5 squares.
              coins: [10, 5, 5, 1, 1, 1], ans: 15, trap: 8, block: [3, 5] (the squares of the painting), unit ('¢').
              Without help the pennies only hop on when the visitor looks: squares without a penny stay bare.
     mirror   paint the other half of a butterfly print. cols (even), rows, pattern: [[col, row], ...] on the left half. Show it: the paper folds on the red line.
   Teaching fades. teach 2 (round 1) and 1: the block says how wide and how tall it is, every row how many squares there are so far (3, 6, 9, 12), and pennies hop on at once. After that nothing, until a miss.
   Round keys: station and its keys, ask (what the visitor says), teach, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), paints (some of 'sunset', 'ocean', 'garden', 'night', 'berry', 'lemon'), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, str = K.str, nice = K.nice, sound = K.sound, subset = K.subset, INK = '#4a2413';
  var f = function (v) { return Math.round(v * 100) / 100; }, lim = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, ease = function (k) { k = lim(k, 0, 1); return k * k * (3 - 2 * k); };
  var num = function (v) { return typeof v === 'number' && isFinite(v); }, whole = function (v) { return num(v) && v % 1 === 0; }, n1 = function (n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); };
  var PAINT = { sunset: ['🌅', '#ff9a4d', '#e8702a'], ocean: ['🌊', '#3fa3e0', '#1f78b8'], garden: ['🌷', '#6cc25a', '#429a3c'], night: ['🌙', '#7a6be0', '#5243b5'], berry: ['🍓', '#f2648c', '#cc3b68'], lemon: ['🍋', '#ffd43b', '#e0a714'] }, NAMES = Object.keys(PAINT), GUESTS = ['🦊', '🐼', '🦁', '🐨', '🐯', '🐸'], n0 = 0;

  // a painting that is alive. The visitor lives in it once it has jumped in
  var living = function (name, x, y, w, h, guest, more) {
    n0 += 1; var id = 'gl' + n0, s = '<clipPath id="' + id + '"><rect x="' + f(x) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(h) + '"/></clipPath><g clip-path="url(#' + id + ')" ' + (more || '') + '>', g, m = Math.min(w, h), i, up = y + h * 0.62;
    if (name === 'ocean') { g = P.grad(['#bff0ff', '#6cc8f2', '#2f8fd0']); s += g.def + D.rect(x, y, w, h, g.url); for (i = 0; i < 4; i++) s += D.path('M' + f(x - 2) + ' ' + f(up + i * h * 0.1) + 'q' + f(w * 0.13) + ' ' + f(-h * 0.07) + ' ' + f(w * 0.26) + ' 0t' + f(w * 0.26) + ' 0t' + f(w * 0.26) + ' 0t' + f(w * 0.3) + ' 0V' + f(y + h) + 'H' + f(x - 2) + 'z', ['#4fb3e6', '#3a9bd6', '#2a82c0', '#1f6ba6'][i]); s += P.fish(x + w * 0.8, y + h * 0.5, m * 0.02, '#ff9f43', true) + D.circ(x + w * 0.18, y + h * 0.2, m * 0.1, '#fff6c0'); }
    else if (name === 'garden') { g = P.grad(['#c8f2ff', '#eafbd0']); s += g.def + D.rect(x, y, w, h, g.url) + D.circ(x + w * 0.8, y + h * 0.2, m * 0.12, '#ffd95c') + D.path('M' + f(x) + ' ' + f(up) + 'q' + f(w * 0.3) + ' ' + f(-h * 0.16) + ' ' + f(w * 0.6) + ' 0t' + f(w * 0.4) + ' 0V' + f(y + h) + 'H' + f(x) + 'z', '#7cc95e'); for (i = 0; i < 5; i++) s += P.flower(x + w * (0.1 + i * 0.2), y + h * (i % 2 ? 0.98 : 0.86), m * 0.032, ['#ff7aa2', '#ffd23f', '#b388eb'][i % 3]); }
    else if (name === 'night') { g = P.grad(['#20276b', '#4c4aa8', '#8f7ad0']); s += g.def + D.rect(x, y, w, h, g.url); for (i = 0; i < 14; i++) s += D.circ(x + w * ((i * 0.618 + 0.1) % 1), y + h * 0.6 * ((i * 0.37 + 0.2) % 1), m * (i % 3 ? 0.012 : 0.022), '#fff6d0'); s += P.moon(x + w * 0.76, y + h * 0.24, m * 0.12) + D.path('M' + f(x) + ' ' + f(up) + 'q' + f(w * 0.25) + ' ' + f(-h * 0.2) + ' ' + f(w * 0.5) + ' 0t' + f(w * 0.5) + ' 0V' + f(y + h) + 'H' + f(x) + 'z', '#2c2f7a'); }
    else if (name === 'berry') { g = P.grad(['#ffe3ee', '#ffb3cf']); s += g.def + D.rect(x, y, w, h, g.url); for (i = 0; i < 7; i++) s += D.pic('🍓', x + w * ((i * 0.618 + 0.12) % 1), y + h * ((i * 0.39 + 0.1) % 0.62), m * 0.16); s += D.path('M' + f(x) + ' ' + f(up) + 'q' + f(w * 0.25) + ' ' + f(-h * 0.12) + ' ' + f(w * 0.5) + ' 0t' + f(w * 0.5) + ' 0V' + f(y + h) + 'H' + f(x) + 'z', '#f2648c'); }
    else if (name === 'lemon') { g = P.grad(['#fff9d6', '#ffe98a']); s += g.def + D.rect(x, y, w, h, g.url); for (i = 0; i < 9; i++) s += D.poly([[x + w * 0.78, y + h * 0.22], [x + w * 0.78 + w * 2 * Math.cos(i * 0.7), y + h * 0.22 + w * 2 * Math.sin(i * 0.7)], [x + w * 0.78 + w * 2 * Math.cos(i * 0.7 + 0.35), y + h * 0.22 + w * 2 * Math.sin(i * 0.7 + 0.35)]], '#ffd43b', 'opacity=".45"'); s += D.pic('🍋', x + w * 0.78, y + h * 0.22, m * 0.3) + D.path('M' + f(x) + ' ' + f(up) + 'h' + f(w) + 'V' + f(y + h) + 'H' + f(x) + 'z', '#f2b632'); }
    else { g = P.grad(['#ff8f5a', '#ffc06b', '#ffe6a0']); s += g.def + D.rect(x, y, w, h, g.url) + D.circ(x + w * 0.72, y + h * 0.5, m * 0.2, '#fff3c0') + D.circ(x + w * 0.72, y + h * 0.5, m * 0.15, '#ffd23f') + D.path('M' + f(x) + ' ' + f(up) + 'q' + f(w * 0.25) + ' ' + f(-h * 0.05) + ' ' + f(w * 0.5) + ' 0t' + f(w * 0.5) + ' 0V' + f(y + h) + 'H' + f(x) + 'z', '#e0637a') + D.path('M' + f(x) + ' ' + f(y + h * 0.8) + 'q' + f(w * 0.25) + ' ' + f(-h * 0.06) + ' ' + f(w * 0.5) + ' 0t' + f(w * 0.5) + ' 0V' + f(y + h) + 'H' + f(x) + 'z', '#b8476e'); }
    return s + (guest ? '<g class="k-bob">' + D.pic(guest, x + w * 0.42, y + h - m * 0.27, m * 0.56) + '</g>' : '') + '</g>';
  };
  // a gold frame around a box
  var gold = function (x, y, w, h, t) { var g = P.grad(['#ffe9a6', '#e8b13e', '#b9781f']); return g.def + '<path fill-rule="evenodd" d="M' + f(x - t) + ' ' + f(y - t) + 'h' + f(w + 2 * t) + 'v' + f(h + 2 * t) + 'h' + f(-w - 2 * t) + 'zM' + f(x) + ' ' + f(y) + 'v' + f(h) + 'h' + f(w) + 'v' + f(-h) + 'z" fill="' + g.url + '" stroke="#8f5a17" stroke-width="' + f(t * 0.16) + '" stroke-linejoin="round"/>' + [[x - t / 2, y - t / 2], [x + w + t / 2, y - t / 2], [x - t / 2, y + h + t / 2], [x + w + t / 2, y + h + t / 2]].map(function (q) { return D.circ(q[0], q[1], t * 0.36, '#fff3c4', 'stroke="#b9781f" stroke-width="' + f(t * 0.12) + '"'); }).join(''); };

  K.look('gallery', { world: 'sky|none|0||pluck|5', host: '🦊', fx: 'splash', art: function (p) {
    // a museum hall in the evening: a deep green wall, gold rail, warm spots, a shiny floor
    var T = p.T, y = p.top, w = P.grad(['#1f5a58', '#2f7f79', '#3d948b']), b = P.grad(['#f3dcc0', '#d9b48c']), fl = P.grad(['#b5713f', '#8a4f2a']), s = w.def + b.def + fl.def, i, k;
    s += '<rect width="100" height="' + T + '" fill="' + w.url + '"/>'; for (i = 0; i < 9; i++) for (k = 0; k < 12; k++) s += D.path('M' + f(3 + i * 12 + (k % 2) * 6) + ' ' + f(4 + k * 9) + 'q2.200 2.400 0 4.800q-2.200 -2.400 0 -4.800z', '#8fd0c4', 'opacity=".12"');
    s += D.rect(0, y + 25, 100, 1.2, '#e8b13e') + D.rect(0, y + 26.2, 100, 0.5, '#8f5a17', 0, 'opacity=".5"') + D.rect(0, 20, 100, 0.9, '#e8b13e', 0, 'opacity=".8"');
    [14, 50, 86].forEach(function (x) { s += D.poly([[x - 1.6, 21], [x + 1.6, 21], [x + 15, y + 60], [x - 15, y + 60]], '#fff2c4', 'opacity=".13"') + D.path('M' + (x - 2.2) + ' 20h4.400l-1 3.200h-2.400z', '#3a2a20'); });
    s += D.path('M3 6h8v13h-8z', '#fff6e4') + gold(3, 6, 8, 13, 1.1) + D.circ(7, 11, 2.4, '#ff9a4d') + D.rect(3, 14, 8, 5, '#3fa3e0') + gold(88, 5, 9, 11, 1.1) + D.rect(88, 5, 9, 11, '#fff6e4') + D.poly([[88, 16], [92, 8], [97, 16]], '#6cc25a') + D.circ(95, 7.6, 1.2, '#ffd23f');
    s += D.rect(0, y + 88, 100, 9, b.url) + D.rect(0, y + 88, 100, 1.1, '#fff3df') + D.rect(0, y + 96.4, 100, 1, '#9a6a3e') + D.rect(0, y + 97, 100, T, fl.url); for (i = 0; i < 9; i++) s += D.line(i * 14 - 6, y + 97.4, i * 17 - 18, T, '#6e3d1e', 0.35, 'opacity=".6"'); for (i = 0; i < 3; i++) s += D.line(0, y + 102 + i * 8, 100, y + 102 + i * 8, '#6e3d1e', 0.3, 'opacity=".5"');
    return s + D.oval(50, y + 104, 44, 6, '#ffe9b8', 'opacity=".22"');
  } });

  S.shell.add('gallery', function (spec) {
    var menu = NAMES.filter(function (p) { return !Array.isArray(spec.paints) || spec.paints.indexOf(p) >= 0; }); if (!menu.length) fail('gallery', '`paints` must name sunset, ocean, garden, night, berry or lemon');
    var LIVE = null, EASY = false, B = function (r) { return r.block; };
    var cfg = {
      picks: menu.map(function (p) { return PAINT[p][0]; }), pickLabel: 'Use this paint', lines: ['Welcome to your gallery! Pick a paint.', 'Splat! Throw paint. Tap 3 times.'], intro: 'Pick a paint. Splat!', hostLabel: 'The visitor', host: function (G) { return GUESTS[G.index % 6]; }, emoji: '🖼️', done: 'Your gallery is full!', last: 'Last visitor. You can do it!', askSize: 4.2, cheerAt: [50, 60], finale: 5400,
      star: function () { return '⭐'; },
      read: function (o, name) {
        if (['canvas', 'mirror', 'till'].indexOf(o.station) < 0) fail('gallery', name + ' needs a `station`: canvas, mirror or till'); if (o.ask == null) fail('gallery', name + ' needs an `ask`'); var b = Array.isArray(o.block) && o.block.length === 2 && whole(o.block[0]) && whole(o.block[1]) && o.block[0] > 0 && o.block[1] > 0 ? o.block : null, solo = /^the last round/.test(name);
        if (o.block != null && !b) fail('gallery', name + ' needs `block`: [wide, tall]');
        if (o.station !== 'till' && (!whole(o.cols) || o.cols < 2 || o.cols > 8 || !whole(o.rows) || o.rows < 2 || o.rows > 6)) fail('gallery', name + ' needs `cols` from 2 to 8 and `rows` from 2 to 6');
        var r = { st: o.station, cols: o.cols, rows: o.rows, block: b, ans: o.ans, trap: o.trap, unit: o.unit != null ? str(o.unit) : '¢', coins: o.coins };
        if (o.station === 'canvas') {
          if (!whole(o.ans) || !whole(o.trap) || o.ans === o.trap || o.ans < 1 || o.trap < 1 || o.ans > o.cols * o.rows || o.trap > o.cols * o.rows) fail('gallery', name + ' needs `ans` and a different `trap` that fit on the canvas');
          if (b && (b[0] > o.cols || b[1] > o.rows || b[0] * b[1] !== o.ans)) fail('gallery', name + ': `block` must fit on the canvas, and `ans` is its number of squares'); if (solo && o.ans < 7) fail('gallery', name + ' is too easy to guess: use an answer of 7 squares or more');
        } else if (o.station === 'mirror') {
          if (o.cols % 2) fail('gallery', name + ' needs an even number of `cols`, so there is a middle line');
          if (!Array.isArray(o.pattern) || o.pattern.length < 2 || !o.pattern.every(function (p) { return Array.isArray(p) && whole(p[0]) && whole(p[1]) && p[0] >= 0 && p[0] < o.cols / 2 && p[1] >= 0 && p[1] < o.rows; })) fail('gallery', name + ' needs a `pattern` of 2 or more squares on the left half');
          if (o.pattern.every(function (p) { return o.pattern.some(function (q) { return q[1] === p[1] && q[0] === o.cols / 2 - 1 - p[0]; }); })) fail('gallery', name + ' has a pattern whose mirror picture is the same as sliding it over: use a lopsided one');
          r.pattern = o.pattern; r.want = keyOf(o.pattern.map(function (p) { return [o.cols - 1 - p[0], p[1]]; })); r.slid = keyOf(o.pattern.map(function (p) { return [p[0] + o.cols / 2, p[1]]; }));
        } else {
          if (!Array.isArray(o.coins) || o.coins.length < 3 || o.coins.length > 6 || !o.coins.every(function (v) { return num(v) && v > 0; })) fail('gallery', name + ' needs 3 to 6 `coins`');
          if (!num(o.ans) || !num(o.trap) || o.ans === o.trap || !subset(o.coins, o.ans) || !subset(o.coins, o.trap)) fail('gallery', name + ' needs coins that can add up to `ans`, and to a different `trap`'); if (solo && o.coins.indexOf(o.ans) >= 0) fail('gallery', name + ' can be won with one lucky coin: no single coin may equal the answer');
          if (b && (b[0] > 9 || b[1] > 6)) fail('gallery', name + ': a painting for sale is at most 9 wide and 6 tall');
        }
        return r;
      },
      like: function (r) { return r.st + (r.block ? ' block' : ''); },
      data: function (G) { return G.r.st === 'till' ? { n: 0, paid: [] } : { n: 0, cells: [] }; },
      say: function (G) { return { canvas: 'Pull the paint roller over the canvas.', till: 'Take coins out of the purse. Lay them on the painting.', mirror: 'Paint the other half with your finger.' }[G.r.st]; },
      action: function () { return 'Show it!'; },
      win: function (G) { var r = G.r, b = B(r); return b ? 'Sold! ' + n1(b[1], 'row') + ' of ' + b[0] + ' is ' + b[0] * b[1] + (r.st === 'till' ? r.unit : ' squares') + '.' : 'Sold!'; },
      why: function (G) { return G.r.st === 'mirror' ? 'That slid the picture over. A mirror flips it.' : B(G.r) ? 'Count one row. Then count all the rows.' : 'Read what the visitor asked for again.'; },
      how: function (G) {
        var r = G.r, b = B(r); if (r.st === 'canvas') return b ? ['Pull the roller to the right: ' + b[0] + ' wide.', { at: 1, say: 'Now roll it down: ' + b[1] + ' tall.' }] : ['Pull the roller over the canvas to paint squares.'];
        return r.st === 'till' ? ['Drag a coin onto the painting. Each square costs 1' + r.unit + '.', { at: 1, say: 'Go on until every square has its penny.' }] : ['The red line is a fold.', 'Paint the squares where the wet paint will land.'];
      },
      lesson: function (G) {
        var r = G.r, b = B(r), l = [], i, w; if (!b) return r.st === 'mirror' ? ['The red line is a mirror. Next to the line stays next to the line.', { at: 2, say: 'Far from the line stays far from the line.' }] : null; w = b[0]; for (i = 1; i <= b[1]; i++) l.push(i * w);
        if (r.st === 'canvas') return [w + ' wide: one row has ' + n1(w, 'square') + '.', { at: 1, say: b[1] + ' tall: ' + n1(b[1], 'row') + ' like that. Count by ' + w + '!' }, { at: b[1], say: l.join(', ') + '. ' + b[1] + ' × ' + w + ' = ' + r.ans + ', not ' + b[1] + ' + ' + w + '.' }];
        return [b[1] + ' rows. Every row has ' + n1(w, 'square') + '.', { at: 1, say: 'Count by ' + w + ': ' + l.join(', ') + '.' }, { at: subset(r.coins, r.ans).length, say: r.ans + ' squares, so ' + r.ans + r.unit + '. ' + b[1] + ' × ' + w + ' = ' + r.ans + '.' }];
      },
      steps: function (G, slip) {
        var r = G.r, L = G.live || {}, out = [], g, i, v = slip ? r.trap : r.ans;
        if (r.st === 'till') { var want = subset(r.coins, v), paid = L.paid || []; paid.forEach(function (i) { if (want.indexOf(i) < 0) out.push({ drag: 'k' + i, toXY: [COIN(r, i), 101] }); }); want.forEach(function (i) { if (paid.indexOf(i) < 0) out.push({ drag: 'k' + i, toXY: [50, 62] }); }); return out; }
        if (L.n) out.push({ tap: 'wipe' }); g = geo(r); var to = function (c, q) { return { drag: 'roller', toXY: [g.x + (c - 0.5) * g.c, g.y + (q - 0.5) * g.c] }; }, dab = function (c, q) { out.push({ tap: 'c' + c + '-' + q }); };
        if (r.st === 'mirror') { (slip ? r.slid : r.want).split(';').forEach(function (k) { k = k.split(','); dab(k[0], k[1]); }); return out; }
        var b = r.block; if (!slip && b) { if (!G.demo) return out.concat([to(b[0], b[1])]); if (EASY) return out.concat([to(b[0], 1), to(b[0], b[1])]); for (i = 1; i <= b[1]; i++) out.push(to(b[0], i)); return out; }
        // the slip: along the top and down the side, 3 + 4
        if (slip && b && b[0] + b[1] === v && b[1] < r.rows) { out.push(to(b[0], 1)); for (i = 1; i <= b[1]; i++) dab(0, i); return out; }
        var full = Math.floor(v / r.cols), rest = v % r.cols; if (full) out.push(to(r.cols, full)); for (i = 0; i < rest; i++) dab(i, full); return out;
      },
      check: function (r, d) { return r.st === 'till' ? Math.abs(d.n - r.ans) < 1e-9 : r.st === 'mirror' ? keyOf(d.cells) === r.want : r.block ? fits(d.cells, r.block) : d.cells.length === r.ans; },
      trap: function (r, d) { return r.st === 'mirror' ? keyOf(d.cells) === r.slid : Math.abs(d.n - r.trap) < 1e-9; }, ready: function (r, d) { return d.n > 0; },
      scene: function (X) { if (!X.demo) LIVE = X.memo; else if (LIVE) X.memo.kind = LIVE.kind; X.G.live = X.d; X.paint = function () { return menu[X.memo.kind % menu.length]; }; X.guest = GUESTS[X.index % 6]; return X.r.st === 'till' ? till(X) : canvas(X); }
    };
    // a lesson plays a sister round this game never asks. The variant of the last round is chosen here for that
    var rounds = Array.isArray(spec.rounds) ? spec.rounds : [], last = rounds.length - 1, used = rounds.slice(), alt = last >= 0 && rounds[last] && rounds[last].alt; if (Array.isArray(alt) && alt.length) { alt.forEach(function (x, j) { cfg.read(x, 'the last round, variant ' + (j + 1)); }); used[last] = S.pick(alt); }
    var one = menu.length === 1 ? { play: false } : {}, def = K.build('gallery', Object.assign({}, spec, one, { rounds: used }), cfg), def0 = def.demo, asked = rounds.concat(alt || []).map(function (q) { return String(q && q.station) + (q && q.block); });
    def.demo = function (i, easy) {
      EASY = !!easy; var o = used[i], b = o.block, v = null, n, D0; if (!b) return def0(i, easy);
      v = (o.station === 'till' ? [[4, 3], [2, 4], [4, 4], [6, 1]] : easy ? [[4, 2], [2, 3], [3, 3]] : [[4, 3], [3, 3], [5, 3], [2, 4]]).filter(function (l) { return asked.indexOf(o.station + l) < 0 && l[0] <= (o.cols || 9) && l[1] <= (o.rows || 6); })[0]; if (!v) return def0(i, easy);
      n = o.station === 'till' ? { station: 'till', block: v, coins: [10, 5, 5, 1, 1, 1], ask: v[0] + ' wide and ' + v[1] + ' tall. I pay 1' + (o.unit != null ? o.unit : '¢') + ' for every square!', ans: v[0] * v[1], trap: v[0] + v[1] } : { station: 'canvas', block: v, cols: o.cols, rows: o.rows, ask: 'My frame is ' + v[0] + ' wide and ' + v[1] + ' tall. Fill it!', ans: v[0] * v[1], trap: v[0] + v[1] }; if (o.unit != null && o.station === 'till') n.unit = o.unit; n.hint = 'Count one row, then all the rows.';
      D0 = K.build('gallery', Object.assign({}, spec, one, { rounds: used.map(function () { return n; }) }), cfg).demo(Math.min(i, last - 1), easy); D0.same = false; return D0;
    };
    return def;
  });

  var keyOf = function (cells) { return cells.map(function (p) { return p[0] + ',' + p[1]; }).sort().join(';'); };
  var bounds = function (cells) { var b = [99, 99, -1, -1]; cells.forEach(function (p) { b = [Math.min(b[0], p[0]), Math.min(b[1], p[1]), Math.max(b[2], p[0]), Math.max(b[3], p[1])]; }); return b; };
  var fits = function (cells, b) { if (cells.length !== b[0] * b[1]) return false; var q = bounds(cells); return q[2] - q[0] + 1 === b[0] && q[3] - q[1] + 1 === b[1]; };
  // where things are. The canvas: its top left corner x, y, and one square c
  var geo = function (r) { var c = Math.min(9.6, 74 / r.cols, 49 / r.rows); return { c: c, x: 51 - c * r.cols / 2, y: 68.500 - c * r.rows / 2, W: c * r.cols, H: c * r.rows }; };
  var COIN = function (r, i) { return 50 + (i - (r.coins.length - 1) / 2) * 15; };
  var mover = function (X) { var me = { job: 0 }; me.run = function (ms, step, done) { var mine = me.job; if (fx.calm) { step(1); if (done) done(); return; } var t0 = null, tick = function (t) { if (!X.stage.el.isConnected || mine !== me.job) return; if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / ms); step(k); if (k < 1) window.requestAnimationFrame(tick); else if (done) done(); }; window.requestAnimationFrame(tick); }; me.wait = function (ms, fn) { var mine = me.job; X.sk.after(ms, function () { if (mine === me.job && X.stage.el.isConnected) fn(); }); }; return me; };
  // the main button in the picture. In a lesson it shows as soon as there is something to check, so the hand has something to press
  var press = function (X, at, t, on) { X.go(at, t); var b = X.demo && X.stage.game && X.stage.game.checkButton; if (b) b.style.display = on ? 'block' : ''; };
  var holder = function (X, id, w, h, on, label) {
    var st = X.stage, sp = X.g(st.sprite({ id: id, html: '<div style="width:100%;height:100%;border-radius:40%;cursor:grab"></div>', w: w, h: h, x: 50, y: 50, z: 14, drag: 'free', label: label })), held = false, live = function () { return X.started() && !X.won() && !st.locked; };
    var end = function () { if (st.picked === sp) st._pick(null); if (!held) return; held = false; on.drop(sp.x, sp.y); X.draw(); st.changed(); };
    sp.el.addEventListener('pointermove', function () { if (!live() || !sp.el.classList.contains('sk-held')) return; if (!held) { held = true; on.grab(); } on.move(sp.x, sp.y); });
    sp.el.addEventListener('pointerup', function () { if (!held && live()) { if (st.picked === sp) st._pick(null); if (on.tap) on.tap(); return; } end(); }); sp.el.addEventListener('pointercancel', end);
    sp.el.addEventListener('keydown', function (e) { if (!live() || !on.key || !on.key(e.key)) return; e.preventDefault(); X.draw(); st.changed(); });
    return { sprite: sp, held: function () { return held; }, to: function (x, y) { sp.setHome(x, y); if (!sp.el.classList.contains('sk-held')) sp.moveTo(x, y, { jump: true }); } };
  };
  // the gallery wall with everything sold so far, each with its visitor in it
  var SLOT = function (X, i) { return 50 + (i - (X.total - 1) / 2) * Math.min(19, 92 / X.total); };
  var wall = function (X, hide) { var s = '', i, W = X.memo.wall || {}, q; for (i = 0; i < X.total; i++) { q = W[i]; var x = SLOT(X, i); if (q && i !== hide) { var k = Math.min(12.4 / q.w, 8.8 / q.h), w = q.w * k, h = q.h * k; s += gold(x - w / 2, 32.400 - h / 2, w, h, 1) + (q.svg ? '<g transform="translate(' + f(x - w / 2) + ' ' + f(32.4 - h / 2) + ') scale(' + f(k * 100) / 100 + ')">' + q.svg + '</g>' : living(q.p, x - w / 2, 32.4 - h / 2, w, h, q.g)); } else s += D.rect(x - 5.6, 28.400, 11.2, 8, 'rgba(0,30,30,.22)', 0.6, 'stroke="#e8b13e" stroke-width=".4" stroke-dasharray="1.200 1" opacity=".8"') + D.circ(x, 27.800, 0.6, '#ffe9a6'); } return s; };
  var easel = function (y1) { return D.line(33, y1, 20, 107, '#8a5530', 2.4) + D.line(67, y1, 80, 107, '#8a5530', 2.4) + D.line(50, y1 - 3, 50, 104, '#74452a', 2) + D.oval(50, 107, 36, 2, 'rgba(50,20,5,.3)'); };
  // everything that happens once a painting is right: the visitor cannot wait and jumps in, then it goes up on the wall. box: [x, y, w, h], show(guest) draws it
  var sold = function (X, M, box, rec, show) {
    var st = X.stage, cx = box[0] + box[2] / 2, cy = box[1] + box[3] / 2, m = Math.min(box[2], box[3]); if (!X.demo) { X.memo.wall = X.memo.wall || {}; X.memo.wall[X.index] = rec; }
    X.say('I love it! I want to live in it!'); fx.fly(st, X.guest, [12, 15], [box[0] + box[2] * 0.42, box[1] + box[3] - m * 0.27], { size: m * 0.6, high: 16, ms: 760, spin: 360, then: function () { show(true); sound('chop'); fx.boom(st, 'splash', cx, cy, { n: 24, colors: [PAINT[X.paint()][1], '#ffffff', PAINT[X.paint()][2]] }); } });
    M.wait(1250, function () { var sp = st.sprite({ html: '<div style="width:100%;height:100%;display:grid;place-items:center;font-family:Fredoka,sans-serif;font-weight:700;font-size:7.4cqw;color:#d6453c;border:.9cqw solid #d6453c;border-radius:2.2cqw;background:rgba(255,255,255,.92)">SOLD!</div>', w: 34, h: 12.5, x: cx, y: box[1] + 1, z: 30, turn: -9, label: 'Sold!' }); sp.el.style.pointerEvents = 'none'; sp.pop(); sound('ding'); fx.boom(st, 'coin', cx, cy, { n: 16 }); fx.punch(st, cx, cy, 1.05); X.sk.after(1500, function () { sp.remove(); }); });
    if (X.demo) return; M.wait(2350, function () { var pic = '<svg viewBox="' + [box[0] - 2, box[1] - 2, box[2] + 4, box[3] + 4].map(f).join(' ') + '" style="width:100%;height:100%">' + (rec.svg ? '<g transform="translate(' + f(box[0]) + ' ' + f(box[1]) + ')">' + rec.svg + '</g>' : living(rec.p, box[0], box[1], box[2], box[3], rec.g)) + gold(box[0], box[1], box[2], box[3], 1.4) + '</svg>'; show(false, true); fx.fly(st, '', [cx, cy], [SLOT(X, X.index), 32.4], { html: pic, size: 26, ms: 620, high: 6, then: function () { show(false, false, true); fx.boom(st, 'star', SLOT(X, X.index), 32, { n: 12 }); sound('pop'); } }); });
    if (X.solo) M.wait(3300, function () { X.say('A full gallery. Everybody moved in!'); fx.finale(X, ['#ffd23f', '#ff7aa2', '#7fd3ff', '#8fe08a']); });
  };
  // the warm-up: throw paint at an empty canvas
  var warmUp = function (X) {
    var W = K.view(X, 0, 26, 100, 98, 6, true), k0 = 0; if (!(X.gate && X.step() < 2)) return { off: function () {} };
    var draw = function (k) { var s = easel(44) + D.rect(21, 45, 58, 46, '#b98a55', 1) + D.rect(22, 46, 56, 44, '#fffdf7', 0.6), c = PAINT[X.paint()], i, spots = [[38, 62, 11], [62, 58, 12], [50, 76, 13]]; for (i = 0; i < k; i++) { var q = spots[i], j, d = ''; for (j = 0; j < 16; j++) { var a = j * 0.3927, r = q[2] * [0.95, 0.8, 1.02, 0.86, 0.78, 1.06, 0.84, 0.9][j % 8]; d += (j ? 'L' : 'M') + f(q[0] + r * Math.cos(a)) + ' ' + f(q[1] + r * Math.sin(a) * 0.86); } s += '<g' + (i === k - 1 ? ' class="k-pop"' : '') + '>' + D.path(d + 'z', c[1], 'stroke="' + c[1] + '" stroke-width="5"') + D.circ(q[0] + q[2] * 1.25, q[1] - q[2] * 0.5, 1.6, c[1]) + D.circ(q[0] - q[2] * 1.3, q[1] + q[2] * 0.4, 1.2, c[1]) + D.rect(q[0] - 1, q[1] + q[2] * 0.6, 2, 9, c[1], 1) + D.oval(q[0] - 3, q[1] - 4, 3, 1.4, '#ffffff', 'opacity=".45"') + '</g>'; } W.set(s); };
    draw(0); X.play({ html: '<div style="width:100%;height:100%;cursor:pointer"></div>', w: 56, h: 44, x: 50, y: 68, z: 14, label: 'The empty canvas. Tap it!', hand: [54, 74], onTap: function (k) { k0 = k; draw(k); var q = [[38, 62], [62, 58], [50, 76]][k - 1]; fx.boom(X.stage, 'splash', q[0], q[1], { n: 26, colors: [PAINT[X.paint()][1], PAINT[X.paint()][2], '#ffffff'] }); fx.shake(X.stage, 0.5); } });
    return { off: function () { W.set(''); }, redo: function () { draw(k0); } };
  };

  /* ------------------------------------------------------------ the canvas: a block of squares, or the other half of a print */
  var canvas = function (X) {
    var r = X.r, d = X.d, st = X.stage, M = mover(X), g = geo(r), mir = r.st === 'mirror', half = mir ? r.cols / 2 : 0, base = [], S0 = null, look = null, hand = null, spin = 0, swing = 0, gone = false, shown = 0, inside = false, up = false, b = r.block;
    var BACK = K.view(X, 0, 26, 100, 98, 3), MID = K.view(X, 0, 26, 100, 98, 4), TOP = K.view(X, 0, 26, 100, 98, 6), WARM = warmUp(X), help = function () { return X.teach >= 1 || X.help || X.won(); }, C = function () { return PAINT[X.paint()]; };
    var has = function (l, c, q) { return l.some(function (p) { return p[0] === c && p[1] === q; }); }, rect = function (s) { var l = [], c, q; if (!s) return l; for (q = Math.min(s[1], s[3]); q <= Math.max(s[1], s[3]); q++) for (c = Math.min(s[0], s[2]); c <= Math.max(s[0], s[2]); c++) l.push([c, q]); return l; };
    var merge = function () { var l = base.slice(); rect(S0).forEach(function (p) { if (!has(l, p[0], p[1])) l.push(p); }); return l; };
    var put = function () { var was = d.cells.length, rows = S0 ? Math.abs(S0[3] - S0[1]) : 0, l = merge(); if (keyOf(l) === keyOf(d.cells)) return; d.cells = l; d.n = l.length; d.moved = d.n > 0; if (S0 && rows !== spin) { sound('pop'); spin = rows; } else sound('tick'); if (help() && b && S0 && !base.length && d.n > was) fx.note(st, g.x + (Math.max(S0[0], S0[2]) + 1) * g.c - 1, g.y + (Math.max(S0[1], S0[3]) + 0.2) * g.c, d.n, '#fff3c4'); X.draw(); st.changed(); };
    var cell = function (x, y) { return [lim(Math.floor((x - g.x) / g.c), half, r.cols - 1), lim(Math.floor((y - g.y) / g.c), 0, r.rows - 1)]; };
    var calm = function () { M.job += 1; X.wave += 1; look = null; X.say(X.askFor()); };
    var toggle = function (c, q) { calm(); var on = has(d.cells, c, q); base = d.cells.filter(function (p) { return p[0] !== c || p[1] !== q; }); S0 = null; if (!on) { if (mir) base.push([c, q]); else S0 = [c, q, c, q]; } spin = -1; put(); };
    // every square is a button too, for keyboards and the robot
    for (var i = 0; i < r.cols * r.rows; i++) (function (c, q) { if (c >= half) K.hot(X, 'c' + c + '-' + q, g.x + (c + 0.5) * g.c, g.y + (q + 0.5) * g.c, g.c, g.c, 'Square ' + (c + 1) + ' in row ' + (q + 1), function () { toggle(c, q); }, 5); })(i % r.cols, Math.floor(i / r.cols));
    // a finger on the canvas: in the block it takes the roller again, next to it a new stroke starts. In a print it is a brush
    var mode = '', from = null, moved = false, at = [0, 0], tick = 0, begin = function (p) { calm(); at = p; moved = false; from = cell(p[0], p[1]); if (mir) { mode = has(d.cells, from[0], from[1]) ? 'off' : 'on'; brush(p); return; } if (S0 && has(rect(S0), from[0], from[1])) { mode = 'size'; return; } if (has(d.cells, from[0], from[1])) { mode = 'dab'; return; } base = d.cells.slice(); S0 = [from[0], from[1], from[0], from[1]]; spin = -1; mode = 'size'; moved = true; put(); };
    var brush = function (p) { var c = cell(p[0], p[1]), on = has(d.cells, c[0], c[1]); if (on === (mode === 'on')) return; base = mode === 'on' ? d.cells.concat([c]) : d.cells.filter(function (q) { return q[0] !== c[0] || q[1] !== c[1]; }); S0 = null; put(); };
    var pull = function (p) { hand = p; if (mir) { brush(p); return; } if (mode !== 'size' || !S0) return; var c = cell(p[0], p[1]); if (!moved && c[0] === from[0] && c[1] === from[1]) return; moved = true; if (c[0] === S0[2] && c[1] === S0[3]) { X.draw(); return; } S0 = [S0[0], S0[1], c[0], c[1]]; put(); };
    var lift = function () { hand = null; if (!mir && !moved && from) toggle(from[0], from[1]); mode = ''; from = null; X.draw(); st.changed(); };
    var el = K.touch(st, { x: g.x + half * g.c - 2, y: g.y - 2, w: g.W - half * g.c + 4, h: g.H + 4, z: 9, on: function () { return X.started() && !X.won(); }, start: function (p) { begin(p); }, value: function () { return -1; }, want: function (x, y) { at = [x, y]; tick += 1; return tick; }, set: function () { pull(at); } }); if (el) { el.addEventListener('pointerup', lift); el.addEventListener('pointercancel', lift); }
    var roller = mir ? null : holder(X, 'roller', 13, 13, { grab: function () { calm(); if (!S0) { base = d.cells.slice(); S0 = null; } from = [0, 0]; mode = 'size'; moved = true; sound('pop'); }, move: function (x, y) { hand = [x, y]; if (x < g.x - 3 || y < g.y - 3) { X.draw(); return; } var c = cell(x, y); if (!S0) S0 = [0, 0, c[0], c[1]]; else if (c[0] === S0[2] && c[1] === S0[3]) { X.draw(); return; } else S0 = [S0[0], S0[1], c[0], c[1]]; put(); }, drop: function () { hand = null; mode = ''; },
      tap: function () { X.wave += 1; sound('toot'); X.say('Squish! Now pull it.'); X.later(1500, function () { X.say(X.askFor()); }); },
      key: function (k) { var q = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[k]; if (!q) return false; calm(); S0 = S0 ? [S0[0], S0[1], lim(S0[2] + q[0], 0, r.cols - 1), lim(S0[3] + q[1], 0, r.rows - 1)] : [0, 0, 0, 0]; put(); return true; } }, 'The paint roller. Pull it over the canvas, or press the arrow keys.');
    var wipe = X.g(st.sprite({ id: 'wipe', emoji: '🧽', size: 11, x: 13, y: 114, z: 14, label: 'The sponge. It wipes the canvas clean.', tap: X.act(function (sp) { M.job += 1; look = null; if (!d.n) { sp.shake(); return; } fx.boom(st, 'bubble', 50, 70, { n: 22 }); base = []; S0 = null; d.cells = []; d.n = 0; d.moved = false; spin = 0; sound('chop'); sp.spin(); st.changed(); }) }));
    if (X.teach >= 1 && !X.demo) X.sk.every(1500, function () { swing += 1; if (X.started() && !X.won() && !look && !mode) X.draw(); });

    var box = function (c, q) { return [g.x + c * g.c, g.y + q * g.c]; }, square = function (c, q, col, o) { var p = box(c, q), k = g.c; return '<g' + (o || '') + '>' + D.rect(p[0] + 0.15, p[1] + 0.15, k - 0.3, k - 0.3, (c + q) % 2 ? P.mix(col, '#ffffff', 0.1) : col, 0.7) + D.path('M' + f(p[0] + k * 0.18) + ' ' + f(p[1] + k * 0.3) + 'q' + f(k * 0.3) + ' ' + f(-k * 0.16) + ' ' + f(k * 0.6) + ' 0', 'none', 'stroke="#ffffff" stroke-width="' + f(k * 0.09) + '" opacity=".4"') + '</g>'; };
    var rolled = function (x1, x2, y, c, park) { var gr = P.grad([P.light(c[1], 0.5), c[1], c[2]]), i, s = gr.def, sh = (spin * 1.7 + 0.2) % 2.2; s += D.path('M' + f(x2 + 0.6) + ' ' + f(y) + 'h2.200v5.400h-2.600v3', 'none', 'stroke="#8b96a5" stroke-width="1.100"') + D.rect(x2 - 1.1, y + 7.4, 3.2, 8, '#d8493a', 1.4, 'stroke="#9c2d22" stroke-width=".4"') + D.rect(x1 - 0.5, y - 2.4, x2 - x1 + 1, 4.8, gr.url, 1.6, 'stroke="' + c[2] + '" stroke-width=".4"'); for (i = x1 + 1 + sh; i < x2 - 0.6; i += 2.2) s += D.line(i, y - 1.4, i - 0.5, y + 1.4, '#ffffff', 0.3, 'opacity=".45"'); return park ? '<g class="k-bob">' + s + '</g>' : s; };
    var frameAt = function () { var q = bounds(d.cells); return [lim(q[0], 0, r.cols - b[0]), lim(q[1], 0, r.rows - b[1])]; };
    return {
      draw: function () {
        if (X.step() === 2) WARM.off(); else if (WARM.redo) WARM.redo(); var s = easel(g.y + 2) + D.rect(g.x - 2, g.y - 2, g.W + 4, g.H + 4, '#b98a55', 1.4) + D.rect(g.x - 2, g.y + g.H + 1.4, g.W + 4, 1.6, '#8a5a2e', 0.6), i, c, q, p, col = C(), won = X.won();
        if (!up) { s += D.rect(g.x, g.y, g.W, g.H, '#fffdf7'); for (i = 1; i < r.cols; i++) s += D.line(g.x + i * g.c, g.y, g.x + i * g.c, g.y + g.H, '#d9cdb8', 0.3); for (i = 1; i < r.rows; i++) s += D.line(g.x, g.y + i * g.c, g.x + g.W, g.y + i * g.c, '#d9cdb8', 0.3); } BACK.set(wall(X, gone || !won ? -1 : X.index) + s); s = '';
        var fold = look && look.fold != null ? look.fold : null; if (mir && !up && !won) r.pattern.forEach(function (p) { s += square(p[0], p[1], col[1]); });
        if (!up && !(won && (shown || mir))) d.cells.forEach(function (p) { s += square(p[0], p[1], col[1], look && look.out && has(look.out, p[0], p[1]) ? ' class="k-shake" style="animation-iteration-count:7"' : ''); });
        // the print folds over: the wet left half lands on the right half
        if (mir && fold != null && !won) { var mid = g.x + half * g.c; s += '<g transform="translate(' + f(mid) + ' 0) scale(' + f(fold) + ' 1) translate(' + f(-mid) + ' 0)">' + D.rect(g.x, g.y, half * g.c, g.H, '#fff6e2', 0, 'opacity=".55" stroke="#d6453c" stroke-width=".4"') + r.pattern.map(function (p) { return square(p[0], p[1], col[2], ' opacity=".9"'); }).join('') + '</g>'; }
        if (mir && !up) s += D.line(g.x + half * g.c, g.y - 3, g.x + half * g.c, g.y + g.H + 3, '#d6453c', 0.9, 'stroke-dasharray="2.200 1.800"');
        // live measures: how wide, how tall, and how many so far
        var q0 = d.n && S0 && !base.length ? [Math.min(S0[0], S0[2]), Math.min(S0[1], S0[3]), Math.max(S0[0], S0[2]), Math.max(S0[1], S0[3])] : null;
        if (q0 && !mir && !won && !look && help()) { p = box(q0[0], q0[1]); var e = box(q0[2] + 1, q0[3] + 1); s += D.path('M' + f(p[0] + 0.5) + ' ' + f(g.y - 3.6) + 'H' + f(e[0] - 0.5) + 'M' + f(g.x - 3.8) + ' ' + f(p[1] + 0.5) + 'V' + f(e[1] - 0.5), 'none', 'stroke="#ffe9a6" stroke-width=".7"') + D.circ((p[0] + e[0]) / 2, g.y - 3.6, 2.7, '#ffe9a6') + K.txt((p[0] + e[0]) / 2, g.y - 2.1, q0[2] - q0[0] + 1, 4.2, INK) + D.circ(g.x - 4, (p[1] + e[1]) / 2, 2.7, '#ffe9a6') + K.txt(g.x - 4, (p[1] + e[1]) / 2 + 1.5, q0[3] - q0[1] + 1, 4.2, INK);
          for (i = q0[1]; i <= q0[3]; i++) s += K.txt(e[0] - g.c * 0.5, g.y + (i + 0.64) * g.c, (i - q0[1] + 1) * (q0[2] - q0[0] + 1), g.c * 0.44, '#ffffff', 'middle', ' style="paint-order:stroke" stroke="' + col[2] + '" stroke-width="1.200"'); }
        MID.set(s); s = '';
        // the visitor's frame: holes to look through, and paint that sticks out
        if (look && look.frame) { p = box(look.frame[0], look.frame[1]); look.holes.forEach(function (h, k) { var z = box(h[0], h[1]); s += D.rect(z[0] + 0.3, z[1] + 0.3, g.c - 0.6, g.c - 0.6, '#3a2a3e', 0.6) + (k === Math.floor(look.holes.length / 2) ? '<g class="k-bob">' + D.pic(X.guest, z[0] + g.c / 2, z[1] + g.c / 2, g.c * 0.92) + '</g>' : k % 3 === 0 ? D.circ(z[0] + g.c * 0.35, z[1] + g.c * 0.45, g.c * 0.12, '#ffffff') + D.circ(z[0] + g.c * 0.65, z[1] + g.c * 0.45, g.c * 0.12, '#ffffff') + D.circ(z[0] + g.c * 0.37, z[1] + g.c * 0.47, g.c * 0.05, '#1b1020') + D.circ(z[0] + g.c * 0.67, z[1] + g.c * 0.47, g.c * 0.05, '#1b1020') : ''); }); look.out.forEach(function (h, k) { var z = box(h[0], h[1]); if (k % 2 === 0) s += D.rect(z[0] + g.c * 0.4, z[1] + g.c * 0.7, g.c * 0.2, g.c * 0.9, col[1], g.c * 0.1); }); s += '<g class="k-fall">' + gold(p[0], p[1], b[0] * g.c, b[1] * g.c, 1.9) + '</g>'; }
        if (won && !up && !mir && b) { p = box(look.at[0], look.at[1]); if (shown) { n0 += 1; var cl = '', w = b[0] * g.c, h = b[1] * g.c; for (i = 0; i < Math.min(shown, r.ans); i++) { q = Math.floor(i / b[0]); c = i % b[0]; cl += 'M' + f(p[0] + c * g.c) + ' ' + f(p[1] + q * g.c) + 'h' + f(g.c + 0.05) + 'v' + f(g.c + 0.05) + 'h' + f(-g.c - 0.05) + 'z'; } s += '<clipPath id="gr' + n0 + '"><path d="' + cl + '"/></clipPath>' + (shown < r.ans ? d.cells.map(function (z) { return square(z[0], z[1], col[1]); }).join('') : '') + '<g clip-path="url(#gr' + n0 + ')">' + living(X.paint(), p[0], p[1], w, h, inside ? X.guest : null) + '</g>'; } s += '<g' + (shown ? '' : ' class="k-fall"') + '>' + gold(p[0], p[1], b[0] * g.c, b[1] * g.c, 1.9) + '</g>'; }
        if (won && !up && !b) { if (mir) s += '<g transform="translate(' + f(g.x + g.W / 2) + ' 0) scale(' + f(look && look.flap || 1) + ' 1) translate(' + f(-g.x - g.W / 2) + ' 0)">' + r.pattern.concat(d.cells).map(function (z) { return square(z[0], z[1], col[1]); }).join('') + '</g>' + D.oval(g.x + g.W / 2, g.y + g.H / 2, 1.7, g.H * 0.4, '#5a3a22') + P.face(g.x + g.W / 2, g.y + g.H * 0.16, 0.7, 'happy') + D.path('M' + f(g.x + g.W / 2 - 0.6) + ' ' + f(g.y + g.H * 0.08) + 'q-1.500 -5 -5 -6M' + f(g.x + g.W / 2 + 0.6) + ' ' + f(g.y + g.H * 0.08) + 'q1.500 -5 5 -6', 'none', 'stroke="#5a3a22" stroke-width=".8"'); s += gold(g.x, g.y, g.W, g.H, 1.9); if (inside) s += '<g class="k-bob">' + D.pic(X.guest, g.x + g.W * 0.42, g.y + g.H - Math.min(g.W, g.H) * 0.27, Math.min(g.W, g.H) * 0.5) + '</g>'; }
        // the roller sits on the last row it painted
        if (!mir && !won && !(look && look.frame)) { if (S0) { var l = box(Math.min(S0[0], S0[2]), Math.max(S0[1], S0[3]) + 1), k = box(Math.max(S0[0], S0[2]) + 1, 0); s += rolled(l[0] + 0.3, k[0] - 0.3, l[1] - 0.4, col); } else if (hand) s += rolled(hand[0] - g.c / 2, hand[0] + g.c / 2, hand[1], col); else s += rolled(g.x + 0.3, g.x + g.c - 0.3, g.y + 0.5, col, true); }
        TOP.set(s); if (roller) { if (S0) roller.to(g.x + (S0[2] + 0.5) * g.c, g.y + (S0[3] + 0.5) * g.c); else roller.to(g.x + g.c * 0.6, g.y + 3); } if (won) wipe.hide(); press(X, [70, 114.500, 50, 12.500], 'Show it!', d.n > 0);
      },
      point: function () {
        if (look || mode || X.teach < 2 && d.n) return null; var go = swing % 2; if (mir) { var t = r.want.split(';').map(function (k) { return k.split(',').map(Number); }).filter(function (p) { return !has(d.cells, p[0], p[1]); })[0]; return t ? [g.x + (t[0] + 0.6) * g.c, g.y + (t[1] + 0.6) * g.c] : null; }
        if (!b || fits(d.cells, b)) return null; if (!S0 || base.length) return d.n ? [15, 117] : [g.x + (go ? Math.min(b[0], X.teach > 1 ? 9 : 2) - 0.5 : 0.5) * g.c, g.y + 3]; var w = S0[2] - S0[0] + 1; return [g.x + ((go && w !== b[0] ? b[0] : w) - 0.4) * g.c, g.y + ((go && w === b[0] ? b[1] : S0[3] - S0[1] + 1) - 0.4) * g.c];
      },
      picked: function () { sound('pop'); }, begin: function () { WARM.off(); X.draw(); },
      miss: function () {
        M.job += 1; fx.shake(st, 0.6);
        if (mir) { look = { fold: 1 }; M.run(900, function (k) { look.fold = 1 - 2 * ease(k); X.draw(); }, function () { sound('chop'); fx.boom(st, 'splash', g.x + g.W * 0.75, g.y + g.H / 2, { n: 20, colors: [C()[1], C()[2]] }); X.say('Squish! The wet paint lands somewhere else.'); }); M.wait(4200, function () { M.run(700, function (k) { if (!look) return; look.fold = -1 + 2 * ease(k); X.draw(); }, function () { look = null; X.say(X.askFor()); X.draw(); }); }); return; }
        if (!b) { X.say(d.n > r.ans ? 'Oh! That is more than I asked for.' : 'Hmm. That is less than I asked for.'); M.wait(3200, function () { X.say(X.askFor()); }); return; }
        var a = frameAt(), holes = [], out = [], c, q; for (q = 0; q < b[1]; q++) for (c = 0; c < b[0]; c++) if (!has(d.cells, a[0] + c, a[1] + q)) holes.push([a[0] + c, a[1] + q]); d.cells.forEach(function (p) { if (p[0] < a[0] || p[1] < a[1] || p[0] >= a[0] + b[0] || p[1] >= a[1] + b[1]) out.push(p); });
        look = { frame: a, holes: holes, out: out }; sound('chop'); fx.boom(st, 'dust', g.x + g.W / 2, g.y + g.H, { n: 12 }); X.say(holes.length ? 'Peekaboo! My frame has ' + n1(holes.length, 'hole') + '.' : 'Oops! ' + n1(out.length, 'square') + (out.length === 1 ? ' does' : ' do') + ' not fit in my frame.'); M.wait(4600, function () { look = null; X.say(X.askFor()); X.draw(); });
      },
      win: function () {
        M.job += 1; hand = null; sound('chop'); if (!b) { look = { flap: 1 }; if (mir) M.run(1200, function (k) { look.flap = 1 - 0.45 * Math.abs(Math.sin(k * 9.42)); X.draw(); }, function () { look.flap = 1; X.draw(); }); var W0 = g.W, svg = '<rect width="' + f(W0) + '" height="' + f(g.H) + '" fill="#fffdf7"/>' + (mir ? r.pattern.concat(d.cells) : d.cells).map(function (z) { return D.rect(z[0] * g.c, z[1] * g.c, g.c, g.c, C()[1]); }).join(''); M.wait(1250, function () { sold(X, M, [g.x, g.y, g.W, g.H], { w: g.W, h: g.H, p: X.paint(), g: X.guest, svg: svg }, over); }); return; }
        look = { at: frameAt() }; var p = box(look.at[0], look.at[1]), n = r.ans, gap = Math.min(70, 900 / n); for (var i = 1; i <= n; i++) (function (i) { M.wait(420 + i * gap, function () { shown = i; if (i % b[0] === 0) { sound('pop'); fx.note(st, p[0] + b[0] * g.c + 4, p[1] + (i / b[0] - 0.5) * g.c, i, '#fff3c4'); } X.draw(); }); })(i);
        M.wait(520 + n * gap, function () { sold(X, M, [p[0], p[1], b[0] * g.c, b[1] * g.c], { w: b[0], h: b[1], p: X.paint(), g: X.guest }, over); });
      }
    };
    function over(guest, away, there) { if (guest) inside = true; if (away) up = true; if (there) gone = true; X.draw(); }
  };

  /* ------------------------------------------------------------ the till: a penny for every square */
  var till = function (X) {
    var r = X.r, d = X.d, st = X.stage, M = mover(X), b = r.block, w = b ? b[0] : 6, h = b ? b[1] : 4, c = Math.min(10, 72 / w, 38 / h), W = w * c, H = h * c, x0 = 50 - W / 2, y0 = 61.500 - H / 2, look = false, swing = 0, inside = false, up = false, gone = false, born = {}, total = w * h, hot = -1;
    var BACK = K.view(X, 0, 26, 100, 98, 3), MID = K.view(X, 0, 26, 100, 98, 5), COINS = K.view(X, 0, 26, 100, 98, 15), WARM = warmUp(X), live = function () { return !!b && (X.teach >= 1 || X.help || look || X.won()); }, TONE = ['#ffd23f', '#ffb27a', '#dfe6ee', '#ffe9a6', '#ffc59a', '#cfd8e2'];
    var sq = function (i) { return [x0 + (i % w + 0.5) * c, y0 + (Math.floor(i / w) + 0.5) * c]; }, sum = function () { d.n = nice(d.paid.reduce(function (t, i) { return t + r.coins[i]; }, 0)); d.moved = d.n > 0; }, size = function (v) { return { 1: 4.6, 5: 5.4, 10: 4.4, 25: 6 }[v] || 5; }, metal = function (v) { return r.unit === '¢' && v === 1 ? '#e8955a' : r.unit === '¢' && v < 100 ? '#d5dde6' : '#ffd23f'; };
    var place = [], home = function (i) { return [COIN(r, i), d.paid.indexOf(i) >= 0 ? 88.4 : 101.4]; }, calm = function () { M.job += 1; X.wave += 1; look = false; X.say(X.askFor()); };
    // which coin paid for square i, counted from the first coin laid down
    var owner = function (i) { var t = 0, k; for (k = 0; k < d.paid.length; k++) { t += r.coins[d.paid[k]]; if (i < t - 1e-9) return k; } return -1; };
    var hop = function (k) { var from = 0, j; for (j = 0; j < k; j++) from += r.coins[d.paid[j]]; var v = Math.floor(r.coins[d.paid[k]] + 1e-9), i; for (i = 0; i < v && i < 60; i++) born[Math.round(from) + i] = Date.now() + i * 45; };
    var pay = function (i, on) { var k = d.paid.indexOf(i); if (on && k < 0) { d.paid.push(i); sum(); if (live()) { hop(d.paid.length - 1); var p = home(i); fx.boom(st, 'coin', 50, 64, { n: Math.min(14, r.coins[i] + 3), size: 0.8 }); } sound('ding'); if (live() && d.n <= total) fx.note(st, x0 + W + 4, 60, nice(d.n) + r.unit, '#ffe28a'); } else if (!on && k >= 0) { d.paid.splice(k, 1); born = {}; sum(); sound('tick'); } else sound('tick'); };
    r.coins.forEach(function (v, i) { place.push(holder(X, 'k' + i, 13, 12.6, { grab: function () { calm(); hot = i; sound('pop'); X.draw(); }, move: function () { X.draw(); }, drop: function (x, y) { hot = -1; pay(i, y < 95); }, tap: function () { X.wave += 1; hot = -1; born['c' + i] = Date.now(); sound('pop'); X.draw(); }, key: function (k) { if (k !== 'Enter' && k !== ' ') return false; calm(); pay(i, d.paid.indexOf(i) < 0); return true; } }, 'A coin, ' + nice(v) + r.unit + '. Drag it onto the painting.')); });
    if (X.teach >= 1 && !X.demo) X.sk.every(1500, function () { swing += 1; if (X.started() && !X.won() && !look && hot < 0) X.draw(); });
    return {
      draw: function () {
        if (X.step() === 2) WARM.off(); else if (WARM.redo) WARM.redo(); var s = wall(X, gone || !X.won() ? -1 : X.index) + easel(y0), i, p, now = Date.now(), bare = look && b;
        if (!up) { s += living(X.paint(), x0, y0, W, H, inside ? X.guest : null); if (b && !inside) { s += D.rect(x0, y0, W, H, '#ffffff', 0, 'opacity=".3"'); for (i = 1; i < w; i++) s += D.line(x0 + i * c, y0, x0 + i * c, y0 + H, '#4a2413', 0.4, 'opacity=".75"'); for (i = 1; i < h; i++) s += D.line(x0, y0 + i * c, x0 + W, y0 + i * c, '#4a2413', 0.4, 'opacity=".75"'); } s += gold(x0, y0, W, H, 1.9); }
        BACK.set(s); s = '';
        // the counter, with a sign that adds the coins up, and the visitor's purse
        s += D.rect(3, 82.800, 94, 11.8, '#8a4f2a', 2) + D.rect(3, 82.200, 94, 11.300, '#d99a5c', 2) + D.rect(5, 83.300, 90, 1, '#f3c591', 0.5) + D.path('M4 98q0 -2.500 5 -2.500h82q5 0 5 2.500l-2 8.500q-1 3 -6 3H12q-5 0 -6 -3z', '#c4456a', 'stroke="#8a2745" stroke-width=".6"') + D.path('M8 97.400h84', 'none', 'stroke="#ffd6a0" stroke-width=".8" stroke-dasharray="1.600 1.200"');
        if (!d.paid.length) s += K.txt(50, 89.800, 'the counter', 4, '#8a5530');
        if (live() && !up && !inside) { for (i = 0; i < total; i++) { var k = owner(i); p = sq(i); if (k >= 0) { var t = born[i] ? born[i] - now : -999; s += '<g' + (t > -330 && !fx.calm ? ' class="k-pop" style="animation-delay:' + (t / 1000).toFixed(2) + 's"' : '') + '>' + D.circ(p[0], p[1] + 0.3, c * 0.3, 'rgba(60,30,5,.35)') + D.circ(p[0], p[1], c * 0.3, TONE[k % 6], 'stroke="#8f5a17" stroke-width=".4"') + K.txt(p[0], p[1] + c * 0.12, '1', c * 0.34, '#7a4510') + '</g>'; } else if (bare) s += D.rect(p[0] - c / 2 + 0.7, p[1] - c / 2 + 0.7, c - 1.4, c - 1.4, 'rgba(255,255,255,.35)', 1, 'stroke="#e0362c" stroke-width=".8" stroke-dasharray="1.500 1.100" class="k-glow"'); }
          var more = Math.min(12, Math.round(d.n - total)); for (i = 0; i < more; i++) s += '<g class="k-fall" style="animation-delay:' + i * 0.07 + 's">' + D.circ(12 + (i * 37) % 78, 80 - (i % 2) * 2, 2.2, '#ffd23f', 'stroke="#8f5a17" stroke-width=".4"') + '</g>'; if (X.teach >= 1 || X.help || X.won()) for (i = 0; i < h; i++) if (owner((i + 1) * w - 1) >= 0) s += K.txt(x0 + W + 5.6, y0 + (i + 0.64) * c, (i + 1) * w, 4.4, '#fff3c4'); }
        MID.set(s); s = ''; r.coins.forEach(function (v, i) { var q = hot === i ? [place[i].sprite.x, place[i].sprite.y] : home(i), pop = now - (born['c' + i] || 0) < 330; if (X.won() && inside) return; s += '<g' + (pop && !fx.calm ? ' class="k-pop"' : '') + '>' + P.coin(q[0], q[1], size(v) * (hot === i ? 1.15 : 1), nice(v) + r.unit, metal(v)) + '</g>'; });
        if (d.n && !X.won()) s += D.rect(80, 74.600, 17, 7.6, '#fff3cf', 2, 'stroke="#d89a3a" stroke-width=".6"') + K.txt(88.5, 80.1, nice(d.n) + r.unit, 5, INK); COINS.set(s); place.forEach(function (h, i) { if (!h.held()) h.to(home(i)[0], home(i)[1]); }); press(X, [50, 117, 52, 11.600], 'Show it!', d.n > 0);
      },
      point: function () { if (look || hot >= 0 || X.teach < 2 && d.n) return null; var t = subset(r.coins, r.ans), i = X.teach < 2 ? 0 : t.filter(function (k) { return d.paid.indexOf(k) < 0; })[0]; if (i == null || d.n >= r.ans) return null; return swing % 2 ? [50, 62] : [COIN(r, i) + 1, 103]; },
      picked: function () { sound('pop'); }, begin: function () { WARM.off(); X.draw(); },
      miss: function () {
        M.job += 1; fx.shake(st, 0.6); if (!live()) d.paid.forEach(function (_, k) { hop(k); }); look = true; if (!b) { X.say(d.n > r.ans ? 'Oh! That is more than the price.' : 'Hmm. That is less than the price.'); M.wait(3200, function () { calm(); X.draw(); }); return; }
        var k = Math.round(total - d.n); X.say(k > 0 ? 'Look! ' + n1(k, 'square') + (k === 1 ? ' has' : ' have') + ' no penny yet.' : 'Whoa! ' + n1(-k, 'penny').replace('pennys', 'pennies') + ' too many. They roll away!'); sound('chop'); M.wait(5000, function () { look = false; X.say(X.askFor()); X.draw(); });
      },
      win: function () {
        M.job += 1; if (b) d.paid.forEach(function (_, k) { hop(k); }); look = false; X.say(b ? 'A penny for every square!' : 'That is the price!'); fx.boom(st, 'coin', 50, 60, { n: 24 }); for (var i = 1; b && i <= h; i++) (function (i) { M.wait(i * 160, function () { fx.note(st, x0 + W + 5, y0 + (i - 0.5) * c, i * w, '#ffe28a'); sound('pop'); }); })(i);
        M.wait(1300, function () { sold(X, M, [x0, y0, W, H], { w: w, h: h, p: X.paint(), g: X.guest }, function (guest, away, there) { if (guest) inside = true; if (away) up = true; if (there) gone = true; X.draw(); }); });
      }
    };
  };
})();
