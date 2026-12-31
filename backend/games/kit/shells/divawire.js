/* Sidekick game shell: divawire. Diva on a Wire: opening night in an old theater, and nothing is under control (grades 6 to 8). It sits on core.js, look.js, pieces.js.
   Two rules, one answer: a pair (x, y) counts only when BOTH rules are true at once. The world plays that in two ways.
     kind: 'lights'  the stage is a graph (x 0 to 10, y 0 to 8). Every rule y = mx + b is a spotlight. Gloria the diva flies on a wire: put her where both lights hit her.
                     On the floor (y = 0) each light ends alone, so she is lit on one side only. That is the slip, and the shell makes it from the x-intercepts.
       a: [1, -1], b: [-1, 7]            y = x - 1 (yellow) and y = -x + 7 (blue). A crossing off the half grid may be missed by a half: a good estimate counts.
       rings: { b: [1, 4] }              the blue light is not set yet: slide a ring at x = 1 and one at x = 4 to the height the rule gives. a: may have rings too
                                         same slope twice: the lights never meet, and Gloria goes to her dressing room
     kind: 'bang'    Lars the rubber drummer sits at x, both arms are y long. The gong stands at x + y, the cymbal at x - y, and he has only one bang.
       sum: 9, diff: 3                   x + y = 9 and x - y = 3
       sum: 9, rule: [2, 0]              x + y = 9 and y = 2x. Pull the tile 2x onto his arm, and the arm becomes copies of x
       from: [2, 1]                      where he sits and how long his arms are at the start            dark: true   the stage is dark until the bang: work it out first
       trap: he hits one thing only. The pair fits one rule and not the other (the shell makes it)
   Limits: lights need the crossing at y 1 or higher, whole numbers at the rings; bang: x from -3 to 15, all hits from -4 to 16.
   Round keys: kind and its keys; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), gifts (six emoji: what the crowd throws, and what Gloria then wears), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, clips = 0;
  var SUN = '#ffc93c', SKY = '#5bb8ff', NIGHT = '#170c22';
  var T = K.look('divawire', { sound: 'bell|-5', fx: 'zing', sleek: { bg: ['#2b0d1f', '#5a1531'], acc: SUN, acc2: SKY, pattern: 'none', crew: { style: 'bun', gear: 'phones', skin: '#e2ab82', hair: '#3b2419', top: '#1d1230' } }, art: function (p) {
    var t = p.top, H = p.T, i, s = '', back = P.grad(['#2a1740', '#1d1030', '#241238']), red = P.grad(['#7d1230', '#c42447', '#8f1636', '#d13453', '#7d1230'], 'flat'), gold = P.grad(['#ffe9a8', '#e0a93c', '#a8701f']);
    s += back.def + red.def + gold.def + D.rect(0, 0, 100, H, back.url);
    for (i = 0; i < 60; i++) s += D.circ(p.rnd() * 100, t + p.rnd() * 60, 0.1 + p.rnd() * 0.2, '#ffffff', 'opacity="' + (0.12 + p.rnd() * 0.25).toFixed(2) + '"');
    // curtains at both sides, a frilly one on top
    s += D.path('M0 0H7Q3 ' + (t + 40) + ' 5 ' + (t + 78) + 'H0Z', red.url) + D.path('M100 0H93Q97 ' + (t + 40) + ' 95 ' + (t + 78) + 'H100Z', red.url);
    for (i = 0; i < 9; i++) s += D.path('M' + (i * 11.2 - 0.4) + ' 0h12v' + (t - 4) + 'q-6 6 -12 0z', i % 2 ? '#a91c3d' : '#c42447') + D.path('M' + (i * 11.2 - 0.4) + ' ' + (t - 4) + 'q6 6 12 0', 'none', 'stroke="' + '#e0a93c' + '" stroke-width="1"');
    // the front of the stage and the first row in the dark
    s += D.rect(0, t + 106, 100, H, '#12081b') + D.rect(0, t + 105.4, 100, 1.2, gold.url);
    for (i = 0; i < 12; i++) s += D.circ(4 + i * 8.4, H - 1.5 + (i % 3), 4.3, '#241331') + D.path('M' + (-2 + i * 8.4) + ' ' + (H + 6) + 'q6 -8 12 0z', '#241331');
    return s;
  } });

  /* ---- numbers and words */
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, near = function (a, b, e) { return Math.abs(a - b) <= (e == null ? 1e-6 : e); };
  var r2 = function (v) { return Math.round(v * 100) / 100; }, num = function (v) { return String(r2(v)).replace('-', '−'); };
  var times = function (m) { return m === 1 ? 'x' : m === -1 ? '−x' : num(m) + 'x'; }, side = function (q) { return times(q[0]) + (q[1] ? (q[1] > 0 ? ' + ' : ' − ') + num(Math.abs(q[1])) : ''); }, rule = function (q) { return 'y = ' + side(q); };
  var at = function (q, x) { return q[0] * x + q[1]; }, plug = function (q, x) { return (q[0] === 1 ? '' : (q[0] === -1 ? '−' : num(q[0]) + ' · ')) + num(x) + (q[1] ? (q[1] > 0 ? ' + ' : ' − ') + num(Math.abs(q[1])) : ''); };
  var plus = function (a, b) { return num(a) + ' + ' + (b < 0 ? '(' + num(b) + ')' : num(b)); };
  var run = function (id, n) { var out = []; while (n > 0) { out.push({ tap: id, times: Math.min(20, n) }); n -= 20; } return out; };
  var tween = function (X, ms, fn, then) { var t0 = 0, dead = false; if (fx.calm || !window.requestAnimationFrame) { fn(1); if (then) then(); return function () {}; } var go = function (t) { if (dead || !X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(go); else if (then) then(); }; window.requestAnimationFrame(go); return function () { dead = true; }; };

  /* ---- the people. o.dark paints everything as a shadow */
  // Gloria. 0, 0 is the star on her chest: that is the point that counts. She is about 20 tall. hats: what the crowd threw, she wears it all
  var gloria = function (o) {
    o = o || {}; var c = function (v) { return o.dark ? '#0d0614' : v; }, gown = P.grad(o.dark ? ['#0d0614', '#0d0614'] : ['#2fe0a0', '#10a874', '#0a7a5c']), skin = c('#8d5a3b'), hair = c('#23130f'), s = gown.def, i, k, sing = o.mood === 'sing', mad = o.mood === 'mad';
    s += D.circ(-2.4, -7.2, 2.4, hair) + D.circ(2.4, -7.2, 2.4, hair) + D.circ(0, -8.6, 2.9, hair) + D.circ(-2.9, -5.2, 1.7, hair) + D.circ(2.9, -5.2, 1.7, hair);
    s += D.path('M-2.100 -1.700Q-4.600 -1.800 -6.800 -5.400M2.100 -1.700Q4.600 -1.800 6.800 -5.400', 'none', 'stroke="' + skin + '" stroke-width="1.500"') + D.circ(-6.9, -5.7, 0.95, skin) + D.circ(6.9, -5.7, 0.95, skin);
    s += D.path('M-2.500 -2.200q2.500 1.500 5 0l.4 4q3.400 4.600 4.200 8.600q-7.100 2.200 -14.200 0q.8 -4 4.200 -8.600z', gown.url); if (!o.dark) for (i = 0; i < 12; i++) s += D.circ(-3.4 + (i * 2.3) % 7, 3 + (i * 1.7) % 6.6, 0.24, '#d9ffef', 'opacity=".9"');
    for (i = 0; i < 9; i++) { k = (i - 4) / 4; s += D.circ(k * 6.2, -0.6 + (1 - k * k) * 2.6 - Math.abs(k) * 2.2, 1.25, c(i % 2 ? '#ff7fb0' : '#ff9ec4')); }
    s += D.rect(-0.9, -3.8, 1.8, 2, skin) + D.circ(0, -5.8, 2.6, skin);
    if (!o.dark) {
      s += [-1, 1].map(function (q) { return (sing ? D.path('M' + (q * 1.05 - 0.6) + ' -6.200q.6 .7 1.200 0', 'none', 'stroke="#17090f" stroke-width=".35"') : D.oval(q * 1.05, -6.2, 0.42, 0.52, '#ffffff') + D.circ(q * 1.05 + (o.look || 0), -6.15 + (o.look ? 0.1 : 0), 0.28, '#17090f')) + D.path(mad ? 'M' + (q * 1.7) + ' -7.600L' + (q * 0.5) + ' -7' : 'M' + (q * 1.05 - 0.6) + ' -7.200q.6 -.6 1.200 0', 'none', 'stroke="#17090f" stroke-width=".35"') + D.circ(q * 3, -4.3, 0.45, SUN); }).join('');
      s += sing ? D.oval(0, -4.6, 0.95, 1.05, '#7a1230') + D.oval(0, -4.1, 0.6, 0.35, '#ff7f8f') : mad ? D.path('M-.8 -4.300q.8 -.8 1.600 0', 'none', 'stroke="#c4123a" stroke-width=".6"') : D.path('M-.9 -4.800q.9 .9 1.800 0z', '#c4123a');
      s += D.poly([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (j) { var a = j * 0.6283 - 1.5708, q = j % 2 ? 0.75 : 1.7; return [Math.cos(a) * q, Math.sin(a) * q]; }), '#fff3b0', 'stroke="#b0731a" stroke-width=".3"') + D.circ(0, 0, 0.45, '#e4274f');
    }
    for (i = 0; i < Math.min(5, o.hats || 0); i++) s += o.dark ? '' : D.pic(o.gift, i % 2 ? 0.7 : -0.7, -11.6 - i * 2.7, 5.2, 'transform="rotate(' + (i % 2 ? 14 : -14) + ' 0 ' + (-11 - i * 2.7) + ')"');
    return s;
  };
  // the conductor. 0, 0 is where his desk ends. o.bald: the wig is gone. o.moon: the moon sits on him now
  var maestro = function (o) {
    var s = D.path('M-4.200 0q0 -6.600 4.200 -6.600t4.200 6.600z', '#0b0710', 'stroke="#5d4a6e" stroke-width=".3"') + D.path('M-1.200 -6.400l1.200 3 1.200 -3z', '#ffffff') + D.path('M-1 -5.900l2 1v-1.100l-2 1z', '#e4274f') + D.circ(0, -8.6, 2.5, '#f0c3a0');
    s += o.bald ? D.oval(-0.8, -10.2, 0.7, 0.4, '#ffffff', 'opacity=".9" transform="rotate(-24 -.8 -10.2)"') + D.path('M-.2 -11q-.3 -1.300 .5 -1.600M.7 -10.900q.3 -.9 1.100 -.8', 'none', 'stroke="#b9b2c4" stroke-width=".3"') : wig(0, -10);
    s += D.circ(-0.9, -8.5, 0.5, '#ffffff') + D.circ(0.9, -8.5, 0.5, '#ffffff') + D.circ(-0.9, -8.5, 0.26, '#17090f') + D.circ(0.9, -8.5, 0.26, '#17090f') + (o.bald || o.moon ? D.oval(0, -7.1, 0.5, 0.6, '#7a1230') : D.path('M-.7 -7.200q.7 .3 1.400 0', 'none', 'stroke="#7a3a2a" stroke-width=".3"'));
    if (o.moon) s += moon(0, -10.6, 0.95);
    return s + D.path('M3.600 -4.800l3.600 -4.600', 'none', 'stroke="#ffffff" stroke-width=".45"') + D.circ(3.5, -4.7, 0.8, '#f0c3a0');
  };
  function wig(x, y) { return [[-2.5, 1.6, 1.3], [2.5, 1.6, 1.3], [-2.2, 0, 1.4], [2.2, 0, 1.4], [-1.2, -1.2, 1.5], [1.2, -1.2, 1.5], [0, -1.7, 1.5]].map(function (q) { return D.circ(x + q[0], y + q[1], q[2], '#f4f0ff', 'stroke="#c9bfe0" stroke-width=".2"'); }).join(''); }
  function moon(x, y, s, up) { return P.at(x, y, s, D.circ(0, 0, 5, '#e8c676', 'stroke="#a97c2c" stroke-width=".5"') + D.circ(-1.6, -1.4, 0.9, '#cfa650') + D.circ(1.9, 1.7, 0.7, '#cfa650') + (up ? D.circ(-1.1, 0.7, 1, '#ffffff') + D.circ(1.5, 0.7, 1, '#ffffff') + D.circ(-1.4, 0.7, 0.45, '#2b1a05') + D.circ(1.2, 0.7, 0.45, '#2b1a05') : D.path('M-2 .8q1 .9 2 0M.6 .8q1 .9 2 0', 'none', 'stroke="#6d4a14" stroke-width=".4"')) + D.path('M-.4 2.600q.8 .5 1.500 0', 'none', 'stroke="#6d4a14" stroke-width=".4"') + D.rect(-1.6, -5.6, 3.2, 1.1, '#f7f3e4', 0.2, 'opacity=".8"')); }
  // Lars. 0, 0 is between his shoulders, the wheels of the stool stand 20 lower
  var lars = function (o) {
    var g = P.grad(['#ff8a5c', '#e2543f']), h = P.grad(['#8b93b8', '#4a5078']), s = g.def + h.def, wow = o.mood === 'wow', yay = o.mood === 'yay';
    s += D.rect(-0.7, 11, 1.4, 6.5, '#8b93b8') + D.path('M-4.200 18.400q4.200 -3 8.400 0', 'none', 'stroke="#8b93b8" stroke-width="1.100"') + D.circ(-4.2, 19, 1.05, '#20162c', 'stroke="#8b93b8" stroke-width=".4"') + D.circ(4.2, 19, 1.05, '#20162c', 'stroke="#8b93b8" stroke-width=".4"') + D.rect(-4.4, 9.6, 8.8, 2.2, h.url, 1);
    s += D.path('M-1.600 9.400q-4.200 -.6 -4.400 3.400l-.2 3.600M1.600 9.400q4.200 -.6 4.400 3.400l.2 3.600', 'none', 'stroke="#2c3566" stroke-width="2"') + D.oval(-6.7, 16.9, 1.5, 0.8, '#ffffff') + D.oval(6.7, 16.9, 1.5, 0.8, '#ffffff');
    s += D.path('M-3.200 -1.400q3.200 -1.600 6.400 0l-.5 11.200h-5.400z', g.url) + D.path('M-3 2.400h6M-2.900 5.200h5.800', 'none', 'stroke="#ffd9a8" stroke-width=".7" opacity=".8"') + D.rect(-0.9, -3.4, 1.8, 2.4, '#e2ab82');
    s += D.circ(-2.2, -7.4, 1.9, '#d9862c') + D.circ(2.2, -7.4, 1.9, '#d9862c') + D.circ(0, -9.2, 2.5, '#d9862c') + D.circ(-1.7, -8.8, 1.9, '#d9862c') + D.circ(1.7, -8.8, 1.9, '#d9862c') + D.circ(0, -5.8, 2.7, '#f0c3a0') + D.path('M-2.600 -6.900q2.600 -1.100 5.200 0v1q-2.600 -1.100 -5.200 0z', SKY);
    s += [-1, 1].map(function (q) { return yay ? D.path('M' + (q * 1.05 - 0.6) + ' -5.200q.6 -.8 1.200 0', 'none', 'stroke="#17090f" stroke-width=".4"') : D.circ(q * 1.05, -5.3, wow ? 0.75 : 0.55, '#ffffff') + D.circ(q * 1.05, -5.3, 0.3, '#17090f'); }).join('') + (wow ? D.oval(0, -3.7, 0.7, 0.8, '#7a1230') : D.path('M-1 -4.100q1 1 2 0', yay ? '#7a1230' : 'none', 'stroke="#7a3a2a" stroke-width=".35"'));
    return s;
  };
  var NOTES = function (c) { return D.path('M-2.6 3V-4L3.4 -5V2', 'none', 'stroke="' + c + '" stroke-width="1.1"') + D.oval(-3.8, 3.2, 1.7, 1.2, c) + D.oval(2.2, 2.2, 1.7, 1.2, c); }, NOTE = function (c) { return '<svg viewBox="-6 -6 12 12" style="width:100%">' + NOTES(c) + '</svg>'; };
  // what the crowd has thrown so far lies along the edge of the stage
  var litter = function (X, y, x0, x1) { var n = Math.min(5, X.memo.wins || 0) * 3, s = '', i; for (i = 0; i < n; i++) s += D.pic(X.pick(), x0 + (i * 0.618 + 0.21) % 1 * (x1 - x0), y + (i % 2) * 0.8, 4.4, 'transform="rotate(' + (i * 47 % 60 - 30) + ' ' + r2(x0 + (i * 0.618 + 0.21) % 1 * (x1 - x0)) + ' ' + y + ')"'); return s; };
  var cheer = function (X, x, y) { var i; for (i = 0; i < 7; i++) (function (i) { X.sk.after(250 + i * 110, function () { fx.fly(X.stage, X.pick(), [8 + i * 14, 122], [x + (i * 37 % 40) - 20, y + 8 + i % 3 * 3], { size: 8, high: 30, ms: 620, spin: 320 }); }); })(i); };
  var sheet = function (x, y, w, t, c, o) { o = o || {}; return D.rect(x - w / 2, y - 4.3, w, 8.6, '#fff8ea', 2, 'stroke="' + c + '" stroke-width="1"') + D.rect(x - w / 2, y - 4.3, 3.2, 8.6, c, 1.2) + K.txt(x + 1.6, y + 1.9, t, o.size || 5.2, '#2b0d1f'); };

  /* ================================================================ two spotlights and a diva */
  var U = 7.4, GX = 14, FL = 96.500, px = function (v) { return GX + v * U; }, py = function (v) { return FL - v * U; }, HUE = [SUN, SKY], LAMP = ['yellow', 'blue'];
  var LIGHTS = {
    read: function (o, no) {
      var r = { q: [o.a, o.b], rings: [(o.rings || {}).a || null, (o.rings || {}).b || null], hoops: [] }, i;
      r.q.forEach(function (q, k) { if (!Array.isArray(q) || q.length !== 2 || q.some(function (v) { return typeof v !== 'number'; })) no('needs `a` and `b`: [slope, start], like [-1, 7]'); (r.rings[k] || []).forEach(function (x) { var y = at(q, x); if (!int(x, 0, 10) || !int(y, 0, 8)) no('has a ring at x = ' + x + ' where the rule gives ' + y + '. Use whole numbers from 0 to 8'); r.hoops.push({ i: k, x: x, y: y }); }); });
      r.par = r.q[0][0] === r.q[1][0]; if (r.par && r.q[0][1] === r.q[1][1]) no('has the same rule twice');
      if (!r.par) { r.x = (r.q[1][1] - r.q[0][1]) / (r.q[0][0] - r.q[1][0]); r.y = at(r.q[0], r.x); r.off = !near(r.x * 2 % 1, 0) || !near(r.y * 2 % 1, 0); if (r.x < 0.5 || r.x > 9.5 || r.y < 1 || r.y > 7) no('crosses at (' + r2(r.x) + ', ' + r2(r.y) + '). Keep x from 0.5 to 9.5 and y from 1 to 7'); }
      r.zero = r.q.map(function (q) { return q[0] ? -q[1] / q[0] : null; }); r.floor = r.zero.filter(function (x) { return x != null && x >= 0 && x <= 10; }); if (!r.floor.length) no('needs a light that meets the floor between 0 and 10');
      r.slip = Math.round((r.zero[1] != null && r.zero[1] > 0 && r.zero[1] <= 10 ? r.zero[1] : r.floor[0]) * 2) / 2;
      // Gloria waits where no light can touch her yet
      r.from = [[5, 7], [9, 7], [1, 7], [9, 5], [5, 6]].filter(function (p) { return r.q.every(function (q) { return Math.abs(at(q, p[0]) - p[1]) > 1.6; }) && (r.par || Math.abs(p[0] - r.x) + Math.abs(p[1] - r.y) > 1.5) && r.hoops.every(function (h) { return Math.abs(h.x - p[0]) + Math.abs(h.y - p[1]) > 1.5; }); })[0] || [5, 7.5];
      r.hoops.forEach(function (h, j) { h.start = h.y === 4 ? 6 : 4; h.id = 'ring' + j; }); return r;
    },
    like: function (r) { return 'lights' + (r.par ? 'never' : r.hoops.length + (r.off ? 'off' : '')); },
    data: function (r) { return { x: r.from[0], y: r.from[1], home: false, flown: false, h: r.hoops.map(function (h) { return h.start; }), sel: 'gloria' }; },
    say: function (r) { return r.hoops.length ? 'Slide the rings to fit the rule. Then fly Gloria to the solution.' : 'Fly Gloria to the solution: the one spot where both rules are true.'; },
    ask: function (r) { return r.par ? 'Is there a solution? Put Gloria there, or send her home.' : 'Both rules must be true at once. Fly Gloria to the solution.'; },
    action: 'Lights on!',
    win: function (r) { return r.par ? 'Same slope, so the lights never meet. This system has no solution.' : 'Both lights at (' + num(r.x) + ', ' + num(r.y) + ')' + (r.off ? ', or close to it' : '') + '. Both rules are true there.'; },
    why: function (r) { return 'On the floor y is 0, and one light ends there alone. ' + (r.par ? 'Do these two ever meet?' : 'Where do both hit her?'); },
    tell: function (r, d) {
      if (LIGHTS.trap(r, d)) return null; var bad = r.hoops.filter(function (h, j) { return d.h[j] !== h.y; })[0]; if (bad) return 'Look at x = ' + bad.x + ' in the ' + LAMP[bad.i] + ' rule. ' + plug(r.q[bad.i], bad.x) + ' is ' + num(bad.y) + '. Set that ring.';
      if (d.home) return 'These lights do cross. Follow both of them with your finger.'; if (r.par) return 'Both lights climb the same way, so they never meet. Where does she go then?';
      var on = [0, 1].filter(function (i) { return Math.abs(at(r.q[i], d.x) - d.y) < 0.3; }); return on.length ? 'Only the ' + LAMP[on[0]] + ' rule is true at (' + num(d.x) + ', ' + num(d.y) + '). She needs both.' : 'Neither light gets her at (' + num(d.x) + ', ' + num(d.y) + '). Look for the crossing.';
    },
    how: function (r) { var out = [], n = 0; r.hoops.forEach(function (h) { if (out.length < 1) out.push({ at: n, say: 'Put x = ' + h.x + ' into the rule: ' + plug(r.q[h.i], h.x) + ' = ' + num(h.y) + '. The ring goes there.' }); n += 1 + Math.abs(h.y - h.start); }); if (!r.hoops.length) out.push('Every rule is a light. Gloria needs both on her.'); out.push({ at: n, say: r.par ? 'These lights never meet. Gloria can go home.' : 'Now pull Gloria to the spot where both lights meet.' }); return out; },
    lesson: function (r) {
      var out = [], n = 0; r.hoops.forEach(function (h) { n += 1 + Math.abs(h.y - h.start); }); var f = r.floor[0]; if (r.hoops.length) out.push('A ring at x = ' + r.hoops[0].x + ': ' + plug(r.q[r.hoops[0].i], r.hoops[0].x) + ' = ' + num(r.hoops[0].y) + '.');
      out.push({ at: n, say: 'On the floor, at x = ' + num(f) + ', only one light ends. One rule is true there.' }); out.push({ at: n + 3, say: r.par ? 'Both have slope ' + num(r.q[0][0]) + '. They never meet, so there is no solution.' : 'They cross at ' + (r.off ? 'about ' : '') + '(' + num(r.off ? Math.round(r.x * 2) / 2 : r.x) + ', ' + num(r.off ? Math.round(r.y * 2) / 2 : r.y) + '). Both rules are true there.' }); return out;
    },
    steps: function (r, slip) {
      var out = [], go = function (a, b, less, more) { var n = Math.round((b - a) * 2); out = out.concat(run(n > 0 ? more : less, Math.abs(n))); };
      r.hoops.forEach(function (h) { out.push({ tap: h.id }); out = out.concat(run(h.y > h.start ? 'up' : 'down', Math.abs(h.y - h.start))); }); if (r.par && !slip) { out.push({ tap: 'home' }); return out; }
      if (r.hoops.length) out.push({ tap: 'gloria' }); go(r.from[0], slip ? r.slip : Math.round(r.x * 2) / 2, 'left', 'right'); go(r.from[1], slip ? 0 : Math.round(r.y * 2) / 2, 'down', 'up'); return out;
    },
    check: function (r, d) { if (!r.hoops.every(function (h, j) { return d.h[j] === h.y; })) return false; if (r.par) return d.home; return !d.home && near(d.x, r.x, r.off ? 0.51 : 0.01) && near(d.y, r.y, r.off ? 0.51 : 0.01); },
    trap: function (r, d) { return !d.home && d.y < 0.3 && r.floor.some(function (x) { return near(x, d.x, 0.51); }); },
    ready: function (r, d) { return d.flown || d.home; },
    scene: function (X) {
      var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 82, 3), show = null, stop = null, MOON = [84, 45], MAN = [5, 105.500], off = [0, 0], woke = 0, look = 0;
      var line = function (i) { var own = r.hoops.map(function (h, j) { return { h: h, y: d.h[j] }; }).filter(function (q) { return q.h.i === i; }); if (!own.length) return r.q[i]; var m = (own[1].y - own[0].y) / (own[1].h.x - own[0].h.x); return [m, own[0].y - m * own[0].h.x]; };
      // the part of a line that is on the stage: from the floor (or an edge) up to the lamp
      var ends = function (q) { var xs = [-0.5, 10.5], p; if (q[0]) { xs = xs.concat([-q[1] / q[0], (8.25 - q[1]) / q[0]]); } p = xs.filter(function (x) { var y = at(q, x); return x >= -0.501 && x <= 10.501 && y >= -0.001 && y <= 8.251; }).map(function (x) { return [x, at(q, x)]; }).sort(function (a, b) { return a[1] - b[1] || b[0] - a[0]; }); return p.length > 1 ? [p[0], p[p.length - 1]] : [[0, q[1]], [10, at(q, 10)]]; };
      var beam = function (i, strong) {
        var q = line(i), e = ends(q), a = [px(e[1][0]), py(e[1][1])], b = [px(e[0][0]), py(e[0][1])], c = HUE[i], ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, floor = e[0][1] < 0.01, s = '';
        s += D.line(a[0], a[1], b[0], b[1], c, strong ? 4.6 : 2.6, 'opacity="' + (strong ? 0.42 : 0.2) + '"') + D.line(a[0], a[1], b[0], b[1], strong ? P.light(c, 0.55) : c, strong ? 1.6 : 0.8, 'opacity="' + (strong ? 1 : 0.95) + '"'); if (floor) s += D.oval(b[0], FL, 4.6, 1.3, c, 'opacity="' + (strong ? 0.8 : 0.45) + '"');
        return s + '<g transform="translate(' + r2(a[0]) + ' ' + r2(a[1]) + ') rotate(' + r2(ang) + ')">' + D.rect(-5.4, -2.3, 5, 4.6, '#0c0713', 1.2, 'stroke="#7d6a94" stroke-width=".4"') + D.poly([[-0.6, -2.3], [1.2, -3], [1.2, 3], [-0.6, 2.3]], '#3a2b4e') + D.oval(1.2, 0, 0.8, 2.5, c) + '</g>';
      };
      var tag = function (x, y, t, c) { var w = t.length * 2.3 + 3; return D.rect(x - w / 2, y - 3, w, 5.6, c || '#fff8ea', 1.6) + K.txt(x, y + 1.35, t, 4, '#2b0d1f'); };
      var paint = function () {
        var s = '', i, k = show ? show.k : 0, help = X.help || X.demo, gx = px(d.x), gy = py(d.y), mood = 'calm', hats = X.memo.wins || 0, fall = show ? show.fall || 0 : 0;
        for (i = 0; i <= 10; i++) s += D.line(px(i), py(8), px(i), FL, '#ffffff', 0.22, 'opacity=".17"'); for (i = 0; i <= 8; i++) s += D.line(GX, py(i), px(10), py(i), '#ffffff', 0.22, 'opacity=".17"');
        // the cardboard moon
        if (!fall) s += D.line(MOON[0] - 1, 24, MOON[0] - 1, MOON[1] - 4, '#8c7aa3', 0.3) + D.line(MOON[0] + 1, 24, MOON[0] + 1, MOON[1] - 4, '#8c7aa3', 0.3) + '<g ' + (woke ? 'class="k-shake"' : '') + '>' + moon(MOON[0], MOON[1], 0.9, woke) + '</g>';
        // floor with numbers, a ladder with numbers
        s += D.rect(GX - 1, FL, px(10) - GX + 2, 9, '#4a2417') + D.rect(GX - 1, FL, px(10) - GX + 2, 1.1, '#d18a4e') + D.rect(GX - 1.1, py(8) - 1, 0.9, 8 * U + 1, '#c9a2e8') ; for (i = 0; i <= 10; i++) s += D.line(px(i), FL, px(i), FL + 2, '#ffe9c4', 0.5) + K.txt(px(i), FL + 6.6, i, 4.4, '#ffe9c4'); for (i = 1; i <= 8; i++) s += D.line(GX - 2, py(i), GX, py(i), '#e6d2f7', 0.5) + K.txt(GX - 4.4, py(i) + 1.5, i, 4.2, '#e6d2f7');
        s += K.txt(px(10) + 5.4, FL + 6.4, 'x', 4.6, '#ffe9c4') + K.txt(GX + 2.8, py(7.4), 'y', 4.6, '#e6d2f7');
        // her dressing room
        s += D.rect(91.6, FL - 17, 8, 17, '#7a4a2a', 0.6, 'stroke="#e0a93c" stroke-width=".7"') + D.pic('⭐', 95.6, FL - 12, 4.6) + D.circ(93, FL - 7.5, 0.6, '#ffe9a8') + (r.par && help && !show ? D.rect(91, FL - 17.6, 9.2, 18.2, 'none', 1, 'stroke="#fff3b0" stroke-width="1" class="k-glow"') : '');
        if (k) s += D.rect(0, 24, 100, 82, '#0b0512', 0, 'opacity="' + r2(k * 0.72) + '"');
        var on = show ? show.on : [false, false]; if (!show || show.lamps) { s += beam(0, show && show.lamps[0]) + beam(1, show && show.lamps[1]); }
        if (help && !show && !r.par && r.hoops.every(function (h, j) { return d.h[j] === h.y; })) s += D.circ(px(r.x), py(r.y), 5.6, 'none', 'class="k-glow" stroke="#ffffff" stroke-width=".9" stroke-dasharray="2 1.4"');
        // the rings
        r.hoops.forEach(function (h, j) { var x = px(h.x), y = py(d.h[j]), sel = d.sel === h.id && X.started() && !show, off1 = show && show.bad && d.h[j] !== h.y; s += D.line(x, py(8), x, FL, HUE[h.i], 0.5, 'stroke-dasharray="1.6 1.4" opacity=".75"') + (sel ? P.glow(x, y, 8, '#ffffff', 0.55) : '') + '<g ' + (off1 ? 'class="k-shake"' : '') + '>' + D.oval(x, y, 2.4, 4, 'none', 'stroke="#3a1a05" stroke-width="2.200"') + D.oval(x, y, 2.4, 4, 'none', 'stroke="' + HUE[h.i] + '" stroke-width="1.400"') + D.circ(x, y, 0.9, '#ffffff') + '</g>' + D.circ(x, FL + 5, 3.1, HUE[h.i]) + K.txt(x, FL + 6.6, h.x, 4.4, '#2b0d1f'); });
        // Gloria, or only the half of her that has light
        var sw = show && show.at; if (sw) { gx = sw[0]; gy = sw[1]; } if (show) mood = on[0] && on[1] || show.end ? 'sing' : 'mad'; if (d.home) { gx = 94.4; gy = FL - 7; }
        var o = { mood: mood, hats: hats, gift: X.pick(), look: look }, z = d.home ? 0.62 : 0.86, id = 'dw' + (clips += 1), body = '';
        if (!d.home) s += D.line(gx - 1.2, 20, gx - 1, gy - 2, '#d9cfe6', 0.3) + D.line(gx + 1.2, 20, gx + 1, gy - 2, '#d9cfe6', 0.3);
        if (d.y < 0.3 && !sw && !d.home) s += D.poly([[gx - 6, FL], [gx - 9.5, FL - 5], [gx - 8.3, FL - 5.6], [gx - 4.8, FL]], '#a5653a', 'stroke="#4a2417" stroke-width=".4"') + D.rect(gx - 6, FL, 12, 1.6, '#0b0512');
        s += '<clipPath id="' + id + '"><rect x="-10" y="0" width="120" height="' + (d.y < 1.3 && !sw || d.home ? FL : 130) + '"/></clipPath><g clip-path="url(#' + id + ')">';
        if (show && !sw && !d.home && !(on[0] && on[1])) { var L = on[0] ? -1 : 1; body = gloria(Object.assign({ dark: true }, o)); if (on[0] || on[1]) body += '<clipPath id="' + id + 'h"><rect x="' + (L < 0 ? -20 : 0) + '" y="-40" width="20" height="60"/></clipPath><g clip-path="url(#' + id + 'h)">' + gloria(o) + '</g>'; else body += D.circ(-1.05, -6.2, 0.55, '#ffffff') + D.circ(1.05, -6.2, 0.55, '#ffffff') + D.circ(-1.05, -6.2, 0.25, '#17090f') + D.circ(1.05, -6.2, 0.25, '#17090f'); }
        else { if (show && on[0] && on[1]) s += P.glow(gx, gy, 17, '#ffffff', 0.85 * k); body = gloria(o); }
        s += P.at(gx, gy, z, d.sel === 'gloria' && !show ? D.circ(0, 0, 2.6, 'none', 'stroke="#ffffff" stroke-width=".5" class="k-glow"') + body : body) + '</g>';
        if (!show && !d.home && d.flown) s += tag(Math.min(84, gx + 13), gy + 0.6, '(' + num(d.x) + ', ' + num(d.y) + ')');
        // the conductor and the moon on its way to him
        s += P.at(MAN[0], MAN[1], 1, maestro({ moon: fall >= 1 })); if (fall && fall < 1) s += moon(MOON[0] + (MAN[0] - MOON[0]) * fall, MOON[1] + (MAN[1] - 10 - MOON[1]) * fall * fall, 0.9);
        s += litter(X, FL + 1.4, 20, 86) + sheet(24, 30, 42, rule(r.q[0]), SUN) + sheet(74, 30, 42, rule(r.q[1]), SKY); V.set(s);
      };
      var home = function () { if (stop) stop(); stop = null; show = null; };
      // ---- hands
      var limit = function (v, m) { return Math.max(0, Math.min(m, v)); }, idx = function (id) { return r.hoops.map(function (h) { return h.id; }).indexOf(id); };
      var move = function (dx, dy) { return function () { home(); var j = idx(d.sel), x, y; if (j >= 0) { if (dx) { sound('no'); X.say('A ring slides up and down only.'); return; } y = limit(d.h[j] + dy, 8); sound(y === d.h[j] ? 'no' : 'tick'); d.h[j] = y; d.moved = true; return; } if (d.home) d.home = false; x = limit(d.x + dx / 2, 10); y = limit(d.y + dy / 2, 8); sound(x === d.x && y === d.y ? 'no' : 'tick'); d.x = x; d.y = y; d.flown = d.moved = true; }; };
      [['left', '◀', -1, 0, 'Left'], ['right', '▶', 1, 0, 'Right'], ['down', '▼', 0, -1, 'Down'], ['up', '▲', 0, 1, 'Up']].forEach(function (q, i) { X.key(q[0], q[1], 9 + i * 14.6, 13.4, false, q[4], move(q[2], q[3]), 5, 114); });
      X.key('home', 'Never meet', 80.5, 36, false, 'The lights never meet. Gloria goes to her dressing room', function () { home(); d.home = true; d.moved = true; d.sel = 'gloria'; sound('ding'); fx.boom(st, 'star', 95, FL - 10, { n: 8, size: 0.7 }); }, 4.6, 114);
      var hot = {}; r.hoops.forEach(function (h) { hot[h.id] = K.hot(X, h.id, px(h.x), py(4), 9.6, 9.6, 'The ' + LAMP[h.i] + ' ring at x = ' + h.x, function () { home(); d.sel = h.id; sound('pop'); }, 9); }); hot.gloria = K.hot(X, 'gloria', px(d.x), py(d.y), 12, 14, 'Gloria', function () { home(); d.sel = 'gloria'; sound('pop'); }, 10);
      // touch() takes numbers only: a ring is 10000 + its height, Gloria is 100 times her half steps across plus her half steps up
      var val = function () { var j = idx(d.sel); return j >= 0 ? 10000 + d.h[j] : Math.round(d.x * 2) * 100 + Math.round(d.y * 2); }, held = false;
      K.touch(st, { x: 1, y: 34, w: 98, h: 71, z: 11, on: function () { return X.started() && !X.won(); },
        start: function (p) { home(); var best = null, e = 9; r.hoops.forEach(function (h, j) { var q = Math.hypot(px(h.x) - p[0], py(d.h[j]) - p[1]); if (q < e) { e = q; best = h.id; } }); var g = d.home ? [95.6, FL - 8] : [px(d.x), py(d.y) + 1], q = Math.hypot((g[0] - p[0]) * 0.9, (g[1] - p[1]) * 0.7) + (r.hoops.length && !r.hoops.every(function (h, j) { return d.h[j] === h.y; }) ? 1.5 : 0); if (q < e) best = 'gloria'; held = !!best; if (!best && Math.hypot(MOON[0] - p[0], MOON[1] - p[1]) < 8) { woke += 1; sound('toot'); fx.boom(st, 'star', MOON[0], MOON[1], { n: 6, size: 0.6 }); X.say(['The moon is cardboard. It still has feelings.', 'Shh. The moon was asleep.', 'The moon says it was here before Gloria.'][(woke - 1) % 3]); X.draw(); X.later(2600, function () { woke = 0; X.say(X.askFor()); }); return; } if (!best) { K.nope(st, p[0], p[1]); look = p[0] < px(d.x) ? -0.2 : 0.2; X.draw(); return; } look = 0; d.sel = best; off = best === 'gloria' ? (d.home ? [0, 0] : [px(d.x) - p[0], py(d.y) - p[1]]) : [0, py(d.h[idx(best)]) - p[1]]; sound('pop'); X.draw(); },
        value: val, want: function (x, y) { if (!held) return null; var j = idx(d.sel), a = (x + off[0] - GX) / U, b = (FL - y - off[1]) / U; if (j >= 0) return 10000 + limit(Math.round(b), 8); if (d.home && x > 88) return null; return limit(Math.round(a * 2), 20) * 100 + limit(Math.round(b * 2), 16); },
        set: function (v) { if (v >= 10000) d.h[idx(d.sel)] = v - 10000; else { d.x = Math.floor(v / 100) / 2; d.y = v % 100 / 2; d.home = false; d.flown = true; } d.moved = true; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
      var warm = function (n) { return '<svg viewBox="-16 -30 32 44" style="pointer-events:none;width:100%;height:100%;overflow:visible">' + D.line(-1, -60, -1, 0, '#d9cfe6', 0.4) + D.line(1, -60, 1, 0, '#d9cfe6', 0.4) + P.glow(0, 0, 16, n > 1 ? '#ffffff' : SUN, 0.2 + n * 0.25) + gloria({ mood: n ? 'sing' : 'calm', hats: n, gift: X.pick() }) + (n > 1 ? P.at(11, -13, 0.7, '<g>' + NOTES(SKY) + '</g>') : '') + (n > 0 ? P.at(-11, -15, 0.6, '<g>' + NOTES('#ffffff') + '</g>') : '') + '</svg>'; };
      X.play({ html: warm(0), w: 54, h: 70, x: 50, y: 68, label: 'Gloria', hand: [58, 80], onTap: function (n, sp) { sp.set({ html: warm(n), w: 54, h: 70 }); fx.boom(st, 'ring', 50, 60, { size: 1 + n * 0.5 }); fx.boom(st, 'star', 50, 58, { n: 8 + n * 6 }); if (n > 2) fx.shake(st, 1); } });
      return {
        draw: function () { hot.gloria.moveTo(d.home ? 94 : px(d.x), d.home ? FL - 8 : py(d.y), { jump: true }); r.hoops.forEach(function (h, j) { hot[h.id].moveTo(px(h.x), py(d.h[j]), { jump: true }); }); paint(); },
        point: function () { if (!X.help && !X.demo) return !X.teach || d.moved ? null : r.hoops.length ? [px(r.hoops[0].x) + 3, py(d.h[0]) + 6] : [px(d.x) + 3, py(d.y) + 7]; var j = r.hoops.map(function (h, i) { return d.h[i] === h.y; }).indexOf(false); if (j >= 0) return [px(r.hoops[j].x) + 3, py(d.h[j]) + 6]; if (r.par) return d.home ? null : [84, 119]; return LIGHTS.check(r, d) ? null : [px(d.x) + 3, py(d.y) + 7]; },
        miss: function () {
          var ok = r.hoops.every(function (h, j) { return d.h[j] === h.y; }), lamps = [0, 1].map(function (i) { return r.hoops.every(function (h, j) { return h.i !== i || d.h[j] === h.y; }); }), on = [0, 1].map(function (i) { return !d.home && lamps[i] && Math.abs(at(r.q[i], d.x) - d.y) <= 0.51 * Math.max(1, Math.abs(r.q[i][0])); }); if (on[0] && on[1]) on[1] = false; home();
          show = { k: 0, on: on, lamps: lamps, bad: !ok, fall: 0 }; sound('toot'); lamps.forEach(function (v, i) { if (!v) { var e = ends(line(i))[1]; fx.boom(st, 'smoke', px(e[0]), py(e[1]), { n: 14 }); } });
          stop = tween(X, 420, function (k) { show.k = k; paint(); }, function () { if (d.home || !ok) return; stop = tween(X, 1900, function () {}, function () {
            // tired of waiting, she swings off and takes the moon with her
            var a = [px(d.x), py(d.y)]; stop = tween(X, 620, function (k) { show.at = [a[0] + (MOON[0] - 6 - a[0]) * k, a[1] + (MOON[1] + 3 - a[1]) * k + Math.sin(k * 3.14) * 9]; paint(); }, function () { fx.shake(st, 1); sound('chop'); fx.boom(st, 'dust', MOON[0], MOON[1], { n: 16 }); show.fall = 0.01; stop = tween(X, 700, function (k) { show.fall = Math.max(0.01, k); paint(); }, function () { sound('no'); fx.boom(st, 'star', MAN[0] + 2, MAN[1] - 12, { n: 12, size: 0.8 }); }); }); }); });
          X.later(7000, home);
        },
        win: function () {
          home(); show = { k: 0, on: r.par ? [false, false] : [true, true], lamps: [true, true], end: true, fall: 0 }; if (!r.par && r.off) { d.x = r.x; d.y = r.y; }
          stop = tween(X, 500, function (k) { show.k = k; paint(); }); var x = r.par ? 94 : px(r.x), y = r.par ? FL - 10 : py(r.y); fx.flash(st, 'rgba(255,255,255,.55)'); fx.boom(st, 'spark', x, y, { n: 40, size: 1.3, colors: [SUN, SKY, '#ffffff'] }); fx.boom(st, 'ring', x, y, { size: 1.8 }); cheer(X, Math.min(78, Math.max(24, x)), FL - 8); X.say(r.par ? 'No crossing, no show. Gloria naps. The crowd loves it!' : 'That voice! Somewhere a window breaks.');
          [0, 1, 2].forEach(function (i) { X.sk.after(300 + i * 240, function () { fx.fly(st, '', [x, y - 6], [Math.max(8, Math.min(92, x + (i - 1) * 26)), Math.max(40, y - 24)], { html: NOTE([SUN, '#ffffff', SKY][i]), size: 9, high: 12, ms: 1000 }); }); }); if (X.solo) X.sk.after(1300, function () { fx.finale(X, [SUN, SKY, '#ff7fb0', '#ffffff']); });
        },
        begin: function () { X.draw(); }
      };
    }
  };

  /* ================================================================ one drummer, two things to hit, one bang */
  var V0 = 23, W = 4.5, HH = 68, FY = 88, vx = function (v) { return V0 + v * W; };
  var second = function (r, d) { return r.rule ? near(d.y, at(r.rule, d.x)) : d.x - d.y === r.diff; }, first = function (r, d) { return d.x + d.y === r.sum; };
  var BANG = {
    read: function (o, no) {
      var r = { sum: o.sum, diff: o.diff, rule: o.rule || null, dark: !!o.dark, from: o.from }; if (!int(o.sum, 1, 16)) no('needs `sum` from 1 to 16'); if (r.rule ? !Array.isArray(r.rule) || !int(r.rule[0], 1, 4) || !int(r.rule[1], -6, 9) : !int(o.diff, -4, 15)) no('needs `diff` (-4 to 15), or `rule`: [2, 0] for y = 2x');
      r.x = r.rule ? (r.sum - r.rule[1]) / (1 + r.rule[0]) : (r.sum + r.diff) / 2; r.y = r.sum - r.x; if (!int(r.x, 0, 15) || !int(r.y, 1, 15)) no('gives the pair (' + r.x + ', ' + r.y + '). Use whole numbers');
      if (!Array.isArray(r.from) || !int(r.from[0], 0, 15) || !int(r.from[1], 1, 15)) no('needs `from`: [where he sits, how long his arms are]'); var d = { x: r.from[0], y: r.from[1] }; if (first(r, d) || second(r, d) || d.x === r.x || r.sum - d.x < 1) no('starts too close to an answer: change `from`'); return r;
    },
    like: function (r) { return 'bang' + (r.rule ? 'swap' : ''); },
    data: function (r) { return { x: r.from[0], y: r.from[1], clip: false, sel: '' }; },
    say: function (r) { return (r.dark ? 'It is dark until the bang, so work it out first. ' : '') + (r.rule ? 'Pull the tile onto his arm. Then roll him.' : 'Roll him for x. Pull his arms for y. Both must hit at once.'); },
    ask: function (r) { return r.rule ? 'One bang. Both rules must be true. What are x and y?' : 'Gong and cymbal in one bang! Find the x and y that fit both rules.'; },
    action: 'Bang!',
    win: function (r) { return r.rule ? 'x = ' + num(r.x) + ', y = ' + num(r.y) + '. ' + plus(r.x, r.y) + ' = ' + num(r.sum) + ' and ' + plug(r.rule, r.x) + ' = ' + num(r.y) + '.' : 'x = ' + num(r.x) + ', y = ' + num(r.y) + '. ' + plus(r.x, r.y) + ' = ' + num(r.sum) + ' and ' + num(r.x) + ' − ' + num(r.y) + ' = ' + num(r.diff) + '.'; },
    why: function () { return 'Those numbers fit one rule only. The other rule has to be true at the same time.'; },
    tell: function (r, d) {
      var a = first(r, d), b = second(r, d), s1 = plus(d.x, d.y) + ' = ' + num(d.x + d.y), s2 = r.rule ? plug(r.rule, d.x) + ' is ' + num(at(r.rule, d.x)) + ', and his arm is ' + num(d.y) : num(d.x) + ' − ' + num(d.y) + ' = ' + num(d.x - d.y);
      if (a) return 'The gong is happy: ' + s1 + '. The other rule is not: ' + s2 + '.'; if (b) return (r.rule ? 'The arm fits its rule' : 'The cymbal is happy: ' + s2) + '. But ' + s1 + ', and the gong wants ' + num(r.sum) + '.'; return 'He hits thin air. ' + s1 + ', but the gong wants ' + num(r.sum) + '.';
    },
    how: function (r) { return r.rule ? ['y is the same as ' + side(r.rule) + '. Pull that tile onto his arm.', { at: 1, say: 'Now roll him until the gong is in reach.' }] : ['x is where Lars sits. Roll him.', { at: Math.abs(r.x - r.from[0]), say: 'y is how long his arms are. Both must hit at once.' }]; },
    lesson: function (r) {
      var n = Math.abs(r.x - r.from[0]); if (r.rule) { var m = 1 + r.rule[0], k = r.sum - r.rule[1]; return ['y is the same as ' + side(r.rule) + ', so put ' + side(r.rule) + ' in for y.', { at: 1, say: 'x + ' + side(r.rule) + ' = ' + num(r.sum) + '. So ' + m + 'x = ' + num(k) + ', and x = ' + num(r.x) + '.' }, { at: 1 + n, say: 'Then y = ' + plug(r.rule, r.x) + ' = ' + num(r.y) + '. Check: ' + plus(r.x, r.y) + ' = ' + num(r.sum) + '.' }]; }
      return ['Add both rules. +y and −y cancel, so 2x = ' + plus(r.sum, r.diff) + '.', { at: Math.max(1, n - 1), say: '2x = ' + num(r.sum + r.diff) + ', so he sits at x = ' + num(r.x) + '.' }, { at: n + 1, say: 'y = ' + num(r.sum) + ' − ' + num(r.x) + ' = ' + num(r.y) + '. Check: ' + num(r.x) + ' − ' + num(r.y) + ' = ' + num(r.diff) + '.' }];
    },
    steps: function (r, slip) {
      var out = [], roll = function (n) { out = out.concat(run(n > 0 ? 'right' : 'left', Math.abs(n))); }, arm = function (n) { out = out.concat(run(n > 0 ? 'long' : 'short', Math.abs(n))); };
      if (slip) { arm(r.sum - r.from[0] - r.from[1]); return out; } if (r.rule) { out.push({ drag: 'tile', to: 'arm' }); roll(r.x - r.from[0]); return out; } roll(r.x - r.from[0]); arm(r.y - r.from[1]); return out;
    },
    check: function (r, d) { return first(r, d) && second(r, d); }, trap: function (r, d) { return first(r, d) !== second(r, d); }, ready: function (r, d) { return d.moved; },
    scene: function (X) {
      var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 82, 3), show = null, stop = null, MAN = [11, 53], NAME = side(r.rule || [1, 0]), tile = null, band = ['🎺', '🎻', '🎷', '🔔', '🪘'];
      var dim = function () { return r.dark && !show && !X.help && !X.demo && !X.won(); };
      var arm = function (dir, y, z) { var x0 = dir * 2.4, x1 = dir * y * W, n = Math.max(1, Math.round(Math.abs(x1 - x0) / 1.6)), i, s = ''; if (dir < 0 && r.rule) return D.path('M-2.400 .4q-3.600 1.600 -1 5.200', 'none', 'stroke="#f0c3a0" stroke-width="1.700"'); s += D.line(x0, 0.4, x1, 0, '#c98f6a', 2.3) + D.line(x0, 0.4, x1, 0, '#f0c3a0', 1.7); if (z !== false) for (i = 1; i < n; i++) s += D.line(x0 + (x1 - x0) * i / n, -0.7, x0 + (x1 - x0) * i / n, 0.8, '#d9a27c', 0.35); return s + D.circ(x1, 0, 2.3, dir > 0 ? '#ffffff' : '#ffffff', 'stroke="#b8a6d0" stroke-width=".5"') + D.circ(x1 - dir * 2.9, 0, 1.2, '#f0c3a0'); };
      var gong = function (x, on) { var g = P.grad(['#fff0b0', '#f2b632', '#a86a12'], 'ball'); return D.path('M' + (x - 7.4) + ' ' + FY + 'V' + (HH - 9) + 'H' + (x + 7.4) + 'V' + FY, 'none', 'stroke="#7c1f3a" stroke-width="1.500"') + D.line(x - 3, HH - 9, x - 3, HH - 5, '#e6d2f7', 0.3) + D.line(x + 3, HH - 9, x + 3, HH - 5, '#e6d2f7', 0.3) + '<g ' + (on ? 'class="k-shake"' : '') + '>' + g.def + D.circ(x, HH, 6.6, '#7a4a0c') + D.circ(x, HH, 6.2, g.url) + D.circ(x, HH, 4.3, 'none', 'stroke="#a86a12" stroke-width=".4"') + D.circ(x, HH, 1.9, '#ffe9a0', 'opacity=".9"') + '</g>'; };
      var cymbal = function (x, on) { var g = P.grad(['#eaf6ff', '#8cc9f5', '#3f7fb8'], 'flat'); return D.line(x, HH, x, FY, '#8b93b8', 0.9) + D.path('M' + (x - 4) + ' ' + FY + 'L' + x + ' ' + (FY - 6) + 'L' + (x + 4) + ' ' + FY, 'none', 'stroke="#8b93b8" stroke-width=".9"') + '<g ' + (on ? 'class="k-shake"' : '') + '>' + g.def + D.oval(x, HH, 6.8, 2.2, g.url, 'stroke="#2f5f8f" stroke-width=".4" transform="rotate(-8 ' + x + ' ' + HH + ')"') + D.oval(x, HH - 0.7, 1.7, 0.9, '#ffffff', 'opacity=".85"') + '</g>'; };
      var box = function (x, y, w) { var g = P.grad(['#d13453', '#8f1636']); return g.def + D.path('M' + (x - w / 2) + ' ' + y + 'h' + w + 'v3q-' + w / 2 + ' 4.500 -' + w + ' 0z', g.url) + D.rect(x - w / 2 - 0.6, y - 1, w + 1.2, 1.7, '#e0a93c', 0.8); };
      var bar = function (a, b, y, c, t, out) { var x0 = Math.min(vx(a), vx(b)), w = Math.abs(vx(b) - vx(a)); return w < 0.5 ? '' : D.rect(x0 + 0.2, y, w - 0.4, 4.6, c, 0.9) + (!t ? '' : w > t.length * 1.9 ? K.txt(x0 + w / 2, y + 3.6, t, 3.7, '#2b0d1f') : out ? K.txt(out < 0 ? x0 - 1 : x0 + w + 1, y + 3.6, t, 3.7, c, out < 0 ? 'end' : 'start') : ''); };
      var paint = function () {
        var s = '', i, k = show ? show.arm : 1, dk = dim(), help = X.help || X.demo, x = vx(d.x), y = d.y * k, up = show && show.up ? show.up : 0, hit = show && show.hit ? show.hit : null;
        // boxes in the wall: the conductor on the left, Gloria on the right
        s += P.at(MAN[0], MAN[1], 1, maestro({ bald: show && show.bald })) + box(MAN[0], MAN[1], 15) + P.at(88.500, 47.500, 0.72, gloria({ mood: show && (X.won() || !show.hit) ? 'sing' : show ? 'mad' : 'calm', hats: X.memo.wins || 0, gift: X.pick() })) + box(88.500, MAN[1], 17);
        // the orchestra grows by one every time
        s += D.path('M22 57Q50 50 76 57', 'none', 'stroke="#4d3566" stroke-width="1.400"'); for (i = 0; i < Math.min(5, X.memo.wins || 0); i++) s += D.pic(band[i], 29 + i * 10, 50 - Math.sin((i + 1) * 0.52) * 2, 8, X.won() ? 'class="k-bob"' : '');
        s += D.rect(0, FY, 100, 18, '#4a2417') + D.rect(0, FY, 100, 1.1, '#d18a4e'); if (!dk) s += gong(vx(r.sum), hit && hit[0]) + (r.rule ? '' : cymbal(vx(r.diff), hit && hit[1]));
        if (dk) s += D.rect(0, 57.500, 100, FY - 57.500, '#07030c', 0, 'opacity=".8"') + K.txt(d.x < 6 ? 78 : 17, 80, 'lights off', 3.8, '#a58fbd') + P.glow(x, HH + 4, 15, '#fff3c9', 0.55);
        // the floor counts. Zero is where the wall of the stage ends
        for (i = -4; i <= 16; i++) { var big = i % 2 === 0; s += D.line(vx(i), FY, vx(i), FY + (big ? 2 : 1.3), '#ffe9c4', big ? 0.5 : 0.3) + (big ? K.txt(vx(i), FY + 5.6, num(i), 3.8, i ? '#ffe9c4' : '#ffffff') : ''); }
        // while he plans: where he sits and how far he reaches, as bars on the floor
        if (!dk) { s += bar(0, d.x, 94.700, SUN, 'x = ' + num(d.x), -1); if (d.clip) { for (i = 0; i < r.rule[0]; i++) s += bar(d.x * (i + 1), d.x * (i + 2), 94.700, i % 2 ? '#ffb01f' : '#ffd970', 'x'); if (r.rule[1] > 0) s += bar(d.x * (r.rule[0] + 1), d.x + d.y, 94.700, SKY, num(r.rule[1])); if (r.rule[1] < 0) s += bar(d.x + d.y, d.x * (1 + r.rule[0]), 94.700, '#7d6a94', '−' + num(-r.rule[1])); } else s += bar(d.x, d.x + d.y, 94.700, SKY, 'y = ' + num(d.y), 1); if (!r.rule) s += bar(d.x - d.y, d.x, 100, SKY, '− y'); }
        else s += bar(0, d.x, 94.700, SUN, 'x = ' + num(d.x), -1);
        if (!dk && help && !show) s += D.line(vx(r.sum), HH + 8, vx(r.sum), FY, SUN, 0.7, 'class="k-glow" stroke-dasharray="1.4 1.2"');
        s += D.line(x, HH + 19 - up, x, FY + 3, '#ffffff', 0.4, 'opacity=".8"') + P.at(x, HH - up, 1, (dk ? D.line(-2.400, 0.4, -7, 0, '#8a6a5a', 1.7) + D.line(2.400, 0.4, 7, 0, '#8a6a5a', 1.7) : arm(-1, Math.min(y, d.x + 4.6)) + arm(1, Math.min(y, 16.8 - d.x))) + lars({ mood: X.won() ? 'yay' : show && show.hit ? 'wow' : 'calm' }));
        if (dk) s += D.rect(x - 7.5, HH + 1.8, 15, 6, SKY, 1.4) + K.txt(x, HH + 6.2, 'y = ' + num(d.y), 4, '#2b0d1f');
        if (show && show.wig) s += wig(show.wig[0], show.wig[1]);
        // the two rules
        var live = X.teach >= 1 || X.help, a = r.rule && d.clip ? 'x + ' + NAME : 'x + y'; s += sheet(24.500, 30, 45, a + ' = ' + num(r.sum), SUN, { size: d.clip && NAME.length > 4 ? 4.300 : 5 }); s += r.rule ? D.rect(51, 25.700, 46, 8.600, '#fff8ea', 2, 'stroke="' + SKY + '" stroke-width="1"') + D.rect(51, 25.700, 3.200, 8.600, SKY, 1.200) + (d.clip ? K.txt(75.5, 31.800, 'y = ' + NAME, 5, '#2b0d1f') : K.txt(62.5, 31.800, 'y =', 5, '#2b0d1f') + D.rect(70, 26.200, 25, 7.600, '#e9dcc4', 1.600)) : sheet(74, 30, 46, 'x − y = ' + num(r.diff), SKY, { size: 5 });
        if (live && !show) { var one = first(r, d), two = second(r, d), t1 = plus(d.x, d.y) + ' = ' + num(d.x + d.y), t2 = r.rule ? 'y is ' + num(d.y) : num(d.x) + ' − ' + num(d.y) + ' = ' + num(d.x - d.y); s += K.txt(24.500, 38.800, t1, 4, one && help ? '#7df0b4' : '#e6d2f7') + K.txt(74, 38.800, t2, 4, two && help ? '#7df0b4' : '#e6d2f7'); }
        V.set(s + litter(X, FY + 0.4, 6, 94));
      };
      var home = function () { if (stop) stop(); stop = null; show = null; };
      var fit = function () { if (d.clip) d.y = Math.max(0, at(r.rule, d.x)); }, roll = function (v) { var t = d.x; v = Math.max(0, Math.min(15, v)); if (v === t) return false; d.x = v; if (d.clip && d.x + at(r.rule, d.x) > 16) { d.x = t; return false; } fit(); d.moved = true; return true; }, reach = function (v) { v = Math.max(1, Math.min(15, v)); if (v === d.y) return false; d.y = v; d.moved = true; return true; };
      [['left', '◀ Roll', -1], ['right', 'Roll ▶', 1]].forEach(function (q, i) { X.key(q[0], q[1], 13 + i * 24.600, 23, false, q[2] < 0 ? 'Roll Lars one step left' : 'Roll Lars one step right', function () { home(); sound(roll(d.x + q[2]) ? 'tick' : 'no'); }, 4.400, 114); });
      [['short', 'Arms −', -1], ['long', 'Arms +', 1]].forEach(function (q, i) { X.key(q[0], q[1], 62.400 + i * 24.600, 23, false, q[2] < 0 ? 'Shorter arms' : 'Longer arms', function () { home(); if (d.clip) { sound('no'); X.say('His arm is ' + NAME + ' now. Roll him, and it grows by itself.'); return; } sound(reach(d.y + q[2]) ? 'tick' : 'no'); }, 4.400, 114); });
      if (r.rule) {
        var clip = function () { home(); d.clip = true; fit(); d.moved = true; sound('ding'); fx.boom(st, 'star', vx(d.x) + 6, HH, { n: 14 }); fx.note(st, vx(d.x), HH - 18, 'y = ' + NAME, '#ffd970'); X.say('Now his arm is ' + NAME + '. Roll him and watch it grow.'); };
        st.zone({ id: 'arm', x: 2, y: 44, w: 96, h: 44, look: 'ghost', layout: 'free', label: 'His arm', showLabel: false, onDrop: function (sp) { sp.home(); clip(); X.draw(); } });
        tile = X.g(st.sprite({ id: 'tile', html: '<svg viewBox="-12.500 -5 25 10" style="width:100%;height:100%;overflow:visible">' + D.rect(-12.5, -3.4, 25, 8, '#8a5a08', 2) + D.rect(-12.5, -4.4, 25, 8, '#ffd970', 2, 'stroke="#ffffff" stroke-width=".5"') + K.txt(0, 1.4, NAME, NAME.length > 4 ? 5 : 5.6, '#2b0d1f') + '</svg>', w: 25, h: 10, x: 82.500, y: 30, z: 14, drag: true, kind: 'tile', label: 'The tile ' + NAME, tap: function (sp) { if (st.picked) return; sp.shake(); } }));
      }
      var grip = null, x9 = 0, y9 = 0; K.touch(st, { x: 1, y: 56, w: 98, h: 49, z: 11, on: function () { return X.started() && !X.won(); },
        start: function (p) { home(); var a = p[0] - vx(d.x); x9 = p[0]; if (d.clip || Math.abs(a) < 5.5 || p[1] > FY) { grip = 'body'; y9 = d.x; } else { grip = a > 0 ? 'right' : 'left'; if (r.rule && a < 0) { grip = null; K.nope(st, p[0], p[1]); return; } y9 = d.y; } sound('pop'); X.draw(); },
        value: function () { return grip === 'body' ? d.x : d.y; }, want: function (qx) { if (!grip) return null; var n = Math.round((qx - x9) / W); return grip === 'body' ? Math.max(0, Math.min(15, y9 + n)) : Math.max(1, Math.min(15, y9 + (grip === 'right' ? n : -n))); },
        set: function (v) { if ((grip === 'body' ? roll(v) : reach(v))) { sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } } });
      var toy = function (n) { return '<svg viewBox="-22 -16 44 38" style="pointer-events:none;width:100%;height:100%;overflow:visible">' + D.line(-2.4, 0.4, -5 - n * 5, 0, '#f0c3a0', 1.9) + D.line(2.4, 0.4, 5 + n * 5, 0, '#f0c3a0', 1.9) + D.circ(-5 - n * 5, 0, 2.5, '#ffffff') + D.circ(5 + n * 5, 0, 2.5, '#ffffff') + lars({ mood: n > 2 ? 'yay' : n ? 'wow' : 'calm' }) + '</svg>'; };
      X.play({ html: toy(0), w: 72, h: 62, x: 50, y: 66, label: 'Lars the drummer', hand: [58, 80], onTap: function (n, sp) { sp.set({ html: toy(n), w: 72, h: 62 }); fx.boom(st, 'ring', 50, 60, { size: 1 + n * 0.5 }); if (n > 1) sound('toot'); } });
      // wind up, then bang. What is hit rings; a stick that meets nothing flies on
      var bang = function (good) {
        home(); show = { arm: 1, hit: null }; var a = first(r, d), b = second(r, d); sound('toot');
        stop = tween(X, 420, function (k) { show.arm = 1 - k * 0.8; paint(); }, function () { stop = tween(X, 170, function (k) { show.arm = 0.2 + k * 0.8; paint(); }, function () {
          show.hit = [a, b]; fx.shake(st, good ? 1.6 : 0.8); if (a) { sound('ding'); fx.boom(st, 'ring', vx(r.sum), HH, { size: 1.2, colors: [SUN] }); fx.boom(st, 'spark', vx(r.sum), HH, { n: 34, size: 1.2 }); fx.note(st, Math.min(88, vx(r.sum)), HH - 13, 'GONG', SUN); } if (b && !r.rule) { sound('yes'); fx.boom(st, 'ring', vx(r.diff), HH, { size: 1.6, colors: [SKY] }); fx.boom(st, 'spark', vx(r.diff), HH, { n: 26, colors: [SKY, '#ffffff'] }); fx.note(st, Math.max(12, vx(r.diff)), HH - 9, 'TSSS', SKY); } paint();
          if (good) return;
          if (r.rule && a) { sound('no'); fx.note(st, vx(d.x) + 4, HH - 14, 'BOING', '#ffffff'); stop = tween(X, 900, function (k) { show.up = Math.abs(Math.sin(k * 9.4)) * 15 * (1 - k); show.arm = 1 - 0.3 * Math.abs(Math.sin(k * 12)); paint(); }); return; }
          // a stick in the air
          var from = a ? [vx(d.x - d.y), HH] : [Math.min(98, vx(d.x + d.y)), HH]; fx.fly(st, '', from, [MAN[0], MAN[1] - 11], { html: '<svg viewBox="-5 -5 10 10" style="width:100%">' + D.line(-4, 3, 2, -2, '#c98f57', 1) + D.circ(2.6, -2.6, 2, '#ffffff') + '</svg>', size: 9, ms: 560, high: 20, spin: 540, then: function () { if (!show || X.won()) return; sound('chop'); show.bald = true; fx.boom(st, 'dust', MAN[0], MAN[1] - 11, { n: 14, colors: ['#ffffff', '#e8e0f5'] }); stop = tween(X, 1100, function (k) { show.wig = [MAN[0] + k * 52, MAN[1] - 11 - Math.sin(k * 3.14) * 10 + k * k * 46]; paint(); }); } });
        }); });
      };
      return {
        draw: function () { if (tile) { if (d.clip || X.won()) tile.hide(); else if (X.started()) tile.show(); } paint(); },
        point: function () { if (!X.help && !X.demo) return !X.teach || d.moved ? null : r.rule ? [85, 34] : [vx(d.x) + 3, HH + 8]; if (r.rule && !d.clip) return [85, 34]; if (d.x !== r.x) return [d.x < r.x ? 40 : 16, 119]; if (d.y !== r.y) return [d.y < r.y ? 89 : 65, 119]; return null; },
        miss: function () { bang(false); X.later(7000, home); },
        win: function () { bang(true); X.sk.after(700, function () { cheer(X, 50, FY - 6); }); X.say(r.rule ? 'Both rules, one bang. They heard that in the parking lot.' : 'BOTH! They heard that in the parking lot.'); if (X.solo) X.sk.after(1500, function () { fx.finale(X, [SUN, SKY, '#ff7fb0', '#ffffff']); }); },
        begin: function () { X.draw(); }
      };
    }
  };

  var KIND = { lights: LIGHTS, bang: BANG };
  S.shell.add('divawire', function (spec) {
    var kd = function (r) { return KIND[r.kind]; }, of = function (key) { return function (G) { var v = kd(G.r)[key]; return typeof v === 'function' ? v(G.r) : v; }; };
    return K.build('divawire', spec, {
      picks: ['🌹', '🍕', '🧦', '🐟', '🥕', '🍅'], pickKey: 'gifts', pickLabel: 'The crowd throws this', lines: ['What will the crowd throw?', 'Warm up! Tap 3 times.'], intro: 'Pick what the crowd throws. Then warm up.', host: '🎭', hostLabel: 'The stage manager', emoji: '🎭', done: 'Standing ovation!', last: 'Last act. No help this time.', askSize: 4, cheerAt: [50, 42],
      like: function (r) { return kd(r).like(r); },
      read: function (o, name) { var no = function (t) { fail('divawire', name + ' ' + t); }; if (!KIND[o.kind]) no('needs `kind`: lights or bang'); var r = KIND[o.kind].read(o, no); r.kind = o.kind; return r; },
      data: function (G) { return kd(G.r).data(G.r); }, say: of('say'), ask: of('ask'), action: of('action'), win: of('win'), why: of('why'), how: of('how'), lesson: of('lesson'),
      tell: function (G, d) { return kd(G.r).tell(G.r, d); }, steps: function (G, slip) { return kd(G.r).steps(G.r, slip); }, check: function (r, d) { return kd(r).check(r, d); }, trap: function (r, d) { return kd(r).trap(r, d); }, ready: function (r, d) { return kd(r).ready(r, d); },
      scene: function (X) { return kd(X.r).scene(X); }
    });
  });
})();
