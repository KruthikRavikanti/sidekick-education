/* Sidekick game shell: tolltroll. Toll Troll: a mossy troll guards a bridge and takes gold, silver and copper. It sits on core.js, look.js, pieces.js.
   One gold coin is the whole. A silver is 1/10 of it and a copper is 1/100, and they are DRAWN that way: a silver has the size of ten coppers, a gold the size of
   ten silvers. So thirty coppers and three silvers are the same amount of metal, and three gold coins are three cart wheels.
   Three jobs, each with its own hands:
     kind: 'pour', tenths: 3, trap: 3          the bridge lies on the troll's head. 3 silvers hang on one end. Drop coppers in the other basket until it is level (30).
     kind: 'pour', coppers: 20, trap: 20       the other way: 20 coppers hang there, pay in silvers (2)
     kind: 'pour', tenths: 6, start: 40, trap: 6     40 coppers are in already: add some, or take some out (60)
     kind: 'tag', num: 7, den: 100, trap: [7, 1, 0]     the troll wants 7/100 of a gold coin. Spin three stone wheels to write it with a point (0.07). Every
                                               turn drops the real coins on the cart. trap: [gold, silver, copper], here 7.10
     kind: 'zero', digits: '4', want: '04', trap: '40'      the sign says 0.4. Push the round stone 0 to its place, so that the price fits the purse (4 coppers)
     kind: 'zero', digits: '35', want: '305', trap: '350'   gold, silver, copper: 3 . 0 5    loose: true  all three stones lie on the ground
   Round keys: kind and its keys, who (an emoji: who wants to cross); teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), hats (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#2d2440';
  var METAL = { gold: ['#ffc93c', '#fff0b8', '#a8690a'], silver: ['#cfd9e6', '#ffffff', '#6b7a92'], copper: ['#e08a55', '#ffd2b0', '#8a4322'] };

  // a coin, flat and quick to draw, because there can be a hundred of them
  var coin = function (t, x, y, r, more) { var c = METAL[t]; return D.circ(x, y, r, c[2], more) + D.circ(x, y - r * 0.06, r * 0.88, c[0]) + (r > 2 ? D.circ(x, y - r * 0.06, r * 0.64, 'none', 'stroke="' + c[2] + '" stroke-opacity=".45" stroke-width="' + r * 0.07 + '"') + D.oval(x - r * 0.34, y - r * 0.42, r * 0.26, r * 0.14, c[1], 'opacity=".95" transform="rotate(-38 ' + (x - r * 0.34) + ' ' + (y - r * 0.42) + ')"') : D.circ(x - r * 0.3, y - r * 0.36, r * 0.26, c[1])); };
  // the troll. He stands on (x, y), 36 tall at size 1. mood: calm, yay, wow, hmm. o.up: arms hold something over his head. o.look: -1 left to 1 right
  var troll = function (x, y, s, mood, o) {
    o = o || {}; var g = P.grad(['#a9cf5f', '#7eb04a', '#4f7f3a']), h = P.grad(['#b7d96b', '#86b84e'], 'ball'), n = P.grad(['#c8a0dc', '#8c5fae'], 'ball'), lk = (o.look || 0) * 0.9, wow = mood === 'wow', i, t = '';
    var arm = function (k) { return o.up ? D.path('M' + k * 9 + ' -17q' + k * 9 + ' -5 ' + k * 7 + ' -18', 'none', 'stroke="#6a9c42" stroke-width="5"') + D.circ(k * 16, -35, 3.1, '#8fc055') : D.path('M' + k * 10 + ' -18q' + k * 8 + ' 5 ' + k * 4 + ' 12', 'none', 'stroke="#6a9c42" stroke-width="5"') + D.circ(k * 14, -6.4, 3.1, '#8fc055'); };
    t += g.def + h.def + n.def + D.oval(0, 0.4, 14, 1.8, 'rgba(20,30,40,.25)') + D.oval(-5.5, -1.2, 5, 2.4, '#5f9140') + D.oval(5.5, -1.2, 5, 2.4, '#5f9140') + arm(-1) + arm(1);
    t += D.path('M-11 -1q-4 -12 1 -18 4 -6 10 -6t10 6q5 6 1 18 -11 3 -22 0z', g.url) + D.oval(0, -9, 7, 6.6, '#c9e58f', 'opacity=".75"') + D.path('M-11.4 -5.400q11.400 4.400 22.800 0l.4 4.200q-3 -.6 -4.300 1.500 -2.600 -2.200 -4.700 .2 -2.700 -2 -4.700 .1 -2.500 -2.200 -4.800 0 -1.800 -2.200 -5.100 -1.800z', '#8a5a34');
    t += D.path('M-8 -29q-7 -5.500 -11 -4 1.500 6.400 10.500 7.400zM8 -29q7 -5.500 11 -4 -1.500 6.400 -10.500 7.400z', '#7eb04a') + D.path('M-10 -29.600q-4 -2.400 -6 -2.200 1.400 3 6 3.700zM10 -29.600q4 -2.400 6 -2.200 -1.400 3 -6 3.700z', '#e7a6b4');
    t += D.path('M-6.500 -33.500q-3.500 -2.400 -3 -6 2.800 1 5.500 4.200zM6.500 -33.500q3.500 -2.400 3 -6 -2.800 1 -5.500 4.200z', '#fff3d6') + D.oval(0, -26.400, 10.200, 8.800, h.url);
    for (i = -3; i <= 3; i++) t += D.path('M' + i * 2 + ' -34q' + (i * 0.9 - 0.6) + ' -3.600 ' + i * 1.1 + ' -4.600 ' + 1.4 + ' 2 ' + 1.2 + ' 4.600z', i % 2 ? '#3f7a3a' : '#56963f');
    [-4.300, 4.300].forEach(function (e) { t += D.circ(e, -28.800, wow ? 2.900 : 2.400, '#fffbe0') + (mood === 'yay' ? D.path('M' + (e - 1.400) + ' -28.300q1.400 -2 2.800 0', 'none', 'stroke="' + INK + '" stroke-width=".9"') : D.circ(e + lk, -28.600, wow ? 0.9 : 1.3, INK)) + D.path('M' + (e - 2.700) + ' ' + (e < 0 ? (mood === 'hmm' ? -32.600 : -31.300) : (mood === 'hmm' ? -31 : -31.900)) + 'q2.700 -1.400 5.400 0', 'none', 'stroke="#3f6a30" stroke-width="1.100"'); });
    t += wow ? D.oval(0, -20.300, 2.300, 2.100, '#5a2438') : D.path(mood === 'hmm' ? 'M-4 -19.900q4 -1.300 8 0' : 'M-5.400 -21q5.400 4.600 10.800 0', mood === 'hmm' ? 'none' : '#5a2438', 'stroke="#3f2438" stroke-width=".7"');
    t += D.path('M-4 -20.600l.9 -2.900 1 3.100zM4 -20.600l-.9 -2.900 -1 3.100z', '#fffdf0') + D.oval(0, -25.300, 3.500, 2.900, n.url) + D.oval(-1, -26.400, 0.9, 0.6, '#fff', 'opacity=".7"'); if (o.hat) t += D.pic(o.hat, 0, -39.600, 10);
    return P.at(x, y, s, t, o.more);
  };

  K.look('tolltroll', { world: 'none|none|0||wood|-3', host: '🧌', fx: 'thud', face: function (mood) { return troll(50, 118, 2.700, mood === 'yay' ? 'yay' : mood === 'oh' ? 'wow' : 'calm'); }, art: function (p) {
    var T = p.T, t = p.top, g = P.grad(['#2f6f86', '#8cc7b8', '#f7dfa8', '#ffc98f']), w = P.grad(['#a79fc4', '#7f769f']), s = g.def + w.def + D.rect(0, 0, 100, T, g.url), i;
    s += P.sun(16, t + 14, 5.400, '#ffe08a') + P.cloud(36, t - 6, 0.9, '#fff3df') + P.cloud(70, t - 14, 0.7, '#fff3df') + P.cloud(8, t + 1, 0.6, '#fff3df') + P.mountain(20, t + 60, 60, 34, '#6f9aa0') + P.mountain(52, t + 60, 46, 24, '#86b0a6');
    // the castle on the far side
    s += D.rect(54, t + 37, 46, 28, w.url) + D.rect(80, t + 30, 17, 36, w.url); for (i = 0; i < 6; i++) s += D.rect(54 + i * 5, t + 34, 3, 4, '#a79fc4'); for (i = 0; i < 4; i++) s += D.rect(79 + i * 5, t + 26.400, 3.400, 4.600, '#a79fc4');
    s += D.path('M85 ' + (t + 42) + 'v-4q3.500 -4 7 0v4z', '#ffe9a6') + D.path('M60 ' + (t + 50) + 'v-4q2 -2.600 4 0v4zM70 ' + (t + 50) + 'v-4q2 -2.600 4 0v4z', '#4d4670') + P.flag(56, t + 34, 0.55, '#e4572e');
    for (i = 0; i < 20; i++) s += D.rect(55 + (i * 17) % 42, t + 40 + (i * 11) % 22, 3.400, 1.300, i % 2 ? '#8f86ae' : '#b6aed0', 0.4, 'opacity=".55"');
    s += D.path('M0 ' + (t + 60) + 'q14 -7 32 -2t40 0 28 0V' + T + 'H0z', '#5da45a') + P.grass(0, t + 60, 100, '#3f8748', 44) + P.pine(4, t + 60, 0.8, '#2f7a66') + P.bush(97, t + 62, 0.7, '#58a552');
    return s + P.water(0, t + 67, 100, T - t - 67, '#3a94ae') + [8, 27, 61, 88].map(function (x, k) { return D.oval(x, t + 74 + (k % 3) * 9, 4 + k % 2 * 2, 0.5, '#ffffff', 'opacity=".35"'); }).join('');
  } });

  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, WHO = ['🐐', '🦆', '🐑', '🐸', '🐷', '🐢'], NAME = { '🐐': 'Goat', '🦆': 'Duck', '🐑': 'Sheep', '🐸': 'Frog', '🐷': 'Pig', '🐢': 'Turtle', '🐰': 'Rabbit', '🐭': 'Mouse', '🐻': 'Bear', '🐮': 'Cow' };
  var tween = function (X, ms, fn, then) { var t0 = 0, dead = false; if (fx.calm) { fn(1); if (then) then(); return function () {}; } var go = function (t) { if (dead || !X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k * k * (3 - 2 * k)); if (k < 1) window.requestAnimationFrame(go); else if (then) then(); }; window.requestAnimationFrame(go); return function () { dead = true; }; };
  var name = function (G) { return NAME[G.r.who] || 'Our friend'; }, price = function (g, s, c) { return g + '.' + s + (c ? c : ''); };
  // coins that sit in tidy rows, ten small ones or three big ones in a row, growing up from (x, y)
  var stack = function (t, n, x, y, r, per) { var s = '', i, row, k; for (i = 0; i < n; i++) { row = Math.floor(i / per); k = Math.min(per, n - row * per); s += coin(t, x + (i % per - (per - 1) / 2) * r * 2.060, y - r - row * r * 2.040, r); } return s; };
  // those who are over already look down from the castle wall
  var crowd = function (X, y) { return (X.memo.over || []).map(function (e, i) { return D.pic(e, 61 + i * 5.200, y, 6.500, 'class="k-bob" style="animation-delay:-' + i * 0.3 + 's"'); }).join(''); };
  var tray = function (y, h) { return D.rect(-1, y, 102, h, '#8a5a34') + D.rect(-1, y, 102, 1.600, '#b98552') + D.path('M0 ' + (y + 6) + 'q30 2 60 0t40 1M0 ' + (y + 13) + 'q20 -2 50 0t50 0', 'none', 'stroke="#6f4526" stroke-width=".5" opacity=".7"'); };

  var KIND = {
    // ------------------------------------------------------------------ the bridge on the troll's head: make both baskets weigh the same
    pour: {
      read: function (o, no) {
        var silver = o.coppers != null, t = silver ? o.coppers / 10 : o.tenths; if (!int(t, 1, 9)) no('needs `tenths` (1 to 9), or `coppers` in whole tens'); var ans = silver ? t : t * 10, start = o.start || 0;
        if (!int(start, 0, 99) || start === ans || !int(o.trap, 1, 99) || o.trap === ans) no('needs a `trap` (how many coins) that is not ' + ans); return { t: t, silver: silver, ans: ans, start: start, trap: o.trap, unit: silver ? 10 : 1, left: silver ? [t * 10, 100] : [t, 10] };
      },
      data: function (r) { return { n: r.start }; }, say: function (r) { return r.start ? 'Add coins or take some out. Both baskets must weigh the same.' : 'Drop coins in the empty basket. Both sides must weigh the same.'; }, action: 'Let go!',
      ask: function (r, G) { return r.silver ? name(G) + ' has only silver. Pay as much as ' + r.t * 10 + ' coppers!' : r.start ? r.start + ' coppers are in. Make them worth ' + r.t + ' silvers!' : name(G) + ' has only coppers. Pay as much as ' + r.t + (r.t === 1 ? ' silver!' : ' silvers!'); },
      win: function (r) { return r.silver ? r.t * 10 + ' coppers weigh as much as ' + r.t + (r.t === 1 ? ' silver.' : ' silvers.') + ' {' + r.t * 10 + '/100} = {' + r.t + '/10}.' : 'Level! {' + r.t + '/10} = {' + r.t * 10 + '/100}.'; },
      why: function (r) { return r.silver ? 'The same number, but silvers are ten times bigger!' : 'Coppers are tiny. It takes 10 to weigh as much as 1 silver.'; },
      tell: function (r, d) { if (d.n === r.trap) return null; return d.n < r.ans ? 'Too light! Your side needs more.' : 'Too heavy! Take some out.'; },
      how: function (r) { return [r.silver ? 'Ten coppers are as big as one silver.' : 'One silver is as big as ten coppers.', { at: 1, say: 'Fill the basket until the bridge is level.' }]; },
      lesson: function (r) { return r.silver ? ['Each row has ten coppers. That is one silver.', { at: 1, say: r.t + (r.t === 1 ? ' row, so ' : ' rows, so ') + r.t + (r.t === 1 ? ' silver.' : ' silvers.') + ' Same weight!' }] : r.start ? ['One silver weighs as much as ten coppers.', 'So ' + r.t + ' silvers need ' + r.t + ' tens: ' + r.ans + ' coppers.'] : ['One silver weighs as much as ten coppers.', { at: 1, say: 'Ten coppers for every silver.' }, { at: r.t, say: r.t + (r.t === 1 ? ' ten is ' : ' tens are ') + r.ans + '. {' + r.t + '/10} = {' + r.ans + '/100}.' }]; },
      steps: function (r, slip) {
        var want = slip ? r.trap : r.ans, n = r.start, out = [], tens = 0; if (want >= n) { if (want - n >= 10) out.push({ tap: 'ten', times: Math.floor((want - n) / 10) }); if ((want - n) % 10) out.push({ tap: 'one', times: (want - n) % 10 }); return out; }
        tens = Math.floor((n - want) / 10); if (tens) out.push({ tap: 'lessTen', times: tens }); if ((n - want) % 10) out.push({ tap: 'lessOne', times: (n - want) % 10 }); return out;
      },
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; }, ready: function (r, d) { return d.moved && d.n > 0; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, live = X.teach >= 2, ang = 0, stop = null, w = { x: 7, y: 0, a: 0 }, mood = 'calm', out = false, metal = r.silver ? 'silver' : 'copper', cr = r.silver ? 3 : 0.950, BX = 34, cap = r.silver ? 60 : 100;
        var tilt = function () { var L = r.t * 10, R = d.n * r.unit, k = (R - L) / Math.max(L, R); return Math.max(-13, Math.min(13, k * 17)); }, swing = function (to, ms, then) { if (stop) stop(); var a = ang; stop = tween(X, ms, function (k) { ang = a + (to - a) * k; paint(); }, then); };
        var end = function (side) { var q = ang * Math.PI / 180; return [50 + side * BX * Math.cos(q), 64 + side * BX * Math.sin(q)]; }, spot = function () { var e = end(1); return [e[0], e[1] + 20]; };
        var add = function (k) { return function () { if (d.n + k > cap) { sound('no'); X.say('The basket is full!'); return; } if (out) back(); d.n += k; d.moved = true; sound(k > 1 ? 'ding' : 'pop'); fx.fly(st, '', [k > 1 ? 17 : 42, 106], spot(), { html: face(k), size: k > 1 ? 18 : 12, ms: 380, high: 10, then: function () { if (!r.silver || k > 1) fx.boom(st, 'spark', spot()[0], spot()[1], { n: 8, colors: [METAL[metal][0], METAL[metal][1]] }); } }); if (X.teach >= 1 || X.help) fx.note(st, 84, 84, '+' + k, '#ffffff'); if (live || X.help) swing(tilt(), 520); }; };
        var take = function (k) { return function () { if (d.n < k) { sound('no'); return; } if (out) back(); d.n -= k; d.moved = true; sound('tick'); fx.fly(st, '', spot(), [k > 1 ? 68 : 89, 108], { html: face(k), size: k > 1 ? 18 : 12, ms: 360, high: 6 }); if (live || X.help) swing(tilt(), 520); }; };
        var face = function (k) { return '<svg viewBox="-13 -8 26 16" style="width:100%;height:100%;overflow:visible">' + (k === 1 ? coin(metal, 0, 0, r.silver ? 4.200 : 2.600) : (r.silver ? stack('silver', 10, 0, 3.400, 2.300, 5) : D.path('M-11 -4.400h22q-1 9 -4.500 9h-13q-3.500 0 -4.500 -9z', '#c79a62', 'stroke="#7a4a2a" stroke-width=".6"') + stack('copper', 10, 0, 1.600, 1.800, 5))) + '</svg>'; };
        var tool = function (id, k, x, w0) { X.g(st.sprite({ id: id, html: '<svg viewBox="' + [-w0 / 2, -7.750, w0, 15.500].join(' ') + '" style="width:100%;height:100%;overflow:visible">' + D.rect(-w0 / 2, -6.900, w0, 15.500, '#b98552', 3) + D.rect(-w0 / 2, -7.750, w0, 15, '#fff3d9', 3, 'stroke="#c9a27c" stroke-width=".5"') + P.at(0, k > 1 ? -1.700 : -2.400, 0.9, face(k).replace(/<\/?svg[^>]*>/g, '')) + K.txt(0, 5.600, k + ' ' + metal + (k > 1 ? 's' : ''), 3.500, '#5b3a1e') + '</svg>', w: w0, h: 15.500, x: x, y: 109, z: 14, drag: true, kind: 'coin', label: k + ' ' + metal + (k > 1 ? 's' : ''), tap: function () { if (st.picked) st._pick(null); if (X.won() || !X.started()) return; X.act(add(k))(); } })); };
        tool('ten', 10, 17, 28); tool('one', 1, 42.500, 18);
        X.key('lessTen', '− 10', 67.500, 20, false, 'Take ten out', take(10), 4.600, 109, 13); X.key('lessOne', '− 1', 89, 17, false, 'Take one out', take(1), 4.600, 109, 13);
        st.zone({ id: 'pan', x: 69, y: 58, w: 30, h: 38, look: 'ghost', layout: 'free', label: 'Your basket', showLabel: false, accepts: 'coin', onDrop: function (sp) { sp.home(); if (X.won() || !X.started()) return; X.act(add(sp.id === 'ten' ? 10 : 1))(); } }).el.style.opacity = 0;
        var basket = function (e, t, n, r0) { var s = D.line(e[0] - 9, e[1] + 6.500, e[0], e[1], '#6f4526', 0.6) + D.line(e[0] + 9, e[1] + 6.500, e[0], e[1], '#6f4526', 0.6), by = e[1] + 27.500, per = t === 'copper' ? 10 : 3, over = t === 'silver' && n > 9, shown = Math.min(n, t === 'copper' ? 100 : 30); s += D.rect(e[0] - 12, e[1] + 6.500, 24, 21.500, 'rgba(255,247,226,.92)', 2, 'stroke="#8a5a34" stroke-width="1"'); s += over ? stack(t, shown, e[0], by, 2.900, 4) : stack(t, shown, e[0], by, r0, per); return s + D.path('M' + (e[0] - 12) + ' ' + (by - 3) + 'v3h24v-3', 'none', 'stroke="#8a5a34" stroke-width="1.400"') + D.rect(e[0] - 12.700, e[1] + 5.600, 25.400, 1.700, '#a8703f', 0.8); };
        var post = function (x, a, b, on) { return P.at(x, 64, 1, D.rect(-0.7, -5, 1.400, 5, '#7a4a2a') + D.rect(-9, -21.500, 18, 17, '#fff6e2', 2, 'stroke="#a8703f" stroke-width="1"') + (on ? D.frac(0, -13.400, a, b, 6.400, INK) : D.frac(0, -13.400, '?', b, 6.400, INK))); };
        var paint = function () {
          var s = crowd(X, 32.600), L = end(-1), R = end(1), beam = P.grad(['#c98f57', '#8a5a34']);
          if (X.teach >= 1 || X.help) s += D.rect(3, 26.400, 42, 13, 'rgba(255,250,238,.95)', 2.400, 'stroke="#d9b98a" stroke-width=".4"') + coin('silver', 11, 31, 3) + K.txt(20.500, 33, '=', 5, INK) + stack('copper', 10, 33, 33, 0.950, 5) + K.txt(11, 37.700, '1 silver', 3.300, INK) + K.txt(33, 37.700, '10 coppers', 3.300, INK);
          s += basket(L, r.silver ? 'copper' : 'silver', r.silver ? r.t * 10 : r.t, r.silver ? 0.950 : 3) + basket(R, metal, d.n, cr) + troll(50, 101.500, 0.860, mood, { up: true, look: ang < -1 ? -1 : ang > 1 ? 1 : 0 });
          s += D.pic(X.pick(), 50, 68.600, 8);
          s += '<g transform="rotate(' + ang.toFixed(2) + ' 50 64)">' + post(16, r.left[0], r.left[1], true) + post(84, d.n, r.silver ? 10 : 100, d.n > 0) + beam.def + D.rect(3, 62.500, 94, 3.600, beam.url, 1.400) + [14, 26, 38, 62, 74, 86].map(function (x) { return D.line(x, 62.900, x, 65.700, '#7a4a2a', 0.5); }).join('') + D.pic(r.who, w.x, 57 + w.y, 12, 'transform="rotate(' + w.a + ' ' + w.x + ' ' + (58 + w.y) + ')"') + '</g>';
          s += D.path('M30 95q5 -1.600 10 0t10 0 10 0 10 0v6h-40z', '#3a94ae', 'opacity=".85"'); if (!X.won() && !out && !(live || X.help)) s += D.line(3, 64, 3, 97, '#e9d9b8', 0.9) + D.line(97, 64, 97, 97, '#e9d9b8', 0.9) + D.rect(1, 63, 4, 2.600, '#c23b3b', 0.8) + D.rect(95, 63, 4, 2.600, '#c23b3b', 0.8);
          V.set(s + tray(99.500, 25));
        };
        var back = function () { out = false; mood = 'calm'; w = { x: 6, y: 0, a: 0 }; swing(live || X.help ? tilt() : 0, 300); };
        return { draw: paint, begin: function () { if (live) swing(tilt(), 700); },
          point: function () { if (!X.help && (d.moved || !X.teach)) return null; var k = r.ans - d.n; return !k ? null : k >= 10 ? [20, 112] : k > 0 ? [45, 112] : k <= -10 ? [70, 113] : [91, 113]; },
          miss: function () {
            out = true; mood = 'wow'; var heavy = d.n > r.ans; X.say(heavy ? 'Whee! Your side is too heavy.' : 'Splash! Your side is too light.'); sound('chop');
            swing(tilt(), 620, function () { if (heavy) { sound('toot'); tween(X, 900, function (k) { w.x = 6 + 44 * k; w.y = -30 * Math.sin(k * 3.140) - 5 * k; w.a = 540 * k; paint(); }, function () { w.a = 540; fx.shake(st, 0.8); }); } else { fx.boom(st, 'splash', 15, 95, { n: 40, size: 1.300 }); fx.shake(st, 0.8); w.a = -28; w.y = 2; paint(); } }); X.later(4800, function () { back(); X.say(X.askFor()); });
          },
          win: function () { mood = 'yay'; (X.memo.over = X.memo.over || []); swing(0, 500, function () { tween(X, 1300, function (k) { w.x = 6 + 86 * k; w.y = -Math.abs(Math.sin(k * 15.700)) * 2.200; paint(); }, function () { if (X.memo.over.length < 5) X.memo.over.push(r.who); fx.boom(st, 'confetti', 88, 50, { n: 40 }); }); }); fx.boom(st, 'star', 50, 58, { n: 14 }); } };
      }
    },
    // ------------------------------------------------------------------ write the price with a point: three stone wheels
    tag: {
      read: function (o, no) { var n = o.den === 10 ? o.num * 10 : o.num, t = o.trap; if ((o.den !== 10 && o.den !== 100) || !int(n, 1, 99)) no('needs `num` and `den` (10 or 100), less than one gold coin'); if (!Array.isArray(t) || t.length !== 3 || !int(t[0], 0, 99) || !int(t[1], 0, 9) || !int(t[2], 0, 9) || t[0] * 100 + t[1] * 10 + t[2] === n) no('needs a `trap`: [gold up to 99, silver, copper]'); return { num: o.num, den: o.den, n: n, trap: t }; },
      data: function () { return { g: 0, s: 0, c: 0 }; }, say: function () { return 'Spin the stone wheels to write the price. Watch the coins!'; }, action: 'Pay the toll!',
      ask: function (r) { return 'The toll is {' + r.num + '/' + r.den + '} of a gold coin. Write it with a point!'; },
      win: function (r) { return '{' + r.num + '/' + r.den + '} is ' + price(0, Math.floor(r.n / 10), r.n % 10) + '. That is ' + KIND.tag.words(r) + '.'; }, words: function (r) { var s = Math.floor(r.n / 10), c = r.n % 10; return (s ? s + ' silver' : '') + (s && c ? ' and ' : '') + (c ? c + ' copper' : ''); },
      why: function (r) { return r.trap[0] ? 'Before the point are whole gold coins. That is ' + r.trap[0] + ' of them!' : 'One silver is {1/10}. One copper is {1/100}.'; },
      tell: function (r, d) { if (d.g === r.trap[0] && d.s === r.trap[1] && d.c === r.trap[2]) return null; return d.g ? 'Gold is a whole coin. The toll is less than one!' : d.s * 10 + d.c > r.n ? 'Too much! The troll wants only {' + r.num + '/' + r.den + '}.' : 'Too little! The troll wants {' + r.num + '/' + r.den + '}.'; },
      how: function (r) { return ['Tap a wheel, or push it up. A coin drops for each.', { at: 1, say: 'Silver is {1/10}. Copper is {1/100}.' }]; },
      lesson: function (r) { var s = Math.floor(r.n / 10), c = r.n % 10; return ['The toll is less than one gold coin. So 0 gold.'].concat(r.den === 10 ? [{ at: 1, say: 'One silver is {1/10}. We need ' + s + '.' }] : s ? [{ at: 1, say: '{' + r.n + '/100}: every ten coppers are one silver.' }, { at: s + c, say: s + ' silver' + (c ? ', ' + c + ' copper' : ', 0 copper') + '.' }] : [{ at: 1, say: 'Copper is {1/100}. No silver, so a 0 sits there.' }]).concat([{ at: s + c, say: 'It says ' + price(0, s, c) + '.' }]); },
      steps: function (r, slip) { var v = slip ? r.trap : [0, Math.floor(r.n / 10), r.n % 10]; var out = []; ['gold', 'silver', 'copper'].forEach(function (id, i) { for (var k = v[i]; k > 0; k -= 20) out.push({ tap: id, times: Math.min(20, k) }); }); return out; },
      check: function (r, d) { return d.g * 100 + d.s * 10 + d.c === r.n; }, trap: function (r, d) { return d.g === r.trap[0] && d.s === r.trap[1] && d.c === r.trap[2]; }, ready: function (r, d) { return d.g + d.s + d.c > 0; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, KEY = [['gold', 'g', 20, r.trap[0] > 24 ? 99 : 30], ['silver', 's', 52, 9], ['copper', 'c', 79, 9]], cart = 0, sink = 0, snap = 0, gate = 0, mood = 'calm', out = false, turn = {}, stop = null;
        var back = function () { out = false; cart = sink = snap = 0; mood = 'calm'; if (stop) { stop(); stop = null; } };
        KEY.forEach(function (q) {
          var id = q[0], f = q[1], x = q[2], big = id === 'gold';
          var up = function (k) { return function () { if (d[f] + k < 0 || d[f] + k > q[3]) { sound('no'); if (k > 0) X.say(big ? 'The cart is groaning!' : 'Nine is the most for one wheel.'); return; } if (out) back(); d[f] += k; d.moved = true; turn[f] = k; sound(big && k > 0 ? 'chop' : k > 0 ? 'ding' : 'tick'); if (k > 0) { if (big) { fx.shake(st, Math.min(1.600, 0.5 + d.g * 0.15)); fx.boom(st, 'dust', 23, 78, { n: 16, size: 1.300 }); } else fx.fly(st, '', [x, 94], [id === 'silver' ? 26 : 38, 72], { html: '<svg viewBox="-4 -4 8 8" style="width:100%">' + coin(id, 0, 0, id === 'silver' ? 3.600 : 1.600) + '</svg>', size: 8, ms: 340, high: 10 }); } stop2(f); }; };
          K.hot(X, id, x, 105, 23, 13, 'One ' + id + ' more', up(1)); X.key(id + 'Less', '−', x, 20, false, 'One ' + id + ' less', up(-1), 5, 118.200, 9.800);
          K.touch(st, { x: x - 11.500, y: 98.500, w: 23, h: 13, z: 13, on: function () { return X.started() && !X.won(); }, scrub: { y: [id + 'Less', id] }, per: big && r.trap[0] > 19 ? 2 : 5, tap: id });
        });
        var spin = {}, stop2 = function (f) { var from = (turn[f] || 1) * 6; tween(X, 170, function (k) { spin[f] = from * (1 - k); if (k < 1) paint(); }); };
        // the toll: one gold coin cut in ten, and one of the tenths cut in ten again
        var wheel = function (x, y, R) { var s = coin('gold', x, y, R), i, w = function (a, b, c) { var p = function (k) { var q = k * Math.PI * 2 - Math.PI / 2; return [x + Math.cos(q) * R * 0.86, y + Math.sin(q) * R * 0.86]; }; return D.poly([[x, y], p(a), p((a + b) / 2), p(b)], c, 'stroke="#fffaf0" stroke-width=".18"'); }, te = Math.floor(r.n / 10), c0 = r.n % 10; for (i = 0; i < 10; i++) s += i < te ? w(i / 10, (i + 1) / 10, '#7f90ab') : D.line(x, y, x + Math.cos((i / 10 - 0.25) * 6.283) * R * 0.86, y + Math.sin((i / 10 - 0.25) * 6.283) * R * 0.86, '#a8690a', 0.25); for (i = 0; i < c0; i++) s += w(te / 10 + i / 100, te / 10 + (i + 1) / 100, '#c4602a'); return s; };
        var load = function (x, y) { var s = '', i, gy, gx; for (i = 0; i < Math.min(d.g, 24); i++) { gy = Math.floor(i / 2); gx = i % 2; s += coin('gold', x - 9 + gx * 19 + (gy % 2) * 2, y - 10 - gy * 15.500, 10); } return s + stack('silver', d.s, x + (d.g ? 2 : -3), y, 3.160, 3) + stack('copper', d.c, x + 15, y, 1, 3); };
        var paint = function () {
          var s = '', x = 6 + cart, deck = P.grad(['#c98f57', '#8a5a34']), show = X.teach >= 1 || X.help || X.won(), i; s += deck.def + crowd(X, 32.600);
          s += D.path('M0 84h34q2 6 -2 12H0zM68 84h32v12H70q-4 -6 -2 -12z', '#5da45a') + D.path('M0 84h34l-.5 2.400H0zM68 84h32v2.400H68.500z', '#7cc266');
          // the gate, the troll in front of it, and the bridge
          s += D.path('M74 84V60q11 -13 22 0v24z', '#4d4670') + '<g transform="translate(0 ' + -gate * 20 + ')" opacity="' + (1 - gate * 0.7) + '">' + [77, 81, 85, 89, 93].map(function (q) { return D.line(q, 57, q, 83, '#2f2a4a', 1); }).join('') + D.line(75, 64, 95, 64, '#2f2a4a', 1) + D.line(75, 73, 95, 73, '#2f2a4a', 1) + '</g>';
          s += '<g transform="rotate(' + snap * 62 + ' 33 85)">' + D.rect(32, 83.400, 18.200, 3, deck.url, 0.6) + '</g><g transform="rotate(' + -snap * 62 + ' 69 85)">' + D.rect(50, 83.400, 20, 3, deck.url, 0.6) + '</g>';
          // the cart, which rolls past the troll
          s += '<g opacity="' + (cart > 60 ? Math.max(0, (80 - cart) / 20) : 1) + '" transform="translate(' + x + ' ' + sink * 26 + ') rotate(' + sink * 16 + ' 20 80)">' + load(18, 74.500) + D.pic(r.who, 45.500, 77.500, 12) + D.path('M-3 73h40l-3 6.500H0z', '#b5703c', 'stroke="#6f4526" stroke-width=".7"') + D.line(37, 75, 44, 73, '#6f4526', 1.200) + [6, 28].map(function (q) { return D.circ(q, 80.500, 3.800, '#6f4526') + D.circ(q, 80.500, 1.500, '#ffe0b0') + D.line(q - 3, 80.500, q + 3, 80.500, '#ffe0b0', 0.4) + D.line(q, 77.500, q, 83.500, '#ffe0b0', 0.4); }).join('') + '</g>';
          s += troll(87, 88, 0.780, mood, { hat: X.pick(), look: -1 });
          // the toll stone, and what it looks like: a gold coin cut in ten
          s += D.path('M47 60V34q9 -9 18 0v26z', '#d8d2e4', 'stroke="#8f86ae" stroke-width=".8"') + D.frac(56, 41.600, r.num, r.den, 7.400, INK) + K.txt(56, 55, 'of a', 3.400, '#5b5278') + K.txt(56, 58.600, 'gold coin', 3.400, '#5b5278'); if (show) s += wheel(37, 41, 8.400) + D.rect(28, 51.200, 18, 5, 'rgba(255,250,238,.95)', 1.800) + K.txt(37, 54.900, '1 gold coin', 3, INK);
          s += D.path('M32 ' + 90 + 'q4.500 -1.400 9 0t9 0 9 0 9 0 3 0v9H31z', '#3a94ae', 'opacity=".9"') + tray(91.500, 33);
          // the three wheels and the point
          s += D.rect(4, 93, 92, 20.200, '#d8d2e4', 3, 'stroke="#8f86ae" stroke-width=".8"');
          KEY.forEach(function (q) { var a = P.grad(['#8d83a8', '#f7f4fc', '#fffdf6', '#f7f4fc', '#8d83a8']), v = d[q[1]], sp = spin[q[1]] || 0, x2 = q[2]; s += a.def + D.rect(x2 - 11, 98.700, 22, 12.800, a.url, 2, 'stroke="' + METAL[q[0]][2] + '" stroke-width="1"') + K.txt(x2, 109.200 + sp, v, 11.500, INK) + D.path('M' + (x2 + 6) + ' 105.600l1.700 -1.700 1.700 1.700', 'none', 'stroke="#5b5278" stroke-width=".8"') + D.rect(x2 - 10, 92.600, 20, 5.200, METAL[q[0]][0], 1.900, 'stroke="' + METAL[q[0]][2] + '" stroke-width=".5"') + K.txt(x2, 96.500, q[0], 3.700, INK); });
          V.set(s + D.circ(35.900, 109, 2, INK));
        };
        return { draw: paint,
          point: function () { if (!X.help) return null; return d.g ? [23, 123] : d.s < Math.floor(r.n / 10) ? [55, 110] : d.s > Math.floor(r.n / 10) ? [55, 123] : d.c < r.n % 10 ? [82, 110] : d.c > r.n % 10 ? [82, 123] : null; },
          miss: function () {
            var v = d.g * 100 + d.s * 10 + d.c, heavy = v > r.n; out = true; if (heavy) { mood = 'wow'; X.say(d.g ? 'Crack! ' + d.g + (d.g > 1 ? ' whole gold coins' : ' whole gold coin') + ' on one little bridge!' : 'Crack! That is more than the toll.'); stop = tween(X, 700, function (k) { cart = 28 * k; paint(); }, function () { sound('chop'); fx.shake(st, 1.600); stop = tween(X, 620, function (k) { snap = k; sink = k; paint(); }, function () { fx.boom(st, 'splash', 50, 92, { n: 60, size: 1.700 }); fx.boom(st, 'bubble', 50, 94, { n: 14 }); }); }); }
            else { mood = 'hmm'; X.say('Is that all? The troll keeps the gate shut.'); stop = tween(X, 900, function (k) { cart = 26 * k; paint(); }); } X.later(5200, function () { back(); X.say(X.askFor()); });
          },
          win: function () { mood = 'yay'; X.memo.over = X.memo.over || []; tween(X, 500, function (k) { gate = k; paint(); }, function () { tween(X, 1300, function (k) { cart = 80 * k; paint(); }, function () { if (X.memo.over.length < 5) X.memo.over.push(r.who); fx.boom(st, 'confetti', 84, 60, { n: 44 }); paint(); }); }); fx.boom(st, 'coin', 24, 66, { n: 12 }); } };
      }
    },
    // ------------------------------------------------------------------ push the zero: before the digit it moves it to a smaller coin, after it nothing changes
    zero: {
      read: function (o, no) { var two = String(o.digits || '').length === 2, len = two ? 3 : 2, ok = function (s) { return typeof s === 'string' && s.length === len && s.split('').sort().join('') === (o.digits + '0').split('').sort().join(''); }; if (!/^[1-9]{1,2}$/.test(o.digits || '') || !ok(o.want) || !ok(o.trap) || +o.want === +o.trap) no('needs `digits` (one or two, no 0), and `want` and `trap`: the same digits with one 0 in them'); var full = function (s) { return two ? s : '0' + s; }; return { two: two, digits: o.digits.split(''), want: full(o.want), trap: full(o.trap), loose: !!o.loose, first: two ? 0 : 1 }; },
      data: function (r) { return { at: r.digits.map(function (c, i) { return r.loose ? -1 : r.first + i; }).concat([-1]) }; },   // the slot of every stone, the zero last. -1: on the ground
      line: function (r, d) { var a = r.two ? ['', '', ''] : ['0', '', '']; d.at.forEach(function (k, i) { if (k >= 0) a[k] = i < r.digits.length ? r.digits[i] : '0'; }); return a.join(''); },
      coins: function (s) { return ['gold', 'silver', 'copper'].map(function (t, i) { return +s[i] ? s[i] + ' ' + t : ''; }).filter(Boolean).join(' and '); }, num: function (s) { return s[0] + '.' + s.slice(1); },
      say: function (r) { return r.loose ? 'Drag the stones onto the sign. The price must fit the purse.' : 'Drag the 0 onto the sign. The price must fit the purse.'; }, action: 'Pay the toll!',
      ask: function (r, G) { return name(G) + ' has ' + KIND.zero.coins(r.want) + '. ' + (r.loose ? 'Build the price that fits!' : 'Where must the 0 go?'); },
      win: function (r) { return KIND.zero.num(r.want) + ' is ' + KIND.zero.coins(r.want) + '. The 0 is in the right place!'; },
      why: function (r) { return KIND.zero.num(r.trap) + ' is ' + KIND.zero.coins(r.trap) + '. A 0 in a new place changes the coins!'; },
      tell: function (r, d) { var s = KIND.zero.line(r, d); return s === r.trap ? null : s.length === 3 ? KIND.zero.num(s) + ' is ' + KIND.zero.coins(s) + '. Look in the purse again.' : null; },
      how: function (r) { return ['Each place on the sign is one kind of coin.', 'Push the 0 in. Watch the coins below!']; },
      lesson: function (r) { var w = r.want, i = w.lastIndexOf('0'), nm = ['gold', 'silver', 'copper'][i]; return ['Look in the purse: ' + KIND.zero.coins(w) + '.', 'There is no ' + nm + '. So the 0 sits in the ' + nm + ' place.', { at: r.loose ? 3 : 1, say: 'It says ' + KIND.zero.num(w) + '.' }]; },
      steps: function (r, slip) { var s = slip ? r.trap : r.want, out = [], used = []; if (!r.loose) return [{ drag: 'z', to: 'slot' + s.lastIndexOf('0') }]; for (var k = 0; k < 3; k++) { if (!r.two && !k) continue; if (s[k] === '0') out.push({ drag: 'z', to: 'slot' + k }); else for (var j = 0; j < r.digits.length; j++) if (r.digits[j] === s[k] && used.indexOf(j) < 0) { used.push(j); out.push({ drag: 's' + j, to: 'slot' + k }); break; } } return out; },
      check: function (r, d) { return KIND.zero.line(r, d) === r.want; }, trap: function (r, d) { return KIND.zero.line(r, d) === r.trap; }, ready: function (r, d) { return KIND.zero.line(r, d).length === 3; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, SX = [22, 54, 81], SY = 41.500, TY = 107.500, n = r.digits.length, mood = 'calm', w = { x: 13, y: 0, a: 0 }, gone = 0, out = false, shake = false, big = [9, 2.850, 0.900], kinds = ['gold', 'silver', 'copper'];
        var tr = function (i) { return r.loose ? [36 + ((i * 2 + 1) % 3) * 13.600, TY] : [58, TY]; }, sp = [];
        var stone = function (t) { var a = P.grad(t === '0' ? ['#fff2c4', '#ffcf5c', '#e89a2c'] : ['#ffffff', '#e4deef', '#b9afd0'], t === '0' ? 'ball' : undefined); return '<svg viewBox="-8 -8 16 16" style="width:100%;height:100%;overflow:visible">' + a.def + (t === '0' ? D.oval(0, 6.900, 6, 1, 'rgba(30,20,50,.25)') + D.oval(0, 0, 6.400, 7, a.url, 'stroke="#a8690a" stroke-width=".7"') + D.oval(0, 0.600, 2.900, 3.700, '#5a3a1a') + D.circ(-2.300, -4, 1.250, '#fff') + D.circ(2.300, -4, 1.250, '#fff') + D.circ(-2.100, -3.800, 0.65, INK) + D.circ(2.500, -3.800, 0.65, INK) + D.path('M-1.500 5.200q1.500 1 3 0', 'none', 'stroke="#5a3a1a" stroke-width=".6"') : D.oval(0, 7, 6, 1, 'rgba(30,20,50,.25)') + D.rect(-6.400, -7, 12.800, 14, a.url, 2.600, 'stroke="#7d7398" stroke-width=".7"') + K.txt(0, 4.300, t, 12, INK)) + '</svg>'; };
        r.digits.concat(['0']).forEach(function (t, i) { var z = i === n, mv = z || r.loose; sp[i] = X.g(st.sprite({ id: z ? 'z' : 's' + i, html: stone(t), w: 13, h: 14, x: 50, y: TY, z: 16, drag: mv || undefined, kind: 'stone', value: i, label: z ? 'The stone zero' : 'The stone ' + t })); if (!mv) sp[i].el.style.pointerEvents = 'none'; });
        // a stone goes to a place. Whoever is there is pushed along to the nearest empty place
        var put = function (i, k) { var a = d.at, on = function (q) { return a.indexOf(q); }, step, e, q; a[i] = -1; if (on(k) >= 0) { e = -1; for (q = k + 1; q < 3 && e < 0; q++) if (on(q) < 0) e = q; if (e < 0) for (q = k - 1; q >= r.first && e < 0; q--) if (on(q) < 0) e = q; if (e < 0) return; step = e > k ? -1 : 1; for (q = e; q !== k; q += step) a[on(q + step)] = q; } a[i] = k; };
        [0, 1, 2].slice(r.first).forEach(function (k) { st.zone({ id: 'slot' + k, x: SX[k] - 11.500, y: 30, w: 23, h: 24, look: 'ghost', layout: 'free', label: 'The ' + kinds[k] + ' place', showLabel: false, accepts: 'stone', onDrop: function (q) { q.home(); if (X.won() || !X.started()) return; X.act(function () { if (out) back(); var was = KIND.zero.line(r, d); put(q.value, k); d.moved = true; sound('chop'); fx.boom(st, 'dust', SX[k], 52, { n: 12 }); if (was.length + (r.loose ? 9 : 1) >= 3 && KIND.zero.line(r, d) !== was) { sound('pop'); [0, 1, 2].forEach(function (j) { if (d.at.indexOf(j) >= 0) fx.boom(st, 'spark', SX[j], 70, { n: 6, colors: [METAL[kinds[j]][0], '#ffffff'] }); }); } })(); } }).el.style.opacity = 0; });
        var pile = function (k, v, x, y, per) { var R = big[k], s = '', i; if (!k) for (i = 0; i < v; i++) s += coin('gold', x + (i - (v - 1) / 2) * Math.min(5, 8 / Math.max(1, v - 1)), y - R, R); else s = stack(kinds[k], v, x, y, R, per || (k === 1 ? 4 : 5)); return s; };
        var back = function () { out = false; gone = 0; shake = false; mood = 'calm'; w = { x: 13, y: 0, a: 0 }; };
        var paint = function () {
          d.at.forEach(function (k, i) { var p = k < 0 ? tr(i) : [SX[k], SY]; if (sp[i].homeX !== p[0] || sp[i].homeY !== p[1]) { sp[i].homeX = p[0]; sp[i].homeY = p[1]; sp[i].moveTo(p[0], p[1]); } });
          var s = '', g = P.grad(['#b9afd0', '#8f86ae']), line = r.two ? [0, 0, 0] : [0, 0, 0], names = X.teach >= 1 || X.help || X.won(), k; d.at.forEach(function (q, i) { if (q >= 0) line[q] = i < n ? +r.digits[i] : 0; });
          // the sign with three places, and the coins that each digit stands for
          s += g.def + D.rect(4, 27.600, 92, 55.500, g.url, 4, 'stroke="#6b628c" stroke-width=".9"'); for (k = 0; k < 3; k++) s += D.rect(SX[k] - 8, SY - 8.600, 16, 17.200, 'rgba(50,40,80,' + (k < r.first ? 0.16 : 0.42) + ')', 2.400) + D.rect(SX[k] - 13, 56.500, 26, 24.500, '#fff8e6', 2.200, 'stroke="' + METAL[kinds[k]][2] + '" stroke-width=".7"') + D.rect(SX[k] - 9, 51.800, 18, 5.200, METAL[kinds[k]][0], 1.900, 'stroke="' + METAL[kinds[k]][2] + '" stroke-width=".5"') + K.txt(SX[k], 55.700, kinds[k], 3.700, INK);
          if (!r.two) s += K.txt(SX[0], SY + 4.300, 0, 12, '#f4f0fb'); s += D.circ(38.500, SY + 6, 1.800, INK); for (k = 0; k < 3; k++) s += '<g ' + (shake && line[k] ? 'class="k-shake"' : '') + '>' + pile(k, line[k], SX[k], 79.800) + '</g>' + (line[k] || !names ? '' : d.at.indexOf(k) >= 0 || k < r.first ? K.txt(SX[k], 71, 'none', 4, '#a79fc4') : '');
          // the traveler with an open purse, and the troll
          var has = [0, 1, 2].filter(function (q) { return +r.want[q]; }); s += tray(115.500, 10) + '<g transform="translate(' + gone * 50 + ' 0)" opacity="' + (1 - gone) + '">' + D.path('M4 87q-4 15 5 17.500h28q9 -2.500 5 -17.500z', '#b5566a', 'stroke="#6a2436" stroke-width=".8"') + D.path('M6.500 90.500q16.500 3 33 0 1.500 9 -3.500 12h-26q-5 -3 -3.500 -12z', '#ffeacb') + D.path('M4 87q19 5 38 0', 'none', 'stroke="#ffd98a" stroke-width="1.300"') + D.circ(4, 87, 1.300, '#ffd98a') + D.circ(42, 87, 1.300, '#ffd98a'); has.forEach(function (q, j) { s += pile(q, +r.want[q], 23 + (j - (has.length - 1) / 2) * 19, 103.200, q === 1 ? 3 : 0); }); s += '</g>' + D.pic(r.who, w.x, 109.500 + w.y, 13.500, 'transform="rotate(' + w.a + ' ' + w.x + ' ' + (109.500 + w.y) + ')"');
          V.set(s + troll(86, 118.500, 0.880, mood, { hat: X.pick(), look: -1 }));
        };
        return { draw: paint,
          point: function () { if (!X.help && (d.moved || !X.teach)) return null; var i = r.want.lastIndexOf('0'); return d.at[n] === i ? null : d.at[n] < 0 ? [61, 113] : [SX[d.at[n]] + 3, SY + 6]; },
          miss: function () { var a = +KIND.zero.line(r, d), b = +r.want; out = true; shake = true; if (a > b) { mood = 'hmm'; X.say('Too much! ' + name(X.G) + ' cannot pay that.'); fx.shake(st, 0.7); w.a = -12; } else { mood = 'wow'; X.say('Too cheap! The full purse tips ' + name(X.G) + ' over.'); tween(X, 700, function (k) { w.a = 170 * k; w.y = 3 * k; paint(); }, function () { fx.boom(st, 'splash', 13, 114, { n: 40, size: 1.200 }); }); } X.later(5000, function () { back(); X.say(X.askFor()); }); },
          win: function () { mood = 'yay'; X.memo.over = X.memo.over || []; if (X.memo.over.length < 5) X.memo.over.push(r.who); tween(X, 900, function (k) { gone = k; w.x = 13 + 54 * k; w.y = -Math.abs(Math.sin(k * 12.600)) * 4; paint(); }, function () { fx.boom(st, 'coin', 78, 104, { n: 16 }); fx.boom(st, 'confetti', 50, 60, { n: 40 }); }); } };
      }
    }
  };

  S.shell.add('tolltroll', function (spec) {
    var of = function (G) { return KIND[G.r.kind]; };
    return K.build('tolltroll', spec, {
      picks: ['👑', '🎩', '🧢', '🎀', '🌸', '🍄'], pickKey: 'hats', pickLabel: 'The troll wears this', lines: ['Pick a hat for the troll!', 'Tickle the troll 3 times!'], intro: 'Pick a hat for the troll. Then tickle him!',
      host: '🧌', hostLabel: 'The troll', emoji: '🧌', done: 'Everybody is over the bridge!', last: 'Last one. You can do it!', askSize: 4.050, cheerAt: [50, 46],
      read: function (o, nm) { var no = function (t) { fail('tolltroll', nm + ' ' + t); }, k = KIND[o.kind], r; if (!k) no('needs `kind`: pour, tag or zero'); r = k.read(o, no); r.kind = o.kind; r.sort = o.kind + (r.silver ? ' silver' : r.start ? ' start' : r.loose ? ' loose' : r.two ? ' two' : ''); r.who = o.who || '🐐'; return r; },
      like: function (r) { return r.sort; },
      data: function (G) { return of(G).data(G.r); }, say: function (G) { return of(G).say(G.r); }, ask: function (G) { return of(G).ask(G.r, G); }, action: function (G) { return of(G).action; }, win: function (G) { return of(G).win(G.r); }, why: function (G) { return of(G).why(G.r); }, tell: function (G, d) { return of(G).tell(G.r, d); },
      how: function (G) { return of(G).how(G.r); }, lesson: function (G) { return of(G).lesson(G.r); }, steps: function (G, slip) { return of(G).steps(G.r, slip); }, check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready(r, d); },
      scene: function (X) {
        var V = K.view(X, 0, 24, 100, 100, 3), H = KIND[X.r.kind].scene(X, V), win = H.win, toy = function (m) { return '<svg viewBox="-22 -46 44 48" style="pointer-events:none;width:100%;height:100%;overflow:visible">' + troll(0, 0, 1, m, { hat: X.pick() }) + '</svg>'; };
        X.play({ html: toy('calm'), w: 48, h: 52, x: 50, y: 70, label: 'The troll', hand: [58, 78], onTap: function (k, s) { s.set({ html: toy(k % 2 ? 'wow' : 'yay'), w: 48, h: 52 }); sound('toot'); fx.boom(X.stage, 'coin', 50, 66, { n: 6 + k * 6 }); fx.punch(X.stage, 50, 70, 1.030); } });
        var V0 = K.view(X, 0, 24, 100, 100, 3, true), draw = H.draw; H.draw = function () { V0.set(X.step() === 0 ? troll(50, 94, 1.150, 'calm', {}) + D.oval(50, 94.500, 22, 2, '#ffffff', 'opacity=".3"') : ''); draw(); };
        H.picked = function () { var s = X.stage.sprites.play; if (s) s.set({ html: toy('calm'), w: 48, h: 52 }); };
        H.win = function () { win(); if (X.solo) fx.finale(X, ['#ffc93c', '#cfd9e6', '#e08a55', '#7eb04a']); };
        return H;
      }
    });
  });
})();
