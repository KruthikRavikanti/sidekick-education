/* Sidekick game shell: pigeoncourt. Pigeon Court. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   A tiny courtroom on a rooftop. Judge Coo wears a wig, Gus says he was cheated, and the child proves it with real bread and real seeds.
     scales: [[1, 2, 3, 6]]                 1/2 against 3/6. Push the pans to how the scale will stand: left down, level, right down. Then the bags open.
     scales: [[1, 2, 4, 8], [1, 3, 3, 6]]   two cases at once.      The slip is always the pan with the bigger pieces.
     match: [2, 3], by: 2                   Bea has 2/3. Lay sixths until Gus has just as much: 4.                                       trap: 5, "mine are smaller, I want one more"
   Seeds (grade 5):
     tube: [[5, 6], [3, 4]]                 both jars go into the tall glass. Put the perch where the seeds will end (between the half marks).  trap: over 2
     jars: [[7, 8], [4, 5]]                 fill both jars by hand to what the paper says.                                               trap: both to the brim
     doors: [[3, 4], [7, 8]], claims: ['10/12', '2 1/8', '1 5/8']     three pigeons swear to a sum. Open the trapdoor under the ones that cannot be.
                                            A claim is the true sum (in any form), or it is under one of the parts or 2 and more.        trap: whoever says 2 or more stays, the true one falls
   Round keys: the ones above; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), hats (six emoji), sky ('gold' or 'blue'), rounds (3 to 6). */
