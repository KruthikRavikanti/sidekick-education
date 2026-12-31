/* Sidekick game shell: beanstalk. Beanstalk. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Boulder is a tortoise as big as a mountain, and a bean garden grows on his back. "3 times as tall" is three whole copies of the
   small bean. "3 more" is only three single leaves. The two look very different, and that is the whole idea.
     eq: [18, 3, 6], tiles: [9]        18 is 3 times as many as 6. Drag tiles: 18 = 3 × 6. The bean does what the sign says.      trap: 18 = 3 + 6 (grows to 9)
         form: 1, 2 or 3               1: "18 is 3 times as many as 6"  2: "3 times as many as 6 is 18"  3: from the picture
     small: 6, times: 4, max: 30       slide the cloud to where the bean will stop: 24. Then it grows copy by copy.              trap: 10 (adds 4)
     tall: 28, of: 7                   how many copies of 7 reach 28? Stack them.                                                trap: 21 (takes away)
     small: 8, more: 5, times: 5       two pots: one bean is 5 more than 8, the other 5 times 8. Tools: a copy, or one leaf.    trap: both get 5 more
         first: 'times'                the times bean stands in the first pot
   Round keys: one of the lines above, names ([small, tall] or [small, first, second], short: they stand on the pots); teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), sky ('day', 'dawn', 'dusk', 'mint'), friends (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, sky = 'day', serial = 0;
  var SKIES = { day: ['#4fb4e8', '#bdeaf7', '#fff4d4', '#9fb6e0'], dawn: ['#7a7fd0', '#f7b0a6', '#ffe9c0', '#a99ad0'], dusk: ['#3f3f8f', '#b0609f', '#ffbf8a', '#75589f'], mint: ['#2f9e9a', '#a8e6cf', '#fdf6d0', '#74b8a8'] };

  K.look('beanstalk', { world: 'sky|none|0||wood|0', host: '🐢', fx: 'whoosh', face: function (m) { return tort(48, 60, 4, m === 'oh' ? 'wow' : m === 'yay' ? 'yay' : 'happy', 1, true); }, art: function (p) {
    var c = SKIES[sky] || SKIES.day, T = p.T, y = p.top + 87, g = P.grad([c[0], c[1], c[2]]), sh = P.grad(['#c9a25c', '#96713a', '#6e4f28']), gr = P.grad(['#a8dc6c', '#6fb646']), s = g.def + sh.def + gr.def, i, j;
    s += '<rect width="100" height="' + T + '" fill="' + g.url + '"/>' + (sky === 'dusk' ? P.moon(15, p.top - 8, 4.600) : P.sun(15, p.top - 8, 4.600)); if (sky === 'dusk') for (i = 0; i < 30; i++) s += D.circ(p.rnd() * 100, p.rnd() * 40, 0.2 + p.rnd() * 0.35, '#ffffff', 'opacity=".8"');
    s += P.mountain(18, y - 6, 56, 34, P.light(c[3], 0.35)) + P.mountain(82, y - 6, 60, 40, P.light(c[3], 0.35)) + P.mountain(52, y - 4, 60, 24, P.light(c[3], 0.12)) + P.cloud(64, p.top - 5, 1, '#ffffff', 'opacity=".9"') + P.cloud(40, p.top + 1, 0.6, '#ffffff', 'opacity=".75"');
    if (p.H < 100) return s + P.cloud(12, 56, 1.700) + P.cloud(88, 54, 1.900) + '<g transform="translate(0 -2)">' + whole(43, 62, 0.980, 'yay', 3) + '</g>' + '<style>.lk-cover .lk-ch{display:none!important}</style>';
    // Boulder's shell is the ground: big plates, with a strip of garden on top
    s += '<g opacity=".95">' + P.cloud(6, y + 2, 1.700) + P.cloud(94, y + 1, 1.800) + '</g>' + D.path('M-6 ' + T + 'Q-6 ' + (y + 6) + ' 20 ' + y + 'Q50 ' + (y - 5) + ' 80 ' + y + 'Q106 ' + (y + 6) + ' 106 ' + T + 'Z', sh.url);
    for (j = 0; j < 3; j++) for (i = 0; i < 6; i++) { var cx = i * 20 + (j % 2 ? 10 : 0), cy = y + 12 + j * 12; s += D.poly([0, 1, 2, 3, 4, 5].map(function (k) { return [cx + 9.400 * Math.cos(k * Math.PI / 3), cy + 6.400 * Math.sin(k * Math.PI / 3)]; }), '#b98d49', 'stroke="#5d4120" stroke-width=".8" opacity=".5"'); }
    s += D.path('M2 ' + (y + 5) + 'Q24 ' + (y - 3) + ' 50 ' + (y - 3.500) + 'T98 ' + (y + 5) + 'Q74 ' + (y + 3) + ' 50 ' + (y + 2.500) + 'T2 ' + (y + 5) + 'Z', gr.url); return s + P.grass(8, y + 1, 84, '#5aa23a', 40);
  } });

  // a bean with a face, r wide
  var bud = function (x, y, r, mood, c) { var a = P.grad([P.light(c || '#8fd14f', 0.45), c || '#8fd14f', P.dark(c || '#8fd14f', 0.2)], 'ball'); return a.def + D.path('M' + x + ' ' + (y - r * 0.8) + 'q' + -r * 0.2 + ' ' + -r * 0.9 + ' ' + -r * 1.100 + ' ' + -r * 0.9 + 'q' + r * 0.1 + ' ' + r * 0.8 + ' ' + r * 1.100 + ' ' + r * 0.9 + 'q' + r * 0.2 + ' ' + -r + ' ' + r * 1.200 + ' ' + -r * 0.9 + 'q' + -r * 0.1 + ' ' + r * 0.9 + ' ' + -r * 1.200 + ' ' + r * 0.9, '#58a638') + D.circ(x, y, r, a.url) + P.face(x, y - r * 0.12, r * 0.2, mood === 'yay' ? 'happy' : mood || 'happy') + D.oval(x - r * 0.68, y + r * 0.32, r * 0.18, r * 0.12, '#ff8fa8', 'opacity=".7"') + D.oval(x + r * 0.68, y + r * 0.32, r * 0.18, r * 0.12, '#ff8fa8', 'opacity=".7"'); };
  // a stalk growing up from (x, y). parts: [[how many, how long each, 0 copy or 1 single leaf]]. o: top (mood), num (numbers on the copies), upto (only this many units), w
  var stalk = function (x, y, parts, u, o) {
    o = o || {}; var s = '', at = 0, i, j, w = o.w || 6, n = 0, A = P.grad(['#3f8f35', '#8fdc5a', '#5cb441', '#3b8530'], 'flat'), B = P.grad(['#2b7a5a', '#6fd3a0', '#3fae7c', '#256b4e'], 'flat'), C = P.grad(['#c9a21c', '#fff07a', '#f2cc33', '#b98f12'], 'flat'), lim = o.upto == null ? 1e9 : o.upto; s += A.def + B.def + C.def;
    parts.forEach(function (q) { for (i = 0; i < q[0]; i++) { var len = Math.min(q[1], lim - at); if (len <= 0.01) return; var h = len * u, y1 = y - (at + len) * u, one = q[2], side = n % 2 ? 1 : -1, lh = Math.min(3.600, Math.max(1.200, h * 0.6));
      s += D.path('M' + (x + side * w * 0.4) + ' ' + (y1 + h * 0.62) + 'q' + side * (one ? 3 : 4.500) + ' ' + -lh * 1.300 + ' ' + side * (one ? 5 : 8.500) + ' ' + -lh * 0.2 + 'q' + side * (one ? -2.500 : -4.500) + ' ' + lh * 1.200 + ' ' + side * (one ? -5 : -8.500) + ' ' + lh * 0.4 + 'z', one ? '#ffe45c' : n % 2 ? '#4cbf8a' : '#76c84a', 'stroke="' + (one ? '#b98f12' : '#2f7a34') + '" stroke-width=".3"');
      s += D.rect(x - w / 2, y1, w, h + 0.05, one ? C.url : n % 2 ? B.url : A.url, one ? 0.4 : 0.9, 'stroke="' + (one ? '#a67f10' : '#256b2c') + '" stroke-width="' + (one ? 0.25 : 0.4) + '"'); if (!one && u > 1.050) for (j = 1; j < len; j++) s += D.line(x + w / 2 - 1.300, y - (at + j) * u, x + w / 2 - 0.3, y - (at + j) * u, 'rgba(20,60,20,.55)', 0.25);
      if (o.num && !one && len === q[1] && h > 3) s += K.txt(x - 0.4, y1 + h / 2 + 1.300, q[1], Math.min(4, h * 0.8), '#ffffff'); at += len; n += 1; } });
    return s + (o.top ? bud(x, y - at * u - 3.200, 4, o.top) : '');
  };
  // Boulder. x, y is the middle of his head. grown: how far the sprout on his head has come (0 to 5)
  var tort = function (x, y, s, mood, grown, head) {
    var a = P.grad(['#efe6b8', '#cbbf80', '#998b4e'], 'ball'), n = P.grad(['#cbbf80', '#8f8247']), o = a.def + n.def, i, up = mood === 'wow', nap = mood === 'sleep'; o += head ? D.path('M-6 5q-1 5 -4 7h17q-3 -3 -2 -7z', n.url) : D.path('M-7 3q-1 12 -14 21h29q0 -12 -3 -21z', n.url) + D.path('M-7.500 11q6 2.600 12.500 .6M-9.500 15q7 3 15.500 .8M-12.500 19q9 3.400 19.500 .8', 'none', 'stroke="#76693a" stroke-width=".55"');
    o += D.oval(0, 0, 10, 8.600, a.url) + D.oval(1.500, 3.800, 7.400, 4.200, '#f6efcd', 'opacity=".8"') + D.oval(0.4, 1.400, 0.5, 0.4, '#76693a') + D.oval(3, 1.400, 0.5, 0.4, '#76693a') + D.circ(-6.500, -3.600, 0.6, '#a89a58') + D.circ(-7.400, -1.200, 0.5, '#a89a58') + D.circ(8, -3.600, 0.55, '#a89a58');
    for (i = 0; i < 2; i++) { var ex = -2.500 + i * 6.600; o += nap ? D.path('M' + (ex - 1.900) + ' -2.400q1.900 1.700 3.800 0', 'none', 'stroke="#5d5228" stroke-width=".9"') : D.circ(ex, -2.600, 2.700, '#ffffff', 'stroke="#a89a58" stroke-width=".5"') + D.circ(ex + 0.3, -2.300, up ? 1 : 1.650, '#2b2438') + D.circ(ex + 0.85, -3, 0.6, '#ffffff'); }
    o += up ? D.oval(1.800, 5.300, 1.700, 1.900, '#7a3550') : mood === 'yay' ? D.path('M-3.200 4q4.900 2 9.800 0 -.8 4.400 -4.900 4.400t-4.900 -4.400z', '#7a3550') + D.oval(1.700, 7.300, 2, 0.9, '#ff8fa8') : D.path('M-3.400 4.400q5 3.400 10 0', 'none', 'stroke="#76693a" stroke-width=".9"'); o += D.oval(-5.600, 2.300, 1.700, 1.100, '#ff9a8a', 'opacity=".65"') + D.oval(8.400, 2, 1.300, 1, '#ff9a8a', 'opacity=".6"');
    o += D.path('M-6.500 -6.400q.6 -3.400 6.500 -3.600t7 3.200q-1.600 1.500 -3 .3 -1.400 1.700 -3 .2 -1.600 1.700 -3.200 .1 -1.800 1.600 -4.300 -.2z', '#7cc24f') + D.path('M-4.500 -8.600q-.2 -1.800 .6 -2.600M3 -9q.2 -1.600 1.200 -2.200', 'none', 'stroke="#58a638" stroke-width=".7"');
    grown = grown || 0; for (i = 0; i <= grown; i++) { var hy = -9.400 - i * 2; o += D.line(-0.5, hy, -0.5, hy - 2.200, '#4f9a34', 0.9) + D.path('M-.5 ' + (hy - 1) + 'q' + (i % 2 ? 2.600 : -2.600) + ' -2 ' + (i % 2 ? 4 : -4) + ' -.2q' + (i % 2 ? -1.800 : 1.800) + ' 1.600 ' + (i % 2 ? -4 : 4) + ' .2z', '#76c84a'); }
    if (grown >= 5) o += '<g transform="translate(-.5 ' + (-10 - grown * 2 - 2) + ')">' + [0, 1, 2, 3, 4, 5].map(function (k) { return D.oval(0, -2.200, 1.300, 2.100, k % 2 ? '#ff7aa2' : '#ffb3cb', 'transform="rotate(' + k * 60 + ')"'); }).join('') + D.circ(0, 0, 1.300, '#ffd23f') + '</g>'; return P.at(x, y, s, o);
  };
  // all of him, with the garden on his back. x, y is the middle of the ground under him
  var whole = function (x, y, s, mood, grown) {
    var sh = P.grad(['#e0b869', '#b5843e', '#7d5727']), lg = P.grad(['#cbbf80', '#8f8247']), o = sh.def + lg.def + D.oval(0, 0.5, 40, 2.600, 'rgba(40,25,5,.28)'), i, j, id = 'bw' + (serial += 1);
    [-24, -12, 10, 21].forEach(function (q, k) { o += D.rect(q - 4.500, -11, 9, 11.500, lg.url, 3) + [0, 1, 2].map(function (t) { return D.circ(q - 2.800 + t * 2.800, -0.4, 1, '#efe6b8'); }).join(''); }); o += D.path('M-30 -12q-6 1 -9 -1 5 -4 10 -4z', lg.url);
    o += '<clipPath id="' + id + '"><path d="M-32 -9Q-32 -42 -2 -42T28 -9Z"/></clipPath>' + D.path('M-32 -9Q-32 -42 -2 -42T28 -9Z', sh.url) + '<g clip-path="url(#' + id + ')">'; for (j = 0; j < 4; j++) for (i = 0; i < 5; i++) { var cx = -30 + i * 15 + (j % 2 ? 7.500 : 0), cy = -38 + j * 10.500; o += D.poly([0, 1, 2, 3, 4, 5].map(function (k) { return [cx + 7.600 * Math.cos(k * Math.PI / 3 + Math.PI / 6), cy + 6 * Math.sin(k * Math.PI / 3 + Math.PI / 6)]; }), j % 2 === i % 2 ? '#cf9d50' : '#c08f45', 'stroke="#7a5427" stroke-width=".9"'); } o += '</g>' + D.rect(-35, -11.500, 66, 4.500, '#8d6430', 2.200);
    o += D.path('M-22 -36q3 -9 20 -9t20 9q-3 4 -7 1.500 -3 4 -7 .5 -3 3.500 -6.500 0 -3.500 3.500 -7 0 -3 3 -6 -.5 -4 2.500 -6.500 -1.500z', '#7cc24f') + P.tree(-13, -42, 0.5) + P.pine(9, -41.500, 0.55, '#2f8f6b') + P.house(1, -44, 0.42, '#ffe3b8', '#e4572e') + P.bush(15, -38.500, 0.5); return P.at(x, y, s, o + tort(37, -26, 1, mood, grown) + '');
  };
  var pot = function (x, y, t, on) { var a = P.grad(['#f0945a', '#d0683a', '#a84c26']); return a.def + D.oval(x, y + 8.200, 8.500, 1, 'rgba(40,30,10,.3)') + D.path('M' + (x - 7.800) + ' ' + (y + 1) + 'h15.600l-1.400 7h-12.800z', a.url, on ? 'stroke="#fff3a8" stroke-width="1.200"' : '') + D.rect(x - 8.800, y - 0.8, 17.600, 2.800, on ? '#ffd166' : '#f7ab77', 1) + (t ? K.txt(x, y + 6.300, t, t.length > 6 ? 3 : 3.700, '#ffffff') : ''); };

  S.shell.add('beanstalk', function (spec) {
    sky = spec.sky || 'day';
    return K.build('beanstalk', spec, {
      picks: ['🐞', '🐌', '🐝', '🦋', '🐛', '🐸'], pickKey: 'friends', pickLabel: 'This friend climbs the bean', lines: ['Pick a friend who climbs!', 'Wake up Boulder! Tap him 3 times!'], intro: 'Pick a friend who climbs. Then wake up Boulder!',
      host: '🐢', hostLabel: 'Boulder the giant tortoise', emoji: '🌱', done: 'What a garden!', last: 'Last bean. You can do it!', askSize: 4.200, cheerAt: [50, 31],
      read: function (o, name) {
        var bad = function (t) { fail('beanstalk', name + ' ' + t); }, int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, r = { trap: o.trap, names: o.names || [] };
        if (o.eq) { r.kind = 'eq'; r.t = o.eq[0]; r.k = o.eq[1]; r.s = o.eq[2]; r.form = o.form || 1; if (r.t !== r.k * r.s || r.k + r.s === r.t || !int(r.k, 2, 10) || !int(r.s, 2, 12)) bad('needs `eq: [total, times, small]` that is true'); r.tiles = K.mix([r.t, r.k, r.s].concat(o.tiles || []).slice(0, 4), name + r.t).concat(['×', '+']); return r; }
        if (o.tall) { r.kind = 'times'; r.t = o.tall; r.s = o.of; r.ans = o.tall / o.of; if (!int(r.ans, 2, 10) || !int(o.trap, 1, 40) || o.trap === r.ans) bad('needs `tall` that is some copies of `of`, and a `trap`'); return r; }
        if (o.more) { r.kind = 'two'; r.s = o.small; r.m = o.more; r.x = o.times; r.flip = o.first === 'times'; if (!int(r.s, 2, 12) || !int(r.m, 1, 9) || !int(r.x, 2, 6) || r.s * r.x > 48) bad('needs `small`, `more` (1 to 9) and `times` (2 to 6)'); r.want = [r.s + r.m, r.s * r.x]; if (r.flip) r.want.reverse(); if (r.s * r.x === r.s + r.x) bad('needs numbers where adding and multiplying differ'); return r; }
        if (o.times) { r.kind = 'cloud'; r.s = o.small; r.k = o.times; r.max = o.max || 40; r.ans = r.s * r.k; if (!int(r.ans, 2, r.max) || !int(o.trap, 0, r.max) || o.trap === r.ans) bad('needs `small`, `times`, a big enough `max` and a `trap`'); return r; }
        bad('needs one of eq, tall, more with times, small with times');
      },
      data: function (G) { return { eq: { q: ['', '', '', ''] }, cloud: { n: 0 }, times: { n: 0 }, two: { c: [0, 0], l: [0, 0], on: 0 } }[G.r.kind]; },
      say: function (G) { return { eq: 'Drag tiles to the sign. The bean does what it says!', cloud: 'Slide the cloud to where the bean will stop.', times: 'Stack copies of the small bean. How many reach the top?', two: 'A copy is a whole small bean. A leaf is just 1.' }[G.r.kind]; },
      ask: function (G) {
        var r = G.r, a = r.names; if (r.kind === 'eq') return 'Beans can read! Write this: ' + (r.form === 3 ? 'the tall one is ' + r.k + ' copies of ' + r.s + '.' : r.form === 2 ? r.k + ' times as many as ' + r.s + ' is ' + r.t + '.' : r.t + ' is ' + r.k + ' times as many as ' + r.s + '.');
        return r.kind === 'cloud' ? 'The small bean is ' + r.s + '. The new one gets ' + r.k + ' times as tall. How tall?' : r.kind === 'times' ? 'The tall bean is ' + r.t + '. The small one is ' + r.s + '. How many times as tall?' : 'Grow both beans!';
      },
      action: function (G) { return G.r.kind === 'times' ? 'Climb!' : G.r.kind === 'two' ? 'All grown!' : 'Grow!'; },
      win: function (G) { var r = G.r; return r.kind === 'eq' ? r.t + ' = ' + r.k + ' × ' + r.s + '. That is ' + r.k + ' copies of ' + r.s + '.' : r.kind === 'cloud' ? r.k + ' × ' + r.s + ' = ' + r.ans + '. That is ' + r.k + ' copies of ' + r.s + '.' : r.kind === 'times' ? r.t + ' ÷ ' + r.s + ' = ' + r.ans + '. ' + r.ans + ' whole copies, so ' + r.ans + ' times!' : r.m + ' more: ' + r.s + ' + ' + r.m + ' = ' + (r.s + r.m) + '. ' + r.x + ' times: ' + r.x + ' × ' + r.s + ' = ' + r.s * r.x + '.'; },
      why: function (G) { var r = G.r; return r.kind === 'eq' ? 'Times means whole copies. A plus only adds ' + r.k + ' more.' : r.kind === 'cloud' ? r.trap + ' is ' + r.k + ' more. ' + r.k + ' times means ' + r.k + ' whole copies of ' + r.s + '!' : r.kind === 'times' ? r.trap + ' is how much more. Count the copies of ' + r.s + '!' : 'Times is not the same as more. Times needs whole copies!'; },
      // what to do, for "Watch one first!"
      how: function (G) { var r = G.r; return r.kind === 'eq' ? ['Read the words. Drag each part to the sign.', { at: 2, say: 'Is it times or plus? Times means copies.' }] : r.kind === 'cloud' ? ['The cloud shows where the bean will stop.', { at: 1, say: 'Slide it up to your answer.' }] : r.kind === 'times' ? ['Stack copies of the small bean.', { at: 1, say: 'Stop when both are the same height.' }] : ['A copy is a whole small bean. A leaf is 1.', { at: r.flip ? 1 + r.x : 2 + r.m, say: 'Tap the other pot and grow that one too.' }]; },
      // what a tutor would say, line by line, in "Let's do one together"
      lesson: function (G) {
        var r = G.r, i, list = [], nm = function (k) { return r.names[k + 1] || ['The first bean', 'The second bean'][k]; }; for (i = 1; i <= (r.k || r.ans || 0); i++) list.push(i * r.s);
        if (r.kind === 'eq') return ['The tall bean goes first: ' + r.t + '.', { at: 1, say: 'Now how many copies? ' + r.k + '.' }, { at: 2, say: 'Times means whole copies. So we need times.' }, { at: 3, say: r.k + ' copies of ' + r.s + '. That makes ' + r.t + '.' }];
        if (r.kind === 'cloud') return [r.k + ' times as many means ' + r.k + ' whole copies.', 'Count: ' + list.join(', ') + '.', 'So the bean stops at ' + r.ans + '.'];
        if (r.kind === 'times') return ['How many ' + r.s + 's make ' + r.t + '?', 'Count: ' + list.join(', ') + '.', 'That is ' + r.ans + ' copies. So the answer is ' + r.ans + ' times!'];
        var more = function (k) { return nm(k) + ' has ' + r.m + ' more: one copy and ' + r.m + (r.m === 1 ? ' leaf.' : ' leaves.'); }, times = function (k) { return nm(k) + ' has ' + r.x + ' times: ' + r.x + ' whole copies.'; }; return r.flip ? [times(0), { at: 1 + r.x, say: more(1) }] : [more(0), { at: 2 + r.m, say: times(1) }];
      },
      steps: function (G, slip) {
        var r = G.r, out = [], add = function (id, n) { while (n > 0) { out.push({ tap: id, times: Math.min(20, n) }); n -= 20; } };
        if (r.kind === 'eq') { [r.t, r.k, slip ? '+' : '×', r.s].forEach(function (v, i) { var used = out.map(function (q) { return q.drag; }), k = 0; while (r.tiles[k] !== v || used.indexOf('t' + k) >= 0) k += 1; out.push({ drag: 't' + k, to: 'z' + i }); }); return out; }
        if (r.kind === 'cloud') { var v = slip ? r.trap : r.ans; add('up5', Math.floor(v / 5)); add('up1', v % 5); return out; }
        if (r.kind === 'times') { v = slip ? r.trap : r.ans; add('up5', Math.floor(v / 5)); add('up1', v % 5); return out; }
        [0, 1].forEach(function (i) { var times = r.flip ? i === 0 : i === 1; out.push({ tap: 'p' + i }); if (times && !slip) add('copy', r.x); else { add('copy', 1); add('leaf', times ? r.x : r.m); } }); return out;
      },
      check: function (r, d) { if (r.kind === 'eq') return +d.q[0] === r.t && d.q[2] === '×' && ((+d.q[1] === r.k && +d.q[3] === r.s) || (+d.q[1] === r.s && +d.q[3] === r.k)); if (r.kind === 'two') return [0, 1].every(function (i) { return d.c[i] * r.s + d.l[i] === r.want[i]; }); return d.n === r.ans; },
      trap: function (r, d) { if (r.kind === 'eq') return +d.q[0] === r.t && d.q[2] === '+' && +d.q[1] + +d.q[3] === r.k + r.s; if (r.kind === 'two') { var i = r.flip ? 0 : 1; return d.c[i] * r.s + d.l[i] === r.s + r.x && d.c[1 - i] * r.s + d.l[1 - i] === r.s + r.m; } return d.n === r.trap; },
      ready: function (r, d) { return r.kind === 'eq' ? d.q.every(function (v) { return v !== ''; }) : r.kind === 'two' ? d.c[0] + d.l[0] > 0 && d.c[1] + d.l[1] > 0 : d.n > 0; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 26, 100, 75, 3, true), taps = 0, go = false, pr = 0, mood = 'happy', G0 = r.kind === 'eq' ? 77.500 : 82, top = 33, room = G0 - top, fresh = -1; X.memo.grow = X.memo.grow || 0;
        var u = r.kind === 'eq' ? (room - 6) / r.t : r.kind === 'cloud' ? (room - 3) / r.max : r.kind === 'times' ? (room - 9) / r.t : (room - 9) / Math.max(r.want[0], r.want[1]);
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 70, h: 52, x: 48, y: 62, label: 'Boulder the giant tortoise', hand: [58, 72], onTap: function (n) { taps = n; fx.boom(st, 'petal', 46, 44, { n: 8 + n * 6, colors: ['#8fd14f', '#cdeb8a', '#ffffff'] }); if (n === 3) { fx.shake(st, 1.800); fx.boom(st, 'dust', 50, 92, { n: 24, size: 1.400 }); } } });
        var clip = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, live = function () { return X.started() && !X.won(); }, rest = function () { go = false; pr = 0; mood = 'happy'; }, known = function () { return X.teach >= 1 || X.help || X.won() || go; };
        var touched = function (snd) { X.wave += 1; d.moved = true; rest(); sound(snd || 'pop'); X.say(X.askFor()); X.draw(); st.changed(); };
        // a thing you can drag to a zone, or just tap
        var source = function (id, val, html, x, y, w, h, label, tap) { var at = null, sp = X.g(st.sprite({ id: id, kind: 'src', value: val, drag: true, w: w, h: h, x: x, y: y, z: 12, label: label, html: html })); sp.el.addEventListener('pointerdown', function (e) { at = [e.clientX, e.clientY]; }); sp.el.addEventListener('click', function (e) { if (st.locked || (e.detail && at && Math.abs(e.clientX - at[0]) + Math.abs(e.clientY - at[1]) > 9)) return; if (st.picked) st._pick(null); X.act(function () { tap(val); })(sp); st.changed(); }); return sp; };
        var drop = function (id, x, y, w, h, label, fn) { var z = st.zone({ id: id, x: x, y: y, w: w, h: h, look: 'ghost', showLabel: false, label: label, layout: 'free', accepts: 'src', z: 4, onDrop: function (sp) { sp.home(); sp.moveTo(sp.homeX, sp.homeY, { jump: true }); X.act(function () { fn(sp.value); })(sp); } }); z.el.style.opacity = 0; return z; };
        var SX = [13, 40, 59, 78];
        if (r.kind === 'eq') {
          var put = function (i, v) { var op = v === '×' || v === '+'; if (op !== (i === 2)) { sound('no'); X.say(i === 2 ? 'That spot is for × or +.' : 'That spot is for a number.'); return; } d.q[i] = v; d.moved = true; fresh = i; rest(); sound('pop'); };
          SX.forEach(function (x, i) { drop('z' + i, x - 8, 88, 16, 13, 'Spot ' + (i + 1), function (v) { put(i, v); }); K.hot(X, 'c' + i, x, 94.500, 14, 11, 'Clear spot ' + (i + 1), function () { if (d.q[i] === '') { sound('no'); return; } d.q[i] = ''; rest(); sound('tick'); }, 9); });
          r.tiles.forEach(function (v, i) { var op = i > 3, n = r.tiles.length; source('t' + i, v, '<div class="lk-key' + (op ? ' on' : '') + '" style="font-size:' + (op ? 7.500 : 6) + 'cqw"><span>' + v + '</span></div>', 50 + (i - (n - 1) / 2) * 16, 109.500, 14, 12.500, 'Tile ' + v, function (q) { var isOp = q === '×' || q === '+', k; if (isOp) { put(2, q); return; } for (k = 0; k < 4; k++) if (k !== 2 && d.q[k] === '') { put(k, q); return; } sound('no'); }); });
        }
        if (r.kind === 'cloud' || r.kind === 'times') {
          var cap = r.kind === 'cloud' ? r.max : 40, step = function (dv) { return function () { var v = clip(d.n + dv, 0, cap); if (v === d.n) { sound('no'); return; } d.n = v; d.moved = true; rest(); sound(dv > 0 ? 'pop' : 'tick'); }; }, one = r.kind === 'times' ? ' copy' : '';
          X.key('down5', '− 5', 13, 20, false, 'Five less', step(-5), 4.800, 109); X.key('down1', '− 1', 36, 21, false, 'One less', step(-1), 4.800, 109); X.key('up1', '+ 1' + one, 63, r.kind === 'times' ? 28 : 21, true, 'One more', step(1), r.kind === 'times' ? 4.300 : 4.800, 109); X.key('up5', '+ 5', 88, 19, false, 'Five more', step(5), 4.800, 109);
          if (r.kind === 'cloud') K.touch(st, { x: 40, y: 26, w: 58, h: 62, z: 11, dir: 'v', on: live, at: function () { return go ? null : [75, G0 - d.n * u]; }, value: function () { return d.n; }, want: function (x, y) { return clip(Math.round((G0 - y) / u), 0, r.max); }, set: function (v) { d.n = v; touched('tick'); } });
          else K.touch(st, { x: 34, y: 26, w: 28, h: 62, z: 11, dir: 'v', on: live, at: function () { return go ? null : [48, Math.max(30, G0 - d.n * r.s * u - (d.n ? 0 : 5))]; }, value: function () { return d.n; }, want: function (x, y) { return clip(Math.round((G0 - y) / (r.s * u)), 0, cap); }, set: function (v) { d.n = v; touched('pop'); } });
        }
        if (r.kind === 'two') {
          var PX = [48, 80], feed = function (i, what) { if (what === 'copy' ? d.c[i] >= 8 : d.l[i] >= 12) { sound('no'); return; } d.on = i; d[what === 'copy' ? 'c' : 'l'][i] += 1; d.moved = true; rest(); sound(what === 'copy' ? 'ding' : 'tick'); var h = (d.c[i] * r.s + d.l[i]) * u; fx.boom(st, 'spark', PX[i], G0 - h, { n: what === 'copy' ? 12 : 5, colors: ['#8fd14f', '#ffe45c', '#ffffff'] }); if (X.teach >= 1) fx.note(st, PX[i], G0 - h - 4, what === 'copy' ? '+' + r.s : '+1', '#fff59d'); };
          PX.forEach(function (x, i) { drop('pot' + i, x - 15, 27, 30, 64, 'Pot ' + (i + 1), function (v) { feed(i, v); }); K.hot(X, 'p' + i, x, 86, 20, 12, 'Choose this pot', function () { d.on = i; sound('tick'); }, 10); });
          source('copy', 'copy', '<div class="lk-key" style="grid-template-columns:40% 60%;font-size:4.2cqw"><span style="width:11cqw;height:13cqw"><svg viewBox="0 0 16 20" style="width:100%;height:100%">' + stalk(8, 19, [[1, r.s, 0]], 17 / r.s, { num: true, w: 7 }) + '</svg></span><span style="line-height:1.05">a copy<br><small style="font-size:.8em">+ ' + r.s + '</small></span></div>', 25, 109, 40, 15, 'A copy of the small bean', function (v) { feed(d.on, v); });
          source('leaf', 'leaf', '<div class="lk-key" style="grid-template-columns:38% 62%;font-size:4.2cqw"><span style="width:11cqw;height:9cqw"><svg viewBox="0 0 16 13" style="width:100%;height:100%">' + stalk(7, 9, [[1, 1, 1]], 4, { w: 6 }) + '</svg></span><span style="line-height:1.05">a leaf<br><small style="font-size:.8em">+ 1</small></span></div>', 64, 109, 34, 15, 'One leaf', function (v) { feed(d.on, v); });
          X.key('off', '↩', 90.500, 14, false, 'Take one off this pot', function () { var i = d.on; if (d.l[i]) d.l[i] -= 1; else if (d.c[i]) d.c[i] -= 1; else { sound('no'); return; } rest(); sound('tick'); }, 6, 109, 13);
        }
        // -------- pictures
        var tag = function (x, y, t, c, size) { size = size || 4.400; var w = String(t).length * size * 0.56 + 3.600; return D.rect(x - w / 2, y - size * 0.8, w, size * 1.600, '#fffaf0', size * 0.5, 'stroke="' + (c || '#58a638') + '" stroke-width=".7"') + K.txt(x, y + size * 0.36, t, size, '#2c4a1e'); };
        var small = function (x) { return stalk(x, G0, [[1, r.s, 0]], u, { num: true, top: mood === 'wow' ? 'wow' : 'happy' }) + pot(x, G0, r.names[0] || 'small'); };
        var climber = function (x, y, sad) { return D.pic(X.pick(), x, y, 8, sad ? 'class="k-shake"' : 'class="k-bob"'); }, sum = function () { var a = +d.q[1], b = +d.q[3]; return d.q[2] === '+' ? a + b : a * b; };
        var drawEq = function () {
          var s = small(28), H = go ? sum() * pr : 0, x = 64, mul = d.q[2] === '×', big = Math.max(+d.q[1] || 0, 0), len = +d.q[3] || 0, yT = G0 - r.t * u, parts = mul ? (big * len > 60 ? [[1, big * len, 0]] : len === r.k && big === r.s ? [[r.k, r.s, 0]] : [[big, len, 0]]) : [[1, len, 0], [big, 1, 1]];
          if (X.teach >= 1 || X.help || r.form === 3) for (var i = 0; i < r.k; i++) s += D.rect(x - 3.400, G0 - (i + 1) * r.s * u + 0.2, 6.800, r.s * u - 0.4, 'rgba(255,255,255,.28)', 1, 'stroke="#ffffff" stroke-width=".6" stroke-dasharray="1.400 1"'); var cl = P.cloud(x + 1, yT - 1, 1.150), bean = go ? stalk(x, G0, parts, u, { num: true, upto: H, top: mood === 'wow' && pr >= 1 ? 'wow' : 'happy' }) : ''; s += (X.won() ? cl + bean : bean + '<g opacity="' + (go && H >= r.t * 0.98 ? 0.6 : 0.96) + '">' + cl + '</g>') + tag(x + 15, yT - 1, r.t, '#4d9de0', 5.200) + pot(x, G0, r.names[1] || 'tall'); if (go) s += climber(x - 7.500, G0 - Math.min(H, r.t * 1.200) * u + 1, mood === 'wow'); else s += climber(x - 12, G0 - 2);
          // the sign: total = number, times or plus, number
          s += D.rect(3, 87.500, 92, 14, '#8a5426', 3) + D.rect(3, 86.800, 92, 13.600, '#d7a062', 3) + K.txt(26.500, 97, '=', 8, '#4a2408'); SX.forEach(function (q, i) { var v = d.q[i]; s += D.rect(q - 7.500, 88.500, 15, 10.600, v === '' ? 'rgba(255,255,255,.4)' : i === 2 ? '#ffb27f' : '#fffdf2', 2.200, 'stroke="#7a4a1c" stroke-width=".6"' + (v === '' ? ' stroke-dasharray="1.600 1.200"' : '')) + (v === '' ? '' : K.txt(q, 96.400, v, i === 2 ? 8 : 7, '#4a2408')); }); return s;
        };
        var drawCloud = function () {
          var s = small(24), x = 56, i, H = go ? r.ans * pr : 0, y = G0 - d.n * u; s += D.rect(86, G0 - r.max * u - 1, 2.200, r.max * u + 1, '#fffaf0', 1, 'stroke="#8a5426" stroke-width=".4"'); for (i = 0; i <= r.max; i++) { var m = i % 5 === 0; if (!m && r.max > 40) continue; s += D.line(86, G0 - i * u, 86 + (m ? 3.600 : 1.800), G0 - i * u, '#5a3a18', m ? 0.6 : 0.3); if (i % 10 === 0 || (m && r.max <= 30)) s += D.text(90.600, G0 - i * u + 1.400, i, 4, '#3b2a14', 'start', '#ffffff'); }
          if (X.teach >= 2 && !go) for (i = 0; i < r.k; i++) s += D.rect(x - 3.400, G0 - (i + 1) * r.s * u + 0.2, 6.800, r.s * u - 0.4, 'rgba(255,255,255,.28)', 1, 'stroke="#ffffff" stroke-width=".6" stroke-dasharray="1.400 1"');
          var bean = go ? stalk(x, G0, [[r.k, r.s, 0]], u, { num: true, upto: H, top: mood === 'wow' && pr >= 1 ? 'wow' : 'happy' }) : '', cl = P.cloud(x, y - 1, 1.300); s += D.line(x - 14, y, 86, y, '#e8508a', 0.5, 'stroke-dasharray="1.600 1.200"') + (X.won() ? cl + bean : bean + '<g opacity="' + (go && H > d.n ? 0.55 : 0.97) + '">' + cl + '</g>') + pot(x, G0, r.names[1] || 'new') + climber(x - 8, y - 5.500, go && pr >= 1 && r.ans !== d.n) + tag(x + 17.500, y - 0.4 - (go ? 0 : 6), d.n, '#e8508a', 5.200); if (go && pr >= 1 && r.ans !== d.n) s += tag(x - 13, G0 - r.ans * u + 2, r.ans, '#58a638', 4.800); return s;
        };
        var drawTimes = function () {
          var s = small(22), x = 48, tx = 76, hide = !known(), i, n = d.n, H = n * r.s, show = Math.min(H, (room + 12) / u); s += stalk(tx, G0, [[1, r.t, 0]], u, { top: mood === 'wow' ? 'wow' : 'happy', w: 7 }) + pot(tx, G0, r.names[1] || 'tall') + stalk(x, G0, [[n, r.s, 0]], u, { num: true, upto: show }) + pot(x, G0, 'copies');
          if (!hide) s += D.line(x - 8, G0 - r.t * u, tx + 8, G0 - r.t * u, '#ffffff', 0.7, 'stroke-dasharray="1.800 1.200"'); if (go) s += climber(x + 0.2, Math.max(29, G0 - Math.min(H, H * pr) * u - 4), mood === 'wow'); if (hide) s += P.cloud(48, 41, 2) + P.cloud(74, 38, 2.200) + P.cloud(60, 47, 1.900) + P.cloud(84, 46, 1.600);
          s += tag(tx, G0 - r.t * u / 2, r.t, '#58a638', 5.200); return s;
        };
        var drawTwo = function () {
          var s = small(18), i; PX.forEach(function (x, i) { var h = d.c[i] * r.s + d.l[i]; s += stalk(x, G0, [[d.c[i], r.s, 0], [d.l[i], 1, 1]], u, { num: true, top: h ? (mood === 'wow' && h !== r.want[i] ? 'wow' : 'happy') : '' }) + pot(x, G0, r.names[i + 1] || ['first', 'second'][i], d.on === i && !X.won()); if (h && known()) s += tag(x + 11, G0 - h * u + 2, h, '#58a638', 4.800); if (go && h) s += climber(x - 7, G0 - h * u * pr + 1, mood === 'wow' && h !== r.want[i]); if (go && mood === 'wow' && h !== r.want[i]) s += D.text(x, G0 - h * u - 11, '?', 8, '#c2255c', 'middle', '#ffffff'); });
          if (!d.c[d.on] && !d.l[d.on] && !go) s += D.arrow(PX[d.on], 62, PX[d.on], 74, '#ffffff', 1.500); return s;
        };
        var sign = K.readout(X, 50, 95.300, 74, 9); if (r.kind === 'eq') sign.sprite.hide();
        var run = function (n, then) { var mine = X.wave, i = 0, f = function () { if (mine !== X.wave) return; i += 1; pr = i / n; if (r.kind === 'cloud' && i % 4 === 0) { sound('pop'); if (known()) fx.note(st, 70, G0 - r.s * (i / 4) * u, r.s * i / 4, '#ffffff'); } else if (i % 4 === 0) sound('tick'); X.draw(); if (i < n) X.sk.after(80, f); else if (then) { then(); X.draw(); } }; go = true; pr = 0; f(); };
        // somebody lives up there. After every win a bigger thing falls out of the cloud
        var LOOT = [['🧦', 'two giant socks', 13], ['🥄', 'a giant spoon', 14], ['🪥', 'a giant toothbrush', 15], ['🎩', 'a giant hat', 16], ['🏰', 'the whole castle', 20]], loot = LOOT[X.index % 5], fell = false, LX0 = r.kind === 'eq' ? 32 : 22;
        return {
          draw: function () {
            if (!X.started()) { V.set(whole(41, 91, 1.150, taps >= 2 ? (taps === 3 ? 'yay' : 'wow') : 'sleep', taps) + (taps ? '' : D.pic('💤', 91, 41, 9, 'class="k-bob"')) + (X.step() === 1 ? D.pic(X.pick(), 14, 46, 9, 'class="k-bob"') : '')); sign.sprite.hide(); return; }
            var s = tort(8, r.kind === 'eq' ? 70 : 74, 0.8, go ? (mood === 'wow' ? 'wow' : 'yay') : 'happy', X.memo.grow) + { eq: drawEq, cloud: drawCloud, times: drawTimes, two: drawTwo }[r.kind](); if (fell) s += '<g class="k-fall">' + P.cloud(LX0, 48, 1.150) + D.pic(loot[0], LX0, 48 - loot[2] * 0.5, loot[2]) + '</g>'; V.set(s); if (r.kind === 'eq') return; sign.sprite.show();
            if (r.kind === 'cloud') sign.set(X.teach >= 2 || X.help || X.won() ? r.k + ' copies of ' + r.s + ' = ' + (X.won() ? r.ans : '?') : 'your cloud: ' + d.n, '', 4.800); else if (r.kind === 'times') sign.set(d.n + (d.n === 1 ? ' copy' : ' copies') + ' of ' + r.s + (known() ? ' = ' + d.n * r.s : ''), '', 4.800);
            else sign.set([0, 1].map(function (i) { return (r.names[i + 1] || ['first', 'second'][i]) + ': ' + (d.c[i] ? d.c[i] + (d.c[i] === 1 ? ' copy' : ' copies') : '') + (d.c[i] && d.l[i] ? ' + ' : '') + (d.l[i] ? d.l[i] : d.c[i] ? '' : '0'); }).join(' &nbsp; '), '', 4);
          },
          point: function () {
            if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || go) return null; var i, want, k;
            if (r.kind === 'eq') { want = [r.t, r.k, '×', r.s]; for (i = 0; i < 4; i++) if (d.q[i] === '') { k = r.tiles.indexOf(want[i]); if (i === 3 && r.s === r.k) k = r.tiles.lastIndexOf(want[i]); return [54 + (k - 2.500) * 16, 117]; } return null; }
            if (r.kind === 'two') { for (i = 0; i < 2; i++) { var t = r.flip ? i === 0 : i === 1, c = t ? r.x : 1, l = t ? 0 : r.m; if (d.c[i] === c && d.l[i] === l) continue; if (d.on !== i) return [PX[i] + 4, 92]; return d.c[i] > c || d.l[i] > l ? [92, 117] : d.c[i] < c ? [28, 117] : [68, 117]; } return null; }
            k = r.ans - d.n; return k === 0 ? null : [k >= 5 ? 90 : k > 0 ? 66 : k <= -5 ? 16 : 39, 117];
          },
          miss: function () {
            var t = '', v; X.wave += 1; run(r.kind === 'cloud' ? r.k * 4 : 14, function () { mood = 'wow'; fx.shake(st, 1.200); sound('no'); if (r.kind === 'cloud' && r.ans > d.n) fx.boom(st, 'smoke', 56, G0 - d.n * u, { n: 26 }); });
            if (r.kind === 'eq') { v = sum(); t = +d.q[0] !== r.t ? 'The first spot is for the tall bean: ' + r.t + '.' : v < r.t ? 'It only grew to ' + v + '! The cloud is at ' + r.t + '.' : v > r.t ? 'Whoa! It grew right past the cloud!' : 'True, but copy the words: ' + r.k + ' times ' + r.s + '.'; }
            else if (r.kind === 'cloud') t = r.ans > d.n ? 'Poof! The bean shot right through the cloud!' : 'The bean stopped too low. No cloud there!';
            else if (r.kind === 'times') t = d.n > 12 ? 'Whoa! That tower goes to the moon!' : d.n < r.ans ? 'Too short! It needs more copies.' : 'Too tall! That is too many copies.';
            else { var bad = [0, 1].filter(function (i) { return d.c[i] * r.s + d.l[i] !== r.want[i]; }), nm = r.names[bad[0] + 1] || ['first', 'second'][bad[0]], isT = r.flip ? bad[0] === 0 : bad[0] === 1; t = bad.length > 1 ? 'Hmm. Read both beans again.' : isT ? (d.l[bad[0]] ? nm + ' needs whole copies, not leaves!' : 'Count the copies on ' + nm + ' again.') : nm + ' needs one copy, then ' + r.m + ' leaves.'; }
            X.say(t); X.later(5200, function () { rest(); X.say(X.askFor()); });
          },
          win: function () {
            mood = 'happy'; X.memo.grow = Math.min(5, X.memo.grow + 1); run(r.kind === 'cloud' ? r.k * 4 : 14, null); X.say(r.kind === 'cloud' ? 'It lands right on the cloud!' : r.kind === 'times' ? 'The very same height. Up we climb!' : r.kind === 'two' ? (r.want[0] === r.want[1] ? 'Look! The very same height!' : 'Two very different beans!') : 'The bean read your sign. It fits!');
            X.sk.after(1500, function () { fell = true; sound('chop'); fx.shake(st, 1.500); fx.boom(st, 'dust', LX0, 48, { n: 18 }); X.say('Bonk! Look what fell down: ' + loot[1] + '!'); X.draw(); }); X.sk.after(1150, function () { fx.punch(st, 58, 56, 1.060); fx.boom(st, 'petal', 58, 42, { n: 34, colors: ['#8fd14f', '#ffe45c', '#ffffff', '#ff7aa2'] }); fx.boom(st, 'confetti', 50, 84, { n: 40, colors: ['#8fd14f', '#ffe45c', '#4d9de0', '#ff7aa2'] }); }); if (X.index === X.total - 1) fx.finale(X, ['#8fd14f', '#ffe45c', '#ff7aa2']);
          }
        };
      }
    });
  });
})();
