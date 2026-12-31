/* Sidekick game shell: blanketbears. Blanket Bears. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   A log cabin on a cold night. Sleepy bears share one long blanket. The child presses the fold lines in BY HAND, and the tool never makes them equal
   by itself. Then every part drops onto one bear: a part that is too short leaves the toes out in the cold, a big one buries the bear next door.
     bears: 4, patches: 12, folds: [2, 7], trap: [2, 7, 10]     Bruno made two folds. Add the last one and mend his, until all 4 parts are the same size.
     bears: 4, patches: 12, folds: [], trap: [2, 5, 10]         make every fold yourself
     bears: 6, patches: 12, folds: [2, 5], trap: [...], bed: 'round'    a round bed: the folds are spokes that turn round the middle
     pieces: [4, 4, 2, 2], pip: 2                               what part is Pip's piece? Lay copies of it until the whole blanket is matched: 6 of them, so 1/6.  trap: the 4 pieces, 1/4
   A share of a share (grade 5):
     part: 4, cubs: 2                 two cubs share the last fourth. Unroll the blanket, count the shares, sew the name tag: 1/8.          trap: 4 - 2, so 1/2
     part: 3, tiny: 12                each cub got 1/12. How many cubs shared the third? Tuck cubs in until the shares match the ribbon.   trap: 12 - 3 = 9 cubs
     part: 6, cubs: 2, cut: 24        slide the scissors to where ONE cub's share ends. `cut` is the number of patches in the blanket (true: the shell picks it, up to 48).      trap: 1/4 of the blanket
   Round keys: the ones above; teach, ask, why, win, say, hint or hints, tag. folds are places from 1 to patches - 1. In a round bed one spoke is fixed at the top.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), prints (six emoji on the quilt), place ('cabin' or 'camp'), rounds (3 to 6). */
