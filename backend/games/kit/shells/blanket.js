/* Sidekick game shell: blanket. Nap Time, for measuring a length with same-size units. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   A very long, very sleepy pet wants to lie down. The child lays pillows under it, one for every place on the mat, from its nose to its tail.
   Then the pet flops down on them, and the picture shows how good the measuring was: where a pillow is missing, the pet sags down to the cold floor.
   On an empty pillow a rooster sits down and crows. All pillows are the same size, so the number of pillows is how long the pet is.
     long: 6                 the pet is 6 pillows long and stands at the edge of the mat
     long: 5, shift: 3       the pet stands 3 places in from the edge. The pillows have to start under its nose, not at the edge.
     long: 6, loose: true    Teddy has laid the pillows already, but with space in between, so only a few of them reach the tail (the trap says how
                             many). An elephant pushes them together, and then the child sees that more are needed.
   The child taps or sweeps the floor, or drags a pillow out of the basket. A tap on a pillow takes it away again.
   Teaching fades: round 1 (teach 2) numbers the pillows, shows where the nose and the tail are and points at the next place. Round 2 numbers them.
   After that they are plain until a miss. Every pet that sleeps well has a dream, and at the end all of them sleep in one big bunk bed.
   Round keys: long (2 to 11), shift (0 to 6; long + shift up to 12), loose (not with shift; the trap is how many loose pillows lie there, 2 or more, fewer than long),
               trap (how many pillows the known slip lays, starting at the edge; not a right answer), teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), rounds (3 to 6), pets (six emoji). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, PI = Math.PI;
  var N = 12, U = 7, X0 = 8, FLOOR = 77.5, TOP = 71, STAND = 50, HUE = ['#ff8fb1', '#6ec6ff', '#ffc83d', '#58d6c9', '#b48cf2', '#ffa25c'], DREAMS = ['🍪', '🐟', '🧀', '🥕', '🍦', '🧁'];
  var KIND = { '🐱': ['cat', '#f7b45f'], '🐶': ['dog', '#cf985f'], '🐻': ['bear', '#b27c4f'], '🐰': ['rabbit', '#f4ece6'], '🦊': ['fox', '#f28d4c'], '🐸': ['frog', '#92d36e'] };
  var n2 = function (v) { return Math.round(v * 100) / 100; }, lim = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, whole = function (v) { return typeof v === 'number' && v % 1 === 0; };
  var run = function (X, ms, step, done) { if (fx.calm) { step(1); if (done) done(); return; } var t0 = null, tick = function (t) { if (!X.stage.el.isConnected) return; if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / ms); if (step(k) === false) return; if (k < 1) window.requestAnimationFrame(tick); else if (done) done(); }; window.requestAnimationFrame(tick); };

  /* ---------------------------------------------------------------- the place: a bedroom at night, with the moon in the window */
  K.look('blanket', { world: 'wall:#6f74b8:none|none|0||bell|-3', host: '🧸', fx: 'snip', art: function (p) {
    var t = p.top, T = p.T, w = P.grad(['#5257a0', '#8587cc', '#a9a3dd']), sk = P.grad(['#1c2358', '#3c4a93', '#7a7fc6']), fl = P.grad(['#c9915f', '#a86f45']), rug = P.grad(['#8f7bd1', '#6f5bb5']), s = w.def + sk.def + fl.def + rug.def + '<rect width="100" height="' + T + '" fill="' + w.url + '"/>', i, x, y;
    for (i = 0; i < 40; i++) { x = (i % 8) * 13.4 + (Math.floor(i / 8) % 2) * 6.7; y = 4 + Math.floor(i / 8) * 17; s += '<path d="M0 -1.300L.35 -.35 1.300 0 .35 .35 0 1.300 -.35 .35 -1.300 0 -.35 -.35z" transform="translate(' + n2(x) + ' ' + y + ')" fill="#ffffff" opacity=".22"/>'; }
    // the window: a big moon that sleeps too
    s += D.rect(56, t + 25.6, 34, 29, '#f3e3d0', 2) + D.rect(58, t + 27.6, 30, 25, sk.url, 1); for (i = 0; i < 16; i++) s += D.circ(59 + p.rnd() * 28, t + 28.6 + p.rnd() * 20, 0.18 + p.rnd() * 0.3, '#ffffff');
    s += P.moon(79, t + 36, 5.4) + '<path d="M76.400 ' + (t + 35.6) + 'q1 1 2 0M80 ' + (t + 35.6) + 'q1 1 2 0M78.200 ' + (t + 38) + 'q1 .8 2 0" fill="none" stroke="#b8975a" stroke-width=".5" stroke-linecap="round"/><path d="M58 ' + (t + 49) + 'q8 -5 16 -1.500t14 -.5v5.600h-30z" fill="#2b3a78"/>' + D.rect(72.2, t + 27.6, 1.4, 25, '#f3e3d0') + D.rect(58, t + 39.6, 30, 1.2, '#f3e3d0') + D.rect(54.6, t + 54, 36.8, 2, '#e6cfb4', 1);
    // a night light, a picture and a string of paper stars
    s += '<path d="M2 ' + (t + 26) + 'q24 9 50 1" fill="none" stroke="#d8d3f2" stroke-width=".4"/>'; for (i = 0; i < 5; i++) s += '<path d="M0 -2.400L.7 -.8 2.400 -.7 1.100 .4 1.500 2.100 0 1.200 -1.500 2.100 -1.100 .4 -2.400 -.7 -.7 -.8z" transform="translate(' + (7 + i * 10) + ' ' + n2(t + 29.6 + Math.sin((i + 0.5) / 5 * PI) * 3) + ')" fill="' + ['#ffd98a', '#ff9fb8', '#9fe3d0', '#ffd98a', '#a8c8ff'][i] + '"/>';
    s += P.glow(16, t + 48, 17, '#ffd98a', 0.75) + '<path d="M11.500 ' + (t + 48.6) + 'l2 -7h5l2 7z" fill="#ffe9b8"/>' + D.rect(15.2, t + 48.6, 1.6, 6.4, '#8a5a3a') + D.oval(16, t + 55.4, 3.4, 1, '#8a5a3a') + D.rect(8, t + 56, 17, 1.8, '#8a5a3a', 0.6) + D.rect(9.4, t + 57.8, 1.4, 6, '#7a4c30') + D.rect(22.2, t + 57.8, 1.4, 6, '#7a4c30') + D.rect(33, t + 40, 12.4, 10, '#f3e3d0', 1) + D.rect(34.2, t + 41.2, 10, 7.6, '#ffe0d0', 0.5) + p.pic('🧸', 39.2, t + 45, 6.4);
    // the floor and a soft rug
    s += D.rect(0, t + 62, 100, T, fl.url) + D.rect(0, t + 61, 100, 1.6, '#f3e3d0'); for (i = 0; i < 6; i++) s += D.line(0, t + 67 + i * 10.6, 100, t + 67 + i * 10.6, '#8a5735', 0.35, 'opacity=".5"');
    s += D.oval(50, t + 77, 56, 11.5, rug.url) + D.oval(50, t + 77, 53, 10.2, 'none', 'stroke="#cdbff5" stroke-width=".7" stroke-dasharray="2 1.600"');
    return s;
  } });

  /* ---------------------------------------------------------------- the pets: a head for each, and one very long body */
  var head = function (pet, x, y, s, mood, cap) {
    var k = KIND[pet]; if (!k) return D.pic(pet, x, y, 11.5 * s);
    var c = k[1], t = k[0], dk = P.dark(c, 0.28), g = P.grad([P.light(c, 0.22), c, P.dark(c, 0.08)]), ink = '#33222b', o = '', ey = t === 'frog' ? -4.2 : -0.6, ex = t === 'frog' ? 2.9 : 2.2, m = '';
    var pair = function (f) { return f(-1) + f(1); };
    if (t === 'cat' || t === 'fox') o += pair(function (d) { return '<path d="M' + d * 5.2 + ' -1.500L' + d * 5 + ' -7.600L' + d * 1.2 + ' -4.800z" fill="' + (t === 'fox' ? dk : c) + '" stroke="' + (t === 'fox' ? dk : c) + '" stroke-width=".8" stroke-linejoin="round"/><path d="M' + d * 4.4 + ' -3.400L' + d * 4.4 + ' -6.200L' + d * 2.4 + ' -4.700z" fill="#ffc2cc"/>'; });
    if (t === 'bear') o += pair(function (d) { return D.circ(d * 4.1, -4.3, 2, c) + D.circ(d * 4.1, -4.3, 1.1, P.light(c, 0.4)); });
    if (t === 'rabbit') o += pair(function (d) { return '<g transform="rotate(' + d * (mood === 'sleep' ? 62 : 12) + ' ' + d * 2 + ' -4)">' + D.oval(d * 2.1, -8.2, 1.5, 4.4, c, 'stroke="#d9ccc4" stroke-width=".3"') + D.oval(d * 2.1, -8, 0.7, 3, '#ffc2cc') + '</g>'; });
    if (t === 'frog') o += pair(function (d) { return D.circ(d * 2.9, -4.2, 2.2, c); });
    o += D.oval(0, 0, 5.6, 5.1, g.url, t === 'rabbit' ? 'stroke="#d9ccc4" stroke-width=".3"' : '');
    if (t === 'dog') o += pair(function (d) { return '<path d="M' + d * 3.6 + ' -4.400q' + d * 3.6 + ' -.4 ' + d * 3 + ' 5.400q' + d * -1.6 + ' 1.600 ' + d * -2.6 + ' -1.200z" fill="' + dk + '"/>'; });
    if (t === 'fox') o += '<path d="M-5.300 1.200q2.600 -.6 3.700 .8l1.600 2.900q-4.200 .3 -5.300 -3.700zM5.300 1.200q-2.600 -.6 -3.700 .8l-1.600 2.900q4.200 .3 5.300 -3.700z" fill="#ffffff"/>';
    if (t === 'cat') o += '<path d="M-1 -4.900l.3 1.500M.9 -4.900l-.2 1.500M0 -5v1.900" stroke="' + dk + '" stroke-width=".55" stroke-linecap="round"/>' + pair(function (d) { return '<path d="M' + d * 3.6 + ' 1.400l' + d * 3 + ' -.5M' + d * 3.6 + ' 2.100l' + d * 2.900 + ' .5" stroke="#ffffff" stroke-width=".3" stroke-linecap="round"/>'; });
    if (t !== 'frog') o += D.oval(0, 2.1, t === 'rabbit' ? 1.7 : 2.3, 1.6, t === 'bear' || t === 'dog' ? P.light(c, 0.5) : '#ffffff', t === 'fox' ? 'opacity="0"' : '');
    // eyes and mouth
    if (mood === 'sleep' || mood === 'yawn') m += pair(function (d) { return '<path d="M' + n2(d * ex - 1) + ' ' + ey + 'q1 1.200 2 0" fill="none" stroke="' + ink + '" stroke-width=".55" stroke-linecap="round"/>'; });
    else if (mood === 'wow') m += pair(function (d) { return D.circ(d * ex, ey, 1.6, '#ffffff', 'stroke="' + ink + '" stroke-width=".2"') + D.circ(d * ex, ey, 0.6, ink); });
    else m += pair(function (d) { return D.circ(d * ex, ey, 1.05, ink) + D.circ(d * ex + 0.35, ey - 0.35, 0.36, '#ffffff') + '<path d="M' + n2(d * ex - 1.3) + ' ' + n2(ey - 1.5) + 'q1.300 -.6 2.600 0" fill="none" stroke="' + P.dark(c, 0.3) + '" stroke-width=".4" stroke-linecap="round"/>' ; });
    if (t !== 'frog') m += D.oval(0, 1.1, 0.9, 0.65, t === 'cat' || t === 'rabbit' ? '#ff8fa3' : ink);
    m += mood === 'wow' ? D.oval(0, 3.3, 1.2, 1.4, '#8c2f3a') : mood === 'yawn' ? D.oval(0, 3.1, 1.6, 1.8, '#8c2f3a') + D.oval(0, 4.1, 0.9, 0.6, '#ff9fb0') : t === 'frog' ? '<path d="M-3 1.500q3 2.400 6 0" fill="none" stroke="' + ink + '" stroke-width=".5" stroke-linecap="round"/>' : '<path d="M-1.300 2.400q.65 .8 1.300 0 .65 .8 1.300 0" fill="none" stroke="' + ink + '" stroke-width=".45" stroke-linecap="round"/>';
    m += pair(function (d) { return D.circ(d * 4, 1.6, 0.8, '#ff8fa3', 'opacity=".5"'); });
    if (cap) m += '<path d="M-4.600 -3.400q3.400 -6.600 10.400 -3.600 2.600 1.400 2.200 4.400 -2 -2.200 -3.600 -1.600z" fill="' + cap + '"/><path d="M-5 -2.900q4.800 -2.600 9.600 -.6" fill="none" stroke="#ffffff" stroke-width="1.500" stroke-linecap="round"/>' + D.circ(8, -2.2, 1.1, '#ffffff');
    return P.at(x, y, s, g.def + o + m);
  };
  // the long body along a list of points [[x, y], ...], with a pattern of its own and a tail that curls up at the end
  var body = function (pet, pts, stand, wag) {
    var k = KIND[pet] || ['pet', '#f0a868'], c = k[1], dk = P.dark(c, 0.26), t = k[0], d = 'M' + n2(pts[0][0]) + ' ' + n2(pts[0][1]), i, e = pts[pts.length - 1], s = '', rim = t === 'rabbit' ? '#d3c4ba' : dk;
    for (i = 1; i < pts.length - 1; i++) d += 'Q' + n2(pts[i][0]) + ' ' + n2(pts[i][1]) + ' ' + n2((pts[i][0] + pts[i + 1][0]) / 2) + ' ' + n2((pts[i][1] + pts[i + 1][1]) / 2); d += 'L' + n2(e[0]) + ' ' + n2(e[1]);
    // the tail
    s += t === 'rabbit' ? D.circ(e[0] + 2.6, e[1] - 3.6, 2.5, '#ffffff', 'stroke="' + rim + '" stroke-width=".3"') : t === 'frog' ? '' : t === 'bear' ? D.circ(e[0] + 2.8, e[1] - 3.4, 2, dk) : '<g transform="rotate(' + n2(wag || 0) + ' ' + n2(e[0] + 1) + ' ' + n2(e[1] - 2) + ')"><path d="M' + n2(e[0] + 0.6) + ' ' + n2(e[1] - 1.6) + 'q5.600 -5.500 1.600 -12" fill="none" stroke="' + rim + '" stroke-width="' + (t === 'fox' ? 5.4 : 3.6) + '" stroke-linecap="round"/><path d="M' + n2(e[0] + 0.6) + ' ' + n2(e[1] - 1.6) + 'q5.600 -5.500 1.600 -12" fill="none" stroke="' + c + '" stroke-width="' + (t === 'fox' ? 4.6 : 2.8) + '" stroke-linecap="round"/>' + (t === 'fox' ? D.circ(e[0] + 2, e[1] - 13.4, 2.2, '#ffffff') : '') + '</g>';
    if (stand) [pts[0][0] + 3.4, pts[0][0] + 7.2, e[0] - 5.4, e[0] - 1.6].forEach(function (x, j) { if (j === 1 && e[0] - pts[0][0] < 14) return; var y = e[1]; s += D.rect(x - 1.5, y + 2, 3, stand - y - 2.4, j % 2 ? dk : P.dark(c, 0.12), 1.4) + D.oval(x - 0.4, stand - 0.8, 2.1, 1.1, P.light(c, 0.35)); });
    s += D.path(d, 'none', 'stroke="' + rim + '" stroke-width="10" opacity=".9"') + D.path(d, 'none', 'stroke="' + c + '" stroke-width="9.200"');
    for (i = 2; i < pts.length - 1; i += t === 'dog' ? 5 : t === 'frog' ? 3 : 2) { var x = pts[i][0], y = pts[i][1]; if (x < pts[0][0] + 6) continue; if (t === 'cat') s += D.line(x, y - 4, x + 0.5, y - 1.4, dk, 1, 'opacity=".7"'); else if (t === 'dog') s += D.oval(x, y - 1.8, 2.6, 1.9, dk, 'opacity=".6"'); else if (t === 'frog') s += D.circ(x, y - 2, 1, dk, 'opacity=".5"'); }
    return s + '<g transform="translate(0 2.700)">' + D.path(d, 'none', 'stroke="' + P.light(c, 0.5) + '" stroke-width="2.600" opacity=".55"') + '</g>';
  };
  var pillow = function (x, y, h, c, num, more) { var g = P.grad([P.light(c, 0.5), P.light(c, 0.08), P.dark(c, 0.06)]), w = U - 0.3, a = x + 0.15, t = y - h; return '<g ' + (more || '') + '>' + g.def + '<path d="M' + n2(a + 0.6) + ' ' + n2(t + 0.3) + 'q' + n2(w / 2 - 0.6) + ' -1.300 ' + n2(w - 1.2) + ' 0 1 .2 .5 1.600q-.7 ' + n2(h / 2 - 1.6) + ' 0 ' + n2(h - 3.2) + 'q.4 1.400 -.5 1.500q' + n2(-w / 2 + 0.6) + ' .9 ' + n2(-w + 1.2) + ' 0q-.9 -.1 -.5 -1.500q.7 ' + n2(-h / 2 + 1.6) + ' 0 ' + n2(-h + 3.2) + 'q-.5 -1.400 .5 -1.600z" fill="' + g.url + '" stroke="' + P.dark(c, 0.22) + '" stroke-width=".4"/>' + D.line(a + 1.6, t + 1.3, a + w - 2.2, t + 1.2, '#ffffff', 0.6, 'opacity=".7"') + '</g>' + (num ? K.txt(x + U / 2, y - h / 2 + 1.8, num, 4.8, '#4a2b55') : ''); };

  S.shell.add('blanket', function (spec) {
    return K.build('blanket', spec, {
      picks: ['🐱', '🐶', '🐻', '🐰', '🦊', '🐸'], pickKey: 'pets', pickLabel: 'Pick this pet', lines: ['Who is sleepy?', 'Rock it to sleep! Tap 3 times.'], intro: 'Pick a pet. Rock it to sleep!',
      host: '🧸', hostLabel: 'The nap teddy', emoji: '💤', done: 'Shh! Everyone is asleep.', last: 'Last nap. You can do it!', askSize: 4.4, cheerAt: [26, 30], finale: 5200, pickY: 108,
      star: function (G, k) { return DREAMS[k % DREAMS.length]; },
      read: function (o, name) {
        var sh = o.shift == null ? 0 : o.shift;
        if (!whole(o.long) || o.long < 2 || o.long > 11 || !whole(sh) || sh < 0 || sh > 6 || o.long + sh > N) fail('blanket', name + ' needs `long` (2 to 11) and `shift` (0 to 6) that fit on a mat of 12');
        if (!whole(o.trap) || o.trap < 1 || o.trap > N || (sh === 0 && o.trap === o.long)) fail('blanket', name + ' needs a `trap`: a number of pillows, 1 to 12, that is not a right answer');
        if (o.loose && (sh || o.trap >= o.long || o.trap < 2)) fail('blanket', name + ' with `loose` needs no shift and a `trap` smaller than `long`');
        return { long: o.long, shift: sh, trap: o.trap, loose: !!o.loose, pitch: o.loose ? (o.long - 1) / (o.trap - 1) : 1 };
      },
      like: function (r) { return r.loose ? 'loose' : r.shift ? 'shift' : 'long'; },
      data: function (G) { var r = G.r, i, on = []; if (r.loose) for (i = 0; i < r.trap; i++) on.push(i * r.pitch); return { on: on, tight: !r.loose }; },
      say: function (G) { var r = G.r; return r.loose ? 'Push the pillows together. Then lay more, up to the tail.' : r.shift ? 'Start under the nose. Lay pillows up to the tail.' : 'Lay pillows from its nose to its tail.'; },
      ask: function (G) { var r = G.r; return r.loose ? 'Teddy laid my pillows. Are they good for a nap?' : r.shift ? 'I am so sleepy! Start the pillows at my nose.' : 'I am so long! How many pillows do I need?'; },
      action: 'Good night!',
      win: function (G) { return 'Yes! ' + G.r.long + ' pillows, nose to tail.'; },
      why: function (G) { var r = G.r; return r.loose ? 'Pillows must touch, with no space between. Push them, then see how many more fit.' : r.shift ? 'Put the first pillow under the nose. Then count to the tail.' : 'Lay pillows until they reach the tail. Then stop.'; },
      // the opening example (how: what to do) and "Let's do one together" (lesson: why it works)
      how: function (G) { var r = G.r; return r.loose ? ['There are holes! Push the pillows together.', { at: 1, say: 'Now lay more, up to the tail.' }] : r.shift ? ['The nose is here! Tap the floor under it.', { at: 1, say: 'Lay pillows up to the tail. Then stop.' }] : ['Tap the floor under the nose. A pillow lands there.', { at: r.long - 1, say: 'Stop when you reach the tail.' }]; },
      lesson: function (G) {
        var r = G.r, n = r.long + ' pillows'; if (r.loose) return ['There are holes. The cold floor comes through!', { at: 1, say: 'Now they touch, and there is room for more.' }, { at: 99, say: 'No holes. ' + n + ', nose to tail.' }];
        if (r.shift) return ['Do not start at the edge. Look for the nose!', { at: 1, say: 'One under the nose. Now count up to the tail.' }, { at: 99, say: n + ', nose to tail. No empty ones.' }];
        return ['Start at the nose. All pillows are the same size.', { at: r.long - 1, say: 'Look at the tail. One more fits.' }, { at: 99, say: 'Stop at the tail! ' + n + ' long.' }];
      },
      steps: function (G, slip) {
        var r = G.r, out = [], i, a = slip ? 0 : r.shift, n = slip ? r.trap : r.long; if (r.loose && slip) return [{ tap: 'pet' }];
        if (r.loose) { out.push({ drag: 'push', toXY: [X0 + r.trap * U + 4, 73] }); a = r.trap; n = r.long - r.trap; } for (i = 0; i < n; i++) out.push({ tap: 's' + (a + i) }); return out;
      },
      check: function (r, d) { return d.on.length === r.long && d.on.every(function (v, i) { return Math.abs(v - r.shift - i) < 0.01; }); },
      trap: function (r, d) { return d.on.length === r.trap && (r.loose ? !d.tight : d.on.every(function (v, i) { return Math.abs(v - i) < 0.01; })); },
      ready: function (r, d) { return r.loose || d.on.length > 0; },
      scene: function (X) { return scene(X); }
    });
  });

  function scene(X) {
    var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 24, 100, 100, 3, true), pet = X.PICKS[(X.memo.kind + (X.demo ? 3 : X.index)) % X.PICKS.length], A = X0 + r.shift * U, B = A + r.long * U, act = null, rock = 0, taps = 0, tilt = 0, mode = 'lay', last = -1, fresh = -1, gone = false;
    var hue = function (i) { return HUE[i % HUE.length]; }, tight = function () { return d.on.every(function (v, i) { return Math.abs(v - i) < 0.01; }); }, stop = function () { act = null; };
    var has = function (i) { return d.on.some(function (v) { return Math.abs(v - i) < 0.99; }); };

    // ---- the warm-up: a cradle. Every tap rocks it, and the yawns get bigger
    X.play({ html: '<div style="width:100%;height:100%"></div>', w: 60, h: 50, x: 50, y: 66, label: 'Rock the cradle', hand: [60, 78], onTap: function (n) { taps = n; var mine = n; fx.note(st, 50, 38, ['Yaaawn', 'Zzz', 'Zzzzzz'][Math.min(2, n - 1)], '#fff3c4'); run(X, 900, function (k) { if (mine !== taps || X.step() !== 1) return false; rock = Math.sin(k * PI * 4) * (1 - k) * 11; V.set(cradle()); }); } });
    var cradle = function () {
      var p = X.pick(), q = HUE[X.memo.kind % HUE.length];
      return D.oval(50, 88, 25, 3, 'rgba(30,15,40,.3)') + '<g transform="rotate(' + n2(rock) + ' 50 96)">' + D.rect(26, 60, 3, 22, '#d9a066', 1.4) + D.rect(71, 60, 3, 22, '#d9a066', 1.4) + D.oval(50, 71, 21, 5, '#fff7ec') + head(p, 50, 63.5, 2, taps ? (taps > 1 ? 'sleep' : 'yawn') : 'calm', taps > 1 ? q : '') + '<path d="M27 71q23 9 46 0v11q-23 5 -46 0z" fill="' + q + '"/><path d="M27 75.500q23 9 46 0M27 79.500q23 6 46 0" fill="none" stroke="#ffffff" stroke-width="1.200" opacity=".6"/><path d="M22 82q28 13 56 0l-2 4q-26 10 -52 0z" fill="#b97a48"/></g>';
    };

    // ---- the floor: tap or sweep to lay a pillow, tap a pillow to take it away
    var sort = function () { d.on.sort(function (a, b) { return a - b; }); };
    var lay = function (i, how) {
      if (r.loose && !d.tight) { sound('no'); X.say('Push them together first!'); fx.shake(st, 0.4); return; } stop(); var on = has(i), m = how || (on ? 'take' : 'lay'); if (i < 0 || i >= N || (m === 'lay') === on) return;
      if (m === 'lay') { d.on.push(i); fresh = i; sound('pop'); if (!fx.calm) fx.fly(st, '', [20, 98], [X0 + (i + 0.5) * U, FLOOR - 3], { html: '<svg viewBox="0 0 8 8">' + pillow(0.5, 7, 6, hue(i)) + '</svg>', size: 8, ms: 230, high: 9 }); fx.boom(st, 'dust', X0 + (i + 0.5) * U, FLOOR, { n: 4, size: 0.5, colors: ['#ffffff', '#efe6ff'] }); }
      else { d.on = d.on.filter(function (v) { return Math.abs(v - i) >= 0.99; }); fresh = -1; sound('tick'); }
      sort(); d.moved = true;
    };
    for (var i = 0; i < N; i++) (function (i) { K.hot(X, 's' + i, X0 + (i + 0.5) * U, 74, 9.6, 13, 'Place ' + (i + 1) + ' on the mat', function () { lay(i); }, 9); })(i);
    var mat = K.touch(st, { x: X0 - 1, y: 66, w: N * U + 2, h: 15, z: 11, on: function () { return X.started() && !X.won(); }, start: function (p) { last = -1; mode = has(lim(Math.floor((p[0] - X0) / U), 0, N - 1)) ? 'take' : 'lay'; }, value: function () { return last; }, want: function (x) { return lim(Math.floor((x - X0) / U), 0, N - 1); },
      set: function (v) { var a = last < 0 ? v : last + (v > last ? 1 : -1), s = v >= a ? 1 : -1, k; X.wave += 1; X.say(X.askFor()); for (k = a; s > 0 ? k <= v : k >= v; k += s) lay(k, mode); last = v; X.draw(); st.changed(); } });
    st.zone({ id: 'floor', x: X0 - 3, y: 58, w: N * U + 6, h: 25, look: 'ghost', layout: 'free', label: 'The mat', showLabel: false, accepts: 'pillow', onDrop: function (sp, z) { var x = sp.x, k = lim(Math.floor((x - X0) / U), 0, N - 1), j; sp.home(); sp.moveTo(sp.homeX, sp.homeY, { jump: true }); if (X.won() || !X.started()) return; X.wave += 1; X.say(X.askFor()); if (has(k)) { for (j = 0; j < N && has(j) || j < r.shift && has(r.shift) === false && j < N; j++) { /* look for the next free place */ } k = j; } lay(k, 'lay'); X.draw(); } });
    var one = X.g(st.sprite({ id: 'pillow', html: '<svg viewBox="-1 -1 9 8" style="width:100%;height:100%;overflow:visible">' + pillow(0, 6.4, 6, HUE[X.index % HUE.length]) + '</svg>', w: 12, h: 10.6, x: 20, y: 95.5, z: 14, drag: true, kind: 'pillow', label: 'A pillow. Drag it under the pet' }));
    K.hot(X, 'pet', (A + B) / 2, 51, Math.max(14, r.long * U), 13, 'Pat the sleepy pet', function () { stop(); sound('tick'); fx.boom(st, 'star', A + 5, 42, { n: 5, size: 0.6 }); fx.note(st, A + 6, 40, 'Purr', '#fff3c4'); }, 9);

    // ---- the elephant pushes loose pillows together
    var push = null, held = false, front = function () { return X0 + (d.on[d.on.length - 1] + 1) * U; };
    if (r.loose) {
      push = X.g(st.sprite({ id: 'push', emoji: '🐘', size: 13, x: Math.min(94, front() + 6), y: 71.5, z: 15, drag: 'free', label: 'The elephant. Drag it to push the pillows' }));
      var seat = function () { push.moveTo(Math.min(94, front() + 6), 71.5, { jump: true }); };
      var shove = function () {
        var edge = (push.x - 6 - X0) / U, k, lim1 = edge - 1, was = d.tight; X.wave += 1; stop(); for (k = d.on.length - 1; k >= 0; k--) { d.on[k] = Math.max(k, Math.min(d.on[k], lim1)); lim1 = d.on[k] - 1; } d.tight = tight(); if (d.tight) d.on = d.on.map(function (v, i) { return i; });
        if (d.on[d.on.length - 1] !== last) { last = d.on[d.on.length - 1]; if (Math.random() < 0.3) sound('tick'); } d.moved = true; if (d.tight && !was) { sound('ding'); fx.boom(st, 'dust', front(), FLOOR - 3, { n: 14 }); fx.note(st, front() - 8, 60, 'Squish!', '#ffffff'); X.say('Now they touch! Is there room for more?'); } X.draw();
      };
      push.el.addEventListener('pointerdown', function () { held = true; }); push.el.addEventListener('pointermove', function () { if (!held || X.won() || d.tight || !push.el.classList.contains('sk-held')) return; push.moveTo(lim(push.x, X0 + r.trap * U + 6, 94), 71.5, { jump: true }); shove(); });
      ['pointerup', 'pointercancel'].forEach(function (t) { push.el.addEventListener(t, function () { if (!held) return; held = false; if (!X.won()) seat(); X.draw(); }); });
      push.el.addEventListener('keydown', function (e) { if (e.key !== 'ArrowLeft' || X.won() || !X.started() || d.tight) return; e.preventDefault(); push.moveTo(X0 + r.trap * U + 6, 71.5, { jump: true }); shove(); st.changed(); });
      st.on('change', function () { if (!held && !X.won()) seat(); });
    }

    // ---- where the body is: straight while it stands, and on the pillows (or down on the floor) when it lies
    var line = function (k, shake) {
      var a = 0.68, b = r.long - 0.68, m = Math.max(4, Math.round((b - a) * 4)), h = [], i, pass, out = []; for (i = 0; i <= m; i++) { var t = r.shift + a + (b - a) * i / m, up = d.on.some(function (v) { return t >= v - 0.02 && t < v + 1.02; }); h.push((up ? TOP : FLOOR + 0.6) - 4.6); }
      for (pass = 0; pass < (r.loose ? 2 : 4); pass++) h = h.map(function (v, i) { return i === 0 || i === m ? v : (h[i - 1] + v * 2 + h[i + 1]) / 4; });
      for (i = 0; i <= m; i++) out.push([X0 + (r.shift + a + (b - a) * i / m) * U + (shake || 0), STAND + (h[i] - STAND) * k + (1 - k) * (0.7 * Math.sin(i / m * PI)) - Math.sin(k * PI) * 9]); return out;
    };
    var ends = function () { var e = []; d.on.forEach(function (v) { if (v + 1 <= r.shift + 0.01 || v >= r.shift + r.long - 0.01) e.push(v); }); return e; };
    var bare = function () { var n = 0, t; for (t = 0.06; t < r.long; t += 0.125) if (!d.on.some(function (v) { return r.shift + t >= v - 0.02 && r.shift + t <= v + 1.02; })) n += 1; return n / 8; };
    var TT = 3400, night = function (kind) {
      var me = act = { kind: kind, ms: 0 }, a = 0, who = ends(); sound('toot');
      run(X, TT, function (k) { if (act !== me) return false; me.ms = k * TT; V.set(pic());
        if (a < 1 && me.ms > 560) { a = 1; sound('chop'); fx.shake(st, 0.6); fx.boom(st, 'dust', (A + B) / 2, FLOOR, { n: 16, size: 1.1, colors: ['#ffffff', '#efe6ff'] }); if (kind !== 'win' && bare() > 0.2) { fx.note(st, (A + B) / 2, 56, 'Brrr!', '#c9f0ff'); st.burst(B - 6, 60, ['🥶']); } }
        if (a < 2 && me.ms > 1150) { a = 2; if (who.length && kind !== 'win') { sound('toot'); fx.note(st, 50, 46, 'Cock-a-doodle-doo!', '#ffe066'); } if (kind === 'win') { sound('ding'); st.burst(A + 8, 52, ['💤', '✨', '💤']); } } }, function () { if (act === me) { me.still = true; V.set(pic()); } });
    };

    // ---- the picture
    var pic = function () {
      if (X.step() < 2) return cradle(); if (act && act.kind === 'dorm') return '';
      var s = '', i, num = X.teach >= 1 || X.help, ms = act ? act.ms : 0, k = act ? lim(ms / 560, 0, 1) : 0, win = X.won(), who = act && !win ? ends() : [], cold = act && !win && bare() > 0.2, wake = act && !win && (who.length && ms > 1000 || cold && ms > 600), cap = hue(X.memo.kind);
      // the mat has a place for every pillow
      s += D.rect(X0 - 0.8, FLOOR - 1.6, N * U + 1.6, 4.4, '#fff3e0', 1) ; for (i = 0; i < N; i++) s += D.rect(X0 + i * U + 0.2, FLOOR - 1.1, U - 0.4, 3.4, i % 2 ? '#ffd9b0' : '#ffe6c8', 0.6);
      if ((X.teach >= 2 || X.help) && !act && d.tight) for (i = 0; i < r.long; i++) if (!has(r.shift + i)) s += D.rect(A + i * U + 0.5, FLOOR - 6.4, U - 1, 5.8, 'rgba(255,255,255,.12)', 1.6, 'stroke="#fff3c4" stroke-width=".5" stroke-dasharray="1.300 1.100"');
      if ((num || r.shift) && k < 0.2) s += [A, B].map(function (x, j) { return D.line(x, STAND + 1, x, FLOOR + 3, '#ffe066', 0.6, 'stroke-dasharray="1.500 1.200"'); }).join('');
      d.on.forEach(function (v, j) { var flat = k >= 1 && v + 1 > r.shift + 0.05 && v < r.shift + r.long - 0.05, shown = num && !win ? j + 1 : win && ms > 700 + j * 130 ? j + 1 : 0; s += pillow(X0 + v * U, FLOOR, flat ? 5.2 : 6.2, hue(Math.round(v)), 0, v === fresh && !fx.calm && !act ? 'class="k-pop" style="animation-delay:.16s"' : ''); });
      var jig = cold && ms > 600 && ms < 2400 ? Math.sin(ms / 28) * 0.5 : 0, pts = line(k < 1 ? k * k : 1, jig), stand = k < 0.5 ? STAND + 13 - k * 6 : 0, hy = pts[0][1] - 1.6 - (wake ? Math.abs(Math.sin(ms / 150)) * 1.6 * (ms < 2600 ? 1 : 0) : 0), breath = win && k >= 1 ? Math.sin(ms / 420) * 0.5 : 0;
      if (breath) pts = pts.map(function (p, i) { return [p[0], p[1] - (breath + 0.5) * Math.sin(i / (pts.length - 1) * PI)]; });
      s += (stand ? D.oval((A + B) / 2, STAND + 13, r.long * U / 2, 1.4, 'rgba(30,15,40,.25)') : '') + body(pet, pts, stand, act ? 0 : 0);
      // the blanket slides over when everything is right
      if (win && ms > 700) { var q2 = lim((ms - 700) / 700, 0, 1), from = Math.min(pts.length - 2, Math.max(2, Math.round(7.4 / (r.long * U) * pts.length + 1))), to = from + Math.round((pts.length - 1 - from) * q2), dd = ''; for (i = to; i >= from; i--) dd += (dd ? 'L' : 'M') + n2(pts[i][0] + (i === pts.length - 1 ? 3.6 : 0)) + ' ' + n2(pts[i][1] - 0.6); if (to > from) s += D.path(dd, 'none', 'stroke="' + P.dark(cap, 0.18) + '" stroke-width="12" style="stroke-linecap:butt"') + D.path(dd, 'none', 'stroke="' + cap + '" stroke-width="11.200" style="stroke-linecap:butt"') + '<g transform="translate(0 -2.600)">' + D.path(dd, 'none', 'stroke="#ffffff" stroke-width="1" opacity=".65" style="stroke-linecap:butt"') + '</g><g transform="translate(0 1.600)">' + D.path(dd, 'none', 'stroke="#ffffff" stroke-width="1" opacity=".65" style="stroke-linecap:butt"') + '</g>'; }
      s += head(pet, A + 5.4, hy, 1.06, win && k >= 1 ? 'sleep' : wake ? 'wow' : act ? 'yawn' : d.on.length && !r.loose ? 'calm' : 'yawn', win ? cap : '');
      // who takes the empty pillows
      who.forEach(function (v, j) { if (ms < 760) return; var q = lim((ms - 760) / 300, 0, 1); s += D.pic('🐓', X0 + (v + 0.5) * U, FLOOR - 11 - (1 - q) * 14 - (ms > 1100 ? Math.abs(Math.sin(ms / 110 + j)) * 1.6 : 0), 11); });
      if (num || win) d.on.forEach(function (v, j) { if (win ? ms > 700 + j * 130 : true) s += D.circ(X0 + (v + 0.5) * U, FLOOR + 5.2, 2.7, '#fffaf0', 'stroke="#6f5bb5" stroke-width=".4"') + K.txt(X0 + (v + 0.5) * U, FLOOR + 6.8, j + 1, 4.2, '#4a2b55'); });
      // the dream
      if (win && ms > 1500) { var cx = lim(A + 22, 30, 74), dr = DREAMS[X.index % DREAMS.length]; s += D.circ(A + 11, 57, 1, '#ffffff') + D.circ(A + 14, 53, 1.5, '#ffffff') + P.at(cx, 47, lim((ms - 1500) / 350, 0.05, 1), P.cloud(0, 0, 1.5) + D.pic(dr, 0, -3.4, 8)); }
      // the basket
      s += D.oval(20, 113, 14, 1.8, 'rgba(30,15,40,.3)') + pillow(9.5, 101, 6, HUE[(X.index + 2) % 6]) + pillow(23.5, 101.4, 6, HUE[(X.index + 4) % 6]) + '<path d="M7 100h26l-2.600 13h-20.800z" fill="#c98f55"/><path d="M7.600 103h24.800M8.200 106.200h23.600M8.900 109.400h22.200M12 100l1.600 13M17 100l.8 13M23 100l-.8 13M28 100l-1.600 13" stroke="#8f5c30" stroke-width=".5" fill="none"/>' + D.rect(6, 98.6, 28, 2.6, '#e0ab72', 1.3);
      return s;
    };
    // the end: one big bunk bed, and everybody snores in turn
    var dorm = function () {
      var all = X.PICKS.slice(0, 5), me = act = { kind: 'dorm' }; X.go(null); one.hide(); if (push) push.hide(); fx.boom(st, 'star', 50, 50, { n: 30 });
      run(X, 7000, function (k) {
        if (act !== me) return false; var s = D.rect(5, 27, 3, 84, '#d9a066', 1.4) + D.rect(92, 27, 3, 84, '#d9a066', 1.4), i, t = k * 22; for (i = 0; i < all.length; i++) {
          var y = 41 + i * 16.4, w = [58, 66, 50, 70, 62][i], x = 13 + (i % 2) * 6, b = Math.max(0, Math.sin(t - i * 0.9)) * 1.1, pts = [], j, c = hue(i + 1); for (j = 0; j <= 10; j++) pts.push([x + 5 + (w - 6) * j / 10, y - 4.6 - b * Math.sin(j / 10 * PI)]);
          s += D.rect(6, y + 2.6, 88, 2.4, '#e9c08c', 0.8) + D.rect(9, y - 0.4, 82, 3.2, '#fff7ec', 1.4) + body(all[i], pts, 0, 0) + '<path d="M' + n2(x + 16) + ' ' + n2(y + 1) + 'v-9.600q' + n2((w - 14) / 2) + ' ' + n2(-1.6 - b * 2) + ' ' + n2(w - 14) + ' 0v9.600z" fill="' + c + '"/><path d="M' + n2(x + 16) + ' ' + n2(y - 5) + 'q' + n2((w - 14) / 2) + ' ' + n2(-1.6 - b * 2) + ' ' + n2(w - 14) + ' 0M' + n2(x + 16) + ' ' + n2(y - 1.6) + 'h' + n2(w - 14) + '" fill="none" stroke="#ffffff" stroke-width=".9" opacity=".6"/>' + head(all[i], x + 6, y - 5.4, 1, 'sleep', c);
          if (b > 0.5) s += K.txt(x + 14 + b * 3, y - 11 - b * 2, 'z', 3.4 + b * 1.6, '#fff3c4'); }
        s += D.pic('🧸', 82, 33.4, 11, 'class="k-bob"'); V.set(s);
      });
    };

    return {
      picked: function () { pet = X.PICKS[X.memo.kind]; V.set(pic()); }, begin: function () { if (mat) mat.style.pointerEvents = 'auto'; pet = X.PICKS[(X.memo.kind + X.index) % X.PICKS.length]; V.set(pic()); },
      draw: function () { X.go(X.started() && !(act && act.kind === 'dorm') && !X.demo ? [67, 103, 52, 13] : null, X.won() ? 'Next' : 'Good night!'); if (push) { if (d.tight || X.won() || !X.started()) push.hide(); else push.show(); } if (one) { if (r.loose && !d.tight || X.won()) one.hide(); else if (X.started()) one.show(); } if (act && act.kind === 'dorm') return; if (!act || act.still || act.ms === 0) V.set(pic()); },
      point: function () { if (act || !(X.teach >= 2 || X.teach >= 1 && !d.moved)) return null; if (r.loose && !d.tight) return push ? [push.x, 74] : null; var i, e = ends(); for (i = 0; i < r.long; i++) if (!has(r.shift + i)) return [A + (i + 0.5) * U, FLOOR - 2]; return e.length ? [X0 + (e[0] + 0.5) * U, FLOOR - 2] : null; },
      miss: function () {
        var e = ends(), b = bare(), kind = e.length ? 'extra' : 'short'; night(kind);
        X.say(!d.tight ? 'Brrr! Cold air comes up between the pillows.' : e.length && b > 0.2 ? 'Brrr! And a rooster on my pillow!' : e.length ? (e[0] < r.shift ? 'A rooster! Start at my nose, not at the edge.' : 'A rooster took the empty pillow!') : has(r.shift + r.long - 1) ? 'Brrr! There is a hole under my tummy.' : 'Brrr! My tail is on the cold floor.'); X.later(5200, function () { stop(); X.say(X.askFor()); });
      },
      win: function () { night('win'); X.say(r.long + ' pillows long. Sweet dreams!'); if (!X.demo && X.index === X.total - 1) X.sk.after(4000, dorm); }
    };
  }
})();
