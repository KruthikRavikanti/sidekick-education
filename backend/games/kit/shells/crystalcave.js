/* Sidekick game shell: crystalcave. Crystal Cave. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Deep in a mountain, Moe the mole and his friends work with crystals. One lamp holds one whole crystal, cut into equal shards.
     { ways: [5, 6], rows: 2 }              crack 5/6 for each friend. They never eat the same pieces.       trap: all rows the same
     { ways: [3, 4], unit: true }           crack 3/4 until every piece is 1/4.                              trap: one crack
     { from: [2, 3, 5], add: [1, 4, 5] }    2 3/5 + 1 4/5. Drop crystals in. A full lamp melts into 1 whole. trap: 17 (shards, 3 2/5)
     { from: [3, 1, 4], take: [1, 3, 4] }   3 1/4 - 1 3/4. Crack a whole crystal when shards run out.        trap: 10 (2 2/4)
                                            unlike bottoms are fine: first the wheel must cut both to one size (trap in the smallest such size)
     { copy: [3, 4], units: [3, 4, 5] }     3/4 is how many copies of which shard?  3 x 1/4                  trap: [4, 3] (4 x 1/3)
     { carts: 3, of: [2, 5] }               3 x 2/5. Pick the rack, then tip every cart.                     trap: the rack with 15 slots
     { cut: [[2, 3], [1, 4]] }              turn the wheel until one cut fits both crystals.                 trap: 4 (the larger bottom)
   Round keys: one of the lines above, trap; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), sky (amethyst, emerald, sapphire, ruby, amber, aqua), gems (six emoji), rounds. */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound;
  var CAVES = { amethyst: ['#231544', '#4b2f8a', '#8a63d2', '#c9a6ff', '#ff9ad5'], emerald: ['#0c322f', '#1b665a', '#46a98a', '#9ff0c4', '#ffe08a'], sapphire: ['#10224f', '#23509a', '#4f93dc', '#a8dcff', '#c3a8ff'], ruby: ['#3f1230', '#852b58', '#d3628e', '#ffb3cf', '#ffd28a'], amber: ['#3d2210', '#85491d', '#d1913f', '#ffe0a0', '#ff9a7a'], aqua: ['#0b3548', '#196f86', '#4fbcc4', '#b5f5ee', '#ffb3d9'] }, CAVE = CAVES.amethyst;
  var GEMS = ['#4cc9f0', '#b57bff', '#ff7ab0', '#ffc233', '#4ade80', '#ff7a4d'];

  // one crystal shard: a cut stone w wide and h tall
  var shard = function (x, y, w, h, c, more) {
    var b = Math.min(w * 0.22, 1.5), v = Math.min(h * 0.2, 2.2), l = P.light(c, 0.45), k = P.dark(c, 0.28);
    return '<g ' + (more || '') + '>' + D.poly([[x + b, y], [x + w - b, y], [x + w, y + v], [x + w, y + h - v], [x + w - b, y + h], [x + b, y + h], [x, y + h - v], [x, y + v]], c, 'stroke="' + P.dark(c, 0.4) + '" stroke-width=".25"') + D.poly([[x + b, y], [x + w * 0.42, y + v * 1.3], [x + w * 0.42, y + h - v * 1.3], [x + b, y + h], [x, y + h - v], [x, y + v]], l, 'opacity=".75"') + D.poly([[x + w - b, y], [x + w * 0.62, y + v * 1.3], [x + w * 0.62, y + h - v * 1.3], [x + w - b, y + h], [x + w, y + h - v], [x + w, y + v]], k, 'opacity=".45"') + D.poly([[x + b, y], [x + w - b, y], [x + w * 0.62, y + v * 1.3], [x + w * 0.42, y + v * 1.3]], '#ffffff', 'opacity=".7"') + '</g>';
  };
  // the brass lamp that holds one whole crystal, cut into b equal places
  var lamp = function (x, y, w, h, b, more) { var s = '<g ' + (more || '') + '>' + D.rect(x - 1.6, y - 1.3, w + 3.2, h + 2.9, '#8a5a1c', 2) + D.rect(x - 1.6, y - 1.6, w + 3.2, h + 2.8, '#e0a63c', 2) + D.rect(x - 0.4, y - 0.4, w + 0.8, h + 0.8, '#1a1236', 1.1), i; for (i = 1; i < b; i++) s += D.line(x + w * i / b, y + 0.2, x + w * i / b, y + h - 0.2, 'rgba(255,255,255,.34)', 0.3); return s + '</g>'; };
  var whole = function (x, y, w, h, c, more, t) { return P.glow(x + w / 2, y + h / 2, w * 0.72, c, 0.6) + shard(x, y, w, h, c, more) + D.text(x + w / 2, y + h * 0.5 + Math.min(h, 12) * 0.28, t || '1', Math.min(h * 0.78, 8), '#ffffff', 'middle', P.dark(c, 0.55)); };
  // a fraction on a little stone plate, and a mixed number
  var tag = function (x, y, a, b, size, c, w0) { size = size || 4.4; var n = Math.max(String(a).length, String(b).length), w = n * size * 0.62 + 2.4 + (w0 ? String(w0).length * size * 0.9 : 0); return D.rect(x - w / 2, y - size * 1.24, w, size * 2.56, '#fffaf0', 1.3, 'stroke="#d8b98a" stroke-width=".4"') + (w0 ? K.txt(x - w / 2 + 1 + String(w0).length * size * 0.42, y + size * 0.5, w0, size * 1.35, c || '#3b2466') : '') + D.frac(x + (w0 ? String(w0).length * size * 0.42 : 0), y, a, b, size, c || '#3b2466'); };
  var fr = function (a, b) { return '<span style="display:inline-grid;text-align:center;line-height:1.02;vertical-align:middle;margin:0 .6cqw"><span style="border-bottom:.45cqw solid;padding:0 .6cqw">' + a + '</span><span style="padding:0 .6cqw">' + b + '</span></span>'; };
  var mixed = function (n, b) { var w = Math.floor(n / b), f = n % b; return (w || !f ? w : '') + (f ? fr(f, b) : ''); }, say1 = function (n, b) { var w = Math.floor(n / b), f = n % b; return (w || !f ? w : '') + (f ? '{' + f + '/' + b + '}' : ''); };
  var gcd = function (a, b) { return b ? gcd(b, a % b) : a; }, lcm = function (a, b) { return a * b / gcd(a, b); };

  K.look('crystalcave', { world: 'sky|none|0||bell|-5', host: '💎', fx: 'bell', face: function (m) {
    // Moe the mole: a miner's hat with a lamp, round glasses, a very pink nose
    var a = P.grad(['#a98a78', '#7d5f50', '#5d4438'], 'ball'), h = P.grad(['#ffe27a', '#f2a51c']), e = function (x) { return D.circ(x, 52, 11, '#fff7e0') + D.circ(x, 52, 11, 'none', 'stroke="#3b2a22" stroke-width="3"') + (m === 'yay' ? D.path('M' + (x - 6) + ' 54q6 -9 12 0', 'none', 'stroke="#2a1c16" stroke-width="3.6"') : D.circ(x, 53, m === 'oh' ? 6.6 : 5, '#2a1c16') + D.circ(x + 2, 51, 1.8, '#ffffff')); };
    return a.def + h.def + D.path('M14 102q0 -28 36 -28t36 28z', '#3f7d8c') + D.path('M34 78v24M66 78v24', 'none', 'stroke="#2c5a66" stroke-width="5"') + D.oval(50, 58, 35, 31, a.url) + D.oval(50, 70, 19, 13, '#cdb3a3') + e(34) + e(66) + D.path('M45 52h10', 'none', 'stroke="#3b2a22" stroke-width="3"') + D.oval(50, 66, 8, 6, '#ff7f9c') + D.oval(47.500, 64, 2.600, 1.600, '#ffffff', 'opacity=".8"') + (m === 'yay' ? D.path('M40 74q10 3 20 0 -2 10 -10 10t-10 -10z', '#7a2b3c') : m === 'oh' ? D.oval(50, 79, 4.5, 5, '#7a2b3c') : D.path('M42 75q8 6 16 0', 'none', 'stroke="#5b2f2a" stroke-width="2.8"')) + D.path('M28 70l-14 -3M28 74l-13 3M72 70l14 -3M72 74l13 3', 'none', 'stroke="#5d4438" stroke-width="1.6"')
      + D.path('M16 40q2 -30 34 -30t34 30q-34 -12 -68 0z', h.url) + D.path('M10 41q40 -15 80 0 1 5 -3 5 -37 -12 -74 0 -4 0 -3 -5z', '#d98a10') + D.circ(50, 24, 9.5, '#7a5a2a') + D.circ(50, 24, 7.2, m === 'oh' ? '#ffb84d' : '#fffbe0') + (m === 'oh' ? '' : D.circ(50, 24, 15, '#fff6b0', 'opacity=".35"'));
  }, art: function (p) {
    var c = CAVE, T = p.T, g = P.grad([c[0], c[1], c[2], c[1]]), s = g.def + '<rect width="100" height="' + T + '" fill="' + g.url + '"/>', i, x, y, h, low = T - 26, gem = function (gx, gy, k, col, rot) { return '<g transform="translate(' + gx + ' ' + gy + ') rotate(' + rot + ') scale(' + k + ')">' + D.poly([[-3, 0], [-3.4, -11], [0, -16], [3.400, -11], [3, 0]], col) + D.poly([[-3, 0], [-3.4, -11], [0, -16], [-0.6, -10], [-0.6, 0]], P.light(col, 0.5)) + D.poly([[3, 0], [3.400, -11], [0, -16], [1.6, -10], [1.6, 0]], P.dark(col, 0.25)) + '</g>'; };
    s += P.glow(50, T * 0.56, 62, c[3], 0.5) + P.glow(12, T * 0.86, 30, c[4], 0.5) + P.glow(90, T * 0.8, 30, c[3], 0.6);
    // rock behind, in soft layers
    s += D.path('M0 0H100V' + (T * 0.5) + 'q-8 -10 -7 -24 -8 -4 -9 -16 -10 -4 -12 -12h-44q-4 10 -13 12 0 14 -8 17 2 14 -7 24z', P.dark(c[1], 0.25), 'opacity=".75"');
    for (i = 0; i < 13; i++) { x = i * 8.4 - 1; h = 7 + ((i * 37) % 11) + (i < 3 || i > 9 ? 9 : 0); s += D.path('M' + x + ' 0h9.6q-1 ' + h * 0.5 + ' -4.600 ' + h + ' -3 ' + -h * 0.5 + ' -5 ' + -h + 'z', c[0]) + D.path('M' + (x + 2) + ' 0h2.600q-.4 ' + h * 0.4 + ' .2 ' + h * 0.8 + ' -2 ' + -h * 0.4 + ' -2.800 ' + -h * 0.8 + 'z', P.light(c[0], 0.14)); }
    for (i = 0; i < 34; i++) { x = p.rnd() * 100; y = p.rnd() * T * 0.72; s += D.circ(x, y, 0.25 + p.rnd() * 0.5, i % 3 ? c[3] : '#ffffff', 'opacity="' + (0.35 + p.rnd() * 0.6).toFixed(2) + '"'); }
    // the lake, and rocks on its shore
    s += D.rect(0, low, 100, 26, P.dark(c[2], 0.35)) + D.rect(0, low, 100, 0.7, c[3], 0, 'opacity=".8"'); for (i = 0; i < 18; i++) { x = p.rnd() * 86; y = low + 2 + p.rnd() * 22; s += D.rect(x, y, 5 + p.rnd() * 10, 0.5, c[3], 0.3, 'opacity=".45"'); }
    s += D.path('M0 ' + T + 'V' + (low - 14) + 'q8 2 9 10 6 4 8 10 8 4 7 20z', c[0]) + D.path('M100 ' + T + 'V' + (low - 20) + 'q-9 4 -8 14 -8 4 -9 12 -7 4 -6 20z', c[0]);
    [[3, low - 8, 1.05, c[4], -14], [8, low - 2, 0.8, c[3], 12], [13, low + 6, 0.55, c[4], 30], [97, low - 13, 1.15, c[3], 12], [91, low - 4, 0.85, c[4], -10], [86, low + 4, 0.55, c[3], -28]].forEach(function (q) { s += gem(q[0], q[1], q[2], q[3], q[4]); });
    s += gem(2, T * 0.44, 0.7, c[3], 78) + gem(99, T * 0.4, 0.75, c[4], -76); return s;
  } });

  // two friends of the cave. n: 0 Nib, 1 Nub, 2 Bo
  var pal = function (n, x, y, s, mood) { return P.monster(x, y, s, ['#ff9f5a', '#5fd3c8', '#f472b6'][n % 3], mood, [3, 0, 1][n % 3]); }, NAMES = ['Nib', 'Nub', 'Bo'];

  S.shell.add('crystalcave', function (spec) {
    CAVE = CAVES[spec.sky] || CAVES.amethyst;
    var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, frac = function (f) { return Array.isArray(f) && int(f[0], 1, 40) && int(f[1], 2, 12); };
    // the pieces a crack pattern makes: marks[i] is true when the seam after shard i + 1 is cracked
    var parts = function (marks, a) { var out = [], n = 1, i; for (i = 0; i < a - 1; i++) { if (marks[i]) { out.push(n); n = 1; } else n += 1; } out.push(n); return out; }, key = function (l) { return l.slice().sort().join('+'); };
    var ways = function (r) { var a = r.a, l = [[1, a - 1], a > 3 ? [2, a - 2] : [1, 1, a - 2], []]; for (var i = 0; i < a; i++) l[2].push(1); return r.unit ? [l[2]] : l.slice(0, r.rows); };
    var seams = function (row, p) { var at = 0, out = []; p.slice(0, -1).forEach(function (n) { at += n; out.push({ tap: 'c' + row + '_' + at }); }); return out; };
    return K.build('crystalcave', spec, {
      picks: ['💎', '🔮', '🌸', '🌟', '🍀', '🔥'], pickKey: 'gems', pickLabel: 'Crystals of this color', lines: ['Pick your crystal color!', 'Tap the rock 3 times!'], intro: 'Pick your crystal color. Then crack the rock!',
      host: '💎', hostLabel: 'Moe the mole', emoji: '💎', done: 'The whole cave is shining!', last: 'Last crystal. You can do it!', askSize: 4.6, cheerAt: [50, 30],
      read: function (o, name) {
        var bad = function (t) { fail('crystalcave', name + ' ' + t); }, r = { trap: o.trap };
        if (o.ways) { if (!frac(o.ways) || o.ways[0] < 2 || o.ways[0] > 8) bad('`ways` is [2 to 8, bottom]'); r.kind = 'ways'; r.a = o.ways[0]; r.b = o.ways[1]; r.unit = !!o.unit; r.rows = r.unit ? 1 : o.rows || 2; if (r.rows > 3 || (r.rows > 1 && r.a < 3) || (r.rows > 2 && r.a < 4)) bad('has too few ways for its `rows`'); if (r.unit && r.a < 3) bad('needs 3 shards or more'); }
        else if (o.from) {
          var q = o.add || o.take; r.kind = 'lamp'; r.op = o.add ? 1 : -1; if (!q || o.from.length !== 3 || q.length !== 3) bad('needs `from` and `add` or `take`, each [wholes, top, bottom]'); r.from = o.from; r.by = q; r.b = lcm(o.from[2], q[2]); r.un = o.from[2] !== q[2]; r.st = (o.from[0] * o.from[2] + o.from[1]) * r.b / o.from[2]; r.mv = (q[0] * q[2] + q[1]) * r.b / q[2]; r.ans = r.st + r.op * r.mv;
          if (r.b > 12 || r.ans < 0 || r.ans > r.b * 5 || r.st > r.b * 5) bad('must stay from 0 to 5 wholes, with 12 shards in a lamp at most'); if (!int(r.trap, 0, r.b * 5) || r.trap === r.ans || r.trap === r.st || (r.trap - r.st) * r.op < 0) bad('needs a `trap` in shards on the same side of the start');
        } else if (o.copy) { r.kind = 'copy'; r.a = o.copy[0]; r.b = o.copy[1]; r.units = o.units; if (!frac(o.copy) || !Array.isArray(r.units) || r.units.length !== 3 || r.units.indexOf(r.b) < 0) bad('needs `copy` [top, bottom] and three `units` with that bottom'); if (!Array.isArray(r.trap)) r.trap = [r.b, r.a]; if (r.units.indexOf(r.trap[1]) < 0 || !int(r.trap[0], 1, 12)) bad('needs a `trap` [copies, one of the units]'); }
        else if (o.carts) { r.kind = 'carts'; r.k = o.carts; r.a = o.of[0]; r.b = o.of[1]; if (!int(r.k, 2, 6) || !frac(o.of) || r.k * r.a > 4 * r.b) bad('needs `carts` (2 to 6) `of` [top, bottom], 4 wholes at most'); }
        else if (o.cut) { r.kind = 'cut'; r.f = o.cut; if (!frac(r.f[0]) || !frac(r.f[1])) bad('`cut` is two fractions'); r.L = lcm(r.f[0][1], r.f[1][1]); if (r.trap == null) r.trap = Math.max(r.f[0][1], r.f[1][1]); if (r.L > 24 || !int(r.trap, 1, 24) || r.trap % r.L === 0) bad('needs a `trap` from 1 to 24 that does not fit both'); }
        else bad('needs `ways`, `from`, `copy`, `carts` or `cut`');
        return r;
      },
      data: function (G) { var r = G.r, i, m = []; if (r.kind === 'ways') { for (i = 0; i < r.rows; i++) { m.push([]); for (var j = 0; j < r.a - 1; j++) m[i].push(false); } return { m: m }; } if (r.kind === 'lamp') { var c = r.un ? 1 : r.b; return { cut: c, W: r.from[0], F: r.from[1] * c / r.from[2], n: 0, go: !r.un }; } return r.kind === 'copy' ? { u: 0, n: 0 } : r.kind === 'carts' ? { rack: 0, n: 0 } : { n: 1 }; },
      say: function (G) { var r = G.r; return r.kind === 'ways' ? (r.unit ? 'Tap the lines to crack the crystal!' : 'Tap the lines to crack the crystals. Tap again to mend!') : r.kind === 'lamp' ? (r.un ? 'Turn the wheel until both pieces have the same shards. ' : '') + (r.op > 0 ? 'Drop crystals in. A full lamp melts into 1 whole!' : 'Take crystals out. Too few shards? Crack a whole one!') : r.kind === 'copy' ? 'Pick a shard. Then copy it until it fills the shape!' : r.kind === 'carts' ? 'Pick a rack. Then tip the carts!' : 'Turn the wheel. Find cuts that fit both crystals!'; },
      ask: function (G) { var r = G.r; return r.kind === 'ways' ? (r.unit ? 'Break {' + r.a + '/' + r.b + '} into pieces of {1/' + r.b + '}!' : 'Break {' + r.a + '/' + r.b + '} in ' + r.rows + ' different ways!') : r.kind === 'lamp' ? r.from[0] + '{' + r.from[1] + '/' + r.from[2] + '} ' + (r.op > 0 ? '+' : '−') + ' ' + r.by[0] + '{' + r.by[1] + '/' + r.by[2] + '} = ?' : r.kind === 'copy' ? '{' + r.a + '/' + r.b + '} = how many copies of what?' : r.kind === 'carts' ? r.k + ' × {' + r.a + '/' + r.b + '} = ?' : 'Cut {' + r.f[0][0] + '/' + r.f[0][1] + '} and {' + r.f[1][0] + '/' + r.f[1][1] + '} into same-size shards!'; },
      action: function (G) { return { ways: 'Dinner time!', lamp: 'Light it!', copy: 'Light it!', carts: 'Light it!', cut: 'Cut!' }[G.r.kind]; },
      win: function (G) {
        var r = G.r; if (r.kind === 'ways') return r.unit ? '{' + r.a + '/' + r.b + '} is ' + r.a + ' pieces of {1/' + r.b + '}!' : 'Different pieces, and always {' + r.a + '/' + r.b + '} in all!';
        if (r.kind === 'lamp') { var g = gcd(r.ans % r.b, r.b); return say1(r.ans, r.b) + (r.ans % r.b && g > 1 ? ', the same as ' + say1(r.ans / g, r.b / g) : '') + '. ' + (r.op > 0 ? r.b + ' shards made a new whole!' : 'A whole crystal cracks into ' + r.b + ' shards!'); }
        if (r.kind === 'copy') return '{' + r.a + '/' + r.b + '} = ' + r.a + ' × {1/' + r.b + '}.'; if (r.kind === 'carts') return r.k + ' × {' + r.a + '/' + r.b + '} = {' + r.k * r.a + '/' + r.b + '}' + (r.k * r.a >= r.b ? ', which is ' + say1(r.k * r.a, r.b) : '') + '.';
        return '{' + r.f[0][0] * r.L / r.f[0][1] + '/' + r.L + '} and {' + r.f[1][0] * r.L / r.f[1][1] + '/' + r.L + '}. Same-size shards!';
      },
      lesson: function (G) {
        var r = G.r; if (r.kind === 'ways') return r.unit ? ['One shard is {1/' + r.b + '}. Crack at every line.', { at: 99, say: r.a + ' shards of {1/' + r.b + '} make {' + r.a + '/' + r.b + '}.' }] : [r.a + ' shards in all. Nib gets 1 and ' + (r.a - 1) + '.', { at: 1, say: 'Nub must be different. ' + (r.a > 3 ? '2 and ' + (r.a - 2) + ' make ' + r.a + ' too!' : '1 and 1 and 1!') }].concat(r.rows > 2 ? [{ at: 2, say: 'Bo gets all single shards. Still ' + r.a + '!' }] : []);
        if (r.kind === 'lamp') {
          var b = r.b, w = Math.floor(r.mv / b), f = r.mv % b, F = r.st % b, p = r.un ? b - 1 : 0, out = r.un ? [r.from[2] + ' and ' + r.by[2] + ' both go into ' + b + '. Cut ' + b + ' shards in a whole.'] : [], cr = Math.ceil(Math.max(0, f - F) / b);
          out.push({ at: p, say: (r.un ? 'Now {' + r.by[1] + '/' + r.by[2] + '} is {' + f + '/' + b + '}. ' : '') + (w ? (r.op > 0 ? 'Drop in ' : 'Take out ') + w + ' whole' + (w > 1 ? 's.' : '.') : '') });
          if (r.op > 0) out.push({ at: p + w, say: 'Now ' + f + ' shards. When a lamp has ' + b + ', it is 1 whole!' }); else { out.push({ at: p + w, say: cr ? f + ' shards must come out, but ' + (F ? 'only ' + F + (F === 1 ? ' is' : ' are') + ' loose' : 'none are loose') + '. Crack a whole!' : 'Now take ' + f + ' shards.' }); if (cr) out.push({ at: p + w + cr, say: F + b * cr + ' loose shards now. Take out ' + f + '.' }); } return out;
        }
        if (r.kind === 'copy') return ['The bottom is ' + r.b + ', so the shard is {1/' + r.b + '}.', { at: 1, say: 'The top is ' + r.a + '. Make ' + r.a + ' copies.' }]; if (r.kind === 'carts') return ['The shards are {1/' + r.b + '} each. They need ' + r.b + ' slots.', { at: 1, say: r.k + ' carts of ' + r.a + ' make ' + r.k * r.a + ' shards. Same size as before!' }];
        var B = Math.max(r.f[0][1], r.f[1][1]), m = Math.min(r.f[0][1], r.f[1][1]), l = []; for (var i = B; i <= r.L; i += B) l.push(i); return ['One set of cuts must hit the end of both.', { at: Math.floor(r.L / 3), say: 'Count by ' + B + 's: ' + l.join(', ') + '.' }, { at: 99, say: m + ' goes into ' + r.L + ' as well. ' + r.L + ' fits both!' }];
      },
      why: function (G) { var r = G.r; return r.kind === 'ways' ? (r.unit ? 'One piece still has more than 1 shard. Crack it!' : 'Copycats! Those are the same pieces. Crack one another way.') : r.kind === 'lamp' ? (r.op > 0 ? 'Count again: ' + r.by[0] + ' whole and {' + r.by[1] + '/' + r.by[2] + '} go in.' : 'Take out the shards too. Crack a whole one to get more!') : r.kind === 'copy' ? 'The bottom number names the shard. {1/' + r.b + '} it is!' : r.kind === 'carts' ? 'The shards never got thinner. They are still {1/' + r.b + '} each!' : 'Those cuts miss an edge. Look for cuts that hit both!'; },
      steps: function (G, slip) {
        var r = G.r, out = [], add = function (id, n) { while (n > 0) { out.push({ tap: id, times: Math.min(20, n) }); n -= 20; } }, i;
        if (r.kind === 'ways') { if (slip) return r.unit ? seams(0, [1, r.a - 1]) : ways(r).reduce(function (l, w, j) { return l.concat(seams(j, [1, r.a - 1])); }, []); return ways(r).reduce(function (l, w, j) { return l.concat(seams(j, w)); }, []); }
        if (r.kind === 'lamp') { var N = slip ? r.trap : r.ans, d = Math.abs(N - r.st), w = Math.floor(d / r.b), f = d % r.b, W = Math.floor(r.st / r.b), F = r.st % r.b; if (r.un) add('cutMore', r.b - 1); if (r.op > 0) { add('moreW', w); add('more', f); return out; } if (w > W) { f += (w - W) * r.b; w = W; } add('lessW', w); W -= w; i = 0; while (F < f && W > 0) { F += r.b; W -= 1; i += 1; } add('crack', i); add('less', f); return out; }
        if (r.kind === 'copy') { var t = slip ? r.trap : [r.a, r.b]; add('u' + r.units.indexOf(t[1]), 1); add('more', t[0]); return out; }
        if (r.kind === 'carts') { add(slip ? 'rackB' : 'rackA', 1); add('tip', r.k); return out; }
        add('cutMore', (slip ? r.trap : r.L) - 1); return out;
      },
      check: function (r, d) { if (r.kind === 'ways') { var l = d.m.map(function (m) { return parts(m, r.a); }), seen = {}; return r.unit ? l[0].length === r.a : l.every(function (p) { var k = key(p), ok = p.length > 1 && !seen[k]; seen[k] = 1; return ok; }); } if (r.kind === 'lamp') return d.go && (d.W * d.cut + d.F) * r.b === r.ans * d.cut; if (r.kind === 'copy') return d.u === r.b && d.n === r.a; if (r.kind === 'carts') return d.rack === r.b && d.n === r.k; return d.n % r.L === 0; },
      trap: function (r, d) { if (r.kind === 'ways') { var l = d.m.map(function (m) { return parts(m, r.a); }); return r.unit ? l[0].length === 2 : l.every(function (p) { return p.length > 1; }) && l.some(function (p, i) { return l.some(function (q, j) { return i < j && key(p) === key(q); }); }); } if (r.kind === 'lamp') return d.go && (d.W * d.cut + d.F) * r.b === r.trap * d.cut; if (r.kind === 'copy') return d.u === r.trap[1] && d.n === r.trap[0]; if (r.kind === 'carts') return d.rack === r.b * r.k && d.n === r.k; return d.n === r.trap; },
      ready: function (r, d) { return r.kind === 'ways' ? d.m.every(function (m) { return m.some(Boolean); }) : r.kind === 'lamp' ? d.moved && d.n > 0 : r.kind === 'copy' ? d.u > 0 && d.n > 0 : r.kind === 'carts' ? d.rack > 0 && d.n > 0 : d.n > 1; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, k = r.kind, V = K.view(X, 0, 24, 100, 76, 3, true), hits = 0, nope = 0, show = 0, last = '', hist = [], live = function () { return X.started() && !X.won(); }, open = function () { return !X.won(); };
        var C = function () { return GEMS[X.memo.kind] || GEMS[0]; }, touched = function () { d.moved = true; show = 0; };
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 56, h: 48, x: 50, y: 62, z: 13, label: 'A dull gray rock', hand: [56, 66], onTap: function (n) { hits = n; sound(n < 3 ? 'chop' : 'yes'); fx.boom(st, n < 3 ? 'dust' : 'spark', 50, 60, { n: 14 + n * 8, colors: n < 3 ? null : [C(), '#ffffff'] }); fx.shake(st, 0.4 * n); if (n === 3) { fx.boom(st, 'firework', 50, 56, { colors: [C(), '#ffffff'] }); fx.flash(st, '#ffffff'); } } });
        var keep = function () { hist.push([d.W, d.F, d.n]); }, sign = K.readout(X, 50, 92, k === 'carts' ? 52 : k === 'lamp' ? 34 : 38, 10), glyph = function (w, n) { return '<svg viewBox="0 0 ' + (w ? 30 : 16) + ' 10" style="width:' + (w ? 27 : 14.4) + 'cqw;height:9cqw;display:block">' + (w ? shard(1, 1, 28, 8, C()) + D.text(15, 7.6, '1 whole', 5, '#ffffff', 'middle', P.dark(C(), 0.55)) : shard(1.5, 0.6, Math.max(3.4, Math.min(8, 28 / (n || 6))), 8.8, C()) + (n ? D.frac(12, 4.6, 1, n, 3.6, '#3b2466') : '')) + '</svg>'; }, pm = function (t, g) { return '<span style="display:flex;align-items:center;justify-content:center;gap:.8cqw">' + (t ? '<span>' + t + '</span>' : '') + g + '</span>'; };

        // ---- ways: rows of crystal with seams to crack
        var u = Math.min(17, 66 / (r.a || 1)), x0 = 26, rowH = r.rows === 3 ? 29.5 : 42, rowY = function (i) { return r.rows === 1 ? 52 : r.rows === 3 ? 29.5 + i * rowH : 33 + i * rowH; }, ch = r.rows === 3 ? 12.4 : 18;
        if (k === 'ways') { sign.sprite.hide(); for (var i0 = 0; i0 < r.rows; i0++) for (var j0 = 1; j0 < r.a; j0++) (function (i, j) { K.hot(X, 'c' + i + '_' + j, x0 + j * u + (j - (r.a) / 2) * 0.9, rowY(i) + ch / 2, Math.min(u, 12), ch + 3, 'Crack after shard ' + j, function () { d.m[i][j - 1] = !d.m[i][j - 1]; d.moved = true; show = 0; last = i + '_' + j; sound(d.m[i][j - 1] ? 'chop' : 'tick'); if (d.m[i][j - 1]) fx.boom(st, 'spark', x0 + j * u, rowY(i) + ch / 2, { n: 14, colors: [C(), '#ffffff'] }); }); })(i0, j0); }

        // ---- lamp: wholes and shards go in or come out; the wheel cuts unlike pieces to one size
        var LX = function (i) { return i % 2 ? 54 : 5; }, LY = function (i) { return 30.5 + Math.floor(i / 2) * 13.6; }, LW = 41, LH = 9.6;
        var fly = function (w, up) { fx.fly(st, '', up ? [24, 88] : [40, 50], up ? [40, 46] : [24, 88], { html: '<svg viewBox="0 0 24 10" style="width:100%">' + (w ? shard(1, 1, 22, 8, C()) : shard(9, 1, 4, 8, C())) + '</svg>', size: 18, ms: 340, high: 8 }); };
        if (k === 'lamp') {
          var ok = function () { if (d.go) return true; sound('no'); nope += 1; X.say('First cut both into the same shards. Turn the wheel!'); fx.shake(st, 0.5); return false; };
          var undo = function () { if (!hist.length) { sound('no'); return; } var h = hist.pop(); d.W = h[0]; d.F = h[1]; d.n = h[2]; d.moved = hist.length > 0; last = ''; show = 0; sound('tick'); };
          if (r.op > 0) {
            X.key('moreW', pm('+', glyph(true)), 23, 40, false, 'Drop in one whole crystal', function () { if (!ok()) return; if (d.W >= 5) { sound('no'); return; } keep(); d.W += 1; d.n += d.cut; touched(); last = 'W'; sound('ding'); fly(true, true); }, 5, 107);
            X.key('more', pm('+', glyph(false, r.un ? 0 : r.b)), 63, 32, false, 'Drop in one shard', function () { if (!ok()) return; if (d.W >= 5) { sound('no'); return; } keep(); d.F += 1; d.n += 1; touched(); last = 'F'; sound('pop'); fly(false, true); if (d.F >= d.cut) { d.F -= d.cut; d.W += 1; last = 'W'; sound('yes'); fx.flash(st, 'rgba(255,255,255,.5)'); fx.boom(st, 'star', LX(d.W - 1) + LW / 2, LY(d.W - 1) + 5, { colors: [C(), '#ffffff'], n: 26 }); fx.note(st, LX(d.W - 1) + LW / 2, LY(d.W - 1) + 2, '1 whole!', '#fff6b0'); } }, 5, 107);
          } else {
            X.key('lessW', pm('−', glyph(true)), 20, 36, false, 'Take out one whole crystal', function () { if (!ok()) return; if (!d.W) { sound('no'); X.say('No whole crystals are left in there.'); return; } keep(); d.W -= 1; d.n += d.cut; touched(); last = ''; sound('ding'); fly(true, false); }, 5, 107);
            X.key('less', pm('−', glyph(false, r.un ? 0 : r.b)), 50.5, 22, false, 'Take out one shard', function () { if (!ok()) return; if (!d.F) { sound('no'); X.say('No loose shards! Crack a whole crystal.'); fx.shake(st, 0.5); return; } keep(); d.F -= 1; d.n += 1; touched(); last = ''; sound('pop'); fly(false, false); }, 5, 107);
            X.key('crack', '⛏️<br>crack', 72.5, 18, false, 'Crack one whole crystal into shards', function () { if (!ok()) return; if (!d.W) { sound('no'); X.say('No whole crystals are left in there.'); return; } if (d.F > d.cut) { sound('no'); X.say('You have plenty of loose shards.'); return; } keep(); d.W -= 1; d.F += d.cut; touched(); d.moved = d.n > 0; last = 'crack'; sound('chop'); fx.shake(st, 1); fx.boom(st, 'spark', LX(d.W) + LW / 2, LY(d.W) + 5, { n: 30, colors: [C(), '#ffffff'] }); fx.note(st, LX(d.W) + LW / 2, LY(d.W) + 3, d.cut + ' shards', '#fff6b0'); }, 3.8, 107);
          }
          X.key('undo', '↩', 91, 14, false, 'Take the last move back', undo, 5.4, 107);
          K.touch(st, { x: 3, y: 28, w: 94, h: 41, z: 8, on: live, up: r.op > 0 ? 'moreW' : 'undo', down: r.op > 0 ? 'undo' : 'lessW', tap: function (a, b) { var i = Math.floor((b - 29) / 13.6) * 2 + (a > 50 ? 1 : 0); return r.op > 0 ? 'more' : i < d.W ? 'crack' : 'less'; } });
        }
        // ---- the cutting wheel, in lamp rounds with unlike bottoms and in cut rounds
        var turn = function (v) { return function () { var n = (k === 'cut' ? d.n : d.cut) + v; if (n < 1 || n > 24 || (k === 'lamp' && n > 12)) { sound('no'); return; } if (k === 'cut') { d.n = n; touched(); } else { d.cut = n; d.go = n % r.b === 0; d.W = r.from[0]; d.F = r.from[1] * n / r.from[2]; d.n = 0; hist = []; d.moved = false; show = 0; if (d.go) { sound('yes'); fx.boom(st, 'spark', 50, 60, { n: 30, colors: [C(), '#ffffff'] }); X.say(r.op > 0 ? 'Same shards! Now drop them in.' : 'Same shards! Now take them out.'); } } last = 'cut'; sound('tick'); if (k === 'cut' && n % r.L === 0) { sound('ding'); fx.boom(st, 'ring', 50, 52, { colors: [C()], size: 2 }); } }; };
        var wx = k === 'cut' ? 50 : 79.5, wy = k === 'cut' ? 88 : 86;
        if (k === 'cut') { X.key('cutLess', '− 1 cut', 26, 44, false, 'One cut less', turn(-1), 4.8, 107); X.key('cutMore', '+ 1 cut', 74, 44, true, 'One cut more', turn(1), 4.8, 107); sign.sprite.hide(); }
        else if (k === 'lamp' && r.un) { K.hot(X, 'cutLess', 66, wy, 10, 14, 'Fewer cuts', turn(-1), 12); K.hot(X, 'cutMore', 93, wy, 10, 14, 'More cuts', turn(1), 12); }
        if (k === 'cut' || (k === 'lamp' && r.un)) K.touch(st, k === 'cut' ? { x: 3, y: 28, w: 94, h: 70, z: 8, on: live, scrub: { x: ['cutLess', 'cutMore'] }, per: 6, tap: function (a) { return a > 50 ? 'cutMore' : 'cutLess'; } } : { x: 60, y: 73, w: 38, h: 25, z: 13, on: live, scrub: { x: ['cutLess', 'cutMore'] }, per: 5, tap: function (a) { return a > wx ? 'cutMore' : 'cutLess'; } });
        var wheel = function (x, y, R, n) { return P.gear(x, y, R, '#e0a63c', 'style="transform:rotate(' + n * 24 + 'deg);transition:transform .2s"') + D.circ(x, y, R * 0.55, '#fffaf0', 'stroke="#8a5a1c" stroke-width=".5"') + K.txt(x, y + R * 0.2, n, R * 0.62, '#3b2466'); };

        // ---- copy: three shards to choose from and a press
        var CW = 50, ux = function (i) { return [18, 50, 82][i]; };
        if (k === 'copy') {
          r.units.forEach(function (b, i) { X.key('u' + i, '<svg viewBox="0 0 36 18" style="width:28cqw;height:14cqw">' + shard(14 - CW / b / 2, 3.4, CW / b, 11, C()) + D.frac(14 + CW / b / 2 + 5, 8.600, 1, b, 5, '#3b2466') + '</svg>', ux(i), 29, false, 'Use the shard one over ' + b, function () { d.u = b; touched(); last = 'u'; sound('ding'); }, 4, 87.6, 16); });
          X.key('less', '− 1 copy', 27, 42, false, 'One copy less', function () { if (!d.n) { sound('no'); return; } d.n -= 1; touched(); last = ''; sound('tick'); }, 4.8, 108); X.key('more', '+ 1 copy', 73, 42, true, 'One copy more', function () { if (!d.u) { sound('no'); nope += 1; X.say('Pick a shard first!'); return; } if (d.n >= 12 || (d.n + 1) * CW / d.u > 92) { sound('no'); return; } d.n += 1; touched(); last = 'n'; sound('pop'); fx.shake(st, 0.35); fx.boom(st, 'spark', Math.min(92, 5 + (d.n - 0.5) * CW / d.u), 58, { n: 10, colors: [C(), '#ffffff'] }); }, 4.8, 108);
          K.touch(st, { x: 3, y: 48, w: 94, h: 21, z: 11, on: live, scrub: { x: ['less', 'more'] }, per: 7, tap: 'more' });
        }
        // ---- carts: a rack for the shards, then tip one cart after the other
        var RW = 42, RX = function (i) { return i % 2 ? 53 : 5; }, need = Math.ceil(r.k * r.a / r.b), RH = need > 2 ? 11 : 17, RY = function (i) { return (need > 2 ? 29 : 33) + Math.floor(i / 2) * 14; }, cw = Math.min(19, 92 / r.k);
        if (k === 'carts') {
          var rack = function (n) { return '<svg viewBox="0 0 34 8" style="width:30cqw;height:7cqw;display:block">' + lamp(2, 1.8, 30, 4.4, n) + '</svg><span style="font-size:4.2cqw">' + n + ' slots in 1</span>'; }, pickRack = function (n) { return function () { d.rack = n; touched(); last = 'rack'; sound('ding'); }; };
          X.key('rackA', '<span style="display:grid;justify-items:center">' + rack(r.b) + '</span>', 22, 38, false, 'The rack with ' + r.b + ' slots in a crystal', pickRack(r.b), 4, 107.500, 13.500); X.key('rackB', '<span style="display:grid;justify-items:center">' + rack(r.b * r.k) + '</span>', 62, 38, false, 'The rack with ' + r.b * r.k + ' slots in a crystal', pickRack(r.b * r.k), 4, 107.500, 13.500);
          X.key('undo', '↩', 91, 14, false, 'Put the last cart back', function () { if (!d.n) { sound('no'); return; } d.n -= 1; touched(); last = ''; sound('tick'); }, 5.4, 107.500);
          K.hot(X, 'tip', 50, 80, 92, 24, 'Tip the next cart', function () { if (!d.rack) { sound('no'); nope += 1; X.say('Pick a rack for the shards first!'); return; } if (d.n >= r.k) { sound('no'); X.say('All the carts are empty.'); return; } d.n += 1; touched(); last = 'tip'; sound('toot'); fx.boom(st, 'dust', 50 + (d.n - 0.5 - r.k / 2) * cw, 86, { n: 10 }); fx.boom(st, 'spark', RX(0) + RW / 2, 52, { n: 16, colors: [C(), '#ffffff'] }); });
          K.touch(st, { x: 4, y: 68, w: 92, h: 28, z: 11, on: live, tap: 'tip', up: 'tip', down: 'undo', left: 'tip', right: 'tip' }); sign.sprite.moveTo(50, 63.600);
        }

        var cart = function (x, y, w, body, tipped) { return '<g ' + (tipped ? 'transform="rotate(-24 ' + x + ' ' + y + ')"' : '') + '>' + body + D.path('M' + (x - w / 2) + ' ' + (y - w * 0.46) + 'h' + w + 'l' + -w * 0.12 + ' ' + w * 0.34 + 'h' + -w * 0.76 + 'z', '#a86b38', 'stroke="#5e3818" stroke-width=".6"') + D.path('M' + (x - w * 0.46) + ' ' + (y - w * 0.32) + 'h' + w * 0.92 + 'M' + (x - w * 0.42) + ' ' + (y - w * 0.21) + 'h' + w * 0.84, 'none', 'stroke="#7a4a2a" stroke-width=".4"') + D.rect(x - w / 2 - 0.4, y - w * 0.49, w + 0.8, w * 0.07, '#8f9bb8', 0.4) + D.circ(x - w * 0.24, y - w * 0.07, w * 0.085, '#4b5270', 'stroke="#c9d0e4" stroke-width=".5"') + D.circ(x + w * 0.24, y - w * 0.07, w * 0.085, '#4b5270', 'stroke="#c9d0e4" stroke-width=".5"') + '</g>'; };
        var rails = function (y) { var s = '', i; for (i = 0; i < 17; i++) s += D.rect(1 + i * 6, y + 0.8, 3.4, 1.5, '#7a4a2a', 0.3); return s + D.rect(0, y, 100, 1, '#c9d0e4', 0.4); };
        return {
          draw: function () {
            var s = '', i, j, c = C(), done = X.won(), lab = X.teach >= 1 || X.help || done, on = X.started(), q;
            if (!on) {
              // the dull rock that hides a crystal
              s += D.oval(50, 85, 27, 3.4, 'rgba(0,0,0,.3)'); if (hits > 1) s += P.glow(50, 62, 34, c, 0.3 * hits);
              s += D.path('M25 82q-5 -14 4 -24 4 -15 18 -17 16 -3 23 12 10 10 6 28 -24 6 -51 1z', '#8a8399') + D.path('M29 58q6 -13 18 -16 -2 10 -8 14 -2 12 -14 22 -3 -12 4 -20z', '#a9a2b8') + D.path('M70 53q8 10 5 28l-14 2q8 -14 9 -30z', '#6b6580');
              if (hits > 0) s += D.path('M46 42l4 10 -6 7 8 8 -3 9', 'none', 'stroke="' + P.light(c, 0.5) + '" stroke-width="' + (0.8 + hits) + '"'); if (hits > 1) s += D.path('M50 52l12 -3 6 6M52 67l12 4 5 8M44 59l-13 4', 'none', 'stroke="' + P.light(c, 0.5) + '" stroke-width="' + (0.4 + hits) + '"');
              V.set('<g class="' + (X.step() === 1 ? 'k-bob' : '') + '">' + s + '</g>'); return;
            }
            if (k === 'ways') {
              var groups = d.m.map(function (m) { return parts(m, r.a); });
              for (i = 0; i < r.rows; i++) {
                var y = rowY(i), ps = groups[i], at = 0, sh = show && !done, same = !r.unit && groups.some(function (g, z) { return z !== i && g.length > 1 && ps.length > 1 && key(g) === key(ps); });
                s += pal(r.unit ? 2 : i, 12, y + ch + (r.rows === 3 ? 4.5 : 5), r.rows === 3 ? 0.92 : 1.12, done ? 'chew' : sh && same ? 'sad' : ps.length > 1 ? 'happy' : 'wow') + D.text(12, y + ch + (r.rows === 3 ? 9 : 10.6), NAMES[r.unit ? 2 : i], 3.8, '#ffffff', 'middle', P.dark(CAVE[1], 0.3));
                s += '<g ' + (sh && same ? 'class="k-shake"' : '') + '>'; ps.forEach(function (n, z) { var px0 = x0 + at * u + (z - (ps.length - 1) / 2) * 1.8, w = n * u; s += P.glow(px0 + w / 2, y + ch / 2, w * 0.7, c, 0.35) + '<g ' + (done ? 'class="cc-eat" style="animation-delay:' + (0.5 + z * 0.25) + 's"' : '') + '>'; for (j = 0; j < n; j++) s += shard(px0 + j * u + (j ? 0 : 0.2), y, u - (j === n - 1 ? 0.2 : 0), ch, c); s += '</g>' + tag(px0 + w / 2, y + ch + 7, n, r.b, r.rows === 3 ? 3.9 : 4.8) + (z < ps.length - 1 ? D.text(px0 + w + 0.9, y + ch + 8.6, '+', 5.4, '#ffffff', 'middle', P.dark(CAVE[1], 0.3)) : ''); at += n; }); s += '</g>';
                // the seams that are still whole glow, so a child sees where to tap
                for (j = 1; j < r.a; j++) if (!d.m[i][j - 1] && !done) { var g0 = 0, sum = 0; while (sum + ps[g0] < j) { sum += ps[g0]; g0 += 1; } var lx = x0 + j * u + (g0 - (ps.length - 1) / 2) * 1.8; s += D.line(lx, y - 1.6, lx, y + ch + 1.6, '#fff6b0', 0.7, 'stroke-dasharray="1.4 1.1"' + (X.teach >= 1 ? ' class="k-glow"' : ' opacity=".8"')); }
              }
            } else if (k === 'lamp') {
              var W = d.W, F = d.F, b = d.cut, full = Math.max(W + Math.ceil(F / Math.max(1, b) - 1e-9), 1), cells = Math.max(full, r.op > 0 ? Math.min(6, Math.ceil(r.ans / r.b) + 0) : Math.ceil(r.st / r.b)), n0 = Math.min(6, cells);
              for (i = 0; i < n0; i++) { s += lamp(LX(i), LY(i), LW, LH, d.go ? b : i === W ? r.from[2] : 1); if (i < W) s += whole(LX(i), LY(i), LW, LH, c, last === 'W' && i === W - 1 && !fx.calm ? 'class="k-pop"' : ''); }
              if (d.go) for (i = 0; i < F; i++) { q = W + Math.floor(i / b); if (q < 6) s += shard(LX(q) + (i % b) * LW / b + 0.1, LY(q), LW / b - 0.2, LH, c, (last === 'F' && i === F - 1) || (last === 'crack' && i >= F - b) ? (fx.calm ? '' : 'class="k-pop"') : ''); }
              else { for (i = 0; i < r.from[1]; i++) s += shard(LX(W) + i * LW / r.from[2] + 0.1, LY(W), LW / r.from[2] - 0.2, LH, c); for (i = 1; i < b; i++) s += D.line(LX(W) + LW * i / b, LY(W) - 1.4, LX(W) + LW * i / b, LY(W) + LH + 1.4, '#fff6b0', 0.4); }
              // the cart carries what must go in, or what has come out, to scale with the lamps
              s += rails(97.4); var by = r.by, cb = d.go ? b : by[2], ct = d.go ? by[1] * b / by[2] : by[1], body = '', mw = 30, mx = 14.5, rp = by[0] > 1 ? 4.4 : 5.4, my = 81 - rp, mv = d.n, left = r.op > 0 ? Math.max(0, r.mv * (d.go ? b / r.b : 1) - mv) : mv, shw = r.op > 0 ? (d.go ? Math.floor(left / b) : by[0]) : Math.floor(mv / b), shf = r.op > 0 ? (d.go ? left % b : ct) : mv % b, rowsC = 0;
              // what must come out waits in the cart as a ghost
              if (r.op < 0 && !done && (!d.go || lab)) { body += '<g opacity=".4">'; for (i = 0; i < by[0]; i++) body += shard(mx, my - i * rp, mw, rp - 0.4, '#ffffff'); for (i = 0; i < ct; i++) body += shard(mx + i * mw / cb + 0.1, my - by[0] * rp, mw / cb - 0.2, rp - 0.4, '#ffffff'); body += '</g>'; if (!d.go) rowsC = by[0]; }
              for (i = 0; i < Math.min(3, shw); i++) { body += shard(mx, my - rowsC * rp, mw, rp - 0.4, c) + K.txt(mx + mw / 2, my - rowsC * rp + 3.900, '1', 4, '#ffffff'); rowsC += 1; } for (i = 0; i < shf; i++) body += shard(mx + i * mw / cb + 0.1, my - rowsC * rp, mw / cb - 0.2, rp - 0.4, c); if (!d.go && r.un) for (i = 1; i < b; i++) body += D.line(mx + mw * i / b, my - rowsC * rp - 1, mx + mw * i / b, my - rowsC * rp + rp, '#fff6b0', 0.35);
              s += cart(29.500, 98, 38, body) + P.plank(29.500, 91.600, 30, 5.6) + K.txt(29.500, 93.100, r.op > 0 ? 'still to add' : 'taken out', 3.900, '#4a2408'); if (d.go && r.op < 0 && lab && !done) s += D.rect(47.600, 77, 12.800, 19, '#fffaf0', 1.6, 'stroke="#d8b98a" stroke-width=".4"') + K.txt(54, 81.600, 'take', 3.800, '#c2410c') + (by[0] ? K.txt(50.600, 90.700, by[0], 6, '#3b2466') : '') + D.frac(by[0] ? 56 : 54, 88.700, ct, cb, 3.900, '#3b2466');
              if (r.un) s += '<g ' + (nope && !d.go ? 'class="k-shake" data-n="' + nope + '"' : '') + '>' + wheel(wx, wy, 10, b) + '</g>' + D.text(wx, 74.400, d.go ? 'same shards!' : 'shards in 1', 4, d.go ? '#d9ffd0' : '#ffffff', 'middle', P.dark(CAVE[1], 0.4)) + D.circ(66, wy, 4.8, '#fffaf0', 'stroke="#8a5a1c" stroke-width=".6"') + D.circ(93, wy, 4.8, d.go ? '#fffaf0' : '#ffc27a', 'stroke="#8a5a1c" stroke-width=".6"' + (d.go || X.solo ? '' : ' class="k-glow"')) + K.txt(66, wy + 2.6, '−', 8, '#4a2408') + K.txt(93, wy + 2.6, '+', 8, '#4a2408');
              if (done) s += P.glow(50, 48, 46, c, 0.5);
            } else if (k === 'copy') {
              var tw = r.a * CW / r.b, w1 = d.u ? CW / d.u : 0, mw2 = d.n * w1, hit = d.u === r.b && d.n === r.a; s += D.rect(3.4, 32.4, 93.2, 15, 'rgba(20,10,45,.45)', 2) + D.rect(5, 34, CW, 11.8, 'rgba(255,255,255,.12)', 1, 'stroke="#ffffff" stroke-width=".4" stroke-dasharray="1.6 1.2"') + D.line(5, 29.8, 5 + CW, 29.8, '#ffffff', 0.5) + D.line(5, 28.8, 5, 30.8, '#ffffff', 0.5) + D.line(5 + CW, 28.8, 5 + CW, 30.8, '#ffffff', 0.5) + D.text(5 + CW / 2, 31.2, '1 whole', 4, '#ffffff', 'middle', P.dark(CAVE[1], 0.5));
              s += D.rect(5, 34, tw, 11.8, P.dark(c, 0.35), 1, 'opacity=".85" stroke="' + P.light(c, 0.4) + '" stroke-width=".7"') + tag(Math.min(90, 5 + Math.max(tw, CW) + 6), 39.9, r.a, r.b, 4.8);
              if (X.teach >= 2 || X.help) for (i = 1; i < r.a; i++) s += D.line(5 + i * CW / r.b, 34.5, 5 + i * CW / r.b, 45.4, P.light(c, 0.5), 0.3);
              s += D.rect(3.4, 50.6, 93.2, 15.6, '#8a5a1c', 2) + D.rect(3.4, 50, 93.2, 15.4, '#e0a63c', 2) + D.rect(4.6, 51.2, 90.8, 12.8, '#1a1236', 1.4); for (i = 0; i < d.n; i++) s += shard(5 + i * w1 + 0.1, 51.8, w1 - 0.2, 11.600, c, i === d.n - 1 && last === 'n' && !fx.calm ? 'class="k-pop"' : ''); if (d.u) s += D.line(5 + tw, 46, 5 + tw, 67, '#fff6b0', 0.8, 'stroke-dasharray="1.6 1.2"');
              if (!d.u && nope) s += '<g class="k-shake" data-n="' + nope + '">' + D.rect(2, 78, 96, 19.6, '#fff6b0', 4, 'opacity=".8"') + '</g>';
              for (i = 0; i < 3; i++) if (d.u === r.units[i]) s += D.rect(ux(i) - 16, 78, 32, 19.6, '#fff6b0', 4, 'opacity=".9"'); if (done) s += P.glow(5 + tw / 2, 57, 30, c, 0.7);
            } else if (k === 'carts') {
              var rk = d.rack || 0, tot = d.n * r.a, sw = RW / r.b; for (i = 0; i < Math.max(need, 1); i++) s += rk ? lamp(RX(i), RY(i), RW, RH, rk, last === 'rack' && !fx.calm ? 'class="k-pop"' : '') : D.rect(RX(i), RY(i), RW, RH, 'rgba(255,255,255,.12)', 1.6, 'stroke="#ffffff" stroke-width=".6" stroke-dasharray="2 1.5"'); if (!rk) s += (nope ? '<g class="k-shake" data-n="' + nope + '">' + D.rect(2, 100, 80, 15, '#fff6b0', 4, 'opacity=".8"') + '</g>' : '') + D.text(RX(0) + RW / 2, RY(0) + RH / 2 + 1.6, 'rack goes here', 4, '#ffffff', 'middle', P.dark(CAVE[1], 0.4));
              for (i = 0; i < tot; i++) { q = Math.floor(i / r.b); s += rk && i % r.b === 0 && tot >= (q + 1) * r.b && rk === r.b ? P.glow(RX(q) + RW / 2, RY(q) + RH / 2, 28, c, 0.6) : ''; s += shard(RX(q) + (i % r.b) * sw + 0.1, RY(q) + (rk && rk !== r.b ? (i % 2 ? -0.7 : 0.7) : 0), sw - 0.2, RH, c, (i >= tot - r.a && last === 'tip' && !fx.calm ? 'class="k-pop" style="animation-delay:' + (i - tot + r.a) * 0.08 + 's"' : '') + (rk && rk !== r.b && show ? ' class="k-shake"' : '')); }
              s += rails(94.600); for (i = 0; i < r.k; i++) { var cx = 50 + (i + 0.5 - r.k / 2) * cw, bd = '', pw = cw * 0.72 / Math.max(r.a, 2); if (i >= d.n) for (j = 0; j < r.a; j++) bd += shard(cx - r.a * pw / 2 + j * pw, 95 - cw * 0.46 - 8, pw, 10, c); s += '<g ' + (i === d.n && !done && live() ? 'class="k-bob"' : '') + '>' + cart(cx, 95.400, cw * 0.88, bd, i < d.n) + '</g>' + (i >= d.n ? D.frac(cx, 95.400 - cw * 0.24, r.a, r.b, Math.min(3.8, cw * 0.2), '#fff6e0') : ''); }
            } else {
              // two crystals of the same whole length under one set of light beams
              var BW = 86, bx = 7, n = d.n, good = n % r.L === 0, lit = done || (good && X.teach >= 1) || X.help, plates = ''; [[r.f[0], 31], [r.f[1], 55]].forEach(function (a, z) {
                var A = a[0][0], B = a[0][1], y1 = a[1], fits = n % B === 0, end = bx + BW * A / B, c1 = z ? GEMS[(X.memo.kind + 3) % 6] : c; s += lamp(bx, y1, BW, 14, 1); if (n > 1 && fits) for (i = 0; i < A * n / B; i++) s += shard(bx + i * BW / n + 0.1, y1, BW / n - 0.2, 14, c1); else for (i = 0; i < A; i++) s += shard(bx + i * BW / B + 0.1, y1, BW / B - 0.2, 14, c1);
                plates += fits && n > 1 && lit ? tag(end + (end > 78 ? -8 : 7), y1 + 7, A * n / B, n, 4.600) : tag(end + (end > 78 ? -8 : 7), y1 + 7, A, B, 4.600); if (n > 1 && !fits) plates += D.circ(end, y1 + 7, 2.8, 'none', 'stroke="#ff6b6b" stroke-width="1" class="' + (show ? 'k-shake' : '') + '"'); });
              for (i = 1; i < n; i++) s += D.line(bx + BW * i / n, 28.400, bx + BW * i / n, 72.400, good ? '#d9ffd0' : '#fff6b0', good ? 0.7 : 0.55, 'opacity=".95"'); s += plates + wheel(50, 86, 12, n) + D.text(29, 88, n === 1 ? '1 shard' : n + ' shards', 4, '#ffffff', 'middle', P.dark(CAVE[1], 0.4)) + D.text(73, 88, 'in a whole', 4, '#ffffff', 'middle', P.dark(CAVE[1], 0.4));
            }
            V.set('<style>.cc-eat{animation:cceat .5s ease-in both;transform-box:fill-box}@keyframes cceat{to{transform:translate(-60px,4px) scale(.2);opacity:0}}</style>' + s);
            if (k === 'lamp') { if (r.un) sign.sprite.hide(); sign.set(d.go ? mixed(d.W * d.cut + d.F, d.cut) : '?', '', 4.4); if (!r.un) { sign.sprite.show(); sign.sprite.moveTo(80.4, 86.5); } }
            else if (k === 'copy') sign.sprite.moveTo(76, 71.6), sign.set(d.u ? d.n + ' × ' + fr(1, d.u) : '? × ?', '', 3.900); else if (k === 'carts') sign.set(d.rack && d.n ? fr(d.n * r.a, d.rack) + (d.rack === r.b && d.n * r.a >= r.b && lab ? ' = ' + mixed(d.n * r.a, r.b) : '') : r.k + ' carts of ' + fr(r.a, r.b), '', 3.900);
          },
          point: function () {
            if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || show) return null;
            if (k === 'ways') { var w = ways(r); for (var i = 0; i < r.rows; i++) { var at = 0, z; for (z = 0; z < w[i].length - 1; z++) { at += w[i][z]; if (!d.m[i][at - 1]) return parts(d.m[i], r.a).length > 1 && !r.unit ? null : [x0 + at * u, rowY(i) + ch / 2]; } } return null; }
            if (k === 'lamp') { if (!d.go) return [93, wy + 4]; var rest = r.mv * d.cut / r.b - d.n; return rest <= 0 ? (rest ? [91, 112] : null) : r.op > 0 ? (rest >= d.cut ? [24, 112] : [63, 112]) : rest >= d.cut && d.W ? [19, 112] : d.F ? [50, 112] : [73, 112]; }
            if (k === 'copy') return d.u !== r.b ? [ux(r.units.indexOf(r.b)), 90] : d.n < r.a ? [73, 113] : d.n > r.a ? [27, 113] : null; if (k === 'carts') return d.rack !== r.b ? [22, 112] : d.n < r.k ? [50 + (d.n + 0.5 - r.k / 2) * cw, 86] : null; return d.n % r.L ? [74, 112] : null;
          },
          miss: function () {
            show = 1; fx.shake(st, 1); if (k === 'ways') { X.say(r.unit ? 'Bo has a tiny mouth. That piece is too big!' : 'Hey! Those are the same pieces. No copycats!'); }
            else if (k === 'lamp') { var n = (d.W * d.cut + d.F) * r.b / d.cut; X.say(r.op > 0 ? (n < r.ans ? 'Too dim! More crystals must go in.' : 'Too bright! That is too many.') : n > r.ans ? 'Still too many in the lamps. Take more out.' : 'Too dark! You took out too many.'); }
            else if (k === 'copy') X.say(d.u !== r.b ? 'Those shards are the other size!' : d.n < r.a ? 'It does not fill the shape yet.' : 'Pop! It sticks out of the shape.'); else if (k === 'carts') X.say(d.rack !== r.b ? 'Rattle, rattle! The shards do not fit those slots.' : 'A cart is still full. Tip them all!'); else X.say('Crunch! The cut missed an edge. Try more cuts.');
            X.later(4400, function () { show = 0; X.say(X.askFor()); });
          },
          win: function () {
            var c = C(); X.say(k === 'ways' ? (r.unit ? 'Crunch, crunch! Bo loves tiny bites.' : 'Yum! Nobody copied anybody.') : ['The lamps are blazing!', 'So bright! Moe needs sunglasses.', 'It hums! Hear that?', 'Perfect fit. Click!', 'The bats are clapping!'][X.index % 5]); sound('yes'); fx.flash(st, 'rgba(255,255,255,.6)');
            [0, 1, 2].forEach(function (i) { X.sk.after(200 + i * 260, function () { fx.boom(st, 'firework', [26, 74, 50][i], [44, 50, 36][i], { colors: [c, '#ffffff', CAVE[3]], size: 0.9 }); }); }); fx.punch(st, 50, 50, 1.05); if (X.index === X.total - 1) fx.finale(X, [c, '#ffffff', CAVE[4]]);
          }
        };
      }
    });
  });
})();
