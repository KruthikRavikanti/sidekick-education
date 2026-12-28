/* Sidekick game shell: elephantspa. Elephant Spa. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Peaches the elephant runs a spa in the mountains. Guess first with your hands, then let go and see what happens.
     weigh: '📎', name: 'paper clip', tray: ['1 g', '1 kg'], want: [1, '1 g']      drag weights to the pan, then she drops the thing.   trap: [1, '1 kg'] (the clip flies to the moon)
     fill: 'bottle' or 'pool', tray: ['1 L', '100 L'], want: [1, '1 L']   drag jugs or barrels to the shelf.          trap: [1, '100 L'] (a flood)
     left: [['🐩', 9, 'dog']], right: [['🐈', 4, 'cat']], tray, want: [5, '1 kg']       make both sides the same.                   trap: [13, '1 kg'] (adds)
     mark: 14, step: 2, max: 20      fill the tub to a line. Lines are `step` liters apart.                           trap: 18 (one liter a line)
     jugs: [6, 3], max: 30           6 jugs of 3 liters. Slide the toy to where the water will stop.                 trap: 9 (adds)
     tub: 20, by: -8, max: 30        20 liters, she drinks 8 (by: 8 pours 8 more in). Slide the duck.                 trap: 28 (adds)
     share: [12, 3]                  12 liters in 3 tubs, the same in each. Slide the rope.                           trap: 9 (takes away)
   Round keys: one of the lines above; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), sky ('day' or 'sunset'), toys (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, sky = 'day', serial = 0;
  var SKIES = { day: ['#6fc3ee', '#bfe9f5', '#fdf1d6', '#8f9fd6', '#b7c4ea', '#3fb7c9'], sunset: ['#6a5fb5', '#f08f8a', '#ffd9a0', '#7d6bb0', '#c58bb0', '#5aa9c9'] };

  K.look('elephantspa', { world: 'sky|none|0||bubble|0', host: '🐘', fx: 'splash', face: function (m) { return ele(51, 55, { s: 2.150, head: true, foam: false, mood: m === 'oh' ? 'wow' : 'happy', tip: m === 'yay' ? [92, 14] : m === 'oh' ? [84, 78] : [74, 92] }); }, art: function (p) {
    var c = SKIES[sky] || SKIES.day, T = p.T, y = p.top + 60, g = P.grad([c[0], c[1], c[2]]), w = P.grad([P.light(c[5], 0.45), c[5]]), t = P.grad(['#ffe9cf', '#f3c9a0']), s = g.def + w.def + t.def, i, k;
    s += '<rect width="100" height="' + T + '" fill="' + g.url + '"/>' + P.sun(83, p.top - 8, 5) + P.cloud(22, p.top - 6, 1, '#ffffff', 'opacity=".9"') + P.cloud(58, p.top + 1, 0.7, '#ffffff', 'opacity=".8"');
    s += P.mountain(20, y + 1, 58, 34, c[4]) + P.mountain(78, y + 1, 62, 38, c[4]) + P.mountain(50, y + 1, 54, 24, c[3]) + '<rect x="0" y="' + (y - 5) + '" width="100" height="8" fill="#ffffff" opacity=".35"/>';
    s += '<rect x="0" y="' + y + '" width="100" height="' + (T - y) + '" fill="' + w.url + '"/>'; for (i = 0; i < 16; i++) { var x = p.rnd() * 88, yy = y + 2 + p.rnd() * 24; s += D.path('M' + x.toFixed(1) + ' ' + yy.toFixed(1) + 'q2 -1.2 4 0t4 0', 'none', 'stroke="#ffffff" stroke-width=".4" opacity=".55"'); }
    // the warm stone terrace in front, with a little mosaic edge
    s += D.path('M0 ' + (y + 29) + 'Q50 ' + (y + 22) + ' 100 ' + (y + 29) + 'V' + T + 'H0Z', t.url); for (k = 0; k < 25; k++) s += D.rect(k * 4 + 0.4, y + 27.4 - 3.2 * Math.sin((k + 0.5) / 25 * Math.PI), 3.2, 2, ['#ff8a73', '#ffd166', '#49c5b6', '#ffffff'][k % 4], 0.5);
    // the front page shows Peaches herself in her bubble tub
    if (p.H < 100) { var tub = P.grad(['#ffb3a3', '#ff8a73', '#e0644c']), foam = ''; for (i = 0; i < 19; i++) foam += D.circ(10 + i * 4.500, 57 - (i * 7 % 3), 3.200 + (i * 5 % 3) * 0.7, '#ffffff'); s += ele(48, 34, { s: 1.350, tip: [77, 15], mood: 'happy', foam: false }) + tub.def + D.path('M5 57h90l-6 30h-78z', tub.url) + foam + p.pic('💦', 82, 9, 11) + p.pic('🦆', 48, 6, 10) + '<style>.lk-cover .lk-ch{display:none!important}</style>'; return s; }
    return s + p.pic('🌴', 4, y - 5, 17) + p.pic('🌴', 96, y - 6, 19);
  } });

  var UNITS = { g: 1, kg: 1000, L: 1 }, WORD = { g: 'gram', kg: 'kilogram', L: 'liter' };
  var parse = function (t) { var m = /^(\d+) (g|kg|L)$/.exec(t || ''); return m ? { t: t, v: +m[1] * UNITS[m[2]], n: +m[1], u: m[2] } : null; };
  var many = function (n, u) { return n + ' ' + WORD[u] + (n === 1 ? '' : 's'); };
  // Peaches. x, y is the middle of her head. o: tip [x, y] of the trunk (stage units), mood happy wow sad, flip, toy, s, part ('body' or 'trunk': one half, so a thing can go between)
  var ele = function (x, y, o) {
    var s = o.s || 1, f = o.flip ? -1 : 1, tx = (o.tip[0] - x) / s * f, ty = (o.tip[1] - y) / s, C = o.c || '#a3b4dd', a = P.grad([P.light(C, 0.35), C, P.dark(C, 0.12)], 'ball'), e = P.grad(['#ffd3dc', '#f59db0']), i, k, q = '', wr = '', b = function (t, p0, p1, p2, p3) { var u = 1 - t; return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3; };
    var up = ty < 6, x1 = 5, y1 = up ? 17 : 15, x2 = tx - (up ? 2 : 7), y2 = up ? Math.max(ty + 13, 12) : ty + 3;
    for (i = 0; i <= 56; i++) { k = i / 56; var qx = b(k, 2.4, x1, x2, tx), qy = b(k, 3.4, y1, y2, ty), qr = 4.5 - 2.5 * k; q += D.circ(qx, qy, qr, P.mix(P.light(C, 0.14), C, Math.min(1, k * 1.6))); if (i % 7 === 4 && i > 7 && i < 54) { var an = Math.atan2(b(k + 0.02, 3.4, y1, y2, ty) - qy, b(k + 0.02, 2.4, x1, x2, tx) - qx) + Math.PI / 2, ca = Math.cos(an) * qr * 0.72, sa = Math.sin(an) * qr * 0.72; wr += D.line(qx - ca, qy - sa, qx + ca * 0.2, qy + sa * 0.2, P.dark(C, 0.16), 0.5); } }
    var mouth = o.mood === 'wow' ? D.oval(-4.4, 8.4, 1.5, 1.9, '#7a3550') : o.mood === 'sad' ? D.path('M-7 9.4q2.4 -2 4.6 -.4', 'none', 'stroke="#5b4a80" stroke-width=".9"') : D.path('M-8.6 6.2q1 4.6 6 3.4 -1.4 -2 -1.6 -3.2 -2 1 -4.400 -.2z', '#7a3550');
    var eye = function (ex) { return D.oval(ex, -1.4, 1.75, 2.3, '#ffffff') + D.oval(ex + 0.35, -1, 1.15, o.mood === 'wow' ? 1.2 : 1.6, '#2b2145') + D.circ(ex + 0.75, -1.7, 0.45, '#ffffff') + D.path('M' + (ex - 1.8) + ' -2.6q1.6 -2 3.6 -.4M' + (ex - 1.7) + ' -3l-.8 -.9', 'none', 'stroke="#4a3d72" stroke-width=".55"'); };
    var body = a.def + e.def + (o.head ? '' : D.path('M-24 34q-4 -26 12 -27h14q12 2 11 27z', a.url)) + D.path('M-7 -8q-14 -10 -17 3 -2 14 8 15 8 0 11 -8z', P.dark(C, 0.08)) + D.path('M-8.6 -5.600q-10 -7 -12.400 2.400 -1.200 9.600 5.600 10.200 6 0 7.800 -6z', e.url) + D.path('M9 -7q9 -7 11.400 2.600 1 11 -6.400 11.400 -5 0 -6 -6z', P.dark(C, 0.08)) + D.path('M10.400 -5q5.800 -4 7.400 2.400 .6 7 -3.800 7.200z', e.url);
    body += D.oval(0, 0, 11.4, 11, a.url) + eye(-4.2) + eye(5.6) + D.oval(-7.6, 3.4, 1.9, 1.2, '#ff8fa8', 'opacity=".55"') + D.oval(9, 3, 1.6, 1.1, '#ff8fa8', 'opacity=".5"') + mouth;
    // the shower cap, with the toy the child picked on top
    body += D.path('M-9.800 -6.400q-1.600 -11.600 9.800 -11.800 11.600 .2 10 11.200z', '#ff8a73') + D.circ(-4.6, -12, 1.3, '#ffe3da') + D.circ(1.4, -14.6, 1.3, '#ffe3da') + D.circ(6.200, -10.400, 1.3, '#ffe3da') + D.circ(0.400, -9.600, 1.1, '#ffe3da') + D.path('M-10.600 -5.800q1.400 -2.400 2.800 -.6 1.300 -2.200 2.700 -.4 1.300 -2 2.700 -.2 1.300 -2 2.700 0 1.300 -2 2.700 .1 1.300 -1.800 2.700 .2 1.500 -1.600 2.700 .5 1.600 -1 2.200 .8', 'none', 'stroke="#ffffff" stroke-width="1.5"');
    for (i = 0; i < 9; i++) body += o.foam === false ? '' : D.circ(-24 + i * 4.7, 33.6 - (i % 3) * 0.7, 2.6 + (i % 2) * 0.7, '#ffffff', 'opacity=".95"');
    var g0 = '<g transform="translate(' + x + ' ' + y + ') scale(' + s * f + ' ' + s + ')">', toy = o.toy ? D.pic(o.toy, x + 0.4 * f, y - 21 * s, 7.4 * s, 'class="k-bob"') : ''; q = q + wr + D.oval(tx, ty, 2.1, 1.5, '#f7b3c0');
    return o.part === 'body' ? g0 + body + '</g>' + toy : o.part === 'trunk' ? g0 + q + '</g>' : g0 + body + q + '</g>' + toy;
  };
  // a weight standing on (x, y), drawn w wide. Iron for kilograms, brass for grams
  var iron = function (x, y, w, u, t, more) { var c = u === 'kg' ? '#46558c' : '#f2b02e', a = P.grad([P.light(c, 0.3), c, P.dark(c, 0.2)]), h = w * 0.86; return '<g ' + (more || '') + '>' + a.def + D.rect(x - w * 0.17, y - h - w * 0.2, w * 0.34, w * 0.3, P.dark(c, 0.25), w * 0.1) + D.path('M' + (x - w / 2) + ' ' + y + 'l' + w * 0.13 + ' ' + -h + 'h' + w * 0.74 + 'l' + w * 0.13 + ' ' + h + 'z', a.url, 'stroke="' + P.dark(c, 0.35) + '" stroke-width="' + Math.min(0.4, w * 0.06) + '"') + (w > 4 && t ? K.txt(x, y - h * 0.3, t, w * (String(t).length > 3 ? 0.31 : 0.42), u === 'kg' ? '#ffffff' : '#5a3800') : '') + '</g>'; };
  // a jug of 1 liter or a barrel of 100, standing on (x, y)
  var jug = function (x, y, s, big, t, more) { var a = P.grad(['#d9f6ff', '#6fd0ee']); return big ? '<g ' + (more || '') + '>' + P.barrel(x, y, 1.72 * s, '#c07a45') + D.rect(x - 6 * s, y - 11.600 * s, 12 * s, 5.600 * s, '#fff6e6', 1 * s) + K.txt(x, y - 7.300 * s, t, 4.400 * s, '#5a2f12') + '</g>' : '<g ' + (more || '') + '>' + a.def + D.path('M' + (x + 2.8 * s) + ' ' + (y - 7.2 * s) + 'q3.4 .2 2.8 2.800 t-3 2.200', 'none', 'stroke="#ffffff" stroke-width="' + 1.1 * s + '"') + D.path('M' + (x - 3 * s) + ' ' + y + 'l-.3 ' + -8.6 * s + 'l-1 ' + -1.2 * s + 'h' + 7.6 * s + 'l-.3 ' + 9.8 * s + 'z', 'rgba(255,255,255,.55)', 'stroke="#ffffff" stroke-width="' + 0.6 * s + '"') + D.rect(x - 3 * s, y - 7 * s, 6 * s, 6.8 * s, a.url, 0.6) + K.txt(x + 0.1, y - 2.2 * s, t, 3.2 * s, '#0b4f6c') + '</g>'; };
  // a thing to weigh. The drawn melon is only a slice, and a slice is not 5 kilograms: so here is a whole one
  var thing = function (e, x, y, s, more) { if (e !== '🍉') return D.pic(e, x, y, s, more); var a = P.grad(['#a9dd72', '#5fae45', '#357a35'], 'ball'), i, o = ''; for (i = -2; i <= 2; i++) o += D.path('M0 -5.6Q' + i * 3.9 + ' 0 0 5.600', 'none', 'stroke="#2c6a31" stroke-width="' + (1.25 - Math.abs(i) * 0.18) + '" opacity=".75"'); return '<g ' + (more || '') + '><g transform="translate(' + x + ' ' + y + ') scale(' + s / 13 + ')"><g transform="rotate(78)">' + a.def + D.oval(0, 0, 5.200, 6.400, a.url) + o + D.oval(-2.200, -2.800, 0.9, 1.900, '#ffffff', 'opacity=".5" transform="rotate(30 -2.200 -2.800)"') + D.path('M0 -6.200q.4 -1.600 1.700 -1.500', 'none', 'stroke="#6b4a2a" stroke-width=".8"') + '</g></g></g>'; };
  var wave = function (x, y, w, h, more) { return '<g ' + (more || '') + '>' + P.water(x, y, w, h, '#3fb4dc') + '</g>'; };

  S.shell.add('elephantspa', function (spec) {
    sky = spec.sky || 'day';
    return K.build('elephantspa', spec, {
      picks: ['🦆', '🧽', '🐠', '⛵', '🌺', '🐙'], pickKey: 'toys', pickLabel: 'Put this toy on her head', lines: ['Pick a bath toy!', 'Tickle Peaches! Tap her 3 times!'], intro: 'Pick a bath toy. Then tickle Peaches!',
      host: '🐘', hostLabel: 'Peaches the elephant', emoji: '🐘', done: 'The whole spa is happy!', last: 'Last guest. You can do it!', askSize: 4.3, cheerAt: [50, 31],
      read: function (o, name) {
        var bad = function (t) { fail('elephantspa', name + ' ' + t); }, int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, r = { trap: o.trap };
        if (o.weigh || o.fill || o.left) {
          r.kind = o.weigh ? 'weigh' : o.fill ? 'fill' : 'level'; r.tray = (o.tray || []).map(parse); if (r.tray.length !== 2 || !r.tray[0] || !r.tray[1]) bad('needs `tray`: two of "1 g", "1 kg", "1 L", "100 L"...');
          var tot = function (w) { var q = w && parse(w[1]); if (!q || !int(w[0], 1, 15) || (q.t !== r.tray[0].t && q.t !== r.tray[1].t)) bad('needs `want` and `trap` like [5, "1 kg"], from the tray'); return { n: w[0], i: q.t === r.tray[0].t ? 0 : 1, v: w[0] * q.v, u: q.u, all: w[0] * q.n }; };
          r.want = tot(o.want); r.miss = tot(o.trap); if (r.want.v === r.miss.v) bad('needs a `trap` that is not the answer'); r.item = o.weigh; r.fill = o.fill; r.cap = Math.max(r.want.n, r.miss.n) > 9 ? 15 : 9;
          if (o.left) { r.left = o.left; r.right = o.right || []; var u = r.want.u, sum = function (l) { return l.reduce(function (a, b) { return a + b[1]; }, 0); }; r.lv = sum(r.left) * UNITS[u]; r.rv = sum(r.right) * UNITS[u]; r.u = u; if (r.lv - r.rv !== r.want.v) bad('left minus right is not `want`'); } else { r.left = [[o.weigh, 0, o.name || 'guest']]; r.right = []; r.lv = r.want.v; r.rv = 0; }
          return r;
        }
        r.max = o.max || 20; r.from = 0; r.step = 1;
        if (o.mark != null) { r.kind = 'mark'; r.ans = o.mark; r.step = o.step || 1; } else if (o.jugs) { r.kind = 'jugs'; r.each = o.jugs[1]; r.n = o.jugs[0]; r.ans = r.n * r.each; if (!int(r.n, 2, 8)) bad('takes 2 to 8 jugs'); } else if (o.tub != null) { r.kind = 'tub'; r.from = o.tub; r.by = o.by; r.ans = o.tub + o.by; } else if (o.share) { r.kind = 'share'; r.total = o.share[0]; r.n = o.share[1]; r.ans = r.total / r.n; r.max = r.total; if (!int(r.n, 2, 3)) bad('shares over 2 or 3 tubs'); } else bad('needs one of weigh, fill, left, mark, jugs, tub, share');
        if (!int(r.max, 5, 40) || !int(r.ans, 1, r.max) || !int(o.trap, 0, r.max) || o.trap === r.ans) bad('needs an answer and a different `trap`, both whole numbers up to `max`'); return r;
      },
      data: function (G) { return G.r.tray ? { a: 0, b: 0 } : { n: G.r.kind === 'tub' ? G.r.from : 0 }; },
      say: function (G) { return { weigh: 'Drag weights to the empty pan. Then let go!', level: 'Drag weights up until both sides are the same.', fill: 'Drag jugs or barrels to the shelf. Then pour!', mark: 'Slide the water up. Read the lines!', jugs: 'Slide the toy to where the water will stop.', tub: 'Slide the toy to where the water will stop.', share: 'Slide the rope. Every tub gets the same.' }[G.r.kind]; },
      ask: function () { return 'How much?'; },
      action: function (G) { return { weigh: 'Let go!', level: 'Let go!', fill: 'Pour!', mark: 'Bath time!', jugs: 'Pour!', tub: 'Go, Peaches!', share: 'Pour!' }[G.r.kind]; },
      win: function (G) { var r = G.r; return r.tray ? 'Yes! ' + many(r.want.all, r.want.u) + '.' : r.kind === 'jugs' ? r.n + ' × ' + r.each + ' = ' + many(r.ans, 'L') + '!' : r.kind === 'tub' ? r.from + (r.by < 0 ? ' − ' : ' + ') + Math.abs(r.by) + ' = ' + many(r.ans, 'L') + '!' : r.kind === 'share' ? r.total + ' ÷ ' + r.n + ' = ' + many(r.ans, 'L') + ' each!' : 'Right on the line: ' + many(r.ans, 'L') + '!'; },
      why: function (G) { var r = G.r; return r.kind === 'level' ? 'The pans need the same weight on each side.' : r.tray ? (r.want.u === 'L' ? 'A liter fills one water bottle. 100 liters fill a big barrel.' : 'A gram is like a paper clip. A kilogram is like a pineapple.') : r.kind === 'mark' ? 'Each line is ' + r.step + ' liters. Count by ' + r.step + 's!' : r.kind === 'jugs' ? r.n + ' jugs, and each one adds ' + r.each + ' liters.' : r.kind === 'share' ? 'All ' + r.n + ' tubs need the same. ' + r.total + ' liters must be enough.' : r.by < 0 ? 'She drinks it, so the water goes down.' : 'More water goes in, so it goes up.'; },
      // what to do, for "Watch one first!"
      how: function (G) { var r = G.r; return r.kind === 'weigh' ? ['Drag weights to the empty pan.', { at: r.want.n, say: 'Then let go. Is it level?' }] : r.kind === 'level' ? ['One pan is lighter. Drag weights to it.', { at: r.want.n, say: 'Stop when both pans are level.' }] : r.kind === 'fill' ? ['Drag jugs or barrels to the shelf. Then pour!'] : ['Slide to your answer. Then see what the water does!']; },
      // what a tutor would say, line by line, in "Let's do one together"
      lesson: function (G) {
        var r = G.r, w = r.want, n0 = r.left && r.left[0][2] || 'guest', list = [], i, heavy = w && w.u === 'kg';
        if (r.kind === 'weigh') return ['1 gram is tiny, like one paper clip.', '1 kilogram is heavy, like a pineapple.', 'A ' + n0 + ' is ' + (heavy ? 'heavy' : 'light') + '. So ' + many(w.all, w.u) + '!'];
        if (r.kind === 'fill') return ['1 liter fills one water bottle.', '100 liters fill a big barrel.', r.fill === 'pool' ? 'A pool is big, so it needs 3 barrels!' : 'So the bottle needs just 1 liter!'];
        if (r.kind === 'level') return r.right.length ? ['Both pans must weigh the same.', 'The ' + n0 + ' is ' + r.left[0][1] + ' and the ' + r.right[0][2] + ' is ' + r.right[0][1] + '.', 'From ' + r.right[0][1] + ' up to ' + r.left[0][1] + ' is ' + w.all + '. Add ' + many(w.all, w.u) + '.'] : ['Put both together: ' + r.left[0][1] + ' and ' + r.left[1][1] + ' more.', 'That makes ' + w.all + '. They are light, so use grams.'];
        if (r.kind === 'mark') return ['Look at 0 and 10. There are ' + 10 / r.step + ' steps.', 'So each little line is ' + r.step + ' liters.', 'Count up by ' + r.step + 's and stop at ' + r.ans + '.'];
        if (r.kind === 'jugs') { for (i = 1; i <= r.n; i++) list.push(i * r.each); return ['Each jug pours in ' + r.each + ' liters.', r.n + ' jugs: ' + list.join(', ') + '.', 'So the water stops at ' + r.ans + '.']; }
        if (r.kind === 'tub') return ['The tub starts at ' + r.from + ' liters.', r.by < 0 ? 'She drinks ' + -r.by + ', so the water goes down.' : 'More comes in, so the water goes up.', r.from + (r.by < 0 ? ' take away ' : ' and ') + Math.abs(r.by) + (r.by < 0 ? ' is ' : ' makes ') + r.ans + '.'];
        return [r.total + ' liters for ' + r.n + ' tubs, the same in each.', r.n + ' times ' + r.ans + ' is ' + r.total + '.', 'So each tub gets ' + r.ans + ' liters.'];
      },
      steps: function (G, slip) {
        var r = G.r, out = []; if (r.tray) { var w = slip ? r.miss : r.want; return w.n === 1 ? [{ drag: 's' + w.i, to: 'drop' }] : [{ drag: 's' + w.i, to: 'drop' }, { tap: 's' + w.i, times: w.n - 1 }]; }
        var v = (slip ? r.trap : r.ans) - (r.kind === 'tub' ? r.from : 0), up = v > 0, k = Math.abs(v); if (Math.floor(k / 5)) out.push({ tap: up ? 'up5' : 'down5', times: Math.floor(k / 5) }); if (k % 5) out.push({ tap: up ? 'up1' : 'down1', times: k % 5 }); return out;
      },
      check: function (r, d) { return r.tray ? d.a * r.tray[0].v + d.b * r.tray[1].v === r.want.v : d.n === r.ans; }, trap: function (r, d) { return r.tray ? d.a * r.tray[0].v + d.b * r.tray[1].v === r.miss.v : d.n === r.trap; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 26, 100, 73, 3, true), W = K.view(X, 0, 26, 100, 73, 13), id = 'es' + (serial += 1), live = r.kind === 'level' && X.teach >= 2, go = false, prev = 0, ang = 0, flung = '', flood = 0, lv = r.kind === 'tub' ? r.from : 0, done = 0, mood = 'happy', tick = 0, fresh = -1;
        X.memo.guests = X.memo.guests || [];
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 64, h: 56, x: 50, y: 58, label: 'Peaches the elephant', hand: [58, 66], onTap: function (n) { tick = n; sound('toot'); fx.boom(st, 'splash', 66, 34, { n: 16 + n * 14, size: 0.9 + n * 0.25 }); if (n === 3) { fx.shake(st, 1); fx.boom(st, 'bubble', 50, 60, { n: 24 }); } } });
        var total = function () { return r.tray ? d.a * r.tray[0].v + d.b * r.tray[1].v : d.n; }, rest = function () { go = false; flung = ''; flood = 0; done = 0; mood = 'happy'; lv = r.kind === 'tub' ? r.from : 0; };
        // -------- hands: a thing to drag to the zone, or just tap
        if (r.tray) {
          var spotOf = function (k) { return r.kind === 'fill' ? [16 + (k % 3) * 18, 50] : [81, 68]; };
          var add = function (i, from) { if (d.a + d.b >= (r.tray[i].n >= 100 ? 3 : r.cap)) { sound('no'); return; } var k = d.a + d.b; d[i ? 'b' : 'a'] += 1; d.moved = true; fresh = k; rest(); sound(r.tray[i].v >= 100 ? 'chop' : 'tick'); if (from) fx.fly(st, '', from, spotOf(k), { html: face(i, 20, true), size: 12, ms: 320, high: 8 }); if (r.tray[i].v >= 1000) fx.shake(st, 0.6); if (X.teach >= 1 && r.kind !== 'fill') fx.note(st, 81, 50, sumText(), '#ffe082'); };
          var face = function (i, w, bare) { var q = r.tray[i], b = q.v >= 1000 ? 10 : 4; return '<svg viewBox="0 0 20 20" style="width:100%;height:100%">' + (r.kind === 'fill' ? jug(10, 17, q.n >= 100 ? 0.92 : 1.250, q.n >= 100, q.n >= 100 ? '100' : '') : (b > 5 ? '' : D.circ(10, 11, 7.4, '#fff3c4') + D.circ(10, 11, 7.4, 'none', 'stroke="#f2b02e" stroke-width=".7" stroke-dasharray="1.6 1.2"')) + iron(10, b > 5 ? 16 : 13, b, q.u, b > 5 ? q.t : '')) + '</svg>'; };
          st.zone({ id: 'drop', x: r.kind === 'fill' ? 3 : 63, y: r.kind === 'fill' ? 33 : 44, w: r.kind === 'fill' ? 58 : 34, h: r.kind === 'fill' ? 27 : 40, look: 'ghost', showLabel: false, label: r.kind === 'fill' ? 'The shelf' : 'The empty pan', layout: 'free', accepts: 'src', z: 4, onDrop: function (sp) { sp.home(); sp.moveTo(sp.homeX, sp.homeY, { jump: true }); X.act(function () { add(sp.value); })(sp); } }).el.style.opacity = 0;
          [0, 1].forEach(function (i) {
            var q = r.tray[i], x = [21, 59][i], sp = X.g(st.sprite({ id: 's' + i, kind: 'src', value: i, drag: true, w: 36, h: 17, x: x, y: 107, z: 9, label: many(q.n, q.u), html: '<div class="lk-key" style="grid-template-columns:42% 58%;font-size:4.2cqw"><span style="width:13cqw;height:13cqw;justify-self:end">' + face(i, 20) + '</span><span style="line-height:1.02">' + q.n + '<br><small style="font-size:.8em">' + WORD[q.u] + (q.n > 1 ? 's' : '') + '</small></span></div>' })), at = null;
            sp.el.addEventListener('pointerdown', function (e) { at = [e.clientX, e.clientY]; });
            sp.el.addEventListener('click', function (e) { if (st.locked || (e.detail && at && Math.abs(e.clientX - at[0]) + Math.abs(e.clientY - at[1]) > 9)) return; if (st.picked) st._pick(null); X.act(function () { add(i, [x, 100]); })(sp); st.changed(); });
          });
          X.key('off', '↩', 89, 15, false, 'Take one off', function () { if (d.a + d.b < 1) { sound('no'); return; } if (d.b) d.b -= 1; else d.a -= 1; d.moved = d.a + d.b > 0; fresh = -1; rest(); sound('tick'); }, 6, 107, 13);
        } else {
          var set = function (v) { d.n = v; d.moved = r.kind !== 'tub' || v !== r.from || d.moved; rest(); if (r.kind === 'mark') lv = v; }, step = function (dv) { return function () { var v = d.n + dv; if (v < 0 || v > r.max) { v = Math.max(0, Math.min(r.max, v)); if (v === d.n) { sound('no'); return; } } set(v); sound(Math.abs(dv) > 1 ? 'pop' : 'tick'); }; };
          X.key('down5', '− 5', 13, 20, false, '5 liters less', step(-5), 4.8, 107); X.key('down1', '− 1', 37, 20, false, '1 liter less', step(-1), 4.8, 107); X.key('up1', '+ 1', 63, 20, false, '1 liter more', step(1), 4.8, 107); X.key('up5', '+ 5', 87, 20, false, '5 liters more', step(5), 4.8, 107);
        }
        var by = 92, ty = r.kind === 'share' ? 62 : r.kind === 'jugs' ? 51 : 42, u = (by - ty) / (r.max || 1), tx = 31, tw = 50, tubs = r.n || 1, cw = r.kind === 'share' ? (tubs === 3 ? 27 : 36) : tw, cx = function (i) { return r.kind === 'share' ? 50 + (i - (tubs - 1) / 2) * (tubs === 3 ? 32 : 44) : tx + tw / 2; }, Y = function (v) { return by - v * u; };
        if (!r.tray) K.touch(st, { x: r.kind === 'share' ? 2 : 29, y: ty - 5, w: r.kind === 'share' ? 96 : 69, h: by - ty + 8, z: 14, dir: 'v', on: function () { return X.started() && !X.won(); }, at: function () { return go ? null : [r.kind === 'share' ? 50 : r.kind === 'mark' ? tx + tw / 2 : tx + tw - 2, Y(d.n) - (r.kind === 'share' || r.kind === 'mark' ? 0 : 0.6)]; }, value: function () { return d.n; }, want: function (px, py) { return Math.max(0, Math.min(r.max, Math.round((by - py) / u))); }, set: function (v) { X.wave += 1; set(v); sound('tick'); if (r.kind === 'mark') fx.boom(st, 'bubble', tx + tw / 2, Y(v), { n: 3 }); X.say(X.askFor()); X.draw(); st.changed(); } });
        var sumText = function () { var v = total(), kg = Math.floor(v / 1000), g = v % 1000; return r.tray && r.tray[0].u !== 'L' ? (kg ? kg + ' kg' : '') + (kg && g ? ' ' : '') + (g || !kg ? g + ' g' : '') : v + ' L'; };
        // play a list of small moments, one after the other. It stops if the child touches something
        var seq = function (n, ms, each, then) { var mine = X.wave, i = 0, next = function () { if (mine !== X.wave) return; if (i < n) { each(i); i += 1; X.draw(); X.sk.after(ms, next); } else if (then) { then(); X.draw(); } }; next(); };
        // -------- what happens when the big button is pressed
        var act = function (won) {
          go = true;
          if (r.kind === 'weigh' || r.kind === 'level') {
            var L = r.lv, R = r.rv + total(), big = Math.max(L, R), a = L === R ? 0 : (R > L ? 1 : -1) * (6 + 12 * Math.min(1, Math.abs(L - R) / big)), far = L !== R && Math.min(L, R) / big < 0.05; prev = ang; ang = a; mood = won ? 'happy' : 'wow'; sound(won ? 'ding' : 'chop'); if (!won) fx.shake(st, far ? 2 : 1);
            if (far) { flung = R > L ? 'L' : 'R'; var at = R > L ? 31 : 81; if (R > L) fx.fly(st, r.left[0][0], [31, 62], [14, 24], { size: 11, high: 40, ms: 1100, spin: 900 }); else fx.fly(st, '', [81, 64], [60, -8], { html: '<svg viewBox="0 0 20 20">' + iron(10, 15, 6, r.tray[d.b ? 1 : 0].u, '') + '</svg>', size: 11, high: 30, ms: 900, spin: 700 }); fx.boom(st, 'star', at, 66, { n: 18 }); }
          } else if (r.kind === 'fill') {
            var cap = r.want.v, v = total(); if (v <= cap) seq(6, 110, function (i) { lv = v * (i + 1) / 6; }, null); else { mood = 'wow'; seq(12, 90, function (i) { lv = cap; flood = Math.min(1, v / cap / 12) * (i + 1) / 12; if (i % 3 === 0) fx.boom(st, 'splash', 20 + i * 6, 74 - i * 2, { n: 18 }); }, null); fx.shake(st, 1.6); }
          } else if (r.kind === 'jugs') { lv = 0; done = 0; seq(r.n, X.solo && won ? 240 : 330, function (i) { done = i + 1; lv = (i + 1) * r.each; sound('pop'); fx.boom(st, 'splash', tx + 12 + i * 5, Y(lv), { n: 8, size: 0.6 }); if (X.teach >= 1 || X.help) fx.note(st, tx + tw / 2, Y(lv) - 3, lv, '#ffffff'); }, null); }
          else if (r.kind === 'tub') { lv = r.from; seq(Math.abs(r.by), 90, function () { lv += r.by < 0 ? -1 : 1; }, null); }
          else if (r.kind === 'share') { lv = 0; done = 0; seq(r.n, 520, function (i) { done = i + 1; sound('pop'); fx.boom(st, 'splash', cx(i), 60, { n: 14, size: 0.7 }); }, null); }
        };
        var tilt = function () { return r.lv === r.rv + total() ? 0 : (r.rv + total() > r.lv ? 1 : -1) * (6 + 12 * Math.min(1, Math.abs(r.lv - r.rv - total()) / Math.max(r.lv, r.rv + total()))); };
        var drawPans = function () {
          var s = '', a = ang, b, i, k, px = [31, 81], bx = 56, y0 = 50, hang = 23, rad = Math.PI / 180, dy = function (q) { return 25 * Math.sin(q * rad); }, move = prev !== ang, sty = move ? '<style>@keyframes ' + id + 'r' + tick + '{from{transform:rotate(' + prev + 'deg)}}@keyframes ' + id + 'a' + tick + '{from{transform:translateY(' + -dy(prev) + 'px)}}@keyframes ' + id + 'b' + tick + '{from{transform:translateY(' + dy(prev) + 'px)}}</style>' : '';
          var how = function (n) { return move ? 'animation:' + id + n + tick + ' .9s cubic-bezier(.3,1.9,.5,1)' : ''; }, g = P.grad(['#ffe08a', '#e0a02c', '#b87514']), n = d.a + d.b, small = r.cap > 9, held = r.kind === 'weigh' && !go;
          var peach = { s: 1.02, tip: go ? [21, 36] : held ? [30.5, 55.5] : live ? [22, 37] : [32, 50.5], mood: go ? mood : 'happy', toy: X.pick() }; peach.part = 'body'; s += sty + ele(9, 50.5, peach) + g.def + D.oval(bx, 93.400, 15, 2, 'rgba(70,30,10,.25)') + D.path('M' + (bx - 13) + ' 93q3 -5 11 -5.600L' + (bx - 1.500) + ' ' + y0 + 'h3l-.5 37.400q8 .600 11 5.600z', g.url) ;
          s += '<g style="transform-origin:' + bx + 'px ' + y0 + 'px;transform:rotate(' + a + 'deg);' + how('r') + '">' + D.path('M' + (bx - 26) + ' ' + (y0 + 0.8) + 'q26 -7 52 0l-.4 1.600q-25.600 -4.400 -51.200 0z', g.url, 'stroke="#9a5f10" stroke-width=".3"') + '</g>' + D.circ(bx, y0 - 1.500, 2.800, '#ff8a73', 'stroke="#ffffff" stroke-width=".9"');
          for (k = 0; k < 2; k++) {
            b = k ? dy(a) : -dy(a); s += '<g style="transform:translateY(' + b + 'px);' + how(k ? 'b' : 'a') + '">' + D.path('M' + px[k] + ' ' + (y0 + 1.500) + 'L' + (px[k] - 13.500) + ' ' + (y0 + hang) + 'M' + px[k] + ' ' + (y0 + 1.500) + 'L' + (px[k] + 13.500) + ' ' + (y0 + hang), 'none', 'stroke="#b87514" stroke-width=".55"');
            var on = '', floor = y0 + hang + 0.4;
            if (!k && !held && flung !== 'L') r.left.forEach(function (q, j) { var sz = r.left.length > 1 ? 11 : 14, ix = px[0] + (r.left.length > 1 ? (j ? 6 : -6) : 0); on += thing(q[0], ix, floor - sz * 0.46, sz); });
            if (k) { r.right.forEach(function (q) { on += D.pic(q[0], px[1] - (n ? 6.800 : 0), floor - 6, 12.5); }); if (flung !== 'R') { var room = r.right.length ? 13 : 25, x0 = px[1] + (r.right.length ? 6.500 : 0), j = 0, put = function (q, cnt) { var w = q.v >= 100000 ? 15 : q.v >= 1000 ? (small ? 4.500 : 6.400) : q.v >= 100 ? 4 : q.v >= 10 ? 2.600 : 1.900, per = Math.max(1, Math.floor(room / (w + 0.300))), z; for (z = 0; z < cnt; z++) { var row = Math.floor(z / per), inrow = Math.min(per, cnt - row * per), col = z % per; on += iron(x0 + (col - (inrow - 1) / 2) * (w + 0.250), floor - base - row * w * 1.060, w, q.u, w > 5 ? (q.v >= 100000 ? q.t : 'kg') : '', j === fresh && !fx.calm ? 'class="k-pop"' : ''); j += 1; } if (cnt) base += Math.ceil(cnt / per) * w * 1.060; }, base = 0; put(r.tray[1], d.b); put(r.tray[0], d.a); } }
            s += on + D.path('M' + (px[k] - 14.500) + ' ' + (y0 + hang) + 'h29q-2 5.600 -14.500 5.600t-14.500 -5.600z', g.url, 'stroke="#9a5f10" stroke-width=".3"');
            var tag = k ? r.right : r.left, words = tag.length ? tag.map(function (q) { return (q[2] || '') + (q[1] ? (q[2] ? ' ' : '') + q[1] + ' ' + r.u : ''); }).join(' + ') : 'your weights', tw2 = Math.max(18, words.length * 1.9 + 5); s += D.rect(px[k] - tw2 / 2, y0 + hang + 6.800, tw2, 6, '#fffaf0', 2, 'stroke="#e0a02c" stroke-width=".4"') + K.txt(px[k], y0 + hang + 11.200, words, 3.700, '#5a2f12');
            s += '</g>';
          }
          // Peaches holds the thing over the pan, or holds the beam still, until you let go
          var item = r.kind === 'weigh' ? r.left[0][0] : '';
          peach.part = 'trunk'; s += ele(9, 50.5, peach); if (held) s += thing(item, 31, 63.500, 13.500, 'class="k-bob"');
          return s;
        };
        var drawFill = function () {
          var s = '', n = d.a + d.b, i, big, bot = r.fill === 'bottle', g = P.grad(['#d9a066', '#a86a35']), k = Math.min(1, lv / r.want.v), sx = 33, wet = go && !X.memo.x;
          // the shelf is a wooden gutter with one spout, so everything on it pours into the thing below
          s += g.def + D.path('M4 58h56l-2.500 5h-51z', g.url) + D.rect(3, 57, 58, 1.800, '#e8bd86', 0.9) + D.rect(sx - 3, 62.500, 6, 4, '#8a5426', 0.8) + D.line(9, 63, 9, 93, '#a86a35', 1.800) + D.line(56, 63, 56, 93, '#a86a35', 1.800);
          for (i = 0; i < n; i++) { big = i < d.b ? r.tray[1].n >= 100 : r.tray[0].n >= 100; var q = i < d.b ? r.tray[1] : r.tray[0], x = big ? 13 + i * 19 : 7.500 + (i % 7) * 7.800; s += '<g ' + (go ? 'transform="rotate(' + (big ? 28 : 62) + ' ' + (x + 4) + ' 57)"' : '') + '>' + jug(x, big ? 56.600 : 57 - Math.floor(i / 7) * 9.500, big ? 0.98 : 0.92, big, big ? q.t : 'L', i === fresh && !fx.calm ? 'class="k-pop"' : '') + '</g>'; }
          if (go && n) s += D.path('M' + (sx - 1.600) + ' 66h3.200l.6 26h-4.400z', '#7fdcf5', 'opacity=".9"') + D.line(sx - 0.3, 67, sx - 0.3, 90, '#ffffff', 0.6, 'opacity=".8"');
          if (bot) { var bw = P.grad(['#c9f3ff', '#48bfe3']); s += bw.def + D.oval(sx, 93.200, 6, 1.100, 'rgba(70,30,10,.25)') + '<clipPath id="' + id + 'c"><path d="M' + (sx - 1.900) + ' 72h3.800v3.600q3 1.600 3 5v10.400q0 2 -2 2h-5.800q-2 0 -2 -2v-10.400q0 -3.400 3 -5z"/></clipPath><g clip-path="url(#' + id + 'c)">' + D.rect(sx - 6, 71, 12, 23, 'rgba(255,255,255,.6)') + D.rect(sx - 6, 93 - 17.500 * k, 12, 18, bw.url) + '</g><path d="M' + (sx - 1.900) + ' 72h3.800v3.600q3 1.600 3 5v10.400q0 2 -2 2h-5.800q-2 0 -2 -2v-10.400q0 -3.400 3 -5z" fill="none" stroke="#ffffff" stroke-width=".9"/>' + D.rect(sx - 2.500, 70.600, 5, 1.800, '#ff8a73', 0.5) + D.text(sx - 8, 85, 'water', 4, '#5a2f12', 'end') + D.text(sx - 8, 89.500, 'bottle', 4, '#5a2f12', 'end'); }
          else { s += D.oval(sx, 92, 29, 2.600, 'rgba(70,30,10,.22)') + D.path('M5 78h56l-3 12.500q-25 4 -50 0z', '#ff8a73') + D.path('M5.500 81.500h55M6.400 85.500h53', 'none', 'stroke="#ffffff" stroke-width="1.300" opacity=".8"') + D.oval(sx, 78, 28, 3.200, '#ffb9a8') + D.oval(sx, 78.300, 26, 2.500, k > 0.02 ? '#48bfe3' : '#d86a55') + (k > 0.02 && k < 0.5 ? D.oval(sx, 78.500, 26, 2.400, '#d86a55') + D.oval(sx, 79, 4 + k * 20, 0.9, '#48bfe3') : ''); s += (k >= 1 ? D.pic(X.pick(), 48, 75, 7, 'class="k-bob"') : ''); }
          s += bot ? '' : P.plank(sx, 87, 14, 5.600, 'pool', 3.800); s += ele(83, 55, { s: 1.05, flip: true, tip: flood ? [68, 30] : [68, 68], mood: go ? mood : 'happy', toy: flood ? '' : X.pick() });
          return s;
        };
        var ruler = function (x, all) { var s = D.rect(x - 1.2, ty - 2, 2.400, by - ty + 3, '#fffaf0', 1, 'stroke="#e0a02c" stroke-width=".4"'), v, big = r.max > 12 ? 10 : 2; if (r.kind !== 'mark' && r.max > 12) big = 5; for (v = 0; v <= r.max; v += r.step) { var m = v % big === 0; s += D.line(x - 1, Y(v), x + (m ? 3.200 : 1.800), Y(v), '#5a2f12', m ? 0.7 : 0.45); if (m) s += D.text(x + 4.200, Y(v) + 1.500, v, 4.600, '#5a2f12', 'start'); else if (all && r.kind === 'mark') s += D.text(x + 4.200, Y(v) + 1.200, v, 3.200, '#c2410c', 'start'); } return s; };
        var glass = function (i, v, w) { var x = cx(i) - w / 2, s = '<clipPath id="' + id + 't' + i + '"><path d="M' + x + ' ' + (ty - 2) + 'h' + w + 'v' + (by - ty - 1) + 'q0 4 -4 4h' + (8 - w) + 'q-4 0 -4 -4z"/></clipPath>'; s += D.oval(cx(i), by + 1.600, w * 0.52, 1.500, 'rgba(70,30,10,.22)') + D.path('M' + x + ' ' + (ty - 2) + 'v' + (by - ty - 1) + 'q0 4 4 4h' + (w - 8) + 'q4 0 4 -4v' + -(by - ty - 1), 'rgba(255,255,255,.34)') + '<g clip-path="url(#' + id + 't' + i + ')">' + (v > 0 ? wave(x, Y(v), w, v * u + 2) : '') + '</g>' + D.path('M' + x + ' ' + (ty - 2) + 'v' + (by - ty - 1) + 'q0 4 4 4h' + (w - 8) + 'q4 0 4 -4v' + -(by - ty - 1), 'none', 'stroke="#ffffff" stroke-width="1.400"'); return s + D.rect(x + w - 3.400, ty + 2, 1.300, (by - ty) * 0.6, '#ffffff', 0.6, 'opacity=".55"') + D.rect(x - 1.600, ty - 3.400, w + 3.200, 2.200, '#ff8a73', 1.100); };
        var drawTub = function () {
          var s = '', i, won = X.won(), shown = r.kind === 'mark' ? d.n : lv, q = shown;
          if (r.kind === 'jugs') { s += D.rect(34, 45, 62, 1.800, '#c98a4b', 0.8); for (i = 0; i < r.n; i++) { var x = 65 + (i - (r.n - 1) / 2) * Math.min(9.5, 58 / r.n); s += i < done && go ? '<g transform="rotate(-105 ' + x + ' 41)" opacity=".75">' + jug(x, 45, 0.86, false, '') + '</g>' : jug(x, 45, 0.92, false, r.each + ' L'); } }
          s += glass(0, q, tw) + ruler(tx + tw + 3.400, X.teach >= 2 || X.help);
          var tip = r.kind === 'mark' ? [tx + 8, 37] : r.kind === 'tub' && r.by < 0 && go ? [tx + 7, Math.min(88, Y(lv) + 2)] : r.kind === 'tub' && r.by > 0 ? [tx + 8, 37] : [25, 34];
          s += ele(13, r.kind === 'jugs' ? 62 : 56, { s: 0.95, tip: tip, mood: go && !won ? 'wow' : 'happy', toy: r.kind === 'mark' ? X.pick() : '' });
          if (r.kind === 'mark' ? d.n > 0 && !go : r.kind === 'tub' && r.by > 0 && go && lv < r.ans) s += D.path('M' + tip[0] + ' ' + (tip[1] + 1) + 'q3 0 3 5V' + Math.max(tip[1] + 6, Y(q)), 'none', 'stroke="#7fdcf5" stroke-width="2.200"');
          if (r.kind !== 'mark') { // the duck guess: a flag on a stick, and the toy that will float or not
            var g = Y(d.n), wetd = go && lv > d.n + 0.5, dry = go && lv < d.n - 0.5; s += D.line(tx + 1, g, tx + tw - 1, g, '#ff5d73', 0.7, 'stroke-dasharray="2 1.400"') + D.pic(X.pick(), tx + tw - 9.500, g - 3.200, 8, wetd ? 'opacity=".55"' : 'class="k-bob"') + (wetd ? D.pic('🫧', tx + tw - 10, g - 11, 6) : '') + D.rect(tx + 2, g - 6.600, 15, 6, '#ff5d73', 1.400) + K.txt(tx + 9.500, g - 2.100, d.n + ' L', 4.300, '#ffffff') + (go ? '' : D.text(tx + 18, g - 2.300, 'your guess', 2.900, '#c2255c', 'start')); if (dry) s += D.text(tx + tw - 22, g - 6, '?', 6, '#c2410c'); }
          return s;
        };
        var drawShare = function () {
          var s = '', i, left = r.total, who = ['🦛', '🐘', '🦏'], got = []; for (i = 0; i < r.n; i++) { got[i] = go && i < done ? Math.min(left, d.n) : 0; left -= got[i]; }
          var lvl = 28 + (1 - left / r.total) * 13; s += D.rect(29, 27, 42, 15.500, 'rgba(255,255,255,.4)', 2.400, 'stroke="#ffffff" stroke-width="1"') + (left ? D.rect(30, lvl, 40, 41.500 - lvl, '#48bfe3', 1) : '') + D.rect(46, 42, 8, 3, '#8a5426', 0.8) + D.text(50, 37.400, (go ? left : r.total) + ' L', 6, '#0b4f6c', 'middle', '#ffffff') + D.text(27, 36.500, 'tank', 4, '#5a2f12', 'end');
          for (i = 0; i < r.n; i++) { var dryT = go && done > i && got[i] < d.n; s += D.pic(who[i], cx(i), 52.5, 15, dryT ? 'class="k-shake"' : got[i] ? 'class="k-bob"' : '') + glass(i, got[i], cw); if (go && done > i) s += D.path('M50 44Q' + ((50 + cx(i)) / 2) + ' 44 ' + (cx(i) + (i - 1) * -8) + ' 62', 'none', 'stroke="#7fdcf5" stroke-width="1.600" opacity="' + (done === i + 1 ? 0.9 : 0.25) + '"'); if (go && done > i) s += D.text(cx(i), Y(Math.max(1.4, got[i] / 2)) + 2, got[i] + ' L', 5.400, got[i] < d.n ? '#c2410c' : '#0b4f6c'); }
          for (i = 0; i <= r.max; i++) s += D.line(cx(0) - cw / 2 + 0.6, Y(i), cx(0) - cw / 2 + (i % 2 ? 2 : 3.400), Y(i), '#5a2f12', 0.45);
          s += D.path('M2 ' + Y(d.n) + 'H98', 'none', 'stroke="#ffffff" stroke-width="2.200"') + D.path('M2 ' + Y(d.n) + 'H98', 'none', 'stroke="#ff5d73" stroke-width="1.300" stroke-dasharray="2.400 1.600"') + D.rect(83, Y(d.n) - 7.400, 15, 6.200, '#ff5d73', 1.400) + K.txt(90.500, Y(d.n) - 2.800, d.n + ' L', 4.300, '#ffffff') + (go ? '' : D.text(80.500, Y(d.n) - 2.900, 'each', 4, '#c2255c', 'end')); return s;
        };
        var sign = K.readout(X, 56, 32.5, 27, 9.5); if (r.kind !== 'weigh' && r.kind !== 'level') sign.sprite.hide();
        return {
          draw: function () {
            var s = '', gs = X.memo.guests, i; tick += 1;
            if (!X.started()) { var tub = P.grad(['#ffb3a3', '#ff8a73', '#e0644c']), foam = ''; for (i = 0; i < 17; i++) foam += D.circ(13 + i * 4.500, 83 - (i * 7 % 3), 3 + (i * 5 % 3) * 0.7, '#ffffff'); V.set(ele(48, 57, { s: 1.5, tip: X.step() === 1 ? [72, 40] : [66, 66], mood: 'happy', toy: X.step() === 1 ? X.pick() : '', foam: false }) + tub.def + D.oval(48, 108, 38, 2.600, 'rgba(70,30,10,.25)') + D.circ(20, 105, 3.400, '#e0a02c') + D.circ(76, 105, 3.400, '#e0a02c') + D.path('M8 83h80l-5 17q-3 6 -10 6h-50q-7 0 -10 -6z', tub.url) + D.path('M10 90h76', 'none', 'stroke="#ffffff" stroke-width="1.600" opacity=".7"') + foam + (X.step() === 0 ? '' : D.pic('💦', 76, 32, 11, 'class="k-bob"'))); W.set(''); sign.sprite.hide(); return; }
            for (i = 0; i < gs.length; i++) s += thing(gs[i], 11 + i * 13, 119, 6.500, 'class="k-bob" style="animation-delay:-' + i * 0.5 + 's"');
            if (r.kind === 'weigh' || r.kind === 'level') { if (live && !go) { var a = tilt(); if (a !== ang) { prev = ang; ang = a; } } else if (r.kind === 'level' && !go && ang) { prev = ang = 0; } else if (!go) { prev = ang = 0; } s += drawPans(); X.sk.after(1000, function () { prev = ang; }); sign.sprite.show(); sign.set(d.a + d.b ? sumText() : '?', '', 5.2); }
            else s += r.kind === 'fill' ? drawFill() : r.kind === 'share' ? drawShare() : drawTub();
            V.set(s); W.set(flood > 0.02 ? '<g opacity=".82">' + P.water(0, 99 - 62 * flood, 100, 62 * flood + 1, '#38aede') + '</g>' + D.pic(X.pick(), 24, 97 - 62 * flood, 12, 'class="k-bob"') + D.pic('🤿', 60, 98 - 62 * flood, 10, 'class="k-bob"') : '');
          },
          point: function () {
            if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || go) return null;
            if (r.tray) { var v = total(), w = r.want; return v === w.v ? null : v > w.v || (w.i === 0 ? d.b : d.a) ? [91, 114] : [[24, 62][w.i], 114]; }
            var k = r.ans - d.n; return k === 0 ? null : [k >= 5 ? 88 : k > 0 ? 65 : k <= -5 ? 15 : 39, 114];
          },
          miss: function () {
            var t = '', v = total(), over = r.tray ? v > r.want.v : false; act(false);
            if (r.kind === 'weigh') t = flung === 'L' ? 'Whee! Way too heavy. It flew off!' : flung === 'R' ? 'Bonk! Those tiny weights flew off!' : over ? 'Your side is too heavy.' : 'Your side is too light.';
            else if (r.kind === 'level') t = flung === 'L' ? 'Whee! They flew off! Way too heavy.' : flung === 'R' || v < 1000 && r.want.u === 'kg' ? 'Nothing moved. Grams are too tiny!' : over ? 'Now your side is too heavy!' : 'Still not the same. Add more.';
            else if (r.kind === 'fill') t = over ? 'Splash! That was a flood!' : 'Only a tiny puddle. It needs more!';
            else if (r.kind === 'mark') t = 'Not on ' + r.ans + ' yet. How much is one line?';
            else if (r.kind === 'jugs') t = d.n < r.ans ? 'Glug! The water went over your toy.' : 'The water stopped too low.';
            else if (r.kind === 'tub') t = d.n < r.ans ? 'The water stopped higher than that.' : 'The water stopped lower than that.';
            else t = d.n > r.ans ? 'Oh no, it ran out! That is not fair.' : 'There is still water left in the tank.';
            X.say(t); X.later(r.kind === 'jugs' ? 5200 : 4400, function () { rest(); ang = prev = 0; X.say(X.askFor()); });
          },
          win: function () {
            var g = r.item || (r.kind === 'level' ? r.left[0][0] : r.kind === 'fill' ? '🐳' : r.kind === 'share' ? '🦛' : '🦩'), t = r.kind === 'weigh' ? 'Level! You guessed it!' : r.kind === 'level' ? 'Level! Both sides are the same.' : r.kind === 'share' ? 'Everyone gets the same bath!' : r.kind === 'fill' ? 'Full to the top. Not a drop spilled!' : 'Splash! Just right!';
            act(true); if (X.memo.guests.length < 5) X.memo.guests.push(g); X.say(t); fx.boom(st, 'bubble', 50, 80, { n: 26 }); X.sk.after(500, function () { fx.punch(st, 50, 60, 1.06); fx.boom(st, 'splash', 28, 40, { n: 40, size: 1.2 }); fx.boom(st, 'confetti', 60, 70, { n: 36, colors: ['#ff8a73', '#ffd166', '#49c5b6', '#ffffff'] }); }); if (X.index === X.total - 1) fx.finale(X, ['#ff8a73', '#ffd166', '#49c5b6']);
          }
        };
      }
    });
  });
})();
