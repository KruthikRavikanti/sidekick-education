/* Sidekick game shell: heist. Museum Heist, for the order of operations. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   A goofy crew sneaks things BACK into the museum at night. The vault door is asleep and it has a face, a nightcap and a secret number. In front of it
   stands a hall of golden numbers with a laser beam between every two: that hall is the sum. The crew member hangs on a rubber rope. The child pulls
   him down onto a beam with a finger: the beam goes out, its two numbers slide together and become ONE. So every pull works out one sign.
     expr: [2, '+', 3, '×', 4]                     numbers and + − × ÷, 2 or 3 of them, whole-number steps
     expr: ['(', 2, '+', 3, ')', '×', 4]           brackets are the two ends of a glass case
     trap: [1, 2]                                  the beams in the order the known slip puts them out (counted from 1)
   The right number makes the door yawn, and in its wide open mouth hangs the whole museum: one more thing is back in its place every round.
   Any other number wakes the door up: alarm, disco lights, and the crew plays statue. Then the hall goes back to the last place where all was well,
   and the number that sneaked into somebody else's sum says "Me too!".
   The game opens with the plan of the heist, P E M D A S, one page a tap (rules: false: tickle the door to sleep instead). The four letters lie on the
   floor, and the one whose turn it is lights up while there is help. Teaching fades: arrows in round 1, one arrow in round 2, then none until a miss.
   Round keys: expr, trap, teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rules (false), hall ('paintings' or 'bones'), rounds (3 to 6), crew (six emoji).
   On the last round use three operations where only one order gives the true value. */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, GOLD = '#ffd45c', RED = '#ff4d5e', INKY = '#141736', BONE = '#fff3d6';
  var RANK = { '×': 2, '÷': 2, '+': 1, '−': 1 }, DO = { '+': function (a, b) { return a + b; }, '−': function (a, b) { return a - b; }, '×': function (a, b) { return a * b; }, '÷': function (a, b) { return a / b; } };

  // ------------------------------------------------------------ the sum as a hall. Every piece keeps its own key, so it can slide
  function start(expr) { var id = 0; return expr.map(function (t, i) { return typeof t === 'number' ? { t: 'n', v: t, key: 'n' + i } : RANK[t] ? { t: 'o', s: t, id: ++id, key: 'o' + i } : { t: t, key: 'b' + i }; }); }
  // the beam the rules say to put out next: the highest rank inside the innermost brackets, leftmost first
  function legal(cur) {
    var depth = 0, best = null, i; for (i = 0; i < cur.length; i++) { var k = cur[i]; if (k.t === '(') depth += 1; else if (k.t === ')') depth -= 1; else if (k.t === 'o') { var score = depth * 10 + RANK[k.s]; if (!best || score > best.score) best = { id: k.id, score: score, depth: depth, s: k.s }; } }
    return best;
  }
  // the two numbers of a beam, as places in the list
  function pair(cur, id) { var i = cur.map(function (k) { return k.id; }).indexOf(id), a = i - 1, b = i + 1; if (i < 0) return null; while (a >= 0 && cur[a].t !== 'n') a -= 1; while (b < cur.length && cur[b].t !== 'n') b += 1; return [a, b, i]; }
  function open(cur, id) {
    var q = pair(cur, id), j, changed = true; if (!q) return cur;
    var out = cur.slice(0, q[0]).concat([{ t: 'n', v: DO[cur[q[2]].s](cur[q[0]].v, cur[q[1]].v), key: 'm' + id }], cur.slice(q[1] + 1));
    // brackets that got split, or that now hold a single number, dissolve
    var opens = out.filter(function (k) { return k.t === '('; }).length, closes = out.filter(function (k) { return k.t === ')'; }).length;
    if (opens !== closes) out = out.filter(function (k) { return k.t === 'n' || k.t === 'o'; });
    while (changed) { changed = false; for (j = 0; j + 2 < out.length; j++) if (out[j].t === '(' && out[j + 1].t === 'n' && out[j + 2].t === ')') { out.splice(j, 3, out[j + 1]); changed = true; break; } }
    return out;
  }
  function truth(cur) { var g, c = cur; while ((g = legal(c))) c = open(c, g.id); return c[0].v; }
  var nice = function (v) { return Math.round(v * 10) / 10; }, write = function (expr) { return expr.join(' ').replace(/\( /g, '(').replace(/ \)/g, ')'); };

  // ------------------------------------------------------------ the sleepy vault door, 0, 0 is its middle. mood: sleep, peek, wake, yawn, love
  var door = function (x, y, s, mood, more) {
    var a = P.grad(['#aab6e2', '#6873a8', '#3a4272'], 'ball'), b = P.grad(['#d6defa', '#99a5d6', '#626da3'], 'ball'), g = P.grad(['#fff0b0', GOLD, '#b9791f'], 'ball'), k = '#1b2047', t = a.def + b.def + g.def, i, q;
    t += D.circ(0, 1.2, 23.6, 'rgba(8,10,34,.45)') + D.rect(-25, -11, 5, 6, '#4a5388', 1) + D.rect(-25, 6, 5, 6, '#4a5388', 1) + D.circ(0, 0, 22, a.url) + D.circ(0, 0, 22, 'none', 'stroke="#c9d3f7" stroke-width=".5" opacity=".6"');
    for (i = 0; i < 12; i++) { q = i * Math.PI / 6 + 0.26; t += D.circ(19.4 * Math.cos(q), 19.4 * Math.sin(q) + 0.3, 1.2, '#2c3462') + D.circ(19.4 * Math.cos(q), 19.4 * Math.sin(q), 1.1, '#dfe6ff'); }
    t += D.circ(0, 0, 16.9, '#2b3363') + D.circ(0, 0, 16.2, b.url) + D.path('M-12.500 -5.500q2.800 -6.600 9 -8.200', 'none', 'stroke="#ffffff" stroke-width="1.5" opacity=".55"');
    t += D.oval(-10, 5, 2.6, 1.6, '#ff9db0', 'opacity=".7"') + D.oval(10, 5, 2.6, 1.6, '#ff9db0', 'opacity=".7"');
    if (mood === 'sleep') t += D.path('M-10 -2.400q3 3 6 0M4 -2.400q3 3 6 0', 'none', 'stroke="' + k + '" stroke-width="1.2"') + D.path('M-9 -.4l-.8 1.200M-7 .3v1.300M-5 -.4l.8 1.200M5 -.4l-.8 1.200M7 .3v1.300M9 -.4l.8 1.200', 'none', 'stroke="' + k + '" stroke-width=".55"');
    else if (mood === 'peek') t += D.path('M-10 -2.400q3 3 6 0', 'none', 'stroke="' + k + '" stroke-width="1.2"') + D.circ(7, -2.4, 3.3, '#ffffff') + D.circ(6.2, -1.6, 1.5, k) + D.path('M3.500 -3.600a3.500 3.500 0 0 1 7 0z', '#99a5d6', 'stroke="' + k + '" stroke-width=".7"') + D.path('M3.600 -7.600q3 -2.200 6.600 -.6', 'none', 'stroke="' + k + '" stroke-width="1"');
    else if (mood === 'wake') t += D.circ(-7, -2.6, 4.2, '#ffffff', 'stroke="' + k + '" stroke-width=".7"') + D.circ(7, -2.6, 4.2, '#ffffff', 'stroke="' + k + '" stroke-width=".7"') + D.circ(-6.4, -2.2, 1.3, k) + D.circ(6.4, -2.2, 1.3, k) + D.path('M-12 -9.500q3 -1.600 7 .8M12 -9.500q-3 -1.600 -7 .8', 'none', 'stroke="' + k + '" stroke-width="1.3"');
    else if (mood === 'yawn') t += D.path('M-10 -4.600l5 2 -5 1.800M10 -4.600l-5 2 5 1.800', 'none', 'stroke="' + k + '" stroke-width="1.2"') + D.oval(-12, 1, 0.8, 1.2, '#9fe3ff');
    else t += D.circ(-7, -2.6, 3, k) + D.circ(7, -2.6, 3, k) + D.circ(-6, -3.7, 1.1, '#ffffff') + D.circ(8, -3.7, 1.1, '#ffffff');
    // the mouth, and the wheel that is his nose
    t += mood === 'wake' ? D.path('M-6.500 7.400q6.500 -2.600 13 0 -.6 7 -6.500 7t-6.500 -7z', '#7a1f3a', 'stroke="' + k + '" stroke-width=".8"') + D.path('M-3.800 12.600q3.800 -3 7.600 0 -1.600 1.800 -3.800 1.800t-3.800 -1.800z', '#ff7a8f') : mood === 'yawn' ? D.oval(0, 10.2, 5, 5, '#7a1f3a', 'stroke="' + k + '" stroke-width=".8"') : mood === 'love' ? D.path('M-4.500 8.200q4.500 5 9 0', 'none', 'stroke="' + k + '" stroke-width="1.200"') : mood === 'peek' ? D.path('M-2.600 9.800q2 -1.200 5 .4', 'none', 'stroke="' + k + '" stroke-width="1.100"') : D.oval(0, 9.8, 1.7, 1.4, '#7a1f3a', 'stroke="' + k + '" stroke-width=".7"') + D.circ(4.6, 10.6, 2.6, 'rgba(200,236,255,.5)', 'stroke="#ffffff" stroke-width=".35" class="k-bob"');
    for (i = 0; i < 4; i++) { q = i * Math.PI / 4 + (mood === 'wake' ? 0.4 : 0); t += D.line(-4.4 * Math.cos(q), 2.6 - 4.4 * Math.sin(q), 4.4 * Math.cos(q), 2.6 + 4.4 * Math.sin(q), '#a86c1c', 1) + D.circ(-4.4 * Math.cos(q), 2.6 - 4.4 * Math.sin(q), 0.9, GOLD) + D.circ(4.4 * Math.cos(q), 2.6 + 4.4 * Math.sin(q), 0.9, GOLD); } t += D.circ(0, 2.6, 2.7, g.url);
    // the nightcap. It flies off when he wakes up
    var cap = '<path d="M-12.500 -11.500Q-9 -23 3 -22.500 17 -21 22.500 -9.500 17 -13.500 11.500 -13.500 0 -17.500 -12.500 -11.500z" fill="#e4577a"/><path d="M-5 -19.200q4 -.4 8.500 4.200M3 -22.300q5 2 8 8.500M12 -19.700q3 2.600 4.500 6.600" fill="none" stroke="#ffd3df" stroke-width="1.700"/><path d="M-13 -10.600Q0 -18.500 13 -12.600" fill="none" stroke="#fff6f8" stroke-width="3.200" stroke-linecap="round"/><circle cx="22.800" cy="-8" r="2.900" fill="#fff6f8"/>';
    t += '<g' + (mood === 'wake' ? ' transform="translate(4 -7) rotate(14)"' : '') + '>' + cap + '</g>';
    return '<g ' + (more || '') + '>' + P.at(x, y, s, t) + '</g>';
  };

  // ------------------------------------------------------------ what comes back. Five very serious paintings
  var face = P.face, PICS = [
    ['#2f6d5d', function () { return D.path('M-5 -4.500Q-6 4 5.500 4.800', 'none', 'stroke="#c98a12" stroke-width="6.400"') + D.path('M-5 -4.700Q-6 3.600 5.300 4.500', 'none', 'stroke="#ffd84a" stroke-width="5.400"') + D.line(-5, -6.6, -4.9, -5.2, '#6b4a1a', 1.6) + face(-2.6, 0.4, 0.62, 'chew') + D.circ(-1.2, 0.4, 1.6, 'rgba(255,255,255,.25)', 'stroke="#fff3b0" stroke-width=".5"') + D.path('M.2 1.200q1 2.600 .4 4', 'none', 'stroke="#fff3b0" stroke-width=".3"'); }],
    ['#7a3358', function () { var i, s = D.path('M-4.800 5.500v-6.500q-2.600 -4.600 2 -5.300h5.600q4.600 .7 2 5.300v6.500z', '#f1c583', 'stroke="#a8692f" stroke-width="1.200"') + face(0, -1.6, 0.72, 'sleep') + D.path('M-2.500 -4.600l1 -.8', 'none', 'stroke="#a8692f" stroke-width=".5"'); for (i = -3; i < 4; i++) s += D.circ(i * 2.1, 5.6 + Math.abs(i) * 0.15, 1.7, '#ffffff', 'stroke="#d9d2e8" stroke-width=".35"'); return s + D.path('M-1.600 -7l3.600 -.6q3 -1.400 3.200 1.400 -2 -1 -3.400 .4z', '#57c5b6'); }],
    ['#2d4a86', function () { return D.oval(0, 2, 6, 5.2, '#9a6a35') + D.oval(-0.3, 1.6, 5.7, 4.9, '#cf9f63') + D.circ(-3.8, 4, 0.4, '#8a5c2c') + D.circ(3.6, 4.6, 0.5, '#8a5c2c') + D.circ(3.9, 0.2, 0.35, '#8a5c2c') + face(0, 1, 0.8, 'happy') + D.path('M-3.800 -2.600l-.6 -4 2.300 1.800 2.100 -2.600 2.100 2.600 2.300 -1.800 -.6 4q-3.800 -1.400 -7.600 0z', GOLD, 'stroke="#b9791f" stroke-width=".4"') + D.circ(0, -4, 0.55, '#ff5d73'); }],
    ['#8a5a22', function () { return D.path('M-3.500 -6.500h5.600v7.500l3.900 2.800q1.600 3 -2 3.200h-4.500q-3 0 -3 -3.200z', '#f5f0ff', 'stroke="#6a5a9a" stroke-width=".5"') + D.path('M-3.300 -4.600h5.200M-3.300 -2.400h5.200', 'none', 'stroke="#ff5d73" stroke-width="1.100"') + face(-0.8, 0.6, 0.6, 'happy') + D.path('M-3.600 4.700q1.800 -1 3.800 .6', 'none', 'stroke="#ff5d73" stroke-width=".9"') + D.path('M3.300 1.800l1 2.400h-2z', '#4d9de0') + D.circ(3.3, 5, 1.1, GOLD); }],
    ['#4b2f78', function () { return door(0, 0.6, 0.31, 'love'); }]
  ];
  // a painting in its gold frame, 0, 0 is its middle, 21 wide and 17 tall. on: false leaves only the nail and a dusty outline
  var painting = function (i, x, y, s, on, more) {
    if (!on) return P.at(x, y, s, D.rect(-10, -8, 20, 16, 'rgba(255,240,210,.07)', 0.6, 'stroke="rgba(255,236,200,.4)" stroke-width=".4" stroke-dasharray="1.6 1.4"') + D.circ(0, -8, 0.7, '#d9c08a'));
    var g = P.grad(['#fff0b0', '#e2a93b', '#a86f1c', '#ffd98a']), b = P.grad([P.light(PICS[i][0], 0.25), PICS[i][0]], 'ball');
    return '<g ' + (more || '') + '>' + P.at(x, y, s, g.def + b.def + D.rect(-10.2, -7.6, 21, 17, 'rgba(10,6,30,.35)', 0.8) + D.rect(-10.6, -8.6, 21.2, 17.2, g.url, 1) + D.rect(-9, -7, 18, 14, '#7a4c14', 0.4) + D.rect(-8.6, -6.6, 17.2, 13.2, b.url, 0.3) + '<g transform="scale(.84)">' + PICS[i][1]() + '</g>' + D.poly([[-8.6, -6.6], [-3, -6.6], [-8.6, 3]], '#ffffff', 'opacity=".10"')) + '</g>';
  };
  // ... or five old bones. The skeleton is 80 wide, its feet stand on y = 0. Order: legs, tail, ribs, arms, head
  var bone = function (l, w, c) { var d = 'M' + l.map(function (p) { return p[0] + ' ' + p[1]; }).join('L'); return D.path(d, 'none', 'stroke="' + (c || '#c9b58a') + '" stroke-width="' + (w + 0.9) + '"') + D.path(d, 'none', 'stroke="' + BONE + '" stroke-width="' + w + '"') + l.map(function (p) { return D.circ(p[0], p[1], w * 0.72, BONE); }).join(''); };
  var BONES = [
    [[-8, -33, 26, 35], function () { return bone([[-3, -29], [4, -19], [-5, -9], [-1, -1]], 2.6, '#a8966c') + bone([[-1, -1], [6, -0.6]], 1.8, '#a8966c') + bone([[3, -29], [11, -19], [3, -9], [7, -1]], 3) + bone([[7, -1], [15, -0.8]], 2) + bone([[7, -1], [13, -3]], 1.4); }],
    [[-42, -34, 42, 18], function () { var i, s = ''; for (i = 9; i >= 0; i--) { var k = i / 9, x = -3 - k * 36, y = -30 + Math.sin(k * 3) * 5 - k * 3; s += D.line(x, y, x - 0.6, y - 3.4 + k * 2.2, '#c9b58a', 1.5 - k * 0.6) + D.oval(x, y, 2.6 - k * 1.3, 2.2 - k * 1.3, '#c9b58a') + D.oval(x, y - 0.2, 2.2 - k * 1.2, 1.8 - k * 1.2, BONE); } return s; }],
    [[-6, -43, 28, 24], function () { var i, s = ''; for (i = 0; i < 6; i++) { var x = 0 + i * 3.5, y = -31 - i * 1.5; s += D.path('M' + x + ' ' + y + 'q' + (3 - i * 0.2) + ' 6 -1 ' + (12 - Math.abs(i - 2) * 1.6), 'none', 'stroke="#c9b58a" stroke-width="1.700"') + D.path('M' + x + ' ' + y + 'q' + (3 - i * 0.2) + ' 6 -1 ' + (12 - Math.abs(i - 2) * 1.6), 'none', 'stroke="' + BONE + '" stroke-width="1.100"'); } for (i = 0; i < 7; i++) s += D.oval(-1 + i * 3.5, -30.6 - i * 1.5, 2.3, 1.9, '#c9b58a') + D.oval(-1 + i * 3.5, -30.8 - i * 1.5, 1.9, 1.5, BONE); return s; }],
    [[13, -37, 15, 14], function () { return bone([[17, -34], [20, -28], [25, -29]], 1.5) + D.path('M25 -29l2 -1.500M25 -29l2.200 .4', 'none', 'stroke="' + BONE + '" stroke-width=".9"') + bone([[20, -34], [22.5, -30], [26, -32]], 1.3) + D.path('M26 -32l1.800 -1.200M26 -32l2 .2', 'none', 'stroke="' + BONE + '" stroke-width=".8"'); }],
    [[18, -57, 27, 22], function () { var i, s = D.oval(22, -42.4, 2.4, 2, '#c9b58a') + D.oval(22, -42.6, 2, 1.6, BONE) + D.oval(24.6, -45.2, 2.4, 2, '#c9b58a') + D.oval(24.6, -45.4, 2, 1.6, BONE); s += '<g class="jaw">' + D.path('M27 -43.500q8 4.500 15.500 1.500l.4 2q-9 3.600 -17 -.8z', BONE, 'stroke="#c9b58a" stroke-width=".6"') + '</g>' + D.path('M25 -47q0 -8 8 -8.500 9 .2 11.500 5.500 .8 3.400 -.8 4.500l-16 .5q-2.700 -.4 -2.700 -2z', BONE, 'stroke="#c9b58a" stroke-width=".7"') + D.circ(32, -51, 2, '#2b1d45') + D.circ(32.6, -51.6, 0.6, '#ffffff') + D.oval(41.6, -50, 0.8, 0.5, '#2b1d45'); for (i = 0; i < 6; i++) s += D.poly([[29.5 + i * 2.4, -45.2], [31.3 + i * 2.4, -45.2], [30.4 + i * 2.4, -42.8]], '#ffffff', 'stroke="#c9b58a" stroke-width=".25"'); return s; }]
  ];
  // one thing to carry, in a box 20 by 16 around 0, 0
  var loot = function (hall, i, s) { if (hall !== 'bones') return painting(i, 0, 0, s, true); var b = BONES[i][0], k = Math.min(20 / b[2], 16 / b[3]) * s; return '<g transform="scale(' + k.toFixed(3) + ') translate(' + -(b[0] + b[2] / 2) + ' ' + -(b[1] + b[3] / 2) + ')">' + BONES[i][1]() + '</g>'; };
  var TALE = {
    paintings: { ask: ['Shh! The door is asleep. Which beam goes out first?', 'Toast wants to go home. Which beam goes out first?', 'King Potato is heavy! Which beam goes out first?', 'Major Sock is next. Which beam goes out first?', 'The last one is a surprise. Which beam goes out first?'], home: ['Banana is home. He says nothing.', 'Toast is home. So elegant!', 'King Potato is home. Bow, please!', 'Major Sock is home. The other sock is still lost.', 'It is a painting of HIM! He is so happy.'] },
    bones: { ask: ['Shh! The door is asleep. Which beam goes out first?', 'A tail is on its way. Which beam goes out first?', 'Ribs! Do not tickle. Which beam goes out first?', 'Two tiny arms. Which beam goes out first?', 'Now the big head! Which beam goes out first?'], home: ['His legs are back. He can stand!', 'A tail! Now he can wag it.', 'The ribs are back. That tickles!', 'Tiny arms! He cannot reach his nose.', 'The head is on. And now he dances!'] }
  };

  // ------------------------------------------------------------ the hall at night
  K.look('heist', { world: 'wall:#2b3166:plain|none|96||pluck|-5', host: '🐭', fx: 'zing',
    // the boss: a very small mouse with a very big plan
    face: function (m) { var e = m === 'yay' ? D.path('M33 56q5 -7 10 0M57 56q5 -7 10 0', 'none', 'stroke="#1b1430" stroke-width="3.500"') : D.circ(38, 55, m === 'oh' ? 6 : 5, '#1b1430') + D.circ(62, 55, m === 'oh' ? 6 : 5, '#1b1430') + D.circ(39.6, 53, 1.8, '#fff') + D.circ(63.6, 53, 1.8, '#fff');
      return D.circ(50, 52, 46, '#3b4390') + D.circ(50, 52, 46, 'none', 'stroke="' + GOLD + '" stroke-width="3"') + D.circ(20, 40, 15, '#a9b0cc') + D.circ(80, 40, 15, '#a9b0cc') + D.circ(20, 40, 9, '#ffb9cb') + D.circ(80, 40, 9, '#ffb9cb') + D.path('M22 97q2 -20 28 -20t28 20q-28 12 -56 0z', '#1d2146') + D.oval(50, 58, 28, 25, '#c3c9e0') + D.path('M23 46Q26 20 50 20t27 26Q50 36 23 46z', '#1d2146') + D.rect(22, 40, 56, 7, '#2f3570', 3.5) + D.circ(50, 19, 4.5, '#ff5d73') + e + D.oval(50, 67, 4.2, 3.2, '#ff7a9a') + (m === 'oh' ? D.oval(50, 76, 3, 3.8, '#7a1f3a') : D.path('M43 73q7 6 14 0', 'none', 'stroke="#1b1430" stroke-width="2.600"')) + D.path('M30 66l-13 -2M30 70l-12 3M70 66l13 -2M70 70l12 3', 'none', 'stroke="#8d95b5" stroke-width="1.400"') + D.path('M77 52v18q0 7 -9 7', 'none', 'stroke="' + GOLD + '" stroke-width="2.600"') + D.circ(67, 77, 3, GOLD); },
    art: function (p) {
      var H = p.T, t = p.top, w = P.grad(['#151a3f', '#2a3270', '#39438a']), f = P.grad(['#38418a', '#181c45']), c = P.grad(['#39427f', '#8b96d0', '#5a659f', '#2c3468'], 'flat'), m = P.grad(['#c9d8ff', '#8fa6ff']), s = w.def + f.def + c.def + m.def, i, j, hz = t + 74, X = function (n, y) { return 50 + n * 9.5 * (y - t - 40) / 34; }, R = [0, 2.6, 6, 10.6, 16.6, 24.6, 35, 52];
      s += D.rect(0, 0, 100, H, w.url); for (i = 0; i < 5; i++) s += D.rect(i * 20 + 1.6, t - 24, 16.8, 92, 'rgba(255,255,255,.03)', 1.5, 'stroke="rgba(190,205,255,.10)" stroke-width=".5"');
      // the moon looks in, and its light lies on the floor
      s += D.poly([[-4, t - 27], [20, t - 27], [78, H], [30, H]], m.url, 'opacity=".07"') + D.poly([[30, t - 27], [40, t - 27], [106, H], [88, H]], m.url, 'opacity=".05"') + P.glow(50, t + 46, 44, '#7f8eff', 0.22);
      s += D.rect(0, hz, 100, H - hz, f.url); for (i = 0; i < R.length - 1; i++) for (j = -9; j < 9; j++) if ((i + j) % 2 === 0) { var a = hz + R[i], b = Math.min(H, hz + R[i + 1]); s += D.poly([[X(j, a), a], [X(j + 1, a), a], [X(j + 1, b), b], [X(j, b), b]], '#0f1336', 'opacity=".5"'); }
      s += D.rect(0, hz - 4.6, 100, 4.6, '#1c2150') + D.rect(0, hz - 4.6, 100, 0.8, '#c98f3c') + D.rect(0, hz - 0.5, 100, 0.5, '#c98f3c', 0, 'opacity=".6"') + P.glow(50, hz + 22, 46, '#9db0ff', 0.16);
      s += D.circ(16, t - 4.6, 8.6, '#0f1336') + D.circ(16, t - 4.6, 8, '#2b3c8f') + D.circ(17.4, t - 5.6, 4.6, '#fff1c1') + D.circ(19, t - 6.4, 4, '#2b3c8f') + D.circ(11.6, t - 7.6, 0.4, '#fff') + D.circ(12.6, t - 1.6, 0.3, '#fff') + D.path('M16 ' + (t - 12.6) + 'v16M8 ' + (t - 4.6) + 'h16', 'none', 'stroke="#0f1336" stroke-width=".8"') + D.rect(30, t + 3.6, 40, 1.8, '#c98f3c', 0.6) + p.pic('🏺', 36, t - 1.6, 10) + p.pic('🗿', 50, t - 2, 11) + p.pic('🦴', 64, t - 0.4, 8);
      [-1.5, 92.5].forEach(function (x) { s += D.rect(x, t - 27, 9, 96, c.url) + D.rect(x - 1.6, hz - 7, 12.2, 5, c.url, 1) + D.rect(x - 2.6, hz - 2.6, 14.2, 5, c.url, 1); });
      return s + D.rect(0, t + 24.2, 100, 2.1, '#0f1230', 1) + D.rect(0, t + 24.2, 100, 0.7, '#8894cc', 0.4);   // the rail the rope runs on
    } });

  // ---- pieces of the hall. They stand on y = BASE
  var BASE = 91, wide = function (k) { return k.t === 'n' ? Math.max(1, String(Math.abs(nice(k.v))).replace('.', '').length) * 6 + 4.4 : k.t === 'o' ? 11.6 : 4.6; };
  var layout = function (cur, cx) { var w = cur.map(wide), tot = w.reduce(function (a, b) { return a + b; }, 0), z = Math.min(1, 92 / tot), x = (cx || 50) - tot * z / 2, at = {}; cur.forEach(function (k, i) { at[k.key] = x + w[i] * z / 2; x += w[i] * z; }); return at; };
  var numeral = function (x, v, o) {   // a golden number on a marble stand. o: tilt, up, big, ghost
    o = o || {}; var g = P.grad(['#fff6c9', '#ffd45c', '#e09a24']), m = P.grad(['#ffffff', '#cfd6f3', '#8d97c8']), w = wide({ t: 'n', v: v }) - 1.4, t = String(nice(v)).replace('-', '−');
    return '<g transform="translate(' + x.toFixed(2) + ' ' + (BASE - (o.up || 0)).toFixed(2) + ') rotate(' + (o.tilt || 0) + ') scale(' + (o.big || 1) + ')">' + g.def + m.def + D.oval(0, 0.4, w * 0.56, 1, 'rgba(6,8,30,.4)') + D.rect(-w / 2, -8, w, 2.6, m.url, 0.7) + D.rect(-w / 2 + 0.9, -5.6, w - 1.8, 4, m.url) + D.rect(-w / 2, -2, w, 2.2, m.url, 0.5)
      + '<g style="paint-order:stroke" stroke="#5a3408" stroke-width="1.700" stroke-linejoin="round">' + K.txt(0, -9.4, t, 11.5, g.url) + '</g></g>';
  };
  var BT = 58, BY = 75; var beam = function (x, s, o) {   // two little machines with light between them, and the sign in the middle. o: hot (1 lit by help, 2 under the finger), k (1 on, 0 out)
    o = o || {}; var k = o.k == null ? 1 : o.k, c = o.hot === 2 ? GOLD : RED, t = D.oval(x, BASE + 0.3, 5, 0.9, 'rgba(6,8,30,.4)') + D.rect(x - 4, BASE - 3.6, 8, 3.8, '#262b52', 1) + D.rect(x - 4, BT, 8, 3.2, '#262b52', 1) + D.rect(x - 3.2, BASE - 3.9, 6.4, 0.8, '#6a74b8', 0.4) + D.rect(x - 3.2, BT + 2.8, 6.4, 0.8, '#6a74b8', 0.4);
    if (k > 0) [-2.4, 0, 2.4].forEach(function (d) { t += D.line(x + d, BT + 3.6, x + d, BASE - 4, c, 2.6, 'opacity="' + 0.22 * k + '"') + D.line(x + d, BT + 3.6, x + d, BASE - 4, c, 0.8, 'opacity="' + k + '"') + D.line(x + d, BT + 3.6, x + d, BASE - 4, '#ffffff', 0.25, 'opacity="' + 0.9 * k + '"'); });
    var z = o.hot === 2 ? 1.18 : 1; return t + (o.hot === 1 ? D.circ(x, BY, 8, GOLD, 'opacity=".45" class="k-glow"') : '') + P.at(x, BY, z, D.circ(0, 0, 5.4, o.hot ? GOLD : '#3a0f22', 'stroke="' + (o.hot ? '#ffffff' : '#ff8a94') + '" stroke-width=".9"') + K.txt(0, 3.3, s, 9.4, o.hot ? '#3a2208' : '#ffffff'), k < 1 ? 'opacity="' + k + '"' : '');
  };
  var glass = function (a, b, first) {   // the brackets are the brass ends of a glass case
    var t = BT - 4, s = D.rect(a, t, b - a, BASE + 1 - t, 'rgba(170,226,255,.13)', 2.4, 'stroke="rgba(214,243,255,.8)" stroke-width=".6"') + D.poly([[a + 4, t + 1], [a + 9, t + 1], [a + 4, t + 19], [a + 1, t + 19]], '#ffffff', 'opacity=".16"') + D.poly([[b - 8, t + 1], [b - 5.5, t + 1], [b - 11, BASE - 4], [b - 13.5, BASE - 4]], '#ffffff', 'opacity=".12"') + D.rect(a - 0.5, BASE - 0.6, b - a + 1, 2.2, '#c98f3c', 1);
    [[a, 1], [b, -1]].forEach(function (q) { var d = 'M' + (q[0] + 2.6 * q[1]) + ' ' + (t + 1.5) + 'Q' + (q[0] - 3.4 * q[1]) + ' ' + (t + BASE) / 2 + ' ' + (q[0] + 2.6 * q[1]) + ' ' + (BASE - 1); s += D.path(d, 'none', 'stroke="#6b3f0c" stroke-width="3"') + D.path(d, 'none', 'stroke="' + GOLD + '" stroke-width="1.900"'); });
    return s + (first ? D.rect((a + b) / 2 - 9, t - 3.4, 18, 5.6, GOLD, 2.4, 'stroke="#6b3f0c" stroke-width=".5"') + K.txt((a + b) / 2, t + 0.7, 'me first!', 3.7, '#3a2208') : '');
  };
  // a whole hall that stands still, for the plan
  var hall = function (expr, hot, cx) { var c = start(expr), at = layout(c, cx), s = '', L = c.filter(function (k) { return k.t === '('; })[0], R = c.filter(function (k) { return k.t === ')'; })[0]; if (L) s += glass(at[L.key] - 1.6, at[R.key] + 1.6, false); c.forEach(function (k) { s += k.t === 'n' ? numeral(at[k.key], k.v) : k.t === 'o' ? beam(at[k.key], k.s, { hot: k.id === hot ? 1 : 0 }) : ''; }); return s; };

  // ---- the four letters. M and D are one team, and so are A and S
  var RULE = [['P', '( )'], ['E', '3²'], ['MD', '× ÷'], ['AS', '+ −']];
  var CAPS = ['P is for parentheses, ( ). The glass case goes first!', 'M and D are a team. They go next, left to right.', 'A and S are a team. They go last, left to right.'];
  var plaques = function (on, y, w, h) { var step = 23.6, x0 = 50 - 1.5 * step; return D.line(x0, y + h / 2, x0 + 3 * step, y + h / 2, 'rgba(255,212,92,.5)', 0.7) + RULE.map(function (q, i) { var cx = x0 + i * step, lit = i === on, c = lit ? '#2b1a06' : '#d5dcff'; return D.rect(cx - w / 2, y + 0.7, w, h, 'rgba(5,7,26,.6)', 2.2) + D.rect(cx - w / 2, y, w, h, lit ? GOLD : '#2f387a', 2.2, 'stroke="' + (lit ? '#ffffff' : '#6a78c4') + '" stroke-width=".55"') + K.txt(cx - w * 0.23, y + h * 0.73, q[0].split('').join(' '), h * 0.62, lit ? c : '#ffffff') + K.txt(cx + w * 0.25, y + h * 0.71, q[1], h * 0.52, c); }).join(''); };
  var page = function (n, who) {
    var i, s = D.rect(3, 25, 94, 60, '#20408a', 3, 'stroke="#ffffff" stroke-width=".9"') + D.rect(4.2, 26.2, 91.6, 57.6, 'none', 2.2, 'stroke="#9fc0ff" stroke-width=".3"'), E = [[[2, '×', '(', 3, '+', 4, ')'], 2, [2, '×', 7], 60.4], [[2, '+', 3, '×', 4], 2, [2, '+', 12], 60.8], [[9, '−', 4, '+', 2], 1, [5, '+', 2], 39.3]][n];
    for (i = 1; i < 10; i++) s += D.line(3 + i * 9.4, 26, 3 + i * 9.4, 84, 'rgba(255,255,255,.07)', 0.3); for (i = 1; i < 6; i++) s += D.line(4, 25 + i * 10, 96, 25 + i * 10, 'rgba(255,255,255,.07)', 0.3);
    s += plaques([0, 2, 3][n], 28, 21.4, 8) + '<g transform="translate(50 82) scale(.72) translate(-50 -91)">' + hall(E[0], E[1], 30) + D.path('M57 75h7', 'none', 'stroke="#ffffff" stroke-width="1.600" stroke-dasharray="2.400 2.200"') + D.poly([[69, 75], [64.5, 72], [64.5, 78]], '#ffffff') + hall(E[2], 0, 87) + '</g>';
    var hx = [43.4, 39.8, 27.4][n]; s += D.line(hx, 37, hx, 47, '#ff9f43', 1) + D.arrow(hx + 9, 52, hx + 9, 59, '#ffffff', 0.7) + '<svg x="' + (hx - 7) + '" y="42" width="14" height="16.800" viewBox="-10 -12 20 24">' + crewSvg(who, 'hang', null).replace(/^<svg[^>]*>|<\/svg>$/g, '') + '</svg>';
    if (n) s += D.arrow(62, 47, 90, 47, '#ffffff', 0.7) + D.text(76, 45, 'left to right', 3.6, '#ffffff', 'middle', '#20408a');
    return s;
  };
  // the crew member on the rope. pose: hang, reach, statue, tada
  var crewSvg = function (who, pose, what, hallKind) {
    var c = pose === 'statue' ? '#aeb6d8' : '#1f2552', l = pose === 'statue' ? '#8f98c4' : '#3a4390', a = { hang: [[-6.4, 1.6], [6.4, 1.6], [-4.4, 9], [4.4, 9]], reach: [[-5, 8.4], [5, 8.4], [-3, 9.6], [3, 9.6]], statue: [[-7, -4.5], [6.5, 6], [-2.4, 9.4], [2.4, 9.4]], tada: [[-7.4, -3.6], [7.4, -3.6], [-3.4, 9.4], [3.4, 9.4]] }[pose], s = '';
    if (what != null) s += hallKind === 'bones' ? '<g transform="translate(1.500 -1) rotate(-34)">' + loot(hallKind, what, [1.35, 1.15, 1.25, 1.25, 1.2][what]) + '</g>' : '<g transform="translate(0 1.500) rotate(-9)">' + loot(hallKind, what, 0.86) + '</g>';
    [[0, 0], [1, 1], [2, 2], [3, 3]].forEach(function (q) { var i = q[0], x0 = i % 2 ? 2 : -2, y0 = i < 2 ? 1.4 : 5; s += D.line(x0, y0, a[i][0], a[i][1], c, 2.3) + D.circ(a[i][0], a[i][1], 1.5, pose === 'statue' ? '#cfd6f3' : '#ffffff'); });
    s += D.oval(0, 3, 3.9, 4.4, c) + D.path('M-3.500 2q3.500 1.600 7 0M-3.700 4.200q3.700 1.700 7.400 0', 'none', 'stroke="' + l + '" stroke-width=".8"') + D.rect(-1.2, 0, 2.4, 2, GOLD, 0.5) + '<g' + (pose === 'statue' ? ' style="filter:grayscale(1) brightness(1.25)"' : '') + '>' + D.pic(who, 0, -4.4, 10.5) + '</g>';
    if (pose === 'statue') s += D.pic('🏺', 0, -11.4, 7) + D.rect(-6, 9.6, 12, 2.4, '#e9ecfb', 0.6);
    return '<svg viewBox="-10 -12 20 24"><g' + (pose === 'reach' ? ' transform="translate(0 -8)"' : '') + '>' + s + '</g></svg>';   // while he is held he is above the finger, so the child sees the sign he reaches for
  };
  // the museum behind the door: how many things are home, and which one is new
  var museum = function (kind, home, fresh, dance) {
    var i, s, w = P.grad(kind === 'bones' ? ['#123f4a', '#1f6a6c', '#3a8f86'] : ['#5c1a35', '#8d2b47', '#b2415a']), f = P.grad(['#e0a868', '#9c6231']), has = function (k) { return home.indexOf(k) >= 0; };
    s = w.def + f.def + D.rect(-1, 23.6, 102, 102, w.url) + D.rect(-1, 90, 102, 36, f.url) + D.rect(-1, 86.5, 102, 3.8, kind === 'bones' ? '#0f3038' : '#451226') + D.rect(-1, 86.5, 102, 0.7, GOLD); for (i = 0; i < 6; i++) s += D.line(50 + (i - 2.5) * 16, 90, 50 + (i - 2.5) * 34, 126, 'rgba(70,30,8,.35)', 0.5);
    if (kind === 'bones') {
      s += D.path('M20 58V38q0 -11 30 -11t30 11v20z', '#bfe9f2', 'opacity=".22"') + P.beam(50, 24, 50, 88, 70, '#fff6c9') + D.rect(8, 85, 84, 6, '#e9e2cf', 1.4) + D.rect(6, 90, 88, 4.4, '#c9bd9e', 1.4);
      var T = '<g transform="translate(47 85.400)' + (dance ? ' rotate(-4)' : '') + '">'; s += T; [1, 0, 2, 3, 4].forEach(function (k) { s += has(k) ? '<g ' + (k === fresh ? 'class="k-pop"' : dance ? 'class="k-bob" style="animation-delay:' + k * 0.17 + 's;animation-duration:.8s"' : '') + '>' + BONES[k][1]() + '</g>' : '<g opacity=".17">' + BONES[k][1]() + '</g>'; }); s += '</g>' + D.rect(37, 95.6, 26, 5.6, GOLD, 1) + K.txt(50, 99.8, 'BIG AND OLD', 3.4, '#5a3408');
    } else {
      s += P.beam(50, 24, 50, 88, 60, '#ffe9c0');
      [[18.5, 44, 1.18], [81.5, 44, 1.18], [18.5, 71, 1.18], [81.5, 71, 1.18], [50, 54, 1.6]].forEach(function (q, k) { s += painting(k, q[0], q[1], q[2], has(k), k === fresh ? 'class="k-pop"' : dance ? 'class="k-bob" style="animation-delay:' + k * 0.15 + 's;animation-duration:.8s"' : ''); });
      s += D.path('M22 101q14 7 28 0t28 0', 'none', 'stroke="#d6334a" stroke-width="1.600"') + [22, 50, 78].map(function (x) { return D.rect(x - 0.9, 97, 1.8, 13, GOLD, 0.8) + D.circ(x, 96.6, 1.7, GOLD) + D.rect(x - 2.6, 109, 5.2, 1.6, '#a86f1c', 0.8); }).join('');
    }
    return s;
  };
  var run = function (st, ms, step, done) { if (fx.calm) { step(1); if (done) done(); return; } var t0 = null, tick = function (t) { if (!st.el.isConnected) return; if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / ms); step(k); if (k < 1) window.requestAnimationFrame(tick); else if (done) done(); }; window.requestAnimationFrame(tick); };
  var ease = function (k) { return k * k * (3 - 2 * k); };

  S.shell.add('heist', function (spec) {
    var rules = spec.rules !== false, HALL = spec.hall === 'bones' ? 'bones' : 'paintings', lootOf = function (G) { return G.index === G.total - 1 ? 4 : G.index % 4; };
    return K.build('heist', spec, {
      picks: ['🦝', '🦊', '🐱', '🐸', '🦉', '🤖'], pickKey: 'crew', pickLabel: 'Pick this crew member', lines: ['Who goes on the rope?', rules ? 'The secret plan. Shh!' : 'Tickle the door to sleep. Tap 3 times.'], intro: rules ? 'Pick who goes on the rope. Read the plan.' : 'Pick who goes on the rope. Tickle the door to sleep.', playTaps: 3,
      host: '🐭', hostLabel: 'The boss, a very small mouse', emoji: '🖼', done: 'Everything is back. Nobody saw a thing!', last: 'Last one. No help this time!', cheerAt: [50, 116],
      read: function (o, name) {
        var e = o.expr, cur, n, order = [], g, t = o.trap;
        if (!Array.isArray(e)) fail('heist', name + ' needs `expr`: a list like [2, "+", 3, "×", 4]');
        cur = start(e); n = cur.filter(function (k) { return k.t === 'o'; }).length;
        if (n < 2 || n > 3 || cur.length > 9) fail('heist', name + ' needs 2 or 3 operations');
        while ((g = legal(cur))) { order.push(g.id); cur = open(cur, g.id); if (cur[0].v % 1) fail('heist', name + ': every step must come out whole'); }
        if (!Array.isArray(t) || t.slice().sort().join() !== order.slice().sort().join()) fail('heist', name + ' needs a `trap`: every beam once, in the order the slip puts them out');
        var other = start(e); t.forEach(function (id) { other = open(other, id); });
        if (other[0].v === cur[0].v) fail('heist', name + ': the `trap` order must end on a different number');
        return { expr: e, n: n, order: order, value: cur[0].v, trap: t };
      },
      like: function (r) { return r.n + (r.expr.indexOf('(') >= 0 ? ' in glass' : ' in the open'); },
      data: function () { return { order: '', val: null }; },
      say: function () { return 'Pull the crew down to a beam. Its two numbers become one.'; },
      ask: function (G) { return TALE[HALL].ask[lootOf(G)]; }, action: 'Open the vault!',
      win: function (G) { return write(G.r.expr) + ' = ' + G.r.value + '. Sweet dreams, door!'; },
      why: function (G) { return G.r.expr.indexOf('(') >= 0 ? 'The glass case goes first. Work out what is inside the brackets.' : 'Times and divide go before plus and minus.'; },
      // the words of the opening example (how: what to do) and of "Let's do one together" (lesson: why it works)
      how: function (G) { return ['Pull him down to a beam.', { at: 1, say: 'Two numbers became one!' }, { at: G.r.n, say: 'That is the secret number.' }]; },
      lesson: function (G) {   // one line for each beam, in the right order, with its own sum
        var r = G.r, cur = start(r.expr);
        return r.order.map(function (id, q) {
          var g = legal(cur), i = pair(cur, id), a = cur[i[0]].v, b = cur[i[1]].v, s = g.s, was = DO[s](a, b), add = [], l; cur = open(cur, id);
          var sum = a + ' ' + s + ' ' + b, other = cur.filter(function (k) { return k.t === 'o'; })[0]; for (l = 0; l < a && s === '×'; l++) add.push(b);
          return { at: q, say: g.depth ? 'The glass case goes first! ' + sum + ' = ' + was + '.' : q === r.n - 1 ? 'One beam left: ' + sum + ' = ' + was + '.' : RANK[s] === 1 ? 'Plus and minus are a team. Go left to right: ' + sum + ' = ' + was + '.'
            : s === '×' && a < 6 ? sum + ' is short for ' + add.join(' + ') + '. Add those up first: ' + was + '.' : sum + ' is one number in hiding: ' + was + '. Find it before the ' + (other.s === '+' ? 'plus' : 'minus') + '.' };
        });
      },
      steps: function (G, slip) { return (slip ? G.r.trap : G.r.order).map(function (id) { return { drag: 'crew', to: 'z' + id }; }); },
      check: function (r, d) { return d.val === r.value && d.order.length === r.n; }, trap: function (r, d) { return d.order === r.trap.join(''); },
      ready: function (r, d) { return d.order.length === r.n; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, cur = start(r.expr), order = [], slip = null, at = layout(cur), from = null, mv = 1, gone = null, mood = 'sleep', stir = 0, alarm = false, hint = null, won = 0, fresh = null, tell = null, what = lootOf(X.G), carry = true, pose = '', taps = 0, HX = 13, HY = 43.5, over = 0, cracks = 0;
        var VB = K.view(X, 0, 24, 100, 66, 2, true), VH = K.view(X, 0, 24, 100, 98, 3), VR = K.view(X, 0, 22, 100, 100, 11), VG = K.view(X, 0, 23.6, 100, 101, 20, true);
        var W = rules ? K.watch(X, CAPS) : null, plan = rules ? K.view(X, 0, 24, 100, 62, 11, true) : null, reading = function () { return !!(W && W.on()); };
        if (!rules) X.play({ html: '<div style="width:100%;height:100%"></div>', w: 44, h: 44, x: 50, y: 47, label: 'The vault door', hand: [62, 58], onTap: function (n) { taps = n; mood = ['wake', 'peek', 'sleep'][n - 1]; sound(n === 3 ? 'ding' : 'pop'); fx.note(st, 64, 40, ['Hihi!', 'Hihihi!', 'Zzz'][n - 1], GOLD); } });
        // the crew member: a real thing to pick up. Every beam is a place he can land on
        var crew = st.sprite({ id: 'crew', html: '', w: 18, h: 21.6, x: HX, y: HY, z: 13, drag: true, kind: 'crew', label: 'Your crew member on the rope' }), held = function () { return crew.el.classList.contains('sk-held'); };
        var skin = function (p) { var key = p + X.pick() + carry; if (key === pose) return; pose = key; crew.set({ html: crewSvg(X.pick(), p, carry ? what : null, HALL), w: 18, h: 21.6 }); };
        var zones = {}, put = function (z, x) { z.x = x - 6.2; z.el.style.setProperty('--x', z.x); };
        cur.forEach(function (k) { if (k.t === 'o') zones[k.id] = st.zone({ id: 'z' + k.id, x: 0, y: 55, w: 12.4, h: 38, z: 4, look: 'ghost', layout: 'free', showLabel: false, label: 'The ' + k.s + ' beam', accepts: function (sp) { return sp === crew && X.started() && !X.won() && !reading() && !!pair(cur, k.id); }, onDrop: function (sp) { if (sp.zoneRef) sp.zoneRef._remove(sp); hit(k.id); } }); });
        // a tap on a beam does nothing by itself: he kicks his feet, he wants to be pulled
        Object.keys(zones).forEach(function (id) { zones[id].el.addEventListener('click', function () { if (st.picked || st.locked || held() || !X.started() || X.won() || reading()) return; K.nope(st, zones[id].x + 6.2, BY); crew.shake(); X.say('Pull me down to it!'); }); });
        var undo = X.key('undo', '↩ again', 16, 27, false, 'Set the hall up again', function () { cur = start(r.expr); order = []; slip = null; calmDown(); d.moved = false; slide(null); sound('tick'); }, 4.4, 114.6);
        var calmDown = function () { alarm = false; tell = null; hint = null; mood = 'sleep'; stir = 0; };
        // everything glides to its place in the shorter hall. m: the two numbers that become one
        var slide = function (m) { from = {}; Object.keys(at).forEach(function (k) { from[k] = at[k]; }); at = layout(cur); gone = m; mv = fx.calm ? 1 : 0; run(st, m ? 460 : 320, function (k) { mv = k; if (!X.won()) VH.set(room()); }, function () { gone = null; if (X.won()) return; VH.set(room()); }); };
        var hit = function (id) {
          if (X.won() || !X.started()) return; var q = pair(cur, id); if (!q) return; X.wave += 1; X.say(X.askFor()); if (alarm || hint) calmDown();
          var a = cur[q[0]], b = cur[q[1]], op = cur[q[2]], was = cur, next = open(cur, id), harm = Math.abs(truth(next) - truth(cur)) > 1e-9, broken = cur.filter(function (k) { return k.t === '('; }).length && !next.some(function (k) { return k.t === '('; }) && cur.slice(q[0], q[1] + 1).some(function (k) { return k.t === '(' || k.t === ')'; });
          if (harm && !slip) slip = { cur: was, order: order.slice(), id: id }; var gx = zones[id].x + 6.2, res = DO[op.s](a.v, b.v);
          cur = next; order.push(id); d.moved = true; sound('chop'); mood = harm && !X.solo ? 'peek' : 'sleep'; stir += 1; tell = null;
          slide({ a: a, b: b, op: op, key: 'm' + id });
          var to = at['m' + id]; fx.boom(st, 'spark', gx, 74, { n: 14, colors: [RED, '#ffffff', GOLD] }); if (broken) { fx.boom(st, 'spark', gx, 62, { n: 40, size: 1.4, colors: ['#d7f3ff', '#ffffff', '#9fdcff'] }); fx.shake(st, 1); }
          X.sk.after(fx.calm ? 1 : 330, function () { if (X.won()) return; sound('pop'); fx.boom(st, 'dust', to, 91, { n: 12, colors: ['#cfd6f3', '#ffffff', '#8d97c8'] }); var mine = tell = { key: 'm' + id, text: nice(a.v) + ' ' + op.s + ' ' + nice(b.v) + ' = ' + nice(res) }; VH.set(room()); X.sk.after(2200, function () { if (tell === mine && !X.won()) { tell = null; VH.set(room()); } }); });
          // he bounces back up
          if (fx.calm) crew.moveTo(HX, HY, { jump: true }); else { crew.moveTo(gx, 62, { jump: true }); X.sk.after(170, function () { if (!held()) crew.moveTo(HX, HY); }); }
          X.draw();
        };
        var tok = function (key) { return from && mv < 1 && from[key] != null ? from[key] + (at[key] - from[key]) * ease(mv) : at[key]; };
        // the hall with its golden numbers. The two numbers of the beam under the finger already lean toward each other
        var room = function () {
          var s = '', too = '', g = legal(cur), help = X.teach >= 2 || (X.teach >= 1 && !order.length) || X.help, lit = help && g ? g.id : 0, L = null, R = null, pr = over ? pair(cur, over) : null; if (!X.started()) return '';
          cur.forEach(function (k) { if (k.t === '(') L = k; if (k.t === ')') R = k; }); if (L && R) s += glass(tok(L.key) - 1.6, tok(R.key) + 1.6, help);
          cur.forEach(function (k, i) {
            var x = tok(k.key), lean = pr && (i === pr[0] || i === pr[1]) ? (i === pr[0] ? 1 : -1) : 0;
            if (k.t === 'n') { if (gone && k.key === gone.key) { if (mv < 0.62) return; var z = Math.min(1, (mv - 0.62) / 0.38); s += numeral(at[k.key], k.v, { big: 0.6 + 0.4 * z + Math.sin(z * Math.PI) * 0.3 }); } else { var me = hint && hint.key === k.key; s += (me ? '<g class="k-shake">' : '') + numeral(x + lean * 1.8, k.v, { tilt: lean * 9 }) + (me ? '</g>' : ''); if (me) { var mx = Math.max(11.500, Math.min(88.500, x)); too = D.rect(mx - 10, 58.4, 20, 7.6, '#ffffff', 3) + D.poly([[x - 2, 65.6], [x + 2, 65.6], [x, 69]], '#ffffff') + K.txt(mx, 63.9, 'Me too!', 4.6, '#c2255c'); } } }
            else if (k.t === 'o') s += beam(x, k.s, { hot: over === k.id ? 2 : lit === k.id ? 1 : 0 });
          });
          if (gone && mv < 0.62) { var to = at[gone.key], e = ease(mv / 0.62); s += beam(from[gone.op.key] + (to - from[gone.op.key]) * e, gone.op.s, { k: Math.max(0, 1 - mv * 3) }) + numeral(from[gone.a.key] + (to - 2 - from[gone.a.key]) * e, gone.a.v, { tilt: 9 * e }) + numeral(from[gone.b.key] + (to + 2 - from[gone.b.key]) * e, gone.b.v, { tilt: -9 * e }); }
          if (tell && at[tell.key] != null) { var tw = tell.text.length * 2.9 + 6, tc = Math.max(tw / 2 + 2, Math.min(98 - tw / 2, tok(tell.key))); s += D.rect(tc - tw / 2, 61.6, tw, 8, '#ffffff', 3) + D.poly([[tok(tell.key) - 2, 69], [tok(tell.key) + 2, 69], [tok(tell.key), 72]], '#ffffff') + K.txt(tc, 67.500, tell.text, 5.4, '#2b1a4a'); }
          s += too; if (hint && hint.arrow) s += D.arrow(30, 52, 70, 52, '#ffffff', 1) + D.text(50, 49.6, 'left to right', 4.4, '#ffffff', 'middle', INKY);
          // the arrow says: him, down there
          if (lit && !alarm && !X.demo && !held() && mv >= 1 && at) { var bx = zones[lit].x + 6.2; s += '<g class="k-glow">' + D.path('M' + (HX + 9) + ' ' + (HY + 3) + 'Q' + bx + ' ' + (HY - 3) + ' ' + bx + ' 61', 'none', 'stroke="' + GOLD + '" stroke-width="1.100" stroke-dasharray="2.400 2"') + D.poly([[bx, 66], [bx - 2.6, 60.6], [bx + 2.6, 60.6]], GOLD) + '</g>'; }
          return s + (rules || help ? plaques(help && !X.won() && g ? (g.depth ? 0 : RANK[g.s] > 1 ? 2 : 3) : -1, 97, 21.4, 8.4) : '');
        };
        var back = function () {
          var s = '', i, c = ['#ff5d73', '#ffd23f', '#3bceac', '#4d9de0', '#b388eb', '#ff9f43'];
          if (alarm) for (i = 0; i < 6; i++) s += '<g class="k-glow" style="animation-delay:' + i * 0.21 + 's;animation-duration:.9s">' + P.beam(50 + (i % 2 ? 24 : -24), 25, 8 + i * 17, 90, 16, c[i]) + '</g>';
          s += door(50, 45.6, 0.84, alarm ? 'wake' : mood, alarm ? 'class="k-shake"' : '');
          if (alarm) s += [-23, 23].map(function (x, k) { return '<g class="k-shake" style="animation-iteration-count:8">' + D.pic('🔔', 50 + x, 33, 10) + '</g>'; }).join(''); else if (mood === 'sleep') s += [[70, 40, 4], [74.5, 35, 5.4], [80, 29.6, 7]].map(function (q, k) { return '<g class="k-bob" style="animation-delay:' + k * 0.35 + 's">' + K.txt(q[0], q[1], 'z', q[2], '#cfe0ff') + '</g>'; }).join(''); else if (mood === 'peek') s += K.txt(82, 40, 'Hm?', 6.4, '#ffffff');
          if (alarm) s += D.rect(67.5, 42, 30, 10.5, '#ffffff', 4) + D.poly([[69, 45], [69, 50], [63.5, 49.5]], '#ffffff') + K.txt(82.5, 49.4, alarm + '? No!', 5.6, '#c2255c');
          return s;
        };
        // the rope runs from its little wagon on the rail to the ring on his back
        var tx = HX, rope = function () {
          if (!X.started() || X.won() || reading()) { VR.set(''); return; }
          var a = st.el.getBoundingClientRect(), b = crew.el.getBoundingClientRect(), u = a.width / 100 || 1, cx = (b.left + b.width / 2 - a.left) / u, cy = (b.top + b.height / 2 - a.top) / u - (held() ? 14 : 6), q = cx - tx; tx += (cx - tx) * (fx.calm ? 1 : 0.24); if (Math.abs(cx - tx) < 0.05) tx = cx;
          VR.set(D.path('M' + tx.toFixed(2) + ' 25Q' + (tx + (cx - tx) * 0.2).toFixed(2) + ' ' + ((25 + cy) / 2).toFixed(2) + ' ' + cx.toFixed(2) + ' ' + Math.max(25, cy).toFixed(2), 'none', 'stroke="#ff9f43" stroke-width="' + Math.max(0.5, 1.5 - Math.max(0, cy - 34) * 0.018).toFixed(2) + '"') + D.rect(tx - 4, 23.4, 8, 3.2, '#8d97c8', 1.4) + D.circ(tx - 2.4, 23.6, 1.3, '#dfe6ff') + D.circ(tx + 2.4, 23.6, 1.3, '#dfe6ff')); return q;
        };
        var look = function () { var h = held() && st.hover && /^z\d/.test(st.hover.id) ? +st.hover.id.slice(1) : 0; if (h !== over) { over = h; if (h) sound('tick'); VH.set(room()); } if (!alarm) skin(X.won() ? 'tada' : held() ? 'reach' : 'hang'); };
        crew.el.addEventListener('pointermove', function () { if (!held()) return; if (alarm || hint) { calmDown(); X.say(X.askFor()); X.draw(); } look(); rope(); }); ['pointerdown', 'pointerup', 'pointercancel'].forEach(function (t) { crew.el.addEventListener(t, function () { setTimeout(function () { if (!st.el.isConnected) return; look(); VH.set(room()); rope(); }, 0); }); });
        if (!fx.calm) (function loop(t) { if (t && !st.el.isConnected) return; if (t) { var q = rope() || 0; if (!X.won() && !alarm) crew.turn(held() ? Math.max(-24, Math.min(24, q * 2.4)) : Math.sin(t / 620) * 4 + Math.max(-20, Math.min(20, q * 1.6))); } window.requestAnimationFrame(loop); })(0);
        // the door yawns, and in its mouth is the museum
        var inside = function (k, dance) { var last = X.index === X.total - 1, home = [], i; for (i = 0; i <= (X.demo ? 0 : X.index); i++) if (i < X.index || fresh) home.push(X.demo ? what : i === X.total - 1 ? 4 : i % 4); if (last && fresh) home = [0, 1, 2, 3, 4]; if (X.demo && !fresh) home = []; var R = 2 + 92 * k * k; return (k < 1 ? '<defs><clipPath id="hm' + X.index + '"><circle cx="50" cy="54" r="' + R.toFixed(1) + '"/></clipPath></defs><g clip-path="url(#hm' + X.index + ')">' : '<g>') + museum(HALL, home, fresh ? what : -1, dance) + '</g>' + (k < 1 ? D.circ(50, 54, R, 'none', 'stroke="#ffffff" stroke-width="' + (2.4 * (1 - k)).toFixed(2) + '"') : ''); };
        return {
          picked: function () { skin('hang'); }, begin: function () { var q = st.sprites.play; if (rules && q) q.el.click(); },   // so the sign at the top turns its page, too
          draw: function () {
            var off = reading(), on = X.started() && !off, g = legal(cur);
            Object.keys(zones).forEach(function (id) { var q = pair(cur, +id); if (q && on && !X.won()) put(zones[id], at[cur[q[2]].key]); else put(zones[id], -70); });
            VB.set(X.won() && won >= 1 ? '' : back()); if (plan) plan.set(off ? page(W.at(), X.pick()) : ''); if (off) { VH.set(''); VR.set(''); } else VH.set(X.won() ? '' : room());
            if (!X.won()) skin(alarm ? 'statue' : held() ? 'reach' : 'hang'); if (on && !(X.won() && won < 1)) crew.show(); else crew.hide(); if (on && fx.calm) rope();
            if (on && order.length && !X.won() && !X.demo) undo.show(); else undo.hide();
            X.go(on && (X.won() || !g && !X.demo) ? (X.won() ? [50, 117.4, 56, 11.6] : [64, 114.6, 62, 13]) : null, 'Open the vault!');
            if (W) W.show();
            d.order = order.join(''); d.val = order.length === r.n ? cur[0].v : null;
          },
          point: function () { var g = legal(cur); if (!g || reading() || alarm || !(X.teach >= 2 || (X.teach >= 1 && !order.length))) return null; return [HX + 2, HY + 5]; },
          miss: function () {
            var got = nice(cur[0].v), s = slip || { cur: start(r.expr), order: [], id: 0 }, g = legal(s.cur), q = pair(s.cur, g.id), m = s.id ? pair(s.cur, s.id) : q, sneaky = [m[0], m[1]].filter(function (i) { return i !== q[0] && i !== q[1]; })[0], mine = s.id ? s.cur[m[2]] : null;
            alarm = got; sound('toot'); fx.shake(st, 1.4); fx.boom(st, 'star', 27, 34, { n: 12 }); fx.boom(st, 'star', 73, 34, { n: 12 }); X.sk.after(420, function () { if (alarm) sound('ding'); });
            // back to the last place where all was well
            cur = s.cur.slice(); order = s.order.slice(); slip = null; at = layout(cur); from = null; mv = 1; gone = null; d.moved = order.length > 0;
            var same = mine && !g.depth && RANK[g.s] === RANK[mine.s]; hint = same ? { arrow: true } : sneaky != null ? { key: s.cur[sneaky].key } : { arrow: false };
            crew.moveTo(HX, HY); crew.turn(0); skin('statue');
            X.say(X.solo ? 'He woke up! Quick, play statue! ' + got + ' is not his number.' : same ? 'He woke up! Play statue! Same team? Go left to right.' : g.depth ? 'He woke up! Play statue! The glass case goes first.' : 'He woke up! Play statue! ' + s.cur[q[0]].v + '\u00a0' + g.s + '\u00a0' + s.cur[q[1]].v + ' go together first.');
            X.sk.after(40, function () { st.changed(); }); X.later(5600, function () { alarm = false; mood = 'sleep'; X.say(X.askFor()); });
          },
          win: function () {
            var end = X.index === X.total - 1 && !X.demo; calmDown(); mood = 'yawn'; X.say('Yaaawn! ' + r.value + ' is right. Come in!'); crew.moveTo(HX, HY); VH.set(''); VR.set(''); crew.hide();
            var home = function () { fresh = true; carry = false; pose = ''; VG.set(inside(1, end)); skin('tada'); X.say(TALE[HALL].home[what]); sound('ding'); fx.boom(st, 'star', HALL === 'bones' ? 50 : [18, 82, 18, 82, 50][what], HALL === 'bones' ? 60 : [44, 44, 71, 71, 54][what], { n: 22 }); if (end) { fx.finale(X, ['#ffd45c', '#ff5d73', '#7fd8ff']); fx.weather(st, 'confetti', { rate: 0.6 }); } };
            if (fx.calm) { won = 1; crew.el.style.zIndex = 26; crew.turn(0); crew.moveTo(HALL === 'bones' ? 17 : 50, HALL === 'bones' ? 103 : 100, { jump: true }); crew.show(); home(); return; }
            VB.set(back()); X.sk.after(450, function () { sound('yes'); run(st, 760, function (k) { won = k; VG.set(inside(k, false)); }, function () { won = 1; crew.turn(0); crew.el.style.zIndex = 26; crew.moveTo(HALL === 'bones' ? 17 : 50, HALL === 'bones' ? 103 : 100, { jump: true }); crew.show(); crew.pop(); VB.set(''); var to = HALL === 'bones' ? [50, 62] : [[18.5, 44], [81.5, 44], [18.5, 71], [81.5, 71], [50, 54]][what]; carry = false; pose = ''; skin('tada'); fx.fly(st, '', [crew.x, 97], to, { html: '<svg viewBox="-10 -8 20 16" style="width:100%;overflow:visible">' + loot(HALL, what, 1) + '</svg>', size: 21, ms: 620, high: 14, then: home }); }); });
          }
        };
      }
    });
  });
})();
