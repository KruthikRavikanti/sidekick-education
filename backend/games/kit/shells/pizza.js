/* Sidekick game shell: pizza. Pizza Party. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   A pizza place by the sea, at sunset. Hungry little monsters are the guests. Three jobs, each with its own hands. Every pizza, slice and plate is drawn to scale.

     share: [3, 4]       3 pizzas for 4 friends. Roll the pizza wheel along the rim: the piece between the first cut and the wheel is one slice, and all pizzas are
                         cut like that (1 to 8 slices). Then pull the pan past the friends: everyone it passes takes one slice. The plate shows what a friend has: 3/4 of
                         a pizza. Many ways are right (cut in 4, 3 each; cut in 8, 6 each): all slices gone and everyone has the same. trap: [cuts, slices each]
     eat: [6, 2, 3]      6 friends each eat 2/3 of a pizza. Pull the long paddle out of the oven until there are just enough pizzas (4). trap: a number
     feed: [3, 4]        3 pizzas cut into fourths, one slice each. Pull the line of friends in: how many can eat? (12) trap: a number

   The slip in the picture: slices that are left over are stolen by a gull, a friend who has less cries and looks at the fuller plates.
   Teaching fades: with help the slices go to the friends while the child pulls, later only the first pizza, then nothing until "Serve!".
   Round keys: share ([1 to 5 pizzas, 2 to 8 friends]); or eat ([friends up to 10, a, b] with a whole-number answer up to 10); or feed ([1 to 5 pizzas, 2 to 8 slices],
               answer up to 16); trap; teach, ask, why, win, say, hint, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6), toppings (six emoji). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, TAU = Math.PI * 2, INK = '#4a1f3a';
  var SKIN = ['#ff8fb1', '#63bdf5', '#86d05f', '#ffb347', '#b48cf2', '#4fd0bf', '#ff7f6b', '#f7d046'], BOARD = [50, 58, 20.5];
  var int = function (v) { return typeof v === 'number' && v % 1 === 0; }, clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, sum = function (l) { return l.reduce(function (a, b) { return a + b; }, 0); };

  /* ------------------------------------------------ pizza, always to scale. Angles go clockwise from the top */
  var on = function (cx, cy, R, a) { return [cx + R * Math.sin(a), cy - R * Math.cos(a)]; }, f2 = function (v) { return Math.round(v * 100) / 100; };
  var wedge = function (cx, cy, R, a0, a1) { if (a1 - a0 > TAU - 0.001) return 'M' + f2(cx - R) + ' ' + f2(cy) + 'a' + R + ' ' + R + ' 0 1 1 ' + 2 * R + ' 0a' + R + ' ' + R + ' 0 1 1 ' + -2 * R + ' 0z'; var p = on(cx, cy, R, a0), q = on(cx, cy, R, a1); return 'M' + f2(cx) + ' ' + f2(cy) + 'L' + f2(p[0]) + ' ' + f2(p[1]) + 'A' + R + ' ' + R + ' 0 ' + (a1 - a0 > Math.PI ? 1 : 0) + ' 1 ' + f2(q[0]) + ' ' + f2(q[1]) + 'Z'; };
  // one slice: number i of c
  var slice = function (cx, cy, R, c, i, top, more) {
    var a0 = i * TAU / c, a1 = a0 + TAU / c, m = (a0 + a1) / 2, s = D.path(wedge(cx, cy, R, a0, a1), '#e6a857', 'stroke="#a8622a" stroke-width="' + Math.min(0.6, R * 0.05) + '"') + D.path(wedge(cx, cy, R * 0.87, a0, a1), '#e2553a') + D.path(wedge(cx, cy, R * 0.81, a0, a1), '#ffd768'), p = on(cx, cy, c === 1 ? 0 : R * (c > 5 ? 0.6 : 0.52), m), z = Math.min(R * 0.42, R * 2.6 / c);
    if (R > 9) [0.25, 0.75].forEach(function (k, j) { var q = on(cx, cy, R * (j ? 0.35 : 0.68), a0 + (a1 - a0) * k); s += D.oval(q[0], q[1], R * 0.06, R * 0.045, '#fff3b8'); }); return '<g ' + (more || '') + '>' + s + (R > 4 ? D.pic(top, p[0], p[1], Math.max(2.2, z)) : D.circ(p[0], p[1], R * 0.12, '#d8433d')) + '</g>';
  };
  var ghost = function (cx, cy, R, c, i, col) { return D.path(wedge(cx, cy, R, i * TAU / c, (i + 1) * TAU / c), 'rgba(255,255,255,.35)', 'stroke="' + (col || '#b98a6a') + '" stroke-width=".45" stroke-dasharray="1.100 .9"'); };
  // a pizza in c slices, of which `left` are still there (they go from the top, clockwise)
  var pie = function (cx, cy, R, c, left, top, bare) { var s = '', i; for (i = 0; i < c; i++) s += i < c - left ? (bare ? '' : ghost(cx, cy, R, c, i)) : slice(cx, cy, R, c, i, top); return s; };
  // the uncut one on the board, with its toppings all over
  var whole = function (cx, cy, R, top) { var g = P.grad(['#f3c078', '#e0994a', '#b9702c'], 'ball'), s = g.def + D.circ(cx, cy + R * 0.05, R, '#8a4f22') + D.circ(cx, cy, R, g.url, 'stroke="#a8622a" stroke-width=".5"') + D.circ(cx, cy, R * 0.87, '#e2553a') + D.circ(cx, cy, R * 0.82, '#ffd768'), i, p; for (i = 0; i < 9; i++) { p = on(cx, cy, R * (0.3 + (i % 3) * 0.17), i * 2.4 + 0.5); s += D.oval(p[0], p[1], R * 0.08, R * 0.055, '#fff3b8'); } for (i = 0; i < 8; i++) { p = on(cx, cy, R * (i % 2 ? 0.62 : 0.34), i * TAU / 8 + 0.25); s += D.pic(top, p[0], p[1], R * 0.25); } return s; };
  var plate = function (x, y, R) { return D.oval(x, y + 0.9, R + 1.500, R + 1.100, 'rgba(70,20,50,.22)') + D.circ(x, y, R + 1.300, '#ffffff', 'stroke="#e3dbe6" stroke-width=".35"') + D.circ(x, y, R * 0.86, 'none', 'stroke="#ece6ef" stroke-width=".5"'); };
  var guest = function (x, y, s, i, mood, more) { var k = i % 4; return P.monster(x, y, s * [1, 0.78, 1, 1.02][k], SKIN[i % 8], mood, k).replace(/^<g /, '<g ' + (more || '') + '><g ') + '</g>'; };
  // the gull. It loves a party where something is left over
  var gull = function (x, y, s, mood, more) { return P.at(x, y, s, '<g ' + (more || '') + '>' + D.oval(0, 0.3, 6, 0.9, 'rgba(40,15,50,.25)') + D.path('M-1.500 0v-3M1.800 0v-3', 'none', 'stroke="#f08c2e" stroke-width=".8"') + D.path('M-9 -5.500q3 -1 5 -4.500 4 -3.500 8 -1.500 3.500 2 2.500 6 -2 4 -7 3.500 -5.500 0 -8.500 -3.500z', '#ffffff', 'stroke="#c9c3d6" stroke-width=".35"') + D.path('M-10 -5.800q4 0 6 -3 5 -1.500 6.500 1.500 -3 4 -7.500 3.200 -3 -.2 -5 -1.700z', '#a7adc4') + D.path('M-10 -5.800l-3 .3 3.600 1.300z', '#4d4a66') + D.circ(5, -12, 3.700, '#ffffff', 'stroke="#c9c3d6" stroke-width=".35"') + D.path('M3 -10.500q-1.500 2.500 -.5 4h4q1.800 -2 1.500 -4z', '#ffffff')
    + (mood === 'full' ? '' : D.path('M8 -13q4.500 .2 5.500 2.200 -2.500 .9 -5.800 .4z', '#ffb02e', 'stroke="#d97f12" stroke-width=".3"') + D.path('M12 -11.300q1.300 .2 1.400 1.500l-1.500 -.6z', '#d8433d')) + D.circ(5.900, -12.700, 0.95, '#2a1b33') + D.circ(6.200, -13, 0.3, '#fff') + D.path(mood === 'grumpy' ? 'M4.200 -14.600l3.400 1.200' : 'M4.200 -13.600q1.600 -1.200 3.300 0', 'none', 'stroke="#2a1b33" stroke-width=".55"') + '</g>'); };
  // the wheel, standing on the rim, its handle pointing away from the middle. a: the angle
  var roller = function (a) { return '<g transform="rotate(' + f2(a * 180 / Math.PI) + ')"><path d="M-.9 -3.500h1.800v3.500h-1.800z" fill="#6b7487"/><rect x="-1.700" y="-9.800" width="3.400" height="6.800" rx="1.700" fill="#e4572e" stroke="#9c3315" stroke-width=".4"/><rect x="-1" y="-9.200" width=".8" height="5" rx=".4" fill="#ffffff" opacity=".5"/><circle cy="1.600" r="4.500" fill="#8d96a8"/><circle cy="1.400" r="4.300" fill="#dfe5ee"/><circle cy="1.400" r="3" fill="none" stroke="#b9c2d0" stroke-width=".5"/><circle cy="1.400" r="1.100" fill="#6b7487"/><path d="M-2.600 -.6q1 -1.500 2.600 -1.700" fill="none" stroke="#ffffff" stroke-width=".8" stroke-linecap="round"/></g>'; };
  // a line of words and fractions, centered: eq(x, y, 6, ['3 ÷ 5 =', [3, 5]], color)
  var eq = function (x, y, size, parts, c) { var w = parts.map(function (p) { return Array.isArray(p) ? Math.max(String(p[0]).length, String(p[1]).length) * size * 0.62 + 1.500 : String(p).length * size * 0.56 + 1; }), at = x - sum(w) / 2, s = ''; parts.forEach(function (p, i) { s += Array.isArray(p) ? D.frac(at + w[i] / 2, y - size * 0.32, p[0], p[1], size * 0.86, c) : K.txt(at + w[i] / 2, y, p, size, c); at += w[i]; }); return s; };

  /* ------------------------------------------------ where the friends sit */
  // share: the pan starts at the left, the friends sit in one row or two. at(i): the plate of friend i
  var seats = function (r) {
    var F = r.F, m = r.kind === 'share' ? Math.ceil(r.P / F) : 1, rows = F > 5 || (F === 4 && m > 1) ? 2 : 1, per = Math.ceil(F / rows), x0 = r.kind === 'share' ? 18 : 3, sp = (r.kind === 'share' ? 80 : 94) / per, ys = r.kind === 'share' ? (rows === 1 ? [88] : [67, 98]) : rows === 1 ? [93] : [76.5, 101];
    var R = r.kind === 'share' ? Math.min(rows === 1 ? 8.3 : 7.6, (sp - 2.6) / (2 * m) - (m > 1 ? 0.6 : 0)) : 6.2; return { m: m, rows: rows, per: per, sp: sp, R: R, ys: ys, half: sp * 0.36, band: rows === 1 ? 13 : 11, at: function (i) { var row = Math.floor(i / per), n = row ? F - per : per; return [x0 + sp * ((i % per) + 0.5 + (per - n) / 2), ys[row], row]; } };
  };
  // the wheel: which number of slices has a slice as wide as this turn
  var cutsAt = function (a) { a = ((a % TAU) + TAU) % TAU; var t = Math.min(a, TAU - a), c, best = 1, e = Math.abs(t - 0); if (t < TAU / 8 * 0.62) return 1; e = 9; for (c = 2; c <= 8; c++) if (Math.abs(TAU / c - t) < e) { e = Math.abs(TAU / c - t); best = c; } return best; };
  // eat and feed: how far a pull is
  var rail = function (r) { var top = r.kind === 'eat' ? Math.min(10, Math.max(r.ans, r.trap) + 2) : Math.min(16, Math.max(r.ans, r.trap) + 3), x0 = r.kind === 'eat' ? 21 : 12, st = Math.min(r.kind === 'eat' ? 13.4 : 9, ((r.kind === 'eat' ? 95 : 94) - x0) / top); return { max: top, step: st, y: r.kind === 'eat' ? 46 : 98, x: function (n) { return x0 + n * st; }, n: function (x) { return clamp(Math.round((x - x0) / st), 0, top); } }; };

  // the place: a terrace by the sea, the sun goes down, lights on a string
  K.look('pizza', { world: 'dusk|none|0||wood|2', host: '🧑‍🍳', fx: 'chomp', face: function (m) { // the cook is a tomato
    var g = P.grad(['#ff8a6b', '#e8402f', '#b8261f'], 'ball'), h = P.grad(['#ffffff', '#f1ecf4']), ink = '#3b1526'; return g.def + h.def + '<path d="M14 104q4-20 36-20t36 20z" fill="#ffffff"/><path d="M42 84l8 9 8-9z" fill="#4f9f4a"/>' + D.oval(50, 58, 38, 33, g.url) + '<ellipse cx="34" cy="42" rx="9" ry="5" fill="#fff" opacity=".35" transform="rotate(-25 34 42)"/><path d="M50 31q-6 7-16 5 4 6 11 5-1 5 5 9 6-4 5-9 7 1 11-5-10 2-16-5z" fill="#4f9f4a"/>' + '<g fill="' + h.url + '" stroke="#d8cfe0" stroke-width="1"><circle cx="35" cy="15" r="11"/><circle cx="65" cy="15" r="11"/><circle cx="50" cy="10" r="13"/><path d="M34 14h32l-2 19H36z"/></g>'
      + (m === 'yay' ? '<path d="M29 58q6-8 12 0M59 58q6-8 12 0" fill="none" stroke="' + ink + '" stroke-width="3.6" stroke-linecap="round"/>' : [35, 65].map(function (x) { return D.circ(x, 57, m === 'oh' ? 8 : 7, '#fff') + D.circ(x + 1, 58, 4, ink) + D.circ(x + 2.500, 56, 1.400, '#fff'); }).join('')) + '<path d="M50 66q-7-5-16 0 2 5 8 4 5 0 8-3 3 3 8 3 6 1 8-4-9-5-16 0z" fill="' + ink + '"/>' + (m === 'oh' ? D.oval(50, 78, 4, 5, '#7d1d2b') : m === 'yay' ? '<path d="M40 72q10 4 20 0-2 11-10 11t-10-11z" fill="#7d1d2b"/>' : '<path d="M43 75q7 5 14 0" fill="none" stroke="' + ink + '" stroke-width="2.600" stroke-linecap="round"/>');
  }, art: function (p) {
    var T = p.T, y = p.top, sea = y + 14, deck = y + 26, q = P.grad(['#4b3a86', '#b4568f', '#ff9a76', '#ffd9a0']), w = P.grad(['#f59a7e', '#a9548f', '#5b3f8c']), d = P.grad(['#d9905c', '#b56a40', '#8a4a34']), s = q.def + w.def + d.def + D.rect(0, 0, 100, T, q.url), i;
    s += D.circ(76, sea, 15, '#ffe9b0', 'opacity=".35"') + D.circ(76, sea, 9.500, '#fff0b8') + D.oval(24, y - 9, 14, 1.300, '#ffc7a8', 'opacity=".5"') + D.oval(48, y - 3, 17, 1.100, '#ffd9b8', 'opacity=".45"') + D.rect(0, sea, 100, T, w.url); for (i = 0; i < 9; i++) s += D.rect(76 - 9 + (i * 5) % 8 - i * 0.4, sea + 1 + i * 1.300, 12 - i * 0.7, 0.6, '#fff0b8', 0.3, 'opacity=".75"'); for (i = 0; i < 12; i++) s += D.path('M' + ((i * 31) % 92) + ' ' + (sea + 2 + (i * 7) % 11) + 'q2 -.8 4 0t4 0', 'none', 'stroke="#ffd0c0" stroke-width=".35" opacity=".6"');
    s += P.at(16, sea + 1.500, 0.42, D.path('M-9 -3h18q-2 4.600 -4.500 4.600h-9.500q-3 0 -4 -4.600z', '#7a2f5a') + D.path('M0 -3.500v-13q7 5 6.500 12z', '#ffe6d0') + D.path('M-1 -4v-10q-5 4 -5 10z', '#ffc7b0'));
    s += D.rect(0, deck, 100, T, d.url); for (i = 0; i < 9; i++) s += D.path('M' + (50 + (i - 4) * 15) + ' ' + deck + 'L' + (50 + (i - 4) * 34) + ' ' + T, 'none', 'stroke="#7a3d2a" stroke-width=".5" opacity=".45"'); s += D.rect(0, deck, 100, 1.300, '#f0b483') + D.rect(0, deck - 7, 100, 1.300, '#8a4a34'); for (i = 0; i < 12; i++) s += D.rect(i * 9 + 1, deck - 6.500, 1.200, 7, '#a55f3f');
    s += D.path('M0 6Q25 17 50 9T100 7', 'none', 'stroke="#3a2352" stroke-width=".5"'); for (i = 0; i < 11; i++) { var x = 4 + i * 9.200, t = x / 100, ly = 6 + (x < 50 ? Math.sin(x / 50 * Math.PI) * 5.500 + x * 0.06 : 3 + Math.sin((x - 50) / 50 * Math.PI) * 2 - (x - 50) * 0.04); s += D.circ(x, ly + 2, 3.600, ['#ffe27a', '#ff9f6b', '#ffb8d2'][i % 3], 'opacity=".28"') + D.circ(x, ly + 2, 1.300, ['#fff0a8', '#ffc08f', '#ffd0e2'][i % 3]); }
    return s;
  } });

  S.shell.add('pizza', function (spec) {
    return K.build('pizza', spec, {
      picks: ['🍅', '🧀', '🥓', '🌿', '🫐', '🥕'], pickKey: 'toppings', pickLabel: 'Pick this topping', lines: ['Pick a topping!', 'Toss the dough! Tap 3 times.'], intro: 'Pick a topping. Toss the dough!',
      host: '🧑‍🍳', hostLabel: 'The cook, a tomato', emoji: '🍽', done: 'Not a crumb left!', last: 'Last party. You can do it!', askSize: 4.1, cheerAt: [50, 34], height: 124, pickY: 106, like: function (r) { return r.kind; },
      read: function (o, name) {
        var q, ans;
        if (Array.isArray(o.share)) { q = o.share; if (!int(q[0]) || !int(q[1]) || q[0] < 1 || q[0] > 5 || q[1] < 2 || q[1] > 8) fail('pizza', name + ' needs `share`: [1 to 5 pizzas, 2 to 8 friends]');
          if (!Array.isArray(o.trap) || o.trap.length !== 2 || !(o.trap[0] >= 1 && o.trap[0] <= 8) || !(o.trap[1] >= 1 && o.trap[1] <= 12) || o.trap[1] * q[1] === q[0] * o.trap[0]) fail('pizza', name + ' needs a `trap`: [cuts, slices each] that is not a fair share of everything');
          return { kind: 'share', P: q[0], F: q[1], trap: o.trap }; }
        if (Array.isArray(o.eat)) { q = o.eat; ans = q[0] * q[1] / q[2]; if (!int(q[0]) || q[0] < 2 || q[0] > 10 || !int(q[1]) || !int(q[2]) || q[2] < 2 || q[2] > 8 || q[1] < 1 || q[1] >= q[2] || !int(ans) || ans > 10) fail('pizza', name + ' needs `eat`: [friends, a, b] where friends × a/b is a whole number of pizzas up to 10');
          if (!int(o.trap) || o.trap < 1 || o.trap > 10 || o.trap === ans) fail('pizza', name + ' needs a `trap` from 1 to 10 that is not the answer'); return { kind: 'eat', F: q[0], a: q[1], b: q[2], ans: ans, trap: o.trap }; }
        if (Array.isArray(o.feed)) { q = o.feed; ans = q[0] * q[1]; if (!int(q[0]) || !int(q[1]) || q[0] < 1 || q[0] > 5 || q[1] < 2 || q[1] > 8 || ans > 16) fail('pizza', name + ' needs `feed`: [pizzas, slices in each] with up to 16 slices in all');
          if (!int(o.trap) || o.trap < 1 || o.trap > 16 || o.trap === ans) fail('pizza', name + ' needs a `trap` from 1 to 16 that is not the answer'); return { kind: 'feed', P: q[0], b: q[1], ans: ans, trap: o.trap }; }
        fail('pizza', name + ' needs `share`, `eat` or `feed`');
      },
      // share: w the slices the wheel shows, a the slices every pizza is cut into (0: not cut yet), left: slices on each pizza, got: for every friend the pizzas their slices came from. eat, feed: b, how many
      data: function (G) { var r = G.r, i, got = []; for (i = 0; i < (r.kind === 'share' ? r.F : 0); i++) got.push([]); return { w: 1, a: 0, left: [], got: got, b: 0 }; },
      say: function (G) { var k = G.r.kind; return k === 'share' ? 'Roll the wheel to cut. Then pull the pan past your friends.' : k === 'eat' ? 'Pull pizzas out of the oven. Get just enough.' : 'Pull the line of friends in. One slice each.'; },
      ask: function (G) { var r = G.r; return r.kind === 'share' ? r.P + (r.P === 1 ? ' pizza' : ' pizzas') + ' for ' + r.F + ' friends. Share it all!' : r.kind === 'eat' ? r.F + ' friends eat {' + r.a + '/' + r.b + '} each. How many pizzas?' : r.P + (r.P === 1 ? ' pizza' : ' pizzas') + ', {1/' + r.b + '} each. How many friends?'; }, action: 'Serve!',
      win: function (G) { var r = G.r; return r.kind === 'share' ? 'Yes! ' + r.P + ' ÷ ' + r.F + ' = ' + r.P + '/' + r.F + ' of a pizza each.' : r.kind === 'eat' ? 'Yes! ' + r.F + ' × ' + r.a + '/' + r.b + ' = ' + r.ans + ' pizzas.' : 'Yes! ' + r.P + ' ÷ 1/' + r.b + ' = ' + r.ans + ' friends.'; },
      why: function (G) { var r = G.r; return r.kind === 'share' ? 'Cut every pizza into as many slices as there are friends. Then each friend gets one slice from every pizza.' : r.kind === 'eat' ? 'Count the slices everyone needs in all. How many whole pizzas is that?' : 'Each pizza gives ' + r.b + ' slices. How many slices in all the pizzas?'; },
      how: function (G) {
        var r = G.r; if (r.kind === 'share') return ['Roll the wheel. One slice for each friend!', { at: 2, say: 'Pull the pan past them. Everyone takes a slice!' }];
        return r.kind === 'eat' ? ['Every friend wants ' + r.a + (r.a === 1 ? ' slice. ' : ' slices. ') + 'A pizza has ' + r.b + '.', { at: 1, say: 'Pull until there is enough for everyone.' }] : ['Every friend eats one slice.', { at: 1, say: 'Pull more in, until every slice has a friend.' }];
      },
      lesson: function (G) {
        var r = G.r, l = [], i, n; if (r.kind === 'share') return [r.F + ' friends, so cut every pizza into ' + r.F + ' equal slices.', { at: 2, say: 'Each friend takes 1 slice from every pizza. That is ' + r.P + '.' }, { at: 99, say: r.P + ' slices make {' + r.P + '/' + r.F + '}' + (r.P > r.F ? '. More than a whole pizza!' : ' of a pizza. Nothing is left!') }];
        if (r.kind === 'eat') { n = r.F * r.a; for (i = 1; i <= r.ans; i++) l.push(i * r.b); return ['{' + r.a + '/' + r.b + '} of a pizza is ' + r.a + ' of its ' + r.b + ' slices.', { at: 1, say: r.F + ' friends, ' + r.a + (r.a === 1 ? ' slice' : ' slices') + ' each. That is ' + n + ' slices.' }, { at: 2, say: 'One pizza gives ' + r.b + '. Count: ' + l.join(', ') + '.' }]; }
        return ['One pizza has ' + r.b + ' slices, so it feeds ' + r.b + ' friends.', { at: 1, say: 'Pizza 1 is shared out. Go on with pizza 2!' }, { at: 99, say: r.P + ' pizzas, ' + r.b + ' slices each: ' + r.ans + ' slices for ' + r.ans + ' friends.' }];
      },
      steps: function (G, slip) {
        var r = G.r, out = [], i, p, q; if (r.kind !== 'share') { var L = rail(r), want = slip ? r.trap : r.ans, by = r.kind === 'eat' ? 1 : r.b; if (G.demo && !slip) for (i = by; i < want; i += by) out.push({ drag: 'pull', toXY: [L.x(i), L.y] }); out.push({ drag: 'pull', toXY: [L.x(want), L.y] }); return out; }
        var c = slip ? r.trap[0] : r.F, each = slip ? r.trap[1] : r.P, g = seats(r), go = function (x, y) { out.push({ drag: 'pan', toXY: [x, y] }); }; if (c > 1) { q = on(BOARD[0], BOARD[1], BOARD[2] + 3.500, TAU / c); out.push({ drag: 'wheel', toXY: q }); } out.push({ tap: 'cut' });
        if (c === r.F) { for (p = 0; p < Math.min(each, r.P); p++) { go(97, g.ys[0]); if (g.rows > 1) go(97, g.ys[1]); } return out; }
        // any other way to cut: pick the pan up with a tap, then tap the friends one after the other
        out.push({ tap: 'pan' }); for (q = 0; q < each; q++) for (i = 0; i < r.F && out.length < 38; i++) out.push({ tap: 'p' + (i + 1) });
        return out;
      },
      check: function (r, d) { return r.kind === 'share' ? d.a > 0 && !sum(d.left) && d.got.every(function (l) { return l.length > 0 && l.length === d.got[0].length; }) : d.b === r.ans; },
      trap: function (r, d) { return r.kind === 'share' ? d.a === r.trap[0] && (r.trap[1] * r.F <= r.P * d.a ? d.got.every(function (l) { return l.length === r.trap[1]; }) : !sum(d.left) && d.got.some(function (l) { return l.length !== d.got[0].length; })) : d.b === r.trap; },
      ready: function (r, d) { return r.kind === 'share' ? d.got.some(function (l) { return l.length > 0; }) : d.b > 0; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, M = X.memo, k = r.kind, V = K.view(X, 0, -1, 100, 125, 3, true), top = X.pick(), served = false, thief = false, party = false, tossed = 0, side = 1, g = k === 'feed' ? null : seats(r), L = k === 'share' ? null : rail(r), fresh = -1, held = false, i; M.boxes = M.boxes || 0;
        var full = function () { return X.teach >= 2 || X.help; }, live = function () { return X.started() && !X.won(); };
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 60, h: 48, x: 50, y: 66, label: 'The dough', hand: [56, 72], onTap: function (n) { tossed = n; sound('pop'); fx.boom(st, 'dust', 50, 84, { n: 14, colors: ['#ffffff', '#fff3df'] }); fx.note(st, 50, 48, ['Up!', 'Higher!', 'Got it!'][n - 1], '#ffffff'); } });

        /* ---------- share: the wheel, then the pan */
        var wheel, cut, pan, again, friends = [], stage = function () { return k !== 'share' ? '' : d.a ? 'deal' : 'cut'; }, cur = function () { for (var p = 0; p < d.left.length; p++) if (d.left[p] > 0) return p; return -1; }, last = -1, was = null;
        var moved = function () { d.moved = k === 'share' ? d.got.some(function (l) { return l.length; }) : d.b > 0; }, touched = function () { X.wave += 1; served = false; thief = false; X.say(X.askFor()); };
        var roll = function (x, y) { var a = Math.atan2(x - BOARD[0], -(y - BOARD[1])), c = cutsAt(a); side = a < 0 ? -1 : 1; if (c !== d.w) { d.w = c; sound('tick'); fx.boom(st, 'dust', x, y, { n: 3 }); X.draw(); } return c; };
        var rim = function () { return on(BOARD[0], BOARD[1], BOARD[2] + 3.500, d.w === 1 ? 0 : side * TAU / d.w); }, park = function () { var p = rim(); wheel.setHome(p[0], p[1]); wheel.moveTo(p[0], p[1], { jump: true }); };
        // the friend the pan is at. It has to leave a friend before this friend can take the next slice
        var near = function (x, y) { var n; for (n = 0; n < r.F; n++) { var a = g.at(n), out = n === last ? 2 : 0; if (Math.abs(x - a[0]) < g.half + out && Math.abs(y - a[1]) < g.band + out) return n; } return -1; };
        var give = function (n) { var p = cur(); if (p < 0) return false; d.left[p] -= 1; d.got[n].push(p); fresh = n; moved(); sound('pop'); var a = g.at(n); fx.boom(st, 'spark', a[0], a[1], { n: 6, colors: ['#ffd768', '#ffffff'] }); if (full()) fx.note(st, a[0], a[1] - 8, d.got[n].length + '/' + d.a, '#ffe27a'); X.draw(); fresh = -1; return true; };
        var sweep = function (x, y) { var p = was || [x, y], n = Math.max(1, Math.ceil(Math.hypot(x - p[0], y - p[1]))), q, f; for (q = 1; q <= n; q++) { f = near(p[0] + (x - p[0]) * q / n, p[1] + (y - p[1]) * q / n); if (f !== last) { last = f; if (f >= 0 && d.left[mine] > 0) give(f); } } was = [x, y]; }, mine = 0;
        var base = function () { // the pan waits at the left end of the row where the next friend sits
          var n = d.got.map(function (l) { return l.length; }), q = n.indexOf(Math.min.apply(null, n)), y = g.ys[g.at(q)[2]]; pan.setHome(9.5, y); pan.moveTo(9.5, y, { jump: true }); if (cur() >= 0) pan.pop(); };
        if (k === 'share') {
          wheel = X.g(st.sprite({ id: 'wheel', html: '', w: 17, h: 17, x: 50, y: 32, z: 14, drag: 'free', label: 'The pizza wheel. Roll it along the rim, or use the arrow keys.' }));
          wheel.el.addEventListener('pointermove', function () { if (wheel.el.classList.contains('sk-held') && live()) { if (!held) { held = true; touched(); } roll(wheel.x, wheel.y); } });
          st.on('change', function () { if (!live() || k !== 'share') return; if (!d.a) { if (held || wheel.x !== wheel.homeX || wheel.y !== wheel.homeY) { held = false; roll(wheel.x, wheel.y); park(); X.draw(); } } });
          wheel.el.addEventListener('keydown', function (e) { if (!live() || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return; e.preventDefault(); d.w = clamp(d.w + (e.key === 'ArrowRight' ? 1 : -1), 1, 8); sound('tick'); park(); X.draw(); });
          cut = X.key('cut', 'Cut!', 50, 46, true, 'Cut all the pizzas like this', function () { if (d.a) return; d.a = d.w; d.left = []; for (i = 0; i < r.P; i++) d.left.push(d.a); touched(); sound('chop'); K.sound('ding'); fx.shake(st, 0.6); fx.note(st, 50, 50, 'Zip! Zip!', '#ffffff'); fx.boom(st, 'spark', 50, 58, { n: 30, colors: ['#ffd768', '#e6a857', '#ffffff'] }); base(); }, 5.2, 98, 12);
          again = K.hot(X, 'again', 92, 33.5, 14, 14, 'Cut again: all slices go back', function () { d.a = 0; d.left = []; d.got = d.got.map(function () { return []; }); moved(); touched(); sound('toot'); last = -1; park(); }, 9);
          for (i = 0; i < r.F; i++) (function (n) { var a = g.at(n); friends.push(K.hot(X, 'p' + (n + 1), a[0], a[1] - 3, Math.min(g.sp - 0.6, 24), g.R * 2 + 9, 'Friend ' + (n + 1), function () { touched(); if (st.picked === pan) { if (!give(n)) sound('no'); return; } if (!d.got[n].length) { sound('air'); return; } d.left[d.got[n].pop()] += 1; moved(); sound('tick'); }, 7)); })(i);
          pan = X.g(st.sprite({ id: 'pan', html: '', w: g.R * 2 + 4, h: g.R * 2 + 4, x: 9.5, y: g.ys[0], z: 15, drag: 'free', label: 'The pan. Pull it past the friends: everyone takes one slice.' }));
          pan.el.addEventListener('pointerdown', function () { was = null; last = -1; mine = cur(); });
          pan.el.addEventListener('pointermove', function () { if (!pan.el.classList.contains('sk-held') || !live()) return; if (!was) { was = [pan.homeX, pan.homeY]; last = near(was[0], was[1]); touched(); } sweep(pan.x, pan.y); });
          ['pointerup', 'pointercancel'].forEach(function (t) { pan.el.addEventListener(t, function () { if (!was) return; was = null; if (cur() !== mine) base(); else if (g.ys.some(function (y) { return Math.abs(pan.y - y) < g.band; })) base(); else { var hx = clamp(pan.x, g.R + 2.500, 97.500 - g.R), hy = clamp(pan.y, 30, 108); pan.setHome(hx, hy); pan.moveTo(hx, hy); } X.draw(); }); });
        }

        /* ---------- eat and feed: one long pull */
        var pull, set = function (n) { if (n === d.b) return; d.b = n; moved(); sound(n ? 'pop' : 'tick'); X.draw(); };
        if (k !== 'share') {
          pull = X.g(st.sprite({ id: 'pull', html: '', w: k === 'eat' ? 14 : 13, h: k === 'eat' ? 14 : 20, x: L.x(0), y: L.y, z: 15, drag: 'free', label: (k === 'eat' ? 'The handle of the paddle. Pull it out, or use the arrow keys.' : 'The first friend in the line. Pull, or use the arrow keys.') }));
          pull.el.addEventListener('pointermove', function () { if (!pull.el.classList.contains('sk-held') || !live()) return; if (!held) { held = true; touched(); } set(L.n(pull.x)); });
          var snap = function () { pull.setHome(L.x(d.b), L.y); pull.moveTo(L.x(d.b), L.y); };
          st.on('change', function () { if (!live()) return; if (pull.x !== pull.homeX || pull.y !== pull.homeY || held) { held = false; set(L.n(pull.x)); snap(); X.draw(); } });
          pull.el.addEventListener('keydown', function (e) { if (!live() || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return; e.preventDefault(); touched(); set(clamp(d.b + (e.key === 'ArrowRight' ? 1 : -1), 0, L.max)); snap(); X.draw(); });
        }
        // how many slices have gone to the friends already: all of them with help, those of the first pizza with a little help, none before serving
        var dealt = function () { var have = k === 'eat' ? d.b * r.b : r.P * r.b, need = k === 'eat' ? r.F * r.a : d.b, all = Math.min(have, need); return served || X.won() || full() ? all : X.teach >= 1 ? Math.min(all, r.b) : 0; };

        /* ---------- pictures */
        var cloth = function (y, h) { var s = D.rect(1, y + 1.200, 98, h, 'rgba(60,20,50,.3)', 3) + D.rect(1, y, 98, h, '#fff7ea', 3), i; for (i = 0; i < 12; i++) s += D.rect(2.500 + i * 8.100, y + 0.4, 4, h - 0.8, '#ff8f7a', 0.6, 'opacity=".32"'); return s + D.rect(1, y, 98, 1.500, '#ffffff', 0.8, 'opacity=".8"'); };
        var tear = function (x, y, s) { return D.path('M' + (x + 3.400 * s) + ' ' + y + 'q-1.300 2.200 0 2.900 1.300 -.7 0 -2.900z', '#7fd0ff', 'class="k-glow"'); };
        var sign = function (x, y, a, b, size) { return D.rect(x - size * 0.8, y - size * 1.05 + 0.6, size * 1.600, size * 2.400, 'rgba(60,20,50,.35)', 1) + D.rect(x - size * 0.8, y - size * 1.05, size * 1.600, size * 2.400, '#ffe27a', 1, 'stroke="#c98a2e" stroke-width=".35"') + D.frac(x, y - size * 0.02, a, b, size, INK); };
        var board = function () { // cutting: the big pizza, the wheel on its rim, the others wait and are cut the same
          var c = d.w, R = BOARD[2], x = BOARD[0], y = BOARD[1], w = P.grad(['#f0c48c', '#cf9355', '#a96b35'], 'ball'), s = w.def, i, a, p; s += D.oval(x, y + 3, R + 8, R + 7, 'rgba(50,15,40,.3)') + D.circ(x, y + 1.200, R + 7, '#8a5426') + D.circ(x, y, R + 7, w.url) + D.circ(x, y, R + 5, 'none', 'stroke="#a96b35" stroke-width=".4" opacity=".6"') + whole(x, y, R, top);
          if (c > 1) { s += D.path(wedge(x, y, R, side < 0 ? -TAU / c : 0, side < 0 ? 0 : TAU / c), 'rgba(255,255,255,.42)'); for (i = 0; i < c; i++) { p = on(x, y, R + 0.6, i * TAU / c); s += D.line(x, y, p[0], p[1], '#8a3a1c', 1) + D.line(x, y, p[0], p[1], '#fff3d0', 0.4); } a = side * TAU / c / 2; p = on(x, y, R * (c > 5 ? 0.66 : 0.56), a); s += D.circ(p[0], p[1], c > 6 ? 4.300 : 5.200, '#ffffff', 'opacity=".9"') + D.frac(p[0], p[1] - 0.4, 1, c, c > 6 ? 3.300 : 4.100, INK); } else { p = on(x, y, R + 0.6, 0); s += D.line(x, y - R - 0.6, x, y - R + 6, '#8a3a1c', 1); }
          if (full() || (X.teach && !d.moved && c === 1)) { p = on(x, y, R + 3.500, TAU / r.F); if (c !== r.F) s += D.circ(p[0], p[1], 5, 'rgba(255,255,255,.35)', 'class="k-glow" stroke="#ffffff" stroke-width=".9" stroke-dasharray="1.600 1.200"'); }
          for (i = 0; i < r.P - 1; i++) { p = [i % 2 ? 91 : 9, 38 + Math.floor(i / 2) * 17]; s += plate(p[0], p[1], 6) + pie(p[0], p[1], 6, c, c, top); } for (i = 0; i < r.F; i++) s += guest(50 + (i - (r.F - 1) / 2) * Math.min(13, 92 / r.F), 121.500, Math.min(0.78, 5.400 / r.F + 0.1), i, 'wow', 'class="k-bob" style="animation-delay:-' + i * 0.4 + 's"'); return s;
        };
        var friend = function (n, mood) { var a = g.at(n), s = g.rows === 1 ? 1.05 : 0.8; return guest(a[0], a[1] - g.R * 0.85, s, n, mood, X.won() ? 'class="k-bob"' : ''); };
        var table = function () { // dealing: pizzas that wait, the friends with their plates, the pan
          var s = '', i, j, p = was ? mine : cur(), c = d.a, most = Math.max.apply(null, d.got.map(function (l) { return l.length; })), least = Math.min.apply(null, d.got.map(function (l) { return l.length; })), wait = d.left.map(function (v, q) { return q; }).filter(function (q) { return q !== p && d.left[q] > 0; }), left = sum(d.left);
          wait.forEach(function (q, j) { var x = 9.500 + j * Math.min(2 * g.R + 2.400, 72 / Math.max(1, r.P - 1)); s += plate(x, 36, g.R) + pie(x, 36, g.R, c, d.left[q], top); }); if (!X.won()) s += D.rect(85.500, 26.500, 13, 14, 'rgba(255,255,255,.85)', 2.500) + '<g transform="translate(92 35.200) scale(.78)">' + roller(0.6) + '</g>';
          for (j = 0; j < g.rows; j++) { for (i = 0; i < r.F; i++) if (g.at(i)[2] === j) s += friend(i, served && !X.won() ? (d.got[i].length < most ? 'sad' : left ? 'wow' : 'chew') : X.won() ? 'happy' : d.got[i].length ? 'chew' : 'wow'); s += cloth(g.ys[j] - g.R * 0.62 - 1, g.R * 1.62 + 4.500); for (i = 0; i < r.F; i++) if (g.at(i)[2] === j) s += dish(i, served && !X.won() && d.got[i].length < most); }
          if (thief && left) s += gull(66, 45, 1.1, '', 'class="k-bob"'); return s + (X.teach >= 2 && !was && !X.won() && p >= 0 ? '<g class="k-glow">' + D.arrow(9.500 + g.R + 2, pan.homeY + g.R + 3.500, 95, pan.homeY + g.R + 3.500, '#ffffff', 1.100) + '</g>' : '');
        };
        var dish = function (n, sad) { // what a friend has, laid together: 3 slices of 1/5 are 3/5 of a pizza
          var a = g.at(n), h = d.got[n].length, c = d.a, m = Math.max(g.m, Math.ceil(h / c)), gap = m > 1 ? Math.min(2 * g.R + 1.600, (g.sp - 2 * g.R - 2) / (m - 1)) : 0, s = '', j, q, x; for (j = 0; j < m; j++) { x = a[0] + (j - (m - 1) / 2) * gap; s += plate(x, a[1], g.R); for (q = j * c; q < Math.min(h, (j + 1) * c); q++) s += slice(x, a[1], g.R, c, q % c, top, n === fresh && q === h - 1 && !fx.calm ? 'class="k-pop"' : ''); } if (sad) s += tear(a[0], a[1] - g.R - (g.rows === 1 ? 6 : 4.500), 1); if (h && (full() || X.won() || (X.teach === 1 && n === 0))) s += sign(a[0] + (m > 1 ? 0 : g.R * 0.98), a[1] + g.R * 0.7, h, c, 3.200); return s;
        };
        var oven = function () { var b = P.grad(['#d9765a', '#b04f3c', '#7e332d']), h = P.grad(['#ffdf6b', '#ff8a2b', '#c0341d'], 'ball'), s = b.def + h.def + D.path('M-2 64V34q0 -8 10 -8t11 9V64z', b.url, 'stroke="#6b2a26" stroke-width=".6"'), i, j; for (j = 0; j < 7; j++) for (i = 0; i < 4; i++) s += D.rect(-3 + i * 6 + (j % 2) * 3, 29 + j * 5, 5.400, 4.200, '#ffffff', 0.5, 'opacity=".08"'); return s + D.path('M4 57V42q0 -7 8 -7h7v22z', '#3a1420') + D.path('M6 57V43q0 -5.500 7 -5.500h6V57z', h.url, 'opacity=".9" class="k-glow"') + D.rect(-2, 57, 21, 3, '#8a4a34') + D.rect(4, 20, 7, 9, '#7e332d', 1); };
        var order = function () { // eat: the paddle with the pizzas on it, and the friends with the piece they want
          var n = d.b, s = '', i, j, R = g.R, out = dealt(), full1 = served || X.won(), y = L.y; s += D.rect(8, y + 3.200, L.x(n) - 6, 4.200, 'rgba(50,15,40,.28)', 2) + D.rect(8, y - R * 0.55, L.x(n) - 9, R * 1.100, '#d9a066', 2, 'stroke="#9a6238" stroke-width=".5"'); for (i = n - 1; i >= 0; i--) { var x = L.x(n) - 6.800 - i * L.step, gone = clamp(out - i * r.b, 0, r.b); s += D.oval(x, y + 1, R + 0.4, R, 'rgba(50,15,40,.25)') + pie(x, y, R, r.b, r.b - gone, top); }
          s += oven(); for (j = 0; j < g.rows; j++) { for (i = 0; i < r.F; i++) if (g.at(i)[2] === j) { var h = clamp(out - i * r.a, 0, r.a), a = g.at(i); s += guest(a[0], a[1] - R * 0.9, 0.82, i, X.won() ? 'happy' : full1 && h < r.a ? 'sad' : h ? 'chew' : 'wow', X.won() ? 'class="k-bob"' : ''); } s += cloth(g.ys[j] - R * 0.62 - 1, R * 1.620 + 4); for (i = 0; i < r.F; i++) if (g.at(i)[2] === j) s += wish(i, clamp(out - i * r.a, 0, r.a), full1); }
          var over = n * r.b - r.F * r.a; if (thief && over > 0) s += gull(Math.min(88, L.x(n) - 4), y - R - 0.5, 0.95, '', 'class="k-bob"'); return s + (n ? D.rect(L.x(n) - 6.800 - (n - 1) * L.step / 2 - 12, y + R + 2.200, 24, 6, '#ffffff', 3, 'opacity=".92"') + K.txt(L.x(n) - 6.800 - (n - 1) * L.step / 2, y + R + 6.700, n + (n === 1 ? ' pizza' : ' pizzas'), 4.200, INK) : '');
        };
        var wish = function (n, h, done) { var a = g.at(n), s = plate(a[0], a[1], g.R), j; for (j = 0; j < r.a; j++) s += j < h ? slice(a[0], a[1], g.R, r.b, j, top) : ghost(a[0], a[1], g.R, r.b, j, '#d8433d'); if (done && h < r.a) s += tear(a[0], a[1] - g.R - 4, 1); if (n < 1 || full()) s += sign(a[0] + g.R * 1.15, a[1] + g.R * 0.42, r.a, r.b, 3); return s; };
        var conga = function () { // feed: cut pizzas on the counter, and the friends come in one after the other
          var s = '', i, out = dealt(), n = d.b, R = Math.min(9, 44 / r.P), y = 43, z = clamp(L.step / 9 * 0.9, 0.52, 0.86); s += cloth(y - R - 1.500, 2 * R + 6); for (i = 0; i < r.P; i++) { var x = 50 + (i - (r.P - 1) / 2) * Math.min(24, 92 / r.P); s += plate(x, y, R) + pie(x, y, R, r.b, r.b - clamp(out - i * r.b, 0, r.b), top); if (full() && out >= (i + 1) * r.b) s += D.rect(x - 7, y - 3.200, 14, 6, '#ffffff', 3, 'opacity=".9"') + K.txt(x, y + 1.200, r.b + ' ate', 3.700, INK); }
          s += D.oval(50, 103, 50, 5, 'rgba(50,15,40,.2)') + D.path('M0 104V76q0 -9 6 -9t6 9v28z', '#7a3a52') + D.path('M0 104V77q0 -7 4.500 -7t4.500 7v27z', '#ffdf9a') + K.txt(5.500, 65, 'IN', 3.600, '#ffffff');
          [1, X.won() ? 0 : 2].forEach(function (from) { for (i = from; i < n; i += 2) s += who([L.x(n) - i * L.step - 1.500, from === 1 ? 96 : 103], z, i, i < out, served && i >= out); });
          if (thief && r.P * r.b > n) s += gull(89, y + R + 3, 1.05, '', 'class="k-bob"'); return s;
        };
        var held1 = function () { return slice(-2, -8, 6, r.b, 0, top).replace('<g ', '<g transform="rotate(' + (180 - 180 / r.b) + ' -2 -10.500)" '); };
        var who = function (p, z, i, has, sad) { return guest(p[0], p[1], z, i, X.won() ? 'happy' : sad ? 'sad' : has ? 'chew' : 'wow', X.won() || held ? 'class="k-bob" style="animation-delay:-' + i * 0.3 + 's"' : '') + (has ? slice(p[0], p[1] - 12.500 * z + 1, 7.200 * z, r.b, 0, top).replace('<g ', '<g transform="rotate(' + (180 - 180 / r.b) + ' ' + p[0] + ' ' + (p[1] - 12.500 * z - 1.500) + ')" ') : '') + (sad ? tear(p[0], p[1] - 9 * z, z) : ''); };
        // after a win: lights on, music, the sum, and the tower of empty boxes with a gull that got nothing
        var disco = function () {
          var n = P.grad(['#2a1b52', '#5b2f7e', '#b4488a']), s = n.def + D.rect(0, 23.500, 100, 101, n.url), i, x, count = k === 'feed' ? r.ans : r.F, per = count > 8 ? Math.ceil(count / 2) : count, fl = ['#ff5d9e', '#ffd23f', '#4cc9f0', '#8fe36b', '#b388eb']; for (i = 0; i < 4; i++) s += P.beam(50, 28, [8, 34, 66, 94][i], 104, 20, fl[i]);
          for (i = 0; i < 30; i++) s += D.poly([[(i % 10) * 10 - ((Math.floor(i / 10)) * 2), 98 + Math.floor(i / 10) * 9], [(i % 10 + 1) * 10, 98 + Math.floor(i / 10) * 9], [(i % 10 + 1) * 10, 107 + Math.floor(i / 10) * 9], [(i % 10) * 10, 107 + Math.floor(i / 10) * 9]], fl[(i * 3 + Math.floor(i / 10)) % 5], 'opacity="' + (0.35 + (i % 3) * 0.15) + '"');
          s += D.line(50, 23, 50, 27, '#ffffff', 0.4) + '<g class="k-spin">' + D.circ(50, 31, 4.600, '#dfe5ee') + D.path('M45.600 29.500h8.800M45.500 32.500h9M48 26.800v8.400M52 26.800v8.400', 'none', 'stroke="#8d96a8" stroke-width=".4"') + '</g>';
          s += D.rect(12, 39, 70, 17, '#24344d', 2.500, 'stroke="#c98a52" stroke-width="1.500"') + eq(47, 50, 8, k === 'share' ? [r.P + ' ÷ ' + r.F + ' =', [r.P, r.F]] : k === 'eat' ? [r.F + ' ×', [r.a, r.b], '= ' + r.ans] : [r.P + ' ÷', [1, r.b], '= ' + r.ans], '#ffe27a');
          var show = k === 'share' ? Math.ceil(r.P / r.F) : k === 'eat' ? r.ans : r.P, R = Math.min(10.500, 34 / show), sl = k === 'share' ? r.F : r.b; for (i = 0; i < show; i++) { x = 47 + (i - (show - 1) / 2) * (2 * R + 2.600); s += plate(x, 70, R) + (k === 'share' ? pie(x, 70, R, sl, clamp(r.P - i * sl, 0, sl), top).replace(/class="none"/g, '') : pie(x, 70, R, sl, sl, top)); }
          for (i = 0; i < Math.min(M.boxes, 20); i++) s += D.rect(83.500 + (i * 7 % 3) * 0.7, 112 - (i + 1) * 3, 13, 2.800, i % 2 ? '#fff3df' : '#ffd9b0', 0.5, 'stroke="#b5703c" stroke-width=".35"') + D.rect(89 + (i * 7 % 3) * 0.7, 112 - (i + 1) * 3 + 1, 2.400, 0.9, '#e4572e', 0.3); s += gull(89.500, 112.200 - Math.min(M.boxes, 20) * 3, 0.85, 'grumpy');
          for (i = 0; i < count; i++) { var row = i < per && count > 8 ? 0 : 1, c = count > 8 ? (row ? i - per : i) : i, m = count > 8 ? (row ? count - per : per) : count; s += guest(44 + (c - (m - 1) / 2) * Math.min(14, 78 / m), row ? 111 : 101, count > 8 ? 0.62 : clamp(7 / count, 0.68, 0.95), i, 'happy', 'class="k-bob" style="animation-duration:.7s;animation-delay:-' + (i % 4) * 0.17 + 's"'); } return s;
        };
        var was2 = {}, wear = function (sp, id, h, w, hh) { if (was2[id] === h) return; was2[id] = h; sp.set({ html: h, w: w, h: hh }); };
        return {
          picked: function () { top = X.pick(); },
          draw: function () {
            top = X.pick(); var s = '', on1 = live(), sg = stage(), go = X.started();
            if (!go) { var R = [11, 14.500, 18, 22][tossed]; s = D.oval(50, 92, R * 0.9 + 4, 3.500, 'rgba(50,15,40,.3)') + '<g ' + (tossed && !fx.calm ? 'class="k-fall"' : '') + '>' + (tossed < 3 ? D.oval(50, 68, R, R * 0.92, '#e9cfa0') + D.oval(50, 66.800, R, R * 0.92, '#fbeccb', 'stroke="#d9b67c" stroke-width=".6"') + D.oval(45, 62, R * 0.4, R * 0.22, '#ffffff', 'opacity=".6"') + P.face(50, 66, R / 7, tossed ? 'wow' : 'happy', '#7a4a2a') : whole(50, 67, R, top)) + '</g>'; }
            else s = party ? disco() : k === 'share' ? (sg === 'cut' ? board() : table()) : k === 'eat' ? order() : conga(); V.set(s);
            if (k === 'share') { wear(wheel, 'w', '<svg viewBox="-8.500 -8.500 17 17" style="width:100%;height:100%"><g transform="translate(0 0)">' + roller(d.w === 1 ? 0 : side * TAU / d.w) + '</g></svg>', 17, 17); if (on1 && sg === 'cut') { wheel.show(); cut.show(); again.hide(); pan.hide(); friends.forEach(function (f) { f.hide(); }); wear(cut, 'c', K.tile(d.w === 1 ? 'Cut!' : 'Cut into ' + d.w + '!', d.w > 1, 5.200), 46, 12); if (!held) { var h = rim(); wheel.setHome(h[0], h[1]); if (wheel.x !== h[0] || wheel.y !== h[1]) wheel.moveTo(h[0], h[1]); } }
              else { wheel.hide(); cut.hide(); if (on1) { again.show(); friends.forEach(function (f) { f.show(); }); } else { again.hide(); friends.forEach(function (f) { f.hide(); }); } var p = was ? mine : cur(), Q = g.R + 2; if (on1 && d.a) { wear(pan, 'p', '<svg viewBox="' + [-Q, -Q, 2 * Q, 2 * Q].join(' ') + '" style="width:100%;height:100%">' + D.circ(0, 0.5, g.R + 1.800, '#2c2f42') + D.circ(0, 0, g.R + 1.700, '#5a6078') + D.circ(0, 0, g.R + 0.6, '#3f4459') + (p < 0 ? '' : pie(0, 0, g.R, d.a, d.left[p], top, true)) + '</svg>', 2 * Q, 2 * Q); if (p < 0) pan.hide(); else pan.show(); } else pan.hide(); } }
            else { wear(pull, 'u', k === 'eat' ? '<svg viewBox="-7 -7 14 14" style="width:100%;height:100%"><rect x="-7" y="-1.500" width="10" height="3" fill="#d9a066" stroke="#9a6238" stroke-width=".4"/><rect x="1" y="-2.600" width="6" height="5.200" rx="2.600" fill="#e4572e" stroke="#9c3315" stroke-width=".4"/><rect x="2" y="-1.700" width="4" height="1.100" rx=".5" fill="#fff" opacity=".5"/>' + D.path('M-5 -5.200h7M.2 -6.900l2.200 1.700 -2.200 1.700', 'none', 'stroke="#ffffff" stroke-width="1"') + '</svg>'
              : '<svg viewBox="-6.500 -13 13 20" style="width:100%;height:100%">' + guest(-1, 5.500, 0.86, 0, served && dealt() < 1 ? 'sad' : d.b && dealt() ? 'chew' : 'happy') + (d.b && dealt() ? held1() : '') + D.line(4.700, 6, 4.700, -8, '#7a3a52', 0.8) + D.rect(-0.8, -11.500, 7, 6, '#ffffff', 1.200, 'stroke="#7a3a52" stroke-width=".5"') + K.txt(2.700, -6.900, d.b, 4.600, INK) + '</svg>', k === 'eat' ? 14 : 13, k === 'eat' ? 14 : 20); if (on1) pull.show(); else pull.hide(); }
            X.go([50, 117.700, 60, 9.800], 'Serve!');
          },
          point: function () {
            if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null;
            if (k === 'share') { if (!d.a) { if (d.w === r.F) return [54, 101]; var h = rim(); return [h[0] + 1, h[1] + 1]; } return cur() < 0 ? null : [pan.homeX, pan.homeY + 2]; }
            return d.b === r.ans ? null : [L.x(d.b) + 1, L.y + 3];
          },
          miss: function () {
            served = true; var left, short; if (k === 'share') { left = sum(d.left); short = d.got.some(function (l) { return l.length !== d.got[0].length; }); } else { var have = k === 'eat' ? d.b * r.b : r.P * r.b, need = k === 'eat' ? r.F * r.a : d.b; left = Math.max(0, have - need); short = need > have; }
            fx.shake(st, 0.6); if (left && !short) { X.sk.after(350, function () { if (!served) return; thief = true; sound('toot'); fx.note(st, k === 'share' ? 66 : 80, 34, 'Yoink!', '#ffffff'); X.draw(); }); }
            X.say(k === 'share' ? (short ? (X.solo ? 'Not fair yet!' : 'Somebody has less. That is not fair!') : X.solo ? 'Oh no, the gull! There is pizza left!' : left + (left === 1 ? ' slice is' : ' slices are') + ' left. The gull wants them!') : short ? (X.solo ? 'Somebody got nothing!' : k === 'feed' ? (d.b - r.P * r.b === 1 ? '1 friend' : (d.b - r.P * r.b) + ' friends') + ' got no slice!' : 'Not enough! ' + (r.F * r.a - d.b * r.b) + ' more slices, please.') : X.solo ? 'Oh no, the gull! There is pizza left!' : left + (left === 1 ? ' slice is' : ' slices are') + ' left. ' + (k === 'eat' ? 'Too many pizzas!' : 'More friends can eat!'));
            X.later(6500, function () { served = false; thief = false; X.say(X.askFor()); });
          },
          win: function () {
            served = true; thief = false; M.boxes += k === 'eat' ? r.ans : r.P; X.say('Yum! Everyone got the same!'); if (k === 'feed') X.say('Yum! Every slice has a friend!'); fx.boom(st, 'confetti', 50, 80, { n: 40 }); sound('ding');
            X.sk.after(fx.calm ? 10 : 1300, function () { party = true; X.say(X.index === X.total - 1 && !X.demo ? 'The best party ever!' : 'Party time!'); sound('toot'); fx.flash(st, '#ffffff'); fx.boom(st, 'confetti', 8, 100, { n: 40 }); fx.boom(st, 'confetti', 74, 100, { n: 40 }); if (X.index === X.total - 1 && !X.demo) fx.finale(X); X.draw(); });
          }
        };
      }
    });
  });
})();
