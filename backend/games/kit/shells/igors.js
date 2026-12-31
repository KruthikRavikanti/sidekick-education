/* Sidekick game shell: igors. Too Many Igors: a lab in an old castle where one lever copies the helper (grades 6 to 8). It sits on core.js, look.js, pieces.js.
     kind: 'pull', pow: [3, 4]          "How many Igors change a light bulb? 3 to the power of 4." The first 3 stand there. Every pull of the lever, down to a number and let go, copies the WHOLE crowd
                                        that many times. Then they climb on each other to the bulb. The slip makes itself: 4 more pulls, 3 × 3 × 3 × 3 × 3, and the tower goes through the roof.
     kind: 'write', pow: [5, 3]         the note says 5 × 5 × 5. Set the big and the small number of the machine, it pulls by itself. The slip makes itself: it counts the two × signs, 5 to the power of 2.
                                        pull: a base from 2 to 6 and an exponent from 2 to 6, and the crowd of the slip has at most 260 Igors (3^4, 2^6, 4^3, 5^2).
                                        write: a base from 2 to 10 and an exponent from 3 to 6, up to 10,000 Igors (5^4, 8^3, 10^4). The ones that do not fit wait outside.
     kind: 'ball', teams: [2, 3], says: 'whole'      the Square Dance, (2 + 3)²: push the teams together so they hold hands, then pull out rows until it is a square. 25.
                                        The slip makes itself: each team makes its own square, 2² + 3² = 13, and ghosts take the 12 empty places.
         says: 'each'                   2² + 3²: two squares, nobody holds hands. The slip: one big square.
         says: 'one'                    2 + 3²: only the second team makes a square. The slip: one big square.
                                        teams: two different numbers from 1 to 9, together at most 10.
   Round keys: kind, pow, teams, says; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), extras (six emoji Igor may hold), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, BOLT = '#ffd23f', SLIME = '#8fd16a', INK = '#1d2233', RED = '#e8484f', BLUE = '#3f86d9', serial = 0, CAP = 260;
  var f2 = function (v) { return Math.round(v * 100) / 100; }, int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, clip = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, ease = function (k) { k = clip(k, 0, 1); return k * k * (3 - 2 * k); };
  var many = function (a, n) { var l = [], i; for (i = 0; i < n; i++) l.push(a); return l; }, times = function (l) { return l.reduce(function (a, b) { return a * b; }, 1); }, com = function (n) { return String(n).replace(/\B(?=(\d{3})+$)/g, ','); }, UPS = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹'], up = function (a, n) { return a + '^' + n; }, upS = function (a, n) { return a + UPS[n]; };
  var tween = function (X, ms, fn, then) { var t0 = 0; if (fx.calm || !window.requestAnimationFrame) { fn(1); if (then) then(); return; } var go = function (t) { if (!X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(go); else if (then) then(); }; window.requestAnimationFrame(go); };

  K.look('igors', { sound: 'bell|-5', fx: 'zing', sleek: { bg: ['#2a3350', '#4a5677'], acc: BOLT, acc2: SLIME, pattern: 'none', crew: { style: 'curls', gear: 'visor', skin: '#c68a5e', hair: '#e9e4ea', top: '#ffffff' } }, art: function (p) {
    var t = p.top, H = p.T, i, j, s = '', w = P.grad(['#38446a', '#5b688d']), f = P.grad(['#7a6a5c', '#5a4c42']); s += w.def + f.def + D.rect(0, 0, 100, H, w.url);
    for (j = 0; j < 14; j++) for (i = 0; i < 8; i++) if ((i * 7 + j * 5) % 3) s += D.rect(i * 14 - (j % 2) * 7 + 0.5, j * 7 + 1, 13, 6, '#ffffff', 1, 'opacity="' + ((i * 3 + j) % 4 ? 0.050 : 0.100) + '"');
    s += D.rect(0, t + 70, 100, H, f.url) + D.rect(0, t + 69.500, 100, 1.200, '#2a3350', 0, 'opacity=".5"'); for (i = 0; i < 9; i++) s += D.line(50 + (i - 4) * 9, t + 70.500, 50 + (i - 4) * 19, H, '#3d322b', 0.500, 'opacity=".6"');
    return s + D.pic('🕸', 5, t - 21, 11, 'opacity=".5"') + D.pic('🕸', 95, t - 21, 11, 'opacity=".5"');
  } });

  /* ================================================================ Igor. He stands on 0, 0 and is about 10 wide and 11.5 tall. look: 0 to 3, or 'wow', 'yay'. coat: a color */
  var igor = function (look, coat, hold) {
    var c = coat || '#8c5a78', dk = P.dark(c, 0.28), wow = look === 'wow', yay = look === 'yay', e = wow || yay ? 0 : [-0.300, 0.300, 0, 0.350][look] || 0, s = '';
    s += D.path('M-4.600 0q-1.300 -8.600 2.200 -9.800q2.800 -.8 4.400 2l2.200 1.300q1 3.500 .3 6.500z', c, 'stroke="' + dk + '" stroke-width=".35"') + D.path('M-4.200 -4.500q-.6 -4.600 2 -5.100', 'none', 'stroke="#ffffff" stroke-width=".5" opacity=".35"');
    if (yay) s += D.path('M-4 -5.500q-2.200 -2.500 -1.300 -5.200M4 -4.800q2.400 -2.600 1.300 -5.800', 'none', 'stroke="' + dk + '" stroke-width="1.300"'); else s += D.path('M-3.300 -3.800q-1 1.800 .2 3.400M4 -3.600q.6 1.700 -.2 3', 'none', 'stroke="' + dk + '" stroke-width=".9"');
    s += D.path('M-2.300 -5q-.3 -4.300 3 -4.500t3.500 3.700q0 3.200 -3 3.300t-3.500 -2.500z', '#b7d59b', 'stroke="#7f9f66" stroke-width=".3"') + D.path('M-1.600 -8.300l-.4 -1.900 1.300 1 .4 -1.900 1.300 1.700 1.100 -1.500 .5 1.900 1.300 -.7 -.3 1.900q-2.600 -1.700 -5.200 -.5z', '#3a2b3a');
    s += D.circ(-0.300, -6.200, wow ? 1.450 : 1.150, '#ffffff') + D.circ(2.500, -6.200, wow ? 1.250 : 0.850, '#ffffff') + D.circ(-0.300 + e, -6.100, 0.500, INK) + D.circ(2.500 + e, -6.100, 0.400, INK);
    s += wow ? D.oval(1.100, -3.700, 0.700, 0.800, '#5c2338') : D.path(yay ? 'M-.6 -4.400q1.800 .5 3.500 -.2 -.4 1.900 -1.900 1.900t-1.600 -1.700z' : 'M-.3 -4q1.600 .8 3 -.4', yay ? '#5c2338' : 'none', 'stroke="#5c2338" stroke-width=".4"') + D.rect(0.500, -4.100, 0.600, 0.700, '#ffffff'); if (hold) s += D.pic(hold, 4.900, -3, 4);
    return s;
  };
  // many Igors in one picture: every kind is drawn once and then used again
  var herd = function (list, kinds) { serial += 1; var id = 'ig' + serial + 'x'; return '<defs>' + kinds.map(function (k, i) { return '<g id="' + id + i + '">' + igor(k[0], k[1], k[2]) + '</g>'; }).join('') + '</defs>' + list.map(function (q) { return '<use href="#' + id + q[3] + '" transform="translate(' + f2(q[0]) + ' ' + f2(q[1]) + ') scale(' + f2(q[2] / 10) + ')"' + (q[4] || '') + '/>'; }).join(''); };
  // where everybody stands after these pulls: a row, then rows, then layers on their heads, then whole blocks. Fitted into the box x, y, w, h. Returns [[x, y, size, fresh], ...] from back to front
  var crowd = function (p, x, y, w, h, most) {
    var l = [[0, 0, 0, 0, 0, 0]], b = [-0.5, -1.150, 0.5, 0], k = 0;   // x, y, block, depth, layer, copy
    p.forEach(function (n, i) { var out = [], W = b[2] - b[0], H = b[3] - b[1], st = i === 0 ? [1, 0] : i === 1 ? [-0.340, 0.460] : i === 2 ? [0, -0.900] : W < H * 1.350 ? [W + 0.450, 0] : [0, H + 0.350], c; for (c = 0; c < n; c++) l.forEach(function (q) { out.push([q[0] + st[0] * c, q[1] + st[1] * c, i > 2 ? q[2] + c * l.length : q[2], i === 1 ? c : q[3], i === 2 ? c : q[4], c]); }); l = out; b = [1e9, 1e9, -1e9, -1e9]; l.forEach(function (q) { b = [Math.min(b[0], q[0] - 0.5), Math.min(b[1], q[1] - 1.150), Math.max(b[2], q[0] + 0.5), Math.max(b[3], q[1])]; }); });
    k = Math.min(most || 15, w / (b[2] - b[0]), h / (b[3] - b[1])); var ox = x + w / 2 - (b[0] + b[2]) / 2 * k, oy = y + h - b[3] * k - Math.max(0, (h - (b[3] - b[1]) * k) * 0.150); l.sort(function (a, c) { return a[2] - c[2] || a[3] - c[3] || a[4] - c[4] || a[0] - c[0]; });
    return l.map(function (q) { return [ox + q[0] * k, oy + q[1] * k, k, q[5]]; });
  };
  var plate = function (x, y, w, h, c) { return D.rect(x + 0.5, y + 0.8, w, h, 'rgba(10,14,30,.35)', 2) + D.rect(x, y, w, h, c || '#f4efe2', 2, 'stroke="' + INK + '" stroke-width=".6"'); };
  // one more lamp burns after every round
  var lamps = function (X, y) { var i, s = D.path('M0 ' + y + 'q25 5 50 2t50 -2', 'none', 'stroke="' + INK + '" stroke-width=".5"'); for (i = 0; i < 5; i++) { var x = 10 + i * 20, yy = y + 4.600 - Math.abs(i - 1.600) * 0.900, on = i < (X.memo.lamps || 0); s += (on ? D.circ(x, yy + 1.500, 5, BOLT, 'opacity=".25"') : '') + D.circ(x, yy + 1.500, 1.700, on ? '#fff3b0' : '#6d789a', 'stroke="' + INK + '" stroke-width=".3"') + D.rect(x - 0.7, yy - 0.900, 1.400, 1.200, INK, 0.3); } return s; };

  /* ================================================================ up to the bulb. The room, the tower and, if there are too many, the moon */
  var JOBS = [['change a light bulb', '💡'], ['catch one balloon', '🎈'], ['get a sock off the lamp', '🧦'], ['say hello to a bat', '🦇'], ['get the cat down', '🐈']];
  var job = function (G) { return JOBS[G.solo ? 4 : G.index % 4]; };
  function tower(X, N, goal, k, thing) {
    var FL = 95, TOP = 48, H = FL - TOP, c = 1, best = 9, i, s = '', d; for (i = 1; i <= goal; i++) if (goal % i === 0) { d = Math.abs(i / (goal / i) - 0.600); if (d < best) { best = d; c = i; } }
    var z = H / (goal / c), now = Math.round(N * ease(k / 0.800)), rows = Math.ceil(now / c), over = N > goal, ok = N === goal, list = [], end = k >= 1, topY = FL - Math.ceil(N / c) * z;
    s += D.rect(0, 24, 100, 13, '#10142a') + D.circ(15, 30.500, 5.400, '#fff1c1') + D.circ(13.500, 29.500, 1, '#e9d49a') + D.circ(17, 32.300, 0.700, '#e9d49a'); for (i = 0; i < 16; i++) s += D.circ((i * 37 + 9) % 100, 25 + (i * 5) % 10, 0.300, '#ffffff');
    s += D.rect(0, 36.500, 100, 3, '#4a3a44') + D.rect(0, 36.500, 100, 0.700, '#7d6673'); for (i = 0; i < 12; i++) s += D.path('M' + (i * 9 - 4) + ' 36.500q4.500 -3.400 9 0z', '#8d4650');
    if (over && rows * z > FL - 40) s += D.path('M' + (50 - c * z / 2 - 3) + ' 40l1 -5 -2 -2 4 -1 1 -3 4 2 4 -3 4 3 5 -1 -1 4 3 2 -2 3z', '#10142a') + [[-14, 30, 20], [16, 29, -30], [-19, 35, -50], [22, 34, 40]].map(function (q) { return D.rect(-1.800, -0.900, 3.600, 1.800, '#8d4650', 0.4, 'transform="translate(' + (50 + q[0]) + ' ' + q[1] + ') rotate(' + q[2] + ')"'); }).join('');
    if (!over) s += D.line(50, 39.500, 50, 42, INK, 0.5) + (ok && end ? D.circ(50, 44, 13, BOLT, 'opacity=".28"') + D.circ(50, 44, 8, BOLT, 'opacity=".3"') : '') + D.pic(thing, 50, 44, 8, ok && end ? 'class="k-bob"' : '');
    for (i = 0; i < now; i++) { var r = Math.floor(i / c), full = Math.min(c, now - r * c), y = FL - r * z; if (y < 22) break; list.push([50 + (i % c - (full - 1) / 2) * z + Math.sin(r * 1.300) * z * 0.120, y, z * 0.960, end ? (ok ? 1 : 2) : i % 2 ? 3 : 0]); }
    s += D.oval(50, FL + 0.5, c * z / 2 + 5, 1.600, 'rgba(10,14,30,.35)') + '<clipPath id="ig' + (serial += 1) + 'c"><rect x="0" y="24" width="100" height="80"/></clipPath><g clip-path="url(#ig' + serial + 'c)">' + herd(list, [[0], ['yay'], ['wow'], [1]]) + '</g>';
    if (end && over) s += P.at(15, 34.800, 0.72, '<g class="k-bob">' + igor('yay', '', thing) + '</g>');
    if (end && N < goal) { var x = 50 + c * z / 2 + 5; s += D.arrow(x, topY, x, TOP + 0.500, BOLT, 0.9) + D.rect(x + 1.500, (topY + TOP) / 2 - 4, 26, 8, '#fff8e1', 2) + K.txt(x + 14.500, (topY + TOP) / 2 + 1.700, com(goal - N) + ' short', 4.600, INK); }
    s += plate(3, 85, 25, 10) + K.txt(15.500, 92, com(now), 6.500, INK); return s;
  }
  var climb = function (X, st, me, put, N, goal, then) { sound('toot'); put({ k: 0 }); tween(X, 2100, function (k) { put({ k: k }); }, function () { put({ k: 1 }); if (N > goal) { sound('chop'); fx.shake(st, 1.400); fx.boom(st, 'smoke', 50, 38, { n: 18 }); } then(); }); };
  var tooMany = function (N, goal) { return N > goal ? com(N - goal) + ' too many. One of them now lives on the moon.' : 'Nobody can reach it. The top one waves.'; };
  function cheerUp(X, lines, at) { var st = X.stage; if (!X.demo) X.memo.lamps = (X.memo.lamps || 0) + 1; X.draw(); sound('ding'); fx.boom(st, 'star', at[0], at[1], { n: 22, size: 1.100 }); fx.boom(st, 'spark', at[0], at[1], { n: 30, colors: [BOLT, '#ffffff', SLIME] }); X.say(lines[X.solo ? 4 : Math.min(3, X.index)]); if (X.solo) fx.finale(X, [BOLT, SLIME, '#ffffff', RED]); }
  var YAY = ['“Light! Oh. There really are a lot of you.”', '“Well done, Igor. And Igor. And Igor.”', '“Who is going to feed them all?”', '“Good. Now all of you, back into one.”', 'They all want to be the one who gets the thank-you card.'];

  var PULL = {
    height: 113, action: 'Climb!',
    read: function (o, no) { var q = o.pow || []; if (!int(q[0], 2, 6) || !int(q[1], 2, 6)) no('needs `pow`, a base and an exponent from 2 to 6'); var r = { kind: 'pull', a: q[0], n: q[1], ans: Math.pow(q[0], q[1]) }; r.trap = r.ans * r.a; if ((o.short ? r.ans : r.trap) > CAP) no('makes more than ' + CAP + ' Igors'); return r; },
    data: function (r) { return { p: [r.a], v: 0 }; },
    say: function (r) { return 'Pull the lever down to a number and let go. It copies the whole crowd.'; },
    ask: function (r, G) { return 'How many Igors ' + job(G)[0] + '? The Doctor says ' + up(r.a, r.n) + '.'; },
    win: function (r) { return up(r.a, r.n) + ' = ' + many(r.a, r.n).join(' × ') + ' = ' + com(r.ans) + '. The small number counts the ' + r.a + 's.'; },
    why: function (r) { return 'You have the ' + r.a + ' in there ' + (r.n + 1) + ' times. ' + up(r.a, r.n) + ' has it ' + r.n + ' times, and the first ' + r.a + ' counts too.'; },
    tell: function (r, d) { var N = times(d.p); if (N === r.trap) return null; if (d.p.some(function (v) { return v !== r.a; })) return 'The big number is ' + r.a + '. So pull the lever to ' + r.a + ' every time.'; return N < r.ans ? 'So far it is ' + d.p.join(' × ') + '. ' + up(r.a, r.n) + ' needs ' + r.n + ' of them.' : 'You have the ' + r.a + ' in there ' + d.p.length + ' times. The small number is ' + r.n + '.'; },
    how: function (r) { return ['The first ' + r.a + ' are here. That is one ' + r.a + '.', { at: 0, say: 'Pull to ' + r.a + ' and let go. The whole crowd is copied.' }]; },
    lesson: function (r) { return [up(r.a, r.n) + ' means ' + r.n + ' times the number ' + r.a + ': ' + many(r.a, r.n).join(' × ') + '.', { at: 0, say: 'The first ' + r.a + ' stands here already. So ' + (r.n - 1) + ' more pull' + (r.n > 2 ? 's.' : '.') }, { at: r.n - 1, say: 'Count the ' + r.a + 's: ' + r.n + '. That makes ' + com(r.ans) + ' Igors.' }]; },
    steps: function (r, slip) { return [{ tap: 'n' + r.a, times: slip ? r.n : r.n - 1 }]; },
    check: function (r, d) { return times(d.p) === r.ans; }, trap: function (r, d) { return times(d.p) === r.trap; }, ready: function (r, d) { return d.p.length > 1; },
    scene: function (X) {
      var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 89, 3), show = null, run = 0, thing = job(X.G), LX = 90.500, RY = 34, NY = function (n) { return 43.500 + (n - 2) * 11.200; }, hold = 0, peek = 0, ly = RY, spring = 0, zap = 0;
      var home = function () { if (show) { run += 1; show = null; } }, pull = function (n) { home(); if (times(d.p) * n > CAP) { sound('no'); fx.shake(st, 0.5); X.say('No room! The castle is full of Igors.'); return; } d.p = d.p.concat([n]); d.moved = true; sound('ding'); zap = 1; fx.flash(st, '#fff7c9'); fx.boom(st, 'spark', 40, 62, { n: 34, colors: [BOLT, '#ffffff', SLIME] }); fx.note(st, 40, 44, '× ' + n, BOLT); var me = spring += 1; tween(X, 260, function (k) { if (me === spring && !hold) { ly = NY(n) + (RY - NY(n)) * ease(k); zap = 1 - k; paint(); } }); };
      [2, 3, 4, 5, 6].forEach(function (n) { K.hot(X, 'n' + n, LX, NY(n), 17, 10.800, 'Pull the lever to ' + n, function () { pull(n); }); });
      X.key('undo', '↩', 90.500, 16, false, 'Take the last pull back', function () { home(); if (d.p.length < 2) { sound('no'); return; } d.p = d.p.slice(0, -1); d.moved = d.p.length > 1; sound('tick'); }, 6, 106, 11);
      // a hand on the lever: down to a number, let go, and it jumps back up
      var near = function (y) { var n = Math.round((y - 43.500) / 11.200) + 2; return y < 38.500 ? 0 : clip(n, 2, 6); };
      var el = K.touch(st, { x: 81.500, y: 27.500, w: 18, h: 67, z: 12, on: function () { return X.started() && !X.won() && !show; }, start: function () { hold = 1; peek = 0; spring += 1; }, value: function () { return -1; }, want: function (x, y) { ly = clip(y, RY, NY(6)); return near(y) + ly / 1000; }, set: function () { var n = near(ly); if (n !== peek) { peek = n; sound('tick'); } paint(); } });
      if (el) { el.addEventListener('pointerup', function () { if (!hold) return; hold = 0; var n = peek; peek = 0; if (n) { X.wave += 1; X.say(X.askFor()); pull(n); X.draw(); st.changed(); } else { ly = RY; paint(); } }); el.addEventListener('pointercancel', function () { hold = 0; peek = 0; ly = RY; paint(); }); }
      function paint() {
        if (show) { V.set(tower(X, times(d.p), r.ans, show.k, thing[1])); keys(false); return; }
        var s = lamps(X, 24.500), i, p = peek ? d.p.concat([peek]) : d.p, big = times(p) > CAP, l = crowd(big ? d.p : p, 3, 45, 76, 49), w = d.p.length;
        s += '<g transform="rotate(-2 13 37)">' + D.rect(3, 31.500, 21, 12.500, '#fff6cf', 0.8, 'stroke="#d9c98a" stroke-width=".4"') + K.txt(12, 41.500, r.a, 10, INK) + K.txt(18.500, 37.200, r.n, 6.200, RED) + '</g>'; var fy = Math.max.apply(null, l.map(function (q) { return q[1]; })), fl = Math.min.apply(null, l.map(function (q) { return q[0]; })), fr = Math.max.apply(null, l.map(function (q) { return q[0]; })); s += D.oval((fl + fr) / 2, fy + 0.4, (fr - fl) / 2 + l[0][2] * 0.800, 1.800, 'rgba(10,14,30,.3)') + herd(l.map(function (q, i) { return [q[0], q[1], q[2], peek && !big && q[3] ? 2 : i % 3 === 1 ? 1 : 0, peek && !big && q[3] ? ' opacity=".45"' : '']; }), [[0], [1], [2, '#8fd16a']]);
        // the lever
        s += plate(82, 27, 17, 68, '#9aa6c4') + D.rect(85.300, 32, 3, 59.500, INK, 1.500); for (i = 2; i <= 6; i++) s += D.line(85.300, NY(i), 88.300, NY(i), '#d8deee', 0.600) + K.txt(94, NY(i) + 2.200, i, 6.400, peek === i ? '#ffffff' : INK) + (peek === i ? D.circ(94, NY(i), 4, 'none', 'stroke="' + RED + '" stroke-width="1"') : '');
        s += D.rect(84.300, ly - 1.500, 5, 3, '#5d6884', 1) + D.line(86.800, ly, 80.500, ly + 1, '#5d6884', 2.200) + D.circ(79.800, ly + 1, 3.700, RED, 'stroke="#8f1f2b" stroke-width=".6"') + D.circ(78.700, ly - 0.300, 1, '#ffffff', 'opacity=".7"');
        if (zap > 0.300) s += D.path('M80 36l-9 7 4 1 -10 9 6 1 -11 10', 'none', 'stroke="#ffffff" stroke-width="2"') + D.path('M80 36l-9 7 4 1 -10 9 6 1 -11 10', 'none', 'stroke="' + BOLT + '" stroke-width="1"');
        // what has been pulled so far
        s += plate(2, 99.500, 79, 12.500); var z = w > 6 ? 4.600 : 5.600, step = Math.min(10.500, 56 / Math.max(w, 1)), x0 = 7; for (i = 0; i < w; i++) { s += K.txt(x0 + i * step, 107.500, d.p[i], z, INK) + (i ? K.txt(x0 + (i - 0.500) * step, 107.500, '×', z * 0.800, '#8a7f6c') : ''); if (X.help) s += D.circ(x0 + i * step, 110.300, 1.500, i < r.n ? SLIME : RED) + K.txt(x0 + i * step, 111.200, i + 1, 2.500, i < r.n ? INK : '#ffffff'); }
        s += K.txt(79, 107.700, '= ' + com(times(d.p)), 6, INK, 'end'); V.set(s); keys(true);
      }
      var keys = function (on) { var sp = st.sprites.undo; if (sp && X.started()) { if (on && !X.won()) sp.show(); else sp.hide(); } };
      warmup(X);
      return {
        draw: function () { if (X.hall) X.hall(); paint(); }, picked: function () { if (X.hall) X.hall(); },
        point: function () { if (show || hold) return null; var N = times(d.p), bad = d.p.some(function (v) { return v !== r.a; }) || d.p.length > r.n; if (X.help) return N === r.ans ? null : bad ? [93, 110] : [82, 42]; return X.teach >= 2 && !d.moved ? [82, 42] : null; },
        miss: function () { var me = run += 1, N = times(d.p); climb(X, st, me, function (q) { if (me === run) { show = q; paint(); } }, N, r.ans, function () { if (me !== run) return; sound('no'); X.say(tooMany(N, r.ans)); X.later(6500, function () { home(); X.say(X.askFor()); }); }); },
        win: function () { var me = run += 1; X.say('Up, Igors!'); climb(X, st, me, function (q) { show = q; paint(); }, r.ans, r.ans, function () { cheerUp(X, YAY, [50, 44]); }); }
      };
    }
  };

  /* ================================================================ write it short: the machine pulls by itself */
  var WRITE = {
    height: 113, action: 'Start the machine!',
    read: function (o, no) { var q = o.pow || [], r = { kind: 'write', a: q[0], n: q[1], ans: Math.pow(q[0], q[1]), trap: q[1] - 1 }; if (!int(r.a, 2, 10) || !int(r.n, 3, 6) || r.ans > 10000) no('needs `pow`, a base from 2 to 10 and an exponent from 3 to 6, up to 10,000'); return r; },
    data: function () { return { b: 1, s: 1 }; },
    say: function () { return 'Set the big and the small number. The machine starts with one Igor and pulls by itself.'; },
    ask: function (r, G) { return 'Too long! Write it with one big and one small number.'; },
    win: function (r) { return many(r.a, r.n).join(' × ') + ' = ' + up(r.a, r.n) + ' = ' + com(r.ans) + '. The small number counts the ' + r.a + 's.'; },
    why: function (r) { return 'That is how many × signs there are. Count the ' + r.a + 's on the note instead.'; },
    tell: function (r, d) { if (WRITE.trap(r, d)) return null; if (d.b === r.n && d.s === r.a) return 'The big number is the one that is multiplied. The small one counts how often it stands there.'; return d.b !== r.a ? 'Which number is multiplied again and again? That is the big one.' : 'The big number is right. How many ' + r.a + 's are on the note?'; },
    how: function (r) { return ['The big number is the one on the note.', { at: r.a - 1, say: 'The small number counts how often it stands there.' }]; },
    lesson: function (r) { return ['The note says ' + many(r.a, r.n).join(' × ') + '. Always a ' + r.a + '. So the big number is ' + r.a + '.', { at: r.a - 1, say: 'How many ' + r.a + 's? Count the numbers, not the × signs: ' + r.n + '.' }, { at: r.a + r.n - 2, say: 'So it is ' + up(r.a, r.n) + ', and that is ' + com(r.ans) + '.' }]; },
    steps: function (r, slip) { return [{ tap: 'bu', times: r.a - 1 }, { tap: 'su', times: (slip ? r.trap : r.n) - 1 }]; },
    check: function (r, d) { return Math.pow(d.b, d.s) === r.ans && d.b > 1 && (d.s > 1); }, trap: function (r, d) { return d.b === r.a && d.s === r.trap; }, ready: function (r, d) { return d.b > 1; },
    scene: function (X) {
      var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 89, 3), show = null, run = 0, thing = job(X.G), home = function () { if (show) { run += 1; show = null; } };
      var set = function (k, v) { home(); v = clip(v, 1, k === 'b' ? Math.max(6, r.a + 1) : 6); if (v === d[k]) { sound('no'); return; } sound(v > d[k] ? 'pop' : 'tick'); d[k] = v; d.moved = d.b > 1; };
      [['bd', '▼', 'b', -1, 25, 'Big number down'], ['bu', '▲', 'b', 1, 43, 'Big number up'], ['sd', '▼', 's', -1, 66, 'Small number down'], ['su', '▲', 's', 1, 84, 'Small number up']].forEach(function (b) { X.key(b[0], b[1], b[4], 16, b[3] > 0, b[5], function () { set(b[2], d[b[2]] + b[3]); }, 5.500, 106, 11); });
      var wheel = function (k, x, y, w, h, per) { var v0 = 0, y0 = 0; K.touch(st, { x: x, y: y, w: w, h: h, z: 11, relative: true, on: function () { return X.started() && !X.won() && !show; }, start: function (p) { v0 = d[k]; y0 = p[1]; }, value: function () { return d[k]; }, want: function (px, py) { return clip(v0 + Math.round((y0 - py) / per), 1, k === 'b' ? Math.max(6, r.a + 1) : 6); }, set: function (v) { X.wave += 1; set(k, v); X.say(X.askFor()); X.draw(); st.changed(); } }); };
      wheel('b', 20, 50, 30, 42, 8); wheel('s', 55, 44, 26, 30, 7);
      function paint() {
        if (show && show.tower) { V.set(tower(X, show.N, r.ans, show.k, thing[1])); keys(false); return; }
        var s = lamps(X, 24.500), i;
        if (show) { var l = crowd(show.p, 10, 36, 80, 57, 15); s += D.oval(50, 94, 40, 2.200, 'rgba(10,14,30,.25)') + herd(l.map(function (q, i) { return [q[0], q[1], q[2], i % 3 === 1 ? 1 : 0]; }), [[0], [1]]) + plate(18, 99.500, 64, 11) + K.txt(50, 107, (show.p.length ? (show.full || show.p).join(' × ') : 'one Igor') + (show.p.length ? ' = ' + com(times(show.full || show.p)) : ''), (show.full || show.p).length > 4 ? 4.600 : 5.600, INK) + (show.full ? '<g class="k-pop">' + plate(24, 26, 52, 8, '#fff6cf') + K.txt(50, 31.800, 'The rest wait outside.', 4.200, INK) + '</g>' : ''); V.set(s); keys(false); return; }
        // the note on the wall: every number stands there, and after a miss they are counted
        s += '<g transform="rotate(-1.500 50 37)">' + D.rect(50 - r.n * 6 - 1, 32.500, r.n * 12 + 2, X.help ? 13 : 10, '#fff6cf', 0.8, 'stroke="#d9c98a" stroke-width=".4"'); for (i = 0; i < r.n; i++) s += K.txt(50 + (i - (r.n - 1) / 2) * 12, 39.800, r.a, 6.400, INK) + (i ? K.txt(50 + (i - r.n / 2) * 12, 39.500, '×', 5, '#8a7f6c') : '') + (X.help ? D.circ(50 + (i - (r.n - 1) / 2) * 12, 43, 1.700, SLIME) + K.txt(50 + (i - (r.n - 1) / 2) * 12, 44, i + 1, 2.900, INK) : ''); s += '</g>';
        // the machine with its two windows, and the one Igor it starts with
        s += plate(17, 47.500, 67, 47.500, '#9aa6c4') + D.rect(20, 52, 30, 39, '#1a2236', 2) + D.rect(55, 50.500, 26, 23, '#1a2236', 2) + D.rect(21.500, 53.500, 27, 36, '#fffdf4', 1.500) + D.rect(56.500, 52, 23, 20, '#fffdf4', 1.500) + K.txt(35, d.b > 9 ? 78.500 : 82, d.b, d.b > 9 ? 20 : 30, INK) + K.txt(68, 67.500, d.s, 16, INK);
        [[21.500, 27, 53.500, 36], [56.500, 23, 52, 20]].forEach(function (q) { s += D.rect(q[0], q[2], q[1], q[3] * 0.180, '#8894b5', 1, 'opacity=".28"') + D.rect(q[0], q[2] + q[3] * 0.820, q[1], q[3] * 0.180, '#8894b5', 1, 'opacity=".28"'); }); for (i = 0; i < 3; i++) s += D.circ(59 + i * 9, 84, 2.600, [RED, BOLT, SLIME][i], 'stroke="' + INK + '" stroke-width=".5"') + D.circ(58.200 + i * 9, 83.200, 0.800, '#ffffff', 'opacity=".7"');
        s += D.oval(8.500, 95, 5.500, 1.100, 'rgba(10,14,30,.35)') + P.at(8.500, 95, 1.250, igor(1, '', X.pick())); V.set(s); keys(true);
      }
      var keys = function (on) { ['bd', 'bu', 'sd', 'su'].forEach(function (id) { var sp = st.sprites[id]; if (sp && X.started()) { if (on && !X.won()) sp.show(); else sp.hide(); } }); };
      // the lever goes down s times, b each time, and then they climb
      var go = function (then) {
        var me = run += 1, p = [], N = Math.pow(d.b, d.s); show = { p: [] }; paint();
        var step = function () { if (me !== run) return; if (p.length >= d.s) { X.sk.after(500, function () { if (me !== run) return; climb(X, st, me, function (q) { if (me === run) { show = { tower: 1, N: N, k: q.k }; paint(); } }, N, r.ans, function () { if (me === run) then(N); }); }); return; }
          if (times(p) * d.b > CAP) { sound('chop'); fx.shake(st, 1.600); fx.boom(st, 'smoke', 50, 60, { n: 40, size: 1.500 }); show = { p: p, full: many(d.b, d.s) }; paint(); X.sk.after(300, function () { if (me === run) then(N, true); }); return; } p = p.concat([d.b]); show = { p: p }; sound('ding'); fx.boom(st, 'spark', 50, 62, { n: 26, colors: [BOLT, '#ffffff', SLIME] }); fx.note(st, 50, 40, '× ' + d.b, BOLT); paint(); X.sk.after(fx.calm ? 60 : 520, step); };
        X.sk.after(fx.calm ? 40 : 450, step);
      };
      warmup(X);
      return {
        draw: function () { if (X.hall) X.hall(); paint(); }, picked: function () { if (X.hall) X.hall(); },
        point: function () { if (show) return null; if (X.help) return d.b !== r.a ? [d.b < r.a ? 46 : 28, 110] : d.s !== r.n ? [d.s < r.n ? 87 : 69, 110] : null; return X.teach >= 1 && !d.moved ? [46, 110] : null; },
        miss: function () { X.say('The machine pulls by itself: ' + d.s + (d.s === 1 ? ' time.' : ' times.')); go(function (N, burst) { sound('no'); X.say(burst ? com(N) + ' Igors do not fit in a castle. The door flew off.' : tooMany(N, r.ans)); X.later(6500, function () { home(); X.say(X.askFor()); }); }); },
        win: function () { X.say('It pulls. And pulls.'); go(function () { cheerUp(X, YAY, [50, 44]); }); }
      };
    }
  };

  /* ================================================================ the Square Dance */
  var W3 = function (r, w) { var q = w ? up : upS, a = r.a, b = r.b; return r.says === 'whole' ? '(' + a + ' + ' + b + ')' + (w ? '^2' : '²') : r.says === 'each' ? q(a, 2) + ' + ' + q(b, 2) : a + ' + ' + q(b, 2); };
  var BALL = {
    height: 113, action: 'Music!',
    read: function (o, no) { var q = o.teams || [], r = { kind: 'ball', a: q[0], b: q[1], says: o.says }; if (!int(q[0], 1, 9) || !int(q[1], 1, 9) || q[0] === q[1] || q[0] + q[1] > 10) no('needs `teams`, two different numbers from 1 to 9, together at most 10'); if (['whole', 'each', 'one'].indexOf(o.says) < 0) no("needs `says`: 'whole', 'each' or 'one'"); if (r.says === 'one' && r.b < 2) no('needs a second team of 2 or more'); r.n = r.a + r.b; r.want = r.says === 'whole' ? [r.n, r.n] : r.says === 'each' ? [r.a, r.b] : [1, r.b]; r.slip = r.says === 'whole' ? [r.a, r.b] : [r.n, r.n]; r.ans = r.a * r.want[0] + r.b * r.want[1]; r.off = r.a * r.slip[0] + r.b * r.slip[1]; return r; },
    data: function () { return { ra: 1, rb: 1, tied: 0 }; },
    say: function () { return 'Pull a team down for more rows. Push the teams together and they hold hands.'; },
    ask: function (r) { return 'The invitation says ' + W3(r, 1) + ' Igors. Put them on the dance floor!'; },
    win: function (r) { var a = r.a, b = r.b; return r.says === 'whole' ? W3(r, 1) + ' = ' + up(r.n, 2) + ' = ' + r.n + ' × ' + r.n + ' = ' + r.ans + '. One big square.' : r.says === 'each' ? W3(r, 1) + ' = ' + a * a + ' + ' + b * b + ' = ' + r.ans + '. Two squares, two teams.' : W3(r, 1) + ' = ' + a + ' + ' + b * b + ' = ' + r.ans + '. Only the ' + b + ' is squared.'; },
    why: function (r) { return r.says === 'whole' ? 'The brackets hold ' + r.a + ' + ' + r.b + ' together. The whole ' + r.n + ' makes one square: ' + r.n + ' × ' + r.n + '.' : r.says === 'each' ? 'No brackets here. Each number makes its own square: ' + r.a + ' × ' + r.a + ' and ' + r.b + ' × ' + r.b + '.' : 'No brackets here. The small 2 belongs to the ' + r.b + ' only.'; },
    tell: function (r, d) { if (BALL.trap(r, d)) return null; var t = r.a * d.ra + r.b * d.rb; if (r.says === 'whole') return d.ra === d.rb ? 'You have ' + d.ra + ' rows of ' + r.n + '. A square has as many rows as people in a row.' : 'The brackets want one big square with everybody in it.'; return (d.tied ? 'No brackets, so nobody holds hands. ' : '') + (r.says === 'each' ? 'Each team makes its own square: ' + r.a + ' rows of ' + r.a + ', ' + r.b + ' rows of ' + r.b + '.' : 'The ' + r.a + ' stay as they are. The ' + r.b + ' make a square.'); },
    how: function (r) { return r.says === 'whole' ? ['Brackets! Push the teams together.', { at: 1, say: 'Then pull out rows until it is a square.' }] : ['No brackets. The teams stay apart.', { at: 0, say: r.says === 'each' ? 'Pull each team into its own square.' : 'Only one team makes a square.' }]; },
    lesson: function (r) { var a = r.a, b = r.b; return r.says === 'whole' ? [{ at: 0, say: 'First the brackets: ' + a + ' + ' + b + ' = ' + r.n + '. They hold hands.' }, { at: 1, say: 'Then the small 2: ' + r.n + ' rows of ' + r.n + '.' }, { at: r.n, say: r.n + ' × ' + r.n + ' = ' + r.ans + '. One big square.' }] : r.says === 'each' ? [{ at: 0, say: 'Two small 2s, so two squares.' }, { at: a - 1, say: a + ' × ' + a + ' = ' + a * a + ', and ' + b + ' × ' + b + ' = ' + b * b + '.' }, { at: a + b - 2, say: a * a + ' + ' + b * b + ' = ' + r.ans + '.' }] : [{ at: 0, say: 'The small 2 belongs to the ' + b + '. The ' + a + ' just wait.' }, { at: b - 1, say: b + ' × ' + b + ' = ' + b * b + ', and ' + a + ' more: ' + r.ans + '.' }]; },
    steps: function (r, slip) { var q = slip ? r.slip : r.want, o = []; if (q[0] === r.n) return [{ tap: 'tie' }, { tap: 'bp', times: r.n - 1 }]; if (q[0] > 1) o.push({ tap: 'ap', times: q[0] - 1 }); if (q[1] > 1) o.push({ tap: 'bp', times: q[1] - 1 }); return o; },
    check: function (r, d) { return d.ra === r.want[0] && d.rb === r.want[1]; }, trap: function (r, d) { return d.ra === r.slip[0] && d.rb === r.slip[1]; }, ready: function (r, d) { return d.ra + d.rb > 2; },
    scene: function (X) {
      var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 89, 3), a = r.a, b = r.b, n = r.n, C = Math.min(8.300, 58.100 / n), MOST = Math.max(7, n), Y0 = 33, show = null, run = 0, gapNow = 11, moving = 0, home = function () { if (show) { run += 1; show = null; gapNow = d.tied ? 0 : 11; } };
      var left = function (g) { return 50 - (n * C + g) / 2; }, live = function () { return X.started() && !X.won() && !show; };
      var slide = function (to) { var from = gapNow, me = moving += 1; tween(X, 240, function (k) { if (me === moving) { gapNow = from + (to - from) * ease(k); paint(); } }); };
      var tie = function (on) { home(); on = on ? 1 : 0; if (on === d.tied) return; d.tied = on; if (on) d.ra = d.rb = Math.max(d.ra, d.rb); d.moved = true; sound(on ? 'ding' : 'tick'); slide(on ? 0 : 11); if (on) fx.boom(st, 'spark', left(0) + a * C, Y0 + 5, { n: 14, colors: [BOLT, '#ffffff'] }); };
      var rows = function (k, v) { home(); v = clip(v, 1, MOST); if (v === d[k] && (!d.tied || d.ra === d.rb)) { sound('no'); return; } sound(v > d[k] ? 'pop' : 'tick'); if (d.tied) d.ra = d.rb = v; else d[k] = v; d.moved = true; };
      [['am', '−', 10, 'One row fewer on the left', function () { rows('ra', d.ra - 1); }], ['ap', '+', 26, 'One more row on the left', function () { rows('ra', d.ra + 1); }], ['tie', '▶◀', 50, 'Push the teams together, or let them go', function () { tie(!d.tied); }], ['bm', '−', 74, 'One row fewer on the right', function () { rows('rb', d.rb - 1); }], ['bp', '+', 90, 'One more row on the right', function () { rows('rb', d.rb + 1); }]].forEach(function (q) { X.key(q[0], q[1], q[2], q[0] === 'tie' ? 24 : 14.500, false, q[3], q[4], q[0] === 'tie' ? 4.800 : 6.500, 106.500, 11); });
      // hands on the floor: down is more rows, sideways brings them together or apart
      var el = K.touch(st, { x: 1, y: 28, w: 98, h: 66, z: 11, on: live }), g0 = null, at = function (e) { var q = st.el.getBoundingClientRect(), u = q.width / 100; return [(e.clientX - q.left) / u, (e.clientY - q.top) / u]; }, said = function () { X.wave += 1; X.say(X.askFor()); X.draw(); st.changed(); };
      if (el) {
        el.addEventListener('pointerdown', function (e) { if (!live()) return; var p = at(e), mid = left(gapNow) + a * C + gapNow / 2, k = p[0] < mid ? 'ra' : 'rb'; g0 = { p: p, k: k, v: d[k], way: '' }; });
        el.addEventListener('pointermove', function (e) { if (!g0 || !live()) return; var p = at(e), dx = p[0] - g0.p[0], dy = p[1] - g0.p[1]; if (!g0.way && Math.max(Math.abs(dx), Math.abs(dy)) > 3) g0.way = Math.abs(dx) > Math.abs(dy) * 1.200 ? 'x' : 'y'; if (g0.way === 'x' && Math.abs(dx) > 4.500) { var inward = g0.k === 'ra' ? dx > 0 : dx < 0; if (inward !== !!d.tied) { tie(inward); said(); } } if (g0.way === 'y') { var v = clip(g0.v + Math.round(dy / C), 1, MOST); if (v !== d[g0.k]) { rows(g0.k, v); said(); } } });
        ['pointerup', 'pointercancel'].forEach(function (t) { el.addEventListener(t, function () { g0 = null; }); });
      }
      var spot = function (c, row, g) { return [left(g) + (c + 0.5) * C + (c >= a ? g : 0), Y0 + (row + 1) * C + 1.200]; };
      function paint() {
        var s = '', i, j, list = [], k = show ? show.k : 0, g = show ? show.from + (show.to - show.from) * ease(k * 3) : gapNow, fr = ease((k - 0.300) * 5), won = X.won(), empty = [], Kn = [[0, RED], [1, BLUE], ['yay', RED], ['yay', BLUE], ['wow', '#8b93a8'], [0, RED], [1, BLUE]];
        s += lamps(X, 23.800) + D.rect(1.500, 30.500, 97, 64.500, '#8d6b4e', 2, 'stroke="#5a4232" stroke-width="1"'); for (i = 0; i < 8; i++) s += D.line(2, 30.500 + i * 8.100, 98, 30.500 + i * 8.100, '#6f523b', 0.350); for (i = 0; i < 22; i++) s += D.line((i * 29 + 7) % 96 + 2, 30.500 + (i % 8) * 8.100, (i * 29 + 7) % 96 + 2, 38.600 + (i % 8) * 8.100, '#6f523b', 0.350);
        if (won && k > 0.300) for (i = 0; i < 10; i++) s += D.circ((i * 23 + k * 90) % 94 + 3, 35 + (i * 17 + k * 40) % 56, 4, [BOLT, RED, BLUE, SLIME][i % 4], 'opacity=".25"');
        // the squares the invitation asks for: only when the music plays
        if (show && fr > 0) { (r.says === 'whole' ? [[0, n, n]] : r.says === 'each' ? [[0, a, a], [a, b, b]] : [[0, a, 1], [a, b, b]]).forEach(function (q) { var p = spot(q[0], 0, g); s += D.rect(p[0] - C / 2, Y0 + 0.500, q[1] * C, q[2] * C + 1.400, '#fff3b0', 1, 'opacity="' + f2(0.330 * fr) + '"') + D.rect(p[0] - C / 2, Y0 + 0.500, q[1] * C, q[2] * C + 1.400, 'none', 1, 'stroke="' + BOLT + '" stroke-width="1" opacity="' + f2(fr) + '"'); }); }
        for (j = 0; j < MOST; j++) for (i = 0; i < n; i++) { var have = j < (i < a ? d.ra : d.rb), asked = j < (i < a ? r.want[0] : r.want[1]), p = spot(i, j, g), t = i < a ? 0 : 1; if (have) list.push([p[0], p[1] + (won && k > 0.300 ? Math.sin(k * 40 + i + j) * 0.900 : 0), C * 0.960, show && fr > 0 && !asked ? 4 : won && k > 0.300 ? 2 + t : t, show && fr > 0 && !asked ? ' opacity=".75"' : '']); else if (show && asked) empty.push(p); }
        s += herd(list, Kn); var gh = Math.round(empty.length * clip((k - 0.450) * 2.200, 0, 1)); for (i = 0; i < gh; i++) s += D.pic('👻', empty[i][0], empty[i][1] - C * 0.520, C * 0.950, 'class="k-pop"');
        if (d.tied && !show) s += D.path('M' + (left(g) + 1) + ' ' + (Y0 + C * 0.800) + 'q' + n * C / 2 + ' 4 ' + (n * C - 2) + ' 0', 'none', 'stroke="' + BOLT + '" stroke-width=".9"');
        if (!show && !d.moved) { [[a / 2, 0], [a + b / 2, 1]].forEach(function (q) { var x = left(g) + q[0] * C + (q[1] ? g : 0), y = Y0 + C + 5; s += D.path('M' + x + ' ' + y + 'v6m-2.200 -2.200l2.200 2.200 2.200 -2.200', 'none', 'stroke="#fff3b0" stroke-width="1.300" class="k-glow"'); }); var mx = left(g) + a * C + g / 2; s += D.path('M' + (mx - 5) + ' ' + (Y0 + 5) + 'h3.500m-1.300 -1.300l1.300 1.300 -1.300 1.300M' + (mx + 5) + ' ' + (Y0 + 5) + 'h-3.500m1.300 -1.300l-1.300 1.300 1.300 1.300', 'none', 'stroke="#fff3b0" stroke-width=".9" class="k-glow"'); }
        var t = d.tied || (d.ra === d.rb && d.ra > 1 && show) ? '(' + a + ' + ' + b + ') × ' + d.ra : a + ' × ' + d.ra + ' + ' + b + ' × ' + d.rb; s += D.rect(2, 93, 25, 7.800, '#fff6cf', 1, 'stroke="#d9c98a" stroke-width=".5"') + K.txt(14.500, 98.700, W3(r), 5.200, INK) + plate(30, 94, 68, 6) + K.txt(64, 98.700, t + ' = ' + (show && k >= 1 ? a * d.ra + b * d.rb : '?'), 4.600, INK);
        V.set(s); ['am', 'ap', 'tie', 'bm', 'bp'].forEach(function (id) { var sp = st.sprites[id]; if (sp && X.started()) { if (X.won()) sp.hide(); else sp.show(); } });
      }
      var music = function (then) { var me = run += 1; moving += 1; show = { k: 0, from: gapNow, to: r.says === 'whole' ? 0 : 11 }; sound('toot'); tween(X, 2300, function (k) { if (me === run && show) { show.k = k; paint(); } }, function () { if (me !== run) return; show.k = 1; paint(); then(); }); };
      warmup(X);
      return {
        draw: function () { if (X.hall) X.hall(); paint(); }, picked: function () { if (X.hall) X.hall(); },
        point: function () { if (show) return null; if (X.help) { if (BALL.check(r, d)) return null; var w = r.says === 'whole'; if (w !== !!d.tied) return [53, 110]; return !w && d.ra !== r.want[0] ? [d.ra < r.want[0] ? 29 : 13, 110] : [d.rb < r.want[1] ? 93 : 77, 110]; } return X.teach >= 2 && !d.moved ? [left(11) + n * C + 6, Y0 + C + 7] : null; },
        miss: function () { music(function () { sound('no'); var miss = Math.max(0, a * (r.want[0] - d.ra)) + Math.max(0, b * (r.want[1] - d.rb)), more = Math.max(0, a * (d.ra - r.want[0])) + Math.max(0, b * (d.rb - r.want[1])); if (more) fx.shake(st, 0.8); X.say(miss && !more ? miss + (miss === 1 ? ' ghost takes the empty place.' : ' ghosts take the empty places.') + ' They dance better, too.' : more + (more === 1 ? ' Igor was' : ' Igors were') + ' not invited. They ate the whole cake.'); X.later(7000, function () { home(); X.say(X.askFor()); }); }); },
        win: function () { X.say('One, two, and stomp!'); music(function () { cheerUp(X, ['“Beautiful. Somebody is standing on my foot.”', '“The floor is holding. For now.”', '“Not one ghost! This time.”', '“Igor, you lead. No, the other Igor.”', 'They dance until the sun comes up. Then they mop.'], [50, 60]); }); }
      };
    }
  };

  /* ================================================================ before the storm */
  function toy(n, hold) { var l = crowd(n === 0 ? [] : n === 1 ? [2] : n === 2 ? [2, 2] : [2, 2, 2], -30, -32, 60, 62, 30); return '<svg viewBox="-32 -34 64 68" style="width:100%;height:100%;overflow:visible;pointer-events:none">' + D.oval(0, 31, 20, 2.500, 'rgba(10,14,30,.35)') + herd(l.map(function (q, i) { return [q[0], q[1], q[2], n > 2 ? 2 : i % 2]; }), [[0, '', hold], [1, '', hold], ['yay', '', hold]]) + '</svg>'; }
  function warmup(X) {
    X.play({ html: toy(0, ''), w: 66, h: 70, x: 50, y: 64, label: 'Igor', hand: [62, 72], onTap: function (n, sp) { sp.set({ html: toy(Math.min(3, n), X.pick()), w: 66, h: 70 }); sound(n > 2 ? 'ding' : 'pop'); fx.boom(X.stage, 'spark', 50, 60, { n: 22, colors: [BOLT, '#ffffff'] }); } });
    if (!X.gate) return; var V0 = K.view(X, 0, 24, 100, 74, 2, true); X.hall = function () { V0.set(X.step() === 0 ? D.oval(50, 90, 26, 2.500, 'rgba(10,14,30,.35)') + P.at(50, 90, 4.800, igor(1)) : ''); }; X.hall();
  }

  var KIND = { pull: PULL, write: WRITE, ball: BALL }, of = function (r) { return KIND[r.kind]; };
  S.shell.add('igors', function (spec) {
    return K.build('igors', spec, {
      picks: ['🧪', '🧦', '🥨', '🧲', '🎻', '🧀'], pickKey: 'extras', pickLabel: 'Igor holds this', lines: ['This is Igor. What does he hold?', 'Tap him 3 times. Bzzzt!'], intro: 'Pick something for Igor to hold.', emoji: '⚡', host: '⚡', done: 'The storm is over. Igor will clean up.', last: 'The last job tonight. The storm is nearly over.', askSize: 4.1,
      height: function (G) { return of(G.r).height; }, action: function (G) { return of(G.r).action; },
      read: function (o, name) { var no = function (m) { fail('igors', name + ' ' + m); }; if (!KIND[o.kind]) no("needs `kind`: 'pull', 'write' or 'ball'"); return KIND[o.kind].read(o, no); },
      like: function (r) { return r.kind === 'ball' ? 'ball ' + r.says : r.kind; },
      data: function (G) { return of(G.r).data(G.r); }, say: function (G) { return of(G.r).say(G.r); }, ask: function (G) { return of(G.r).ask(G.r, G); }, win: function (G) { return of(G.r).win(G.r); }, why: function (G) { return of(G.r).why(G.r); }, tell: function (G, d) { return of(G.r).tell(G.r, d); },
      how: function (G) { return of(G.r).how(G.r); }, lesson: function (G) { return of(G.r).lesson(G.r); }, steps: function (G, slip) { return of(G.r).steps(G.r, slip); }, check: function (r, d) { return of(r).check(r, d); }, trap: function (r, d) { return of(r).trap(r, d); }, ready: function (r, d) { return of(r).ready(r, d); },
      scene: function (X) { return of(X.r).scene(X); }
    });
  });
})();
