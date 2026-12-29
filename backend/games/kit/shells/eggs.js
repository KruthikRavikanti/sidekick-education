/* Sidekick game shell: eggs. Egg Farm, for division. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Granny Hen is round and full of eggs, and you can see every one of them in her tummy.

       share: [n, k]   n eggs for k nests. The child drags Granny along the fence and she lays one egg in every nest she passes: one sweep is one egg
                       each. Back again for the next one, until her tummy is empty. She gets thinner with every egg. (56 / 8 as sharing.)
       pack:  [n, z]   n eggs, z in a box. The child drags a box under the big basket, it fills up and hops onto the truck. (56 / 8 as "how many
                       eights".) If the eggs do not come out even, `spare` says what the story needs: 'nest' (the default), the shop takes full boxes
                       only and the rest stays with Granny; 'box', every egg wants a ride, so one more box is needed.

     A miss plays out: a bird with fewer eggs stamps its feet, eggs that are still in the tummy land on the raccoon's head, eggs without a box get legs
     and run after the truck ("Wait for us!"), and a frog jumps out of an empty box.
     One choice, asked for first: which bird lives in the nests or drives the truck. The raccoon takes the last egg or box back.
     Something to keep: after every round chicks hatch and sit on the wire at the top, and at the end they all dance.

     Teaching fades. `teach: 2` (round 1): numbers on every nest, an arrow along the fence, a ring around the next boxful. `teach: 1`: the numbers.
     After that there are only the eggs.

     Round keys: share [eggs, birds] or pack [eggs, in a box] (at most 24 eggs, 2 to 6 birds or in a box, an answer from 1 to 6),
                 spare ('nest' or 'box'), trap (the number set in the known slip: eggs in every nest as far as they go, or boxes), teach, ask, why,
                 win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no bird to pick), rounds (3 to 6).
                 To re-theme: birds ['🐔', ...] (six).
     The last round is the solo one and may be { alt: [...] }. */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound;
  var INK = '#3d2413', WOOD = '#b9793f', SHELL = '#fff4dc', MAX = 6, RAIL = 61, FLOOR = 93;

  var egg = function (x, y, w, c, more) { var h = w * 0.64; return '<g ' + (more || '') + '>' + D.path('M' + (x - w / 2) + ' ' + (y + h * 0.1) + 'C' + (x - w / 2) + ' ' + (y - h * 0.62) + ' ' + (x - w * 0.24) + ' ' + (y - h) + ' ' + x + ' ' + (y - h) + 'S' + (x + w / 2) + ' ' + (y - h * 0.62) + ' ' + (x + w / 2) + ' ' + (y + h * 0.1) + 'C' + (x + w / 2) + ' ' + (y + h * 0.72) + ' ' + (x + w * 0.27) + ' ' + (y + h * 0.95) + ' ' + x + ' ' + (y + h * 0.95) + 'S' + (x - w / 2) + ' ' + (y + h * 0.72) + ' ' + (x - w / 2) + ' ' + (y + h * 0.1) + 'z', c || SHELL, 'stroke="#b98d55" stroke-width="' + Math.max(0.18, w * 0.07).toFixed(2) + '"') + D.oval(x - w * 0.16, y - h * 0.36, w * 0.12, h * 0.24, '#ffffff', 'opacity=".95"') + '</g>'; };
  // an egg that wants to come along: a face and two legs
  var runner = function (x, y, w, i) { return '<g class="k-bob" style="animation-duration:.32s;animation-delay:' + (i * -0.11) + 's">' + D.path('M' + (x - w * 0.16) + ' ' + (y + w * 0.55) + 'l-' + w * 0.22 + ' ' + w * 0.42 + 'h-' + w * 0.14 + 'M' + (x + w * 0.16) + ' ' + (y + w * 0.55) + 'l' + w * 0.26 + ' ' + w * 0.34 + 'l' + w * 0.12 + ' -' + w * 0.06, 'none', 'stroke="#e07b2a" stroke-width="' + w * 0.09 + '"') + egg(x, y, w) + D.circ(x - w * 0.15, y - w * 0.06, w * 0.085, INK) + D.circ(x + w * 0.17, y - w * 0.06, w * 0.085, INK) + D.oval(x + w * 0.01, y + w * 0.16, w * 0.09, w * 0.12, '#8b2f2f') + '</g>'; };

  // Granny Hen. (x, y) is where she stands, n: eggs still inside, of which `of` at the start, dir: which way she looks, m: happy, yay, oh, nap
  var granny = function (x, y, n, o) {
    o = o || {}; var m = o.m || 'happy', full = Math.min(1, n / (o.of || 24)), rx = 6.200 + full * 5.4, ry = 6.700 + full * 3.6, cy = -2.400 - ry, hx = rx * 0.62, hy = cy - ry * 0.72 - 3.600, g = P.grad(['#ffffff', '#fff3e2', '#e9c9a4'], 'ball'), s = g.def, i, r, row, left = n, e = Math.min(2.7, 1.75 * Math.sqrt(rx * ry / Math.max(6, n * 1.7))), yy;
    s += D.path('M-2.600 -2.800l-.6 2.800h-2.200M2.600 -2.800l.6 2.800h2.200M-3.200 0l1.200 .6M3.200 0l-1.200 .6', 'none', 'stroke="#ef8a2b" stroke-width="1.100"');
    s += D.path('M' + (-rx * 0.8) + ' ' + (cy + 1) + 'q-6 -1.500 -7.500 -8 3 .4 4 1.800 .4 -3 2.800 -5 2.500 3 3.500 6z', '#f3dcc0') + D.path('M' + (-rx * 0.85) + ' ' + cy + 'q-3.500 -2 -4.600 -5.600', 'none', 'stroke="#d9b48c" stroke-width=".6"');
    s += D.path('M' + (hx - 3.600) + ' ' + (hy + 2) + 'q-1.500 4 -3 6l' + 7.600 + ' 1.500q2.600 -3 2.200 -7z', '#fff6ea') + D.oval(0, cy, rx, ry, g.url, 'stroke="#d9b48c" stroke-width=".4"');
    s += D.path('M' + (-rx * 0.98) + ' ' + (cy - ry * 0.1) + 'q' + rx * 0.12 + ' ' + -ry * 0.62 + ' ' + rx * 0.62 + ' ' + -ry * 0.5 + 'q' + rx * 0.2 + ' ' + ry * 0.3 + ' ' + -rx * 0.12 + ' ' + ry * 0.8 + 'q' + -rx * 0.34 + ' ' + ry * 0.3 + ' ' + -rx * 0.5 + ' ' + -ry * 0.3 + 'z', '#ffe4c4', 'stroke="#d9b48c" stroke-width=".5" ' + (o.flap ? 'class="k-shake"' : ''));
    // the tummy: a window full of eggs, nothing in front of them
    if (n || o.window) { s += D.oval(0.6, cy + ry * 0.12, rx * 0.8, ry * 0.76, '#ffd9a8') + D.oval(0.6, cy + ry * 0.12, rx * 0.8, ry * 0.76, 'none', 'stroke="#f2a65a" stroke-width=".7"'); var rows = [], w = rx * 1.5, per = Math.max(1, Math.floor(w * 0.92 / e)), all = Math.ceil(n / per); for (i = 0; i < 8 && left > 0; i++) { r = Math.min(left, Math.max(1, i === 0 && all > 2 ? per - 1 : per)); rows.push(r); left -= r; } yy = cy + ry * 0.12 + (rows.length - 1) * e * 0.62; rows.forEach(function (c, q) { for (row = 0; row < c; row++) s += egg(0.6 + (row - (c - 1) / 2) * e, yy - q * e * 1.240, e * 0.95); }); }
    // the head: comb, scarf with dots, glasses
    s += '<g transform="translate(' + hx.toFixed(2) + ' ' + hy.toFixed(2) + ')' + (m === 'nap' ? ' rotate(18)' : '') + '">' + D.path('M-1.500 -4.400q-1 -3 .8 -2.900 .2 -2 1.900 -1.300 1.500 -1.300 2 .9 1.500 .3 .3 3.300z', '#e5383b') + D.circ(0, 0, 4.600, '#fffaf2', 'stroke="#d9b48c" stroke-width=".4"') + D.path('M-4.700 .8q-.8 -6.200 5 -6 3 .1 4 2.600 -3.500 -.2 -5 2 -1.400 2 -1.300 4.300 -2 -.6 -2.700 -2.900z', '#3f88c5') + D.circ(-3.200, -1.900, 0.45, '#fff') + D.circ(-1.200, -3.800, 0.45, '#fff') + D.circ(1.400, -4.100, 0.4, '#fff') + D.circ(-2.900, 1, 0.45, '#fff') + D.path('M-3.600 3.400l-2.200 2.200M-3.400 3.600l-.2 2.900', 'none', 'stroke="#3f88c5" stroke-width="1"')
      + D.path('M4.200 .2l3.600 1.200 -3.400 1.700z', '#f6a02d') + (m === 'oh' ? D.path('M4.300 2.400l2.700 1.600 -2.900 .6z', '#d97f1a') : '') + D.path('M4 3.200q1.600 1 .6 2.900 -1.800 .2 -1.700 -2z', '#e5383b') + (m === 'nap' ? '<path d="M.6 .4q.9 .8 1.800 0" fill="none" stroke="' + INK + '" stroke-width=".5"/>' : m === 'yay' ? '<path d="M.5 .6q.9 -1.300 1.900 0" fill="none" stroke="' + INK + '" stroke-width=".6"/>' : D.circ(1.600, 0.1, 0.7, INK) + D.circ(1.800, -0.1, 0.22, '#fff')) + D.circ(1.500, 0.1, 1.700, 'rgba(255,255,255,.25)', 'stroke="' + INK + '" stroke-width=".45"') + D.line(-0.2, 0, -3, -0.8, INK, 0.4) + D.circ(1.200, 2.600, 0.8, '#ffb3a7', 'opacity=".7"') + '</g>';
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (o.dir === -1 ? -1 : 1) * (o.s || 1) + ' ' + (o.s || 1) + ')">' + s + '</g>';
  };

  K.look('eggs', { world: 'sky|none|0||wood|0', host: '🧑‍🌾', fx: 'coin', face: function (m) { return D.circ(50, 52, 46, '#bfe6f7') + D.circ(50, 52, 46, 'none', 'stroke="#fff" stroke-width="3"') + '<clipPath id="eggface"><path d="M-20 -30H120V52H96A46 46 0 0 1 4 52H-20z"/></clipPath><g clip-path="url(#eggface)">' + granny(38, 116, 14, { s: 3.1, of: 14, m: m === 'yay' ? 'yay' : m === 'oh' ? 'oh' : 'happy' }) + '</g>'; }, art: function (p) {
    // a farm on a summer morning
    var y = p.top, H = p.T, a = P.grad(['#69bfee', '#b8e6f6', '#fff1cf']), h1 = P.grad(['#bfe08a', '#93c968']), h2 = P.grad(['#a5d66c', '#6fb54d', '#4f9a41']), s = a.def + h1.def + h2.def + D.rect(0, 0, 100, H, a.url), i, r = 5, x;
    s += P.sun(84, y + 15, 7) + P.glow(84, y + 15, 26, '#fff3b0', 0.6) + P.cloud(26, y + 16, 1.1) + P.cloud(60, y + 9, 0.8, '#ffffff', 'opacity=".8"') + P.cloud(8, y + 32, 0.7, '#ffffff', 'opacity=".7"');
    s += D.path('M0 ' + (y + 62) + 'V' + (y + 52) + 'q22 -14 46 -4t54 -3v20z', h1.url); for (i = 0; i < 7; i++) s += D.path('M' + (52 + i * 6) + ' ' + (y + 47 + i * 0.3) + 'q3 5 -1 12', 'none', 'stroke="#7fb858" stroke-width=".8" opacity=".6"');
    s += P.tree(38, y + 55, 0.62) + P.tree(45, y + 54, 0.5, '#7cb342');
    // the barn
    s += D.poly([[78, y + 58], [78, y + 43], [81, y + 37], [87.500, y + 33.500], [94, y + 37], [97, y + 43], [97, y + 58]], '#c8402f') + D.poly([[76.500, y + 43.600], [80.200, y + 36.200], [87.500, y + 32], [94.800, y + 36.200], [98.500, y + 43.600], [97, y + 44], [93.800, y + 37.600], [87.500, y + 34.200], [81.200, y + 37.600], [78, y + 44]], '#f7ead2') + D.rect(83.500, y + 47, 8, 11, '#f7ead2', 0.4) + D.path('M84.300 ' + (y + 47.800) + 'h6.400v9.400h-6.400zM84.300 ' + (y + 47.800) + 'l6.400 9.400M90.700 ' + (y + 47.800) + 'l-6.400 9.400', '#a8321f', 'stroke="#f7ead2" stroke-width=".7"') + D.rect(85.800, y + 39, 3.400, 3.600, '#5a2318', 0.4, 'stroke="#f7ead2" stroke-width=".6"');
    s += D.path('M0 ' + (y + 58) + 'q30 -4 58 -1t42 -1V' + H + 'H0z', h2.url);
    for (i = 0; i < 34; i++) { r = (r * 61 + 17) % 211; x = r % 100; r = (r * 61 + 17) % 211; s += D.path('M' + x + ' ' + (y + 64 + r % 58) + 'l.7 -2.200 .6 2.200 .9 -1.700 .3 1.700', 'none', 'stroke="' + (i % 3 ? '#4f9a41' : '#c6ec8d') + '" stroke-width=".45" opacity=".55"'); }
    [[5, 100, '#ffffff'], [95, 74, '#ff9fb8'], [52, 122, '#ffe066'], [97, 112, '#ffffff'], [3, 78, '#ffe066']].forEach(function (f) { s += P.flower(f[0], y + f[1], 0.55, f[2]); });
    return s;
  } });

  var nest = function (x, y, w) { var i, s = D.oval(x, y + 2.600, w * 0.52, 1.600, 'rgba(40,60,10,.28)') + D.path('M' + (x - w / 2) + ' ' + (y - 1.500) + 'q' + w * 0.08 + ' 5.200 ' + w * 0.5 + ' 5.200t' + w * 0.5 + ' -5.200q' + -w * 0.5 + ' 3 ' + -w + ' 0z', '#a86f35'); for (i = 0; i < 9; i++) s += D.path('M' + (x - w / 2 + (i * 0.37 % 1) * w * 0.8) + ' ' + (y - 0.6 + (i * 0.61 % 1) * 2.800) + 'q' + w * 0.13 + ' ' + (i % 2 ? 1 : -0.6) + ' ' + w * 0.26 + ' ' + (i % 3 ? -0.3 : 0.6), 'none', 'stroke="' + ['#7a4a1f', '#d9a35c', '#8f5a28'][i % 3] + '" stroke-width=".55"'); return s; };
  // a box of z places, f of them full, seen from the front
  var boxCols = function (z) { return z <= 3 ? z : Math.ceil(z / 2); };
  var carton = function (x, y, w, z, f, o) { // x, y: middle of the bottom edge
    o = o || {}; var c = boxCols(z), rows = z <= 3 ? 1 : 2, e = w / (c + 0.35), h = rows * e * 0.98 + e * 0.42, s = D.rect(x - w / 2 - 0.4, y - h, w + 0.8, h, '#7fb3c9', e * 0.2, 'stroke="#3f7690" stroke-width=".5"'), i, q, ex, ey;
    for (i = 0; i < z; i++) { q = Math.floor(i / c); ex = x - w / 2 + e * (i % c + 0.68) + (q && z % 2 ? e * 0.5 : 0); ey = y - h + e * 0.62 + q * e * 0.98; s += D.oval(ex, ey + e * 0.28, e * 0.4, e * 0.26, '#3f7690', 'opacity=".55"') + (i < f ? egg(ex, ey, e * 0.8, SHELL, o.drop && !fx.calm ? 'class="k-fall" style="animation-duration:.32s;animation-delay:' + (i * 0.09).toFixed(2) + 's"' : '') : ''); }
    return s + D.rect(x - w / 2 - 0.4, y - e * 0.42, w + 0.8, e * 0.42, '#5d98b2', e * 0.12);
  };
  carton.h = function (w, z) { var e = w / (boxCols(z) + 0.35); return (z <= 3 ? 1 : 2) * e * 0.98 + e * 0.42; };

  S.shell.add('eggs', function (spec) {
    var whole = function (v) { return typeof v === 'number' && v % 1 === 0; }, eggs = function (n) { return n + (n === 1 ? ' egg' : ' eggs'); }, first = Array.isArray(spec.rounds) && spec.rounds[0] || {}, sharing = Array.isArray(first.share);
    var NAMES = { '🐔': 'hen', '🦆': 'duck', '🦢': 'swan', '🦚': 'peacock', '🐧': 'penguin', '🦜': 'parrot' };
    // share: where the nests are, and the places beside them where Granny can stop
    var cx = function (r, i) { return 15 + 70 * (i + 0.5) / r.d; }, stop = function (r, i) { return i <= 0 ? 9 : i >= r.d ? 91 : (cx(r, i - 1) + cx(r, i)) / 2; };
    // what the known slip looks like in the nests: `trap` eggs in each, as far as they go
    var slipped = function (r) { var left = r.n, out = [], i, v; for (i = 0; i < r.d; i++) { v = Math.min(r.trap, left); out.push(v); left -= v; } return out; }, down = function (a, b) { return b - a; };
    return K.build('eggs', spec, {
      picks: ['🐔', '🦆', '🦢', '🦚', '🐧', '🦜'], pickKey: 'birds', pickLabel: 'Pick this bird', lines: [sharing ? 'Who lives in the nests?' : 'Who drives the truck?', 'Tickle Granny Hen! Tap 3 times.'], intro: 'Pick a bird. Tickle Granny Hen!',
      host: '🧑‍🌾', hostLabel: 'Granny Hen', emoji: '🥚', done: 'So many chicks!', last: 'Last one. You can do it!', askSize: 4.2, height: 124, cheerAt: [50, 42], finale: 5200, star: function () { return '🐣'; },
      read: function (o, name) {
        var share = Array.isArray(o.share), pair = share ? o.share : o.pack, trap = +o.trap;
        if (!Array.isArray(pair) || pair.length !== 2) fail('eggs', name + ' needs `share`: [eggs, birds] or `pack`: [eggs, in a box]');
        var n = pair[0], d = pair[1], box = !share && o.spare === 'box', ans = box ? Math.ceil(n / d) : Math.floor(n / d);
        if (!whole(n) || !whole(d) || n < 2 || n > 24 || d < 2 || d > 6 || ans < 1 || ans > MAX) fail('eggs', name + ' needs at most 24 eggs, 2 to 6 ' + (share ? 'birds' : 'in a box') + ' and an answer from 1 to ' + MAX);
        if (!whole(trap) || trap < 1 || trap > MAX || trap === ans) fail('eggs', name + ' needs a `trap` from 1 to ' + MAX + ' that is not the answer');
        return { kind: share ? 'share' : 'pack', share: share, n: n, d: d, box: box, ans: ans, trap: trap, rem: n % d };
      },
      like: function (r) { return r.kind + (r.box ? 'box' : '') + (r.rem ? 'rest' : ''); },
      // left: eggs not given yet. nests: eggs in each nest. boxes: eggs in each box on the truck. hist: for the raccoon
      data: function (G) { var a = [], i; for (i = 0; i < G.r.d; i++) a.push(0); return { left: G.r.n, nests: a, boxes: [], hist: [] }; },
      say: function (G) { return G.r.share ? 'Drag Granny along the fence. She lays one egg in each nest.' : 'Drag a box under the eggs. It fills up by itself.'; },
      ask: function (G) { var r = G.r; return r.share ? 'I have ' + r.n + ' eggs for ' + r.d + ' nests. Every nest gets the same!' : r.n + ' eggs, ' + r.d + ' in a box. ' + (r.box ? 'Every egg wants a ride!' : r.rem ? 'The shop takes only full boxes!' : 'Pack them all!'); },
      action: function (G) { return G.r.share ? 'Hatch!' : 'Drive!'; },
      how: function (G) { var r = G.r; return r.share ? ['One egg in every nest she passes.', { at: 1, say: 'And back again: one more each!' }] : ['One box takes ' + r.d + ' eggs.', { at: r.ans, say: r.rem && !r.box ? 'Only ' + r.rem + ' left. Stop!' : 'Every egg has a box now.' }]; },
      // what a tutor would say while the hand plays the same kind of round
      lesson: function (G) {
        var r = G.r, list = [], i, full = Math.floor(r.n / r.d); for (i = 1; i <= full; i++) list.push(i * r.d);
        if (r.share) return ['Fair means every nest gets the same.', { at: 1, say: 'One egg each uses up ' + r.d + ' eggs. Go again!' }, { at: r.ans, say: r.n + ' eggs in ' + r.d + ' nests is ' + r.ans + ' each.' }];
        if (r.box) return ['Every egg needs a box. ' + r.d + ' eggs fill one.', { at: full, say: full + (full === 1 ? ' full box holds ' : ' full boxes hold ') + full * r.d + '. But ' + eggs(r.rem) + (r.rem === 1 ? ' is' : ' are') + ' still out!' }, { at: r.ans, say: 'One more box, even if it is not full. That is ' + r.ans + '.' }];
        if (r.rem) return ['We want full boxes only, with ' + r.d + ' eggs each.', { at: 1, say: 'Count by ' + r.d + 's: ' + list.join(', ') + '.' }, { at: r.ans, say: eggs(r.rem) + ' left. That is not a full box, so ' + r.ans + ' boxes.' }];
        return ['One box takes ' + r.d + ' eggs. Then start a new one.', { at: 1, say: 'Count by ' + r.d + 's: ' + list.join(', ') + '.' }, { at: r.ans, say: 'All ' + r.n + ' eggs are in. That took ' + r.ans + ' boxes.' }];
      },
      win: function (G) { var r = G.r, b = r.ans + (r.ans === 1 ? ' box' : ' boxes'); return r.share ? 'Yes! ' + r.n + ' shared by ' + r.d + ' is ' + r.ans + ' each.' : 'Yes! ' + b + ' of ' + r.d + '.' + (r.rem ? (r.box ? ' One is not full.' : ' ' + r.rem + ' left.') : ''); },
      why: function (G) { var r = G.r; return r.share ? 'Every nest gets the same. Go along the nests until no eggs are left.' : r.box ? 'The left over eggs need a box too.' : r.rem ? 'Only full boxes count. The rest stay with Granny.' : 'Count how many boxes of ' + r.d + ' you can fill.'; },
      steps: function (G, slip) {
        var r = G.r, out = [], at = 0, i, q, go = function (to) { out.push({ drag: 'granny', toXY: [Math.round(stop(r, to) * 100) / 100, 52] }); at = to; }; if (!r.share) { for (i = 0; i < (slip ? r.trap : r.ans); i++) out.push({ drag: 'box', to: 'mouth' }); return out; }
        if (!slip) { for (i = 0; i < r.ans; i++) go(at ? 0 : r.d); return out; }
        var full = Math.min(r.d, Math.floor(r.n / r.trap)), rest = full < r.d ? r.n - full * r.trap : 0; if (full) for (i = 0; i < r.trap; i++) go(at ? 0 : full);
        if (rest) { if (at !== full) { for (q = 0; q < rest; q++) out.push({ tap: 'nest' + full }); } else for (q = 0; q < rest; q++) go(at === full ? full + 1 : full); } return out;
      },
      check: function (r, d) { return r.share ? d.nests.every(function (v) { return v === r.ans; }) : d.boxes.length === r.ans; },
      trap: function (r, d) { return r.share ? d.nests.slice().sort(down).join() === slipped(r).sort(down).join() : d.boxes.length === r.trap; },
      ready: function (r, d) { return d.moved; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, M = X.memo, gx = r.share ? 9 : 12, dir = 1, mood = 'happy', tickle = 0, scene = '', busyBox = null, held = false, lastX = gx, fresh = -1, party = false, gone = false, wave = 0; M.chicks = M.chicks || 0;
        var V = K.view(X, 0, 24, 100, 100, 3, true), gap = r.share ? 70 / r.d : 0, nw = Math.min(25, gap - 1), live = function () { return X.started() && !X.won() && !st.locked; };
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 34, h: 34, x: 50, y: 66, label: 'Granny Hen', hand: [57, 72], onTap: function (n) { tickle = n; sound('toot'); fx.boom(st, 'petal', 50, 58, { n: 10, colors: ['#ffffff', '#fff0dc'] }); fx.note(st, 66, 46, ['Bok!', 'Hihi!', 'BOK BOK!'][n - 1], '#ffffff'); } });

        /* ---------- hands */
        var say2 = function (t, ms) { X.say(t); X.later(ms || 2600, function () { X.say(X.askFor()); }); };
        var wake = function () { X.wave += 1; if (scene) { scene = ''; } gone = false; X.say(X.askFor()); };
        // one egg out of Granny and into nest i
        var give = function (i) {
          if (!d.left) { sound('no'); mood = 'oh'; return; } d.left -= 1; d.nests[i] += 1; d.hist.push(i); d.moved = true; mood = 'happy'; fresh = i; sound('pop'); var c = cx(r, i), top = FLOOR - 3 - Math.floor((d.nests[i] - 1) / per()) * esize() * 1.1;
          fx.fly(st, '', [c, RAIL + 1], [c, top], { html: '<svg viewBox="-3 -3.500 6 7" style="width:100%;height:100%;overflow:visible">' + egg(0, 0, 5) + '</svg>', size: esize() * 1.2, ms: 240, high: 0 }); if (X.teach >= 2 && !fx.calm) fx.note(st, c, FLOOR - 26, '+1', '#ffffff');
        };
        var esize = function () { return r.d === 2 ? 5.6 : r.d === 3 ? 5 : r.d === 4 ? 4 : 3.4; }, per = function () { return Math.max(2, Math.floor((nw - 1) / esize())); };
        var G1 = null;
        if (r.share) {
          G1 = X.g(st.sprite({ id: 'granny', html: '', w: 15, h: 22, x: gx, y: RAIL - 11, z: 14, drag: true, kind: 'hen', label: 'Granny Hen. Drag her along the nests' }));
          var settle = function () { held = false; wave += 1; gx = Math.max(9, Math.min(91, G1.x)); G1.setHome(gx, RAIL - 11); G1.moveTo(gx, RAIL - 11); lastX = gx; if (gx < 24) dir = 1; else if (gx > 76) dir = -1; X.draw(); };
          var zone = st.zone({ id: 'fence', x: 0, y: 24, w: 100, h: 100, look: 'ghost', layout: 'free', label: 'Along the fence', showLabel: false, accepts: 'hen', z: 2, onDrop: function (sp) { if (sp.zoneRef) sp.zoneRef._remove(sp); settle(); } }); zone.el.style.opacity = 0;
          G1.el.addEventListener('pointermove', function () {
            if (!G1.el.classList.contains('sk-held') || !live()) return; if (!held) { held = true; if (scene) wake(); else X.wave += 1; lastX = gx; X.hand.hide(); } var x = G1.x, was = d.left, i, c; if (Math.abs(x - lastX) < 0.05) return; var q = x > lastX ? 1 : -1; if (dir !== q && Math.abs(x - lastX) > 0.6) dir = q;
            if (G1.y < RAIL + 14) for (i = q > 0 ? 0 : r.d - 1; i >= 0 && i < r.d; i += q) { c = cx(r, i); if ((lastX < c && x >= c) || (lastX > c && x <= c)) give(i); }
            lastX = x; gx = x; if (was !== d.left) X.draw(); else G1.set({ html: hen(), w: 15, h: 22 });
          });
          for (var i0 = 0; i0 < r.d; i0++) (function (i) { K.hot(X, 'nest' + i, cx(r, i), FLOOR - 6, nw, 20, 'Nest ' + (i + 1) + ': one egg', function () { if (scene) wake(); dir = cx(r, i) >= gx ? 1 : -1; gx = cx(r, i); lastX = gx; G1.setHome(gx, RAIL - 11); G1.moveTo(gx, RAIL - 11); give(i); if (!d.left && mood === 'oh') say2('No eggs left!', 1600); }, 6); })(i0);
        } else {
          G1 = X.g(st.sprite({ id: 'box', html: '', w: 24, h: 17, x: 15, y: 97, z: 14, drag: true, kind: 'box', label: 'An empty box. Drag it under the eggs' })); G1.setHome(15, 97);
          st.zone({ id: 'field', x: 0, y: 24, w: 100, h: 100, look: 'ghost', layout: 'free', label: 'The meadow', showLabel: false, accepts: 'box', z: 2, onDrop: function (sp) { if (sp.zoneRef) sp.zoneRef._remove(sp); sp.moveTo(15, 97); } }).el.style.opacity = 0;
          st.zone({ id: 'mouth', x: 28, y: 48, w: 44, h: 32, look: 'ghost', layout: 'free', label: 'Under the eggs', showLabel: false, accepts: 'box', z: 2, onDrop: function (sp) {
            if (sp.zoneRef) sp.zoneRef._remove(sp); sp.moveTo(15, 97, { jump: true }); if (!live()) return; wake(); if (d.boxes.length >= MAX) { sound('no'); say2('The truck is full.', 1800); X.draw(); return; }
            var f = Math.min(r.d, d.left), k = d.boxes.length, mine = (wave += 1), a, q; d.left -= f; d.boxes.push(f); d.moved = true; busyBox = k; for (q = 0; q < f; q++) (function (q) { X.sk.after(90 * q + 140, function () { sound('tick'); }); })(q); if (!f) { sound('air'); say2('No eggs left. It stays empty.', 2000); }
            X.sk.after(fx.calm ? 1 : 330 + f * 90, function () { if (mine !== wave || busyBox !== k) return; a = slot(k); busyBox = -2 - k; X.draw(); fx.fly(st, '', [50, 70], [a[0], a[1] - 3], { html: '<svg viewBox="-12 -16 24 17" style="width:100%;height:100%;overflow:visible">' + carton(0, 0, 21, r.d, f) + '</svg>', size: 15, ms: 380, high: 12, then: function () { if (busyBox === -2 - k) busyBox = null; sound('chop'); X.draw(); } }); }); X.draw();
          } }).el.style.opacity = 0;
        }
        var undo = K.hot(X, 'undo', 10, 113, 15, 15, r.share ? 'The raccoon takes the last egg back' : 'The raccoon takes the last box back', function () {
          if (scene) wake(); if (r.share ? !d.hist.length : !d.boxes.length) { sound('no'); fx.note(st, 14, 101, 'Hm?', '#ffffff'); return; } if (r.share) { d.nests[d.hist.pop()] -= 1; d.left += 1; } else { d.left += d.boxes.pop(); busyBox = null; wave += 1; } fresh = -1; d.moved = r.share ? d.left < r.n : d.boxes.length > 0; sound('tick'); fx.note(st, 14, 101, 'Mine!', '#ffffff');
        }, 9);

        /* ---------- pictures */
        var hen = function () { return '<svg viewBox="' + [gx - 7.5, RAIL - 22, 15, 22].join(' ') + '" style="width:100%;height:100%;overflow:visible;cursor:grab">' + granny(gx, RAIL + (held ? 2.500 : 0), d.left, { dir: dir, m: mood, flap: held, window: true, of: r.n }) + '</svg>'; };
        var wire = function () { var s = D.path('M-1 27.500Q50 34 101 27.500', 'none', 'stroke="#4b3a2f" stroke-width=".5"'), n = Math.min(24, M.chicks), i, t; for (i = 0; i < n; i++) { t = 0.03 + (i + 0.5) * Math.min(0.055, 0.94 / n); s += D.pic('🐥', t * 100, 27.500 + 13 * t * (1 - t) - 1.900, 4.8, i % 3 ? '' : 'class="k-bob" style="animation-delay:' + i * -0.3 + 's"'); } return s; };
        var raccoon = function (load) { var s = D.oval(10, 119.500, 6, 1.200, 'rgba(30,50,10,.3)') + D.pic('🦝', 10, 113.5, 12), i; if (load) for (i = 0; i < Math.min(load, 8); i++) s += egg(10 + (i % 2 ? 0.7 : -0.5), 105.2 - i * 3.700, 4, SHELL, fx.calm ? '' : 'class="k-fall" style="animation-duration:.4s;animation-delay:' + i * 0.12 + 's"'); else if (r.share ? d.hist.length : d.boxes.length) s += P.plank(20.500, 117.5, 8, 5.4, '↩', 4.4); return s; };
        var sign = function (x, y, t, hot) { return D.rect(x - 4, y - 2.900, 8, 5.800, hot ? '#fff' : '#fff8e8', 1.600, 'stroke="' + (hot ? '#e5383b' : WOOD) + '" stroke-width="' + (hot ? 0.9 : 0.6) + '"') + K.txt(x, y + 1.700, t, 4.6, hot ? '#c22b2e' : INK); };
        var fence = function () { var s = '', i; for (i = 0; i < 7; i++) s += D.rect(4 + i * 15.100, RAIL - 1.500, 2, 11, '#a8662f', 0.6) + D.rect(4 + i * 15.100, RAIL - 1.500, 0.7, 11, '#d79a5e', 0.3); return s + D.rect(-1, RAIL, 102, 2.200, '#c98a4c', 0.8) + D.rect(-1, RAIL, 102, 0.700, '#efc08a', 0.35) + D.rect(-1, RAIL + 5, 102, 1.600, '#b5763c', 0.6); };
        var low = function () { return Math.min.apply(null, d.nests); }, high = function () { return Math.max.apply(null, d.nests); };
        var nests = function () {
          var s = '', i, j, c, v, e = esize(), p = per(), marks = X.teach >= 1 || X.help || X.won(), sz = Math.min(19, gap * 1.02), sad;
          for (i = 0; i < r.d; i++) {
            c = cx(r, i); v = shownNests()[i]; sad = scene === 'unfair' && v === Math.min.apply(null, shownNests()); s += '<g>' + D.pic(X.pick(), c, FLOOR - 6.500 - sz * 0.42 - (v > p && !X.won() ? e * 0.7 : 0) - (sad ? 1.500 : 0), sz * (sad ? 1.150 : 1), sad ? 'class="k-shake"' : X.won() ? 'class="k-bob" style="animation-duration:.7s;animation-delay:' + i * -0.17 + 's"' : '') + '</g>';
            if (X.won()) { for (j = 0; j < Math.min(v, 6); j++) s += '<g class="k-pop" style="animation-delay:' + (0.2 + i * 0.07 + j * 0.06).toFixed(2) + 's">' + D.pic(j % 2 ? '🐥' : '🐣', c + (j % 3 - (Math.min(v, 3) - 1) / 2) * Math.min(4.600, nw / 3.200), FLOOR - 2.400 - Math.floor(j / 3) * 4, 5.600) + '</g>'; }
            else for (j = 0; j < Math.min(v, p * 4); j++) { var row = Math.floor(j / p), inRow = Math.min(p, v - row * p); s += egg(c + (j % p - (inRow - 1) / 2) * e, FLOOR - 2.600 - row * e * 1.050, e * 0.94, SHELL, i === fresh && j === v - 1 && !fx.calm ? 'class="k-pop" style="animation-delay:.2s"' : ''); }
            s += nest(c, FLOOR, nw); if (marks || sad) s += sign(c, FLOOR + 7.4, v, sad);
          }
          return s;
        };
        var shownNests = function () { return d.nests; };
        // the big basket over the loading place: the lowest eggs go first
        var basket = function () {
          var rows = [4, 6, 8, 10], n = scene === 'chase' || X.won() ? 0 : d.left, k = 0, i, q, c, s = P.grad(['#e2b06c', '#b97a3c', '#8f5626']), o = s.def, place = [], y;
          o += D.path('M22 33q-1 -1.500 1 -1.500h54q2 0 1 1.500L64 55.500q-.6 1.500 -2 1.500H38q-1.400 0 -2 -1.500z', s.url) + D.path('M25.500 34.500h49L62.500 54H37.500z', '#5f3617'); for (i = 0; i < 4 && k < n; i++) { c = Math.min(rows[i], n - k); y = 51 - i * 5.100; for (q = 0; q < c; q++) place.push([50 + (q - (c - 1) / 2) * 4.300, y]); k += c; }
          for (i = place.length - 1; i >= 0; i--) o += egg(place[i][0], place[i][1], 4.200);
          if ((X.teach >= 2 || X.help) && n && !X.won() && !scene) for (i = 0; i < Math.min(r.d, n); i++) o += D.oval(place[i][0], place[i][1], 2.500, 3.100, 'none', 'stroke="#ff6b35" stroke-width=".7" class="k-glow"');
          o += '<g stroke="#7a4a1f" stroke-width=".6" fill="none" opacity=".8"><path d="M23 35.500L36.500 55.500M77 35.500L63.500 55.500"/></g>' + D.rect(20, 30.500, 60, 3, '#d79a5e', 1.500) + D.rect(20, 30.500, 60, 0.900, '#f5cf9b', 0.45) + D.poly([[43, 56.500], [57, 56.500], [54.500, 60.500], [45.500, 60.500]], '#8f5626');
          if (X.teach >= 1 || X.help) o += sign(84.5, 37, d.left); return o;
        };
        var slot = function (i) { return [51.500 + (i % 3) * 12.400, 101 - Math.floor(i / 3) * (carton.h(10.600, r.d) + 0.6)]; };
        var truck = function () {
          var s = '', i, a, g = P.grad(['#ffcf4d', '#f2a51f']), t = P.grad(['#e8584a', '#c23a2e']); s += g.def + t.def + D.oval(71, 109.500, 28, 1.800, 'rgba(30,50,10,.3)');
          for (i = 0; i < d.boxes.length; i++) if (i !== busyBox && busyBox !== -2 - i) { a = slot(i); s += carton(a[0], a[1], 10.600, r.d, d.boxes[i]); if (scene === 'frog' && !d.boxes[i] && i === d.boxes.indexOf(0)) s += '<g class="k-pop">' + D.pic('🐸', a[0], a[1] - 9, 9, 'class="k-bob"') + '</g>'; if (scene === 'rattle' && d.boxes[i] && d.boxes[i] < r.d) s += D.rect(a[0] - 6.200, a[1] - carton.h(10.600, r.d) - 0.6, 12.400, carton.h(10.600, r.d) + 1.200, 'none', 1.400, 'stroke="#e5383b" stroke-width=".9" stroke-dasharray="1.800 1.200" class="k-glow"'); }
          s += D.rect(44, 101, 40, 2.600, '#8f5626', 0.6) + D.rect(44, 97, 1.400, 5, '#8f5626', 0.4) + D.path('M83.500 103.600V88q0 -1.500 1.500 -1.500h6.500q1.400 0 2 1.300l3 6.700q1.500 .5 1.500 2v7.100z', t.url) + D.path('M86 88.800h5.200l2.700 6.200H86z', '#cdefff') + D.pic(X.pick(), 89, 91.6, 6.4) + D.rect(83.500, 98.500, 15, 1.200, '#fff3dd') + D.circ(97.200, 101, 0.9, '#fff3b0');
          return s + [52, 76, 91].map(function (x) { return D.circ(x, 105.5, 3.600, '#2f2a35') + D.circ(x, 105.5, 1.700, '#d7dbe6') + D.rect(x - 0.3, 104, 0.6, 3, '#8b90a3'); }).join('');
        };
        var arrow = function () { // which way it goes
          if (!(X.teach >= 2 || (X.teach && !d.moved)) || X.won() || scene || held || X.demo) return ''; var w = 'stroke="#ffffff" stroke-width="1.300" stroke-dasharray="2.400 1.800" class="k-glow"'; if (!r.share) return d.boxes.length && X.teach < 2 || !d.left || d.boxes.length >= r.ans ? '' : D.path('M22 88Q28 74 40 70', 'none', w) + D.poly([[44, 68.8], [39, 67.6], [40.600, 72.400]], '#ffffff', 'class="k-glow"');
          if (!d.left) return ''; var right = gx < 50, a = right ? gx + 13 : gx - 13, b = right ? 92 : 8; return D.path('M' + a + ' ' + (RAIL - 5) + 'H' + (right ? b - 4 : b + 4), 'none', w) + D.poly([[b, RAIL - 5], [right ? b - 4.500 : b + 4.500, RAIL - 7.600], [right ? b - 4.500 : b + 4.500, RAIL - 2.400]], '#ffffff', 'class="k-glow"');
        };
        var dance = function () { var n = Math.min(21, Math.max(6, M.chicks)), s = D.rect(0, 24, 100, 100, 'rgba(255,240,190,.25)'), i, c = 7; for (i = 0; i < n; i++) s += D.pic(i % 4 === 2 ? '🐣' : '🐥', 9 + (i % c) * 13.6 + (Math.floor(i / c) % 2 ? 4 : 0) - 2, 80 + Math.floor(i / c) * 11, 11, 'class="k-bob" style="animation-duration:' + (0.5 + (i % 3) * 0.12) + 's;animation-delay:' + i * -0.13 + 's"'); return s + granny(48, 68, 0, { s: 1.35, m: 'nap' }) + D.text(68, 40, 'Z', 6, '#ffffff', 'middle', '#3f88c5') + D.text(74, 34, 'z', 4.6, '#ffffff', 'middle', '#3f88c5'); };
        var draw = function () {
          var s = wire(), play = X.step() === 2, on = live() && !party;
          if (party) { V.set(dance()); G1.hide(); X.go([50, 117, 44, 11]); return; }
          if (!play) s += '<g class="' + (tickle ? 'k-shake' : '') + '" data-n="' + tickle + '">' + granny(50, 82, Math.round(r.n * tickle / 3), { s: 1.55, m: tickle ? 'yay' : 'happy', window: true, of: r.n }) + '</g>';
          else if (r.share) { s += fence() + nests() + arrow(); if (!on) s += granny(gx, RAIL, X.won() ? 0 : scene === 'left' ? 0 : d.left, { dir: dir, m: X.won() ? 'yay' : 'oh', window: !X.won(), of: r.n }); s += raccoon(scene === 'left' ? d.left : 0); }
          else {
            s += D.path('M41 80q9 4 18 0', 'none', 'stroke="rgba(255,255,255,.7)" stroke-width="1" stroke-dasharray="2 1.600"') + basket() + granny(12, 71, 0, { s: 0.95, m: X.won() ? 'yay' : scene ? 'oh' : 'happy' }); if (busyBox != null && busyBox >= 0) s += carton(50, 78, 21, r.d, d.boxes[busyBox], { drop: true }); s += '<g data-t="1">' + (gone ? '' : truck()) + '</g>';
            if (scene === 'chase') { s += '<g data-r="1">'; for (var q = 0; q < Math.min(d.left, 8); q++) s += runner(34 - (q % 4) * 7.5 + (q > 3 ? 3 : 0), 103 - (q > 3 ? 7 : 0), 6, q); s += '</g>'; } if (X.won() && r.rem && !r.box) { s += '<g class="k-pop" style="animation-delay:.5s">'; for (q = 0; q < d.left; q++) s += D.pic('🐥', 29 + q * 8, 68, 8.5); s += '</g>'; }
            s += D.oval(15, 106, 11, 1.600, 'rgba(30,50,10,.28)') + carton(15, 105.500, 19, r.d, 0) + (on ? '' : carton(15, 103, 21, r.d, 0)) + raccoon(0);
          }
          V.set(s + (play ? arrow2() : ''));
          if (on) { G1.show(); if (r.share) { G1.set({ html: hen(), w: 15, h: 22 }); if (!held) { G1.setHome(gx, RAIL - 11); } } else G1.set({ html: '<svg viewBox="-12 -16.500 24 17" style="width:100%;height:100%;overflow:visible;cursor:grab">' + D.rect(-12, -16.500, 24, 17, 'rgba(0,0,0,0)') + carton(0, -1.500, 21, r.d, 0) + '</svg>', w: 24, h: 17 }); } else G1.hide();
          X.go(play ? [62, 116, 44, 12] : null, r.share ? 'Hatch!' : 'Drive!');
        };
        var arrow2 = function () { return r.share ? '' : arrow(); };
        var run = function (sel, to, ms) { if (fx.calm) return; var g = V.sprite.el.querySelector(sel); if (g && g.animate) g.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(' + to * 0.1 + 'px,-.6px)', offset: 0.25 }, { transform: 'translate(' + to + 'px,0)' }], { duration: ms, easing: 'ease-in', fill: 'forwards' }); };
        var rest = function (ms) { X.later(ms, function () { scene = ''; gone = false; mood = 'happy'; X.say(X.askFor()); }); };
        return {
          draw: draw,
          point: function () { if (X.demo || held || scene) return null; if (r.share) return d.left && (X.teach >= 2 || (X.teach && !d.moved)) ? [gx + 3, RAIL - 4] : null; return d.boxes.length < r.ans && (X.teach >= 2 || (X.teach && !d.moved)) ? [17, 101] : null; },
          miss: function () {
            busyBox = null; wave += 1; mood = 'oh'; var few, i;
            if (r.share) {
              if (low() !== high()) { scene = 'unfair'; few = low(); sound('no'); fx.shake(st, 0.5); X.say(few ? '“Hey! ' + (X.solo ? 'I have less!' : 'Only ' + few + ' for me?') + '”' : '“Hey! My nest is empty!”'); for (i = 0; i < r.d; i++) if (d.nests[i] === few) fx.boom(st, 'dust', cx(r, i), FLOOR, { n: 7 }); }
              else { scene = 'left'; X.say(X.solo ? 'Oops! I am not empty yet.' : eggs(d.left) + ' still in me! Plop, plop.'); for (i = 0; i < Math.min(6, d.left); i++) (function (i) { X.sk.after(i * 120, function () { sound('pop'); }); })(i); }
              rest(3300); return;
            }
            var empty = d.boxes.indexOf(0) >= 0, loose = d.left > 0 && (r.box || d.left >= r.d);
            if (empty) { scene = 'frog'; sound('toot'); X.say('“Ribbit. This box was empty.”'); X.sk.after(60, function () { fx.boom(st, 'star', 64, 88, { n: 10 }); }); rest(3300); return; }
            if (loose) { scene = 'chase'; X.say('“Wait for ' + (d.left === 1 ? 'me' : 'us') + '!” ' + (X.solo ? '' : eggs(d.left) + (d.left === 1 ? ' has' : ' have') + ' no box.')); X.sk.after(260, function () { run('[data-t]', 62, 1500); run('[data-r]', 70, 2600); sound('toot'); }); rest(3500); return; }
            scene = 'rattle'; X.say('“Rattle, rattle! One box is not full.”'); X.sk.after(40, function () { var g = V.sprite.el.querySelector('[data-t]'); if (g && g.animate && !fx.calm) g.animate([0, -0.8, 0.8, -0.8, 0.8, 0].map(function (v) { return { transform: 'translate(' + v + 'px,0) rotate(' + v * 0.3 + 'deg)' }; }), { duration: 420, iterations: 3 }); }); rest(3300);
          },
          win: function () {
            busyBox = null; wave += 1; scene = ''; mood = 'yay'; if (!X.demo) M.chicks += Math.min(5, r.ans);
            if (r.share) { X.say(r.ans + ' each. That is fair!'); X.sk.after(200, function () { for (var i = 0; i < r.d; i++) fx.boom(st, 'star', cx(r, i), FLOOR - 6, { n: 7, size: 0.8 }); fx.boom(st, 'confetti', 50, 60, { n: 40 }); }); }
            else { X.say(r.ans + (r.ans === 1 ? ' box' : ' boxes') + '! Off they go.' + (r.rem && !r.box ? ' ' + (r.rem === 1 ? 'One stays' : r.rem + ' stay') + ' with me.' : '')); X.sk.after(500, function () { sound('toot'); fx.boom(st, 'smoke', 46, 106, { n: 10 }); run('[data-t]', 64, 1500); }); X.sk.after(300, function () { fx.boom(st, 'confetti', 50, 50, { n: 40 }); }); }
            if (X.index === X.total - 1 && !X.demo) X.sk.after(2400, function () { party = true; X.draw(); X.say('Phew! Now I need a nap.'); fx.finale(X); });
          }
        };
      }
    });
  });
})();