(function () {
  'use strict';
  var sky = 'gold', S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#2f2a45';
  var SKIES = { gold: ['#4b5aa8', '#e98a86', '#ffc98f', '#ffe6bd'], blue: ['#2f86d6', '#7cc6f2', '#c9ecf7', '#fff3d6'] };

  // a pigeon, side on, looking right. The feet are at x, y; 15 wide and 17 tall at size 1. o: flip, mood ('mad' 'wow' 'yay' ''), tint, hat ('wig' 'bow' 'cap')
  var TINT = { bea: ['#e9dfe6', '#c7b2c6', '#d98aa8'], gus: ['#8fa3c0', '#667a9c', '#3fa98a'], jo: ['#b79f8c', '#8d7462', '#d98a4a'], coo: ['#aab4c4', '#7f8ba3', '#8a6fc0'] };
  var pigeon = function (x, y, s, o) {
    o = o || {}; var t = TINT[o.tint || 'gus'], b = P.grad([P.light(t[0], 0.3), t[0], P.dark(t[0], 0.12)]), n = P.grad([t[2], P.mix(t[2], '#7a5bd0', 0.55), t[0]]), m = o.mood, big = m === 'wow', q = b.def + n.def;
    q += D.path('M-2 0v-3.600M1.600 0v-3.600M-3.400 0h2.800M.2 0h2.800', 'none', 'stroke="#f0708a" stroke-width=".9"') + D.poly([[-5, -7.500], [-12, -4.600], [-11.500, -3.200], [-4, -3.800]], t[1]) + D.oval(0, -6.500, 6.600, 4.700, b.url, 'transform="rotate(-12 0 -6.500)"');
    q += D.path('M.6 -5.200Q-.4 -12 3 -15.600L8 -13.600Q7.600 -8 5.200 -4.600z', n.url) + D.circ(5.400, -14.800, 3.300, b.url) + D.oval(-1.800, -6.800, 4.800, 2.900, t[1], 'transform="rotate(-10 -1.800 -6.800)"') + D.path('M-4.600 -7.600l-.8 3.600M-2 -8.200l-.8 4', 'none', 'stroke="' + P.dark(t[1], 0.35) + '" stroke-width=".9"');
    q += (m === 'mad' || big ? D.poly([[8.200, -15.200], [11.600, -15.400], [8.300, -14]], '#ffb35c') + D.poly([[8.200, -13.600], [11, -12.300], [8, -12.700]], '#f09a3c') : D.poly([[8.300, -15.200], [11.800, -13.700], [8.200, -12.900]], '#ffb35c')) + D.oval(8.500, -15.100, 0.9, 0.6, '#fff');
    q += D.circ(6.200, -15.300, big ? 1.700 : 1.300, '#ff8a3c') + D.circ(6.400, -15.300, big ? 0.6 : 0.7, '#1c1830') + (m === 'yay' ? D.path('M5 -15.200q1.200 -1.500 2.400 0', 'none', 'stroke="#1c1830" stroke-width=".7"') : '') + (m === 'mad' ? D.line(4.600, -17.600, 7.700, -16.400, '#1c1830', 0.8) : '');
    if (o.hat === 'wig') q += [[2.300, -16.500], [2, -14], [2.200, -11.600], [4, -18], [6.200, -18.300]].map(function (a) { return D.circ(a[0], a[1], 1.700, '#ffffff', 'stroke="#d5d9e6" stroke-width=".3"'); }).join('');
    if (o.hat === 'bow') q += D.path('M4 -18.200l-3 -1.700v3.500zM4 -18.200l3 -1.700v3.500z', '#ff5d8f') + D.circ(4, -18.200, 0.9, '#ffd23f'); if (o.hat === 'cap') q += D.path('M2.200 -17q.4 -3.600 3.600 -3.400t3.200 3.200z', '#d9483b') + D.path('M8.400 -17.300l3.600 .6', 'none', 'stroke="#a8322a" stroke-width="1"');
    var svg = '<g transform="translate(' + x + ' ' + y + ') scale(' + (o.flip ? -s : s) + ' ' + s + ')">' + q + '</g>'; return o.more ? '<g ' + o.more + '>' + svg + '</g>' : svg;
  };
  var FACE = function (mood) {
    var i, a, s = '', b = P.grad(['#c6cedc', '#a3aec2', '#7f8ba3']); s += b.def; for (i = 0; i < 9; i++) { a = Math.PI * (0.92 + i * 0.145); s += D.circ(50 + Math.cos(a) * 34, 48 + Math.sin(a) * 34, 10, '#ffffff', 'stroke="#d0d5e4" stroke-width="1.500"'); } [[14, 60], [86, 60], [13, 76], [87, 76]].forEach(function (q) { s += D.circ(q[0], q[1], 9.500, '#ffffff', 'stroke="#d0d5e4" stroke-width="1.500"'); });
    s += D.oval(50, 56, 30, 32, b.url); s += [36, 64].map(function (x) { return D.circ(x, 50, mood === 'oh' ? 10 : 8.500, '#ff9a4a') + (mood === 'yay' ? D.path('M' + (x - 6) + ' 52q6 -9 12 0', 'none', 'stroke="#1c1830" stroke-width="3.600"') : D.circ(x, 50, 4.600, '#1c1830') + D.circ(x + 1.600, 48.300, 1.500, '#fff')); }).join('');
    return s + D.poly([[42, 60], [58, 60], [50, mood === 'oh' ? 70 : 76]], '#ffb35c') + (mood === 'oh' ? D.oval(50, 76, 5, 5, '#8a4a2a') : '') + D.oval(50, 60, 9, 3.600, '#ffffff') + D.path('M24 34q26 -16 52 0', 'none', 'stroke="#ffffff" stroke-width="9"');
  };

  K.look('pigeoncourt', { world: 'dusk|none|0||pluck|2', host: '🕊️', fx: 'thud', face: FACE, art: function (p) {
    var c = SKIES[sky] || SKIES.gold, T = p.T, y = p.top + 62, g = P.grad(c), f = P.grad(['#c98468', '#8f5348']), s = g.def + f.def + '<rect width="100" height="' + T + '" fill="' + g.url + '"/>', i, far = sky === 'gold' ? '#8c6f9f' : '#8fb4cf', near = sky === 'gold' ? '#6a4f80' : '#6d95b5';
    s += P.sun(80, p.top - 8, 5, sky === 'gold' ? '#ffdf8a' : '#ffd23f') + P.cloud(22, p.top - 10, 1, '#ffffff', 'opacity=".75"') + P.cloud(60, p.top - 16, 0.7, '#ffffff', 'opacity=".6"');
    s += '<g opacity="' + (sky === 'gold' ? 0.5 : 0.75) + '">'; [[4, 38, 12], [17, 26, 10], [29, 44, 11], [43, 30, 13], [58, 40, 11], [72, 28, 12], [86, 46, 12], [98, 32, 10]].forEach(function (b, k) { s += P.tower(b[0], y + 4, b[2], b[1], k % 2 ? far : near, sky === 'gold' ? 22 : 8, k + 3); }); s += '</g>';
    // a water tower, then the wall round the roof and the roof itself
    s += P.at(91, y - 8, 1.100, D.line(-5, 0, -4, 12, '#5a3d3a', 1) + D.line(5, 0, 4, 12, '#5a3d3a', 1) + D.line(-4.500, 6, 4.500, 6, '#5a3d3a', 0.7) + D.rect(-6, -11, 12, 11, '#a8695a', 0.8) + D.poly([[-7, -11], [7, -11], [0, -16]], '#6d4040'));
    s += D.rect(0, y, 100, 7, '#e9b797') + D.rect(0, y, 100, 1.600, '#fff0da') + D.rect(0, y + 7, 100, T, f.url); for (i = 0; i < 8; i++) s += D.line(0, y + 12 + i * 8, 100, y + 12 + i * 8, 'rgba(70,30,30,.18)', 0.5); for (i = 0; i < 12; i++) s += D.line(i * 9 + 3, y + 1.800, i * 9 + 3, y + 7, 'rgba(120,60,50,.35)', 0.4);
    return s;
  } });

  // -------------------------------------------------------------- shared pieces
  var frac = function (a, b) { return '{' + a + '/' + b + '}'; }, whole = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, isFrac = function (q) { return Array.isArray(q) && q.length === 2 && whole(q[1], 2, 12) && whole(q[0], 1, q[1]); };
  // a loaf of bread, W long when whole, cut in b, with a of the pieces there
  var loaf = function (x, y, W, h, a, b, o) { o = o || {}; var g = P.grad(['#ffe0a0', '#eeb35c', '#c9803a']), s = g.def + (o.solo ? '' : D.rect(x, y, W, h, 'rgba(60,35,30,.16)', h * 0.4, 'stroke="#fff6e4" stroke-width=".5" stroke-dasharray="1.500 1.200"')), i, w = W / b; for (i = 1; i < b; i++) if (i > a || o.bare) s += D.line(x + i * w, y + 1.500, x + i * w, y + h - 1.500, 'rgba(255,246,228,.75)', 0.45); if (!o.bare) for (i = 0; i < a; i++) { var px = x + i * w; s += (i === o.fresh && !fx.calm ? '<g class="k-pop">' : '<g>') + D.rect(px + 0.3, y + 0.6, w - 0.6, h - 0.3, '#8a4f22', Math.min(2, w * 0.3)) + D.rect(px + 0.3, y, w - 0.6, h - 0.8, o.over != null && i >= o.over ? '#ff9f8a' : g.url, Math.min(2, w * 0.3)) + (w > 4 ? D.path('M' + (px + w * 0.32) + ' ' + (y + h * 0.66) + 'q' + w * 0.12 + ' ' + -h * 0.4 + ' ' + w * 0.36 + ' ' + -h * 0.42, 'none', 'stroke="#fff3cf" stroke-width="' + Math.min(1.100, w * 0.12) + '" opacity=".85"') : '') + '</g>'; } return s; };
  // a jar with seeds up to k (0 to 1): x is its middle, y its bottom, H the height of one full jar
  var jar = function (x, y, w, H, k, o) { o = o || {}; var g = P.grad(['#ffe08a', '#e8a93a', '#c9822a']), i, s = g.def + D.oval(x, y + 0.8, w * 0.55, 1.400, 'rgba(50,20,25,.35)') + D.rect(x - w / 2, y - H, w, H, 'rgba(255,255,255,.34)', 1.200); if (k > 0) { s += D.rect(x - w / 2 + 0.7, y - H * k, w - 1.400, H * k - 0.4, g.url, 0.8); for (i = 0; i < Math.round(k * H * w / 22); i++) s += D.oval(x - w / 2 + 2 + (i * 0.618) % 1 * (w - 4), y - 1.500 - (i * 0.7548 + 0.2) % 1 * Math.max(0, H * k - 3), 0.9, 0.55, i % 3 ? '#fff0b8' : '#9a5f1c', 'transform="rotate(' + i * 50 % 180 + ' ' + (x - w / 2 + 2 + (i * 0.618) % 1 * (w - 4)).toFixed(1) + ' ' + (y - 1.500 - (i * 0.7548 + 0.2) % 1 * Math.max(0, H * k - 3)).toFixed(1) + ')"'); }
    if (o.b) for (i = 1; i < o.b; i++) s += D.line(x - w / 2 + 0.8, y - H * i / o.b, x - w / 2 + w * 0.3, y - H * i / o.b, '#ffffff', 0.6); if (o.miss && k < 1) s += D.rect(x - w / 2 + 0.8, y - H + 0.5, w - 1.600, H * (1 - k) - 0.8, 'rgba(255,93,115,.34)', 0.6, 'stroke="#ff5d73" stroke-width=".6" stroke-dasharray="1.200 .9"');
    return s + D.rect(x - w / 2, y - H, w, H, 'none', 1.200, 'stroke="#ffffff" stroke-width="1"') + (o.open ? '' : D.rect(x - w / 2 - 0.8, y - H - 2.600, w + 1.600, 3, '#d9483b', 1)) + D.line(x - w / 2 + 2, y - H + 3, x - w / 2 + 2, y - 4, 'rgba(255,255,255,.7)', 0.8); };
  var card = function (x, y, k, a, b, c) { return P.at(x, y, k, D.rect(-5.500, -6.500, 11, 13, c || '#fffaf0', 1.600, 'stroke="#b9763f" stroke-width=".6"') + D.frac(0, -0.2, a, b, 5, INK)); };
  var bubble = function (x, y, w, t, left) { w = t.length * 2.050 + 5; return D.rect(x - w / 2, y - 4.600, w, 9, '#ffffff', 3) + D.poly([[x + (left ? -4 : 4), y + 4], [x + (left ? 0 : 0), y + 4], [x + (left ? -7 : 7), y + 8.500]], '#ffffff') + K.txt(x, y + 1.300, t, 3.700, INK); };
  // the crowd on the wire: three more birds come to watch after every case
  var crowd = function (X) { var n = (X.memo.birds || 0), s = D.path('M0 29.600q50 2.600 100 0', 'none', 'stroke="#4a3b55" stroke-width=".5"'), i, T = ['gus', 'bea', 'jo', 'coo']; for (i = 0; i < n; i++) s += pigeon(6 + (i * 6.700) % 92, 30.400 + Math.sin((i * 6.700 + 6) / 100 * 3.140) * 0.9, 0.24, { tint: T[i % 4], flip: i % 3 === 1, mood: X.won() ? 'yay' : '' }); return s; };
  var bang = function (X) { X.memo.birds = Math.min(14, (X.memo.birds || 0) + 3); sound('thud'); fx.punch(X.stage, 50, 60, 1.050); if (X.index === X.total - 1) fx.finale(X, ['#ffd23f', '#ff8a6a', '#ffffff', '#8fd0ff']); else fx.boom(X.stage, 'petal', 50, 50, { n: 26, colors: ['#ffffff', '#dfe5ee', '#c3cee0'] }); };
  var soon = function (X, ms, fn) { X.later(ms || 5400, function () { if (fn) fn(); X.say(X.askFor()); }); };
  // something that runs from 0 to 1, drawn again on every step
  var run = function (X, ms, fn) { if (fx.calm) { fn(1); X.draw(); return; } var n = Math.max(4, Math.round(ms / 50)), i, mine = X.wave; for (i = 1; i <= n; i++) (function (i) { X.sk.after(i * 50, function () { if (mine !== X.wave) return; fn(i / n); X.draw(); }); })(i); };
  var MODES = {};

  // -------------------------------------------------------------- push the pans, then open the bags
  MODES.rule = {
    read: function (o, no) { var a = o.scales; if (!Array.isArray(a) || !a.length || a.length > 2) no('needs `scales`: one or two cases'); var c = a.map(function (q) { if (!Array.isArray(q) || !isFrac(q.slice(0, 2)) || !isFrac(q.slice(2)) || q[1] === q[3]) no('has a case that is not [1, 2, 3, 6]'); return { a: q[0], b: q[1], c: q[2], d: q[3], to: Math.sign(q[2] * q[1] - q[0] * q[3]), slip: q[1] < q[3] ? -1 : 1 }; }); if (c.every(function (q) { return q.to === q.slip; })) no('has no case where the smaller pieces are as much or more'); return { kind: a.length > 1 ? 'docket' : 'rule', c: c }; },
    data: function (r) { return { s: r.c.map(function () { return 9; }) }; },
    say: function () { return 'Push a pan down, or leave them level. Then we open the bags!'; },
    ask: function (r) { var q = r.c[0]; return r.c.length > 1 ? 'Two cases! How will each scale stand?' : 'Bea got ' + frac(q.a, q.b) + ', Gus got ' + frac(q.c, q.d) + '. How will the scale stand?'; }, action: function () { return 'Order! Open up'; },
    win: function (r) { return r.c.map(function (q) { return q.to === 0 ? frac(q.a, q.b) + ' and ' + frac(q.c, q.d) + ' are the same amount.' : (q.to < 0 ? frac(q.a, q.b) + ' is more than ' + frac(q.c, q.d) : frac(q.c, q.d) + ' is more than ' + frac(q.a, q.b)) + '.'; }).join(' '); },
    why: function () { return 'Small pieces can still be the same amount, or more. You need to count them too.'; },
    how: function () { return ['Same amount of bread? Tap the middle: level.', 'If not, push the heavier pan down.']; },
    lesson: function (r) { var q = r.c[0], k = q.d % q.b === 0 ? q.d / q.b : 0; return [k ? 'Cut each big piece in ' + k + '. No bread is gone.' : 'Put both loaves side by side.', k ? frac(q.a, q.b) + ' becomes ' + frac(q.a * k, q.d) + '. Same bread, more pieces.' : 'Look where the bread ends, not how big a piece is.', q.to === 0 ? 'So the scale stays level.' : 'Then compare the ends. That pan goes down.']; },
    tell: function (r, d) { if (MODES.rule.trap(r, d)) return null; var q = r.c.filter(function (c, i) { return d.s[i] !== c.to; })[0]; return !q ? null : q.to === 0 ? frac(q.a, q.b) + ' and ' + frac(q.c, q.d) + ' end at the same place. That is the same bread.' : (q.to < 0 ? frac(q.a, q.b) + ' reaches further than ' + frac(q.c, q.d) : frac(q.c, q.d) + ' reaches further than ' + frac(q.a, q.b)) + '. That is more bread.'; },
    steps: function (r, slip) { return r.c.map(function (q, i) { var v = slip ? q.slip : q.to; return { tap: (v < 0 ? 'L' : v > 0 ? 'R' : 'E') + i }; }); },
    check: function (r, d) { return r.c.every(function (q, i) { return d.s[i] === q.to; }); }, trap: function (r, d) { return r.c.every(function (q, i) { return d.s[i] === q.slip; }); }, ready: function (r, d) { return d.s.every(function (v) { return v !== 9; }); },
    scene: function (X, V) {
      var r = X.r, d = X.d, st = X.stage, two = r.c.length > 1, arm = 27, drop = two ? 17 : 21, dip = two ? 4.500 : 6.500, open = 0, live = function () { return X.started() && !X.won(); }, py = function (i) { return two ? 35.5 + i * 43.5 : 38; };
      var set = function (i, v) { open = 0; X.wave += 1; if (d.s[i] === v) return; d.s[i] = v; d.moved = true; sound(v ? 'chop' : 'ding'); };
      r.c.forEach(function (q, i) {
        var y = py(i) + drop; K.hot(X, 'L' + i, 50 - arm, y - 3, 22, 14, 'Bea gets more: push this pan down', function () { set(i, -1); }); K.hot(X, 'E' + i, 50, py(i) + 4, 18, 14, 'Level: the same amount', function () { set(i, 0); }); K.hot(X, 'R' + i, 50 + arm, y - 3, 22, 14, 'Gus gets more: push this pan down', function () { set(i, 1); });
        var p0 = null, far = false; K.touch(st, { x: 6, y: py(i) - 5, w: 88, h: drop + 12, z: 12, on: live, start: function (p) { p0 = p; far = false; }, value: function () { return d.s[i]; },
          want: function (x, yy) { var side = p0[0] < 50 ? -1 : 1; if (Math.abs(yy - p0[1]) > 3) far = true; if (!far) return Math.abs(p0[0] - 50) < 13 ? 0 : side; if (Math.abs(p0[0] - 50) < 13) return 0; return yy > y - 2 ? side : yy < y - 9 ? -side : 0; }, set: function (v) { set(i, v); X.say(X.askFor()); X.draw(); st.changed(); } });
      });
      var pan = function (x, y, a, b, who, seen, mood, pig) { var s = D.path('M' + x + ' ' + (y - drop + 1) + 'L' + (x - 12.500) + ' ' + y + 'M' + x + ' ' + (y - drop + 1) + 'L' + (x + 12.500) + ' ' + y, 'none', 'stroke="#fff0c9" stroke-width=".6"') + D.path('M' + (x - 13.500) + ' ' + y + 'h27q-3 5 -13.500 5t-13.500 -5z', '#e2a93b', 'stroke="#9a6a1c" stroke-width=".5"') + D.line(x - 12, y + 0.8, x + 12, y + 0.8, '#fff0b8', 0.6), f = who === 'gus';
        s += seen ? loaf(x - 11.500, y - 6.500, 23, 6, a, b) : D.path('M' + (x - 7.500) + ' ' + y + 'l-.6 -13.500 1.900 1.300 1.900 -1.300 1.900 1.300 1.900 -1.300 1.900 1.300 1.900 -1.300 1.900 1.300 1.900 -1.300 -.6 13.500z', '#d9a86c', 'stroke="#9a6a3c" stroke-width=".5"') + D.rect(x - 4.600, y - 11, 8.400, 10.400, '#fffaf0', 1) + D.frac(x - 0.400, y - 6.200, a, b, 4, INK);
        return s + (seen ? D.rect(x - 3.700, y + 5.400, 7.400, 8.800, '#fffaf0', 1, 'stroke="#b9763f" stroke-width=".4"') + D.frac(x, y + 9.600, a, b, 3.500, INK) : ''); };
      return {
        draw: function () {
          var s = crowd(X), done = X.won(), help = X.demo || X.help || done;   // the bread stays in the bags until the child has made up its mind
          r.c.forEach(function (q, i) {
            var y0 = py(i), v = d.s[i], w = done ? q.to : v === 9 ? 0 : v + (q.to - v) * open, tilt = w * dip, a = [50 - arm, y0 - tilt], b = [50 + arm, y0 + tilt], seen = done || open > 0, g = P.grad(['#ffe08a', '#d99a2e', '#a86f1c']), mis = open > 0.6 && !done && v !== q.to, wowed = mis && !fx.calm;
            s += g.def + D.rect(48.600, y0, 2.800, two ? 24 : 34, g.url, 1) + D.oval(50, y0 + (two ? 24 : 34), 9, 2, '#8f5a1c') + D.circ(50, y0 - 3, 2, '#ffe08a'); s += D.path('M' + a[0] + ' ' + a[1] + 'Q50 ' + (y0 - 3) + ' ' + b[0] + ' ' + b[1], 'none', 'stroke="#a86f1c" stroke-width="2.600"') + D.path('M' + a[0] + ' ' + (a[1] - 0.4) + 'Q50 ' + (y0 - 3.400) + ' ' + b[0] + ' ' + (b[1] - 0.4), 'none', 'stroke="#ffdf8a" stroke-width="1"');
            // the birds sit on the ends of the beam
            s += pigeon(a[0] - 1, a[1] - 0.6, two ? 0.4 : 0.52, { tint: 'bea', hat: 'bow', mood: done ? 'yay' : mis ? 'wow' : '', more: wowed ? 'class="k-shake"' : '' }) + pigeon(b[0] + 1, b[1] - 0.6, two ? 0.4 : 0.52, { tint: 'gus', hat: 'cap', flip: true, mood: done ? 'yay' : mis ? 'wow' : 'mad', more: wowed ? 'class="k-shake"' : '' });
            s += pan(a[0], a[1] + drop, q.a, q.b, 'bea', seen) + pan(b[0], b[1] + drop, q.c, q.d, 'gus', seen);
            if (v === 9) s += '<g class="k-glow">' + D.circ(50, y0 + 6, 4.600, '#fffaf0', 'stroke="#a86f1c" stroke-width=".7"') + K.txt(50, y0 + 8.300, '?', 6.500, INK) + '</g>'; else if (!v && !seen) s += P.plank(50, y0 + 8, 15, 5.600, 'level', 3.800); else if (done || open > 0.9) s += D.circ(50, y0 + 6, 5, '#fffaf0', 'stroke="#a86f1c" stroke-width=".8"') + K.txt(50, y0 + 8.800, q.to < 0 ? '>' : q.to > 0 ? '<' : '=', 8, INK);
          });
          if (!two) { var q = r.c[0], x0 = 17, W = 74, show = help || open > 0; s += D.rect(3, 80.500, 94, 32, '#7a4a3a', 2.500) + D.rect(4.500, 82, 91, 29, show ? '#f6e3c6' : '#a9705a', 1.800); if (show) { s += D.frac(10.500, 88.500, q.a, q.b, 4, INK) + D.frac(10.500, 102.500, q.c, q.d, 4, INK) + loaf(x0, 84.500, W, 9.500, q.a, q.b) + loaf(x0, 98.500, W, 9.500, q.c, q.d); [[q.a / q.b, 94.500], [q.c / q.d, 108.500]].forEach(function (e, k) { s += D.line(x0 + W * e[0], 83, x0 + W * e[0], 109.500, k ? '#3f7fd0' : '#e0567f', 0.7, 'stroke-dasharray="1.500 1.200"'); }); } else s += K.txt(50, 95, 'The bread is in the bags.', 4.400, '#ffe9cf') + K.txt(50, 102, 'Think first, judge!', 4.400, '#ffe9cf'); }
          V.set(s);
        },
        point: function () { if (!X.help) return null; for (var i = 0; i < r.c.length; i++) if (d.s[i] !== r.c[i].to) return [50 + r.c[i].to * arm + 2, r.c[i].to ? py(i) + drop + 2 : py(i) + 8]; return null; },
        miss: function () {
          var bad = r.c.filter(function (q, i) { return d.s[i] !== q.to; })[0]; run(X, 600, function (k) { open = k; }); X.sk.after(500, function () { if (!X.won()) { sound('toot'); fx.shake(st, 0.9); fx.boom(st, 'petal', 50, 48, { n: 18, colors: ['#8fa3c0', '#e9dfe6', '#ffffff'] }); } });
          X.say(bad.to === 0 ? 'Coo! It swings back. The bread is the same!' : 'Coo! The other pan drops. ' + frac(bad.to < 0 ? bad.a : bad.c, bad.to < 0 ? bad.b : bad.d) + ' is more bread!'); soon(X, 6200, function () { open = 0; });
        },
        win: function () { X.say(two ? 'Both cases closed! What a judge.' : r.c[0].to === 0 ? 'Level! Smaller pieces, same amount. Case closed!' : 'Case closed! Small pieces, and still more bread.'); bang(X); }
      };
    }
  };
  MODES.docket = MODES.rule;

  // -------------------------------------------------------------- lay small pieces until it is just as much
  MODES.match = {
    read: function (o, no) { var q = o.match, k = o.by; if (!isFrac(q) || !whole(k, 2, 5) || q[0] === q[1] || q[1] * k > 12) no('needs `match` [2, 3] and `by` (2 to 5), up to twelfths'); var ans = q[0] * k; if (o.trap !== ans + 1) no('needs `trap`: one piece too many, ' + (ans + 1)); return { kind: 'match', a: q[0], b: q[1], k: k, m: q[1] * k, ans: ans, t: o.trap }; },
    data: function () { return { n: 0 }; },
    say: function () { return 'Drag bread to Gus until he has just as much as Bea.'; },
    ask: function (r) { return 'Bea has ' + frac(r.a, r.b) + '. How many ' + frac(1, r.m) + ' pieces are just as much?'; }, action: function () { return 'Bang the gavel'; },
    win: function (r) { return frac(r.a, r.b) + ' = ' + frac(r.ans, r.m) + '. Each piece is smaller, but there are ' + r.k + ' times as many.'; },
    why: function (r) { return frac(r.t, r.m) + ' is more than ' + frac(r.a, r.b) + '. Smaller pieces do not need an extra one.'; },
    how: function (r) { return ['Drag the small pieces onto the tray of Gus.', 'Stop when his bread is as long as Bea\'s.']; },
    lesson: function (r) { return ['One ' + frac(1, r.b) + ' piece is as long as ' + r.k + ' small ones.', { at: r.k, say: 'Bea has ' + r.a + ' of the big ones.' }, { at: r.ans, say: 'So ' + r.a + ' times ' + r.k + ': ' + r.ans + ' small pieces. The same bread!' }]; },
    tell: function (r, d) { return d.n === r.t ? null : frac(d.n, r.m) + (d.n < r.ans ? ' is less than ' : ' is more than ') + frac(r.a, r.b) + '. Look where the bread ends.'; },
    steps: function (r, slip) { return [{ tap: 'bit', times: slip ? r.t : r.ans }]; },
    check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.t; }, ready: function (r, d) { return d.n > 0; },
    scene: function (X, V) {
      var r = X.r, d = X.d, st = X.stage, x0 = 16, W = 80, Y1 = 34, Y2 = 53, H = 11.500, shown = false, slid = false, dn = null, fresh = -1, w = W / r.m;
      var put = function (dv) { shown = false; if (d.n + dv < 0 || d.n + dv > r.m) { sound('no'); return; } d.n += dv; d.moved = d.n > 0; fresh = dv > 0 ? d.n - 1 : -1; sound(dv > 0 ? 'pop' : 'tick'); if (dv > 0) { fx.boom(st, 'dust', x0 + (d.n - 0.5) * w, Y2 + H, { n: 7, colors: ['#ffe9b8', '#eeb35c'] }); if (X.teach >= 1 || X.help) fx.note(st, x0 + (d.n - 0.5) * w, Y2 - 3, d.n, '#fff3cf'); } };
      st.zone({ id: 'tray', x: 4, y: 47, w: 94, h: 24, look: 'ghost', layout: 'free', label: 'The tray of Gus', showLabel: false, z: 6, onDrop: function (sp) { sp.home(); X.say(X.askFor()); put(1); X.draw(); st.changed(); } });
      var bw = Math.max(11, Math.min(20, w)), sp = X.g(st.sprite({ id: 'bit', html: '<svg viewBox="0 0 ' + bw + ' 11.500" style="width:100%;height:100%;overflow:visible">' + loaf((bw - w) / 2, 0, w, 11.500, 1, 1, { solo: true }) + '</svg>', w: bw, h: 11.500, x: 38, y: 107, z: 14, drag: true, kind: 'bit', label: 'A piece of bread', tap: function () { if (st.picked) st._pick(null); if (slid || X.won() || !X.started()) return; X.say(X.askFor()); put(1); X.draw(); st.changed(); } }));
      sp.el.addEventListener('pointerdown', function (e) { dn = [e.clientX, e.clientY]; slid = false; }); sp.el.addEventListener('pointermove', function (e) { if (dn && Math.abs(e.clientX - dn[0]) + Math.abs(e.clientY - dn[1]) > 7) slid = true; });
      X.key('back', '− piece', 76, 34, false, 'One piece goes back', function () { put(-1); }, 4.800, 108);
      return {
        draw: function () {
          var s = crowd(X), done = X.won(), help = X.teach >= 1 || X.help || shown || done, end = x0 + W * r.a / r.b, over = d.n > r.ans;
          s += D.rect(3, 31.500, 95, 16.500, '#fff6e6', 2.500, 'opacity=".95"') + D.rect(3, 50.500, 95, 16.500, '#fff6e6', 2.500, 'opacity=".95"') + D.frac(9.500, Y1 + 5.500, r.a, r.b, 4.600, INK) + D.frac(9.500, Y2 + 5.500, d.n || '?', r.m, 4.600, INK);
          s += loaf(x0, Y1, W, H, r.a, r.b, { bare: !help }) + loaf(x0, Y2, W, H, d.n, r.m, { fresh: fresh, over: shown ? r.ans : null }); if (!help) s += D.rect(x0 + 14, Y1 + 2.500, W - 28, 6.500, '#fffaf0', 2) + K.txt(x0 + W / 2, Y1 + 7.100, "Bea's bread is in the bag", 3.900, INK);
          if (help) s += D.line(end, Y1 + H, end, Y2 + H + 2.500, '#e0567f', 0.8, 'stroke-dasharray="1.500 1.200"'); if (shown && !over) s += D.rect(x0 + d.n * w, Y2, end - x0 - d.n * w, H, 'rgba(255,93,115,.25)', 1.500, 'stroke="#ff5d73" stroke-width=".6" stroke-dasharray="1.500 1.200"');
          s += D.rect(0, 95.500, 100, 2, '#7a4a3a') + pigeon(17, 95.500, 1.050, { tint: 'bea', hat: 'bow', mood: done ? 'yay' : shown && over ? 'mad' : '' }) + pigeon(84, 95.500, shown && over ? 1.250 : 1.050, { tint: 'gus', hat: 'cap', flip: true, mood: done ? 'yay' : shown ? (over ? 'yay' : 'mad') : 'mad', more: fx.calm ? '' : 'class="k-bob"' });
          s += done ? bubble(58, 72, 32, 'Oh. It IS the same!') : shown && over ? bubble(36, 72, 30, 'Hey! He got more!', true) : bubble(54, 72, 41, 'Mine are tiny! One extra!'); V.set(s);
        },
        point: function () { return X.teach >= 2 || (X.teach >= 1 && !d.moved) ? d.n < r.ans ? [40, 113] : d.n > r.ans ? [80, 114] : null : null; },
        miss: function () { shown = true; X.say(d.n > r.ans ? 'Now Gus has more than Bea. Look at the end!' : 'Gus still has less bread than Bea.'); if (d.n > r.ans) { sound('toot'); fx.shake(st, 0.6); } soon(X, 5600, function () { shown = false; }); },
        win: function () { X.say(r.ans + ' small ones, ' + r.a + (r.a === 1 ? ' big one' : ' big ones') + '. The same amount of bread!'); bang(X); }
      };
    }
  };


  // -------------------------------------------------------------- seeds: two jars, each a bit less than full
  var gcd = function (a, b) { return b ? gcd(b, a % b) : a; }, plus = function (q) { var n = q[0][0] * q[1][1] + q[1][0] * q[0][1], d = q[0][1] * q[1][1], g = gcd(n, d); return [n / g, d / g]; };
  var name2 = function (q) { var w = Math.floor(q[0] / q[1]), n = q[0] - w * q[1]; return !n ? String(w) : (w ? w + ' ' : '') + frac(n, q[1]); }, two = function (q) { return Array.isArray(q) && q.length === 2 && isFrac(q[0]) && isFrac(q[1]) && q[0][0] < q[0][1] && q[1][0] < q[1][1]; };
  var missing = function (q) { return frac(q[1] - q[0], q[1]); }, near = function (q) { return q[0] / q[1] > 0.6; };
  var ZONE = ['under {1/2}', 'between {1/2} and 1', 'between 1 and 1 {1/2}', 'between 1 {1/2} and 2', 'over 2'];
  var gone = function (x, y, a, b, word) { return D.rect(x - 4.500, y - 5.200, 9, 10.400, '#e0405e', 1.500, 'stroke="#fff" stroke-width=".5"') + D.frac(x, y - 0.3, a, b, 3.900, '#fff') + (word ? D.text(x, y + 9.600, 'missing', 3.300, '#fff', 'middle', '#a82a45') : ''); };
  // the perch: where will the seeds of both jars end?
  MODES.tube = {
    read: function (o, no) { var q = o.tube; if (!two(q)) no('needs `tube`: two fractions under 1'); var t = plus(q), v = t[0] / t[1]; if (v * 2 % 1 === 0) no('ends exactly on a mark'); var a = Math.floor(v * 2); if (a > 3) no('is over 2'); return { kind: 'tube', q: q, sum: t, v: v, ans: a, t: 4 }; },
    data: function () { return { z: -1 }; },
    say: function () { return 'Both jars go into the tall glass. Put the perch where the seeds will end.'; },
    ask: function (r) { return frac(r.q[0][0], r.q[0][1]) + ' jar and ' + frac(r.q[1][0], r.q[1][1]) + ' jar. Where will the seeds end?'; }, action: function () { return 'Pour!'; },
    win: function (r) { return frac(r.q[0][0], r.q[0][1]) + ' + ' + frac(r.q[1][0], r.q[1][1]) + ' ends ' + ZONE[r.ans] + '. Two jars, both under 1, stay under 2.'; },
    why: function (r) { return near(r.q[0]) && near(r.q[1]) ? 'Close to 1 is still under 1. Two jars like that stay under 2.' : 'Not every jar is almost full. One of these is much less than 1.'; },
    how: function (r) { return ['Every jar has a bit missing. Look at the red parts.', 'Slide the perch to where the seeds will end.']; },
    lesson: function (r) { var a = r.q[0], b = r.q[1]; return ['Two full jars would reach the 2.', frac(a[0], a[1]) + ' has ' + missing(a) + ' missing. ' + frac(b[0], b[1]) + ' has ' + missing(b) + ' missing.', 'So the seeds end ' + (r.ans > 2 ? 'a little under 2.' : r.ans > 1 ? 'well under 2.' : 'not even at 1.')]; },
    tell: function (r, d) { return d.z === r.t ? null : 'It ends ' + ZONE[r.ans] + '. ' + (d.z > r.ans ? 'Look at how much is missing in each jar.' : 'Both jars go in, not only one.'); },
    steps: function (r, slip) { return [{ tap: 'up', times: (slip ? r.t : r.ans) + 1 }]; },
    check: function (r, d) { return d.z === r.ans; }, trap: function (r, d) { return d.z === r.t; }, ready: function (r, d) { return d.z >= 0; },
    scene: function (X, V) {
      var r = X.r, d = X.d, st = X.stage, U = 25, TX = 68, TW = 17, base = 98, pour = 0, live = function () { return X.started() && !X.won(); }, zy = function (z) { return base - (z + 0.5) * U / 2; };
      var set = function (z) { if (z < 0 || z > 4) { sound('no'); return; } if (pour) X.wave += 1; pour = 0; d.z = z; d.moved = true; sound('pop'); };
      X.key('down', '▼', 27, 26, false, 'Move the perch down', function () { set(d.z - 1); }, 5, 111, 11); X.key('up', '▲', 62, 26, false, 'Move the perch up', function () { set(d.z + 1); }, 5, 111, 11);
      K.touch(st, { x: 54, y: 32, w: 45, h: 69, z: 12, dir: 'v', on: live, at: function () { return [95, d.z < 0 ? base - 3 : zy(d.z)]; }, value: function () { return d.z; }, want: function (x, y) { return Math.max(0, Math.min(4, Math.floor((base - y) / U * 2))); }, set: function (v) { set(v); X.say(X.askFor()); X.draw(); st.changed(); } });
      return {
        draw: function () {
          var s = crowd(X), done = X.won(), help = X.teach >= 1 || X.help || done, k = done ? 1 : pour, i, a = r.q[0], b = r.q[1], left = Math.max(0, 1 - k * 1.050);
          r.q.forEach(function (q, j) { var y = 61 + j * 37, x = 27, show = help || k > 0; s += show ? jar(x, y, 19, U, q[0] / q[1] * (k ? left : 1), { b: X.teach >= 2 ? q[1] : 0, miss: help && !k }) : jar(x, y, 19, U, 0, {}) + D.rect(x - 8.700, y - U + 1, 17.400, U - 2, '#d9a86c', 1) + K.txt(x, y - 10, 'seeds', 4, INK); s += card(9, y - 11, 0.95, q[0], q[1]); if (help && !k) s += gone(43, y - U + 5, q[1] - q[0], q[1], true); });
          // the tall glass: 2 jars and a bit
          s += D.rect(TX - TW / 2 - 2, base, TW + 4, 3, '#8f5a3c', 1) + D.rect(TX - TW / 2, base - 2.500 * U, TW, 2.500 * U, 'rgba(255,255,255,.36)', 1); var lv = r.v * U * k; if (lv > 0) { var g = P.grad(['#ffe08a', '#e8a93a', '#c9822a']); s += g.def + D.rect(TX - TW / 2 + 0.7, base - lv, TW - 1.400, lv, g.url, 0.6); for (i = 0; i < lv * 0.9; i++) s += D.oval(TX - TW / 2 + 2 + (i * 0.618) % 1 * (TW - 4), base - 1 - (i * 0.7548 + 0.2) % 1 * Math.max(0, lv - 2), 0.9, 0.55, i % 3 ? '#fff0b8' : '#9a5f1c'); if (!done && k < 1 || (done && fx.calm)) s += ''; }
          for (i = 0; i <= 4; i++) { var y = base - i * U / 2, full = i % 2 === 0; s += D.line(TX - TW / 2, y, TX - TW / 2 + (full ? TW : 6), y, full ? '#d9483b' : '#fff', full ? 0.9 : 0.6, full && i ? 'stroke-dasharray="2 1.200"' : ''); if (i) s += full ? D.text(TX - TW / 2 - 3.600, y + 2, String(i / 2), 6, '#d9483b', 'middle', '#fff8ea') : D.text(TX - TW / 2 - 4.200, y + 1.300, i === 1 ? '½' : '1½', 4.600, INK, 'middle', '#fff8ea'); }
          s += D.rect(TX - TW / 2, base - 2.500 * U, TW, 2.500 * U, 'none', 1, 'stroke="#fff" stroke-width="1"');
          // Gus on his perch. Too high: no lunch. Too low: up to his eyes in seeds
          var z = d.z, on = z >= 0, py = on ? zy(z) + 3.500 : base + 1.500, bury = k === 1 && on && z < r.ans, hungry = k === 1 && z > r.ans; if (on) s += D.rect(TX + TW / 2, zy(z) - U / 4 + 0.4, 13, U / 2 - 0.8, 'rgba(255,255,255,.3)', 1) + D.rect(TX + TW / 2 - 1, py, 15, 1.600, '#8a5a34', 0.7);
          s += pigeon(on ? TX + TW / 2 + 7 : 84, py, 0.62, { tint: 'gus', hat: 'cap', flip: true, mood: done ? 'yay' : bury || hungry ? 'wow' : '', more: (bury || hungry) && !fx.calm ? 'class="k-shake"' : '' });
          if (bury) for (i = 0; i < 26; i++) s += D.oval(TX + TW / 2 + 1 + (i * 0.618) % 1 * 13, py - (i * 0.7548) % 1 * 7, 1.100, 0.7, i % 3 ? '#ffe08a' : '#c9822a'); if (hungry) s += D.arrow(TX + TW / 2 + 3, py + 3.500, TX + TW / 2 + 3, base - r.v * U, '#fff', 0.8);
          V.set(s);
        },
        point: function () { return X.teach >= 2 || (X.teach >= 1 && !d.moved) ? d.z < r.ans ? [66, 118] : d.z > r.ans ? [31, 118] : null : null; },
        miss: function () { run(X, 1000, function (k) { pour = k; }); fx.weather && fx.boom(st, 'coin', TX, 40, { n: 12, size: 0.6 }); X.say(d.z > r.ans ? 'Glug, glug... Gus sits too high. No lunch!' : 'Glug, glug... Gus is up to his eyes in seeds!'); soon(X, 6500, function () { pour = 0; }); },
        win: function () { sound('ding'); fx.boom(st, 'coin', TX, base - r.v * U, { n: 16, size: 0.6 }); X.say('Lunch is served, right at the perch!'); bang(X); }
      };
    }
  };
  // fill both jars to what the paper says
  MODES.jars = {
    read: function (o, no) { var q = o.jars; if (!two(q)) no('needs `jars`: two fractions under 1'); return { kind: 'jars', q: q, sum: plus(q) }; },
    data: function () { return { a: 0, b: 0 }; },
    say: function () { return 'Pull the seeds up in both jars. Fill just what the paper says.'; },
    ask: function (r) { return 'Gus says: ' + frac(r.q[0][0], r.q[0][1]) + ' and ' + frac(r.q[1][0], r.q[1][1]) + ' make 2 full jars! Fill them.'; }, action: function () { return 'Show the court'; },
    win: function (r) { return 'Each jar has a bit missing: ' + missing(r.q[0]) + ' and ' + missing(r.q[1]) + '. That is less than 2 full jars.'; },
    why: function (r) { return 'Those jars are full to the brim. ' + frac(r.q[0][0], r.q[0][1]) + ' and ' + frac(r.q[1][0], r.q[1][1]) + ' are under 1.'; },
    tell: function (r, d) { var full = d.a === r.q[0][1] && d.b === r.q[1][1]; if (full) return null; var i = d.a !== r.q[0][0] ? 0 : 1, v = i ? d.b : d.a; return v === r.q[i][0] ? null : 'The paper says ' + frac(r.q[i][0], r.q[i][1]) + '. That jar holds ' + (v ? frac(v, r.q[i][1]) : 'no seeds') + '.'; },
    how: function () { return ['Pull the seeds up, one mark at a time.', 'Stop at the mark on the paper, not at the top.']; },
    lesson: function (r) { var a = r.q[0], b = r.q[1]; return ['A full jar here is ' + frac(a[1], a[1]) + '. The paper says ' + frac(a[0], a[1]) + '.', { at: a[0], say: missing(a) + ' stays empty. Now the other jar: ' + frac(b[0], b[1]) + '.' }, { at: a[0] + b[0], say: 'Two jars, both not full. So less than 2!' }]; },
    steps: function (r, slip) { return [{ tap: 'aUp', times: slip ? r.q[0][1] : r.q[0][0] }, { tap: 'bUp', times: slip ? r.q[1][1] : r.q[1][0] }]; },
    check: function (r, d) { return d.a === r.q[0][0] && d.b === r.q[1][0]; }, trap: function (r, d) { return d.a === r.q[0][1] && d.b === r.q[1][1]; }, ready: function (r, d) { return d.a > 0 && d.b > 0; },
    scene: function (X, V) {
      var r = X.r, d = X.d, st = X.stage, H = 46, base = 96, xs = [30, 72], W = 25, shown = false, ks = ['a', 'b'], set = function (i, v) { if (v < 0 || v > r.q[i][1]) { sound('no'); return; } shown = false; d[ks[i]] = v; d.moved = true; sound('tick'); if (v === r.q[i][1]) fx.boom(st, 'coin', xs[i], base - H, { n: 6, size: 0.5 }); };
      ks.forEach(function (k, i) { X.key(k + 'Dn', '▼', xs[i] - 9, 16, false, 'Less seeds in jar ' + (i + 1), function () { set(i, d[k] - 1); }, 4.600, 109, 11); X.key(k + 'Up', '▲', xs[i] + 9, 16, X.teach > 0, 'More seeds in jar ' + (i + 1), function () { set(i, d[k] + 1); }, 4.600, 109, 11);
        K.touch(st, { x: xs[i] - 19, y: base - H - 5, w: 38, h: H + 8, z: 12, dir: 'v', on: function () { return X.started() && !X.won(); }, at: function () { return [xs[i] + W / 2, base - H * d[k] / r.q[i][1]]; }, value: function () { return d[k]; }, want: function (x, y) { return Math.max(0, Math.min(r.q[i][1], Math.round((base - y) / H * r.q[i][1]))); }, set: function (v) { set(i, v); X.say(X.askFor()); X.draw(); st.changed(); } }); });
      return {
        draw: function () {
          var s = crowd(X), done = X.won(), go = done || shown;
          r.q.forEach(function (q, i) { var v = d[ks[i]]; s += jar(xs[i], base, W, H, v / q[1], { b: q[1], miss: go, open: !go }) + card(xs[i], 39.500, 0.95, q[0], q[1]); if (go && v < q[1]) { var mh = H * (1 - v / q[1]), my = base - H + mh / 2; s += gone(xs[i] + W / 2 + 6.500, Math.max(my, base - H + 5), q[1] - v, q[1], true); } else if (v && (X.teach >= 1 || X.help)) s += card(xs[i] - W / 2 - 4.500, base - 4 - (H - 6) * v / q[1], 0.62, v, q[1], '#ffe9b8'); if (go && v === q[1]) s += D.text(xs[i], base - H / 2, 'FULL', 7, '#d9483b', 'middle', '#fff8ea'); });
          s += pigeon(51, 97, 0.72, { tint: 'gus', hat: 'cap', mood: done ? 'wow' : shown ? 'yay' : 'mad' }); s += done ? P.at(51, 74, 1, bubble(0, 0, 16, 'Coo...')) : ''; V.set(s);
        },
        point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; for (var i = 0; i < 2; i++) { var v = d[ks[i]], w = r.q[i][0]; if (v !== w) return [xs[i] + (v < w ? 12 : -6), 115]; } return null; },
        miss: function () { shown = true; var full = d.a === r.q[0][1] && d.b === r.q[1][1]; X.say(full ? 'Gus is happy, but the paper says less than full!' : 'Look at the paper on each jar again.'); if (full) fx.boom(st, 'coin', 50, 50, { n: 16, size: 0.7 }); soon(X, 5600, function () { shown = false; }); },
        win: function () { X.say('Two jars, and both have a bit missing. Under 2!'); bang(X); }
      };
    }
  };
  // three witnesses on three trapdoors
  MODES.doors = {
    read: function (o, no) {
      var q = o.doors, c = o.claims; if (!two(q) || !Array.isArray(c) || c.length !== 3) no('needs `doors`: two fractions under 1, and three `claims`'); var s = plus(q), v = s[0] / s[1], big = Math.max(q[0][0] / q[0][1], q[1][0] / q[1][1]);
      var L = c.map(function (t) { var m = /^(?:(\d+) )?(\d+)\/(\d+)$/.exec(t), w = /^\d+$/.exec(t); if (!m && !w) no('has a claim that is not like "2 1/8"'); var W = m ? +(m[1] || 0) : +t, n = m ? +m[2] : 0, e = m ? +m[3] : 1, x = W + n / e, ok = Math.abs(x - v) < 1e-9; if (!ok && x > big - 1e-9 && x < 2) no('claim ' + t + ' could be true'); return { w: W, n: n, e: e, x: x, ok: ok, why: ok ? '' : x >= 2 ? 'over' : 'under' }; });
      if (!L.some(function (e) { return e.ok; }) || !L.some(function (e) { return e.why === 'over'; })) no('needs a true claim and one of 2 or more'); return { kind: 'doors', q: q, c: L, sum: s, v: v };
    },
    data: function () { return { o: [0, 0, 0] }; },
    say: function () { return 'Which birds cannot be right? Pull their trapdoor open.'; },
    ask: function (r) { return frac(r.q[0][0], r.q[0][1]) + ' + ' + frac(r.q[1][0], r.q[1][1]) + '. Drop every bird that cannot be right!'; }, action: function () { return 'Pull the lever'; },
    win: function (r) { return 'It is more than ' + (r.v > 1 ? '1' : 'the bigger jar') + ' and less than 2. It is ' + name2(r.sum) + '.'; },
    why: function () { return 'Each jar is under 1, so 2 or more cannot be.'; },
    tell: function (r, d) { var i, c; for (i = 0; i < 3; i++) { c = r.c[i]; if (!d.o[i] && c.why === 'under') return 'One bird says less than what one jar has alone. That cannot be.'; } for (i = 0; i < 3; i++) if (!d.o[i] && r.c[i].why === 'over') return 'Each jar is under 1. So 2 or more cannot be.'; for (i = 0; i < 3; i++) if (d.o[i] && r.c[i].ok) return 'One bird fell, but its number fits between one jar and two jars.'; return null; },
    how: function () { return ['Look at the jars. Each one is under 1.', 'Tap a bird to open its trapdoor. Then pull the lever.']; },
    lesson: function (r) { var a = r.q[0], b = r.q[1], hi = a[0] / a[1] >= b[0] / b[1] ? a : b; return ['Together it is more than ' + frac(hi[0], hi[1]) + ', because we add.', 'Each jar is under 1, so together it is under 2.', 'Birds outside of that must drop!']; },
    steps: function (r, slip) { return r.c.map(function (c, i) { return (slip ? c.ok || c.why === 'under' : !c.ok) ? { tap: 'b' + i } : null; }).filter(Boolean); },
    check: function (r, d) { return r.c.every(function (c, i) { return !!d.o[i] === !c.ok; }); }, trap: function (r, d) { return r.c.every(function (c, i) { return c.why === 'over' ? !d.o[i] : c.ok ? d.o[i] : true; }); }, ready: function (r, d) { return d.o[0] + d.o[1] + d.o[2] > 0; },
    scene: function (X, V) {
      var r = X.r, d = X.d, st = X.stage, xs = [18, 50, 82], fall = 0, FY = 92, live = function () { return X.started() && !X.won(); };
      xs.forEach(function (x, i) { K.hot(X, 'b' + i, x, 80, 28, 34, 'Bird ' + (i + 1) + ': open or close its trapdoor', function () { if (fall) { X.wave += 1; fall = 0; } d.o[i] = d.o[i] ? 0 : 1; d.moved = true; sound(d.o[i] ? 'chop' : 'tick'); fx.boom(st, 'dust', x, FY + 2, { n: 6 }); }); var id = 'b' + i; K.touch(st, { x: x - 14, y: 63, w: 28, h: 34, z: 11, on: function () { return X.started() && !X.won(); }, tap: id, up: id, down: id, left: id, right: id }); });   // a pull opens it too, not only a tap
      return {
        draw: function () {
          var s = crowd(X), done = X.won(), help = X.teach >= 1 || X.help || done, i, H = 22, go = done ? 1 : fall;
          r.q.forEach(function (q, k) { var x = 26 + k * 48; s += help || go ? jar(x, 57, 21, H, q[0] / q[1], { b: X.teach >= 2 ? q[1] : 0, miss: true }) : jar(x, 57, 21, H, 0, {}) + D.rect(x - 9.700, 57 - H + 1, 19.400, H - 2, '#d9a86c', 1) + K.txt(x, 48, 'seeds', 4, INK); s += card(x - 16.300, 46, 0.9, q[0], q[1]); if (help || go) s += gone(x + 15.500, 57 - H + 5, q[1] - q[0], q[1]); }); s += D.text(48, 53, '+', 8, '#fff', 'middle', '#8f5348');
          s += D.rect(0, FY, 100, 20, '#5a3440') + D.rect(0, FY, 100, 2.600, '#a8695a');
          xs.forEach(function (x, i) {
            var c = r.c[i], op = d.o[i], drop = go && op, y = drop ? FY + 18 : FY; s += D.rect(x - 11, FY + 2.600, 22, 17, '#3a2130', 1); if (op) s += D.poly([[x - 11, FY], [x - 9.400, FY], [x - 9.400, FY + 9], [x - 11, FY + 9]], '#ffc25c') + D.poly([[x + 11, FY], [x + 9.400, FY], [x + 9.400, FY + 9], [x + 11, FY + 9]], '#ffc25c'); else s += D.rect(x - 11, FY, 10.700, 2.600, '#ffc25c', 0.4) + D.rect(x + 0.3, FY, 10.700, 2.600, '#ffc25c', 0.4);
            s += D.oval(x, FY + 17.500, 9.500, 3, '#ff9fb8') + D.oval(x, FY + 16.300, 7, 2, '#ffc4d4');
            var bird = pigeon(x, y - (drop ? 1 : 0), 0.8, { tint: ['jo', 'gus', 'coo'][i], hat: ['bow', 'cap', ''][i], mood: go ? (op ? 'wow' : c.ok ? 'yay' : 'mad') : op ? 'wow' : '', flip: i === 2, more: op && !go && !fx.calm ? 'class="k-shake" style="animation-iteration-count:infinite"' : drop && !fx.calm ? 'class="k-fall"' : '' });
            var wide = c.w && c.n ? 17 : 13, sx = c.w && c.n ? 4 : 0; s += (drop ? '' : bird) + '<g' + (drop ? ' opacity=".9"' : '') + '>' + D.line(x, 75, x, 77.500, '#8a5a34', 1) + D.rect(x - wide / 2, 61, wide, 14.500, go && !op ? (c.ok ? '#d9f5d6' : '#ffd6d6') : '#fffaf0', 2, 'stroke="#b9763f" stroke-width=".6"') + (c.w ? K.txt(x - (c.n ? 4 : 0), 71, c.w, 7.500, INK) : '') + (c.n ? D.frac(x + (c.w ? 3.400 : 0), 68, c.n, c.e, 4.800, INK) : '') + '</g>' + (drop ? D.rect(0, 0, 0, 0, 'none') + pigeon(x, FY + 17, 0.62, { tint: ['jo', 'gus', 'coo'][i], hat: ['bow', 'cap', ''][i], mood: 'wow', flip: i === 2, more: fx.calm ? '' : 'class="k-fall"' }) : '');
          });
          V.set(s);
        },
        point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; for (var i = 0; i < 3; i++) if (!!d.o[i] !== !r.c[i].ok) return [xs[i] + 3, 86]; return null; },
        miss: function () { fall = 1; sound('toot'); fx.shake(st, 0.8); X.sk.after(260, function () { xs.forEach(function (x, i) { if (d.o[i]) fx.boom(st, 'petal', x, FY + 14, { n: 9, colors: ['#ffc4d4', '#ffffff'] }); }); }); var lost = r.c.some(function (c, i) { return c.ok && d.o[i]; }), stay = r.c.some(function (c, i) { return !c.ok && !d.o[i]; }); X.say(lost ? 'Plop! But that bird told the truth. Pull it back up!' : stay ? 'Plop! One bird is still up there with a number that cannot be.' : 'Plop!'); soon(X, 6200, function () { fall = 0; }); },
        win: function () { xs.forEach(function (x, i) { if (d.o[i]) fx.boom(st, 'petal', x, FY + 14, { n: 12, colors: ['#ffc4d4', '#ffffff'] }); }); X.say('Plop! Right onto the pillows. The truth stays up.'); bang(X); }
      };
    }
  };

  S.shell.add('pigeoncourt', function (spec) {
    sky = SKIES[spec.sky] ? spec.sky : 'gold'; var m = function (r) { return MODES[r.kind]; }, call = function (k) { return function (G, x) { return m(G.r)[k](G.r, x); }; };
    return K.build('pigeoncourt', spec, {
      picks: ['🎩', '👑', '🎀', '🧢', '🌻', '🍩'], pickKey: 'hats', pickLabel: 'The court bird wears this', lines: ['Pick a hat for the court bird!', 'Call the court! Tap the bird 3 times.'], intro: 'Pick a hat for the court bird. Then call the court!', host: '🕊️', hostLabel: 'Judge Coo', emoji: '🕊️', done: 'The court is closed. Crumbs for everyone!', last: 'Last case of the day. You are the judge!', askSize: 4.200, cheerAt: [50, 103],
      like: function (r) { return r.kind; },
      read: function (o, name) { var no = function (t) { fail('pigeoncourt', name + ' ' + t); }, k = o.scales ? 'rule' : o.match ? 'match' : o.tube ? 'tube' : o.jars ? 'jars' : o.doors ? 'doors' : ''; if (!k || !MODES[k]) no('needs `scales`, `match`, `tube`, `jars` or `doors`'); return MODES[k].read(o, no); },
      data: function (G) { return m(G.r).data(G.r); }, say: call('say'), ask: call('ask'), action: call('action'), win: call('win'), why: call('why'), how: call('how'), lesson: call('lesson'), steps: call('steps'),
      tell: function (G, d) { return m(G.r).tell ? m(G.r).tell(G.r, d) : null; }, check: function (r, d) { return MODES[r.kind].check(r, d); }, trap: function (r, d) { return MODES[r.kind].trap(r, d); }, ready: function (r, d) { return MODES[r.kind].ready(r, d); },
      scene: function (X) {
        var V = K.view(X, 0, 25, 100, 92), bird = function (n) { return '<svg viewBox="-14 -26 28 28" style="pointer-events:none;width:100%;height:100%;overflow:visible">' + pigeon(0, 0, 1.150, { tint: 'jo', mood: n % 2 ? 'wow' : '' }) + D.pic(X.pick(), 6, -21.500, 8) + '</svg>'; };
        X.play({ html: bird(0), w: 44, h: 44, x: 48, y: 64, label: 'The court bird', hand: [56, 80], onTap: function (n, sp) { sp.set({ html: bird(n), w: 44, h: 44 }); fx.note(X.stage, 68, 46 - n * 3, n === 3 ? 'COO!' : 'Coo!', '#ffffff'); fx.boom(X.stage, 'petal', 50, 56, { n: 10 + n * 6, colors: ['#b79f8c', '#ffffff', '#d9c9ba'] }); } });
        var hello = K.view(X, 0, 25, 100, 92, 3, true), sc = MODES[X.r.kind].scene(X, V), draw = sc.draw;   // while the child picks: the court bird wears the hat
        sc.draw = function () { hello.set(X.step() === 0 ? D.oval(50, 95, 17, 2, 'rgba(60,25,15,.3)') + P.at(50, 94, 1.700, pigeon(0, 0, 1.150, { tint: 'jo', mood: '' }) + D.pic(X.pick(), 6, -21.500, 8)) : ''); draw(); }; return sc;
      }
    });
  });
})();
