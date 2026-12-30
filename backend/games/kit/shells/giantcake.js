/* Sidekick game shell: giantcake. Giant Cake, Mouse Cake. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Bo the giant and Pip the mouse share a tea table. Fractions can only be compared when the cakes are the same size. Five jobs:
     crown: [[2, 3], [3, 4]], trap: 'same'       two cakes of the same size, Bo's share and Pip's share. Cut both until the pieces match
                                                 (same bottom number) or until both have the same number of pieces (same top number),
                                                 then crown the one who has more. trap: 'bo', 'pip' or 'same', crowned without a cut that helps.
     fair: [[1, 3], [1, 2]], size: 2             Pip's cake is smaller (size 1 to 4, Bo's is 5). Pull it to the same size, then crown the bigger share.
                                                 The slip crowns the bigger fraction while the cakes are still different.
     share: [1, 2], of: 2, by: 2, trap: 1        Bo ate 1/2 of his cake, which is 2 times as long as Pip's. Line up halves of Pip's cakes until they
                                                 are as much as Bo's share. trap: how many pieces the slip lines up. dec: true says 0.5, not 1/2.
     ice: 40, trap: 4                            two square cakes of the same size. Bo's shows 0.4 in tenths. Ice hundredths on Pip's to match: 0.40.
     story: [3, 2], d: 8, trap: 'cut'            Pip eats 3/8, Bo eats 2/8 more. Mark it all on one cake: 5/8. trap 'cut': 5 pieces of a cake cut in 16.
     story: [5, -2], d: 6, trap: 2               5/6 is there, 2/6 is eaten: 3/6 is left. trap: how many pieces are left when it slips. path: true makes it a path.
   A marker such as asPerp: true tells "Let's do one together" which rounds teach the same idea.
   Round keys: one of the five above; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, room ('plum', 'sage', 'sky', 'honey'), tops (six emoji), play (false: no warm-up), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, room = 'plum', uid = 0, INK = '#4a2a3a', EDGE = 53;
  var ROOMS = { plum: ['#4b2f63', '#8a5790', '#f8dfe3', '#e9b9c4'], sage: ['#33594f', '#6d9a83', '#e2f1e2', '#b4d6bd'], sky: ['#2f4d7c', '#6f97c4', '#e1eefb', '#b3cfec'], honey: ['#7a4a2b', '#c98d4b', '#fcefd2', '#ecd09a'] };
  var ICING = [['#ff6f91', '#ffb84a'], ['#7a86f0', '#ffa06b'], ['#f3a712', '#e8628f'], ['#58b368', '#f49ac1'], ['#a86be0', '#ffcb47'], ['#f0793a', '#4fb6c9']];

  /* ---------------------------------------------------------------- Bo and Pip */
  // Pip's face, 0 to 100. A crumb on the whiskers, always
  var pipFace = function (m) {
    var g = P.grad(['#ffffff', '#d9d4ea', '#aaa2c8'], 'ball'), ear = function (x) { return D.circ(x, 24, 19, '#b7afd3') + D.circ(x, 25, 12.5, '#ffb7cb'); }, eye = function (x) { return m === 'yay' ? '<path d="M' + (x - 6) + ' 52q6 -9 12 0" fill="none" stroke="#33264d" stroke-width="3.800" stroke-linecap="round"/>' : D.circ(x, 51, m === 'oh' ? 8 : 6.400, '#33264d') + D.circ(x + 2.200, 48.400, 2.300, '#ffffff'); };
    return g.def + ear(21) + ear(79) + '<path d="M24 100q2 -20 26 -20t26 20z" fill="#ff8fa8"/><path d="M36 83q14 9 28 0" fill="none" stroke="#ffffff" stroke-width="3" stroke-dasharray="1 5" stroke-linecap="round"/>' + '<path d="M50 24q32 2 32 34 0 22 -32 26 -32 -4 -32 -26 0 -32 32 -34z" fill="' + g.url + '"/>' + eye(37) + eye(63) + D.oval(28, 63, 5, 3.400, '#ff9fba', 'opacity=".7"') + D.oval(72, 63, 5, 3.400, '#ff9fba', 'opacity=".7"')
      + '<path d="M30 68l-16 -3M30 71l-15 3M70 68l16 -3M70 71l15 3" stroke="#8d84ad" stroke-width="1.400" stroke-linecap="round"/>' + D.oval(50, 64, 5, 3.800, '#ff6f91') + (m === 'yay' ? '<path d="M41 70q9 3 18 0 -2 11 -9 11t-9 -11z" fill="#8c2f4c"/>' : m === 'oh' ? D.oval(50, 75, 4.400, 5, '#8c2f4c') : '<path d="M43 71q3.500 4 7 0 3.500 4 7 0" fill="none" stroke="#33264d" stroke-width="2" stroke-linecap="round"/>') + D.circ(64, 72, 2, '#e0a45c') + D.circ(67.500, 74.500, 1.200, '#e0a45c')
      + '<path d="M36 20q14 -8 28 0l3 -16 -9 7 -8 -10 -8 10 -9 -7z" fill="#ffd23f" stroke="#d99a12" stroke-width="1"/>' + D.circ(50, 14, 2.200, '#ff6f91');
  };
  // Pip herself, about 9 wide and 12 tall, standing on (x, y)
  var pip = function (x, y, s, m, crown) { return P.at(x, y, s || 1, D.oval(0, 0.300, 4.400, 0.900, 'rgba(60,30,40,.22)') + '<path d="M3 -1.400q5 1 4.600 -3.200 -.2 -2.200 1.600 -2.600" fill="none" stroke="#e79ab0" stroke-width=".7" stroke-linecap="round"/>' + D.oval(0, -3, 3.500, 3.400, '#b7afd3') + D.oval(0, -2.400, 2.200, 2.300, '#f1eefa') + D.oval(-1.700, -0.200, 1.400, 0.700, '#ffb7cb') + D.oval(1.700, -0.200, 1.400, 0.700, '#ffb7cb') + D.circ(-3.300, -10.600, 2.200, '#a79ec9') + D.circ(3.300, -10.600, 2.200, '#a79ec9') + D.circ(-3.300, -10.500, 1.400, '#ffb7cb') + D.circ(3.300, -10.500, 1.400, '#ffb7cb') + D.oval(0, -8, 3.900, 3.300, '#cfc8e6') + (m === 'yay' ? '<path d="M-2.300 -8.200q.8 -1.200 1.600 0M.7 -8.200q.8 -1.200 1.600 0" fill="none" stroke="#33264d" stroke-width=".55" stroke-linecap="round"/><path d="M-2.800 -4.600l-2.600 -2.400M2.800 -4.600l2.600 -2.400" stroke="#b7afd3" stroke-width="1.200" stroke-linecap="round"/>' : D.circ(-1.500, -8.300, m === 'oh' ? 0.850 : 0.650, '#33264d') + D.circ(1.500, -8.300, m === 'oh' ? 0.850 : 0.650, '#33264d')) + D.oval(0, -6.900, 0.700, 0.500, '#ff6f91') + (crown ? '<path d="M-2.200 -10.900q2.200 -.8 4.400 0l.6 -2.800 -1.600 1.200 -1.200 -1.800 -1.200 1.800 -1.600 -1.200z" fill="#ffd23f" stroke="#d99a12" stroke-width=".2"/>' : '')); };
  // Bo looks over the edge of the table. lit: how many candles burn on his cake hat. look: where his eyes go, -1 to 1
  var bo = function (m, look, lit) {
    uid += 1; var id = 'bo' + uid, sk = P.grad(['#ffd9b8', '#f0b58c', '#d9946b'], 'ball'), i, s = sk.def + '<defs><clipPath id="' + id + '"><rect x="0" y="20" width="100" height="' + (EDGE - 20) + '"/></clipPath></defs><g clip-path="url(#' + id + ')">', eye = function (x) { return m === 'yay' ? '<path d="M' + (x - 4) + ' 46.500q4 -5.600 8 0" fill="none" stroke="#3b2433" stroke-width="1.700" stroke-linecap="round"/>' : D.oval(x, 45.600, 4.400, m === 'oh' ? 5 : 4.300, '#ffffff') + D.circ(x + look * 1.700, 46.300, 2.300, '#5a3a22') + D.circ(x + look * 1.700, 46.300, 1.200, '#1f1420') + D.circ(x + look * 1.700 + 0.900, 45.200, 0.700, '#ffffff'); };
    for (i = 0; i < 9; i++) s += D.circ(28 + i * 5.500, 41.500 - Math.sin(i / 8 * Math.PI) * 6.500, 4.600, i % 2 ? '#c9602f' : '#b8522a'); s += D.circ(27.500, 48, 4.800, '#e8a67f') + D.circ(72.500, 48, 4.800, '#e8a67f') + D.oval(50, 57, 22.500, 21.500, sk.url) + D.oval(35, 52, 4, 2.400, '#ff8f7a', 'opacity=".45"') + D.oval(65, 52, 4, 2.400, '#ff8f7a', 'opacity=".45"') + eye(41) + eye(59);
    s += '<path d="M35.500 ' + (m === 'oh' ? 38 : 40) + 'q5 -3 10 -.6M64.500 ' + (m === 'oh' ? 38 : 40) + 'q-5 -3 -10 -.6" fill="none" stroke="#b8522a" stroke-width="2.200" stroke-linecap="round"/></g>';
    s += D.rect(39, 35.500, 22, 2, '#ffffff', 1) + D.rect(41, 30.400, 18, 5.600, '#ffe3ec', 1.200) + D.rect(41, 30.400, 18, 2.200, '#ff8fb0', 1); for (i = 0; i < 5; i++) { var x = 43 + i * 3.500; s += D.rect(x - 0.500, 27.600, 1, 3, i % 2 ? '#7fd1c7' : '#ffd23f', 0.300) + (i < lit ? D.circ(x, 26, 2, '#ffe27a', 'opacity=".45" class="k-glow"') + '<path d="M' + x + ' 24.200q1.600 1.900 0 3.500 -1.600 -1.600 0 -3.500z" fill="#ff9d2e"/>' : ''); }
    s += D.oval(50, EDGE - 0.800, 5, 4, '#f3a07c') + D.oval(48.400, EDGE - 2.200, 1.500, 1, '#ffffff', 'opacity=".5"'); [18, 82].forEach(function (cx, k) { for (i = 0; i < 4; i++) s += D.rect(cx - 7.200 + i * 3.700, EDGE - 3.600 + Math.abs(i - 1.500) * 0.500, 3.300, 7.400, '#f0b58c', 1.600, 'stroke="#d08a62" stroke-width=".35"') + D.rect(cx - 6.600 + i * 3.700, EDGE + 1.100, 2.100, 1.900, '#ffe1cc', 0.800); });
    return s;
  };

  K.look('giantcake', { world: 'night|none|0||bell|0', host: '🐭', fx: 'chomp', face: function (m) { return pipFace(m); }, art: function (p) {
    var c = ROOMS[room], T = p.T, y = p.top + EDGE, g = P.grad([c[0], c[1]]), t = P.grad([c[2], '#fffaf3', c[2]]), s = g.def + t.def + D.rect(0, 0, 100, T, g.url), i, j;
    // damask wall, a window for the giant and a door for the mouse
    for (j = 0; j < 7; j++) for (i = 0; i < 9; i++) { var x = i * 12.500 + (j % 2) * 6.250, z = 4 + j * 11.500; s += '<path d="M' + x + ' ' + (z - 3.400) + 'q3 2.600 0 6.800 -3 -4.200 0 -6.800z" fill="#ffffff" opacity=".07"/>' + D.circ(x, z + 5, 0.500, '#ffffff', 'opacity=".12"'); }
    s += P.glow(80, p.top - 4, 34, '#ffe9b0', 0.500) + D.rect(68, 1, 24, 30, '#fff4dc', 12) + D.rect(70, 3, 20, 26, '#2b3a6b', 10) + P.moon(82, 13, 3.600) + D.circ(75, 10, 0.400, '#fff') + D.circ(78, 20, 0.350, '#fff') + D.circ(87, 22, 0.400, '#fff') + D.line(80, 3, 80, 29, '#fff4dc', 1.100) + D.line(70, 16, 90, 16, '#fff4dc', 1.100);
    s += P.bunting(-2, p.top + 1, 62, 9, ['#ff9fb6', '#ffe08a', '#9fd8c9', '#b9c4f7']);
    // the table with a lace runner
    s += D.rect(0, y, 100, T - y, t.url) + D.rect(0, y, 100, 1.800, '#ffffff') + D.rect(0, y + 1.800, 100, 1, 'rgba(90,40,50,.14)'); for (i = 0; i < 26; i++) s += D.circ(i * 4, y + 4.600, 2, '#ffffff', 'opacity=".85"') + D.circ(i * 4, y + 4.600, 0.700, c[3]) + D.circ(i * 4 + 2, y + 7.400, 0.450, c[3]);
    for (j = 0; j < 7; j++) for (i = 0; i < 10; i++) s += '<path d="M' + (i * 11 + (j % 2) * 5.500) + ' ' + (y + 14 + j * 9) + 'm0 -1.500l1 1.500 -1 1.500 -1 -1.500z" fill="' + c[3] + '" opacity=".4"/>';
    s += D.rect(0, T - 7, 100, 7, c[3], 0, 'opacity=".5"'); for (i = 0; i < 21; i++) s += D.circ(i * 5, T - 7, 2.500, '#ffffff', 'opacity=".9"') + D.circ(i * 5, T - 7, 0.900, c[3]);
    if (p.H < 100) { s += '<g transform="translate(-85 -96) scale(2.7)">' + bo('idle', 0, 5) + '</g>' + D.rect(0, 47, 100, 60, t.url) + D.rect(0, 47, 100, 1.800, '#ffffff'); for (i = 0; i < 21; i++) s += D.circ(i * 5, 51.500, 2.300, '#ffffff', 'opacity=".9"') + D.circ(i * 5, 51.500, 0.800, c[3]); }
    return s;
  } });

  /* ---------------------------------------------------------------- cakes */
  // a long cake, x left, y bottom. o: d pieces, n iced ones, c icing, n2 and c2 a second icing, dim (the rest is a dotted outline), top (an emoji on every iced piece)
  var cake = function (x, y, w, h, o) {
    var i, pw = w / o.d, s = '', sp = P.grad(['#e9b06c', '#c98443']), va = P.grad(['#fffaf0', '#f6e6c6']), a = P.grad([P.light(o.c, 0.35), o.c]), b = o.c2 ? P.grad([P.light(o.c2, 0.35), o.c2]) : a, n = o.n || 0, n2 = o.n2 || 0;
    s += sp.def + va.def + a.def + (o.c2 ? b.def : '') + D.rect(x - 2.500, y + 0.200, w + 5, 2, '#ffffff', 1, 'stroke="#d9b36c" stroke-width=".4"') + D.oval(x + w / 2, y + 2.800, w * 0.44, 1.100, 'rgba(90,40,50,.16)');
    for (i = 0; i < o.d; i++) { var px = x + i * pw, on = i < n + n2, one = o.part ? !o.part(i) : i < n, u = !on ? va.url : one ? a.url : b.url; if (o.dim && !on) { s += D.rect(px + 0.300, y - h * 0.900, pw - 0.600, h * 0.900, 'rgba(255,255,255,.45)', 0.800, 'stroke="#c9a58d" stroke-width=".5" stroke-dasharray="1.400 1.200"'); continue; }
      s += D.rect(px, y - h * 0.640, pw + 0.050, h * 0.640, sp.url) + D.rect(px, y - h * 0.330, pw + 0.050, h * 0.090, on ? (one ? P.light(o.c, 0.5) : P.light(o.c2, 0.5)) : '#fff7e6') + D.rect(px, y - h, pw + 0.050, h * 0.460, u, 0.600); var k = Math.max(1, Math.round(pw / 3.400)), j; for (j = 0; j < k; j++) s += D.oval(px + (j + 0.500) * pw / k, y - h * 0.560, pw / k * 0.460, h * (0.070 + ((i + j) % 3) * 0.030), on ? (one ? o.c : o.c2) : '#f8ebd0'); s += D.rect(px + 0.400, y - h * 0.940, pw - 0.800, h * 0.080, '#ffffff', 0.400, 'opacity=".5"'); }
    for (i = 0; i <= o.d; i++) if (!o.dim || i <= n + n2) s += D.line(x + i * pw, y - h, x + i * pw, y, i % o.d ? '#7d4a2c' : '#b0713d', i % o.d ? 0.600 : 0.400);
    if (o.top && pw > 6.200) for (i = 0; i < n + n2; i++) s += D.pic(o.top, x + (i + 0.500) * pw, y - h - 1.400, Math.min(6, pw * 0.700));
    return s;
  };
  var plate = function (x, y, a, b, size, c) { var w = size * (String(a).length > 1 || String(b).length > 1 ? 1.900 : 1.500); return D.rect(x - w / 2, y - size * 1.340, w, size * 2.720, '#ffffff', 1.800, 'stroke="' + (c || '#d9b36c') + '" stroke-width=".8"') + D.frac(x, y, a, b, size, INK); };
  var tag = function (x, y, t, c, size) { size = size || 4.200; var w = String(t).length * size * 0.560 + 5; return D.rect(x - w / 2, y - size * 0.850, w, size * 1.660, c || INK, size * 0.700) + K.txt(x, y + size * 0.350, t, size, '#ffffff'); };
  var crownPic = function (x, y, s, more) { return P.at(x, y, s, '<path d="M-6 4h12l1.600 -9 -4.400 3.600L0 -6.500l-3.200 5.100L-7.600 -5z" fill="#ffd23f" stroke="#c98a12" stroke-width=".7" stroke-linejoin="round"/>' + D.rect(-6, 3, 12, 2.200, '#f7a51c', 0.800) + D.circ(0, 0.800, 1.200, '#ff5d8f') + D.circ(-3.600, 1.200, 0.800, '#7ad6e8') + D.circ(3.600, 1.200, 0.800, '#7ad6e8'), more); };
  var val = function (f) { return f[0] / f[1]; }, who = ['bo', 'same', 'pip'], dec = function (n, d) { return (n / d).toFixed(d === 100 ? 2 : 1); };

  // one line at a time in a lesson: a line for every press, and the ones left over after the last press
  var pace = function (lines, steps) { var n = steps.reduce(function (a, q) { return a + (q.times || 1); }, 0), L = lines.length; return lines.map(function (l, q) { return typeof l === 'object' ? l : { at: q ? (n >= L ? Math.floor(q * n / L) : Math.min(n, q)) : 0, say: l }; }); };
  S.shell.add('giantcake', function (spec) {
    room = ROOMS[spec.room] ? spec.room : 'plum';
    return K.build('giantcake', spec, {
      picks: ['🍓', '🫐', '🍋', '🍏', '🍇', '🍊'], pickKey: 'tops', pickLabel: 'Top the cakes with this', lines: ['Pick a topping!', 'Tap to stack 3 layers!'], intro: 'Pick a topping. Then stack a cake!',
      host: '🐭', hostLabel: 'Pip the mouse', emoji: '🍰', done: 'What a party!', finale: 4400, last: 'Last cake. You can do it!', askSize: 4.300, cheerAt: [50, 60],
      read: function (o, name) {
        var kinds = ['crown', 'fair', 'share', 'ice', 'story'], kind = kinds.filter(function (k) { return o[k] != null; })[0], r = { kind: kind, dec: !!o.dec }, no = function (t) { fail('giantcake', name + ' ' + t); }, isF = function (f) { return Array.isArray(f) && f[0] >= 1 && f[1] >= 2 && f[0] <= f[1] && f[1] <= 12; }, f = o[kind]; if (!kind) no('needs one of ' + kinds.join(', '));
        if (kind === 'crown' || kind === 'fair') {
          if (!Array.isArray(f) || !isF(f[0]) || !isF(f[1])) no('needs two fractions'); r.f = f; r.ans = Math.abs(val(f[0]) - val(f[1])) < 1e-9 ? 1 : val(f[0]) > val(f[1]) ? 0 : 2; r.size = o.size || 5;
          if (kind === 'crown') { r.trap = who.indexOf(o.trap); r.cuts = f[0][0] === f[1][0] ? [1, 1] : null;   // the shortest way: tops that match already, then matching bottoms, then matching tops
            [1, 0].forEach(function (w) { for (var t = 2; t <= 8 && !r.cuts; t++) for (var a = 1; a <= 4; a++) { var b = t - a; if (!r.cuts && b >= 1 && b <= 4 && f[0][1] * a <= 16 && f[1][1] * b <= 16 && f[0][w] * a === f[1][w] * b) r.cuts = [a, b]; } }); if (r.trap < 0 || !r.cuts || r.trap === r.ans) no('needs a `trap` (bo, pip, same) that is not the answer, and cuts of 1 to 4 that make the pieces match'); }
          else { if (!(r.size >= 1 && r.size <= 4)) no('needs `size` (1 to 4)'); r.trap = r.ans; }
        } else if (kind === 'share') { r.a = f[0]; r.b = f[1]; r.k = o.of; r.c = o.by; r.ans = f[0] * o.of * o.by / f[1]; r.trap = o.trap; r.dec = !!o.dec; r.max = o.of * o.by; if (!isF(f) || !(o.of >= 2 && o.of <= 4) || !(o.by >= 2) || r.ans % 1 || r.max > 20 || !(o.trap >= 1 && o.trap <= r.max) || o.trap === r.ans) no('needs `share`, `of` (2 to 4), `by` and a `trap`, so that the pieces come out even'); }
        else if (kind === 'ice') { r.n = f; r.ans = f; r.trap = o.trap; if (!(f >= 10 && f < 100 && f % 10 === 0) || !(o.trap >= 1 && o.trap <= 100) || o.trap === f) no('needs `ice` (10, 20, ... 90) and a `trap`'); }
        else { r.parts = f; r.d = o.d; r.path = !!o.path; var sum = f.reduce(function (x, y) { return x + y; }, 0); r.ans = sum; r.start = f[1] < 0 ? f[0] : 0; r.trap = o.trap; if (!Array.isArray(f) || !(o.d >= 3 && o.d <= 10) || !(sum >= 1 && sum <= o.d) || !(o.trap === 'cut' || (o.trap >= 0 && o.trap <= o.d && o.trap !== sum && o.trap !== r.start))) no('needs `story` parts that stay inside one cake, `d` (3 to 10) and a `trap`'); }
        return r;
      },
      data: function (G) { var r = G.r; return r.kind === 'crown' ? { a: 1, b: 1, w: -1 } : r.kind === 'fair' ? { s: r.size, w: -1 } : r.kind === 'story' ? { n: r.start, k: 1 } : { n: 0 }; },
      say: function (G) { var r = G.r; return { crown: 'Cut both cakes until the pieces match!', fair: 'Pull the small cake to the same size!', share: 'Line up pieces of Pip\u2019s cake!', ice: 'Slide over the cake to ice it!', story: r.path ? 'Slide along the path!' : r.start ? 'Slide back to take pieces away!' : 'Slide along the cake to eat it!' }[r.kind]; },
      ask: function (G) {
        var r = G.r, F = function (a, b) { return '{' + a + '/' + b + '}'; }, q = function (n) { return r.dec ? dec(n, r.b) : F(n, r.b); };
        if (r.kind === 'crown') return 'Bo ate ' + F(r.f[0][0], r.f[0][1]) + '. Pip ate ' + F(r.f[1][0], r.f[1][1]) + '. Crown the bigger share!'; if (r.kind === 'fair') return 'Bo ate ' + F(r.f[0][0], r.f[0][1]) + ', Pip ate ' + F(r.f[1][0], r.f[1][1]) + '. Same size cakes first, then crown!';
        if (r.kind === 'share') return 'Bo ate ' + q(r.a) + ' of HIS cake. Give Pip just as much!'; if (r.kind === 'ice') return 'Bo iced ' + dec(r.n / 10, 10) + ' of his cake. Ice just as much, in hundredths!';
        return r.start ? F(r.parts[0], r.d) + ' of a cake is there. Bo eats ' + F(-r.parts[1], r.d) + '. What is left?' : r.path ? 'Pip runs ' + r.parts.map(function (p) { return F(p, r.d); }).join(' mile, then ') + ' mile. How far in all?' : 'Pip eats ' + F(r.parts[0], r.d) + ', Bo eats ' + F(r.parts[1], r.d) + (r.parts[2] ? ', then Pip eats ' + F(r.parts[2], r.d) : '') + '. How much in all?';
      },
      action: function (G) { return { crown: 'Crown it!', fair: 'Crown it!', share: 'Ding ding!', ice: 'Taste it!', story: 'Tell Bo!' }[G.r.kind]; },
      win: function (G) {
        var r = G.r; if (r.kind === 'crown') { var c = r.cuts, x = [r.f[0][0] * c[0], r.f[0][1] * c[0]], y = [r.f[1][0] * c[1], r.f[1][1] * c[1]], s = r.ans === 1 ? ' is the same as ' : r.ans ? ' is less than ' : ' is more than '; return x[0] + '/' + x[1] + s + y[0] + '/' + y[1] + '.'; }
        if (r.kind === 'fair') return 'Now it is fair. Same size cakes, so ' + (r.dec ? dec(r.f[r.ans ? 1 : 0][0], r.f[r.ans ? 1 : 0][1]) : r.f[r.ans ? 1 : 0].join('/')) + ' is more.'; if (r.kind === 'share') return (r.dec ? dec(r.a, r.b) : r.a + '/' + r.b) + ' of a giant cake is ' + (r.dec ? dec(r.ans, r.c) : r.ans + '/' + r.c) + ' of a mouse cake!'; if (r.kind === 'ice') return dec(r.n / 10, 10) + ' = ' + dec(r.n, 100) + '. Same cake, same amount.';
        return r.parts.map(function (p, i) { return (i ? (p < 0 ? ' − ' : ' + ') : '') + Math.abs(p) + '/' + r.d; }).join('') + ' = ' + r.ans + '/' + r.d + (r.path ? ' mile' : '') + '. The pieces stay ' + ({ 3: 'thirds', 4: 'fourths', 5: 'fifths', 6: 'sixths', 8: 'eighths', 10: 'tenths' }[r.d] || 'the same') + '!';
      },
      why: function (G) { var r = G.r; return r.kind === 'crown' ? 'The pieces are not the same size yet. Cut until they match.' : r.kind === 'fair' ? 'Those cakes are not the same size. That is not fair!' : r.kind === 'share' ? 'The same fraction of a small cake is less cake.' : r.kind === 'ice' ? (r.trap < 10 ? 'One tenth is a whole strip of 10 little squares.' : 'Count the strips. Each strip is 10 hundredths.') : r.trap === 'cut' ? 'It is one ' + (r.path ? 'mile' : 'cake') + ' cut in ' + r.d + '. Do not cut it again!' : 'Count what is left on the plate.'; },
      // the words of "Watch one first!": what to do, and what the parts are
      how: function (G) {
        var r = G.r, k = r.kind;
        return pace(k === 'crown' ? ['The iced part is what they ate.', 'Cut the cakes until the pieces match.', { at: r.cuts[0] + r.cuts[1] - 2, say: 'Now give the crown to the one who had more.' }] : k === 'fair' ? ['Pip\u2019s cake is small. Pull it to the dotted line.', { at: 5 - r.size, say: 'Now give the crown to the bigger share.' }] : k === 'share' ? ['The big cake is Bo\u2019s. The little ones are Pip\u2019s.', 'Add little pieces until they reach the dotted line.'] : k === 'ice' ? ['Bo\u2019s cake is done. Ice Pip\u2019s cake just as much.'] : [r.path ? 'Pip runs along this path.' : 'This is one cake, cut in ' + r.d + ' pieces.', r.start ? 'Slide back to take away what Bo eats.' : 'Slide along for each part of the story.'], this.steps(G, false));
      },
      // the words of "Let's do one together"
      lesson: function (G) { return pace(this.words(G), this.steps(G, false)); },
      words: function (G) {
        var r = G.r, k = r.kind, f = r.f, NM = { 2: 'halves', 3: 'thirds', 4: 'fourths', 5: 'fifths', 6: 'sixths', 8: 'eighths', 10: 'tenths', 12: 'twelfths' }, q = function (n, d) { return r.dec ? dec(n, d) : n + '/' + d; };
        if (k === 'crown') { var a = r.cuts[0], b = r.cuts[1], x = [f[0][0] * a, f[0][1] * a], y = [f[1][0] * b, f[1][1] * b], cuts = a + b - 2, bot = x[1] === y[1], big = r.ans === 1 ? 'They are the same!' : (r.ans ? 'Pip' : 'Bo') + ' has more.'; return [cuts ? 'Different pieces are hard to compare. So we cut.' : (bot ? 'The pieces are the same size.' : 'Both ate ' + x[0] + ' pieces.')].concat(cuts ? [{ at: cuts, say: x[0] + '/' + x[1] + ' and ' + y[0] + '/' + y[1] + '. Now ' + (bot ? 'the pieces are the same size.' : 'both have ' + x[0] + ' pieces.') }] : []).concat([{ at: cuts + 1, say: bot ? 'Count them: ' + x[0] + ' and ' + y[0] + '. ' + big : 'Cut in ' + Math.min(x[1], y[1]) + ' makes the bigger pieces. ' + big }]); }
        if (k === 'fair') return ['Pip\u2019s cake is smaller. We cannot compare yet!', { at: 5 - r.size, say: 'Now the cakes are the same size.' }, { at: 6 - r.size, say: 'Look how far each one reaches. ' + q(f[r.ans ? 1 : 0][0], f[r.ans ? 1 : 0][1]) + ' is more.' }];
        if (k === 'share') return ['1 giant cake is as long as ' + r.k + ' mouse cakes.', q(r.a, r.b) + ' of the giant cake reaches to the dotted line.', { at: r.ans, say: 'It takes ' + r.ans + ' little pieces to get there.' }];
        if (k === 'ice') return ['Bo has ' + r.n / 10 + ' strips. Each strip is one tenth.', 'On Pip\u2019s cake, 1 strip is 10 little squares.', { at: r.n / 10, say: r.n / 10 + ' strips are ' + r.n + ' hundredths. ' + dec(r.n / 10, 10) + ' = ' + dec(r.n, 100) + '!' }];
        var p = r.parts, d = NM[r.d] || 'pieces'; return r.start ? ['The cake is cut in ' + r.d + '. We start with ' + p[0] + ' ' + d + '.', 'Bo eats ' + -p[1] + ' of them.', { at: -p[1], say: p[0] + ' − ' + -p[1] + ' = ' + r.ans + '. ' + r.ans + ' ' + d + ' are left.' }] : [(r.path ? 'The path' : 'The cake') + ' is cut in ' + r.d + ' parts: ' + d + '.', { at: p[0], say: p[0] + ' ' + d + '. Now ' + p.slice(1).join(' and ') + ' more.' }, { at: r.ans, say: p.join(' + ') + ' = ' + r.ans + '. The parts are still ' + d + '.' }];
      },
      steps: function (G, slip) {
        var r = G.r, out = [], n; if (r.kind === 'crown') { if (!slip) { if (r.cuts[0] > 1) out.push({ tap: 'cutA', times: r.cuts[0] - 1 }); if (r.cuts[1] > 1) out.push({ tap: 'cutB', times: r.cuts[1] - 1 }); } return out.concat([{ tap: 'w' + (slip ? r.trap : r.ans) }]); }
        if (r.kind === 'fair') return slip ? [{ tap: 'w' + r.ans }] : [{ tap: 'more', times: 5 - r.size }, { tap: 'w' + r.ans }];
        if (r.kind === 'ice') { n = slip ? r.trap : r.ans; if (n >= 10) out.push({ tap: 'ten', times: Math.floor(n / 10) }); if (n % 10) out.push({ tap: 'one', times: n % 10 }); return out; }
        if (r.kind === 'story') { if (slip && r.trap === 'cut') return [{ tap: 'cut' }].concat(r.start ? [{ tap: 'less', times: 2 * r.start - r.ans }] : [{ tap: 'more', times: r.ans }]); n = (slip ? r.trap : r.ans) - r.start; return [{ tap: n > 0 ? 'more' : 'less', times: Math.abs(n) }]; }
        return [{ tap: 'more', times: slip ? r.trap : r.ans }];
      },
      tell: function (G, d) { var f = G.r.f; if (G.r.kind !== 'crown') return null; return f[0][1] * d.a === f[1][1] * d.b ? 'The pieces are the same size now. Who has more of them?' : f[0][0] * d.a === f[1][0] * d.b ? 'Both have the same number of pieces now. Whose pieces are bigger?' : null; },
      check: function (r, d) { return r.kind === 'crown' ? d.w === r.ans && (r.f[0][1] * d.a === r.f[1][1] * d.b || r.f[0][0] * d.a === r.f[1][0] * d.b) : r.kind === 'fair' ? d.s === 5 && d.w === r.ans : r.kind === 'story' ? d.n === r.ans * d.k : d.n === r.ans; },
      trap: function (r, d) { return r.kind === 'crown' ? d.w === r.trap : r.kind === 'fair' ? d.w === r.ans && d.s !== 5 : r.kind === 'story' ? (r.trap === 'cut' ? d.k === 2 && d.n === r.ans : d.k === 1 && d.n === r.trap) : d.n === r.trap; },
      ready: function (r, d) { return r.kind === 'crown' || r.kind === 'fair' ? d.w >= 0 : d.moved; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, kind = r.kind, V = K.view(X, 0, 20, 100, 104, 3, true), layers = 0, hold = null, run = 0, shown = false, munch = 0, look = 0, mood = '', blown = 0, wish = '', guide = function () { return X.teach >= 2 || X.help; }, col = function () { return ICING[X.memo.kind][0]; }, col2 = function () { return ICING[X.memo.kind][1]; }, live = function () { return X.started() && !X.won(); }, press = function (id) { var sp = st.sprites[id]; if (sp) sp.el.click(); }, touched = function () { shown = false; run += 1; munch = 0; mood = ''; };
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 60, h: 42, x: 50, y: 80, label: 'The cake stand', hand: [60, 92], onTap: function (n) { layers = n; fx.boom(st, 'dust', 50, 94 - n * 8, { n: 14, colors: ['#ffffff', '#fff0d0'] }); fx.shake(st, 0.4); if (n === 3) fx.boom(st, 'star', 50, 70, { n: 20 }); } });
        var play = function (ms, fn, then) { var mine = run += 1, n = fx.calm ? 1 : Math.max(1, Math.round(ms / 40)), i = 0, go = function () { if (mine !== run) return; i += 1; fn(i / n); paint(); if (i < n) X.sk.after(40, go); else if (then) X.sk.after(20, function () { if (mine === run) then(); }); }; go(); };
        var crumbs = function (x, y, c) { fx.boom(st, 'petal', x, y, { n: 8, size: 0.7, colors: ['#e9b06c', '#fff0d0', c || col()] }); };
        // poke Bo's nose. He does not mind
        K.hot(X, 'nose', 50, EDGE - 2, 14, 10, 'Bo\u2019s nose', function () { mood = mood === 'oh' ? '' : 'oh'; sound('toot'); fx.note(st, 50, 42, ['Honk!', 'Hee hee!', 'Boop!'][Math.floor(Math.random() * 3)], '#ffe08a'); });

        /* ---- crown and fair: two cakes and a crown */
        var BX = 20, BW = 62, y1 = 75, y2 = 97, CH = 13, spots = [[9.5, 68], [9.5, 79.5], [9.5, 91]];
        if (kind === 'crown' || kind === 'fair') {
          [0, 1, 2].forEach(function (i) { K.hot(X, 'w' + i, spots[i][0], spots[i][1], 14, 10.5, ['Bo has more', 'The same', 'Pip has more'][i], function () { touched(); d.w = d.w === i ? -1 : i; d.moved = d.w >= 0; look = [-0.6, 0, 0.6][i]; sound(d.w >= 0 ? 'ding' : 'tick'); }); });
          K.touch(st, { x: 1.500, y: 61, w: 15.500, h: 53, z: 12, on: live, value: function () { return d.w; }, want: function (px, py) { return py > 98 ? -1 : py > 85.500 ? 2 : py > 73.500 ? 1 : 0; }, set: function (v) { touched(); d.w = v; d.moved = v >= 0; look = v < 0 ? 0 : [-0.6, 0, 0.6][v]; sound(v >= 0 ? 'ding' : 'tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
          if (kind === 'crown') {
            var cutter = function (k, f, y) { return function () { touched(); var m = d[k] + 1; while (m <= 4 && f[1] * m > 16) m += 9; d[k] = m > 4 ? 1 : m; d.moved = d.w >= 0; sound('chop'); crumbs(BX + BW / 2, y - CH, k === 'a' ? col() : col2()); if (guide() && (r.f[0][1] * d.a === r.f[1][1] * d.b || r.f[0][0] * d.a === r.f[1][0] * d.b)) { sound('ding'); X.say(r.f[0][1] * d.a === r.f[1][1] * d.b ? 'Same size pieces! Now count them.' : 'Same number of pieces! Whose are bigger?'); } }; };
            X.key('cutA', '✂ Bo\u2019s', 34, 34, false, 'Cut every piece of Bo\u2019s cake smaller', cutter('a', r.f[0], y1), 4.8, 109); X.key('cutB', '✂ Pip\u2019s', 72, 34, false, 'Cut every piece of Pip\u2019s cake smaller', cutter('b', r.f[1], y2), 4.8, 109);
            K.touch(st, { x: BX - 2, y: y1 - 17, w: BW + 4, h: 20, z: 8, on: live, up: 'cutA', down: 'cutA', left: 'cutA', right: 'cutA', tap: 'cutA' }); K.touch(st, { x: BX - 2, y: y2 - 17, w: BW + 4, h: 20, z: 8, on: live, up: 'cutB', down: 'cutB', left: 'cutB', right: 'cutB', tap: 'cutB' });
          } else {
            var size = function (v) { return function () { touched(); var s = d.s + v; if (s < 1 || s > 6) { sound('no'); return; } d.s = s; d.moved = d.w >= 0; sound('pop'); if (s === 5) { sound('ding'); if (guide() || X.teach) X.say('Same size! Now it is fair.'); } }; };
            X.key('less', '− Smaller', 34, 34, false, 'Make Pip\u2019s cake smaller', size(-1), 4.4, 109); X.key('more', '+ Bigger', 72, 34, false, 'Make Pip\u2019s cake bigger', size(1), 4.4, 109);
            K.touch(st, { x: BX, y: y2 - 18, w: 78, h: 21, z: 8, dir: 'h', on: live, at: function () { return [BX + BW * d.s / 5, y2 - 5]; }, value: function () { return d.s; }, want: function (px) { return Math.max(1, Math.min(6, Math.round((px - BX) / BW * 5))); }, inc: 'more', dec: 'less' });
          }
        }
        /* ---- share, story: one number of pieces */
        var SX = 7, SW = 76, step = function (lo, hi, v, extra) { return function () { touched(); var h = typeof hi === 'function' ? hi() : hi, n = d.n + v; if (n < lo || n > h) { sound('no'); return; } d.n = n; d.moved = kind !== 'story' || n !== r.start * d.k; sound(v > 0 ? 'pop' : 'tick'); if (extra) extra(n); }; };
        if (kind === 'share') { X.key('less', '−', 26, 32, false, 'Take one piece back', step(0, r.max, -1), 7, 109); X.key('more', '+ Piece', 69, 44, true, 'Add one piece of a mouse cake', step(0, r.max, 1, function (n) { crumbs(SX + SW * (n - 0.5) / r.max, 88, col2()); }), 4.8, 109); K.touch(st, { x: 4, y: 80, w: 92, h: 20, z: 8, dir: 'h', on: live, at: function () { return [SX + SW * d.n / r.max, 91]; }, value: function () { return d.n; }, want: function (px) { return Math.max(0, Math.min(r.max, Math.round((px - SX) / SW * r.max))); }, inc: 'more', dec: 'less' }); }
        if (kind === 'story') {
          var most = function () { return r.d * d.k; }; X.key('less', '−', 19, 24, false, 'One piece less', step(0, most, -1), 7, 109); X.key('more', '+', 47, 24, true, 'One piece more', step(0, most, 1, function (n) { crumbs(SX + SW * (n - 0.5) / most(), 74); }), 7, 109);
          X.key('cut', '✂ Cut again', 80, 34, false, 'Cut every piece in two', function () { touched(); d.k = d.k === 1 ? 2 : 1; d.n = d.k === 2 ? d.n * 2 : Math.floor(d.n / 2); d.moved = true; sound('chop'); fx.boom(st, 'dust', 50, 80, { n: 16 }); }, 4.2, 109);
          K.touch(st, { x: 4, y: 64, w: 92, h: 30, z: 8, dir: 'h', on: live, at: function () { return [SX + SW * d.n / most(), 93]; }, value: function () { return d.n; }, want: function (px) { return Math.max(0, Math.min(most(), Math.round((px - SX) / SW * most()))); }, inc: 'more', dec: 'less' });
        }
        /* ---- ice: two square cakes */
        var Q = 33, QX = [10, 57], QY = 59;
        if (kind === 'ice') {
          var add = function (v) { return function () { touched(); var n = d.n + v; if (n < 0 || n > 100) { sound('no'); return; } d.n = n; d.moved = n > 0; sound(v > 0 ? 'pop' : 'tick'); }; };
          X.key('back', '−', 17, 20, false, 'Take one little square off', add(-1), 7, 109); X.key('one', '+ 0.01', 46, 32, false, 'Ice one hundredth', add(1), 4.8, 109); X.key('ten', '+ 0.1', 80, 30, true, 'Ice one tenth, a whole strip', add(10), 4.8, 109);
          K.touch(st, { x: QX[1] - 3, y: QY - 3, w: Q + 8, h: Q + 6, z: 8, on: live, value: function () { return d.n; }, want: function (px, py) { var c = Math.floor((px - QX[1]) / Q * 10), w = Math.ceil((py - QY) / Q * 10); if (c < 0) return 0; if (c > 9) return 100; return Math.max(0, Math.min(100, c * 10 + Math.max(0, Math.min(10, w)))); }, set: function (v) { touched(); d.n = v; d.moved = v > 0; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
        }

        var paint = function () {
          var s = '', i, won = X.won(), c = col(), c2 = col2(), g = guide(), see = shown || won, lit = Math.max(0, (X.memo.lit || 0) - blown), m = won ? wish || 'yay' : shown ? 'oh' : mood || (munch ? 'yay' : 'idle');
          s += bo(X.step() < 2 ? (layers ? 'yay' : 'idle') : m, look, lit);
          if (X.step() < 2) { s += D.path('M36 98h28l-4 6h-20z', '#ffffff', 'stroke="#d9b36c" stroke-width=".6"') + D.oval(50, 97.500, 26, 2.600, '#ffffff', 'stroke="#d9b36c" stroke-width=".6"'); for (i = 0; i < layers; i++) s += '<g ' + (i === layers - 1 ? 'class="k-fall"' : '') + '>' + cake(28 + i * 5, 96 - i * 9.500, 44 - i * 10, 10, { d: 1, n: 1, c: i % 2 ? c2 : c }) + '</g>'; if (layers === 3) s += D.pic(X.pick(), 50, 64, 8); s += pip(84, 98, 1.100, layers ? 'yay' : 'idle', true); V.set(s); return; }
          if (kind === 'crown' || kind === 'fair') {
            var sc = kind === 'fair' ? d.s / 5 : 1, a = kind === 'crown' ? d.a : 1, b = kind === 'crown' ? d.b : 1, f = r.f, w2 = BW * sc, h2 = CH * (0.550 + 0.450 * sc), x1 = BX + BW * val(f[0]), x2 = BX + w2 * val(f[1]);
            s += cake(BX, y1, BW, CH, { d: f[0][1] * a, n: f[0][0] * a, c: c, top: X.pick() }) + cake(BX, y2, w2, h2, { d: f[1][1] * b, n: f[1][0] * b, c: c2, top: X.pick() }) + (r.dec ? tag(91.500, y1 - 5.500, dec(f[0][0], f[0][1]), P.dark(c, 0.3), 5.400) : plate(91.500, y1 - 5.500, f[0][0] * a, f[0][1] * a, 4.900, c)) + (kind === 'fair' && d.s > 5 ? '' : r.dec ? tag(91.500, y2 - 5.500, dec(f[1][0], f[1][1]), P.dark(c2, 0.35), 5.400) : plate(91.500, y2 - 5.500, f[1][0] * b, f[1][1] * b, 4.900, c2));
            // cuts that were there before the knife stay long
            if (a > 1) for (i = 1; i < f[0][1]; i++) s += D.line(BX + BW * i / f[0][1], y1 - CH - 1.600, BX + BW * i / f[0][1], y1, '#5a2f1c', 1.100); if (b > 1) for (i = 1; i < f[1][1]; i++) s += D.line(BX + w2 * i / f[1][1], y2 - h2 - 1.600, BX + w2 * i / f[1][1], y2, '#5a2f1c', 1.100);
            if (kind === 'fair' && !won) s += D.rect(BX, y2 - CH, BW, CH, 'none', 1, 'stroke="' + INK + '" stroke-width=".7" stroke-dasharray="2 1.600"');
            if (see && (kind === 'crown' || d.s === 5)) s += D.line(Math.max(x1, x2), y1 - CH - 3, Math.max(x1, x2), y2 + 2, INK, 0.600, 'stroke-dasharray="1.800 1.400"') + D.line(Math.min(x1, x2), y1 - CH - 3, Math.min(x1, x2), y2 + 2, INK, 0.600, 'stroke-dasharray="1.800 1.400"');
            // the three places a crown can sit
            [0, 1, 2].forEach(function (j) { var q = spots[j]; s += D.circ(q[0], q[1], j === 1 ? 4.600 : 5.600, d.w === j ? '#fff3b8' : '#ffffff', 'stroke="' + (d.w === j ? '#f0a81c' : '#d9b36c') + '" stroke-width="' + (d.w === j ? 1.200 : 0.600) + '"'); if (j === 1) s += K.txt(q[0], q[1] + 2.200, '=', 6.600, INK); });
            s += P.at(spots[0][0], spots[0][1] - 0.300, 0.190, '<g transform="translate(-50 -45)">' + bo('idle', 0, 0) + '</g>') + pip(spots[2][0], spots[2][1] + 4.600, 0.720, 'idle'); if (d.w >= 0) s += crownPic(spots[d.w][0] + (d.w === 1 ? 0 : 0), spots[d.w][1] - 6, 0.720, 'class=""'); else s += '<g class="k-bob">' + crownPic(8.600, 107, 0.950) + '</g>';
          }
          if (kind === 'share') {
            var gw = SW, per = SW / r.max, mw = SW / r.k; s += cake(SX, 77, gw, 15, { d: r.b, n: r.a, c: c, top: X.pick() }) + tag(SX + SW - 12, 59.200, 'giant cake', '#8a4a5e', 3.900) + (r.dec ? tag(91.500, 70, dec(r.a, r.b), P.dark(c, 0.3), 5.400) : plate(91.500, 70, r.a, r.b, 5, c));
            for (i = 0; i < r.k; i++) { var k = Math.max(0, Math.min(r.c, d.n - i * r.c)); s += D.rect(SX + i * mw + 0.500, 97 - 9, mw - 1, 9, 'rgba(255,255,255,.5)', 0.800, 'stroke="#c9a58d" stroke-width=".5" stroke-dasharray="1.400 1.200"'); if (k) s += cake(SX + i * mw + 0.500, 97, (mw - 1), 9, { d: r.c, n: k, c: c2, dim: true }); }
            s += tag(SX + SW - 13, 84.400, 'mouse cakes', '#6a5a8c', 3.900) + (r.dec ? tag(91.500, 92, dec(d.n, r.c), P.dark(c2, 0.35), 5.400) : plate(91.500, 92, d.n, r.c, 5, c2)); var xs = SX + SW * r.a / r.b; if (g || see) s += D.line(xs, 60, xs, 99, INK, 0.800, 'stroke-dasharray="2 1.600"'); s += pip(5, 101, 0.620, m === 'oh' ? 'oh' : won ? 'yay' : 'idle', true);
          }
          if (kind === 'ice') {
            var tray = function (x) { return D.rect(x - 2, QY - 2, Q + 4, Q + 5, '#ffffff', 2, 'stroke="#d9b36c" stroke-width=".6"') + D.rect(x, QY + 1.500, Q, Q, '#c98443', 0.800) + D.rect(x, QY, Q, Q, '#fff6e2', 0.800); }, u = Q / 10, full = Math.floor(d.n / 10), rest = d.n % 10; s += tray(QX[0]) + tray(QX[1]) + D.rect(QX[0], QY, u * r.n / 10, Q, c, 0.600) + D.rect(QX[1], QY, u * full, Q, c2, 0.600) + D.rect(QX[1] + full * u, QY, u, rest * u, c2, 0.300);
            for (i = 0; i <= 10; i++) { s += D.line(QX[0] + i * u, QY, QX[0] + i * u, QY + Q, '#a9764a', 0.500) + D.line(QX[1] + i * u, QY, QX[1] + i * u, QY + Q, '#a9764a', 0.500) + D.line(QX[1], QY + i * u, QX[1] + Q, QY + i * u, '#a9764a', 0.250); }
            s += tag(QX[0] + 7, 97.600, dec(r.n / 10, 10), P.dark(c, 0.3), 5.200) + K.txt(QX[0] + 24, 99, 'tenths', 4, INK) + tag(QX[1] + 4, 97.600, dec(d.n, 100), P.dark(c2, 0.35), 5) + K.txt(QX[1] + 25.500, 99, 'hundredths', 3.700, INK) + K.txt(50, 78, won ? '=' : '?', 9, INK); if (g && !won) s += D.rect(QX[1], QY, u * r.n / 10, Q, 'none', 0.600, 'stroke="' + INK + '" stroke-width=".9" stroke-dasharray="2 1.600" class="k-glow"');
          }
          if (kind === 'story') {
            var D2 = r.d * d.k, sub = r.start > 0; if (r.path) {
              s += D.rect(SX - 2, 74, SW + 4, 12, '#8fc98a', 5) + D.rect(SX, 76, SW, 8, '#f4e2b8', 4); for (i = 0; i < d.n; i++) s += D.rect(SX + SW * i / D2, 76, SW / D2, 8, i < r.parts[0] * d.k ? c : c2, 0, 'opacity=".85"'); for (i = 0; i <= D2; i++) s += D.line(SX + SW * i / D2, i % D2 ? 75.500 : 72, SX + SW * i / D2, i % D2 ? 84.500 : 88, INK, i % D2 ? 0.600 : 1); s += P.flag(SX + SW, 76, 0.700, '#ff5d73') + K.txt(SX, 92.500, '0', 4.400, INK) + K.txt(SX + SW, 92.500, '1 mile', 4.200, INK) + pip(SX + SW * d.n / D2, 78, 1.050, won ? 'yay' : 'idle', true);
            } else s += cake(SX, 90, SW, 19, { d: D2, n: d.n, c: c, c2: c2, dim: sub, top: X.pick(), part: sub ? null : function (j) { var at = Math.floor(j / d.k), q = 0, z = 0; while (z < r.parts.length - 1 && at >= q + r.parts[z]) { q += r.parts[z]; z += 1; } return z % 2; } }) + pip(5, 101, 0.620, won ? 'yay' : 'idle', true);
            s += plate(91.500, r.path ? 80 : 81, d.n, D2, 5.400, c); if (g && !won) { var acc = 0; r.parts.forEach(function (p, j) { var from = p < 0 ? (acc + p) : acc, len = Math.abs(p), yy = r.path ? 69.500 : 67.500; acc += p; s += D.line(SX + SW * from / r.d + 0.800, yy, SX + SW * (from + len) / r.d - 0.800, yy, p < 0 ? '#c2455a' : j % 2 ? c2 : c, 1.500) + (len * SW / r.d > 9 ? tag(SX + SW * (from + len / 2) / r.d, yy - 0.200, (p < 0 ? '−' : '') + len + '/' + r.d, p < 0 ? '#c2455a' : P.dark(j % 2 ? c2 : c, 0.25), 3.600) : ''); }); }
          }
          V.set(s);
        };
        var chew = function (n, then) { var i = 0, go = function () { i += 1; munch = i % 2; sound('chop'); paint(); if (i < n) X.sk.after(230, go); else { munch = 0; if (then) then(); } }; go(); };
        return {
          draw: paint,
          point: function () {
            var g = guide(); if (!(g || X.teach) || X.solo || (!g && d.moved)) return null;
            if (kind === 'crown') { if (!g) return [38, 116]; var same = r.f[0][1] * d.a === r.f[1][1] * d.b || r.f[0][0] * d.a === r.f[1][0] * d.b; return !same ? (d.a !== r.cuts[0] ? [38, 116] : [76, 116]) : d.w !== r.ans ? [spots[r.ans][0] + 3, spots[r.ans][1] + 5] : null; }
            if (kind === 'fair') return d.s < 5 ? [76, 116] : d.s > 5 ? [38, 116] : d.w !== r.ans && g ? [spots[r.ans][0] + 3, spots[r.ans][1] + 5] : null;
            if (kind === 'ice') return d.n > r.ans ? [20, 116] : r.ans - d.n >= 10 ? [84, 116] : d.n < r.ans ? [50, 116] : null;
            if (kind === 'story') return d.k > 1 ? [84, 116] : d.n < r.ans ? [50, 116] : d.n > r.ans ? [22, 116] : null; return d.n < r.ans ? [72, 116] : d.n > r.ans ? [30, 116] : null;
          },
          miss: function () {
            shown = true; fx.shake(st, 1); var t = 'Hmm!'; if (kind === 'crown') { var same = r.f[0][1] * d.a === r.f[1][1] * d.b || r.f[0][0] * d.a === r.f[1][0] * d.b; t = same ? 'The crown wobbles! Look at the lines.' : 'Bo sniffs. These pieces are not the same size!'; } else if (kind === 'fair') t = d.s !== 5 ? 'Not fair! Those cakes are not the same size.' : 'The crown wobbles! Look at the lines.';
            else if (kind === 'share') t = d.n < r.ans ? 'Squeak! Pip has much less than Bo.' : 'Burp! Now Pip has more than Bo.'; else if (kind === 'ice') t = d.n < r.ans ? 'Lick! That is less than Bo\u2019s.' : 'Lick! That is more than Bo\u2019s.'; else t = d.k === 2 && d.n !== r.ans * 2 ? 'Bo blinks. You cut the pieces smaller!' : d.n < r.ans ? 'Bo counts. There should be more.' : 'Bo counts. That is too much.';
            X.say(t); X.later(4600, function () { shown = false; X.say(X.askFor()); });
          },
          win: function () {
            shown = false; mood = ''; look = 0; X.memo.lit = Math.max(X.memo.lit || 0, X.index + 1); var c = [col(), col2(), '#ffffff', '#ffe08a']; X.say({ crown: r.ans === 1 ? 'A tie! They share the crown.' : r.ans ? 'Queen Pip! Bo takes a bow.' : 'King Bo! The table shakes.', fair: 'Same size cakes. That is fair!', share: 'Now they are both full!', ice: 'Lick, lick. Just the same!', story: r.path ? 'Pip did it! Puff, puff.' : 'Bo nods. Not a crumb missed!' }[kind]);
            fx.boom(st, 'spark', 43 + X.index * 3.500, 26, { n: 14, colors: ['#ffe27a', '#ff9d2e', '#ffffff'] }); chew(4, function () { fx.boom(st, 'petal', 50, 74, { n: 26, colors: c }); fx.boom(st, 'star', 50, 74, { n: 14, colors: c }); sound('ding'); if (X.index !== X.total - 1 || X.demo) return; fx.finale(X, c); if (fx.calm) return;
              // the party ends the way giant parties end: five candles, one wish, one burp
              X.sk.after(700, function () { wish = 'oh'; X.say('Shh! Bo makes a wish.'); paint(); }); [0, 1, 2, 3, 4].forEach(function (i) { X.sk.after(1300 + i * 170, function () { blown = i + 1; sound('air'); fx.boom(st, 'smoke', 57 - i * 3.5, 25, { n: 4, size: 0.5 }); paint(); }); });
              X.sk.after(2700, function () { wish = 'yay'; X.say('BUUURP! Excuse him. That was a lot of cake.'); sound('toot'); fx.shake(st, 3); fx.flash(st, 'rgba(255,240,200,.6)'); fx.note(st, 50, 64, 'BUUURP!', '#ffd23f'); fx.boom(st, 'smoke', 50, 62, { n: 20, size: 1.5 }); fx.boom(st, 'confetti', 50, 70, { n: 60, colors: c }); paint(); }); });
          }
        };
      }
    });
  });
})();
