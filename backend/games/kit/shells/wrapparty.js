/* Sidekick game shell: wrapparty. Wrap Party: the mummies of a small pyramid get dressed for a dance. It sits on core.js, look.js, pieces.js.
   Two jobs, two pictures:
     kind: 'dress', card: 'Subtract 4 from 20.', on: '20', off: '4', rolls: [4, 20]
                                a sum told in words. Drop linen rolls on Mimi and she spins into them, one stripe for each. Drop rolls on the plate of Morris the moth
                                and he eats that many off her. The papyrus writes down what the hands did: 20 − 4. The trap makes itself, 4 − 20: Mimi puts on 4, Morris
                                wants 20, so she spins on in her duck pajamas and drills through the floor
       on, off                  '20', '4 × 5' (drop the 5 four times, or the 4 five times), '2 + 5' or '2 × 4 + 3'. At most 50 stripes on Mimi (over 30 they are thinner)
       then: 2                  "then multiply by 2": drop the 2 on the coffin and 2 dancers come out, dressed the same: (9 − 3) × 2
       heard: true              the words already come in the order you write them (twice 9, then subtract 5). The trap is turned round all the same
     kind: 'mirror', sum: [1846, 615], who: ['mimi', 'cat'], op: '× 3'            3 × (1,846 + 615), and nobody adds. Rub the panes of a fun house mirror awake, then slide
                                the size: what stands in front of a pane that is awake grows. The trap wakes only the pane of the first number: Mimi is a giant, her cat
                                is not. Then a strip of linen shows how often 1,846 + 615 really fits
       op                       '× 2' to '× 4', '÷ 2' to '÷ 4'            turn: true     writes the brackets first: (1,846 + 615) × 3. ÷ always does
       only: 0                  no brackets: 3 × 1,846 + 615, only that one grows. The trap wakes every pane
   Round keys: kind and the keys above; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), hats (six emoji for Mimi), hall ('night': the hall of mirrors), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#3a2342', NIGHT = false, serial = 0, MAX = 50, FULL = 39.900;   // the linen reaches up to her chin: 30 stripes, or 50 thinner ones
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, com = function (n) { return String(n).replace(/\B(?=(\d{3})+$)/g, ','); }, sum = function (l) { return l.reduce(function (a, b) { return a + b; }, 0); }, f2 = function (v) { return Math.round(v * 100) / 100; };
  var tween = function (X, ms, fn, then) { var t0 = 0; if (fx.calm) { fn(1); if (then) then(); return; } var go = function (t) { if (!X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(go); else if (then) then(); }; window.requestAnimationFrame(go); };

  // ---- Mimi. (x, y) is the floor under her feet, she is 57 tall at s 1. wraps: how many stripes of linen she wears, from the feet up. o: turn (radians), mood, hat, arms (up)
  var girth = function (t) { return 7.200 + 2.900 * Math.sin(Math.min(1, t * 1.150) * 2.650) + 1.200 * t; };
  var mimi = function (x, y, s, wraps, o) {
    o = o || {}; var a = o.turn || 0, c = Math.cos(a), n = Math.sin(a), wow = o.mood === 'wow', yay = o.mood === 'yay', g = P.grad(['#e8b7c4', '#ffd9e2', '#f7a8bd', '#d97f9b'], 'flat'), l = P.grad(['#c9b184', '#fff8e4', '#f6e7c3', '#bfa673'], 'flat'), h = P.grad(['#fffbee', '#f3e3bd', '#c4ab78'], 'ball'), t = g.def + l.def + h.def, i, k, w, pts = [], back = [];
    t += D.oval(0, 0.400, 11, 1.900, 'rgba(30,12,40,.28)');
    for (i = 0; i <= 10; i++) { k = i / 10; pts.push([girth(k), -k * 40.500]); back.unshift([-girth(k), -k * 40.500]); }
    t += D.poly(pts.concat(back), g.url, 'stroke="#c96f8d" stroke-width=".5"');
    // duck pajamas: the ducks go round with her
    for (i = 0; i < 9; i++) { k = a + i * 2.400; if (Math.cos(k) > 0.150) t += D.pic('🦆', Math.sin(k) * girth(i / 9) * 0.800, -5 - i * 4, 5.800 * Math.cos(k) + 0.800); }
    var cap = o.cap || 30, BAND = FULL / cap; if (wraps < cap && c > 0) t += D.circ(n * 7, -34, 0.700, '#ffffff', 'stroke="#c96f8d" stroke-width=".3"') + D.circ(n * 7.500, -29, 0.700, '#ffffff', 'stroke="#c96f8d" stroke-width=".3"');
    // arms
    [-1, 1].forEach(function (q) { t += D.path('M' + q * 8.500 + ' -36q' + q * 6 + ' ' + (yay || o.arms ? '-2 ' + q * 7 + ' -12' : '3 ' + q * 6 + ' 11'), 'none', 'stroke="' + (wraps >= cap * 0.860 ? '#ead9b0' : '#f7a8bd') + '" stroke-width="4"') + D.circ(q * (yay || o.arms ? 15.500 : 14.500), yay || o.arms ? -48.500 : -24.500, 2.300, '#fff3d6'); });
    // the linen: one stripe for every one
    for (i = 0; i < Math.floor(wraps + 1e-6); i++) { k = (i + 0.500) / cap; w = girth(k) + 1.100; t += D.path('M' + f2(-w) + ' ' + f2(-i * BAND - 0.100) + 'q' + f2(w) + ' ' + 1.300 + ' ' + f2(2 * w) + ' 0v' + f2(-BAND + 0.050) + 'q' + f2(-w) + ' 1.300 ' + f2(-2 * w) + ' 0z', l.url, 'stroke="#a88c56" stroke-width=".28"'); }
    if (wraps > 0.500 && c > -0.300) t += D.path('M' + f2(n * 8) + ' ' + f2(-wraps * BAND + 1) + 'q3 1 2.500 4.500l1.800 .4', 'none', 'stroke="#fff8e4" stroke-width="1.300"');
    // the head is always wrapped, and the eyes go round with her
    t += D.circ(0, -48.500, 8.600, h.url, 'stroke="#a88c56" stroke-width=".4"'); [-4.800, -2, 1.800, 4.600].forEach(function (q, j) { t += D.path('M' + f2(-Math.sqrt(73 - q * q)) + ' ' + (-48.500 + q) + 'q' + f2(Math.sqrt(73 - q * q)) + ' ' + (j % 2 ? 2 : -1.500) + ' ' + f2(2 * Math.sqrt(73 - q * q)) + ' 0', 'none', 'stroke="#b99c64" stroke-width=".4"'); });
    if (c > 0.050) { t += '<g transform="translate(' + f2(n * 6) + ' -48.500) scale(' + f2(Math.max(0.200, c)) + ' 1)">' + D.rect(-6.800, -4.200, 13.600, 7.400, '#4a2b4f', 3.600);
      [-3.200, 3.200].forEach(function (e) { t += yay ? D.path('M' + (e - 1.900) + ' .4q1.900 -3 3.800 0', 'none', 'stroke="#ffffff" stroke-width="1.100"') : D.circ(e, -0.500, 2.700, '#ffffff') + D.circ(e + 0.300, wow ? -0.500 : -0.200, wow ? 0.900 : 1.500, '#2a1230') + D.circ(e - 0.300, -1, 0.500, '#ffffff'); });
      t += (wow ? D.oval(0, 5.300, 1.300, 1.500, '#7a2b4c') : D.path('M-2.200 4.700q2.200 2.400 4.400 0', yay ? '#7a2b4c' : 'none', 'stroke="#7a2b4c" stroke-width=".8"')) + D.circ(-6.300, 3.600, 1.200, '#ff9fb5', 'opacity=".8"') + D.circ(6.300, 3.600, 1.200, '#ff9fb5', 'opacity=".8"') + '</g>'; }
    if (o.hat) t += D.pic(o.hat, n * 1.500, -58.500, 9.500);
    return P.at(x, y, s, t, o.more);
  };
  // ---- her cat and her mouse, wrapped too. 30 tall at s 1
  var cat = function (x, y, s, mood, mouse) {
    var fur = mouse ? '#b9a7d6' : '#ff9f56', dk = P.dark(fur, 0.300), h = P.grad(['#fffbee', '#f3e3bd', '#c4ab78'], 'ball'), t = h.def, wow = mood === 'wow', yay = mood === 'yay', i;
    t += D.oval(0, 0.300, 10, 1.400, 'rgba(30,12,40,.28)') + D.path(mouse ? 'M8 -2q9 1 8 -8q-.5 -4 3 -5' : 'M8 -3q9 0 7.500 -9q-1 -5 3.500 -7', 'none', 'stroke="' + (mouse ? '#f3b6c8' : fur) + '" stroke-width="' + (mouse ? 1.300 : 3) + '"') + D.path('M-8.500 0q-2 -15 8.500 -16t8.500 16z', h.url, 'stroke="#a88c56" stroke-width=".4"');
    for (i = 0; i < 4; i++) t += D.path('M' + (-8.500 + i * 0.600) + ' ' + (-3 - i * 3) + 'q' + (8.500 - i * 0.600) + ' 2.500 ' + (17 - i * 1.200) + ' ' + (i % 2 ? 0.800 : -0.800), 'none', 'stroke="#b99c64" stroke-width=".5"');
    t += D.oval(-4, -0.900, 2.600, 1.500, fur) + D.oval(4, -0.900, 2.600, 1.500, fur);
    if (mouse) t += D.circ(-7.500, -26, 5, fur) + D.circ(7.500, -26, 5, fur) + D.circ(-7.500, -26, 3, '#f3b6c8') + D.circ(7.500, -26, 3, '#f3b6c8'); else t += D.poly([[-8.500, -20], [-8, -30], [-1.500, -26]], fur) + D.poly([[8.500, -20], [8, -30], [1.500, -26]], fur) + D.poly([[-7.300, -23], [-7, -28], [-3.500, -25.500]], '#ffc9d6') + D.poly([[7.300, -23], [7, -28], [3.500, -25.500]], '#ffc9d6');
    t += D.oval(0, -19, 9.500, 8, fur) + D.path('M-9.200 -21.500q9 -3.500 18.400 0l-.8 -2.600q-8.400 -4.600 -16.800 0z', '#f6e7c3', 'stroke="#b99c64" stroke-width=".4"') + D.path('M-9 -14.600q9 3.200 18 0l-1.600 2.200q-7.400 2.600 -14.800 0z', '#f6e7c3', 'stroke="#b99c64" stroke-width=".4"');
    [-3.700, 3.700].forEach(function (e) { t += yay ? D.path('M' + (e - 1.700) + ' -18.500q1.700 -2.800 3.400 0', 'none', 'stroke="' + INK + '" stroke-width="1"') : D.circ(e, -19, 2.300, '#ffffff') + (mouse ? D.circ(e, -18.800, 1.300, INK) : D.oval(e, -19, wow ? 0.700 : 1, 1.900, INK)); });
    t += D.poly([[-1.100, -16.700], [1.100, -16.700], [0, -15.500]], '#d8577a') + (wow ? D.circ(0, -13.900, 0.900, '#7a2b4c') : '') + [-1, 1].map(function (q) { return D.line(q * 6, -16.500, q * 12, -17.500, dk, 0.350) + D.line(q * 6, -15.500, q * 12, -14.800, dk, 0.350); }).join('');
    return P.at(x, y, s, t);
  };
  // anybody, h tall, feet at (x, y)
  var body = function (who, x, y, h, o) { return who === 'mimi' ? mimi(x, y, h / 57, 30, o) : cat(x, y, h / 30, o && o.mood, who === 'mouse'); }, TALL = { mimi: 1, cat: 1, mouse: 1 }, WIDE = { mimi: 0.450, cat: 0.780, mouse: 0.780 }, TONE = { mimi: '#f6e7c3', cat: '#ff9f56', mouse: '#b9a7d6' };

  // ---- Morris the moth: fluffy, polite, always hungry. (x, y) is the floor, 40 tall. fat 0 to 1
  var moth = function (x, y, s, mood, fat) {
    fat = fat || 0; var b = P.grad(['#fff6e2', '#e9d2a8', '#b08a5c'], 'ball'), w = P.grad(['#d7b3f2', '#a77bd1', '#7a4fae']), t = b.def + w.def, r = 8.500 + fat * 4.500, wow = mood === 'wow', i;
    t += D.oval(0, 0.300, r + 2, 1.700, 'rgba(30,12,40,.28)');
    [-1, 1].forEach(function (q) { t += '<g class="k-shake" style="animation-duration:' + (mood === 'eat' ? '.25s' : '2.6s') + '">' + D.path('M' + q * 5 + ' -20q' + q * 5 + ' -17 ' + q * 15 + ' -13q' + q * 5 + ' 9 ' + -q * 3 + ' 16q' + q * 3 + ' 9 ' + -q * 6 + ' 9q' + -q * 6 + ' -4 ' + -q * 6 + ' -12z', w.url, 'stroke="#5f3a8e" stroke-width=".6"') + D.circ(q * 14.500, -26.500, 3, '#ffe27a') + D.circ(q * 14.500, -26.500, 1.500, '#5f3a8e') + D.circ(q * 11.500, -13, 1.700, '#ffc9e0') + '</g>'; });
    t += D.oval(0, -10.500, r, 10.500, b.url); for (i = 0; i < 7; i++) t += D.path('M' + f2(-r * 0.600 + i * r * 0.200) + ' ' + (-5 - (i * 5) % 9) + 'q.8 1.600 1.600 0', 'none', 'stroke="#a9834f" stroke-width=".5"');
    t += D.oval(-3.500, -0.500, 2.500, 1.200, '#8a6238') + D.oval(3.500, -0.500, 2.500, 1.200, '#8a6238') + D.circ(0, -26, 7.800, b.url) + D.circ(-5.800, -21.700, 2.500, '#fff6e2') + D.circ(5.800, -21.700, 2.500, '#fff6e2') + D.circ(0, -20.800, 2.900, '#fff6e2');
    [-1, 1].forEach(function (q) { t += '<g transform="translate(' + q * 2.500 + ' -32.500) rotate(' + q * 42 + ')">' + D.path('M0 0q-3.600 -5 0 -11.500q3.600 6.500 0 11.500z', '#f7dfae', 'stroke="#b08a5c" stroke-width=".5"') + D.line(0, 0, 0, -10.500, '#b08a5c', 0.400) + [-3, -5, -7].map(function (z) { return D.path('M-1.300 ' + (z - 1) + 'L0 ' + z + 'L1.300 ' + (z - 1), 'none', 'stroke="#b08a5c" stroke-width=".35"'); }).join('') + '</g>'; t += mood === 'yay' ? D.path('M' + (q * 3.300 - 1.900) + ' -26q1.900 -3 3.800 0', 'none', 'stroke="' + INK + '" stroke-width="1"') : D.circ(q * 3.300, -27, 2.900, '#ffffff') + D.circ(q * 3.300 - 0.600, wow ? -27 : -26.500, wow ? 0.900 : 1.600, INK) + D.circ(q * 3.300 - 1.100, -27.600, 0.550, '#ffffff'); });
    t += mood === 'eat' || wow ? D.oval(-0.300, -21.800, 1.800, 1.700, '#7a2b4c') : D.path('M-1.900 -22.300q1.900 1.900 3.800 0', 'none', 'stroke="#7a2b4c" stroke-width=".8"');
    t += D.path('M-5.500 -18.500q5.500 3 11 0l-1.500 8.500q-4 2.500 -8 0z', '#ffffff', 'stroke="#d9486e" stroke-width=".6"') + D.pic('🎀', 0, -17.500, 4.600);
    return P.at(x, y, s, t);
  };
  // a roll of linen from its side, a thing to pick up. num on it
  var roll = function (num) { var g = P.grad(['#fffdf3', '#f3e3bd', '#cdb27c']), t = g.def; t += D.oval(0, 6.500, 8.600, 1, 'rgba(30,12,40,.3)') + D.path('M4 6.300q8 .5 6 -3', 'none', 'stroke="#f3e3bd" stroke-width="1.800"') + D.rect(-8, -6.200, 16, 12.600, g.url, 2.200, 'stroke="#a88c56" stroke-width=".5"'); [-3.900, -1.600, 0.700, 3, 5].forEach(function (y) { t += D.path('M-7.800 ' + y + 'q8 1.300 15.600 0', 'none', 'stroke="#c7ac74" stroke-width=".35"'); }); t += D.oval(-8, 0.100, 1.900, 6.200, '#fff8e4', 'stroke="#a88c56" stroke-width=".4"') + D.oval(-8, 0.100, 0.800, 3, 'none', 'stroke="#a88c56" stroke-width=".4"'); return t + '<g style="paint-order:stroke" stroke="#fff8e4" stroke-width="1.600" stroke-linejoin="round">' + K.txt(1, 3.300, num, 9.500, INK) + '</g>'; };
  var coffin = function (x, y, s, open) { var g = P.grad(['#2f8f9d', '#5cc6cf', '#247684'], 'flat'), t = g.def, sh = [[-6, 0], [6, 0], [8.500, -21], [5.500, -31], [-5.500, -31], [-8.500, -21]]; t += D.oval(0, 0.300, 9, 1.500, 'rgba(30,12,40,.3)') + D.poly(sh, open ? '#2a1638' : g.url, 'stroke="#f2c14e" stroke-width="1.200"'); if (!open) t += D.circ(0, -24, 4.300, '#ffe3b8', 'stroke="#f2c14e" stroke-width=".8"') + D.path('M-4.600 -23q-1 -7.500 4.600 -7.500t4.600 7.500l-1.600 0q0 -4 -3 -4t-3 4z', '#33337a') + D.path('M-2.500 -23.700q.9 -.9 1.800 0M.7 -23.700q.9 -.9 1.800 0M-1 -21.700q1 .9 2 0', 'none', 'stroke="' + INK + '" stroke-width=".6"') + D.line(-5.500, -15, 5.500, -15, '#f2c14e', 0.900) + D.line(-5, -4, 5, -4, '#f2c14e', 0.900); return P.at(x, y, s, t); };

  K.look('wrapparty', { world: 'none|none|0||pluck|2', host: '🎀', fx: 'whoosh',
    face: function (mood) { serial += 1; return '<clipPath id="wpf' + serial + '"><circle cx="50" cy="50" r="47"/></clipPath><circle cx="50" cy="50" r="47" fill="' + (NIGHT ? '#5b3f95' : '#ffcf87') + '"/><g clip-path="url(#wpf' + serial + ')">' + P.at(0, 0, 1, mimi(50, 218, 3.300, 30, { mood: mood === 'yay' ? 'yay' : mood === 'oh' ? 'wow' : '' })) + '</g><circle cx="50" cy="50" r="47" fill="none" stroke="#ffffff" stroke-width="4"/>'; },
    art: function (p) {
      var T = p.T, t = p.top, g = P.grad(NIGHT ? ['#2b1b52', '#4a2f7d', '#3a2468'] : ['#f6b765', '#ffd593', '#f3b264']), fl = P.grad(NIGHT ? ['#6d4aa0', '#4a2f7d'] : ['#c9803c', '#a5602b']), s = g.def + fl.def + D.rect(0, 0, 100, T, g.url), i, j, line = NIGHT ? 'rgba(255,255,255,.07)' : 'rgba(150,80,20,.20)';
      for (j = 0; j < 13; j++) { s += D.line(0, j * 9, 100, j * 9, line, 0.500); for (i = 0; i < 7; i++) s += D.line(i * 17 + (j % 2) * 8.500, j * 9, i * 17 + (j % 2) * 8.500, j * 9 + 9, line, 0.500); }
      var fy = t + (NIGHT ? 61 : 73); s += D.rect(0, fy, 100, T, fl.url) + D.rect(0, fy, 100, 1.200, NIGHT ? '#a98be0' : '#ffe0a3');
      for (i = 0; i < 6; i++) s += D.line(50 + (i - 2.500) * 16, fy + 1.200, 50 + (i - 2.500) * 34, T, 'rgba(255,240,210,.16)', 0.500);
      // a garland of toilet rolls and paper, and the disco ball
      s += D.path('M-2 ' + (t - 4) + 'q26 9 52 1t52 -1', 'none', 'stroke="#fff8e4" stroke-width="1.600"') + p.pic('🪩', NIGHT ? 21 : 50, t + (NIGHT ? 14 : 1), 9); return s;
    } });

  // ---- what the hands did, as a sum: [5, 5, 5, 5] is 4 × 5, [2, 5] is 2 + 5, [8, 7, 8, 7] is 2 × (8 + 7)
  var write = function (list) {
    var v = [], n = [], same; list.forEach(function (x) { var i = v.indexOf(x); if (i < 0) { v.push(x); n.push(1); } else n[i] += 1; }); same = v.length > 1 && n[0] > 1 && n.every(function (k) { return k === n[0]; });
    if (same) return { t: n[0] + ' × (' + v.join(' + ') + ')', many: false, op: true }; return { t: v.map(function (x, i) { return n[i] > 1 ? n[i] + ' × ' + x : String(x); }).join(' + '), many: v.length > 1, op: v.length > 1 || n[0] > 1 };
  };
  var papyrus = function (d) { var a = write(d.a), b = write(d.b), t = d.b.length ? (d.a.length ? a.t : '...') + ' − ' + (b.many ? '(' + b.t + ')' : b.t) : a.t; return d.m > 1 && t ? (d.b.length || a.op ? '(' + t + ')' : t) + ' × ' + d.m : t; };
  // '2 × 4 + 3' becomes the rolls [4, 4, 3]
  var parts = function (t) { var out = []; String(t).split('+').forEach(function (q) { var m = /^\s*(?:(\d+)\s*×\s*)?(\d+)\s*$/.exec(q), k; if (!m) { out = null; return; } for (k = 0; out && k < +(m[1] || 1); k++) out.push(+m[2]); }); return out; };

  var KIND = {
    // ------------------------------------------------------------------ words to a sum: what is on her first, and what comes off
    dress: {
      read: function (o, no) {
        var on = parts(o.on), off = parts(o.off), rolls = o.rolls; if (!on || !off) no('needs `on` and `off`, like "20", "4 × 5" or "2 + 5"'); if (typeof o.card !== 'string') no('needs `card`, the words'); var A = sum(on), B = sum(off), m = o.then || 1; if (A <= B || A > MAX) no('needs `on` bigger than `off` and at most ' + MAX); if (!int(m, 1, 4)) no('can only copy her 2 to 4 times');
        if (!Array.isArray(rolls) || rolls.length < 2 || rolls.length > 5 || !rolls.every(function (v) { return int(v, 2, MAX); }) || !on.concat(off, m > 1 ? [m] : []).every(function (v) { return rolls.indexOf(v) >= 0; })) no('needs `rolls`, 2 to 5 different numbers with every number of the sum');
        var wrap = function (q) { return /\+/.test(q) ? '(' + q + ')' : q; }, t = o.on + ' − ' + wrap(o.off); return { cap: Math.max(A, B) > 30 ? 50 : 30, card: o.card, on: on, off: off, A: A, B: B, m: m, rolls: rolls, text: m > 1 ? '(' + t + ') × ' + m : t, onT: o.on, offT: o.off, heard: !!o.heard, sort: o.heard ? 'heard' : m > 1 ? 'then' : /\+/.test(o.off) ? 'sum' : /×/.test(o.on + o.off) ? 'group' : 'from' };
      },
      data: function () { return { a: [], b: [], m: 1 }; }, action: 'Showtime!',
      say: 'Drop a roll on Mimi: she puts it on. Give one to Morris: he eats it off her.', ask: function (r) { return r.card; },
      win: function (r) { return r.text + '. ' + (r.m > 1 ? 'First dress her, in the brackets. Then ' + r.m + ' of those.' : 'The ' + r.onT + ' was there first, and ' + (/[+×]/.test(r.offT) ? 'all of ' : '') + r.offT + ' came off.'); },
      why: function (r) { return r.heard ? 'Here the words start with what she puts on: ' + r.onT + '. Then the ' + r.offT + ' comes off.' : 'The ' + r.offT + ' comes off something. What has to be on her first?'; },
      tell: function (r, d) {
        var A = sum(d.a), B = sum(d.b); if (A === r.B && B === r.A) return null; if (A === r.A && B === r.B) return d.m === r.m ? null : r.m > 1 ? 'She looks just right! But the card says how many times, too.' : 'She looks just right! But how many dancers did the card ask for?';
        var q = /^(\d+) × (\d+)$/.exec(r.onT); if (q && d.a.length === 2 && d.a.indexOf(+q[1]) >= 0 && d.a.indexOf(+q[2]) >= 0) return 'That is ' + d.a.join(' + ') + '. For ' + r.onT + ', roll the ' + q[2] + ' on ' + q[1] + ' times.';
        if (A !== r.A && A !== r.B) return 'She put on ' + papyrus({ a: d.a, b: [], m: 1 }) + '. Look at the card again.'; return 'Morris ate ' + papyrus({ a: d.b, b: [], m: 1 }) + '. What does the card take away?';
      },
      how: function () { return ['Drop rolls on Mimi. She spins them on.', { at: 1, say: 'What Morris gets, he eats off her again.' }]; },
      lesson: function (r) { var k = r.on.length; return [{ at: 0, say: 'What is there first? ' + r.onT + '. That goes on Mimi.' }, { at: k, say: 'What comes off it? ' + r.offT + '. That is for Morris.' }].concat(r.m > 1 ? [{ at: k + r.off.length, say: 'Then ' + r.m + ' dancers like that: × ' + r.m + '.' }] : [{ at: k + r.off.length, say: 'So we write ' + r.text + '.' }]); },
      steps: function (r, slip) { var on = slip ? r.off : r.on, off = slip ? r.on : r.off, at = function (v) { return 'n' + r.rolls.indexOf(v); }; return on.map(function (v) { return { drag: at(v), to: 'her' }; }).concat(off.map(function (v) { return { drag: at(v), to: 'plate' }; }), r.m > 1 ? [{ drag: at(r.m), to: 'box' }] : []); },
      check: function (r, d) { return sum(d.a) === r.A && sum(d.b) === r.B && d.m === r.m; }, trap: function (r, d) { return sum(d.a) === r.B && sum(d.b) === r.A; }, ready: function (r, d) { return d.a.length > 0 && d.b.length > 0; },
      height: 121, scene: function (X, V) { return dress(X, V); }
    },
    // ------------------------------------------------------------------ a sum nobody adds: which numbers does the number outside work on?
    mirror: {
      read: function (o, no) {
        var v = o.sum, m = /^([×÷]) ?([2-4])$/.exec(String(o.op || '')), who = o.who || ['mimi', 'cat', 'mouse'].slice(0, (v || []).length); if (!Array.isArray(v) || v.length < 2 || v.length > 3 || !v.every(function (x) { return int(x, 20, 9999); })) no('needs `sum`, 2 or 3 numbers from 20 to 9,999'); if (!m) no('needs `op`, "× 2" to "× 4" or "÷ 2" to "÷ 4"');
        if (who.length !== v.length || !who.every(function (w) { return TALL[w]; })) no('needs `who`, one of mimi, cat, mouse for each number'); var big = Math.max.apply(null, v); if (Math.min.apply(null, v) < big * 0.120) no('needs numbers that are not too far apart, or somebody is too small to see');
        var one = o.only != null, k = +m[2], w = m[1] === '÷', all = v.map(function (x, i) { return i; }), on = one ? [o.only] : all, t = v.map(com), txt; if (one && !int(o.only, 0, v.length - 1)) no('`only` is the place of one number');
        txt = one ? t.map(function (x, i) { return i !== o.only ? x : w ? x + ' ÷ ' + k : k + ' × ' + x; }).join(' + ') : w || o.turn ? '(' + t.join(' + ') + ') ' + m[1] + ' ' + k : k + ' × (' + t.join(' + ') + ')';
        return { v: v, who: who, op: m[1], k: k, f: w ? -(k - 1) : k - 1, on: on, one: one, text: txt, plain: t.join(' + '), near: w || o.turn ? v.length - 1 : 0, sort: one ? 'only' : v.length > 2 ? 'three' : w ? 'small' : 'big' };
      },
      data: function (r) { return { on: r.v.map(function () { return 0; }), f: 0 }; }, action: 'Step out!',
      say: 'Rub the glass awake. Then slide the size. What is awake grows or shrinks.', ask: 'How big is this? Show it in the mirror. No adding!',
      win: function (r) { return r.one ? 'No brackets: only ' + com(r.v[r.on[0]]) + ' is ' + size(r) + '. The rest stays.' : 'All of it is ' + size(r) + ' as ' + r.plain + '. We never added!'; },
      why: function (r) { return r.one ? 'No brackets here. The ' + r.op + ' ' + r.k + ' belongs to one number only.' : 'The brackets hold ' + r.plain + ' together. The ' + r.op + ' ' + r.k + ' is for all of it.'; },
      tell: function (r, d) { var n = sum(d.on); if (KIND.mirror.trap(r, d)) return null; if (!n) return 'The glass is still asleep. Rub it first.'; if (d.f !== r.f) return !d.f ? 'Nobody changed. What does ' + r.op + ' ' + r.k + ' do?' : 'You made them ' + size({ op: d.f > 0 ? '×' : '÷', k: Math.abs(d.f) + 1 }) + '. The card says ' + r.op + ' ' + r.k + '.'; return 'Look at the card. Who belongs to the ' + r.op + ' ' + r.k + '?'; },
      how: function () { return ['Rub a pane of glass, and it wakes up.', { at: 1, say: 'Slide the size. Only glass that is awake grows.' }]; },
      lesson: function (r) { return r.one ? ['There are no brackets on this card.', { at: 1, say: 'So ' + r.op + ' ' + r.k + ' is only for the ' + com(r.v[r.on[0]]) + '.' }, { at: 2, say: 'The other one stays as it is.' }] : ['The brackets tie ' + r.plain + ' together.', { at: 1, say: 'So everybody in there gets ' + r.op + ' ' + r.k + '.' }, { at: r.on.length + 1, say: 'All of it is ' + size(r) + '. We did not add.' }]; },
      steps: function (r, slip) { var on = slip ? (r.one ? r.v.map(function (x, i) { return i; }) : [r.near]) : r.on; return on.map(function (i) { return { tap: 'g' + i }; }).concat([{ tap: 's' + (r.f + 3) }]); },
      check: function (r, d) { return d.f === r.f && d.on.every(function (q, i) { return !!q === (r.on.indexOf(i) >= 0); }); },
      trap: function (r, d) { var n = sum(d.on); return d.f === r.f && (r.one ? n === d.on.length : n > 0 && n < d.on.length); }, ready: function (r, d) { return d.moved; },
      height: 121, scene: function (X, V) { return mirror(X, V); }
    }
  };
  var size = function (r) { return r.op === '×' ? (r.k === 2 ? 'twice as big' : r.k + ' times as big') : r.k === 2 ? 'half as big' : 'one ' + ['third', 'fourth'][r.k - 3] + ' as big'; };

  // ==================================================================== getting dressed
  function dress(X, V) {
    var r = X.r, d = X.d, st = X.stage, FY = 100, HX = 47, run = 0, seen = 0, turn = 0, busy = false, ph = 'wait', eaten = 0, sink = 0, mood = '', mm = '', box = r.m > 1 || X.index > 2, out = 0, W = r.rolls.length, TOP = K.view(X, 0, 24, 100, 98, 16);
    var home = function () { if (ph !== 'wait') { run += 1; ph = 'wait'; eaten = 0; sink = 0; mood = ''; mm = ''; out = 0; seen = Math.min(r.cap, sum(d.a)); } };
    // she spins until she wears what lies on her
    var ease = function () { var to = sum(d.a); if (fx.calm) { seen = to; return; } if (busy) return; busy = true; window.requestAnimationFrame(function go() { if (!st.el.isConnected || ph !== 'wait') { busy = false; return; } var a = sum(d.a), k = a - seen; if (Math.abs(k) < 0.050) { seen = a; turn = Math.round(turn / 6.2832) * 6.2832; busy = false; paint(); return; } var v = Math.max(-0.600, Math.min(0.600, k * 0.140)); if (Math.abs(v) < 0.060) v = 0.060 * (k > 0 ? 1 : -1); if (Math.abs(v) > Math.abs(k)) v = k; seen += v; turn += v * 0.800; paint(); window.requestAnimationFrame(go); }); };
    var drop = function (where, sp) {
      var v = sp.value; sp.home(); if (X.won() || !X.started() || X.busy) return; home(); d.hist = d.hist || [];
      if (where === 'box') { if (v > 4) { sound('no'); X.say('Only 4 dancers fit in there!'); return; } d.hist.push(['m', d.m]); d.m = v; sound('chop'); fx.boom(st, 'dust', 12, 98, { n: 14 }); }
      else { var l = where === 'her' ? d.a : d.b; if (sum(l) + v > r.cap) { sound('no'); X.say(where === 'her' ? 'Oof! ' + r.cap + ' stripes are all she can wear.' : 'Oof! ' + r.cap + ' is all Morris can eat.'); return; } l.push(v); d.hist.push([where === 'her' ? 'a' : 'b']); sound(where === 'her' ? 'toot' : 'pop'); if (where === 'her') { fx.boom(st, 'dust', HX, 80, { n: 12, colors: ['#fff8e4', '#f3e3bd'] }); ease(); } else { mm = 'yay'; X.later(900, function () { mm = ''; }); fx.boom(st, 'star', 83, 92, { n: 8 }); } }
      d.moved = true; X.say(X.askFor()); X.draw(); st.changed();
    };
    st.zone({ id: 'her', x: 29, y: 38, w: 36, h: 63, look: 'ghost', layout: 'free', label: 'Mimi', showLabel: false, accepts: 'num', onDrop: function (sp) { drop('her', sp); } }).el.style.opacity = 0;
    st.zone({ id: 'plate', x: 67, y: 50, w: 32, h: 51, look: 'ghost', layout: 'free', label: 'Morris the moth', showLabel: false, accepts: 'num', onDrop: function (sp) { drop('plate', sp); } }).el.style.opacity = 0;
    if (box) st.zone({ id: 'box', x: 1, y: 58, w: 25, h: 43, look: 'ghost', layout: 'free', label: 'The coffin: how many dancers', showLabel: false, accepts: 'num', onDrop: function (sp) { drop('box', sp); } }).el.style.opacity = 0;
    r.rolls.forEach(function (v, i) { X.g(st.sprite({ id: 'n' + i, html: '<svg viewBox="-10 -7.500 20 15" style="width:100%;height:100%;overflow:visible">' + roll(v) + '</svg>', w: 18, h: 13.500, x: 58 + (i - (W - 1) / 2) * (W > 3 ? 19 : 22), y: 111.500, z: 17, drag: true, kind: 'num', value: v, label: 'A roll of ' + v })); });
    X.key('undo', '↩', 10, 14, false, 'Take the last roll back', function () { home(); var q = (d.hist || []).pop(); if (!q) { sound('no'); return; } if (q[0] === 'm') d.m = q[1]; else d[q[0]].pop(); sound('tick'); ease(); }, 5.600, 111.500, 11.500);
    function paint() {
      if (X.step() < 2) { V.set(''); TOP.set(''); return; }
      var s = '', i, won = X.won(), t = papyrus(d), A = Math.min(r.cap, seen), BAND = FULL / r.cap, wears = ph === 'wait' ? A : Math.max(0, A - eaten), line = X.memo.line || [], fat = ph === 'wait' ? 0 : Math.min(1, eaten / 22), help = X.help || X.demo;
      // everybody who is dressed already dances along the back wall
      line.forEach(function (q, j) { s += '<g class="k-bob" style="animation-delay:' + j * 0.300 + 's">' + mimi(6 + j * 8.200, 58 - (j % 2) * 1.500, 0.270, q[0], { mood: 'yay', hat: q[1], cap: q[2] }) + '</g>'; });
      // the papyrus writes down what the hands did
      s += D.rect(15, 26.300, 70, 9.600, '#fff3cf', 0.800, 'stroke="#c99a4e" stroke-width=".5"') + D.rect(12.500, 25.200, 4, 11.800, '#d9ab5b', 1.800) + D.rect(83.500, 25.200, 4, 11.800, '#d9ab5b', 1.800) + (t ? K.txt(50, 33.600, t, t.length > 16 ? 5.800 : 7, INK) : K.txt(50, 32.800, 'Mimi writes along ...', 4.400, '#b08a5c'));
      if (box) { var dn = d.m > 1; s += coffin(12.500, FY, 1.120, out > 0) + D.rect(4.500, 85.500, 16, 8.600, '#fff3cf', 1.200, 'stroke="#c99a4e" stroke-width=".5"') + (dn ? K.txt(12.500, 92, '× ' + d.m, 6.600, INK) : K.txt(12.500, 91.300, '1 dancer', 3.700, '#8a6238')); }
      // the moth and his plate
      s += moth(84, FY - 1, 0.960, ph === 'eat' && mm !== 'wow' ? 'eat' : mm, fat);
      // the strand from her to him
      if (ph === 'eat' && wears > 0) s += D.path('M' + (HX + 8) + ' ' + f2(FY - 3 - wears * BAND) + 'Q' + (HX + 22) + ' ' + f2(FY - wears * BAND + 6 * Math.sin(turn * 2)) + ' 83 78.500', 'none', 'stroke="#fff3d6" stroke-width="1.700"');
      serial += 1; s += '<clipPath id="wpc' + serial + '"><rect x="0" y="20" width="100" height="' + (sink > 0 ? FY - 20 : 100) + '"/></clipPath>'; if (sink > 0) s += D.oval(HX, FY, 13.500, 2.600, '#2a1638') + D.oval(HX, FY + 0.300, 11, 1.800, '#160a22');
      s += '<g clip-path="url(#wpc' + serial + ')">' + mimi(HX, FY + sink, 1, wears, { cap: r.cap, turn: turn, mood: mood || (won ? 'yay' : ''), hat: X.pick(), arms: won && ph === 'done' }) + '</g>';
      if (sink > 50) s += D.path('M' + (HX - 3) + ' ' + (FY + 0.500) + 'q-1 -9 2 -13', 'none', 'stroke="#f7a8bd" stroke-width="4" class="k-shake"') + D.circ(HX - 1, FY - 14, 2.600, '#fff3d6', 'class="k-shake"') + D.pic(X.pick(), HX + 13, FY - 4, 8);
      if (out > 0) for (i = 1; i < d.m; i++) s += mimi(HX - 15 - i * 9.500 * out, FY - 0.500 + i * 0.300, 0.860, wears, { cap: r.cap, mood: 'yay', hat: X.pick(), arms: true });
      if ((sum(d.a) || ph !== 'wait') && sink < 3) s += D.rect(HX + 12.500, FY - 4.800 - wears * BAND, 9.500, 6.600, ph !== 'wait' && wears <= 0 ? '#ff9d5c' : '#ffffff', 1.500, 'stroke="#a88c56" stroke-width=".4"') + K.txt(HX + 17.250, FY + 0.200 - wears * BAND, Math.round(wears), 5.200, INK) + D.line(HX + 9.500, FY - 1.500 - wears * BAND, HX + 12.500, FY - 1.500 - wears * BAND, '#a88c56', 0.500);
      if (help && ph === 'wait' && !won) s += D.rect(32, 37.500, 30, 5.800, '#ffffff', 2, 'opacity=".9"') + K.txt(47, 41.800, 'on first', 4.200, '#a5602b') + D.rect(70, 48.500, 28, 5.800, '#ffffff', 2, 'opacity=".9"') + K.txt(84, 52.800, 'comes off', 4.200, '#7a4fae');
      V.set(s);
      // his plate is in front of him
      var p = ''; p += D.oval(84, 98, 14, 3.300, '#ffffff', 'stroke="#c9b6dd" stroke-width=".6"') + D.oval(84, 97.500, 10, 2, '#efe6f7'); var left = ph === 'wait' ? d.b.slice() : []; left.slice(0, 6).forEach(function (v, j) { p += P.at(78 + (j % 3) * 6.500 - (left.length < 3 ? (left.length < 2 ? -6 : -2.500) : 0), 95 - Math.floor(j / 3) * 5.500, 0.450, roll(v)); });
      if (ph !== 'wait') p += K.txt(84, 99.300, Math.max(0, Math.round(sum(d.b) - eaten)) + ' to go', 4.300, '#7a4fae'); TOP.set(p);
    }
    var show = function (then) {
      var me = run += 1, A = sum(d.a), B = sum(d.b), flop = B > A; seen = A; ph = 'eat'; eaten = 0; sink = 0; busy = false; var t0 = turn, beat = 0;
      tween(X, 700 + B * 90, function (k) { if (me !== run) return; eaten = B * k; turn = t0 - eaten * 0.900; var n = Math.floor(eaten); if (n !== beat) { beat = n; if (n % 2) sound('tick'); } if (flop && eaten > A) { mood = 'wow'; mm = 'wow'; sink = Math.pow((eaten - A) / (B - A), 1.300) * 62; if (n % 3 === 0) fx.boom(st, 'dust', HX, FY, { n: 5, size: 1.300 }); } paint(); }, function () { if (me !== run) return; turn = 0; ph = 'done'; if (!flop) { mood = ''; mm = 'yay'; } paint(); then(flop, A, B); });
    };
    return { draw: paint,
      point: function () { if (ph !== 'wait') return null; if (!X.help) return X.teach >= 2 && !d.moved ? [50, 118] : null; var A = sum(d.a), B = sum(d.b), at = function (v) { var sp = st.sprites['n' + r.rolls.indexOf(v)]; return sp ? [sp.x + 3, sp.y + 6] : null; }; return A < r.A ? at(r.on[Math.min(d.a.length, r.on.length - 1)]) : A === r.A && B < r.B ? at(r.off[Math.min(d.b.length, r.off.length - 1)]) : A === r.A && B === r.B && d.m !== r.m ? at(r.m) : A > r.A || B > r.B ? [12, 117] : null; },
      miss: function () {
        show(function (flop, A, B) { if (flop) { sound('no'); fx.shake(st, 1.500); X.say('Only ' + A + ' on, and ' + B + ' to eat? She drilled right through the floor!'); } else { mood = 'wow'; if (d.m > 1) out = 1; X.say('Burp! ' + (d.m > 1 ? d.m + ' dancers in ' : '') + papyrus({ a: d.a, b: d.b, m: 1 }) + '. That is not on the card.'); } paint(); });
        X.later(7600, function () { home(); X.say(X.askFor()); });
      },
      win: function () {
        show(function () { mood = 'yay'; if (d.m > 1) tween(X, 600, function (k) { out = k; paint(); }); fx.boom(st, 'confetti', HX, 60, { n: 50 }); fx.boom(st, 'star', HX, 50, { n: 18 }); sound('yes'); if (!X.demo) X.memo.line = (X.memo.line || []).concat([[r.A - r.B, X.PICKS[(X.memo.kind + X.index) % 6], r.cap]]).slice(-8); X.say(['Ta-da! Morris says thank you.', 'What a dress! On with the dance.', 'Burp! Excuse me, says Morris.'][X.index % 3]); paint(); });
        if (X.solo) X.sk.after(2600, function () { fx.finale(X, ['#ffd23f', '#ff7aa2', '#5cc6cf', '#ffffff']); });
      } };
  }

  // ==================================================================== the hall of mirrors
  function mirror(X, V) {
    var r = X.r, d = X.d, st = X.stage, FY = 88, n = r.v.length, big = Math.max.apply(null, r.v), base = r.op === '÷' ? 34 : 26, MX = 42, MW = 55, run = 0, ph = 'wait', now = r.v.map(function () { return 1; }), zoom = 1, busy = false, mood = '', RY = 111;
    var wt = r.v.map(function (v, i) { return r.who[i] === 'mimi' ? 0.450 * v / big + 0.050 : 0.780 * v / big + 0.050; }), tot = sum(wt), panes = [], x = MX; wt.forEach(function (w) { var q = Math.max(12.500, MW * w / tot); panes.push(q); }); var k0 = MW / sum(panes); panes = panes.map(function (w) { var o = [x, w * k0]; x += w * k0; return o; });
    var fac = function (f) { return f >= 0 ? f + 1 : 1 / (1 - f); }, tall = function (i) { return base * r.v[i] / big; }, aim = function () { return r.v.map(function (v, i) { return d.on[i] ? fac(d.f) : 1; }); };
    var zoomFor = function (a) { var z = 1; a.forEach(function (f, i) { var h = tall(i) * f; z = Math.min(z, 50 / h, (panes[i][1] - 1) / (h * WIDE[r.who[i]])); }); return Math.min(z, 34 / sum(r.v.map(function (v, i) { return tall(i) * WIDE[r.who[i]]; }))); };
    var ease = function () { if (fx.calm) { now = aim(); zoom = zoomFor(now); return; } if (busy) return; busy = true; window.requestAnimationFrame(function go() { if (!st.el.isConnected) { busy = false; return; } var a = aim(), z = zoomFor(a), on = false; now = now.map(function (v, i) { var q = v + (a[i] - v) * 0.200; if (Math.abs(q - a[i]) < 0.010) return a[i]; on = true; return q; }); zoom += (z - zoom) * 0.200; if (Math.abs(zoom - z) > 0.005) on = true; else zoom = z; paint(); if (on) window.requestAnimationFrame(go); else busy = false; }); };
    var back = function () { if (ph !== 'wait') { run += 1; ph = 'wait'; mood = ''; } };
    var rub = function (i, v) { return function () { back(); d.on[i] = v == null ? (d.on[i] ? 0 : 1) : v; d.moved = true; sound(d.on[i] ? 'ding' : 'tick'); fx.boom(st, d.on[i] ? 'star' : 'dust', panes[i][0] + panes[i][1] / 2, 60, { n: d.on[i] ? 14 : 8, colors: d.on[i] ? ['#8ff0e4', '#ffffff', '#ffd6f2'] : null }); ease(); }; };
    r.v.forEach(function (v, i) { K.hot(X, 'g' + i, panes[i][0] + panes[i][1] / 2, 61, panes[i][1] - 0.400, 50, 'Rub the pane in front of ' + com(v), rub(i)); });
    // rubbing: a finger that wanders over the glass wakes every pane it touches
    var paneAt = function (px) { var i, hit = -1; for (i = 0; i < n; i++) if (px >= panes[i][0] && px < panes[i][0] + panes[i][1]) hit = i; return hit; }, last = -1, mode = 1;
    K.touch(st, { x: MX, y: 36, w: MW, h: 50, z: 12, on: function () { return X.started() && !X.won(); }, start: function (p) { var i = paneAt(p[0]); last = -1; mode = i >= 0 && d.on[i] ? 0 : 1; }, value: function () { return last; }, want: function (px) { return paneAt(px); }, set: function (i) { if (i < 0) return; last = i; if (d.on[i] === mode) return; X.act(rub(i, mode))(); st.changed(); } });
    var SX = function (f) { return 50 + f * 13.600; }, set = function (f) { back(); if (d.f === f) { sound('tick'); return; } d.f = f; d.moved = true; sound(f > 0 ? 'toot' : 'pop'); if (!sum(d.on)) X.say('Nothing moves. The glass is still asleep!'); ease(); };
    [-3, -2, -1, 0, 1, 2, 3].forEach(function (f) { K.hot(X, 's' + (f + 3), SX(f), RY, 13, 13, f ? (f > 0 ? 'Make it ' : 'Make it one of ') + (Math.abs(f) + 1) + (f > 0 ? ' times as big' : ' equal parts') : 'The size it was', function () { set(f); }); });
    K.touch(st, { x: 2, y: RY - 7, w: 96, h: 14, z: 13, dir: 'h', on: function () { return X.started() && !X.won(); }, value: function () { return d.f; }, want: function (px) { return Math.max(-3, Math.min(3, Math.round((px - 50) / 13.600))); }, set: function (f) { X.act(function () { set(f); })(); st.changed(); } });
    function paint() {
      if (X.step() < 2) { V.set(''); return; }
      var s = '', i, won = X.won(), z = zoom, show = ph === 'out' || won, photos = X.memo.photos || [], help = X.help || X.demo;
      // the wall of photos
      photos.forEach(function (q, j) { s += '<g transform="rotate(' + [-5, 4, -3, 6][j % 4] + ' ' + (7 + j * 9.700) + ' 43)">' + D.rect(2.800 + j * 9.700, 37.500, 8.600, 10.500, '#ffffff', 0.500) + D.rect(3.600 + j * 9.700, 38.400, 7, 7, ['#ffd3e2', '#c8f0ec', '#ffe7a8', '#dccdf6'][j % 4]) + body('mimi', 5.900 + j * 9.700, 45.200, q[0], { mood: 'yay' }) + cat(9.200 + j * 9.700, 45.200, q[1] / 30, 'yay') + '</g>'; });
      // the card
      var tl = r.text.length; s += D.rect(2, 26, 96, 9.300, '#fff3cf', 1, 'stroke="#c99a4e" stroke-width=".6"') + K.txt(50, 33.200, r.text, tl > 22 ? 6 : 7, INK);
      // the glass
      var g1 = P.grad(['#c9fff5', '#8fd9ee', '#c4b1ff', '#ffc9ec']), g0 = P.grad(['#8d86a8', '#6d6690', '#7f789c']); s += g1.def + g0.def + D.rect(MX - 2.200, 37, MW + 4.400, FY - 34.800, '#f2c14e', 3.500, 'stroke="#a9772a" stroke-width=".6"');
      for (i = 0; i < n; i++) { var px = panes[i][0], pw = panes[i][1]; s += D.rect(px + 0.300, 39, pw - 0.600, FY - 39.500, d.on[i] ? g1.url : g0.url, 1); if (d.on[i]) s += D.path('M' + (px + 2) + ' 52l' + pw * 0.400 + ' -11M' + (px + 2) + ' 57l' + pw * 0.250 + ' -7', 'none', 'stroke="#ffffff" stroke-width="1.300" opacity=".6"'); else s += D.path('M' + px + ' 39q5 1 9 0q-5 3 -9 9z M' + (px + 0.600) + ' 45q3 -.5 4.500 -5', 'none', 'stroke="#ffffff" stroke-width=".35" opacity=".7"') + K.txt(px + pw / 2, 47.500, 'Zzz', 4, 'rgba(255,255,255,.55)'); }
      // who stands in the hall, and who looks back out of the glass
      var x0 = 5, gap = 1.600, w = r.v.map(function (v, j) { return tall(j) * z * WIDE[r.who[j]] + gap; }), all = sum(w), cx = 21 - all / 2; r.v.forEach(function (v, j) { var hx = cx + w[j] / 2; cx += w[j]; s += body(r.who[j], hx, FY, tall(j) * z, { hat: X.pick() }); });
      var tags = r.v.map(function (v, j) { return com(v); }), tw = tags.map(function (q) { return q.length * 2.300 + 2.400; }), tx = 21 - (sum(tw) + (n - 1) * 1.200) / 2; tags.forEach(function (q, j) { s += D.rect(tx, FY + 1.400, tw[j], 5.200, TONE[r.who[j]], 1.200, 'stroke="#5b3f2a" stroke-width=".3"') + K.txt(tx + tw[j] / 2, FY + 5.300, q, 3.900, INK); tx += tw[j] + 1.200; });
      r.v.forEach(function (v, j) { var h = tall(j) * now[j] * z, m = show ? (won ? 'yay' : 'wow') : '', cxj = panes[j][0] + panes[j][1] / 2; s += body(r.who[j], cxj, FY + (show ? 0.800 : -0.500), h, { hat: X.pick(), mood: m }); });
      if (help && !won && ph === 'wait' && !r.one) s += D.path('M' + MX + ' ' + (FY + 2) + 'v2.500h' + MW + 'v-2.500', 'none', 'stroke="#ffe27a" stroke-width="1"') + K.txt(MX + MW / 2, FY + 8, 'in the brackets together', 3.700, '#ffe27a'); else if (help && !won && ph === 'wait') s += K.txt(MX + MW / 2, FY + 6.500, 'no brackets here', 3.900, '#ffe27a');
      if (show) strips(); else rail();
      V.set(s);
      function rail() {
        s += D.rect(4, RY - 0.700, 92, 1.600, '#f2c14e', 0.800); [-3, -2, -1, 0, 1, 2, 3].forEach(function (f) { var on = d.f === f; s += D.circ(SX(f), RY, on ? 6.300 : 5.300, on ? '#ffe27a' : '#6d4aa0', 'stroke="' + (on ? '#a9772a' : '#f2c14e') + '" stroke-width=".9"') + (f ? K.txt(SX(f), RY + 1.700, (f > 0 ? '×' : '÷') + ' ' + (Math.abs(f) + 1), on ? 5.200 : 4.500, on ? INK : '#ffffff') : D.circ(SX(f), RY, 1.300, on ? INK : '#ffffff')); });
      }
      // how often the old linen fits into the new one, to scale
      function strips() {
        var S0 = sum(r.v), f = fac(d.f), u = 92 / (S0 * Math.max(1, f, r.one ? 1 : fac(r.f))), x1 = 4, y = 98, k, one = S0 * u; s += D.rect(1, 95.500, 98, 24.500, 'rgba(30,14,60,.85)', 2);
        r.v.forEach(function (v, j) { s += D.rect(x1, y, v * u, 5, TONE[r.who[j]], 0.400, 'stroke="#5b3f2a" stroke-width=".3"'); x1 += v * u; }); s += one > 60 ? K.txt(4 + one / 2, y + 3.900, r.plain, 3.900, INK) : K.txt(6 + one, y + 3.900, r.plain, 3.900, '#ffffff', 'start');
        x1 = 4; y = 107; var times = !r.one && r.op === '×' && d.f === r.f ? r.k : 1;
        for (k = 0; k < times; k++) r.v.forEach(function (v, j) { var there = d.on[j] ? true : k === 0; if (times > 1) { s += there ? D.rect(x1, y, v * u, 5, TONE[r.who[j]], 0.400, 'stroke="#5b3f2a" stroke-width=".3"') : D.rect(x1 + 0.300, y + 0.300, v * u - 0.600, 4.400, 'none', 0.400, 'stroke="#ff9d9d" stroke-width=".6" stroke-dasharray="1.200 1"') + K.txt(x1 + v * u / 2, y + 3.900, '?', 4, '#ffb0b0'); x1 += v * u; } });
        if (times === 1) { r.v.forEach(function (v, j) { var q = v * u * (d.on[j] ? f : 1); s += D.rect(x1, y, q, 5, TONE[r.who[j]], 0.400, 'stroke="#5b3f2a" stroke-width=".3"'); x1 += q; }); if (!r.one && r.op === '÷' && d.f === r.f) for (k = 1; k < r.k; k++) s += D.line(4 + one * k / r.k, 96.800, 4 + one * k / r.k, 113.500, '#ffe27a', 0.600, 'stroke-dasharray="1.400 1"'); }
        else for (k = 1; k < times; k++) s += D.line(4 + one * k, 105.600, 4 + one * k, 113.500, '#ffe27a', 0.800);
        s += K.txt(50, 118, won ? (r.one ? 'Only ' + com(r.v[r.on[0]]) + ' changed' : size(r).charAt(0).toUpperCase() + size(r).slice(1)) : 'Not all of it changed'.replace(/.*/, r.one ? 'All of it changed' : sum(d.on) && sum(d.on) < n && d.f === r.f ? 'Not all of it changed' : 'What you made'), 4.300, '#ffe27a');
      }
    }
    return { draw: paint,
      point: function () { if (ph !== 'wait') return null; if (!X.help) return X.teach >= 2 && !d.moved ? [MX + MW / 2, 80] : null; var i; for (i = 0; i < n; i++) if (!!d.on[i] !== (r.on.indexOf(i) >= 0)) return [panes[i][0] + panes[i][1] / 2 + 2, 76]; return d.f === r.f ? null : [SX(r.f) + 2, RY + 4]; },
      miss: function () {
        run += 1; ph = 'out'; mood = 'wow'; sound('no'); fx.flash(st, '#ffffff'); fx.shake(st, 1.200); var up = d.f > 0, a = [], b = []; r.v.forEach(function (v, i) { (d.on[i] && d.f ? a : b).push(NAME[r.who[i]]); });
        X.say(KIND.mirror.trap(r, d) && !r.one ? cap(list(a)) + (up ? (a.length > 1 ? ' are giants now. ' : ' is a giant now. ') : (a.length > 1 ? ' fit in a pocket. ' : ' fits in a pocket. ')) + cap(list(b)) + (b.length > 1 ? ' are' : ' is') + ' just as before!' : r.one && sum(d.on) === n ? 'Everybody changed! Did the card say that?' : 'Hm. The card says ' + r.text + '.');
        X.later(7200, function () { back(); X.say(X.askFor()); });
      },
      win: function () { ph = 'out'; mood = 'yay'; fx.flash(st, '#ffffff'); sound('yes'); fx.boom(st, 'confetti', 68, 86, { n: 46 }); if (!X.demo) { var f = fac(r.f), t = Math.min(6.500, 3 * f), c = 1.200 * f; X.memo.photos = (X.memo.photos || []).concat([r.f < 0 ? [3.600, 2] : [t, Math.min(4, r.one ? 1.800 : c)]]).slice(-4); } X.say([r.f < 0 ? 'Out they hop, right into your pocket.' : 'Out they step. Mind your heads!', 'Same family, new size. On to the dance!', 'The mirror winks. Good rubbing!'][X.index % 3]); if (X.solo) X.sk.after(900, function () { fx.finale(X, ['#ffd23f', '#ff7aa2', '#8ff0e4', '#ffffff']); }); } };
  }
  var NAME = { mimi: 'Mimi', cat: 'the cat', mouse: 'the mouse' }, list = function (l) { return l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1] : l[0] || ''; }, cap = function (t) { return t.charAt(0).toUpperCase() + t.slice(1); };

  S.shell.add('wrapparty', function (spec) {
    NIGHT = spec.hall === 'night'; var of = function (name) { return function (G) { var v = KIND[G.r.kind][name]; return typeof v === 'function' ? v(G.r) : v; }; };
    return K.build('wrapparty', spec, {
      picks: ['🎀', '👑', '🌺', '🎩', '🍍', '🧁'], pickKey: 'hats', pickLabel: 'Mimi wears this', lines: ['What does Mimi wear on her head?', 'Spin her! Tap 3 times.'], intro: 'Pick something for Mimi\'s head. Then dress her up!', pickY: 106,
      host: '🎀', hostLabel: 'Mimi', emoji: '🪩', done: 'What a party!', last: 'Last dance. You can do it!', askSize: 4.500, cheerAt: [50, 44],
      read: function (o, nm) { var no = function (t) { fail('wrapparty', nm + ' ' + t); }, r; if (!KIND[o.kind]) no('needs `kind`: ' + Object.keys(KIND).join(' or ')); r = KIND[o.kind].read(o, no); r.kind = o.kind; return r; },
      like: function (r) { return r.kind + ' ' + r.sort; }, height: of('height'), data: function (G) { return KIND[G.r.kind].data(G.r); },
      say: of('say'), ask: of('ask'), action: of('action'), why: of('why'), how: of('how'), lesson: of('lesson'), win: of('win'), tell: function (G, d) { return KIND[G.r.kind].tell(G.r, d); }, steps: function (G, slip) { return KIND[G.r.kind].steps(G.r, slip); },
      check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready(r, d); },
      scene: function (X) {
        var toy = function (k, a) { return '<svg viewBox="-24 -66 48 70" style="width:100%;height:100%;overflow:visible;pointer-events:none">' + mimi(0, 0, 1, k * 10, { hat: X.pick(), turn: a || 0, mood: k === 3 ? 'yay' : '' }) + '</svg>'; };
        X.play({ html: toy(0), w: 46, h: 67, x: 50, y: 66, label: 'Spin Mimi', hand: [56, 74], onTap: function (k, sp) { tween(X, 420, function (q) { sp.set({ html: toy(k - 1 + q, q * 6.2832), w: 46, h: 67 }); }); fx.boom(X.stage, 'dust', 50, 92, { n: 14, colors: ['#fff8e4', '#f3e3bd'] }); sound('toot'); } });
        var V0 = K.view(X, 0, 24, 100, 98, 2, true), V = K.view(X, 0, 24, 100, 98, 3), sc = KIND[X.r.kind].scene(X, V), draw = sc.draw;
        sc.draw = function () { V0.set(X.step() === 0 ? mimi(50, 96, 1.100, 30, {}) + cat(76, 97, 0.700, '') + moth(22, 97, 0.700, '') : ''); draw(); };
        sc.picked = function () { var s = X.stage.sprites.play; if (s) s.set({ html: toy(0), w: 46, h: 67 }); }; return sc;
      }
    });
  });
}());
