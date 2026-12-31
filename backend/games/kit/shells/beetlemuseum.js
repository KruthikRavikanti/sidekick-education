/* Sidekick game shell: beetlemuseum. Beetle Museum. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Night in the museum: the beetles got out of their case. Put each one back above its length before the doors open. The case is a line plot.
   Mothilda, the night guard, is a moth. She is very good at her job. Except for the lamp. Every good round the sky in the windows gets lighter.
   A beetle is drawn as long as it is: a 1/4 inch beetle reaches from 0 to 1/4 on the line. So a place on the line is a length, never just an order.
     plot: 4, tags: ['1/2', '1/4'], trap: [1, 2]      the line has 4 equal parts. Hang the number tags.          trap: the marks the slip would use, one for each thing
     plot: 8, show: ['1/2'], pins: ['1/4', '3/8']     put the beetles above their lengths.                      (tags first, then pins, then the crown)
     plot: 4, top: 2, pins: [...], crown: 'most'      a line to 2 inches; then crown the length that comes most (or: longest, shortest)
     plot: 8, cut: true, ...                          the line is not cut yet: cut every part in half until all fit
     bench: 'diff', pins: ['3/8', '7/8'], trap: 10    lay blocks as long as the difference of the longest and the shortest.   trap: in eighths (adds them)
     bench: 'stack', of: '1/4', pins: [...], trap: 3  how long are all the 1/4 inch beetles in a line?                        trap: counts beetles
     bench: 'pair', pins: [...], trap: 2              the longest and the shortest in a line, together
   Round keys: the job, top (1 or 2), show (tags that hang there already), trap; teach, ask, why, win, say, hint, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, velvet (green blue plum gold), drink (true: cups of nectar, not inches), play (false: no warm-up), wear (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, doc = document;
  var INK = '#3a2413', X0 = 10, W = 80, BL = 80, BUGS = ['#12b886', '#3b82f6', '#f0476c', '#f59f00', '#8b5cf6', '#ff7a2f', '#0ea5b7', '#d946a8'];
  var VEL = { green: ['#2f7d5f', '#164a38'], blue: ['#3a5fb0', '#1d3470'], plum: ['#8c3f6b', '#4d1d3c'], gold: ['#c98a2e', '#7d4d12'] }, NOW = VEL.green, DRINK = false;
  var SKY = [['#0e1342', '#2c327a'], ['#2a2769', '#73509f'], ['#5b4192', '#d8749d'], ['#b05c93', '#ffa27c'], ['#ff9c6d', '#ffdc90'], ['#58bff5', '#d9f4ff']];
  var LINES = ['All asleep. Ooh, is that a lamp?', 'Good work. That lamp is so bright.', 'I am not looking at the lamp.', 'I looked at the lamp. Sorry.', 'Good morning! The museum is open!'];

  // ---------------------------------------------------------------- numbers: '1 1/4' is { t: text, a: 5, b: 4 }
  var num = function (t) { var m = /^(?:(\d+) )?(\d+)\/(\d+)$/.exec(String(t)); return m ? { t: String(t), w: +(m[1] || 0), a: +m[2], b: +m[3], v: +(m[1] || 0) + m[2] / m[3] } : { t: String(t), w: +t, a: 0, b: 1, v: +t }; };
  var gcd = function (a, b) { return b ? gcd(b, a % b) : a; }, low = function (n, d) { var g = gcd(n, d); n /= g; d /= g; return d === 1 ? String(n) : n > d ? Math.floor(n / d) + ' ' + n % d + '/' + d : n + '/' + d; };
  // a stacked fraction (or a whole, or a mixed number) centered at x, y
  var fr = function (x, y, f, size, c) { if (!f.a) return K.txt(x, y + size * 0.36, f.w, size * 1.150, c); if (!f.w) return D.frac(x, y, f.a, f.b, size, c); return K.txt(x - size * 0.62, y + size * 0.42, f.w, size * 1.150, c) + D.frac(x + size * 0.42, y, f.a, f.b, size, c); };
  var unit = function () { return DRINK ? 'cup' : 'inch'; };

  // ---------------------------------------------------------------- painted things
  // a beetle seen from the side, exactly L long: its tail is at x, its nose at x + L, its feet at y
  var longBug = function (x, y, L, c, o) {
    o = o || {}; if (L < 16) return '<g transform="translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') scale(' + (L / 16).toFixed(3) + ')">' + longBug(0, 0, 16, c, o) + '</g>'; var h = Math.min(10, 6 + L * 0.1), g = P.grad([P.light(c, 0.5), c, P.dark(c, 0.3)]), r = Math.min(h * 0.95, (L - 5) * 0.48), hx = x + L - 3.300, s = g.def, i, n = L > 44 ? 5 : L > 24 ? 4 : 3;
    for (i = 0; i < n; i++) { var lx = x + 3 + (L - 9) * i / Math.max(1, n - 1); s += D.path('M' + lx.toFixed(2) + ' ' + (y - 2.600) + 'l' + (i % 2 ? 1 : -1) + ' 1.400l' + (i % 2 ? -0.5 : 0.5) + ' 1.200', 'none', 'stroke="#2b2033" stroke-width=".9"'); }
    s += D.path('M' + (hx - 0.6) + ' ' + (y - 6) + 'q-1.400 -3.600 -4 -4', 'none', 'stroke="#2b2033" stroke-width=".5"') + D.circ(hx - 4.600, y - 10, 0.6, c) + D.path('M' + (hx + 0.6) + ' ' + (y - 6) + 'q-.2 -3.200 -1.800 -4.400', 'none', 'stroke="#2b2033" stroke-width=".5"') + D.circ(hx - 1.200, y - 10.500, 0.6, c);
    s += D.circ(hx, y - 4, 3.300, P.dark(c, 0.42)) + D.path('M' + x + ' ' + (y - 1.900) + 'q0 -' + (h - 1.900) + ' ' + r + ' -' + (h - 1.900) + 'h' + (L - 4.600 - 2 * r) + 'q' + r + ' 0 ' + r + ' ' + (h - 1.900) + 'z', g.url) + D.path('M' + (x + r * 0.45) + ' ' + (y - h * 0.62) + 'q' + r * 0.2 + ' -' + h * 0.2 + ' ' + r * 0.7 + ' -' + h * 0.22, 'none', 'stroke="#ffffff" stroke-width=".9" opacity=".75"');
    for (i = 0; i < Math.floor((L - 8) / 8); i++) s += D.circ(x + 6 + i * 8, y - h * 0.48, 0.85, P.light(c, 0.55), 'opacity=".8"');
    s += D.circ(hx + 0.9, y - 4.900, 1.250, '#ffffff') + (o.sleep ? D.path('M' + hx + ' ' + (y - 4.700) + 'q.9 .8 1.800 0', 'none', 'stroke="#2b2033" stroke-width=".45"') : D.circ(hx + 1.200, y - 4.800, 0.62, '#1f1828')) + D.path('M' + (hx + 0.7) + ' ' + (y - 2.500) + 'q1 .5 1.700 -.4', 'none', 'stroke="#ffffff" stroke-width=".4"');
    return s + (o.wear ? D.pic(o.wear, hx - 0.2, y - 9.400, 5) : '');
  };
  // a beetle seen from above, asleep in its place. about 8 wide and 7.6 tall, centered
  var topBug = function (x, y, c, o) {
    o = o || {}; var g = P.grad([P.light(c, 0.55), c, P.dark(c, 0.3)], 'ball'), i, s = g.def; for (i = -1; i < 2; i++) s += D.path('M-2.600 ' + (0.9 + i * 1.500) + 'l-1.700 ' + (i * 0.7 - 0.2) + 'M2.600 ' + (0.9 + i * 1.500) + 'l1.700 ' + (i * 0.7 - 0.2), 'none', 'stroke="#1f1828" stroke-width=".6"');
    s += D.circ(0, -2.500, 1.650, P.dark(c, 0.45)) + D.path('M-.6 -3.700l-1 -1M.6 -3.700l1 -1', 'none', 'stroke="#1f1828" stroke-width=".4"') + D.oval(0, 0.9, 3.200, 3, g.url) + D.line(0, -1.900, 0, 3.700, P.dark(c, 0.4), 0.35) + D.oval(-1.300, -0.3, 0.8, 0.5, '#ffffff', 'opacity=".75"') + D.circ(1.500, 1.200, 0.45, P.light(c, 0.6)) + D.circ(-1.500, 1.900, 0.45, P.light(c, 0.6));
    s += o.awake ? D.circ(-0.7, -2.900, 0.55, '#fff') + D.circ(0.7, -2.900, 0.55, '#fff') + D.circ(-0.7, -3, 0.28, '#1f1828') + D.circ(0.7, -3, 0.28, '#1f1828') : D.path('M-1.100 -2.800q.4 .4 .8 0M.3 -2.800q.4 .4 .8 0', 'none', 'stroke="#ffffff" stroke-width=".3"');
    return '<g transform="translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')' + (o.s ? ' scale(' + o.s + ')' : '') + '" ' + (o.more || '') + '>' + s + '</g>';
  };
  // a small cup of nectar, k full
  var cup = function (x, y, s, k, c) { var g = P.grad([P.light(c, 0.4), c, P.dark(c, 0.15)]), h = 6.200 * k; return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + g.def + D.path('M-3 -3.400h6l-.6 6.800h-4.800z', 'rgba(255,255,255,.35)') + D.poly([[-2.450 - 0.55 * k, 3.200 - h], [2.450 + 0.55 * k, 3.200 - h], [2.350, 3.200], [-2.350, 3.200]], g.url) + D.path('M-3 -3.400h6l-.6 6.800h-4.800z', 'none', 'stroke="#ffffff" stroke-width=".6"') + D.line(-1.900, -1.600, -1.700, 1.800, '#ffffff', 0.45, 'opacity=".7"') + '</g>'; };
  // nectar in a long glass tube from 0 to L, to scale
  var tube = function (x, y, L, full, c) { var g = P.grad([P.light(c, 0.45), c, P.dark(c, 0.2)]); return g.def + D.rect(x, y - 6, full, 5, 'rgba(255,255,255,.25)', 0.8, 'stroke="#ffffff" stroke-width=".5"') + D.rect(x, y - 5.700, L, 4.400, g.url, 0.6) + D.rect(x + 1, y - 5.200, Math.max(0, L - 2), 0.8, '#ffffff', 0.4, 'opacity=".6"'); };
  var brass = function (x, y, w, h, r) { var g = P.grad(['#ffe9a8', '#e0ad3c', '#a8741a']); return g.def + D.rect(x - w / 2, y - h / 2 + 0.6, w, h, 'rgba(20,8,20,.35)', r || 1.200) + D.rect(x - w / 2, y - h / 2, w, h, g.url, r || 1.200, 'stroke="#8a5c12" stroke-width=".35"'); };
  // a number tag on a hook
  var tag = function (x, y, f, o) { o = o || {}; return '<g ' + (o.more || '') + '>' + (o.free ? '' : D.line(x, y - 7.600, x, y - 5, '#8a5c12', 0.5)) + brass(x, y, f.w && f.a ? 10.500 : 8.400, 10.400, 1.300) + D.circ(x, y - 4.100, 0.5, '#6b4308') + fr(x, y + 0.6, f, 3.700, INK) + '</g>'; };
  var moth = function (x, y, s) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><g class="k-bob" style="animation-duration:.7s">' + D.path('M0 0q-7 -6 -8 0 0 4 8 2zM0 0q7 -6 8 0 0 4 -8 2z', '#d9c7f0', 'stroke="#9b83c4" stroke-width=".5"') + D.circ(-4.600, -0.2, 1, '#8f74c0') + D.circ(4.600, -0.2, 1, '#8f74c0') + D.oval(0, 0.6, 1.600, 3, '#8d7a63') + D.rect(-1.800, -3.600, 3.600, 1.700, '#2f4a8c', 0.5) + '</g></g>'; };
  // the hall: windows with the real sky, columns, the lamp and the guard
  var hall = function (k, won, y, day) {
    var c = SKY[Math.min(5, k)], g = P.grad(c), s = g.def, i, x; for (i = 0; i < 5; i++) { x = 10 + i * 20; s += D.path('M' + (x - 6.500) + ' ' + (y + 18) + 'v-10a6.500 6.500 0 0 1 13 0v10z', g.url, 'stroke="#d9c39a" stroke-width="1.100"') + (k < 3 && !day ? D.circ(x - 3 + (i * 7) % 6, y + 5 + (i * 5) % 7, 0.35, '#fff') + D.circ(x + 2, y + 11 + (i * 3) % 4, 0.28, '#fff') : '') + D.line(x, y + 1.500, x, y + 18, '#d9c39a', 0.6) + D.line(x - 6.500, y + 9.500, x + 6.500, y + 9.500, '#d9c39a', 0.6); }
    if (k < 3) s += P.moon(30, y + 6.500, 2.100); else if (k > 3) s += D.circ(70, y + (k > 4 ? 7 : 13), 2.600, '#fff3b0') + D.circ(70, y + (k > 4 ? 7 : 13), 4.200, '#fff3b0', 'opacity=".35"');
    for (i = 0; i < 4; i++) { x = 20 + i * 20; s += D.rect(x - 2, y + 2, 4, 17, '#efe3cc') + D.rect(x - 2, y + 2, 1.100, 17, '#fffaf0') + D.rect(x + 1.100, y + 2, 0.9, 17, '#cdbb9b') + D.rect(x - 2.900, y + 0.6, 5.800, 1.900, '#fff6e2', 0.5) + D.rect(x - 2.900, y + 17.400, 5.800, 1.900, '#d9c39a', 0.4); } return s;
  };

  K.look('beetlemuseum', {
    world: 'none|none|0||bell|-2', host: '🦋', fx: 'bell',
    art: function (p) {
      var T = p.T, y = p.top, a = P.grad(['#232a58', '#3b4580', '#525d9c']), f = P.grad(['#6b5a7d', '#443a5c']), s = a.def + f.def + D.rect(0, 0, 100, T, a.url), i, j;
      for (i = 0; i < 6; i++) s += D.rect(i * 17 - 1, 0, 15, y - 15, 'rgba(255,255,255,.035)', 1.500);
      // the long friendly skeleton that hangs from the ceiling
      var b = '#e9ddc6', yy = y - 9; s += '<g opacity=".92">' + D.path('M12 ' + (yy - 1) + 'q8 1 12 8t16 4q14 -8 26 0t26 6', 'none', 'stroke="' + b + '" stroke-width="2.200" stroke-dasharray="2.300 1"'); for (i = 0; i < 7; i++) s += D.path('M' + (36 + i * 4) + ' ' + (yy + 9 - Math.sin(i / 6 * 3.140) * 2.600) + 'q' + (i < 3 ? -3 : 3) + ' 4 ' + (i < 3 ? 0.6 : -0.6) + ' ' + (6.500 - Math.abs(i - 3) * 0.9), 'none', 'stroke="' + b + '" stroke-width="1.100"'); s += D.path('M3 ' + (yy - 1) + 'q0 -5 6 -5t6 4q0 4 -6 4h-5z', b) + D.circ(9.500, yy - 2.600, 1.350, '#2b3263') + D.path('M4 ' + (yy + 0.8) + 'h6', 'none', 'stroke="#2b3263" stroke-width=".6" stroke-dasharray=".9 .7"') + D.line(20, yy - 9, 20, yy + 2, 'rgba(255,255,255,.35)', 0.3) + D.line(52, yy - 9, 52, yy + 6, 'rgba(255,255,255,.35)', 0.3) + '</g>';
      s += D.rect(0, y + 20, 100, T - y - 20, '#414b85');
      if (p.H < 100) return s + hall(2, false, y + 22, false) + D.rect(0, y + 41, 100, 40, f.url) + longBug(3, y + 60, 26, BUGS[0]) + longBug(72, y + 66, 26, BUGS[2]);
      s += D.rect(0, y + 88, 100, T - y - 88, f.url); for (j = 0; j < 4; j++) for (i = -5; i < 6; i++) if ((i + j) % 2 === 0) { var y1 = y + 88 + j * j * 1.700 + j * 4, y2 = y + 88 + (j + 1) * (j + 1) * 1.700 + (j + 1) * 4, k1 = 11 + j * 3.600, k2 = 11 + (j + 1) * 3.600; s += D.poly([[50 + i * k1, y1], [50 + (i + 1) * k1, y1], [50 + (i + 1) * k2, y2], [50 + i * k2, y2]], '#efe3cc', 'opacity=".2"'); }
      return s;
    },
    // Mothilda, the night guard
    face: function (m) {
      var g = P.grad(['#f3e8d6', '#cbb596', '#a58c69'], 'ball'), h = P.grad(['#4f74c9', '#2f4a8c', '#22376b']), e = m === 'yay' ? D.path('M22 60q9 -12 18 0M60 60q9 -12 18 0', 'none', 'stroke="#33203f" stroke-width="5"') : '<g class="lk-blink" style="transform-origin:50px 58px">' + D.circ(32, 58, m === 'oh' ? 12.500 : 11, '#33203f') + D.circ(68, 58, m === 'oh' ? 12.500 : 11, '#33203f') + D.circ(36, 53.500, 3.800, '#fff') + D.circ(72, 53.500, 3.800, '#fff') + D.circ(29, 62, 1.900, '#ffe27a') + D.circ(65, 62, 1.900, '#ffe27a') + '</g>', i, s = '', x, y;
      for (i = 0; i < 7; i++) { x = 26 - i * 3.200; y = 30 - i * 4; s += D.line(x, y, x - 6, y + 2.500, '#8d7a63', 1.700) + D.line(x, y, x + 1, y - 6, '#8d7a63', 1.700) + D.line(100 - x, y, 106 - x, y + 2.500, '#8d7a63', 1.700) + D.line(100 - x, y, 99 - x, y - 6, '#8d7a63', 1.700); }
      return g.def + h.def + D.path('M50 84q-46 -22 -52 8 2 18 52 16 50 2 52 -16 -6 -30 -52 -8z', '#d9c7f0') + D.circ(12, 94, 6, '#8f74c0') + D.circ(88, 94, 6, '#8f74c0') + s + D.path('M29 34Q18 14 4 4M71 34Q82 14 96 4', 'none', 'stroke="#8d7a63" stroke-width="2.600"') + D.path('M18 58q-2 -28 32 -28t32 28q2 30 -32 32 -34 -2 -32 -32z', g.url) + D.path('M20 78l5 8 5 -6 5 9 6 -7 9 9 9 -9 6 7 5 -9 5 6 5 -8q-6 14 -30 14t-30 -14z', '#fff6e2')
        + D.path('M22 34q4 -20 28 -20t28 20q-28 -9 -56 0z', h.url) + D.path('M18 36q32 -13 64 0l-3 6q-29 -11 -58 0z', '#1c2b52') + D.circ(50, 23, 5.200, '#ffd23f') + e + (m === 'yay' ? D.path('M42 74q8 10 16 0z', '#8c2f3c') : m === 'oh' ? D.oval(50, 78, 4, 5, '#8c2f3c') : D.path('M43 75q7 6 14 0', 'none', 'stroke="#6b4a2c" stroke-width="3"')) + D.oval(20, 72, 5, 3, 'rgba(240,98,120,.4)') + D.oval(80, 72, 5, 3, 'rgba(240,98,120,.4)');
    }
  });

  // ---------------------------------------------------------------- hands
  // press or drag a thing. drop(x, y) is true when the drop counted
  var grab = function (X, sp, html, w, h, drop) {
    var el = sp.el, st = X.stage, from = null, ghost = null, eat = false; el.style.touchAction = 'none'; el.style.cursor = 'grab';
    var put = function (e) { var p = st.toUnits(e.clientX, e.clientY); ghost.style.left = 'calc(' + (p.x - w / 2) + '*1cqw)'; ghost.style.top = 'calc(' + (p.y - h / 2) + '*1cqw)'; return p; }, end = function () { if (ghost) ghost.remove(); ghost = null; from = null; el.style.opacity = ''; };
    el.addEventListener('pointerdown', function (e) { if (!X.started() || X.won()) return; from = [e.clientX, e.clientY]; eat = false; try { el.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } });
    el.addEventListener('pointermove', function (e) { if (!from) return; if (!ghost) { if (Math.abs(e.clientX - from[0]) + Math.abs(e.clientY - from[1]) < 9) return; ghost = doc.createElement('div'); ghost.style.cssText = 'z-index:48;pointer-events:none;width:' + w + 'cqw;height:' + h + 'cqw'; ghost.innerHTML = html(); st.el.appendChild(ghost); el.style.opacity = '.35'; sound('tick'); } put(e); });
    el.addEventListener('pointerup', function (e) { var g = ghost, p = g ? put(e) : null; end(); if (!g) return; if (!drop(p.x, p.y)) sound('no'); eat = true; setTimeout(function () { eat = false; }, 60); }); el.addEventListener('pointercancel', end);
    el.addEventListener('click', function (e) { if (eat) { eat = false; e.stopImmediatePropagation(); } }, true);
  };
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, same = function (a, b) { return a.length === b.length && a.every(function (v, i) { return v === b[i]; }); }, cap = function (t) { return t.charAt(0).toUpperCase() + t.slice(1); };
  var kase = function (y, h, sign) { var v = P.grad(NOW); return v.def + D.rect(2, y - 1, 96, h + 3, 'rgba(10,5,30,.4)', 3) + D.rect(2, y - 2, 96, h + 2.600, '#6b4424', 2.600) + D.rect(2, y - 2, 96, 1.200, '#a9753f', 1) + D.rect(4, y, 92, h - 1.400, v.url, 1.600) + D.poly([[14, y], [27, y], [12, y + h - 1.400], [4, y + h - 1.400], [4, y + 24]], '#ffffff', 'opacity=".07"') + D.poly([[70, y], [76, y], [58, y + h - 1.400], [52, y + h - 1.400]], '#ffffff', 'opacity=".07"') + brass(50, y - 0.6, sign.length * 2.150 + 5, 5.600, 1) + K.txt(50, y + 0.9, sign, 3.700, INK); };

  var JOBS = {
    /* ------------------------------------------------ hang the tags, put the beetles back, crown a stack */
    plot: {
      read: function (o, no) {
        var parts = o.plot, top = o.top || 1, n = parts * top, r = { kind: 'plot' + (o.cut ? 'cut' : '') + (o.tags ? 'tags' : '') + (o.pins ? 'pins' : ''), parts: parts, top: top, n: n, cut: !!o.cut, items: [], crown: o.crown || '', pins: [] }; if ([2, 4, 8].indexOf(parts) < 0 || n > 8 || (top !== 1 && top !== 2)) no('needs `plot` 2, 4 or 8 with at most 8 marks, and `top` 1 or 2');
        var on = function (t) { var f = num(t), k = f.v * parts; if (!(k > 0 && k <= n && Math.abs(k - Math.round(k)) < 1e-9)) no(t + ' is not a mark on this line'); f.k = Math.round(k); return f; };
        r.show = (o.show || []).map(on); (o.tags || []).forEach(function (t) { r.items.push({ k: 'tag', f: on(t) }); }); (o.pins || []).forEach(function (t, i) { var it = { k: 'pin', f: on(t), c: BUGS[i % 8] }; r.items.push(it); r.pins.push(it.f.k); }); if (!r.items.length) no('needs `tags` or `pins`');
        r.ans = r.items.map(function (q) { return q.f.k; });
        if (r.crown) { var cnt = {}, best = 0, tie = false, s = r.pins.slice().sort(function (a, b) { return a - b; }), at; r.pins.forEach(function (k) { cnt[k] = (cnt[k] || 0) + 1; }); Object.keys(cnt).forEach(function (k) { if (cnt[k] > best) { best = cnt[k]; at = +k; tie = false; } else if (cnt[k] === best) tie = true; }); if (r.crown === 'most' && tie) no('`crown: most` needs one stack that is the tallest'); if (r.crown === 'longest') at = s[s.length - 1]; if (r.crown === 'shortest') at = s[0]; if (!at) no('`crown` is most, longest or shortest, with pins'); r.items.push({ k: 'crown', f: { k: at, v: at / parts } }); r.ans.push(at); }
        if (!Array.isArray(o.trap) || o.trap.length !== r.ans.length || !o.trap.every(function (k) { return int(k, 1, n); }) || same(o.trap, r.ans)) no('needs a `trap`: ' + r.ans.length + ' marks (1 to ' + n + ') that are not ' + r.ans.join(', ')); r.trap = o.trap; return r;
      },
      data: function (G) { return { put: G.r.ans.map(function () { return 0; }), cut: G.r.cut ? 1 : G.r.parts }; }, action: 'Good night!',
      say: function (r) { return r.cut ? 'Cut the line first. Then put everything in its place.' : r.items[0].k === 'tag' ? 'Drag the tag to its mark.' : 'Drag each ' + (DRINK ? 'cup' : 'beetle') + ' above its mark.'; },
      ask: function (r) { return r.cut ? 'Cut the line until every amount has a mark!' : JOBS.plot.line(r, 0); },
      line: function (r, i) { var q = r.items[i]; if (!q) return 'Is everything in its place? Say good night!'; if (q.k === 'tag') return 'This tag fell off. Where is ' + q.f.t + ' ' + unit() + '?'; if (q.k === 'pin') return DRINK ? 'This beetle drank ' + q.f.t + ' cup. Where does it go?' : 'This beetle is ' + q.f.t + (q.f.v > 1 ? ' inches' : ' inch') + ' long. Where does it sleep?'; return r.crown === 'most' ? 'Which ' + (DRINK ? 'amount' : 'length') + ' comes most? Give it the crown!' : r.crown === 'longest' ? 'Which is the ' + (DRINK ? 'biggest amount' : 'longest') + '? Give it the crown!' : 'Which is the ' + (DRINK ? 'smallest amount' : 'shortest') + '? Give it the crown!'; },
      win: function (r) { var t = r.items.filter(function (q) { return q.k === 'tag'; }).map(function (q) { return q.f; }); if (t.length > 1) return 'In order: ' + t.slice().sort(function (a, b) { return a.v - b.v; }).map(function (f) { return f.t; }).join(', ') + '.'; return r.crown === 'most' ? low(r.ans[r.ans.length - 1], r.parts) + ' ' + unit() + ' comes most.' : 'Every ' + (DRINK ? 'cup' : 'beetle') + ' is above its number.'; },
      why: function (r) { var i, q; for (i = 0; i < r.items.length; i++) if (r.ans[i] !== r.trap[i]) break; q = r.items[i]; return q.k === 'crown' ? 'Look at the stacks above the line again.' : q.f.a === 1 && q.f.b > 2 ? '1/' + q.f.b + ' is one of ' + q.f.b + ' equal parts. More parts means smaller parts.' : 'Count the equal parts from 0. ' + q.f.t + ' is ' + r.ans[i] + (r.ans[i] === 1 ? ' part.' : ' parts.'); },
      steps: function (r, slip) { var c = Math.round(Math.log(r.parts) / Math.LN2); return (r.cut ? [{ tap: 'cut', times: c }] : []).concat((slip ? r.trap : r.ans).map(function (k) { return { tap: 's' + k }; })); },
      check: function (r, d) { return same(d.put, r.ans); }, trap: function (r, d) { return same(d.put, r.trap); }, ready: function (r, d) { return d.put.every(function (k) { return k > 0; }); },
      how: function (r) { var c = r.cut ? Math.round(Math.log(r.parts) / Math.LN2) : 0, a = r.cut ? [{ at: 0, say: 'Each cut makes every part half as big.' }] : []; return a.concat([{ at: c, say: DRINK ? 'The tube shows how much ' + r.items[0].f.t + ' cup is.' : 'The beetle lies on the line. Its nose is at ' + r.items[0].f.t + '.' }, { at: c + 1, say: r.items[1] && r.items[1].k === 'pin' ? 'Same number again? Stack them up.' : 'Then the next one.' }]); },
      lesson: function (r) { var c = r.cut ? Math.round(Math.log(r.parts) / Math.LN2) : 0, a = r.items[0].f, b = r.items.filter(function (q) { return q.f.k !== a.k && q.k !== 'crown'; })[0] || r.items[0]; return (r.cut ? [{ at: 0, say: 'Halves, fourths, eighths: cut until each part is 1/' + r.parts + '.' }] : []).concat([{ at: c, say: 'Every part here is 1/' + r.parts + '. ' + a.t + ' is ' + a.k + ' of them from 0.' }, { at: c + 1, say: b.f.t + ' is ' + b.f.k + (b.f.k === 1 ? ' part' : ' parts') + ', so it is ' + (b.f.k < a.k ? 'shorter' : 'longer') + ' than ' + a.t + '.' }]); },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, sx = function (k) { return X0 + k * W / r.n; }, bad = [], hist = [], stretch = 0, cw = W / r.n, i, now = function () { return d.put.indexOf(0); }, last = -1;
        var itemFace = function (q, big) { // what the hand carries
          if (q.k === 'tag') return tag(0, 0, q.f, { free: true }); if (q.k === 'crown') return D.pic('👑', 0, 0, 11); return DRINK ? cup(0, 0, big ? 1.700 : 1.200, q.f.v / r.top, q.c) : topBug(0, 0, q.c, { awake: true, s: big ? 1.700 : 1.300 }); };
        var place = function (k) { return function () {
          var c = now(); bad = []; stretch = 0; if (k % (r.parts / d.cut)) return;
          if (c < 0) { for (var j = d.put.length - 1; j >= 0; j--) if (d.put[j] === k) { d.put[j] = 0; hist = hist.filter(function (h) { return h !== j; }); sound('tick'); X.say(JOBS.plot.line(r, now())); return; } sound('no'); return; }
          d.put[c] = k; d.moved = true; last = c; hist.push(c); sound(r.items[c].k === 'tag' ? 'chop' : 'pop'); fx.boom(st, r.items[c].k === 'crown' ? 'star' : 'dust', sx(k), 72, { n: 8 }); X.say(JOBS.plot.line(r, now())); }; };
        for (i = 1; i <= r.n; i++) K.hot(X, 's' + i, sx(i), 66, Math.min(cw, 20), 46, 'Mark ' + i, place(i));
        // the thing in your hand
        var cur = X.g(st.sprite({ id: 'cur', html: '', w: 56, h: 20, x: 51, y: 110, z: 9, label: 'Drag this to the line', tap: X.act(function () { sound('no'); X.say(now() < 0 ? 'All done? Say good night!' : r.items[now()].k === 'pin' && !DRINK ? 'Hee hee! That tickles!' : JOBS.plot.line(r, now())); }) }));
        grab(X, cur, function () { return '<svg viewBox="-8 -8 16 16" style="width:100%;height:100%;overflow:visible">' + (now() < 0 ? '' : itemFace(r.items[now()], true)) + '</svg>'; }, 16, 16, function (x, y) { if (now() < 0 || y > 96) return false; var k = 1, m = 99; for (var j = 1; j <= r.n; j++) if (j % (r.parts / d.cut) === 0 && Math.abs(sx(j) - x) < m) { m = Math.abs(sx(j) - x); k = j; } st.sprites['s' + k].el.click(); return true; });
        X.key('undo', '↩', 11, 14, false, 'Take the last one back', function () { bad = []; stretch = 0; if (!hist.length) { sound('no'); return; } d.put[hist.pop()] = 0; last = -1; sound('tick'); X.say(JOBS.plot.line(r, now())); }, 5, 110, 14);
        if (r.cut) X.key('cut', '✂️ Cut', 88, 21, true, 'Cut every part in half', function () { bad = []; if (d.cut >= r.parts) { sound('no'); X.say('Any smaller and I need a new pair of glasses!'); return; } d.cut *= 2; d.moved = true; sound('chop'); fx.shake(st, 0.6); for (var j = 1; j < d.cut * r.top; j += 2) fx.boom(st, 'spark', X0 + j * W / (d.cut * r.top), BL, { n: 7 }); X.say(d.cut * r.top + ' equal parts!'); }, 4.600, 110, 14);
        return {
          draw: function () {
            var s = kase(44, 50, DRINK ? 'CUPS OF NECTAR' : 'HOW LONG? INCHES'), c = now(), q = c >= 0 ? r.items[c] : null, step = r.parts / d.cut, cnt = {}, show = X.teach >= 2 || X.help, j, x;
            for (j = 1; j <= r.n; j++) { var on = j % step === 0; st.sprites['s' + j].el.style.display = on && X.started() ? '' : 'none'; if (on && !X.won()) s += D.rect(sx(j) - Math.min(cw, 14) / 2 + 0.7, 49, Math.min(cw, 14) - 1.400, BL - 50, 'rgba(255,255,255,.07)', 1.400); }
            // the brass line, its marks and its tags
            s += brass(50, BL + 0.9, 92, 2, 0.6); for (j = 0; j <= r.n; j++) if (j % step === 0) { var main = j % r.parts === 0; s += D.line(sx(j), BL - (main ? 3 : 2), sx(j), BL + 3.200, '#fff3cf', main ? 0.9 : 0.6); }
            s += tag(X0, 88, num(0)); if (!r.show.some(function (f) { return f.k === r.n; }) && !r.items.some(function (z) { return z.k === 'tag' && z.f.k === r.n; })) s += tag(sx(r.n), 88, num(r.top)); r.show.forEach(function (f) { if (f.k % step === 0) s += tag(sx(f.k), 88, f); });
            // what is there already
            r.items.forEach(function (z, k) { var at = d.put[k]; if (!at) return; x = sx(at); var fresh = k === last && !X.won(); if (z.k === 'tag') s += tag(x, 88, z.f, { more: fresh ? 'class="k-pop"' : '' }); else if (z.k === 'pin') { cnt[at] = (cnt[at] || 0) + 1; var yy = BL - 5.200 - (cnt[at] - 1) * 7.900; s += '<g' + (X.won() ? ' class="k-bob" style="animation-delay:-' + (k * 0.3).toFixed(1) + 's"' : fresh ? ' class="k-pop"' : '') + '>' + (DRINK ? cup(x, yy + 0.6, 0.98, z.f.v / r.top, z.c) : topBug(x, yy, z.c, { s: 1.050 })) + '</g>'; } });
            if (r.crown) { var ck = r.items.length - 1, ca = d.put[ck]; if (ca) s += D.pic('👑', sx(ca), BL - 7 - (cnt[ca] || 0) * 7.900, 8, 'class="k-pop"'); }
            if (!X.won() && !bad.length) { var wait = r.items.filter(function (z, k) { return z.k === 'pin' && !d.put[k] && k !== c; }), only = r.pins.length ? wait : [{ c: BUGS[2] }, { c: BUGS[4] }, { c: BUGS[0] }].slice(0, 3); only.slice(0, 5).forEach(function (z, k) { s += '<g transform="translate(' + (14 + k * 17 + (k % 2) * 4) + ' ' + (53 + (k % 2) * 4) + ') rotate(' + [-24, 30, -60, 14, 70][k] + ')"><g class="k-bob" style="animation-duration:' + (0.7 + k * 0.13) + 's">' + topBug(0, 0, z.c, { awake: true, s: 0.8 }) + '</g></g>'; }); }
            // a wrong place: the real beetle lies down on the line and shows its length
            bad.forEach(function (w, j2) { x = sx(w.at); if (w.q.k === 'pin' && j2) return; if (w.q.k === 'pin') s += D.path('M' + x + ' 52Q' + (x + sx(w.q.f.k)) / 2 + ' 42 ' + sx(w.q.f.k) + ' 54', 'none', 'stroke="#ffe27a" stroke-width=".7" stroke-dasharray="1.400 1.200"'); s += '<g class="k-shake" opacity=".8">' + (w.q.k === 'tag' ? tag(x, 88, w.q.f) : w.q.k === 'pin' ? (DRINK ? cup(x, 57, 1.050, w.q.f.v / r.top, w.q.c) : topBug(x, 57, w.q.c, { awake: true, s: 1.050 })) : D.pic('👑', x, 56, 8)) + '</g>'; });
            var lie = stretch ? bad[0] && bad[0].q : show && q && q.k !== 'crown' && d.cut === r.parts ? q : null; if (lie && lie.k !== 'crown') { var L = lie.f.k * cw, col = lie.c || BUGS[1]; s += (DRINK ? tube(X0, BL, L, W, col) : longBug(X0, BL, L, col, { wear: X.pick() })) + '<g class="k-glow">' + D.arrow(X0 + L, 55, X0 + L, 66, '#ffe27a', 1.300) + '</g>' + D.line(X0 + L, 67, X0 + L, BL + 2, '#ffe27a', 0.5, 'stroke-dasharray="1.200 .9"'); }
            // the tray
            s += D.rect(20.500, 99.500, r.cut ? 55 : 60, 20.500, '#6b4424', 2.400) + D.rect(21.700, 100.600, r.cut ? 52.600 : 57.600, 18, '#efe0c4', 1.700); var left = d.put.filter(function (z) { return !z; }).length; if (!r.cut) s += D.circ(90, 106, 5.200, '#ffd23f', 'stroke="#8a5c12" stroke-width=".7"') + K.txt(90, 107.900, left, 5.200, INK) + K.txt(90, 115.600, 'to go', 3.300, '#fff3cf');
            var h = ''; if (q) { if (q.k === 'pin') { var len = q.f.v * (r.top === 2 ? 18 : 35); h = (DRINK ? longBug(-25, 6.200, 18, q.c, { wear: X.pick() }) + '<g transform="translate(0 .6)">' + cup(0, 0, 1.800, q.f.v / r.top, q.c) + '</g>' : longBug(-25, 6.200, len, q.c, { wear: X.pick() }) + (len < 13 ? D.line(-25 + len, 0.6, -10, -6.500, '#c9b48a', 0.4) + D.line(-25 + len, 6.200, -8, 7.400, '#c9b48a', 0.4) + D.line(6.500, 5.500, 10, 8.600, '#8a5c12', 1.900) + D.circ(0.6, -0.4, 8.600, '#e6f6ff', 'stroke="#c98a2e" stroke-width="1.300"') + longBug(-6.400, 5.200, 14, q.c, { wear: X.pick() }) + D.path('M-4.600 -5.200q2.600 -2.400 6 -2.200', 'none', 'stroke="#ffffff" stroke-width="1.100"') : '')) + '<g transform="translate(' + (r.cut ? 15.500 : 19) + ' 0)">' + brass(0, 0, 13, 14, 1.600) + fr(0, 0.2, q.f, 4.600, INK) + '</g>'; } else if (q.k === 'tag') h = '<g transform="scale(1.500)">' + tag(0, 0, q.f, { free: true }) + '</g>'; else h = D.pic('👑', 0, 0, 13); } else h = K.txt(0, 1.600, 'All in place!', 5, INK);
            cur.set({ html: '<svg viewBox="-28 -10 56 20" style="width:100%;height:100%;overflow:visible"><g class="' + (q && !X.won() ? 'k-bob' : '') + '">' + h + '</g></svg>', w: r.cut ? 50 : 56, h: 20 }); V.set(s);
          },
          point: function () { if (d.cut < r.parts) return [92, 116]; var c = now(); if (c < 0) return null; return [sx(r.ans[c]) + 1, 70]; },
          miss: function () {
            bad = []; d.put.forEach(function (k, j) { if (k !== r.ans[j]) bad.push({ q: r.items[j], at: k, j: j }); }); var b = bad[0], n = b.q.f; bad.forEach(function (w) { d.put[w.j] = 0; hist = hist.filter(function (z) { return z !== w.j; }); }); last = -1; stretch = 1;
            X.say(b.q.k === 'crown' ? 'Hmm, not that stack. Look again!' : DRINK ? n.t + ' cup fills the tube up to here!' : 'Look! ' + n.t + (n.v > 1 ? ' inches' : ' inch') + ' is only this long.'.replace(n.k < b.at ? '' : 'only ', '')); X.later(5600, function () { bad = []; stretch = 0; X.say(JOBS.plot.line(r, now())); });
          },
          spots: function () { return r.items.map(function (z) { return [sx(z.f.k), 68]; }); }
        };
      }
    },
    /* ------------------------------------------------ lay blocks as long as the answer. Then the beetles come and lie next to them */
    bench: {
      read: function (o, no) {
        var parts = o.plot || 8, k = o.bench, r = { kind: 'bench' + k, bench: k, parts: parts, n: parts, top: 1, pins: [] }; if (['diff', 'stack', 'pair'].indexOf(k) < 0) no('`bench` is diff, stack or pair'); if (parts !== 8) no('the bench works in eighths');
        r.pins = (o.pins || []).map(function (t) { var f = num(t); f.k = f.v * 8; if (!int(f.k, 1, 8)) no(t + ' is not a mark on this line'); return f; }); if (r.pins.length < 2) no('needs `pins`'); var s = r.pins.map(function (f) { return f.k; }).sort(function (a, b) { return a - b; }); r.lo = s[0]; r.hi = s[s.length - 1];
        if (k === 'stack') { r.of = num(o.of); r.of.k = r.of.v * 8; r.cnt = s.filter(function (v) { return v === r.of.k; }).length; if (r.cnt < 2) no('`of` names a length that comes two times or more'); r.row = s.filter(function (v) { return v === r.of.k; }); r.ans = r.cnt * r.of.k; } else { r.row = k === 'pair' ? [r.hi, r.lo] : [r.hi]; r.ans = k === 'pair' ? r.hi + r.lo : r.hi - r.lo; }
        if (!int(r.ans, 1, 12)) no('needs an answer from 1/8 to 12/8'); if (!int(o.trap, 1, 12) || o.trap === r.ans) no('needs a `trap` from 1 to 12 eighths that is not ' + r.ans); r.trap = o.trap; return r;
      },
      data: function () { return { list: [], n: 0 }; }, action: 'Measure!', say: function (r) { return 'Drag blocks to the bench. ' + (r.bench === 'diff' ? 'Fill the space between them.' : 'Make them as long as the line of beetles.'); },
      ask: function (r) { return r.bench === 'diff' ? 'Race! How much longer is the longest than the shortest?' : r.bench === 'pair' ? 'The longest and the shortest sleep in one line. How long is it?' : 'All the ' + r.of.t + ' inch beetles sleep in one line. How long is it?'; },
      win: function (r) { return r.bench === 'diff' ? r.hi + '/8 − ' + r.lo + '/8 = ' + r.ans + '/8 inch.' : r.row.map(function (v) { return v + '/8'; }).join(' + ') + ' = ' + r.ans + '/8' + (r.ans > 8 ? ', or ' + low(r.ans, 8) + ' inches.' : ' inch.'); },
      why: function (r) { return r.bench === 'diff' ? 'That is both of them together. We want only the extra part.' : r.bench === 'stack' ? r.cnt + ' is how many beetles. Each one is ' + r.of.k + '/8 long.' : 'Do not count beetles. Read how long each one is.'; },
      steps: function (r, slip) { var v = slip ? r.trap : r.ans, out = []; [4, 2, 1].forEach(function (k) { var t = Math.floor(v / k); if (t) out.push({ tap: 'b' + k, times: t }); v -= t * k; }); return out; },
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; }, ready: function (r, d) { return d.n > 0; },
      how: function (r) { return [{ at: 0, say: 'First read the case. Above which number does it sleep?' }, { at: 1, say: 'These blocks are 1/2, 1/4 and 1/8 inch. Lay them down.' }]; },
      lesson: function (r) { return r.bench === 'diff' ? [{ at: 0, say: 'The longest is ' + r.hi + '/8. The shortest is ' + r.lo + '/8.' }, { at: 1, say: 'Lay blocks from the short nose to the long nose.' }, { at: 9, say: r.hi + ' eighths take away ' + r.lo + ' eighths is ' + r.ans + ' eighths.' }] : [{ at: 0, say: r.bench === 'stack' ? r.cnt + ' beetles sleep above ' + r.of.t + '. That is ' + r.of.k + '/8 each.' : 'The longest is ' + r.hi + '/8. The shortest is ' + r.lo + '/8.' }, { at: 1, say: 'In one line the lengths add up: ' + r.row.map(function (v) { return v + '/8'; }).join(' + ') + '.' }, { at: 9, say: 'That is ' + r.ans + '/8.' }]; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, B0 = 7, u = 7.100, base = 68.500, sx = function (k) { return X0 + k * W / 8; }, open = false;
        var lay = function (v) { return function () { open = false; if (d.n + v > 12) { sound('no'); X.say('The bench ends here!'); return; } d.list.push(v); d.n += v; d.moved = true; sound(['', 'tick', 'pop', '', 'chop'][v]); }; }, COL = { 1: '#f0476c', 2: '#3b82f6', 4: '#12b886' };
        var block = function (x, y, v, h) { var g = P.grad([P.light(COL[v], 0.35), COL[v], P.dark(COL[v], 0.2)]); return g.def + D.rect(x + 0.2, y, v * u - 0.4, h, g.url, 0.9, 'stroke="' + P.dark(COL[v], 0.35) + '" stroke-width=".3"') + D.rect(x + 0.8, y + 0.6, v * u - 1.600, 0.9, '#fff', 0.4, 'opacity=".5"') + fr(x + v * u / 2, y + h / 2 + 0.2, num(low(v, 8)), 3, '#ffffff'); };
        [4, 2, 1].forEach(function (v, i) { var w = [32, 22, 16][i], x = [19, 48, 69][i], face = '<svg viewBox="0 0 ' + w + ' 14" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none">' + block((w - v * u) / 2, 2.800, v, 8.200) + '</svg>', sp = X.g(st.sprite({ id: 'b' + v, html: '<div style="width:100%;height:100%;position:relative"><div class="lk-key" style="position:absolute;inset:0"></div>' + face + '</div>', w: w, h: 14, x: x, y: 114, z: 10, label: low(v, 8) + ' inch block', tap: X.act(lay(v)) })); grab(X, sp, function () { return '<svg viewBox="0 0 ' + v * u + ' 9" style="width:100%;height:100%;overflow:visible">' + block(0, 0, v, 8.200) + '</svg>'; }, v * u, 9, function (x1, y1) { if (y1 > 106) return false; sp.el.click(); return true; }); });
        X.key('undo', '↩', 90, 14, false, 'Take the last block back', function () { open = false; if (!d.list.length) { sound('no'); return; } d.n -= d.list.pop(); sound('tick'); }, 5, 114, 14);
        return {
          draw: function () {
            var on = open || X.won() || X.teach >= 2 || X.demo, show = X.teach >= 1 || X.help || X.won(), s = kase(43, 38, 'HOW LONG? INCHES'), cnt = {}, j, x, at;
            s += brass(50, base + 0.9, 92, 2, 0.6); for (j = 0; j <= 8; j++) { s += D.line(sx(j), base - (j % 8 ? 1.800 : 2.600), sx(j), base + 3, '#fff3cf', j % 8 ? 0.6 : 0.9); s += brass(sx(j), base + 6.300, 7.400, 7.600, 1) + fr(sx(j), base + 6.600, num(j ? low(j, 8) : 0), 2.900, INK); }
            r.pins.forEach(function (f, k) { cnt[f.k] = (cnt[f.k] || 0) + 1; var out = r.bench === 'stack' ? f.k === r.of.k : (f.k === r.lo || f.k === r.hi) && cnt[f.k] === 1; if (show && out && !on) s += D.circ(sx(f.k), base - 4.200 - (cnt[f.k] - 1) * 6.300, 3.900, 'none', 'stroke="#ffe27a" stroke-width=".7"'); s += '<g' + (on && out ? ' opacity=".25"' : '') + '>' + topBug(sx(f.k), base - 4.200 - (cnt[f.k] - 1) * 6.300, BUGS[k % 8], { s: 0.82 }) + '</g>'; });
            // the bench: a ruler in eighths, the beetles in the upper lane, the blocks in the lower lane
            s += D.rect(3, 82.500, 94, 23, '#6b4424', 2) + D.rect(4.200, 83.600, 91.600, 20.600, '#f6e7c8', 1.400) + D.rect(B0, 99.600, 12 * u, 3.600, '#ffe9a8', 0.5, 'stroke="#a8741a" stroke-width=".4"'); for (j = 0; j <= 12; j++) { s += D.line(B0 + j * u, 99.600, B0 + j * u, 99.600 + (j % 8 === 0 ? 3.600 : j % 2 ? 1.400 : 2.200), '#7a4f10', j % 8 ? 0.35 : 0.7); if (j % 4 === 0) s += K.txt(B0 + j * u + (j ? j === 12 ? -2 : 0.8 : 0.9), 102.700, j / 8 % 1 ? '' : j / 8, 2.900, '#7a4f10', 'start') + (j === 4 ? K.txt(B0 + j * u + 0.8, 102.700, '1/2', 2.700, '#7a4f10', 'start') : ''); }
            var byK = function (k) { var i; for (i = 0; i < r.pins.length; i++) if (r.pins[i].k === k) return BUGS[i % 8]; return BUGS[0]; }, from = r.bench === 'diff' && on ? r.lo : 0;
            if (on) { at = 0; if (r.bench === 'diff') { s += '<g transform="translate(' + B0 + ' 90.200) scale(1 .84)">' + longBug(0, 0, r.hi * u, byK(r.hi), { wear: X.pick() }) + '</g>' + D.line(B0 + r.hi * u, 84.500, B0 + r.hi * u, 99, '#c92a2a', 0.5, 'stroke-dasharray="1.200 .9"'); s += '<g transform="translate(' + B0 + ' 98.600) scale(1 .86)">' + longBug(0, 0, r.lo * u, byK(r.lo)) + '</g>'; } else { var idx = 0; r.pins.forEach(function (f, k) { if (r.bench === 'stack' && f.k === r.of.k) { s += longBug(B0 + at * u, 90.200, f.k * u, BUGS[k % 8], { sleep: true }); at += f.k; idx += 1; } }); if (r.bench === 'pair') { s += longBug(B0, 90.200, r.hi * u, byK(r.hi), { sleep: true }) + longBug(B0 + r.hi * u, 90.200, r.lo * u, byK(r.lo), { sleep: true }); at = r.hi + r.lo; } s += D.line(B0 + at * u, 84.500, B0 + at * u, 99, '#c92a2a', 0.5, 'stroke-dasharray="1.200 .9"'); } }
            else s += K.txt(50, 89.300, r.bench === 'diff' ? 'longest and shortest, please' : r.bench === 'pair' ? 'one line, please' : 'all the ' + r.of.t + 's, please', 3.700, '#a98a5e');
            at = from; d.list.forEach(function (v, k) { x = B0 + at * u; if (at < 12) s += '<g' + (k === d.list.length - 1 && !X.won() ? ' class="k-pop"' : '') + '>' + block(x, 91.200, v, 7) + '</g>'; at += v; });
            if (d.n) s += brass(88.500, 87.200, 13, 7.200, 1.200) + (show ? K.txt(88.500, 88.800, d.n + '/8', 4.400, INK) : K.txt(88.500, 88.900, '?', 4.800, INK)); V.set(s);
          },
          point: function () { var v = r.ans - d.n; return !v ? null : v < 0 ? [94, 119] : v >= 4 ? [22, 119] : v >= 2 ? [51, 119] : [72, 119]; },
          miss: function () { open = true; X.say(d.n === r.trap && r.bench !== 'diff' ? 'That is ' + d.n + '/8. The beetles are longer!' : d.n > r.ans ? 'Too long! The blocks stick out.' : 'Too short! The blocks end too soon.'); X.later(6500, function () { open = false; X.say(X.askFor()); }); },
          spots: function () { return [[B0 + r.ans * u, 90], [50, 60]]; }
        };
      }
    }
  };

  S.shell.add('beetlemuseum', function (spec) {
    NOW = VEL[spec.velvet] || VEL.green; DRINK = !!spec.drink;
    // fractions in the words look like the ones on the brass tags: one number above the other
    var pile = function (t) { return typeof t === 'string' ? t.replace(/\{?(\d+)\/(\d+)\}?/g, '{$1/$2}') : Array.isArray(t) ? t.map(pile) : t && t.say ? Object.assign({}, t, { say: pile(t.say) }) : t; }, tidy = function (o) { ['hint', 'why', 'win'].forEach(function (k) { if (o[k] && String(o[k]).indexOf('{') < 0) o[k] = pile(o[k]); }); (o.alt || []).forEach(tidy); };
    tidy(spec); (spec.rounds || []).forEach(tidy);
    var J = function (G) { return JOBS[G.r.job]; }, of = function (k) { return function (G) { var v = J(G)[k]; return pile(typeof v === 'function' ? v(G.r) : v); }; };
    return K.build('beetlemuseum', spec, {
      picks: ['👑', '🎩', '🎀', '🌸', '🧢', '🎧'], pickKey: 'wear', pickLabel: 'The beetles wear this', lines: ['What do your beetles wear?', 'Do not wake them! Do not tap the box!'], intro: 'Pick what the beetles wear. Then do NOT tap the box!',
      host: '🦋', hostLabel: 'Mothilda, the night guard', emoji: '🪲', done: 'The museum is open!', last: 'Last case. The sun is coming up!', askSize: 4.300, cheerAt: [50, 40], pickY: 112, finale: 4000,
      read: function (o, name) { var no = function (m) { fail('beetlemuseum', name + ' ' + m); }, job = o.bench ? 'bench' : o.plot ? 'plot' : ''; if (!job) no('needs `plot` or `bench`'); var r = JOBS[job].read(o, no); r.job = job; return r; },
      data: function (G) { return J(G).data(G); }, say: of('say'), ask: of('ask'), action: of('action'), win: of('win'), why: of('why'), lesson: of('lesson'), how: of('how'), steps: function (G, slip) { return J(G).steps(G.r, slip); },
      check: function (r, d) { return JOBS[r.job].check(r, d); }, trap: function (r, d) { return JOBS[r.job].trap(r, d); }, ready: function (r, d) { return JOBS[r.job].ready(r, d); },
      scene: function (X) {
        var st = X.stage, sky = K.view(X, 0, 22, 100, 22, 2, true), show = K.view(X, 0, 26, 100, 98, 3, true), V = K.view(X, 0, 26, 100, 98, 4), rap = 0, H;
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 60, h: 46, x: 50, y: 76, label: 'The box', hand: [58, 80], onTap: function (n) { rap = n; sound(n === 3 ? 'toot' : 'chop'); fx.shake(st, 0.4 + n * 0.4); fx.note(st, 50, 52, ['Zzz... huh?', 'Hey!', 'FREE!'][n - 1], '#ffe27a'); if (n === 3) [0, 1, 2, 3, 4, 5].forEach(function (k) { fx.fly(st, '', [50, 72], [k % 2 ? 108 : -8, 60 + k * 9], { html: '<svg viewBox="-6 -6 12 12" style="width:100%">' + topBug(0, 0, BUGS[k], { awake: true }) + '</svg>', size: 13, ms: 700 + k * 90, high: 22 - k * 2, spin: k % 2 ? 360 : -360 }); }); else fx.boom(st, 'dust', 50, 62, { n: 12 }); } });
        var say = X.say; X.say = function (t) { say(pile(t)); };
        H = JOBS[X.r.job].scene(X, V);
        return {
          draw: function () {
            var k = X.index + (X.won() ? 1 : 0), s = hall(k, X.won(), 22.500, false), lit = P.glow(60, 31, 9, '#ffe27a', k > 3 ? 0.4 : 0.85) + D.line(60, 20, 60, 28, '#3a3f5c', 0.6) + D.path('M55.500 31.500q0 -4 4.500 -4t4.500 4z', '#3a3f5c') + D.oval(60, 31.700, 3.600, 1.200, '#fff6cf'), far = [26, 18, 11, 5, 0][Math.min(4, k)];
            sky.set(s + lit + moth(66 + far, 33 + (k % 2) * 2, 0.72));
            if (!X.started()) {
              var g = P.grad(['#d9a565', '#a86f34']); if (X.step() === 0) { s = [[8, 66, 30, 0], [52, 72, 40, 2], [20, 94, 22, 4], [50, 98, 46, 1]].map(function (q, i) { return '<g class="k-bob" style="animation-delay:-' + i * 0.5 + 's">' + longBug(q[0], q[1], q[2], BUGS[q[3]], { wear: X.PICKS[(i * 2) % 6] }) + '</g>'; }).join(''); }
              else s = g.def + D.oval(50, 99, 32, 3, 'rgba(10,5,30,.4)') + '<g' + (rap ? ' class="k-shake"' : '') + '>' + (rap ? [38, 50, 62].map(function (x, i) { return topBug(x, 70 - (rap - 1) * 3, BUGS[i], { awake: true, s: 1.900 }); }).join('') : '') + D.rect(22, 72, 56, 26, g.url, 2, 'stroke="#6b4424" stroke-width="1.200"') + D.line(23, 81, 77, 81, '#8a5a28', 0.6) + D.line(23, 89.500, 77, 89.500, '#8a5a28', 0.6) + sign2(50, 85.500) + '<g transform="rotate(' + (rap ? -8 * rap : 0) + ' 22 72)">' + D.rect(19, 67 - (rap ? 1 : 0), 62, 6, '#c98f4c', 1.600, 'stroke="#6b4424" stroke-width="1.200"') + '</g>' + (rap ? '' : D.text(74, 62, 'z', 7, '#dfe6ff') + D.text(80, 56, 'z', 5, '#dfe6ff')) + '</g>';
              show.set(s); return;
            }
            show.set(''); H.draw();
          },
          point: function () { return X.teach >= 2 || X.help || (X.teach >= 1 && !X.d.moved) ? H.point() : null; },
          miss: function () { sound('toot'); fx.shake(st, 0.6); H.miss(); },
          win: function () { H.spots().slice(0, 7).forEach(function (q, i) { X.sk.after(120 + i * 150, function () { fx.boom(st, 'star', q[0], q[1], { n: 8 }); sound('pop'); }); }); X.sk.after(500, function () { fx.boom(st, 'confetti', 50, 60, { n: 40 }); }); X.say(LINES[X.index % 5]); if (X.index === X.total - 1) fx.finale(X, ['#ffe27a', '#12b886', '#f0476c', '#3b82f6']); }
        };
      }
    });
  });
  function sign2(x, y) { return brass(x, y, 34, 13, 1.600) + K.txt(x, y - 0.4, 'BEETLES', 5.600, INK) + K.txt(x, y + 4.200, 'shhh! asleep', 3.200, '#6b4308'); }
})();