(function () {
  'use strict';
  var place = 'cabin', S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#3d2417';
  // Bruno is big and greedy, Pip is small, Nana wears a cap, Moss, Bibi, Odo. [name, fur, muzzle, pajamas, blanket]
  var CAST = [['Bruno', '#8f5a34', '#e0b98c', '#d9483b', '#ff8f66'], ['Pip', '#e7bf8a', '#fff0d8', '#3f8fd0', '#ffd15c'], ['Nana', '#b8b1bd', '#f2edf2', '#8d5bb0', '#7cc9f5'], ['Moss', '#6e4c3a', '#d7b394', '#3f9a62', '#97d88b'], ['Bibi', '#d08d5e', '#fbe0c4', '#e0709a', '#f7a3c5'], ['Odo', '#57505e', '#cfc6cf', '#e8a02c', '#bda4ee'], ['Lulu', '#c97b4a', '#f7d9b8', '#2f9c95', '#8fe0cf'], ['Kit', '#a58a72', '#efe0d0', '#5868c4', '#f5c08a']];
  var arc = function (x, y, w, c) { return '<path d="M' + (x - w) + ' ' + y + 'q' + w + ' ' + w * 0.9 + ' ' + w * 2 + ' 0" fill="none" stroke="' + c + '" stroke-width=".6" stroke-linecap="round"/>'; };
  // a bear's head, 10 wide at size 1, its middle on x, y. mood: sleep, cold, smug, awake
  var head = function (x, y, s, who, mood, more) {
    var c = CAST[who % 8], g = P.grad([P.light(c[1], 0.3), c[1], P.dark(c[1], 0.18)], 'ball'), o = g.def, cold = mood === 'cold', up = mood === 'cold' || mood === 'awake';
    o += [-3.7, 3.7].map(function (e) { return D.circ(e, -3.9, 2, c[1]) + D.circ(e, -3.8, 1.05, P.mix(c[2], '#e88a8a', 0.3)); }).join('') + D.oval(0, 0, 5.4, 5, g.url) + D.oval(0, 1.9, 2.7, 2.1, c[2]) + D.oval(0, 0.8, 1.1, 0.75, '#3a211a');
    o += up ? [-2.2, 2.2].map(function (e) { return D.circ(e, -0.9, 1.15, '#fff') + D.circ(e + 0.2, -0.8, 0.62, '#2a1712'); }).join('') : arc(-2.3, -1, 0.9, '#2a1712') + arc(2.3, -1, 0.9, '#2a1712');
    o += cold ? D.path('M-1.8 2.7l.9 -.6 .9 .6 .9 -.6 .9 .6', 'none', 'stroke="#2a1712" stroke-width=".5"') + D.oval(-3.6, 1.2, 1.1, 0.7, '#7cc4ff', 'opacity=".8"') + D.oval(3.6, 1.2, 1.1, 0.7, '#7cc4ff', 'opacity=".8"') : mood === 'smug' ? D.path('M-1.9 2q1.9 2 3.8 0', 'none', 'stroke="#2a1712" stroke-width=".55"') : D.path('M-1 2.4q1 .8 2 0', 'none', 'stroke="#2a1712" stroke-width=".5"');
    if (who === 2) o += D.path('M-4.8 -2.6q1 -5.4 5.4 -5 4.600 .6 7.200 4.200 -2.500 -.8 -3.200 .6z', '#5b7fd0') + D.path('M-5 -2.500q5 -2.400 10 -.2', 'none', 'stroke="#fff" stroke-width="1.300"') + D.circ(8.300, -3, 1.300, '#ffffff');
    if (who === 4) o += D.path('M2 -5.600l3.400 -1.800v3.600zM2 -5.600l-3.200 -1.700v3.400z', '#ff5d8f') + D.circ(2, -5.600, 0.900, '#ffd23f');
    return more ? '<g ' + more + '>' + P.at(x, y, s, o) + '</g>' : P.at(x, y, s, o);
  };
  var FACE = function (mood) { return P.at(46, 58, 6.6, head(0, 0, 1, 2, mood === 'yay' ? 'smug' : mood === 'oh' ? 'cold' : 'awake')); };
  // the summer camp: stars, pines, a tent and a small fire
  var camp = function (p) {
    var T = p.T, y = p.top + 66, g = P.grad(['#0f2440', '#1f4a5e', '#3f7a72', '#d99a5e']), h = P.grad(['#2f5a42', '#1b3a2c']), s = g.def + h.def + '<rect width="100" height="' + T + '" fill="' + g.url + '"/>', i;
    for (i = 0; i < 46; i++) s += D.circ(p.rnd() * 100, p.rnd() * y * 0.8, 0.15 + p.rnd() * 0.4, '#fff', 'opacity="' + (0.4 + p.rnd() * 0.6) + '"'); s += P.moon(82, p.top - 13, 5) + D.path('M0 ' + (y - 4) + 'Q22 ' + (y - 15) + ' 46 ' + (y - 6) + 'T100 ' + (y - 9) + 'V' + T + 'H0Z', '#1d4a4a');
    [2, 10, 19, 83, 91, 98].forEach(function (x, k) { s += P.pine(x, y + 1 + k % 2, 1.150 + (k % 3) * 0.3, k % 2 ? '#1b4a44' : '#235a4c'); });
    s += D.path('M0 ' + y + 'Q34 ' + (y - 5) + ' 62 ' + (y + 1) + 'T100 ' + (y - 1) + 'V' + T + 'H0Z', h.url) + P.glow(50, y + 6, 30, '#ffb25e', 0.45) + P.grass(0, y + 9, 100, '#3f7a52', 40) + P.grass(0, T - 1, 100, '#234f38', 44); return s;
  };
  K.look('blanketbears', { world: 'night|none|0||bell|-3', host: '🐻', fx: 'whoosh', face: FACE, art: function (p) {
    if (place === 'camp') return camp(p);
    var T = p.T, s = '', i, g = P.grad(['#5d3b2a', '#7d5139', '#5f3d2c']), f = P.grad(['#a9714a', '#7c4e33']), top = p.top, n = P.grad(['#16244f', '#35508f', '#7f8fc4']);
    s += g.def + f.def + n.def; for (i = 0; i * 9 < T; i++) s += D.rect(-1, i * 9, 102, 9.2, g.url) + D.line(0, i * 9, 100, i * 9, 'rgba(30,14,8,.45)', 0.5) + D.oval((i * 37 + 13) % 100, i * 9 + 4.5, 2.2, 1, 'rgba(50,25,14,.35)');
    // a window with snow, and a lamp
    s += D.rect(73, 4, 23, 19, '#3a2116', 1.4) + D.rect(74.6, 5.6, 19.8, 15.8, n.url, 0.8) + D.circ(89, 10, 2.2, '#fff3cf') + [[77, 8], [81, 14], [85, 9], [79, 18], [91, 16], [87, 17]].map(function (a) { return D.circ(a[0], a[1], 0.45, '#fff'); }).join('') + D.path('M74.600 21.400v-2.600q5 -2.400 10 -.6t9.800 -.8v4z', '#f3f7ff') + D.line(84.500, 5.600, 84.500, 21.400, '#3a2116', 1) + D.line(74.600, 13.400, 94.400, 13.400, '#3a2116', 1);
    s += P.glow(50, top + 34, 62, '#ffd48a', 0.55) + D.rect(0, T - 26, 100, 26, f.url) + [0, 1, 2, 3, 4].map(function (k) { return D.line(k * 24 + 6, T - 26, k * 27 - 2, T, 'rgba(50,25,14,.4)', 0.5); }).join('') + D.oval(50, T - 11, 46, 9, '#b9505a', 'opacity=".75"') + D.oval(50, T - 11, 40, 7, 'none', 'stroke="#f3c9a0" stroke-width=".8" stroke-dasharray="2 1.6"');
    return s;
  } });

  // -------------------------------------------------------------- shared pieces
  // quilt patches from patch a to patch b. o: x (left of patch 0), u (width of a patch), y, h, c, pic, thin
  var quilt = function (a, b, o) { var s = '', i, c = o.c, w = (b - a) * o.u, x = o.x + a * o.u; s += D.rect(x, o.y + 0.7, w, o.h, P.dark(c, 0.4), 1.2) + D.rect(x, o.y, w, o.h, c, 1.2); for (i = a; i < b; i++) { var px = o.x + i * o.u; if (i % 2) s += D.rect(px + 0.15, o.y + 0.4, o.u - 0.3, o.h - 0.8, P.light(c, 0.34), 0.5); if (o.pic && o.u > 4.4 && i % 2) s += D.pic(o.pic, px + o.u / 2, o.y + o.h / 2, Math.min(o.u * 0.72, o.h * 0.56), 'opacity=".9"'); if (i > a) s += D.line(px, o.y + 0.8, px, o.y + o.h - 0.8, 'rgba(70,35,20,.35)', 0.25, 'stroke-dasharray=".8 .7"'); } return s + D.line(x + 0.8, o.y + 1, x + w - 0.8, o.y + 1, 'rgba(255,255,255,.6)', 0.5); };
  // a wooden clothespin on a fold
  var pin = function (x, y, on, more) { return '<g ' + (more || '') + '>' + (on ? D.circ(x, y, 4.2, '#fff3c4', 'opacity=".75"') : '') + D.rect(x - 1.5, y - 4.4, 1.35, 8.6, '#e9c48d', 0.5, 'stroke="#8a5a30" stroke-width=".3"') + D.rect(x + 0.15, y - 4.4, 1.35, 8.6, '#d9ac6d', 0.5, 'stroke="#8a5a30" stroke-width=".3"') + D.rect(x - 1.9, y - 0.9, 3.8, 1.1, '#8f98a8', 0.4) + '</g>'; };
  // a bear in bed, seen from the side: the neck is at x, the mattress at y, F is how long a blanket he needs, w what he got (null: none yet)
  var bed = function (x, y, F, who, w, o) {
    var c = CAST[who % 8], s = '', i, short = w != null && w < F - 0.1, big = w != null && w > F + 0.1, mood = o.mood || (w == null ? 'awake' : short ? 'cold' : big ? 'smug' : 'sleep');
    s += D.rect(x - 11.6, y - 11, 2.4, 17, '#8a5a34', 1) + D.rect(x + F + 0.8, y - 3.600, 2, 9.600, '#8a5a34', 0.8) + D.rect(x - 10, y, F + 11.400, 3.800, '#fff7ea', 1.200) + D.rect(x - 10, y + 2.600, F + 11.400, 1.800, '#8a5a34', 0.600) + D.oval(x - 5.200, y - 1, 5.300, 2.300, '#ffffff');
    s += D.rect(x - 2, y - 7, F - 0.6, 7.200, c[3], 3.400); for (i = 1; i * 3.200 < F - 3; i++) s += D.line(x - 2 + i * 3.200, y - 6.600, x - 2 + i * 3.200, y - 0.3, 'rgba(255,255,255,.4)', 0.7);
    var feet = [[x + F - 3.3, 0.3], [x + F - 1.2, 0]].map(function (q) { return '<g ' + (short && !fx.calm ? 'class="k-shake" style="animation-iteration-count:6"' : '') + '>' + D.oval(q[0], y - 4.700 - q[1], 1.800, 4.500, c[1]) + D.oval(q[0] + 0.3, y - 3.700, 0.950, 1.500, c[2]) + [-0.9, 0.1, 1.1].map(function (t) { return D.circ(q[0] + t * 0.85, y - 7.400 - q[1], 0.42, c[2]); }).join('') + '</g>'; }).join('');
    s += feet; if (w != null && w > 0) s += '<g ' + (o.fall && !fx.calm ? 'class="k-fall" style="animation-delay:' + o.fall + 's"' : '') + (o.ghost ? ' opacity=".62"' : '') + '>' + quilt(0, Math.round(w / o.u), { x: x - 0.6, u: o.u, y: y - 8.800, h: 9.400, c: c[4], pic: o.pic }) + '</g>';
    s += head(x - 5.300, y - 6, 1, who, mood); if (mood === 'sleep') s += K.txt(x + 1.5, y - 11, 'z', 3.4, '#fff') + K.txt(x + 4, y - 13.4, 'z', 2.5, '#fff');
    if (o.tag) s += '<g class="k-pop">' + D.rect(x + F / 2 - 3.600, y - 9.400, 7.200, 9.800, '#fffaf0', 1.500, 'stroke="#c98d4a" stroke-width=".4"') + D.frac(x + F / 2, y - 5, 1, o.tag, 4, INK) + '</g>'; return s;
  };
  // paper stars on a string: one for each night that is done
  var stars = function (X) { var n = X.memo.nights || 0, s = '', i; if (!n) return s; s = D.path('M2 27.600q48 3.400 96 0', 'none', 'stroke="#e8c79a" stroke-width=".4"'); for (i = 0; i < n; i++) s += D.pic('⭐', 10 + i * 19, 28.700 + Math.sin(i * 0.8) * 0.7, 4.200); return s; };
  var night = function (X) { X.memo.nights = (X.memo.nights || 0) + 1; if (X.index === X.total - 1) fx.finale(X, ['#ffd15c', '#ff8f66', '#7cc9f5', '#ffffff']); else fx.boom(X.stage, 'star', 50, 60, { n: 18 }); };
  var soon = function (X, ms, fn) { X.later(ms || 5200, function () { if (fn) fn(); X.say(X.askFor()); }); };
  var tagCard = function (x, y, k, a, b, on) { return P.at(x, y, k, D.path('M-11 -12h22q2 0 2 2v20q0 2 -2 2h-22q-2 0 -2 -2v-20q0 -2 2 -2z', '#fff6e0', 'stroke="' + (on ? '#e07b39' : '#c98d4a') + '" stroke-width=".8"') + D.circ(0, -9, 1.3, '#7d5139') + D.path('M0 -9q3 -6 9 -6', 'none', 'stroke="#d9483b" stroke-width=".7"') + D.frac(0, 0.6, a, b, 8.600, INK)); };
  var whole = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; };

  // -------------------------------------------------------------- the folds
  var parts = function (r, f) { var a = [0].concat(f.slice().sort(function (p, q) { return p - q; }), [r.L]), o = [], i; for (i = 1; i < a.length; i++) o.push([a[i - 1], a[i]]); return o; };
  var fair = function (r, f) { return f.length === r.b - 1 && parts(r, f).every(function (q) { return q[1] - q[0] === r.L / r.b; }); };
  var spot = function (r, f) { var best = null; parts(r, f).forEach(function (q) { if (!best || q[1] - q[0] > best[1] - best[0]) best = q; }); return Math.floor((best[0] + best[1]) / 2); };   // where a new fold lands when the key makes it
  var nudge = function (r, f, i, dv) { var v = f[i] + dv; while (f.indexOf(v) >= 0) v += dv; if (v < 1 || v > r.L - 1) return false; f[i] = v; return true; };
  // key presses from the folds that are there to the folds that are wanted
  var walk = function (r, want) {
    var f = r.f.slice(), left = want.slice(), out = [], i, go = function (i, to) { var n = 0, dv = to > f[i] ? 1 : -1; while (f[i] !== to && n < 30) { nudge(r, f, i, dv); n += 1; } if (n) out.push({ tap: dv > 0 ? 'right' : 'left', times: n }); }, free = [];
    f.forEach(function (v, k) { var at = left.indexOf(v); if (at >= 0) left.splice(at, 1); else free.push(k); });
    free.forEach(function (k) { var to = left.slice().sort(function (p, q) { return Math.abs(p - f[k]) - Math.abs(q - f[k]); })[0]; left.splice(left.indexOf(to), 1); out.push({ tap: 'f' + k }); go(k, to); });
    left.forEach(function (to) { out.push({ tap: 'add' }); f.push(spot(r, f)); go(f.length - 1, to); }); return out;
  };
  var MODES = {
    fold: {
      read: function (o, no) {
        var b = o.bears, L = o.patches, f = o.folds || []; if (!whole(b, 2, 6) || !whole(L, 6, 24) || L % b || L === b && b < 4) no('needs `bears` (2 to 6) and `patches` (6 to 24) that share out evenly');
        var ok = function (a) { return Array.isArray(a) && a.every(function (v, i) { return whole(v, 1, L - 1) && a.indexOf(v) === i; }); }; if (!ok(f) || f.length > b - 1 || !ok(o.trap) || o.trap.length !== b - 1) no('needs `folds` and a `trap` of ' + (b - 1) + ' folds, places from 1 to ' + (L - 1));
        var r = { b: b, L: L, f: f, t: o.trap, round: o.bed === 'round', kind: o.bed === 'round' ? 'round' : 'fold' }; if (fair(r, f) || fair(r, o.trap)) no('is fair already, or its trap is'); return r;
      },
      data: function (r) { return { f: r.f.slice(), sel: Math.max(0, r.f.length - 1) }; },
      say: function (r) { return r.round ? 'Turn the folds round the bed. Every bear gets the same size.' : 'Slide the folds along the blanket. Every bear gets the same size.'; },
      ask: function (r) { return !r.f.length ? r.b + ' cold bears! Fold the blanket so each gets {1/' + r.b + '}.' : 'Bruno folded this. Now give every bear {1/' + r.b + '}.'; },
      action: function () { return 'Good night!'; },
      win: function (r) { return r.b + ' equal parts! Each bear has {1/' + r.b + '} of the blanket.'; },
      why: function (r) { return 'There are ' + r.b + ' parts, but not the same size. {1/' + r.b + '} needs equal parts.'; },
      tell: function (r, d) { if (d.f.length < r.b - 1 || fair(r, d.f)) return null; var q = parts(r, d.f).map(function (a) { return a[1] - a[0]; }), hi = Math.max.apply(0, q), lo = Math.min.apply(0, q); return 'One bear got ' + hi + ' patches, one got ' + lo + '. {1/' + r.b + '} means all the same size.'; },
      how: function (r) { return ['Press folds into the blanket and slide them.', 'All ' + r.b + ' parts must be the same size.']; },
      lesson: function (r) { var k = r.L / r.b, all = MODES.fold.steps(r).reduce(function (n, q) { return n + (q.times || 1); }, 0); return ['The whole blanket is ' + r.L + ' patches long.', r.b + ' bears, all the same: ' + k + ' patches each.', { at: all, say: 'Now one part is {1/' + r.b + '}, because all ' + r.b + ' are equal.' }]; },
      steps: function (r, slip) { var t = r.t, w = [], i; for (i = 1; i < r.b; i++) w.push(i * r.L / r.b); return walk(r, slip ? t : w); },
      check: function (r, d) { return fair(r, d.f); }, trap: function (r, d) { return d.f.length === r.b - 1 && !fair(r, d.f); }, ready: function (r, d) { return d.moved && d.f.length === r.b - 1; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, shown = false, W = 88, x0 = 6, u = W / r.L, Y = 33.5, H = 12.5, CX = 50, CY = 63.5, R = 24, live = function () { return X.started() && !X.won(); }, rad = function (v) { return (v / r.L * 360 - 90) * Math.PI / 180; };
        var at = function (v) { return r.round ? [CX + Math.cos(rad(v)) * R, CY + Math.sin(rad(v)) * R] : [x0 + v * u, Y]; }, hots = [], i;
        var touchOff = function () { if (shown) { shown = false; X.wave += 1; } };
        var grab = function (i) { d.sel = i; sound('tick'); }, addAt = function (v) { d.f.push(v); d.sel = d.f.length - 1; d.moved = true; sound('chop'); var p = at(v); fx.boom(st, 'dust', p[0], p[1] + 3, { n: 9, colors: ['#ffffff', '#ffe6b8'] }); };
        var add = X.key('add', '+ Fold', 20, 34, false, 'Press one more fold into the blanket', function () { touchOff(); if (d.f.length >= r.b - 1) { sound('no'); X.say('That is all the folds you need.'); return; } addAt(spot(r, d.f)); }, 4.8, 110);
        [['left', '◀', 54, -1], ['right', '▶', 82, 1]].forEach(function (a) { X.key(a[0], a[1], a[2], 24, false, a[3] < 0 ? 'Slide the fold back' : 'Slide the fold on', function () { touchOff(); if (!d.f.length || !nudge(r, d.f, d.sel, a[3])) { sound('no'); return; } d.moved = true; sound('tick'); }, 5, 110); });
        for (i = 0; i < r.b - 1; i++) (function (i) { hots.push(K.hot(X, 'f' + i, r.round ? 14 : 90, r.round ? 92 : 54, 9.6, 10, 'Fold ' + (i + 1), function () { if (i < d.f.length) grab(i); else { touchOff(); addAt(spot(r, d.f)); } })); })(i);
        // which place is under the finger, and which fold it means
        var under = function (x, y) { if (!r.round) return Math.max(1, Math.min(r.L - 1, Math.round((x - x0) / u))); var v = Math.round(((Math.atan2(y - CY, x - CX) * 180 / Math.PI + 450) % 360) / 360 * r.L); return Math.max(1, Math.min(r.L - 1, v)); };
        K.touch(st, { x: r.round ? 16 : 2, y: r.round ? 28 : 27.5, w: r.round ? 68 : 96, h: r.round ? 71 : 21, z: 12, on: live,
          start: function (p) { touchOff(); var best = -1, m = r.round ? 9 : 5.5; d.f.forEach(function (v, k) { var q = at(v), e = r.round ? Math.hypot(q[0] - p[0], q[1] - p[1]) : Math.abs(q[0] - p[0]); if (e < m) { m = e; best = k; } }); if (best < 0) { var v = under(p[0], p[1]); if (d.f.length < r.b - 1) { if (d.f.indexOf(v) < 0) addAt(v); } else { d.f.forEach(function (w, k) { if (best < 0 || Math.abs(w - v) < Math.abs(d.f[best] - v)) best = k; }); } } if (best >= 0) grab(best); X.say(X.askFor()); X.draw(); st.changed(); },
          value: function () { return d.f[d.sel]; }, want: function (x, y) { if (!d.f.length) return null; var v = under(x, y); return d.f.indexOf(v) >= 0 ? d.f[d.sel] : v; }, set: function (v) { d.f[d.sel] = v; d.moved = true; sound('tick'); X.draw(); st.changed(); } });
        // the pins that hang on the wall can be carried onto the blanket, or tapped
        if (!r.round) { var got = false, pinArea = K.touch(st, { x: 70, y: 49, w: 27, h: 11, z: 13, relative: true, on: function () { return live() && d.f.length < r.b - 1; }, start: function () { got = false; }, value: function () { return got ? d.f[d.sel] : -1; },
          want: function (x, y) { if (y > 50 && !got) return null; var v = under(x, y); return d.f.indexOf(v) >= 0 ? (got ? d.f[d.sel] : null) : v; }, set: function (v) { touchOff(); if (!got) { got = true; addAt(v); } else { d.f[d.sel] = v; sound('tick'); } X.say(X.askFor()); X.draw(); st.changed(); } });
          if (pinArea) pinArea.addEventListener('pointerup', function () { if (!got && live() && d.f.length < r.b - 1) { touchOff(); addAt(spot(r, d.f)); X.say(X.askFor()); X.draw(); st.changed(); } }); }
        var thief = function () { var q = parts(r, d.f), lo = 0; q.forEach(function (a, k) { if (a[1] - a[0] < q[lo][1] - q[lo][0]) lo = k; }); return lo; };
        var strip = function (q) { return x0 + q * u; }, cols = r.b === 2 ? 1 : r.b <= 4 ? 2 : 3, F = W / r.b, slot = 100 / cols, bedAt = function (i) { var row = Math.floor(i / cols), n = Math.min(cols, r.b - row * cols), sl = 100 / n; return [(i % cols) * sl + sl / 2 - (F + 13) / 2 + 11, 72 + row * 22.500]; };
        var slice = function (a, b, c, k, out) { var m = rad((a + b) / 2), ox = Math.cos(m) * out, oy = Math.sin(m) * out, A = rad(a), B = rad(b), big = b - a > r.L / 2 ? 1 : 0, p = function (t, q) { return (CX + ox + Math.cos(t) * q).toFixed(2) + ' ' + (CY + oy + Math.sin(t) * q).toFixed(2); }, s = '', i; if (b - a >= r.L) return D.circ(CX, CY, R, c); s = '<path d="M' + (CX + ox).toFixed(2) + ' ' + (CY + oy).toFixed(2) + 'L' + p(A, R) + 'A' + R + ' ' + R + ' 0 ' + big + ' 1 ' + p(B, R) + 'Z" fill="' + c + '" stroke="#fff3dc" stroke-width=".7" stroke-linejoin="round"/>'; for (i = a; i < b; i++) { var t = rad(i + 0.5); if (i > a) s += D.line(CX + ox + Math.cos(rad(i)) * 4, CY + oy + Math.sin(rad(i)) * 4, CX + ox + Math.cos(rad(i)) * (R - 1), CY + oy + Math.sin(rad(i)) * (R - 1), 'rgba(70,35,20,.4)', 0.4, 'stroke-dasharray="1 .8"'); s += D.pic(X.pick(), CX + ox + Math.cos(t) * R * 0.7, CY + oy + Math.sin(t) * R * 0.7, 4.200, 'opacity=".9"'); } return s; };
        return {
          draw: function () {
            var s = stars(X), done = X.won(), go = done || shown, help = X.teach >= 2 || X.help, q = parts(r, d.f), need = r.L / r.b, i, full = q.length === r.b; hots.forEach(function (h, k) { if (k < d.f.length) { var p = at(d.f[k]); h.moveTo(p[0], r.round ? p[1] : p[1] + 5, { jump: true }); } else h.moveTo(r.round ? 14 : 90, r.round ? 92 : 54, { jump: true }); });
            if (add) add.set({ html: K.tile('+ Fold', d.f.length < r.b - 1 && X.teach > 0, 4.800), w: 34, h: 12 });
            var mood = function (a) { var w = a[1] - a[0]; return !go && !help ? 'awake' : w === need ? (go ? 'sleep' : 'smug') : w < need ? 'cold' : 'smug'; };
            if (r.round) {
              s += D.oval(CX, CY + 3, R + 9, R + 7.500, 'rgba(30,14,8,.35)') + D.circ(CX, CY, R + 5.500, '#8a5a34') + D.circ(CX, CY, R + 3.600, '#fff7ea');
              var steal = shown === 2 && !done; q.forEach(function (a, i) { var m = rad((a[0] + a[1]) / 2), k = R + 4.500; s += head(CX + Math.cos(m) * k, CY + Math.sin(m) * k, 0.86, i, steal ? (i === thief() ? 'smug' : 'cold') : mood(a), go && a[1] - a[0] < need && !fx.calm ? 'class="k-bob"' : ''); });
              if (steal) { var tm = q[thief()], am = rad((tm[0] + tm[1]) / 2), tx = CX + Math.cos(am) * 15, ty = CY + Math.sin(am) * 15; q.forEach(function (a, i) { s += '<g class="k-pop" style="animation-delay:' + i * 0.1 + 's">' + D.oval(tx - i % 2 * 2 + 1, ty + 6 - i * 3, 11 - i * 0.8, 3.600, CAST[i % 8][4], 'stroke="#fff3dc" stroke-width=".6"') + D.pic(X.pick(), tx - i % 2 * 2 + 1, ty + 6 - i * 3, 3.600) + '</g>'; }); s += head(CX + Math.cos(am) * (R + 3), CY + Math.sin(am) * (R + 3), 1.200, thief(), 'smug'); V.set(s); return; }
              q.forEach(function (a, i) { s += slice(a[0], a[1], CAST[i % 8][4], i, go ? 1.500 : 0); if (done) { var m = rad((a[0] + a[1]) / 2); s += '<g class="k-pop">' + D.circ(CX + Math.cos(m) * 11, CY + Math.sin(m) * 11, 4.200, '#fffaf0') + D.frac(CX + Math.cos(m) * 11, CY + Math.sin(m) * 11 - 0.4, 1, r.b, 3.400, INK) + '</g>'; } else if (help || go) { var m2 = rad((a[0] + a[1]) / 2); s += D.text(CX + Math.cos(m2) * 9, CY + Math.sin(m2) * 9 + 1.600, String(a[1] - a[0]), 4.800, a[1] - a[0] === need ? '#1f7a3f' : INK); } });
              if (!go) { s += D.circ(CX, CY - R, 1.700, '#8f98a8'); d.f.forEach(function (v, k) { var p = at(v); s += D.line(CX, CY, p[0], p[1], '#fff3dc', 1) + D.circ(p[0], p[1], k === d.sel ? 4 : 3.200, '#fff3c4', 'stroke="#8a5a30" stroke-width=".7"') + D.circ(p[0], p[1], 1.500, '#d9ac6d'); }); }
              if (!done && d.f.length < r.b - 1) s += P.plank(14, 92, 22, 6, 'folds: ' + (r.b - 1 - d.f.length), 3.700);
              V.set(s); return;
            }
            s += D.line(1, Y - 0.4, 99, Y - 0.4, '#e8dcc6', 0.7);
            if (go) s += D.rect(x0, Y, W, H, 'none', 1.200, 'stroke="#e8c79a" stroke-width=".4" stroke-dasharray="1.6 1.4"'); else {
              q.forEach(function (a, i) { s += quilt(a[0], a[1], { x: x0, u: u, y: Y, h: H, c: CAST[i % 8][4], pic: X.pick() }); });
              q.forEach(function (a, i) { var m = strip((a[0] + a[1]) / 2); s += head(m, Y + H + 1.500, 0.5, i, 'awake'); if (help) s += D.text(m, Y + 7.600, String(a[1] - a[0]), 5, a[1] - a[0] === need ? '#1f7a3f' : INK); });
              d.f.forEach(function (v, k) { s += D.line(strip(v), Y, strip(v), Y + H + 0.8, '#fffaf0', 1.300) + D.line(strip(v), Y, strip(v), Y + H + 0.8, 'rgba(70,35,20,.6)', 0.400) + pin(strip(v), Y - 0.5, k === d.sel); });
              if (d.f.length < r.b - 1) for (i = d.f.length; i < r.b - 1; i++) s += pin(90 - (i - d.f.length) * 5, 54, false, 'class="k-bob"');
            }
            for (i = 0; i < r.b; i++) { var p = bedAt(i), w = (full || help) && q[i] ? (q[i][1] - q[i][0]) * u : null, see = go || (help && full), pile = shown === 2 && !done; if (w && !pile) p[0] = Math.min(p[0], 98.500 - w); s += bed(p[0], p[1], F, i, pile ? 0 : see && w != null ? w : null, { u: u, pic: X.pick(), ghost: !go, fall: go ? 0.05 + i * 0.12 : 0, mood: pile && i === thief() ? 'smug' : see ? 0 : 'awake', tag: done ? r.b : 0 }); }
            // the coldest one pulls everything over: a mountain of blankets
            if (shown === 2 && !done) { var th = bedAt(thief()), hh = 0; q.forEach(function (a, i) { var wide = Math.min(F + 6, (a[1] - a[0]) * u); s += '<g class="k-pop" style="animation-delay:' + i * 0.14 + 's">' + quilt(0, Math.max(1, Math.round(wide / u)), { x: th[0] - 2 + (i % 2) * 2, u: u, y: th[1] - 8.800 - hh, h: 8, c: CAST[i % 8][4], pic: X.pick() }) + '</g>'; hh += 3.600; }); s += head(th[0] - 5.300, th[1] - 6, 1.150, thief(), 'smug'); }
            V.set(s);
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || fair(r, d.f)) return null; var i, k = r.L / r.b, p; if (!X.help && !X.demo) { if (d.f.length < r.b - 1 || !d.f.length) return [24, 116]; p = at(d.f[d.sel]); return [p[0] + 1, p[1] + (r.round ? 3 : 10)]; } for (i = 1; i < r.b; i++) if (d.f.indexOf(i * k) < 0) { p = at(i * k); return [p[0] + 1, p[1] + (r.round ? 3 : 10)]; } return null; },
          miss: function () { shown = 1; var n = CAST[thief() % 8][0]; X.say(r.round ? 'Brrr! ' + n + ' got a tiny slice.' : 'Brrr! ' + n + ' has cold toes!'); fx.shake(st, 0.7); fx.boom(st, 'smoke', 50, 60, { n: 10, colors: ['#dff1ff', '#ffffff'] }); X.later(2600, function () { shown = 2; sound('toot'); X.say('So ' + n + ' takes ALL of it!'); fx.boom(st, 'dust', 50, 74, { n: 20 }); soon(X, 3600, function () { shown = false; }); }); },
          win: function () { sound('ding'); X.say('Zzz... ' + r.b + ' equal parts. Nobody has cold toes!'); night(X); }
        };
      }
    },
    // ---------------------------------------------------------------- what part is Pip's piece?
    piece: {
      read: function (o, no) { var a = o.pieces, L; if (!Array.isArray(a) || a.length < 2 || a.length > 6 || !a.every(function (v) { return whole(v, 1, 12); })) no('needs `pieces`, 2 to 6 whole numbers'); L = a.reduce(function (p, q) { return p + q; }, 0); var p = a[o.pip || 0]; if (!p || L % p || L / p > 10 || L / p === a.length || L > 24) no('needs `pip`, a piece that fits a whole number of times, but not ' + a.length); return { kind: 'piece', a: a, i: o.pip || 0, p: p, L: L, ans: L / p, t: a.length }; },
      data: function () { return { n: 1 }; },
      say: function () { return "Pull out copies of Pip's piece. How many make the whole blanket?"; },
      ask: function (r) { return r.a.length + ' pieces, not the same size. What part does Pip have?'; }, action: function () { return 'Sew the tag'; },
      win: function (r) { return r.ans + ' pieces like that make the whole. Pip has {1/' + r.ans + '}.'; },
      why: function (r) { return 'Yes, ' + r.t + ' pieces, but not equal ones. ' + r.t + " of Pip's piece do not make the blanket."; },
      how: function (r) { return ["Pull to the right for more copies of Pip's piece.", 'Stop when they are as long as the whole blanket.']; },
      lesson: function (r) { return ['The pieces are not the same size, so we cannot count them.', "Lay down Pip's piece again and again.", { at: r.ans - 1, say: r.ans + ' of them fit. So one is {1/' + r.ans + '}.' }]; },
      steps: function (r, slip) { return [{ tap: 'more', times: (slip ? r.t : r.ans) - 1 }]; },
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.t; }, ready: function (r, d) { return d.moved && d.n > 1; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, max = r.ans + 1, x0 = 5, u = Math.min(80 / r.L, 92 / (max * r.p)), Y = 34, H = 12, Y2 = 55, live = function () { return X.started() && !X.won(); }, bare = false, from = r.a.slice(0, r.i).reduce(function (p, q) { return p + q; }, 0);
        var set = function (v) { if (v < 1 || v > max) { sound('no'); return; } bare = false; d.n = v; d.moved = true; sound(v % 2 ? 'pop' : 'tick'); };
        X.key('less', '− copy', 28, 36, false, 'One copy less', function () { set(d.n - 1); }, 4.800, 110); X.key('more', '+ copy', 72, 36, true, 'One more copy of the piece', function () { set(d.n + 1); }, 4.800, 110);
        K.touch(st, { x: 2, y: Y2 - 6, w: 97, h: 22, z: 12, dir: 'h', on: live, at: function () { return [Math.min(97, x0 + d.n * r.p * u), Y2 + H / 2]; }, value: function () { return d.n; }, want: function (x) { return Math.max(1, Math.min(max, Math.round((x - x0) / (r.p * u)))); }, set: function (v) { set(v); X.say(X.askFor()); X.draw(); st.changed(); } });
        return {
          draw: function () {
            var s = stars(X), i, x = 0, done = X.won(), show = X.teach >= 1 || X.help || done, end = x0 + r.L * u, len = d.n * r.p * u, who = 0; s += D.line(1, Y - 0.400, 99, Y - 0.400, '#e8dcc6', 0.700);
            r.a.forEach(function (w, k) { var me = k === r.i, c = me ? 1 : [0, 2, 3, 4, 5, 6][who++]; s += quilt(x, x + w, { x: x0, u: u, y: Y, h: H, c: CAST[c][4], pic: me ? X.pick() : '' }) + head(x0 + (x + w / 2) * u, Y + H * 0.5, me ? 0.85 : 0.72, c, me ? 'awake' : 'sleep') + (k ? pin(x0 + x * u, Y, false) : ''); x += w; });
            s += K.txt(x0, Y + H + 5, 'the whole blanket', 3.600, '#ffe9c8', 'start'); s += D.line(end, Y + H, end, Y2 + H + 5, '#ffe9c8', 0.600, 'stroke-dasharray="1.400 1.200"');
            for (i = 0; i < d.n; i++) s += (i === d.n - 1 && d.moved && !fx.calm ? '<g class="k-pop">' : '<g>') + quilt(0, r.p, { x: x0 + i * r.p * u, u: u, y: Y2, h: H, c: i % 2 ? '#ffe08a' : CAST[1][4], pic: X.pick() }) + (show ? D.text(x0 + (i + 0.5) * r.p * u, Y2 + 8, String(i + 1), 5, INK) : '') + '</g>';
            s += K.txt(x0, Y2 + H + 5, "Pip's piece again", 3.600, '#ffe9c8', 'start'); if (bare && len < end - x0 - 0.500) s += D.rect(x0 + len, Y2, end - x0 - len, H, 'rgba(200,232,255,.35)', 1, 'stroke="#dff1ff" stroke-width=".5" stroke-dasharray="1.400 1.200"') + [0, 1].map(function (k) { var fxx = end - 6 + k * 4; return '<g class="k-shake" style="animation-iteration-count:8">' + D.oval(fxx, Y2 + 6, 1.900, 4.600, CAST[0][1]) + D.oval(fxx, Y2 + 7, 1, 1.700, CAST[0][2]) + '</g>'; }).join('');
            // Pip, and the name tag for the piece
            s += D.oval(26, 97, 16, 2, 'rgba(30,14,8,.35)') + P.at(26, 88, 1, D.oval(0, 4, 8, 6.500, CAST[1][3]) + D.oval(-7, 3, 2.200, 3.600, CAST[1][1], 'transform="rotate(24 -7 3)"') + D.oval(7, 3, 2.200, 3.600, CAST[1][1], 'transform="rotate(-24 7 3)"') + D.oval(-4, 9, 3, 2.200, CAST[1][1]) + D.oval(4, 9, 3, 2.200, CAST[1][1])) + head(26, 80.500, 1.350, 1, done ? 'smug' : bare ? 'cold' : 'awake');
            s += tagCard(59, 87, 0.92, 1, d.moved ? d.n : '?', true) + K.txt(84, 88.500, "Pip's part", 4, '#ffe9c8') ; V.set(s);
          },
          point: function () { return X.teach >= 2 || (X.teach >= 1 && !d.moved) ? d.n < r.ans ? [76, 116] : d.n > r.ans ? [32, 116] : null : null; },
          miss: function () { bare = true; X.say(d.n < r.ans ? d.n + ' of them are too short. Someone has cold toes!' : d.n + ' of them are too long. One copy too many!'); soon(X); },
          win: function () { X.say(r.ans + " pieces like Pip's fit. Pip has {1/" + r.ans + '}!'); night(X); }
        };
      }
    }
  };
  MODES.round = MODES.fold;
  // -------------------------------------------------------------- a share of a share. The last flap of the blanket is 1/b, and c cubs share it
  var WHO = [1, 4, 3, 7, 6, 5, 2, 0, 1, 4], cubs = function (r) { return r.c + ' cubs'; };
  // a cub that sits, its bottom at y
  var sit = function (x, y, s, who, mood) { var c = CAST[who]; return P.at(x, y, s, D.oval(0, 0.6, 9, 1.300, 'rgba(20,10,8,.35)') + D.oval(0, -5.500, 7.600, 6.200, c[3]) + D.oval(-6.700, -6.500, 2.100, 3.400, c[1], 'transform="rotate(24 -6.700 -6.500)"') + D.oval(6.700, -6.500, 2.100, 3.400, c[1], 'transform="rotate(-24 6.700 -6.500)"') + D.oval(-3.800, -0.8, 2.900, 2.100, c[1]) + D.oval(3.800, -0.8, 2.900, 2.100, c[1]) + D.oval(-3.800, -0.8, 1.400, 1, c[2]) + D.oval(3.800, -0.8, 1.400, 1, c[2]) + head(0, -14, 1.250, who, mood)); };
  // the whole blanket: b flaps with a seam between them, the last one in gold. cuts: how many shares in every flap (0: none)
  var flaps = function (r, x0, W, y, h, from, cuts, pic) { var s = '', i, j, w = W / r.b; for (i = from; i < r.b; i++) { var end = i === r.b - 1, c = end ? '#ffd15c' : i % 2 ? '#8fc7ee' : '#7ab6e4', x = x0 + i * w; s += D.rect(x, y + 0.8, w, h, P.dark(c, 0.4), 1) + D.rect(x, y, w, h, c, 1) + D.line(x + 0.8, y + 1, x + w - 0.8, y + 1, 'rgba(255,255,255,.6)', 0.5) + (!end && w > 9 && pic ? D.pic(pic, x + w / 2, y + h * 0.5, Math.min(5.500, w * 0.4), 'opacity="' + (cuts ? '.35' : '.8') + '"') : ''); for (j = 1; j < (cuts || (end ? r.c : 1)); j++) s += D.line(x + w * j / r.c, y + 0.8, x + w * j / r.c, y + h - 0.6, '#fffaf0', 0.8, 'stroke-dasharray="1.300 .9"'); if (i > from) s += D.line(x, y, x, y + h, '#6b3a22', 0.7); } return s; };
  var frac = function (a, b) { return '{' + a + '/' + b + '}'; }, part1 = function (n) { return n === 1 ? 'The whole blanket' : frac(1, n); };
  MODES.share = {
    read: function (o, no) { var b = o.part, c = o.cubs; if (!whole(b, 2, 9) || !whole(c, 2, 5) || b - c < 1 || b * c > 40 || o.trap !== b - c) no('needs `part` (2 to 9), `cubs` (2 to 5) and `trap` part - cubs, at least 1'); return { kind: 'share', b: b, c: c, ans: b * c, t: b - c }; },
    data: function (r) { return { n: r.b, open: 1 }; },
    say: function () { return 'Pull the blanket open. Then turn the tag to name one share.'; },
    ask: function (r) { return r.c + ' cubs share the last ' + frac(1, r.b) + ' of the blanket. Name one share.'; }, action: function () { return 'Sew the tag'; },
    win: function (r) { return frac(1, r.b) + ' ÷ ' + r.c + ' = ' + frac(1, r.ans) + '. It takes ' + r.ans + ' of these to make the blanket.'; },
    why: function (r) { return part1(r.t) + ' is bigger than the whole ' + frac(1, r.b) + ' piece. A share must be smaller.'; },
    tell: function (r, d) { return d.n === r.ans ? null : d.n < r.b ? part1(d.n) + ' is bigger than the whole ' + frac(1, r.b) + ' piece. A share must be smaller.' : 'Every ' + frac(1, r.b) + ' piece holds ' + r.c + ' shares. How many in all ' + r.b + ' pieces?'; },
    how: function (r) { return ['Pull the blanket open. Every piece holds ' + r.c + ' shares.', 'Count all the shares and turn the tag to that number.']; },
    lesson: function (r) { return ['The golden piece is ' + frac(1, r.b) + '. ' + r.c + ' cubs share it.', { at: r.b - 1, say: 'Each of the ' + r.b + ' pieces holds ' + r.c + ' shares.' }, { at: r.b, say: r.b + ' times ' + r.c + ' is ' + r.ans + '. So one share is ' + frac(1, r.ans) + '.' }]; },
    steps: function (r, slip) { var v = (slip ? r.t : r.ans) - r.b, o = []; if (v < 0) return [{ tap: 'less', times: -v }]; if (r.b > 1) o.push({ tap: 'pull', times: r.b - 1 }); if (v >= 5) o.push({ tap: 'five', times: Math.floor(v / 5) }); if (v % 5) o.push({ tap: 'more', times: v % 5 }); return o; },
    check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.t; }, ready: function (r, d) { return d.n !== r.b; },
    scene: function (X, V) {
      var r = X.r, d = X.d, st = X.stage, x0 = 5, W = 90, w = W / r.b, Y = 35, H = 13, Y2 = 60, sleepy = X.teach === 0, shown = false, from = 0, sx = 0, live = function () { return X.started() && !X.won(); };
      if (sleepy) d.open = Math.min(r.b, 2);
      var set = function (v) { if (v < 1 || v > 60) { sound('no'); return; } shown = false; d.n = v; d.moved = true; sound('tick'); }, open = function (v) { if (sleepy && !X.help) { sound('toot'); X.say('Zzz... Bruno sleeps on the roll. Think it through!'); return; } if (v === d.open || v < 1 || v > r.b) return; sound(v > d.open ? 'pop' : 'tick'); d.open = v; fx.boom(st, 'dust', x0 + W - v * w, Y + H, { n: 7 }); };
      X.key('pull', 'Unroll', 16, 28, false, 'Open one more piece of the blanket', function () { if (d.open >= r.b) { sound('no'); X.say('It is all open!'); return; } open(d.open + 1); }, 4.600, 110);
      X.key('less', '− 1', 43, 20, false, 'One less on the tag', function () { set(d.n - 1); }, 4.800, 110); X.key('more', '+ 1', 65.500, 20, false, 'One more on the tag', function () { set(d.n + 1); }, 4.800, 110); X.key('five', '+ 5', 88, 20, false, 'Five more on the tag', function () { set(d.n + 5); }, 4.800, 110);
      K.touch(st, { x: 0, y: 28, w: 100, h: 24, z: 12, dir: 'h', on: live, start: function () { if (sleepy && !X.help) open(0); }, at: function () { return d.open >= r.b || (sleepy && !X.help) ? null : [x0 + W - d.open * w - 4, Y + 6.500]; }, value: function () { return d.open; }, want: function (x) { return sleepy && !X.help ? d.open : Math.max(1, Math.min(r.b, Math.round((x0 + W - x) / w))); }, set: function (v) { open(v); X.draw(); st.changed(); } });
      K.touch(st, { x: 32, y: 74, w: 36, h: 27, z: 12, dir: 'h', relative: true, on: live, at: function () { return [66, 88]; }, start: function (p) { from = d.n; sx = p[0]; }, value: function () { return d.n; }, want: function (x) { return Math.max(1, Math.min(60, from + Math.round((x - sx) / 2.600))); }, set: function (v) { set(v); X.say(X.askFor()); X.draw(); st.changed(); } });
      return {
        draw: function () {
          var s = stars(X), done = X.won(), o = done || (shown && X.help) ? r.b : d.open, help = X.teach >= 2 || X.help || done, i, u = w / r.c, x1 = x0 + W, rx = x1 - o * w, k = r.b - o, tw = W / d.n, show = shown || done || (help && d.n !== r.b);
          s += flaps(r, x0, W, Y, H, r.b - o, X.teach >= 1 || X.help || done ? r.c : 0, X.pick()); if (done || (X.teach >= 2 && o === r.b)) for (i = 0; i < r.ans - r.c; i++) s += K.txt(x0 + (i + 0.5) * u, Y + H - 2, i + 1, Math.min(4, u * 0.62), '#1d3d5c');
          for (i = 0; i < r.c; i++) s += head(x1 - w + (i + 0.5) * u, Y + (done ? 4.400 : u < 6 ? 5 : 6), Math.min(done ? 0.75 : 0.9, u * 0.105), WHO[i], done ? 'sleep' : shown ? (d.n < r.b ? 'cold' : 'awake') : 'awake') + (done ? K.txt(x1 - w + (i + 0.5) * u, Y + H - 1.200, r.ans - r.c + i + 1, Math.min(4, u * 0.56), INK) : '');
          if (k) { var rr = 5.500 + k * 0.500; s += D.oval(rx - rr + 1, Y + H + 1, rr, 1.200, 'rgba(20,10,8,.4)') + D.circ(rx - rr + 1.500, Y + H - rr, rr, '#5f9fd0', 'stroke="#2f5f8a" stroke-width=".5"') + D.circ(rx - rr + 1.500, Y + H - rr, rr * 0.68, '#8fc7ee', 'stroke="#2f5f8a" stroke-width=".4"') + D.circ(rx - rr + 1.500, Y + H - rr, rr * 0.34, '#5f9fd0', 'stroke="#2f5f8a" stroke-width=".4"') + (sleepy ? head(rx - rr + 1.500, Y - 1, 1.050, 0, 'sleep') + K.txt(rx - rr + 9, Y - 4.500, 'z', 4, '#fff') : ''); }
          s += D.path('M' + (x1 - w) + ' ' + (Y + H + 1.600) + 'v1.400h' + w + 'v-1.400', 'none', 'stroke="#ffe9a8" stroke-width=".6"') + D.frac(x1 - w / 2, Y + H + 5, 1, r.b, 3.600, '#ffe9a8');
          // the tailor cuts a piece as big as the tag says, true to size
          if (show) { var fits = d.n === r.ans; s += '<g class="' + (shown && !fx.calm ? 'k-fall' : '') + '">' + D.rect(x1 - tw, Y2 + 0.8, tw, 11, '#8f3350', 1) + D.rect(x1 - tw, Y2, tw, 11, '#f27c9c', 1) + (tw > 9 ? D.line(x1 - tw + 1, Y2 + 1, x1 - 1, Y2 + 1, 'rgba(255,255,255,.6)', 0.5) : '') + '</g>' + D.rect(x1 - u, Y2 - 1, u, 13, 'none', 0.6, 'stroke="#ffffff" stroke-width=".7" stroke-dasharray="1.200 1"') + D.text(Math.max(20, Math.min(x1 - tw - 13, 60)), Y2 + (tw > 62 ? 17 : 7), fits ? 'one share' : 'your tag', 4, '#ffe9c8', 'middle', '#2a1712'); }
          var seats = [[16, 0], [84, 0], [29, 1], [73, 1], [7, 1]], mood = done ? 'smug' : shown ? 'cold' : 'awake'; for (i = Math.min(r.c, 4) - 1; i >= 0; i--) s += sit(seats[i][0], 101 - seats[i][1] * 3, seats[i][1] ? 0.72 : 0.92, WHO[i], mood);
          s += tagCard(50, 88.500, 0.92, 1, d.n, true); V.set(s);
        },
        point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || d.n === r.ans) return null; return d.open < r.b ? [20, 117] : d.n > r.ans ? [46, 117] : r.ans - d.n >= 5 ? [91, 117] : [69, 117]; },
        miss: function () { shown = true; if (d.n < r.b) { fx.shake(st, 1); X.say('Whoa! ' + part1(d.n) + ' is huge. The cubs only had ' + frac(1, r.b) + '!'); } else X.say(d.n < r.ans ? 'Still too big for one share.' : 'Too tiny! That only covers a nose.'); soon(X, 6200, function () { shown = false; }); },
        win: function () { X.say(r.ans + ' little shares in the whole blanket. One is ' + frac(1, r.ans) + '!'); night(X); }
      };
    }
  };
  MODES.cubs = {
    read: function (o, no) { var b = o.part, t = o.tiny; if (!whole(b, 2, 9) || !whole(t, 4, 40) || t % b || t / b < 2 || t / b > 8 || o.trap !== t - b || o.trap > 10 || o.trap === t / b) no('needs `part`, `tiny` (part times 2 to 8) and `trap` tiny - part, up to 10'); return { kind: 'cubs', b: b, tiny: t, c: t / b, ans: t / b, t: o.trap }; },
    data: function () { return { n: 0 }; },
    say: function () { return 'Tuck cubs into the piece until each share is as wide as the ribbon.'; },
    ask: function (r) { return 'Cubs shared ' + frac(1, r.b) + ' of a blanket. Each got ' + frac(1, r.tiny) + '. How many cubs?'; }, action: function () { return 'Lights out'; },
    win: function (r) { return r.ans + ' cubs: ' + frac(1, r.b) + ' ÷ ' + r.ans + ' = ' + frac(1, r.tiny) + '.'; },
    why: function (r) { return r.t + ' cubs are too many. Fit ' + frac(1, r.tiny) + ' ribbons into the ' + frac(1, r.b) + ' piece.'; },
    how: function (r) { return ['Drag cubs into the golden piece. They share it.', 'Stop when one share is as wide as the red ribbon.']; },
    lesson: function (r) { return ['The ribbon is ' + frac(1, r.tiny) + ' of the whole blanket.', 'More cubs, smaller shares. Watch them shrink.', { at: r.ans, say: r.ans + ' ribbons fit in ' + frac(1, r.b) + ', because ' + r.b + ' times ' + r.ans + ' is ' + r.tiny + '.' }]; },
    steps: function (r, slip) { return [{ tap: 'cub', times: slip ? r.t : r.ans }]; },
    check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.t; }, ready: function (r, d) { return d.n > 0; },
    scene: function (X, V) {
      var r = X.r, d = X.d, st = X.stage, x0 = 5, W = 90, Y = 32, H = 10, Z = 57.500, ZH = 20, shown = false, max = Math.max(r.t, r.ans) + 1, slid = false, dn = null;
      var put = function (dv) { shown = false; if (d.n + dv < 0 || d.n + dv > max) { sound('no'); if (dv > 0) X.say('Oof! No more cubs fit.'); return; } d.n += dv; d.moved = d.n > 0; sound(dv > 0 ? 'pop' : 'tick'); if (dv > 0) fx.boom(st, 'dust', x0 + W * (d.n - 0.5) / d.n, Z + 2, { n: 8 }); };
      st.zone({ id: 'nest', x: 2, y: 48, w: 96, h: 38, look: 'ghost', layout: 'free', label: 'The golden piece', showLabel: false, z: 6, onDrop: function (sp) { sp.home(); X.say(X.askFor()); put(1); X.draw(); st.changed(); } });
      var sp = X.g(st.sprite({ id: 'cub', html: '<svg viewBox="-10 -10 20 20" style="width:100%;height:100%;overflow:visible">' + D.circ(0, 0, 9.600, '#fff6e0', 'stroke="#c98d4a" stroke-width=".8"') + head(0, 0.6, 1.300, 1, 'awake') + '</svg>', w: 17, h: 17, x: 30, y: 107, z: 14, drag: true, kind: 'cub', label: 'A sleepy cub', tap: function () { if (st.picked) st._pick(null); if (slid || X.won() || !X.started()) return; X.say(X.askFor()); put(1); X.draw(); st.changed(); } }));
      sp.el.addEventListener('pointerdown', function (e) { dn = [e.clientX, e.clientY]; slid = false; }); sp.el.addEventListener('pointermove', function (e) { if (dn && Math.abs(e.clientX - dn[0]) + Math.abs(e.clientY - dn[1]) > 7) slid = true; });
      X.key('out', '− cub', 74, 32, false, 'One cub goes back', function () { put(-1); }, 4.800, 109);
      return {
        draw: function () {
          var s = stars(X), done = X.won(), n = d.n, i, w = W / r.b, rib = W * r.b / r.tiny, share = n ? W / n : W, ok = n === r.ans;
          s += flaps({ b: r.b, c: 1 }, x0, W, Y, H, 0, 0, X.pick()) + K.txt(x0, Y + H + 4.800, 'the whole blanket', 3.400, '#ffe9c8', 'start') + D.poly([[x0 + W - w, Y + H + 1], [x0 + W, Y + H + 1], [x0 + W, Z], [x0, Z]], '#ffd15c', 'opacity=".26"') + D.frac(x0 + W - w / 2, Y + 3.900, 1, r.b, 3.400, INK);
          s += D.rect(x0, Z + 1, W, ZH, '#a86f1c', 2) + D.rect(x0, Z, W, ZH, '#ffd15c', 2) + D.line(x0 + 2, Z + 1.300, x0 + W - 2, Z + 1.300, 'rgba(255,255,255,.7)', 0.7);
          for (i = 0; i < n; i++) { var x = x0 + i * share, k = Math.min(1.450, share / 11.500); s += D.rect(x + 0.4, Z + 0.6, share - 0.8, ZH - 1.200, i % 2 ? '#ffe08a' : '#fff0b8', 1.600) + '<g' + (i === n - 1 && !fx.calm ? ' class="k-pop"' : '') + '>' + head(x + share / 2, Z + ZH * 0.42, k, WHO[i % 10], done ? 'sleep' : shown ? (n > r.ans ? 'cold' : 'smug') : 'awake') + '</g>' + (share > 8 ? K.txt(x + share / 2, Z + ZH - 1.800, i + 1, 4.200, INK) : ''); if (i) s += D.line(x, Z, x, Z + ZH, '#b3661f', 0.7, 'stroke-dasharray="1.500 1"'); }
          s += D.rect(x0, Z + ZH + 3.400, rib, 5, '#d9483b', 0.8) + D.path('M' + (x0 + rib) + ' ' + (Z + ZH + 3.400) + 'l-2 2.500 2 2.500z', '#ffd15c', 'opacity="0"') + D.line(x0 + rib, Z, x0 + rib, Z + ZH + 9, '#d9483b', 0.6, 'stroke-dasharray="1.200 1"') + (n ? D.rect(x0, Z + ZH + 10, share, 2.600, ok ? '#7bd88f' : '#ffe08a', 0.6) + K.txt(Math.min(94, x0 + share + 2), Z + ZH + 12.800, 'one share', 3.200, '#ffe9c8', x0 + share > 72 ? 'end' : 'start', x0 + share > 72 ? ' dy="3.600"' : '') : '');
          s += D.frac(x0 + rib + 5, Z + ZH + 5.400, 1, r.tiny, 3.400, '#ffd3cc') + K.txt(x0 + rib + 9.500, Z + ZH + 7.200, 'ribbon', 3.800, '#ffd3cc', 'start'); V.set(s);
        },
        point: function () { return X.teach >= 2 || (X.teach >= 1 && !d.moved) ? d.n < r.ans ? [32, 112] : d.n > r.ans ? [78, 115] : null : null; },
        miss: function () { shown = true; X.say(d.n > r.ans ? 'Squeeze! ' + d.n + ' cubs, and every share is too thin.' : 'Too much room! Each share is wider than the ribbon.'); if (d.n > r.ans) fx.shake(st, 0.8); soon(X, 5400, function () { shown = false; }); },
        win: function () { X.say(r.ans + ' cubs, and each one has ' + frac(1, r.tiny) + '. Sleep tight!'); night(X); }
      };
    }
  };
  MODES.cut = {
    read: function (o, no) { var b = o.part, c = o.cubs, L = o.cut, k; if (L === true) for (L = b * c, k = 0; k < 9 && L % (b - c || 1); k++) L += b * c; if (!whole(b, 3, 9) || !whole(c, 2, 5) || b <= c || !whole(L, 8, 48) || L % (b * c) || L % (b - c)) no('needs `part`, `cubs` and `cut`, patches that share out for both 1/(part x cubs) and the trap 1/(part - cubs)'); return { kind: 'cut', b: b, c: c, L: L, ans: L / (b * c), t: L / (b - c), piece: L / b }; },
    data: function (r) { return { n: r.piece }; },
    say: function () { return "Slide the scissors to where one cub's share ends."; },
    ask: function (r) { return r.c + ' cubs share the golden ' + frac(1, r.b) + ". Cut ONE cub's share."; }, action: function () { return 'Snip!'; },
    win: function (r) { return frac(1, r.b) + ' ÷ ' + r.c + ' = ' + frac(1, r.b * r.c) + '. ' + r.c + ' of these fill the golden piece.'; },
    why: function (r) { return 'That is ' + frac(1, r.b - r.c) + ' of the blanket. It is more than the golden piece!'; },
    how: function (r) { return ['The golden piece is all they have. Slide the scissors.', 'Cut so that ' + r.c + ' shares fill it.']; },
    lesson: function (r) { return ['The golden piece is ' + frac(1, r.b) + '. ' + r.c + ' cubs share it.', 'So one share is smaller than the golden piece.', { at: r.piece - r.ans, say: 'Cut ' + r.ans + (r.ans === 1 ? ' patch' : ' patches') + '. The whole blanket holds ' + r.b * r.c + ' of those.' }]; },
    steps: function (r, slip) { var v = (slip ? r.t : r.ans) - r.piece; return [{ tap: v < 0 ? 'less' : 'more', times: Math.abs(v) }]; },
    check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.t; }, ready: function (r, d) { return d.moved; },
    scene: function (X, V) {
      var r = X.r, d = X.d, st = X.stage, x0 = 5, W = 90, u = W / r.L, Y = 38, H = 13, Y2 = 60, x1 = 95, shown = false, set = function (v) { if (v < 1 || v > r.L - 1) { sound('no'); return; } shown = false; d.n = v; d.moved = true; sound('tick'); };
      X.key('more', '◀ wider', 27, 38, false, 'Make the share wider', function () { set(d.n + 1); }, 4.600, 110); X.key('less', 'thinner ▶', 73, 38, false, 'Make the share thinner', function () { set(d.n - 1); }, 4.600, 110);
      K.touch(st, { x: 0, y: 28, w: 100, h: 28, z: 12, dir: 'h', on: function () { return X.started() && !X.won(); }, at: function () { return [x1 - d.n * u, Y + H + 4]; }, value: function () { return d.n; }, want: function (x) { return Math.max(1, Math.min(r.L - 1, Math.round((x1 - x) / u))); }, set: function (v) { set(v); X.say(X.askFor()); X.draw(); st.changed(); } });
      return {
        draw: function () {
          var s = stars(X), done = X.won(), go = done || shown, help = X.teach >= 1 || X.help || done, i, w = d.n * u, cx = x1 - w, over = d.n * r.c > r.piece, mood = done ? 'sleep' : shown ? 'cold' : 'awake';
          s += flaps({ b: r.b, c: 1 }, x0, W, Y, H, 0, 0, ''); for (i = 1; i < r.L; i++) if (i % r.piece) s += D.line(x0 + i * u, Y + 3, x0 + i * u, Y + H - 2, 'rgba(60,30,18,.32)', 0.3, 'stroke-dasharray=".8 .7"');
          s += D.rect(cx, Y + H * 0.48, w, H * 0.56, '#f27c9c', 0.8, 'stroke="#fff" stroke-width=".6"') + D.line(cx, Y - 5, cx, Y + H + 1, '#ffffff', 0.7) + P.at(cx, Y - 6, 0.9, D.path('M-1 0L4 7M1 0L-4 7', 'none', 'stroke="#dfe6f3" stroke-width="1.300"') + D.circ(-2.500, -2.200, 2, 'none', 'stroke="#d9483b" stroke-width="1.200"') + D.circ(2.500, -2.200, 2, 'none', 'stroke="#d9483b" stroke-width="1.200"'));
          s += D.frac(x1 - W / r.b / 2, Y - 5, 1, r.b, 3.800, '#ffe9a8');
          // every cub gets a copy: do they fill the golden piece, and not more?
          s += D.rect(x1 - W / r.b, Y2, W / r.b, 12, go ? 'rgba(255,209,92,.4)' : 'rgba(255,209,92,.16)', 0.8, 'stroke="#ffd15c" stroke-width=".8" stroke-dasharray="1.600 1.100"') + K.txt(x0, Y2 + 18, go || help ? 'a copy for every cub' : '', 3.600, '#ffe9c8', 'start');
          if (go || help) for (i = 0; i < r.c; i++) { var hx = x1 - (i + 1) * w; s += '<g' + (go && !fx.calm ? ' class="k-pop" style="animation-delay:' + i * 0.15 + 's"' : ' opacity="' + (go ? 1 : 0.75) + '"') + '>' + D.rect(hx + 0.2, Y2 + 0.6, w - 0.4, 10.800, i % 2 ? '#f9a9bf' : '#f27c9c', 0.8) + (w > 5 && hx > -w / 2 ? head(Math.max(4, hx + w / 2), Y2 + 6, Math.min(0.85, w * 0.1), WHO[i], mood) : '') + '</g>'; }
          var seats = [[18, 0], [32, 1], [6.500, 1], [44, 1]]; for (i = Math.min(4, r.c) - 1; i >= 0; i--) s += sit(seats[i][0], 101 - seats[i][1] * 3, seats[i][1] ? 0.76 : 0.92, WHO[i], done ? 'smug' : mood);
          s += done ? '<g class="k-pop">' + tagCard(76, 89, 0.9, 1, r.b * r.c, true) + '</g>' : tagCard(76, 89, 0.9, 1, '?', false); V.set(s);
        },
        point: function () { return X.teach >= 2 || (X.teach >= 1 && !d.moved) ? d.n > r.ans ? [76, 116] : d.n < r.ans ? [30, 116] : null : null; },
        miss: function () { shown = true; if (d.n * r.c > r.piece) { fx.shake(st, 0.9); X.say('Rip! ' + r.c + ' of those are much more than the golden piece.'); } else X.say('Thin as a noodle! There is golden blanket left over.'); soon(X, 5600, function () { shown = false; }); },
        win: function () { fx.boom(st, 'spark', x1 - d.n * u, Y, { n: 20 }); X.say(r.c + ' equal shares. Each one is ' + frac(1, r.b * r.c) + ' of the blanket!'); night(X); }
      };
    }
  };

  S.shell.add('blanketbears', function (spec) {
    place = spec.place === 'camp' ? 'camp' : 'cabin';
    var m = function (r) { return MODES[r.kind]; }, call = function (k) { return function (G, x) { return m(G.r)[k](G.r, x); }; };
    return K.build('blanketbears', spec, {
      picks: ['⭐', '🍓', '🐟', '🌸', '🍀', '🌙'], pickKey: 'prints', pickLabel: 'Sew this on the blanket', lines: ['Pick a picture for the blanket!', 'Fluff the pillow! Tap it 3 times.'], intro: 'Pick a picture for the blanket. Then fluff the pillow!', host: '🐻', hostLabel: 'Nana Bear', emoji: '🐻', done: 'Everybody sleeps. Shhh!', last: 'Last night. You can do it!', askSize: 4.200, cheerAt: [50, 52],
      like: function (r) { return r.kind; },
      read: function (o, name) { var no = function (t) { fail('blanketbears', name + ' ' + t); }, k = o.bears ? 'fold' : o.pieces ? 'piece' : o.part && o.tiny ? 'cubs' : o.part && o.cut ? 'cut' : o.part ? 'share' : ''; if (!k || !MODES[k]) no('needs `bears`, `pieces` or `part`'); return MODES[k].read(o, no); },
      data: function (G) { return m(G.r).data(G.r); }, say: call('say'), ask: call('ask'), action: call('action'), win: call('win'), why: call('why'), how: call('how'), lesson: call('lesson'), steps: call('steps'),
      tell: function (G, d) { return m(G.r).tell ? m(G.r).tell(G.r, d) : null; }, check: function (r, d) { return MODES[r.kind].check(r, d); }, trap: function (r, d) { return MODES[r.kind].trap(r, d); }, ready: function (r, d) { return MODES[r.kind].ready(r, d); },
      scene: function (X) {
        var V = K.view(X, 0, 25, 100, 78), puff = 1;
        X.play({ html: '<svg viewBox="-22 -16 44 32" style="width:100%;height:100%;overflow:visible"><g>' + D.path('M-18 -9q18 -5 36 0 3 9 0 18 -18 5 -36 0 -3 -9 0 -18z', '#ffffff', 'stroke="#cfd8ea" stroke-width="1"') + D.path('M-13 -5q13 -3 26 0', 'none', 'stroke="#dfe6f3" stroke-width="1"') + D.pic('🌙', 0, 0, 11) + '</g></svg>', w: 46, h: 34, x: 50, y: 66, label: 'The pillow', hand: [56, 76], onTap: function (n) { puff += 1; fx.boom(X.stage, 'petal', 50, 62, { n: 14 + n * 10, colors: ['#ffffff', '#eef4ff', '#fff6e0'], size: 1.100 }); if (n === 2) X.say('Feathers everywhere! Once more.'); } });
        var hello = K.view(X, 0, 25, 100, 78, 3, true), sc = MODES[X.r.kind].scene(X, V), draw = sc.draw;   // while the child picks: one bear under a big blanket with that picture
        sc.draw = function () { hello.set(X.step() === 0 ? P.at(50, 72, 1.500, bed(-12, 0, 32, 2, 32, { u: 6.400, pic: X.pick() })) : ''); draw(); }; return sc;
      }
    });
  });
})();
