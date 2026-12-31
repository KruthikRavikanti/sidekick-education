/* Sidekick game shell: cheesetoes. Cheese Toes: monsters whose toes smell of cheese. A big monster has TEN toes, a tot has ONE toe. So 34 toes are 3 big ones and 4 tots,
   and you can see that the 3 is worth thirty. It sits on core.js, look.js, pieces.js. Adding within 100 with tens and ones, no new ten.
     kind: 'fish', a: 34, b: 5          34 toes hang in the pool, 5 more hop in. Sweep in one fish for each toe: a swarm of ten or a single fish. Every fish nibbles one toe clean.
                                        The trap makes itself: 3 + 4 + 5 = 12, one fish for each GUEST. A toe without a fish? The mice come and lay the table.
     kind: 'fish', a: 42, b: 6, steam: true     the first ones sit in thick steam, only the sign says 42. After a miss the steam blows off
     kind: 'fish', a: 3, b: 35          the tots are in first. One of a, b is under ten; at most 79 toes and 9 tots in all
     kind: 'raft', a: 34, b: 20         pull an air raft open: every row has ten holes, one for each toe. The trap makes itself: 50, the tots are forgotten and float after on a slice of cheese.
                                        An empty hole is a fountain. One of a, b is a full ten (20, 30 ...), at most 99 toes
     kind: 'raft', a: 45, b: 30, huts: true     everybody still changes in the huts, only the signs say how many toes. After a miss the doors open
   Round keys: kind and its keys; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), hats (six emoji), place ('pool' | 'lake'), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#33264a', PLACE = 'pool', heads = 0;
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, some = function (n, a, b) { return n + ' ' + (n === 1 ? a : b || a + 's'); };
  var tween = function (X, ms, fn, then) { var t0 = 0, dead = false; if (fx.calm) { fn(1); if (then) then(); return function () {}; } var go = function (t) { if (dead || !X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(go); else if (then) then(); }; window.requestAnimationFrame(go); return function () { dead = true; }; };
  var BIG = ['#8f6fe0', '#f0803c', '#3fae86', '#e2588c', '#4b8fe2', '#c9a02c', '#a862c9'], TOT = ['#39b8c9', '#ff9ab8'];   // tots of the first group, tots who come later

  // ---- one toe, hanging down from (x, y). It is cheese until a fish has been there
  var toe = function (x, y, r, clean, c) { return clean ? D.oval(x, y, r, r * 1.35, P.light(c, 0.45)) + D.oval(x, y + r * 0.55, r * 0.62, r * 0.55, '#ffffff', 'opacity=".9"') : D.oval(x, y, r, r * 1.35, '#ffd12e', 'stroke="#d99a10" stroke-width="' + (r * 0.16).toFixed(2) + '"') + D.circ(x - r * 0.3, y - r * 0.2, r * 0.27, '#e8a81c') + D.circ(x + r * 0.32, y + r * 0.45, r * 0.2, '#e8a81c'); };
  // the ten toes of a big one that sits at (x, y): two feet, five toes on each
  var toeX = function (i) { return i < 5 ? -5.500 + (i - 2) * 2.150 : 5.500 + (i - 7) * 2.150; }, TOEY = 9.600;
  var eyes = function (y, k, mood, one) { return (one ? [0] : [-2.700 * k, 2.700 * k]).map(function (e) { var r = (one ? 2.300 : 2) * k; return mood === 'yay' ? D.path('M' + (e - r * 0.8) + ' ' + (y + 0.2) + 'q' + r * 0.8 + ' ' + -r * 1.2 + ' ' + r * 1.6 + ' 0', 'none', 'stroke="' + INK + '" stroke-width="' + 0.7 * k + '"') : D.circ(e, y, r, '#ffffff') + D.circ(e, y + r * 0.15, mood === 'yuck' ? r * 0.3 : r * 0.52, INK) + D.circ(e + r * 0.2, y - r * 0.12, r * 0.18, '#ffffff'); }).join(''); };
  var mouth = function (y, k, mood) { return mood === 'yay' ? D.path('M' + -2.600 * k + ' ' + y + 'h' + 5.200 * k + 'q-.5 ' + 3.300 * k + ' ' + -2.600 * k + ' ' + 3.300 * k + 't' + -2.600 * k + ' ' + -3.300 * k + 'z', '#7a2444') + D.oval(0, y + 2.300 * k, 1.300 * k, 0.8 * k, '#ff8fa8') : mood === 'yuck' ? D.path('M' + -2 * k + ' ' + (y + 1.200 * k) + 'q1 -1.400 2 0t2 0', 'none', 'stroke="' + INK + '" stroke-width="' + 0.65 * k + '"') : D.path('M' + -2 * k + ' ' + y + 'q' + 2 * k + ' ' + 1.800 * k + ' ' + 4 * k + ' 0', 'none', 'stroke="' + INK + '" stroke-width="' + 0.65 * k + '"'); };
  // a big monster on a ledge at y: 22 wide, its head 15 above and its toes 10 below. clean(i) says which toes are done
  var big = function (x, y, s, c, mood, o) {
    o = o || {}; var g = P.grad([P.light(c, 0.35), c, P.dark(c, 0.15)], 'ball'), t = g.def, i, horn = P.light(c, 0.7);
    if (!o.noLegs) t += D.rect(-8, -2, 5.200, 9, P.dark(c, 0.1), 2.400) + D.rect(2.800, -2, 5.200, 9, P.dark(c, 0.1), 2.400) + D.rect(-11, 5, 11, 4.200, c, 2.100) + D.rect(0, 5, 11, 4.200, c, 2.100);
    if (!o.noLegs) for (i = 0; i < 10; i++) t += toe(toeX(i), TOEY, 1.020, o.clean && o.clean(i), c);
    t += D.path('M-5.500 -12.500q-3.500 -1.500 -3 -5 2.500 .5 5 3.500zM5.500 -12.500q3.500 -1.500 3 -5 -2.500 .5 -5 3.500z', horn) + D.path('M-8.500 .5q-2 -15.500 8.500 -15.500t8.500 15.500q-8.500 2 -17 0z', g.url) + D.oval(0, -2.800, 4.600, 3.200, P.light(c, 0.45), 'opacity=".75"') + D.oval(-7.800, -1.500, 1.900, 2.800, c) + D.oval(7.800, -1.500, 1.900, 2.800, c);
    return P.at(x, y, s, t + eyes(-10, 1, mood) + mouth(-6.800, 0.9, mood) + (o.hat ? D.pic(o.hat, 0, -17, 7) : ''), o.more);
  };
  // a tot: one eye, one leg, ONE toe. 6 wide, head 7 above the ledge, the toe 6 below
  var tot = function (x, y, s, c, mood, o) { o = o || {}; var g = P.grad([P.light(c, 0.4), c], 'ball'); return P.at(x, y, s, g.def + (o.noLegs ? '' : D.rect(-0.9, -1, 1.800, 5.500, P.dark(c, 0.12), 0.9) + toe(0, 5.400, 1.550, o.clean, c)) + D.line(0, -6.500, 0.6, -8.600, c, 0.6) + D.circ(0.7, -8.900, 0.8, '#ffd12e') + D.path('M-3.200 .3q-.9 -7 3.200 -7t3.200 7q-3.200 1 -6.400 0z', g.url) + eyes(-4, 0.78, mood, true) + mouth(-1.700, 0.42, mood), o.more); };
  var fork = function (x, y) { return D.path('M' + x + ' ' + y + 'v7M' + (x - 1) + ' ' + (y - 1.500) + 'v1.500q0 1 1 1t1 -1v-1.500M' + x + ' ' + (y - 1.500) + 'v2.500', 'none', 'stroke="#fffaf0" stroke-width=".65"'); };
  // a fish that looks up. a: turned by so many degrees
  var fish = function (x, y, s, a, c) { return P.at(x, y, s, '<g transform="rotate(' + (a || 0) + ')">' + D.path('M0 1.300l-1.500 2q1.500 -.6 3 0z', '#e2571f') + D.path('M0 -2.300q2.200 2.400 0 4.300 -2.200 -1.900 0 -4.300z', c || '#ff7a3d') + D.path('M-1 .4q1 .8 2 0', 'none', 'stroke="#ffffff" stroke-width=".45"') + D.circ(-0.45, -0.9, 0.33, '#ffffff') + D.circ(0.45, -0.9, 0.33, '#ffffff') + D.circ(-0.45, -0.95, 0.17, INK) + D.circ(0.45, -0.95, 0.17, INK) + '</g>'); };
  // ten little fish that swim as ONE big fish, 16 wide
  var TEN = [[6.600, 0], [3.300, -2.500], [3.300, 2.500], [0, -3.900], [0, 0], [0, 3.900], [-3.300, -2], [-3.300, 2], [-6.900, -3.300], [-6.900, 3.300]];
  var swarm = function (x, y, s, more) { return P.at(x, y, s, '<g ' + (more || '') + '>' + D.path('M9.500 0Q4 -7.500 -4 -4.300L-9.500 -6.300 -7.500 0 -9.500 6.300 -4 4.300Q4 7.500 9.500 0z', '#ffffff', 'opacity=".28"') + TEN.map(function (q) { return fish(q[0], q[1], 1.080, 90); }).join('') + '</g>'); };

  K.look('cheesetoes', { world: 'none|none|0||bubble|2', host: '👾', fx: 'splash', face: function (mood) { var id = 'chf' + (heads += 1); return '<clipPath id="' + id + '"><circle cx="50" cy="50" r="47"/></clipPath><circle cx="50" cy="50" r="47" fill="#ffe3ef"/><g clip-path="url(#' + id + ')">' + big(50, 92, 4.600, BIG[0], mood === 'yay' ? 'yay' : mood === 'oh' ? 'yuck' : 'calm', { noLegs: true }) + '</g><circle cx="50" cy="50" r="47" fill="none" stroke="#ffffff" stroke-width="4"/>'; }, art: function (p) {
    var T = p.T, t = p.top + 26, g = P.grad(['#ffb3c9', '#ffd2bf', '#fff0cf']), s = g.def + D.rect(0, 0, 100, T, g.url), i, w;
    s += P.sun(84, 14, 4.500, '#ff9f6b') + P.mountain(18, t + 16, 56, 26, '#b99ad6') + P.mountain(62, t + 16, 60, 20, '#d3a5cf') + P.cloud(36, 10, 0.8) + P.cloud(66, 18, 0.6);
    if (PLACE === 'lake') {
      w = P.grad(['#59cfd0', '#1f9fb4', '#157f9c']); s += w.def + D.rect(0, t + 15, 100, 3, '#7cbf6c') + D.rect(0, t + 17.500, 100, T, w.url); for (i = 0; i < 16; i++) s += D.path('M' + ((i * 29) % 96) + ' ' + (t + 24 + (i * 17) % 74) + 'q2 -1.200 4 0t4 0', 'none', 'stroke="#ffffff" stroke-width=".5" opacity=".35"');
      return s + P.pine(4, t + 16, 0.9, '#4f9f86') + P.pine(95, t + 16, 1, '#4f9f86');
    }
    // two stone basins, one above the other, like steps in a hot spring. Then the brook with the fish
    var stone = P.grad(['#f3e4ef', '#cfb4d2']), wa = P.grad(['#8ee9e0', '#3fc0c6']), wb = P.grad(['#5fd8d4', '#1fa3b5']), br = P.grad(['#3a86c8', '#2a62a4']);
    s += stone.def + wa.def + wb.def + br.def + D.rect(0, t + 12, 100, T, '#8fce7e') + P.bush(5, t + 13, 0.9, '#6cbf6a') + P.bush(94, t + 13, 1, '#6cbf6a');
    s += D.rect(1, t + 10, 98, 15.500, stone.url, 3) + D.rect(3, t + 14, 94, 9.500, wa.url, 2) + D.rect(0, t + 34, 100, 36, stone.url, 3) + D.rect(2.500, t + 38.500, 95, 29.500, wb.url, 3);
    for (i = 0; i < 9; i++) s += D.path('M' + (6 + i * 10.500) + ' ' + (t + 40.500 + i % 2) + 'q1.600 -1 3.200 0t3.200 0', 'none', 'stroke="#ffffff" stroke-width=".5" opacity=".6"');
    s += D.rect(0, t + 69.500, 100, 27, br.url) + D.rect(0, t + 69, 100, 1.800, '#ffffff', 0.8, 'opacity=".55"'); for (i = 0; i < 8; i++) s += D.path('M' + (i * 13) + ' ' + (t + 74 + (i * 7) % 19) + 'q3 -1.300 6 0', 'none', 'stroke="#ffffff" stroke-width=".5" opacity=".3"');
    return s + D.rect(0, t + 96, 100, T, '#8fce7e') + P.grass(0, t + 97, 100, '#6cb961', 40);
  } });

  var parts = function (o) { return { t: Math.floor(o.a / 10) + Math.floor(o.b / 10), o: o.a % 10 + o.b % 10, n: o.a + o.b }; };
  var KIND = {
    // ------------------------------------------------------------------ one fish for each TOE, not one for each guest
    fish: {
      read: function (o, no) { if (!int(o.a, 1, 78) || !int(o.b, 1, 78) || (o.a > 9) === (o.b > 9)) no('needs `a` and `b`, one of them under ten'); var q = parts(o); if (q.n > 79 || q.o > 9) no('goes up to 79 toes and 9 tots, with no new ten'); if (q.t < 2) no('needs at least 2 big ones'); return { a: o.a, b: o.b, t: q.t, o: q.o, n: q.n, each: q.t + q.o, steam: !!o.steam, sort: o.a < 10 ? 'late' : o.steam ? 'steam' : 'see' }; },
      data: function () { return { t: 0, o: 0, log: [] }; }, height: 124, action: 'Nibble!',
      say: function () { return 'Sweep fish out of the brook and into the pool. One fish for each toe!'; },
      ask: function (r) { return r.a + ' toes are in the pool. ' + r.b + ' more hop in. One fish for each toe!'; },
      win: function (r) { return r.a + ' + ' + r.b + ' = ' + r.n + '. Every toe is clean!'; },
      why: function () { return 'That is one fish for each guest. But a big one has ten toes!'; },
      tell: function (r, d) { var f = d.t * 10 + d.o; return f === r.each ? null : f < r.n ? (d.t >= r.t ? 'The big ones are clean. Count the tots again: one toe each.' : 'Some toes got no fish. Count ten for each big one.') : 'More fish than toes. Ten for a big one, one for a tot.'; },
      how: function () { return ['Sweep one fish, or a swarm of ten.', { at: 1, say: 'Every fish wants one toe.' }]; },
      lesson: function (r) { return [some(r.t, 'big one') + ', ten toes each. That is ' + r.t * 10 + '.', { at: r.t, say: some(r.o, 'tot') + ', one toe each. That is ' + r.o + ' more.' }, { at: r.t + r.o, say: r.a + ' + ' + r.b + ' = ' + r.n + '.' }]; },
      steps: function (r, slip) { return slip ? [{ tap: 'one', times: r.each }] : [{ tap: 'ten', times: r.t }].concat(r.o ? [{ tap: 'one', times: r.o }] : []); },
      check: function (r, d) { return d.t * 10 + d.o === r.n; }, trap: function (r, d) { return d.t * 10 + d.o === r.each; }, ready: function (r, d) { return d.t + d.o > 0; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, LY = 36.500, BY = 62, mood = 'calm', go = 0, plan = null, stop = null, clear = false, fresh = !X.gate, i, bs = Math.min(1, 95 / r.t / 22.500), MAX = r.t > 4 ? 8 : 5;   // five and more big ones sit closer and are smaller
        var bx = function (i) { return 50 + (i - (r.t - 1) / 2) * Math.min(24, 94 / r.t); }, tx = function (i) { return 50 + (i - (r.o - 1) / 2) * Math.min(11, 90 / Math.max(1, r.o)); }, oldBig = Math.floor(r.a / 10), oldTot = r.a % 10;
        var spots = []; for (i = 0; i < r.t * 10; i++) spots.push([bx(Math.floor(i / 10)) + toeX(i % 10) * bs, BY + (TOEY + 3.300) * bs]); for (i = 0; i < r.o; i++) spots.push([tx(i), LY + 5.400 + 3.900]);
        var wt = function (i) { return MAX > 5 ? [7.500 + i * 12, 88.500] : [12 + i * 19, 88.500]; }, ws = MAX > 5 ? 0.640 : 1, wo = function (i) { return [5 + i * 5.900, 80.500]; }, total = function () { return d.t * 10 + d.o; };
        var back = function () { if (stop) stop(); stop = null; go = 0; plan = null; mood = 'calm'; };
        // who swims where: a swarm goes to a big one, a single fish to a tot first. As many fish as guests? Then everybody gets one
        var match = function () {
          var free = spots.map(function (q, i) { return i; }), out = [], k, j, from, take = function (list, at) { var i = list.length ? list[0] : -1; if (i >= 0) free.splice(free.indexOf(i), 1); out.push({ from: at, to: i }); };
          var bigs = function () { return free.filter(function (i) { return i < r.t * 10; }); }, tots = function () { return free.filter(function (i) { return i >= r.t * 10; }); }, all = []; for (k = 0; k < d.t; k++) for (j = 0; j < 10; j++) all.push([wt(k)[0] + TEN[j][0] * ws, wt(k)[1] + TEN[j][1] * ws, 1]); for (k = 0; k < d.o; k++) all.push(wo(k).concat([0]));
          if (all.length === r.each && r.each !== r.n) { all.forEach(function (q, i) { take([i < r.t ? i * 10 + 2 : r.t * 10 + i - r.t], q); }); return out; }
          for (k = 0; k < all.length; k++) { from = all[k]; take(from[2] ? bigs().concat(tots()) : tots().concat(bigs()), from); } return out;
        };
        var into = function (f, id, n, cap, e) { return function () { if (go) back(); if (d[f] >= cap) { sound('no'); X.say(n === 10 ? 'All the swarms are in the pool.' : 'All the single fish are in. Is there a swarm?'); return; } var to = (f === 't' ? wt : wo)(d[f]), at = FL[f].at || [f === 't' ? 24 : 62, 108]; d[f] += 1; d.log.push(f); d.moved = true; sound(n === 10 ? 'ding' : 'pop'); fx.fly(st, '', at, to, { html: e, size: n === 10 ? 17 : 7, ms: 380, high: 10 }); fx.boom(st, 'splash', to[0], to[1], { n: n === 10 ? 16 : 7, size: 0.6 }); fx.note(st, to[0], to[1] - 6, '+' + n, '#ffffff'); }; };
        var FL = {}, svg = function (b, e) { return '<svg viewBox="' + b + '" style="width:100%;height:100%;overflow:visible">' + e + '</svg>'; };
        K.hot(X, 'ten', 24, 108, 9.600, 9.600, 'A swarm of ten fish', into('t', 'ten', 10, MAX, svg('-10 -10 20 20', swarm(0, 0, 1)))); K.hot(X, 'one', 62, 108, 9.600, 9.600, 'One fish', into('o', 'one', 1, 16, svg('-4 -4 8 8', fish(0, 0, 1.300, 0))));
        X.key('undo', '↩', 92, 14, false, 'The last fish swims back', function () { var q = d.log.pop(); if (!q) { sound('no'); return; } if (go) back(); d[q] -= 1; d.moved = d.log.length > 0; sound('tick'); }, 6, 109, 12);
        FL.t = K.flock(X, 'ten', [1, 101, 40, 18], 5, { r: 10.500 }); FL.o = K.flock(X, 'one', [43, 101, 40, 18], 16, { r: 6 });
        var fog = function () { return r.steam && !X.help && !clear && !X.won() && !X.demo; };
        var paint = function () {
          if (d.moved || go || X.demo) fresh = false; var s = '', i, k, c, e, hide = fog(), done = {}, q, hop = fresh && !fx.calm; k = go < 1 ? go * go * (3 - 2 * go) : 1; if (plan && go >= 1) plan.forEach(function (p) { if (p.to >= 0) done[p.to] = true; });
          var pop = function (late, n) { return hop && late ? 'class="k-fall" style="animation-delay:' + (0.25 + n * 0.16).toFixed(2) + 's"' : ''; }, sour = function (a, b) { if (mood !== 'miss') return mood; for (var j = a; j < b; j++) if (!done[j]) return 'yuck'; return 'yay'; };
          // the upper basin: tots. They are painted last, so that no hat hides a toe
          var up = ''; for (i = 0; i < r.o; i++) { if (hide && i < oldTot) continue; up += '<g ' + pop(i >= oldTot, i - oldTot) + '>' + (i >= oldTot ? D.oval(tx(i), LY - 0.4, 4.200, 1.600, '#ffffff') + D.oval(tx(i), LY - 0.4, 4.200, 1.600, 'none', 'stroke="#ff5d73" stroke-width="1" stroke-dasharray="1.500 1.500"') : '') + tot(tx(i), LY, 1, TOT[i >= oldTot ? 1 : 0], sour(r.t * 10 + i, r.t * 10 + i + 1), { clean: done[r.t * 10 + i] }) + '</g>'; }
          // the lower basin: big ones
          for (i = 0; i < r.t; i++) if (!hide || i >= oldBig) s += '<g ' + pop(i >= oldBig, i) + '>' + big(bx(i), BY, bs, BIG[(i + X.index * 2) % BIG.length], sour(i * 10, i * 10 + 10), { hat: i ? null : X.pick(), clean: (function (b) { return function (j) { return done[b * 10 + j]; }; })(i) }) + '</g>';
          s += up;
          if (hide) { for (i = 0; i < 11; i++) s += P.cloud(4 + i * 9.200, 58 + (i % 3) * 5, 1.350, '#ffffff', 'opacity=".96"'); for (i = 0; i < oldTot; i++) s += P.cloud(tx(i), 37 + (i % 2) * 2, 0.8, '#ffffff', 'opacity=".97"'); s += P.plank(50, 62, 32, 9, r.a + ' toes', 6.200); }
          if (X.help || X.demo || X.won()) { for (i = 0; i < r.t; i++) s += P.plank(bx(i), BY - 1, Math.min(9, 12 * bs), 4.800, '10', 3.700); for (i = 0; i < r.o; i++) s += K.txt(tx(i), LY - 10.300, i + 1, 3.600, '#8a3f6a'); }
          // the fish: they wait in the pool, then everyone looks for a toe
          if (!plan) { for (i = 0; i < d.t; i++) s += swarm(wt(i)[0], wt(i)[1], ws, 'class="k-bob" style="animation-delay:-' + i * 0.4 + 's"'); for (i = 0; i < d.o; i++) s += fish(wo(i)[0], wo(i)[1], 1.250, 0); }
          else plan.forEach(function (p, j) { var to = p.to >= 0 ? spots[p.to] : [8 + (j * 13) % 86, 50 - (j % 3) * 5]; q = [p.from[0] + (to[0] - p.from[0]) * k, p.from[1] + (to[1] - p.from[1]) * k]; c = Math.sin(k * Math.PI) * (j % 2 ? 9 : -9); s += fish(q[0] + c, q[1], p.to >= 0 ? (p.to < r.t * 10 ? 0.9 * Math.max(0.650, bs) : 1.150) : 1.500, p.to < 0 && k > 0.9 ? 180 : p.from[2] ? 90 * (1 - k) : 0); });
          // mice love cheese: they come to the toes that have no fish
          if (mood === 'miss' && go >= 1) { for (i = 0; i < r.t; i++) { e = 0; for (c = 0; c < 10; c++) if (!done[i * 10 + c]) e += 1; if (e) s += [-5.500 * bs, 5.500 * bs].slice(0, e > 3 && bs > 0.8 ? 2 : 1).map(function (dx) { return '<g class="k-pop">' + D.pic('🐭', bx(i) + dx, 82, 8 * Math.max(0.800, bs)) + fork(bx(i) + dx + 4.800, 80) + '</g>'; }).join(''); } for (i = 0; i < r.o; i++) if (!done[r.t * 10 + i]) s += D.pic('🐭', tx(i) + 2.800, LY + 11, 5.500, 'class="k-pop"'); }
          // the brook, full of fish who want to come. Who is in the pool is not in the brook any more
          FL.t.sync(Math.min(5, MAX - d.t)); FL.o.sync(16 - d.o);
          if (d.t < MAX) FL.t.list().forEach(function (a) { s += swarm(a[0], a[1], 0.8, 'class="k-bob" style="animation-delay:-' + a[2] * 0.5 + 's"'); }); if (d.o < 16) FL.o.list().forEach(function (a) { s += '<g class="k-bob" style="animation-delay:-' + a[2] * 0.31 + 's">' + fish(a[0], a[1], 1.450, 20 - a[2] % 5 * 10) + '</g>'; });
          s += P.plank(20, 97.500, 24, 5.400, 'ten', 4) + P.plank(63, 97.500, 24, 5.400, 'one', 4) + D.rect(38, 94, 13.500, 7, '#ffffff', 3, 'stroke="#2a62a4" stroke-width=".7"') + K.txt(44.700, 99.300, total(), 5.200, '#2a62a4');
          V.set(s);
        };
        if (fresh) X.sk.after(2600, function () { fresh = false; });
        return { draw: paint, begin: function () { fresh = true; X.sk.after(2600, function () { fresh = false; }); },
          point: function () { if (!X.help) return X.teach >= 1 && !d.moved ? [48, 112] : null; if (go) return null; var a; if (d.t > r.t || d.o > r.o && d.t === r.t) return [94, 114]; if (d.t < r.t) { a = FL.t.list()[0]; return a ? [a[0] + 3, a[1] + 4] : null; } if (d.o < r.o) { a = FL.o.list()[0]; return a ? [a[0] + 2, a[1] + 3] : null; } return null; },
          miss: function () { var f = total(), each = f === r.each; clear = true; plan = match(); mood = 'calm'; X.say(each ? 'One fish for each guest: only ' + f + ' clean toes!' : f < r.n ? f + ' fish, ' + f + ' clean toes. The rest still smell of cheese!' : 'Too many fish! ' + some(f - r.n, 'fish', 'fish') + ' found no toe.'); stop = tween(X, 1000, function (k) { go = Math.max(0.01, k); if (k === 1) mood = 'miss'; paint(); }, function () { if (f < r.n) { sound('toot'); fx.shake(st, 0.8); } else fx.boom(st, 'splash', 50, 48, { n: 26 }); }); X.later(6200, function () { back(); X.say(X.askFor()); }); },
          win: function () { clear = true; plan = match(); X.say('Hihihi! That tickles!'); tween(X, 900, function (k) { go = Math.max(0.01, k); if (k === 1) mood = 'yay'; paint(); }, function () { fx.shake(st, 0.7); for (var i = 0; i < r.t; i++) (function (i) { X.sk.after(i * 170, function () { fx.boom(st, 'star', bx(i), 72, { n: 10 }); fx.note(st, bx(i), 46, ['Hihi!', 'Haha!', 'Hoho!', 'Hehe!'][i % 4], '#ffffff'); }); })(i); fx.boom(st, 'bubble', 50, 74, { n: 24 }); }); } };
      }
    },
    // ------------------------------------------------------------------ an air raft with one hole for each toe. A row has ten holes
    raft: {
      read: function (o, no) { if (!int(o.a, 10, 89) || !int(o.b, 10, 89) || (o.a % 10 === 0) === (o.b % 10 === 0)) no('needs `a` and `b`, one of them a full ten'); var q = parts(o); if (q.n > 99) no('goes up to 99 toes'); return { a: o.a, b: o.b, t: q.t, o: q.o, n: q.n, huts: !!o.huts, sort: (o.huts ? 'huts' : 'see') + (o.a % 10 ? '' : ' late') }; },
      data: function () { return { n: 0 }; }, height: 120, action: 'All aboard!',
      say: function () { return 'Pull the raft open with your finger. One hole for each toe!'; },
      ask: function (r) { return r.a + ' toes want a ride. ' + r.b + ' more come. How many holes?'; },
      win: function (r) { return r.a + ' + ' + r.b + ' = ' + r.n + '. Everybody hangs their toes in!'; },
      why: function (r) { var a = r.a % 10 ? r.a : r.b; return a + ' is ' + (a - a % 10) + ' and ' + a % 10 + '. ' + (r.o === 1 ? 'The tot wants' : 'The ' + r.o + ' tots want') + ' a hole too!'; },
      tell: function (r, d) { return d.n === r.t * 10 ? null : d.n < r.n ? 'Not enough holes yet. Ten for a big one, one for a tot.' : 'Too many holes. Ten for a big one, one for a tot.'; },
      how: function () { return ['A big one needs a row of ten holes.', { at: 1, say: 'A tot needs one hole.' }]; },
      lesson: function (r) { return ['Count the big ones: ' + Math.floor(r.a / 10) + ' and ' + Math.floor(r.b / 10) + '. That is ' + r.t + ' rows of ten.', { at: r.t, say: (r.o === 1 ? 'And 1 tot has' : 'And ' + r.o + ' tots have') + ' one toe each. Do not forget them!' }, { at: r.t + r.o, say: r.a + ' + ' + r.b + ' = ' + r.n + '.' }]; },
      steps: function (r, slip) { return [{ tap: 'p10', times: r.t }].concat(slip ? [] : [{ tap: 'p1', times: r.o }]); },
      check: function (r, d) { return d.n === r.n; }, trap: function (r, d) { return d.n === r.t * 10; }, ready: function (r, d) { return d.n > 0; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, X0 = 7, CW = 8.600, Y0 = 53, ROWS = r.n > 80 ? 10 : 8, CH = 47.200 / ROWS, cap = ROWS * 10 + 10, mood = 'calm', go = 0, stop = null, last = 0, drift = 0;
        var at = function (i) { return [X0 + (i % 10 + 0.5) * CW, Y0 + (Math.floor(i / 10) + 0.5) * CH]; }, back = function () { if (stop) stop(); stop = null; go = 0; mood = 'calm'; };
        var put = function (v) { if (go) back(); if (v < 0 || v > cap - 10) { sound('no'); return; } if (v === d.n) return; last = v > d.n ? v - d.n : 0; d.n = v; d.moved = v > 0; sound(last >= 10 ? 'ding' : last ? 'pop' : 'tick'); }, add = function (k) { return function () { put(d.n + k); }; };
        X.key('m10', '− 10', 13, 22, false, 'Ten holes less', add(-10), 5, 110, 11.500); X.key('m1', '− 1', 37.500, 22, false, 'One hole less', add(-1), 5, 110, 11.500); X.key('p1', '+ 1', 62.500, 22, true, 'One more hole', add(1), 5, 110, 11.500); X.key('p10', '+ 10', 87, 22, true, 'Ten more holes', add(10), 5, 110, 11.500);
        K.touch(st, { x: 1, y: 50, w: 98, h: 52.500, z: 11, dir: 'h', on: function () { return X.started() && !X.won(); }, value: function () { return d.n; }, at: function () { if (go) return null; var q = d.n ? at(d.n - 1) : [X0, Y0 + CH / 2]; return [Math.min(96, q[0] + CW * 0.55), q[1]]; },
          want: function (x, y) { var row = Math.max(0, Math.min(ROWS - 1, Math.floor((y - Y0) / CH))), col = Math.max(0, Math.min(10, Math.round((x - X0) / CW))); return y < Y0 - 1 ? 0 : row * 10 + col; }, set: function (v) { put(v); X.say(X.askFor()); X.draw(); st.changed(); } });
        var open = function () { return !r.huts || X.help || X.demo || X.won() || go > 0; };
        // who gets which holes: big ones take a row, tots a hole. aboard(n) says how many of each fit
        var seat = function () { var b = Math.min(r.t, Math.floor(d.n / 10)), o = Math.min(r.o, d.n - b * 10); return { b: b, o: o, empty: d.n - b * 10 - o }; };
        var group = function (x, n, from, who, gone) {   // the guests of one group, standing on the shore from x on. Returns [svg, width]
          var t = Math.floor(n / 10), o = n % 10, s = '', i, w = 8.200 * sq, v = 3.900 * sq; for (i = 0; i < t; i++) if (from + i >= gone.b) s += big(x + (i + 0.5) * w, 41.500, 0.5, BIG[(from + i + X.index) % BIG.length], go >= 1 ? 'yuck' : 'calm', { hat: from + i ? null : X.pick() }); for (i = 0; i < o; i++) if (i >= gone.o) s += tot(x + t * w + (i + 0.5) * v, 43.500, 0.62, TOT[who], 'calm'); return [s, t * w + o * v];
        }, wide = function (n) { return Math.floor(n / 10) * 8.200 + n % 10 * 3.900; }, sq = Math.min(1, 88 / (wide(r.a) + wide(r.b)));
        var hut = function (x, n, c) { return D.rect(x - 13, 29.500, 26, 17, c, 1.200) + [0, 1, 2, 3, 4].map(function (i) { return D.rect(x - 13 + i * 5.200, 29.500, 2.600, 17, '#ffffff', 0, 'opacity=".45"'); }).join('') + D.poly([[x - 15.500, 30.500], [x, 23.500], [x + 15.500, 30.500]], P.dark(c, 0.2)) + D.rect(x - 5, 34, 10, 12.500, P.dark(c, 0.35), 1) + D.oval(x, 36.700, 2.600, 1.300, '#ffe9a8') + D.circ(x - 1, 36.700, 0.5, INK) + D.circ(x + 1, 36.700, 0.5, INK); };
        var paint = function () {
          var s = '', i, q, n = d.n, S2 = seat(), on = go > 0 ? { b: S2.b, o: S2.b >= r.t ? r.o : S2.o } : { b: 0, o: 0 }, rows = Math.floor(n / 10), rest = n % 10, a0 = 4 + (88 - (wide(r.a) + wide(r.b)) * sq) / 4, x2 = 100 - a0 - wide(r.b) * sq, k;
          s += D.rect(0, 45.500, 100, 2.200, '#b98a5e', 1) + D.line(0, 46.200, 100, 46.200, '#e3bd8c', 0.6);
          if (open()) { var g1 = group(a0, r.a, 0, 0, on), g2 = group(x2, r.b, Math.floor(r.a / 10), 1, on), c1 = a0 + g1[1] / 2, c2 = x2 + g2[1] / 2; s += g1[0] + g2[0]; } else { c1 = 26; c2 = 74; s += hut(c1, r.a, '#ff7a90') + hut(c2, r.b, '#4aa5e8'); }
          s += P.plank(Math.max(14, c1), 48.200, 23, 5.600, r.a + ' toes', 4) + P.plank(Math.min(86, c2), 48.200, 23, 5.600, r.b + ' toes', 4) + (Math.min(86, c2) - Math.max(14, c1) > 32 ? K.txt((Math.max(14, c1) + Math.min(86, c2)) / 2, 50.300, '+', 6, '#ffffff') : '');
          // where the raft could go: rows of ten, very faint
          s += '<g transform="translate(0 ' + drift + ')">'; for (i = n; i < ROWS * 10; i++) { q = at(i); s += D.oval(q[0], q[1], 2, 1.400, 'none', 'stroke="#ffffff" stroke-width=".3" opacity=".3"'); }
          var g = P.grad(['#ffb199', '#ff7f73']), e = P.grad(['#ffe08a', '#ffc33d']); s += g.def + e.def;
          if (!n) s += D.rect(X0 - 5.500, Y0 - 0.6, 8, CH + 1.400, g.url, 3.400, 'stroke="#c9504f" stroke-width=".45"'); for (i = 0; i <= rows && i * 10 < n; i++) { k = Math.min(10, n - i * 10); s += D.rect(X0 - 1.500, Y0 + i * CH + 0.2, k * CW + 3, CH - 0.1, (i % 2 ? e : g).url, 2.800, 'stroke="#c9504f" stroke-width=".45"' + (i * 10 >= n - last && last && !fx.calm && !go ? ' class="k-pop"' : '')); }
          for (i = 0; i < n; i++) { q = at(i); s += D.oval(q[0], q[1], 2.700, 1.900, '#177f97') + D.oval(q[0], q[1] - 0.5, 2.200, 1.200, '#0f5f78'); }
          if (X.help || X.demo || X.won()) for (i = 0; i < rows; i++) s += K.txt(2.600, Y0 + i * CH + 4.200, '10', 3, '#ffffff');
          if (go > 0) {
            for (i = 0; i < S2.b; i++) if (go * (r.t + 1) > i) { q = [i % 2 ? 58.600 : 41.400, Y0 + (i + 0.5) * CH]; var c = BIG[(i + X.index) % BIG.length]; for (k = 0; k < 10; k++) s += toe(at(i * 10 + k)[0], q[1], 1.500, X.won(), c); s += big(q[0], q[1] + 2.200, 0.42, c, X.won() ? 'yay' : 'calm', { noLegs: true, hat: i ? null : X.pick() }); }
            for (i = 0; i < S2.o; i++) if (go * 10 > 5 + i / 2) { q = at(S2.b * 10 + i); s += tot(q[0], q[1] + 1.800, 0.8, TOT[i < r.a % 10 ? 0 : 1], X.won() ? 'yay' : 'calm', { noLegs: true }); }
            if (go >= 1) for (i = 0; i < S2.empty; i++) { q = at(n - 1 - i); s += '<g class="k-grow">' + D.path('M' + (q[0] - 1) + ' ' + q[1] + 'q-.5 -9 -3 -10.500M' + (q[0] + 1) + ' ' + q[1] + 'q.5 -9 3 -10.500M' + q[0] + ' ' + q[1] + 'v-12', 'none', 'stroke="#e6fbff" stroke-width="1.300"') + '</g>'; }
            // the forgotten tots float after on a slice of cheese
            if (go >= 1 && S2.o < r.o && S2.b >= r.t) { k = r.o - S2.o; q = Math.min(100, Y0 + Math.ceil(n / 10) * CH + 9); s += D.path('M50 ' + (Y0 + Math.ceil(n / 10) * CH) + 'Q52 ' + (q - 4) + ' ' + (46 - k * 2.500) + ' ' + (q - 1), 'none', 'stroke="#fff6df" stroke-width=".6"') + '<g class="k-bob">' + D.path('M' + (46 - k * 2.500) + ' ' + (q - 1) + 'h' + (k * 5 + 8) + 'v4.500q-' + (k * 2.500 + 4) + ' 1.500 -' + (k * 5 + 8) + ' 0z', '#ffd12e', 'stroke="#d99a10" stroke-width=".5"') + D.circ(50, q + 1.500, 1, '#e8a81c') + D.circ(56, q + 2.200, 0.7, '#e8a81c'); for (i = 0; i < k; i++) s += tot(50 - k * 2.500 + i * 5 + 2.500, q - 0.6, 0.78, TOT[0], 'yuck', { noLegs: true }); s += D.pic('🐭', 50 + k * 2.500 + 1.500, q - 2.800, 5) + '</g>'; }
          }
          V.set(s + '</g>'); N.set(n, 'holes', 4.600);
        }, N = K.readout(X, 50, 29, 17, 9.500, 7);
        return { draw: paint,
          point: function () { if (!X.help) return X.teach >= 1 && !d.moved ? [X0 + 6, Y0 + 8] : null; if (go) return null; return d.n < r.t * 10 ? [90, 115] : d.n < r.n ? [66, 115] : d.n - r.n >= 10 ? [16, 115] : d.n > r.n ? [41, 115] : null; },
          miss: function () { var S2 = seat(); stop = tween(X, 900, function (k) { go = Math.max(0.01, k); if (k === 1) mood = 'miss'; paint(); }, function () { fx.shake(st, 0.8); if (S2.empty) { sound('toot'); fx.boom(st, 'splash', at(d.n - 1)[0], at(d.n - 1)[1], { n: 36 }); } else sound('no'); });
            X.say(S2.b < r.t ? 'A big one needs ten holes. ' + some(r.t - S2.b, 'big one has', 'big ones have') + ' no row!' : S2.empty ? 'Whoosh! ' + some(S2.empty, 'empty hole') + '. Water everywhere!' : 'Wait for us! ' + some(r.o - S2.o, 'tot has', 'tots have') + ' no hole.'); X.later(6200, function () { back(); X.say(X.askFor()); }); },
          win: function () { X.say('All toes in! Off we go!'); tween(X, 900, function (k) { go = Math.max(0.01, k); paint(); }, function () { fx.boom(st, 'bubble', 50, 80, { n: 26 }); fx.boom(st, 'confetti', 50, 80, { n: 30 }); tween(X, 1800, function (k) { drift = Math.sin(k * 12) * 1.600 * (1 - k); paint(); }); }); } };
      }
    }
  };

  S.shell.add('cheesetoes', function (spec) {
    PLACE = spec.place === 'lake' ? 'lake' : 'pool'; var of = function (G) { return KIND[G.r.kind]; };
    return K.build('cheesetoes', spec, {
      picks: ['👑', '🎩', '🎀', '🧢', '🌸', '🍄'], pickKey: 'hats', pickLabel: 'The first big one wears this', lines: ['Pick a hat for a monster!', 'Tickle the foot 3 times!'], intro: 'Pick a hat for a monster. Then tickle the foot!',
      host: '👾', hostLabel: 'The pool guard', emoji: '🧀', done: 'What nice clean toes!', last: 'Last one. You can do it!', askSize: 4.100, cheerAt: [50, 30],
      read: function (o, nm) { var no = function (t) { fail('cheesetoes', nm + ' ' + t); }, k = KIND[o.kind], r; if (!k) no('needs `kind`: fish or raft'); r = k.read(o, no); r.kind = o.kind; return r; },
      like: function (r) { return r.kind + ' ' + r.sort; },
      data: function (G) { return of(G).data(G.r); }, say: function (G) { return of(G).say(G.r); }, ask: function (G) { return of(G).ask(G.r); }, action: function (G) { return of(G).action; }, win: function (G) { return of(G).win(G.r); }, why: function (G) { return of(G).why(G.r); }, tell: function (G, d) { return of(G).tell(G.r, d); }, height: function (G) { return of(G).height; },
      how: function (G) { return of(G).how(G.r); }, lesson: function (G) { return of(G).lesson(G.r); }, steps: function (G, slip) { return of(G).steps(G.r, slip); }, check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready(r, d); },
      scene: function (X) {
        var V = K.view(X, 0, 24, 100, 100, 3), H = KIND[X.r.kind].scene(X, V), win = H.win, draw = H.draw, toy = function (n) { var s = D.rect(-13, -26, 26, 34, P.dark(BIG[0], 0.1), 10) + D.rect(-22, -6, 44, 18, BIG[0], 9), i; for (i = 0; i < 5; i++) s += toe(-17 + i * 8.500, 14 + (n % 2 && i % 2 ? -2 : 0), 4, i < n * 2 - 1, BIG[0]); return '<svg viewBox="-26 -28 52 52" style="pointer-events:none;width:100%;height:100%;overflow:visible">' + s + '</svg>'; };
        X.play({ html: toy(0), w: 56, h: 56, x: 50, y: 66, label: 'A giant foot', hand: [58, 84], onTap: function (k, sp) { if (k < 3) sp.set({ html: toy(k), w: 56, h: 56 }); sound('toot'); fx.note(X.stage, 30 + k * 13, 40, ['Hihi!', 'Hahaha!', 'HOHOHO!'][k - 1] || 'Hihi!', '#ffffff'); fx.shake(X.stage, 0.4 + k * 0.3); } });
        var V0 = K.view(X, 0, 24, 100, 100, 3, true); H.draw = function () { V0.set(X.step() === 0 ? big(50, 74, 2.100, BIG[0], 'yay', { hat: null }) + tot(17, 88, 1.700, TOT[0], 'calm') + tot(84, 88, 1.700, TOT[1], 'yay') : ''); draw(); };
        H.win = function () { win(); if (X.solo) fx.finale(X, ['#ffd12e', '#ff8fa8', '#8ee9e0', '#c9b3ff']); };
        return H;
      }
    });
  });
})();
