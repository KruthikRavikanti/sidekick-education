/* Sidekick game shell: mooncow. Moon Cow: Doris the cow has seen the moon and wants to jump over it. It sits on core.js, look.js, pieces.js.
   The hens of the farm help. Each team of hens is named after a shape, and the name says how many hens there are.
     kind: 'pull', name: 'hexagon', start: 0       a floppy round cloth. A finger pulls corners out of it like out of pizza dough, one for each hen that will come.
                                                   start: that many corners are pulled out already (0, 3, 4, 5 or 6). A corner that is tapped jumps back in.
                                                   A hen with no corner hangs on the cow's tail and both end in the hay. A corner with no hen flops, and Doris slides into the pond.
                                                   The trap makes itself: a pentagon for the hexagon hens, a hexagon for the pentagon hens. name: hexagon or pentagon.
     kind: 'squads', cloths: ['house', 'kite', 'ell']   three odd cloths lie in the meadow and three vans carry the names. Drag each van to its cloth. One cloth has 5 corners and one 6.
                                                   The trap makes itself: those two vans the other way round.
     kind: 'dress', solid: 'cube'                  she flies home in a box. Turn it with a finger, tap a face and a pillow sticks to it. Then it falls and bounces once on every face.
                                                   A bare face goes KLONK and out comes a square cow. The trap makes itself: the faces that hide stay bare.
     kind: 'order', solid: 'pyramid'               only a photo of the box: pull up a pile with one pillow for every face, also for those the photo can not show. Trap: only the faces around.
   Cloths: sail, flag (3), kite, slant, lamp, door (4), house, shield, longfive (5), ell, longsix, arrow (6).   Solids: cube, longbox, flatbox (6 faces), pyramid, tent (5), fivebox (7), sixbox (8).
   Round keys: kind, name, start, cloths, solid; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), hats (six emoji), sky ('dusk' or 'night'), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#2c2140', SKY = 'dusk', faces = 0;
  var NAMES = { triangle: 3, quadrilateral: 4, pentagon: 5, hexagon: 6 }, NAME = ['', '', '', 'triangle', 'quadrilateral', 'pentagon', 'hexagon'];
  var SKIES = { dusk: ['#20246a', '#5a4aa5', '#ec8f98', '#ffc48f', '#ffdcab'], night: ['#0d1440', '#1e2a6b', '#4a4b9c', '#8a6db5', '#d99ab5'] };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, ease = function (k) { return k * k * (3 - 2 * k); }, TAU = Math.PI * 2, cap1 = function (t) { return t.charAt(0).toUpperCase() + t.slice(1); };
  var tween = function (X, ms, fn, then) { if (fx.calm) { fn(1); if (then) then(); return; } var t0 = 0, go = function (t) { if (!X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(go); else if (then) then(); }; window.requestAnimationFrame(go); };

  // ---------------------------------------------------------------- Doris. (x, y) is the ground under her, she looks to the right and is 20 wide
  // o: pose ('stand', 'fly', 'plop' upside down), mood ('calm', 'yay', 'wow', 'dizzy'), hat (emoji), sq (she is as square as her box), rot
  var doris = function (x, y, s, o) {
    o = o || {}; var g = P.grad(['#ffffff', '#fdf6ee', '#dcd2dd']), fly = o.pose === 'fly', m = o.mood || 'calm', t = g.def, leg = function (lx, a, c) { return '<g transform="translate(' + lx + ' -5) rotate(' + a + ')">' + D.rect(-1.100, -1, 2.200, 5, c, 0.900) + D.rect(-1.200, 3.400, 2.400, 1.600, '#4b3a55', 0.600) + '</g>'; };
    t += D.path(fly ? 'M-7.500 -9q-4 -1 -5.500 -4.500' : 'M-7.500 -9q-3 1 -3 5', 'none', 'stroke="#e9dfe8" stroke-width="1"') + D.circ(fly ? -13.200 : -10.500, fly ? -13.800 : -3.600, 1.100, INK);
    t += leg(-5, fly ? 58 : 0, '#d6cad8') + leg(4.200, fly ? -58 : 0, '#d6cad8');
    if (o.sq) t += D.rect(-8, -17, 16, 13.500, g.url, 0.800, 'stroke="#cbbfd0" stroke-width=".4"') + D.path('M-8 -17h6v5h-3v3h-3zM1 -9h5v5.500h-7v-3h2z', INK);
    else t += D.path('M-8.200 -7.500q-.6 -5.300 5 -5.300h6.800q5 0 4.600 5.300 -.4 3.900 -4.400 3.900h-8q-3.700 0 -4 -3.900z', g.url, 'stroke="#cbbfd0" stroke-width=".4"') + D.path('M-7.700 -9.200q.6 -3.500 4 -3.500 2.200 1.600 .6 3.800t-4.600 -.3zM.6 -7.200q2.600 -1.700 4.200 .4t-.6 3.100q-3.600 .2 -3.600 -3.500z', INK);
    t += D.oval(-1.600, -3.500, 2.100, 1.300, '#ffa9b8') + D.line(-2.300, -2.600, -2.300, -1.700, '#ff8fa3', 0.700) + D.line(-0.900, -2.600, -0.900, -1.700, '#ff8fa3', 0.700);
    t += leg(-3, fly ? 40 : 0, '#f3ebf2') + leg(6.200, fly ? -40 : 0, '#f3ebf2');
    var ey = function (ex) { return m === 'yay' ? D.path('M' + (ex - 1) + ' -.2q1 -1.500 2 0', 'none', 'stroke="' + INK + '" stroke-width=".6"') : m === 'dizzy' ? D.path('M' + (ex - 0.900) + ' -1.200l1.800 1.800m0 -1.800l-1.800 1.800', 'none', 'stroke="' + INK + '" stroke-width=".55"') : D.circ(ex, -0.300, m === 'wow' ? 1.500 : 1.250, '#ffffff', 'stroke="#cbbfd0" stroke-width=".2"') + D.circ(ex + 0.250, -0.200, m === 'wow' ? 0.550 : 0.750, INK) + D.circ(ex + 0.500, -0.550, 0.250, '#ffffff'); };
    var hd = D.path('M-3.900 -2.200q-3.200 -1.300 -4 .9 1.300 1.600 4 .7zM3.900 -2.200q3.200 -1.300 4 .9 -1.300 1.600 -4 .7z', '#efe4ee', 'stroke="#cbbfd0" stroke-width=".3"') + D.path('M-2.800 -3.800q-1.600 -1.500 -.8 -3.200 1.600 .8 1.900 2.700zM2.800 -3.800q1.600 -1.500 .8 -3.200 -1.600 .8 -1.900 2.700z', '#ffe2a8');
    hd += (o.sq ? D.rect(-4.300, -4.600, 8.600, 8, g.url, 0.500, 'stroke="#cbbfd0" stroke-width=".4"') : D.path('M-4.100 -1q0 -3.800 4.100 -3.800t4.100 3.800q0 4.200 -4.100 4.200t-4.100 -4.200z', g.url, 'stroke="#cbbfd0" stroke-width=".4"')) + D.path('M1 -4.700q3 .3 3.100 3.500 -1.200 2 -2.800 .7t-.3 -4.200z', INK);
    hd += (o.sq ? D.rect(-3.700, 1.200, 7.400, 4, '#ffb7c3', 0.500) : D.oval(0, 2.900, 3.700, 2.500, '#ffb7c3')) + D.oval(-1.400, 2.300, 0.500, 0.700, '#d0708a') + D.oval(1.400, 2.300, 0.500, 0.700, '#d0708a') + (m === 'yay' ? D.path('M-1.500 3.700h3q-.2 1.500 -1.500 1.500t-1.500 -1.500z', '#8a2f45') : m === 'wow' ? D.oval(0, 4.200, 0.700, 0.800, '#8a2f45') : D.path('M-1.100 4q1.100 .8 2.200 0', 'none', 'stroke="#8a2f45" stroke-width=".5"')) + ey(-1.900) + ey(2.100);
    if (o.hat) hd += D.pic(o.hat, 0, -7, 6);
    t += P.at(9.200, o.sq ? -14.500 : -13, 1.150, hd);
    var rot = (o.rot || 0) + (o.pose === 'plop' ? 180 : 0); return P.at(x, y, s, rot ? '<g transform="rotate(' + rot.toFixed(1) + ' 0 -8)">' + t + '</g>' : t);
  };
  // ---- a hen, 7 wide. o: left (she looks left), hold (wings up), hang (all of her stretched out), c
  var HEN = ['#ffffff', '#e8a25c', '#fff0c9', '#c9774a', '#f6d6e2', '#d9e6f5', '#ffd28a', '#b98be0'];
  var hen = function (x, y, s, o) {
    o = o || {}; var c = o.c || HEN[0], k = P.dark(c, 0.180), t = '';
    t += D.path(o.hang ? 'M-3 -2l-2.600 1.200M-3 -1l-2.300 2' : 'M-.8 -1.200v1.200h-.7M.9 -1.200v1.200h.7', 'none', 'stroke="#f08a24" stroke-width=".55"') + D.path('M-3.700 -5.600q-1.400 1.200 -.7 3 1.200 2 4 2t3.600 -2.800q.2 -2 -.3 -4.600h-2.600q0 2.400 -1.700 2.700 -1.500 .2 -2.300 -.3z', c, 'stroke="' + k + '" stroke-width=".35"');
    t += D.path('M1 -8.400q-.2 -1.300 .7 -1.200 .1 -1 .9 -.6 .8 -.5 .9 .7 .7 .3 .1 1.200z', '#ff4d5e') + D.circ(2, -7.300, 1.650, c, 'stroke="' + k + '" stroke-width=".35"') + D.rect(0.700, -7.300, 2.600, 1.500, c) + D.poly([[3.400, -7.700], [4.900, -7], [3.400, -6.500]], '#ffb02e') + D.oval(3.300, -5.900, 0.450, 0.750, '#ff4d5e') + D.circ(2.500, -7.500, 0.400, INK) + D.circ(2.620, -7.650, 0.140, '#ffffff');
    t += D.path(o.hold ? 'M-1.500 -3.400q1.600 1.400 3.600 -2.400 -2.600 -.6 -3.800 .6z' : 'M-2.300 -4q2.400 -.8 3 .6 -1.200 1.600 -3 .3z', k); return P.at(x, y, s || 1, (o.more ? '<g ' + o.more + '>' : '') + (o.left ? '<g transform="scale(-1 1)">' + t + '</g>' : t) + (o.more ? '</g>' : ''));
  };
  // ---- the van with the team's name on it. (x, y) is the middle of the ground under it. w wide, 0.46 w tall
  var COL = { triangle: '#ff9f43', quadrilateral: '#45b7a0', pentagon: '#ee5d7a', hexagon: '#5b8def' };
  var van = function (x, y, w, name, o) {
    o = o || {}; var h = w * 0.400, c = o.c || COL[name], g = P.grad([P.light(c, 0.250), c, P.dark(c, 0.120)]), bw = w * 0.780, t = name.toUpperCase(), two = t.length > 10 ? ['QUADRI-', 'LATERAL'] : null, size = two ? Math.min(h * 0.270, (bw - 1.600) / 5.600) : Math.min(h * 0.420, (bw - 1.600) / (t.length * 0.760)), l = -w / 2, r = h * 0.170;
    return P.at(x, y, 1, g.def + D.oval(0, 0.300, w * 0.500, 0.900, 'rgba(20,10,35,.25)') + D.path('M' + (l + bw - 0.500) + ' ' + -r + 'v' + -h * 0.620 + 'h' + w * 0.090 + 'q' + w * 0.090 + ' ' + h * 0.080 + ' ' + w * 0.130 + ' ' + h * 0.350 + 'v' + h * 0.270 + 'z', P.dark(c, 0.150)) + D.path('M' + (l + bw + 0.800) + ' ' + -h * 0.480 + 'v' + -h * 0.220 + 'h' + w * 0.060 + 'q' + w * 0.050 + ' .4 ' + w * 0.075 + ' ' + h * 0.220 + 'z', '#d8f3ff')
      + D.rect(l, -h, bw, h - r, g.url, 1.200) + D.rect(l + 0.900, -h * 0.840, bw - 1.800, h * 0.540, '#fffaf0', 0.900) + (two ? K.txt(l + bw / 2, -h * 0.600, two[0], size, INK) + K.txt(l + bw / 2, -h * 0.600 + size * 0.980, two[1], size, INK) : K.txt(l + bw / 2, -h * 0.570 + size * 0.360, t, size, INK)) + (o.peek ? D.rect(l + bw * 0.400, -h - 1, 3.500, 1.400, P.dark(c, 0.250), 0.400) : '')
      + [l + w * 0.180, l + w * 0.840].map(function (q) { return D.circ(q, -r, r, '#2b2145') + D.circ(q, -r, r * 0.420, '#cfd6ea'); }).join(''));
  };
  var hay = function (x, y, s) { var i, t = D.oval(0, 0.300, 11, 1.300, 'rgba(20,10,35,.22)') + D.path('M-11 0q1 -9 5.500 -10.500 5.500 -2.500 11 0 4.500 1.500 5.500 10.500z', '#f2c14e'), r = 5; for (i = 0; i < 26; i++) { r = (r * 57 + 23) % 97; t += D.line(-8.500 + (i * 0.618 % 1) * 17, -1 - (r / 97) * 7.500, -8.500 + (i * 0.618 % 1) * 17 + (r % 5 - 2), -2.600 - (r / 97) * 7.500, i % 2 ? '#ffe08a' : '#c98f22', 0.450); } return P.at(x, y, s, t); };
  var pond = function (x, y, s) { return P.at(x, y, s, D.oval(0, 0, 14, 4.600, '#a9853f') + D.oval(0, 0.200, 13, 4, '#4aa3d8') + D.oval(-3, -0.900, 6, 0.900, '#a7dcf5', 'opacity=".8"') + D.path('M9 1v-6M10.300 1.300v-7.500M11.500 .8v-5', 'none', 'stroke="#4b8f4a" stroke-width=".6"') + D.oval(10.300, -6.800, 0.600, 1.400, '#7a4a2a')); };
  var FANS = ['🐷', '🐑', '🐴', '🐸', '🐶'];
  // the farm: hills, a barn, a fence with everybody who came to watch, the meadow
  var farm = function (X, o) {
    o = o || {}; var g = P.grad(SKY === 'night' ? ['#4d8a63', '#2f6a55', '#24564c'] : ['#8ccf6a', '#5fb055', '#3f9550']), b = P.grad(['#e2574c', '#b93a3f']), s = g.def + b.def, i, n = X.memo.wins2 || 0;
    s += D.path('M-2 52Q14 40 34 48T66 45T102 49V60H-2z', SKY === 'night' ? '#2c4a6b' : '#8d7fb8') + D.path('M-2 54Q24 47 50 52T102 51V230H-2z', g.url);
    s += P.at(15, 55, 0.860, D.oval(0, 0.300, 12, 1.200, 'rgba(20,10,35,.22)') + D.path('M-9.500 0v-10l3 -5h13l3 5v10z', b.url) + D.path('M-11 -9.500l4 -6.500h14l4 6.500', 'none', 'stroke="#fff3e2" stroke-width="1.300"') + D.rect(-3.600, -8, 7.200, 8, '#8f2b33', 0.300) + D.path('M-3.600 -8h7.200v8h-7.200zM-3.600 -8l7.200 8M3.600 -8l-7.200 8', 'none', 'stroke="#fff3e2" stroke-width=".7"') + D.rect(-1.700, -13.500, 3.400, 2.700, '#ffe08a', 0.400));
    for (i = 0; i < n && i < 5; i++) s += D.pic(FANS[i], 32 + i * 6.600, 48.500, 7, 'class="k-bob" style="animation-delay:-' + i * 0.4 + 's"');
    s += D.path('M29 54.500h36M29 52h36', 'none', 'stroke="#fff3e2" stroke-width=".8"'); for (i = 0; i < 7; i++) s += D.rect(29.400 + i * 5.700, 50.500, 1.200, 5.400, '#fff3e2', 0.400);
    for (i = 0; i < 22; i++) s += P.grass((i * 0.618 + 0.05) % 1 * 96, 62 + (i * 0.7548 + 0.3) % 1 * 60, 4, SKY === 'night' ? '#2b6650' : '#4a9e4a', 2);
    return s + P.flower(5, 70, 0.450, '#ffd166') + P.flower(95, 74, 0.500, '#ff9fb8') + P.flower(37, 103, 0.500, '#ffd166') + (o.bare ? '' : pond(12, 98, 0.850) + hay(87, 98, 0.950));
  };
  // what she jumps over: a barn is nothing, the last one is the moon
  var OVER = [['the clouds', 40], ['an owl', 52], ['a balloon', 64], ['a plane', 76], ['the moon', 96]];
  var bigMoon = function (x, y, r) { return P.glow(x, y, r * 2, '#fff3cf', 0.500) + P.moon(x, y, r) + D.circ(x - r * 0.350, y - r * 0.250, r * 0.090, INK) + D.circ(x + r * 0.150, y - r * 0.250, r * 0.090, INK) + D.oval(x - r * 0.080, y + r * 0.300, r * 0.140, r * 0.180, '#b98a5a'); };
  var above = function (k, y) { return k === 0 ? P.cloud(42, y, 1.500, '#ffffff') + P.cloud(57, y + 2, 1.200, '#ffe9f0') : k === 4 ? bigMoon(48, y + 6, 13) : D.pic(['', '🦉', '🎈', '✈'][k], 48, y, k === 2 ? 15 : 12); };

  K.look('mooncow', { world: 'none|none|0||wood|2', host: '🐮', fx: 'whoosh',
    face: function (mood) { var id = 'mcf' + (faces += 1); return '<clipPath id="' + id + '"><circle cx="50" cy="50" r="47"/></clipPath><circle cx="50" cy="50" r="47" fill="#5a4aa5"/>' + D.circ(78, 24, 11, '#fff1c1') + '<g clip-path="url(#' + id + ')">' + '<g transform="translate(-54 158) scale(7.500)">' + doris(4.500, 0, 1, { mood: mood === 'yay' ? 'yay' : mood === 'oh' ? 'wow' : 'calm' }) + '</g></g><circle cx="50" cy="50" r="47" fill="none" stroke="#ffffff" stroke-width="4"/>'; },
    art: function (p) { var g = P.grad(SKIES[SKY] || SKIES.dusk), s = g.def + D.rect(0, 0, 100, p.T, g.url), i; for (i = 0; i < 46; i++) s += D.circ(p.rnd() * 100, p.rnd() * 66, 0.150 + p.rnd() * 0.350, '#fff', 'opacity="' + (0.4 + p.rnd() * 0.6).toFixed(2) + '"'); return s; } });

  // a finger on the picture: down, move and up in stage units, only while the round is live. go(fn) does something the way a key does
  var hands = function (X, box, on, h) {
    var st = X.stage, el = document.createElement('div'), down = null, at = function (e) { var b = st.el.getBoundingClientRect(), u = b.width / 100; return [(e.clientX - b.left) / u, (e.clientY - b.top) / u]; }, live = function () { return !st.locked && X.started() && !X.won() && !X.busy && on(); };
    el.className = 'lk-touch'; el.setAttribute('aria-hidden', 'true'); el.style.cssText = 'left:calc(' + box[0] + '*1cqw);top:calc(' + box[1] + '*1cqw);width:calc(' + box[2] + '*1cqw);height:calc(' + box[3] + '*1cqw);z-index:11;touch-action:none'; st.el.appendChild(el);
    el.addEventListener('pointerdown', function (e) { if (!live()) return; e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } down = at(e); down.far = 0; h.down(down); });
    el.addEventListener('pointermove', function (e) { if (!down) return; var p = at(e); down.far = Math.max(down.far, Math.hypot(p[0] - down[0], p[1] - down[1])); h.move(p, down); });
    el.addEventListener('pointerup', function (e) { if (!down) return; var d0 = down; down = null; h.up(at(e), d0); }); el.addEventListener('pointercancel', function () { if (down) { var d0 = down; down = null; h.up(d0, d0, true); } });
    var look = function () { el.style.pointerEvents = live() ? 'auto' : 'none'; }, loop = function () { if (!el.isConnected) return; look(); setTimeout(loop, 60); }; setTimeout(loop, 0);
    st.el.addEventListener('click', function () { setTimeout(look, 0); }); return el;
  };
  var press = function (X, id) { var sp = X.stage.sprites[id]; if (!sp || sp.el.classList.contains('sk-hidden')) return false; sp.el.click(); return true; };
  var go = function (X, fn) { X.act(fn)(); X.stage.changed(); };

  /* ================================================================ the cloth game: corners and names */
  // she jumps, the hens hold. One film for both kinds: `cloths` [{ at, pts (screen points), hens (how many came), need (corners) }]
  var film = function (X, V, o) {
    var WET = o.wet || [12, 98], DRY = o.dry || [87, 98], HS = o.hen || 0.950, me = { on: false, cam: 0, overY: -99, cow: null, hens: [], flop: {}, over: null, n: 0 }, run = 0, st = X.stage, hatE = function () { return X.pick(); };
    me.stop = function () { run += 1; me.on = false; me.cam = 0; me.cow = null; me.hens = []; me.flop = {}; me.over = null; };
    var dirOf = function (c, p) { var dx = p[0] - c.at[0], dy = p[1] - c.at[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
    var spot = function (c, i) { var p = c.pts[i], q = dirOf(c, p); return [p[0] + q[0] * 3, p[1] + q[1] * 1.500 + 2.500, q[0] > 0]; };
    me.play = function (cloths, home, good, end) {
      me.stop(); me.on = true; var mine = run, ok = function () { return mine === run && X.stage.el.isConnected; }, list = []; me.cow = { x: home[0], y: home[1], pose: 'stand', mood: 'calm', s: 0.720 };
      cloths.forEach(function (c, ci) { for (var i = 0; i < c.hens; i++) { var to = i < c.pts.length ? spot(c, i) : [c.from[0] - 4 - (i - c.pts.length) * 5, c.from[1] + 5, false]; list.push({ c: ci, i: i, x: c.from[0], y: c.from[1], to: to, spare: i >= c.pts.length }); } });
      me.hens = []; sound('toot'); var next = 0, gapMs = list.length > 8 ? 95 : 190;
      var arrive = function () { if (!ok()) return; if (next >= list.length) { X.sk.after(fx.calm ? 0 : 500, jump); return; } var h = list[next++]; me.hens.push(h); var fx0 = h.x, fy0 = h.y; h.go = true; tween(X, 360, function (v) { if (!ok()) return; h.x = fx0 + (h.to[0] - fx0) * v; h.y = fy0 + (h.to[1] - fy0) * v - Math.sin(v * Math.PI) * 6; o.paint(); }, function () { if (!ok()) return; h.go = false; h.hold = !h.spare; sound(h.spare ? 'no' : 'tick'); if (cloths.length === 1) fx.note(st, h.x, h.y - 10, h.i + 1, h.spare ? '#ffb3b3' : '#ffffff'); }); X.sk.after(fx.calm ? 0 : gapMs, arrive); };
      var hop = function (to, high, ms, then) { var a = [me.cow.x, me.cow.y]; me.cow.pose = 'fly'; tween(X, ms, function (v) { if (!ok()) return; me.cow.x = a[0] + (to[0] - a[0]) * v; me.cow.y = a[1] + (to[1] - a[1]) * v - Math.sin(v * Math.PI) * high; o.paint(); }, function () { if (ok()) then(); }); };
      var boing = function (c) { sound('ding'); fx.boom(st, 'ring', c.at[0], c.at[1], { size: 0.900 }); fx.boom(st, 'dust', c.at[0], c.at[1], { n: 10 }); me.dip = 1; tween(X, 420, function (v) { if (!ok()) return; me.dip = Math.cos(v * 9) * (1 - v); o.paint(); }); };
      var ci = 0; var jump = function () {
        if (!ok()) return; var c = cloths[ci]; me.cow.mood = 'wow'; X.say(ci ? 'Boing!' : 'Here comes Doris! Moo!');
        hop([c.at[0], c.at[1] + 2], ci ? 16 : 12, 620, function () {
          var spare = me.hens.filter(function (h) { return h.c === ci && h.spare; }), free = c.pts.length - c.hens;
          if (free > 0) { // nobody holds this corner: she slides out over it
            boing(c); var w = c.pts.length - 1, q = c.pts[w]; me.flop[ci] = 1; sound('no'); X.say(free === 1 ? 'Nobody holds that corner! Splash!' : 'Nobody holds those corners! Splash!');
            hop([q[0], q[1]], 3, 420, function () { hop(WET, 14, 620, function () { me.cow.pose = 'plop'; me.cow.mood = 'dizzy'; me.cow.wet = true; sound('no'); fx.boom(st, 'splash', WET[0], WET[1] - 1, { n: 40, size: 1.200 }); o.paint(); if (end) end(false); }); }); return; }
          if (spare.length) { // a hen with no corner takes the tail
            boing(c); sound('no'); X.say(spare.length === 1 ? 'One hen has no corner. She grabs the tail!' : 'Some hens have no corner. They grab the tail!'); spare.forEach(function (h, k) { h.hang = k + 1; });
            hop([DRY[0], DRY[1] - 8], 34, 1500, function () { me.cow.pose = 'plop'; me.cow.mood = 'dizzy'; sound('chop'); fx.boom(st, 'dust', DRY[0], DRY[1] - 8, { n: 30, size: 1.500, colors: ['#f2c14e', '#ffe08a', '#c98f22'] }); fx.shake(st, 0.900); o.paint(); if (end) end(false); }); return; }
          boing(c); ci += 1; if (ci < cloths.length) { jump(); return; }
          if (!good) { hop([DRY[0], DRY[1] - 8], 20, 900, function () { me.cow.pose = 'plop'; o.paint(); if (end) end(false); }); return; }
          var k = Math.min(4, X.solo ? 4 : X.index), H = OVER[k][1], x0 = me.cow.x, y0 = me.cow.y; me.over = k; me.cow.pose = 'fly'; me.cow.mood = 'yay'; sound('toot'); X.say('Over ' + OVER[k][0] + '!');
          tween(X, 2300 + k * 260, function (v) { if (!ok()) return; var hh = 4 * H * v * (1 - v); me.cow.x = x0 + (48 - x0) * ease(Math.min(1, v * 2)) + (x0 - 48) * ease(Math.max(0, v * 2 - 1)) - Math.sin(v * TAU) * 22; me.cow.y = y0 - hh; me.cow.rot = v * 360 * (k > 2 ? 2 : 1); me.cam = Math.max(0, hh - 26); me.overY = y0 - H + 15; o.paint(); }, function () {
            if (!ok()) return; me.cow.rot = 0; me.cam = 0; me.over = null; me.party = true; boing(c); me.cow.pose = 'stand'; me.cow.y = c.at[1] + 2; o.paint(); if (end) end(true); });
        });
      }; arrive(); if (fx.calm) o.paint();
    };
    // the hens and the cow, to be laid over the cloths
    me.draw = function () { var s = ''; me.hens.slice().sort(function (a, b) { return a.y - b.y; }).forEach(function (h) { if (h.hang && me.cow) { var pl = me.cow.pose === 'plop'; s += hen(me.cow.x - (pl ? 12 : 13) * me.cow.s, me.cow.y - (pl ? 0 : 3) + h.hang * 5 - 5, HS, { c: HEN[h.i % 8], hang: !pl, more: pl ? '' : 'class="k-shake" style="animation-iteration-count:9"' }); return; } s += hen(h.x, h.y, HS, { c: HEN[h.i % 8], left: h.to[2], hold: h.hold, more: me.party ? 'class="k-bob"' : h.spare && !h.go ? 'class="k-shake" style="animation-iteration-count:5"' : '' }); });
      var c = me.cow; if (c) s += doris(c.x, c.y, c.s, { pose: c.pose, mood: c.mood, hat: c.pose === 'plop' ? '' : hatE(), rot: c.rot }) + (c.wet ? D.pic('🦆', c.x, c.y - 14, 6) : c.pose === 'plop' ? hay(DRY[0], DRY[1] + 0.500, 0.700) : ''); return s; };
    return me;
  };
  // a cloth from its corners. o: c, live (index of the corner in the hand), nums, mood
  var clothAt = function (at, pts, o) {
    o = o || {}; var c = o.c || '#ff8fb0', i, n = pts.length, s = '', dy = (o.dip || 0) * 4, low = pts.map(function (p) { return [p[0], p[1] + 2.400]; }), g = P.grad([P.light(c, 0.300), c]); if (!n) return '';
    s += g.def + D.poly(low, 'rgba(20,10,35,.22)') + D.poly(pts, P.dark(c, 0.250), 'stroke="' + P.dark(c, 0.250) + '" stroke-width="1.800"') + D.poly(pts, g.url, 'stroke="#ffffff" stroke-width=".7" stroke-dasharray="1.600 1.100"');
    var ring = function (k) { return pts.map(function (p) { return [at[0] + (p[0] - at[0]) * k, at[1] + (p[1] - at[1]) * k + dy * (1 - k)]; }); }; s += D.poly(ring(0.620), P.light(c, 0.400), 'opacity=".5"') + D.poly(ring(0.280), '#ffffff', 'opacity=".45"');
    for (i = 0; i < n; i++) s += D.circ(pts[i][0], pts[i][1], o.live === i ? 2.900 : 1.700, '#fff8e8', 'stroke="' + P.dark(c, 0.350) + '" stroke-width=".7"') + (o.nums ? D.circ(pts[i][0] + (at[0] - pts[i][0]) * (o.deep || 0.330), pts[i][1] + (at[1] - pts[i][1]) * (o.deep || 0.330), 2.900, '#ffffff', 'stroke="' + INK + '" stroke-width=".4"') + K.txt(pts[i][0] + (at[0] - pts[i][0]) * (o.deep || 0.330), pts[i][1] + (at[1] - pts[i][1]) * (o.deep || 0.330) + 1.500, i + 1, 4.200, INK) : '');
    return s;
  };

  var C = [43, 80], SX = 1.120, SY = 0.600, RMIN = 22, RMAX = 27, APART = 36, MAXC = 8;
  var plane = function (a, r) { return [C[0] + Math.cos(a * Math.PI / 180) * r * SX, C[1] + Math.sin(a * Math.PI / 180) * r * SY]; }, polar = function (p) { var u = (p[0] - C[0]) / SX, v = (p[1] - C[1]) / SY; return [(Math.atan2(v, u) * 180 / Math.PI + 360) % 360, Math.hypot(u, v)]; };
  var turn = function (a, b) { var q = Math.abs(a - b) % 360; return q > 180 ? 360 - q : q; };
  var BEGIN = { 0: [], 3: [[200, 25], [320, 24], [75, 26]], 4: [[205, 25], [290, 23], [10, 26], [95, 25]], 5: [[190, 25], [262, 23], [330, 26], [35, 24], [110, 26]], 6: [[180, 26], [240, 23], [300, 25], [0, 25], [62, 24], [122, 26]] };
  // the middle of the widest space between two corners: there the next corner comes out by itself
  var widest = function (pts) { if (!pts.length) return 215; var a = pts.map(function (p) { return p[0]; }).sort(function (x, y) { return x - y; }), best = 0, at = 0, i; for (i = 0; i < a.length; i++) { var w = (i + 1 < a.length ? a[i + 1] : a[0] + 360) - a[i]; if (w > best + 0.010) { best = w; at = a[i] + w / 2; } } return at % 360; };
  var hull = function (pts) { var p = pts.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }), cr = function (o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }, half = function (l) { var h = []; l.forEach(function (q) { while (h.length > 1 && cr(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop(); h.push(q); }); h.pop(); return h; }; return half(p).concat(half(p.slice().reverse())); };
  var no2 = function (n) { return n === 1 ? '1 corner' : n + ' corners'; };

  var KIND = {};
  KIND.pull = {
    read: function (o, no) { var n = NAMES[o.name], s = o.start || 0; if (n !== 5 && n !== 6) no('needs `name`: hexagon or pentagon'); if (!BEGIN[s] || s === n || s === 11 - n && s === 5) no('needs `start`: 0, 3, 4 or 6, and not as many as the name'); return { kind: 'pull', name: o.name, ans: n, trap: 11 - n, start: s }; },
    data: function (r) { return { pts: BEGIN[r.start].map(function (p) { return p.slice(); }) }; }, action: 'Jump!',
    say: function () { return 'Pull corners out of the cloth. One for each hen!'; },
    ask: function (r) { return r.start ? 'Now the ' + r.name.toUpperCase() + ' hens are coming. Change the cloth for them!' : 'The ' + r.name.toUpperCase() + ' hens hold the cloth. Each needs one corner!'; },
    win: function (r) { var k = r.ans - r.start; return r.start ? (k > 0 ? r.start + ' and ' + k + ' more make ' : 'One corner less makes ') + r.ans + ' corners: a ' + r.name + '!' : 'Moo! ' + (r.ans === 6 ? 'Hexagon means 6 corners. Six and hexagon both have an x!' : 'Pentagon means 5 corners. Give me five!'); },
    why: function (r) { return r.ans === 6 ? '5 corners make a pentagon. HeXagon has an x, just like siX!' : '6 corners make a hexagon. Pentagon is five, like one hand!'; },
    tell: function (r, d) { var n = d.pts.length; return n === r.trap ? null : 'You made ' + no2(n) + '. That is a ' + (NAME[n] || 'shape with ' + n + ' sides') + '. Count the hens!'; },
    how: function (r) { return ['Put a finger on the cloth and pull. A corner stays!', { at: Math.max(1, Math.abs(r.ans - r.start)), say: 'Each hen holds one corner. Then Doris jumps!' }]; },
    lesson: function (r) { var k = r.ans - r.start; return [cap1(r.name) + ' means ' + r.ans + '. ' + (r.ans === 6 ? 'HeXagon has an x, like siX.' : 'Five, like the fingers on one hand.'), { at: k > 1 ? k - 1 : 0, say: k > 0 ? 'Count the corners: ' + (r.ans - 1) + '. One more!' : 'Too many corners. Tap one and it jumps back.' }, { at: Math.abs(k), say: r.ans + ' corners. One for each hen!' }]; },
    steps: function (r, slip) { var n = (slip ? r.trap : r.ans) - r.start; return n > 0 ? [{ tap: 'pull', times: n }] : n < 0 ? [{ tap: 'back', times: -n }] : [{ tap: 'pull' }, { tap: 'back' }]; },
    check: function (r, d) { return d.pts.length === r.ans; }, trap: function (r, d) { return d.pts.length === r.trap; }, ready: function (r, d) { return d.moved && d.pts.length >= 3; },
    scene: function (X, V) {
      var r = X.r, d = X.d, st = X.stage, F = film(X, V, { paint: function () { paint(); } }), hold = null, idx = -1, last = -1, wob = 0, still = farm(X), VAN = [81, 66], ROOF = [14, 41.500], honk = 0, seen = 0;
      var add = function (a, rr) { if (d.pts.length >= MAXC) { sound('no'); X.say('That is a lot of corners!'); return false; } d.pts = d.pts.concat([[a, clamp(rr, RMIN, RMAX)]]); d.moved = true; last = d.pts.length - 1; F.stop(); sound('pop'); var p = plane(a, clamp(rr, RMIN, RMAX)); fx.boom(st, 'dust', p[0], p[1], { n: 8, colors: ['#ffd3df', '#ffffff'] }); if (X.teach >= 2 || X.help) fx.note(st, p[0], p[1] - 5, d.pts.length, '#ffffff'); return true; };
      var off = function (i) { d.pts = d.pts.filter(function (p, k) { return k !== i; }); d.moved = true; last = -1; F.stop(); sound('tick'); };
      K.hot(X, 'pull', C[0], C[1], 14, 11, 'Pull out one more corner', function () { add(widest(d.pts), 25); spread(); });
      X.key('back', '↩ corner', 21, 36, false, 'One corner jumps back in', function () { if (!d.pts.length) { sound('no'); return; } off(d.pts.length - 1); }, 4.800, 113, 11);
      // corners that came out by themselves make room for each other
      var spread = function () { var k, i, p = d.pts.slice().sort(function (a, b) { return a[0] - b[0]; }), n = p.length; for (k = 0; k < 60; k++) for (i = 0; i < n; i++) { var a = p[i], b = p[(i + 1) % n], w = (b[0] - a[0] + 720) % 360; if (n > 1 && w < APART + 8) { a[0] = (a[0] - 2 + 360) % 360; b[0] = (b[0] + 2) % 360; } if (n > 2 && w > 128) { a[0] = (a[0] + 2) % 360; b[0] = (b[0] - 2 + 360) % 360; } } };
      hands(X, [4, 58, 78, 45], function () { return true; }, {
        down: function (p) { if (F.on) { F.stop(); X.wave += 1; X.say(X.askFor()); } var i, best = 7.500; idx = -1; d.pts.forEach(function (q, k) { var s = plane(q[0], q[1]), e = Math.hypot(s[0] - p[0], s[1] - p[1]); if (e < best) { best = e; idx = k; } }); if (idx < 0) { var q = polar(p), inside = q[1] < 14 || d.pts.length > 2 && inPoly(p, d.pts.slice().sort(function (a, b) { return a[0] - b[0]; }).map(function (z) { return plane(z[0], z[1]); })); hold = inside ? { p: p, fresh: true, ok: true } : { ok: false }; } else hold = { p: p, ok: true }; if (hold.ok) sound('tick'); },
        move: function (p, d0) { if (!hold || !hold.ok) return; if (d0.far < 2.500) return; hold.p = p; hold.drag = true; paint(); },
        up: function (p, d0, gone) {
          var h = hold, i = idx; hold = null; idx = -1; if (!h || gone) { X.draw(); return; } if (!h.ok) { sound('air'); return; }
          if (d0.far < 2.500) { if (h.fresh) press(X, 'pull'); else go(X, function () { off(i); }); return; }
          var q = polar(p); if (q[1] < 15) { if (h.fresh) { sound('tick'); X.say('Pull a bit farther!'); paint(); } else go(X, function () { off(i); }); return; }
          var near = d.pts.some(function (z, k) { return k !== i && turn(z[0], q[0]) < 20; }); if (h.fresh && near) { sound('no'); X.say('There is a corner already. Pull somewhere else!'); paint(); return; }
          go(X, function () { if (h.fresh) add(q[0], q[1]); else if (!near) { d.pts[i] = [q[0], clamp(q[1], RMIN, RMAX)]; d.moved = true; sound('tick'); } spread(); });
        }
      });
      st.el.addEventListener('click', function (e) { if (X.demo || !X.started() || X.won() || F.on) return; var b = st.el.getBoundingClientRect(), u = b.width / 100, x = (e.clientX - b.left) / u, y = (e.clientY - b.top) / u; if (x > 64 && y > 50 && y < 67 && x > 66) { sound('toot'); honk += 1; X.say(['Bok bok! We are ready!', 'Bok! Is our cloth done?', 'BOK!'][honk % 3]); X.later(1500, function () { X.say(X.askFor()); }); } else if (x < 30 && y > 26 && y < 50) { sound('toot'); X.say('Moo! I am brave. I think.'); X.later(1500, function () { X.say(X.askFor()); }); } });
      var shape = function () { // the corners in order around, with the one in the hand
        var p = d.pts.map(function (z, k) { return { a: z[0], q: plane(z[0], z[1]), live: k === idx }; }), i; if (hold && hold.drag) { var z = polar(hold.p), rr = clamp(z[1], 4, 30), q = plane(z[0], rr); if (idx >= 0) p[idx] = { a: z[0], q: q, live: true }; else if (rr > 12) p.push({ a: z[0], q: q, live: true }); } p.sort(function (a, b) { return a.a - b.a; }); return p; };
      var paint = function () {
        var s = '', p = shape(), pts = p.map(function (z) { return z.q; }), live = p.map(function (z) { return z.live; }).indexOf(true), won = X.won(), i;
        if (F.over != null) s += above(F.over, F.overY); s += still + van(VAN[0], VAN[1], 34, r.name, { peek: true });
        // the cloth: loose and round in the middle as long as nobody pulls there
        var blob = []; for (i = 0; i < 26; i++) blob.push(plane(i * 360 / 26, 11.500)); var loose = pts.length < 3 || p.some(function (z, k) { return (p[(k + 1) % p.length].a - z.a + 720) % 360 > 150; });
        if (loose) { var all = hull(blob.concat(pts)), c = '#ff8fb0', g = P.grad([P.light(c, 0.300), c]); if (pts.length > 0 && pts.length < 3) { /* spikes of dough */ } s += g.def + D.poly(all.map(function (q) { return [q[0], q[1] + 2.400]; }), 'rgba(20,10,35,.22)') + D.poly(all, g.url, 'stroke="' + P.dark(c, 0.250) + '" stroke-width="1.200"') + D.path('M' + (C[0] - 8) + ' ' + (C[1] - 1) + 'q3 -2.500 6 0t6 0M' + (C[0] - 3) + ' ' + (C[1] + 3) + 'q3 -2 6 0', 'none', 'stroke="' + P.dark(c, 0.180) + '" stroke-width=".7"') + pts.map(function (q, k) { return D.circ(q[0], q[1], k === live ? 2.900 : 1.900, '#fff8e8', 'stroke="' + P.dark(c, 0.350) + '" stroke-width=".7"'); }).join(''); }
        else { if (F.flop[0]) { var w = F.w, k2 = pts.map(function (q, k) { return k === pts.length - 1 ? [C[0] + (q[0] - C[0]) * 0.450, C[1] + (q[1] - C[1]) * 0.450 + 4] : q; }); pts = k2; } s += clothAt(C, pts, { live: live, dip: F.dip, nums: X.help || won }); }
        // after a try the hens wait beside their van, so they can be counted
        if (X.help && !won && !F.on) for (i = 0; i < r.ans; i++) s += hen(75 + (i % 3) * 8.600, 76 + Math.floor(i / 3) * 10.500, 0.800, { c: HEN[i], left: true, more: 'class="k-bob" style="animation-delay:-' + i * 0.3 + 's"' }) + K.txt(78.800 + (i % 3) * 8.600, 76.800 + Math.floor(i / 3) * 10.500, i + 1, 4, '#ffffff');
        if (!F.on) s += doris(ROOF[0], ROOF[1], 0.720, { hat: X.pick(), mood: X.help ? 'wow' : 'calm' }); else s += F.draw(); s = '<g transform="translate(0 ' + F.cam.toFixed(2) + ')">' + s + '</g>'; V.set(s);
      };
      var tight = function () { var p = shape().map(function (z) { return z.q; }); return { at: C, pts: p, hens: r.ans, from: [VAN[0] - 15, VAN[1]] }; };
      return { draw: paint,
        point: function () { if (F.on) return null; if (X.help) return d.pts.length < r.ans ? [C[0] + 2, C[1] + 5] : d.pts.length > r.ans ? [24, 119] : null; return X.teach >= 1 && !d.moved ? [C[0] + 2, C[1] + 5] : null; },
        miss: function () { F.play([tight()], ROOF, false); X.later(8200, function () { F.stop(); X.say(X.askFor()); }); },
        win: function () { F.play([tight()], ROOF, true, function () { X.memo.wins2 = (X.memo.wins2 || 0) + (X.demo ? 0 : 1); fx.boom(st, 'star', C[0], C[1] - 10, { n: 22 }); fx.boom(st, 'confetti', C[0], C[1], { n: 40 }); X.say(r.ans + ' hens, ' + r.ans + ' corners: a ' + r.name + '!'); if (X.solo && X.index === X.total - 1) fx.finale(X, ['#fff3b0', '#ff8fb0', '#ffffff', '#5b8def']); }); }
      };
    }
  };
  var inPoly = function (p, v) { var i, j, c = false; for (i = 0, j = v.length - 1; i < v.length; j = i++) if ((v[i][1] > p[1]) !== (v[j][1] > p[1]) && p[0] < (v[j][0] - v[i][0]) * (p[1] - v[i][1]) / (v[j][1] - v[i][1]) + v[i][0]) c = !c; return c; };

  // cloths that do not look like the drawing in a book. About 26 wide and 20 tall
  var CLOTH = {
    sail: [[-12, 8], [-7, -10], [13, 5]], flag: [[-13, -6], [13, -1], [-10, 9]], kite: [[-13, 1], [-2, -9], [13, -2], [0, 10]], slant: [[-13, 8], [-5, -8], [13, -8], [5, 8]], lamp: [[-13, 8], [-6, -8], [6, -8], [13, 8]], door: [[-13, 5], [-11, -7], [13, -4], [11, 8]],
    house: [[-10, 9], [-10, -2], [0, -11], [10, -2], [10, 9]], shield: [[-12, -7], [11, -9], [13, 2], [1, 10], [-10, 5]], longfive: [[-14, 0], [-6, -8], [12, -7], [14, 4], [-3, 8]],
    ell: [[-12, 9], [-12, -9], [-1, -9], [-1, 0], [13, 0], [13, 9]], longsix: [[-14, -1], [-8, -8], [7, -8], [14, -1], [9, 8], [-7, 8]], arrow: [[-13, -5], [1, -10], [13, -3], [10, 6], [-2, 10], [-11, 5]]
  };
  var HUE = ['#ff8fb0', '#ffc65c', '#7cc7ff'];
  KIND.squads = {
    read: function (o, no) { var c = o.cloths; if (!Array.isArray(c) || c.length !== 3 || !c.every(function (k) { return CLOTH[k]; })) no('needs `cloths`: three of ' + Object.keys(CLOTH).join(', ')); var n = c.map(function (k) { return CLOTH[k].length; }); if (n.indexOf(5) < 0 || n.indexOf(6) < 0 || n[0] === n[1] || n[1] === n[2] || n[0] === n[2]) no('needs one cloth with 5 corners, one with 6 and one with 3 or 4');
      var five = n.indexOf(5), six = n.indexOf(6), rest = 3 - five - six, order = [[1, 2, 0], [2, 0, 1], [1, 0, 2]][(c[0].length + c[1].length + c[2].length) % 3], vans = order.map(function (k) { return n[k]; }); return { kind: 'squads', cloths: c, n: n, vans: vans, five: five, six: six, rest: rest }; },
    data: function () { return { at: [-1, -1, -1] }; }, action: 'Jump!',
    say: function () { return 'Drag each van to its cloth. The name says how many hens!'; }, ask: function () { return 'Three cloths, three teams of hens. Who holds which one?'; },
    win: function (r) { return 'Boing, boing, boing! ' + r.n.slice().sort().map(function (n) { return cap1(NAME[n]) + ' ' + n; }).join(', ') + '.'; },
    why: function () { return 'Pentagon and hexagon are swapped. Pentagon is 5, and heXagon is siX!'; },
    tell: function (r, d) { var i; if (KIND.squads.trap(r, d)) return null; for (i = 0; i < 3; i++) if (d.at[i] !== r.n[i]) return 'Count the corners. This cloth has ' + r.n[i] + ', and ' + d.at[i] + ' hens came.'; return null; },
    how: function () { return ['Drag a van to a cloth. Each hen takes one corner.', { at: 3, say: 'Doris will jump from cloth to cloth!' }]; },
    lesson: function (r) { return ['Count the corners first. Then find the name.', { at: 1, say: 'Triangle 3, quadrilateral 4, pentagon 5, heXagon siX.' }, { at: 3, say: r.n.join(', ') + '. Every corner has a hen!' }]; },
    steps: function (r, slip) { var out = []; r.vans.forEach(function (n, i) { var to = r.n.indexOf(n); if (slip && to === r.five) to = r.six; else if (slip && to === r.six) to = r.five; out.push({ drag: 'v' + i, to: 'c' + to }); }); return out; },
    check: function (r, d) { return d.at.every(function (n, i) { return n === r.n[i]; }); }, trap: function (r, d) { return d.at[r.five] === 6 && d.at[r.six] === 5; }, ready: function (r, d) { return d.at.every(function (n) { return n > 0; }); },
    scene: function (X, V) {
      var r = X.r, d = X.d, st = X.stage, still = farm(X, { bare: true }) , AT = [[19, 68], [51, 72], [82, 68]], PARK = AT.map(function (a) { return [a[0], a[1] + 21]; }), HOME = [[17.500, 111], [50, 111], [82.500, 111]], F = film(X, V, { wet: [15, 111], dry: [84, 113], hen: 0.700, paint: function () { paint(); } });
      var poly = function (i) { return CLOTH[r.cloths[i]].map(function (p) { return [AT[i][0] + p[0] * 0.980, AT[i][1] + p[1] * 0.880]; }); };
      var read = function () { var was = d.at.join(); d.at = [0, 1, 2].map(function (i) { var z = st.get('c' + i), s = z && z.sprites[0]; return s ? s.value : -1; }); d.moved = d.at.some(function (n) { return n > 0; }); return was !== d.at.join(); };
      var park = function () { [0, 1, 2].forEach(function (i) { var z = st.get('c' + i), s = z && z.sprites[0]; if (s && (Math.abs(s.x - PARK[i][0]) > 0.100 || Math.abs(s.y - PARK[i][1]) > 0.100)) s.moveTo(PARK[i][0], PARK[i][1]); }); };
      [0, 1, 2].forEach(function (i) {
        st.zone({ id: 'h' + i, x: HOME[i][0] - 15.500, y: HOME[i][1] - 6.500, w: 31, h: 13, look: 'ghost', label: 'The road', showLabel: false, capacity: 1, swap: true, accepts: 'van' });
        X.zones = X.zones || []; st.zone({ id: 'c' + i, x: AT[i][0] - 15.500, y: AT[i][1] - 12, w: 31, h: 40, look: 'ghost', label: 'Cloth ' + (i + 1), showLabel: false, capacity: 1, swap: true, accepts: 'van', onDrop: function () { sound('toot'); if (F.on) F.stop(); X.wave += 1; X.say(X.askFor()); read(); X.sk.after(20, function () { read(); park(); X.draw(); }); X.draw(); } });
      });
      r.vans.forEach(function (n, i) { X.g(st.sprite({ id: 'v' + i, html: '<svg viewBox="-15 -12.600 30 13.600" style="width:100%;height:100%;overflow:visible">' + van(0, 0, 29.500, NAME[n], { c: '#8a78e8' }) + '</svg>', w: 30, h: 13.600, z: 14, drag: true, zone: 'h' + i, kind: 'van', value: n, label: 'The ' + NAME[n] + ' hens' })); });
      st.on('change', function () { if (X.won()) return; if (read()) { if (F.on) F.stop(); X.draw(); } park(); });
      var paint = function () {
        var s = '', i; if (F.over != null) s += above(F.over, F.overY); s += still; if (F.on) s += pond(15, 111, 0.900) + hay(84, 113, 0.950); else s += D.path('M-1 104h102v16h-102z', 'rgba(60,40,70,.28)') + D.path('M2 112h96', 'none', 'stroke="#fff3e2" stroke-width=".7" stroke-dasharray="4 3"');
        for (i = 0; i < 3; i++) { var p = poly(i); if (F.flop[i]) p[p.length - 1] = [AT[i][0] + (p[p.length - 1][0] - AT[i][0]) * 0.450, AT[i][1] + (p[p.length - 1][1] - AT[i][1]) * 0.450 + 3]; s += clothAt(AT[i], p, { c: HUE[i], nums: X.help || X.won(), deep: 0.360, dip: F.ci === i ? F.dip : 0 }); if (d.at[i] < 0 && !F.on) s += D.rect(PARK[i][0] - 14, PARK[i][1] - 6, 28, 12, 'rgba(255,255,255,.16)', 2.500, 'stroke="#ffffff" stroke-width=".6" stroke-dasharray="2 1.600"') + K.txt(PARK[i][0], PARK[i][1] + 2, '?', 6.500, '#ffffff'); }
        if (F.on) s += F.draw(); else s += doris(14, 41.500, 0.720, { hat: X.pick(), mood: X.help ? 'wow' : 'calm' }); V.set('<g transform="translate(0 ' + F.cam.toFixed(2) + ')">' + s + '</g>');
        r.vans.forEach(function (n, k) { var sp = st.get('v' + k); if (sp) sp.el.style.opacity = F.on && F.cam > 1 ? 0 : 1; });
      };
      var team = function () { return [0, 1, 2].map(function (i) { return { at: AT[i], pts: poly(i), hens: d.at[i], from: [PARK[i][0] - 9, PARK[i][1] - 4] }; }); };
      return { draw: function () { read(); park(); paint(); }, point: function () { if (X.teach >= 1 && !d.moved) return [HOME[0][0] + 4, HOME[0][1] + 6]; return null; },
        miss: function () { F.play(team(), [14, 41.500], false); X.later(9800, function () { F.stop(); X.say(X.askFor()); }); },
        win: function () { F.play(team(), [14, 41.500], true, function () { X.memo.wins2 = (X.memo.wins2 || 0) + (X.demo ? 0 : 1); fx.boom(st, 'star', 50, 60, { n: 22 }); fx.boom(st, 'confetti', 50, 70, { n: 50 }); X.say(r.n.slice().sort().map(function (n) { return cap1(NAME[n]) + ' ' + n; }).join(', ') + '!'); if (X.solo) fx.finale(X, ['#fff3b0', '#ff8fb0', '#ffffff', '#5b8def']); }); }
      };
    }
  };

  /* ================================================================ the box game: faces */
  var sub = function (a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }, dot = function (a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }, cross = function (a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }, unit = function (a) { var l = Math.sqrt(dot(a, a)) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  var mv = function (m, v) { return [dot(m[0], v), dot(m[1], v), dot(m[2], v)]; }, mm = function (a, b) { return a.map(function (row) { return [0, 1, 2].map(function (j) { return row[0] * b[0][j] + row[1] * b[1][j] + row[2] * b[2][j]; }); }); };
  var spin = function (ax, deg) { var a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), t = 1 - c, x = ax[0], y = ax[1], z = ax[2]; return [[t * x * x + c, t * x * y - s * z, t * x * z + s * y], [t * x * y + s * z, t * y * y + c, t * y * z - s * x], [t * x * z - s * y, t * y * z + s * x, t * z * z + c]]; };
  // a solid from corners and faces. Every face knows its middle, its outside and which way is up on it
  var solid = function (name, v, f, up) {
    var mid = [0, 1, 2].map(function (j) { return v.reduce(function (a, p) { return a + p[j]; }, 0) / v.length; }); v = v.map(function (p) { return sub(p, mid); });
    var F = f.map(function (l) { var c = [0, 1, 2].map(function (j) { return l.reduce(function (a, i) { return a + v[i][j]; }, 0) / l.length; }), n = unit(cross(sub(v[l[1]], v[l[0]]), sub(v[l[2]], v[l[1]]))); if (dot(n, c) < 0) { n = n.map(function (q) { return -q; }); l = l.slice().reverse(); } var u = Math.abs(n[1]) > 0.950 ? [1, 0, 0] : unit(cross([0, 1, 0], n)); return { l: l, c: c, n: n, u: u, v: cross(n, u), r: Math.min.apply(null, l.map(function (i, k) { var a = v[i], b = v[l[(k + 1) % l.length]], e = unit(sub(b, a)), w = sub(c, a), q = dot(w, e); return Math.sqrt(Math.max(0, dot(w, w) - q * q)); })) }; });
    return { name: name, v: v, f: F, n: F.length, up: up };
  };
  var pillar = function (name, base, h) { var n = base.length, v = base.map(function (p) { return [p[0], -h, p[1]]; }).concat(base.map(function (p) { return [p[0], h, p[1]]; })), f = [], i, ring = base.map(function (p, k) { return k; }); for (i = 0; i < n; i++) f.push([i, (i + 1) % n, n + (i + 1) % n, n + i]); f.push(ring.map(function (k) { return n + k; }), ring); return solid(name, v, f); };
  var ngon = function (n, r, a0) { var o = [], i; for (i = 0; i < n; i++) { var a = (a0 || 0) + i * TAU / n; o.push([Math.cos(a) * r, Math.sin(a) * r]); } return o; }, rect4 = function (w, d) { return [[-w, d], [w, d], [w, -d], [-w, -d]]; };
  var SOLID = {
    cube: pillar('cube', rect4(1, 1), 1), longbox: pillar('long box', rect4(1.450, 0.800), 0.800), flatbox: pillar('flat box', rect4(1.350, 1.100), 0.500), fivebox: pillar('pentagon box', ngon(5, 1.250, Math.PI / 2), 0.750), sixbox: pillar('hexagon box', ngon(6, 1.250, Math.PI / 2), 0.750),
    pyramid: solid('pyramid', [[-1.200, -0.900, 1.200], [1.200, -0.900, 1.200], [1.200, -0.900, -1.200], [-1.200, -0.900, -1.200], [0, 1.050, 0]], [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4], [0, 3, 2, 1]]),
    tent: solid('tent', [[-1.150, -0.850, 1.300], [1.150, -0.850, 1.300], [0, 1, 1.300], [-1.150, -0.850, -1.300], [1.150, -0.850, -1.300], [0, 1, -1.300]], [[0, 1, 2], [3, 4, 5], [1, 4, 5, 2], [0, 3, 5, 2], [0, 3, 4, 1]])
  };
  var VIEW = spin([1, 0, 0], 24), R0 = mm(VIEW, spin([0, 1, 0], -30)), UPAX = mv(VIEW, [0, 1, 0]), PILLOW = ['#ff9db5', '#ffd166', '#8fd3ff', '#b9e986', '#cfa8ff', '#ffb27a', '#7fe0c8', '#f7a8e0'], ART = ['cow', '⭐', '🌼', '❤', '🌙', '🥕', '🍀', '🍓'];
  var seenAt = function (R, q, i) { return mv(R, q.f[i].n)[2] > 0.120; };
  // draw the solid. on: faces with a pillow, bump: bare faces that got hurt, glass: hidden edges show
  var boxSvg = function (q, R, cx, cy, s, o) {
    o = o || {}; var pt = function (v) { var w = mv(R, v); return [cx + w[0] * s, cy - w[1] * s]; }, t = '', on = o.on || [], vis = [], hid = [], i, wood = o.c || '#d99a5b';
    q.f.forEach(function (f, k) { (mv(R, f.n)[2] > 0 ? vis : hid).push(k); }); vis.sort(function (a, b) { return mv(R, q.f[a].n)[2] - mv(R, q.f[b].n)[2]; });
    var puff = function (k) { var f = q.f[k], c = PILLOW[k % 8], lift = function (m, h) { return f.l.map(function (j) { var p = q.v[j]; return pt([0, 1, 2].map(function (z) { return f.c[z] + (p[z] - f.c[z]) * m + f.n[z] * h; })); }); }, low = lift(0.930, 0.040), top = lift(0.800, 0.300), all = hull(low.concat(top)), n = top.length, m = pt([0, 1, 2].map(function (z) { return f.c[z] + f.n[z] * 0.340; })), nz = mv(R, f.n)[2]; var out = D.poly(all, P.dark(c, 0.200), 'stroke="' + P.dark(c, 0.200) + '" stroke-width="2"'); if (nz > 0) out += D.poly(top, c, 'stroke="' + c + '" stroke-width="2.200"') + D.poly(lift(0.560, 0.320), P.light(c, 0.350), 'stroke="' + P.light(c, 0.350) + '" stroke-width="2"') + D.oval(m[0], m[1], 1.200 * (0.500 + nz / 2), 1.200 * (0.500 + nz / 2), P.dark(c, 0.250)); return out; };
    hid.forEach(function (k) { if (on.indexOf(k) >= 0) t += puff(k); });
    vis.forEach(function (k) { var f = q.f[k], p = f.l.map(function (j) { return pt(q.v[j]); }), n = mv(R, f.n), lit = clamp(0.500 + n[1] * 0.380 - n[0] * 0.150 + n[2] * 0.150, 0, 1), c = lit > 0.500 ? P.light(wood, (lit - 0.500) * 0.900) : P.dark(wood, (0.500 - lit) * 0.900); t += D.poly(p, c, 'stroke="#7d4a26" stroke-width="1.100"' + (o.glass ? ' fill-opacity=".45"' : ''));
      var u = mv(R, f.u), v = mv(R, f.v), m = pt(f.c), k2 = f.r * s / 10, e = ART[k % 8]; if (on.indexOf(k) < 0 && !(o.bump && o.bump.indexOf(k) >= 0)) t += '<g transform="matrix(' + [u[0] * k2, -u[1] * k2, -v[0] * k2, v[1] * k2, m[0], m[1]].map(function (z) { return z.toFixed(3); }).join(' ') + ')">' + (e === 'cow' ? D.circ(0, 0, 7, '#2f3f86', 'stroke="#fff3e2" stroke-width="1.600"') + '<g transform="translate(-9.300 15.500)">' + '<svg x="2" y="-22" width="15" height="14" viewBox="2 -22 15 14">' + doris(0, 0, 1, { mood: o.mood || 'calm' }) + '</svg></g>' : D.circ(0, 0, 6, 'rgba(255,255,255,.35)') + D.pic(e, 0, 0, 8)) + '</g>';
      if (o.bump && o.bump.indexOf(k) >= 0 && on.indexOf(k) < 0) t += D.poly(p, 'none', 'stroke="#ff3d56" stroke-width="1.600" stroke-dasharray="2.400 1.600" class="k-glow"') + D.pic('🩹', m[0], m[1], 7); });
    if (o.glass) hid.forEach(function (k) { var f = q.f[k]; t += D.poly(f.l.map(function (j) { return pt(q.v[j]); }), 'none', 'stroke="#7d4a26" stroke-width=".6" stroke-dasharray="1.400 1.200"'); });
    vis.forEach(function (k) { if (on.indexOf(k) >= 0) t += puff(k); });
    if (o.nums) q.f.forEach(function (f, k) { var hidn = hid.indexOf(k) >= 0, m = pt([0, 1, 2].map(function (z) { return f.c[z] * (on.indexOf(k) >= 0 ? 1.200 : 1) + f.n[z] * (hidn ? 0.550 : 0.050); })); t += D.circ(m[0], m[1], 3, hidn ? '#ffe08a' : '#ffffff', 'stroke="' + INK + '" stroke-width=".5"') + K.txt(m[0], m[1] + 1.600, k + 1, 4.400, INK); });
    return t;
  };
  var bottom = function (q, R, s) { return Math.max.apply(null, q.v.map(function (v) { return -mv(R, v)[1] * s; })); };
  // she falls from the moon and the box lands once on every face, first on the ones with a pillow
  var fall = function (X, o) {
    var me = { on: false, R: R0, y: 0, x: 50, hit: 0, bump: [], out: null }, run = 0, st = X.stage, G = 98;
    me.stop = function () { run += 1; me.on = false; me.bump = []; me.out = null; me.hit = 0; };
    me.play = function (q, R, soft, bare, s, extra, end) {
      me.stop(); me.on = true; var mine = run, ok = function () { return mine === run && st.el.isConnected; }, list = soft.concat(bare.slice(0, 1)), i = 0; me.R = R; me.s = s; me.y = -40; me.x = 50; me.soft = soft; X.say('Here she comes! Moo!'); sound('toot');
      var land = function () {
        if (!ok()) return; var k = list[i], hard = i >= soft.length, f = q.f[k], n = mv(me.R, f.n), ax = cross(n, [0, -1, 0]), l = Math.sqrt(dot(ax, ax)), ang = Math.atan2(l, dot(n, [0, -1, 0])) * 180 / Math.PI, a = l > 1e-4 ? unit(ax) : [0, 0, 1], from = me.R, y0 = me.y, high = i ? Math.max(14, 26 - i * 2) : 0, x0 = me.x, x1 = 50 + (i % 2 ? 5 : -5) * (i ? 1 : 0), lift = hard ? 0 : 0.300 * s;
        var to = mm(spin(a, ang), from), y1 = G - bottom(q, to, s) - lift; tween(X, i ? 430 : 900, function (v) { if (!ok()) return; me.R = mm(spin(a, ang * ease(Math.min(1, v * 1.250))), from); var e = i ? v : v * v; me.y = y0 + (y1 - y0) * e - Math.sin(v * Math.PI) * high; me.x = x0 + (x1 - x0) * v; if (i) me.y = Math.min(me.y, G - bottom(q, me.R, s) - lift * v); o.paint(); }, function () {
          if (!ok()) return; i += 1; me.hit = i;
          if (hard) { me.bump = bare; sound('no'); fx.shake(st, 1.300); fx.boom(st, 'smoke', me.x, G, { n: 16 }); fx.boom(st, 'star', me.x, G - 8, { n: 12 }); fx.note(st, me.x, G - 34, 'KLONK!', '#ff8f8f'); X.say(bare.length === 1 ? 'KLONK! One face had no pillow. Square cow!' : 'KLONK! ' + bare.length + ' faces had no pillow. Square cow!'); step(true); return; }
          sound(i % 2 ? 'pop' : 'ding'); fx.boom(st, 'dust', me.x, G, { n: 12, colors: ['#ffffff', PILLOW[k % 8]] }); fx.note(st, me.x + 14, G - 34, i, '#ffffff'); if (i < list.length) land(); else step(false); });
      };
      // she climbs out
      var step = function (sq) { me.out = { x: me.x, y: me.y, sq: sq, extra: extra, k: 0 }; var a = [me.x, me.y]; X.sk.after(fx.calm ? 0 : 260, function () { tween(X, 760, function (v) { if (!ok()) return; me.out.k = v; me.out.x = a[0] + (85 - a[0]) * v; me.out.y = a[1] + (G + 2 - a[1]) * v - Math.sin(v * Math.PI) * 24; me.out.rot = sq ? 0 : v * 360; o.paint(); }, function () { if (!ok()) return; me.out.rot = 0; sound(sq ? 'no' : 'yes'); o.paint(); if (end) end(sq); }); }); };
      land(); if (fx.calm) o.paint();
    };
    me.draw = function (q) { var s = D.oval(me.x, G + 0.500, 15 - clamp((G - me.y) * 0.060, 0, 8), 1.700, 'rgba(20,10,35,.25)') + boxSvg(q, me.R, me.x, me.y, me.s, { on: me.soft, bump: me.bump, mood: 'wow' }); if (me.out) s += doris(me.out.x, me.out.y, 1.050, { sq: me.out.sq, mood: me.out.sq ? 'dizzy' : 'yay', hat: X.pick(), rot: me.out.rot }) + (me.out.extra && !me.out.sq ? [0, 1, 2, 3].slice(0, me.out.extra).map(function (i) { var y = me.out.y - 21 - i * 3.600, x = me.out.x + 9.600, c = PILLOW[i]; return D.path('M' + (x - 6.500) + ' ' + y + 'q6.500 -1.300 13 0q1 1.600 0 3.400q-6.500 1 -13 0q-1 -1.700 0 -3.400z', c, 'stroke="' + P.dark(c, 0.250) + '" stroke-width=".5"'); }).join('') : '') + (me.out.sq && me.out.k >= 1 ? K.txt(82, 72, 'Moo?', 6, '#ffffff') : ''); return s; };
    return me;
  };
  // the faces in the order she lands on them in a photo round: first those the photo shows
  var byView = function (q) { var a = q.f.map(function (f, k) { return k; }); return a.filter(function (k) { return seenAt(R0, q, k); }).concat(a.filter(function (k) { return !seenAt(R0, q, k); })); };
  var lying = function (q, k) { return Math.abs(q.f[k].n[1]) > 0.900; }, around = function (q) { return q.f.filter(function (f, k) { return !lying(q, k); }).length; };
  var night = function (X) { var s = farm(X, { bare: true }); return bigMoon(84, 34, 5.500) + s; };
  var solidOf = function (o, no) { var q = SOLID[o.solid]; if (!q) no('needs `solid`: one of ' + Object.keys(SOLID).join(', ')); return { kind: o.kind, solid: o.solid, name: q.name, ans: q.n, around: around(q) }; };
  var winFaces = function (r) { return 'Soft landing! A ' + r.name + ' has ' + r.ans + ' faces.'; };
  // the turns the robot (and the lesson) makes to reach every face
  var plan = function (r, want) {
    // the fewest turns that bring every wanted face to the front
    var q = SOLID[r.solid], shows = function (R, k) { return mv(R, q.f[k].n)[2] > 0.350; }, step = function (R, m) { return mm(m === 'turn' ? spin(UPAX, 90) : spin([1, 0, 0], 90), R); }, best = null;
    var look = function (R, left, way, max) { left = left.filter(function (k) { return !shows(R, k); }); if (!left.length) { best = way; return true; } return way.length < max && ['turn', 'tip'].some(function (m) { return look(step(R, m), left, way.concat([m]), max); }); };
    for (var n = 0; n < 8 && !look(R0, want, [], n); n++) { /* one turn more */ }
    var R = R0, left = want.slice(), out = [], grab = function () { left = left.filter(function (k) { if (!shows(R, k)) return true; out.push({ tap: 'f' + k }); return false; }); };
    grab(); best.forEach(function (m) { R = step(R, m); out.push({ tap: m }, { wait: 420 }); grab(); }); return out;
  };
  KIND.dress = {
    read: solidOf, data: function () { return { on: [] }; }, action: 'Drop it!',
    say: function () { return 'Turn the box with your finger. Tap a face to stick on a pillow!'; }, ask: function (r) { return 'Doris falls home in a ' + r.name + '. Each face needs one pillow!'; },
    win: winFaces, why: function () { return 'Some faces hide. Turn the box. Look at the back and under it!'; }, tell: function () { return null; },
    how: function () { return ['Tap a face. A pillow sticks to it!', { at: 2, say: 'Slide your finger over the box to turn it.' }]; },
    lesson: function (r) { var q = SOLID[r.solid], n = q.f.filter(function (f, k) { return seenAt(R0, q, k); }).length; return ['A face is one flat side. You can see ' + n + ' now.', { at: n + 1, say: 'Turn it! The ones at the back count too.' }, { at: plan(r, q.f.map(function (f, k) { return k; })).filter(function (z) { return !z.wait; }).length, say: 'Top, bottom and all around: ' + r.ans + ' faces.' }]; },
    steps: function (r, slip) { var q = SOLID[r.solid], all = q.f.map(function (f, k) { return k; }); return plan(r, slip ? all.filter(function (k) { return !lying(q, k); }).slice(0, r.ans - 1) : all); },
    check: function (r, d) { return d.on.length === r.ans; }, trap: function (r, d) { return d.on.length > 0 && d.on.length < r.ans; }, ready: function (r, d) { return d.on.length > 0; },
    scene: function (X, V) {
      var r = X.r, d = X.d, st = X.stage, q = SOLID[r.solid], R = R0, BX = 50, BY = 72, s = 17, still = night(X), F = fall(X, { paint: function () { paint(); } }), busy = false, fresh = -1, i, id = 0, turned = false;
      var center = function (k, T) { var m = mv(T || R, q.f[k].c); return [BX + m[0] * s, BY - m[1] * s]; };
      var hots = q.f.map(function (f, k) { var sp = K.hot(X, 'f' + k, 50, 60, 9.600, 9.600, 'A face of the box', function () { if (F.on) back(); var at = d.on.indexOf(k), c = center(k); if (at >= 0) { d.on = d.on.filter(function (z) { return z !== k; }); sound('tick'); } else { d.on = d.on.concat([k]); fresh = k; sound('pop'); fx.boom(st, 'petal', c[0], c[1], { n: 9, colors: ['#ffffff', PILLOW[k % 8]] }); if (X.teach >= 2 || X.help) fx.note(st, c[0], c[1] - 7, d.on.length, '#ffffff'); } d.moved = d.on.length > 0; }); return sp; });
      var back = function () { F.stop(); };
      var swing = function (m) { var from = R, mine = id += 1, T = mm(spin(m, 90), from); busy = true; turned = true; sound('chop'); tween(X, 300, function (v) { if (mine !== id) return; R = mm(spin(m, 90 * ease(v)), from); place(T); paint(); }, function () { busy = false; R = T; place(); }); place(T); };
      X.key('turn', 'Turn ↻', 27, 40, false, 'Turn the box around', function () { if (F.on) back(); if (!busy) swing(UPAX); }, 5.200, 113, 11); X.key('tip', 'Tip ↻', 73, 40, false, 'Tip the box over', function () { if (F.on) back(); if (!busy) swing([1, 0, 0]); }, 5.200, 113, 11);
      var place = function (T) { hots.forEach(function (sp, k) { var c = center(k, T), see = mv(T || R, q.f[k].n)[2] > 0.250 && X.started() && !X.won() && !F.on; if (see) { sp.show(); if (Math.abs(sp.x - c[0]) + Math.abs(sp.y - c[1]) > 0.050) sp.moveTo(c[0], c[1], { jump: true }); } else sp.hide(); }); };
      var lastP = null;
      hands(X, [14, 40, 72, 64], function () { return !busy; }, {
        down: function (p) { lastP = p; }, move: function (p, d0) { if (d0.far < 2 && !d0.go) return; if (F.on) back(); d0.go = true; var dx = p[0] - lastP[0], dy = p[1] - lastP[1]; lastP = p; turned = true; R = mm(mm(spin([0, 1, 0], dx * 2.600), spin([1, 0, 0], dy * 2.600)), R); d0.sum = (d0.sum || 0) + Math.abs(dx) + Math.abs(dy); if (d0.sum > 9) { d0.sum = 0; sound('tick'); } paint(); },
        up: function (p, d0) { place(); if (d0.go) { st.changed(); return; } var best = -1; if (F.on) { back(); place(); X.draw(); return; } q.f.forEach(function (f, k) { if (mv(R, f.n)[2] <= 0.060) return; var pt = f.l.map(function (j) { var w = mv(R, q.v[j]); return [BX + w[0] * s, BY - w[1] * s]; }); if (inPoly(p, pt)) best = k; }); if (best < 0) { sound('air'); fx.boom(st, 'dust', p[0], p[1], { n: 4 }); return; } if (!press(X, 'f' + best)) { X.say('Turn it a bit more to me!'); X.later(1500, function () { X.say(X.askFor()); }); } }
      });
      var paint = function () { var o = still; if (F.on) o += F.draw(q); else { o += D.oval(BX, 101, 17, 2, 'rgba(20,10,35,.25)') + boxSvg(q, R, BX, BY, s, { on: d.on, bump: X.help ? q.f.map(function (f, k) { return k; }) : [] }); if (!turned && X.teach >= 1) o += '<g class="k-glow">' + D.path('M22 62q-7 10 0 20', 'none', 'stroke="#ffffff" stroke-width="1.300"') + D.path('M78 62q7 10 0 20', 'none', 'stroke="#ffffff" stroke-width="1.300"') + D.path('M18.500 79.500l4 3.500 1 -5M81.500 64.500l-4 -3.500 -1 5', 'none', 'stroke="#ffffff" stroke-width="1.300"') + '</g>'; } V.set(o); };
      return { draw: function () { if (!busy) place(); paint(); }, begin: function () { place(); },
        point: function () { if (F.on) return null; if (X.help) { if (d.on.length === r.ans) return null; var v = q.f.map(function (f, k) { return k; }).filter(function (k) { return d.on.indexOf(k) < 0 && mv(R, q.f[k].n)[2] > 0.350; })[0]; return v == null ? [30, 119] : [center(v)[0] + 2, center(v)[1] + 5]; } return X.teach >= 1 && !d.moved ? [BX + 4, BY + 8] : null; },
        miss: function () { var bare = q.f.map(function (f, k) { return k; }).filter(function (k) { return d.on.indexOf(k) < 0; }); F.play(q, R0, d.on.slice(), bare, s * 0.850); place(); X.later(3600 + d.on.length * 450 + 2600, function () { F.stop(); R = R0; X.say(X.askFor()); }); },
        win: function () { F.play(q, R0, d.on.slice(), [], s * 0.850, 0, function () { X.memo.wins2 = (X.memo.wins2 || 0) + (X.demo ? 0 : 1); fx.boom(st, 'confetti', 80, 80, { n: 40 }); X.say(r.ans + ' faces, ' + r.ans + ' pillows. Soft as a cloud!'); if (X.solo) fx.finale(X, ['#fff3b0', '#ff9db5', '#ffffff', '#8fd3ff']); }); place(); }
      };
    }
  };
  KIND.order = {
    read: solidOf, data: function () { return { n: 0 }; }, action: 'Drop it!',
    say: function () { return 'You only have a photo. Pull up one pillow for each face!'; }, ask: function (r) { return 'Moon calling! Pillows for a ' + r.name + ', please. How many faces?'; },
    win: winFaces, why: function (r) { return 'The photo hides some faces. Count the back and the bottom too!'; },
    tell: function (r, d) { return d.n > r.ans ? 'Too many pillows! Count each face one time.' : null; },
    how: function (r) { return ['Pull the pile of pillows up with your finger.', { at: r.ans, say: 'One for each face, also the ones that hide.' }]; },
    lesson: function (r) { return ['Count the faces around the ' + r.name + ' first.', { at: r.around, say: r.around + ' around. Now the ones on top and under it!' }, { at: r.ans, say: 'All together: ' + r.ans + ' faces.' }]; },
    steps: function (r, slip) { return [{ tap: 'more', times: slip ? Math.min(r.around, r.ans - 1) : r.ans }]; },
    check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n > 0 && d.n < r.ans; }, ready: function (r, d) { return d.n > 0; },
    scene: function (X, V) {
      var r = X.r, d = X.d, st = X.stage, q = SOLID[r.solid], still = night(X), F = fall(X, { paint: function () { paint(); } }), fresh = -1, TOP = 9, PX = 76, PY = 101, PH = 5, order = byView(q);
      var set = function (v) { if (v < 0 || v > TOP) { sound('no'); return; } if (F.on) F.stop(); fresh = v > d.n ? v - 1 : -1; sound(v > d.n ? 'pop' : 'tick'); if (v > d.n) { fx.boom(st, 'petal', PX, PY - v * PH, { n: 5, colors: ['#ffffff', PILLOW[(v - 1) % 8]] }); } d.n = v; d.moved = v > 0; };
      X.key('less', '− pillow', 27, 40, false, 'One pillow less', function () { set(d.n - 1); }, 5, 113, 11); X.key('more', '+ pillow', 73, 40, true, 'One more pillow', function () { set(d.n + 1); }, 5, 113, 11);
      K.touch(st, { x: 56, y: 46, w: 40, h: 59, z: 11, dir: 'v', on: function () { return X.started() && !X.won() && !F.on; }, value: function () { return d.n; }, want: function (x, y) { return clamp(Math.round((PY - y) / PH + 0.200), 0, TOP); }, set: function (v) { set(v); X.wave += 1; X.say(X.askFor()); X.draw(); st.changed(); } });
      var paint = function () {
        var o = still, i; if (F.on) { V.set(o + F.draw(q)); return; }
        // the photo
        o += '<g transform="rotate(-3 28 78)">' + D.rect(6.800, 57.600, 44, 47, 'rgba(20,10,35,.3)', 1) + D.rect(6, 56, 44, 47, '#fffdf7', 1) + D.rect(8.500, 58.500, 39, 35, '#27336f', 0.500) + D.circ(14, 64, 0.500, '#ffffff') + D.circ(42, 62, 0.600, '#ffffff') + D.circ(38, 89, 0.400, '#ffffff') + D.path('M8.500 90q18 -7 39 0v3.500h-39z', '#e8dfb8') + D.oval(18, 91, 2, 0.600, '#cbbf93') + D.oval(38, 91.500, 2.500, 0.600, '#cbbf93') + boxSvg(q, R0, 28, 78 - (bottom(q, R0, 11.500) - 11), 11.500, { glass: X.help && !X.won(), nums: X.help && !X.won() }) + K.txt(28, 100, r.name, 5, INK) + '</g>';
        // the pile, on a little cart
        o += D.oval(PX, PY + 3.200, 17, 1.500, 'rgba(20,10,35,.25)') + D.rect(PX - 15, PY, 30, 2.200, '#b5703c', 0.800) + D.circ(PX - 9, PY + 3, 1.600, INK) + D.circ(PX + 9, PY + 3, 1.600, INK);
        if (!d.n) o += D.rect(PX - 12, PY - PH, 24, PH - 0.500, 'rgba(255,255,255,.18)', 2.400, 'stroke="#ffffff" stroke-width=".6" stroke-dasharray="1.800 1.400"') + D.path('M' + PX + ' ' + (PY - 9) + 'v-12m-3 3.500l3 -3.500l3 3.500', 'none', 'stroke="#ffffff" stroke-width="1.200" class="k-bob"');
        for (i = 0; i < d.n; i++) { var c = PILLOW[i % 8], y = PY - (i + 1) * PH, w = (i * 7 % 5 - 2) * 0.500; o += '<g ' + (i === fresh && !fx.calm ? 'class="k-pop"' : '') + '>' + D.path('M' + (PX - 12 + w) + ' ' + (y + 0.600) + 'q12 -1.600 24 0q1.400 2 0 4q-12 1.200 -24 0q-1.400 -2 0 -4z', c, 'stroke="' + P.dark(c, 0.250) + '" stroke-width=".6"') + D.path('M' + (PX - 9 + w) + ' ' + (y + 1.600) + 'q9 -1 14 -.4', 'none', 'stroke="#ffffff" stroke-width=".7" opacity=".7"') + '</g>'; }
        if (d.n) o += D.rect(PX - 6, PY - d.n * PH - 10, 12, 8, '#fffaf0', 2.600, 'stroke="' + INK + '" stroke-width=".5"') + K.txt(PX, PY - d.n * PH - 3.800, d.n, 6, INK);
        V.set(o);
      };
      return { draw: paint,
        point: function () { return F.on ? null : X.help ? d.n < r.ans ? [PX + 2, PY - d.n * PH + 2] : d.n > r.ans ? [30, 119] : null : X.teach >= 1 && !d.moved ? [PX + 2, PY - 1] : null; },
        miss: function () { if (d.n > r.ans) { F.play(q, R0, order.slice(), [], 14.500, d.n - r.ans, function () { var k = d.n - r.ans; if (F.out) F.out.extra = k; X.say(k === 1 ? 'One pillow is left over. Doris wears it!' : k + ' pillows are left over. Doris wears them!'); paint(); }); } else F.play(q, R0, order.slice(0, d.n), order.slice(d.n), 14.500); X.later(3600 + r.ans * 450 + 2600, function () { F.stop(); X.say(X.askFor()); }); },
        win: function () { F.play(q, R0, order.slice(), [], 14.500, 0, function () { X.memo.wins2 = (X.memo.wins2 || 0) + (X.demo ? 0 : 1); fx.boom(st, 'confetti', 80, 80, { n: 40 }); X.say(r.ans + ' faces, ' + r.ans + ' pillows. Soft as a cloud!'); if (X.solo) fx.finale(X, ['#fff3b0', '#ff9db5', '#ffffff', '#8fd3ff']); }); }
      };
    }
  };

  S.shell.add('mooncow', function (spec) {
    SKY = spec.sky === 'night' ? 'night' : 'dusk'; var M = function (G) { return KIND[G.r.kind]; };
    return K.build('mooncow', spec, {
      picks: ['🎩', '👑', '🧢', '🎀', '🌻', '🍓'], pickKey: 'hats', pickLabel: 'Doris wears this', lines: ['Pick a hat for Doris!', 'Tap Doris 3 times. Higher!'], intro: 'Pick a hat for Doris the cow.',
      host: '🐮', hostLabel: 'Doris the cow', emoji: '🐮', done: 'What a jump!', last: 'Last one. You can do it!', askSize: 4, cheerAt: [50, 32], finale: 8000, height: 124,
      read: function (o, name) { var no = function (t) { fail('mooncow', name + ' ' + t); }; if (!KIND[o.kind]) no('needs `kind`: pull, squads, dress or order'); return KIND[o.kind].read(o, no); },
      data: function (G) { return M(G).data(G.r); }, say: function (G) { return M(G).say(G.r); }, ask: function (G) { return M(G).ask(G.r); }, action: function (G) { return M(G).action; }, win: function (G) { return M(G).win(G.r); }, why: function (G) { return M(G).why(G.r); }, tell: function (G, d) { return M(G).tell(G.r, d); },
      how: function (G) { return M(G).how(G.r); }, lesson: function (G) { return M(G).lesson(G.r); }, steps: function (G, slip) { return M(G).steps(G.r, slip); },
      check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready(r, d); },
      scene: function (X) {
        var V = K.view(X, 0, 0, 100, 124, 3), st = X.stage, B = null, h;
        if (X.gate) {   // the warm-up: she bounces on her first cloth, a bit higher with every tap
          var up = 0, toy = function (y, m) { return '<svg viewBox="-24 -46 48 52" style="width:100%;height:100%;overflow:visible;pointer-events:none">' + D.oval(0, 2, 21, 5, 'rgba(20,10,35,.22)') + D.oval(0, 0, 20, 5, '#ff8fb0', 'stroke="#c65c80" stroke-width="1.200"') + D.oval(0, y ? 0 : 1, 12, 2.600, '#ffc4d4') + '<g transform="translate(-2 ' + (1 - y) + ')">' + doris(0, 0, 1.500, { hat: X.pick(), mood: m, pose: y ? 'fly' : 'stand' }) + '</g></svg>'; };
          B = K.view(X, 0, 0, 100, 124, 2, true);
          X.play({ html: toy(0, 'calm'), w: 72, h: 78, x: 50, y: 66, hand: [56, 88], label: 'Doris on her cloth', onTap: function (n, sp) { up = n; sp.set({ html: toy(n * 5, n > 1 ? 'yay' : 'wow'), w: 72, h: 78 }); sound('ding'); fx.boom(st, 'dust', 50, 92, { n: 12 }); X.say(['', 'Moo! Higher!', 'Moooo! Higher!', 'I want to jump over the MOON!'][n] || 'Moo!'); X.sk.after(260, function () { if (X.step() === 1) sp.set({ html: toy(0, 'yay'), w: 72, h: 78 }); }); } });
        }
        h = KIND[X.r.kind].scene(X, V); var dr = h.draw; h.draw = function () { if (B) B.set(X.started() ? '' : bigMoon(80, 36, 6) + farm(X, { bare: true }) + (X.step() === 0 ? P.at(50, 90, 1, D.oval(0, 2, 26, 6, 'rgba(20,10,35,.22)') + D.oval(0, 0, 25, 6, '#ff8fb0', 'stroke="#c65c80" stroke-width="1.200"') + doris(-3, 2, 2, { mood: 'calm' })) : '')); if (X.started()) dr(); }; return h;
      }
    });
  });
})();
