/* Sidekick game shell: piecourt. Pie Court: a tiny court for tiny crimes (grades 6 to 8). Every sentence is y = mx + b custard pies. It sits on core.js, look.js, pieces.js.
   One idea in two machines: b comes once, before anything is counted. m comes again for every one that is counted.
     kind: 'wheel'   a story is told, the child makes the rule. Rub pies straight onto the accused (they come once) or onto the rim of a crank wheel (it turns once for every x).
                     A sponge on the rim wipes one pie off every turn. The rule y = mx + b writes itself from where the pies are. Then the wheel turns three times.
                     The slip, made by the shell: the pies that come once are on the wheel too, so he gets b + m every turn and vanishes.
     kind: 'replay'  the rule is given, the child shows what its numbers mean. Four glass tubes hang over x = 0, 1, 2, 3. Fill each one, then the accused rolls by under them.
                     The slip, made by the shell: the tube over 0 stays empty and the b waits at x = 1. He rolls past the start clean and smug, and the rule says b already.
   Round keys: kind, b (1 to 12, replay 1 to 10), m (-6 to 6, not 0), who (gary dana moe bea lou ida), x: ['friend', 'friends'], ask;
               pic (replay: an emoji for one x), start and each (replay: words for the winning line, like 'before he told anyone' and 'for each friend'),
               thing: 'coin' (dollars and a magnet in place of pies and a sponge), rule (replay: how it is written, like 'y = 5 + 3x'); teach, why, win, say, hint or hints, tag.
               by: 5     every pie or coin stands for 5, so b: 4, m: 3 is y = 15x + 20. All words and rules use the real amounts (up to 10 for each one)
               table: true  (replay) no rule is given, only a table for x = 1, 2, 3: the child goes back one step to find what was there at 0.
                         The slip: what is there after the first one is put at the start. Tell the story in `ask`, b + m at most 10
   Limits: b + m from 1 to 12, and b + 3m from 0 to 33, counted in pies (times `by` for the real amounts). Whole numbers only.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), toppings (six emoji: what lies on every pie), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound;
  var GOLD = '#ffc857', PINK = '#ff8fa3', DEEP = '#0c2f33', CREAM = '#fff4dc';
  K.look('piecourt', { sound: 'wood|-3', fx: 'thud', sleek: { bg: ['#0f3d42', '#17565a'], acc: GOLD, acc2: PINK, pattern: 'none', crew: { style: 'curls', gear: 'glasses', skin: '#c68a5e', hair: '#2a1b16', top: '#0c2f33' } }, art: function (p) {
    var t = p.top, H = p.T, i, wall = P.grad(['#14494e', '#1b6165', '#165156']), oak = P.grad(['#8a5230', '#6b3c22']), pil = P.grad(['#c9b48a', '#f3e4bf', '#d6c196', '#a98f62'], 'flat'), s = wall.def + oak.def + pil.def;
    s += D.rect(0, 0, 100, H, wall.url); for (i = 0; i < 26; i++) s += D.path('M' + (i % 2 ? 4 : 11.5) + ' 0', 'none') + D.circ(2 + (i * 7.9) % 98, t + 3 + (i * 13.7) % 66, 0.7, '#ffffff', 'opacity=".05"');
    // a high window on each side of the room, with the evening in it
    [30, 70].forEach(function (x) { s += D.path('M' + (x - 9) + ' ' + (t + 72) + 'V' + (t + 40) + 'q9 -11 18 0V' + (t + 72) + 'z', '#246e70', 'opacity=".55"') + D.path('M' + x + ' ' + (t + 35) + 'V' + (t + 72) + 'M' + (x - 9) + ' ' + (t + 54) + 'h18', 'none', 'stroke="#14494e" stroke-width=".9"'); });
    // oak panels and the floor
    s += D.rect(0, t + 76, 100, 24, oak.url) + D.rect(0, t + 75, 100, 1.6, '#b87a4b'); for (i = 0; i < 8; i++) s += D.rect(1.5 + i * 12.6, t + 79, 9.4, 17, 'none', 0.8, 'stroke="#4f2a16" stroke-width=".6" opacity=".7"');
    [0.6, 99.4].forEach(function (x) { s += D.rect(x - 3, t + 24, 6, 76, pil.url) + D.rect(x - 4, t + 22, 8, 3, '#e6d3a5', 0.6); });
    s += D.rect(0, t + 99, 100, H, '#0a272b') + D.rect(0, t + 98.6, 100, 1.1, '#d8a657'); return s;
  } });

  /* ---- numbers and words */
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, num = function (v) { return String(v).replace('-', '−'); };
  var THING = { pie: { one: 'pie', many: 'pies', add: '🥧 Pies', off: '🧽 Sponges', put: 'pies' }, coin: { one: 'dollar', many: 'dollars', add: '🪙 Coins', off: '🧲 Magnets', put: 'coins' } };
  var some = function (r, n) { n *= r.by; return n + ' ' + (n === 1 ? r.t.one : r.t.many); }, xs = function (r, n) { return n + ' ' + r.x[n === 1 ? 0 : 1]; };
  var sum = function (a) { return a.reduce(function (p, q) { return p + q; }, 0); }, times = function (m) { return m === 1 ? 'x' : m === -1 ? '−x' : num(m) + 'x'; };
  var rule = function (m, b) { return m === 0 && b === 0 ? 'y = ?' : 'y = ' + (m ? times(m) : '') + (b ? (m ? ' + ' : '') + b : ''); };
  var paintRule = function (t) { return t.replace(/[−-]?\d*x/, function (q) { return '<tspan fill="#b35c00">' + q + '</tspan>'; }).replace(/(= |[+] )(\d+)(?!\d*x)/, function (q, a, n) { return a + '<tspan fill="#c22e55">' + n + '</tspan>'; }); };
  var tween = function (X, ms, fn, then) { var t0 = 0, dead = false; if (fx.calm || !window.requestAnimationFrame) { fn(1); if (then) then(); return function () {}; } var go = function (t) { if (dead || !X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(go); else if (then) then(); }; window.requestAnimationFrame(go); return function () { dead = true; }; };

  /* ---- pies, sponges, coins, magnets: seen from the front (r) or lying in a tube (w) */
  var pie = function (x, y, r, top) { return D.circ(x, y + r * 0.14, r, '#8f5520') + D.circ(x, y, r, '#e0a04a') + D.circ(x, y, r * 0.8, '#fff8ea') + D.path('M' + (x - r * 0.5) + ' ' + (y + r * 0.1) + 'q' + r * 0.2 + ' ' + (-r * 0.6) + ' ' + r * 0.5 + ' ' + (-r * 0.5), 'none', 'stroke="#ecd9b4" stroke-width="' + r * 0.13 + '"') + (top ? D.pic(top, x + r * 0.05, y + r * 0.05, r * 0.95) : ''); };
  var sponge = function (x, y, r) { return D.rect(x - r, y - r * 0.72, r * 2, r * 1.5, '#3f9b63', r * 0.3) + D.rect(x - r, y - r * 0.72, r * 2, r * 1.05, '#ffdc4a', r * 0.3) + D.circ(x - r * 0.5, y - r * 0.35, r * 0.15, '#d9ae1c') + D.circ(x + r * 0.2, y - r * 0.1, r * 0.18, '#d9ae1c') + D.circ(x + r * 0.55, y - r * 0.42, r * 0.12, '#d9ae1c'); };
  var one = function (r, sign, x, y, R, top) { return r.thing === 'coin' ? (sign > 0 ? P.coin(x, y, R * 0.95, r.by > 1 ? String(r.by) : '$') : D.pic('🧲', x, y, R * 2.1)) : (sign > 0 ? pie(x, y, R, r.by > 1 ? '' : top) : sponge(x, y, R)) + (r.by > 1 ? K.txt(x, y + R * 0.38, r.by, R * 1.05, '#5a2f12') : ''); };
  var flat = function (r, sign, x, y, w, top) { if (r.thing === 'coin') return sign > 0 ? D.rect(x - w / 2, y - 2.3, w, 2.4, '#c98a12', 1.1) + D.rect(x - w / 2, y - 2.6, w, 2, '#ffd257', 1) : D.rect(x - w / 2, y - 2.6, w, 2.5, '#e4443c', 0.8) + D.rect(x - w / 2, y - 2.6, 2.4, 2.5, '#dfe6ee', 0.5) + D.rect(x + w / 2 - 2.4, y - 2.6, 2.4, 2.5, '#dfe6ee', 0.5);
    return sign > 0 ? D.poly([[x - w / 2, y - 1.5], [x + w / 2, y - 1.5], [x + w * 0.36, y], [x - w * 0.36, y]], '#d9963f') + D.oval(x, y - 1.7, w * 0.45, 1.05, '#fff8ea') + D.circ(x, y - 2.3, 0.6, '#e4274f') : D.rect(x - w / 2, y - 2.6, w, 2.5, '#3f9b63', 0.6) + D.rect(x - w / 2, y - 2.6, w, 1.7, '#ffdc4a', 0.6) + D.circ(x - 2, y - 1.8, 0.35, '#d9ae1c') + D.circ(x + 1.6, y - 1.7, 0.4, '#d9ae1c'); };

  /* ---- the people. 0, 0 is between the shoes, the face is at -35, 48 tall */
  var WHO = {
    gary: { skin: '#f0c3a0', hair: '#7a3f1d', top: '#e4572e', legs: '#2f4a78', cut: 'quiff' }, dana: { skin: '#8d5a3b', hair: '#1d1a22', top: '#7b5cd6', legs: '#2b2440', cut: 'bun', specs: true },
    moe: { skin: '#e2ab82', hair: '#5a3a22', top: '#3f93d2', legs: '#3a3f55', cut: 'bald', tie: true, tash: true }, bea: { skin: '#5e3a26', hair: '#26202e', top: '#f2b632', legs: '#a33a5c', cut: 'curls', phones: true },
    lou: { skin: '#c68a5e', hair: '#2a2430', top: '#d8455a', legs: '#2f6db3', cut: 'cap', tash: true, bib: true }, ida: { skin: '#f3cfb4', hair: '#c9ced8', top: '#3aa17e', legs: '#5a4636', cut: 'bob', specs: true }
  };
  var person = function (id, mood) {
    var w = WHO[id], s = '', hy = -35, sk = w.skin, dark = '#17090f';
    if (w.cut === 'bun') s += D.circ(0, hy - 7.6, 3.2, w.hair); if (w.cut === 'curls') s += [[-5, -3], [5, -3], [-5.4, 1.4], [5.4, 1.4], [0, -5.4], [-3, -5], [3, -5]].map(function (q) { return D.circ(q[0], hy + q[1], 3, w.hair); }).join(''); if (w.cut === 'bob') s += D.path('M-6.800 -31q-1 -11 6.800 -11.200t6.800 11.200z', w.hair);
    s += D.oval(-3.6, -0.6, 3, 1.3, '#141a22') + D.oval(3.6, -0.6, 3, 1.3, '#141a22') + D.path('M-5 -15h10l-.7 13.600h-3.200L0 -10l-1.100 8.600h-3.200z', w.legs);
    s += D.path('M-5 -26.500Q-9 -26 -11.500 -23.400M5 -26.500Q9 -26 11.500 -23.400', 'none', 'stroke="' + w.top + '" stroke-width="3.200"') + D.circ(-12, -23.2, 1.6, sk) + D.circ(12, -23.2, 1.6, sk);
    s += D.path('M-6 -27q6 -3 12 0l-.7 13h-10.600z', w.top) + (w.bib ? D.path('M-3.500 -23h7v9h-7zM-3.300 -23l-1.200 -4.600M3.300 -23l1.200 -4.600', w.legs, 'stroke="' + w.legs + '" stroke-width="1.100"') : '') + (w.tie ? D.path('M0 -28l1.300 1.500 -.6 7 -.7 1.300 -.7 -1.300 -.6 -7z', '#ffd257') : '') + D.rect(-1.6, -30.4, 3.2, 3.2, sk);
    s += D.circ(-5.9, hy + 0.3, 1.2, sk) + D.circ(5.9, hy + 0.3, 1.2, sk) + D.oval(0, hy, 5.8, 6.3, sk);
    if (w.cut === 'quiff') s += D.path('M-6 -36.500q-1 -6 5 -6.600q8 -1.800 7.200 5.600q-3 -2.600 -6 -2.200t-6.200 3.200z', w.hair); if (w.cut === 'bun' || w.cut === 'curls') s += D.path('M-5.800 -36q.2 -6 5.800 -6t5.800 6q-3 -3 -5.800 -3t-5.800 3z', w.hair); if (w.cut === 'bob') s += D.path('M-5.900 -34.500q-.6 -7.200 5.900 -7.200t5.900 7.200q-1 -3 -5.900 -3.400t-5.900 3.400z', w.hair);
    if (w.cut === 'bald') s += D.path('M-6 -35q-.8 -2.600 .6 -3.600M6 -35q.8 -2.600 -.6 -3.600', 'none', 'stroke="' + w.hair + '" stroke-width="1.300"') + D.oval(-1.8, hy - 4.2, 1.3, 0.6, '#ffffff', 'opacity=".5" transform="rotate(-20 -1.8 -39)"'); if (w.cut === 'cap') s += D.path('M-6 -37.500q0 -5.600 6 -5.600t6 5.600z', '#2f6db3') + D.rect(-6.6, -38.2, 15, 1.5, '#245690', 0.7);
    if (w.phones) s += D.path('M-6 -35Q-6.500 -42.600 0 -42.600T6 -35', 'none', 'stroke="#e6edf2" stroke-width="1"') + D.rect(-7.2, -37, 2.2, 4, '#e4572e', 1) + D.rect(5, -37, 2.2, 4, '#e4572e', 1);
    s += [-1, 1].map(function (q) { var x = q * 2.2; return (mood === 'yum' ? D.path('M' + (x - 1) + ' -35.400q1 -1.200 2 0', 'none', 'stroke="' + dark + '" stroke-width=".55"') : mood === 'smug' ? D.oval(x, -35.6, 1.1, 0.9, '#ffffff') + D.rect(x - 1.2, -36.8, 2.4, 1.1, sk) + D.circ(x + 0.4, -35.3, 0.5, dark) : D.oval(x, -35.8, mood === 'wow' ? 1.5 : 1.1, mood === 'wow' ? 1.8 : 1.3, '#ffffff') + D.circ(x, -35.7, 0.6, dark)) + D.path('M' + (x - 1.1) + ' ' + (mood === 'wow' ? -39 : -38) + 'q1.100 -.8 2.200 0', 'none', 'stroke="' + dark + '" stroke-width=".5"'); }).join('');
    if (w.specs) s += D.circ(-2.3, -35.6, 1.9, 'none', 'stroke="#20262e" stroke-width=".45"') + D.circ(2.3, -35.6, 1.9, 'none', 'stroke="#20262e" stroke-width=".45"') + D.line(-0.4, -35.7, 0.4, -35.7, '#20262e', 0.45);
    if (w.tash) s += D.path('M0 -33.200q-1.600 -1 -3.200 .7q1.600 .8 3.200 -.1q1.600 .9 3.200 .1q-1.600 -1.700 -3.200 -.7z', w.hair === '#2a2430' ? w.hair : '#5a3a22');
    s += mood === 'wow' ? D.oval(0, -31.4, 1, 1.2, '#7a1230') : mood === 'smug' ? D.path('M-1.300 -31.300q1.800 .8 3 -.7', 'none', 'stroke="#7a2f2a" stroke-width=".5"') : mood === 'yum' ? D.path('M-1.800 -32q1.800 2.600 3.600 0z', '#7a1230') + D.oval(1.2, -30.7, 0.9, 0.6, '#ff7f8f') : D.path('M-1.300 -31.300q1.300 -.7 2.600 0', 'none', 'stroke="#7a2f2a" stroke-width=".5"'); return s;
  };
  // where the pies stick: twelve places on him, and then the mountain around him
  var SPOT = [[-3.9, -25.5], [3.9, -25.5], [0, -17.5], [-7.8, -17.5], [7.8, -17.5], [-12.2, -25.5], [12.2, -25.5], [-4.2, -9.2], [4.2, -9.2], [0, -44], [-9, -34.5], [9, -34.5]], HILL = [];
  [[5, 0], [4, 1], [3, 2], [2, 3], [1, 4], [4, 0.4], [3, 1.4], [2, 2.4], [1, 3.4]].forEach(function (q) { for (var i = 0; i < q[0]; i++) HILL.push([(i - (q[0] - 1) / 2) * 8.2, -4.4 - q[1] * 7.6]); });
  var covered = function (r, places, n, top, mood) { var s = person(r.who, mood), i, q; places.forEach(function (p) { s += one(r, 1, p[0], p[1], 3.8, top); }); for (i = 0; i < Math.min(HILL.length, n - places.length); i++) { q = HILL[i]; s += one(r, 1, q[0], q[1], 5.3, top); } if (n - places.length > 13) s += D.oval(-2.3, -37.5, 1.7, 2, '#ffffff') + D.oval(2.3, -37.5, 1.7, 2, '#ffffff') + D.circ(-2, -37.6, 0.75, '#17090f') + D.circ(2.6, -37.6, 0.75, '#17090f'); return s; };
  var pile = function (r, n, top, mood) { return covered(r, SPOT.slice(0, Math.min(12, n)), n, top, mood); };
  // somebody who has had their pies and now watches the next case. 0, 0 is the bottom of the chest
  var fan = function (id, top) { return '<g>' + P.at(0, 25, 1, D.path('M-6 -27q6 -3 12 0l.6 5h-13.200z', WHO[id].top)) + '<svg x="-14" y="-24" width="28" height="22" viewBox="-14 -49 28 22">' + person(id, 'yum') + '</svg>' + D.path('M-4 -7.200q1.500 -1.600 3 -.3q2.600 -1.500 4.600 .6q-1 2.400 -3.800 1.700q-2.800 1 -3.800 -2z', '#fff8ea') + (top ? D.pic(top, 3.4, -16.6, 4.4) : '') + '</g>'; };
  // Judge Souffle. Her hat stands up as long as the court is happy: down is 0 to 1. 0, 0 is the middle of the bench top
  var judge = function (down, mood) {
    var g = P.grad(['#ffffff', '#e8dcc4']), h = 12 * (1 - 0.62 * down), y = -9.500, s = g.def + D.path('M-6.500 0q0 -7 6.500 -7t6.500 7z', '#1b1420') + D.path('M-1.600 -6.800l1.600 3.600 1.600 -3.600z', '#ffffff') + D.oval(0, -9, 3.1, 3.4, '#a86d4a');
    s += '<g ' + (down > 0.5 ? 'transform="rotate(-9 0 -11)"' : '') + '>' + [[-3.4, 0.62], [3.4, 0.62], [0, 0.8]].map(function (q) { return D.oval(q[0], y - h * q[1], 3.300, Math.max(2, h * 0.3), g.url, 'stroke="#d3c4a4" stroke-width=".25"'); }).join('') + D.path('M-3.300 ' + (y - 1) + 'V' + (y - h * 0.62) + 'h6.600V' + (y - 1) + 'z', g.url) + D.rect(-3.6, y - 2.6 + down * 1.4, 7.2, 2.3, '#fffaf0', 0.6, 'stroke="#d3c4a4" stroke-width=".25"') + '</g>';
    s += [-1, 1].map(function (q) { return down > 0.5 ? D.path('M' + (q * 1.3 - 0.6) + ' -8.900h1.200', 'none', 'stroke="#17090f" stroke-width=".45"') : D.circ(q * 1.3, -9, 0.45, '#17090f'); }).join('') + D.circ(1.3, -9, 1.1, 'none', 'stroke="' + GOLD + '" stroke-width=".35"') + (mood === 'yay' ? D.path('M-1.200 -7.400q1.200 1.600 2.400 0z', '#7a1230') : D.path('M-1 -7q1 ' + (down > 0.5 ? '-.8' : '.4') + ' 2 0', 'none', 'stroke="#5a1f1a" stroke-width=".4"'));
    // a whisk is her gavel
    return s + D.line(6, -1.4, 7.6, -5, '#a4632f', 1) + D.path('M7.600 -5q-1.500 -3.600 1.300 -5.600q3 2 .3 5.900zM8 -5.200l.9 -5.200', 'none', 'stroke="#dfe6ee" stroke-width=".45"') + D.circ(5.900, -1.600, 1, '#a86d4a');
  };
  var bench = function (x, y, w) { return D.rect(x - w / 2, y, w, 2, '#c98a55', 0.6) + D.rect(x - w / 2 + 1, y + 2, w - 2, 5, '#7a4527') + D.rect(x - w / 2 + 2.4, y + 2.900, w - 4.800, 3, 'none', 0.4, 'stroke="#4f2a16" stroke-width=".4"'); };
  var paper = function (x, y, w, h) { return D.rect(x, y + 0.7, w, h, '#082226', 1.6) + D.rect(x, y, w, h, CREAM, 1.6, 'stroke="#d8a657" stroke-width=".7"'); };
  var throwAll = function (X, x, y) { var i; for (i = 0; i < 7; i++) (function (i) { X.sk.after(200 + i * 110, function () { fx.fly(X.stage, X.pick(), [6 + i * 15, 122], [x + (i * 37 % 34) - 17, y + i % 3 * 3], { size: 7.5, high: 30, ms: 620, spin: 300 }); }); })(i); };
  var bar = function (X, r, d, xsAt, y, after) {   // the two baskets. The one in hand is lit. A basket never says which one a story needs
    var keys = {}, face = function () { ['add', 'off'].forEach(function (k) { if (keys[k]) keys[k].set({ html: K.tile(r.t[k], d.tool === k, 4.4), w: 34, h: 12 }); }); };
    ['add', 'off'].forEach(function (k, i) { keys[k] = X.key(k, r.t[k], xsAt[i], 34, false, 'Take ' + r.t[k].replace(/^\S+ /, '').toLowerCase(), function () { d.tool = k; sound('pop'); after(); }, 4.4, y); }); return face;
  };

  /* ================================================================ a story becomes a rule: on him, or on the wheel */
  var CX = 27, CY = 74.500, RR = 16.800, MX = 73, MY = 98, ang = function (i) { return (i * 30 - 90) * Math.PI / 180; };
  var WHEEL = {
    height: 122, action: 'Splat!',
    data: function () { return { rim: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], on: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], tool: 'add' }; },
    say: function (r) { return 'Rub ' + r.t.put + ' on ' + r.name + ', on the wheel, or both. The wheel turns once for every ' + r.x[0] + '.'; },
    ask: function (r) { return 'Make the rule for this story.'; },
    win: function (r) { return rule(r.M, r.B) + '. The ' + r.B + ' came once. The ' + r.A + (r.m < 0 ? ' went away' : ' came') + ' again for every ' + r.x[0] + '.'; },
    why: function (r) { return 'The ' + some(r, r.b) + (r.b === 1 ? ' comes' : ' come') + ' only once. On the wheel they come again for every ' + r.x[0] + '.'; },
    tell: function (r, d) {
      if (WHEEL.trap(r, d)) return null; var m = sum(d.rim), b = sum(d.on);
      if (b === r.b && m === -r.m) return 'The start fits. But does one ' + r.x[0] + ' put ' + r.t.put + ' on ' + r.him + ', or take them off?';
      if (b === Math.abs(r.m) && m === r.b) return 'You made ' + b * r.by + ' come once and ' + m * r.by + ' come for every ' + r.x[0] + '. The story has it the other way.';
      if (b === r.b) return 'The start fits: ' + some(r, r.b) + ' at 0 ' + r.x[1] + '. Now look at what just one ' + r.x[0] + ' changes.';
      if (m === r.m) return 'The wheel fits. But look at 0 ' + r.x[1] + ': ' + r.he + ' should have ' + r.B + ' already, and ' + r.he + ' has ' + b * r.by + '.';
      return 'At 0 ' + r.x[1] + ' ' + r.he + ' should have ' + r.B + '. After that, look at what just one ' + r.x[0] + ' changes.';
    },
    how: function (r) { return ['Rub ' + r.t.put + ' on ' + r.name + ' for what comes once.', { at: r.b, say: 'Now fill the wheel for one ' + r.x[0] + '. It turns once for each.' }]; },
    lesson: function (r) { return ['The ' + some(r, r.b) + (r.b === 1 ? ' comes' : ' come') + ' once, with 0 ' + r.x[1] + '. So they go on ' + r.name + '.', { at: r.b, say: 'Every ' + r.x[0] + (r.m < 0 ? ' takes ' + r.A + ' off' : ' adds ' + r.M) + '. That repeats, so it goes on the wheel: ' + times(r.M) + '.' }, { at: r.b + Math.abs(r.m) - 1, say: 'Together: ' + rule(r.M, r.B) + '.' }]; },
    steps: function (r, slip) { if (slip) return [{ tap: 'rim', times: r.b + r.m }]; var out = [{ tap: 'guy', times: r.b }]; if (r.m < 0) out.push({ tap: 'off' }); out.push({ tap: 'rim', times: Math.abs(r.m) }); return out; },
    check: function (r, d) { return sum(d.rim) === r.m && sum(d.on) === r.b; },
    trap: function (r, d) { return sum(d.on) === 0 && sum(d.rim) === r.b + r.m; },
    ready: function (r, d) { return d.rim.concat(d.on).some(function (v) { return v; }); },
    scene: function (X) {
      var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 85, 3), show = null, stop = null, hist = [], idle = 0, face, top = function () { return X.pick(); };
      var seat = function (i) { return [CX + Math.cos(ang(i)) * RR, CY + Math.sin(ang(i)) * RR]; }, spot = function (i) { return [MX + SPOT[i][0], MY + SPOT[i][1]]; };
      var paint = function () {
        var s = '', i, m = sum(d.rim), b = sum(d.on), turn = show ? show.turn : idle, k = show ? show.k : 0, got = show ? show.got : b, x = show ? show.x : 0, help = X.help && !X.won() && !show, off = show && show.off;
        s += judge(show ? show.down : 0, X.won() ? 'yay' : '').replace(/^/, '<g transform="translate(11.500 45)">') + '</g>' + bench(11.5, 45, 20);
        // the court record
        s += paper(24, 25, 73.500, 21.500); if (!show) s += K.txt(60.7, 39, paintRule(rule(m * r.by, b * r.by)), 9, '#1d2b2e'); else {
          s += K.txt(60.7, 31.200, paintRule(rule(m * r.by, b * r.by)), 5.6, '#1d2b2e') + D.line(27, 33, 94.500, 33, '#d8c49a', 0.4); [[r.x[1], 36.800], ['should have', 40.900], ['has', 45]].forEach(function (q) { s += K.txt(27, q[1], q[0], 3.5, '#5d6a62', 'start'); });
          for (i = 0; i <= 3; i++) { var cx = 56 + i * 11.500; s += K.txt(cx, 36.800, i, 3.8, '#1d2b2e'); if (show.log[i] != null) { var ok = show.log[i] === r.b + r.m * i; s += K.txt(cx, 40.900, (r.b + r.m * i) * r.by, 3.9, '#1d2b2e') + (ok ? '' : D.rect(cx - 4, 41.500, 8, 4.300, '#ffc9b3', 1)) + K.txt(cx, 45, show.log[i] * r.by, 3.9, ok ? '#0b7a4b' : '#b3261e'); } }
        }
        // the wheel on its stand
        s += D.path('M' + (CX - 13) + ' ' + MY + 'L' + CX + ' ' + CY + 'L' + (CX + 13) + ' ' + MY, 'none', 'stroke="#4f2a16" stroke-width="3"') + D.path('M' + (CX - 13) + ' ' + MY + 'L' + CX + ' ' + CY + 'L' + (CX + 13) + ' ' + MY, 'none', 'stroke="#a4632f" stroke-width="1.800"') + D.rect(CX - 17, MY - 1.200, 34, 1.800, '#4f2a16', 0.6);
        s += D.circ(CX, CY + 0.8, 21.600, '#082226', 'opacity=".45"') + '<g transform="rotate(' + (turn * 360).toFixed(1) + ' ' + CX + ' ' + CY + ')">' + D.circ(CX, CY, RR, 'none', 'stroke="#7a4527" stroke-width="9"') + D.circ(CX, CY, RR + 4.4, 'none', 'stroke="' + GOLD + '" stroke-width=".9"') + D.circ(CX, CY, RR - 4.4, 'none', 'stroke="' + GOLD + '" stroke-width=".7"');
        for (i = 0; i < 6; i++) { var a = ang(i * 2) + 0.2618; s += D.line(CX, CY, CX + Math.cos(a) * (RR - 4.5), CY + Math.sin(a) * (RR - 4.5), '#c98a55', 1.7); }
        for (i = 0; i < 12; i++) { var q = seat(i), gone = show && show.gone[i], v = d.rim[i]; s += D.circ(q[0], q[1], 3.5, '#4f2a16', 'stroke="#c98a55" stroke-width=".4" stroke-dasharray="1 .8"'); if (v && !gone) s += '<g transform="rotate(' + (-turn * 360).toFixed(1) + ' ' + q[0].toFixed(2) + ' ' + q[1].toFixed(2) + ')">' + one(r, v, q[0], q[1], 3.9, top()) + '</g>'; }
        s += '</g>' + D.circ(CX, CY, 6.8, '#4f2a16') + D.circ(CX, CY, 6, GOLD) + K.txt(CX, CY + 2.200, (m > 0 ? '+' : '') + num(m * r.by), Math.abs(m * r.by) > 9 ? 4.600 : 6, '#2b1a05');
        s += D.rect(1, 50.500, 17, 6.400, DEEP, 1.600, 'stroke="' + GOLD + '" stroke-width=".4"') + K.txt(9.500, 55.100, 'x = ' + x, 4.200, '#ffe9b8');
        // the accused, on a little box
        var bigMiss = show && show.end && !X.won(), mood = X.won() ? 'yum' : show ? (got > 12 ? 'wow' : got === 0 ? 'smug' : 'wow') : b ? 'calm' : 'calm'; s += D.oval(MX, MY + 0.2, 17, 1.500, '#000000', 'opacity=".3"');
        s += P.at(MX, MY, 1, '<g ' + (off ? 'class="k-shake"' : '') + '>' + (show ? pile(r, got, top(), mood) : covered(r, SPOT.filter(function (p, i) { return d.on[i]; }), b, top(), mood)) + '</g>');
        if (!show && X.started() && !X.won()) SPOT.forEach(function (p, i) { if (!d.on[i]) s += D.circ(MX + p[0], MY + p[1], 1, '#ffffff', 'opacity=".28"'); });
        if (bigMiss && got === 0) s += D.pic('✨', MX + 10, MY - 42, 6);
        s += D.rect(83, 48, 15, 9, DEEP, 1.800, 'stroke="' + PINK + '" stroke-width=".5"') + K.txt(90.500, 53, got * r.by, 5, '#ffd9e0') + K.txt(90.500, 56.100, got * r.by === 1 ? r.t.one : r.t.many, 2.900, '#ffd9e0');
        // what is on its way through the air
        if (show) show.air.forEach(function (f) { var a1 = [CX, CY - RR], z = [MX - 2, MY - 27], e = f.k; s += one(r, f.v, a1[0] + (z[0] - a1[0]) * e, a1[1] + (z[1] - a1[1]) * e - Math.sin(e * 3.14) * 7, 3.9, top()); });
        if (help) s += D.rect(CX - 19, 93.500, 38, 5.600, GOLD, 1.600) + K.txt(CX, 97.600, 'for every ' + r.x[0], 3.700, '#2b1a05') + D.rect(MX - 13, 93.500, 26, 5.600, PINK, 1.600) + K.txt(MX, 97.600, 'only once', 3.700, '#2b0a14');
        (X.memo.row || []).forEach(function (id, i) { s += P.at(9 + i * 9.500, 108.500, 0.4, fan(id, top())); }); V.set(s); if (face) face();
      };
      var home = function () { if (stop) stop(); stop = null; show = null; }, keep = function () { hist.push([d.rim.slice(), d.on.slice()]); if (hist.length > 40) hist.shift(); }, splash = function (x, y, n) { fx.boom(st, 'splash', x, y, { n: n || 7, size: 0.7, colors: r.thing === 'coin' ? [GOLD, '#fff0b8'] : ['#fff8ea', '#ffe3b0', '#ffffff'] }); };
      var put = function (list, i, v, at) { if (list[i] === v) return; list[i] = v; d.moved = true; sound(v ? 'pop' : 'tick'); if (v) splash(at[0], at[1]); };
      face = bar(X, r, d, [21, 57], 115, home);
      X.key('undo', '↩', 87, 20, false, 'Take the last move back', function () { home(); var h = hist.pop(); if (!h) { sound('no'); return; } d.rim = h[0]; d.on = h[1]; sound('tick'); }, 5, 115);
      K.hot(X, 'rim', CX, CY, 20, 20, 'The wheel', function () { home(); var i = d.rim.indexOf(0); if (i < 0) { sound('no'); return; } keep(); put(d.rim, i, d.tool === 'add' ? 1 : -1, seat(i)); }, 9);
      K.hot(X, 'guy', MX, MY - 24, 24, 40, r.name, function () { home(); var i = d.tool === 'add' ? d.on.indexOf(0) : d.on.lastIndexOf(1); if (i < 0) { sound('no'); if (d.tool === 'off') X.say(r.name + ' giggles. That tickles.'); return; } keep(); put(d.on, i, d.tool === 'add' ? 1 : 0, spot(i)); }, 9);
      var grab = null, brush = 0, last = -1;
      K.touch(st, { x: 1, y: 49, w: 98, h: 51, z: 11, on: function () { return X.started() && !X.won(); },
        start: function (p) {
          home(); X.wave += 1; last = -1; var a = Math.hypot(p[0] - CX, p[1] - CY); grab = Math.abs(a - RR) < 7 ? 'rim' : p[0] > MX - 19 && p[0] < MX + 19 ? 'guy' : null;
          var sign = d.tool === 'add' ? 1 : -1, v = null, was = 0; if (!grab && a < 10) { grab = 'rim'; v = 100; was = sign; sound('chop'); } if (!grab) { K.nope(st, p[0], p[1]); return; }
          if (v == null) { v = aim(p); if (v == null) { K.nope(st, p[0], p[1]); grab = null; X.draw(); return; } was = grab === 'rim' ? d.rim[v - 100] : d.on[v - 200]; } X.say(X.askFor()); keep();
          if (grab === 'guy' && sign < 0) { brush = 0; if (!sum(d.on)) { X.say(r.name + ' giggles. That tickles.'); sound('toot'); } return; }
          // an empty place takes what is in the hand. The other thing is wiped off first. A full place sends one more to the nearest free place
          brush = was === -sign ? 0 : sign; if (was !== sign) return; var list = grab === 'rim' ? d.rim : d.on, best = -1, e = 1e9; list.forEach(function (q, i) { var c = grab === 'rim' ? seat(i) : spot(i), h = a < 10 && grab === 'rim' ? i : Math.hypot(c[0] - p[0], c[1] - p[1]); if (!q && h < e) { e = h; best = i; } });
          last = v; if (best < 0) sound('no'); else put(list, best, sign, grab === 'rim' ? seat(best) : spot(best)); if (a < 10 && grab === 'rim') grab = null; X.draw(); st.changed();
        },
        value: function () { return last; }, want: function (x, y) { return grab ? aim([x, y]) : null; },
        set: function (v) { last = v; var list = v >= 200 ? d.on : d.rim, i = v % 100; if (brush ? !list[i] : list[i] && (v >= 200 || list[i] === (d.tool === 'add' ? -1 : 1))) put(list, i, brush, v >= 200 ? spot(i) : seat(i)); X.draw(); st.changed(); } });
      function aim(p) { var best = null, e = 6, i, q, h; for (i = 0; i < 12; i++) { q = grab === 'rim' ? seat(i) : spot(i); h = Math.hypot(q[0] - p[0], q[1] - p[1]); if (h < e) { e = h; best = (grab === 'rim' ? 100 : 200) + i; } } return best; }
      warm(X, r);
      // first 0, then one full turn for every x. Each thing on the rim lets go at the top
      var run = function (good) {
        home(); var m = sum(d.rim), b = sum(d.on); show = { turn: 0, k: 0, x: 0, got: b, gone: [], air: [], log: [b], down: 0, end: false, off: b !== r.b };
        var bad = function () { return show.log.some(function (v, i) { return v !== r.b + r.m * i; }); }, sag = function () { if (bad() && !show.down) { show.down = 1; sound('toot'); } }; sag(); paint(); sound('ding');
        var turn = function (n) {
          if (n > 3) { show.end = true; paint(); if (!good) { if (show.got > 20) { fx.shake(st, 1); X.say('Is ' + r.name + ' still in there?'); } else if (show.got === 0) X.say(r.name + ' is squeaky clean.'); sound('no'); } else if (then) then(); return; }
          var base = show.got, landed = []; show.x = n; stop = tween(X, 1150, function (k) {
            show.turn = Math.min(1, k / 0.78); show.air = []; show.gone = []; show.off = false; var up = 0, i; for (i = 0; i < 12; i++) if (d.rim[i]) { var f = ((12 - i) % 12) / 12 * 0.78, e = (k - f) / 0.2; if (e < 0) continue; show.gone[i] = e < 1 || k < 1; if (e < 1) show.air.push({ v: d.rim[i], k: e }); else { up += d.rim[i]; if (!landed[i]) { landed[i] = 1; if (landed.filter(Boolean).length % 2) sound('chop'); splash(MX, MY - 27, 6); } } }
            show.got = Math.max(0, base + up); if (k >= 1) { show.got = Math.max(0, base + m); show.gone = []; show.air = []; show.log[n] = show.got; show.turn = 0; } paint();
          }, function () { sag(); paint(); stop = tween(X, 260, function () {}, function () { turn(n + 1); }); });
        }, then = null; stop = tween(X, 800, function () {}, function () { turn(1); }); return function (fn) { then = fn; };
      };
      return {
        draw: function () { paint(); },
        // before a first miss the hand only shows where things can go, never how many
        point: function () { var m = sum(d.rim), b = sum(d.on); if (!X.help) return X.teach && !d.moved ? [CX + 4, CY - RR + 6] : null; if (b !== r.b) return [MX + 2, MY - 12]; if (r.m < 0 && d.tool === 'add' && m > r.m) return [61, 121]; return m !== r.m ? [CX + 4, CY - RR + 6] : null; },
        miss: function () { run(false); X.later(9000, function () { home(); }); },
        win: function () {
          X.memo.row = (X.memo.row || []).concat([r.who]).slice(-5); X.say('Every count fits. Case closed!'); run(true)(function () { fx.flash(st, 'rgba(255,255,255,.4)'); splash(MX, MY - 30, 26); throwAll(X, MX, MY - 8); X.say(r.end || 'Guilty, and delicious.'); });
          X.sk.after(3200, function () { if (X.solo) fx.finale(X, [GOLD, PINK, '#fff8ea', '#7de0c4']); });
        },
        begin: function () { X.draw(); }
      };
    }
  };
  // the warm-up: three pies for the first customer
  function warm(X, r) {
    var toy = function (n) { return '<svg viewBox="-20 -50 40 52" style="pointer-events:none;width:100%;height:100%;overflow:visible">' + person(r.who, n > 2 ? 'yum' : n ? 'wow' : 'smug') + SPOT.slice(9, 9 + n).map(function (p) { return one(r, 1, p[0], p[1], 4.6, X.pick()); }).join('') + '</svg>'; };
    X.play({ html: toy(0), w: 56, h: 73, x: 50, y: 66, label: r.name, hand: [58, 62], onTap: function (n, sp) { sp.set({ html: toy(n), w: 56, h: 73 }); fx.boom(X.stage, 'splash', 50, 48, { n: 18, colors: ['#fff8ea', '#ffe3b0'] }); if (n > 2) sound('toot'); } });
  }

  /* ================================================================ a rule becomes a story: the replay */
  var TX = [13, 37.5, 62, 86.5], BOT = 71, SL = 2.9, TOP = 10, FL = 98.5;
  var REPLAY = {
    height: 128, action: 'Replay!',
    data: function () { return { t: [0, 0, 0, 0], tool: 'add' }; },
    say: function (r) { return 'Pull ' + r.t.put + ' up in the tubes, so that ' + r.name + ' always has what the ' + (r.table ? 'table' : 'rule') + ' says.'; },
    ask: function (r) { return r.table ? 'The table starts at 1. What was there before the first ' + r.x[0] + '?' : 'What do the numbers in the rule mean? Show it.'; },
    win: function (r) { return 'The ' + r.B + ' means ' + some(r, r.b) + ' ' + r.start + '. The ' + num(r.M) + ' means ' + r.A + (r.m < 0 ? ' fewer ' : ' more ') + r.each + '.'; },
    why: function (r) { if (r.table) return (r.B + r.M) + ' is there after 1 ' + r.x[0] + '. What the first ' + r.x[0] + ' did is in it already.'; return 'At 0 ' + r.x[1] + ' the rule already says ' + r.B + '. The ' + r.B + ' comes before the first ' + r.x[0] + ', not with it.'; },
    tell: function (r, d) {
      if (REPLAY.trap(r, d)) return null; var t = d.t, rest = t.slice(1), i;
      if (r.table && t[0] !== r.b) return 'After 1 ' + r.x[0] + ' it is ' + (r.B + r.M) + '. Go back one ' + r.x[0] + '. What was there before?';
      if (t[0] === Math.abs(r.m) && t[0] !== r.b) return 'Put 0 in for x. ' + rule(r.M, r.B).replace('y = ', '').replace(/(\d*)x/, function (q, n) { return (n ? n + ' · ' : '') + '0'; }) + ' is ' + r.B + ', and ' + r.he + ' has ' + t[0] * r.by + '.';
      if (t[0] !== r.b) return 'At 0 ' + r.x[1] + ' the rule says ' + r.B + '. The first tube has ' + num(t[0] * r.by) + '.';
      if (rest[0] === -r.m) return 'Look at the sign in the rule. Does y go up or down when x grows?';
      if (rest[0] === r.b + r.m) return r.name + ' has the ' + r.B + ' already. What does one ' + r.x[0] + ' add to that?'; if (rest[0] === r.m && !rest[1] && !rest[2]) return 'The ' + num(r.M) + ' is there for every ' + r.x[0] + ', not only for the first one.';
      for (i = 1; i < 4; i++) if (t[i] !== r.m) return 'The start fits. Look at the tube for ' + xs(r, i) + '. How much does one more ' + r.x[0] + ' change?'; return null;
    },
    how: function (r) { if (r.table) return ['Look at the table: what does one more ' + r.x[0] + ' change?', { at: r.b, say: 'Fill that in every tube. The tube at 0 is what was there before.' }]; return ['x counts ' + r.x[1] + '. Fill the tube at 0 for what is there before the first one.', { at: r.b, say: 'Then fill what one more ' + r.x[0] + ' does, in every tube.' }]; },
    lesson: function (r) { if (r.table) return ['From 1 to 2 ' + r.x[1] + ' it goes from ' + (r.B + r.M) + ' to ' + (r.B + 2 * r.M) + '. One ' + r.x[0] + (r.m < 0 ? ' takes ' : ' adds ') + r.A + '.', { at: 0, say: 'Go back one ' + r.x[0] + ': ' + (r.B + r.M) + (r.m < 0 ? ' + ' : ' − ') + r.A + ' = ' + r.B + '. That is the start.' }, { at: r.b + 1, say: 'Then ' + r.A + (r.m < 0 ? ' less' : ' more') + ' for every ' + r.x[0] + '.' }]; return ['With 0 ' + r.x[1] + ', y = ' + r.B + '. So ' + some(r, r.b) + ' wait at 0, before the first ' + r.x[0] + '.', { at: r.b + (r.m < 0 ? 1 : 0), say: 'The ' + num(r.M) + ' goes with x. So every single ' + r.x[0] + (r.m < 0 ? ' takes ' : ' brings ') + r.A + '.' }, { at: r.b + 3 * Math.abs(r.m) - 1, say: 'After 3 ' + r.x[1] + ': ' + r.B + (r.m < 0 ? ' − ' : ' + ') + '3 · ' + r.A + ' = ' + (r.b + 3 * r.m) + '.' }]; },
    steps: function (r, slip) { var out = [{ tap: slip && !r.table ? 't1' : 't0', times: slip && r.table ? r.b + r.m : r.b }], i; if (r.m < 0) out.push({ tap: 'off' }); for (i = slip && !r.table ? 2 : 1; i < 4; i++) out.push({ tap: 't' + i, times: Math.abs(r.m) }); return out; },
    check: function (r, d) { return d.t[0] === r.b && d.t.slice(1).every(function (v) { return v === r.m; }); },
    trap: function (r, d) { return r.table ? d.t[0] === r.b + r.m : d.t[0] === 0 && (d.t[1] === r.b || d.t[1] === r.b + r.m); },
    ready: function (r, d) { return d.t.some(function (v) { return v; }); },
    scene: function (X) {
      var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 90, 3), show = null, stop = null, face, top = function () { return X.pick(); };
      var paint = function () {
        var s = '', i, j, x = show ? show.at : TX[0], got = show ? show.got : 0;
        s += '<g transform="translate(10.500 36.500) scale(.72)">' + judge(show ? show.down : 0, X.won() ? 'yay' : '') + '</g>' + D.rect(2, 36.500, 17, 1.600, '#c98a55', 0.5) + paper(21, 25, 48, 11.500) + (r.table ? K.txt(24, 29.700, r.x[1], 3.500, '#5d6a62', 'start') + K.txt(24, 34.900, r.t.many, 3.500, '#5d6a62', 'start') + D.line(23, 31.100, 67, 31.100, '#d8c49a', 0.4) + [1, 2, 3].map(function (n) { return K.txt(35 + n * 9.500, 29.900, n, 4.200, '#b35c00') + K.txt(35 + n * 9.500, 35.100, (r.b + r.m * n) * r.by, 4.200, '#1d2b2e'); }).join('') : K.txt(45, 33, paintRule(r.rule), 7, '#1d2b2e'));
        (X.memo.row || []).slice(-4).forEach(function (id, i) { s += P.at(74.500 + i * 6.700, 36.600, 0.32, fan(id, top())); }); s += D.rect(71, 36.500, 27.500, 1.600, '#c98a55', 0.5);
        // the rail and the things that are counted
        s += D.rect(3, FL, 94, 1.500, '#dfe6ee', 0.7) + D.rect(3, FL + 1.100, 94, 0.7, '#6d7f88', 0.3);
        for (i = 1; i < 4; i++) s += D.pic(r.pic, TX[i] - 12.200, FL - 5.500, 8.500, show && Math.abs(x - TX[i] + 8) < 5 ? 'class="k-shake"' : '');
        for (i = 0; i < 4; i++) {
          var t = d.t[i], n = Math.abs(t), drop = show && show.i === i ? show.drop : show && i < show.i ? 1 : 0, L = TX[i] - 7, h = TOP * SL;
          s += D.rect(L, BOT - h - 1.500, 14, h + 1.500, '#bfe9e6', 1.400, 'opacity=".2"'); for (j = 1; j <= TOP; j++) s += D.line(L + 12, BOT - j * SL, L + 13.600, BOT - j * SL, '#d9f5f1', 0.3, 'opacity=".7"');
          if (drop < 1) for (j = 0; j < n; j++) s += flat(r, t, TX[i], BOT - j * SL + drop * 26 - 0.1, 11, top());
          s += D.rect(L + 1, BOT - h, 1.200, h - 2, '#ffffff', 0.6, 'opacity=".35"') + D.path('M' + L + ' ' + (BOT - h - 1.500) + 'V' + BOT + 'M' + (L + 14) + ' ' + (BOT - h - 1.500) + 'V' + BOT, 'none', 'stroke="#d9f5f1" stroke-width=".7"');
          s += drop > 0 && drop < 1 ? D.line(L, BOT, L + 2, BOT + 5, GOLD, 1.300) + D.line(L + 14, BOT, L + 12, BOT + 5, GOLD, 1.300) : D.rect(L - 0.5, BOT - 0.2, 15, 1.500, GOLD, 0.6);
          s += D.rect(TX[i] - 5, 38.700, 10, 5.600, DEEP, 1.400, 'stroke="' + GOLD + '" stroke-width=".4"') + K.txt(TX[i], 42.900, t < 0 ? num(t * r.by) : t ? '+' + t * r.by : '0', 4, '#ffe9b8');
          s += K.txt(TX[i], 104.300, xs(r, i), 3.700, '#f4f7fb'); if (show && show.log[i] != null) { var want = r.b + r.m * i, ok = show.log[i] === want; s += D.rect(TX[i] - 10, 105.500, 20, 8.200, ok ? '#c9f3dd' : '#ffd2c2', 1.200) + K.txt(TX[i], 108.900, (r.table ? i ? 'table: ' : 'start: ' : 'rule says ') + want * r.by, 3, '#1d2b2e') + K.txt(TX[i], 112.600, r.he + ' has ' + show.log[i] * r.by, 3, ok ? '#0b6b42' : '#a3221a'); }
        }
        // the accused rolls by on a tea trolley
        var mood = X.won() ? 'yum' : !show ? 'calm' : got ? 'wow' : 'smug'; s += D.rect(x - 7.500, FL - 3.200, 15, 1.500, '#a4632f', 0.5) + D.circ(x - 5, FL - 1, 1.150, '#14202a', 'stroke="#dfe6ee" stroke-width=".4"') + D.circ(x + 5, FL - 1, 1.150, '#14202a', 'stroke="#dfe6ee" stroke-width=".4"');
        s += P.at(x, FL - 3, 0.5, pile(r, got, top(), mood)); if (show && !got && show.log.length) s += D.pic('✨', x + 7, FL - 20, 4); V.set(s); if (face) face();
      };
      var home = function () { if (stop) stop(); stop = null; show = null; };
      face = bar(X, r, d, [21, 57], 121, home);
      X.key('undo', '↩', 87, 20, false, 'Empty all the tubes', function () { home(); if (!d.t.some(function (v) { return v; })) { sound('no'); return; } d.t = [0, 0, 0, 0]; sound('tick'); }, 5, 121);
      TX.forEach(function (x, i) { K.hot(X, 't' + i, x, BOT - 15, 14, 29, 'The tube at ' + xs(r, i), function () { home(); var g = d.tool === 'add' ? 1 : -1, n = d.t[i] * g > 0 ? Math.abs(d.t[i]) : 0; if (n >= TOP) { sound('no'); return; } d.t[i] = (n + 1) * g; d.moved = true; sound('pop'); }, 9); });
      var tube = null, hello = 0, y0 = 0, far = false; K.touch(st, { x: 1, y: 38, w: 98, h: 61, z: 11, on: function () { return X.started() && !X.won(); },
        start: function (p) { home(); X.wave += 1; tube = null; TX.forEach(function (x, i) { if (Math.abs(p[0] - x) < 9 && p[1] < BOT + 4) tube = i; }); if (tube == null) { if (p[1] > BOT && Math.abs(p[0] - TX[0]) < 9) { sound('toot'); X.say([r.name + ' would like to say sorry. A little.', r.name + ' is not looking at you.', r.name + ' asks if there is a spoon.'][hello++ % 3]); X.later(2600, function () { X.say(X.askFor()); }); } else K.nope(st, p[0], p[1]); X.draw(); return; } X.say(X.askFor()); y0 = p[1]; far = false;
          // a tap is one more. A pull goes as high as the finger
          var g = d.tool === 'add' ? 1 : -1, n = d.t[tube] * g > 0 ? Math.abs(d.t[tube]) : 0; if (n < TOP) { d.t[tube] = (n + 1) * g; d.moved = true; sound('pop'); } else sound('no'); X.draw(); st.changed(); },
        value: function () { return tube == null ? -1 : d.t[tube] + 0; }, want: function (x, y) { if (tube == null) return null; if (Math.abs(y - y0) > 2.5) far = true; if (!far) return d.t[tube]; var n = Math.max(0, Math.min(TOP, Math.ceil((BOT - y) / SL))); return n ? (d.tool === 'add' ? n : -n) : 0; },
        set: function (v) { d.t[tube] = v; d.moved = true; sound('tick'); X.draw(); st.changed(); } });
      warm(X, r);
      var run = function (then) {
        home(); show = { i: 0, at: -8, drop: 0, got: 0, log: [], down: 0 }; sound('toot');
        var go = function (i) {
          if (i > 3) { if (then) then(); else { sound('no'); X.say(d.t[0] === 0 ? r.name + ' says thank you for the free start.' : 'The judge is not amused.'); } return; } var from = show.at, base = show.got, hit = false; show.i = i; show.drop = 0;
          stop = tween(X, 1250, function (k) {
            show.at = from + (TX[i] - from) * Math.min(1, k / 0.45); var e = (k - 0.5) / 0.3; show.drop = Math.max(0, Math.min(1, e)); if (e >= 1 && !hit) { hit = true; show.got = Math.max(0, base + d.t[i]); show.log[i] = show.got; if (d.t[i]) { sound('chop'); fx.boom(st, 'splash', TX[i], FL - 18, { n: 16, size: 0.8, colors: r.thing === 'coin' ? [GOLD, '#fff0b8'] : ['#fff8ea', '#ffe3b0', '#ffffff'] }); } if (show.got !== r.b + r.m * i && !show.down) { show.down = 1; sound('toot'); } } paint();
          }, function () { go(i + 1); });
        }; go(0);
      };
      return {
        draw: function () { paint(); },
        point: function () { var i; if (!X.help) return X.teach && !d.moved ? [TX[2] + 3, BOT - 2] : null; for (i = 0; i < 4; i++) if (d.t[i] !== (i ? r.m : r.b)) return i && r.m < 0 && d.tool === 'add' ? [61, 126] : [TX[i] + 3, BOT - 2]; return null; },
        miss: function () { run(null); X.later(9000, home); },
        win: function () { X.memo.row = (X.memo.row || []).concat([r.who]).slice(-5); X.say('That is just how it happened!'); run(function () { fx.flash(st, 'rgba(255,255,255,.4)'); throwAll(X, TX[3] - 14, FL - 8); X.say(r.end || 'Court is out. Who has a spoon?'); }); X.sk.after(4200, function () { if (X.solo) fx.finale(X, [GOLD, PINK, '#fff8ea', '#7de0c4']); }); },
        begin: function () { X.draw(); }
      };
    }
  };

  var KIND = { wheel: WHEEL, replay: REPLAY }, NAMES = { gary: 'Gary', dana: 'Dana', moe: 'Moe', bea: 'Bea', lou: 'Lou', ida: 'Ida' };
  S.shell.add('piecourt', function (spec) {
    var kd = function (r) { return KIND[r.kind]; }, of = function (key) { return function (G) { var v = kd(G.r)[key]; return typeof v === 'function' ? v(G.r) : v; }; };
    return K.build('piecourt', spec, {
      picks: ['🍒', '🍓', '🫐', '🍋', '🥝', '🍌'], pickKey: 'toppings', pickLabel: 'This goes on every pie', lines: ['What goes on the pies?', 'Warm up! Tap 3 times.'], intro: 'Pick a topping. Then warm up.', host: '🥧', hostLabel: 'The clerk of the court', emoji: '🥧', done: 'Court is closed!', last: 'Last case. No help this time.', askSize: 3.9, cheerAt: [50, 60], finale: 5200,
      like: function (r) { return r.kind + (r.table ? 'table' : '') + (r.m < 0 ? 'off' : ''); },
      read: function (o, name) {
        var no = function (t) { fail('piecourt', name + ' ' + t); }, r; if (!KIND[o.kind]) no('needs `kind`: wheel or replay'); if (!WHO[o.who]) no('needs `who`: ' + Object.keys(WHO).join(', ')); if (!int(o.b, 1, o.kind === 'wheel' ? 12 : TOP)) no('needs `b`, a whole number from 1 to ' + (o.kind === 'wheel' ? 12 : TOP)); if (!int(o.m, -6, 6) || !o.m) no('needs `m` from -6 to 6, not 0');
        if (o.b + o.m < 1 || o.b + o.m > 12) no('needs b + m from 1 to 12'); if (o.b + 3 * o.m < 0 || o.b + 3 * o.m > 33) no('needs b + 3m from 0 to 33'); if (!Array.isArray(o.x) || o.x.length !== 2) no("needs `x`: ['friend', 'friends']"); if (o.thing && !THING[o.thing]) no('needs `thing`: pie or coin');
        r = { kind: o.kind, b: o.b, m: o.m, who: o.who, name: NAMES[o.who], he: /gary|moe|lou/.test(o.who) ? 'he' : 'she', him: /gary|moe|lou/.test(o.who) ? 'him' : 'her', x: o.x, thing: o.thing || 'pie', pic: o.pic || '😮', start: o.start || 'at the start', each: o.each || 'for each ' + o.x[0], rule: '', end: o.end || '', by: o.by || 1, table: !!o.table }; if (!int(r.by, 1, 10)) no('needs `by` from 1 to 10'); if (r.table && (o.kind !== 'replay' || r.b + r.m > TOP)) no('has a table: that is for replay, with b + m up to ' + TOP); r.B = r.b * r.by; r.M = r.m * r.by; r.A = Math.abs(r.M); r.rule = o.rule || rule(r.M, r.B);
        r.t = Object.assign({}, THING[r.thing]); if (r.by > 1) { r.t.add = r.thing === 'coin' ? '🪙 $' + r.by : '🥧 ' + r.by + ' pies'; r.t.off = r.thing === 'coin' ? '🧲 −$' + r.by : '🧽 −' + r.by + ' pies'; } return r;
      },
      height: of('height'), data: function (G) { return kd(G.r).data(G.r); }, say: of('say'), ask: of('ask'), action: of('action'), win: of('win'), why: of('why'), how: of('how'), lesson: of('lesson'),
      tell: function (G, d) { return kd(G.r).tell(G.r, d); }, steps: function (G, slip) { return kd(G.r).steps(G.r, slip); }, check: function (r, d) { return kd(r).check(r, d); }, trap: function (r, d) { return kd(r).trap(r, d); }, ready: function (r, d) { return kd(r).ready(r, d); },
      scene: function (X) {
        var V0 = K.view(X, 0, 24, 100, 85, 3, true), H = kd(X.r).scene(X), draw = H.draw;
        H.draw = function () { V0.set(X.step() === 0 ? P.at(50, 98, 1.25, person(X.r.who, 'smug')) + [[22, 90, 7], [30, 78, 5], [78, 90, 7], [71, 78, 5]].map(function (q) { return one(X.r, 1, q[0], q[1], q[2], X.pick()); }).join('') : ''); draw(); }; return H;
      }
    });
  });
})();
