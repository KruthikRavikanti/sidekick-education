/* Sidekick game shell: souprace. The Great Soup Race: cherry tomatoes and friends row cucumber boats through a giant bowl of soup, with spoons. Olga the onion cries at every race. It sits on core.js, look.js, pieces.js.
   Rowers sit two by two, one on the left and one on the right. Two sides alike: straight ahead. One side has more: the boat turns in circles.
     kind: 'drum', crews: [14, 9, 7]       3 or 4 boats, 3 to 20 rowers each. Put a drum on every ODD boat: the one who has no partner plays it. Then the race starts.
                                           An odd boat with no drum turns in circles. On an even boat nobody is free for the drum, and it plops into the soup.
                                           The trap makes itself: 14 is 7 pairs, 7 is odd, so 14 must be odd too (and 9 is 4 pairs, so even)
     kind: 'deal', n: 10                   a crew of 10. Drop them into the boat one by one, left, right, left, right, so both sides grow together. Then put out their spoons: 10 = 5 + 5
     kind: 'join', from: 12, n: 18         12 sit in the boat already, 6 more hop in. Then the spoons for all of them: 18 = 9 + 9
     kind: 'sides', n: 14                  the spoons come first: 14 = 7 + 7. Then the crew hops in by itself, left, right, left, right, one for every spoon
     kind: 'call', each: 8                 the spoons lie there, 8 + 8. Call the crew for them: 16. Even n from 4 to 20 everywhere.
                                           The trap makes itself: 14 spoons on each side (or a crew of 8 for 8 + 8). A spoon with no rower goes to a crying onion, and they cry the boat full, glug
   Round keys: kind, crews, n, from, each; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), snacks (six emoji), soup ('corn' or 'beet'), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#4a2b3f', BASE = 92, U = 3, soup = 'corn';
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, f2 = function (v) { return Math.round(v * 100) / 100; };
  var SOUPS = { corn: ['#fff1b8', '#ffd76a', '#f3b63c', '#4fa8c9', '#2f7fa8'], beet: ['#ffb3cf', '#ef6f9f', '#c9447a', '#5a5fae', '#3c3f86'] };
  var VEG = ['#e8402f', '#4c62d6', '#ff8a1f', '#a04bc0'];

  // ---- Olga the onion, about 14 wide, her middle at (x, y). She always cries a little
  var onion = function (x, y, s, mood, more) {
    var g = P.grad(['#f7d6ef', '#c878b8', '#8f4688'], 'ball'), wow = mood === 'wow', yay = mood === 'yay', t = g.def;
    t += D.path('M-1 -7q-2 -5 -4.500 -6M0 -7q0 -5 .5 -7.500M1 -7q2 -4 4.500 -5', 'none', 'stroke="#5fae4a" stroke-width="1.300"') + D.path('M0 -8.500Q1.500 -6.500 4.500 -4.500 8.500 -1.500 7 3 5 7 0 7T-7 3Q-8.500 -1.500 -4.500 -4.500 -1.500 -6.500 0 -8.500z', g.url, 'stroke="#7a3772" stroke-width=".5"') + D.path('M-3 -4.500q-3.500 4 -1.500 10M3 -4.500q3.500 4 1.500 10', 'none', 'stroke="#ffffff" stroke-width=".5" opacity=".5"');
    [-2.300, 2.300].forEach(function (e) { t += yay ? D.path('M' + (e - 1.200) + ' -.2q1.200 -1.700 2.400 0', 'none', 'stroke="#4a1f45" stroke-width=".7"') : D.circ(e, -0.300, wow ? 1.900 : 1.600, '#ffffff', 'stroke="#7a3772" stroke-width=".3"') + D.circ(e, 0, wow ? 0.700 : 0.900, '#3a1836'); t += D.path('M' + (e * 1.500) + ' 1.200q-1 1.800 0 2.400 1 -.6 0 -2.400z', '#7fd4ff', 'stroke="#3f9fd0" stroke-width=".2"'); });
    return P.at(x, y, s, '<g ' + (more || '') + '>' + t + (wow ? D.oval(0, 3.600, 1, 1.300, '#5a1f4a') : D.path('M-1.900 2.700q1.900 ' + (yay ? 3.200 : 1.700) + ' 3.800 0' + (yay ? 'z' : ''), yay ? '#5a1f4a' : 'none', 'stroke="#5a1f4a" stroke-width=".6"')) + '</g>');
  };
  var drum = function (x, y, s, more) { var g = P.grad(['#ff8a7a', '#d92f3f']); return P.at(x, y, s, '<g ' + (more || '') + '>' + g.def + D.path('M-4 -2v4.500q4 2.500 8 0v-4.500z', g.url, 'stroke="#8f1c2c" stroke-width=".5"') + D.path('M-4 -1l2 4.200 2 -3.400 2 3.400 2 -4.200', 'none', 'stroke="#ffe27a" stroke-width=".7"') + D.oval(0, -2, 4, 1.700, '#fff6e2', 'stroke="#8f1c2c" stroke-width=".5"') + '</g>'); };
  // a round rower with a face, seen a little from above
  var rower = function (x, y, r, c, lit) { return (lit ? D.circ(x, y, r * 1.750, '#ffe14d', 'class="k-glow"') : '') + D.circ(x, y, r, c, 'stroke="' + P.dark(c, 0.350) + '" stroke-width=".3"') + D.circ(x - r * 0.360, y - r * 0.100, r * 0.200, '#ffffff') + D.circ(x + r * 0.360, y - r * 0.100, r * 0.200, '#ffffff') + D.path('M' + f2(x - r * 0.350) + ' ' + f2(y + r * 0.350) + 'q' + f2(r * 0.350) + ' ' + f2(r * 0.350) + ' ' + f2(r * 0.700) + ' 0', 'none', 'stroke="#ffffff" stroke-width=".25"') + D.oval(x, y - r * 0.950, r * 0.450, r * 0.200, '#4f9f3f'); };
  var spoon = function (x, y, k, a, len) { var ex = x + k * len, ey = y + a; return D.line(x, y, ex, ey, '#8f98b0', 0.600) + D.oval(ex + k * 0.700, ey, 1.300, 0.850, '#dfe5f2', 'stroke="#6b7487" stroke-width=".3"'); };
  /* ---- a cucumber boat, seen from above, its back end at (x, y). o: tall (benches), l, r (rowers on each side), c (their color), h (half as wide), t (how the spoons are held now),
          drum, hide (nobody in it yet), mark (paint the one with no partner), turn (degrees), bow (a snack on the front), more */
  var boat = function (x, y, o) {
    var h = o.h || 5.600, L = o.tall * U + 8, g = P.grad(['#4f9f3f', '#2f7a34'], 'side'), px = h * 0.480, i, s = g.def, n = Math.max(o.l, o.r), pair = Math.min(o.l, o.r), at = function (k) { return y - 4.500 - k * U; }, hull = function (w, a, b) { return 'M' + f2(x - w) + ' ' + f2(y - 4 - a) + 'Q' + f2(x - w * 1.150) + ' ' + f2(y - L * 0.620) + ' ' + x + ' ' + f2(y - L + b) + 'Q' + f2(x + w * 1.150) + ' ' + f2(y - L * 0.620) + ' ' + f2(x + w) + ' ' + f2(y - 4 - a) + 'Q' + f2(x + w * 0.900) + ' ' + f2(y - a) + ' ' + x + ' ' + f2(y - a) + 'T' + f2(x - w) + ' ' + f2(y - 4 - a) + 'z'; };
    s += D.path(hull(h + 1.200, -0.800, -0.800), 'rgba(255,255,255,.55)') + D.path(hull(h, 0, 0), g.url, 'stroke="#1f5a28" stroke-width=".5"') + D.path(hull(h * 0.800, 1.200, 2.200), '#d9f0b4', 'stroke="#a9d17c" stroke-width=".5"');
    for (i = 0; i < o.tall; i++) s += D.line(x - h * 0.720, at(i) + 0.900, x + h * 0.720, at(i) + 0.900, '#a9d17c', 0.700);
    if (!o.hide) for (i = 0; i < n; i++) { var a = (o.t == null ? 0 : Math.sin(o.t) * 1.800), out = i >= o.tall; [[-1, o.l], [1, o.r]].forEach(function (q) { if (i >= q[1]) return; var lone = i >= pair, free = lone && o.drum, rx = free ? x : x + q[0] * px + (out ? q[0] * (4 + (i * 7) % 6) : 0), ry = at(i) + (out ? 2 : 0); if (!free && !out) s += spoon(x + q[0] * h * 0.800, ry, q[0], a, h * 0.650); s += rower(rx, ry, 1.380 * (h > 7 ? 1.080 : 1), o.c, lone && o.mark); }); }
    if (o.drum) s += drum(x, y - L + 4.400, 0.720, o.t == null ? '' : 'class="k-bob"'); if (o.bow) s += D.pic(o.bow, x, y - L + (o.drum ? -1.500 : 2.600), 4.600);
    return '<g ' + (o.more || '') + (o.turn ? ' transform="rotate(' + f2(o.turn) + ' ' + x + ' ' + f2(y - L / 2) + ')"' : '') + '>' + s + '</g>';
  };

  K.look('souprace', { world: 'none|none|0||wood|1', host: '🧅', fx: 'splash', face: function (mood) { return '<circle cx="50" cy="50" r="47" fill="' + SOUPS[soup][1] + '"/>' + P.at(50, 56, 4.600, onion(0, 0, 1, mood === 'yay' ? 'yay' : mood === 'oh' ? 'wow' : 'happy')) + '<circle cx="50" cy="50" r="47" fill="none" stroke="#ffffff" stroke-width="4"/>'; }, art: function (p) {
    var T = p.T, t = p.top, c = SOUPS[soup], n = P.grad([c[0], c[1], c[2]]), m = P.grad([c[3], c[4]]), s = n.def + m.def + D.rect(0, 0, 100, T, m.url), i, j;
    for (i = 0; i < 9; i++) for (j = 0; j < 6; j++) if ((i + j) % 2) s += D.rect(i * 12 - 4, j * 10 - 4, 12, 10, '#ffffff', 0, 'opacity=".12"');
    s += D.pic('🧂', 9, t + 2, 9) + D.pic('🍞', 24, t - 1, 10);
    // the rim of the bowl, far wider than the picture, then the soup with oil rings, herbs and bread islands
    s += D.path('M-10 ' + (t + 30) + 'Q50 ' + (t - 4) + ' 110 ' + (t + 30) + 'V' + T + 'H-10z', '#fffaf0', 'stroke="#d9c7a8" stroke-width=".8"') + D.path('M-10 ' + (t + 34) + 'Q50 ' + (t + 1) + ' 110 ' + (t + 34) + 'V' + T + 'H-10z', '#7fb7d6') + D.path('M-10 ' + (t + 36.500) + 'Q50 ' + (t + 4) + ' 110 ' + (t + 36.500) + 'V' + T + 'H-10z', n.url);
    for (i = 0; i < 16; i++) { var x = (i * 37 + 6) % 100, y = t + 32 + (i * 29) % 86; s += D.oval(x, y, 1.600 + (i % 3) * 1.200, 0.900 + (i % 3) * 0.600, 'none', 'stroke="#ffffff" stroke-width=".5" opacity=".55"'); if (i % 3 === 0) s += D.path('M' + (x + 4) + ' ' + y + 'q1.500 -1.800 3 0 -1.500 1.600 -3 0z', '#5fae4a', 'opacity=".8"'); }
    [[4, t + 58], [97, t + 66], [3, t + 92], [98, t + 96]].forEach(function (q) { s += D.rect(q[0] - 3.500, q[1] - 3, 7, 6, '#d99a4e', 1.300, 'stroke="#a86a2a" stroke-width=".5" transform="rotate(' + (q[1] % 30 - 15) + ' ' + q[0] + ' ' + q[1] + ')"') + D.circ(q[0] - 1, q[1] - 0.500, 0.500, '#a86a2a') + D.circ(q[0] + 1.300, q[1] + 1, 0.400, '#a86a2a'); }); return s;
  } });

  var KIND = {}, odd = function (n) { return n % 2 === 1; }, half = function (n) { return Math.floor(n / 2); }, same = function (a, b) { return a.every(function (v, i) { return !!v === !!b[i]; }); }, list = function (l) { return l.length < 2 ? String(l[0]) : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1]; };
  // -------------------------------------------------------------------- which ones are odd?
  KIND.drum = {
    read: function (r, o, no) { r.v = o.crews || []; if ([3, 4].indexOf(r.v.length) < 0 || !r.v.every(function (n) { return int(n, 3, 20); }) || r.v.some(function (n, i) { return r.v.indexOf(n) !== i; })) no('needs `crews`: 3 or 4 different numbers from 3 to 20'); r.odd = r.v.map(odd); r.slip = r.v.map(function (n) { return odd(half(n)); }); var k = r.odd.filter(Boolean).length; if (!k || k === r.v.length) no('needs odd numbers and even ones'); if (same(r.odd, r.slip) || !r.slip.some(Boolean)) no('needs an even number with an odd half, such as 6, 10, 14 or 18'); },
    data: function (r) { return { b: r.v.map(function () { return 0; }) }; }, say: 'Put a drum on every odd boat. Then race!', ask: function () { return 'Which crews are odd? The one left over plays the drum!'; }, action: 'Ready, set, row!',
    win: function (r) { var l = r.v.filter(odd); return list(l) + (l.length > 1 ? ' are' : ' is') + ' odd: one rower has no partner.'; },
    why: function (r) { var n = r.v.filter(function (v) { return !odd(v) && odd(half(v)); })[0]; return n ? n + ' makes ' + half(n) + ' pairs, and nobody is left over. That is even!' : 'Do not look at how many pairs. Is one rower left over?'; },
    tell: function (r, d) { if (same(d.b, r.slip)) return null; for (var i = 0; i < r.v.length; i++) if (!!d.b[i] !== r.odd[i]) return r.v[i] + ': ' + half(r.v[i]) + (half(r.v[i]) === 1 ? ' pair' : ' pairs') + (r.odd[i] ? ' and one left over. That is odd.' : ', nobody left over. That is even.'); return null; },
    how: function () { return ['Rowers sit in pairs. Odd: one is left over.', { at: 1, say: 'Pull a drum onto that boat.' }]; },
    lesson: function (r) { var at = 0, out = ['Put the rowers in pairs. Is one left over?']; r.v.forEach(function (n) { if (odd(n)) { at += 1; if (out.length < 3) out.push({ at: at, say: n + ': ' + half(n) + ' pairs and 1 left over. Odd!' }); } }); var e = r.v.filter(function (n) { return !odd(n); })[0]; return out.concat([{ at: at, say: e + ': ' + half(e) + ' pairs, none left over. Even.' }]); },
    steps: function (r, slip) { return (slip ? r.slip : r.odd).map(function (v, i) { return v ? { tap: 's' + i } : null; }).filter(Boolean); }, check: function (r, d) { return same(d.b, r.odd); }, trap: function (r, d) { return same(d.b, r.slip); }, ready: function (r, d) { return d.b.some(Boolean); }
  };
  // -------------------------------------------------------------------- 14 = 7 + 7, four ways to meet it
  var hop = function (L, R, q) { var o = []; while (q-- > 0) { if (L <= R) { L += 1; o.push({ tap: 'sL' }); } else { R += 1; o.push({ tap: 'sR' }); } } while (L > R + 1) { L -= 1; R += 1; o.push({ tap: 'sR' }); } while (R > L + 1) { R -= 1; L += 1; o.push({ tap: 'sL' }); } return o; };
  var turnTo = function (now, v, up, down) { return now === v ? [] : [{ tap: now < v ? up : down, times: Math.abs(v - now) }]; };
  var spoons = function (more) {
    return Object.assign({
      action: 'Ready, set, row!', data: function (r) { return { L: 0, R: 0, q: r.n, l: 0, r: 0 }; }, win: function (r) { return r.n + ' = ' + r.ans + ' + ' + r.ans + '. Straight ahead!'; },
      why: function (r) { return r.n + ' is the whole crew, both sides together. ' + r.n + ' + ' + r.n + ' is ' + 2 * r.n + ' spoons!'; },
      tell: function (r, d) { if (d.l === r.n && d.r === r.n) return null; if (r.kind !== 'sides' && d.L !== d.R) return d.L + ' rowers left, ' + d.R + ' right. Both sides must be the same.'; if (d.l !== d.r) return d.l + ' and ' + d.r + ' are not the same. Both sides must be alike.'; return d.l + ' + ' + d.r + ' is ' + (d.l + d.r) + '. This crew has ' + r.n + '.'; },
      steps: function (r, slip) { var d = r.live || {}, v = slip ? r.n : r.ans; return (r.kind !== 'sides' || (d.help && d.q) ? hop(d.L || 0, d.R || 0, d.q == null ? r.n : d.q) : []).concat(turnTo(d.l || 0, v, 'uL', 'dL'), turnTo(d.r || 0, v, 'uR', 'dR')); },
      check: function (r, d) { return d.l === r.ans && d.r === r.ans && (r.kind === 'sides' || (d.q === 0 && d.L === d.R)); }, trap: function (r, d) { return d.l === r.n && d.r === r.n; }, ready: function (r, d) { return d.l > 0 && d.r > 0 && (r.kind === 'sides' || d.q === 0); }
    }, more);
  };
  var evenN = function (r, o, no, top) { r.n = o.n; if (!int(o.n, 4, top) || odd(o.n)) no('needs an even `n` from 4 to ' + top); r.ans = o.n / 2; };
  KIND.deal = spoons({
    read: function (r, o, no) { evenN(r, o, no, 20); }, say: 'First the crew, one by one. Then their spoons.', ask: function (r) { return r.sit ? 'One spoon for each rower. How many left, how many right?' : 'A crew of ' + r.n + '! Drop them in: one left, one right.'; },
    how: function (r) { return ['One left, one right. Both sides grow together.', { at: r.n, say: 'Now pull out a spoon for each rower.' }]; },
    lesson: function (r) { return ['One left, one right, until nobody is left.', { at: r.n, say: r.ans + ' sit here and ' + r.ans + ' sit there.' }, { at: r.n + r.ans, say: 'So ' + r.n + ' = ' + r.ans + ' + ' + r.ans + '.' }]; }
  });
  KIND.join = spoons({
    read: function (r, o, no) { evenN(r, o, no, 20); r.from = o.from; if (!int(o.from, 2, o.n - 2) || odd(o.from)) no('needs an even `from` that is less than `n`'); }, data: function (r) { return { L: r.from / 2, R: r.from / 2, q: r.n - r.from, l: 0, r: 0 }; },
    say: 'More rowers hop on. Then spoons for all of them.', ask: function (r) { return r.sit ? 'Now they are ' + r.n + '. How many spoons on each side?' : r.from + ' are in. ' + (r.n - r.from) + ' more want to row!'; },
    how: function (r) { return ['One left, one right. The boat stays level.', { at: r.n - r.from, say: 'Now a spoon for each rower, old and new.' }]; },
    lesson: function (r) { var k = r.n - r.from; return [r.from + ' are in, ' + k + ' more come. One left, one right!', { at: k, say: 'All ' + r.n + ' are in: ' + r.ans + ' here and ' + r.ans + ' there.' }, { at: k + r.ans, say: 'So ' + r.n + ' = ' + r.ans + ' + ' + r.ans + '.' }]; }
  });
  KIND.sides = spoons({
    read: function (r, o, no) { evenN(r, o, no, 20); }, say: 'This time the spoons go first, then the crew.', ask: function (r) { return r.byHand ? 'Let us see: drop them in, one left, one right.' : r.n + ' rowers are coming, as many left as right. Put out their spoons!'; },
    how: function () { return ['Pull out spoons on the left and on the right.', { at: 2, say: 'Every rower gets one. Both sides alike.' }]; },
    lesson: function (r) { return ['One left, one right: two sides share ' + r.n + '.', { at: r.ans, say: 'Half of them sit here: ' + r.ans + '.' }, { at: r.n, say: 'And ' + r.ans + ' here. ' + r.n + ' = ' + r.ans + ' + ' + r.ans + '.' }]; }
  });
  KIND.call = {
    read: function (r, o, no) { r.each = o.each; if (!int(o.each, 2, 10)) no('needs `each` from 2 to 10'); r.ans = o.each; r.n = 2 * o.each; }, data: function (r) { return { L: 0, R: 0, q: 0, l: r.each, r: r.each, c: 0 }; }, action: 'Ready, set, row!',
    say: 'The spoons are out. Call a crew for them!', ask: function (r) { return r.each + ' spoons left, ' + r.each + ' spoons right. How big is the crew?'; }, win: function (r) { return r.n + ' = ' + r.each + ' + ' + r.each + '. Every spoon has a rower!'; },
    why: function (r) { return r.each + ' is only one side. The crew is both sides together.'; }, tell: function (r, d) { return d.c === r.each ? null : d.c < r.n ? d.c + ' rowers are not enough for ' + r.each + ' + ' + r.each + ' spoons.' : d.c + ' rowers are too many for ' + r.each + ' + ' + r.each + ' spoons.'; },
    how: function () { return ['Pull the line of rowers longer.', { at: 2, say: 'One rower for every spoon, left and right.' }]; }, lesson: function (r) { return ['The left side needs ' + r.each + ' rowers.', { at: r.each, say: 'And the right side needs ' + r.each + ' more.' }, { at: r.n, say: r.each + ' + ' + r.each + ' = ' + r.n + '. That is the whole crew.' }]; },
    steps: function (r, slip) { return turnTo((r.live || {}).c || 0, slip ? r.each : r.n, 'uC', 'dC'); }, check: function (r, d) { return d.c === r.n; }, trap: function (r, d) { return d.c === r.each; }, ready: function (r, d) { return d.c > 0; }
  };

  S.shell.add('souprace', function (spec) {
    soup = SOUPS[spec.soup] ? spec.soup : 'corn'; var of = function (name) { return function (G) { var v = KIND[G.r.kind][name]; return typeof v === 'function' ? v(G.r) : v; }; };
    return K.build('souprace', spec, {
      picks: ['🥕', '🧀', '🍋', '🥦', '🍄', '🍞'], pickKey: 'snacks', pickLabel: 'This for the boats', lines: ['What goes on the boats?', 'Row, row, row! Tap 3 times.'], intro: 'Pick something for the boats. Then row!', pickY: 106,
      host: '🧅', hostLabel: 'Olga the onion', emoji: '🥣', done: 'Everybody crossed the soup!', last: 'Last race. You can do it!', askSize: 4.150, cheerAt: [50, 34],
      read: function (o, nm) { var no = function (t) { fail('souprace', nm + ' ' + t); }, r = { kind: o.kind }; if (!KIND[o.kind]) no('needs `kind`: drum, deal, join, sides or call'); KIND[o.kind].read(r, o, no); return r; },
      like: function (r) { return r.kind + (r.v ? r.v.length : ''); }, height: function (G) { return G.r.kind === 'drum' ? 122 : 118; }, data: function (G) { return KIND[G.r.kind].data(G.r); },
      say: of('say'), ask: of('ask'), action: of('action'), win: of('win'), why: of('why'), how: of('how'), lesson: of('lesson'), tell: function (G, d) { return KIND[G.r.kind].tell(G.r, d); }, steps: function (G, slip) { return KIND[G.r.kind].steps(G.r, slip); },
      check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready(r, d); },
      scene: function (X) {
        var toy = function (k) { return '<svg viewBox="-16 -40 32 44" style="pointer-events:none;width:100%;height:100%;overflow:visible">' + boat(0, -k * 3, { tall: 3, l: 3, r: 3, c: VEG[0], h: 8, t: k * 2, bow: X.pick() }) + (k ? D.path('M-6 ' + (3 - k * 3) + 'q3 3 6 0t6 0', 'none', 'stroke="#ffffff" stroke-width="1"') : '') + '</svg>'; };
        X.play({ html: toy(0), w: 44, h: 60, x: 50, y: 68, label: 'A cucumber boat', hand: [58, 86], onTap: function (k, sp) { sp.set({ html: toy(k), w: 44, h: 60 }); sound(k < 3 ? 'pop' : 'toot'); fx.boom(X.stage, 'splash', 50, 92 - k * 4, { n: 10 + k * 6 }); } });
        var V0 = K.view(X, 0, 24, 100, 98, 3, true), sc = X.r.kind === 'drum' ? race4(X) : lines(X), draw = sc.draw;
        sc.draw = function () { V0.set(X.step() === 0 ? [[20, 4, 0], [50, 8, 1], [80, 6, 2]].map(function (q) { return boat(q[0], 95, { tall: q[1], l: q[1], r: q[1], c: VEG[q[2]], h: 7, t: q[2] }); }).join('') : ''); if (X.step() === 2) draw(); }; return sc;
      }
    });
  });

  // the boats that came through already are moored at the rim of the bowl
  var harbor = function (X) { var s = '', i, l = X.memo.home || 0; for (i = 0; i < l; i++) s += '<g class="k-bob" style="animation-delay:-' + i * 0.400 + 's">' + P.at(18 + i * 11, 41, 0.420, boat(0, 0, { tall: 3, l: 3, r: 3, c: VEG[i % 4] })) + '</g>'; return s; };
  var home = function (X) { if (!X.demo) X.memo.home = Math.min(5, (X.memo.home || 0) + 1); };
  var finish = function () { var s = '', i; for (i = 0; i < 34; i++) s += D.rect(i * 3, 43 + (i % 2) * 1.300, 3, 1.300, '#3a2b3f') + D.rect(i * 3, 44.300 - (i % 2) * 1.300, 3, 1.300, '#ffffff'); return s; };
  var race = function (X, ms, paint, end) { var g = { p: 0, on: false }; g.go = function () { g.p = 0; g.on = true; if (fx.calm) { g.p = 1; g.on = false; paint(); end(); return; } var a = Date.now(), n = 0; window.requestAnimationFrame(function go() { if (!X.stage.el.isConnected || !g.on) return; g.p = Math.min(1, (Date.now() - a) / ms); if (g.p * 5 > n) { n += 1; sound('tick'); } if (g.p >= 1) { g.on = false; paint(); end(); return; } paint(); window.requestAnimationFrame(go); }); }; g.stop = function () { g.on = false; g.p = 0; }; return g; };
  var dizzy = function (x, y) { return D.pic('💫', x, y, 8, 'class="k-spin"'); };

  // ==================================================================== three or four boats, and a drum for whoever is left over
  function race4(X) {
    var r = X.r, d = X.d, st = X.stage, N = r.v.length, V = K.view(X, 0, 24, 100, 98, 3), M = K.view(X, 0, 24, 100, 98, 6), GAP = N === 4 ? 24 : 31, X0 = 50 - (N - 1) * GAP / 2, cx = function (i) { return X0 + i * GAP; }, off = false, tall = function (i) { return Math.ceil(r.v[i] / 2); };
    var G = race(X, 1500, function () { paint(); }, function () { over(); }), dock = function () { if (off) { off = false; G.stop(); } };
    var over = function () { r.v.forEach(function (n, i) { if (odd(n) && !d.b[i]) { fx.boom(st, 'splash', cx(i), BASE - 10, { n: 16 }); sound('no'); } else if (!odd(n) && d.b[i]) sound('ding'); else fx.boom(st, 'splash', cx(i), BASE - 8, { n: 8 }); }); };
    var put = function (i) { return function () { dock(); d.b = d.b.slice(); d.b[i] = d.b[i] ? 0 : 1; d.moved = true; sound(d.b[i] ? 'chop' : 'tick'); if (d.b[i]) fx.boom(st, 'ring', cx(i), BASE - tall(i) * U - 4, { colors: ['#e8402f'], size: 0.800 }); }; };
    r.v.forEach(function (n, i) { K.hot(X, 's' + i, cx(i), 72, GAP - 2, 42, 'The boat with ' + n + ' rowers', put(i), 9); st.zone({ id: 'z' + i, x: cx(i) - GAP / 2 + 0.500, y: 46, w: GAP - 1, h: 60, look: 'ghost', layout: 'free', label: 'Boat ' + n, showLabel: false, onDrop: function (sp) { sp.home(); if (X.won() || !X.started()) return; X.say(X.askFor()); if (!d.b[i]) put(i)(); X.draw(); } }); });
    X.g(st.sprite({ id: 'btn', html: '<svg viewBox="0 0 14 14" style="width:100%;height:100%;overflow:visible">' + drum(7, 7, 1.450) + '</svg>', w: 13, h: 12.500, x: 50, y: 115, z: 15, drag: true, kind: 'drum', label: 'A drum' }));
    function paint() {
      if (X.step() < 2) { M.set(''); return; } var s = '', shown = off || X.won(), p = shown ? G.p : 0, end = shown && p >= 1, help = X.help || X.demo;
      r.v.forEach(function (n, i) {
        var need = odd(n), lost = shown && need && !d.b[i], spare = shown && !need && d.b[i], y = BASE - (lost ? 0 : p * 7), top = y - tall(i) * U - 8;
        s += boat(cx(i), y, { tall: tall(i), l: tall(i), r: half(n), c: VEG[i], hide: !shown && !help, mark: need && (help || lost), t: shown && !end ? p * 22 : shown ? 0 : null, drum: d.b[i] && !spare, turn: lost ? (end ? 38 : p * 398) : 0, bow: X.won() ? X.pick() : null });
        // nobody is free for this drum: it rolls off the boat
        if (spare) { var q = Math.min(1, p * 1.600), side = i < N / 2 ? 1 : -1; s += end ? D.oval(cx(i) + side * 10, BASE - 3, 5, 1.800, '#ffffff', 'opacity=".7"') : ''; s += drum(cx(i) + side * 10 * q, top + 4.400 + (BASE - 5 - top - 4.400) * q * q, 0.800); }
        if (end && lost) s += dizzy(cx(i), BASE - tall(i) * U / 2 - 4) + D.text(cx(i), Math.max(40, BASE - tall(i) * U - 13), 'Whee!', 5, '#c0261c', 'middle', '#ffffff'); if (end && spare) s += D.text(cx(i), Math.max(40, top - 3), 'Plop!', 5, '#c0261c', 'middle', '#ffffff');
      });
      M.set(s);
    }
    return {
      draw: function () {
        var s = harbor(X) + finish(), won = X.won(), end = won || off; s += onion(90, 33, 0.850, won ? 'yay' : off ? 'wow' : 'happy', 'class="k-bob"');
        // who is in the crew: they wait in a heap
        r.v.forEach(function (n, i) { var x = cx(i), w = N === 4 ? 22 : 27, k, q = N === 4 ? 1.900 : 2.900; s += D.rect(x - w / 2, 94.800, w, 13.200, '#fffdf2', 2.400, 'stroke="' + VEG[i] + '" stroke-width=".9"') + K.txt(x - w / 2 + 5.800, end || X.demo ? 101.500 : 103.800, n, 6.800, INK) + (end || X.demo ? K.txt(x - w / 2 + 5.800, 106.200, odd(n) ? 'odd' : 'even', 3.900, odd(n) ? '#b8541a' : '#2a6fb5') : ''); for (k = 0; k < n; k++) s += D.circ(x - w / 2 + (N === 4 ? 11.300 : 12.600) + (k % 5) * q + (k * 7 % 3) * 0.150, 97.200 + Math.floor(k / 5) * 2.800 + (k * 5 % 3) * 0.200, N === 4 ? 0.850 : 1.050, VEG[i], 'stroke="' + P.dark(VEG[i], 0.350) + '" stroke-width=".25"'); });
        if (!won) s += D.oval(50, 119.500, 9, 2, 'rgba(90,40,20,.25)') + D.text(68, 117, 'drums', 4.200, INK, 'middle', '#ffffff'); V.set(s); paint(); if (won) st.sprites.btn.hide();
      },
      point: function () { if (X.help) { for (var i = 0; i < N; i++) if (!!d.b[i] !== r.odd[i]) return [cx(i) + 3, 84]; return null; } return X.teach >= 1 && !d.moved ? [53, 119] : null; },
      miss: function () { off = true; G.go(); var a = r.v.some(function (n, i) { return odd(n) && !d.b[i]; }); X.say(a ? 'Round and round! One side has a rower more.' : 'Plop! Nobody was free to play that drum.'); X.later(7500, function () { dock(); X.say(X.askFor()); }); },
      win: function () { home(X); off = true; G.go(); X.say(['Boom, boom, boom! Olga cries with joy.', 'What a race! Pass Olga a napkin.', 'Everybody rows straight ahead!'][X.index % 3]); fx.boom(st, 'star', 50, 50, { n: 16 }); if (X.solo) fx.finale(X, VEG); }
    };
  }

  // ==================================================================== one crew, one boat, and a spoon for everybody
  function lines(X) {
    var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 94, 3), M = K.view(X, 0, 24, 100, 94, 6), c = VEG[X.index % 4], CALL = r.kind === 'call', BY = r.kind === 'deal' || r.kind === 'join', STERN = 91, SEAT = 4.500, SP = 2.350, HW = 13, off = false, CAP = 20;
    r.live = d; if (X.demo) d.help = false;
    var phase = function () { var crew = !X.won() && !off && d.q > 0 && (BY || (r.kind === 'sides' && X.help && !X.demo)); r.sit = BY && !d.q; r.byHand = crew && !BY; if (r.byHand) d.help = true; return crew; };
    var G = race(X, BY ? 2600 : 3800, function () { paint(); }, function () { over(); }), dock = function () { if (off) { off = false; G.stop(); } };
    var good = function () { return KIND[r.kind].check(r, d); };
    // who sits where when the boat leaves: in deal and join the child did it. Else they hop in, left, right, left, right, one for every spoon
    var seats = function (upto) { if (BY) return { L: d.L, R: d.R, rest: 0 }; var L = 0, R = 0, q = CALL ? d.c : r.n, k = upto == null ? q : Math.min(q, upto); while (k > 0) { if (L < d.l && (L <= R || R >= d.r)) L += 1; else if (R < d.r) R += 1; else break; k -= 1; q -= 1; } return { L: L, R: R, rest: q }; };
    var end = function () { var s = seats(), bent = s.L !== s.R || d.l !== d.r, x = Math.max(0, d.l - s.L) + Math.max(0, d.r - s.R); return { s: s, bent: bent, extra: x, many: !bent && x > 0, few: !bent && !x && !good() }; };
    var over = function () { var e = end(); if (good()) { sound('ding'); fx.boom(st, 'splash', 50, STERN - 14, { n: 22 }); } else { sound('no'); fx.boom(st, e.many ? 'bubble' : 'splash', 50, STERN - 22, { n: 26 }); fx.shake(st, 0.800); } };
    // ---- a rower hops in on one side. When all are in, a tap on the light side lets one hop over
    var drop = function (k) { return function () {
      var o = k === 'L' ? 'R' : 'L', x = k === 'L' ? 44 : 56; dock(); if (d.q > 0) { if (d[k] >= 10) { sound('no'); X.say('No seat is free on this side!'); return; } d.q -= 1; d[k] += 1; d.moved = true; sound('chop'); fx.boom(st, 'splash', x, STERN - 5 - d[k] * SEAT, { n: 6 }); if (!d.q) { sound('ding'); phase(); X.say(d.L !== d.R ? 'It leans! Tap the light side, and one hops over.' : X.askFor()); } return; }
      if (d[o] > d[k]) { d[o] -= 1; d[k] += 1; sound('chop'); fx.boom(st, 'splash', x, STERN - 5 - d[k] * SEAT, { n: 6 }); } else { sound('tick'); fx.boom(st, 'ring', x, 70, { colors: ['#ffffff'], size: 0.700 }); }
    }; };
    if (!CALL) [['L', 38], ['R', 62]].forEach(function (q) { K.hot(X, 's' + q[0], q[1], 63, 23.500, 54, q[0] === 'L' ? 'The left side of the boat' : 'The right side of the boat', drop(q[0]), 9); st.zone({ id: 'z' + q[0], x: q[1] - 11.750, y: 34, w: 23.500, h: 58, look: 'ghost', layout: 'free', label: q[0] === 'L' ? 'Left side' : 'Right side', showLabel: false, onDrop: function (sp) { sp.home(); if (X.won() || !X.started()) return; X.say(X.askFor()); drop(q[0])(); X.draw(); st.changed(); } }); });
    if (!CALL) X.g(st.sprite({ id: 'one', html: '<svg viewBox="-7 -7 14 14" style="width:100%;height:100%;overflow:visible">' + D.path('M-1 5q8 2 14 -1', 'none', 'stroke="#8f98b0" stroke-width="1.200"') + D.oval(-0.500, 4.200, 5.600, 2.600, '#dfe5f2', 'stroke="#6b7487" stroke-width=".5"') + rower(0, 0, 4.600, c) + '</svg>', w: 13, h: 13, x: 50, y: 108, z: 15, drag: true, kind: 'rower', label: 'The next rower', tap: function () { if (X.started() && !X.won()) { sound('pop'); X.say('Pull me into the boat, left or right!'); } } }));
    // ---- spoons, or the crew that is called
    var set = function (k, v) { dock(); d[k] = v; d.moved = true; sound('tick'); }, more = function (k, no) { return function () { if (d[k] >= CAP) { sound('no'); X.say(no); return; } set(k, d[k] + 1); }; }, less = function (k) { return function () { if (!d[k]) { sound('no'); return; } set(k, d[k] - 1); }; };
    var keys = CALL ? ['uC', 'dC'] : ['uL', 'dL', 'uR', 'dR'];
    if (CALL) { X.key('dC', '▼', 9, 12, false, 'One rower less', less('c'), 4.600, 109.500, 11); X.key('uC', '▲', 91, 12, false, 'One rower more', more('c', 'Nobody else wants to row!'), 4.600, 109.500, 11); K.touch(st, { x: 22, y: 92, w: 58, h: 11, z: 11, dir: 'h', on: function () { return X.started() && !X.won(); }, value: function () { return d.c; }, want: function (x) { return Math.max(0, Math.min(CAP, Math.round((x - 27) / 2.350))); }, inc: 'uC', dec: 'dC' }); }
    else [['l', 'L', 8, 13, 'left'], ['r', 'R', 80, 87, 'right']].forEach(function (q) {
      X.key('d' + q[1], '▼', q[2], 11, false, 'One spoon less on the ' + q[4], less(q[0]), 4.600, 109.500, 11); X.key('u' + q[1], '▲', q[2] + 12, 11, false, 'One spoon more on the ' + q[4], more(q[0], 'The drawer is empty!'), 4.600, 109.500, 11);
      K.touch(st, { x: q[3] < 50 ? 0 : 65, y: 30, w: 35, h: 66, z: 11, dir: 'v', on: function () { return X.started() && !X.won() && !phase(); }, value: function () { return d[q[0]]; }, want: function (x, y) { return Math.max(0, Math.min(CAP, Math.round((STERN - y) / SP))); }, inc: 'u' + q[1], dec: 'd' + q[1] });
    });
    // the boat with ten benches, always the same, so its size tells nothing
    var ship = function (o) {
      var L = 10 * SEAT + 9, y = o.y, g = P.grad(['#4f9f3f', '#2f7a34'], 'side'), t = g.def, i, at = function (k) { return y - 4.200 - k * SEAT; }, hull = function (w, a, b) { return 'M' + f2(50 - w) + ' ' + f2(y - 5 - a) + 'Q' + f2(50 - w * 1.150) + ' ' + f2(y - L * 0.660) + ' 50 ' + f2(y - L + b) + 'Q' + f2(50 + w * 1.150) + ' ' + f2(y - L * 0.660) + ' ' + f2(50 + w) + ' ' + f2(y - 5 - a) + 'Q' + f2(50 + w * 0.900) + ' ' + f2(y - a + 1) + ' 50 ' + f2(y - a + 1) + 'T' + f2(50 - w) + ' ' + f2(y - 5 - a) + 'z'; };
      t += D.path(hull(HW + 1.600, -1, -1), 'rgba(255,255,255,.55)') + D.path(hull(HW, 0, 0), g.url, 'stroke="#1f5a28" stroke-width=".6"') + D.path(hull(HW * 0.840, 1.200, 2.400), '#d9f0b4', 'stroke="#a9d17c" stroke-width=".5"');
      for (i = 0; i < 10; i++) { var bw = HW * (i > 7 ? 0.560 : 0.740); t += D.line(50 - bw, at(i) + 1.400, 50 + bw, at(i) + 1.400, '#a9d17c', 0.900); }
      [[-1, o.L, o.sl], [1, o.R, o.sr]].forEach(function (q) {
        for (var j = 0; j < Math.max(q[1], q[2]); j++) { var k = q[0], yy = at(j), px = 50 + k * (j > 8 ? 3.300 : j > 7 ? 4.500 : j > 6 ? 5.300 : 6), a = o.t == null ? 0 : Math.sin(o.t) * 2; if (j < q[2] && j < q[1]) t += spoon(px + k * 2, yy, k, a, 11 + (6 - Math.abs(px - 50))); if (j < q[1]) t += rower(px, yy, 2.150, c, o.mark && j >= Math.min(o.L, o.R)) + (o.nums ? K.txt(50 + k * 16.500, yy + 1.200, j + 1, 3.200, INK) : '');
          // a spoon with no rower: an onion takes it
          else if (j < o.oni + q[1]) { var out = j > 9; t += onion(out ? 50 + k * (15 + (j * 7) % 11) : px, out ? y - 6 - ((j - 10) * 5.300) % 42 : yy, out ? 0.420 : 0.340, 'happy', o.t == null ? '' : 'class="k-bob" style="animation-delay:-' + (j % 5) * 0.200 + 's"'); } }
      });
      if (o.bow) t += D.pic(o.bow, 50, y - L + 2.500, 5); return '<g' + (o.turn ? ' transform="rotate(' + f2(o.turn) + ' 50 ' + f2(y - L / 2) + ')"' : '') + '>' + t + '</g>';
    };
    var heap = function (n, faint) { var t = '', k; for (k = 0; k < n; k++) t += D.circ(28.500 + k * 2.350, 97.300 + (k * 7 % 3 - 1) * 1.100, 1.500, c, 'stroke="' + P.dark(c, 0.350) + '" stroke-width=".3"' + (faint ? ' opacity=".3"' : '')) + D.circ(28 + k * 2.350, 97 + (k * 7 % 3 - 1) * 1.100, 0.300, '#ffffff') + D.circ(29.100 + k * 2.350, 97 + (k * 7 % 3 - 1) * 1.100, 0.300, '#ffffff'); return t; };
    function paint() {
      if (X.step() < 2) { M.set(''); return; } var s = '', show = off || X.won(), p = show ? G.p : 0, e = end(), i, crew = phase(), help = X.help || X.demo, w = X.won(), p1 = Math.min(1, p / 0.450), p2 = Math.max(0, Math.min(1, (p - 0.450) / 0.200)), p3 = Math.max(0, Math.min(1, (p - 0.650) / 0.350)), q = CALL ? d.c : r.n, now = show ? seats(Math.floor(p1 * q + 0.001)) : { L: d.L, R: d.R, rest: BY || r.byHand ? d.q : q };
      if (show) {
        var got = BY ? Math.round(p1 * 20) : 20, sl = Math.min(d.l, got), sr = Math.min(d.r, got), out = p3 > 0, y = STERN - (good() ? p3 * 9 : 0), dir = (now.L - now.R || d.l - d.r) > 0 ? 1 : -1;
        s += ship({ y: y, L: now.L, R: now.R, sl: sl, sr: sr, oni: Math.round(p2 * 20), t: out && p3 < 1 ? p3 * 20 : null, turn: e.bent && out ? dir * (p3 >= 1 ? 32 : p3 * 392) : 0, mark: e.bent && out, bow: w ? X.pick() : null });
        // everybody cries: the boat fills up
        if (e.many && out) { s += D.oval(50, STERN - 20, 8 + p3 * 14, 3 + p3 * 24, '#8fdcff', 'opacity="' + f2(0.200 + p3 * 0.280) + '" stroke="#ffffff" stroke-width=".9"'); if (p3 >= 1) s += D.text(50, 58, 'Glug!', 8, '#c0261c', 'middle', '#ffffff') + D.text(50, 66, e.extra + (e.extra === 1 ? ' crying onion' : ' crying onions'), 4.600, INK, 'middle', '#ffffff'); }
        if (e.bent && p3 >= 1) s += dizzy(50, 52) + D.text(50, 68, 'Whee!', 7, '#c0261c', 'middle', '#ffffff'); if (e.few && p3 >= 1) s += D.pic('🐌', 72, 46, 9) + D.text(74, 56, 'Bye!', 5.400, '#c0261c', 'middle', '#ffffff');
        if (now.rest) s += heap(now.rest); if (p3 >= 1 && now.rest) s += D.text(50, 90, 'Hey! And us?', 4.600, INK, 'middle', '#ffffff');
      } else {
        var lean = Math.max(-14, Math.min(14, (d.R - d.L) * 2.600)); if (BY || r.byHand || (d.help && !d.q)) s += ship({ y: STERN, L: d.L, R: d.R, sl: 0, sr: 0, oni: 0, turn: lean, nums: help });
        if (crew && !X.won()) s += D.text(27, 87, 'left', 4.600, INK, 'middle', '#ffffff') + D.text(73, 87, 'right', 4.600, INK, 'middle', '#ffffff'); s += heap(now.rest);
      }
      // the spoons on the two trays: they are taken one by one when the crew comes
      if (!crew) [[13, d.l, show ? (BY ? Math.round(p1 * 20) : now.L) : 0, -1], [87, d.r, show ? (BY ? Math.round(p1 * 20) : now.R) : 0, 1]].forEach(function (t) { s += D.rect(t[0] - 7, STERN - 0.500, 14, 3, '#a8713f', 1.200, 'stroke="#7a4a22" stroke-width=".4"'); for (i = 0; i < (show && p2 > 0 ? 0 : t[1] - t[2]); i++) s += D.line(t[0] - 5, STERN - (i + 0.600) * SP, t[0] + 3, STERN - (i + 0.600) * SP, '#8f98b0', 0.900) + D.oval(t[0] + 4.300, STERN - (i + 0.600) * SP, 2, 1.050, '#eef1f8', 'stroke="#6b7487" stroke-width=".35"') + (help && i % 5 === 4 ? K.txt(t[0] - 7.600, STERN - (i + 0.600) * SP + 1.100, i + 1, 3.200, INK) : ''); });
      M.set(s);
    }
    return {
      draw: function () {
        var s = '', won = X.won(), crew = phase(), show = off || won, i, j, l = X.memo.home || 0; s += onion(91, 32, 0.720, won ? 'yay' : off ? 'wow' : 'happy', 'class="k-bob"');
        for (i = 0; i < l; i++) s += '<g class="k-bob" style="animation-delay:-' + i * 0.400 + 's">' + P.at([20, 28, 36, 64, 72][i], 40, 0.400, boat(0, 0, { tall: 3, l: 3, r: 3, c: VEG[i % 4] })) + '</g>';
        // nobody has come yet: the boat waits under a napkin
        if (!show && !BY && !r.byHand && !(d.help && !d.q)) { s += D.path('M29 42q21 -7 42 0l1 48q-22 5 -44 0z', '#c94a5a', 'stroke="#8f2438" stroke-width=".7"'); for (i = 0; i < 5; i++) for (j = 0; j < 6; j++) if ((i + j) % 2) s += D.rect(30 + i * 8, 43 + j * 7.600, 8, 7.600, '#ffffff', 0, 'opacity=".22"'); }
        // the pier where the crew waits, and the sign
        s += D.rect(21, 92.500, 58, 9.600, '#e9c48a', 2, 'stroke="#a8713f" stroke-width=".7"') + D.line(22.500, 95.500, 77.500, 95.500, '#d3a868', 0.500) + D.line(22.500, 99.200, 77.500, 99.200, '#d3a868', 0.500);
        if (!crew) { s += D.rect(CALL ? 19 : 29, 103.800, CALL ? 62 : 42, 10.600, '#fffdf2', 2.600, 'stroke="' + INK + '" stroke-width=".8"') + K.txt(50, 111.700, (CALL ? d.c || '?' : r.n) + ' = ' + (d.l || '?') + ' + ' + (d.r || '?'), 6.800, INK); }
        V.set(s); paint(); if (st.sprites.one) { if (crew && X.step() === 2) st.sprites.one.show(); else st.sprites.one.hide(); }
        ['sL', 'sR'].forEach(function (k) { var sp = st.sprites[k]; if (sp) { if (X.step() === 2 && !show && (crew || BY)) sp.show(); else sp.hide(); } }); keys.forEach(function (k) { if (X.step() === 2 && !crew && !won) st.sprites[k].show(); else st.sprites[k].hide(); });
      },
      point: function () {
        if (off) return null; var crew = phase(); if (X.help) { if (crew) return d.L <= d.R ? [40, 74] : [62, 74]; if (CALL) return d.c === r.n ? null : [d.c < r.n ? 93 : 11, 114]; if (BY && d.L !== d.R) return d.L < d.R ? [41, 74] : [61, 74]; return d.l !== r.ans ? [d.l < r.ans ? 22 : 10, 114] : d.r !== r.ans ? [d.r < r.ans ? 94 : 82, 114] : null; }
        if (X.teach < 1) return null; if (crew) return d.moved ? null : [53, 111]; if (CALL) return d.c ? null : [31, 99]; return d.l + d.r ? null : [15, 86];
      },
      miss: function () { var e = end(); off = true; G.go(); X.say(e.many ? (e.extra === 1 ? 'A free spoon! An onion hops in and cries.' : e.extra + ' free spoons! ' + e.extra + ' onions hop in and cry.') : e.bent ? 'Round and round! One side is stronger.' : e.s.rest ? 'No spoon for the rest. They stay on the pier!' : 'Not everybody has a spoon. A snail overtakes them!'); X.later(9000, function () { dock(); phase(); X.say(X.askFor()); }); },
      win: function () { home(X); off = true; G.go(); X.say(['Straight ahead! Olga cries with joy.', 'Left, right, left, right. Perfect!', 'What a crew! Pass Olga a napkin.'][X.index % 3]); fx.boom(st, 'star', 50, 50, { n: 16 }); if (X.solo) fx.finale(X, VEG); }
    };
  }
})();
