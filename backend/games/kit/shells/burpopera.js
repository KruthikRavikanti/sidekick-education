/* Sidekick game shell: burpopera. Burp Opera: toads in bow ties give a burp concert under a golden chandelier. It sits on core.js, look.js, pieces.js.
   Two green burp clouds roll at each other. Just as loud: they meet in the middle and squeeze the mouse conductor up to the chandelier.
   Not as loud: the louder cloud rolls right over the other side and carries it out through the curtain.
     kind: 'crowd', num: '5,352', d: 5      two 5s in one number. Bop sits on the first, Bip on the second. Pull out a crowd of Bips, so many wide and
                                            so many deep, that burps as loud as Bop: 5,000 is 100 times 50. The two digits stand 1 or 2 places apart.
                    pair: ['72,000', '3,745'], d: 7      the same, with the 7s in two numbers that stand side by side
                                            trap: 10 when they are two places apart (always ten times), 1 when they are neighbors (the same digit, so the same)
     kind: 'seat', d: 3, from: -2, times: 100     Bip sits on 0.03. Carry Bop to the seat where he is 100 times as loud (3). from: the place as a power of ten,
                                            4 (ten thousands) to -3 (thousandths). times: 10, 100 or 1000.   trap: the very next seat, only 10 times (100 when times is 10)
     kind: 'baby', papa: 0.6                Papa burps 0.6. Pull soda bubbles up four straws, until the baby burps 1/10 as loud (0.06). Ten babies are as loud as Papa.
                                            trap: 0.5 (1/10 of it taken for 0.1 less)
     kind: 'baby', grandpa: 4               Papa is 1/10 as loud as Grandpa, the baby 1/10 as loud as Papa (0.04). trap: 3.8 (0.1 less, twice)
   papa and grandpa: 0.01 to 90, and the baby's number needs no more than 3 decimal places.
   Round keys: kind, num, d, from, times, papa, grandpa; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), hats (six emoji), hall ('red' | 'blue'), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#33203f', GOLD = '#f2b83a', HALL = 'red';
  var BIP = '#7fcf5a', BOP = '#4fb98a', PAPA = '#5a9e4b', GAS = '#c9ec6a', GAS2 = '#8fd4a0';
  var r3 = function (v) { return Math.round(v * 1000) / 1000; }, N = function (v) { return r3(v).toLocaleString('en-US', { maximumFractionDigits: 3 }); }, clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, ease = function (k) { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  var PLACE = { 3: 'thousands', 2: 'hundreds', 1: 'tens', 0: 'ones', '-1': 'tenths', '-2': 'hundredths', '-3': 'thousandths' }, TEN = function (e) { return e >= 0 ? Math.pow(10, e) : 1 / Math.pow(10, -e); };
  function film(X, fn) { var t0 = 0, dead = false; if (fx.calm) { fn(99); return function () {}; } var go = function (t) { if (dead || !X.stage.el.isConnected) return; if (!t0) t0 = t; if (!fn((t - t0) / 1000)) window.requestAnimationFrame(go); }; window.requestAnimationFrame(go); return function () { dead = true; }; }

  // ---- a toad in a bow tie. (x, y) is the middle of his bottom edge, w his width (about as tall). o: mood calm, full, burp, wow. tie, hat, papa (a mustache), baby (a pacifier curl)
  function toad(x, y, w, c, o) {
    o = o || {}; var m = o.mood || 'calm', full = m === 'full' ? 1 : 0, open = m === 'burp', dk = P.dark(c, 0.28), s = '', r = full ? 6.6 : 5;
    s += D.oval(-7.600, -1.300, 4, 1.700, dk) + D.oval(7.600, -1.300, 4, 1.700, dk) + D.path('M-10 -2Q-12 -14 0 -15T10 -2Q0 1.400 -10 -2z', c) + D.oval(0, -4, 6.600, 4, P.light(c, 0.550));
    s += D.circ(-5, -16, 3.700, c) + D.circ(5, -16, 3.700, c) + D.circ(-5, -16.300, 2.700, '#ffffff') + D.circ(5, -16.300, 2.700, '#ffffff');
    if (full) s += D.path('M-7.200 -16.300h4.400M2.800 -16.300h4.400', 'none', 'stroke="' + INK + '" stroke-width="1"'); else s += D.circ(-5 + (o.look || 0), -16, m === 'wow' ? 0.900 : 1.500, INK) + D.circ(5 + (o.look || 0), -16, m === 'wow' ? 0.900 : 1.500, INK);
    s += D.circ(-7, -9.600, 0.900, dk) + D.circ(7.600, -11, 0.700, dk);
    if (full) s += D.circ(-6.400, -9, r * 0.700, P.light(c, 0.300)) + D.circ(6.400, -9, r * 0.700, P.light(c, 0.300)) + D.line(-1.300, -9.500, 1.300, -9.500, INK, 0.900);
    else if (open) s += D.oval(0, -9.300, 4.600, 3.500, '#7a2440') + D.oval(0, -7.500, 2.700, 1.300, '#ff8fa8');
    else if (m === 'wow') s += D.oval(0, -9, 1.700, 2.100, '#7a2440'); else s += D.path('M-6.500 -10.500Q0 -6.600 6.500 -10.500', 'none', 'stroke="' + INK + '" stroke-width=".9"');
    if (o.papa) s += D.path('M0 -10.600q-1.800 -1.700 -5 .6q2.800 1.600 5 .3q2.200 1.300 5 -.3q-3.200 -2.300 -5 -.6z', '#6b4326');
    if (o.grandpa) s += D.path('M-3.500 -9q3.500 8 7 0z', '#ffffff') + D.circ(-5, -16.200, 3.200, 'none', 'stroke="' + GOLD + '" stroke-width=".7"') + D.circ(5, -16.200, 3.200, 'none', 'stroke="' + GOLD + '" stroke-width=".7"') + D.line(-1.800, -16.200, 1.800, -16.200, GOLD, 0.700);
    if (o.tie) s += D.path('M0 -3.600l-3.700 -2v4zM0 -3.600l3.700 -2v4z', o.tie) + D.circ(0, -3.600, 0.900, P.dark(o.tie, 0.250));
    if (o.baby) s += D.path('M0 -18.500q-1 -3 1.200 -3.400t1 1.800', 'none', 'stroke="' + dk + '" stroke-width=".9"');
    if (o.hat) s += D.pic(o.hat, 0, -21.500, 8.500);
    return '<g transform="translate(' + r3(x) + ' ' + r3(y) + ') scale(' + r3(w / 23) + ')' + (o.turn ? ' rotate(' + r3(o.turn) + ')' : '') + '" ' + (o.more || '') + '>' + s + '</g>';
  }
  // the mouse who conducts, on his little box
  function mouse(x, y, s, o) {
    o = o || {}; return '<g transform="translate(' + r3(x) + ' ' + r3(y) + ') scale(' + r3(s) + ') rotate(' + r3(o.turn || 0) + ')">' + D.path('M-2 -1.500q-5 1 -5 -3', 'none', 'stroke="#e6a5b0" stroke-width=".7"') + D.path('M-3.400 0Q-4 -7 0 -7.500T3.400 0z', '#2b2740') + D.path('M-1.300 -7L0 -2.500 1.300 -7z', '#ffffff') + D.circ(-2.900, -12.600, 2.100, '#b9b4c9') + D.circ(2.900, -12.600, 2.100, '#b9b4c9') + D.circ(-2.900, -12.600, 1.200, '#f3b7c4') + D.circ(2.900, -12.600, 1.200, '#f3b7c4') + D.oval(0, -9.600, 3.300, 2.900, '#cfcadd')
      + D.circ(-1.200, -10.200, o.wow ? 0.800 : 0.500, INK) + D.circ(1.200, -10.200, o.wow ? 0.800 : 0.500, INK) + D.circ(0, -8.900, 0.600, '#e6748c') + D.line(3, -4.500, 6.200, -8.500, '#cfcadd', 1.100) + D.line(6.200, -8.500, 8.600, -12, '#ffffff', 0.500) + D.line(-3, -4.500, -6, o.wow ? -8 : -3.500, '#cfcadd', 1.100) + '</g>';
  }
  var guests = function (X) { return (X.memo.come || []).map(function (e, i) { return D.pic(e, 7 + i * 8.5, 3.6, 6.4, 'class="k-bob" style="animation-delay:-' + i * 0.43 + 's"'); }).join('') + ((X.memo.come || []).length ? D.rect(2, 6.4, 3 + X.memo.come.length * 8.5, 1.3, GOLD, 0.6) : ''); };
  // puffs of burp between x0 and x1, from y0 to y1
  function puffs(x0, x1, y0, y1, c, t, wild) { var s = '', i, j, step = 5.2, n = Math.max(0, Math.ceil(Math.abs(x1 - x0) / step)), dir = x1 > x0 ? 1 : -1, m = Math.max(1, Math.round((y1 - y0) / 6)); if (Math.abs(x1 - x0) < 0.5) return ''; for (i = 0; i <= n; i++) for (j = 0; j <= m; j++) { var x = i === n ? x1 - dir * 2 : x0 + dir * i * step, y = y0 + (y1 - y0) * j / m, w = Math.sin(t * 5 + i * 1.7 + j * 2.3); s += D.circ(x, y + w * 0.8, (i === n ? 3.4 : 4.4) + w * 0.5 + (wild ? 1 : 0), (i + j) % 3 ? c : P.light(c, 0.35)); } return '<g opacity=".86">' + s + '</g>'; }
  // a crowd of Bips as dots of light: cols wide, bottom left at (x, y), one of them c wide
  function crowd(x, y, n, cols, c, o) {
    o = o || {}; var a = '', b = '', e = '', p = '', i, big = c > 2; for (i = 0; i < n; i++) { var cx = x + (i % cols + 0.5) * c, cy = y - (Math.floor(i / cols) + 0.42) * c, f = function (dx, dy) { return 'M' + (cx + dx * c).toFixed(2) + ' ' + (cy + dy * c).toFixed(2) + 'h.01'; }; a += f(0, 0.02); if (big) { b += f(-0.2, -0.3) + f(0.2, -0.3); e += f(-0.2, -0.32) + f(0.2, -0.32); p += o.open ? f(0, 0.05) : 'M' + (cx - 0.16 * c).toFixed(2) + ' ' + (cy + 0.02 * c).toFixed(2) + 'h' + (0.32 * c).toFixed(2); } }
    var ln = function (d, col, w) { return d ? D.path(d, 'none', 'stroke="' + col + '" stroke-width="' + (w * c).toFixed(2) + '"') : ''; };
    return ln(a, P.dark(o.c || BIP, 0.12), 0.86) + ln(a, o.c || BIP, 0.76) + ln(b, o.c || BIP, 0.4) + ln(b, '#ffffff', 0.3) + ln(e, INK, 0.15) + ln(p, o.open ? '#7a2440' : INK, o.open ? 0.32 : 0.09);
  }
  var chandelier = function (lit) { var s = D.line(50, 18, 50, 47.5, GOLD, 0.5) + (lit ? P.glow(50, 51, 15, '#fff2b0', 0.8) : ''); [-6, -3, 0, 3, 6].forEach(function (q) { s += D.line(50 + q, 49.600, 50 + q, 47.500 + Math.abs(q) * 0.200, '#fffaf0', 0.900) + D.circ(50 + q, 46.700 + Math.abs(q) * 0.200, 0.800, '#ffd45c'); }); return '<g transform="translate(0 6)">' + s + D.path('M42 49.500q8 5 16 0', 'none', 'stroke="' + GOLD + '" stroke-width="1.200"') + D.circ(50, 53, 1, '#d8f1ff') + '</g>'; };
  var curtain = function (x, y0, y1, w, k, t) { var s = '', n = 4, i, half = w / 2, on = half * (1 - k) + 1.6; [0, 1].forEach(function (side) { for (i = 0; i < n; i++) { var q = on / n, a = side ? x + w - (i + 1) * q : x + i * q; s += D.rect(a, y0, q + 0.15, y1 - y0, i % 2 ? '#a51f38' : '#c93350', 0.6); } }); return s + D.rect(x - 1, y0 - 2, w + 2, 3.4, GOLD, 1.4) + (t && k < 0.05 ? D.rect(x + half - 7, (y0 + y1) / 2 - 4.5, 14, 8, '#fff6dc', 2) + K.txt(x + half, (y0 + y1) / 2 + 1.500, t, 5.4, INK) : ''); };

  K.look('burpopera', { world: 'none|none|0||bell|-4', host: '🐸', fx: 'whoosh', face: function (mood) { return '<circle cx="50" cy="50" r="47" fill="#8f1f3d"/>' + toad(50, 84, 74, BIP, { mood: mood === 'oh' ? 'wow' : mood === 'yay' ? 'burp' : 'calm', tie: '#e8455f' }) + '<circle cx="50" cy="50" r="47" fill="none" stroke="#f2b83a" stroke-width="4"/>'; }, art: function (p) {
    var T = p.T, t = p.top, blue = HALL === 'blue', g = P.grad(blue ? ['#1c2a5e', '#33498f', '#6a78b8'] : ['#4a1030', '#7d1f3d', '#b8454f']), f = P.grad(['#d9a066', '#a86a3c']), s = g.def + f.def + D.rect(0, 0, 100, T, g.url), i, j, a = blue ? '#2b3f85' : '#8f2746', b = blue ? '#25356f' : '#7a1f3b';
    for (i = 0; i < 9; i++) for (j = 0; j < 7; j++) s += D.path('M' + (i * 12.5 + (j % 2) * 6) + ' ' + (t + 20 + j * 12) + 'q2.500 -3.500 0 -6q-2.500 2.500 0 6z', a, 'opacity=".8"');
    s += D.rect(0, t + 98, 100, T, f.url) + D.rect(0, t + 98, 100, 1.4, '#f0c48a'); for (i = 0; i < 8; i++) s += D.line(i * 14 + 3, t + 100, i * 15 - 2, T, '#8a5430', 0.4);
    for (i = 0; i < 6; i++) s += D.path('M0 0h' + (7 - i) + 'q-3 ' + (T * 0.45) + ' -1 ' + (t + 98) + 'h-' + (6 - i) + 'z', i % 2 ? b : a);
    return s + '<g transform="translate(100 0) scale(-1 1)">' + D.path('M0 0h6q-3 ' + (T * 0.45) + ' -1 ' + (t + 98) + 'h-5z', a) + D.path('M0 0h3q-1 ' + (T * 0.45) + ' 0 ' + (t + 98) + 'h-3z', b) + '</g>';
  } });

  // the number on golden seats. seats: [{t, twin: 'bip' | 'bop' | '', v}], commas and points are narrow
  function board(str, tw, y, o) {
    var list = str.split(''), w = list.map(function (c) { return /\d/.test(c) ? 12 : 4.5; }), sum = w.reduce(function (a, b) { return a + b; }, 0), x = 50 - sum / 2, s = '', k = -1, pos = {};
    list.forEach(function (c, i) { var mid = x + w[i] / 2, dig = /\d/.test(c); if (dig) { k += 1; var who = tw[0] === k ? 'bop' : tw[1] === k ? 'bip' : ''; if (who) pos[who] = mid; s += D.rect(x + 0.6, y, 10.8, 13, who ? GOLD : '#b98a5a', 2) + D.rect(x + 1.5, y + 0.9, 9, 11.2, who ? '#fffaf0' : '#ecdcc0', 1.4) + K.txt(mid, y + 10.300, c, 11, who ? INK : '#a08d7a'); } else s += K.txt(mid, y + 11.5, c, 11, '#fff3d0'); x += w[i]; });
    return { svg: s, pos: pos, x0: 50 - sum / 2, x1: 50 + sum / 2 };
  }
  // two numbers side by side, made smaller until they fit. at: which digit of each is the twin
  function board2(two, at, y) {
    var wide = function (c) { return /\d/.test(c) ? 12 : 4.5; }, all = two[0].split('').concat(two[1].split('')), f = Math.min(1, 86 / all.reduce(function (a, c) { return a + wide(c); }, 0)), sum = all.reduce(function (a, c) { return a + wide(c) * f; }, 8), x = 50 - sum / 2, s = '', pos = {}, top = y + 13 * (1 - f);
    two.forEach(function (str, j) { var k = -1; str.split('').forEach(function (c) { var w = wide(c) * f, mid = x + w / 2, dig = /\d/.test(c), who = ''; if (dig) { k += 1; if (k === at[j]) { who = j ? 'bip' : 'bop'; pos[who] = mid; } s += D.rect(x + 0.4, top, w - 0.8, 13 * f, who ? GOLD : '#b98a5a', 2 * f) + D.rect(x + 0.4 + 0.9 * f, top + 0.9 * f, w - 0.8 - 1.8 * f, 11.2 * f, who ? '#fffaf0' : '#ecdcc0', 1.4 * f) + K.txt(mid, top + 10.3 * f, c, 11 * f, who ? INK : '#a08d7a'); } else s += K.txt(mid, top + 11.5 * f, c, 11 * f, '#fff3d0'); x += w; }); x += 8; });
    return { svg: s, pos: pos };
  }
  var sign = function (x, y, t, c, size) { var w = String(t).length * (size || 4.6) * 0.62 + 4; x = clamp(x, w / 2 + 1, 99 - w / 2); return D.rect(x - w / 2, y - 3.4, w, 6.8, c || '#fff6dc', 2.2, 'stroke="' + GOLD + '" stroke-width=".6"') + K.txt(x, y + (size || 4.6) * 0.36, t, size || 4.6, INK); };

  // ---- the burp itself. a, b: how loud the left and the right side are. L and R draw the two sides, given how far they have been blown away (0 to 1)
  function concert(X, V, o) {
    var me = { run: null }, stop = null, st = X.stage, L = o.left, R = o.right;
    me.home = function () { if (stop) stop(); stop = null; me.run = null; };
    me.go = function (a, b, good) {
      me.home(); var same = Math.abs(a - b) < 1e-9, said = 0; me.run = { t: 0, a: a, b: b, same: same, open: 0 }; sound('tick');
      stop = film(X, function (t) {
        var q = me.run; q.t = t; q.open = ease((t - 0.1) / 0.5); q.mood = t < 0.9 ? 'full' : 'burp'; if (said < 1 && t > 0.9) { said = 1; sound('toot'); fx.shake(st, 0.6); }
        if (said < 2 && t > 1.7) { said = 2; if (same) { sound('ding'); fx.boom(st, 'spark', 50, 54, { n: 30, colors: ['#fff2b0', '#ffd45c', '#ffffff'] }); fx.boom(st, 'star', 50, 60, { n: 14 }); if (X.solo && good) fx.finale(X, [GOLD, GAS, '#ff7a90']); } else { sound('chop'); fx.shake(st, 1.2); fx.boom(st, 'smoke', a > b ? R : L, 76, { n: 22, size: 1.4, colors: ['#dff3a0', '#c9ec6a', '#ffffff'] }); } }
        q.meet = ease((t - 0.9) / 0.7); q.push = ease((t - 1.6) / 0.9); X.draw(); return t > 3.6;
      });
    };
    // the clouds and the mouse. y0, y1: the band they roll in, floor: where the mouse stands
    me.svg = function (y0, y1, floor, top) {
      var q = me.run, s = ''; if (!q) return mouse(50, floor, 1, {}) ; var f = 50; if (!q.same && q.push) f = 50 + (q.a > q.b ? 1 : -1) * q.push * 52;
      var fromL = L, fromR = R, xl = fromL + (50 - fromL) * q.meet, xr = fromR + (50 - fromR) * q.meet; if (q.push) { xl = f; xr = f; }
      if (q.t > 0.9) { if (q.same && q.push > 0.5) { var fade = 1 - ease((q.t - 2) / 0.9); if (fade > 0.02) s += '<g opacity="' + r3(fade) + '">' + puffs(fromL, xl, y0, y1, GAS, q.t) + puffs(fromR, xr, y0, y1, GAS2, q.t) + '</g>'; } else { var gone = 1 - ease((q.t - 2.7) / 0.7); if (gone > 0.02) s += '<g opacity="' + r3(gone) + '">' + (q.same || !q.push || q.a > q.b ? puffs(fromL, xl, y0, y1, GAS, q.t, q.push) : '') + (q.same || !q.push || q.b > q.a ? puffs(fromR, xr, y0, y1, GAS2, q.t, q.push) : '') + '</g>'; } }
      var mx = 50, my = floor, turn = 0; if (q.push) { if (q.same) { my = floor - (floor - top) * Math.sin(Math.min(1, q.push) * Math.PI / 2); turn = q.push * 720; } else { mx = 50 + (q.a > q.b ? 1 : -1) * q.push * 58; my = floor - Math.sin(q.push * Math.PI) * 26 - q.push * 10; turn = (q.a > q.b ? 1 : -1) * q.push * 500; } } return s + mouse(mx, my, 1, { wow: q.t > 0.9, turn: turn });
    };
    // how far a side has been carried off: 0 to 1
    me.off = function (side) { var q = me.run; if (!q || q.same || !q.push) return 0; return side === (q.a > q.b ? 'R' : 'L') ? ease((q.push - 0.25) / 0.75) : 0; };
    return me;
  }
  var away = function (body, off, dir) { return off ? '<g transform="translate(' + r3(dir * off * 62) + ' ' + r3(-Math.sin(off * Math.PI) * 14 - off * 6) + ') rotate(' + r3(dir * off * 30) + ')" style="transform-origin:' + (dir < 0 ? '22px 80px' : '78px 80px') + '">' + body + '</g>' : body; };
  var live = function (X) { return X.started() && !X.won(); };

  var CELL = 3.25, X0 = 3.5, FLOOR = 99, MAX = 12, RX = 58, RW = 39;
  var twoIn = function (num, d) { var g = num.replace(/[^\d.]/g, ''), dot = g.indexOf('.'), whole = dot < 0 ? g.length : dot, dig = g.replace('.', ''), out = []; dig.split('').forEach(function (c, i) { if (+c === d) out.push({ i: i, e: whole - 1 - i }); }); return out; };
  var look = function (q) { return q.mood === 'burp' ? (q.t < 2.6 ? 'burp' : 'calm') : 'full'; };
  // Bop as big as he is loud: his picture covers as much as `k` Bips, each c wide
  var bigBop = function (X, k, c, mood, off) { var w = clamp(Math.sqrt(k) * c * 1.12, 2, 41); return away(toad(RX + RW / 2, FLOOR, w, BOP, { mood: mood, tie: '#ffd45c', hat: w > 9 && w < (X.r.kind === 'seat' ? 20 : 40) ? X.pick() : null }), off, 1); };

  var KIND = {
    // ------------------------------------------------------------------ how many Bips are as loud as Bop?
    crowd: {
      height: 122, action: 'Burp!',
      read: function (o, no) { if (o.pair) { var two = o.pair, w = Array.isArray(two) && two.length === 2 && o.d > 0 ? two.map(function (t) { var hit = typeof t === 'string' && /^[\d,.]+$/.test(t) ? twoIn(t, o.d) : []; return hit.length === 1 ? hit[0] : null; }) : [], far = w[0] && w[1] ? w[0].e - w[1].e : 0; if (far < 1 || far > 2 || w[0].e > 4) no('needs `pair`, two texts like [\'72,000\', \'3,745\'], and `d`, a digit that is once in each, 1 or 2 places higher in the first'); return { pair: two, d: o.d, at: [w[0].i, w[1].i], big: r3(o.d * TEN(w[0].e)), small: r3(o.d * TEN(w[1].e)), e: [w[0].e, w[1].e], apart: far, ans: TEN(far), t: far === 2 ? 10 : 1, sort: 'crowd' }; } var q = typeof o.num === 'string' && /^[\d,.]+$/.test(o.num) && o.d > 0 ? twoIn(o.num, o.d) : []; if (q.length !== 2) no('needs `num`, a text like \'5,352\', and `d`, a digit that is in it exactly twice'); var gap = q[0].e - q[1].e; if (gap < 1 || gap > 2) no('needs the two digits 1 or 2 places apart'); return { num: o.num, d: o.d, at: [q[0].i, q[1].i], big: r3(o.d * TEN(q[0].e)), small: r3(o.d * TEN(q[1].e)), e: [q[0].e, q[1].e], apart: gap, ans: TEN(gap), t: gap === 2 ? 10 : 1, sort: 'crowd' }; },
      data: function () { return { c: 0, r: 1 }; }   /* nobody yet: so one Bip, the mistake of neighbors, is something a child has to call */,
      say: function () { return 'Pull the corner of the crowd: wider, and deeper.'; },
      ask: function (r) { return 'Bip and Bop both sit on a ' + r.d + '. How many Bips are as loud as one Bop?'; },
      win: function (r) { return N(r.big) + ' is ' + r.ans + ' times ' + N(r.small) + '.' + (r.apart === 2 ? ' Two seats: 10\u00a0×\u00a010.' : ' One seat: ten times.'); },
      why: function (r) { return r.apart === 2 ? 'One seat is ten times. Bop sits two seats up: ten times ten.' : 'Look at the seats. ' + N(r.big) + ' is not the same as ' + N(r.small) + '.'; },
      tell: function (r, d) { var n = d.c * d.r; if (n === r.t) return null; if (r.apart === 2 && n === 20) return 'That is ten and ten more. Bop needs ten times ten.'; return 'One seat to the left is ten times as loud. How many seats are there from Bip to Bop?'; },
      how: function () { return ['Pull the corner to call more Bips.', { at: 1, say: 'Every seat to the left is ten times as loud.' }]; },
      lesson: function (r) { return ['Bip burps ' + N(r.small) + '. One seat to the left is ten times as loud.', r.apart === 2 ? { at: 10, say: 'Ten Bips burp ' + N(r.small * 10) + '. But Bop is one more seat up.' } : { at: 10, say: 'Ten Bips burp ' + N(r.big) + '. That is Bop!' }].concat(r.apart === 2 ? [{ at: 19, say: 'So ten rows of ten: 100 Bips burp ' + N(r.big) + '.' }] : []); },
      steps: function (r, slip) { var n = slip ? r.t : r.ans; return n === 1 ? [{ tap: 'wide' }] : [{ tap: 'wide', times: 10 }].concat(n === 100 ? [{ tap: 'deep', times: 9 }] : []); },
      check: function (r, d) { return d.c * d.r === r.ans; }, trap: function (r, d) { return d.c * d.r === r.t; }, ready: function (r, d) { return d.c > 0; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, C = concert(X, V, { left: 42, right: 58 }), set = function (c, w) { c = clamp(c, 1, MAX); w = clamp(w, 1, MAX); if (c === d.c && w === d.r) return false; C.home(); d.c = c; d.r = w; d.moved = true; sound(w > 1 && c > 1 ? 'pop' : 'tick'); return true; };
        [['slim', '◀', 14, -1, 0, 'One less in each row'], ['wide', '▶', 38, 1, 0, 'One more in each row'], ['low', '▼', 62, 0, -1, 'One row less'], ['deep', '▲', 86, 0, 1, 'One more row']].forEach(function (q) { X.key(q[0], q[1], q[2], 21, false, q[5], function () { if ((!d.c && q[3] < 1) || !set(d.c + q[3], d.r + q[4])) sound('no'); }, 5, 113, 11.5); });
        K.touch(st, { x: 1, y: 54, w: 46, h: 48, z: 12, on: function () { return live(X); }, at: function () { return C.run ? null : [X0 + d.c * CELL + 3, FLOOR - d.r * CELL - 3]; }, value: function () { return d.c * 100 + d.r; }, want: function (x, y) { return clamp(Math.round((x - X0) / CELL + 0.15), 1, MAX) * 100 + clamp(Math.round((FLOOR - y) / CELL + 0.15), 1, MAX); }, set: function (v) { if (set(Math.floor(v / 100), v % 100)) { X.say(X.askFor()); X.draw(); st.changed(); } } });
        return {
          draw: function () {
            var q = C.run, n = d.c * d.r, B = r.pair ? board2(r.pair, r.at, 34) : board(r.num, r.at, 34, {}), help = X.help || X.demo || X.won(), s = chandelier(q && q.same && q.push > 0.3), open = q ? q.open : 0; s += B.svg;
            s += toad(B.pos.bop, 35, 9, BOP, { tie: '#ffd45c', look: 0.6 }) + toad(B.pos.bip, 35, 9, BIP, { tie: '#e8455f', look: -0.6 });
            if (help) s += sign(B.pos.bop - (B.pos.bip - B.pos.bop < 16 ? 4 : 0), 50.5, N(r.big)) + sign(B.pos.bip + (B.pos.bip - B.pos.bop < 16 ? 4 : 0), 50.5, N(r.small));
            // Bop waits in his own box until the burp. He is as big as he is loud
            s += D.rect(RX - 1, 58, RW + 2, FLOOR - 57, '#2a1228', 1.5) + (open > 0.02 && !C.off('R') ? bigBop(X, r.ans, CELL, look(q), 0) : '') + curtain(RX - 1, 58, FLOOR, RW + 2, open, 'Bop');
            if (!q) for (var i = 0; i < MAX * MAX; i++) if (i % MAX >= d.c || i / MAX >= d.r) s += D.circ(X0 + (i % MAX + 0.5) * CELL, FLOOR - (Math.floor(i / MAX) + 0.42) * CELL, 0.4, '#ffd9a0', 'opacity=".32"'); var bips = away(crowd(X0, FLOOR, n, d.c, CELL, { open: q && q.t > 0.9 && q.t < 2.6 }), C.off('L'), -1), offL = C.off('L'), offR = C.off('R'); if (!offL) s += bips; if (!q) s += D.rect(X0 - 0.6, FLOOR - d.r * CELL - 0.6, d.c * CELL + 1.2, d.r * CELL + 0.8, 'none', 1.2, 'stroke="#fff6dc" stroke-width=".5" stroke-dasharray="1.6 1.2"');
            s += D.rect(X0 - 1, FLOOR, 41, 1.6, GOLD, 0.8) + (C.off('L') ? '' : sign(X0 + 27, 103.4, n + ' ' + (n === 1 ? 'Bip' : 'Bips'), '#ffffff', 5)) + D.rect(46, FLOOR - 2, 8, 3.6, '#6b3f28', 0.8);
            V.set(s + C.svg(66, 94, FLOOR - 2, 72) + (offL && offL < 1 ? bips : '') + (offR && offR < 1 ? bigBop(X, r.ans, CELL, 'wow', offR) : ''));
          },
          point: function () { if (X.help || X.demo) { if (d.c * d.r === r.ans) return null; return d.c < 10 ? [40, 119] : d.c > 10 ? [16, 119] : d.r < r.ans / 10 ? [88, 119] : [64, 119]; } return X.teach && !d.moved ? [X0 + CELL + 4, FLOOR - CELL + 1] : null; },
          miss: function () { var n = d.c * d.r; C.go(n, r.ans); X.say(n < r.ans ? (n === 1 ? 'One Bip burps ' : n + ' Bips burp ') + N(n * r.small) + '. Bop burps ' + N(r.big) + '. Whoosh!' : n + ' Bips burp ' + N(n * r.small) + '. Poor Bop only burps ' + N(r.big) + '!'); X.later(6500, function () { C.home(); X.say(X.askFor()); }); },
          win: function () { C.go(r.ans, r.ans, true); }
        };
      }
    },
    // ------------------------------------------------------------------ which seat makes Bop 100 times as loud as Bip?
    seat: {
      height: 122, action: 'Burp!',
      read: function (o, no) { var k = { 10: 1, 100: 2, 1000: 3 }[o.times], a = o.from; if (!k || !(a >= -3 && a <= 3 && a % 1 === 0) || a + k > 4 || (a + k > 3 && a < -2) || !(o.d >= 1 && o.d <= 9)) no('needs `d` (1 to 9), `from` (3 to -3, and nothing over ten thousands) and `times` (10, 100 or 1000) with a seat that far to the left'); var t = k === 1 ? a + 2 : a + 1, hi = Math.max(a + k, t, 3); if (hi > 4 || a < hi - 6) no('has no seat for the slip'); return { d: o.d, from: a, times: o.times, to: a + k, t: t, hi: hi, small: r3(o.d * TEN(a)), big: r3(o.d * TEN(a + k)), sort: 'seat ' + (k > 2 ? 3 : k) }; },
      data: function () { return { e: null }; },
      say: function () { return 'Carry Bop up to a seat.'; },
      ask: function (r) { return 'Bip burps ' + N(r.small) + '. Seat Bop so he is ' + N(r.times) + ' times as loud!'; },
      win: function (r) { return N(r.big) + ' is ' + N(r.times) + ' times ' + N(r.small) + '.'; },
      why: function (r) { return r.times === 10 ? 'That is two seats up, 100 times as loud.' : 'The next seat is only 10 times as loud. ' + N(r.times) + ' is ' + (r.times === 100 ? '10 × 10.' : '10 × 10 × 10.'); },
      tell: function (r, d) { return d.e === r.t ? null : d.e < r.from ? 'Seats to the right are quieter. Louder is to the left.' : 'Count the seats from Bip: 10 times, then 10 times that, and so on.'; },
      how: function () { return ['Every seat to the left is ten times as loud.', { at: 1, say: 'Carry Bop to his seat.' }]; },
      lesson: function (r) { var k = r.to - r.from; return ['One seat to the left is ten times: ' + N(r.small * 10) + '.', k > 1 ? 'Two seats: ten times ten, so 100 times.' : 'Just one seat for ten times.', { at: 1, say: (k > 2 ? 'Three seats: 1,000 times. ' : '') + 'Bop sits on ' + N(r.big) + '.' }]; },
      steps: function (r, slip) { return [{ drag: 'bop', to: 's' + (r.hi - (slip ? r.t : r.to)) }]; },
      check: function (r, d) { return d.e === r.to; }, trap: function (r, d) { return d.e === r.t; }, ready: function (r, d) { return d.e != null; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, C = concert(X, V, { left: 42, right: 58 }), sx = function (i) { return 8 + i * 14; }, zs = [], big = r.times === 1000, c = big ? 1.05 : 3.25;
        for (var i = 0; i < 7; i++) if (r.hi - i !== r.from) (function (i) { zs.push(st.zone({ id: 's' + i, x: sx(i) - 6.6, y: 25, w: 13.2, h: 22, look: 'ghost', capacity: 1, layout: 'row', align: 'center', pad: 0, showLabel: false, z: 6, accepts: 'toad', label: 'Seat for ' + (PLACE[r.hi - i] || 'ten thousands'), onDrop: function (sp) { sp.pop(); sound('pop'); } })); zs[zs.length - 1].el.style.opacity = 0; zs[zs.length - 1].e = r.hi - i; })(i);
        var pit = st.zone({ id: 'pit', x: 38, y: 104, w: 24, h: 17, look: 'ghost', capacity: 1, layout: 'free', pad: 0, showLabel: false, z: 6, accepts: 'toad', label: 'The floor' }); pit.el.style.opacity = 0;
        var sp = X.g(st.sprite({ id: 'bop', html: '<svg viewBox="-13 -27 26 29" style="width:100%;height:100%;overflow:visible">' + toad(0, 0, 23, BOP, { tie: '#ffd45c', hat: X.pick() }) + '</svg>', w: 13, h: 14.5, x: 50, y: 112.5, z: 15, drag: true, zone: 'pit', kind: 'toad', label: 'Bop, the toad' }));
        st.on('change', function () { if (!live(X)) return; var z = zs.filter(function (q) { return q.count; })[0], e = z ? z.e : null; if (e === d.e) return; C.home(); d.e = e; d.moved = e != null; X.say(X.askFor()); X.draw(); });
        return {
          draw: function () {
            var q = C.run, s = '', i, help = X.help || X.demo || X.won(), open = q ? q.open : 0, k = d.e == null ? 1 : TEN(d.e - r.from);
            s += D.rect(1, 42.6, 98, 16, '#b8792f', 2) + D.rect(1, 42.6, 98, 1.6, '#ffdc8a', 0.8);
            for (i = 0; i < 7; i++) { var e = r.hi - i, x = sx(i), on = e === d.e || e === r.from; s += D.rect(x - 6, 44.6, 12, 8.4, on ? '#fffaf0' : '#e9cf9c', 1.6) + (on ? K.txt(x, 51.7, r.d, 8, INK) : '') + K.txt(x, 57, N(TEN(e)), e > 3 ? 3.1 : e === 3 || e === -3 ? 3.5 : 3.8, '#3b1d10'); }
            s += D.circ(sx(r.hi) + 7, 52, 1.3, '#fffaf0') + toad(sx(r.hi - r.from), 43, 11.5, BIP, { tie: '#e8455f' });
            if (help && d.e != null) { var near = Math.abs(d.e - r.from) === 1 ? (d.e > r.from ? -2.5 : 2.5) : 0; s += sign(sx(r.hi - d.e) + near, 62.3, N(r3(r.d * TEN(d.e)))) + sign(sx(r.hi - r.from) - near, 62.3, N(r.small)); }
            s += D.rect(RX - 1, 66, RW + 2, FLOOR - 65, '#2a1228', 1.5); if (open > 0.02 && !C.off('R')) s += bigBop(X, k, c, look(q), 0); s += curtain(RX - 1, 66, FLOOR, RW + 2, open, 'Bop');
            var offL = C.off('L'), offR = C.off('R'), bips = away(crowd(X0, FLOOR, r.times, big ? 36 : 10, c, { open: q && q.t > 0.9 && q.t < 2.6 }), offL, -1); if (!offL) s += bips;
            s += D.rect(X0 - 1.5, FLOOR, 41, 1.6, GOLD, 0.8) + (C.off('L') ? '' : sign(X0 + 14, 105, N(r.times) + ' Bips', '#ffffff', 5)) + D.rect(46, FLOOR - 2, 8, 3.6, '#6b3f28', 0.8);
            if (!X.won() && d.e == null) s += D.oval(50, 119.6, 10, 1.6, 'rgba(30,10,30,.3)'); V.set(s + C.svg(72, 95, FLOOR - 2, 80) + (offL && offL < 1 ? bips : '') + (offR && offR < 1 ? bigBop(X, k, c, 'wow', offR) : ''));
          },
          point: function () { if (X.help || X.demo) return d.e === r.to ? null : d.e == null ? [54, 118] : [sx(r.hi - r.to) + 3, 42]; return X.teach && d.e == null ? [54, 118] : null; },
          miss: function () { var k = TEN(d.e - r.from); C.go(r.times, k); X.say(k < r.times ? 'There Bop burps ' + N(r.d * TEN(d.e)) + '. ' + N(r.times) + ' Bips blow him away!' : 'There he burps ' + N(r.d * TEN(d.e)) + '. That blows all the Bips away!'); X.later(6500, function () { C.home(); X.say(X.askFor()); }); },
          win: function () { C.go(1, 1, true); }
        };
      }
    },
    // ------------------------------------------------------------------ 1/10 as loud: soda bubbles for the baby
    baby: {
      height: 122, action: 'Burp!',
      read: function (o, no) { var g = o.grandpa, top = g || o.papa, papa = g ? g / 10 : o.papa, m = function (v) { return Math.round(v * 1000); }, a = m(papa / 10); if (!(top >= 0.01 && top <= 90) || Math.abs(papa * 100 - a) > 1e-6) no('needs `papa` or `grandpa`: 0.01 to 90, and a tenth of it with at most 3 decimal places'); var t = m(top) - (g ? 200 : 100), hi = Math.max(a, t) >= 10000 ? 1 : 0, u = [1000 * TEN(hi), 100 * TEN(hi), 10 * TEN(hi), 1 * TEN(hi)]; if (t <= 0 || t === a) no('is too small for the slip'); if (a % u[3] || t % u[3]) no('needs more than four straws'); return { papa: r3(papa), grandpa: g || 0, top: top, a: a, t: t, u: u, sort: g ? 'grandpa' : papa < 1 ? 'papa' : 'papa' }; },
      data: function () { return { s: [0, 0, 0, 0] }; },
      say: function () { return 'Pull soda bubbles up the straws. Pull down to let some out.'; },
      ask: function (r) { return r.grandpa ? 'Grandpa burps ' + N(r.grandpa) + '. Papa is {1/10} as loud. Baby is {1/10} as loud as Papa!' : 'Papa burps ' + N(r.papa) + '. The baby must burp {1/10} as loud. Fill him up!'; },
      win: function (r) { return r.grandpa ? '{1/10} of ' + N(r.grandpa) + ' is ' + N(r.papa) + '. {1/10} of that is ' + N(r.a / 1000) + '.' : '{1/10} of ' + N(r.papa) + ' is ' + N(r.a / 1000) + '.'; },
      why: function (r) { return r.grandpa ? 'You took 0.1 away two times. {1/10} of a burp is one of ten equal parts.' : N(r.t / 1000) + ' is 0.1 less than ' + N(r.papa) + '. {1/10} of it is one of ten equal parts.'; },
      tell: function (r, d) { var v = total(r, d); return v === r.t ? null : v * 10 === r.a ? 'One place too far to the right. Now he only squeaks.' : v === r.a * 10 ? 'That is as loud as Papa. We want {1/10} of it.' : 'Move each digit one place to the right. That is {1/10} of it.'; },
      how: function (r) { return ['Ten babies must be just as loud as Papa.', { at: 1, say: 'So each digit moves one place to the right.' }]; },
      lesson: function (r) { var ds = String(r.a / 1000).replace(/[^\d]/g, '').replace(/^0+/, ''), last = N(r.a / 1000); return (r.grandpa ? ['Papa is {1/10} of ' + N(r.grandpa) + '. Each digit moves one place right: ' + N(r.papa) + '.'] : ['Ten babies together are as loud as Papa: ' + N(r.papa) + '.']).concat([{ at: 1, say: 'One place to the right again: ' + last + '.' }].map(function (q) { return r.grandpa ? q : { at: 1, say: 'Each digit moves one place right: ' + N(r.papa) + ' becomes ' + last + '.' }; })).concat([{ at: Math.max(1, ds.split('').reduce(function (a, b) { return a + +b; }, 0)), say: '10 babies with ' + last + ' burp ' + N(r.papa) + '. Just like Papa!' }]); },
      steps: function (r, slip) { var v = slip ? r.t : r.a, out = []; r.u.forEach(function (u, i) { var k = Math.floor(v / u + 1e-9); v -= k * u; if (k) out.push({ tap: 'q' + i, times: k }); }); return out; },
      check: function (r, d) { return total(r, d) === r.a; }, trap: function (r, d) { return total(r, d) === r.t; }, ready: function (r, d) { return total(r, d) > 0; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, C = concert(X, V, { left: r.grandpa ? 39.5 : 33, right: 62 }), sx = function (i) { return 14 + i * 24; }, SB = 101.5, SH = 3.35, COL = ['#ff7a90', '#ffb347', '#8fd4ff', '#d6b3ff'], SIZE = [1.75, 1.45, 1.15, 0.85];
        var F2 = 66;   // the floor of the stage. Papa stands on the left and the baby on the right, so the left cloud is Papa's
        var set = function (i, v) { v = clamp(v, 0, 9); if (v === d.s[i]) return false; C.home(); d.s[i] = v; d.moved = true; sound('pop'); return true; };
        r.u.forEach(function (u, i) { X.key('q' + i, N(u / 1000), sx(i), 20, false, 'One bubble of ' + N(u / 1000), function () { if (d.s[i] > 8) { sound('no'); X.say('Nine is the most for one straw. Pull down to let some out.'); return; } set(i, d.s[i] + 1); }, 5, 113, 11.5); });
        K.touch(st, { x: 2, y: 68.5, w: 96, h: 37, z: 12, on: function () { return live(X); }, start: function (p) { st.__straw = clamp(Math.round((p[0] - 14) / 24), 0, 3); }, value: function () { var i = st.__straw || 0; return i * 10 + d.s[i]; }, want: function (x, y) { return (st.__straw || 0) * 10 + clamp(Math.round((SB - y) / SH + 0.3), 0, 9); }, set: function (v) { if (set(Math.floor(v / 10), v % 10)) { X.say(X.askFor()); X.draw(); st.changed(); } } });
        return {
          draw: function () {
            var q = C.run, s = '', i, j, v = total(r, d) / 1000, help = X.help || X.demo || X.won(), m = q ? (q.mood === 'burp' && q.t < 2.6 ? 'burp' : q.mood === 'full' ? 'full' : 'calm') : 'calm', offP = C.off('L'), offB = C.off('R'), pants = offP > 0.08;
            // a stage of its own above the soda bar
            s += D.rect(0, F2 - 0.4, 100, 3, '#d9a066') + D.rect(0, F2 - 0.4, 100, 0.8, '#ffdc8a');
            if (r.grandpa) s += toad(12, F2, 19, '#6f8f5a', { grandpa: true, tie: '#5b6bd0', mood: q && !q.same && q.push > 0.3 ? 'wow' : 'calm', look: 0.8 }) + sign(12, 43.5, N(r.grandpa), '#ffffff', 6);
            var px = r.grandpa ? 31 : 17, pw = r.grandpa ? 15 : 24; var dad = away(toad(px, F2, pw, PAPA, { papa: true, tie: '#e8455f', mood: offP ? 'wow' : m, hat: r.grandpa ? null : X.pick(), look: 0.8 }), offP, -1); if (!offP) s += dad;
            if (!offP) { if (!r.grandpa) s += sign(17, 32.8, N(r.papa), '#ffffff', 7); else if (q || help) s += sign(33, 45.5, N(r.papa), '#ffffff', 5); else s += D.rect(28.5, 40.5, 9, 9, '#ffffff', 2, 'stroke="' + GOLD + '" stroke-width=".6"') + D.frac(33, 44.7, 1, 10, 3.4, INK); }
            if (pants) s += '<g transform="translate(' + px + ' ' + (F2 - 7 + Math.min(1, q.push) * 2) + ') rotate(-8)">' + D.path('M-7 -4h14l1.200 9h-6l-2.200 -4.500l-2.200 4.500h-6z', '#ffffff', 'stroke="#e8455f" stroke-width=".6"') + [[-4, -1], [0, -2], [4, -1], [-5, 2.500], [5, 2.500]].map(function (p) { return D.circ(p[0], p[1], 0.900, '#e8455f'); }).join('') + '</g>';
            // the baby, and at the burp his nine brothers
            var ten = q ? ease(q.t / 0.6) : X.won() ? 1 : 0, fam = ''; if (ten > 0.05) for (i = 9; i > 0; i--) fam += toad(66 + (i % 5) * 7.4, F2 - Math.floor(i / 5) * 9.5 * 1, 8 * ten, BIP, { baby: true, mood: m, look: -0.8 }); var bw = 15 - 7 * ten; fam += toad(82 - 16 * ten, F2, bw, BIP, { baby: true, mood: m, tie: '#ffd45c', look: -0.8 }); fam = away(fam, offB, 1); if (!offB) s += fam;
            if (!offB) s += sign(ten > 0.5 ? 82 : 82, ten > 0.5 ? 41 : 43.5, (ten > 0.5 ? '10 × ' : '') + N(v), '#ffffff', ten > 0.5 ? 5 : 6);
            if (!q || !(q.push > 0.2)) s += D.rect(46, F2 - 1.6, 8, 2.6, '#6b3f28', 0.8);
            s += C.svg(47, 62, F2 - 1.6, 47) + (offP && offP < 1 ? dad : '') + (offB && offB < 1 ? fam : '');
            // the soda bar: four straws, up to nine bubbles in each
            s += D.rect(1.5, 69.5, 97, 36.5, '#fff6e2', 3, 'stroke="' + GOLD + '" stroke-width=".8"'); for (i = 0; i < 4; i++) { var x = sx(i); s += D.rect(x - 3.6, 70.8, 7.2, 34, '#eafaff', 3.4, 'stroke="#9ccbe0" stroke-width=".6"') + D.rect(x - 2.6, 72, 1, 31, '#ffffff', 0.5); for (j = 0; j < 9; j++) if (j < d.s[i]) s += D.circ(x, SB + 0.8 - (j + 0.1) * SH - 0.6, SIZE[i] * 0.98, COL[i], 'stroke="' + P.dark(COL[i], 0.25) + '" stroke-width=".4"') + D.circ(x - SIZE[i] * 0.3, SB - 0.1 - (j + 0.1) * SH - SIZE[i] * 0.3, SIZE[i] * 0.26, '#ffffff'); else s += D.line(x - 1, SB + 0.2 - j * SH, x + 1, SB + 0.2 - j * SH, '#b9dcea', 0.4); if (d.s[i]) s += K.txt(x + 8, SB - d.s[i] * SH + 3.500, d.s[i], 5, INK); }
            V.set(s);
          },
          point: function () { if (!X.help && !X.demo) return null; var v = r.a, i, k; for (i = 0; i < 4; i++) { k = Math.floor(v / r.u[i] + 1e-9); v -= k * r.u[i]; if (d.s[i] !== k) return d.s[i] > k ? [sx(i) + 3, SB - k * SH + 5] : [sx(i) + 3, 119]; } return null; },
          miss: function () { var v = total(r, d); C.go(r.papa * 1000, v * 10); X.say(v > r.a ? 'Ten babies burp ' + N(v / 100) + '. That blows Papa right out of his pants!' : 'Ten babies only burp ' + N(v / 100) + '. Papa blows them away!'); X.later(6500, function () { C.home(); X.say(X.askFor()); }); },
          win: function () { C.go(1, 1, true); }
        };
      }
    }
  };
  function total(r, d) { return d.s.reduce(function (s, k, i) { return s + k * r.u[i]; }, 0); }

  S.shell.add('burpopera', function (spec) {
    var of = function (G) { return KIND[G.r.kind]; }; HALL = spec.hall || 'red';
    return K.build('burpopera', spec, {
      picks: ['🎩', '👑', '🎀', '🌻', '🎓', '🍓'], pickKey: 'hats', pickLabel: 'Wear this tonight', lines: ['Pick a hat for the big night.', 'He drank soda. Tap his tummy 3 times!'], intro: 'Pick a hat. Then tap the tummy 3 times.',
      host: '🐸', hostLabel: 'A toad in a bow tie', emoji: '🐸', done: 'Bravo! What a concert!', last: 'Last song of the night.', askSize: 4.1, cheerAt: [50, 30],
      read: function (o, nm) { var no = function (t) { fail('burpopera', nm + ' ' + t); }, k = KIND[o.kind], r; if (!k) no('needs `kind`: ' + Object.keys(KIND).join(', ')); r = k.read(o, no); r.kind = o.kind; return r; }, like: function (r) { return r.sort; },
      data: function (G) { return of(G).data(G.r); }, say: function (G) { return of(G).say(G.r); }, ask: function (G) { return of(G).ask(G.r); }, action: function (G) { return of(G).action; }, win: function (G) { return of(G).win(G.r); }, why: function (G) { return of(G).why(G.r); }, tell: function (G, d) { return of(G).tell(G.r, d); }, height: function (G) { return of(G).height; },
      how: function (G) { return of(G).how(G.r); }, lesson: function (G) { return of(G).lesson(G.r); }, steps: function (G, slip) { return of(G).steps(G.r, slip); }, check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready(r, d); },
      scene: function (X) {
        var V0 = K.view(X, 0, 0, 100, 122, 3, true), V = K.view(X, 0, 24, 100, 98, 3), H = KIND[X.r.kind].scene(X, V), draw = H.draw, win = H.win;
        var toy = function (n) { return '<svg viewBox="-26 -46 52 52" style="pointer-events:none;width:100%;height:100%;overflow:visible"><g class="' + (n ? 'k-shake' : 'k-bob') + '">' + toad(0, 0, [36, 40, 45, 38][n], BOP, { mood: n === 3 ? 'burp' : n ? 'full' : 'calm', tie: '#ffd45c', hat: X.pick() }) + '</g></svg>'; };
        X.play({ html: toy(0), w: 62, h: 62, x: 50, y: 68, label: 'The toad and his tummy', hand: [58, 82], onTap: function (n, sp) { sp.set({ html: toy(n), w: 62, h: 62 }); sound(n < 3 ? 'pop' : 'toot'); fx.boom(X.stage, 'bubble', 50, 60, { n: 8 + n * 6 }); if (n === 3) { fx.boom(X.stage, 'smoke', 50, 62, { n: 26, size: 1.6, colors: ['#dff3a0', '#c9ec6a', '#ffffff'] }); fx.shake(X.stage, 1.2); } } });
        H.picked = function () { var s = X.stage.sprites.play; if (s) s.set({ html: toy(0), w: 62, h: 62 }); };
        H.draw = function () { V0.set(guests(X) + (X.step() === 0 ? toad(50, 92, 44, BOP, { tie: '#ffd45c' }) : '')); draw(); };
        H.win = function () { win(); if (!X.demo) X.memo.come = (X.memo.come || []).concat([['🦊', '🐷', '🦉', '🐰', '🐨'][(X.memo.come || []).length % 5]]).slice(0, 5); };
        return H;
      }
    });
  });
})();
