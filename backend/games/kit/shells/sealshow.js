/* Sidekick game shell: sealshow. Seal Show. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Two seals put on a show with a pile of balls. Parts and wholes are always real balls, and every finished act hangs up a poster.
     split: [5, 3], trap: 8                    5 = 3 + ?  One seal has 3 balls. Toss the other one the rest.             trap: balls tossed
     write: 8, tosses: 3, not: [4, 4], trap: [8, 3]   8 = ? + ?  Share the balls any way, then set the two number cards. not: a way already done
     add: [2, 3], trap: 4                      2 + 3.  Honk the horn once for every ball, also for those under the hats.  trap: honks
     back: [5, 2], trap: 4                     5 - 2.  The seal hops back down the numbered drums.                         trap: the drum it ends on
       with guess: true                        first put the treat where the seal will land, then watch it hop there        trap: the drum with the treat
     swap: [8, 3], trap: 13                    8 + 3 = 11. The seals change places. Plant the flag where 3 + 8 will end.  trap: the flag
     whole: [6, 7]                             drag three bars: the whole on top, the parts below. The four facts write themselves.
     facts: [6, 7]                             four facts with holes. Drag the three numbers in.  (the trap of both is the wrong whole)
   Round keys: one of the above; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), tent (pool, night, candy, gold, ice, circus), treats (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound;
  var tent = 'pool', INK = '#2f2347';
  // tent roof stripes, back wall top and bottom, floor top and bottom, trim, bulbs
  var LOOKS = {
    pool: [['#ff8a70', '#fff3e0'], ['#bff0f2', '#6fcfe0'], ['#f3c98b', '#cf9250'], '#ff8a70', '#fff3a8'],
    night: [['#4a3fa8', '#8f7be0'], ['#3a3488', '#241f5c'], ['#6a5bb8', '#453a86'], '#ffcf4a', '#ffe98a'],
    candy: [['#ff9cc2', '#fff0f6'], ['#ffe0ec', '#f7b6d3'], ['#c9a4e8', '#9a74c9'], '#ff6f9f', '#ffffff'],
    gold: [['#f4a93a', '#fff1cf'], ['#ffe9b5', '#ffc777'], ['#c9794a', '#93502c'], '#d9542f', '#fff8d0'],
    ice: [['#6fb4e8', '#f2fbff'], ['#e3f6ff', '#a9d8f2'], ['#eef8ff', '#b4d3ea'], '#4a90d2', '#fff6b8'],
    circus: [['#e0453f', '#fff1dc'], ['#ffe6c7', '#f4bd8a'], ['#b5653a', '#7d3f22'], '#e0453f', '#fff3a8']
  };
  K.look('sealshow', { world: 'none|none|0||chip|1', host: '🐧', fx: 'bell', face: function (m) { return '<svg width="100" height="100" viewBox="-14.500 -31 30 32">' + seal(0, 0, 1, { c: G, mood: m === 'yay' ? 'yay' : m === 'oh' ? 'wow' : 'happy' }) + (m === 'oh' ? ball(12.500, -4, 3.600, A) : ball(8.600, -27.300 - (m === 'yay' ? 0.4 : 0), 3.600, A)) + '</svg>'; }, art: function (p) {
    var L = LOOKS[tent] || LOOKS.pool, T = p.T, w = P.grad(L[1]), f = P.grad(L[2]), y = T > 130 ? T - 28 : T - 12, s = w.def + f.def + '<rect width="100" height="' + T + '" fill="' + w.url + '"/>', i, r = Math.min(p.top - 2, T * 0.3);
    s += P.glow(50, y - 26, 62, '#ffffff', tent === 'night' ? 0.28 : 0.6) + P.beam(6, r, 34, y, 34, '#fffbe0') + P.beam(94, r, 66, y, 34, '#fffbe0');
    if (tent === 'night') for (i = 0; i < 40; i++) s += D.circ(p.rnd() * 100, r + p.rnd() * (y - r - 8), 0.2 + p.rnd() * 0.4, '#ffffff', 'opacity="' + (0.3 + p.rnd() * 0.5) + '"');
    // the tent roof: stripes that meet over the middle, with a scalloped edge
    for (i = 0; i < 10; i++) s += '<path d="M50 -14L' + (i * 11 - 5) + ' ' + r + 'L' + (i * 11 + 6.100) + ' ' + r + 'z" fill="' + L[0][i % 2] + '"/><path d="M' + (i * 11 - 5) + ' ' + (r - 0.2) + 'a5.500 4.600 0 0 0 11.100 0z" fill="' + L[0][i % 2] + '"/>'; s += D.path('M0 ' + r + 'H100', 'none', 'stroke="' + P.dark(L[0][0], 0.12) + '" stroke-width=".7"');
    // side curtains
    [0, 1].forEach(function (k) { var g = P.grad([P.dark(L[3], 0.2), P.light(L[3], 0.18), L[3], P.dark(L[3], 0.16)], 'flat'); s += g.def + '<path d="M' + (k ? 101 : -1) + ' ' + r + 'V' + (y + 1) + 'h' + (k ? -6 : 6) + 'q' + (k ? 2 : -2) + ' -14 ' + (k ? -1 : 1) + ' -26t' + (k ? 3 : -3) + ' -' + Math.max(4, y - r - 27) + 'z" fill="' + g.url + '"/>'; });
    s += D.oval(50, y + 1, 62, 5.500, f.url) + D.rect(-2, y + 1, 104, T - y + 4, f.url) + D.path('M0 ' + (y + 4.500) + 'Q50 ' + (y - 3) + ' 100 ' + (y + 4.500), 'none', 'stroke="#ffffff" stroke-width=".7" opacity=".5"');
    for (i = 0; i < 12; i++) s += D.circ(4 + i * 8.400, y + 7 - Math.sin((4 + i * 8.400) / 100 * Math.PI) * 3.200, 1, L[4], 'class="k-glow" style="animation-delay:-' + i * 0.25 + 's"'); return s;
  } });

  /* ------------------------------------------------------------ seals, balls, drums */
  var A = '#ff6b5e', B = '#3f9ff0', G = '#8b9cc4', H2 = '#c79a86';
  // a beach ball of one color
  var ball = function (x, y, r, c, more) { var g = P.grad([P.light(c, 0.5), c, P.dark(c, 0.2)], 'ball'); return '<g ' + (more || '') + '>' + g.def + D.circ(x, y, r, g.url) + '<path d="M' + x + ' ' + (y - r) + 'q' + r * 0.9 + ' ' + r + ' 0 ' + r * 2 + 'q-' + r * 0.35 + ' -' + r + ' 0 -' + r * 2 + 'zM' + (x - r) + ' ' + y + 'q' + r * 0.5 + ' -' + r * 0.9 + ' ' + r * 0.9 + ' -' + r * 0.95 + 'q-' + r * 0.5 + ' ' + r * 0.7 + ' -' + r * 0.5 + ' ' + r * 1.600 + 'z" fill="#fff" opacity=".85"/>' + D.circ(x - r * 0.35, y - r * 0.4, r * 0.2, '#fff') + '</g>'; };
  // seal(x, y, s, o): sits on (x, y), 21 wide, 24 tall; the nose is at (8.600, -23.600) and holds the balls. o: c, mood, left, more, hat
  var seal = function (x, y, s, o) {
    o = o || {}; var c = o.c || G, a = P.grad([P.light(c, 0.35), c, P.dark(c, 0.2)]), m = o.mood || 'happy', d1 = P.dark(c, 0.18);
    var b = a.def + '<path d="M-7 -1.500q-5.600 -3.600 -7 -8.500 4 .6 5.400 3.200 .4 -3.200 3.200 -4.800 1.600 4.600 .4 9.600z" fill="' + d1 + '"/><path d="M-8.500 0C-12.500 -5.500 -6.500 -12 -3.500 -16.500 -1.500 -20.500 1.500 -22.400 4 -22.500 7.600 -22.300 8.400 -19 7.200 -16.500 5.800 -13 9.600 -8.600 8.400 -3.600 7.800 -.8 6 0 3 0z" fill="' + a.url + '"/><path d="M2.600 -14.500Q8.400 -8 6.600 -2.600 5 -.4 1.600 -.8 -2 -5.600 2.600 -14.500z" fill="' + P.light(c, 0.55) + '" opacity=".75"/>';
    b += D.oval(6.300, -20.900, 3.300, 2.300, a.url, 'transform="rotate(-42 6.300 -20.900)"') + D.circ(8.400, -22.700, 1.150, INK) + '<path d="M6.900 -19.600l4.600 .4M6.900 -19.200l4.200 1.700M5 -21.800l1 -4M5.600 -21.600l2 -3.400" stroke="#ffffff" stroke-width=".35" stroke-linecap="round" opacity=".9"/>' + (m === 'wow' ? D.oval(6.800, -18.400, 0.9, 1.100, '#7a2f45') : m === 'sad' ? '<path d="M5.600 -17.600q1 -1 2 -.6" stroke="' + INK + '" stroke-width=".5" fill="none" stroke-linecap="round"/>' : '<path d="M5.200 -18.800q1.200 1.500 2.600 .2" stroke="' + INK + '" stroke-width=".5" fill="none" stroke-linecap="round"/>');
    b += m === 'yay' ? '<path d="M1.900 -19.200q1 -1.500 2.100 -.1" stroke="' + INK + '" stroke-width=".7" fill="none" stroke-linecap="round"/>' : D.circ(3, -19.600, 1.350, '#fff') + D.circ(3.300, -19.800, 0.95, INK) + D.circ(3.600, -20.200, 0.32, '#fff'); b += D.oval(2.400, -17.300, 1.100, 0.7, '#ff7d9a', 'opacity=".6"');
    b += '<path d="M3 -9.500q5.500 1.500 ' + (m === 'yay' ? '9.500 -4.500 -.5 6.500 -8 8.500' : '8.500 6.500 -5 1.500 -8.500 -2.500') + 'z" fill="' + d1 + '"/>';
    return P.at(x, y, s, '<g ' + (o.more || '') + '><g transform="scale(' + (o.left ? -1 : 1) + ' 1)">' + b + '</g></g>');
  };
  var drum = function (x, y, w, h, c, t, size, more) { var g = P.grad([P.dark(c, 0.16), P.light(c, 0.25), c, P.dark(c, 0.2)], 'flat'), s = g.def + D.oval(x, y + 0.4, w * 0.54, 1.400, 'rgba(20,10,45,.2)') + '<path d="M' + (x - w / 2) + ' ' + (y - h) + 'L' + (x - w * 0.46) + ' ' + y + 'q' + w * 0.46 + ' 2 ' + w * 0.92 + ' 0L' + (x + w / 2) + ' ' + (y - h) + 'z" fill="' + g.url + '"/>', i, n = Math.max(3, Math.round(w / 4)); if (h > 6) for (i = 0; i < n; i++) s += '<path d="M' + (x - w * 0.46 + i * w * 0.92 / n) + ' ' + (y + 0.4) + 'l' + w * 0.46 / n + ' -3.400 ' + w * 0.46 / n + ' 3.400z" fill="#fff6e0" opacity=".5"/>'; return '<g ' + (more || '') + '>' + s + D.oval(x, y - h, w / 2 + 0.6, Math.min(2, w * 0.1), '#fff6e0') + D.oval(x, y - h - 0.2, w / 2 - 0.6, Math.min(1.500, w * 0.075), P.light(c, 0.5)) + (t == null ? '' : D.circ(x, y - h / 2 + 0.4, Math.min(h * 0.42, 5.800), '#fffaf0') + K.txt(x, y - h / 2 + 0.4 + (size || 7) * 0.36, t, size || 7, INK)) + '</g>'; };
  var card = function (x, y, w, h, t, size, c, more) { return '<g ' + (more || '') + '>' + D.rect(x - w / 2, y - h / 2 + 0.9, w, h, P.dark(c || '#e0a13a', 0.35), 2.200) + D.rect(x - w / 2, y - h / 2, w, h, '#fffdf4', 2.200, 'stroke="' + (c || '#e0a13a') + '" stroke-width="1"') + K.txt(x, y + size * 0.36, t, size, INK) + '</g>'; };
  // a horn with a rubber ball at the end
  var horn = function (x, y, s, on) { var g = P.grad(['#ffe58a', '#f7b32b', '#c97f12']); return P.at(x, y, s, g.def + D.circ(-12, 0, 6, '#e0453f') + D.circ(-13.600, -2, 1.500, '#ff9d93') + '<path d="M-7 -1.500L3 -2.200Q8 -3 12 -8 13.500 0 12 8 8 3 3 2.200L-7 1.500z" fill="' + g.url + '"/>' + D.oval(12.200, 0, 2, 8, '#8a5410') + D.oval(12.500, 0, 1.200, 6.400, '#5d3608') + (on ? '<g stroke="#fff" stroke-width="1.100" stroke-linecap="round" class="k-pop"><path d="M17 -5l4 -2.500M17.500 0h4.500M17 5l4 2.500"/></g>' : '')); };

  var tell = function (t) { var m = document.querySelector('.lk-mute'); if (m && m.innerHTML.indexOf('5 5M21') >= 0) return; K.speak(t); };
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; };
  // the holes in the four facts: [row, place]. Places 0, 1, 2 are the three numbers of a sentence
  var HOLES = [[0, 1], [1, 2], [2, 2], [3, 0], [3, 2]];
  var facts = function (a, b) { return [[a, '+', b, a + b], [b, '+', a, a + b], [a + b, '−', a, b], [a + b, '−', b, a]]; };

  S.shell.add('sealshow', function (spec) {
    tent = LOOKS[spec.tent] ? spec.tent : 'pool';
    return K.build('sealshow', spec, {
      picks: ['🐟', '🍦', '🍕', '🍉', '🧁', '🦐'], pickKey: 'treats', pickLabel: 'The seals get this', lines: ['Pick a treat for the seals!', 'Tap the ball 3 times. Boing!'], intro: 'Pick a treat for the seals. Then bounce the ball!',
      host: '🐧', hostLabel: 'The star of the show', emoji: '🦭', done: 'What a show!', last: 'Last act! You can do it.', askSize: 5, cheerAt: [50, 42],
      read: function (o, name) {
        var kinds = ['split', 'write', 'add', 'back', 'swap', 'whole', 'facts'].filter(function (q) { return o[q] != null; }), kind = kinds[0], v = o[kind], r = { kind: kind, trap: o.trap }, two = Array.isArray(v) && v.length === 2; if (kinds.length !== 1) fail('sealshow', name + ' needs one of `split`, `write`, `add`, `back`, `swap`, `whole`, `facts`');
        if (kind !== 'write' && !(two && int(v[0], 1, 20) && int(v[1], 1, 20))) fail('sealshow', name + ' needs two whole numbers');
        if (kind === 'split') { r.n = v[0]; r.a = v[1]; r.ans = r.n - r.a; if (r.n > 10 || r.ans < 1) fail('sealshow', name + ': [whole up to 10, a smaller part]'); }
        if (kind === 'write') { r.n = v; r.toss = o.tosses || 1; r.not = o.not || null; if (!int(v, 2, 10) || !int(r.toss, 1, v - 1) || !Array.isArray(o.trap) || o.trap.length !== 2 || o.trap[0] + o.trap[1] === v || !int(o.trap[0], 0, v) || !int(o.trap[1], 0, v) || (r.not && v - r.toss === r.not[0])) fail('sealshow', name + ' needs `write` (2 to 10), `tosses`, and a `trap` of two cards that do not add up to it'); return r; }
        if (kind === 'add') { r.a = v[0]; r.b = v[1]; r.ans = r.a + r.b; if (r.ans > 5) fail('sealshow', name + ' adds up to 5 at most'); }
        if (kind === 'back') { r.n = v[0]; r.b = v[1]; r.ans = r.n - r.b; r.guess = !!o.guess; if (r.n > 5 || r.ans < 0) fail('sealshow', name + ' takes away from 5 at most'); }
        if (kind === 'swap' || kind === 'whole' || kind === 'facts') { r.a = v[0]; r.b = v[1]; r.ans = r.a + r.b; if (r.ans > 20 || (kind !== 'swap' && r.a === r.b)) fail('sealshow', name + ': two different parts, 20 at most in all'); }
        if (kind === 'whole' || kind === 'facts') { return r; } if (!int(o.trap, 0, 20) || o.trap === r.ans) fail('sealshow', name + ' needs a `trap` that is not ' + r.ans); return r;
      },
      data: function (G) { var r = G.r; return { n: r.kind === 'back' ? (r.guess ? -1 : r.n) : 0, l: -1, rr: -1, swapped: 0, put: ['', '', ''], f: ['', '', '', '', ''] }; },
      say: function (G) { return { split: 'Toss balls to the other seal!', write: 'Swipe to share the balls. Then tap the cards to match!', add: 'Honk once for every ball!', back: G.r.guess ? 'Tap the drum where it lands!' : 'Hop back, one drum at a time!', swap: 'Swap the seals! Then drag the flag.', whole: 'Drag the bars. The longest goes on top!', facts: 'Drag numbers into the holes!' }[G.r.kind]; },
      ask: function (G) { var r = G.r; return r.kind === 'split' ? 'The show needs ' + r.n + ' balls. How many more?' : r.kind === 'write' ? (r.not ? 'Share ' + r.n + ' a new way. Not ' + r.not.join(' + ') + '!' : 'Make a poster! Share ' + r.n + ' balls your way.') : r.kind === 'add' ? 'Every ball wants a honk! ' + r.a + ' + ' + r.b + ' is how many?' : r.kind === 'back' ? (r.guess ? r.n + ' − ' + r.b + '. Where will the seal land? Put its snack there!' : 'Snack time down there! ' + r.n + ' − ' + r.b + ': hop back ' + r.b + '.') : r.kind === 'swap' ? (G.live && G.live.swapped ? 'Now ' + r.b + ' + ' + r.a + '. Where will it end?' : r.a + ' + ' + r.b + ' = ' + r.ans + '. Now swap the seals!') : r.kind === 'whole' ? 'Family photo! Who is the whole?' : 'The posters have holes! Fix all four facts.'; },
      action: function (G) { return { split: 'Ta-da!', write: 'Ta-da!', add: 'Hats off!', back: 'Drumroll!', swap: 'Open the curtain!', whole: 'Ta-da!', facts: 'Ta-da!' }[G.r.kind]; },
      win: function (G) { var r = G.r; return r.kind === 'split' ? r.n + ' = ' + r.a + ' + ' + r.ans + '. All ' + r.n + ' balls are in the show!' : r.kind === 'write' ? 'Yes! Both parts together make ' + r.n + '. There are more ways!' : r.kind === 'add' ? r.a + ' + ' + r.b + ' = ' + r.ans + '. Honk honk!' : r.kind === 'back' ? r.n + ' − ' + r.b + ' = ' + r.ans + '. Ba-dum tss!' : r.kind === 'swap' ? r.b + ' + ' + r.a + ' = ' + r.ans + ' too. Same balls, new order!' : r.a + ', ' + r.b + ' and ' + r.ans + ' are one family. ' + r.ans + ' is the whole.'; },
      why: function (G) { var r = G.r; return r.kind === 'split' ? r.n + ' is all the balls together, on both seals.' : r.kind === 'write' ? r.n + ' is all of them. Each card is just one seal.' : r.kind === 'add' ? 'Start at ' + Math.max(r.a, r.b) + '. Then honk ' + Math.min(r.a, r.b) + ' more.' : r.kind === 'back' ? 'The first hop goes from ' + r.n + ' to ' + (r.n - 1) + '. Do ' + r.b + ' hops!' : r.kind === 'swap' ? 'No ball came and no ball left. It is still ' + r.ans + '.' : 'The whole is the biggest number. It is both parts together.'; },
      how: function (G) {
        var r = G.r, l = r.n - r.toss;
        return r.kind === 'split' ? ['One seal has ' + r.a + '. Tap the basket to toss more!', { at: r.ans, say: 'All ' + r.n + ' balls are up.' }] : r.kind === 'write' ? ['Swipe balls over to the other seal.', { at: r.toss, say: 'Tap this card until it says ' + l + ', like the seal.' }, { at: r.toss + l, say: 'And this card says ' + r.toss + '.' }]
          : r.kind === 'add' ? ['Press the horn. One honk for every ball!', { at: r.ans, say: 'Every honk turns on a light.' }] : r.kind === 'back' ? r.guess ? ['Think of ' + r.b + (r.b > 1 ? ' hops' : ' hop') + ' back from ' + r.n + '. Put the snack there.'] : ['Start on ' + r.n + '. Take away ' + r.b + ' means hop back ' + r.b + '.'] : r.kind === 'swap' ? ['Press Swap. The seals change places.', { at: 1, say: 'Put the flag where the new row will end.' }]
          : r.kind === 'whole' ? ['Drag the longest bar to the top. It is the whole.', { at: 1, say: 'The two parts go under it.' }] : ['Drag the numbers into the holes. The bars help.', { at: 3, say: 'Take away starts with the whole.' }];
      },
      lesson: function (G) {
        var r = G.r, l = r.n - r.toss, up = function (a, n) { var o = [], i; for (i = 1; i <= n; i++) o.push(a + i); return o.join(', '); };
        if (r.kind === 'split') return ['The show has ' + r.n + ' balls. ' + r.a + ' of them are here.', 'Count on from ' + r.a + ': ' + up(r.a, r.ans) + '. That is ' + r.ans + ' more!'];
        if (r.kind === 'write') return ['Some balls stay, some go over. Any way is fine.', { at: r.toss, say: 'This seal has ' + l + ' now. So its card says ' + l + '.' }, { at: r.toss + l, say: 'The other one has ' + r.toss + '. ' + l + ' and ' + r.toss + ' make ' + r.n + '!' }];
        if (r.kind === 'add') return [r.a + ' here. One honk for each ball.', { at: r.a, say: 'Now ' + r.b + ' more: ' + up(r.a, r.b) + '. ' + r.a + ' and ' + r.b + ' make ' + r.ans + '!' }];
        if (r.kind === 'back' && r.guess) { var dn = [], q; for (q = 1; q <= r.b; q++) dn.push(r.n - q); return ['The seal starts on ' + r.n + '. Do not count that one.', { at: 1, say: r.b + (r.b > 1 ? ' hops: ' : ' hop: ') + dn.join(', ') + '. It lands on ' + r.ans + '!' }]; }
        if (r.kind === 'back') return ['The seal starts on ' + r.n + '. That is not a hop yet.', { at: 1, say: r.b === 1 ? 'One hop. It lands on ' + r.ans + '!' : 'That was one hop. Now it is on ' + (r.n - 1) + '.' }].concat(r.b > 1 ? [{ at: r.b, say: r.b + ' hops. ' + r.n + ' take away ' + r.b + ' is ' + r.ans + '!' }] : []);
        if (r.kind === 'swap') return [r.a + ' and ' + r.b + ' end at ' + r.ans + '. Now they change places.', { at: 1, say: 'No ball came, no ball left. It still ends at ' + r.ans + '!' }];
        return r.kind === 'whole' ? ['The longest bar is the whole: ' + r.ans + '.', { at: 1, say: r.a + ' and ' + r.b + ' are the parts. Together they are just as long!' }] : [r.a + ' and ' + r.b + ' are the parts. ' + r.ans + ' is the whole.', { at: 2, say: 'Take away starts with the whole: ' + r.ans + '.' }];
      },
      steps: function (G, slip) {
        var r = G.r, out = [], v = slip ? r.trap : r.ans;
        if (r.kind === 'split') return [{ tap: 'toss', times: v }]; if (r.kind === 'add') return [{ tap: 'honk', times: v }]; if (r.kind === 'back') return r.guess ? [{ tap: 'drum' + v }] : [{ tap: 'hop', times: r.n - v }]; if (r.kind === 'swap') return [{ tap: 'swap' }, { wait: 300 }, { tap: 'more', times: v }];
        if (r.kind === 'write') { out.push({ tap: 'giveR', times: r.toss }); [['cardL', slip ? r.trap[0] : r.n - r.toss], ['cardR', slip ? r.trap[1] : r.toss]].forEach(function (q) { out.push({ tap: q[0], times: q[1] || r.n + 1 }); }); return out; }
        if (r.kind === 'whole') { var at = slip ? [r.b, r.ans, r.a] : [r.ans, r.a, r.b]; ['top', 'left', 'right'].forEach(function (z, i) { out.push({ drag: 'bar' + at[i], to: z }); }); return out; }
        var F = facts(r.a, r.b); HOLES.forEach(function (h, i) { var row = [F[h[0]][0], F[h[0]][2], F[h[0]][3]], x = row[h[1]]; if (slip && i > 2) x = i === 3 ? r.a : r.ans; out.push({ drag: 'num' + x, to: 'hole' + i }); }); return out;
      },
      check: function (r, d) { if (r.kind === 'write') return d.l === r.n - d.n && d.rr === d.n && !(r.not && d.l === r.not[0]); if (r.kind === 'whole') return d.put[0] === r.ans && d.put[1] > 0 && d.put[2] > 0; if (r.kind === 'facts') { var F = facts(r.a, r.b); return HOLES.every(function (h, i) { return d.f[i] === [F[h[0]][0], F[h[0]][2], F[h[0]][3]][h[1]]; }); } return d.n === r.ans && (r.kind !== 'swap' || d.swapped % 2 === 1); },
      trap: function (r, d) { if (r.kind === 'write') return d.l === r.trap[0] && d.rr === r.trap[1]; if (r.kind === 'whole') return d.put[0] !== r.ans && d.put.every(Boolean); if (r.kind === 'facts') return d.f[3] !== r.ans && d.f[3] > 0; return d.n === r.trap; },
      ready: function (r, d) { return r.kind === 'write' ? d.l >= 0 && d.rr >= 0 : r.kind === 'whole' ? d.put.every(Boolean) : r.kind === 'facts' ? d.f.every(Boolean) : r.kind === 'swap' ? d.swapped % 2 === 1 && d.n > 0 : d.moved; },
      scene: function (X) { return PLAY(X); }
    });
  });

  function PLAY(X) {
    var r = X.r, st = X.stage, d = X.d, kind = r.kind, V = K.view(X, 0, 26, 100, 72, 3, true), F = K.view(X, 0, 26, 100, 72, 11, true), L = LOOKS[tent] || LOOKS.pool, FL = 97, show = '', bounce = 0, fresh = -1, help = function () { return X.teach >= 1 || X.help; }, M = {}; X.G.live = d;
    X.play({ html: '<div style="width:100%;height:100%"></div>', w: 50, h: 62, x: 50, y: 66, label: 'A ball on a nose', hand: [62, 54], onTap: function (k) { bounce = k; fx.boom(st, 'star', 60, 44, { n: 8 + k * 6 }); X.say(['Boing!', 'Boing boing!', 'Boiiing! Arf arf!'][k - 1]); } });
    // a wobbly tower of balls on a nose
    var PITCH = 4.500, tower = function (x, y, n, c, from, o) { var s = '', i; o = o || {}; for (i = 0; i < n; i++) { var wob = Math.sin(i * 1.300) * 0.5, fall = o.fall && i >= o.fall; s += ball(x + wob - (fall ? (i - o.fall + 1) * 4.200 : 0), y - 2.500 - i * PITCH + (fall ? (i - o.fall + 1) * 5.500 : 0), 2.500, typeof c === 'function' ? c(i) : c, i === from ? 'class="k-pop" style="animation-delay:.28s"' : ''); } return s; };
    var fans = function () { var m = X.won() ? 'yay' : show === 'check' ? 'wow' : 'happy'; return seal(8, 121.500, 0.66, { c: G, mood: m }) + seal(92, 121.500, 0.66, { c: H2, left: true, mood: m }); };
    var act = function (id, x, y, w, h, label, fn, z) { return K.hot(X, id, x, y, w, h, label, fn, z); }, moved = function () { d.moved = true; show = ''; };
    // what an act puts on its poster
    var text = function () { return { split: r.n + ' = ' + r.a + ' + ' + r.ans, write: r.n + ' = ' + d.l + ' + ' + d.rr, add: r.a + ' + ' + r.b + ' = ' + r.ans, back: r.n + ' − ' + r.b + ' = ' + r.ans, swap: r.b + ' + ' + r.a + ' = ' + r.ans, whole: r.a + ' + ' + r.b + ' = ' + r.ans, facts: r.ans + ' − ' + r.a + ' = ' + r.b }[kind]; };
    var posters = function () { var s = D.path('M2 25.500Q50 29.500 98 25.500', 'none', 'stroke="#8a6a4a" stroke-width=".5"'), i, m = X.index + (X.won() ? 1 : 0), P0 = X.memo.posters || {}; for (i = 0; i < m; i++) { var x = 11 + i * 19.500, y = 27.200 + Math.sin(x / 100 * Math.PI) * 1.600, c = ['#ff8a70', '#4fb3e8', '#7ccf6b', '#b48aea', '#ffb84d'][i % 5]; s += '<g transform="rotate(' + [-3, 2, -2, 3, -2][i] + ' ' + x + ' ' + y + ')">' + D.rect(x - 8.800, y - 1, 17.600, 8.200, '#fffdf4', 1, 'stroke="' + c + '" stroke-width=".9"') + (P0[i] ? K.txt(x, y + 4.600, P0[i], P0[i].length > 9 ? 3 : 3.600, INK) : D.pic('⭐', x, y + 3, 5.400)) + D.circ(x, y - 1, 0.7, '#e0453f') + '</g>'; } return s; };

    /* 5 = 3 + ? : one seal has its part, toss the other the rest. The bulbs over the stage are the whole */
    if (kind === 'split') M = (function () {
      var lx = 29, rx = 71, dy = FL - 9, nose = dy - 23.600, nl = lx - 8.600, nr = rx + 8.600;
      X.key('back', '↩', 14, 18, false, 'Take one ball back', function () { if (d.n < 1) { sound('no'); return; } d.n -= 1; moved(); d.moved = d.n > 0; sound('tick'); }, 6, 110); act('toss', 50, 105, 34, 26, 'The ball basket. Toss a ball', function () { if (d.n >= 10) { sound('no'); return; } fresh = d.n; d.n += 1; moved(); sound('pop'); tell(String(d.n)); fx.fly(st, '', [50, 98], [nr, nose - 2.500 - (d.n - 1) * PITCH], { html: '<svg viewBox="-3 -3 6 6">' + ball(0, 0, 2.900, B) + '</svg>', size: 6, ms: 360, high: 16 }); });
      K.touch(st, { x: 32, y: 36, w: 64, h: 56, z: 9, on: function () { return X.started() && !X.won(); }, right: 'toss', up: 'toss', left: 'back', down: 'back', tap: function (px, py) { return Math.abs(px - rx) < 14 && py > nose - 5 - d.n * PITCH ? 'toss' : null; } });
      return { draw: function () {
        var s = '', i, over = show === 'check' && d.n > r.ans, bw = Math.min(7, 47 / Math.max(r.n, Math.min(r.a + d.n, 12))), bulbs = help() || X.won(), all = r.a + d.n;
        s += card(50, 49, 46, 12, r.n + ' = ' + r.a + ' + ' + (d.n || '?'), 8, L[3]); if (bulbs) for (i = 0; i < Math.max(r.n, Math.min(all, 12)); i++) { var bx = 50 + (i - (Math.max(r.n, Math.min(all, 12)) - 1) / 2) * bw, on = i < all, extra = i >= r.n; s += (on ? P.glow(bx, 60.500, 4.600, extra ? '#ff5a4a' : '#fff3a0', 0.9) : '') + D.circ(bx, 60.500, Math.min(2.600, bw * 0.43), on ? (i < r.a ? A : extra ? '#5b5470' : B) : 'rgba(255,255,255,.75)', 'stroke="' + INK + '" stroke-width=".5"' + (extra ? ' class="k-shake"' : '')); }
        s += drum(lx, FL, 24, 9, A, r.a, 7) + drum(rx, FL, 24, 9, B, d.n || '?', 7) + seal(lx, dy, 1, { c: G, left: true, mood: X.won() ? 'yay' : 'happy', more: X.won() ? 'class="k-bob"' : '' }) + tower(nl, nose, r.a, A) + seal(rx, dy, 1, { c: H2, mood: over ? 'wow' : show === 'check' ? 'sad' : X.won() ? 'yay' : 'happy', more: X.won() ? 'class="k-bob"' : '' }) + tower(nr, nose, d.n, B, fresh, { fall: over ? r.ans : 0 });
        s += D.oval(50, 117, 15, 1.800, 'rgba(20,10,45,.2)') + ball(43, 104.500, 3.400, B) + ball(50, 102.800, 3.400, B) + ball(57, 104.500, 3.400, B) + '<path d="M35.500 105h29l-3.500 12h-22z" fill="#e0a55c"/><path d="M36.300 108h27.400M37.200 111h25.600M38 114h24M42 105l2 12M50 105v12M58 105l-2 12" stroke="#a86c32" stroke-width=".7"/>' + D.rect(34, 103.600, 32, 2.600, '#c98a45', 1.300); return s; },
        point: function () { return d.n < r.ans ? [52, 109] : d.n > r.ans ? [17, 114] : null; },
        miss: function () { X.say(d.n > r.ans ? 'Whoops! That is ' + (r.a + d.n) + ' balls. We have ' + r.n + '.' : 'Only ' + (r.a + d.n) + ' balls so far. We need ' + r.n + '.'); } };
    })();

    /* 8 = ? + ? : share the balls, then say it with two number cards */
    if (kind === 'write') M = (function () {
      var lx = 26, rx = 74, dy = 92.500, zs = 0.9, nose = dy - 23.600 * zs, cy = 109, nl = lx + 8.600 * zs, nr = rx - 8.600 * zs, give = function (by) { return function () { if (d.n + by < 0 || d.n + by > r.n) { sound('no'); return; } var up = by > 0; fresh = -1; d.n += by; moved(); sound('pop'); fx.fly(st, '', [up ? nl : nr, nose - 3 - (up ? r.n - d.n : d.n) * PITCH], [up ? nr : nl, nose - 3 - (up ? d.n - 1 : r.n - d.n - 1) * PITCH], { html: '<svg viewBox="-3 -3 6 6">' + ball(0, 0, 2.900, up ? B : A) + '</svg>', size: 6, ms: 340, high: 12 }); }; };
      act('giveR', lx, 74, 30, 34, 'This seal tosses a ball over', give(1)); act('giveL', rx, 74, 30, 34, 'This seal tosses a ball back', give(-1));
      var turn = function (key) { return function () { d[key] = d[key] < 0 ? 1 : d[key] >= r.n ? 0 : d[key] + 1; moved(); sound('tick'); tell(String(d[key])); }; }; act('cardL', 49, cy, 20, 19, 'The number card of the first seal', turn('l')); act('cardR', 82, cy, 20, 19, 'The number card of the second seal', turn('rr'));
      K.touch(st, { x: 8, y: 37, w: 84, h: 56, z: 11, on: function () { return X.started() && !X.won(); }, right: 'giveR', left: 'giveL', tap: function (x, y) { return Math.abs(x - lx - 2) < 15 && y > nose - 5 - (r.n - d.n) * PITCH ? 'giveR' : Math.abs(x - rx + 2) < 15 && y > nose - 5 - d.n * PITCH ? 'giveL' : null; } });
      return { draw: function () {
        var s = '', bad = show === 'check', l = r.n - d.n, yay = X.won(); s += drum(lx, FL, 25, 4.500, A) + drum(rx, FL, 25, 4.500, B) + seal(lx, dy, zs, { c: G, mood: yay ? 'yay' : bad ? 'wow' : 'happy' }) + seal(rx, dy, zs, { c: H2, left: true, mood: yay ? 'yay' : bad ? 'wow' : 'happy' }) + tower(nl, nose, l, A) + tower(nr, nose, d.n, B);
        if (help() || yay || bad) s += (l ? K.txt(nl - 7, nose - 1 - l * PITCH / 2, l, 7.500, tent === 'night' ? '#fff' : INK) : '') + (d.n ? K.txt(nr + 7, nose - 1 - d.n * PITCH / 2, d.n, 7.500, tent === 'night' ? '#fff' : INK) : '');
        if (!d.n && X.teach >= 1) s += D.arrow(41, 63, 59, 63, '#ffffff', 2.600) + D.arrow(41, 63, 58.400, 63, P.dark(L[3], 0.2), 1.500, 'class="k-glow"');
        s += card(18, cy, 18, 17, r.n, 12, L[3]) + K.txt(32.500, cy + 4, '=', 11, tent === 'ice' || tent === 'candy' ? INK : '#ffffff') + card(49, cy, 18, 17, d.l < 0 ? '?' : d.l, 12, A, bad && d.l !== l ? 'class="k-shake"' : '') + K.txt(65.500, cy + 4, '+', 11, tent === 'ice' || tent === 'candy' ? INK : '#ffffff') + card(82, cy, 18, 17, d.rr < 0 ? '?' : d.rr, 12, B, bad && d.rr !== d.n ? 'class="k-shake"' : ''); return s; },
        point: function () { var l = r.n - d.n; return !d.n || (r.not && l === r.not[0]) ? [lx + 6, 78] : d.l !== l ? [52, cy + 4] : d.rr !== d.n ? [85, cy + 4] : null; },
        miss: function () { var l = r.n - d.n; X.say(d.l === l && d.rr === d.n ? 'We did ' + r.not.join(' + ') + ' already. Find a new way!' : d.l !== l ? 'This seal has ' + l + '. Its card says ' + d.l + '.' : 'This seal has ' + d.n + '. Its card says ' + d.rr + '.'); } };
    })();

    /* 2 + 3 : hats come down over the balls. Honk the horn once for every ball */
    if (kind === 'add') M = (function () {
      var hx = [27, 73], shut = X.teach >= 2, hatY = FL - 9, C = [A, B];
      X.key('back', '↩', 12, 16, false, 'One honk less', function () { if (d.n < 1) { sound('no'); return; } d.n -= 1; moved(); d.moved = d.n > 0; sound('tick'); }, 6, 110);
      act('honk', 50, 109, 56, 21, 'The horn. Honk', function () { if (d.n >= 7) { sound('no'); return; } d.n += 1; fresh = d.n - 1; moved(); sound('toot'); tell(String(d.n)); fx.boom(st, 'ring', 66, 109, { size: 0.5 }); fx.boom(st, 'spark', 66, 109, { n: 8 }); });
      // the hats come down after a good look; the first act leaves them up
      var close = function () { if (X.teach >= 2 || shut) return; X.sk.after(X.teach ? 2600 : 1700, function () { if (X.won()) return; shut = true; sound('chop'); [0, 1].forEach(function (k) { fx.boom(st, 'dust', hx[k], hatY, { n: 8 }); }); X.draw(); }); };
      var spots = { 1: [[0, 0]], 2: [[-4, 0], [4, 0]], 3: [[-4, 0], [4, 0], [0, -7]], 4: [[-4, 0], [4, 0], [-4, -7.600], [4, -7.600]], 5: [[-7.500, 0], [0, 0], [7.500, 0], [-4, -7], [4, -7]] };
      var bighat = function (x, y, n, c, up) { var g = P.grad([P.dark('#4a3f7a', 0.2), '#6b5cae', '#4a3f7a', P.dark('#4a3f7a', 0.25)], 'flat'); return '<g transform="translate(' + x + ' ' + (y - (up ? 27 : 0)) + ')' + (up ? ' rotate(-14)' : '') + '">' + g.def + D.rect(-11.500, -19.500, 23, 19.500, g.url, 2) + D.oval(0, -19.500, 11.500, 2, '#7d6fc4') + D.rect(-11.500, -4.600, 23, 3.400, c) + D.oval(0, 0, 16, 2.600, '#4a3f7a') + D.oval(0, -0.5, 15, 2, '#6b5cae') + D.circ(0, -11.600, 5.600, '#fffaf0') + K.txt(0, -8.700, n, 8, INK) + '</g>'; };
      return { begin: close, draw: function () {
        var s = card(50, 49, 50, 12, r.a + ' + ' + r.b + ' = ' + (d.n || '?'), 8, L[3]), i, open = X.won() || show === 'check' || X.teach >= 2 || !shut;
        // five lights in a row: a handful
        for (i = 0; i < Math.max(5, d.n); i++) { var bx = 50 + (i - (Math.max(5, d.n) - 1) / 2) * 8.600, on = i < d.n, c = X.teach >= 2 || X.help || X.won() ? (i < r.a ? A : i < r.ans ? B : '#8d86a8') : '#ffc93c'; s += (on ? P.glow(bx, 61, 6.500, '#fff3a0', 0.9) : '') + D.circ(bx, 61, 3.300, on ? c : 'rgba(255,255,255,.7)', 'stroke="' + INK + '" stroke-width=".5"' + (i === fresh && on ? ' class="k-pop"' : '')); }
        [r.a, r.b].forEach(function (n, k) { s += drum(hx[k], FL, 36, 9, C[k], open ? n : null, 7); if (open) spots[n].forEach(function (q, j) { s += ball(hx[k] + q[0], hatY - 4 + q[1], 3.700, C[k], !X.won() && show !== 'check' && fresh >= 0 && d.n && fresh === (k ? r.a : 0) + j ? 'class="k-pop"' : X.won() ? 'class="k-bob" style="animation-duration:.6s;animation-delay:-' + j * 0.2 + 's"' : ''); }); if (!open) s += bighat(hx[k], hatY - 0.5, n, C[k], false); });
        s += D.rect(22, 99.500, 56, 20, 'rgba(255,255,255,.28)', 6) + horn(48, 109.500, 1.100, d.n > 0) + seal(88, 121, 0.68, { c: G, left: true, mood: d.n ? 'yay' : 'happy' }); return s; },
        point: function () { return d.n < r.ans ? [54, 112] : d.n > r.ans ? [15, 114] : null; },
        miss: function () { X.say(d.n < r.ans ? 'Hats off! ' + (r.ans - d.n) + ' ball' + (r.ans - d.n > 1 ? 's' : '') + ' got no honk.' : 'Honk! That was more honks than balls.'); [0, 1].forEach(function (k) { fx.boom(st, 'star', hx[k], hatY - 10, { n: 8 }); }); } };
    })();

    /* 5 - 2 : a staircase of drums, and a seal that hops back down */
    if (kind === 'back') M = (function () {
      var w = 14.800, x = function (i) { return 46 + (i - 2.500) * w; }, h = function (i) { return 9.500 + i * 4.200; }, C = ['#7f8bd6', '#4fb3e8', '#49c1a2', '#ffc04a', '#ff8f5a', '#f0648f'], who, hopped = 0, runs = 0, snack, up = function (i) { return FL - h(i) - 10.300; };
      who = X.g(st.sprite({ html: '<svg viewBox="-15 -26 27 28" style="width:100%;height:100%;overflow:visible">' + seal(0, 0, 1, { c: G, left: true }) + '</svg>', w: 23, h: 23.900, x: x(r.n), y: FL - h(r.n) - 10.300, z: 12, label: 'The seal' })); who.el.style.pointerEvents = 'none';
      var go = function (by) { return function () { var v = d.n + by; if (v < 0 || v > r.n) { sound('no'); who.shake(); return; } d.n = v; moved(); d.moved = d.n !== r.n; who.moveTo(x(v), FL - h(v) - 10.300); who.pop(); sound(by < 0 ? 'pop' : 'tick'); tell(by < 0 && help() ? String(r.n - v) : ''); fx.boom(st, 'dust', x(v), FL - h(v), { n: 8 }); }; };
      // guess first: the snack goes on the drum where the seal will land, and then the seal hops there for real
      var run = function (n, then) { var me = ++runs, k; hopped = 0; for (k = 1; k <= n; k++) (function (q) { X.sk.after(430 * q, function () { if (me !== runs) return; hopped = q; who.moveTo(x(r.n - q), up(r.n - q)); who.pop(); sound('pop'); fx.boom(st, 'dust', x(r.n - q), FL - h(r.n - q), { n: 8 }); X.draw(); }); })(k); if (then) X.sk.after(430 * n + 420, function () { if (me === runs) then(); }); };
      var sit = function () { runs += 1; if (hopped) { hopped = 0; who.moveTo(x(r.n), up(r.n)); } }, place = function (i) { sit(); d.n = i; moved(); snack.moveTo(x(i), FL - h(i) - 5.500); snack.pop(); sound('tick'); };
      if (r.guess) {
        snack = X.g(st.sprite({ emoji: X.pick(), size: 10, x: 28, y: 109.500, z: 14, label: 'The snack' })); snack.el.style.pointerEvents = 'none'; if (d.n >= 0) snack.moveTo(x(d.n), FL - h(d.n) - 5.500, { jump: true });
        var onDrum = function (px, py) { var i = Math.round((px - 46) / w + 2.500); return i >= 0 && i <= 5 && py > FL - h(i) - 13 && py < FL + 3 ? i : null; }; for (var q0 = 0; q0 <= 5; q0++) (function (i) { act('drum' + i, x(i), FL - (h(i) + 11) / 2, w - 1.400, h(i) + 11, 'Drum ' + i + '. Put the snack here', function () { place(i); }); })(q0);
        K.touch(st, { x: 1, y: 40, w: 98, h: 80, z: 13, on: function () { return X.started() && !X.won(); }, start: function (p) { if (onDrum(p[0], p[1]) === null && !(Math.abs(p[0] - 28) < 9 && p[1] > 102)) K.nope(st, p[0], p[1]); }, value: function () { return d.n; }, want: onDrum, set: function (i) { X.wave += 1; place(i); X.say(X.askFor()); X.draw(); st.changed(); } });
        return { draw: function () {
          var s = card(27, 50.500, 42, 12, r.n + ' − ' + r.b + ' = ' + (d.n < 0 ? '?' : d.n), 7.600, L[3]), i; if (show !== 'check' && !X.won()) sit();
          for (i = 0; i <= 5; i++) s += '<g ' + (i > r.n ? 'opacity=".35"' : '') + '>' + drum(x(i), FL, w - 1.400, h(i), C[i], null) + D.circ(x(i), FL - 5, 3.800, '#fffaf0') + K.txt(x(i), FL - 2.900, i, 6, INK) + '</g>';
          for (i = 1; i <= hopped; i++) { var a = [x(r.n - i + 1) - 1, FL - h(r.n - i + 1) - 3], b = [x(r.n - i) + 1, FL - h(r.n - i) - 3]; s += D.path('M' + a[0] + ' ' + a[1] + 'Q' + (a[0] + b[0]) / 2 + ' ' + (a[1] - 13) + ' ' + b[0] + ' ' + b[1], 'none', 'stroke="#ffffff" stroke-width="1.500" stroke-dasharray="2.200 1.600"') + D.circ((a[0] + b[0]) / 2, a[1] - 7.500, 3, i > r.b ? '#8d86a8' : '#ffe27a') + K.txt((a[0] + b[0]) / 2, a[1] - 5.700, i, 5, INK); }
          return s + D.rect(17, 102.600, 66, 15.200, P.dark(L[3], 0.25), 5) + D.rect(17, 101.600, 66, 15.200, '#fffdf4', 5, 'stroke="' + L[3] + '" stroke-width="1"') + (d.n < 0 ? '' : D.circ(28, 109.300, 4.600, 'none', 'stroke="#b9b2cc" stroke-width=".8" stroke-dasharray="1.800 1.400"')) + K.txt(50, 111.300, 'lands on', 6, INK) + K.txt(73, 112.200, d.n < 0 ? '?' : d.n, 8.600, d.n < 0 ? '#8a7fa6' : INK); },
          point: function () { return d.n < 0 ? [31, 113] : null; },
          miss: function () { var m = r.n - d.n; X.say(m < 0 ? 'Too high! Take away means hop down.' : !m ? 'The seal sits there now. It has to hop!' : m < r.b ? 'Only ' + m + (m === 1 ? ' hop' : ' hops') + ' to the snack. It has to do ' + r.b + '!' : m + ' hops to the snack? It does just ' + r.b + '!'); run(Math.max(0, m)); if (m <= 0) who.shake(); },
          win: function () { run(r.b, function () { snack.moveTo(x(r.ans) - 8, up(r.ans) - 14); X.sk.after(300, function () { snack.hide(); fx.boom(st, 'star', x(r.ans), up(r.ans) - 6, { n: 26 }); fx.note(st, x(r.ans) + 13, up(r.ans) + 1, 'Yum!'); who.spin(); fx.shake(st, 1); sound('chop'); }); }); } };
      }
      X.key('fwd', '↩', 16, 22, false, 'Hop forward again', go(1), 6, 109); X.key('hop', '◀ Hop back', 62, 60, true, 'Hop back one drum', go(-1), 5.400, 109);
      K.touch(st, { x: 3, y: 36, w: 94, h: 60, z: 13, on: function () { return X.started() && !X.won(); }, left: 'hop', down: 'hop', right: 'fwd', up: 'fwd', tap: function (px, py) { var i = Math.round((px - 46) / w + 2.500); return i < 0 || i > r.n || py < FL - h(i) - (i === d.n ? 24 : 6) ? null : i > d.n ? 'fwd' : 'hop'; } });
      return { who: who, draw: function () {
        var s = card(27, 50.500, 42, 12, r.n + ' − ' + r.b + ' = ' + (X.won() ? r.ans : '?'), 7.600, L[3]), i; for (i = 0; i <= 5; i++) s += '<g ' + (i > r.n ? 'opacity=".35"' : '') + '>' + drum(x(i), FL, w - 1.400, h(i), C[i], null) + D.circ(x(i), FL - 5, 3.800, '#fffaf0') + K.txt(x(i), FL - 2.900, i, 6, INK) + '</g>';
        // every hop leaves an arc, and the arcs can be counted
        for (i = r.n; i > d.n; i--) { var a = [x(i) - 1, FL - h(i) - 3], b = [x(i - 1) + 1, FL - h(i - 1) - 3], k = r.n - i + 1; s += D.path('M' + a[0] + ' ' + a[1] + 'Q' + (a[0] + b[0]) / 2 + ' ' + (a[1] - 13) + ' ' + b[0] + ' ' + b[1], 'none', 'stroke="#ffffff" stroke-width="1.500" stroke-dasharray="2.200 1.600"' ) + (help() || X.won() || show === 'check' ? D.circ((a[0] + b[0]) / 2, a[1] - 7.500, 3, k > r.b ? '#8d86a8' : '#ffe27a') + K.txt((a[0] + b[0]) / 2, a[1] - 5.700, k, 5, INK) : ''); } return s; },
        point: function () { return d.n > r.ans ? [66, 113] : d.n < r.ans ? [19, 113] : null; },
        miss: function () { var m = r.n - d.n; X.say(m < r.b ? 'That was ' + m + (m === 1 ? ' hop' : ' hops') + '. We need ' + r.b + ' hops!' : 'Too many hops! We need just ' + r.b + '.'); },
        win: function () { X.sk.after(500, function () { who.moveTo(x(d.n), FL - h(d.n) - 34); who.spin(); X.sk.after(520, function () { who.moveTo(x(d.n), FL - h(d.n) - 10.300); fx.boom(st, 'star', x(d.n), FL - h(d.n), { n: 26 }); fx.shake(st, 1.200); sound('chop'); }); }); } };
    })();

    /* 8 + 3, then 3 + 8 : where will the row of balls end now? */
    if (kind === 'swap') M = (function () {
      var cap = Math.min(20, r.ans + 5), u = 88 / cap, x0 = 6, br = Math.min(3.300, u * 0.47), px = function (n) { return x0 + (n - 0.5) * u; }, y1 = 44.500, y2 = 91, sx = [27, 73], one, two, busy = false, big = function (c, n, col, left) { return '<svg viewBox="-13 -26 27 34" style="width:100%;height:100%;overflow:visible">' + drum(0, 7.500, 22, 8, col, n, 7) + seal(0, 0, 0.88, { c: c, left: left }) + ball(left ? -7.600 : 7.600, -23.400, 2.800, col) + '</svg>'; };
      one = X.g(st.sprite({ html: big(G, r.a, A, false), w: 21.500, h: 27, x: sx[0], y: 67, z: 7, label: 'The seal with ' + r.a })); two = X.g(st.sprite({ html: big(H2, r.b, B, true), w: 21.500, h: 27, x: sx[1], y: 67, z: 7, label: 'The seal with ' + r.b })); one.el.style.pointerEvents = two.el.style.pointerEvents = 'none';
      var seat = function () { var k = d.swapped % 2; one.moveTo(sx[k], 67); two.moveTo(sx[1 - k], 67); }, step = function (by) { return function () { if (!d.swapped) { sound('no'); X.say('Swap the seals first!'); return; } if (d.n + by < 0 || d.n + by > cap) { sound('no'); return; } d.n += by; moved(); sound('tick'); }; };
      X.key('swap', '⇄ Swap', 23, 40, true, 'The seals change places', function () { if (busy) return; busy = true; d.swapped += 1; moved(); sound('toot'); one.spin(); seat(); fx.boom(st, 'smoke', 50, 62, { n: 12 }); X.sk.after(250, function () { busy = false; }); }, 5.400, 110); X.key('less', '−', 62, 18, false, 'Flag back one', step(-1), 7, 110); X.key('more', '+', 85, 22, false, 'Flag on one', step(1), 7, 110);
      K.touch(st, { x: 2, y: 82, w: 96, h: 18, z: 11, dir: 'h', on: function () { return X.started() && !X.won() && d.swapped > 0; }, value: function () { return d.n; }, want: function (q) { return Math.max(0, Math.min(cap, Math.round((q - x0) / u))); }, set: function (v) { d.n = v; moved(); sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
      K.touch(st, { x: 10, y: 53, w: 80, h: 28, z: 11, on: function () { return X.started() && !X.won(); }, left: 'swap', right: 'swap', tap: function (x) { return Math.abs(x - 27) < 12 || Math.abs(x - 73) < 12 ? 'swap' : null; } });
      var rail = function (y, a, b, ca, cb, open, end) { var s = D.rect(2, y + 3.300, 96, 1.500, '#8a5a34', 0.7), i; for (i = 1; i <= cap; i++) s += D.line(x0 + i * u, y + 3.400, x0 + i * u, y + (i % 5 ? 5 : 6.200), '#8a5a34', i % 5 ? 0.4 : 0.8) + (i % 5 ? '' : (y > 80 ? D.text(x0 + i * u, y + 10.200, i, 4.800, '#fff3d6', 'middle', '#6b3a1c') : K.txt(x0 + i * u, y + 10, i, 4.600, INK))); if (open) for (i = 1; i <= a + b; i++) s += ball(px(i), y + 3.300 - br, br, i <= a ? ca : cb, open === 2 ? 'class="k-pop" style="animation-delay:' + (i * 0.07).toFixed(2) + 's"' : ''); if (end) s += D.line(x0 + end * u, y + 3, x0 + end * u, y - 6.500, '#7a4a2a', 0.8); return s; };
      var flag = function (n, y, c) { var x = x0 + n * u, k = x > 88 ? -1 : 1; return D.path('M' + x + ' ' + (y - 9.500) + 'h' + 9 * k + 'l' + -2 * k + ' 3.200 ' + 2 * k + ' 3.200h' + -9 * k + 'z', c) + K.txt(x + 3.900 * k, y - 4.600, n, 5, '#ffffff'); };
      return { draw: function () {
        var k = d.swapped % 2, open = X.won() || show === 'check', s = rail(y1, r.a, r.b, A, B, 1, r.ans) + flag(r.ans, y1, '#23a37c'); s += card(50, 69, 24, 10, (k ? r.b + ' + ' + r.a : r.a + ' + ' + r.b), 6.500, L[3]); s += rail(y2, k ? r.b : r.a, k ? r.a : r.b, k ? B : A, k ? A : B, open ? 2 : 0, 0);
        if (!open) { var i; for (i = 0; i < 12; i++) s += D.path('M' + (3 + i * 7.850) + ' ' + (y2 - 5) + 'h7.850v6.600a3.925 2.400 0 0 1 -7.850 0z', L[0][i % 2]); s += D.rect(2, y2 - 6, 96, 1.800, P.dark(L[0][0], 0.2), 0.9); }
        if (d.swapped || d.n) s += D.line(x0 + d.n * u, y2 + 4, x0 + d.n * u, y2 - 10, '#5d3608', 1) + flag(d.n, y2, open && d.n !== r.ans ? '#8d86a8' : '#d9542f'); if (X.won()) s += D.line(x0 + r.ans * u, y1 + 4, x0 + r.ans * u, y2 - 9, '#fff3a0', 0.9, 'stroke-dasharray="2 1.600"'); return s; },
        point: function () { return !(d.swapped % 2) ? [26, 114] : d.n !== r.ans ? [Math.min(94, x0 + (d.n < 1 ? 2 : d.n) * u), y2 + 2] : null; },
        miss: function () { X.say(d.n > r.ans ? 'Look! The balls stop before your flag.' : 'Look! The balls roll past your flag.'); }, win: function () {} };
    })();

    /* one whole and two parts, as bars. Only the whole is as long as both parts together */
    if (kind === 'whole') M = (function () {
      var u = Math.min(7, 90 / (r.ans + Math.max(r.a, r.b))), nums = [r.ans, r.a, r.b], C = {}, W = 84, bars = {}, yt = 67, yb = 78.500, bh = 9.600, zones = [['top', 0], ['left', 1], ['right', 2]], home = {}; C[r.ans] = '#f2a02c'; C[r.a] = A; C[r.b] = B;
      var len = function (n) { return n * u; }, x0 = 50 - W / 2, face = function (n) { var s = '', i, w = len(n), c = C[n], g = P.grad([P.light(c, 0.3), c, P.dark(c, 0.14)]); for (i = 0; i < n; i++) s += D.circ((i + 0.5) * u, bh / 2 + 0.3, Math.min(1.700, u * 0.4), 'rgba(255,255,255,.55)'); return '<svg viewBox="0 0 ' + w + ' ' + bh + '" style="width:100%;height:100%;overflow:visible">' + g.def + D.rect(0, 0.8, w, bh, P.dark(c, 0.35), 2) + D.rect(0, 0, w, bh, g.url, 2) + s + D.circ(w / 2, bh / 2, 4.700, '#fffaf0') + K.txt(w / 2, bh / 2 + 2.500, n, 7, INK) + '</svg>'; };
      zones.forEach(function (z) { var q = st.zone({ id: z[0], x: z[1] === 2 ? 50.500 : x0 - 4, y: z[1] ? yb - 5 : yt - 6, w: z[1] ? 45.500 : W + 8, h: 10.500, label: z[1] ? 'A part' : 'The whole', showLabel: false, look: 'ghost', layout: 'free', capacity: 1, swap: true, accepts: 'bar', onDrop: function (sp) { sync(true, sp); } }); q.el.style.opacity = 0; });
      K.mix(nums, 'bars' + r.ans).forEach(function (n, i) { home[n] = [50 + (i - 1) * 6, 91.500 + i * 11.300]; bars[n] = X.g(st.sprite({ id: 'bar' + n, html: face(n), w: len(n), h: bh, x: home[n][0], y: home[n][1], z: 12, drag: true, kind: 'bar', value: n, label: 'The bar of ' + n })); });
      var settle = function () { var lw = d.put[1] ? len(d.put[1]) : 0; [['top', 0], ['left', 1], ['right', 2]].forEach(function (z, i) { var v = d.put[i], sp = v && bars[v]; if (!sp) return; if (i === 0) sp.moveTo(x0 + len(v) / 2, yt); if (i === 1) sp.moveTo(x0 + lw / 2, yb); if (i === 2) sp.moveTo((d.put[1] ? x0 + lw + 0.3 : 50) + len(v) / 2, yb); }); };
      var sync = function (loud) { var now = zones.map(function (z) { var q = st.zones[z[0]].sprites[0]; return q ? q.value : ''; }); if (now.join() !== d.put.join()) { d.put = now; moved(); d.moved = now.some(Boolean); if (loud) { sound('chop'); fx.shake(st, 0.5); X.say(X.askFor()); } } X.sk.after(15, settle); X.draw(); };
      st.on('change', function () { if (X.started() && !X.won()) { var now = zones.map(function (z) { var q = st.zones[z[0]].sprites[0]; return q ? q.value : ''; }); if (now.join() !== d.put.join()) sync(false); } });
      return { draw: function () {
        var s = '', p = d.put.map(function (v) { return v || '?'; }), rows = [[p[1], '+', p[2], p[0]], [p[2], '+', p[1], p[0]], [p[0], '−', p[1], p[2]], [p[0], '−', p[2], p[1]]], bad = show === 'check';
        rows.forEach(function (q, i) { var x = i % 2 ? 73 : 27, y = i < 2 ? 42 : 53.500; s += card(x, y, 43, 9.600, q[0] + ' ' + q[1] + ' ' + q[2] + ' = ' + q[3], 6, ['#ff8a70', '#4fb3e8', '#7ccf6b', '#b48aea'][i], bad ? 'class="k-shake"' : X.won() ? 'class="k-bob" style="animation-delay:-' + i * 0.3 + 's"' : ''); });
        s += D.rect(x0 - 2, yt - 6, W + 4, 23.500, 'rgba(40,24,70,.16)', 3); if (!d.put[0]) s += D.rect(x0, yt - 4.800, W, bh, 'rgba(255,255,255,.45)', 2, 'stroke="#fff" stroke-width=".7" stroke-dasharray="1.800 1.400"') + K.txt(50, yt + 2, 'whole', 6, 'rgba(47,35,71,.6)'); if (!d.put[1]) s += D.rect(x0, yb - 4.800, W / 2 - 1, bh, 'rgba(255,255,255,.45)', 2, 'stroke="#fff" stroke-width=".7" stroke-dasharray="1.800 1.400"') + K.txt(x0 + W / 4, yb + 2, 'part', 6, 'rgba(47,35,71,.6)'); if (!d.put[2]) s += D.rect(51, yb - 4.800, W / 2 - 1, bh, 'rgba(255,255,255,.45)', 2, 'stroke="#fff" stroke-width=".7" stroke-dasharray="1.800 1.400"') + K.txt(51 + W / 4, yb + 2, 'part', 6, 'rgba(47,35,71,.6)'); return s + fans(); },
        point: function () { var i, w = [r.ans, r.a, r.b]; if (d.put[0] !== r.ans) return [bars[r.ans].x + 2, bars[r.ans].y + 2]; for (i = 1; i < 3; i++) if (d.put.indexOf(w[i]) < 0) return [bars[w[i]].x + 2, bars[w[i]].y + 2]; return null; },
        miss: function () { X.say(d.put[1] + ' + ' + d.put[2] + ' = ' + d.put[0] + '? The bars do not fit!'); [1, 2].forEach(function (i) { bars[d.put[i]].shake(); }); } };
    })();

    /* the four facts of one family, with holes */
    if (kind === 'facts') M = (function () {
      var Q = facts(r.a, r.b), nums = K.mix([r.a, r.b, r.ans], 'nums' + r.ans), ry = function (i) { return 42.500 + i * 12.200; }, cx = [21, 50, 81], C = {}; C[r.ans] = '#f2a02c'; C[r.a] = A; C[r.b] = B;
      HOLES.forEach(function (h, i) { var q = st.zone({ id: 'hole' + i, x: cx[h[1]] - 9, y: ry(h[0]) - 6, w: 18, h: 12, label: 'A hole in fact ' + (h[0] + 1), showLabel: false, look: 'ghost', layout: 'free', accepts: 'num', onDrop: function (sp) { d.f = d.f.map(function (v, j) { return j === i ? sp.value : v; }); moved(); fresh = i; sound('chop'); tell(String(sp.value)); sp.home(); X.say(X.askFor()); X.draw(); X.sk.after(15, function () { st.changed(); }); } }); q.el.style.opacity = 0; });
      var chips = {}; nums.forEach(function (n, i) { chips[n] = X.g(st.sprite({ id: 'num' + n, html: '<svg viewBox="-8 -8 16 16" style="width:100%;height:100%;overflow:visible">' + ball(0, 0, 7.600, C[n]) + D.circ(0, 0, 5, '#fffaf0') + K.txt(0, 2.700, n, 7.400, INK) + '</svg>', w: 17, h: 17, x: 26 + i * 24, y: 112, z: 12, drag: true, kind: 'num', value: n, label: 'Number ' + n })); });
      return { draw: function () {
        var s = '', i, j, bad = show === 'check', u = 80 / r.ans; Q.forEach(function (q, row) { var y = ry(row), vals = [q[0], q[2], q[3]]; s += D.rect(7, y - 5.700, 86, 11.600, 'rgba(47,35,71,.2)', 3) + D.rect(7, y - 6.200, 86, 11.600, '#fffdf4', 3, 'stroke="' + ['#ff8a70', '#4fb3e8', '#7ccf6b', '#b48aea'][row] + '" stroke-width="1"') + K.txt(35.500, y + 3, q[1], 8, INK) + K.txt(65.500, y + 3, '=', 8, INK);
          for (j = 0; j < 3; j++) { i = HOLES.map(function (h) { return h[0] === row && h[1] === j; }).indexOf(true); if (i < 0) s += K.txt(cx[j], y + 3.200, vals[j], 8.600, INK); else { var v = d.f[i], off = bad && v !== vals[j]; s += '<g ' + (off ? 'class="k-shake"' : i === fresh ? 'class="k-pop"' : '') + '>' + D.rect(cx[j] - 7.500, y - 4.900, 15, 9.200, v ? P.light(C[v], 0.62) : '#efe7f7', 2, 'stroke="' + (off ? '#d8362a' : v ? C[v] : '#a894c9') + '" stroke-width=".8"' + (v ? '' : ' stroke-dasharray="1.600 1.200"')) + (v ? K.txt(cx[j], y + 3.200, v, 8.600, INK) : '') + '</g>'; } } });
        // the family as two rows of balls: the parts under the whole
        s += D.rect(10, 87.500, 80, 5.600, C[r.ans], 1.600) + K.txt(50, 91.900, r.ans, 5, '#ffffff') + D.rect(10, 94, r.a * u - 0.4, 5.600, A, 1.600) + K.txt(10 + r.a * u / 2, 98.400, r.a, 5, '#ffffff') + D.rect(10 + r.a * u + 0.4, 94, r.b * u - 0.4, 5.600, B, 1.600) + K.txt(10 + (r.a + r.b / 2) * u, 98.400, r.b, 5, '#ffffff'); return s + fans(); },
        point: function () { for (var i = 0; i < 5; i++) { var h = HOLES[i], w = [Q[h[0]][0], Q[h[0]][2], Q[h[0]][3]][h[1]]; if (d.f[i] !== w) return [chips[w].x + 2, chips[w].y + 1]; } return null; },
        miss: function () { for (var i = 0; i < 5; i++) { var h = HOLES[i], w = [Q[h[0]][0], Q[h[0]][2], Q[h[0]][3]]; if (d.f[i] !== w[h[1]]) { X.say(h[0] > 1 ? 'Take away starts with the whole: ' + r.ans + '!' : 'Look at the bars. ' + r.ans + ' is the whole.'); return; } } } };
    })();

    return {
      begin: function () { sound('toot'); if (M.begin) M.begin(); },
      draw: function () {
        var s = '', crowd = Math.min(14, 7 + X.index * 2); if (kind !== 'facts' && kind !== 'whole' && kind !== 'swap') s += '<g opacity=".92">' + P.crowd(8, 41, 84, crowd, X.won(), 7) + '</g>'; s += posters();
        if (!X.started()) { V.set(posters() + '<g opacity=".95">' + P.crowd(9, 41, 82, 9, false, 7) + '</g>' + (X.step() === 1 ? drum(50, FL, 34, 10, L[3]) + seal(44, FL - 10, 1.500, { c: G, mood: bounce ? 'yay' : 'happy' }) + '<g ' + (bounce ? 'class="k-bob" style="animation-duration:.4s"' : 'class="k-bob"') + '>' + ball(57, FL - 10 - 35.500 - 6.200, 6.500 + bounce * 0.8, A) + '</g>' : drum(28, FL, 26, 9, A) + drum(72, FL, 26, 9, B) + seal(28, FL - 9, 1.100, { c: G }) + tower(37.500, FL - 9 - 26, 2, A) + seal(72, FL - 9, 1.100, { c: H2, left: true }) + tower(62.500, FL - 9 - 26, 3, B))); return; }
        V.set(s + M.draw());
        if (!M.on) { M.on = true; if (!X.gate && M.begin) M.begin(); }
      },
      point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved) || X.help)) return null; return M.point(); },
      miss: function () { show = 'check'; fx.shake(st, 0.9); M.miss(); X.later(5000, function () { show = ''; X.say(X.askFor()); }); },
      win: function () {
        var i, slow = r.guess ? 430 * r.b + 900 : 0; X.memo.posters = X.memo.posters || {}; X.memo.posters[X.index] = text(); tell(text().replace('−', 'minus').replace('+', 'plus').replace('=', 'is')); X.say(['Arf arf hooray!', 'The crowd goes wild!', 'Flippers up!', 'Encore! Encore!', 'Best show ever!'][X.index % 5]); if (M.win) M.win();
        for (i = 0; i < 6; i++) (function (q) { X.sk.after(300 + q * 170 + slow, function () { fx.fly(st, X.pick(), [8 + q * 17, 24], [q % 2 ? 70 : 32, 88], { size: 10, ms: 900, high: 4, spin: 300 }); }); })(i);
        fx.boom(st, 'confetti', 20, 70, { n: 26 }); fx.boom(st, 'confetti', 80, 70, { n: 26 }); X.sk.after(500 + slow, function () { fx.boom(st, 'star', 50, 52, { n: 20 }); }); if (X.index === X.total - 1) fx.finale(X);
      }
    };
  }
})();
