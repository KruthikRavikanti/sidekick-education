/* Sidekick game shell: geraldrises. Gerald Is Rising: a vain sourdough starter who gets as big as the recipe says (grades 6 to 8). It sits on core.js, look.js, pieces.js.
     kind: 'tin', x: 5                         Gerald makes x² squares of dough tonight. Pull the tin out by its corner until it has a square for each, then bake.
     kind: 'tin', k: 2, x: 4, plus: 3          2x² + 3. The paper cups take the loose ones. The trap makes itself: ² read as times 2, so 2 · (4 · 2) + 3
     kind: 'tin', x: 8, letter: 's', formula: 'A = s²'      the same, told as a formula
                                               x from 3 to 9, k up to 4, plus up to 9, at most 89 squares, and k tins of x by x must fit on a counter of 10 by 9
     kind: 'basket', t: '2 a + 5 b + 4'        numbers and letters hang from a rail as lumps of dough. Sweep one basket under everything that is one term, then let go.
                                               What is multiplied sticks together. The trap makes itself: a basket for every number and every letter.
                                               t: single things with spaces between them, signs + and − (at most 9 things, signs too)
   Round keys: kind and its keys; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), wears (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#3a2413', DOUGH = '#f6dfb0', EDGE = '#c99a55';
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, some = function (n, a, b) { return n + ' ' + (n === 1 ? a : b || a + 's'); };
  var tween = function (X, ms, fn, then) { var t0 = 0, dead = false; if (fx.calm) { fn(1); if (then) then(); return function () {}; } var go = function (t) { if (dead || !X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(go); else if (then) then(); }; window.requestAnimationFrame(go); return function () { dead = true; }; };

  // Gerald's face, centered on x, y. moods: smug, wow, flat, yay, sleep
  var face = function (x, y, s, mood, hat) {
    var t = '', wow = mood === 'wow'; [-3.200, 3.200].forEach(function (e) { t += mood === 'sleep' || mood === 'yay' ? D.path('M' + (e - 1.800) + ' 0q1.800 ' + (mood === 'yay' ? -2.200 : 1.800) + ' 3.600 0', 'none', 'stroke="' + INK + '" stroke-width=".9"') : D.circ(e, 0, wow ? 2.900 : 2.500, '#ffffff', 'stroke="' + INK + '" stroke-width=".35"') + D.circ(e + (wow ? 0 : 0.5), wow ? 0 : 0.500, wow ? 0.9 : 1.250, INK) + (mood === 'smug' ? D.path('M' + (e - 2.700) + ' -.7a2.700 2.700 0 0 1 5.400 0z', EDGE) : ''); });
    t += D.path('M-5.700 ' + (wow ? -5.200 : -3.900) + 'q2 -1.500 4.300 -.4M1.500 ' + (wow ? -5.600 : -4.900) + 'q2.200 -1.300 4.300 .2', 'none', 'stroke="' + INK + '" stroke-width=".9"');
    t += mood === 'wow' ? D.oval(0, 5, 1.500, 1.900, '#7a3a2a') : mood === 'yay' ? D.path('M-3 3.600h6q-.6 3.600 -3 3.600t-3 -3.600z', '#7a3a2a') : mood === 'flat' ? D.path('M-2.600 5q2.600 -1.800 5.200 0', 'none', 'stroke="' + INK + '" stroke-width=".8"') : mood === 'sleep' ? D.oval(0, 3.800, 0.9, 0.7, '#7a3a2a') : D.path('M-2 4.400q2.600 1.500 4.600 -.6', 'none', 'stroke="' + INK + '" stroke-width=".8"');
    return P.at(x, y, s, t + (hat ? D.pic(hat, 0, /🕶|👓/.test(hat) ? 0 : -9, 10) : ''));
  };
  // a lump of dough, r big
  var lump = function (x, y, r, more) { var g = P.grad(['#fff3d3', DOUGH, '#e3bd7d'], 'ball'); return g.def + '<g ' + (more || '') + '>' + D.oval(x, y, r * 1.060, r, g.url, 'stroke="' + EDGE + '" stroke-width=".5"') + D.oval(x - r * 0.35, y - r * 0.45, r * 0.3, r * 0.17, '#ffffff', 'opacity=".7"') + '</g>'; };
  // Gerald himself, 26 wide, sitting on y
  var gerald = function (x, y, s, mood, hat) { var g = P.grad(['#fff3d3', DOUGH, '#dcb270'], 'ball'); return P.at(x, y, s, g.def + D.oval(0, 0.3, 14, 1.800, 'rgba(0,0,0,.3)') + D.path('M-13 0q-2.500 -5 1.500 -7.500 .5 -8.500 11.500 -9.500 11 .5 11.500 9 4 2.500 1.500 8 -13 2.500 -26 0z', g.url, 'stroke="' + EDGE + '" stroke-width=".5"') + D.circ(-9, -4, 0.9, '#d9b173') + D.circ(8.500, -3, 1.200, '#d9b173') + D.circ(5, -14, 0.7, '#d9b173') + face(0, -9, 1, mood, hat)); };

  var T = K.look('geraldrises', { sound: 'wood|-2', fx: 'thud', host: '🍞', sleek: { bg: ['#12302b', '#235244'], acc: '#ffb347', acc2: '#ff7a59', pattern: 'none', crew: { style: 'scarf', gear: 'none', skin: '#a9683f', hair: '#1d1a22', top: '#f6dfb0' } }, art: function (p) {
    var y = p.top + 39, s = '', i, j, w = P.grad(['#7b4d2e', '#4d2d1a']), st = P.grad(['#f0ede2', '#cfc9b8']);
    // tiles on the wall, a shelf with bread, a window with the night, and the marble counter
    for (j = 0; j < 7; j++) for (i = 0; i < 11; i++) s += D.rect(i * 10 - (j % 2 ? 5 : 0) + 0.4, y - 60 + j * 9.200, 9.200, 8.400, (i * 3 + j) % 5 ? '#1c463b' : '#265a4b', 0.8);
    s += D.rect(70, 3, 24, 26, '#0b1a24', 2, 'stroke="#7b4d2e" stroke-width="1.600"') + P.moon(87, 11, 3) + D.circ(76, 9, 0.4, '#fff') + D.circ(80, 16, 0.3, '#fff') + D.circ(90, 21, 0.4, '#fff') + D.line(82, 3, 82, 29, '#7b4d2e', 1) + w.def + D.rect(3, 25, 40, 2, w.url, 0.6) + D.pic('🍞', 10, 20.500, 9) + D.pic('🥖', 22, 20.500, 9) + D.pic('🫙', 35, 20.500, 9);
    s += P.glow(20, y + 40, 60, '#ffb347', 0.22) + st.def + D.rect(0, y, 100, p.T - y, st.url) + D.rect(0, y, 100, 1.400, '#ffffff', 0, 'opacity=".7"');
    for (i = 0; i < 7; i++) s += D.path('M' + (i * 19 - 10) + ' ' + (y + 8 + (i * 23) % 52) + 'q8 -5 14 1t15 -3', 'none', 'stroke="#a9a290" stroke-width=".45" opacity=".55"'); for (i = 0; i < 26; i++) s += D.circ((i * 37) % 100, y + 5 + (i * 29) % 60, 0.25 + (i % 3) * 0.2, '#ffffff', 'opacity=".9"');
    return s;
  } });

  var KIND = {
    // ------------------------------------------------------------------ how much is x² really? A tin with a square for every bit of dough
    tin: {
      read: function (o, no) {
        var k = o.k || 1, p = o.plus || 0, x = o.x, l = o.letter || 'x'; if (!int(k, 1, 4) || !int(x, 3, 9) || !int(p, 0, 9) || !/^[a-z]$/.test(l)) no('needs `x` (3 to 9), `k` (1 to 4) and `plus` (0 to 9)');
        var n = k * x * x + p, per = Math.floor(10 / x); if (n > 89 || Math.ceil(k / per) * x > 9) no('is too much dough for the counter (10 by 9, and 9 cups)');
        return { k: k, x: x, p: p, l: l, n: n, per: per, slip: k * x * 2 + p, e: (k > 1 ? k : '') + l + '²' + (p ? ' + ' + p : ''), f: o.formula || '', sort: o.formula ? 'formula' : k > 1 ? (p ? 'both' : 'front') : p ? 'plus' : 'plain' };
      },
      data: function () { return { c: 1, r: 1, u: 0 }; }, height: 113, action: 'Bake him',
      say: function () { return 'Pull the corner of the tin. One square for each square of dough.'; },
      ask: function (r) { return r.f ? 'Gerald rented a square room. How many squares does he fill?' : 'The card says how many squares Gerald will be. Make room.'; },
      win: function (r) { var q = r.x * r.x; return r.l + '² is ' + r.x + ' · ' + r.x + ' = ' + q + '. ' + (r.k > 1 || r.p ? (r.k > 1 ? r.k + ' · ' + q : q) + (r.p ? ' + ' + r.p : '') + ' = ' + r.n + '.' : 'He fits.'); },
      why: function (r) { return r.l + '² is not ' + r.x + ' · 2. It is ' + r.x + ' rows of ' + r.x + '.'; },
      tell: function (r, d) { var t = d.c * d.r + d.u; return t === r.slip ? null : r.k > 1 && d.c * d.r === r.k * r.x * r.k * r.x ? 'The ² sits on the ' + r.l + ' only, not on the ' + r.k + '. First ' + r.x + ' rows of ' + r.x + ', then that ' + r.k + ' times.' : t < r.n ? 'Not enough room yet. ' + r.l + '² is ' + r.x + ' rows of ' + r.x + '.' : 'Too much room. ' + r.l + '² is ' + r.x + ' rows of ' + r.x + '.'; },
      how: function () { return ['The recipe says how many squares of dough.', { at: 1, say: 'Make the tin wide and tall enough.' }]; },
      lesson: function (r) { return [r.l + '² means ' + r.l + ' · ' + r.l + ': ' + r.x + ' rows of ' + r.x + ' make ' + r.x * r.x + '.'].concat(r.k > 1 ? ['The ' + r.k + ' in front: that much, ' + r.k + ' times. ' + r.k * r.x * r.x + '.'] : ['Not ' + r.x + ' · 2. That would be 2 rows only.']).concat([r.p ? 'Then ' + r.p + ' more: ' + r.n + ' in all.' : 'So the tin needs ' + r.n + ' squares.']); },
      // a tin and cups that hold n: the most square tin with at most 9 loose ones
      fit: function (n) { var best = null, c, q, u; for (c = 1; c <= 10; c++) for (q = 1; q <= 9; q++) { u = n - c * q; if (u < 0 || u > 9) continue; var cost = u * 2 + Math.abs(c - q); if (!best || cost < best[3]) best = [c, q, u, cost]; } return best; },
      steps: function (r, slip) { var f = !slip && r.k * r.x <= 10 ? [r.k * r.x, r.x, r.p] : KIND.tin.fit(slip ? r.slip : r.n), out = []; if (f[0] > 1) out.push({ tap: 'wideMore', times: f[0] - 1 }); if (f[1] > 1) out.push({ tap: 'tallMore', times: f[1] - 1 }); if (f[2]) out.push({ tap: 'cupMore', times: f[2] }); return out; },
      check: function (r, d) { return d.c * d.r + d.u === r.n; }, trap: function (r, d) { return d.c * d.r + d.u === r.slip; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, GX = 8, GY = 42, C = 5.250, go = 0, mood = 'smug', stop = null, tot = function () { return d.c * d.r + d.u; }, back = function () { if (stop) stop(); stop = null; go = 0; mood = 'smug'; };
        var chg = function (f, k, lo, hi) { return function () { if (go) back(); var v = d[f] + k; if (v < lo || v > hi) { sound('no'); return; } d[f] = v; d.moved = true; sound(k > 0 ? 'pop' : 'tick'); }; };
        [['c', 'wide', 'Wide', 1, 10, 18], ['r', 'tall', 'Tall', 1, 9, 50], ['u', 'cup', 'Cups', 0, 9, 82]].forEach(function (q) { X.key(q[1] + 'Less', '−', q[5] - 7.400, 14, false, q[2] + ': one less', chg(q[0], -1, q[3], q[4]), 6, 106, 10.500); X.key(q[1] + 'More', '+', q[5] + 7.400, 14, true, q[2] + ': one more', chg(q[0], 1, q[3], q[4]), 6, 106, 10.500); });
        K.touch(st, { x: 1, y: 39, w: 70, h: 56, z: 11, dir: 'h', on: function () { return X.started() && !X.won(); }, value: function () { return d.c * 100 + d.r; }, at: function () { return go ? null : [GX + d.c * C + 1.200, GY + d.r * C + 1.200]; },
          want: function (x, y) { return Math.max(1, Math.min(10, Math.round((x - GX) / C))) * 100 + Math.max(1, Math.min(9, Math.round((y - GY) / C))); }, set: function (v) { if (go) back(); d.c = Math.floor(v / 100); d.r = v % 100; d.moved = true; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
        var cup = function (i) { return [77.500 + (i % 3) * 7.800, 48.500 + Math.floor(i / 3) * 7.400]; };
        // where the dough goes: into the tin, into the cups, and then over the edge, nearest squares first
        var flow = function () { var tin = [], out = [], i, j; for (j = 0; j < d.r; j++) for (i = 0; i < d.c; i++) tin.push([i, j]); for (j = 0; j < 10; j++) for (i = -1; i < 12; i++) if (i < 0 || i >= d.c || j >= d.r) out.push([i, j, Math.max(i - d.c + 1, -i, 0) + Math.max(0, j - d.r + 1) + ((i * 7 + j * 5) % 4) * 0.12]); out.sort(function (a, b) { return a[2] - b[2]; }); return { tin: tin, out: out }; };
        var goo = function (cells, c1, c2) { return cells.map(function (q) { return D.rect(GX + q[0] * C - 0.7, GY + q[1] * C - 0.7, C + 1.400, C + 1.400, c2, 2.600); }).join('') + cells.map(function (q) { return D.rect(GX + q[0] * C - 0.2, GY + q[1] * C - 0.2, C + 0.400, C + 0.400, c1, 2.200); }).join(''); };
        var paint = function () {
          var s = '', i, q, w = d.c * C, h = d.r * C, m = P.grad(['#8f9aa3', '#5b656e']), help = X.help || X.demo, f = flow(), n = Math.round(r.n * go), inTin = Math.min(n, f.tin.length), inCup = Math.min(Math.max(0, n - inTin), d.u), spill = Math.max(0, n - inTin - inCup), flat = go >= 1 && r.n < tot();
          // the recipe on a card
          s += D.rect(4, 25.500, 62, 11.500, '#fffaf0', 1.600, 'stroke="#7b4d2e" stroke-width=".7"') + K.txt(8, 33.700, r.f || r.e, 7, INK, 'start') + K.txt(62, 33.300, r.l + ' = ' + r.x, 6, '#c2461f', 'end');
          s += D.rect(70, 25.500, 26, 11.500, '#0f2823', 1.600, 'stroke="#ffb347" stroke-width=".6"') + K.txt(83, 32, tot(), 6.200, '#ffb347') + K.txt(83, 35.500, tot() === 1 ? 'square' : 'squares', 2.900, '#f4f7fb');
          for (i = 0; i <= 10; i++) for (q = 0; q <= 9; q++) s += D.circ(GX + i * C, GY + q * C, 0.32, '#8b8472');
          // the tin
          s += m.def + D.rect(GX - 1.600, GY - 1.600, w + 3.200, h + 3.200, m.url, 1.600, 'stroke="#3c444b" stroke-width=".5"') + D.rect(GX, GY, w, h, '#39424a', 0.6); for (i = 1; i < d.c; i++) s += D.line(GX + i * C, GY + 0.5, GX + i * C, GY + h - 0.5, '#6d7881', 0.3); for (i = 1; i < d.r; i++) s += D.line(GX + 0.5, GY + i * C, GX + w - 0.5, GY + i * C, '#6d7881', 0.3);
          for (i = 0; i < 9; i++) { q = cup(i); s += i < d.u ? D.path('M' + (q[0] - 3.100) + ' ' + (q[1] - 2.400) + 'h6.200l-1 5h-4.200z', '#ff7a59', 'stroke="#b8432a" stroke-width=".4"') + (i < inCup ? D.oval(q[0], q[1] - 2.700, 3.300, 2, flat ? '#e0b76a' : DOUGH, 'stroke="' + EDGE + '" stroke-width=".4"') : D.oval(q[0], q[1] - 2.400, 3.100, 0.8, '#b8432a')) : D.oval(q[0], q[1] + 2.200, 2.100, 0.7, '#a9a290', 'opacity=".6"'); }
          if (spill < 9 && (!help || X.won())) s += D.pic('💻', 85.500, 80, 17);
          if (go) {
            s += goo(f.tin.slice(0, inTin).concat(f.out.slice(0, spill)), flat ? '#e6bf74' : X.won() ? '#f2c777' : DOUGH, flat ? '#b98a42' : EDGE); if (flat) for (i = 0; i < inTin; i++) s += D.circ(GX + (f.tin[i][0] + 0.3) * C, GY + (f.tin[i][1] + 0.35) * C, 0.4, '#a87a38') + D.circ(GX + (f.tin[i][0] + 0.7) * C, GY + (f.tin[i][1] + 0.65) * C, 0.4, '#a87a38');
            s += D.rect(GX - 0.8, GY - 0.8, w + 1.600, h + 1.600, 'none', 1.200, 'stroke="#5b656e" stroke-width="1.300"' + (spill ? ' opacity=".75"' : ''));
            var all = f.tin.slice(0, inTin).concat(f.out.slice(0, spill)), cx = 0, cy = 0; all.forEach(function (c) { cx += c[0] + 0.5; cy += c[1] + 0.5; }); cx = GX + cx / Math.max(1, all.length) * C; cy = GY + cy / Math.max(1, all.length) * C; q = Math.min(2.200, 0.6 + Math.sqrt(n) * 0.19); s += '<g transform="translate(' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ') scale(1 ' + (flat ? 0.55 : 1) + ')">' + face(0, 0, q, X.won() ? 'yay' : flat ? 'flat' : spill ? 'wow' : mood, spill >= 9 ? '💻' : X.pick()) + '</g>';
          } else s += lump(GX + C / 2, GY + C / 2 - 0.4, 3.300) + face(GX + C / 2, GY + C / 2 - 0.6, 0.42, 'smug', null);
          // after a miss: how the dough really lies. k squares of x by x, and the loose ones
          if (help && !X.won()) { for (i = 0; i < r.k; i++) s += D.rect(GX + (i % r.per) * r.x * C + 0.5, GY + Math.floor(i / r.per) * r.x * C + 0.5, r.x * C - 1, r.x * C - 1, 'none', 1, 'stroke="#e0341b" stroke-width=".9" stroke-dasharray="2 1.400"'); var note = [r.l + '²:', r.x + ' rows of ' + r.x].concat(r.k > 1 ? [r.k + ' times'] : [], r.p ? ['and ' + r.p + ' loose'] : []); s += D.rect(74.300, 70.500, 24.200, note.length * 5 + 3, '#fffaf0', 1.400, 'opacity=".96"') + note.map(function (w, j) { return K.txt(86.400, 75.500 + j * 5, w, 3.700, '#b32c14'); }).join(''); }
          [[18, 'wide ' + d.c], [50, 'tall ' + d.r], [82, 'cups ' + d.u]].forEach(function (c) { s += K.txt(c[0], 99.200, c[1], 3.700, '#4a463a'); });
          V.set(s);
        };
        return { draw: paint,
          point: function () { if (go) return null; if (!X.help) return X.teach >= 1 && !d.moved ? [GX + C + 5, GY + C + 7] : null; var w = r.k * r.x <= 10 ? [r.k * r.x, r.x, r.p] : KIND.tin.fit(r.n), a = [['c', 18], ['r', 50], ['u', 82]], i; if (tot() === r.n) return null; for (i = 0; i < 3; i++) if (d[a[i][0]] !== w[i]) return [a[i][1] + (d[a[i][0]] < w[i] ? 11 : -4), 111]; return null; },
          miss: function () { var over = r.n - tot(); X.say(over > 0 ? some(over, 'square') + ' of Gerald ' + (over === 1 ? 'is' : 'are') + ' on the loose.' + (over >= 9 ? ' That was my laptop.' : '') : 'So much room. Gerald bakes flat as a cracker.'); stop = tween(X, 1100, function (k) { go = Math.max(0.01, k); paint(); }, function () { sound(over > 0 ? 'no' : 'chop'); if (over > 0) { fx.shake(st, 1.200); fx.boom(st, 'dust', 40, 80, { n: 30, colors: ['#ffffff', '#f6dfb0'] }); } else fx.boom(st, 'smoke', 35, 60, { n: 8 }); }); X.later(6500, function () { back(); X.say(X.askFor()); }); },
          win: function () { X.say('A perfect fit. He is already posing.'); tween(X, 1100, function (k) { go = Math.max(0.01, k); paint(); }, function () { fx.punch(st, 38, 62, 1.050); fx.boom(st, 'smoke', 38, 50, { n: 10 }); fx.boom(st, 'ember', 38, 70, { n: 24 }); }); } };
      }
    },
    // ------------------------------------------------------------------ one basket for one term: what is multiplied sticks together
    basket: {
      read: function (o, no) {
        var w = String(o.t || '').split(/\s+/).filter(Boolean), tok = [], sg = [], i, k = 0; if (w.length < 3 || w.length > 9) no('needs `t`: 3 to 9 things with spaces, such as "2 a + 5 b"');
        w.forEach(function (c, i) { if (/^[+−]$/.test(c)) { if (!i || !tok.length || sg[tok.length - 1]) no('has a sign in an odd place'); sg[tok.length - 1] = c; return; } if (!/^(\d{1,2}|[a-z]²?)$/.test(c)) no('has something that is no number and no letter: ' + c); tok.push({ c: c, at: i }); });
        if (sg[tok.length - 1]) no('ends with a sign'); var link = []; for (i = 0; i < tok.length - 1; i++) link.push(!sg[i]); k = 1 + link.filter(function (v) { return !v; }).length; if (k === tok.length) no('needs a term with more than one part'); if (k < 2) no('needs at least two terms');
        var e = '', terms = [], cur = ''; tok.forEach(function (q, i) { e += q.c; cur += q.c; if (sg[i]) e += ' ' + sg[i] + ' '; if (!link[i]) { terms.push(cur); cur = ''; } });
        var three = terms.some(function (t) { return t.replace(/\d+|[a-z]²?/g, '#').length > 2; }), lone = terms.some(function (t) { return /^[a-z]²?$/.test(t); });
        return { tok: tok, sg: sg, link: link, n: k, m: tok.length, len: w.length, e: e, terms: terms, sort: lone ? 'lone' : three ? 'long ' + k : 'count ' + k };
      },
      data: function (r) { return { on: r.tok.map(function () { return false; }), j: r.link.map(function () { return false; }) }; }, height: 113, action: 'Let go',
      say: function () { return 'Sweep a basket under everything that is one term. Then let go.'; },
      ask: function (r) { return 'Bedtime for the dough: ' + r.e + '. One basket for each term.'; },
      win: function (r) { var m = /−/.test(r.e) ? r.e.replace(/\s*−\s*/g, ' + −').split(' + ') : r.terms; return some(r.n, 'term') + ': ' + (r.n === 2 ? m.join(' and ') : m.slice(0, -1).join(', ') + ' and ' + m[r.n - 1]) + '.'; },
      why: function (r) { var t = r.terms.filter(function (q) { return !/^(\d+|[a-z]²?)$/.test(q); })[0]; return t + ' has no plus or minus inside. That means times. It sticks together: one term.'; },
      tell: function (r, d) { if (KIND.basket.trap(r, d)) return null; if (!d.on.every(Boolean)) return 'Every part needs a basket below it.'; return d.j.some(function (v, i) { return v && !r.link[i]; }) ? 'A plus or a minus starts a new term. New term, new basket.' : 'Some dough sticks together. No sign between means times.'; },
      how: function () { return ['Every basket holds one term.', { at: 1, say: 'Plus and minus hold the terms apart.' }]; },
      lesson: function (r) { var t = r.terms.filter(function (q) { return !/^(\d+|[a-z]²?)$/.test(q); })[0]; return [t + ' has no plus or minus inside. That means times. It sticks together.', 'So ' + t + ' is one term, in one basket.', 'Plus and minus start a new one. That makes ' + r.n + ' terms.']; },
      steps: function (r, slip) { var out = [], i; for (i = 0; i < r.m; i++) out.push({ tap: !slip && i && r.link[i - 1] ? 'j' + (i - 1) : 'k' + i }); return out; },
      check: function (r, d) { return d.on.every(Boolean) && r.link.every(function (v, i) { return v === d.j[i]; }); }, trap: function (r, d) { return d.on.every(Boolean) && !d.j.some(Boolean); }, ready: function (r, d) { return d.on.some(Boolean); },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, W = Math.min(13, 95 / r.len), x0 = 50 - (r.len - 1) / 2 * W, tx = function (i) { return x0 + r.tok[i].at * W; }, TY = 47, BY = 77, go = 0, stop = null, i, R = Math.min(5.600, W * 0.47), back = function () { if (stop) stop(); stop = null; go = 0; };
        var groups = function (j) { var g = [[0]], i; for (i = 1; i < r.m; i++) if (j[i - 1]) g[g.length - 1].push(i); else g.push([i]); return g; };
        var tog = function (i) { return function () { if (go) back(); d.on[i] = !d.on[i]; if (!d.on[i]) { d.j[i] = false; if (i) d.j[i - 1] = false; } d.moved = true; sound(d.on[i] ? 'pop' : 'tick'); }; }, joinIt = function (i) { return function () { if (go) back(); d.j[i] = !d.j[i]; if (d.j[i]) d.on[i] = d.on[i + 1] = true; d.moved = true; sound(d.j[i] ? 'ding' : 'tick'); }; };
        for (i = 0; i < r.m; i++) K.hot(X, 'k' + i, tx(i), TY, W, 14, 'A basket under ' + r.tok[i].c, tog(i)); for (i = 0; i < r.m - 1; i++) K.hot(X, 'j' + i, (tx(i) + tx(i + 1)) / 2, BY, 9.600, 9.600, 'One basket for ' + r.tok[i].c + ' and ' + r.tok[i + 1].c, joinIt(i));
        X.key('clear', 'Clear', 86, 22, false, 'Take all the baskets away', function () { if (go) back(); d.on = d.on.map(function () { return false; }); d.j = d.j.map(function () { return false; }); d.moved = true; sound('tick'); }, 4.400, 106, 10.500);
        // the finger: sweep from the first thing to the last. A tap puts one small basket there, or takes one away
        var from = -1, at0 = null, was = null, far = false, near = function (x) { var b = -1, m = W * 0.85, i; for (i = 0; i < r.m; i++) if (Math.abs(tx(i) - x) < m) { m = Math.abs(tx(i) - x); b = i; } return b; };
        var span = function (a, b) { var i, lo = Math.min(a, b), hi = Math.max(a, b); d.on = was.on.slice(); d.j = was.j.slice(); for (i = lo; i <= hi; i++) d.on[i] = true; for (i = lo; i < hi; i++) d.j[i] = true; if (lo) d.j[lo - 1] = false; if (hi < r.m - 1) d.j[hi] = false; d.moved = true; };
        var el = K.touch(st, { x: 1, y: 38, w: 98, h: 48, z: 12, relative: true, on: function () { return X.started() && !X.won(); }, start: function (p) { if (go) back(); at0 = p; from = near(p[0]); far = false; was = { on: d.on.slice(), j: d.j.slice() }; if (from < 0) K.nope(st, p[0], p[1]); }, value: function () { return NaN; },
          want: function (x) { if (from < 0) from = near(x); if (from < 0) return null; var to = near(x); if (to < 0 || (to === from && !far)) return null; if (far !== to) { far = to; span(from, to); sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } return null; } });
        if (el) el.addEventListener('pointerup', function () { if (from >= 0 && far === false && X.started() && !X.won()) { var id = 'k' + from, q; for (q = 0; q < r.m - 1; q++) if (at0[1] > 68 && Math.abs((tx(q) + tx(q + 1)) / 2 - at0[0]) < 3) id = 'j' + q; if (st.sprites[id]) st.sprites[id].el.click(); } from = -1; });
        var basket = function (a, b, y, turn, dim) { var x1 = tx(a) - W * 0.44, w = tx(b) + W * 0.44 - x1, g = P.grad(['#e0a55e', '#a8672d']), s = g.def, i, cx = x1 + w / 2; s += D.path('M' + x1 + ' ' + (y - 3) + 'h' + w + 'l-1.500 7q-' + (w / 2 - 1.500) + ' 2.400 -' + (w - 3) + ' 0z', g.url, 'stroke="#6e3f18" stroke-width=".5"'); for (i = 1; i < w / 3; i++) s += D.line(x1 + i * 3, y - 2, x1 + i * 3 - 0.5 + 0.4, y + 3.500, '#6e3f18', 0.3, 'opacity=".6"'); s += D.line(x1 + 1, y + 0.7, x1 + w - 1, y + 0.7, '#6e3f18', 0.3, 'opacity=".6"') + D.rect(x1 - 0.7, y - 4, w + 1.400, 2.300, '#f0c17f', 1.100, 'stroke="#6e3f18" stroke-width=".4"'); return '<g ' + (turn ? 'transform="rotate(' + turn + ' ' + cx.toFixed(1) + ' ' + y + ')"' : '') + (dim ? ' opacity="' + dim + '"' : '') + '>' + s + '</g>'; };
        var dough = function (g, dx, dy, turn, mood) {   // the lumps of one term, stuck together
          var s = '', i, cx = (tx(g[0]) + tx(g[g.length - 1])) / 2; for (i = 0; i < g.length - 1; i++) { var a = tx(g[i]), b = tx(g[i + 1]); s += D.path('M' + a + ' ' + (TY - R * 0.62) + 'Q' + (a + b) / 2 + ' ' + (TY - R * 0.15) + ' ' + b + ' ' + (TY - R * 0.62) + 'V' + (TY + R * 0.62) + 'Q' + (a + b) / 2 + ' ' + (TY + R * 0.25) + ' ' + a + ' ' + (TY + R * 0.62) + 'z', DOUGH, 'stroke="' + EDGE + '" stroke-width=".5"'); }
          g.forEach(function (i) { s += lump(tx(i), TY, R) + K.txt(tx(i), TY + 2.500, r.tok[i].c, 7, INK); }); if (mood) s += face(cx, TY - R - 0.8, 0.6, mood, null); return '<g transform="translate(' + dx.toFixed(2) + ' ' + dy.toFixed(2) + ') rotate(' + (turn || 0) + ' ' + cx.toFixed(1) + ' ' + TY + ')">' + s + '</g>';
        };
        var paint = function () {
          var s = '', i, help = X.help || X.demo || X.won(), k = go < 1 ? go * go : 1, terms = groups(r.link), beds = groups(d.j).filter(function (g) { return d.on[g[0]]; }), bedOf = {}, tilt = {}; beds.forEach(function (b, n) { b.forEach(function (i) { bedOf[i] = n; }); });
          s += D.rect(0, 31.500, 100, 2.200, '#6d7881', 1) + D.rect(0, 31.500, 100, 0.7, '#b8c2ca', 0.3); r.sg.forEach(function (c, i) { if (!c) return; var x = (tx(i) + tx(i + 1)) / 2; s += D.line(x, 33, x, TY - 4, '#b8c2ca', 0.6) + D.circ(x, TY, W * 0.36, '#ff7a59', 'stroke="#ffffff" stroke-width=".5"') + K.txt(x, TY + 2.200, c, 6.500, '#ffffff'); });
          var how = terms.map(function (g) { var seen = []; g.forEach(function (i) { if (bedOf[i] == null) { if (seen.indexOf(-1) < 0) seen.push(-1); } else if (seen.indexOf(bedOf[i]) < 0) seen.push(bedOf[i]); }); var b = seen.filter(function (v) { return v >= 0; }); return !b.length ? 'floor' : seen.length > 1 ? 'split' : beds[b[0]].length > g.length ? 'crowd' : 'nap'; });
          // the baskets on the shelf
          s += D.rect(0, 82.500, 100, 2.200, '#7b4d2e', 0.8) + D.rect(0, 84.700, 100, 0.8, 'rgba(0,0,0,.25)');
          beds.forEach(function (b, n) { var t = 0; if (go > 0.9) terms.forEach(function (g, q) { if (how[q] === 'split' && b.some(function (i) { return g.indexOf(i) >= 0; })) t = b[0] === g[0] || g.indexOf(b[0]) === 0 ? -24 : 24; }); tilt[n] = t; if (go <= 0.9 || t) s += basket(b[0], b[b.length - 1], BY + (t ? -1 : 0), t); });
          terms.forEach(function (g, q) {
            if (!go) { g.forEach(function (i) { s += D.line(tx(i), 33, tx(i), TY - R, '#e9d9b6', 0.5); }); if (help) s += dough(g, 0, 0, 0, null); else g.forEach(function (i) { s += dough([i], 0, 0, 0, null); }); return; }
            var h = how[q], drop = h === 'floor' ? 47 : h === 'split' ? 20.500 : 22; s += dough(g, h === 'crowd' && go >= 1 ? (q % 2 ? -1 : 1) * 2.400 : 0, drop * k, go >= 1 ? h === 'split' ? 9 : h === 'crowd' ? (q % 2 ? -13 : 13) : 0 : 0, go >= 1 ? (X.won() ? 'sleep' : h === 'nap' ? 'sleep' : 'wow') : 'wow');
          });
          if (go > 0.9) beds.forEach(function (b, n) { if (!tilt[n]) s += basket(b[0], b[b.length - 1], BY + 2, 0, 0.93); });
          if (go >= 1) terms.forEach(function (g, q) { if (how[q] === 'nap') s += K.txt(tx(g[g.length - 1]) + 4, BY - 14, 'z', 4, '#ffffff', 'middle', ' class="k-bob"'); });
          s += gerald(20, 111, 0.92, X.won() ? 'yay' : go >= 1 ? 'wow' : 'smug', X.pick()); s += D.rect(39, 100.500, 31, 10.500, '#0f2823', 2, 'stroke="#ffb347" stroke-width=".5"') + K.txt(54.500, 107.700, some(beds.length, 'basket'), 4.400, '#ffb347');
          V.set(s);
        };
        return { draw: paint,
          point: function () { if (go) return null; if (!X.help) return X.teach >= 1 && !d.moved ? [tx(0) + 3, TY + 12] : null; for (var i = 0; i < r.m; i++) { if (!d.on[i]) return [tx(i) + 2, TY + 7]; if (i < r.m - 1 && r.link[i] !== d.j[i]) return [(tx(i) + tx(i + 1)) / 2 + 2, BY + 5]; } return null; },
          miss: function () { var g = groups(r.link), split = g.some(function (q) { return q.length > 1 && q.slice(0, -1).some(function (i) { return !d.j[i]; }) && q.some(function (i) { return d.on[i]; }); }), none = !d.on.every(Boolean); X.say(none ? 'Somebody has no basket. Splat.' : split ? 'It sticks together and lands on the edge. Flour everywhere!' : 'Two terms in one basket. Nobody sleeps tonight.'); stop = tween(X, 700, function (k) { go = Math.max(0.01, k); paint(); }, function () { sound('chop'); fx.shake(st, 1); g.forEach(function (q) { fx.boom(st, 'dust', (tx(q[0]) + tx(q[q.length - 1])) / 2, 74, { n: 14, size: 1.300, colors: ['#ffffff', '#f6efe0'] }); }); }); X.later(6500, function () { back(); X.say(X.askFor()); }); },
          win: function () { X.say('Lights out. Gerald sings the lullaby himself.'); tween(X, 700, function (k) { go = Math.max(0.01, k); paint(); }, function () { fx.boom(st, 'star', 50, 60, { n: 18 }); fx.boom(st, 'dust', 50, 78, { n: 20, colors: ['#ffffff'] }); }); } };
      }
    }
  };

  S.shell.add('geraldrises', function (spec) {
    var of = function (G) { return KIND[G.r.kind]; };
    return K.build('geraldrises', spec, {
      picks: ['🎩', '👑', '🧢', '🎀', '🌵', '🕶️'], pickKey: 'wears', pickLabel: 'Gerald wears this', lines: ['Pick something for Gerald to wear.', 'Feed him flour. Tap 3 times.'], intro: 'Pick something for Gerald to wear. Then feed him.',
      host: '🍞', hostLabel: 'The night baker', emoji: '🍞', done: 'Closing time. Gerald locks up.', last: 'Last batch. On your own.', askSize: 3.900, cheerAt: [50, 30],
      read: function (o, nm) { var no = function (t) { fail('geraldrises', nm + ' ' + t); }, k = KIND[o.kind], r; if (!k) no('needs `kind`: tin or basket'); r = k.read(o, no); r.kind = o.kind; return r; },
      like: function (r) { return r.kind + ' ' + r.sort; },
      data: function (G) { return of(G).data(G.r); }, say: function (G) { return of(G).say(G.r); }, ask: function (G) { return of(G).ask(G.r); }, action: function (G) { return of(G).action; }, win: function (G) { return of(G).win(G.r); }, why: function (G) { return of(G).why(G.r); }, tell: function (G, d) { return of(G).tell(G.r, d); }, height: function (G) { return of(G).height; },
      how: function (G) { return of(G).how(G.r); }, lesson: function (G) { return of(G).lesson(G.r); }, steps: function (G, slip) { return of(G).steps(G.r, slip); }, check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready ? KIND[r.kind].ready(r, d) : d.moved; },
      scene: function (X) {
        var V = K.view(X, 0, 24, 100, 90, 3), H = KIND[X.r.kind].scene(X, V), win = H.win, draw = H.draw;
        // the warm-up: Gerald in his jar. Three spoons of flour and the lid is gone
        var toy = function (n) { return '<svg viewBox="-28 -52 56 58" style="pointer-events:none;width:100%;height:100%;overflow:visible">' + (n ? gerald(0, 0 - n * 7, 0.9 + n * 0.32, n > 1 ? 'yay' : 'smug', n > 1 ? X.pick() : null) : gerald(0, -2, 0.85, 'smug', null)) + D.path('M-15 -24v22q0 4 4 4h22q4 0 4 -4v-22', 'rgba(210,240,235,.28)', 'stroke="#d7efe9" stroke-width="1"') + D.rect(-16.500, -26, 33, 3, '#d7efe9', 1.500, 'opacity=".75"') + D.rect(-9, -13, 18, 8, '#fffaf0', 1) + K.txt(0, -7.300, 'Gerald', 4.600, INK) + '</svg>'; };
        X.play({ html: toy(0), w: 58, h: 60, x: 50, y: 70, label: 'Gerald in his jar', hand: [58, 84], onTap: function (k, sp) { if (k < 3) sp.set({ html: toy(k), w: 58, h: 60 }); sound('pop'); fx.boom(X.stage, 'dust', 50, 58, { n: 14 + k * 6, size: 1.300, colors: ['#ffffff', '#f6dfb0'] }); fx.punch(X.stage, 50, 70, 1.020 + k * 0.01); } });
        var V0 = K.view(X, 0, 24, 100, 90, 3, true); H.draw = function () { V0.set(X.step() === 0 ? gerald(50, 92, 2.300, 'smug', null) : ''); draw(); };
        H.win = function () { win(); if (X.solo) fx.finale(X, ['#ffb347', '#ff7a59', '#f6dfb0', '#ffffff']); };
        return H;
      }
    });
  });
})();
