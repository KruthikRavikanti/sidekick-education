/* Sidekick game shell: piratecrew. Parrot and the Crew. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   A pirate ship full of small math jobs. What the child does is always done for real by the crew, so a slip is something you can see.
     write: [30, 5]              deal 30 coins to 5 pirates by swiping the chest, then drag the numbers onto the plank: 30 ÷ 5 = 6
     write: [18, 6], bag: true   18 coins, 6 in a bag. Every swipe fills one bag: 18 ÷ 6 = 3.          trap (built in): 6 ÷ 18, the small number first
     family: [6, 7], given: 1    6, 7 and 42 sit in four rowboats: two × boats, two ÷ boats. A boat floats level only when both sides are the same.
                                 `given` boats are filled already. [6, 6] has only two boats.           trap (built in): 6 ÷ 42 = 7
     each: [42, 7], trap: 5      42 coins for 7 pirates. Drag the parrot up the mast to say how many each, then deal and see.
     rope: [9, 6], trap: 15      9 ropes, 6 feet each, end to end. Set the buoy where the last one ends. unit: 'feet'
     pour: [40, 8], trap: 6      a barrel for 40 liters, a bucket pours 8. How many buckets?
     plank: [15, 5], trap: 10    15 feet to the island, a plank is 5 feet. How many planks?
   Round keys: one of write, family, each, rope, pour, plank; bag, given, trap, unit; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), flags (six emoji), sea ('noon', 'sunset', 'night', 'lagoon'), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound;
  var SEAS = { noon: [['#2ea9e0', '#8fdcf2', '#fff2cf'], '#19a5b8', '#ffe07a'], sunset: [['#4b2f7d', '#c9507f', '#ff9d62', '#ffe0a0'], '#31789f', '#ffb45e'], night: [['#0d1440', '#27357a', '#7b5aa8'], '#1b4180', '#fff1c1'], lagoon: [['#0f8f9b', '#7edcc0', '#fdf4c4'], '#0fa08f', '#fff0a0'] };
  var SEA = 'noon', DECK = true;

  K.look('piratecrew', { world: 'sky|none|0||pluck|2', host: '🦜', fx: 'splash', art: function (p) {
    var o = SEAS[SEA], T = p.T, y0 = p.top, sky = P.grad(o[0]), hy = y0 + (DECK ? 51 : 31), s = sky.def + '<rect width="100" height="' + T + '" fill="' + sky.url + '"/>', i, dark = SEA === 'night', w = P.grad(['#c98a4b', '#a8672f', '#8a4f22']), x;
    if (dark) for (i = 0; i < 46; i++) s += D.circ(p.rnd() * 100, p.rnd() * (hy - 4), 0.15 + p.rnd() * 0.45, '#fff', 'opacity="' + (0.4 + p.rnd() * 0.6) + '"');
    s += dark ? P.moon(76, y0 - 8, 5) : D.circ(74, hy - 9, 17, o[2], 'opacity=".28"') + D.circ(74, hy - 9, 10, o[2], 'opacity=".5"') + D.circ(74, hy - 9, 6.4, '#fff6d6');
    if (!dark) s += P.cloud(16, y0 - 9, 0.9, '#ffffff', 'opacity=".85"') + P.cloud(58, y0 - 14, 0.7, '#ffffff', 'opacity=".7"') + P.cloud(93, y0 + 12, 0.6, '#ffffff', 'opacity=".55"');
    // a far island with two palms
    var land = dark ? '#33507a' : '#e9c67e', leaf = dark ? '#2c6a63' : '#3f9e5a';
    var palm = function (px, py, k, lean) { var t = '', a; for (a = 0; a < 7; a++) { var q = [[-7.6, 2.4], [-6.6, -2], [-3, -4.4], [3, -4.4], [6.6, -2], [7.6, 2.4], [0.6, 4]][a]; t += '<path d="M0 0Q' + q[0] * 0.5 + ' ' + (q[1] - 3.4) + ' ' + q[0] + ' ' + q[1] + 'Q' + q[0] * 0.4 + ' ' + (q[1] - 0.8) + ' 0 .8z" fill="' + (a % 2 ? leaf : P.dark(leaf, 0.14)) + '" transform="translate(' + lean + ' -11)"/>'; } return P.at(px, py, k, '<path d="M-.7 0Q' + (lean * 0.2) + ' -6 ' + (lean - 0.4) + ' -11h.9Q' + (lean * 0.4) + ' -6 .8 0z" fill="' + (dark ? '#4a4a6a' : '#a87440') + '"/>' + t); };
    s += D.path('M2 ' + (hy + 1) + 'q14 -9 30 0z', land) + palm(14, hy - 3.4, 0.7, 2) + palm(20, hy - 3.6, 0.55, -2);
    s += P.water(0, hy, 100, T - hy, o[1]); for (i = 0; i < 16; i++) { x = p.rnd() * 92; var wy = hy + 4 + p.rnd() * (DECK ? 8 : T - hy - 30); s += D.path('M' + x + ' ' + wy + 'q1.6 -1.1 3.2 0t3.2 0', 'none', 'stroke="#fff" stroke-width=".5" opacity=".35"'); }
    if (DECK) {
      // the deck: planks that run away from us, a rail, a mast at each side
      var fy = y0 + 61; s += w.def + '<rect x="0" y="' + fy + '" width="100" height="' + (T - fy) + '" fill="' + w.url + '"/>'; for (i = -9; i <= 9; i++) s += D.line(50 + i * 5.6, fy, 50 + i * 13, T, '#6f3d18', 0.45, 'opacity=".55"'); for (i = 0; i < 9; i++) s += D.line(4 + p.rnd() * 86, fy + 8 + i * 7.5, 0, 0, 'none');
      s += D.rect(0, fy - 9, 100, 2.2, '#d89a57', 0.8) + D.rect(0, fy - 7.1, 100, 0.7, '#7a4519') + D.rect(0, fy - 1.2, 100, 2.4, '#7a4519'); for (i = 0; i < 13; i++) s += D.path('M' + (4 + i * 7.7 - 0.9) + ' ' + (fy - 6.6) + 'q-1 2.6 0 5.6h1.8q1 -3 0 -5.6z', '#c98a4b');
    } else { var py = y0 + 96; s += w.def + D.rect(0, py, 100, T - py, w.url); for (i = 0; i < 9; i++) s += D.line(i * 12.5, py, i * 12.5, T, '#6f3d18', 0.45, 'opacity=".5"'); s += D.rect(0, py, 100, 1.6, '#d89a57') + D.rect(0, py + 1.6, 100, 0.8, '#7a4519'); }
    return s;
  } });

  /* ------------------------------------------------------------ painted things of this world */
  var SKIN = ['#f0c3a0', '#8d5a3b', '#e2ab82', '#5e3a26', '#c68a5e', '#f6d0b0', '#a86f45', '#d9a066'], CLOTH = ['#e63946', '#2f7bf0', '#ffb703', '#21b3a5', '#8f56e0', '#ff7b54', '#3fa65f', '#ef4f9d'];
  // a pirate standing on (x, y), about 9 wide and 17 tall. i picks the clothes. mood: happy, grump, wow, plain
  function pir(x, y, s, i, mood, more) {
    var sk = SKIN[i % 8], c = CLOTH[i % 8], h = i % 4, up = mood === 'happy', o = D.oval(0, 0.1, 4.6, 0.9, 'rgba(30,12,5,.28)');
    o += '<path d="M-1.9 -.4v-2.6M1.9 -.4v-2.6" stroke="#3b2a4a" stroke-width="2.3" stroke-linecap="round"/>' + '<path d="' + (up ? 'M-3.4 -7l-2.6 -4.2M3.4 -7l2.6 -4.2' : 'M-3.4 -6.8q-2 1.4 -1.4 3.6M3.4 -6.8q2 1.4 1.4 3.6') + '" stroke="' + sk + '" stroke-width="1.7" stroke-linecap="round" fill="none"/>';
    o += '<path d="M-3.9 -2.2q-.7 -5.4 1.2 -6.4h5.4q1.9 1 1.2 6.4z" fill="' + (i % 2 ? '#ffffff' : c) + '"/><path d="M-4 -3.9h8M-3.8 -5.9h7.6" stroke="' + (i % 2 ? c : '#ffffff') + '" stroke-width="' + (i % 2 ? 1 : 0.55) + '"/><path d="M-4 -2.7h8v1.1h-8z" fill="#3b2412"/><rect x="-.8" y="-2.9" width="1.6" height="1.5" rx=".3" fill="#ffd23f"/>';
    if (h === 2) o += '<circle cx="0" cy="-12.6" r="4.9" fill="' + (i > 3 ? '#e0672f' : '#2b1a12') + '"/>';
    o += D.circ(-3.7, -11.3, 0.9, sk) + D.circ(3.7, -11.3, 0.9, sk) + D.circ(0, -11.6, 3.8, sk) + D.circ(3.9, -10.2, 0.45, '#ffd23f');
    if (h === 3) o += '<path d="M-3.7 -11.2q0 4.4 3.7 4.8 3.7 -.4 3.7 -4.8 -1.5 1.6 -3.7 1.6t-3.7 -1.6z" fill="' + (i > 3 ? '#e9e4ea' : '#7a3f22') + '"/>';
    o += D.circ(-1.4, -11.9, 0.6, '#2b1a12') + (i % 5 === 1 ? '<path d="M-3.4 -13.4l6.8 2.2" stroke="#2b1a12" stroke-width=".5"/>' + D.circ(1.5, -11.8, 1.15, '#2b1a12') : D.circ(1.4, -11.9, 0.6, '#2b1a12'));
    o += up ? '<path d="M-1.5 -10.3q1.5 .5 3 0 -.2 2 -1.5 2t-1.5 -2z" fill="#8c2f3c"/>' : mood === 'grump' ? '<path d="M-1.3 -9.1q1.3 -1.2 2.6 0" fill="none" stroke="#2b1a12" stroke-width=".55" stroke-linecap="round"/><path d="M-2.5 -13.2l1.7 .6M2.500 -13.2l-1.7 .6" stroke="#2b1a12" stroke-width=".5" stroke-linecap="round"/>' : mood === 'wow' ? D.oval(0, -9.4, 0.8, 1.1, '#8c2f3c') : '<path d="M-1.300 -9.9q1.300 1.1 2.600 0" fill="none" stroke="#2b1a12" stroke-width=".55" stroke-linecap="round"/>';
    o += h === 0 ? '<path d="M-4 -12.6q.2 -3.8 4 -3.8t4 3.8q-4 -1.500 -8 0z" fill="' + c + '"/><path d="M3.800 -12.900l2.400 -.9 -.8 1.300 1 1.300z" fill="' + c + '"/><g fill="#fff"><circle cx="-1.6" cy="-14.4" r=".4"/><circle cx="1.300" cy="-14.700" r=".4"/><circle cx="0" cy="-13.700" r=".4"/></g>' : h === 1 ? '<path d="M-6 -13.200Q0 -20.500 6 -13.200 0 -15.400 -6 -13.200z" fill="#2c2c3a"/><path d="M-6 -13.200Q0 -15.400 6 -13.200" fill="none" stroke="#ffd23f" stroke-width=".6"/><path d="M0 -17l.5 1 1.100 .1 -.8 .7 .2 1.100 -1 -.6 -1 .6 .2 -1.100 -.8 -.7 1.100 -.1z" fill="#fff"/>' : h === 2 ? '<path d="M-4.200 -13.700q4.200 -2 8.400 0l-.2 1.300q-4 -1.700 -8 0z" fill="' + c + '"/>' : '<path d="M-3.900 -13q.3 -3.200 3.900 -3.200t3.900 3.200z" fill="' + c + '"/><path d="M-3.900 -13.100h7.800" stroke="#fff" stroke-width=".9" stroke-linecap="round"/><path d="M1 -16q2.400 -3 4 -1.400 -1.200 1.800 -3.400 2z" fill="#7ee0c8"/>';
    return (more ? '<g ' + more + '>' : '') + P.at(x, y, s, o) + (more ? '</g>' : '');
  }
  // coins lying flat in piles of five, seen from the side, so 7 is seen as 5 and 2. from: coins from this one on drop in late
  function pile(x, y, n, w, from, ghost) {
    var o = '', k, h = w * 0.31, cols = Math.max(1, Math.ceil(n / 5)); for (k = 0; k < n; k++) { var c = Math.floor(k / 5), cx = x + (c - (cols - 1) / 2) * (w + 0.5), cy = y - (k % 5 + 1) * h; o += ghost ? D.rect(cx - w / 2, cy, w, h * 0.86, 'rgba(255,240,190,.5)', h * 0.35, 'stroke="#fff" stroke-width=".35"') : '<g' + (from != null && k >= from && !fx.calm ? ' class="k-pop" style="animation-delay:.4s"' : '') + '>' + D.rect(cx - w / 2, cy, w, h * 0.92, '#ffc93c', h * 0.35, 'stroke="#c57e10" stroke-width=".28"') + D.rect(cx - w * 0.36, cy + h * 0.18, w * 0.5, h * 0.2, '#fff3b0', h * 0.1) + '</g>'; } return o;
  }
  var coinHtml = '<svg viewBox="0 0 10 10" style="width:100%">' + P.coin(5, 5, 4.2) + '</svg>';
  var bag = function (x, y, s, c, more) { return P.at(x, y, s, D.oval(0, 0.2, 4.6, 0.9, 'rgba(30,12,5,.28)') + '<path d="M-4.600 -.6q-1.600 -5.400 1.800 -8.600h5.600q3.400 3.200 1.800 8.600 -4.600 1.400 -9.200 0z" fill="' + c + '"/><path d="M-3 -9.200q-1 -1.600 -1.800 -2.600 4.800 1 9.600 0 -.8 1 -1.800 2.600z" fill="' + c + '"/><path d="M-3.200 -9.300h6.400" stroke="#ffd23f" stroke-width="1" stroke-linecap="round"/>', more); };
  // the party lights: one more is lit after every round
  function lights(X, y) { var o = D.path('M2 ' + (y - 3) + 'Q50 ' + (y + 5) + ' 98 ' + (y - 3), 'none', 'stroke="#5b3a20" stroke-width=".5"'), i, on, x, ly; for (i = 0; i < X.total; i++) { x = 14 + i * 72 / (X.total - 1); ly = y - 3 + Math.sin(i / (X.total - 1) * 2.7 + 0.22) * 3.6; on = i < X.index || X.won() && i === X.index; o += (on ? P.glow(x, ly + 2.6, 7, CLOTH[i], 0.75) : '') + D.rect(x - 1, ly - 0.4, 2, 1, '#5b3a20', 0.3) + D.oval(x, ly + 2.5, 1.9, 2.3, on ? P.light(CLOTH[i], 0.45) : 'rgba(255,255,255,.32)', 'stroke="' + (on ? '#fff' : 'rgba(255,255,255,.55)') + '" stroke-width=".35"'); } return o; }
  // the band that swims up when a job is done. One more player joins each time
  var BAND = [['🐙', '🥁'], ['🐢', '🪗'], ['🐬', '🎺'], ['🦀', '🎻'], ['🐳', '🎷']];
  function band(X, y) { var n = Math.min(5, X.index + 1), o = '', i, x; for (i = 0; i < n; i++) { x = 50 + (i - (n - 1) / 2) * 18; o += D.oval(x, y + 7, 7, 1.2, 'rgba(40,15,5,.3)') + '<g class="k-bob" style="animation-duration:.6s;animation-delay:-' + i * 0.17 + 's">' + D.pic(BAND[i][0], x, y, 14) + D.pic(BAND[i][1], x + 5, y + 4.4, 8.4) + '</g>'; } return o; }
  function party(X, x, y) { var st = X.stage; fx.punch(st, x, y, 1.06); fx.boom(st, 'coin', x, y, { n: 22 }); [0, 1, 2, 3].slice(0, 2 + Math.min(2, X.index)).forEach(function (k) { X.sk.after(200 + k * 230, function () { fx.boom(st, 'firework', 16 + k * 23, 32 + (k % 2) * 9, { size: 0.8 }); sound('toot'); }); }); if (X.index === X.total - 1) fx.finale(X, CLOTH.slice(0, 5)); }
  // a secret: tap a pirate and it shouts back
  var SHOUT = ['Arr!', 'Yo ho!', 'Gold!', 'Ahoy!', 'Hee hee!', 'Squawk?', 'Shiny!', 'More!'];
  function mates(X, n, at, on) { var k = 0; for (var i = 0; i < n; i++) (function (i) { var a = at(i); K.hot(X, 'mate' + i, a[0], a[1], a[2], 17, 'Pirate ' + (i + 1), function () { on(i); sound('tick'); fx.note(X.stage, a[0], a[1] - 9, SHOUT[(i + k++) % 8], '#fff3b0'); }); })(i); }
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, gate = function (X, z) { X.g({ hide: function () { z.el.style.visibility = 'hidden'; }, show: function () { z.el.style.visibility = ''; } }); return z; };
  var feet = function (r, v) { return v + ' ' + r.unit; };

  /* ------------------------------------------------------------ the jobs. Each has its own words, checks and scene */
  // a little reason for every sum. It changes from round to round
  var tale = function (G, l) { return l[G.index % l.length]; };
  // a times, divide or equals sign that nobody can mix up with a plus
  function opMark(x, y, op) { var s = D.circ(x, y, 4.3, '#14406b'), b = 'stroke-linecap="round"'; return s + (op === '=' ? D.line(x - 2, y - 1, x + 2, y - 1, '#fff', 1.1, b) + D.line(x - 2, y + 1.1, x + 2, y + 1.1, '#fff', 1.1, b) : op === '÷' ? D.line(x - 2.3, y, x + 2.3, y, '#fff', 1, b) + D.circ(x, y - 2.1, 0.85, '#fff') + D.circ(x, y + 2.1, 0.85, '#fff') : D.line(x - 1.7, y - 1.7, x + 1.7, y + 1.7, '#fff', 1.1, b) + D.line(x - 1.7, y + 1.7, x + 1.7, y - 1.7, '#fff', 1.1, b)); }
  var JOB = {};
  // ---- deal the coins, then build the sentence on the plank
  JOB.write = {
    lesson: function (r) { return r.bag ? ['Fill bags of ' + r.by + ' until the chest is empty.', { at: r.q, say: 'ALL the coins go first: ' + r.t + '.' }, { at: r.q + 1, say: 'We made groups of ' + r.by + ': ÷ ' + r.by + '.' }, { at: r.q + 2, say: 'That filled ' + r.q + ' bags. ' + r.t + ' ÷ ' + r.by + ' = ' + r.q + '.' }] : ['Everybody gets one coin, again and again.', { at: r.q, say: 'ALL the coins go first: ' + r.t + '.' }, { at: r.q + 1, say: r.by + ' pirates shared them: ÷ ' + r.by + '.' }, { at: r.q + 2, say: 'Each one has ' + r.q + '. ' + r.t + ' ÷ ' + r.by + ' = ' + r.q + '.' }]; },
    read: function (o, name) { var t = o.write[0], by = o.write[1], q = t / by; if (!int(t, 4, 80) || !int(by, 2, 10) || !int(q, 2, 10) || (o.bag ? q : by) > 8) fail('piratecrew', name + ' needs `write`: [coins, a number that shares them evenly], up to 8 pirates or bags'); return { t: t, by: by, q: q, bag: !!o.bag, n: o.bag ? q : by, each: o.bag ? by : q }; },
    data: function () { return { dealt: 0, a: 0, b: 0, c: 0 }; }, action: 'Read it, parrot!',
    say: function (r) { return r.bag ? 'Swipe the chest to fill bags. Then drag the numbers up!' : 'Swipe the chest to deal coins. Then drag the numbers up!'; },
    how: function (r) { return ['The chest holds all the coins. ' + (r.bag ? 'Every swipe fills one bag.' : 'Swipe it to deal!'), { at: r.q, say: 'Now the numbers. All the coins go in the first box.' }, { at: r.q + 1, say: r.bag ? 'Then how many in a bag. Then how many bags.' : 'Then the pirates. Then how many each one got.' }]; },
    ask: function (r, G) { return r.bag ? tale(G, ['Hide ' + r.t + ' coins, ' + r.by + ' in each bag', 'Shopping day! ' + r.t + ' coins, ' + r.by + ' in each bag', 'Pack ' + r.t + ' coins for the trip, ' + r.by + ' in each bag']) + '. Write what you did!' : tale(G, [r.by + ' pirates found ' + r.t + ' coins in an old boot', r.by + ' pirates washed the ship for ' + r.t + ' coins', r.by + ' pirates dug up ' + r.t + ' coins', r.by + ' pirates sold a sail for ' + r.t + ' coins', r.by + ' pirates won ' + r.t + ' coins for singing']) + '. Share and write it!'; },
    win: function (r) { return r.t + ' ÷ ' + r.by + ' = ' + r.q + '. ' + (r.bag ? r.t + ' coins fill ' + r.q + ' bags of ' + r.by + '.' : r.t + ' coins for ' + r.by + ' pirates is ' + r.q + ' each.'); },
    why: function () { return 'Start with ALL the coins. That number goes first!'; },
    steps: function (r, slip) { return [{ tap: 'deal', times: r.q }].concat([['tT', slip ? 's1' : 's0'], ['tG', slip ? 's0' : 's1'], ['tQ', 's2']].map(function (m) { return { drag: m[0], to: m[1] }; })); },
    check: function (r, d) { return d.dealt === r.q && d.a === r.t && (d.b === r.by && d.c === r.q || d.b === r.q && d.c === r.by); }, trap: function (r, d) { return d.dealt === r.q && d.a === r.by && d.b === r.t; }, ready: function (r, d) { return d.dealt === r.q && d.a > 0 && d.b > 0 && d.c > 0; },
    scene: function (X) {
      var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 24, 100, 100, 3, true), bad = false, fresh = false, SX = [18, 50, 82], w = Math.min(21, 93 / r.n), s = Math.min(1.42, w / 9.6), FY = 74, BY = 85, px = function (i) { return 50 + (i - (r.n - 1) / 2) * w; }, taps = 0, shout = -1;
      X.play({ html: '<div style="width:100%;height:100%"></div>', w: 44, h: 38, x: 50, y: 74, label: 'The treasure chest', hand: [60, 88], onTap: function (n) { taps = n; fx.boom(st, 'coin', 50, 74, { n: 8 + n * 8 }); fx.shake(st, 0.5); } });
      var zones = SX.map(function (x, i) { return gate(X, st.zone({ id: 's' + i, x: x - 10, y: 27.4, w: 20, h: 13.6, look: 'ghost', capacity: 1, swap: true, layout: 'row', showLabel: false, label: ['First number', 'Second number', 'Last number'][i], onDrop: function () { sound('chop'); } })); });
      var icon = function (k, x, y, z, o) { return '<g' + (o ? ' opacity="' + o + '"' : '') + '>' + (k === 0 ? P.chest(x, y, 0.5 * z, true) : k === (r.bag ? 1 : 2) ? pile(x, y, Math.min(4, r.each), 4.4 * z) : r.bag ? bag(x, y, 0.62 * z, '#3f8f6a') : pir(x, y, 0.42 * z, 1, 'happy')) + '</g>'; };
      var NAMES = r.bag ? ['coins', 'in a bag', 'bags'] : ['coins', 'pirates', 'each'];
      var card = function (v, k) { return '<svg viewBox="0 0 18 12.6" style="width:100%;height:100%;overflow:visible">' + D.rect(0.4, 1, 17.2, 11.6, '#8a5a2b', 2) + D.rect(0.4, 0.4, 17.2, 11.4, '#fff6dc', 2, 'stroke="#c98a4b" stroke-width=".5"') + K.txt(6.1, 6.7, v, 6.4, '#5a2c0c') + icon(k, 14, 7.2, 0.7) + D.rect(0.7, 8, 16.6, 3.5, '#e9c48d', 1.4) + K.txt(9, 10.8, NAMES[k], 3.2, '#5a2c0c') + '</svg>'; };
      var order = K.mix([0, 1, 2], 'crew' + r.t + '/' + r.by), tok = [['tT', r.t, 'All the coins'], ['tG', r.by, r.bag ? 'Coins in each bag' : 'Pirates'], ['tQ', r.q, r.bag ? 'Bags' : 'Coins for each pirate']].map(function (t, k) { return X.g(st.sprite({ id: t[0], html: card(t[1], k), w: 18, h: 12.6, x: 20 + order.indexOf(k) * 30, y: 108, z: 12, drag: true, value: t[1], label: t[2] + ', ' + t[1] })); });
      var sync = function () { if (!X.started() || X.won()) return; var v = zones.map(function (z) { return z.count ? z.sprites[0].value : 0; }); if (v[0] === d.a && v[1] === d.b && v[2] === d.c) return; d.a = v[0]; d.b = v[1]; d.c = v[2]; d.moved = true; bad = false; fresh = false; X.wave += 1; X.say(X.askFor()); X.draw(); };
      st.on('change', sync);
      var deal = function () {
        if (d.dealt >= r.q) { sound('no'); X.say('The chest is empty. Now write it!'); return; } d.dealt += 1; d.moved = true; bad = false; fresh = true; shout = -1; sound('pop'); var i, to = function (i) { return [px(i), BY - 2]; };
        if (r.bag) for (i = 0; i < Math.min(5, r.by); i++) fx.fly(st, '', [50, 100], [px(d.dealt - 1), 74], { html: coinHtml, size: 5, ms: 330 + i * 50, high: 12 }); else for (i = 0; i < r.n; i++) fx.fly(st, '', [50, 100], to(i), { html: coinHtml, size: 5, ms: 360 + i * 25, high: 12 });
        if (d.dealt === r.q) { if (hands) hands.style.pointerEvents = 'none'; sound('ding'); X.say('All dealt! Now drag the numbers up.'); fx.boom(st, 'star', 50, 106, { n: 14 }); }
      };
      var hands = null; K.hot(X, 'deal', 50, 104, 36, 20, 'The chest. Tap or swipe to deal coins', deal);
      hands = K.touch(st, { x: 31, y: 90, w: 38, h: 27, z: 11, on: function () { return X.started() && !X.won() && d.dealt < r.q; }, tap: function (x, y) { return x > 35 && x < 65 && y > 93 && y < 116 ? 'deal' : null; }, scrub: { x: ['deal', 'deal'], y: ['deal', 'deal'] }, per: 15 });
      if (!r.bag) mates(X, r.n, function (i) { return [px(i), FY - 8, w * 0.96]; }, function (i) { shout = i; });
      return {
        draw: function () {
          var o = lights(X, 45), i, left = r.t - d.dealt * (r.bag ? r.by : r.n), won = X.won(), on = X.started();
          if (!on) { V.set(o + (X.step() === 1 ? P.glow(50, 76, 34, '#ffe27a', 0.6) : '') + P.chest(50, 88, 2.4 + taps * 0.12, taps > 0)); tok.forEach(function (t) { t.hide(); }); return; }
          if (won) o += band(X, 106);
          // the plank with three places
          o += D.line(10, 20, 10, 30, '#5b3a20', 0.8) + D.line(90, 20, 90, 30, '#5b3a20', 0.8) + P.plank(50, 34.2, 97, 16.4);
          SX.forEach(function (x, k) { var hot = d.dealt === r.q && !zones[k].count && !won; o += D.rect(x - 10, 27.4, 20, 13.6, hot ? 'rgba(255,255,255,.5)' : 'rgba(90,45,12,.32)', 2, 'stroke="#fff3d0" stroke-width=".5" stroke-dasharray="1.6 1.2"'); if (!zones[k].count && (X.teach >= 2 || X.help || X.teach >= 1 && k === 0)) o += icon(k, x, 38.4, 1.5, 0.42); });
          o += K.txt(34, 37.6, '÷', 9.5, '#4a2408') + K.txt(66, 37.4, '=', 9.5, '#4a2408');
          if (bad) {
            // what the child wrote, played for real: a few coins and a big crowd
            var a = d.a, b = Math.min(d.b, 48), row = b > 24 ? 12 : b > 8 ? 8 : b, sc = b > 24 ? 0.62 : b > 8 ? 0.8 : 1; for (i = 0; i < b; i++) { var c = i % row, ro = Math.floor(i / row); o += pir(50 + (c - (Math.min(row, b - ro * row) - 1) / 2) * Math.min(12, 93 / row), 58 + ro * (b > 24 ? 9.5 : 14) + (b > 24 ? 0 : 4), sc, i, 'grump'); }
            for (i = 0; i < a; i++) o += P.coin(50 + (i - (a - 1) / 2) * Math.min(8, 60 / a), 97, 2.9); V.set(o); return;
          }
          for (i = 0; i < r.n; i++) {
            if (r.bag) { if (i < d.dealt) o += '<g' + (fresh && i === d.dealt - 1 && !fx.calm ? ' class="k-pop"' : '') + '>' + bag(px(i), BY, s * 1.3, CLOTH[(i + 3) % 8]) + pile(px(i), BY - 1.2 * s, r.by, Math.min(5, w * 0.26), fresh && i === d.dealt - 1 ? 0 : null) + '</g>'; else o += D.rect(px(i) - w * 0.36, BY - 12 * s, w * 0.72, 12 * s, 'rgba(60,25,5,.16)', 2.4, 'stroke="#fff3d0" stroke-width=".35" stroke-dasharray="1.2 1.2" opacity=".75"'); }
            else o += pir(px(i), FY, s, i, won || d.dealt === r.q ? 'happy' : d.dealt ? 'plain' : 'wow', won ? 'class="k-bob" style="animation-duration:.6s;animation-delay:-' + i * 0.13 + 's"' : i === shout ? 'class="k-pop"' : '') + D.oval(px(i), BY + 0.2, Math.min(8, w * 0.42), 1.5, 'rgba(50,20,5,.32)') + pile(px(i), BY + 0.3, d.dealt, Math.min(6, w * 0.4), fresh ? d.dealt - 1 : null);
          }
          if (d.dealt < r.q) { o += P.chest(50, 113.5, 1.7, true); if (left) o += P.coin(50, 109, 5.2, left, '#ffe08a'); }
          V.set(o); tok.forEach(function (t) { if (d.dealt === r.q) t.show(); else t.hide(); });
        },
        point: function () { if (d.dealt < r.q) return X.teach >= 1 ? [60, 112] : null; if (X.teach < 1) return null; var want = [r.t, r.by, r.q], k; for (k = 0; k < 3; k++) if (!zones[k].count) { return X.teach >= 2 ? [tok[k].x + 4, 115] : k === 0 ? [tok[0].x + 4, 115] : null; } return null; },
        miss: function () { var small = d.a !== r.t; if (small) { bad = true; X.say(r.bag ? d.a + ' coins to fill ' + d.b + ' bags? Squawk!' : d.a + ' coins for ' + d.b + ' pirates? Squawk!'); fx.shake(st, 1.2); } X.later(4600, function () { bad = false; X.say(X.askFor()); }); },
        win: function () { bad = false; tok.forEach(function (t) { t.pop(); }); X.say('Squawk! And ' + d.b + ' × ' + d.c + ' = ' + r.t + '!'); party(X, 50, 70); }
      };
    }
  };

  // ---- a fact family in rowboats. A boat floats level only when both sides of = are the same
  var OK = function (op, s) { return op === '×' ? s[2] === 't' : s[0] === 't'; };
  JOB.family = {
    lesson: function (r) { var x = r.ops.filter(function (o, i) { return i >= r.given && o === '×'; }).length; return [r.a + ' rows of ' + r.b + ' coins is ' + r.t + ' coins in all.', x ? { at: 0, say: 'When we multiply, all the coins come last.' } : null, { at: x * 2, say: 'Dividing starts with all the coins. ' + r.t + ' sits first!' }].filter(Boolean); },
    read: function (o, name) { var a = o.family[0], b = o.family[1], g = o.given || 0, ops = a === b ? ['×', '÷'] : ['×', '×', '÷', '÷']; if (!int(a, 2, 10) || !int(b, 2, 10) || !int(g, 0, ops.length - 1)) fail('piratecrew', name + ' needs `family`: [two numbers from 2 to 10], and `given` smaller than the number of boats'); return { a: a, b: b, t: a * b, ops: ops, given: g, facts: a === b ? ['abt', 'tab'] : ['abt', 'bat', 'tab', 'tba'] }; },
    data: function (r) { return { s: r.ops.map(function (o, i) { return i < r.given ? r.facts[i].split('') : ['', '', '']; }) }; }, action: 'Push off!',
    say: function () { return 'Drag pirates into the boats. Make every boat float level!'; },
    how: function () { return ['These three pirates are one number family.', { at: 1, say: 'Drag them into the seats. The last one hops in alone.' }, { at: 2, say: 'A boat floats level when both sides are the same.' }]; },
    ask: function (r, G) { return r.a === r.b ? 'Twins! ' + r.a + ', ' + r.a + ' and ' + r.t + ' go fishing. Fill both boats!' : r.a + ', ' + r.b + ' and ' + r.t + ' ' + tale(G, ['go fishing', 'race to the island', 'look for a whale', 'go home for soup', 'row to the party']) + ' in four boats. Fill every boat!'; },
    win: function (r) { return r.a === r.b ? 'Twins! Only two facts: ' + r.a + ' × ' + r.a + ' = ' + r.t + ' and ' + r.t + ' ÷ ' + r.a + ' = ' + r.a + '.' : 'Four facts, one family. ' + r.t + ' is last in ×. It is first in ÷.'; },
    why: function (r) { return 'In a ÷ boat, the biggest number sits first. ' + r.t + ' gets shared.'; },
    steps: function (r, slip) { var out = [], k = 0; r.ops.forEach(function (op, j) { if (j < r.given) return; var f = slip && op === '÷' ? (r.facts[j] === 'tab' ? 'atb' : 'bta') : r.facts[j]; [0, 1].forEach(function (i) { out.push({ drag: f[i] + k, to: 'q' + j + '_' + i }); }); k += 1; }); return out; },
    check: function (r, d) { return d.s.every(function (s, j) { return s[0] && s[1] && s[2] && OK(r.ops[j], s); }) && (r.a === r.b || d.s[0][0] !== d.s[1][0] && d.s[2][1] !== d.s[3][1]); },
    trap: function (r, d) { return d.s.some(function (s, j) { return r.ops[j] === '÷' && s[1] === 't'; }); }, ready: function (r, d) { return d.s.every(function (s) { return s[0] && s[1] && s[2]; }); },
    scene: function (X) {
      var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 24, 100, 100, 3, true), val = { a: r.a, b: r.b, t: r.t }, n = r.ops.length, SX = [11.5, 36.5, 61.5], tilt = [], turn = false, rings = 0, by = function (j) { return n === 4 ? 35.4 + j * 15.6 : 45 + j * 25; }, face = { a: 0, b: 3, t: 1 };
      X.play({ html: '<svg viewBox="0 0 20 22"><g class="k-bob">' + D.pic('🔔', 10, 11, 18) + '</g></svg>', w: 34, h: 36, x: 50, y: 58, label: 'The ship bell', hand: [58, 72], onTap: function (k) { rings = k; sound('ding'); fx.boom(st, 'ring', 50, 60, { size: 0.8 + k * 0.4, colors: ['#ffe082'] }); } });
      var who = function (l, y0) { var big = l === 't'; return pir(7, 12.4 + (y0 || 0), big ? 0.86 : 0.72, face[l], 'plain'); };
      var body = function (l) { var c = l === 't' ? '#2c2c3a' : CLOTH[face[l]], v = val[l]; return '<svg viewBox="0 0 14 13" style="width:100%;height:100%;overflow:visible"><g>' + (l === 't' ? pir(7, 13.6, 0.78, 1, 'happy') : pir(7, 13.4, 0.72, face[l], 'plain')) + D.rect(0.6, 6.6, 12.8, 6.6, c, 2.2, 'stroke="#fff" stroke-width=".6"') + K.txt(7, 12, v, 6, '#ffffff') + '</g></svg>'; };
      var ord = K.mix(['a', 'b', 't'], 'boat' + r.t), free = n - r.given, tok = { a: [], b: [], t: [] }, k; ['a', 'b', 't'].forEach(function (l) { for (k = 0; k < free; k++) { var sp = st.sprite({ id: l + k, html: body(l), w: 14.4, h: 13.4, x: 22 + ord.indexOf(l) * 28, y: 107, z: 12, drag: true, kind: l, value: val[l], label: 'Pirate ' + val[l], hidden: true }); tok[l].push(sp); } });
      var zones = r.ops.map(function (op, j) { return j < r.given ? null : SX.map(function (x, i) { return gate(X, st.zone({ id: 'q' + j + '_' + i, x: x - 7.8, y: by(j) - 6.8, w: 15.6, h: 13.6, look: 'ghost', capacity: 1, swap: true, layout: 'row', showLabel: false, label: 'Boat ' + (j + 1) + ', seat ' + (i + 1), onDrop: function (sp) { zones[j].forEach(function (z) { z.sprites.slice().forEach(function (q) { if (q !== sp && q.kind === sp.kind) q.home(); }); }); sound('chop'); fx.boom(st, 'splash', x, by(j) + 9, { n: 8, size: 0.6 }); } })); }); });
      var spare = function (l) { return tok[l].filter(function (s) { return !s.zoneRef; }); };
      var tidy = function () {
        if (!X.started()) return;
        // the last pirate of a boat hops in alone
        zones.forEach(function (zs) { if (!zs) return; var e = zs.filter(function (z) { return !z.count; }); if (e.length !== 1) return; var has = zs.map(function (z) { return z.count ? z.sprites[0].kind : ''; }), l = ['a', 'b', 't'].filter(function (q) { return has.indexOf(q) < 0; })[0], sp = spare(l)[0]; if (sp) { sp.show(); sp.place(e[0]); sound('pop'); } });
        ['a', 'b', 't'].forEach(function (l) { spare(l).forEach(function (s, i) { if (i) s.hide(); else s.show(); }); });
      };
      var sync = function () { if (!X.started() || X.won()) return; tidy(); var now = d.s.map(function (s, j) { return zones[j] ? zones[j].map(function (z) { return z.count ? z.sprites[0].kind : ''; }) : s; }); if (JSON.stringify(now) === JSON.stringify(d.s)) return; d.s = now; d.moved = true; level(); X.wave += 1; X.say(X.askFor()); X.draw(); };
      st.on('change', sync);
      var rot = function (j, a) { var cx = 37, cy = by(j) + 8, q = a * Math.PI / 180; zones[j].forEach(function (z, i) { var sp = z.sprites[0]; if (!sp) return; var dx = SX[i] - cx, dy = by(j) - cy; sp.moveTo(cx + dx * Math.cos(q) - dy * Math.sin(q), cy + dx * Math.sin(q) + dy * Math.cos(q)); sp.turn(a); }); };
      var level = function () { if (!tilt.length) return; tilt = []; zones.forEach(function (zs, j) { if (zs) { rot(j, 0); } }); };
      var grid = function (cx, cy, rows, cols) { var c = Math.min(20 / cols, 32 / rows, 4.6), w = cols * c + 2.4, h = rows * c + 2.4, o = D.rect(cx - w / 2 - 0.8, cy - h / 2 - 0.2, w + 1.6, h + 1.6, '#6f3d18', 1.6) + D.rect(cx - w / 2 - 0.8, cy - h / 2 - 0.8, w + 1.6, h + 1.6, '#b5763c', 1.6) + D.rect(cx - w / 2, cy - h / 2, w, h, '#7a4519', 1), i, q; for (i = 0; i < rows; i++) { o += D.rect(cx - w / 2 + 0.7, cy - h / 2 + 1.2 + i * c + c * 0.08, w - 1.4, c * 0.84, i % 2 ? 'rgba(255,255,255,.10)' : 'rgba(255,255,255,.2)', 0.8); for (q = 0; q < cols; q++) { var x = cx - w / 2 + 1.2 + (q + 0.5) * c, y = cy - h / 2 + 1.2 + (i + 0.5) * c; o += D.circ(x, y, c * 0.36, '#ffc93c', 'stroke="#b06c0a" stroke-width=".25"') + D.circ(x - c * 0.1, y - c * 0.1, c * 0.12, '#fff3b0'); } } return o; };
      K.hot(X, 'tray', 86.5, 58, 24, 36, 'The coin tray. Tap to turn it', function () { turn = !turn; sound('tick'); X.say((turn ? r.b + ' rows of ' + r.a : r.a + ' rows of ' + r.b) + '. Still ' + r.t + ' coins!'); fx.boom(st, 'spark', 86, 58, { n: 12 }); });
      return {
        begin: tidy,
        draw: function () {
          var o = '', won = X.won(); if (!X.started()) { V.set(''); return; } tidy();
          r.ops.forEach(function (op, j) {
            var y = by(j), g = P.grad([P.light(CLOTH[j * 2 % 8 + (j > 1 ? 1 : 0)], 0.15), P.dark(CLOTH[j * 2 % 8 + (j > 1 ? 1 : 0)], 0.25)]), a = tilt[j] || 0, b = '';
            SX.forEach(function (x, i) { if (!d.s[j][i] && !won) b += D.rect(x - 7, y - 6, 14, 12, 'rgba(255,255,255,.28)', 2.4, 'stroke="#fff" stroke-width=".5" stroke-dasharray="1.5 1.2"'); });
            if (j < r.given) d.s[j].forEach(function (l, i) { b += '<g transform="translate(' + (SX[i] - 7) + ' ' + (y - 6.6) + ')">' + body(l).replace(/^<svg[^>]*>|<\/svg>$/g, '') + '</g>'; });
            b += D.path('M1.500 ' + (y + 6) + 'h70q-2.500 6.400 -8 6.400h-52q-6 0 -10 -6.400z', g.url, 'stroke="rgba(40,15,5,.35)" stroke-width=".4"') + D.rect(1.5, y + 5.6, 70, 1.500, '#fff3d6', 0.7);
            b += opMark(24.5, y + 1.6, op) + opMark(49.5, y + 1.6, '=');
            o += g.def + '<g transform="rotate(' + a + ' 37 ' + (y + 8) + ')"' + '>' + b + '</g>' + D.path('M-1 ' + (y + 11.4) + 'q5 -1.700 10 0t10 0 10 0 10 0 10 0 10 0 10 0 10 0 10 0 10 0 10 0v3.400H-1z', 'rgba(255,255,255,.26)');
          });
          var R = turn ? r.b : r.a, C = turn ? r.a : r.b; o += grid(86.5, 57, R, C); o += D.text(86.5, 80.6, R + ' rows', 4.2, '#fff', 'middle', '#14406b') + D.text(86.5, 85.2, 'of ' + C, 4.2, '#fff', 'middle', '#14406b');
          if (won) o += band(X, 107);
          V.set(o);
        },
        point: function () { if (X.teach < 1) return null; var j, i; for (j = 0; j < n; j++) if (zones[j]) for (i = 0; i < 2; i++) if (!d.s[j][i]) { if (X.teach < 2 && (i || j > r.given)) return null; var l = r.facts[j][i], sp = spare(l)[0]; return sp ? [sp.homeX + 3, 114] : null; } return null; },
        miss: function () {
          var bad = [], twin = -1; d.s.forEach(function (s, j) { if (!OK(r.ops[j], s)) { bad.push(j); var v = s.map(function (l) { return val[l]; }), L = r.ops[j] === '×' ? v[0] * v[1] : v[0] / v[1]; tilt[j] = L > v[2] ? -11 : 11; } }); if (!bad.length) twin = d.s[0][0] === d.s[1][0] ? 1 : 3;
          bad.forEach(function (j) { rot(j, tilt[j]); fx.boom(st, 'splash', tilt[j] < 0 ? 8 : 66, by(j) + 10, { n: 40, size: 1.2 }); });
          if (twin >= 0) { zones[twin] && zones[twin].forEach(function (z) { if (z.sprites[0]) z.sprites[0].shake(); }); X.say('Two boats say the same thing. Swap two pirates!'); } else { var s = d.s[bad[0]], v = s.map(function (l) { return val[l]; }); X.say('Splash! ' + v[0] + ' ' + r.ops[bad[0]] + ' ' + v[1] + ' is not ' + v[2] + '.'); }
          X.later(4200, function () { level(); X.say(X.askFor()); });
        },
        win: function () { level(); X.say('All level! Row, row, row!'); zones.forEach(function (zs) { if (zs) zs.forEach(function (z) { if (z.sprites[0]) z.sprites[0].pop(); }); }); party(X, 40, 60); }
      };
    }
  };

  // ---- how many each? The parrot climbs the mast to say it, then the coins are dealt
  JOB.each = {
    lesson: function (r) { return r.q > 5 ? ['Think: ' + r.c + ' times what makes ' + r.t + '?', { at: 5, say: '5 each uses ' + r.c * 5 + ' coins. ' + (r.t - r.c * 5) + ' are left. Keep going!' }, { at: r.q, say: r.q + ' each: ' + r.c + ' × ' + r.q + ' = ' + r.t + '. All gone!' }] : ['Think: ' + r.c + ' times what makes ' + r.t + '?', { at: 1, say: '5 each would need ' + r.c * 5 + ' coins. ' + (r.q === 5 ? 'Stop there!' : 'Too many! Stay lower.') }, { at: r.q, say: r.c + ' × ' + r.q + ' = ' + r.t + '. Just right!' }]; },
    read: function (o, name) { var t = o.each[0], c = o.each[1], q = t / c; if (!int(t, 2, 100) || !int(c, 2, 10) || !int(q, 1, 10)) fail('piratecrew', name + ' needs `each`: [coins, pirates] that shares evenly, 1 to 10 each'); if (!int(o.trap, 1, 10) || o.trap === q) fail('piratecrew', name + ' needs a `trap` from 1 to 10 that is not the answer'); return { t: t, c: c, q: q, trap: o.trap }; },
    data: function () { return { n: 0 }; }, action: 'Deal!',
    say: function () { return 'Drag the parrot up the mast. Each step is one coin each.'; },
    how: function () { return ['The parrot shows how many coins EACH pirate gets.', { at: 2, say: 'One step up is one more coin for everybody.' }]; },
    ask: function (r, G) { return r.c + ' pirates ' + tale(G, ['want new hats', 'swept the deck', 'found a cave', 'want ice cream', 'fixed the sail']) + '. They share ' + r.t + ' coins. How many each?'; },
    win: function (r) { return r.t + ' ÷ ' + r.c + ' = ' + r.q + ', because ' + r.c + ' × ' + r.q + ' = ' + r.t + '.'; },
    why: function (r) { return 'Think: ' + r.c + ' times what is ' + r.t + '? ' + r.c + ' × 5 = ' + r.c * 5 + '. Now go ' + (r.q < 5 ? 'down.' : 'up.'); },
    steps: function (r, slip) { return [{ tap: 'up', times: slip ? r.trap : r.q }]; }, check: function (r, d) { return d.n === r.q; }, trap: function (r, d) { return d.n === r.trap; },
    scene: function (X) {
      var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 24, 100, 100, 3, true), MX = 12, ry = function (k) { return 93 - k * 6.3; }, dealt = 0, over = false, two = r.c > 5, top = two ? Math.ceil(r.c / 2) : r.c, fed = 0, shout = -1, sign = K.readout(X, 80, 107, 34, 12);
      X.play({ html: '<svg viewBox="0 0 24 24"><g class="k-bob">' + D.pic('🦜', 12, 12, 22) + '</g></svg>', w: 38, h: 38, x: 50, y: 62, label: 'The parrot', hand: [60, 76], onTap: function (k) { fed = k; fx.fly(st, '🍪', [20, 96], [50, 62], { size: 9 }); fx.note(st, 62, 46, ['Yum!', 'More!', 'Squawk!'][k - 1], '#fff3b0'); } });
      var go = function (dv) { return function () { var v = d.n + dv; if (v < 0 || v > 10) { sound('no'); return; } d.n = v; d.moved = v > 0; dealt = 0; over = false; shout = -1; sound('pop'); if (v === 5 && dv > 0) fx.boom(st, 'ring', MX, ry(5), { colors: ['#ffe082'], size: 0.8 }); }; };
      X.key('down', '▼', 36, 17, false, 'One less for each', go(-1), 5, 107); X.key('up', '▲', 54, 17, true, 'One more for each', go(1), 5, 107);
      K.touch(st, { x: 1, y: 25, w: 25, h: 73, z: 11, on: function () { return X.started() && !X.won(); }, value: function () { return d.n; }, want: function (x, y) { return Math.max(0, Math.min(10, Math.round((93 - y) / 6.3))); }, inc: 'up', dec: 'down' });
      var cell = function (i) { var ro = two && i >= top ? 1 : 0, m = ro ? r.c - top : top, k = ro ? i - top : i, w = Math.min(17, 72 / top); return [62.5 + (k - (m - 1) / 2) * w, two ? (ro ? 95 : 69) : 84, w]; }; mates(X, r.c, function (i) { var c = cell(i); return [c[0], c[1] - 8, c[2] * 0.96]; }, function (i) { shout = i; });
      return {
        draw: function () {
          var o = lights(X, 26), i, won = X.won(), show = dealt > 0 || won, each = Math.min(d.n, r.q), left = r.t - r.c * each; if (!X.started()) { V.set(o); sign.sprite.hide(); return; }
          
          // the mast and its steps
          var g = P.grad(['#8a4f22', '#d89a57', '#8a4f22'], 'flat'); o += g.def + D.rect(MX - 1.5, 27, 3, 72, g.url, 1);
          for (i = 0; i <= 10; i++) { var five = i === 5; o += D.rect(MX - (i % 5 ? 4 : 6.4), ry(i) - 0.6, i % 5 ? 8 : 12.8, 1.2, five ? '#ffd23f' : i <= d.n && d.n ? '#fff3b0' : '#6f3d18', 0.6, five ? 'stroke="#fff" stroke-width=".3"' : ''); if (i) o += D.text(MX + (i % 5 ? 6.4 : 9.4), ry(i) + 1.5, i, i % 5 ? 3.6 : 4.8, five ? '#ffe27a' : '#ffffff', 'middle', '#5b2c10'); }
          o += '<g' + (won ? ' class="k-bob" style="animation-duration:.5s"' : '') + '>' + D.pic('🦜', MX - 0.4, ry(d.n) - 5.4, 13.5) + '</g>';
          o += P.plank(MX + 1, 104, 21, 9.6) + K.txt(MX + 1, 103.4, 'how many', 3.4, '#4a2408') + K.txt(MX + 1, 107, 'each', 3.6, '#4a2408');
          // the chest and what is still in it
          var cx = 63, cy = two ? 48 : 58; o += P.chest(cx, cy, two ? 1.15 : 1.4, !show || left > 0); if (!show) o += P.coin(cx, cy - 2.6, 4.7, r.t, '#ffe08a') + D.text(cx + (two ? 14 : 16), cy - 1.6, 'coins', 4.6, '#fff', 'start', '#5b2c10'); else if (left > 0) { for (i = 0; i < Math.min(left, 20); i++) o += P.coin(cx - 24 + (i % 10) * 5.2, cy - 15 + Math.floor(i / 10) * 5 + (i % 2), 2.2); }
          for (i = 0; i < r.c; i++) { var c = cell(i), cw = c[2], sad = over && d.n > r.q, ps = Math.min(two ? 1 : 1.1, cw / 16), w = Math.min(4.4, (cw - 8 * ps) / 2 - 0.4), x1 = c[0] - cw / 2 + 4.3 * ps, x2 = c[0] + cw / 2 - w - 0.5; o += pir(x1, c[1], ps, i, won || i === shout ? 'happy' : sad ? 'grump' : over ? 'wow' : 'plain', won ? 'class="k-bob" style="animation-duration:.6s;animation-delay:-' + i * 0.13 + 's"' : i === shout ? 'class="k-pop"' : '') + pile(x2, c[1] + 0.6, d.n, w, null, true) + (show ? pile(x2, c[1] + 0.6, Math.min(each, dealt), w) : ''); }
          V.set(o);
          var full = X.teach >= 2 || won || show; sign.sprite.show(); sign.set(d.n ? r.c + ' × ' + d.n + (full || d.n === 5 && (X.teach >= 1 || X.help) ? ' = ' + r.c * d.n : ' = ?') : r.c + ' × ?', '', 5.4);
        },
        point: function () { return X.teach >= 2 || X.teach >= 1 && !d.moved ? d.n < r.q ? [57, 114] : d.n > r.q ? [39, 114] : null : null; },
        miss: function () { over = true; var k = Math.min(d.n, r.q), i; for (i = 1; i <= k; i++) (function (q) { X.later(q * 130, function () { dealt = q; sound('tick'); }); })(i); dealt = 1; X.say(d.n < r.q ? r.c + ' × ' + d.n + ' is only ' + r.c * d.n + '. ' + (r.t - r.c * d.n) + ' coins left!' : r.c + ' × ' + d.n + ' needs ' + r.c * d.n + ' coins. Too many!'); fx.shake(st, 0.8); X.later(5200, function () { over = false; dealt = 0; X.say(X.askFor()); }); },
        win: function () { dealt = 10; X.say('Squawk! ' + r.c + ' × ' + r.q + ' = ' + r.t + '!'); party(X, 62, 70); }
      };
    }
  };

  // ---- measuring at sea: ropes end to end, planks to the island, buckets into a barrel
  var span = function (o, name, k) { var v = o[k], a = v[0], b = v[1], ans = k === 'rope' ? a * b : a / b, cap = k === 'rope' ? 60 : 12; if (!int(a, 2, 60) || !int(b, 2, 12) || !int(ans, 2, cap)) fail('piratecrew', name + ' needs `' + k + '`: two numbers with an answer from 2 to ' + cap); if (!int(o.trap, 1, cap) || o.trap === ans) fail('piratecrew', name + ' needs a `trap` from 1 to ' + cap + ' that is not the answer'); return { k: k, a: a, b: b, ans: ans, trap: o.trap, cap: cap, unit: o.unit || (k === 'pour' ? 'liters' : 'feet') }; };
  JOB.sea = {
    lesson: function (r) { var l = [r.b, 2 * r.b, 3 * r.b].slice(0, Math.min(3, r.k === 'rope' ? r.a : r.ans)).join(', '); return r.k === 'rope' ? ['One rope is ' + feet(r, r.b) + '. The next one starts where it ends.', { at: 1, say: 'Every rope adds ' + r.b + ': ' + l + '...' }, { at: r.a, say: r.a + ' ropes of ' + r.b + ' is ' + r.a + ' × ' + r.b + ' = ' + r.ans + '.' }] : ['Every ' + (r.k === 'pour' ? 'bucket' : 'plank') + ' adds ' + r.b + '. Count by ' + r.b + 's up to ' + r.a + '.', { at: Math.min(3, r.ans), say: l + (r.ans > 3 ? '... keep going!' : '. We are at ' + r.a + '!') }, { at: r.ans, say: r.a + ' ÷ ' + r.b + ' = ' + r.ans + '. So ' + r.ans + ' of them.' }]; },
    data: function () { return { n: 0 }; },
    action: function (r) { return r.k === 'rope' ? 'Throw the ropes!' : r.k === 'pour' ? 'Pour!' : 'Build the bridge!'; },
    say: function (r) { return r.k === 'rope' ? 'Drag the flag to where the last rope will end.' : r.k === 'pour' ? 'Line up just enough buckets to fill the barrel.' : 'Stack just enough planks to reach the island.'; },
    how: function (r) { return r.k === 'rope' ? ['This is one rope. We lay them end to end.', { at: 1, say: 'Put the flag where the LAST rope will stop.' }] : r.k === 'pour' ? ['The red line is full. The number on a bucket is what it pours.', { at: 1, say: 'Line up just enough buckets.' }] : ['The pirate wants to cross. This is one plank.', { at: 1, say: 'Stack just enough planks to reach the island.' }]; },
    ask: function (r, G) { return r.k === 'rope' ? tale(G, ['Save the duck!', 'Party time!', 'Save the duck!']) + ' ' + r.a + ' ropes, ' + feet(r, r.b) + ' each, end to end. How far?' : r.k === 'pour' ? tale(G, ['Bath day!', 'Lemonade!', 'Soup for all!', 'Whale bath!']) + ' ' + r.a + ' liters. A bucket pours ' + r.b + '. How many buckets?' : 'Cake, ' + feet(r, r.a) + ' away! A plank is ' + feet(r, r.b) + '. How many planks?'; },
    win: function (r) { return r.k === 'rope' ? r.a + ' ropes of ' + r.b + ' is ' + r.a + ' × ' + r.b + ' = ' + feet(r, r.ans) + '.' : r.k === 'pour' ? feet(r, r.a) + ' ÷ ' + r.b + ' = ' + r.ans + ' buckets.' : feet(r, r.a) + ' ÷ ' + r.b + ' = ' + r.ans + ' planks.'; },
    why: function (r) { return r.k === 'rope' ? 'Every rope adds ' + r.b + ' more. Count ' + r.a + ' ropes, not ' + r.a + ' feet.' : r.k === 'pour' ? 'Every bucket adds ' + r.b + '. Count by ' + r.b + 's up to ' + r.a + '.' : 'Every plank adds ' + r.b + '. Count by ' + r.b + 's up to ' + r.a + '.'; },
    steps: function (r, slip) { var v = slip ? r.trap : r.ans, out = []; if (r.k !== 'rope') return [{ tap: 'more', times: v }]; if (Math.floor(v / r.b)) out.push({ tap: 'moreBig', times: Math.floor(v / r.b) }); if (v % r.b) out.push({ tap: 'more', times: v % r.b }); return out; },
    check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; },
    scene: function (X) {
      var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 24, 100, 100, 3, true), laid = 0, out = false, rope = r.k === 'rope', pour = r.k === 'pour', many = rope ? r.a : 0, dips = 0;
      var x0 = rope ? 15 : 24, u = rope ? 78 / 60 : (pour ? 0 : 52 / Math.max(r.a, r.b)), RY = 79, sign = K.readout(X, rope ? 50 : pour ? 73 : 50, rope ? 92.4 : pour ? 33 : 34, 30, 7.6);
      X.play({ html: '<svg viewBox="0 0 24 24"><g class="k-bob">' + D.pic('🐳', 12, 13, 21) + '</g></svg>', w: 40, h: 38, x: 50, y: 64, label: 'A whale', hand: [60, 80], onTap: function (k) { dips = k; fx.boom(st, 'splash', 50, 50, { n: 20 + k * 14, size: 1 + k * 0.2 }); } });
      var move = function (dv) { return function () { var v = d.n + dv; if (v < 0 || v > r.cap) { sound('no'); return; } d.n = v; d.moved = v > 0; laid = 0; out = false; sound(Math.abs(dv) > 1 ? 'pop' : 'tick'); if (!rope && dv > 0) fx.boom(st, 'dust', pour ? spot(v - 1)[0] : 50, pour ? spot(v - 1)[1] + 4 : 88, { n: 6 }); }; };
      var spot = function (i) { return [55 + (i % 4) * 12.4, 49 + Math.floor(i / 4) * 17]; };
      if (rope) { X.key('lessBig', '−' + r.b, 14, 21, false, r.b + ' less', move(-r.b), 5, 107); X.key('less', '−1', 38, 21, false, '1 less', move(-1), 5, 107); X.key('more', '+1', 62, 21, false, '1 more', move(1), 5, 107); X.key('moreBig', '+' + r.b, 86, 21, true, r.b + ' more, one rope', move(r.b), 5, 107);
        K.touch(st, { x: 5, y: 50, w: 93, h: 36, z: 8, on: function () { return X.started() && !X.won(); }, value: function () { return d.n; }, want: function (px) { return Math.max(0, Math.min(r.cap, Math.round((px - x0) / u))); }, set: function (v) { d.n = v; d.moved = v > 0; laid = 0; out = false; sound('tick'); X.wave += 1; X.say(X.askFor()); X.draw(); st.changed(); } }); }
      else { X.key('less', '−1', 30, 30, false, 'One less', move(-1), 5, 107); X.key('more', pour ? '+1 bucket' : '+1 plank', 68, 40, true, pour ? 'One more bucket' : 'One more plank', move(1), 4.8, 107);
        K.touch(st, { x: pour ? 48 : 4, y: pour ? 40 : 80, w: pour ? 50 : 92, h: pour ? 54 : 18, z: 8, on: function () { return X.started() && !X.won(); }, tap: function (x, y) { if (!pour) return Math.abs(x - 50) < r.b * u / 2 + 5 ? 'more' : null; var i, q; for (i = 0; i <= Math.min(d.n, 11); i++) { q = spot(i); if (Math.abs(x - q[0]) < 6.3 && Math.abs(y - q[1]) < 8) return i === d.n ? 'more' : i === d.n - 1 ? 'less' : null; } return null; }, right: 'more', up: 'more', left: 'less', down: 'less' }); }
      var plankAt = function (x, y, w, i, more) { return D.rect(x, y + 0.6, w, 2.8, '#6f3d18', 0.6, more) + D.rect(x, y, w, 2.6, i % 2 ? '#d89a57' : '#c2803f', 0.6, more) + D.circ(x + 1, y + 1.3, 0.3, '#5b2c10') + D.circ(x + w - 1, y + 1.3, 0.3, '#5b2c10'); };
      // a ship's bow on the left with a pirate on it. wx: where the pirate walks to
      var ship = function (x, y, z, mood, wx, wy) { return P.at(x, y, z, '<path d="M-3 -7h15q4 0 3 4 -3 9 -10 9h-8z" fill="#8a4f22"/><path d="M-3 -1h15.600M-3 3h12" stroke="#6f3d18" stroke-width=".5"/><path d="M-3 -8.200h18v2h-18z" fill="#d89a57"/><path d="M2 -8v-23" stroke="#6f3d18" stroke-width="1.300"/><path d="M3 -29q11 5 7 17H3z" fill="#fff6e0"/><path d="M3.600 -25q5 1.500 7.400 3.500M3.600 -20q5 1 8 2.600" stroke="' + CLOTH[X.memo.kind] + '" stroke-width="1.400" fill="none"/><path d="M2 -31l-5 1.800 5 1.800z" fill="' + CLOTH[X.memo.kind] + '"/>') + (wx == null ? pir(x + 9 * z, y - 8 * z, 0.86, 1, mood) : pir(wx, wy + 5, 0.95, 1, 'happy', 'class="k-bob" style="animation-duration:.5s"')); };
      var cord = function (x, y, w, i, more) { var c = i % 2 ? '#ffb703' : '#ff5d73'; return D.line(x + 0.7, y, x + w - 0.7, y, P.dark(c, 0.35), 3, more) + D.line(x + 0.7, y - 0.2, x + w - 0.7, y - 0.3, c, 2.2, more) + D.circ(x + 0.7, y, 1.5, '#fff3d6') + D.circ(x + w - 0.7, y, 1.5, '#fff3d6'); };
      return {
        draw: function () {
          var o = lights(X, 26), i, won = X.won(), hlp = X.teach >= 2 || X.help; if (!X.started()) { V.set(o); sign.sprite.hide(); return; } sign.sprite.show();
          if (rope) {
            // the coils still on board, one rope stretched out to scale, the ruler on the water and the flag
            var fxp = x0 + d.n * u, back = d.n > 48, tot = won ? r.a : laid; o += ship(0, 72, 1.25, won ? 'happy' : 'plain', tot === r.a && !won ? null : won ? x0 + r.ans * u - 5.5 : null, 60);
            for (i = tot; i < r.a; i++) { var cx = 57 + (i - (r.a - 1) / 2) * Math.min(11, 78 / r.a), cc = i % 2 ? '#ffb703' : '#ff5d73', cr = Math.min(4.4, 34 / r.a); o += D.circ(cx, 36, cr, 'none', 'stroke="' + P.dark(cc, 0.3) + '" stroke-width="2.3"') + D.circ(cx, 35.7, cr, 'none', 'stroke="' + cc + '" stroke-width="1.7"') + D.circ(cx, 35.7, cr * 0.4, 'none', 'stroke="' + cc + '" stroke-width="1.5"'); }
            if (!tot) o += cord(x0 + 9, 46.4, r.b * u, 0) + D.text(x0 + 11.5 + r.b * u, 48, '1 rope = ' + feet(r, r.b), 4.6, '#fff', 'start', '#14406b');
            for (i = 0; i < tot; i++) o += cord(x0 + i * r.b * u, 65.6, r.b * u, i, i === laid - 1 && !fx.calm ? 'class="k-pop"' : '');
            o += D.rect(x0 - 3.6, RY - 7.4, 85.4, 13.4, '#7a4519', 2) + D.rect(x0 - 3.6, RY - 8, 85.4, 13, '#ffe9b8', 2, 'stroke="#c98a4b" stroke-width=".6"'); for (i = 0; i <= 60; i++) o += D.line(x0 + i * u, RY - 8, x0 + i * u, RY - (i % 10 === 0 ? 3 : i % 5 === 0 ? 4.6 : 6), '#7a4519', i % 10 === 0 ? 0.6 : 0.3); for (i = 0; i <= 60; i += 10) o += K.txt(x0 + i * u, RY + 3.2, i, 5, '#5a2c0c'); o += D.rect(x0 + 74.5, RY - 12.6, 9.6, 5, '#7a4519', 1.2) + K.txt(x0 + 79.3, RY - 9, r.unit, 3.4, '#ffe9b8');
            if (hlp && !won) for (i = 1; i * r.b <= d.n; i++) o += D.path('M' + (x0 + (i - 1) * r.b * u + 0.4) + ' ' + (RY - 9.4) + 'Q' + (x0 + (i - 0.5) * r.b * u) + ' ' + (RY - 13) + ' ' + (x0 + i * r.b * u - 0.4) + ' ' + (RY - 9.4), 'none', 'stroke="#fff" stroke-width=".7" stroke-dasharray="1.2 1"');
            if (X.index % 2 === 0) o += '<g class="k-bob">' + D.pic('🦆', won ? Math.min(94, x0 + r.ans * u + 6) : 94, won ? 62 : 49, won ? 9 : 7) + '</g>';
            o += D.line(fxp, RY - 6, fxp, 52, '#5b2c10', 1) + P.at(fxp, 52, 1, '<g transform="scale(' + (back ? -1 : 1) + ' 1)">' + D.path('M0 0q5 -2 8 0t7 0v8q-4 2 -7 0t-8 0z', CLOTH[X.memo.kind], 'stroke="#fff" stroke-width=".4"') + '</g>') + D.pic(X.pick(), fxp + (back ? -7.4 : 7.4), 56, 6);
            sign.set(feet(r, d.n), '', 5);
          } else if (pour) {
            // the glass barrel with its line, and the buckets on the pier
            var bx = 25, bw = 34, bot = 94, H = 50, lv = Math.min(1.12, (won ? r.a : laid * r.b) / r.a), ly = bot - 1 - H * 1, w1 = P.grad(['#8fe3ff', '#2f9fe0']); o += w1.def + D.rect(bx - bw / 2, bot - H - 9, bw, H + 9, 'rgba(255,255,255,.28)', 4, 'stroke="#fff" stroke-width=".9"') + (lv > 0 ? D.path('M' + (bx - bw / 2 + 1) + ' ' + (bot - 1 - H * lv) + 'q4 -1.600 8 0t8 0 8 0 8 0V' + (bot - 4) + 'q0 3 -3 3h-26q-3 0 -3 -3z', w1.url) : '');
            o += D.rect(bx - bw / 2 - 1, bot - H - 10, bw + 2, 3, '#8a4f22', 1) + D.rect(bx - bw / 2 - 1, bot - 8, bw + 2, 2.4, '#8a4f22', 1) + D.line(bx - bw / 2 + 1, ly, bx + bw / 2 - 1, ly, '#ff5d73', 0.8, 'stroke-dasharray="2 1.4"') + D.text(won ? bx + 5.4 : bx, ly - 1.8, feet(r, r.a), 4.6, '#fff', 'middle', '#a8203a');
            if (hlp || won || laid) for (i = 1; i < r.ans; i++) o += D.line(bx - bw / 2 + 1, bot - 1 - H * i / r.ans, bx - bw / 2 + 7, bot - 1 - H * i / r.ans, '#fff', 0.6) + (hlp || won ? D.text(bx - bw / 2 + 11.500, bot + 0.6 - H * i / r.ans, i * r.b, 3.8, '#fff', 'middle', '#14406b') : '');
            if (won) o += '<g class="k-bob">' + D.pic(['🦆', '🍋', '🥕', '🐳'][X.index % 4], bx - 10.6, bot - H - 3.4, 12) + '</g>';
            for (i = 0; i < d.n; i++) { var q = spot(i), used = i < laid || won; o += '<g' + (used ? ' opacity=".45" transform="rotate(-70 ' + q[0] + ' ' + q[1] + ')"' : i === d.n - 1 && !fx.calm ? ' class="k-pop"' : '') + '>' + D.pic('🪣', q[0], q[1], 12) + (used ? '' : D.text(q[0], q[1] + 4.6, r.b, 4.6, '#fff', 'middle', '#14406b')) + '</g>'; }
            if (!laid && !won && d.n < 12) { var nx = spot(d.n); o += D.rect(nx[0] - 5, nx[1] - 5.4, 10, 11, 'rgba(255,255,255,.22)', 2.4, 'stroke="#fff" stroke-width=".5" stroke-dasharray="1.4 1.1"') + D.line(nx[0] - 2, nx[1], nx[0] + 2, nx[1], '#fff', 1) + D.line(nx[0], nx[1] - 2, nx[0], nx[1] + 2, '#fff', 1); }
            sign.set(d.n + (d.n === 1 ? ' bucket' : ' buckets'), '', 4.8);
          } else {
            // ship on the left, island on the right, the water between is drawn to scale
            var ix = x0 + r.a * u, y = 69, L = won ? r.ans : laid, short = out && L === d.n && d.n < r.ans, end = x0 + Math.min(L * r.b, r.a) * u; o += ship(0, y + 3.6, 1.6, short ? 'wow' : 'plain', won ? ix + 6 : L && !short ? end - 4 : null, y - 7.4);
            o += D.path('M' + ix + ' ' + (y + 11) + 'v-9q1 -4 7 -4.500h' + (100 - ix) + 'v13.500z', '#e9c67e') + D.path('M' + ix + ' ' + (y + 2) + 'q1 -4 7 -4.500h' + (100 - ix) + 'v3.500z', '#7cc46a') + D.pic('🌴', ix + 18, y - 15, 28) + '<g' + (won ? ' class="k-bob" style="animation-duration:.5s"' : '') + '>' + D.pic('🎂', ix + 8 + (won ? 9 : 0), y - 7.4, 11) + '</g>';
            o += D.line(x0, y + 15, ix, y + 15, '#fff', 0.7) + D.line(x0, y + 13, x0, y + 17, '#fff', 0.7) + D.line(ix, y + 13, ix, y + 17, '#fff', 0.7) + D.text((x0 + ix) / 2, y + 13.2, feet(r, r.a), 5.2, '#fff', 'middle', '#14406b');
            for (i = 0; i < L; i++) { var dip = short && i === L - 1; o += '<g' + (i === L - 1 && !dip && !fx.calm ? ' class="k-pop"' : '') + (dip ? ' transform="rotate(20 ' + (x0 + i * r.b * u) + ' ' + (y - 3) + ')"' : '') + '>' + plankAt(x0 + i * r.b * u, y - 4.4, r.b * u, i) + '</g>'; }
            if (hlp && !L) for (i = 1; i < r.ans; i++) o += D.line(x0 + i * r.b * u, y + 13.6, x0 + i * r.b * u, y + 16.4, '#ffe27a', 0.9);
            // the stack waiting on the pier, each plank as long as it really is
            for (i = L; i < d.n; i++) o += '<g' + (i === d.n - 1 && !fx.calm ? ' class="k-pop"' : '') + '>' + plankAt(50 - r.b * u / 2, 97 - (i - L) * 3 - 3, r.b * u, i) + '</g>';
            if (!d.n) o += plankAt(50 - r.b * u / 2, 92.6, r.b * u, 0) + D.text(50 + r.b * u / 2 + 2, 95.6, '1 plank = ' + feet(r, r.b), 4.4, '#fff', 'start', '#14406b');
            sign.set(d.n + (d.n === 1 ? ' plank' : ' planks'), '', 4.8);
          }
          V.set(o);
        },
        point: function () { if (!(X.teach >= 2 || X.teach >= 1 && !d.moved) || d.n === r.ans) return null; if (!rope) return d.n < r.ans ? [74, 115] : [33, 115]; return d.n < r.ans ? (r.ans - d.n >= r.b ? [89, 115] : [65, 115]) : (d.n - r.ans >= r.b ? [17, 115] : [41, 115]); },
        miss: function () {
          out = true; var steps = rope ? r.a : d.n, gapMs = Math.min(pour ? 420 : 280, 2600 / steps), i, end = rope ? r.ans : d.n * r.b; for (i = 1; i <= steps; i++) (function (q) { X.later(i * gapMs, function () { laid = q; sound('pop'); if (pour) { fx.fly(st, '🪣', spot(q - 1), [30, 38], { size: 11, ms: 300, spin: -110, high: 10 }); fx.boom(st, 'splash', 25, 44, { n: 8, size: 0.7 }); } if (q === steps) { if (rope) fx.boom(st, 'splash', x0 + r.ans * u, 66, { n: 26 }); else if (pour && end > r.a) { fx.boom(st, 'splash', 25, 38, { n: 70, size: 1.7 }); fx.shake(st, 1.4); } else if (!pour) { fx.boom(st, end > r.a ? 'dust' : 'splash', Math.min(92, x0 + end * u), 66, { n: 34, size: 1.2 }); if (end > r.a) fx.fly(st, '🥥', [x0 + r.a * u + 14, 48], [64, 90], { size: 8, spin: 400, ms: 900 }); } } }); })(i);
          X.say(rope ? (d.n < r.ans ? 'The ropes go way past ' + d.n + '!' : 'The ropes stop before ' + d.n + '!') : pour ? (end > r.a ? d.n + ' buckets pour ' + end + '. It spills over!' : d.n + ' buckets pour only ' + end + '. Not full yet!') : (end > r.a ? d.n + ' planks go ' + end + '. Bonk!' : d.n + ' planks go only ' + end + '. Splash!'));
          X.later(steps * gapMs + 4300, function () { laid = 0; out = false; X.say(X.askFor()); });
        },
        win: function () { X.say(rope ? 'Right at the flag! ' + r.a + ' × ' + r.b + ' = ' + r.ans + '!' : pour ? 'Full to the line! ' + r.ans + ' buckets!' : 'Land ho! ' + r.ans + ' planks!'); party(X, rope ? x0 + r.ans * u : pour ? 25 : 80, 60); }
      };
    }
  };

  // the lines of a lesson, each with a capital first
  function aloud(l) { var f = function (t) { return t.charAt(0).toUpperCase() + t.slice(1); }; return l.map(function (q) { return typeof q === 'object' ? { at: q.at, say: f(q.say) } : f(q); }); }

  S.shell.add('piratecrew', function (spec) {
    SEA = SEAS[spec.sea] ? spec.sea : 'noon'; var first = (spec.rounds || [])[0] || {}; DECK = !!(first.write || first.each);
    var of = function (G) { return JOB[G.r.job]; }, run = function (key) { return function (G) { var v = of(G)[key]; return typeof v === 'function' ? v(G.r, G) : v; }; };
    return K.build('piratecrew', spec, {
      picks: ['⭐', '🐙', '🦀', '🌺', '🍍', '⚓'], pickKey: 'flags', pickLabel: 'Pick this for the ship', lines: ['Pick a flag for our ship!', first.family ? 'Ring the bell 3 times!' : first.each ? 'Feed the parrot 3 times!' : first.write ? 'Tap the chest 3 times!' : 'Tickle the whale 3 times!'], intro: 'Pick a flag for our ship. ' + (first.family ? 'Ring the bell!' : first.each ? 'Feed the parrot!' : first.write ? 'Tap the chest!' : 'Tickle the whale!'), host: '🦜', hostLabel: 'The parrot', emoji: '🦜', done: 'Party on deck!', last: 'Last job, captain!', askSize: 4.6, cheerAt: [50, first.write ? 94 : 28],
      read: function (o, name) {
        var k = ['write', 'family', 'each', 'rope', 'pour', 'plank'].filter(function (q) { return Array.isArray(o[q]) && o[q].length === 2; }); if (k.length !== 1) fail('piratecrew', name + ' needs one of `write`, `family`, `each`, `rope`, `pour`, `plank`: two numbers');
        var sea = /^(rope|pour|plank)$/.test(k[0]), r = sea ? span(o, name, k[0]) : JOB[k[0]].read(o, name); r.job = sea ? 'sea' : k[0]; return r;
      },
      lesson: function (G) { return aloud(of(G).lesson(G.r)); }, how: function (G) { return aloud(of(G).how(G.r)); }, data: run('data'), say: run('say'), ask: run('ask'), action: run('action'), win: run('win'), why: run('why'), steps: function (G, slip) { return of(G).steps(G.r, slip); },
      check: function (r, d) { return JOB[r.job].check(r, d); }, trap: function (r, d) { return JOB[r.job].trap(r, d); }, ready: function (r, d) { return JOB[r.job].ready ? JOB[r.job].ready(r, d) : d.moved; },
      scene: function (X) { return JOB[X.r.job].scene(X); }
    });
  });
})();
