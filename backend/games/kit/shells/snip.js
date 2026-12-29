/* Sidekick game shell: snip. Quilt Shop, a cutting mat where the squares are really there (grade 6). It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   A worn-out patch lies on the mat. The child finds out how many squares of new cloth it takes, all of it by hand:
     a slanted patch    drag the scissors down the height, slide the loose corner to the other end: a rectangle.
     a triangle         its twin is pinned to the middle of one side. Swing it round the pin: two of them make a slanted patch (or a rectangle).
     the new cloth      pull it off the roll by its corner, so many wide and so many tall. For one triangle, cut it from corner to corner and drop one half.
   Then it is sewn into the quilt of a very large dog. A hole, and a paw comes out. Too much, and the dog is a ghost.
   With help (teach 2 and 1, or after a miss) the patch comes first and the roll appears when the patch is done. After that everything is there and the child decides.

     para: [5, 4], lean: 3, side: 5        base 5, height 4, the top leans 3 to the right, the slanted side is 5. It takes 20 squares.   trap: 25  (base × the slanted side)
     tri: [6, 4], peak: 3, side: 5         base 6, height 4, the peak is 3 along from the left corner. It takes 12 squares.              trap: 24  (forgot to halve)
     tri: [4, 4], peak: 0                  a right triangle: half a rectangle
   Round keys: para [base, height] with lean (1 to 4, not more than the base), or tri [base, height] with peak (0 to base + 3); side (a label for the slanted side);
               trap; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), rounds (3 to 6), cloths (six emoji). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, sound = K.sound, PI = Math.PI, INK = '#13262b';
  var f2 = function (v) { return Math.round(v * 100) / 100; }, lim = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, ease = function (k) { return k * k * (3 - 2 * k); }, far = function (a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); };
  var GOLD = '#ffc24b', ROSE = '#ff6f91', SKY = '#58c4f6';
  // the six cloths: light, dark
  var CLOTH = [['#ff9ab5', '#ff7a9c'], ['#ffd166', '#f7b32b'], ['#ff8f6b', '#f26d4b'], ['#6cc7f5', '#3fa9e0'], ['#b79cf5', '#9675e6'], ['#7fdca4', '#4fc284']];
  var T = K.look('snip', { sound: 'pluck|2', fx: 'snip', host: '🧶', sleek: { bg: ['#0f4a4c', '#0b3437'], acc: GOLD, acc2: ROSE, light: false, pattern: 'none', crew: { style: 'bun', gear: 'glasses', top: '#ff6f91' } }, art: function (p) {
    var t = p.top, H = p.T, s = '', i;   // the edge of the cutting mat, with its ruler, and things on the table around it
    s += D.rect(0, 0, 100, H, '#c98f5e') + D.rect(0, 0, 100, 27, '#b97f50'); for (i = 0; i < 9; i++) s += D.line(0, 4 + i * 19, 100, 5 + i * 19, '#8f5a34', 0.35, 'opacity=".5"');
    s += D.rect(1.6, t + 24.8, 96.8, H - t - 25.4, 'rgba(0,0,0,.25)', 3) + D.rect(1, t + 24, 98, H - t - 25, '#14595a', 3) + D.rect(2.4, t + 25.4, 95.2, H - t - 27.8, 'none', 2.2, 'stroke="#e9d98a" stroke-width=".35" opacity=".7"');
    s += D.circ(9, 17, 5.4, '#ff6f91') + D.path('M4.600 14.500q4.500 -3 8.800 .4M3.800 17.500q5 -3 10.400 0M5 20.500q4 -2.500 8 0', 'none', 'stroke="#c9446a" stroke-width=".7"') + D.path('M13 21q8 5 16 1t14 3', 'none', 'stroke="#ff6f91" stroke-width=".8"');
    return s;
  } });

  var play = function (X, E, ms, step, done) { var mine = (E.tok += 1); if (fx.calm) { step(1); if (done) done(); return; } var t0 = null, tick = function (t) { if (mine !== E.tok || !X.stage.el.isConnected) return; if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / ms); step(k); X.paint(); if (k < 1) window.requestAnimationFrame(tick); else if (done) done(); }; window.requestAnimationFrame(tick); };
  var snips = function (x, y, a, open, s) { var o = open ? 16 : 5; return '<g transform="translate(' + f2(x) + ' ' + f2(y) + ') rotate(' + f2(a) + ') scale(' + (s || 1) + ')"><g transform="rotate(' + o + ')"><path d="M-.9 -1L0 9 .9 -1z" fill="#eef3f6" stroke="#8fa3ad" stroke-width=".3"/><circle cx="-2" cy="-4.600" r="2.300" fill="none" stroke="' + GOLD + '" stroke-width="1.400"/><path d="M-.9 -2.600L0 -.4" stroke="' + GOLD + '" stroke-width="1.500"/></g><g transform="rotate(' + -o + ')"><path d="M-.9 -1L0 9 .9 -1z" fill="#ffffff" stroke="#8fa3ad" stroke-width=".3"/><circle cx="2" cy="-4.600" r="2.300" fill="none" stroke="' + GOLD + '" stroke-width="1.400"/><path d="M.9 -2.600L0 -.4" stroke="' + GOLD + '" stroke-width="1.500"/></g><circle r=".7" fill="#5b6b73"/></g>'; };

  /* ---------------------------------------------------------------- the dog. mood: ok, hole, ghost */
  var DOG = '#d98d4a', DARK = '#a86230', quilt = function (clip, cols, x, y, w, h, n) { var s = '<g clip-path="url(#' + clip + ')">', i, j, c; for (j = 0; j < 4; j++) for (i = 0; i < 9; i++) { c = cols[(i * 2 + j * 3) % cols.length]; s += D.rect(x + i * w / 9, y + j * h / 4, w / 9 + 0.1, h / 4 + 0.1, c[(i + j) % 2]) + D.rect(x + i * w / 9 + 0.7, y + j * h / 4 + 0.7, w / 9 - 1.4, h / 4 - 1.4, 'none', 0.4, 'stroke="#ffffff" stroke-width=".35" stroke-dasharray=".9 .7" opacity=".7"'); } return s + '</g>'; };
  var bed = function (mood, cols, t, pick) {
    var g = P.grad(['#2a3566', '#4a4b86']), s = g.def + D.rect(2.5, 82.5, 95, 39.5, 'rgba(0,0,0,.35)', 4) + D.rect(2, 81.5, 96, 39.5, g.url, 4, 'stroke="' + GOLD + '" stroke-width=".8"') + P.moon(88, 89.5, 4) + D.circ(76, 87, 0.5, '#ffffff') + D.circ(70, 92, 0.35, '#ffffff') + D.circ(94, 97, 0.4, '#ffffff') + D.oval(50, 117, 42, 3.2, '#1d2450');
    var br = fx.calm ? 0 : Math.sin(t * 3) * 0.5, sh = mood === 'hole' && !fx.calm ? Math.sin(t * 40) * 0.4 : 0, id = 'qd' + mood;
    if (mood === 'ghost') { var hop = fx.calm ? 0 : Math.abs(Math.sin(t * 4)) * 2, wob = fx.calm ? 0 : Math.sin(t * 4) * 3, d = 'M33 117V101Q33 85 50 85T67 101V117q-2.800 -3 -5.700 0t-5.700 0 -5.600 0 -5.700 0 -5.700 0 -5.600 0z';
      return s + D.path('M66 108q9 -2 9 -9', 'none', 'stroke="' + DOG + '" stroke-width="3"') + '<g transform="translate(0 ' + f2(-hop) + ') rotate(' + f2(wob) + ' 50 117)">' + D.oval(41, 117.600, 3.4, 1.7, DOG) + D.oval(58, 117.600, 3.4, 1.7, DOG) + '<clipPath id="' + id + '"><path d="' + d + '"/></clipPath>' + quilt(id, cols, 33, 85, 34, 33) + D.path(d, 'none', 'stroke="rgba(0,0,0,.3)" stroke-width=".6"') + D.oval(44.500, 98, 2.9, 3.8, INK) + D.oval(55.500, 98, 2.9, 3.8, INK) + D.circ(45, 98.600, 1.2, '#ffffff') + D.circ(56, 98.600, 1.2, '#ffffff') + '</g>' + D.text(22, 100, 'wooo?', 6, '#ffffff', 'middle', '#2a3566'); }
    var m = 'M22 117Q23 ' + f2(92 - br) + ' 54 ' + f2(91 - br) + 'T87 117z', k = mood === 'ok';
    s += D.path('M86 115q8 0 8 -7', 'none', 'stroke="' + DOG + '" stroke-width="3.4"') + '<g transform="translate(' + f2(sh) + ' 0)">' + D.path(m, DOG) + '<clipPath id="' + id + '"><path d="' + m + '"/></clipPath>' + quilt(id, cols, 22, 90, 66, 28) + D.path(m, 'none', 'stroke="rgba(0,0,0,.3)" stroke-width=".7"');
    if (mood === 'hole') s += D.path('M53 98l4 -1.500 4.500 1 4 -.8 1.500 4 -.7 4 1 3 -5 .6 -4 -.8 -4.800 .8 -.8 -4 .8 -3z', DARK, 'stroke="#7a4522" stroke-width=".6"') + '<g transform="rotate(' + f2(fx.calm ? 0 : Math.sin(t * 9) * 9) + ' 60 106)">' + D.line(60, 105, 61, 92, DOG, 5) + D.oval(61, 90, 3.9, 3.3, DOG) + D.circ(58.700, 88.400, 0.9, '#7a4522') + D.circ(61, 87.700, 0.9, '#7a4522') + D.circ(63.300, 88.400, 0.9, '#7a4522') + D.oval(61, 91, 1.6, 1.2, '#7a4522') + '</g>';
    s += D.oval(20, 108, 11.5, 8.2, DOG) + D.oval(11.5, 111, 6.5, 4.6, '#efb77f') + D.oval(6.8, 108.600, 2.3, 1.7, INK) + D.path('M25 100q8 -1 7.500 8t-5.500 6q-3.500 -4 -2 -14z', DARK) + (k ? D.path('M14 105.500q2 1.500 4.200 0M8 113.500q3 2 6 .5', 'none', 'stroke="' + INK + '" stroke-width=".9"') : D.circ(16, 104.800, 1.9, '#ffffff') + D.circ(15.4, 105, 1, INK) + D.path('M13.500 101.600l4.500 1M7.500 114.500q1.500 -1.400 3 0t3 0', 'none', 'stroke="' + INK + '" stroke-width=".9"')) + '</g>';
    if (k) s += D.text(26, 95 - (fx.calm ? 0 : (t * 2) % 3), 'z', 6, '#ffffff', 'middle', '#2a3566') + D.text(32, 90 - (fx.calm ? 0 : (t * 2) % 3), 'z', 4.6, '#ffffff', 'middle', '#2a3566'); else s += D.text(24, 95, 'brrr', 6, '#bfe6ff', 'middle', '#2a3566');
    return s + (pick && k ? D.pic(pick, 60, 106, 9) : '');
  };

  // one way to make n squares out of so many wide, so many tall, and maybe cut in half. The slip comes first
  var make = function (r, n) {
    var L = [[r.b, r.h, r.tri], [r.b, r.h, !r.tri], [r.b, r.side, r.tri], [r.b, r.side, !r.tri]], i, w, h; for (i = 0; i < 4; i++) if (L[i][1] && L[i][1] <= r.top && (!L[i][2] || r.halves) && L[i][0] * L[i][1] / (L[i][2] ? 2 : 1) === n) return L[i];
    for (h = 1; h <= r.top; h++) for (w = 1; w <= r.wide; w++) { if (w * h === n) return [w, h, false]; if (r.halves && w * h === 2 * n) return [w, h, true]; } return null;
  };
  S.shell.add('snip', function (spec) {
    var halves = (spec.rounds || []).some(function (o) { return (o.alt || [o]).some(function (q) { return q.tri; }); });
    return K.build('snip', spec, {
      picks: ['🌸', '⭐', '🍓', '🐟', '🌙', '🍀'], pickKey: 'cloths', pickLabel: 'Sew with this cloth', lines: ['Pick your cloth.', 'Run the machine. Tap it 3 times.'], intro: 'Pick your cloth. Then run the machine.', hostLabel: 'The quilt maker', emoji: '✂️', done: 'The quilt is finished.', last: 'Last patch. No help this time.', askSize: 4.2, cheerAt: [50, 30], finale: 3400, action: 'Sew it!',
      read: function (o, name) {
        var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, p = o.para || o.tri, tri = !o.para;
        if (!Array.isArray(p) || !int(p[0], 1, 10) || !int(p[1], 1, 8)) K.fail('snip', name + ' needs `para` or `tri`: [base, height]');
        var k = tri ? o.peak : o.lean, ans = tri ? p[0] * p[1] / 2 : p[0] * p[1];
        if (!(tri ? int(k, 0, p[0] + 3) : int(k, 1, Math.min(4, p[0]))) || ans % 1 || ans > 99 || !int(o.trap, 1, 99) || o.trap === ans) K.fail('snip', name + ' needs `' + (tri ? 'peak' : 'lean') + '`, a whole-number area, and a `trap` that is not the answer');
        var r = { tri: tri, b: p[0], h: p[1], k: k, side: o.side || 0, ans: ans, trap: o.trap, halves: halves, kind: tri ? (k ? 'tri' : 'right') : 'para' }; r.top = Math.max(r.h, Math.ceil(r.side)) + 1; r.wide = Math.min(12, r.b + 2);
        if (!make(r, o.trap)) K.fail('snip', name + ': the trap ' + o.trap + ' cannot be pulled off the roll (up to ' + r.wide + ' wide and ' + r.top + ' tall)'); return r;
      },
      data: function () { return { w: 1, h: 1, half: false, cut: 0, turn: 0, n: 0 }; },
      say: function (G) { var r = G.r, t = r.tri ? 'Swing the twin round the pin. Pull new cloth for both. Then cut it in half.' : 'Cut down the blue line. Slide the corner over. Then pull new cloth, just as big.'; return G.teach >= 1 ? t : 'Pull the new cloth off the roll by its corner.' + (r.halves ? ' Only half of it? Cut it from corner to corner.' : ''); },
      ask: function (G) { return ['This patch is worn out. How many squares of new cloth?', 'The dog chewed this one. How many squares do you need?', 'Coffee stain. New cloth, please. How many squares?', 'This one fell apart in the wash. How many squares?', 'The last hole in the quilt. How many squares?'][G.index % 5]; },
      win: function (G) { var r = G.r; return r.b + ' × ' + r.h + (r.tri ? ' ÷ 2' : '') + ' = ' + r.ans + ' squares.'; },
      why: function (G) { var r = G.r; return r.side && (r.trap === r.b * r.side || r.trap === r.b * r.side / 2) ? 'The height goes STRAIGHT up. The slanted side is longer than the height.' : r.tri ? 'That is enough for two. A triangle is only HALF of base × height.' : r.trap === r.ans / 2 ? 'Cut and slide: it is a whole rectangle, not half of one.' : 'Cut and slide: it is a rectangle, base × height.'; },
      how: function (G) { var r = G.r; return r.tri ? ['Swing the twin round the pin.', { at: 2, say: 'Two of them: ' + r.b + ' wide, ' + r.h + ' tall. Pull that much.' }, { at: 3, say: 'We need one. Cut it in half!' }] : ['Cut straight down, and slide the corner over.', { at: 2, say: 'Now it is ' + r.b + ' wide and ' + r.h + ' tall. Pull that much new cloth.' }]; },
      lesson: function (G) { var r = G.r; return r.tri ? ['One triangle is hard to count. Two are easy!', { at: 2, say: 'Together ' + r.b + ' wide and ' + r.h + ' tall: ' + r.b + ' × ' + r.h + ' = ' + r.b * r.h + '.' }, { at: 3, say: 'That is for two. One takes half: ' + r.ans + '.' }] : ['The slant cuts squares in bits. So cut it straight.', { at: 1, say: 'Slide the corner over. Same cloth, but a rectangle.' }, { at: 2, say: r.b + ' wide, ' + r.h + ' STRAIGHT up' + (r.side ? ', not ' + r.side : '') + ': ' + r.b + ' × ' + r.h + ' = ' + r.ans + '.' }]; },
      steps: function (G, slip) {
        var r = G.r, g = lay(r), out = [], m = make(r, slip ? r.trap : r.ans), q; if (G.teach >= 1) { if (r.tri) { q = g.pin; var d0 = [g.grab[0] - q[0], g.grab[1] - q[1]]; out.push({ drag: 'twin', toXY: [f2(q[0] + d0[1]), f2(q[1] - d0[0])] }, { drag: 'twin', toXY: [f2(q[0] - d0[0]), f2(q[1] - d0[1])] }); } else out.push({ drag: 'blade', toXY: g.at(r.k, 0) }, { drag: 'corner', toXY: g.at(r.k * 0.67 + r.b, r.h * 0.33) }); }
        out.push({ drag: 'pull', toXY: [f2(g.x0 + m[0] * g.u), f2(g.yB - m[1] * g.u)] }); if (m[2]) out.push({ drag: 'half', toXY: [f2(g.x0 + m[0] * g.u), g.yB] }); return out;
      },
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; }, ready: function (r, d) { return !!d.moved && d.n > 0; },
      scene: function (X) { return scene(X); }
    });
  });

  // where everything lies: one unit u for the patch, the new cloth and the lines on the mat
  var lay = function (r) {
    var wide = r.b + r.k, yB = 112, hi = r.tri ? 34 : 36,   // a slanted patch lies a little lower: the scissors stand on top of it
      u = Math.min(84 / Math.max(wide, r.wide), (r.tri ? 72 : 66.5) / (r.h + r.top), 9.6), x0 = lim(50 - wide * u / 2, 8, 40), yA = yB - r.top * u - 9.5, g = { u: u, x0: x0, yA: yA, yB: yB };
    if (yA - r.h * u > hi) { g.yA = yA = yA - (yA - r.h * u - hi) / 2; } g.at = function (x, y) { return [f2(x0 + x * u), f2(yA - y * u)]; }; g.pin = g.at((r.b + r.k) / 2, r.h / 2); g.grab = g.at((r.b + r.k) * 0.17, r.h * 0.17); return g;
  };

  var scene = function (X) {
    var r = X.r, d = X.d, st = X.stage, g = lay(r), u = g.u, V = K.view(X, 0, 24, 100, 100, 3, true), E = { tok: 0, t: 0, taps: 0, run: 0, bl: 0, sl: 0, hb: 0, out: null, k: 0, sew: 0, fall: 0 }, job = null, last = null;
    var cols = function () { return CLOTH[X.memo.kind % CLOTH.length]; }, help = function () { return X.teach >= 1 || X.help; }, shaped = function () { return r.tri ? d.turn >= 180 : d.cut >= 2; }, roll = function () { return X.teach < 1 || shaped() || d.moved; };
    var count = function () { d.n = d.w * d.h / (d.half ? 2 : 1); }, rest = function () { settle(); E.out = null; E.sew = 0; }, settle = function () { E.tok += 1; E.fall = 1; if (d.cut === 2) E.sl = r.b; else if (d.cut === 1 && E.sl > -0.28 && job !== 'corner') E.sl = -0.28; };
    X.play({ html: '<div style="width:100%;height:100%"></div>', w: 70, h: 50, x: 50, y: 64, label: 'The sewing machine', hand: [66, 74], onTap: function (n) { sound('chop'); play(X, E, 460, function (k) { E.run = n - 1 + k; }, function () { E.taps = n; E.run = n; X.paint(); }); } });
    var TL = function () { return [g.x0, g.yB - d.h * u]; }, HAND = function () { return [g.x0 + d.w * u, g.yB - d.h * u]; };
    // the things a finger can take hold of now: [id, x, y]
    var grips = function () {
      var L = [], q; if (r.tri) { if (d.turn < 180) { q = spin(g.grab, d.turn); L.push(['twin', q[0], q[1]]); } } else if (d.cut === 0) { q = g.at(r.k, r.h); L.push(['blade', q[0], q[1] + E.bl * r.h * u]); } else if (d.cut === 1) { q = g.at(r.k * 0.67 + E.sl, r.h * 0.33); L.push(['corner', q[0], q[1]]); }
      if (roll()) { q = HAND(); L.push(['pull', q[0], q[1]]); if (r.halves && d.w * d.h > 1 && (r.tri || !help())) { q = TL(); L.push(['half', q[0] + E.hb * d.w * u, q[1] + E.hb * d.h * u]); } } return L;
    };
    var spin = function (p, a) { var t = a * PI / 180, x = p[0] - g.pin[0], y = p[1] - g.pin[1]; return [g.pin[0] + x * Math.cos(t) - y * Math.sin(t), g.pin[1] + x * Math.sin(t) + y * Math.cos(t)]; };
    var inside = function (p, pts) { var c = false, i, j; for (i = 0, j = pts.length - 1; i < pts.length; j = i++) if ((pts[i][1] > p[1]) !== (pts[j][1] > p[1]) && p[0] < (pts[j][0] - pts[i][0]) * (p[1] - pts[i][1]) / (pts[j][1] - pts[i][1]) + pts[i][0]) c = !c; return c; };
    var find = function (p) {
      var L = grips(), best = null, bd = 9.5; L.forEach(function (q) { var e = far(p, [q[1], q[2]]); if (e < bd) { bd = e; best = q[0]; } }); if (best) return best;
      var has = function (id) { return L.some(function (q) { return q[0] === id; }); };
      if (has('corner') && inside(p, [g.at(E.sl - 0.5, -0.5), g.at(r.k + E.sl + 0.5, -0.5), g.at(r.k + E.sl + 0.5, r.h + 0.4)])) return 'corner';
      if (has('twin') && inside(p, [g.at(0, 0), g.at(r.b, 0), g.at(r.k, r.h)].map(function (q) { return spin(q, d.turn); }))) return 'twin';
      if (has('blade') && Math.abs(p[0] - g.at(r.k, 0)[0]) < 6 && p[1] > g.at(0, r.h)[1] - 6 && p[1] < g.yA + 4) return 'blade'; if (has('pull') && p[0] > g.x0 - 5 && p[0] < g.x0 + d.w * u + 3 && p[1] > g.yB - d.h * u - 3 && p[1] < g.yB + 4) return 'pull'; return null;
    };
    var grab = function (id, p) { if (E.out || E.sew) rest(); else settle(); X.wave += 1; job = id; last = p; E.seek = false; if (id === 'pull') { var h = HAND(); E.off = [h[0] - p[0], h[1] - p[1]]; } if (id === 'corner') E.off = [E.sl - (p[0] - g.x0) / u, 0]; if (id === 'twin') { E.acc = d.turn; E.dir = 0; } sound('tick'); X.say(X.askFor()); X.draw(); };
    var drag = function (p) {
      if (!job) return; var q, v, w, h, a, b;
      if (job === 'blade') { v = lim((p[1] - g.at(0, r.h)[1]) / (r.h * u), 0, 1); if (v > E.bl) { if (Math.floor(v * 7) > Math.floor(E.bl * 7)) sound('chop'); E.bl = v; } if (E.bl > 0.93) { E.bl = 1; d.cut = 1; job = null; sound('ding'); fx.boom(st, 'dust', g.at(r.k, 0)[0], g.at(r.k, r.h / 2)[1], { n: 8, colors: cols() }); play(X, E, 260, function (k) { E.sl = -0.28 * k; }, function () { E.sl = -0.28; X.draw(); }); X.say('Cut! Now slide the corner to the other end.'); } }
      else if (job === 'corner') { v = lim((p[0] - g.x0) / u + E.off[0], -0.5, r.b); E.sl = v; if (v > r.b - 0.7) { E.sl = r.b; d.cut = 2; job = null; sound('yes'); q = g.at(r.b + r.k / 2, r.h / 2); fx.boom(st, 'star', q[0], q[1], { n: 12 }); X.say('A rectangle! Same cloth, no more slant.'); } }
      else if (job === 'twin') { if (far(p, g.pin) > 3.4) { if (last && far(last, g.pin) > 3.4) { a = Math.atan2(last[1] - g.pin[1], last[0] - g.pin[0]); b = Math.atan2(p[1] - g.pin[1], p[0] - g.pin[0]); v = ((b - a) * 180 / PI + 540) % 360 - 180; E.acc += v; if (!E.dir && Math.abs(E.acc) > 3) E.dir = E.acc > 0 ? 1 : -1; w = lim(E.acc * (E.dir || 1), 0, 180); if (Math.floor(w / 30) !== Math.floor(Math.abs(d.turn) / 30)) sound('tick'); d.turn = w * (E.dir || 1); } last = p; } if (Math.abs(d.turn) > 164) { d.turn = 180; job = null; sound('yes'); fx.boom(st, 'star', g.pin[0], g.pin[1], { n: 14 }); X.say(r.k ? 'Two triangles, one slanted patch!' : 'Two triangles, one rectangle!'); } }
      else if (job === 'pull') { w = lim(Math.round((p[0] + E.off[0] - g.x0) / u), 1, r.wide); h = lim(Math.round((g.yB - p[1] - E.off[1]) / u), 1, r.top); if (w !== d.w || h !== d.h) { sound(w * h > d.w * d.h ? 'pop' : 'tick'); d.w = w; d.h = h; d.moved = true; count(); st.changed(); } }
      else if (job === 'half') { a = TL(); v = lim(((p[0] - a[0]) * d.w + (p[1] - a[1]) * d.h) / (u * (d.w * d.w + d.h * d.h)), 0, 1); if (v > E.hb) { if (Math.floor(v * 7) > Math.floor(E.hb * 7)) sound('chop'); E.hb = v; } if (E.hb > 0.9) { E.hb = 0; job = null; d.half = !d.half; d.moved = true; count(); sound('ding'); X.say(d.half ? 'Half of it is gone.' : 'Sewn back together.'); if (d.half) play(X, E, 600, function (k) { E.fall = k; }, function () { E.fall = 1; X.draw(); }); st.changed(); } }
      X.paint();
    };
    var drop = function () { if (job === 'blade' || job === 'half') { E.bl = d.cut ? 1 : 0; E.hb = 0; } job = null; X.draw(); };
    var fresh = false, on = false, layer = K.touch(st, { x: 0, y: 25, w: 100, h: 98, z: 11, on: function () { return X.started() && !X.won(); }, value: function () { return null; }, start: function () { fresh = true; on = true; }, want: function (x, y) { var p = [x, y], id; if (fresh) { fresh = false; if (E.out) { rest(); X.draw(); } id = find(p); if (id) grab(id, p); else { E.seek = true; K.nope(st, x, y); X.paint(); } } else if (on) drag(p); return null; } });
    ['pointerup', 'pointercancel'].forEach(function (t) { layer.addEventListener(t, function () { if (!on) return; on = false; drop(); }); });
    // the same things for the lesson's hand: they lie under the layer and follow the picture
    var tools = {}; [['blade', 'The scissors on the blue line'], ['corner', 'The loose corner'], ['twin', 'The twin of the triangle'], ['pull', 'The corner of the new cloth'], ['half', 'The scissors on the new cloth']].forEach(function (o) {
      var sp = X.g(st.sprite({ id: o[0], html: '<div class="lk-hot"></div>', w: 9.6, h: 9.6, x: 50, y: 60, z: 4, drag: 'free', label: o[1] })), held = false; sp.el.style.pointerEvents = 'none'; tools[o[0]] = sp;
      sp.el.addEventListener('pointerdown', function () { if (X.won() || st.locked) return; held = true; grab(o[0], [sp.x, sp.y]); }); sp.el.addEventListener('pointermove', function () { if (held) drag([sp.x, sp.y]); }); ['pointerup', 'pointercancel'].forEach(function (t) { sp.el.addEventListener(t, function () { if (!held) return; held = false; drop(); X.sk.after(20, seat); }); });
    });
    var seat = function () { var L = grips(); Object.keys(tools).forEach(function (id) { var q = L.filter(function (v) { return v[0] === id; })[0], sp = tools[id], x = q ? lim(q[1], 5, 95) : 50, y = q ? lim(q[2], 5, 118) : 60; if (Math.abs(sp.x - x) + Math.abs(sp.y - y) > 0.03) sp.moveTo(x, y, { jump: true }); }); };
    // for keyboards: the same moves as keys, under the picture's layer
    var keyed = function (fn) { return function () { rest(); fn(); count(); d.moved = d.moved || d.w * d.h > 1; X.draw(); }; };
    [['wider', 'New cloth: one wider', function () { if (roll()) d.w = Math.min(r.wide, d.w + 1); }], ['slimmer', 'New cloth: one less wide', function () { d.w = Math.max(1, d.w - 1); }], ['taller', 'New cloth: one taller', function () { if (roll()) d.h = Math.min(r.top, d.h + 1); }], ['lower', 'New cloth: one less tall', function () { d.h = Math.max(1, d.h - 1); }], ['reshape', 'Cut and slide the patch, or swing the twin', function () { if (r.tri) d.turn = 180; else { d.cut = 2; E.sl = r.b; } }], ['cutcloth', 'Cut the new cloth in half', function () { if (r.halves && roll()) { d.half = !d.half; E.fall = 1; } }]].forEach(function (o, i) { K.hot(X, o[0], 10 + i * 16, 31, 10, 10, o[1], keyed(o[2]), 2); });

    var poly = function (pts, c, more) { return D.path('M' + pts.map(function (p) { return f2(p[0]) + ' ' + f2(p[1]); }).join('L') + 'z', c, more || ''); };
    var ST = 'stroke="#ffffff" stroke-width=".7" stroke-dasharray="1.700 1.200"', EDGE = 'stroke="#13262b" stroke-width=".7"';
    // worn cloth with its squares: the lines of the mat go on over it
    var worn = function (pts, id, more, c) { var s = '<clipPath id="' + id + '"><path d="M' + pts.map(function (p) { return f2(p[0]) + ' ' + f2(p[1]); }).join('L') + 'z"/></clipPath><g ' + (more || '') + '>' + poly(pts.map(function (p) { return [p[0] + 0.7, p[1] + 1.1]; }), 'rgba(0,0,0,.3)') + poly(pts, c || '#e9d9bd', EDGE) + '<g clip-path="url(#' + id + ')">', i, j; for (i = -1; i <= r.b + r.k + 1; i++) for (j = 0; j < r.h; j++) if ((i + j) % 2 === 0) { var q = g.at(i, j + 1); s += D.rect(q[0], q[1], u, u, '#ffffff', 0, 'opacity=".28"'); } return s + '</g></g>'; };
    var mat = function () { var s = '', x, y, a = g.x0 % u, b = g.yB % u; for (x = a; x < 98; x += u) if (x > 2.4) s += D.line(x, 26, x, 121, '#8fd6c8', 0.28, 'opacity=".55"'); for (y = b; y < 121.5; y += u) if (y > 26) s += D.line(2.4, y, 97.6, y, '#8fd6c8', 0.28, 'opacity=".55"'); return s; };
    var tagTxt = function (x, y, t, c, big) { var w = String(t).length * 2.6 + 4; return D.rect(x - w / 2, y - 3.4, w, 6.8, c, 3.4) + K.txt(f2(x), f2(y + 1.9), t, big || 5, INK); };
    X.paint = function () {
      var s = '', c = cols(), won = X.won(), q, a, i, j;
      if (!X.started()) { // the machine: a needle that runs over the cloth
        var R = X.step() ? E.run : 0, nx = 24 + R * 17, dip = fx.calm ? 0 : Math.abs(Math.sin(R * PI * 4)) * 5; s += D.rect(12, 82, 76, 12, c[0], 1.5, EDGE) + D.line(22, 88, nx, 88, '#ffffff', 1, 'stroke-dasharray="2.200 1.600"') + P.at(nx, 0, 1, D.rect(-4, 26, 58, 17, '#ff6f91', 5) + D.rect(38, 36, 16, 48, '#ff6f91', 3) + D.rect(-4, 30, 58, 2.4, '#ffffff', 1, 'opacity=".5"') + D.circ(46, 48, 5.6, GOLD) + D.circ(46, 48, 2, INK) + D.rect(-1.2, 40, 8, 18, '#c9446a', 2) + D.line(2.8, 56, 2.8, 80 + dip, '#eef3f6', 1.3) + D.rect(-1.5, 78, 8.6, 1.8, '#8fa3ad', 0.8)); V.set('<g>' + s + '</g>'); return; }
      s += mat();
      var sh = E.show || 0, A = g.at, B = r.b, H = r.h, k = r.k, label = function (p, t, col, anchor) { return D.text(p[0], p[1], t, 5.4, col, anchor || 'middle', '#0b3437'); };
      if (r.tri) {
        var tri = [A(0, 0), A(B, 0), A(k, H)], ang = d.turn;
        if (help() || ang || E.out) { var tw = '<g transform="rotate(' + f2(ang) + ' ' + g.pin[0] + ' ' + g.pin[1] + ')">' + (ang === 180 ? '' : '<g opacity="' + (Math.abs(ang) > 2 ? 1 : 0.95) + '" transform="translate(' + (Math.abs(ang) > 2 ? '0 0' : '1.300 -1.300') + ')">') + worn(tri, 'sntw', '', '#bfe0e6') + (ang === 180 ? '' : '</g>') + '</g>'; s += Math.abs(ang) > 2 ? worn(tri, 'sntr') + tw : tw + worn(tri, 'sntr'); if (d.turn !== 180) { q = spin(g.grab, ang); s += '<g class="k-glow">' + D.circ(q[0], q[1], 4, 'rgba(255,194,75,.95)', 'stroke="#ffffff" stroke-width=".7"') + '</g>' + D.path('M' + f2(q[0] - 1.9) + ' ' + f2(q[1] + 1) + 'a2.200 2.200 0 1 1 1.900 1.200', 'none', 'stroke="' + INK + '" stroke-width=".9"') + poly([[q[0] - 3, q[1] + 1.4], [q[0] - 0.8, q[1] + 1.2], [q[0] - 2, q[1] - 0.6]], INK); } } else s += worn(tri, 'sntr');
        if (help() || d.turn) s += D.circ(g.pin[0], g.pin[1], 1.9, '#d8443a') + D.circ(g.pin[0] - 0.5, g.pin[1] - 0.6, 0.6, '#ffffff', 'opacity=".8"');
      } else if (d.cut === 0) s += worn([A(0, 0), A(B, 0), A(B + k, H), A(k, H)], 'snpa');
      else s += worn([A(k, 0), A(B, 0), A(B + k, H), A(k, H)], 'snpb') + (d.cut === 1 && job === 'corner' ? poly([A(B, 0), A(B + k, 0), A(B + k, H)], 'rgba(255,255,255,.12)', ST) : '') + worn([A(E.sl, 0), A(k + E.sl, 0), A(k + E.sl, H)], 'snpc', '', d.cut === 2 ? '#e9d9bd' : '#fbeecb') + (d.cut === 1 ? '<g class="k-glow">' + D.arrow(A(k * 0.4 + E.sl, 0)[0], g.yA - H * u * 0.2, A(k * 0.4 + E.sl, 0)[0] + 9, g.yA - H * u * 0.2, '#d8443a', 1.4) + '</g>' : '');
      // the height goes straight up; the slanted side is only a side
      var hx = d.cut === 2 ? k : k, top = A(hx, H), bot = A(hx, 0); s += D.line(top[0], top[1], bot[0], bot[1], '#1277d1', 0.9, d.cut ? '' : 'stroke-dasharray="1.700 1.200"'); if (k > 0 || !r.tri) s += D.path('M' + bot[0] + ' ' + f2(bot[1] - 2.4) + 'h' + (hx >= B ? '-2.400' : '2.400') + 'v2.400', 'none', 'stroke="#1277d1" stroke-width=".6"');
      s += label([A((r.tri || d.cut < 2 ? B / 2 : k + B / 2), 0)[0], g.yA + 6.1], B, ROSE) + D.text(hx >= B + k - 0.01 ? top[0] + 4 : top[0] + (r.tri && k === 0 ? -3.6 : 3.6), (top[1] + bot[1]) / 2 + 2, H, 5.4, '#1277d1', 'middle', '#fff6e2');
      if (r.side && k > 0 && d.cut === 0) s += D.text(A(k / 2, 0)[0] - 3.6, A(0, H / 2)[1] - 0.6, r.side, 4.8, '#c9d8d4', 'middle', '#0b3437');
      if (!r.tri && d.cut === 0) s += (help() || job === 'blade' ? '' : '<g opacity=".9">') + snips(top[0], top[1] + E.bl * H * u - 3, 0, job === 'blade' && !fx.calm ? Math.floor(E.bl * 14) % 2 : true, 0.95) + (help() || job === 'blade' ? '' : '</g>');
      // the new cloth on its roll
      if (roll()) {
        var x0 = g.x0, y1 = g.yB, w = d.w, h = d.h, tl = TL(), hd = HAND(), over = E.out === 'over'; var kept = [[x0, y1 - h * u], [x0, y1], [x0 + w * u, y1]], gone = [[x0, y1 - h * u], [x0 + w * u, y1 - h * u], [x0 + w * u, y1]];
        s += D.rect(x0 - 5.4, y1 - h * u - 1.4, 5, h * u + 2.8, '#8a5a34', 1.4) + D.rect(x0 - 5, y1 - h * u, 4.4, h * u, c[1], 1.6) + D.line(x0 - 3.6, y1 - h * u + 1, x0 - 3.6, y1 - 1, '#ffffff', 0.5, 'opacity=".5"');
        var sq = ''; for (i = 0; i < w; i++) for (j = 0; j < h; j++) sq += D.rect(x0 + i * u + 0.15, y1 - (j + 1) * u + 0.15, u - 0.3, u - 0.3, c[(i + j) % 2], 0.7);
        s += poly(d.half ? kept.map(function (p) { return [p[0] + 0.7, p[1] + 1.1]; }) : [[x0 + 0.7, y1 - h * u + 1.1], [x0 + w * u + 0.7, y1 - h * u + 1.1], [x0 + w * u + 0.7, y1 + 1.1], [x0 + 0.7, y1 + 1.1]], 'rgba(0,0,0,.32)');
        if (d.half) { s += '<clipPath id="snk"><path d="M' + kept.map(function (p) { return f2(p[0]) + ' ' + f2(p[1]); }).join('L') + 'z"/></clipPath><g clip-path="url(#snk)">' + sq + '</g>' + poly(kept, 'none', EDGE) + poly(gone, 'rgba(255,255,255,.06)', ST + ' opacity=".6"'); if (E.fall < 1) s += '<g transform="translate(' + f2(E.fall * 14) + ' ' + f2(E.fall * E.fall * 40) + ') rotate(' + f2(E.fall * 40) + ' ' + f2(x0 + w * u) + ' ' + f2(y1) + ')" opacity="' + f2(1 - E.fall) + '">' + poly(gone, c[0], EDGE) + '</g>'; }
        else s += sq + D.rect(x0, y1 - h * u, w * u, h * u, 'none', 0.6, EDGE);
        if (r.halves && w * h > 1 && (r.tri || !help()) && !won && !E.sew) { var hq = [tl[0] + E.hb * w * u, tl[1] + E.hb * h * u], an = Math.atan2(h, w) * 180 / PI - 90; if (!d.half) s += D.line(tl[0], tl[1], hd[0], y1, '#ffffff', 0.6, 'stroke-dasharray="1.300 1.300" opacity=".75"'); s += snips(hq[0] - Math.cos((an + 90) * PI / 180) * 2, hq[1] - Math.sin((an + 90) * PI / 180) * 2, an, job === 'half' && !fx.calm ? Math.floor(E.hb * 14) % 2 : true, 0.8); }
        if (!won && !E.sew && !E.out) s += '<g ' + (!d.moved ? 'class="k-glow"' : '') + '>' + D.circ(hd[0], hd[1], 4.3, '#ffffff', 'stroke="' + INK + '" stroke-width=".8"') + '</g>' + D.arrow(hd[0] - 1.6, hd[1] + 1.6, hd[0] + 2.3, hd[1] - 2.3, INK, 0.9) + D.arrow(hd[0] + 1.6, hd[1] - 1.6, hd[0] - 2.3, hd[1] + 2.3, INK, 0.9);
        // stitches run round it
        if (E.sew > 0) { var ring = d.half ? kept : [[x0, y1 - h * u], [x0, y1], [x0 + w * u, y1], [x0 + w * u, y1 - h * u]], len = 0, L = ring.map(function (p, n) { var z = ring[(n + 1) % ring.length], e = far(p, z); len += e; return [p, z, e]; }), left = E.sew * len, path = 'M' + f2(ring[0][0]) + ' ' + f2(ring[0][1]), tip = ring[0]; L.forEach(function (v) { if (left <= 0) return; var f = Math.min(1, left / v[2]); tip = [v[0][0] + (v[1][0] - v[0][0]) * f, v[0][1] + (v[1][1] - v[0][1]) * f]; path += 'L' + f2(tip[0]) + ' ' + f2(tip[1]); left -= v[2]; }); s += D.path(path, 'none', 'stroke="#ffffff" stroke-width="1.100" stroke-dasharray="2 1.300"'); if (E.sew < 1) s += D.line(tip[0], tip[1] - 9 - (fx.calm ? 0 : Math.abs(Math.sin(E.sew * 60)) * 2), tip[0], tip[1], '#eef3f6', 1.2) + D.circ(tip[0], tip[1] - 9, 1.6, GOLD); }
        var t = w + ' × ' + h + (d.half ? ' ÷ 2' : '') + (X.teach >= 1 || X.help || won || E.out ? ' = ' + d.n : ''); if (d.moved) s += tagTxt(lim(x0 + w * u / 2, 20, 80), 117.2, t, GOLD);
      } else s += D.text(50, 104, r.tri ? 'First the twin.' : d.cut ? 'Now slide the corner over.' : 'First the scissors.', 4.4, 'rgba(255,255,255,.6)', 'middle', '#14595a');
      if (E.seek && !E.out && !E.sew) grips().forEach(function (q) { s += '<g class="k-glow">' + D.circ(q[1], q[2], 6.6, 'none', 'stroke="' + GOLD + '" stroke-width="1.300"') + '</g>'; });   // an empty place was touched: here are the things to hold
      if (E.out && !won && (!r.tri || !k)) { // the new cloth, laid over the patch from the top: what sticks out, what is missing
        var W = Math.max(d.w, B), Z = Math.max(d.h, H), nw = d.w, nh = d.h; for (i = 0; i < W; i++) for (j = 0; j < Z; j++) { var on1 = i < nw && j < nh, on2 = i < B && j < H; if (!on1 && !on2 || g.yA + (j - H + 1) * u > 81) continue; q = A(k + i, H - j); s += on1 && on2 ? D.rect(q[0] + 0.3, q[1] + 0.3, u - 0.6, u - 0.6, c[(i + j) % 2], 0.6, 'opacity=".8"') : on1 ? D.rect(q[0] + 0.3, q[1] + 0.3, u - 0.6, u - 0.6, c[(i + j) % 2], 0.6, 'stroke="#ffe08a" stroke-width=".9"') : D.rect(q[0] + 0.5, q[1] + 0.5, u - 1, u - 1, '#0b2a2d', 0.6, 'stroke="#ffffff" stroke-width=".5" stroke-dasharray="1 .8"'); }
        if (!r.tri) s += label([A(k + B / 2, 0)[0], g.yA - 1.6], B, ROSE) + label([A(k, 0)[0] + 3.6, A(0, H / 2)[1] + 2], H, '#9fd4ff'); }
      if (E.out) { var done = []; for (i = 0; i < CLOTH.length; i++) if (i < X.index + 1) done.push(CLOTH[(X.memo.kind + i) % CLOTH.length]); if (done.length < 2) done.push(['#d7e2df', '#b9c9c5']); s += '<g ' + (E.k < 0.02 ? 'class="k-pop"' : '') + '>' + bed(E.out === 'ok' ? 'ok' : E.out === 'hole' ? 'hole' : 'ghost', done, E.t, X.pick()) + '</g>'; if (won) s += tagTxt(50, g.yA + 6 > 78 ? 78 : g.yA + 13 > 79 ? 77.5 : g.yA + 13, B + ' × ' + H + (r.tri ? ' ÷ 2' : '') + ' = ' + r.ans, GOLD, 5.4); }
      V.set(s); if (!job) seat();
    };
    // the patch gets sewn in, and the dog tries the quilt
    var sew = function (out, then) { settle(); E.sew = 0.001; play(X, E, 1000, function (k) { E.sew = k; if (Math.floor(k * 14) !== E.st) { E.st = Math.floor(k * 14); sound('tick'); } }, function () { E.out = out; E.k = 0; then(); X.draw(); play(X, E, 5200, function (k) { E.k = k; E.t = fx.calm ? 0 : k * 5.2; }, function () { X.draw(); }); }); };
    // after a miss the patch shows by itself what it really is
    var reveal = function () { if (r.tri) { if (d.turn !== 180) d.turn = 180; } else if (d.cut !== 2) { d.cut = 2; E.bl = 1; E.sl = r.b; } };
    return {
      draw: function () { X.paint(); },
      point: function () { if (E.out || job || X.won()) return null; if (X.teach === 1 && d.moved && !X.help) return null; if (!help()) return null; var L = grips(), id = !shaped() && !d.moved ? (r.tri ? 'twin' : d.cut ? 'corner' : 'blade') : d.w !== r.b || d.h !== r.h ? 'pull' : r.tri && !d.half ? 'half' : null, q = L.filter(function (v) { return v[0] === id; })[0]; return q ? [q[1], q[2]] : null; },
      miss: function () { var n = d.n, few = n < r.ans; X.say('Stitch, stitch, stitch.'); sew(few ? 'hole' : 'over', function () { reveal(); sound('no'); if (!few) fx.shake(st, 0.6); X.say(few ? 'A hole! Cold paws. That was not enough cloth.' : X.solo ? 'Too much cloth. The dog is a ghost now.' : r.tri && n === r.b * r.h ? 'Enough for two triangles. The dog is a ghost now.' : 'Too much cloth. The dog is a ghost now.'); }); if (!fx.calm) X.later(7000, function () { rest(); X.say(X.askFor()); }); },
      win: function () { X.say('Stitch, stitch, stitch.'); sew('ok', function () { reveal(); sound('yes'); fx.boom(st, 'confetti', 50, 84, { n: 40, colors: [GOLD, ROSE, SKY, '#7fdca4', '#ffffff'] }); X.say(r.ans + ' squares exactly. The dog sleeps.'); if (X.index === X.total - 1 && !X.demo) fx.finale(X, [GOLD, ROSE, SKY, '#ffffff']); }); }
    };
  };
})();
