/* Sidekick game shell: balloon. Hot Air Balloon, for adding and subtracting negative numbers. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   A delivery balloon in a canyon town. Every door has a height: 0 is the street, above it stands the tower, below it are the doors in the rock. The big
   balloon floats at 0 by itself. A little balloon tied to the basket is +1, a sandbag under it is −1. The child ties them on and heaves them over the side
   by hand, and the whole town slides by, one door for every one:

     balloon on  = add a positive  (up)         balloon off    = take away a positive  (down)
     sandbag on  = add a negative (down)        sandbag over the side = take away a negative  (up)

     heat: 6, bags: 4, op: '−', n: -4      6 little balloons, 4 sandbags: we are at 2. Do "2 − (−4)". The pizza is for door 6.
     heat: 5, bags: 2, op: '+', n: -5      we are at 3. Do "3 + (−5)". It should end at −2.
     heat: 2, bags: 6, zero: true          we are at −4. Get back to 0, the street. Things can only be put on, so the child has to add the opposite.
     heat: 3, bags: 0, gust: [5]           we are tied to door 3 and the wind will push us up 5. The child loads the basket (things can only be put on) so
                                           that it does not move when the rope is let go: 5 sandbags. Two gusts, gust: [4, -7], have to be put together first.
                                           The trap is the height the load alone would give: here 8 (5 more balloons).
     trap: -2                              the height the known slip ends on
     each: 0.5 (a game key)                every little balloon is +0.5, every sandbag −0.5, and the doors stand 0.5 apart. heat, bags, n, gust and trap are still
                                           counted in things: heat: 3, bags: 5, op: '+', n: -5 shows as "−1 + (−2.5)"

   A miss plays out: the balloon knocks at the door it came to, and the one who lives there is in the bath. Every customer who got a parcel waves from the
   door for the rest of the game, and at the end the camera pulls back: the whole number line of doors is there. Teaching fades: round 1 says in words what
   to do, an arrow shows where to throw, jumps are drawn on the wall; from round 3 on only the sum is there.

   Round keys: heat (little balloons) and bags (0 to 9 each: where the balloon starts), op ('+' or '−') and n (−9 to 9, not 0), or
               zero: true, or gust (one or two pushes from −9 to 9); trap; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6), balloons (six emoji), each (0.5, 0.25, 0.2 or 0.1).
   Keep every height from −10 to 10 doors. To take sandbags out there must be enough of them in the basket. */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound;
  var LV = 8, CX = 66, EACH = 1, INK = '#2b1620', RED = '#d8432f', TEAL = '#0f7f86', GOLD = '#f6b73c', PLUM = '#6d2f45';   // LV: one door high

  K.look('balloon', { sound: 'pluck|-3', fx: 'thud', host: '🎈', sleek: { bg: ['#ffe4c4', '#ffb98f'], acc: RED, acc2: TEAL, light: true, pattern: 'none', crew: { skin: '#a9683f', hair: '#2a1a1c', style: 'cap', gear: 'glasses', top: '#f6b73c' } }, art: function (p) {
    var g = P.grad(['#2f8fa3', '#7cc8c4', '#ffe6b8', '#ffc58f', '#f59a72']), s = g.def + D.rect(0, 0, 100, p.T, g.url), i; s += P.glow(84, p.top + 34, 40, '#fff3c4', 0.85) + D.circ(84, p.top + 34, 7, '#fff6d8');
    for (i = 0; i < 6; i++) s += D.oval([10, 40, 72, 95, 24, 60][i], [9, 22, 12, 30, 40, 50][i], [16, 11, 14, 12, 14, 18][i], [0.9, 0.6, 0.8, 0.7, 0.8, 0.9][i], '#ffffff', 'opacity="' + [0.5, 0.35, 0.45, 0.4, 0.3, 0.3][i] + '"');
    return s;
  } });

  // what one little balloon is worth, and so how far one door is from the next. show(3) is what the child reads: 3, or 1.5 when each is 0.5
  var show = function (n) { var v = K.nice(Math.abs(n) * EACH); return (n < 0 ? '−' : '') + v; };

  /* ------------------------------------------------------------ the town: one door for every height, 0 is the street */
  var up = function (h) { return -h * LV; };
  var plate = function (x, y, h, big) { var t = show(h); return D.rect(x - 5, y - 6.3, 10, 5.6, '#fff8ea', 1.2, 'stroke="' + (h > 0 ? TEAL : h < 0 ? '#a23a26' : '#b97a10') + '" stroke-width="' + (big ? 1.1 : 0.5) + '"') + K.txt(x, y - 1.9, t, t.length > 4 ? 3.8 : 4.6, h > 0 ? '#0a5c62' : h < 0 ? '#8d2c1b' : '#8a5a08'); };
  var door = function (y, h, open) {
    var c = h >= 0 ? ['#e2574c', '#1d8f94', '#f0a52b', '#5b7fc7'][(h * 3) % 4] : ['#8a4b2a', '#6f5a3a', '#7d3f3a'][-h % 3], a = 'M17.6 ' + (y - 0.1) + 'v-4.400a3.400 3.200 0 0 1 6.800 0v4.400z';
    return D.path(a, h >= 0 ? '#fffaf0' : '#d9b48c', 'stroke="' + (h >= 0 ? '#d8b98d' : '#5c2a26') + '" stroke-width="1"') + (open ? D.path('M18 ' + y + 'v-4.400a3 2.900 0 0 1 6 0v4.400z', '#ffe9a0') : D.path('M18.200 ' + y + 'v-4.300a2.800 2.700 0 0 1 5.600 0v4.300z', c) + D.circ(21, y - 4.4, 0.95, open ? '#ffe9a0' : '#cfe9ee') + D.circ(22.9, y - 2, 0.4, '#ffe08a'));
  };
  // the wall that slides by. Up: a white tower. Down: doors in the red rock, and the river
  var town = function (served) {
    var rock = P.grad(['#d9694a', '#c4523f', '#97394a', '#6a2d49']), wall = P.grad(['#fff9ec', '#fff3dd', '#ecd3ac'], 'flat'), edge = [[31, 0], [33.500, 5], [30, 13], [32.600, 23], [29.800, 33], [33.200, 43], [30.200, 54], [32.800, 64], [30, 73], [33, 82], [31, 100], [31, 130]], s = rock.def + wall.def, h, i, y;
    s += '<clipPath id="btrock"><path d="M-2 0' + edge.map(function (p) { return 'L' + p[0] + ' ' + p[1]; }).join('') + 'L-2 130z"/></clipPath><g clip-path="url(#btrock)">' + D.rect(-2, 0, 40, 130, rock.url);
    for (i = 0; i < 16; i++) s += D.path('M-2 ' + (4 + i * 6.1) + 'q9 ' + (i % 3 ? 2 : -2) + ' 18 0t20 ' + (i % 2 ? 1 : -1) + 'v' + (1 + i % 3) + 'q-10 1.500 -20 0t-18 0z', i % 2 ? '#f08a63' : '#7a2f3f', 'opacity="' + (i % 2 ? 0.35 : 0.22) + '"'); s += D.rect(27.500, 0, 8, 130, '#40152c', 0, 'opacity=".22"') + '</g>';
    // the river at the bottom of the canyon
    s += D.rect(-90, 86.5, 330, 90, '#1a8fa0') + D.rect(-90, 86.5, 330, 3, '#55c3c6', 0, 'opacity=".8"'); for (i = 0; i < 22; i++) s += D.path('M' + ((i * 29) % 196 - 40) + ' ' + (91 + (i * 7) % 16) + 'q2.500 -1.500 5 0t5 0', 'none', 'stroke="#d9f6f2" stroke-width=".6" opacity=".6"');
    // the tower: floors, windows, a flat roof with washing and a water tank
    y = up(10) - 8.6; s += D.rect(-2, y, 31.500, -y, wall.url) + D.rect(-2, y - 1.6, 33, 2.400, '#e2c093', 0.6) + D.rect(26, y, 3.500, -y, '#c79a68', 0, 'opacity=".28"');
    s += D.rect(3, y - 10, 9, 7, '#a9623f', 1) + D.poly([[2, y - 10], [13, y - 10], [7.500, y - 14]], '#7d3f3a') + D.line(4.500, y - 3, 4.500, y - 1.400, '#5c2a26', 0.8) + D.line(10.500, y - 3, 10.500, y - 1.400, '#5c2a26', 0.8) + D.line(16, y - 9, 28, y - 9, '#8a5a3a', 0.35) + D.line(16, y - 1.400, 16, y - 9.500, '#8a5a3a', 0.6) + D.line(28, y - 1.400, 28, y - 9.500, '#8a5a3a', 0.6) + D.rect(17.400, y - 9, 3.400, 4.200, '#5b7fc7', 0.4) + D.rect(21.600, y - 9, 2.300, 3, '#f0a52b', 0.4) + D.rect(24.600, y - 9, 2.700, 4.800, '#e2574c', 0.4);
    for (h = 1; h <= 10; h++) { y = up(h); s += D.rect(-2, y, 31.500, 0.7, '#d8b98d') + D.rect(25.500, y - 0.2, 6.500, 1.200, '#8a5a3a', 0.4) + D.path('M31.400 ' + y + 'v-2.800M28.600 ' + y + 'v-2.800M25.800 ' + (y - 2.6) + 'h5.900', 'none', 'stroke="#8a5a3a" stroke-width=".45"') + (h % 3 === 1 ? D.rect(26, y + 0.4, 4, 1, '#5aa05a', 0.4) + D.circ(27, y + 0.3, 0.6, '#e2574c') + D.circ(29, y + 0.3, 0.6, '#ffd45c') : ''); }
    // the street
    s += D.path('M-2 -.4h34.500q1.500 0 1.200 1.600 -1.500 1.800 -4 1.200t-5 .4 -6 .2 -7 -.3 -6 .5 -8 -.2z', '#7fae5a') + D.path('M-2 -.4h34.500l-.4 .8h-34z', '#a8cf78');
    for (h = -1; h >= -10; h--) { y = up(h); s += D.path('M3 ' + (y + 0.2) + 'h29.500', 'none', 'stroke="#5c2a26" stroke-width=".9" opacity=".5"') + D.rect(25.500, y - 0.2, 7.500, 1.300, '#7a4a2e', 0.4) + D.path('M27 ' + (y + 1) + 'l-1.500 2.400M32 ' + (y + 1) + 'l-2.500 2.400', 'none', 'stroke="#5c2a26" stroke-width=".5"') + (h % 4 === -2 ? D.circ(28, y - 5.4, 1.500, '#ffe08a', 'opacity=".5"') + D.circ(28, y - 5.400, 0.7, '#fff3c4') : ''); }
    for (h = -10; h <= 10; h++) s += plate(9.5, up(h), h) + door(up(h), h, false);
    s += D.pic('🌵', 28.800, -4, 7.500);
    (served || []).forEach(function (v) { y = up(v.h); s += door(y, v.h, true) + D.circ(21, y - 3, 5, '#ffe9a0', 'opacity=".35"') + D.pic(v.who, 21.200, y - 2.900, 5.800) + D.pic(v.what, 27.600, y - 1.900, 3.800); });
    return s;
  };
  // the other side of the canyon, far away: it slides slower
  var far = function () {
    var a = P.grad(['#e9a58f', '#c97f86', '#9a6484']), s = a.def, i;
    s += D.path('M36 0v-9h7l1 -4h10l1.500 4h5v9z', '#eab59a', 'opacity=".9"') + D.path('M74 0v-14l2 -2h12l2 3v5h12v8z', '#e6a78f', 'opacity=".9"') + D.path('M-2 0H102V120H-2z', a.url) + D.rect(-2, 0, 104, 1.400, '#f7cfae', 0, 'opacity=".8"');
    for (i = 0; i < 9; i++) s += D.path('M-2 ' + (7 + i * 8) + 'q20 ' + (i % 2 ? 2.500 : -2.500) + ' 45 0t60 0v2.400q-30 2 -58 0t-47 0z', i % 2 ? '#f6c7ad' : '#7f4f73', 'opacity=".22"');
    return s + D.path('M44 1l3 12 -2 18 4 22M70 1l-2 15 3 20 -3 24M90 1l1 20 -3 26', 'none', 'stroke="#7f4f73" stroke-width="1.200" opacity=".28"');
  };

  /* ------------------------------------------------------------ the balloon and what hangs on it */
  var COL = ['#e2442f', '#7b4bb0', '#ef7d22', '#2f9c5a', '#2f6fc7', '#f0b323'];
  var gore = function (k) { var a = function (v) { return (v * k).toFixed(2); }; return 'M' + a(-3.6) + ' 0C' + a(-6) + ' -7 ' + a(-16.5) + ' -11 ' + a(-16.5) + ' -20 C' + a(-16.5) + ' -28 ' + a(-9.5) + ' -33.500 0 -33.500 C' + a(9.5) + ' -33.500 ' + a(16.5) + ' -28 ' + a(16.5) + ' -20 C' + a(16.5) + ' -11 ' + a(6) + ' -7 ' + a(3.6) + ' 0z'; };
  var bigOne = function (c) {
    var w = '#fff6e4', hi = P.grad(['#ffffff', '#ffffff'], 'ball');
    return '<clipPath id="btenv"><path d="' + gore(1) + '"/></clipPath><radialGradient id="btshade" cx=".34" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#3a1030" stop-opacity=".42"/></radialGradient>' + hi.def
      + D.path(gore(1), c) + D.path(gore(0.78), w) + D.path(gore(0.54), c) + D.path(gore(0.26), w) + '<g clip-path="url(#btenv)">' + D.path('M-18 -15q18 7 36 0v-4.500q-18 7 -36 0z', GOLD) + D.path('M-18 -14.400q18 7 36 0M-18 -20q18 7 36 0', 'none', 'stroke="' + P.dark(c, 0.3) + '" stroke-width=".7"') + '</g>' + D.path(gore(1), 'url(#btshade)') + D.path('M-3.600 0h7.200l-.6 1.900h-6z', P.dark(c, 0.35));
  };
  var little = function (x, y, r, c, tag) { return D.path('M' + x + ' ' + (y + r * 1.12) + 'l-' + r * 0.24 + ' ' + r * 0.32 + 'h' + r * 0.48 + 'z', P.dark(c, 0.2)) + D.oval(x, y, r * 0.93, r * 1.12, c) + D.oval(x + r * 0.2, y + r * 0.3, r * 0.62, r * 0.74, P.dark(c, 0.12), 'opacity=".5"') + D.oval(x - r * 0.34, y - r * 0.45, r * 0.24, r * 0.34, '#ffffff', 'opacity=".85"') + (tag ? K.txt(x, y + r * 0.42, '+' + show(1), r * (EACH === 1 ? 1.05 : 0.72), '#ffffff') : ''); };
  var sack = function (x, y, s, tag) { return P.at(x, y, s, '<path d="M-1 -5.300q1 -.8 2 0l.5 1.500q2.700 1 2.900 4.600 .1 2.400 -1.600 2.600h-5.600q-1.700 -.2 -1.600 -2.600 .2 -3.600 2.900 -4.600z" fill="#c98f4e"/><path d="M.6 -3.700q3.700 .8 3.800 4.500 .1 2.400 -1.600 2.600h-2.600q3 -2.600 .4 -7.100z" fill="#8f5a2c" opacity=".45"/><path d="M-1.700 -3.700h3.400" stroke="#6b3a1c" stroke-width=".9" stroke-linecap="round"/><path d="M-3.300 .6q.4 -1.900 1.500 -2.700" stroke="#ffe3b5" stroke-width=".7" fill="none" stroke-linecap="round" opacity=".8"/>' + (tag ? K.txt(0, 2, show(-1), EACH === 1 ? 3.4 : 2.5, '#4a1c04') : '')); };
  var pilot = function (x, y, m, wave) { // stands in the basket, y is the rim
    var sk = '#a9683f', arm = m === 'yay' ? 'M-2.600 -3.600L-5 -8.400M2.600 -3.600L5 -8.400' : m === 'oh' ? 'M-2.600 -3.400L-4.200 -6.400M2.600 -3.400L4.200 -6.400' : 'M-2.600 -3.400L-3.900 -.4M2.600 -3.400L' + (wave ? '5 -7.600' : '3.900 -.4');
    return P.at(x, y, 1, D.path(arm, 'none', 'stroke="#f6b73c" stroke-width="1.700"') + D.path('M-3 1v-3q0 -2.600 3 -2.600t3 2.600v3z', '#f6b73c') + D.path('M2 -4.600q3 -1.200 4.800 .6 1.600 -.3 2.400 .8 -2.600 .9 -4 .1 -1.600 .4 -3.200 0z', RED) + D.rect(-2.500, -5.200, 5, 1.600, RED, 0.8) + D.oval(0, -7.700, 2.700, 2.900, sk) + D.path('M-2.900 -8q0 -3.300 2.900 -3.300t2.900 3.300q-2.900 -1 -5.800 0z', '#7a3b2a') + D.path('M-2.700 -9h5.400', 'none', 'stroke="#3a1a1a" stroke-width=".5"') + D.circ(-1.200, -9.300, 0.95, '#bfe9ee', 'stroke="#3a1a1a" stroke-width=".4"') + D.circ(1.200, -9.300, 0.95, '#bfe9ee', 'stroke="#3a1a1a" stroke-width=".4"')
      + D.circ(-1, -7.300, 0.34, INK) + D.circ(1, -7.300, 0.34, INK) + (m === 'oh' ? D.oval(0, -5.900, 0.55, 0.7, '#5a1d1d') : m === 'yay' ? D.path('M-1.100 -6.400q1.100 1.700 2.200 0z', '#fff', 'stroke="#5a1d1d" stroke-width=".3"') : D.path('M-.9 -6.200q.9 .6 1.800 0', 'none', 'stroke="#5a1d1d" stroke-width=".4"')));
  };
  // where little balloon i floats and sandbag i hangs, measured from the basket's floor
  var tie = function (i) { var row = Math.floor(i / 3); return [82.6 + (i % 3) * 5.2 + (row % 2 ? 1.4 : 0), -14.6 - row * 6.1]; }, hook = function (i) { return [CX - 12.8 + (i % 6) * 4.6, 6.6 + Math.floor(i / 6) * 6.3]; };

  // what is brought, who waits for it, and who lives at the other doors
  var CARGO = [['🍕', 'Pizza', '🦙', 'Pizza. Finally. I ordered on Tuesday.'], ['🌮', 'Tacos', '🦝', 'Tacos! For me and my nine friends. I have no friends.'], ['🎂', 'A cake', '🐐', 'A cake! I will share it. No, I will not.'], ['🎻', 'A violin', '🦩', 'A violin. The neighbors will love this.'], ['🛁', 'A bathtub', '🐊', 'My bathtub! It only took eleven years.'], ['🧦', 'One sock', '🐙', 'One sock. Seven more to go.']];
  var HOME = [['🪿', 'Occupied! I am in the bath.', '🛁'], ['🐻', 'Not mine. I ordered honey.', '🍯'], ['🦅', 'Shhh. I am on a call.', '📞'], ['🐙', 'Not mine. I ordered eight socks.', '🧦']];
  // round 1 has one job. Plus: only the shelf is open. Minus: only what hangs on the basket can be touched (as long as the known slip can still be made that way)
  var easy = function (G) { var r = G.r, q = r.trap - r.from; return G.teach < 2 || r.gust || r.zero ? '' : r.op === '+' ? 'on' : (q < 0 ? r.heat >= -q : r.bags >= q) ? 'off' : ''; };
  var lim = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  S.shell.add('balloon', function (spec) {
    if (spec.each != null && [1, 0.5, 0.25, 0.2, 0.1].indexOf(spec.each) < 0) fail('balloon', '`each` is 0.5, 0.25, 0.2 or 0.1'); EACH = spec.each || 1;
    var sgn = function (v) { return v < 0 ? '(' + show(v) + ')' : show(v); }, neg = show, worth = show(1), some = function (n, bag) { return n + (bag ? (n === 1 ? ' sandbag' : ' sandbags') : (n === 1 ? ' little balloon' : ' little balloons')); };
    var push = function (v) { return (v > 0 ? 'up ' : 'down ') + show(Math.abs(v)); }, load = function (G) { return CARGO[G.index % CARGO.length]; };
    return K.build('balloon', spec, {
      picks: ['🎈', '🟣', '🟠', '🟢', '🔵', '🟡'], pickKey: 'balloons', pickLabel: 'Fly this balloon', lines: ['Pick your balloon!', 'Heat it up! Tap 3 times.'], intro: 'Pick a balloon. Heat it up!',
      hostLabel: 'The pilot', emoji: '🎈', done: 'Everything delivered!', last: 'Last parcel. It is a big one.', askSize: 4.1, height: 124, cheerAt: [66, 30], finale: 3600,
      read: function (o, name) {
        var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; };
        if (!int(o.heat, 0, 9) || !int(o.bags, 0, 9)) fail('balloon', name + ' needs `heat` and `bags` from 0 to 9');
        var from = o.heat - o.bags, ans, key;
        var gust = Array.isArray(o.gust) ? o.gust : null, sum = gust ? gust.reduce(function (a, v) { return a + v; }, 0) : 0;
        if (gust) { if (gust.length < 1 || gust.length > 2 || !gust.every(function (v) { return int(v, -9, 9) && v; }) || !sum) fail('balloon', name + ': `gust` is one or two pushes from −9 to 9 that do not cancel out'); ans = from - sum; key = sum > 0 ? 'bagIn' : 'heatIn'; }
        else if (o.zero) { if (!from) fail('balloon', name + ': with `zero` the balloon must not start at 0'); ans = 0; key = from < 0 ? 'heatIn' : 'bagIn'; }
        else {
          if ((o.op !== '+' && o.op !== '−') || !int(o.n, -9, 9) || !o.n) fail('balloon', name + ' needs `op` ("+" or "−") and `n` from −9 to 9');
          ans = o.op === '+' ? from + o.n : from - o.n; key = o.op === '+' ? (o.n > 0 ? 'heatIn' : 'bagIn') : (o.n > 0 ? 'heatOut' : 'bagOut');
          if ((key === 'heatOut' && o.heat < o.n) || (key === 'bagOut' && o.bags < -o.n)) fail('balloon', name + ': there is not enough in the basket to take ' + Math.abs(o.n) + ' out');
        }
        if (!int(ans, -10, 10) || !int(o.trap, -10, 10) || o.trap === ans || o.trap === from) fail('balloon', name + ' needs an answer from −10 to 10 and a `trap` that is neither the answer nor the start');
        return { kind: gust ? 'gust' + gust.length : o.zero ? 'zero' : key, heat: o.heat, bags: o.bags, from: from, zero: !!o.zero, gust: gust, sum: sum, op: o.op, n: o.n || 0, ans: ans, trap: o.trap, key: key, times: Math.abs(ans - from) };
      },
      data: function (G) { return { h: G.r.from, heat: G.r.heat, bags: G.r.bags }; },
      say: function (G) { return G.r.gust ? 'Our customer is looking for a wallet. The wind must not move us. Load the opposite.' : G.r.zero ? 'Go back to 0, the street. You can only put things on.' : (/^bag/.test(G.r.key) ? 'A sandbag sinks us ' + worth + '. A little balloon lifts us ' + worth + '.' : 'A little balloon lifts us ' + worth + '. A sandbag sinks us ' + worth + '.') + ' Plus puts on. Minus takes off.'; },
      ask: function (G) {
        var r = G.r, how = { heatIn: 'Tie on ' + some(r.times), bagIn: 'Hang on ' + some(r.times, true), heatOut: 'Pull off ' + some(r.times), bagOut: 'Throw out ' + some(r.times, true) }[r.key];
        if (r.gust) return (r.gust.length > 1 ? 'Two gusts: ' + push(r.gust[0]) + ', then ' + push(r.gust[1]) + '.' : 'The wind will push us ' + push(r.sum) + '.') + (G.teach >= 2 ? ' ' + how + '!' : ' Stay\u00a0at\u00a0door\u00a0' + neg(r.from) + '!');
        if (r.zero) return 'We are at ' + neg(r.from) + '. What do we put on to get to 0?';
        return load(G)[1] + ' for door ' + neg(r.from) + ' ' + r.op + ' ' + sgn(r.n) + '. ' + (G.teach >= 2 ? how + '!' : 'We\u00a0are\u00a0at\u00a0' + neg(r.from) + '.');
      }, action: function (G) { return G.r.gust ? 'Let go!' : G.r.zero ? 'Land!' : 'Knock!'; },
      // the example that opens the game: what to do, and what the parts are
      how: function (G) {
        var r = G.r, what = some(r.times, /bag/.test(r.key)), one = /bag/.test(r.key) ? 'sandbag' : 'little balloon', goes = r.ans > r.from ? 'lifts' : 'sinks'; what = what.charAt(0).toUpperCase() + what.slice(1);
        if (r.gust) return ['The wind will push us ' + push(r.gust[0]) + '.', { at: 1, say: 'Each ' + one + ' pulls ' + (r.ans > r.from ? 'up' : 'down') + ' ' + worth + '.' }];
        if (r.zero) return ['A ' + one + ' ' + goes + ' us ' + worth + '.', { at: 1, say: 'Stop at 0, the street.' }];
        return [(r.op === '+' ? 'Plus puts on. ' : 'Minus takes off. ') + what + '.', { at: 1, say: r.op === '+' ? 'Each ' + one + ' ' + goes + ' us ' + (EACH === 1 ? '1 door.' : worth + '.') : r.key === 'bagOut' ? 'Lighter! We go up ' + (EACH === 1 ? '1 door.' : worth + '.') : 'One less! We go down ' + (EACH === 1 ? '1 door.' : worth + '.') }];
      },
      // what a tutor would say while the hand plays the same kind of round
      lesson: function (G) {
        var r = G.r, k = r.times, n = show(k), rise = r.ans > r.from, bags = some(k, true), bal = some(k), end = { at: k, say: (rise ? 'Up ' : 'Down ') + n + ' from ' + neg(r.from) + ' is door ' + neg(r.ans) + '.' };
        if (r.gust) {
          var way = r.sum > 0 ? 'up' : 'down', back = r.sum > 0 ? 'down' : 'up', first = push(r.gust[0]), l = [];
          l.push(r.gust.length > 1 ? first.charAt(0).toUpperCase() + first.slice(1) + ', then ' + push(r.gust[1]) + '. Together: ' + way + ' ' + n + '.' : 'The wind goes ' + way + ' ' + n + '. We need ' + back + ' ' + n + ' to undo it.');
          l.push({ at: 1, say: r.gust.length > 1 ? 'To undo it we need ' + back + ' ' + n + (r.sum > 0 ? ': sandbags.' : ': little balloons.') : (r.sum > 0 ? 'Each sandbag is ' + worth + ' down.' : 'Each little balloon is ' + worth + ' up.') });
          l.push({ at: k, say: (r.sum > 0 ? n + ' up and ' + n + ' down' : n + ' down and ' + n + ' up') + ' make 0. We stay put!' }); return l;
        }
        if (r.zero) return ['We are ' + n + (rise ? ' under' : ' over') + ' the street. We need ' + (rise ? bal : bags) + '.', { at: k, say: neg(r.from) + ' and ' + (rise ? n : '−' + n) + ' are opposites. They make 0.' }];
        if (r.key === 'bagIn') return ['Plus means put on. ' + sgn(r.n) + ' is ' + bags + '.', { at: 1, say: 'Sandbags are heavy. Each one sinks us ' + worth + '.' }, end];
        if (r.key === 'heatIn') return ['Plus means put on. ' + neg(r.n) + ' is ' + bal + '.', { at: 1, say: 'Each little balloon lifts us ' + worth + '.' }, end];
        if (r.key === 'bagOut') return ['Minus means take off. ' + sgn(r.n) + ' is ' + bags + '.', { at: 1, say: 'Lighter! Each bag we lose lifts us ' + worth + '.' }, end];
        return ['Minus means take off. ' + neg(r.n) + ' is ' + bal + '.', { at: 1, say: 'Each little balloon we lose sinks us ' + worth + '.' }, end];
      },
      win: function (G) {
        var r = G.r; if (r.gust) return 'Yes! ' + (r.gust.length > 1 ? r.gust.map(sgn).join(' + ') + ' = ' + neg(r.sum) + ', and ' : '') + neg(r.sum) + ' + ' + sgn(-r.sum) + ' = 0. We did not move.';
        return r.zero ? 'Yes! ' + neg(r.from) + ' + ' + sgn(-r.from) + ' = 0.' : r.n < 0 ? 'Yes! ' + neg(r.from) + ' ' + r.op + ' ' + sgn(r.n) + ' is the same as ' + neg(r.from) + (r.op === '+' ? ' − ' : ' + ') + neg(-r.n) + '. It is ' + neg(r.ans) + '.' : 'Yes! ' + neg(r.from) + ' ' + r.op + ' ' + neg(r.n) + ' = ' + neg(r.ans) + '.';
      },
      why: function (G) { var r = G.r; return r.gust ? (r.gust.length > 1 ? 'Put the two pushes together first. Then add the opposite: same size, other way.' : 'To undo a push, add its opposite: the same size, the other way.') : r.zero ? 'A number and its opposite make 0.' : r.key === 'bagOut' ? 'Taking away a negative is like adding. Throw out sandbags and you go UP.' : r.key === 'bagIn' ? 'Adding a negative takes you DOWN. Sandbags are heavy.' : r.key === 'heatOut' ? 'Taking away little balloons takes you DOWN.' : 'Adding little balloons takes you UP.'; },
      steps: function (G, slip) {
        var r = G.r, v = slip ? r.trap : r.ans, diff = v - r.from, id = !slip ? r.key : easy(G) === 'off' ? (diff > 0 ? 'bagOut' : 'heatOut') : diff > 0 ? 'heatIn' : 'bagIn', out = [], i, one = { heatIn: { drag: 'heatIn', to: 'basket' }, bagIn: { drag: 'bagIn', to: 'basket' }, bagOut: { drag: 'bagOut', toXY: [39, 96] }, heatOut: { drag: 'heatOut', toXY: [40, 44] } }[id];
        for (i = 0; i < Math.abs(diff); i++) out.push(one); return out;
      },
      check: function (r, d) { return d.h === r.ans; }, trap: function (r, d) { return d.h === r.trap; },
      ready: function (r, d) { return d.moved; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, M = X.memo, BY = r.gust && r.sum < 0 ? 66 : 77, one = easy(X.G), only = r.zero || !!r.gust || one === 'on', cargo = load(X.G), heatUp = 0, shown = null, scene = '', mood = 'idle', thrown = 0, out = false, loose = false, near = null, farG = null, sky = null, trail = null, air = null; M.served = M.served || [];
        // the town and the far rim are drawn once and then slide, so the eye sees the balloon rise
        var W = st.sprite({ html: '<svg viewBox="0 0 100 124" style="width:100%;height:100%;overflow:hidden;display:block"><g data-l="far">' + far() + '</g><g data-l="sky">' + P.cloud(50, -62, 1, '#ffffff', 'opacity=".9"') + P.cloud(88, -84, 0.8, '#ffffff', 'opacity=".9"') + P.cloud(44, -104, 0.7, '#ffffff', 'opacity=".9"') + '</g><g data-l="near">' + town(M.served) + '<g data-l="trail"></g></g><g data-l="air"></g></svg>', w: 100, h: 124, x: 50, y: 62, z: 2, label: 'The canyon town: a door for every height' }); W.el.style.pointerEvents = 'none';
        ['near', 'far', 'sky', 'trail', 'air'].forEach(function (n) { var g = W.el.querySelector('[data-l=' + n + ']'); if (n === 'near') near = g; else if (n === 'far') farG = g; else if (n === 'sky') sky = g; else if (n === 'trail') trail = g; else air = g; });
        var slide = function (h, ms) { var t = function (g, y) { g.style.transition = fx.calm || !ms ? 'none' : 'transform ' + ms + 'ms cubic-bezier(.3,1.25,.5,1)'; g.style.transform = 'translate(0px,' + y.toFixed(2) + 'px)'; }; if (out) return; t(near, BY + h * LV); t(farG, 76 + h * 5); t(sky, BY + 20 + h * LV * 0.7); };
        var V = K.view(X, 0, 0, 100, 124, 3, true), tint = function () { return COL[M.kind] || COL[0]; };
        var at = function () { return loose !== false ? loose : shown ? shown.h : r.gust ? r.from : d.h; };   // the height the town is drawn at
        // warm-up: three bursts of flame fill the balloon
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 40, h: 46, x: CX, y: BY - 32, label: 'The burner', hand: [CX + 5, BY - 16], onTap: function (n) { heatUp = n; mood = n > 2 ? 'yay' : 'idle'; sound('chop'); fx.boom(st, 'ember', CX, BY - 21, { n: 16 + n * 6, colors: ['#fff3b0', '#ffb02e', '#ff6b35'] }); } });

        /* ---------- hands. Every piece is a thing to carry: a spare one to the basket, one of ours over the side */
        var html = function (svg) { return '<svg viewBox="0 0 12 14" style="width:100%;height:100%;overflow:visible;cursor:grab">' + D.rect(0, 0, 12, 14, 'rgba(0,0,0,0)') + svg + '</svg>'; };
        var hop = function (dy) { var g = V.sprite.el.querySelector('[data-c]'); if (g && g.animate && !fx.calm) g.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(0,' + dy + 'px) rotate(' + (dy < 0 ? -1.4 : 1.2) + 'deg)' }, { transform: 'translate(0,' + -dy * 0.3 + 'px)' }, { transform: 'translate(0,0)' }], { duration: 620, easing: 'ease-out' }); };
        // something falls past the doors, or floats off into the sky
        var fling = function (bag, x, y) {
          var dy = bag ? 118 - y : -40 - y, e = document.createElementNS('http://www.w3.org/2000/svg', 'g'), kill = function () { if (e.parentNode) e.parentNode.removeChild(e); }; if (fx.calm || !e.animate) return; e.innerHTML = '<g transform="translate(' + x + ' ' + y + ')">' + (bag ? sack(0, 0, 1.05) : little(0, 0, 3.6, '#ff8a4c') + D.path('M0 5q-1 3 .4 6', 'none', 'stroke="#fff6e4" stroke-width=".4"')) + '</g>'; air.appendChild(e);
          e.style.transformBox = 'fill-box'; e.style.transformOrigin = 'center'; var a = e.animate(bag ? [{ transform: 'translate(0,0) rotate(0)' }, { transform: 'translate(-3px,-5px) rotate(-30deg)', offset: 0.2, easing: 'ease-in' }, { transform: 'translate(-9px,' + dy + 'px) rotate(-190deg)' }] : [{ transform: 'translate(0,0)' }, { transform: 'translate(5px,' + dy * 0.4 + 'px)' }, { transform: 'translate(-4px,' + dy * 0.7 + 'px)' }, { transform: 'translate(4px,' + dy + 'px)' }], { duration: bag ? 620 : 1500, easing: bag ? 'linear' : 'ease-in' }); a.onfinish = kill;
          if (bag) X.sk.after(600, function () { thrown += 1; fx.boom(st, 'dust', x - 9, 103, { n: 9 }); if (thrown % 3 === 2) fx.note(st, x - 9, 96, ['Hey!', 'Ow!', 'Rude!'][Math.floor(thrown / 3) % 3], '#ffffff'); });
        };
        var move = function (id, x, y) {
          var bag = /bag/.test(id), on = /In$/.test(id), dh = bag === on ? -1 : 1, n = bag ? d.bags : d.heat, a;
          if (d.h + dh > 10 || d.h + dh < -10 || (on ? n >= 18 : n < 1)) { sound('no'); X.say(on && n >= 18 ? 'The basket is full.' : dh > 0 ? 'That is as high as the town goes.' : 'Any lower and we are swimming.'); return; }
          if (bag) d.bags += on ? 1 : -1; else d.heat += on ? 1 : -1; d.h += dh; d.moved = d.h !== r.from; mood = r.gust ? 'idle' : dh > 0 ? 'yay' : 'oh'; sound(dh > 0 ? 'pop' : 'tick');
          if (!on) fling(bag, x, y); else { a = bag ? hook(d.bags - 1) : tie(d.heat - 1); fx.boom(st, 'spark', a[0], BY + a[1], { n: 7, colors: bag ? ['#ffe3b5', '#c98f4e'] : ['#ffffff', '#ffd9a8'] }); }
          fx.note(st, 47, BY - 8, dh > 0 ? '+' + worth : show(-1), dh > 0 ? '#ffffff' : '#ffe08a'); X.sk.after(20, function () { hop(r.gust ? (dh > 0 ? -1.2 : 1.2) : dh > 0 ? -3.4 : 3); });
        };
        // a sprite that lies in its place again after every drop
        var grab = function (id, z, w, h, label) {
          var sp = X.g(st.sprite({ id: id, html: '', w: w, h: h, x: 50, y: 60, z: z, drag: true, kind: 'load', label: label }));
          sp.lay = function (x, y, svg) { sp.set({ html: html(svg), w: w, h: h }); if (sp.zoneRef) sp.zoneRef._remove(sp); sp.setHome(x, y); if (!sp.el.classList.contains('sk-held')) sp.moveTo(x, y, { jump: true }); sp.show(); }; return sp;
        };
        var drop = function (sp, zone) {
          var id = sp.id, x = sp.x, y = sp.y, away = Math.hypot(x - sp.homeX, y - sp.homeY), on = /In$/.test(id); if (sp.zoneRef) sp.zoneRef._remove(sp);
          if (X.won() || !X.started() || X.busy) { sp.home(); return; } X.wave += 1; X.say(X.askFor()); shown = null; scene = ''; loose = false;
          if (on ? zone === 'basket' : zone === 'sky' || away > 11) move(id, x, y); else if (on && away > 11) { fling(/bag/.test(id), x, y); sound('tick'); X.say(/bag/.test(id) ? 'That one missed the basket.' : 'Off it goes, without us.'); } X.draw();
        };
        st.zone({ id: 'sky', x: 0, y: 24, w: 100, h: 100, look: 'ghost', layout: 'free', label: 'Out in the open air', showLabel: false, accepts: 'load', z: 3, onDrop: function (sp) { drop(sp, 'sky'); } }).el.style.opacity = 0;
        st.zone({ id: 'basket', x: 47, y: 27, w: 52, h: BY - 2, look: 'ghost', layout: 'free', label: 'The balloon', showLabel: false, accepts: 'load', z: 3, onDrop: function (sp) { drop(sp, 'basket'); } }).el.style.opacity = 0;
        var H = { bagIn: grab('bagIn', 12, 15, 14, 'A spare sandbag, ' + show(-1) + '. Drag it to the basket'), heatIn: grab('heatIn', 12, 15, 14, 'A spare little balloon, +' + worth + '. Drag it to the basket'), bagOut: grab('bagOut', 13, 10, 11, 'A sandbag of ours, ' + show(-1) + '. Drag it over the side'), heatOut: grab('heatOut', 13, 10, 11, 'A little balloon of ours, +' + worth + '. Pull it off') };

        /* ---------- pictures */
        var tag = function (x, y, t, c) { return D.rect(x - 5.2, y - 3.4, 10.400, 6.400, '#fff8ea', 1.6, 'stroke="' + c + '" stroke-width=".8"') + K.txt(x, y + 1.500, t, 4.8, c); };
        var craft = function () {
          var s = '', i, a, k = X.step() < 2 ? 0.5 + heatUp * 0.167 : 1, live = X.started() && !X.won() && !shown, nb = d.bags, nh = d.heat; if (shown) { nb = shown.bags; nh = shown.heat; }
          s += '<g transform="translate(' + CX + ' ' + (BY - 21) + ') scale(' + (0.72 + 0.28 * k).toFixed(3) + ' ' + k.toFixed(3) + ')">' + bigOne(tint()) + '</g>';
          s += D.path('M' + (CX - 3.2) + ' ' + (BY - 19.4) + 'L' + (CX - 10) + ' ' + (BY - 9) + 'M' + (CX + 3.2) + ' ' + (BY - 19.4) + 'L' + (CX + 10) + ' ' + (BY - 9), 'none', 'stroke="#5c2a26" stroke-width=".6"') + D.path('M' + (CX - 2) + ' ' + (BY - 16.5) + 'q2 -5 2 -5.500q.4 2 2 5.500z', '#ffb02e', 'class="k-glow"') + D.rect(CX - 2, BY - 16.8, 4, 1.4, '#5c5a6a', 0.5);
          if (X.step() === 2) { for (i = 0; i < Math.min(nh, 18); i++) { a = tie(i); s += D.path('M' + a[0] + ' ' + (BY + a[1] + 4) + 'Q' + (a[0] - 1) + ' ' + (BY - 9) + ' ' + (CX + 11) + ' ' + (BY - 8.600), 'none', 'stroke="#fff6e4" stroke-width=".32"'); } for (i = 0; i < Math.min(nh - (live && canOff('heat') ? 1 : 0), 18); i++) { a = tie(i); s += little(a[0], BY + a[1], 3, ['#ff8a4c', '#ff6f61', '#ffb347'][i % 3]); } }
          s += pilot(CX - 3.5, BY - 8.4, mood, X.step() < 2) + (X.won() && !r.gust && !r.zero ? '' : D.pic(cargo[0], CX + 5.2, BY - 11.4, 8.5));
          // the basket: wicker, a leather rim
          s += D.path('M' + (CX - 11) + ' ' + (BY - 9.400) + 'h22l-1.600 9.400q-9.400 1.300 -18.800 0z', '#c0803f') + '<g stroke="#8a4f22" stroke-width=".55" fill="none" opacity=".75"><path d="M' + (CX - 10.6) + ' ' + (BY - 6.4) + 'q10.600 1.300 21.200 0M' + (CX - 10.2) + ' ' + (BY - 4.2) + 'q10.200 1.300 20.400 0M' + (CX - 9.8) + ' ' + (BY - 2) + 'q9.800 1.300 19.600 0"/>' + [-7, -3.5, 0, 3.5, 7].map(function (q) { return '<path d="M' + (CX + q) + ' ' + (BY - 9) + 'l' + -q * 0.1 + ' 9.500"/>'; }).join('') + '</g>' + D.path('M' + (CX + 4) + ' ' + (BY - 9.4) + 'h7l-1.600 9.400q-3 .5 -5.400 .6z', '#5c2a26', 'opacity=".25"') + D.rect(CX - 12, BY - 10.6, 24, 2.200, '#7a3b2a', 1.1) + D.rect(CX - 12, BY - 10.6, 24, 0.7, '#c98f6a', 0.35);
          if (X.step() === 2) { for (i = 0; i < Math.min(nb, 18); i++) { a = hook(i); if (i < 6) s += D.line(a[0], BY - 0.2, a[0], BY + a[1] - 4.6, '#5c2a26', 0.4); } for (i = 0; i < Math.min(nb - (live && canOff('bag') ? 1 : 0), 18); i++) { a = hook(i); s += sack(a[0], BY + a[1], 0.72); }
            s += tag(CX + 19, BY - 5, nh ? '+' + show(nh) : '0', '#c04a1c') + tag(CX + 19, BY + 6, nb ? show(-nb) : '0', '#7a3b14'); }
          return '<g data-c="1" style="transform-origin:' + CX + 'px ' + (BY - 20) + 'px"><g class="k-bob">' + s + '</g></g>';
        };
        var canOff = function (what) { return only ? (what === 'bag' ? d.bags > r.bags : d.heat > r.heat) : what === 'bag' ? d.bags > 0 : d.heat > 0; };
        // is this spare on the shelf now? In a round that only takes off, a spare shows up when something has to go back
        var spareOn = function (what) { if (one !== 'off') return true; var q = d.h - r.from, z = r.ans - r.from, stray = q * z < 0 || Math.abs(q) > Math.abs(z); return stray && (what === 'bag' ? d.bags < r.bags : d.heat < r.heat); };
        // jumps on the wall: from where we were to where we are, or what the wind will do and what the load undoes
        var jumps = function () {
          var s = '', marks = X.teach >= 1 || X.help || X.won() || shown, h, one = function (a, b, x, c, first) { var y1 = up(a) - 3, y2 = up(b) - 3; return D.path('M' + x + ' ' + y1 + 'Q' + (x + 6.5) + ' ' + (y1 + y2) / 2 + ' ' + (x + 0.6) + ' ' + y2, 'none', 'stroke="' + c + '" stroke-width="1.100"' + (first ? ' class="k-pop"' : '')) + D.poly([[x + 0.1, y2], [x + 3, y2 + (b > a ? 0.4 : -0.4)], [x + 1.8, y2 + (b > a ? 2.8 : -2.8)]], c); };
          var walk = function (a, b, x, c) { var q = b > a ? 1 : -1; for (h = a; h !== b; h += q) s += one(h, h + q, x, c, h + q === b); };
          if (r.gust) { if (!marks) return ''; var p = r.from; r.gust.forEach(function (g, i) { walk(p, p + g, 33.5 + i * 4.6, '#fff8ea'); p += g; }); var l = (shown ? shown.h0 : d.h) - r.from; if (l) walk(p, p + l, 33.5 + r.gust.length * 4.6, '#ffd23f'); return s; }
          var n = shown ? shown.h : d.h; if (n === r.from) return ''; if (marks) { walk(r.from, n, 33.5, '#fff8ea'); if (scene !== 'home' && !X.won()) s += D.rect(40, up(n) + (n > r.from ? 1.4 : -11), 6.6, 5.400, '#fff8ea', 2.700) + K.txt(43.3, up(n) + (n > r.from ? 5.5 : -6.900), show(Math.abs(n - r.from)), 4.2, n > r.from ? '#0a5c62' : '#8d2c1b'); } return s + D.rect(33.500, up(r.from) - 6.4, 11, 4.6, INK, 1.4, 'opacity=".78"') + K.txt(39, up(r.from) - 2.9, 'start', 3.4, '#fff8ea');
        };
        var cloudy = function () { // the wind has a face and holds its breath
          if (!r.gust || X.won() || loose !== false || !X.step()) return ''; var u = 0, dn = 0; return r.gust.map(function (g, i) { var y = g > 0 ? 95 - 14 * u++ : 34 + 14 * dn++, m = scene === 'blow' ? 'wow' : 'happy'; return '<g class="k-bob" style="animation-delay:' + i * -0.7 + 's">' + P.cloud(42, y + 1, 0.95, '#eef6fb') + P.face(40.4, y - 2.4, 0.78, m) + D.circ(38, y - 0.7, 0.8, '#ff9d8f', 'opacity=".6"') + D.circ(43, y - 0.7, 0.8, '#ff9d8f', 'opacity=".6"') + D.arrow(49.5, g > 0 ? y + 2 : y - 6, 49.5, g > 0 ? y - 6 : y + 2, TEAL, 1.2) + D.text(41, y + 6.6, 'wind ' + (g > 0 ? '+' : '−') + show(Math.abs(g)), 4.2, '#0a5c62') + '</g>'; }).join('');
        };
        var plankTo = function () { return D.poly([[31, BY - 0.3], [CX - 10, BY - 0.3], [CX - 10, BY + 1.2], [31, BY + 1.2]], '#b5773f', 'stroke="#5c2a26" stroke-width=".4"') + [36, 41, 46, 51].map(function (x) { return D.line(x, BY - 0.2, x, BY + 1.1, '#5c2a26', 0.4); }).join(''); };
        var deck = function () { // the supply shelf at the bottom: spare sandbags on the left, spare little balloons on the right
          if (X.step() < 2) return ''; var g = P.grad(['#8f5a3c', '#5f3328', '#3d2028']), s = g.def + D.rect(-1, 102.5, 102, 24, g.url) + D.rect(-1, 102.5, 102, 1.300, '#e0a56c') + D.rect(-1, 103.8, 102, 0.6, 'rgba(40,10,20,.4)'), i;
          if (X.won()) return s;
          if (spareOn('bag')) { s += D.rect(2, 107, 27, 16, 'rgba(255,240,215,.13)', 3) + '<g opacity=".55">'; for (i = 0; i < 4; i++) s += sack([6.4, 24.6, 10, 21][i], [118.4, 118.4, 112, 112][i], 0.9); s += '</g>'; }
          if (spareOn('heat')) { s += D.rect(71, 107, 27, 16, 'rgba(255,240,215,.13)', 3); [[75, 116], [94, 116], [79.5, 112], [89.5, 112]].forEach(function (a, q) { s += D.path('M' + a[0] + ' ' + a[1] + 'Q' + a[0] + ' 121 84.500 123', 'none', 'stroke="#fff6e4" stroke-width=".3"') + little(a[0], a[1], 3.3, ['#ff6f61', '#ffb347', '#ff8a4c', '#ff6f61'][q]); }); }
          return s;
        };
        // who opens: at the right door the customer, at any other door somebody who was busy
        var visit = function () {
          if (scene !== 'home' && !X.won()) return ''; if (r.gust && !X.won() && loose === false) return ''; var h = at(), s = door(BY, h, true) + D.circ(21, BY - 3.5, 8, '#ffe9a0', 'opacity=".4"'), w;
          if (X.won()) { if (r.zero) return D.pic(cargo[2], 38, BY - 5, 11, 'class="k-bob"'); return s + plankTo() + '<g class="k-pop">' + D.pic(cargo[2], 38, BY - 6.2, 13) + '</g>'; }
          w = who(h); return s + plankTo() + '<g class="k-pop">' + (w === HOME[0] ? D.pic('🛁', 38, BY - 4.6, 13) + D.pic('🪿', 37.500, BY - 10, 10) : D.pic(w[0], 38, BY - 6.2, 13) + D.pic(w[2], 46.500, BY - 3.200, 5.500)) + '</g>';
        }, who = function (h) { return HOME[((h * 3 + 40) + X.index) % HOME.length]; };
        var lens = function () { if (X.step() < 2 || out) return ''; return D.rect(2.4, BY - 7.5, 14.2, 8, 'none', 2, 'stroke="#ffd23f" stroke-width="1.300"') + (scene === 'home' || X.won() ? '' : D.path('M31.500 ' + (BY + 0.4) + 'H' + (CX - 11), 'none', 'stroke="#ffd23f" stroke-width=".9" stroke-dasharray="1.800 1.500"')); };
        // in a round with wind the customer stands in the door, and we are tied to it
        var waiting = function () { return r.gust && !X.won() && loose === false && X.step() === 2 ? door(BY, r.from, true) + D.pic(cargo[2], 21.200, BY - 3.200, 7) + D.path('M31 ' + (BY - 4) + 'Q44 ' + (BY + 1) + ' ' + (CX - 11) + ' ' + (BY - 7), 'none', 'stroke="#fff3dd" stroke-width="1"') + D.circ(31, BY - 4, 1.100, '#5c2a26') : ''; };
        // before the first move an arrow shows which way things go
        var hint = function () { if (!X.teach && !X.help || d.moved || shown || X.won() || X.step() < 2 || X.demo) return ''; var a, c = '#ffffff', q = 'class="k-glow" stroke-dasharray="2 1.600"'; if (r.key === 'bagOut') { a = hook(d.bags - 1); return D.path('M' + (a[0] - 3) + ' ' + (BY + a[1] + 3) + 'Q46 ' + (BY + 12) + ' 41 ' + (BY + 20), 'none', 'stroke="' + c + '" stroke-width="1.200" ' + q) + D.poly([[39.4, BY + 23.5], [39.200, BY + 18.800], [43.400, BY + 20.600]], c, 'class="k-glow"'); } if (r.key === 'bagIn') return D.path('M22 104Q30 ' + (BY + 16) + ' ' + (CX - 14) + ' ' + (BY + 15), 'none', 'stroke="' + c + '" stroke-width="1.200" ' + q) + D.poly([[CX - 11, BY + 14.8], [CX - 15, BY + 12.600], [CX - 14.600, BY + 17.200]], c, 'class="k-glow"'); if (r.key === 'heatIn') return D.path('M90 105Q93 ' + (BY + 12) + ' 90 ' + (BY - 1), 'none', 'stroke="' + c + '" stroke-width="1.200" ' + q) + D.poly([[89.500, BY - 4.500], [87.800, BY - 0.500], [92, BY - 0.800]], c, 'class="k-glow"'); return ''; };
        var draw = function () {
          var h = at(), live = X.started() && !X.won(), a, busy = scene === 'blow'; if (!out) { slide(h, X.step() < 2 ? 0 : loose !== false ? 900 : 480); trail.innerHTML = X.step() === 2 ? jumps() : ''; }
          if (out) { V.set(''); X.go([73, 116, 38, 12]); return; } V.set(waiting() + visit() + cloudy() + craft() + hint() + deck() + lens());
          var spare = live && !busy; if (spare && spareOn('bag')) H.bagIn.lay(15.5, 114, sack(6, 7.500, 1.5, true)); else H.bagIn.hide(); if (spare && spareOn('heat')) H.heatIn.lay(84.5, 113, little(6, 6.500, 5.6, '#ff8a4c', true)); else H.heatIn.hide();
          if (spare && !shown && canOff('bag') && d.bags <= 18) { a = hook(d.bags - 1); H.bagOut.lay(a[0], BY + a[1], sack(6, 7.500, 0.9)); } else H.bagOut.hide(); if (spare && !shown && canOff('heat') && d.heat <= 18) { a = tie(d.heat - 1); H.heatOut.lay(a[0], BY + a[1], little(6, 7, 3.75, ['#ff8a4c', '#ff6f61', '#ffb347'][(d.heat - 1) % 3])); } else H.heatOut.hide();
          // after the last win Finish goes to its last place at once, so it never jumps away under a finger
          X.go(X.step() !== 2 ? null : X.won() && !X.demo && X.index === X.total - 1 ? [73, 116, 38, 12] : [50, 115, 38, 13], X.G.r.gust ? 'Let go!' : r.zero ? 'Land!' : 'Knock!');
        };
        // the end: the camera pulls back and every door that got something is lit
        var pullBack = function () {
          M.served.push({ h: r.gust ? r.from : r.ans, who: cargo[2], what: cargo[0] }); if (X.index < X.total - 1 || X.demo) return;
          X.sk.after(1900, function () {
            var k = 0.46, home = up(r.gust ? r.from : r.ans), q = M.served.map(function (v, i) { var x = [36, 74, 55][i % 3], y = up(v.h); return D.rect(29, y - 0.3, x - 6, 1.600, '#7a4a2e', 0.5) + D.pic(v.who, x + 11, y - 9, 20) + '<g transform="translate(' + x + ' ' + y + ') scale(1.700)">' + plate(0, 0, v.h, true) + '</g>'; }).join('');
            near.innerHTML = town(M.served) + '<g transform="translate(140 ' + lim(home + 2, -60, 40) + ') scale(1.700)">' + bigOne(tint()) + D.path('M-3 2L-6 9M3 2L6 9', 'none', 'stroke="#5c2a26" stroke-width=".7"') + D.path('M-7 8.500h14l-1.200 7h-11.600z', '#c0803f') + pilot(0, 9.4, 'yay') + '</g>' + q; out = true; [near, farG, sky].forEach(function (g) { g.style.transition = fx.calm ? 'none' : 'transform 1300ms cubic-bezier(.4,0,.2,1)'; }); near.style.transform = 'translate(8px,76px) scale(' + k + ')'; farG.style.transform = 'translate(0px,76px)'; sky.style.transform = 'translate(0px,120px)'; X.draw(); fx.finale(X);
            M.served.forEach(function (v, i) { X.sk.after(1400 + i * 260, function () { fx.boom(st, 'star', 8 + [47, 85, 66][i % 3] * k, 74 + up(v.h) * k, { n: 8, size: 0.7 }); }); });
          });
        };
        return {
          draw: draw, picked: function () { draw(); }, begin: function () { mood = 'idle'; draw(); },
          point: function () {
            if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || d.h === r.ans || shown) return null; var a, k = d.h < r.ans ? (r.key === 'bagOut' && d.bags ? 'bagOut' : 'heatIn') : (r.key === 'heatOut' && d.heat ? 'heatOut' : 'bagIn'); if (one === 'off' && k === 'bagIn' && !spareOn('bag')) k = 'heatIn'; if (one === 'off' && k === 'heatIn' && !spareOn('heat')) return null;
            if (k === 'bagIn') return [17, 116]; if (k === 'heatIn') return [87, 116]; a = k === 'bagOut' ? hook(d.bags - 1) : tie(d.heat - 1); return [a[0] + 1, BY + a[1] + 2];
          },
          miss: function () {
            var got = d.h, end = lim(got + r.sum, -10, 10), w; shown = { h: r.gust ? end : got, h0: got, heat: d.heat, bags: d.bags }; mood = 'oh'; d.h = r.from; d.heat = r.heat; d.bags = r.bags; d.moved = false; X.sk.after(30, function () { st.changed(); });
            var back = function (ms) { X.later(ms, function () { shown = null; scene = ''; loose = false; mood = 'idle'; X.say(X.askFor()); }); };
            if (r.gust) { loose = end; scene = ''; w = who(end); sound('air'); fx.shake(st, 0.6); fx.boom(st, 'smoke', 42, r.sum > 0 ? 92 : 36, { n: 16 }); X.say('Whoosh! The wind took us ' + (end > r.from ? 'up' : 'down') + (X.solo ? '.' : ' to door ' + neg(end) + '.')); X.later(950, function () { scene = 'home'; X.say('“' + w[1] + '”'); }); back(3600); return; }
            if (r.zero) { X.say('This is door ' + neg(got) + ', not the street.'); back(3000); return; }
            w = who(got); scene = 'home'; X.say((X.solo ? '' : 'Door ' + neg(got) + '. ') + '“' + w[1] + '”'); back(3600);
          },
          win: function () {
            var other = !r.gust && !r.zero && (r.key === 'bagOut' ? d.bags === r.bags : r.key === 'heatOut' ? d.heat === r.heat : r.key === 'bagIn' ? d.bags === r.bags : d.heat === r.heat); shown = null; loose = false; mood = 'yay'; scene = 'home';
            if (r.zero) { X.say('Soft landing. Hello, street!'); fx.boom(st, 'dust', CX, BY + 12, { n: 16 }); pullBack(); return; }
            if (r.gust) { fx.boom(st, 'smoke', 42, r.sum > 0 ? 92 : 36, { n: 18 }); fx.shake(st, 0.5); X.sk.after(500, function () { fx.boom(st, 'confetti', 60, 40, { n: 40 }); }); X.say('Not a wobble! “Found my wallet!”'); pullBack(); return; }
            fx.fly(st, cargo[0], [CX + 5, BY - 11], [46, BY - 5], { size: 9, ms: 600, high: 10, then: function () { fx.boom(st, 'star', 44, BY - 8, { n: 16 }); } }); X.sk.after(300, function () { fx.boom(st, 'confetti', 60, 40, { n: 40 }); });
            X.say(other ? (r.n < 0 ? 'You did it with ' + (r.key === 'bagOut' ? 'balloons on. Same as bags out!' : 'balloons off. Same as bags on!') : 'You did it with sandbags. Same thing!') : '“' + cargo[3] + '”'); pullBack();
          }
        };
      }
    });
  });
})();
