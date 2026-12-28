/* Sidekick game shell: deepdive. Deep Dive, a glass tower that keeps going under the sea (grades 6 to 8). It sits on core.js, look.js, pieces.js.
   The water line is 0. Up is plus, down is minus. Four kinds of round, each with its own hands:
     dive: -20, as: 'sea', step: 5, who: '🤿', trap: 20     write the order (a sign and an amount), then the pod really goes there.   as: sea, money, temp
     zero: 'ice', trap: -60                                  a scale lost its 0. Drag the line of 0 to a mark; all readings are counted from it. Scales are in ROOMS below.
     flip: 3, minus: 2, trap: -3                             each minus flips the pod over the water. Set the landing light first. -(-3) = 3
     land: [-3.5], line: 'v', trap: [-2.5]                   drive to the exact spot. line: 'v' (pods by the tower) or 'h' (boats). One or two numbers.
   Round keys: the ones above, frac (true: write the numbers as fractions), teach, ask, why, win, say, hint, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), badges (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, SEA = 62, AMB = '#ffb547', TEAL = '#4fe0d0';
  var T = K.look('deepdive', { sound: 'bubble|-5', fx: 'splash', sleek: { bg: ['#0a1433', '#0b3346'], acc: AMB, acc2: '#2ec4b6', pattern: 'none', crew: { style: 'bun', gear: 'none', skin: '#c68a5e', hair: '#2a1a16', top: '#e85d4a' } }, art: function (p) {
    var y = p.top + SEA, T1 = p.T, g = P.grad(['#0a1433', '#1a2458', '#5b3f74', '#d9735f', '#ffc27d']), w = P.grad(['#1c8290', '#0f5a70', '#083349', '#041a2a', '#030f1a']), s = g.def + w.def, i, x, b, h;
    s += '<rect width="100" height="' + (y + 1) + '" fill="' + g.url + '"/>'; for (i = 0; i < 46; i++) s += D.circ(p.rnd() * 100, p.rnd() * (y - 34), 0.14 + p.rnd() * 0.36, '#fff', 'opacity="' + (0.3 + p.rnd() * 0.6) + '"');
    s += P.moon(9, p.top + 31, 4) + P.glow(50, y, 60, '#ffb067', 0.5);
    for (i = 0; i < 17; i++) { x = i * 6.2 + 1; h = 7 + ((i * 53) % 13); s += D.rect(x - 3.3, y - h, 6.6, h, '#4a3a6c'); }
    b = [[3, 7, 21], [10.5, 6, 14], [17, 6.6, 27], [24.6, 7, 17], [31.5, 5, 11], [69, 5.4, 13], [75.5, 6.6, 22], [83, 7, 15], [90.5, 6.4, 25], [97, 6, 12]];
    b.forEach(function (q, k) { s += P.tower(q[0], y, q[1], q[2], '#27305f', 0.62, 7 + k * 11); });
    s += '<rect y="' + y + '" width="100" height="' + (T1 - y) + '" fill="' + w.url + '"/>';
    b.forEach(function (q, k) { for (i = 0; i < 4; i++) s += D.oval(q[0] + ((k + i) % 3 - 1), y + 1.4 + i * 1.7, q[1] * (0.42 - i * 0.07), 0.34, '#ffcf87', 'opacity="' + (0.42 - i * 0.09) + '"'); });
    [[8, 20], [30, 12], [66, 16], [92, 22]].forEach(function (q) { s += D.poly([[q[0], y], [q[0] + 7, y], [q[0] + 7 - q[1], T1], [q[0] - 12 - q[1], T1]], '#bdf5ff', 'opacity=".055"'); });
    s += D.path('M0 ' + (T1 - 24) + 'q12 -7 26 -2t24 3 28 -5 22 2V' + T1 + 'H0Z', '#052334') + D.path('M0 ' + (T1 - 15) + 'q16 -5 34 0t32 -2 34 1V' + T1 + 'H0Z', '#031722');
    [[6, 13], [11, 9], [89, 15], [95, 10], [30, 7], [71, 8]].forEach(function (q, k) { s += D.path('M' + q[0] + ' ' + (T1 - 18) + 'q' + (k % 2 ? -3 : 3) + ' ' + -q[1] / 2 + ' 0 ' + -q[1], 'none', 'stroke="#0f5b5c" stroke-width="1.3"'); });
    return s;
  } });
  var calm = fx.calm, move = function (sec) { return 'style="transition:transform ' + (calm ? 0 : sec) + 's cubic-bezier(.5,.02,.25,1)"'; };
  var put = function (el, x, y, more) { if (el) el.style.transform = 'translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px)' + (more || ''); };
  var num = function (v) { return (v < 0 ? '−' : '') + Math.abs(K.nice(v)); };
  // a number as a whole and a fraction, for the ask card: -2.75 is −2{3/4}
  var asFrac = function (v) { var a = Math.abs(v), w = Math.floor(a), q = Math.round((a - w) * 4); return (v < 0 ? '−' : '') + (w || !q ? w : '') + (q ? '{' + (q === 2 ? '1/2' : q + '/4') + '}' : ''); };
  var toy = function (i, j) { return ((i * 37 + j * 61 + 13) % 100) / 100; };

  /* ---- the tower: floors U tall, M up and M down, centered on cx. lit: 0 to 1. mirror: the part under water is the same tower upside down */
  var tower = function (cx, U, M, lit, mirror) {
    var a = P.grad(['#2b3c72', '#5470bd', '#293768'], 'flat'), b = P.grad(mirror ? ['#14566a', '#2a93a3', '#0f4759'] : ['#0b4456', '#1c7b8c', '#093848'], 'flat'), h = M * U, s = a.def + b.def, i, j, y, c, xs = [-10.4, -7, 4.3, 7.7], low = mirror ? 12 : 10.6;
    s += D.poly([[cx - 8, SEA - h], [cx - 5, SEA - h - 2.4], [cx + 5, SEA - h - 2.4], [cx + 8, SEA - h]], '#4560a8') + D.rect(cx - 12, SEA - h, 24, h, a.url, 0.8) + D.rect(cx - low, SEA, low * 2, h, b.url, 0.8);
    for (i = 0; i < M; i++) {
      y = SEA - (i + 1) * U; s += D.line(cx - 12, y, cx + 12, y, 'rgba(255,255,255,.22)', 0.25);
      for (j = 0; j < 4; j++) { c = toy(i, j) < lit; s += D.rect(cx + xs[j], y + U * 0.24, 2.7, U * 0.54, c ? '#ffdc8f' : '#17224a', 0.4); }
      y = SEA + i * U; s += D.line(cx - low, y + U, cx + low, y + U, 'rgba(160,255,250,.2)', 0.25);
      for (j = 0; j < 4; j++) { c = toy(i, j) < lit; if (mirror) s += D.rect(cx + xs[j], y + U * 0.22, 2.7, U * 0.54, c ? '#bff5e6' : '#0a3340', 0.4, 'opacity=".9"'); else if (j % 3 === 0) s += D.circ(cx + (j ? 7.6 : -7.6), y + U / 2, Math.min(1.6, U * 0.3), c ? '#a9fff0' : '#062a38', 'stroke="#2f98a8" stroke-width=".4"'); }
    }
    s += D.rect(cx - 3.6, SEA - h, 7.2, h * 2, 'rgba(4,10,28,.62)') + D.line(cx - 3.6, SEA - h, cx - 3.6, SEA + h, 'rgba(255,255,255,.35)', 0.3) + D.line(cx + 3.6, SEA - h, cx + 3.6, SEA + h, 'rgba(255,255,255,.35)', 0.3);
    return s;
  };
  var wave = function () { var d = 'M-4 ' + SEA, i; for (i = 0; i < 22; i++) d += 'q1.25 -1 2.5 0t2.5 0'; return D.path(d, 'none', 'stroke="#eafcff" stroke-width=".7" opacity=".85" class="k-bob"') + D.path(d, 'none', 'stroke="#ffcf87" stroke-width=".4" opacity=".6" transform="translate(1.6 1.5)"'); };
  var zeroTag = function (x, r) { return D.circ(x, SEA, r || 3.6, '#ffffff') + K.txt(x, SEA + 1.8, '0', 5, '#0a1433'); };
  // a glass pod, centered on 0, 0
  var pod = function (c, badge, s) { var a = P.grad([P.light(c, 0.45), c, P.dark(c, 0.3)]); return '<g transform="scale(' + (s || 1) + ')">' + a.def + P.glow(0, 0, 10, c, 0.55) + D.rect(-7, -4.2, 14, 8.4, a.url, 4.2, 'stroke="#fff" stroke-width=".4"') + D.rect(-5, -2.8, 10, 5, '#fff6d6', 2.4) + (badge ? D.pic(badge, 0, -0.3, 4.6) : D.circ(-1.8, 0, 1, '#3a2a3f') + D.circ(1.8, 0, 1, '#3a2a3f')) + D.rect(-4, 3.8, 8, 1, P.dark(c, 0.45), 0.5) + '</g>'; };
  // a night ferry on the water, standing on 0, 0
  var ferry = function (c, t) { var a = P.grad([P.light(c, 0.3), c, P.dark(c, 0.35)]); return a.def + P.glow(0, -3, 11, c, 0.4) + D.path('M-7.4 -2.6h14.8q-1 4.6 -3.4 4.6h-8.4q-2 0 -3 -4.6z', a.url, 'stroke="#fff" stroke-width=".35"') + D.rect(-4.6, -6.6, 9.2, 4.2, '#fdf3dc', 0.8) + [-3.4, -0.9, 1.6].map(function (x) { return D.rect(x, -5.6, 1.7, 1.7, '#ffb547', 0.3); }).join('') + D.rect(-1, -9.2, 2.4, 2.8, P.dark(c, 0.2), 0.4) + K.txt(0, 1.1, t, 3.2, '#14181f'); };
  var JELLY = [[10, 91], [91, 90], [22, 96], [79, 95], [96, 97], [4, 97]];
  // every win brings one more glowing jellyfish up from the dark
  var jellies = function (n) { return JELLY.slice(0, n).map(function (q, i) { return '<g class="k-bob" style="animation-delay:-' + i * 0.6 + 's">' + P.glow(q[0], q[1], 9, i % 2 ? '#ff9ad5' : TEAL, 0.5) + D.pic('🪼', q[0], q[1], 8) + '</g>'; }).join(''); };
  var whale = '<g opacity=".95"><path d="M-22 0q4 -10 22 -10 16 0 24 7 5 -1 8 -6 2 6 -2 9 4 3 3 8 -5 -3 -9 -3 -9 7 -24 7 -20 0 -22 -12z" fill="#1d6f87"/><path d="M-22 1q12 6 30 6 -8 5 -16 5 -12 0 -14 -11z" fill="#9fe6e4"/><circle cx="-15" cy="-1.6" r="1" fill="#041a2a"/></g>' + [-10, -4, 2, 8, 14].map(function (x, i) { return D.circ(x, -4 + (i % 2) * 2, 0.7, '#ffe6a8'); }).join('');

  /* ---- scales that lost their 0. list: [picture, words, the true value], high to low. tick: one mark on the scale. odd: what a 0 in another place would make them read */
  var ROOMS = {
    sea: { ask: 'Heights here are in feet. Set the line for 0 feet.', tick: 10, sky: null, list: [['🍽', 'Roof restaurant', 40], ['🛋', 'Lobby', 10], ['🌊', 'Sea level', 0], ['🐠', 'Fish window', -20], ['🪸', 'Sea floor', -40]], num: function (v) { return num(v) + ' ft'; }, odd: function (z) { return z < 0 ? 'Now the fish window reads ' + num(-20 - z) + ' feet. Up in the air?' : 'Now sea level reads ' + num(-z) + ' feet. It sank!'; }, win: '0 feet is sea level. There is plenty above it and below it.', why: 'If the sea floor is 0, nothing is ever below 0. Measure from sea level.' },
    ice: { ask: 'This scale is in °C. Set the line for 0 °C.', tick: 10, sky: ['#7a2f3f', '#6a4a63', '#23507a', '#123a63'], list: [['♨', 'Water boils', 100], ['🌞', 'Beach day', 30], ['🧊', 'Water freezes', 0], ['🍦', 'Freezer', -20], ['🐧', 'South Pole', -60]], num: function (v) { return num(v) + '°'; }, odd: function (z) { return 'Now a beach day reads ' + num(30 - z) + ' °C. ' + (z < 0 ? 'Ouch!' : 'Brrr!'); }, win: '0 °C is where water freezes. It is a real temperature, not "no temperature".', why: '0 °C is not the coldest there is. Freezers go lower. Look for freezing water.' },
    bank: { ask: 'These are bank balances. Set the line for $0.', tick: 10, sky: ['#5a4a1c', '#3c4a3a', '#4a2436'], list: [['💰', 'Saved $90', 90], ['💵', 'Saved $40', 40], ['🪙', 'Saved $20', 20], ['👛', 'Empty, no debt', 0], ['🧾', 'Owes $30', -30]], num: function (v) { return (v < 0 ? '−$' : '$') + Math.abs(v); }, odd: function (z) { return z < 0 ? 'Now owing $30 reads ' + (z === -30 ? '$0' : '−$' + (30 + z)) + '. The bank would not agree.' : 'Now an empty purse reads −$' + z + '. Not fair!'; }, win: '$0 means no money and no debt. Owing $30 is lower than that.', why: 'Owing $30 is less than having nothing. So $0 is not at the bottom.' },
    launch: { ask: 'The launch clock counts in hours. Set the line for hour 0.', tick: 1, sky: ['#0e1038', '#2a2360', '#5a3560'], list: [['🛰', 'In orbit', 2], ['🚀', 'Lift off', 0], ['🧑‍🚀', 'Crew gets in', -3], ['⛽', 'Fuel goes in', -6], ['🚚', 'Rocket rolls out', -10]], num: function (v) { return num(v) + ' h'; }, odd: function (z) { return 'Now lift off is at hour ' + num(-z) + '. Try counting down to that.'; }, win: 'Lift off is 0. Everything before it is minus: T minus 3, 2, 1.', why: 'The clock does not start at the first job. It counts to and from lift off.' },
    lift: { ask: 'This lift has basement floors. Set the line for floor 0.', tick: 1, sky: ['#3a3f78', '#2b2f5c', '#1a1d3c'], list: [['🌳', 'Roof garden', 4], ['🛏', 'Bedrooms', 2], ['🚪', 'Street door', 0], ['🧺', 'Laundry', -1], ['🚗', 'Parking', -2], ['🏊', 'Pool', -3]], num: function (v) { return num(v); }, odd: function (z) { return 'Now the street door is on floor ' + num(-z) + '. Bring ' + (z < 0 ? 'a ladder.' : 'a shovel.'); }, win: 'Floor 0 is the street. The laundry is one below it, on floor −1.', why: 'Zero is not the lowest floor. People walk in from the street: start there.' },
    race: { ask: 'This board compares runners with the record. Set the line for 0 seconds.', tick: 1, sky: ['#6a3040', '#4a3a66', '#1f5560'], list: [['🐢', '5 s slower', 5], ['🥾', '2 s slower', 2], ['🏆', 'Ties the record', 0], ['👟', '1 s faster', -1], ['⚡', '3 s faster', -3]], num: function (v) { return num(v) + ' s'; }, odd: function (z) { return 'Now tying the record reads ' + num(-z) + ' seconds. The crowd is confused.'; }, win: '0 means the same time as the record. Faster runs are minus.', why: 'Zero is not the best score here. It means no difference from the record.' },
    jar: { ask: 'This scale counts shells in a jar. Set the line for 0 shells.', tick: 1, sky: ['#1c5a66', '#174a5a', '#10384a'], list: [['🐚', '4 shells', 4], ['🐚', '3 shells', 3], ['🐚', '2 shells', 2], ['🐚', '1 shell', 1], ['🫙', 'Empty jar', 0]], num: function (v) { return num(v); }, odd: function (z) { return 'Now the empty jar holds ' + num(-z) + ' shells. How?'; }, win: 'This time 0 does mean none. You cannot have fewer than no shells.', why: 'You can only count shells you have. Empty is as low as it goes.' }
  };

  /* ================================================================ write the order: a sign and an amount */
  var AS = { sea: ['ft', '#ffb547', '#4fe0d0', 'above', 'below', 'sea level'], money: ['$', '#ffd54a', '#ff7a6b', 'saved', 'owed', '$0'], temp: ['°C', '#ff7a5c', '#8fd8ff', 'warm', 'frost', '0 °C'] };
  // words on the picture for the two sides of 0
  var sides = function (x, a, b) { var w = Math.max(a.length, b.length) * 2.5 + 3, q = function (y) { return D.rect(x - w / 2, y, w, 6.2, 'rgba(8,18,46,.78)', 2); }; return q(SEA - 9) + K.txt(x, SEA - 4.4, a, 4.4, '#ffe3b0') + q(SEA + 3.4) + K.txt(x, SEA + 8, b, 4.4, '#b9fff4'); };
  function dive(X) {
    var r = X.r, st = X.stage, d = X.d, U = 4.4, A = AS[r.as], Bk = K.view(X, 0, 0, 100, 124, 2, true), Mv = K.view(X, 0, 0, 100, 124, 5, true), at = 0, taps = 0, Y = function (v) { return SEA - v / r.step * U; };
    var face = function (v) { return r.as === 'money' ? (v < 0 ? '−' : '') + '$' + Math.abs(v) : num(v) + (r.as === 'temp' ? '°' : ' ft'); };
    var sy = r.ans > 0 ? 80 : 37, slip = K.readout(X, 82, sy, 32, 15);
    Mv.set('<g class="col" ' + move(1.3) + '><rect x="46.8" y="-36" width="6.4" height="36" fill="' + A[1] + '" opacity="' + (r.as === 'sea' ? 0 : 0.92) + '"/></g><g class="low" ' + move(1.3) + '><rect x="46.8" y="0" width="6.4" height="36" fill="' + A[2] + '" opacity="' + (r.as === 'sea' ? 0 : 0.92) + '"/></g><g class="pod" ' + move(1.3) + '><g class="skin"></g></g>');
    var q = function (c) { return Mv.sprite.el.querySelector(c); }, go = function (v) { at = v; put(q('.pod'), 50, Y(v)); put(q('.col'), 0, SEA, ' scale(1,' + Math.max(0.001, v / r.step * U / 36).toFixed(3) + ')'); put(q('.low'), 0, SEA, ' scale(1,' + Math.max(0.001, -v / r.step * U / 36).toFixed(3) + ')'); };
    go(0); var got = false;
    X.play({ html: '<div style="width:100%;height:100%"></div>', w: 40, h: 26, x: 50, y: 62, label: 'The pod', hand: [55, 64], onTap: function (n) { taps = n; fx.boom(st, 'bubble', 50, 70, { n: 10 + n * 5 }); go([10, -10, 0][n - 1] * r.step / 5); } });
    var turn = function (dv) { return function () { var v = d.a + dv; if (v < 0 || v > r.step * 8) { sound('no'); return; } d.a = v; d.moved = true; d.n = d.s * d.a || 0; sound('tick'); }; };
    X.key('sign', '+ / −', 15.5, 25, true, 'Change the sign', function () { d.s = -d.s; d.moved = true; d.n = d.s * d.a || 0; sound('pop'); fx.punch(st, 82, sy, 1.02); }, 5, 107);
    X.key('less', r.step + ' closer', 46, 30, false, r.step + ' closer to 0', turn(-r.step), 4.4, 107); X.key('more', r.step + ' further', 80, 32, false, r.step + ' further from 0', turn(r.step), 4.4, 107);
    K.touch(st, { x: 64, y: sy - 9, w: 35, h: 18, z: 9, on: function () { return X.started() && !X.won(); }, scrub: { x: ['less', 'more'] }, per: 4.6, tap: 'sign' });
    var trip = function () { go(d.n); X.sk.after(1100, function () { fx.boom(st, d.n < 0 ? 'bubble' : 'spark', 50, Y(d.n), { n: 18 }); }); };
    return {
      picked: function () { sound('ding'); },
      draw: function () {
        var s = '', i, v, show = X.teach >= 1 || X.help || X.won(), lit = 0.12 + X.memo.wins * 0.17 + taps * 0.1 + (X.won() && X.solo ? 1 : 0), c = [AMB, '#ff7a6b', TEAL, '#b7e36a', '#ff9ad5', '#dfe7ff'][X.memo.kind];
        s += jellies(X.memo.wins) + tower(50, U, 8, lit) + wave();
        if (X.started()) {
          for (i = -8; i <= 8; i++) { v = i * r.step; if (!i) continue; s += D.line(35.6, Y(v), 37.6, Y(v), '#ffffff', i % 2 ? 0.35 : 0.6); if (show && i % 2 === 0) s += D.text(34.4, Y(v) + 1.4, num(v), 4, '#ffffff', 'end'); }
          // the one who waits, really that far from 0
          s += D.line(62, Y(r.ans), 70, Y(r.ans), '#ffffff', 0.5, 'stroke-dasharray="1.2 1.2"') + P.glow(77, Y(r.ans), 9, '#ffffff', 0.35) + (got ? '' : D.pic(r.who, 77, Y(r.ans), 9, 'class="k-bob"'));
          if (X.teach >= 2 || X.help) s += D.arrow(66, SEA, 66, Y(r.ans) + (r.ans < 0 ? -2 : 2), '#ffffff', 0.7) + D.text(69, (SEA + Y(r.ans)) / 2 + 1.6, Math.abs(r.ans) + (r.as === 'money' ? '' : r.as === 'temp' ? '°' : ' ft'), 4.4, '#ffffff', 'start');
        }
        s += D.line(30, SEA, 46, SEA, '#ffffff', 0.7) + zeroTag(29); if (X.started()) s += sides(12, A[3], A[4]) + (r.as === 'sea' ? D.text(12, SEA + 1.700, 'sea level', 4, '#ffffff') : ''); Bk.set(s);
        if (q('.skin').getAttribute('data-c') !== c) { q('.skin').setAttribute('data-c', c); q('.skin').innerHTML = pod(c, X.pick()); }
        slip.set(d.a || d.s > 0 ? face(d.n) : r.as === 'money' ? '−$?' : r.as === 'temp' ? '−?°' : '−? ft', d.a ? (d.s < 0 ? 'minus ' : 'plus ') + d.a : d.s < 0 ? 'how far?' : 'your order', 6);
      },
      begin: function () { go(0); },
      point: function () { var v = r.ans; if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || d.n === v) return null; return (d.s < 0) !== (v < 0) ? [17, 112] : d.a < Math.abs(v) ? [82, 112] : [49, 112]; },
      miss: function () { trip(); X.say(d.n === -r.ans ? (r.ans < 0 ? 'Whoosh, up! ' : 'Splash, down! ') + (r.as === 'sea' ? 'Nobody waits there.' : 'That is the other side of 0.') : (d.n < 0) === (r.ans < 0) ? 'Right side of 0. Now check how far.' : 'Look at the picture. Which side of 0?'); X.later(4600, function () { go(0); X.say(X.askFor()); }); },
      win: function () { trip(); X.sk.after(1300, function () { got = true; X.draw(); fx.fly(st, r.who, [77, Y(r.ans)], [50, Y(r.ans)], { size: 9, high: 6 }); fx.boom(st, 'ring', 50, Y(r.ans), {}); }); X.say(r.as === 'sea' ? 'Picked up. Another light goes on.' : r.as === 'money' ? 'The books are right again.' : 'Reading confirmed. Bring a scarf.'); end(X); }
    };
  }
  // the last win: the whole city sees it, and something very big swims by
  function end(X) { if (X.index !== X.total - 1) return; var st = X.stage, W = K.view(X, 0, 0, 100, 124, 4, true); W.set('<g class="wh" style="transition:transform ' + (calm ? 0 : 7) + 's linear;transform:translate(140px,88px)">' + whale + '</g>'); X.sk.after(60, function () { W.sprite.el.querySelector('.wh').style.transform = 'translate(' + (calm ? 78 : -40) + 'px,82px)'; }); X.sk.after(900, function () { fx.finale(X, ['#ffb547', '#ff7a6b', '#4fe0d0', '#ffffff']); }); fx.weather(st, 'bubbles', { rate: 2.2 }); }

  /* ================================================================ where does 0 live? drag the line of 0 to a mark; switched on, every reading is counted from it */
  function zero(X) {
    var r = X.r, st = X.stage, d = X.d, q = ROOMS[r.zero], hi = r.hi, lo = r.lo, tk = q.tick, n = (hi - lo) / tk, h = 66 / n, V = K.view(X, 0, 0, 100, 124, 2, true), Mv = K.view(X, 0, 0, 100, 124, 6, true), on = false, taps = 0, Y = function (v) { return 29 + (hi - v) / tk * h; }, set = function () { return d.n < 900; };
    Mv.set('<g class="ring" ' + move(0.3) + '>' + P.glow(0, 0, 12, '#ffffff', 0.5) + D.circ(0, 0, 5.8, T.acc, 'stroke="#fff" stroke-width=".9"') + K.txt(0, 2.8, '0', 8, '#14181f') + '</g>'); var ring = Mv.sprite.el.querySelector('.ring');
    X.play({ html: '<div style="width:100%;height:100%"></div>', w: 34, h: 30, x: 50, y: 60, label: 'The 0', hand: [55, 64], onTap: function (k) { taps = k; fx.boom(st, 'ring', 50, 60, { colors: [T.acc], size: 0.8 + k * 0.3 }); } });
    var step = function (dv) { return function () { var v = set() ? d.n + dv * tk : hi; if (v < lo || v > hi) { sound('no'); return; } d.n = v; d.moved = true; on = false; sound('tick'); }; };
    X.key('up', '▲ Up', 28, 36, false, 'Move the 0 up', step(1), 5, 108); X.key('down', '▼ Down', 72, 36, false, 'Move the 0 down', step(-1), 5, 108);
    K.touch(st, { x: 2, y: 26, w: 96, h: 72, z: 9, on: function () { return X.started() && !X.won(); }, value: function () { return d.n; }, want: function (x, y) { return Math.max(lo, Math.min(hi, hi - Math.round((y - 29) / h) * tk)); }, set: function (v) { d.n = v; d.moved = true; on = false; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
    return {
      draw: function () {
        var s = '', i, live = (on || X.won()) && set(), g = q.sky ? P.grad(q.sky) : null, lit = 0.15 + X.memo.wins * 0.17 + taps * 0.2;
        if (!X.started()) { s = tower(50, 4.4, 8, lit) + wave(); put(ring, 50, 60, ' scale(' + (1.3 + taps * 0.2) + ')'); }
        else {
          if (g) s += g.def + D.rect(1, 25, 98, 74, g.url, 3, 'stroke="rgba(255,255,255,.35)" stroke-width=".4"'); else s += tower(33, 8.25, 4, 0) + wave() + D.rect(45.4, 25, 54, 74, 'rgba(6,14,36,.5)', 3);
          if (set()) s += D.rect(6, Y(d.n) - 4.4, 92, 8.8, 'rgba(255,181,71,.32)', 4.4, 'stroke="' + T.acc + '" stroke-width=".7"');
          // the scale itself: a glass tube with one mark for every tick
          s += D.rect(15, 27, 5, 70, 'rgba(10,20,51,.5)', 2.5, 'stroke="#ffffff" stroke-width=".5"'); for (i = 0; i <= n; i++) s += D.line(16, 29 + i * h, 19, 29 + i * h, '#ffffff', 0.45);
          if (live) s += D.rect(15.8, 27.6, 3.4, Y(d.n) - 27.6, '#ffc27d', 1.6) + D.rect(15.8, Y(d.n), 3.4, 96.4 - Y(d.n), '#6fd9ea', 1.6);
          q.list.forEach(function (o, k) {
            var y = Y(o[2]), v = o[2] - d.n;
            s += D.line(20.6, y, 27.6, y, '#ffffff', 0.5) + D.pic(o[0], 33, y, 8.6) + D.text(39.4, y + 1.6, o[1], o[1].length > 14 ? 4.1 : o[1].length > 12 ? 4.4 : 4.7, '#ffffff', 'start');
            if (live) s += '<g class="k-pop" style="animation-delay:' + Math.abs(k) * 0.16 + 's">' + D.rect(79.4, y - 3.7, 18.6, 7.4, v > 0 ? '#ffc27d' : v < 0 ? '#7fe4f0' : '#ffffff', 2.4) + K.txt(88.7, y + 1.8, q.num(v), 5.1, '#0a1433') + '</g>';
          });
          put(ring, 7.6, set() ? Y(d.n) : 29);
        }
        V.set(s);
      },
      point: function () { return d.n === r.ans || !(X.teach >= 2 || (X.teach >= 1 && !d.moved)) ? null : X.teach >= 2 ? [13, Y(r.ans)] : [13, 60]; },
      miss: function () { on = true; X.say(q.odd(d.n)); fx.shake(st, 0.8); X.later(5600, function () { on = false; X.say(X.askFor()); }); },
      win: function () { fx.boom(st, 'ring', 8, Y(d.n), { size: 1.6 }); fx.boom(st, 'spark', 8, Y(d.n), { n: 26, colors: ['#ffffff', T.acc] }); X.say(r.ans === lo ? 'Nothing lives under this 0.' : 'Plus above it, minus below it. It reads true again.'); end(X); }
    };
  }

  /* ================================================================ the mirror floor: every minus is one flip over the water */
  function flip(X) {
    var r = X.r, st = X.stage, d = X.d, U = 5.6, V = K.view(X, 0, 0, 100, 124, 2, true), Mv = K.view(X, 0, 0, 100, 124, 5, true), taps = 0, Y = function (v) { return SEA - v * U; }, run = 0, ghost = r.flip, tried = 0;
    Mv.set('<g class="pod" ' + move(0.8) + '><g class="skin"></g></g>'); var pd = Mv.sprite.el.querySelector('.pod'), skin = Mv.sprite.el.querySelector('.skin');
    X.play({ html: '<div style="width:100%;height:100%"></div>', w: 40, h: 40, x: 50, y: 58, label: 'The pod', hand: [55, 50], onTap: function (n) { taps = n; splash(n % 2 ? -3 : 3); } });
    var splash = function (v) { ghost = v; put(pd, 50, Y(v)); X.sk.after(330, function () { fx.boom(st, 'splash', 50, SEA, { n: 22 }); sound('pop'); }); };
    var step = function (dv) { return function () { var v = (d.n > 90 ? 0 : d.n) + dv; if (Math.abs(v) > 6) { sound('no'); return; } d.n = v; d.moved = true; sound('tick'); }; };
    X.key('up', '▲ light', 17, 28, false, 'Light one step up', step(r.snap), 4.6, 107); X.key('down', '▼ light', 47.500, 28, false, 'Light one step down', step(-r.snap), 4.6, 107);
    var tryIt = X.key('flip', 'Test a flip', 81, 33, false, 'Flip the pod over the water', function () { tried = (tried + 1) % (r.minus + 1); run += 1; if (!tried) { ghost = r.flip; put(pd, 50, Y(ghost)); sound('tick'); } else splash(-ghost); }, 4.6, 107);
    K.touch(st, { x: 24, y: 27, w: 52, h: 70, z: 8, on: function () { return X.started() && !X.won(); }, value: function () { return d.n; }, want: function (x, y) { return K.nice(Math.max(-6, Math.min(6, Math.round((SEA - y) / U / r.snap) * r.snap))) || 0; }, set: function (v) { d.n = v; d.moved = true; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
    put(pd, 50, Y(X.gate ? 3 : r.flip));
    var show = function () { ghost = r.flip; tried = 0; put(pd, 50, Y(ghost)); for (var i = 1; i <= r.minus; i++) (function (k) { X.sk.after(420 + (k - 1) * 1050, function () { tried = k; splash(-ghost); X.draw(); }); })(i); return 420 + r.minus * 1050; };
    return {
      begin: function () { ghost = r.flip; put(pd, 50, Y(ghost)); },
      draw: function () {
        var s = jellies(X.memo.wins), i, x, lit = 0.25 + X.memo.wins * 0.15 + taps * 0.1, c = [AMB, '#ff7a6b', TEAL, '#b7e36a', '#ff9ad5', '#dfe7ff'][X.memo.kind], help = X.teach >= 2 || X.help || X.won();
        s += tower(50, U, 6, lit, true) + wave();
        if (X.started()) {
          for (i = -6; i <= 6; i++) if (i) s += D.line(35.4, Y(i), 37.8, Y(i), '#ffffff', 0.5) + D.text(34, Y(i) + 1.6, num(i), 4.4, '#ffffff', 'end');
          if (d.n < 90) s += P.glow(50, Y(d.n), 15, T.acc, 0.6) + D.rect(36, Y(d.n) - 3, 28, 6, 'rgba(255,181,71,.35)', 1.6, 'stroke="' + T.acc + '" stroke-width=".9"') + D.poly([[68, Y(d.n) - 3.4], [68, Y(d.n) + 3.4], [64.6, Y(d.n)]], T.acc) + D.text(70, Y(d.n) + 1.9, num(d.n) || '0', 5.4, T.acc, 'start');
          // the number and its minus signs, lit one by one as the flips are done
          for (i = 0; i < r.minus; i++) { x = 95 - (r.minus - i) * 8.4 - 5; s += D.rect(x, 27.4, 7.6, 8, r.minus - i <= tried ? T.acc : T.panel, 2, 'stroke="' + T.line + '" stroke-width=".4"') + K.txt(x + 3.8, 33.4, '−', 6.4, r.minus - i <= tried ? '#14181f' : '#ffffff'); }
          s += D.rect(90, 27.4, 9, 8, '#ffffff', 2) + K.txt(94.5, 33.2, num(r.flip), r.snap < 1 || r.flip < 0 ? 4.4 : 5.6, '#14181f') + D.text(98.4, 40.6, r.minus === 1 ? '1 flip' : r.minus + ' flips', 4.2, '#ffffff', 'end');
          if (help && r.flip) s += D.arrow(30 - 4, SEA, 26, Y(r.flip), TEAL, 0.7) + D.arrow(26, SEA, 26, Y(-r.flip), TEAL, 0.7) + D.text(23.6, (SEA + Y(r.flip)) / 2 + 1.6, Math.abs(r.flip), 4.6, TEAL, 'end') + D.text(23.6, (SEA + Y(-r.flip)) / 2 + 1.6, Math.abs(r.flip), 4.6, TEAL, 'end');
        }
        s += D.line(30, SEA, 46, SEA, '#ffffff', 0.7) + zeroTag(30.4, 3.2) + (X.started() ? D.text(82, SEA + 1.6, 'mirror', 4.6, '#ffffff') : ''); V.set(s);
        if (skin.getAttribute('data-c') !== c) { skin.setAttribute('data-c', c); skin.innerHTML = pod(c, X.pick(), 0.92); }
        if (X.started() && (X.teach >= 1 || X.help) && !X.won()) tryIt.show(); else tryIt.hide();
      },
      point: function () { if (d.n === r.ans || !(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; return !run ? [80, 112] : tried < r.minus ? [80, 112] : [58, Y(r.ans)]; },
      miss: function () { var ms = show(), t = d.n === r.trap; X.sk.after(ms, function () { if (!X.won()) fx.shake(st, 0.7); }); X.say(r.flip === 0 ? 'Watch: 0 sits on the mirror. It cannot move.' : t && r.minus > 1 ? 'You stopped early. Watch every minus flip it.' : t ? 'That is where it started. Watch the flip.' : 'Watch where it lands. Same distance, other side.'); X.later(ms + 2600, function () { X.say(X.askFor()); ghost = r.flip; tried = 0; put(pd, 50, Y(ghost)); }); },
      win: function () { var ms = show(); X.sk.after(ms, function () { fx.boom(st, 'spark', 50, Y(r.ans), { n: 30, colors: ['#ffffff', T.acc, TEAL] }); }); X.say(r.flip === 0 ? '0 is its own mirror image.' : r.minus % 2 ? 'Perfect landing on the mirror floor.' : 'Two flips and it is home again.'); end(X); }
    };
  }

  /* ================================================================ drive to the exact spot, up and down or left and right */
  function land(X) {
    var r = X.r, st = X.stage, d = X.d, up = r.line === 'v', U = up ? 5.6 : 8.6, V = K.view(X, 0, 0, 100, 124, 2, true), Mv = K.view(X, 0, 0, 100, 124, 5, true), taps = 0, sel = 0, two = r.ans.length > 1, C = [AMB, TEAL], dropped = false, M = r.max;
    var Y = function (v) { return SEA - v * U; }, XX = function (v) { return 50 + v * U; }, rx = 46, lane = [68, 88];
    Mv.set(r.ans.map(function (v, i) { return '<g class="m' + i + '" ' + move(0.22) + '>' + (up ? pod(C[i], X.pick()) : ferry(C[i], 'AB'[i])) + '</g>'; }).join('') + r.ans.map(function (v, i) { return '<g class="a' + i + '" ' + move(0.9) + '></g>'; }).join(''));
    var q = function (c) { return Mv.sprite.el.querySelector(c); };
    X.play({ html: '<div style="width:100%;height:100%"></div>', w: 50, h: 40, x: up ? 68 : 50, y: 58, label: up ? 'The pod' : 'The boats', hand: up ? [72, 62] : [55, 62], onTap: function (n) { taps = n; if (up) d.p[0] = [2, -4, 0][n - 1]; fx.boom(st, 'bubble', up ? 68 : 50, 66, { n: 12 }); } });
    var bump = function (dv) { return function () { var v = K.nice(d.p[sel] + dv); if (Math.abs(v) > M) { sound('no'); return; } d.p[sel] = v || 0; d.moved = true; dropped = false; sound(Math.abs(dv) < 1 ? 'tick' : 'pop'); }; };
    var k0 = two ? 21 : 0, wd = two ? 18 : 22, xs = two ? [31, 50.6, 70.2, 89.6] : [13, 38, 63, 88];
    if (two) X.key('swap', up ? 'Switch' : 'A / B', 11, 18, true, 'Switch to the other one', function () { sel = 1 - sel; sound('pop'); }, up ? 3.9 : 4.4, 107);
    X.key('less1', up ? '▼ 1' : '◀ 1', xs[0], wd, false, 'One whole step ' + (up ? 'down' : 'left'), bump(-1), 4.6, 107); X.key('less', up ? '▼ ¼' : '◀ ¼', xs[1], wd, false, 'A quarter step ' + (up ? 'down' : 'left'), bump(-0.25), 4.6, 107);
    X.key('more', up ? '▲ ¼' : '¼ ▶', xs[2], wd, false, 'A quarter step ' + (up ? 'up' : 'right'), bump(0.25), 4.6, 107); X.key('more1', up ? '▲ 1' : '1 ▶', xs[3], wd, false, 'One whole step ' + (up ? 'up' : 'right'), bump(1), 4.6, 107);
    K.touch(st, { x: up ? 52 : 2, y: up ? 27 : 44, w: up ? 47 : 96, h: up ? 70 : 46, z: 8, dir: up ? 'v' : 'h', on: function () { return X.started() && !X.won(); }, start: function (p) { if (two) sel = up ? (Math.abs(p[0] - lane[0]) <= Math.abs(p[0] - lane[1]) ? 0 : 1) : (Math.abs(p[0] - XX(d.p[0])) <= Math.abs(p[0] - XX(d.p[1])) ? 0 : 1); },
      at: function () { return up ? [two ? lane[sel] : lane[0], Math.max(31, Math.min(94, Y(d.p[sel]) + 9))] : [XX(d.p[sel]), SEA + 6.6]; }, value: function () { return d.p[sel]; }, want: function (x, y) { return K.nice(Math.max(-M, Math.min(M, Math.round((up ? (SEA - y) / U : (x - 50) / U) * 4) / 4))) || 0; }, set: function (v) { d.p[sel] = v; d.moved = true; dropped = false; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
    var good = function (i) { return d.p[i] === r.ans[i]; };
    var drop = function () { dropped = true; r.ans.forEach(function (v, i) { if (up) return; var a = q('.a' + i); a.innerHTML = D.line(0, 0, 0, 22, '#eafcff', 0.5) + D.pic(good(i) ? '💎' : '🥾', 0, 25, 8); put(a, XX(d.p[i]), SEA - 20); a.style.opacity = 0; X.sk.after(40, function () { a.style.opacity = 1; put(a, XX(d.p[i]), SEA + 2); }); }); };
    return {
      draw: function () {
        var s = jellies(X.memo.wins), i, j, help = X.teach >= 2 || X.help || X.won(), c;
        if (up) {
          s += tower(33, U, 6, 0.2 + X.memo.wins * 0.17 + taps * 0.15) + wave() + D.line(rx, Y(6), rx, Y(-6), '#ffffff', 0.9);
          for (i = -6; i <= 6; i++) { s += D.line(rx - 1.6, Y(i), rx + 1.6, Y(i), '#ffffff', 0.7); if (i) s += D.text(rx + 3, Y(i) + 1.6, num(i), 4.4, '#ffffff', 'start'); if (help && X.started() && i < 6) for (j = 1; j < 4; j++) s += D.line(rx - (j === 2 ? 1.1 : 0.7), Y(i + j / 4), rx + (j === 2 ? 1.1 : 0.7), Y(i + j / 4), '#ffffff', 0.35, 'opacity=".8"'); }
          s += D.line(rx - 6, SEA, rx, SEA, '#ffffff', 0.7) + zeroTag(rx + 5.4, 3.1) + (X.started() ? sides(11.4, 'above 0', 'below 0') : '');
        } else {
          s += P.beam(50, 41, 6, 34, 16, '#ffe6a8') + '<path d="M47 62l1 -17h4l1 17z" fill="#f4f7fb"/><path d="M47.500 56h5M47.900 50h4.200" stroke="#e85d4a" stroke-width="2.200"/>' + D.rect(48, 41, 4, 4, '#ffe6a8', 0.5) + D.poly([[47.4, 41], [52.6, 41], [50, 37.6]], '#e85d4a') + P.glow(50, 43, 10, '#ffe6a8', 0.8) + wave();
          s += D.line(XX(-M), 75, XX(M), 75, '#ffffff', 0.8) + D.path('M' + (XX(-M) - 1.4) + ' 75l2.4 -1.6v3.2zM' + (XX(M) + 1.4) + ' 75l-2.4 -1.6v3.2z', '#ffffff');
          for (i = -M; i <= M; i++) { s += D.line(XX(i), 73.4, XX(i), 76.6, '#ffffff', 0.7) + (X.started() ? D.text(XX(i), 82.4, num(i), i ? 4.6 : 5.6, i ? '#ffffff' : AMB) + (i ? '' : D.text(50, 88.6, 'lighthouse', 4, AMB) + D.text(24, 88.6, '◂ minus', 4.4, '#b9fff4') + D.text(76, 88.6, 'plus ▸', 4.4, '#ffe3b0')) : ''); if (help && i < M) for (j = 1; j < 4; j++) s += D.line(XX(i + j / 4), j === 2 ? 74 : 74.3, XX(i + j / 4), j === 2 ? 76 : 75.7, '#ffffff', 0.35, 'opacity=".8"'); }
        }
        r.ans.forEach(function (v, i) {
          var here = d.p[i], on = X.started() && (sel === i || !two); c = C[i];
          if (up) { var lx = two ? lane[i] : 68; if (!X.started() && i) { put(q('.m1'), 88, -20); return; } s += D.line(rx + 1, Y(here), lx - 7, Y(here), c, on ? 0.8 : 0.5, 'stroke-dasharray="1.4 1.1"') + D.circ(rx, Y(here), 1.3, c); if (here < 0) s += P.beam(lx, Y(here) + 3, lx, Y(here) + 20, 16, '#fff6c9'); if (dropped || X.won()) s += good(i) ? P.glow(33, Y(here), 16, '#fff3c4', 0.9) + D.rect(22, Y(here) - 2.6, 22, 5.2, '#fff3c4', 1) + K.txt(33, Y(here) + 1.5, 'open', 4, '#14181f') : '<g class="k-shake">' + D.rect(22, Y(here) - 2.6, 22, 5.2, '#5a2b3a', 1) + K.txt(33, Y(here) + 1.5, 'locked', 4, '#ffffff') + '</g>'; put(q('.m' + i), lx, Y(here), on && two ? ' scale(1.08)' : ''); }
          else { s += D.line(XX(here), SEA + 1, XX(here), 75, c, on ? 1 : 0.6, 'stroke-dasharray="1.4 1.1"') + D.circ(XX(here), 75, 1.5, c); put(q('.m' + i), XX(here), SEA + (two && i ? 1.6 : 0)); }
        });
        if (!up && !dropped && !X.won()) r.ans.forEach(function (v, i) { q('.a' + i).innerHTML = ''; });
        V.set(s);
      },
      point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; var i = good(0) ? 1 : 0; if (good(i) || i >= r.ans.length) return null; if (two && sel !== i) return [12, 112]; var t = Math.trunc(r.ans[i]), dv = r.ans[i] - d.p[i], w = t - d.p[i]; return [xs[Math.abs(dv) < 1 && (w === 0 || (d.p[i] - t) * r.ans[i] > 0) ? (dv > 0 ? 2 : 1) : w > 0 ? 3 : w < 0 ? 0 : dv > 0 ? 2 : 1] + 1, 112]; },
      miss: function () { drop(); var i = good(0) ? 1 : 0, a = r.ans[i], w = Math.trunc(a), t = d.p[i] === r.trap[i]; fx.shake(st, 1); sound('chop'); X.say(t && a < 0 && w ? num(a) + ' is past ' + num(w) + ', further from 0.' : t && a < 0 ? 'A minus goes ' + (up ? 'below' : 'left of') + ' 0.' : up ? 'That door is locked. Check the scale.' : 'You caught a boot. Check the scale.'); if (two) sel = i; X.later(4800, function () { dropped = false; X.say(X.askFor()); }); },
      win: function () { drop(); r.ans.forEach(function (v, i) { X.sk.after(up ? 200 : 950, function () { if (up) fx.boom(st, 'spark', 33, Y(v), { n: 26, colors: ['#fff3c4', C[i]] }); else fx.boom(st, 'star', XX(v), SEA + 27, { colors: ['#ffffff', C[i], '#8fd8ff'] }); }); }); X.say(up ? 'The door slides open. Exactly there.' : 'Anchor down, treasure up.'); end(X); }
    };
  }
  // two flips on 3 are written -(-3), three flips on 2 are written -(-(-2))
  var expr = function (r) { return r.minus === 3 ? '−(−(' + num(-r.flip) + '))' : '−(' + num(-r.flip) + ')'; };
  var KIND = { dive: dive, zero: zero, flip: flip, land: land };

  S.shell.add('deepdive', function (spec) {
    var times = function (id, n) { return n > 0 ? [{ tap: id, times: n }] : []; }, same = function (a, b) { return a.length === b.length && a.every(function (v, i) { return v === b[i]; }); };
    return K.build('deepdive', spec, {
      picks: ['⚓', '🧭', '🦑', '🐚', '💎', '🌊'], pickKey: 'badges', pickLabel: 'Put this badge on the pod', lines: ['Pick a badge for the pod.', 'Wake it up. Tap 3 times.'], intro: 'Pick a badge for the pod. Then wake it up.', emoji: '🌊', hostLabel: 'The tower captain', done: 'The whole tower is awake.', last: 'Last dive. No help this time.', askSize: 4.3, cheerAt: [50, 30],
      read: function (o, name) {
        var kind = o.dive != null ? 'dive' : o.zero != null ? 'zero' : o.flip != null ? 'flip' : o.land != null ? 'land' : '', isn = function (v, m, k) { return typeof v === 'number' && Math.abs(v) <= m && Math.abs(v / k - Math.round(v / k)) < 1e-9; }, r;
        if (!kind) fail('deepdive', name + ' needs one of `dive`, `zero`, `flip`, `land`');
        if (kind === 'dive') { var st = o.step || 5; if (!AS[o.as || 'sea'] || !isn(o.dive, st * 8, st) || !o.dive || !isn(o.trap, st * 8, st) || o.trap === o.dive || !o.who) fail('deepdive', name + ': `dive` and `trap` must be steps of ' + st + ' up to ' + st * 8 + ', with `who`'); return { kind: kind, ans: o.dive, trap: o.trap, as: o.as || 'sea', step: st, who: o.who }; }
        if (kind === 'zero') { var q = ROOMS[o.zero], hi = q && q.list[0][2], lo = q && q.list[q.list.length - 1][2]; if (!q || !(o.trap >= lo && o.trap <= hi) || !o.trap || o.trap % q.tick) fail('deepdive', name + ': `zero` is one of ' + Object.keys(ROOMS).join(' ') + ' and `trap` is another mark on that scale'); return { kind: kind, zero: o.zero, ans: 0, trap: o.trap, hi: hi, lo: lo, tick: q.tick }; }
        if (kind === 'flip') { r = { kind: kind, flip: o.flip, minus: o.minus || 1, snap: o.flip % 1 ? 0.5 : 1, trap: o.trap }; r.ans = r.flip * (r.minus % 2 ? -1 : 1) || 0; if (!isn(o.flip, 6, r.snap) || !isn(o.trap, 6, r.snap) || o.trap === r.ans || r.minus > 3) fail('deepdive', name + ': `flip` and `trap` must be from -6 to 6, `minus` 1 to 3'); return r; }
        r = { kind: kind, ans: o.land, trap: o.trap, line: o.line === 'h' ? 'h' : 'v', frac: !!o.frac }; r.max = r.line === 'h' ? 5 : 6; r.from = r.ans.length > 1 ? [r.line === 'h' ? -r.max : r.max, r.line === 'h' ? r.max : -r.max] : [0];
        if (!Array.isArray(o.land) || !Array.isArray(o.trap) || o.land.length > 2 || o.trap.length !== o.land.length || same(o.land, o.trap) || !o.land.concat(o.trap).every(function (v) { return isn(v, r.max, 0.25); })) fail('deepdive', name + ': `land` and `trap` are lists of one or two quarter steps up to ' + r.max);
        return r;
      },
      data: function (G) { var r = G.r; return r.kind === 'dive' ? { s: 1, a: 0, n: 0 } : r.kind === 'zero' ? { n: 999 } : r.kind === 'flip' ? { n: 99 } : { p: r.from.slice() }; },
      say: function (G) { var r = G.r; return { dive: 'Write the order: a sign and an amount. Then send the pod.', zero: 'Drag the 0 to where it belongs. Everything else is counted from it.', flip: 'Set the light where the pod will land. The water is a mirror, and each minus flips the pod over it.', land: r.line === 'h' ? 'Drag each boat to its number. Left of 0 is minus.' : 'Drag the pod to its number. Under water is minus.' }[r.kind]; },
      ask: function (G) { var r = G.r, f = r.frac ? asFrac : num; return r.kind === 'zero' ? ROOMS[r.zero].ask : r.kind === 'flip' ? (r.minus === 1 ? 'A parcel goes to the opposite of floor ' + num(r.flip) + '. Which floor is that?' : 'A parcel goes to floor ' + expr(r) + '. Which floor is that?') : r.kind === 'land' ? (r.ans.length > 1 ? (r.line === 'h' ? 'Treasure! Boat A to ' + f(r.ans[0]) + ', B to ' + f(r.ans[1]) + '.' : 'Two guests: amber pod to ' + f(r.ans[0]) + ', teal pod to ' + f(r.ans[1]) + '.') : 'A guest waits at door ' + f(r.ans[0]) + '. Dock the pod there.') : 'Write the number.'; },
      action: function (G) { return { dive: 'Send the pod', zero: 'Switch it on', flip: 'Flip it', land: G.r.line === 'h' ? 'Drop anchor' : 'Open the door' }[G.r.kind]; },
      win: function (G) { var r = G.r, f = r.frac ? asFrac : num; return r.kind === 'zero' ? ROOMS[r.zero].win : r.kind === 'flip' ? (r.flip === 0 ? 'The opposite of 0 is 0. It sits right on the mirror.' : r.minus === 1 ? 'The opposite of ' + num(r.flip) + ' is ' + num(r.ans) + '. Same distance, other side.' : expr(r) + ' = ' + num(r.ans) + '. Each minus was one flip.') : r.kind === 'land' ? r.ans.map(function (v) { return f(v) + ' is ' + (v % 1 ? 'between ' + num(Math.floor(v)) + ' and ' + num(Math.ceil(v)) : (v < 0 ? num(-v) + ' below 0' : num(v) + ' above 0').replace(r.line === 'h' ? /below|above/ : /^$/, v < 0 ? 'left of' : 'right of')) + '.'; }).join(' ') : r.ans < 0 ? 'Below 0 needs a minus: ' + num(r.ans) + '.' : 'Above 0 is a plus number: ' + num(r.ans) + '.'; },
      why: function (G) { var r = G.r; return r.kind === 'zero' ? ROOMS[r.zero].why : r.kind === 'flip' ? (r.flip === 0 ? '0 is on the mirror itself. Its opposite is 0.' : r.minus === 1 ? 'The opposite sits the same distance on the other side of 0.' : 'Count the minus signs. Each one is a flip, so do ' + r.minus + '.') : r.kind === 'land' ? 'The part after the whole number goes further from 0, not back toward it.' : r.ans < 0 ? 'Below 0 is real. It is written with a minus sign.' : 'Above 0 does not take a minus sign.'; },
      // an example shows the same number of flips: one flip first, so the pod really crosses the water before two flips bring it home
      like: function (r) { return r.kind + (r.kind === 'flip' ? (r.flip ? r.minus : 'zero') : ''); },
      // "Watch one first!": what the parts are and what to do with them
      how: function (G) {
        var r = G.r, v = r.ans;
        if (r.kind === 'dive') return [v < 0 ? 'Below 0? Press + / − to get a minus.' : 'Above 0? Then it stays a plus.', { at: 1, say: 'Now set how far from 0 it is.' }];
        if (r.kind === 'zero') return ['Look for the thing that is 0 on this scale.', { at: 2, say: 'Slide the 0 to it. All numbers count from there.' }];
        if (r.kind === 'flip') return ['The water is a mirror. A minus flips the pod over it.', { at: 1, say: 'Put the light where the pod will land.' }];
        return [r.line === 'h' ? 'Drive each boat to its number.' : 'Drive each pod to the door with its number.', { at: Math.abs(Math.trunc(v[0]) - r.from[0]), say: v[0] % 1 ? 'First the whole number, then the extra part.' : 'That is the spot.' }];
      },
      lesson: function (G) {
        var r = G.r, v = r.ans, a, q;
        if (r.kind === 'dive') return v < 0 ? { sea: ['The water line is 0.', 'Under it, numbers get a minus sign.', Math.abs(v) + ' feet down is written ' + num(v) + '.'], money: ['$0 means nothing saved and nothing owed.', 'Owing money is below that, so it gets a minus.', 'Owing $' + Math.abs(v) + ' is written ' + num(v) + '.'], temp: ['0 degrees is a line on the scale.', 'Colder than 0 gets a minus sign.', Math.abs(v) + ' degrees below zero is written ' + num(v) + '.'] }[r.as] : ['Above the line is more than 0.', 'So it is a plain number, with no minus.', 'Up ' + v + ' is just ' + v + '.'];
        if (r.kind === 'zero') { q = ROOMS[r.zero]; return r.lo === 0 ? ['Here we count things. We start with none.', 'The empty jar has none. That is 0.'] : ['0 is the place we count from. It is not always the bottom.', 'Here we count from "' + q.list.filter(function (o) { return !o[2]; })[0][1] + '".', 'Whatever is under it gets a minus.']; }
        if (r.kind === 'flip') return !r.flip ? ['The water is a mirror, and it stands at 0.', '0 lies right on the mirror. A flip cannot move it.'] : r.minus === 1 ? ['The water is a mirror. It stands at 0.', num(r.flip) + ' is ' + Math.abs(r.flip) + ' steps from it.', 'The mirror image is ' + Math.abs(v) + ' steps on the other side: ' + num(v) + '.'] : ['Start at ' + num(r.flip) + '. Each minus sign is one flip.', 'One flip: ' + num(-r.flip) + '. Two flips: ' + num(r.flip) + (r.minus > 2 ? '. Three: ' + num(-r.flip) : '') + '.', 'So the light goes on ' + num(v) + '.'];
        q = 0; a = []; var two = v.length > 1, f = r.frac ? asFrac : num;
        v.forEach(function (n, i) {
          var w = Math.trunc(n), e = Math.abs(n - w), who = two ? (r.line === 'h' ? 'Boat ' + 'AB'[i] : ['Amber', 'Teal'][i]) + ' to ' + f(n) + '. ' : ''; q += i ? 1 : 0;
          a.push({ at: q, say: who + (n < 0 ? 'The minus says: ' + (r.line === 'h' ? 'left of' : 'below') + ' 0.' : 'No minus: ' + (r.line === 'h' ? 'right of' : 'above') + ' 0.') }); q += Math.abs(w - r.from[i]);
          if (e) a.push({ at: q, say: 'Now ' + (e === 0.5 ? 'half a step' : e === 0.25 ? 'a quarter step' : 'three quarters') + ' past ' + num(w) + ', away from 0.' }); q += e * 4;
        });
        return a;
      },
      steps: function (G, slip) {
        var r = G.r, v = slip ? r.trap : r.ans, out = G.gate ? [{ wait: 220 }] : [];
        if (r.kind === 'dive') return out.concat(v < 0 ? [{ tap: 'sign' }] : [], times('more', Math.abs(v) / r.step));
        if (r.kind === 'zero') return out.concat(times('down', (r.hi - v) / r.tick + 1));
        if (r.kind === 'flip') { var k = Math.round(v / r.snap); return out.concat(k ? times(k > 0 ? 'up' : 'down', Math.abs(k)) : [{ tap: 'up' }, { tap: 'down' }]); }
        v.forEach(function (t, i) { var a = Math.trunc(t) - r.from[i], b = Math.round((t - Math.trunc(t)) * 4); if (i) out.push({ tap: 'swap' }); out = out.concat(times(a > 0 ? 'more1' : 'less1', Math.abs(a)), times(b > 0 ? 'more' : 'less', Math.abs(b))); }); return out;
      },
      check: function (r, d) { return r.kind === 'land' ? same(d.p, r.ans) : d.n === r.ans; }, trap: function (r, d) { return r.kind === 'land' ? same(d.p, r.trap) : d.n === r.trap; },
      ready: function (r, d) { return r.kind === 'dive' ? d.a > 0 : r.kind === 'zero' ? d.n < 900 : r.kind === 'flip' ? d.n < 90 : d.moved; },
      scene: function (X) { return KIND[X.r.kind](X); }
    });
  });
})();
