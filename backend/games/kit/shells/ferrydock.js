/* Sidekick game shell: ferrydock. Ferry Dock. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Captain Gull runs a harbor full of little wooden ferries. Dividing is getting every waiting car across. Five ways to do it:
     cars: 972, share: 4       share the cars out over 4 ferries, a hundred, a ten or a one to each. A truck of 100 unloads
                               into ten buses of 10, a bus into ten cars. The board on every ferry reads 243.    trap: 24
     cars: 852, fleet: 6       every boat holds 6. Send 100, 10 or 1 boats at a time: partial quotients. 142.    trap: 42
     cars: 59, boat: 8         one boat, 8 seats. Only a full boat sails. 7 boats, 3 cars left over.             trap: 6 (11 left)
                               start: 30 (that many boats have left already)
     cars: 1944, scope: 24     boats of 24. Mark tens of boats on the long pier; a spyglass zooms in on the rest. 81.   trap: 80
     cars: 672, deck: 16       build a deck 16 rows deep: a part that is tens wide and a part that is ones wide. 42.    trap: 6 (4 and 2)
   Round keys: cars, one of share, fleet, boat, scope, deck; trap (a quotient); start; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), sky (morning, day, sunset, night, mist), flags (six emoji), rounds. */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound;
  var SKIES = { morning: [['#8fd3f4', '#c9ecf7', '#fff1cf'], ['#7fd6d8', '#2f9fb8'], '#a9cfc0'], day: [['#4fb3f0', '#a6def8', '#eafaf4'], ['#58c8e8', '#1f86c4'], '#8ecba0'], sunset: [['#6a4c93', '#f2798f', '#ffd08a'], ['#f7a07a', '#5b5fa8'], '#8d6aa5'], night: [['#0f1a45', '#2b3f7d', '#6d7fc0'], ['#3f5fa5', '#14234f'], '#28396f'], mist: [['#9fc4c9', '#d3e6e2', '#f7efe0'], ['#9fd0cb', '#4c8f9c'], '#a9c4bd'] }, SKY = 'morning', DOCK = 63;
  var CARS = ['#ff6b6b', '#ffd43b', '#4dabf7', '#69db7c', '#da77f2', '#ff922b'], TONE = { h: '#e8590c', t: '#1c7ed6', o: '#2b8a3e' };

  K.look('ferrydock', { world: 'sky|none|0||wood|-3', host: '🐦', fx: 'vroom', face: function (m) {
    var a = P.grad(['#ffffff', '#ffffff', '#d5dfea'], 'ball'), eye = m === 'yay' ? D.path('M27 52q6 -9 12 0M53 52q6 -9 12 0', 'none', 'stroke="#22304f" stroke-width="4.4"') : D.circ(33, 50, m === 'oh' ? 8 : 6.6, '#22304f') + D.circ(59, 50, m === 'oh' ? 8 : 6.6, '#22304f') + D.circ(35.4, 47.4, 2.4, '#ffffff') + D.circ(61.4, 47.4, 2.4, '#ffffff');
    var beak = m === 'yay' || m === 'oh' ? D.path('M38 60q20 -7 44 3 -20 4 -44 2z', '#ffb02e') + D.path('M41 66q16 2 32 0 -10 13 -26 10z', '#e8890c') + D.path('M46 67q12 2 20 0 -8 6 -16 5z', '#c9344a') : D.path('M37 60q24 -8 48 5 -3 4 -9 3 -22 6 -38 1z', '#ffb02e') + D.path('M40 66q18 3 38 1', 'none', 'stroke="#d98309" stroke-width="2"');
    return a.def + D.path('M14 100q2 -26 36 -26t36 26z', '#24407a') + D.path('M40 78l10 12 10 -12z', '#ffffff') + D.circ(46, 53, 34, a.url) + D.path('M18 36q-10 4 -8 14M14 42q-8 6 -4 13', 'none', 'stroke="#d5dfea" stroke-width="4"') + eye + beak + D.path('M16 34q4 -22 32 -22t33 22q-32 -9 -65 0z', '#24407a') + D.path('M15 35q33 -10 67 0 2 6 -3 7 -30 -8 -61 0 -5 -2 -3 -7z', '#16284f') + D.circ(48, 24, 6, '#ffd43b') + D.path('M48 20v8M44.600 25q3.400 5 6.800 0', 'none', 'stroke="#16284f" stroke-width="1.700"') + (m === 'yay' ? D.path('M4 84q-6 -14 6 -20l8 14zM96 84q6 -14 -6 -20l-8 14z', '#ffffff', 'stroke="#d5dfea" stroke-width="1.5"') : '');
  }, art: function (p) {
    var c = SKIES[SKY], T = p.T, y = p.top + 31, dk = Math.min(T - 20, p.top + DOCK), g = P.grad(c[0]), w = P.grad(c[1]), wd = P.grad(['#d9a066', '#b87a45']), s = g.def + w.def + wd.def, i, x, yy, nite = SKY === 'night';
    s += D.rect(0, 0, 100, T, g.url); if (nite) { for (i = 0; i < 50; i++) s += D.circ(p.rnd() * 100, p.rnd() * y, 0.15 + p.rnd() * 0.35, '#ffffff'); s += P.moon(24, p.top - 8, 4.6); } else s += P.sun(SKY === 'sunset' ? 50 : 80, SKY === 'sunset' ? y - 4 : p.top - 9, SKY === 'sunset' ? 7 : 4.4, SKY === 'sunset' ? '#ffe08a' : '#ffd23f') + P.cloud(16, p.top - 8, 0.9, '#ffffff', 'opacity=".9"') + P.cloud(52, p.top - 2, 0.7, '#ffffff', 'opacity=".75"');
    s += D.path('M0 ' + y + 'V' + (y - 5) + 'Q14 ' + (y - 13) + ' 30 ' + (y - 5) + 'T62 ' + (y - 4) + 'T100 ' + (y - 7) + 'V' + y + 'Z', c[2]);
    [[6, 0.5, '#ffe3b8', '#e4572e'], [13, 0.62, '#ffffff', '#4d7ea8'], [21, 0.5, '#ffd9d0', '#7a5ba8'], [28, 0.56, '#e9f5db', '#e07a3f']].forEach(function (h) { s += P.house(h[0], y - 0.4, h[1], h[2], h[3], nite); });
    // the lighthouse on its rock
    s += (nite ? P.beam(88, y - 17.500, 20, y - 30, 26) : '') + D.path('M78 ' + (y + 1.6) + 'q4 -6 10 -5 7 0 10 5z', '#7f8a99') + D.poly([[85, y - 3], [91, y - 3], [90, y - 15], [86, y - 15]], '#ffffff') + D.poly([[85.300, y - 6], [90.700, y - 6], [90.400, y - 9], [85.600, y - 9]], '#e4572e') + D.poly([[85.800, y - 12], [90.200, y - 12], [90, y - 14.900], [86, y - 14.900]], '#e4572e') + D.rect(86.200, y - 18.400, 3.600, 3.400, '#fff3b0', 0.4) + D.path('M85.600 ' + (y - 18.200) + 'l2.400 -2.800 2.400 2.800z', '#c23b22');
    s += D.rect(0, y, 100, T - y, w.url); for (i = 0; i < 40; i++) { x = p.rnd() * 94; yy = y + 1.5 + p.rnd() * (dk - y - 3); s += D.path('M' + x.toFixed(1) + ' ' + yy.toFixed(1) + 'q1.600 -1 3.200 0t3.200 0', 'none', 'stroke="#ffffff" stroke-width=".4" opacity="' + (0.25 + p.rnd() * 0.4).toFixed(2) + '"'); }
    // the wooden dock: posts in the water, then planks
    for (i = 0; i < 7; i++) s += D.rect(3 + i * 15, dk - 3, 3.4, 9, '#7a4a2a', 1) + D.oval(4.7 + i * 15, dk - 3, 1.7, 0.6, '#c98a52');
    s += D.rect(0, dk, 100, T - dk, wd.url); for (yy = dk; yy < T; yy += 6.5) { s += D.rect(0, yy, 100, 0.5, '#8a5528', 0, 'opacity=".6"') + D.rect(0, yy + 0.5, 100, 0.7, '#f0c18c', 0, 'opacity=".5"'); for (i = 0; i < 3; i++) { x = (yy * 7 + i * 37) % 100; s += D.rect(x, yy, 0.45, 6.5, '#8a5528', 0, 'opacity=".5"') + D.circ(x - 1.4, yy + 3.2, 0.35, '#7a4a2a') + D.circ(x + 1.8, yy + 3.2, 0.35, '#7a4a2a'); } }
    return s;
  } });

  // ---- drawings
  // a wooden ferry, w wide, its keel at y. dir 1 looks right
  var ferry = function (x, y, w, c, flag, more, smoke) {
    var s = w / 30, a = P.grad([P.light(c, 0.2), c, P.dark(c, 0.25)]), b = P.grad(['#ffffff', '#dfe9f2']);
    return P.at(x, y, s, a.def + b.def + D.oval(0, 0.4, 15, 1.2, 'rgba(10,40,70,.25)') + D.rect(4.6, -13.4, 9, 7.6, b.url, 1) + D.rect(5.8, -12, 2.6, 2.6, '#8fdcff', 0.5) + D.rect(9.6, -12, 2.6, 2.6, '#8fdcff', 0.5) + D.rect(3.8, -14.6, 10.6, 1.6, '#e4572e', 0.7) + D.rect(7.4, -19, 3.6, 4.6, a.url, 0.5) + D.rect(7.4, -17.8, 3.6, 1.3, '#ffffff') + (smoke ? '<g class="k-rise">' + D.circ(9.2, -21, 1.6, '#ffffff', 'opacity=".85"') + D.circ(11, -23.400, 1.1, '#ffffff', 'opacity=".7"') + '</g>' : '') + D.path('M-15.400 -6.400h31q-1.600 6.600 -5.400 6.800h-19.400q-4.600 -.2 -6.200 -6.800z', a.url) + D.path('M-15.400 -6.400h31l-.4 1.500h-30.200z', '#ffffff') + D.path('M-13.600 -3.200h27M-12.400 -1.300h24.400', 'none', 'stroke="' + P.dark(c, 0.35) + '" stroke-width=".35" opacity=".7"') + (flag ? D.line(-13.6, -6.4, -13.6, -17.4, '#7a4a2a', 0.7) + D.rect(-13.3, -17.6, 7.6, 6, '#ffffff', 0.6) + D.pic(flag, -9.5, -14.6, 5) : ''), more);
  };
  // a small car, w wide, wheels on y
  var car = function (x, y, w, c, more) { var h = w * 0.34; return '<g ' + (more || '') + '>' + D.path('M' + (x - w / 2) + ' ' + (y - h * 0.4) + 'v' + -h * 0.75 + 'l' + w * 0.2 + ' ' + -h * 0.1 + 'l' + w * 0.12 + ' ' + -h * 0.75 + 'h' + w * 0.36 + 'l' + w * 0.14 + ' ' + h * 0.75 + 'l' + w * 0.18 + ' ' + h * 0.15 + 'v' + h * 0.7 + 'z', c) + D.rect(x - w * 0.14, y - h * 1.78, w * 0.28, h * 0.6, '#e6f7ff', 0.1) + D.circ(x - w * 0.27, y - h * 0.35, h * 0.42, '#2b2d42') + D.circ(x + w * 0.28, y - h * 0.35, h * 0.42, '#2b2d42') + '</g>'; };
  // a truck of 100, a bus of 10 and one car, standing on y, x is the middle
  var load = function (k, x, y, w, more) {
    if (k === 'o') return car(x, y, w, '#69db7c', more); var c = TONE[k], h = w * (k === 'h' ? 0.36 : 0.44);
    return '<g ' + (more || '') + '>' + (k === 'h' ? D.rect(x - w / 2, y - h - 0.5, w * 0.76, h, c, 0.5) + D.rect(x + w * 0.29, y - h * 0.8 - 0.5, w * 0.2, h * 0.8, P.light(c, 0.35), 0.5) + D.rect(x + w * 0.37, y - h * 0.68 - 0.5, w * 0.1, h * 0.34, '#e6f7ff', 0.2) : D.rect(x - w / 2, y - h - 0.5, w, h, c, 0.7) + D.rect(x - w * 0.44, y - h * 0.9 - 0.5, w * 0.88, h * 0.22, '#e6f7ff', 0.2)) + D.circ(x - w * 0.3, y - 0.55, w * 0.07, '#2b2d42') + D.circ(x + w * 0.32, y - 0.55, w * 0.07, '#2b2d42') + K.txt(k === 'h' ? x - w * 0.12 : x, y - 0.5 - h * (k === 'h' ? 0.2 : 0.14), k === 'h' ? 100 : 10, w * (k === 'h' ? 0.28 : 0.36), '#ffffff') + '</g>';
  };
  // how to lay n things of width : height = 1 : k out in a box as big as they can be, w at most `top`
  var fit = function (n, w, h, k, top) { for (var c = Math.max(1, Math.ceil(w / top)); c < 60; c++) if (Math.ceil(n / c) * w / c * k <= h) return { cols: c, w: w / c, h: w / c * k }; return { cols: 60, w: w / 60, h: w / 60 * k }; };
  var big = function (n) { return String(n).replace(/\B(?=(\d{3})+$)/g, ','); };
  var NAMES = { h: 'hundreds', t: 'tens', o: 'ones' };
  // why everybody wants to cross today
  var WHY = { share: ['The circus is in town!', 'A whale is singing out there!', 'The giant pancake is ready!', 'It is snowing on the island!', 'Fireworks tonight!'], fleet: ['Pie contest on the island!', 'The queen gives away hats!', 'Free ice cream over there!', 'A dino egg hatches!', 'Last party of the summer!'], boat: ['Beach day!', 'Off to camp!', 'Dog show today!', 'The sun sets soon!', 'Last boats home!'], scope: ['The big match is today!', 'A concert at sea!', 'The robot fair opens!', 'Everyone wants a kite!', 'Fireworks at nine!'], deck: ['One big boat for the clowns!', 'One big boat for the band!', 'One big boat for the farmers!', 'One big boat for the racers!', 'One big boat for everyone!'] };

  // a dragged thing also sends a click when it is let go. still(sprite) is true only for a real tap
  var still = function (sp) { var x = 0, y = 0, far = false, on = false; sp.el.addEventListener('pointerdown', function (e) { x = e.clientX; y = e.clientY; far = false; on = true; }); sp.el.addEventListener('pointermove', function (e) { if (on && Math.abs(e.clientX - x) + Math.abs(e.clientY - y) > 7) far = true; }); sp.el.addEventListener('pointerup', function () { on = false; }); sp.still = function () { return !far; }; return sp; };
  S.shell.add('ferrydock', function (spec) {
    SKY = SKIES[spec.sky] ? spec.sky : 'morning'; var r0 = (spec.rounds || [])[0] || {}; DOCK = r0.scope || r0.deck ? 98 : r0.boat ? 60 : 63;
    var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; };
    // the moves that put q cars (or boats) on every ferry in a share round: the big loads first, unloading only when it must
    var deal = function (r, q) {
      var W = { h: Math.floor(r.D / 100), t: Math.floor(r.D / 10) % 10, o: r.D % 10 }, out = [], add = function (id) { var l = out[out.length - 1]; if (l && l.tap === id && l.times < 20) l.times += 1; else out.push({ tap: id, times: 1 }); }, un = function (k) { if (k === 't' && !W.t) un('h'); if (k === 'h' ? !W.h : !W.t) return; W[k] -= 1; W[k === 'h' ? 't' : 'o'] += 10; add(k === 'h' ? 'brkH' : 'brkT'); };
      [['h', Math.floor(q / 100)], ['t', Math.floor(q / 10) % 10], ['o', q % 10]].forEach(function (a) { for (var i = 0; i < a[1]; i++) { var guard = 0; while (W[a[0]] < r.d && guard++ < 40) un(a[0] === 't' ? 'h' : 't'); W[a[0]] -= r.d; add('deal' + a[0].toUpperCase()); } }); return out;
    };
    return K.build('ferrydock', spec, {
      picks: ['⚓', '⭐', '🐠', '🌺', '🦀', '🐙'], pickKey: 'flags', pickLabel: 'Fly this flag', lines: ['Pick a flag for your ferry!', 'Toot the horn! Tap 3 times!'], intro: 'Pick a flag. Then toot the horn!',
      host: '🐦', hostLabel: 'Captain Gull', emoji: '⛴️', done: 'Every car is across!', last: 'Last crossing. You can do it, captain!', askSize: 4.2, cheerAt: [50, 30],
      read: function (o, name) {
        var kind = ['share', 'fleet', 'boat', 'scope', 'deck'].filter(function (k) { return o[k] != null; })[0], d = o[kind], r = { kind: kind, D: o.cars, d: d, trap: o.trap, start: o.start || 0 };
        if (!kind || !int(o.cars, 2, 9999) || !int(d, 2, 99)) fail('ferrydock', name + ' needs `cars` and one of share, fleet, boat, scope, deck'); r.ans = Math.floor(o.cars / d); r.left = o.cars % d;
        if (kind === 'share' && (d > 7 || r.left || o.cars > 2099 || r.ans > 999)) fail('ferrydock', name + ': share works for 2 to 7 ferries, no cars left over, 2,099 cars at most'); if (kind !== 'boat' && r.left) fail('ferrydock', name + ': only `boat` rounds may leave cars over');
        if (kind === 'boat' && (d > 9 || o.cars > 140 || !int(r.start, 0, r.ans))) fail('ferrydock', name + ': a boat has 9 seats at most, for 140 cars at most'); if (kind === 'deck' && (r.ans > 69 || r.ans % 10 > 9)) fail('ferrydock', name + ': the deck is 69 wide at most');
        if (!int(r.trap, 0, 999) || r.trap === r.ans || (kind === 'boat' && r.trap > r.ans)) fail('ferrydock', name + ' needs a `trap` that is another quotient'); return r;
      },
      data: function (G) { var r = G.r; return r.kind === 'share' ? { n: 0, h: 0, t: 0, o: 0, H: Math.floor(r.D / 100), T: Math.floor(r.D / 10) % 10, O: r.D % 10 } : { n: r.start, h: 0, t: 0, o: 0 }; },
      say: function (G) { return { share: 'Tap trucks, buses or cars. Every ferry gets one! Too few? Unload one.', fleet: 'Drag boats out to sea. Big fleets first!', boat: 'Swipe the boat out to sea. Only a full boat sails!', scope: 'Pull the rope along the pier. Then look through the spyglass!', deck: 'Pull the deck wider until every car fits!' }[G.r.kind]; },
      ask: function (G) { var r = G.r, D1 = big(r.D), w = WHY[r.kind][G.index % 5] + ' '; return { share: w + 'Share ' + D1 + '\u00a0cars onto ' + r.d + '\u00a0ferries.', fleet: w + D1 + ' cars, ' + r.d + ' in a boat. How many boats?', boat: r.start ? r.start + ' boats went. ' + r.D + ' ÷ ' + r.d + ' = ' + r.start + ' r ' + (r.D - r.start * r.d) + '? Something is odd. Finish it!' : w + r.D + ' cars, ' + r.d + ' in a boat. Who is left over?', scope: w + D1 + ' cars, ' + r.d + ' in a boat. How many boats?', deck: w + D1 + ' cars in ' + r.d + ' rows. How wide?' }[r.kind]; },
      how: function (G) {
        var r = G.r, h = Math.floor(r.ans / 100), t = Math.floor(r.ans / 10); return { share: ['Every ferry must get the same. Tap the trucks: one hundred each.', { at: h, say: 'Then tens, then ones. Too few for all? Unload one!' }], fleet: ['Each boat takes ' + r.d + ' cars. Send 100 boats, 10 boats or 1.', { at: h + Math.floor(r.ans / 10) % 10, say: 'Look at the line. Go on until nobody waits!' }], boat: ['This boat has ' + r.d + ' seats. Full? Swipe it out to sea!', { at: 99, say: r.left ? 'This one is not full, so it stays. Those ' + r.left + ' are left over.' : 'Nobody is left over!' }], scope: ['This is the line of cars. Mark 10 boats at a time.', { at: t, say: 'The spyglass shows who is left. Mark single boats there.' }], deck: ['The deck is ' + r.d + ' rows deep. Make it wider by tens.', { at: t, say: 'Some cars still wait. Add a few ones!' }] }[r.kind];
      },
      action: function (G) { return { share: 'All aboard!', fleet: 'Ring the bell!', boat: 'Close the dock!', scope: 'Set sail!', deck: 'Float it!' }[G.r.kind]; },
      win: function (G) { var r = G.r, t = Math.floor(r.ans / 10) * 10, o = r.ans % 10; return r.kind === 'share' ? big(r.D) + ' ÷ ' + r.d + ' = ' + r.ans + '. Every ferry carries ' + r.ans + '.' : r.kind === 'fleet' ? [Math.floor(r.ans / 100) * 100, t % 100, o].filter(Boolean).join(' + ') + ' = ' + r.ans + ' boats!' : r.kind === 'boat' ? r.D + ' ÷ ' + r.d + ' = ' + r.ans + ' r ' + r.left + '. ' + (r.left ? r.left + ' is too few for a boat.' : 'Nobody is left!') : r.kind === 'scope' ? big(r.D) + ' ÷ ' + r.d + ' = ' + r.ans + '. ' + (o ? t + ' boats, then ' + o + ' more.' : t + ' boats, and nobody is left.') : r.d + ' × ' + t + ' = ' + big(r.d * t) + '. ' + (o ? r.d + ' × ' + o + ' = ' + r.d * o + '. So ' + r.ans + '!' : ''); },
      lesson: function (G) {
        var r = G.r, d = r.d, a = r.ans, h = Math.floor(a / 100), t = Math.floor(a / 10) % 10, o = a % 10, out = [], left = r.D, at = 0;
        if (r.kind === 'share') { var W = { H: Math.floor(r.D / 100), T: Math.floor(r.D / 10) % 10 }, seen = {}; out.push(d + ' ferries, so ' + d + ' trucks give each one a hundred.');
          deal(r, a).forEach(function (s) { if (s.tap === 'dealH') W.H -= d * s.times; if (s.tap === 'dealT') W.T -= d * s.times; if (!seen[s.tap]) { if (s.tap === 'brkH') out.push({ at: at, say: W.H + ' truck' + (W.H === 1 ? ' is' : 's are') + ' too few. Unload: 1 hundred is 10 tens.' }); else if (s.tap === 'brkT') out.push({ at: at, say: W.T + ' ten' + (W.T === 1 ? ' is' : 's are') + ' too few for ' + d + '.' + (t ? '' : ' The tens place gets 0.') + ' Unload!' }); else if (s.tap === 'dealT' && !seen.brkH) out.push({ at: at, say: 'Now the tens. Each ferry gets ' + t + '.' }); else if (s.tap === 'dealO') out.push({ at: at, say: 'Now the ones. Each ferry gets ' + o + '.' }); } seen[s.tap] = 1; if (s.tap === 'brkH') { W.H -= s.times; W.T += 10 * s.times; } if (s.tap === 'brkT') W.T -= s.times; at += s.times; }); return out; }
        if (r.kind === 'fleet') { [[100, h], [10, t], [1, o]].forEach(function (p) { if (!p[1]) { if (p[0] === 10 && o) out.push({ at: at, say: left + ' left. Too few for 10 boats of ' + d + '.' }); return; } out.push({ at: at, say: (at ? big(left) + ' left. ' : '') + p[0] + (p[0] > 1 ? ' boats take ' : ' boat takes ') + p[0] * d + '. Send ' + (p[1] === 1 ? 'one!' : p[1] + ' of those!') }); at += p[1]; left -= p[0] * p[1] * d; }); return out; }
        if (r.kind === 'boat') return [r.start ? r.D - r.start * d + ' cars are left. A boat holds ' + d + '. One more can go!' : 'A boat needs ' + d + ' cars to be full. Send every full one.', { at: 99, say: r.left ? r.left + ' left. That is less than ' + d + ', so we stop.' : 'Nobody is left. The remainder is 0.' }];
        if (r.kind === 'scope') return ['10 boats take ' + 10 * d + ' cars. Go on until the pier is almost full.', { at: h * 10 + t, say: big(h * 100 + t * 10) + ' boats take ' + big((h * 100 + t * 10) * d) + '. ' + (o ? o * d + ' cars are left.' : 'Nobody is left!') }, o ? { at: 99, say: o * d + ' is ' + o + ' × ' + d + '. So ' + o + ' more boat' + (o > 1 ? 's.' : '.') } : { at: 99, say: 'So the ones place is 0.' }];
        return ['It is ' + d + ' deep. 10 wide holds ' + 10 * d + ' cars.', { at: t, say: t * 10 + ' wide holds ' + big(t * 10 * d) + '. ' + (r.D - t * 10 * d) + ' cars still wait.' }, { at: 99, say: d + ' × ' + o + ' = ' + d * o + '. So it is ' + t * 10 + ' + ' + o + ' wide.' }];
      },
      why: function (G) { var r = G.r, L = r.D - r.trap * r.d; return r.kind === 'share' ? 'Look at the dock: ' + big(L) + ' cars still wait.' + (Math.floor(r.ans / 10) % 10 === 0 ? ' Start with the trucks!' : '') : r.kind === 'fleet' ? big(L) + ' cars still wait. Try a bigger fleet first!' : r.kind === 'boat' ? L + ' cars are left. That fills another boat of ' + r.d + '!' : r.kind === 'scope' ? big(L) + ' cars are left. That still fills more boats!' : 'The ' + Math.floor(r.ans / 10) + ' means ' + Math.floor(r.ans / 10) + ' tens. Make that part ' + Math.floor(r.ans / 10) * 10 + ' wide!'; },
      steps: function (G, slip) {
        var r = G.r, q = slip ? r.trap : r.ans, out = [], add = function (id, n) { while (n > 0) { out.push({ tap: id, times: Math.min(20, n) }); n -= 20; } };
        if (r.kind === 'share') return deal(r, q);
        if (r.kind === 'fleet') { add('f100', Math.floor(q / 100)); add('f10', Math.floor(q / 10) % 10); add('f1', q % 10); return out; }
        if (r.kind === 'boat') { if (q < r.start) { add('back', r.start - q); return out; } add('ten', Math.floor((q - r.start) / 10)); add('send', (q - r.start) % 10); return out; }
        add('tMore', slip && r.kind === 'deck' && q < 10 ? 0 : Math.floor(q / 10)); add('oMore', q % 10); return out;
      },
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, k = r.kind, V = K.view(X, 0, 20, 100, 82, 3, true), toots = 0, last = '', nope = ['', 0], open1 = function () { return !X.won(); }, out = 0, hist = [], C = ['#e4572e', '#3b82c4', '#2f9e6e', '#b8569e', '#e0a100', '#5f6fd0', '#d9480f'];
        var flag = function () { return X.pick(); }, live = function () { return X.started() && !X.won(); }, left = function () { return r.D - d.n * r.d; };
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 70, h: 40, x: 50, y: 48, z: 13, label: 'The ferry horn', hand: [60, 52], onTap: function (n) { toots = n; sound('toot'); fx.boom(st, 'smoke', 65, 27, { n: 8 + n * 5 }); fx.shake(st, 0.5 * n); } });
        var keep = function () { hist.push(JSON.stringify([d.n, d.h, d.t, d.o, d.H, d.T, d.O])); }, back = function () { if (!hist.length) { sound('no'); return; } var v = JSON.parse(hist.pop()); d.n = v[0]; d.h = v[1]; d.t = v[2]; d.o = v[3]; if (k === 'share') { d.H = v[4]; d.T = v[5]; d.O = v[6]; } d.moved = hist.length > 0; out = 0; last = ''; sound('tick'); };

        // ---- share: three lots on the dock, d ferries on the sea
        var LOT = { h: [3, 32], t: [36.5, 30], o: [68, 29] }, SW = Math.min(25, 97 / r.d), fx0 = function (i) { return 50 + (i - (r.d - 1) / 2) * SW; };
        if (k === 'share') {
          var give = function (w) { var U = w.toUpperCase(); return function () { if (d[U] < r.d) { sound('no'); nope = [w, nope[1] + 1]; X.say(d[U] ? 'Only ' + d[U] + ' ' + NAMES[w] + ' for ' + r.d + ' ferries. ' + (w === 'o' ? '' : 'Unload!') : 'No ' + NAMES[w] + ' are waiting.'); return; } nope[0] = ''; keep(); d[U] -= r.d; d[w] += 1; d.n = d.h * 100 + d.t * 10 + d.o; d.moved = true; out = 0; last = w; sound(w === 'h' ? 'toot' : w === 't' ? 'ding' : 'pop'); for (var i = 0; i < r.d; i++) fx.fly(st, '', [LOT[w][0] + LOT[w][1] / 2, 78], [fx0(i), 50], { html: '<svg viewBox="0 0 12 6" style="width:100%">' + load(w, 6, 5.6, w === 'h' ? 11 : w === 't' ? 8 : 5) + '</svg>', size: 11, ms: 360 + i * 50, high: 10 }); }; };
          var open = function (w) { var U = w.toUpperCase(), N = w === 'h' ? 'T' : 'O'; return function () { if (!d[U]) { sound('no'); return; } keep(); d[U] -= 1; d[N] += 10; d.moved = true; out = 0; last = N; sound('chop'); fx.boom(st, 'dust', LOT[N.toLowerCase()][0] + 14, 82, { n: 16 }); fx.note(st, LOT[N.toLowerCase()][0] + 14, 80, '+10', '#fff3b0'); }; };
          ['h', 't', 'o'].forEach(function (w) { K.hot(X, 'deal' + w.toUpperCase(), LOT[w][0] + LOT[w][1] / 2, 82, LOT[w][1], 32, 'Give one ' + { h: 'hundred', t: 'ten', o: 'one' }[w] + ' to every ferry', give(w)); });
          X.key('brkH', '<span style="color:' + TONE.h + '">100</span> → 10 tens', 22, 38, false, 'Unload one hundred into ten tens', open('h'), 4.2, 107); X.key('brkT', '<span style="color:' + TONE.t + '">10</span> → 10 ones', 61, 36, false, 'Unload one ten into ten ones', open('t'), 4.2, 107); X.key('undo', '↩', 90, 14, false, 'Take the last move back', back, 5.4, 107);
          ['h', 't', 'o'].forEach(function (w) { var id = 'deal' + w.toUpperCase(); K.touch(st, { x: LOT[w][0], y: 66, w: LOT[w][1], h: 32, z: 11, on: open1, tap: id, up: id, down: id, left: id, right: id }); });
        }
        // ---- fleet: 100, 10 or 1 boats at a time
        if (k === 'fleet') {
          var sail = function (n) { return function () {
            if (!live()) return; X.wave += 1; X.say(X.askFor()); if (n * r.d > left()) { sound('no'); X.say(left() ? n + (n > 1 ? ' boats need ' : ' boat needs ') + big(n * r.d) + ' cars. Only ' + big(left()) + ' wait!' : 'Nobody is waiting!'); fx.shake(st, 0.7); return; }
            keep(); if (n === 100) d.h += 1; else if (n === 10) d.t += 1; else d.o += 1; d.n += n; d.moved = true; out = 0; last = String(n); sound(n > 1 ? 'toot' : 'pop'); fx.boom(st, 'splash', 26, 55, { n: 8 + Math.min(30, n) }); fx.note(st, 40, 40, '+' + n, '#fff3b0');
            for (var i = 0; i < (n === 100 ? 8 : n === 10 ? 4 : 1); i++) fx.fly(st, '', [14 + (i % 4) * 7, 50 + (i > 3 ? 5 : 0)], [84, 42], { html: '<svg viewBox="-16 -20 32 22" style="width:100%">' + ferry(0, 0, 30, C[i % 7]) + '</svg>', size: 10, ms: 900 + i * 90, high: 2 }); }; };
          st.zone({ id: 'sea', x: 2, y: 27, w: 96, h: 34, look: 'ghost', showLabel: false, label: 'The sea', layout: 'free', accepts: ['f100', 'f10', 'f1'], onDrop: function (sp) { sp.home(); sail(+sp.kind.slice(1))(); X.draw(); } }); st.zones.sea.el.style.boxShadow = 'none';
          [[100, 19, 32], [10, 50, 26], [1, 76, 21]].forEach(function (f) { var n = f[0], i, s = '', cols = n === 100 ? 10 : 5, rows = n === 100 ? 5 : 2; if (n === 100) for (i = 0; i < 50; i++) s += D.path('M' + (4.5 + (i % 10) * 5.1) + ' ' + (3.4 + Math.floor(i / 10) * 2.7) + 'h4.200l-1 1.700h-2.200z', C[Math.floor(i / 10)]); else if (n === 10) for (i = 0; i < 10; i++) s += ferry(10 + (i % 5) * 9, 8.6 + Math.floor(i / 5) * 7.4, 8.4, C[i % 5]); else s = ferry(20, 14, 21, C[0]);
            X.g(still(st.sprite({ id: 'f' + n, html: '<div class="lk-key" style="font-size:4.2cqw;padding-top:7cqw;align-items:end"><svg viewBox="0 0 ' + (n === 1 ? 40 : 56) + ' 18" style="position:absolute;left:0;right:0;top:.8cqw;width:100%;height:8cqw">' + s + '</svg><span>' + n + (n > 1 ? ' boats' : ' boat') + '</span></div>', w: f[2], h: 14.6, x: f[1], y: 109, z: 12, drag: true, kind: 'f' + n, label: 'Send ' + n + (n > 1 ? ' boats' : ' boat'), tap: function (sp) { st._pick(null); if (!sp.still()) return; sail(n)(); X.draw(); } }))); });
          X.key('undo', '↩', 93.4, 11, false, 'Call the last fleet back', back, 5, 109);
        }
        // ---- boat: only a full one sails
        if (k === 'boat') {
          var send = function (n) { return function () { if (left() < n * r.d) { sound('no'); X.say(n > 1 ? 'There are not enough cars for 10 boats.' : left() ? 'Not full! It has room for ' + (r.d - left()) + ' more.' : 'Nobody is left. All across!'); fx.shake(st, 0.6); return; } keep(); d.n += n; d.moved = true; out = 0; last = 'go'; sound('toot'); fx.fly(st, '', [38, 48], [120, 46], { html: '<svg viewBox="-16 -24 32 26" style="width:100%">' + ferry(0, 0, 30, C[(d.n - 1) % 7], flag()) + '</svg>', size: 34, ms: 800, high: 1 }); fx.boom(st, 'splash', 26, 56, { n: 18 }); fx.note(st, 82, 33, '+' + n, '#fff3b0'); }; };
          K.hot(X, 'send', 40, 45, 62, 30, 'Send the boat', send(1)); X.key('back', '↩ call one back', 27, 42, false, 'Call one boat back', function () { if (d.n < 1) { sound('no'); return; } d.n -= 1; d.moved = true; hist = []; out = 0; last = ''; sound('tick'); }, 4.2, 107); X.key('ten', 'send 10 boats', 73, 42, false, 'Send ten full boats', send(10), 4.4, 107);
          K.touch(st, { x: 6, y: 28, w: 88, h: 32, z: 11, on: open1, tap: function (a, b) { return a > 7 && a < 68 && b > 33 ? 'send' : null; }, right: 'send', left: 'back', up: 'send', down: 'back' });
        }
        // ---- scope and deck: a tens part and a ones part
        var x0 = k === 'deck' ? 8 : 7, L = 80, UU = L / r.D, zu = L / (10 * r.d), capT = Math.floor(r.D * 1.14 / (10 * r.d)), wide = k === 'deck' ? Math.min(82 / (r.ans + 8), 34 / r.d) : 0, by = k === 'deck' ? 53 - r.d * wide / 2 : 0;
        if (k === 'scope' || k === 'deck') {
          var step = function (w, v) { return function () { var n = d[w] + v; if (n < 0 || n > (w === 't' ? (k === 'deck' ? 9 : capT) : 9)) { sound('no'); return; } d[w] = n; d.n = d.t * 10 + d.o; d.moved = true; out = 0; last = w; sound(w === 't' ? 'ding' : 'pop'); }; }, un1 = k === 'deck' ? ' wide' : '';
          X.key('tLess', '− 10', 13, 20, false, 'Ten less', step('t', -1), 4.8, 107); X.key('tMore', '+ 10', 36, 22, true, 'Ten more', step('t', 1), 4.8, 107); X.key('oLess', '− 1', 63, 20, false, 'One less', step('o', -1), 4.8, 107); X.key('oMore', '+ 1', 86, 22, true, 'One more', step('o', 1), 4.8, 107);
          var set = function (w) { return function (v) { d[w] = v; d.n = d.t * 10 + d.o; d.moved = true; out = 0; last = w; sound(w === 't' ? 'ding' : 'tick'); X.say(X.askFor()); X.draw(); st.changed(); }; }, cl = function (v, b) { return Math.max(0, Math.min(b, v)); };
          if (k === 'scope') {
            K.touch(st, { x: 2, y: 30, w: 96, h: 27, z: 8, dir: 'h', on: live, at: function () { return [Math.min(95, x0 + d.t * 10 * r.d * UU), 45.4]; }, value: function () { return d.t; }, want: function (a) { return cl(Math.round((a - x0) / (10 * r.d * UU)), capT); }, set: set('t') });
            K.touch(st, { x: 2, y: 60, w: 96, h: 27, z: 8, dir: 'h', on: function () { return live() && r.D >= d.t * 10 * r.d; }, at: function () { return [x0 + d.o * r.d * zu, 70.6]; }, value: function () { return d.o; }, want: function (a) { return cl(Math.round((a - x0) / (r.d * zu)), 9); }, set: set('o') });
          } else {
            K.touch(st, { x: 2, y: 30, w: 96, h: 60, z: 8, dir: 'h', on: live, start: function (p) { grab = d.t && p[0] > x0 + d.t * 10 * wide - 1 ? 'o' : 't'; }, at: function () { return [Math.min(95, x0 + Math.max(d.n * wide, 6)), by + r.d * wide * (d.n ? 0.84 : 0.5)]; }, value: function () { return d.n; },
              want: function (a) { var n = (a - x0) / wide; if (grab === 't') return cl(Math.round(n / 10), 9) * 10 + d.o; return d.t * 10 + cl(Math.round(n - d.t * 10), 9); }, set: function (v) { var w = v - d.t * 10 === d.o ? '' : Math.floor(v / 10) !== d.t ? 't' : 'o'; d.t = Math.floor(v / 10); d.o = v % 10; d.n = v; d.moved = true; out = 0; last = w; sound(w === 't' ? 'ding' : 'tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
            var grab = 't';
          }
        }

        var sign = K.readout(X, k === 'share' ? 50 : k === 'fleet' ? 50 : k === 'boat' ? 82 : 50, k === 'share' ? 29.4 : k === 'fleet' ? 30.4 : k === 'boat' ? 37 : k === 'scope' ? 92.6 : 91.5, k === 'boat' ? 28 : k === 'share' ? 40 : 58, k === 'boat' ? 13 : 8.4);
        var plank = function (x, y, w, t, c, h, z) { return P.plank(x, y, w, h || 5.4, null) + K.txt(x, y + (z || 3.6) * 0.36, t, z || 3.6, c || '#4a2408'); };
        // the waiting cars as one long strip, true to scale
        var strip = function (x, y, w, n, h, scale) { var s = '', cw = Math.max(2.6, scale), m = Math.floor(w / cw), i; s += D.rect(x, y, w, h, '#7d8896', 1) + D.rect(x, y + h / 2 - 0.2, w, 0.4, '#ffffff', 0, 'opacity=".25"'); for (i = 0; i < m; i++) s += car(x + (i + 0.5) * w / m, y + h - 0.9, Math.min(4.4, w / m * 0.86), CARS[(i * 5 + 2) % 6]); return s; };
        return {
          draw: function () {
            var s = '', i, j, done = X.won(), on = X.started(), lab = X.teach >= 1 || X.help || done, w, w2;
            if (!on) { V.set('<g class="k-bob">' + ferry(48, 62, 58, C[0], X.step() > 0 ? flag() : '', '', toots > 0) + '</g>'); return; }
            if (k === 'share') {
              for (i = 0; i < r.d; i++) { var cx = fx0(i), fw = SW * 0.94, sc = fw / 30; s += '<g ' + (done ? 'class="fd-go" style="animation-delay:' + i * 0.12 + 's"' : 'class="k-bob" style="animation-delay:-' + i * 0.4 + 's"') + '>' + ferry(cx, 61, fw, C[i % 7], '', '', done);
                // what this ferry carries: trucks, buses, cars, and the number on its board
                var dx = cx - fw * 0.49, dw = fw * 0.6, rows = [['h', d.h], ['t', d.t], ['o', d.o]], ry = 61 - 6.6 * sc; for (j = 0; j < 3; j++) { var a = rows[j]; for (var q = 0; q < a[1]; q++) s += D.rect(dx + 0.3 + q * dw / 9, ry - 2.3 - (2 - j) * 2.7, dw / 9 - 0.25, 2.3, TONE[a[0]], 0.3); }
                var bw = fw * 0.92, t = [d.h, d.t, d.o], seen = d.h ? 0 : d.t ? 1 : 2; s += D.rect(cx - bw / 2, 35.6, bw, 8, '#fffaf0', 1.4, 'stroke="#c98a52" stroke-width=".5"'); for (j = seen; j < 3; j++) s += K.txt(cx + (j - (seen + 2) / 2) * Math.min(4.4, bw / 3.4), 41.8, t[j], Math.min(6.8, bw / 2.6), [TONE.h, TONE.t, TONE.o][j]); s += '</g>'; }
              [['h', d.H], ['t', d.T], ['o', d.O]].forEach(function (a) { var z = LOT[a[0]], F = fit(Math.max(4, a[1]), z[1] - 2, 23.6, { h: 0.46, t: 0.58, o: 0.62 }[a[0]], { h: 14, t: 11, o: 8 }[a[0]]), cols = F.cols, cw = F.w, rh = F.h, iw = cw * 0.9, can = a[1] >= r.d, max = 160;
                s += '<g ' + (nope[0] === a[0] ? 'class="k-shake" data-n="' + nope[1] + '"' : '') + '>' + D.rect(z[0], 66.4, z[1], 32, '#7d8896', 1.6, 'stroke="' + (can ? TONE[a[0]] : '#ffffff') + '" stroke-width="' + (can ? 0.9 : 0.4) + '"') + D.rect(z[0] + 0.8, 67.2, z[1] - 1.6, 6, '#fffaf0', 1.1) + K.txt(z[0] + z[1] / 2, 71.700, a[1] + ' ' + (a[1] === 1 ? NAMES[a[0]].slice(0, -1) : NAMES[a[0]]), 4.200, TONE[a[0]]);
                for (i = 0; i < Math.min(max, a[1]); i++) s += load(a[0], z[0] + 1 + (i % cols + 0.5) * cw, 73.900 + (Math.floor(i / cols) + 1) * rh, iw, last === a[0].toUpperCase() && i >= a[1] - 10 && !fx.calm ? 'class="k-pop" style="animation-delay:' + (i - a[1] + 10) * 0.03 + 's"' : ''); s += '</g>'; });
            } else if (k === 'fleet') {
              s += D.oval(86, 57, 13, 4, '#e8d59a') + D.oval(86, 56, 12, 3.4, '#8ecb7a') + P.tree(94, 56, 0.6) + P.tree(78, 56, 0.5); var isle = Math.min(16, Math.ceil(d.n * r.d / r.D * 16)); for (i = 0; i < isle; i++) s += car(78 + (i % 5) * 3.7, 52.6 + Math.floor(i / 5) * 1.9, 3.4, CARS[i % 6]);
              if (done) for (i = 0; i < 5; i++) s += '<g class="k-bob" style="animation-delay:-' + i * 0.4 + 's">' + ferry(9 + i * 14, 47 + (i % 2) * 9, 14, C[i], i === 2 ? flag() : '', '', true) + '</g>'; else s += '<g class="k-bob">' + ferry(17, 60, 26, C[0], flag()) + '</g>';
              // the line of waiting cars, true to scale, then the captain's log
              w = left() * 92 / r.D; s += D.rect(4, 64.6, 92, 6.4, 'rgba(60,30,10,.28)', 1.4); if (w > 0.4) s += strip(4, 64.6, w, left(), 6.4, 3.6); s += plank(50, 62.4, 40, left() ? big(left()) + ' cars wait' : 'Nobody waits!', '#4a2408', 5.4, 4);
              s += D.rect(4, 73, 92, 25.4, '#fffaf0', 2, 'stroke="#c98a52" stroke-width=".7"') + D.line(50, 74.6, 50, 97, '#e0c39a', 0.5) + K.txt(27, 78, 'boats', 3.5, '#8a5528') + K.txt(73, 78, 'cars taken', 3.5, '#8a5528');
              [[100, d.h, TONE.h], [10, d.t, TONE.t], [1, d.o, TONE.o]].filter(function (a) { return a[1]; }).forEach(function (a, z) { s += K.txt(27, 83.4 + z * 5.5, a[0] * a[1], 5, a[2]) + K.txt(73, 83.4 + z * 5.5, big(a[0] * a[1] * r.d), 5, a[2]); }); if (!d.n) s += K.txt(27, 88, '?', 8, '#d8bd97') + K.txt(73, 88, '?', 8, '#d8bd97');
            } else if (k === 'boat') {
              var lf = left(), seats = Math.min(lf, r.d), full = lf >= r.d, bw2 = 58, pitch = 36 / Math.ceil(r.d / (r.d > 5 ? 2 : 1)), rw = r.d > 5 ? 2 : 1, per = Math.ceil(r.d / rw), cwid = Math.min(9, pitch * 0.9);
              for (i = 0; i < Math.min(30, d.n); i++) s += D.path('M' + (7 + (i % 15) * 4) + ' ' + (32.6 - Math.floor(i / 15) * 2.6) + 'h3l-.8 1.300h-1.400z', C[i % 7]);
              s += '<g class="' + (full || done ? 'k-bob' : '') + '">' + ferry(37, 60, bw2, C[d.n % 7], '', '', full); for (i = 0; i < r.d; i++) { var sx = 9.4 + (i % per + 0.5) * pitch, sy = 47.2 - Math.floor(i / per) * 6.4; s += D.rect(sx - cwid / 2, sy - 5.2, cwid, 5.4, i < seats ? 'rgba(255,255,255,.35)' : 'rgba(255,255,255,.55)', 0.8, 'stroke="' + (i < seats ? '#ffffff' : '#c2410c') + '" stroke-width=".45" stroke-dasharray="' + (i < seats ? 'none' : '1.2 .9') + '"'); if (i < seats) s += car(sx, sy - 0.4, cwid * 0.88, CARS[(d.n * r.d + i) % 6], last === 'go' && !fx.calm ? 'class="k-pop" style="animation-delay:' + (0.25 + i * 0.04) + 's"' : ''); } s += '</g>';
              s += D.text(37, 59, full ? 'full: ' + r.d : seats + ' of ' + r.d + ' seats', 4.2, '#ffffff', 'middle', P.dark(C[d.n % 7], 0.4));
              // the rest of the cars on the dock
              var rest = Math.max(0, lf - r.d), B2 = fit(Math.max(8, rest), 92, 26.4, 0.62, 9), cols = B2.cols, cs = B2.w; s += D.rect(3, 64, 94, 34.6, '#7d8896', 1.8, 'stroke="#ffffff" stroke-width=".4"') + D.rect(3.8, 64.800, 92.400, 5.600, '#fffaf0', 1.200) + K.txt(50, 69, rest ? rest + (rest === 1 ? ' more car waits on the dock' : ' more cars wait on the dock') : 'No more cars on the dock', 3.9, '#4a2408'); for (i = 0; i < rest; i++) s += car(4 + (i % cols + 0.5) * cs, 71 + (Math.floor(i / cols) + 1) * B2.h, cs * 0.84, CARS[(d.n * r.d + r.d + i) % 6]);
            } else if (k === 'scope') {
              var over = d.t * 10 * r.d > r.D, bl = 10 * r.d * UU, rem = r.D - d.t * 10 * r.d;
              s += D.rect(x0 - 2, 40.4, 93, 9.8, '#a86b38', 1.4) + D.rect(x0 - 2, 40.4, 93, 1.4, '#e9b27a', 0.7) + strip(x0, 42, L, r.D, 6.8, 3.4) + D.line(x0 + L, 38, x0 + L, 51, '#c2410c', 0.9) + D.text(x0 + L + 1, 36.6, big(r.D) + ' cars', 4, '#c2410c', 'end');
              for (i = 0; i < d.t; i++) s += D.rect(x0 + i * bl + 0.15, 42, bl - 0.3, 6.8, (i + 1) * 10 * r.d > r.D ? '#fa5252' : i % 2 ? '#4dabf7' : '#228be6', 0.6, 'opacity=".9"' + (i === d.t - 1 && last === 't' && !fx.calm ? ' class="k-pop"' : '')) + (bl > 7 ? K.txt(x0 + (i + 0.5) * bl, 46.9, (i + 1) * 10, 4, '#ffffff') : i % 5 === 4 ? K.txt(x0 + (i + 1) * bl - 0.6, 46.9, (i + 1) * 10, 3.8, '#ffffff', 'end') : '');
              if (!over) s += D.poly([[x0 + d.t * bl, 50.2], [Math.max(x0 + d.t * bl + 0.6, x0 + L), 50.2], [x0 + Math.min(L, rem * zu) + 1, 66], [x0 - 1, 66]], '#fff3b0', 'opacity=".5"');
              s += plank(28, 55, 48, d.t * 10 + ' boats: ' + big(d.t * 10 * r.d) + ' cars', '#0d3f78', 5.8, 4) + D.text(96, 56.4, over ? 'Too many!' : big(rem) + ' left', 4.6, over ? '#c92a2a' : '#4a2408', 'end');
              if (!over) {
                // the spyglass zooms in on what is left: here the whole bar is only ten boats long
                w = Math.min(L, rem * zu); var more = rem > 10 * r.d, r2 = rem - d.o * r.d; s += D.rect(x0 - 3, 62.6, L + 10, 16, '#c98a2b', 8) + D.rect(x0 - 1.6, 64, L + 7.2, 13.2, '#fffaf0', 6.6) + D.circ(x0 + L + 7, 70.6, 3.6, '#a86b20') + D.rect(x0, 66.4, L, 8.4, '#e6d3b3', 0.8);
                if (w > 0.3) s += strip(x0, 66.4, w, rem, 8.4, 5);
                for (i = 0; i < d.o; i++) s += D.rect(x0 + i * r.d * zu + 0.2, 66.4, r.d * zu - 0.4, 8.4, (i + 1) * r.d > rem ? '#fa5252' : i % 2 ? '#51cf66' : '#2f9e44', 0.7, 'opacity=".9"' + (i === d.o - 1 && last === 'o' && !fx.calm ? ' class="k-pop"' : '')) + K.txt(x0 + (i + 0.5) * r.d * zu, 72.4, i + 1, 5, '#ffffff');
                s += plank(28, 83.4, 48, d.o + (d.o === 1 ? ' boat: ' : ' boats: ') + d.o * r.d + ' cars', '#14532d', 5.8, 4) + D.text(96, 84.8, more ? 'over 10 boats!' : r2 < 0 ? 'Too many!' : r2 + ' left', 4.6, more || r2 < 0 ? '#c92a2a' : '#4a2408', 'end');
              }
              if (done) for (i = 0; i < 4; i++) s += '<g class="fd-go" style="animation-delay:' + i * 0.15 + 's">' + ferry(16 + i * 22, 40, 18, C[i], i === 0 ? flag() : '', '', true) + '</g>'; else s += '<g class="k-bob">' + ferry(out ? 11 : Math.min(55, Math.max(12, x0 + d.t * bl - 8)), 40, 16, C[0], flag()) + '</g>';
            } else {
              var H = r.d * wide, tw = d.t * 10 * wide, ow = d.o * wide, got = d.n * r.d, fits = got === r.D; w = r.ans * wide;
              s += '<g class="' + (done ? 'fd-go' : '') + '">' + D.path('M' + (x0 - 3) + ' ' + (by - 1.6) + 'h' + (Math.max(6, d.n * wide) + 4) + 'q3.600 ' + (H / 2 + 1.6) + ' 0 ' + (H + 3.2) + 'h' + -(Math.max(6, d.n * wide) + 4) + 'z', '#8a5528', 'stroke="#5e3818" stroke-width=".7"');
              if (d.t) { s += D.rect(x0, by, tw, H, '#ffc58f', 0.6); for (i = 0; i < d.t; i++) s += D.rect(x0 + i * 10 * wide + 0.2, by + 0.2, 10 * wide - 0.4, H - 0.4, i % 2 ? '#ffb16e' : '#ffc58f', 0.5, i === d.t - 1 && last === 't' && !fx.calm ? 'class="k-pop"' : ''); } if (d.o) s += D.rect(x0 + tw + 0.3, by, ow - 0.3, H, '#a5e3b4', 0.6, last === 'o' && !fx.calm ? 'class="k-pop"' : '');
              for (i = 1; i < r.d; i++) s += D.line(x0, by + i * wide, x0 + d.n * wide, by + i * wide, '#7a4a2a', 0.12, 'opacity=".55"'); for (i = 1; i < d.n; i++) s += D.line(x0 + i * wide, by, x0 + i * wide, by + H, '#7a4a2a', i % 10 ? 0.12 : 0.4, 'opacity=".55"');
              if (done) for (i = 0; i < 60; i++) s += car(x0 + 1 + ((i * 37) % 97) / 100 * (w - 2) + 0.6, by + 2.4 + ((i * 53) % 89) / 89 * (H - 3), 3, CARS[i % 6]);
              if (d.t) s += D.text(x0 + tw / 2, by - 3, d.t * 10, 4.8, TONE.h) + (tw > 11 ? D.text(x0 + tw / 2, by + H / 2 + 2, big(d.t * 10 * r.d), 6, '#8a3a06') : ''); if (d.o) s += D.text(x0 + tw + ow / 2, by - 3, d.o, 4.8, TONE.o) + (ow > 7 ? D.text(x0 + tw + ow / 2, by + H / 2 + 2, d.o * r.d, ow > 11 ? 5 : 3.8, '#1c5a30') : D.text(x0 + tw + ow + 2, by + H + 6.4, d.o * r.d, 4.6, '#1c5a30', 'end'));
              s += D.text(x0 - 3.6, by + H / 2 + 1.8, r.d, 5, '#4a2408') + '</g>' + D.rect(4, 76.600, 92, 6.8, 'rgba(255,255,255,.2)', 1.4) + (left() > 0 ? strip(4, 76.600, left() * 92 / r.D, left(), 6.8, 4) : '') + plank(50, 74.4, 40, left() > 0 ? big(left()) + ' cars wait' : left() < 0 ? -left() + ' empty seats' : 'Nobody waits!', '#4a2408', 5.4, 4) + (X.teach >= 2 && !fits ? D.rect(x0, by, w, H, 'none', 0.8, 'stroke="#fffaf0" stroke-width=".8" stroke-dasharray="2 1.5"') : '');
              if (!d.n) s += D.text(x0 + 16, by + H / 2 + 1.8, '⟵ ' + r.d + ' rows deep', 4.4, '#ffffff', 'start', '#5e3818');
            }
            if (out && !done) { var hx = k === 'scope' ? 42 : 50; s += '<g class="k-shake">' + D.text(hx, k === 'deck' ? 69 : k === 'scope' ? 34 : k === 'boat' ? 95 : k === 'share' ? 63.6 : 56, k === 'share' ? 'HONK! ' + big(left()) + ' cars wait!' : left() > 0 ? 'HONK! ' + big(left()) + ' left!' : 'Empty seats!', 5.4, '#c92a2a') + '</g>'; }
            V.set('<style>.fd-go{animation:fdgo 2.6s ease-in 1s both}@keyframes fdgo{0%{transform:none}100%{transform:translate(130px,-2px)}}</style>' + s);
            if (k === 'share') sign.set(d.n ? r.d + ' × ' + d.n + ' = ' + big(d.n * r.d) : big(r.D) + ' ÷ ' + r.d + ' = ?', '', 4.4); else if (k === 'fleet') sign.set(d.n + (d.n === 1 ? ' boat' : ' boats') + (lab && d.n ? ' × ' + r.d + ' = ' + big(d.n * r.d) : ''), '', 4.4); else if (k === 'boat') sign.set(d.n + (d.n === 1 ? ' boat' : ' boats'), left() + (left() >= r.d ? ' cars to go' : ' left over'), 5.4); else if (k === 'scope') sign.set(d.t * 10 + ' + ' + d.o + ' = ' + d.n + ' boats', '', 4.6); else sign.set(r.d + ' × ' + d.n + ' = ' + big(d.n * r.d), left() ? '' : 'Every car fits!', 5);
          },
          point: function () {
            var stuck = k === 'share' && X.teach === 1 && d.n > 0 && (d.H ? d.H < r.d : d.T > 0 && d.T < r.d); if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved) || stuck) || out) return null;
            if (k === 'share') return d.H >= r.d ? [18, 84] : d.H ? [22, 112] : d.T >= r.d ? [51, 84] : d.T ? [61, 112] : d.O >= r.d ? [82, 84] : null;
            if (k === 'fleet') return left() >= 100 * r.d ? [19, 113] : left() >= 10 * r.d ? [50, 113] : left() >= r.d ? [76, 113] : null;
            if (k === 'boat') return left() >= 10 * r.d ? [73, 112] : left() >= r.d ? [42, 50] : null;
            var T1 = Math.floor(r.ans / 10); return d.t < T1 ? (d.moved ? [37, 112] : k === 'scope' ? [x0 + 6, 47] : [x0 + 10 * wide * T1, by + r.d * wide / 2 + 2]) : d.t > T1 ? [14, 112] : d.o < r.ans % 10 ? [87, 112] : d.o > r.ans % 10 ? [64, 112] : null;
          },
          miss: function () { out = 1; sound('toot'); fx.shake(st, 1.2); X.say(left() > 0 ? (k === 'boat' ? left() + ' cars are left. Can one more boat fill up?' : 'Beep beep! ' + big(left()) + ' cars are still here.') : 'Some seats are empty. That is too many!'); X.later(4400, function () { out = 0; X.say(X.askFor()); }); },
          win: function () { sound('toot'); X.say(['Toot toot! All across!', 'Smooth sailing, captain!', 'The gulls salute you!', 'Not one car left waiting!', 'Best captain in the harbor!'][k === 'boat' && r.left ? 1 : X.index % 5]); fx.boom(st, 'splash', 30, 58, { n: 30 }); fx.boom(st, 'splash', 70, 58, { n: 30 }); X.sk.after(700, function () { fx.boom(st, 'firework', 30, 36, {}); fx.boom(st, 'firework', 72, 32, {}); }); if (X.index === X.total - 1) fx.finale(X, ['#ffd43b', '#4dabf7', '#ffffff']); }
        };
      }
    });
  });
})();
