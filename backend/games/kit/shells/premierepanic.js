/* Sidekick game shell: premierepanic. Premiere Panic: a film premiere, and the only red carpet in town is round (grades 6 to 8). It sits on core.js, look.js, pieces.js.
   Vance Velour, the star, never looks down. The crew cuts the round rug into wedges and zips them together, points up, points down, into a runway.
   Everything is drawn to scale.
     kind: 'carpet', r: 3                 the rug has radius 3 m and a rim of 18.84 m. Park the limo where the runway will end. trap: 18.84 (the whole rim), and Vance
                                          steps out into wet cement. The runway is only half the rim long: 9.42
     kind: 'carpet', r: 5, wide: true     set the ropes to the width as well (the radius)
     kind: 'carpet', r: 'r', wide: true   no number at all: πr long, r wide
     kind: 'carpet', r: 6, wide: true, pi: true     only the radius is known, and the marks on the street are 3π, 6π, 9π, 12π
     kind: 'trim', r: 4                   the runway lies there already, 12.56 m long. Pull out gold trim for the whole rim of the round rug: 25.12. trap: 12.56
     kind: 'floor', across: 6             a round floor, 6 m across, has to be gold. One can covers 3.14 square meters. Drag out a pallet of cans: 3 × 3 = 9.
                                          trap: 6 × 6 = 36, and the guests' shoes are gold too. Or r: 2 for a radius
     kind: 'edge', across: 4              light tape for the rim, 3.14 m on a roll: 4 rolls. trap: 8 (2 × 4), and it goes round twice. Or r: 5
     kind: 'floor' or 'edge', loaded: true   the crew loaded the pallet already, for the whole width. The child checks it
   r: 1 to 12 (carpet, trim). For floor and edge the whole width is at most 20 (the pallet holds 12 by 12, or as much as the whole width needs).
   Round keys: kind, r, across, loaded, wide, pi; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), dates (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, GOLD = '#ffcc4d', RED = '#e2334b', DARK = '#a81d38';
  var T = K.look('premierepanic', { sound: 'pluck|-4', fx: 'zing', host: '🎬', sleek: { bg: ['#141d3a', '#3a2546'], acc: GOLD, acc2: RED, pattern: 'none', crew: { style: 'locs', gear: 'phones', skin: '#8d5a3b', hair: '#1d1a22', top: '#2f8f83' } }, art: function (p) {
    var t = p.top, H = p.T, g = P.grad(['#141d3a', '#37305f', '#a34d5c', '#f0a065']), w = P.grad(['#f6e3bd', '#d9b480']), st = P.grad(['#2c3148', '#1c2034']), s = g.def + w.def + st.def + D.rect(0, 0, 100, H, g.url), i;
    for (i = 0; i < 26; i++) s += D.circ(p.rnd() * 100, p.rnd() * 22, 0.150 + p.rnd() * 0.300, '#ffffff', 'opacity=".7"');
    // the skyline, then the cinema with its marquee
    [[2, 22, 13], [13, 30, 10], [88, 28, 12], [97, 20, 14], [76, 21, 11]].forEach(function (b, k) { s += D.rect(b[0] - b[2] / 2, t + 34 - b[1], b[2], b[1] + 6, '#241d40'); for (var a = 0; a < 6; a++) s += D.rect(b[0] - b[2] / 2 + 1.500 + (a % 3) * 3, t + 37 - b[1] + Math.floor(a / 3) * 5 + k % 2, 1.200, 1.700, a % 2 ? '#ffd98a' : '#4a3d6b'); });
    s += D.path('M20 ' + (t + 39) + 'V' + (t + 3) + 'h6v-6h7v-6h7v-6h20v6h7v6h7v6h6v36z', w.url) + D.rect(46, t - 22, 8, 16, RED, 1) + D.rect(47, t - 20.500, 6, 13, '#fff3d6', 0.600);
    for (i = 0; i < 9; i++) s += D.rect(25 + i * 6, t - 1, 1.300, 40, '#c79a5e', 0.300, 'opacity=".6"');
    return s + D.rect(0, t + 34, 100, H - t - 34, st.url) + D.rect(0, t + 33, 100, 1.800, '#8f86a8') + D.rect(0, t + 34.600, 100, 0.700, '#0f1224', 0, 'opacity=".5"');
  } });
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, num = function (v) { var t = (Math.round(v * 100) / 100).toString(); return t.replace(/\B(?=(\d{3})+(?!\d)(?=\.|$))/, ','); }, PI = 3.14;
  var tween = function (X, ms, fn, then) { var t0 = 0; if (fx.calm) { fn(1); if (then) then(); return; } var go = function (t) { if (!X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(go); else if (then) then(); }; window.requestAnimationFrame(go); }, ease = function (k) { return k * k * (3 - 2 * k); };

  // ---- Vance Velour. Feet on (x, y), 20 tall at size 1, nose in the air. pose: stand, walk, yay, oops. dir -1 walks to the left. date: what he carries
  var vance = function (x, y, s, o) {
    o = o || {}; var k = o.k || 0, a = o.pose === 'walk' ? Math.sin(k) * 2.300 : 1.200, yay = o.pose === 'yay', oops = o.pose === 'oops', c = o.gold ? '#f2b632' : '#4d5cae', t = D.oval(0, 0.200, 4.600, 0.900, 'rgba(0,0,0,.35)');
    t += D.line(0, -7.500, a, -0.900, c, 2.100) + D.line(0, -7.500, -a, -0.900, c, 2.100) + D.path('M' + (a - 0.900) + ' 0h2.900q-.3 -1.500 -2.400 -1.500z', o.shoes || '#f1ecf7') + D.path('M' + (-a - 0.900) + ' 0h2.900q-.3 -1.500 -2.400 -1.500z', o.shoes || '#f1ecf7');
    t += D.path('M-2.900 -13.800q2.900 -1.400 5.800 0l.4 7.200q-3.300 1 -6.600 0z', c) + D.path('M-.2 -14.200l1.900 .1 -.6 5.200z', '#ffffff') + D.path('M.1 -13.700l1.500 .8v-1.500zM1.600 -13.700', RED);
    t += yay ? D.line(-2.200, -13, -5.200, -17.500, c, 1.700) + D.circ(-5.400, -18, 0.900, '#d9a074') : D.path('M-2.200 -13q-2 2.500 -1.300 5', 'none', 'stroke="' + c + '" stroke-width="1.700"') + D.circ(-3.400, -7.700, 0.900, '#d9a074');
    t += D.path('M2.200 -13q2.300 1.200 2.800 3.400', 'none', 'stroke="' + c + '" stroke-width="1.700"') + (o.date ? D.pic(o.date, 6, -11.300, 6.200) : '') + D.circ(5.100, -9.300, 0.900, '#d9a074');
    // the head is tilted back: he never looks down
    t += '<g transform="translate(.4 -14.600) rotate(' + (oops ? 8 : -20) + ')">' + D.rect(-0.900, -1.500, 1.900, 2.400, '#c58a60', 0.500) + D.oval(0.200, -3.500, 2.600, 3, '#d9a074') + D.path('M-2.600 -3.500q-1.200 -5 2.700 -4.700 4.500 -.6 3.700 1.900 -1.600 1.300 -4 .9 -.9 1 -1.200 2.200z', '#5a2f1c') + D.path('M-.4 -4.500h3.700v1.100q-.8 .9 -1.600 0 -.9 1.100 -2 .1z', '#0c0e18') + D.line(-2.300, -4.200, -0.300, -4.300, '#0c0e18', 0.350) + (oops ? D.oval(1.300, -1.500, 0.700, 0.900, '#6e2a26') : D.path('M.6 -1.700q1 .7 1.900 -.2', 'none', 'stroke="#6e2a26" stroke-width=".4"')) + '</g>';
    return P.at(x, y, 1, '<g transform="scale(' + (o.dir === -1 ? -s : s) + ' ' + s + ')">' + t + '</g>', o.more);
  };
  // the limo. (x, y) is the foot of its back end, where Vance gets out. 19 long at size 1
  var limo = function (x, y, s, o) { o = o || {}; var g = P.grad(['#ffffff', '#cfd6e6']); return P.at(x, y, s, g.def + D.oval(9.500, 0.300, 10.500, 1, 'rgba(0,0,0,.4)') + D.path('M0 -2q-.6 -4.500 1.500 -4.800l1.500 -3.200q.4 -.8 1.500 -.8h7.500q1.200 0 1.900 .9l2 2.800q3.300 .4 3.500 2.500l.2 2.600z', g.url) + D.path('M3.900 -6.900l1 -2.300h2.900v2.300zM8.700 -6.900v-2.300h2.700l1.700 2.300z', '#26304d') + D.rect(0.300, -4.600, 19, 0.700, GOLD) + D.circ(4, -1.300, 1.900, '#14182a') + D.circ(4, -1.300, 0.800, '#d5dbea') + D.circ(15, -1.300, 1.900, '#14182a') + D.circ(15, -1.300, 0.800, '#d5dbea') + D.circ(18.900, -4.700, 0.700, '#fff3b0') + D.rect(-0.300, -4.900, 0.900, 1.200, RED, 0.300), o.more); };
  var beams = function (X) { return (X.memo.beam || []).map(function (c, i) { var x = [12, 90, 32, 72, 50][i], tx = x + [14, -16, -10, 12, 0][i]; return D.poly([[x - 0.600, 62], [x + 0.600, 62], [tx + 7, -30], [tx - 7, -30]], c, 'opacity=".13"'); }).join(''); };
  var card = function (x, y, w, h, on) { return D.rect(x, y, w, h, 'rgba(12,15,32,.82)', 2.200, 'stroke="' + (on || 'rgba(255,255,255,.28)') + '" stroke-width=".5"'); };

  /* ---- the rug and its 16 wedges. LEN is the whole rim in stage units, so the runway is LEN / 2 long and R wide */
  var LEN = 72, R = LEN / (2 * Math.PI), N = 16, HALF = Math.PI / N;
  var wedge = function (i) { var w = Math.sin(HALF) * R, h = Math.cos(HALF) * R; return D.path('M0 0L' + w.toFixed(2) + ' ' + h.toFixed(2) + 'A' + R.toFixed(2) + ' ' + R.toFixed(2) + ' 0 0 1 ' + (-w).toFixed(2) + ' ' + h.toFixed(2) + 'z', i % 2 ? RED : DARK) + D.path('M' + w.toFixed(2) + ' ' + h.toFixed(2) + 'A' + R.toFixed(2) + ' ' + R.toFixed(2) + ' 0 0 1 ' + (-w).toFixed(2) + ' ' + h.toFixed(2), 'none', 'stroke="' + GOLD + '" stroke-width="1"'); };
  // a: 0 the round rug at (cx, cy), 1 the runway that starts at (x0, y0)
  var rug = function (cx, cy, x0, y0, a) {
    var s = '', i, j, q, up, pw = LEN / (2 * N), fi, x, y, e, r; if (a < 0.990) s += D.oval(cx, cy + R + 0.800, R * (1 - a), 1.200 * (1 - a), 'rgba(0,0,0,.35)');
    for (i = 0; i < N; i++) { up = i < N / 2; j = up ? i : i - N / 2; fi = (up ? 90 - (j + 0.500) * 22.500 : 270 - (j + 0.500) * 22.500); x = x0 + (2 * j + (up ? 0.500 : 1.500)) * pw; y = up ? y0 : y0 + R; q = Math.max(0, Math.min(1, a * 1.700 - i % (N / 2) * 0.700 / (N / 2))); e = ease(q); r = up ? fi * (1 - e) : 180 + (fi - 180) * (1 - e);
      s += '<g transform="translate(' + (cx + (x - cx) * e).toFixed(2) + ' ' + (cy + (y - cy) * e - Math.sin(q * Math.PI) * 7).toFixed(2) + ') rotate(' + r.toFixed(1) + ')">' + wedge(i) + '</g>'; }
    return s;
  };
  var ruler = function (x0, y, r, k0) { var s = D.line(x0, y, x0 + LEN, y, '#ffffff', 0.500, 'opacity=".7"'), i; for (i = 0; i <= 8; i++) { s += D.line(x0 + i * LEN / 8, y - (i % 2 ? 0.800 : 1.500), x0 + i * LEN / 8, y + (i % 2 ? 0.800 : 1.500), '#ffffff', 0.450); if (i % 2 === 0) s += K.txt(x0 + i * LEN / 8, y + 5.300, i ? mark(r, i) : '0', 3.700, i === k0 ? GOLD : '#ffffff'); } return s; };
  // the length of k eighths of the rim, as it is written in this round
  var mark = function (r, k) { var c = r.v * k / 4; return r.letter ? ({ 2: '½πr', 4: 'πr', 6: '1½πr', 8: '2πr' })[k] || (k / 4) + 'πr' : r.pi ? (c === 1 ? 'π' : num(c) + 'π') : num(c * PI); }, unit = function (r) { return r.letter ? '' : ' m'; }, rad = function (r) { return r.letter ? 'r' : num(r.v); };
  var area = function (r) { return r.letter ? 'πr²' : r.pi ? num(r.v * r.v) + 'π' : num(r.v * r.v * PI); };
  var KEYS = function (X, a, b, label, x1, x2) { [[a[0], x1 - 9, '◀'], [a[1], x1 + 9, '▶']].forEach(function (q, i) { X.key(q[0], q[2], q[1], 17, false, label[i], b[i], 5, 111, 11); }); if (label[2]) [[a[2], x2 - 9, '▲'], [a[3], x2 + 9, '▼']].forEach(function (q, i) { X.key(q[0], q[2], q[1], 17, false, label[i + 2], b[i + 2], 5, 111, 11); }); };

  var KIND = {
    // ------------------------------------------------------------------ where will the runway end?
    carpet: {
      read: function (o, no) { var l = o.r === 'r'; if (!l && !int(o.r, 1, 12)) no('needs `r`: 1 to 12, or the letter "r"'); return { v: l ? 1 : o.r, letter: l, pi: !!o.pi, wide: !!o.wide, sort: l ? 'letter' : o.pi ? 'pi' : o.wide ? 'wide' : 'long' }; },
      data: function (r) { return { k: 2, w: r.wide ? 3 : 2 }; }, height: 119, action: 'Roll it out',
      say: function (r) { return r.wide ? 'Drag the limo to the end of the runway. Drag the ropes to its width.' : 'Drag the limo to where the runway will end.'; },
      ask: function (r) { return (r.pi ? 'Radius ' + rad(r) + ' m, and nobody brought a tape measure. ' : r.letter ? 'Any round rug at all: radius r. ' : 'Radius ' + rad(r) + ' m, rim ' + mark(r, 8) + ' m. ') + (r.wide ? 'How long and how wide is the runway?' : 'How long will the runway be?'); },
      win: function (r) { var u = unit(r); return 'Half the rim is ' + mark(r, 4) + u + ', the width is ' + rad(r) + u + '. ' + mark(r, 4) + ' × ' + rad(r) + ' = ' + area(r) + (u ? ' square meters.' : ', the area of any circle.'); },
      why: function (r) { return 'Half of the wedges point up and half point down. Each long edge gets only half the rim: ' + mark(r, 4) + unit(r) + '.'; },
      tell: function (r, d) { return d.k === 8 && d.w === 2 ? null : d.k !== 4 ? 'The rim ends up on two edges, top and bottom. How much is on one?' : 'A wedge is as tall as the radius. So the runway is ' + rad(r) + unit(r) + ' wide.'; },
      how: function (r) { var l = ['The rim is the gold edge: ' + mark(r, 8) + unit(r) + ' all the way round.', { at: 1, say: 'Half of it lands on top, half below. Park at ' + mark(r, 4) + '.' }]; return r.wide ? l.concat([{ at: 2, say: 'A wedge is one radius tall: ' + rad(r) + unit(r) + ' wide.' }]) : l; },
      lesson: function (r) { return ['Cut the circle into wedges. Flip every second one.', { at: 1, say: 'Now half the gold rim is on top, half is below.' }, { at: 2, say: 'Length: half of ' + mark(r, 8) + ' is ' + mark(r, 4) + '. Width: one radius, ' + rad(r) + '.' }]; },
      steps: function (r, slip) { var out = [{ tap: 'far', times: (slip ? 8 : 4) - 2 }]; if (r.wide) out.push({ tap: 'slim', times: 1 }); return out; },
      check: function (r, d) { return d.k === 4 && d.w === 2; }, trap: function (r, d) { return d.k === 8 && d.w === 2; }, ready: function (r, d) { return d.moved; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, X0 = 9, Y0 = 65, CX = 23, CY = 43.500, fly = 0, walk = -1, sink = 0, out = false, pose = 'stand', back = function () { fly = 0; walk = -1; sink = 0; out = false; pose = 'stand'; }, lx = function () { return X0 + d.k * LEN / 8; }, wd = function () { return d.w * R / 2; };
        var set = function (k, w) { if (k < 1 || k > 8 || w < 1 || w > 4) { sound('no'); return; } if (out) back(); if (k !== d.k) sound('tick'); else sound('pop'); d.k = k; d.w = w; d.moved = true; };
        KEYS(X, ['near', 'far', 'slim', 'broad'], [function () { set(d.k - 1, d.w); }, function () { set(d.k + 1, d.w); }, function () { set(d.k, d.w - 1); }, function () { set(d.k, d.w + 1); }], r.wide ? ['The limo closer', 'The limo farther away', 'The ropes closer together', 'The ropes farther apart'] : ['The limo closer', 'The limo farther away'], r.wide ? 23 : 50, 77);
        K.touch(st, { x: 14, y: 60, w: 86, h: 30, z: 12, dir: 'h', on: function () { return X.started() && !X.won(); }, value: function () { return d.k; }, want: function (x) { return Math.max(1, Math.min(8, Math.round((x - X0 - 9) / (LEN / 8)))); }, inc: 'far', dec: 'near', at: function () { return [lx() + 9, Y0 + R + 3.800]; } });
        if (r.wide) K.touch(st, { x: 0, y: 60, w: 13, h: 34, z: 13, dir: 'v', on: function () { return X.started() && !X.won(); }, value: function () { return d.w; }, want: function (x, y) { return Math.max(1, Math.min(4, Math.round((y - Y0) / (R / 2)))); }, inc: 'broad', dec: 'slim', at: function () { return [5, Y0 + wd()]; } });
        var paint = function () {
          var s = beams(X), i, w = wd(), x = lx(), done = out || X.won(), help = X.teach >= 1 || X.help, end = X0 + LEN / 2, fy = Y0 + R;
          // the numbers of the rug
          s += card(42, 28, 55, r.pi ? 12.500 : 21) + K.txt(46, 35.200, 'radius', 3.900, T.soft, 'start') + K.txt(93, 35.400, rad(r) + unit(r), 5.400, '#ffffff', 'end'); if (!r.pi) s += K.txt(46, 44, 'rim', 3.900, T.soft, 'start') + K.txt(93, 44.200, mark(r, 8) + unit(r), 5.400, GOLD, 'end');
          // the wet street between the door and the limo
          s += D.rect(X0, Y0, LEN + 19, R * 2 + 1, '#5d6276', 1.500, 'opacity=".55"'); for (i = 0; i < 22; i++) s += D.circ(X0 + 3 + (i * 37) % 86, Y0 + 2 + (i * 13) % 20, 0.500, '#aeb4c9', 'opacity=".45"'); s += K.txt(X0 + LEN + 17, Y0 + R * 2 - 0.800, 'wet cement', 3, '#c9cee0', 'end');
          s += D.rect(-1, 58, 10, 32, '#c79a5e', 1) + D.rect(0.500, 60, 3.600, 28, '#6d1c30', 0.600) + D.rect(4.800, 60, 3.600, 28, '#6d1c30', 0.600) + D.circ(3.400, 75, 0.500, GOLD) + D.circ(5.500, 75, 0.500, GOLD);
          s += rug(CX, CY, X0, Y0, fly); if (!fly) { s += D.line(CX, CY, CX + R, CY, '#ffffff', 0.700) + D.circ(CX, CY, 0.900, '#ffffff'); for (i = 0; i < N; i++) s += D.line(CX, CY, CX + Math.sin((i + 0) * 2 * HALF) * R, CY + Math.cos((i + 0) * 2 * HALF) * R, '#ffffff', 0.180, 'opacity=".5"'); }
          if (fly >= 1 && d.k !== 4) s += card(X0 + 11, Y0 - 9.500, 27, 6.400, GOLD) + K.txt(X0 + 24.500, Y0 - 4.900, mark(r, 4) + unit(r) + ' long', 3.900, GOLD) + K.txt(end + 1, Y0 + R / 2 + 1.400, walk < 0 ? rad(r) + unit(r) : '', 3.900, '#ffffff', 'start');
          // the ropes
          s += D.rect(X0, Y0, x - X0, w, fly ? 'none' : 'rgba(226,51,75,.28)', 0, 'stroke="#ffffff" stroke-width=".5" stroke-dasharray="1.800 1.200" opacity=".85"'); [Y0, Y0 + w].forEach(function (y) { for (i = 0; i <= 4; i++) { var a = X0 + 1.500 + (x - X0 - 2) * i / 4, b = X0 + 1.500 + (x - X0 - 2) * (i + 1) / 4; if (i < 4) s += D.path('M' + a + ' ' + (y - 2) + 'Q' + (a + b) / 2 + ' ' + (y - 0.300) + ' ' + b + ' ' + (y - 2), 'none', 'stroke="#c23b5a" stroke-width=".7"'); s += D.line(a, y, a, y - 2.700, GOLD, 0.700) + D.circ(a, y - 3, 0.700, GOLD); } });
          if (out && x < end - 1) s += '<g transform="translate(0 -4) rotate(-14 ' + x + ' ' + fy + ')">' + limo(x, fy, 1) + '</g>'; else s += limo(x, fy, 1);
          if (walk >= 0) { var vx = x + (X0 + 4 - x) * walk; s += vance(vx, fy - 2.500 + sink * 6, 0.850, { pose: pose, k: walk * 40, dir: -1, date: X.pick() }); if (sink) s += D.oval(vx, fy + 1.500, 7, 2.300, '#7b8096') + D.oval(vx, fy + 1.200, 4.600, 1.100, '#5d6276'); }
          s += ruler(X0, Y0 + R * 2 + 3.500, r, d.k); s += card(x - 9.500, Y0 - 12.500 - (fly >= 1 && d.k < 4 ? 8 : 0), 19, 7, GOLD) + K.txt(x, Y0 - 7.500 - (fly >= 1 && d.k < 4 ? 8 : 0), mark(r, d.k), 4.800, '#ffffff');
          if (r.wide && !done) s += K.txt(X0 + 3, Y0 + w / 2 + 1.500, r.letter ? ['½r', 'r', '1½r', '2r'][d.w - 1] : num(r.v * d.w / 2) + ' m', 4.200, '#ffffff', 'start');
          V.set(s);
        };
        var roll = function (then) { sound('chop'); tween(X, 1500, function (k) { fly = k; paint(); }, function () { fly = 1; paint(); then(); }); };
        return { draw: paint,
          point: function () { if (!X.help && !X.demo) return X.teach && !d.moved ? [lx() + 11, Y0 + R + 8] : null; if (d.k !== 4) return [(r.wide ? 23 : 50) + (d.k < 4 ? 12 : -6), 115]; return d.w !== 2 ? [77 + (d.w > 2 ? -6 : 12), 115] : null; },
          miss: function () { out = true; var len = d.k > 4 ? mark(r, 4) + unit(r) : ''; roll(function () {
            if (d.k > 4) { X.say('The runway ends at ' + len + '. Vance never looks down.'); walk = 0; pose = 'walk'; var stop = Math.min(0.450, (lx() - X0 - LEN / 2) / (lx() - X0) * 0.600); tween(X, 1200, function (k) { walk = stop * k; paint(); }, function () { pose = 'oops'; sound('toot'); fx.boom(st, 'splash', lx() + (X0 + 4 - lx()) * walk, Y0 + R, { n: 18, colors: ['#aeb4c9', '#7b8096'] }); tween(X, 500, function (k) { sink = k; paint(); }); }); }
            else if (d.k < 4) { X.say('Too close! The runway goes right over the limo.'); fx.shake(st, 0.900); sound('no'); }
            else { X.say(d.w > 2 ? 'The ropes stand too wide. Vance strolls right past the carpet.' : 'The ropes are too tight. Vance has to walk sideways.'); walk = 0; pose = 'walk'; tween(X, 1500, function (k) { walk = k * 0.700; paint(); }); } paint(); });
            X.say('Zip, zip, zip ...'); X.later(8200, function () { back(); X.say(X.askFor()); }); },
          win: function () { roll(function () { walk = 0; pose = 'walk'; tween(X, 1700, function (k) { walk = k; paint(); }, function () { pose = 'yay'; paint(); fx.flash(st, '#ffffff'); sound('ding'); fx.boom(st, 'confetti', 20, 60, { n: 30, colors: [GOLD, RED, '#ffffff'] }); }); }); } };
      }
    },
    // ------------------------------------------------------------------ the runway lies there: how long was the rim?
    trim: {
      read: function (o, no) { if (!int(o.r, 1, 12)) no('needs `r`: 1 to 12'); return { v: o.r, pi: !!o.pi, letter: false, sort: 'trim' }; },
      data: function () { return { k: 1 }; }, height: 119, action: 'Wrap it',
      say: function () { return 'Pull the gold trim off the reel until it is long enough.'; },
      ask: function (r) { return 'This runway was a round rug. It wants new trim, all the way round. How much?'; },
      win: function (r) { return mark(r, 4) + ' on top and ' + mark(r, 4) + ' below: the whole rim is ' + mark(r, 8) + ' m.'; },
      why: function (r) { return mark(r, 4) + ' m is only the top edge. The other half of the rim lies on the bottom edge.'; },
      tell: function (r, d) { return d.k === 4 ? null : 'Look where the gold is: on the top edge and on the bottom edge.'; },
      how: function (r) { return ['Gold is the rim. The top edge is ' + mark(r, 4) + ' m.', { at: 4, say: 'The bottom edge is just as long: ' + mark(r, 8) + ' m together.' }]; },
      lesson: function (r) { return ['Half of the wedges point up, half point down.', { at: 2, say: 'So the rim is on both long edges.' }, { at: 5, say: '2 × ' + mark(r, 4) + ' = ' + mark(r, 8) + ' m, all the way round.' }]; },
      steps: function (r, slip) { return [{ tap: 'far', times: (slip ? 4 : 8) - 1 }]; },
      check: function (r, d) { return d.k === 8; }, trap: function (r, d) { return d.k === 4; }, ready: function (r, d) { return d.moved; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, X0 = 9, Y0 = 41, CX = 76, CY = 44, YR = 77, fly = 1, wrap = 0, out = false, back = function () { fly = 1; wrap = 0; out = false; };
        var set = function (k) { if (k < 1 || k > 8) { sound('no'); return; } if (out) back(); d.k = k; d.moved = true; sound('tick'); };
        KEYS(X, ['near', 'far'], [function () { set(d.k - 1); }, function () { set(d.k + 1); }], ['Less trim', 'More trim'], 50);
        K.touch(st, { x: 4, y: 66, w: 92, h: 24, z: 12, dir: 'h', on: function () { return X.started() && !X.won(); }, value: function () { return d.k; }, want: function (x) { return Math.max(1, Math.min(8, Math.round((x - X0) / (LEN / 8)))); }, inc: 'far', dec: 'near', at: function () { return [X0 + d.k * LEN / 8, YR]; } });
        var paint = function () {
          var s = beams(X), x = X0 + d.k * LEN / 8, i, a, p = '', n = Math.round(d.k / 8 * wrap * 48); s += card(4, 27, 92, 37) + rug(CX, CY + 1.500, X0, Y0, fly);
          if (fly >= 1) s += K.txt(X0 + LEN / 4, Y0 - 3.200, mark(r, 4) + ' m', 4.800, '#ffffff') + D.line(X0 + LEN / 2 + 3, Y0, X0 + LEN / 2 + 3, Y0 + R, '#ffffff', 0.500) + K.txt(X0 + LEN / 2 + 5, Y0 + R / 2 + 1.500, rad(r) + ' m', 4.400, '#ffffff', 'start') + K.txt(X0 + LEN / 4, Y0 + R + 7, 'gold is the rim', 3.500, GOLD) + D.circ(CX + 6, CY + 1.500, R, 'none', 'stroke="#ffffff" stroke-width=".5" stroke-dasharray="1.500 1.300" opacity=".6"') + K.txt(CX + 6, CY + 5, '?', 10, 'rgba(255,255,255,.7)');
          if (wrap) { for (i = 0; i <= n; i++) { a = i / 48 * 2 * Math.PI; p += (i ? 'L' : 'M') + (CX + Math.sin(a) * (R + 1.300)).toFixed(2) + ' ' + (CY + 1.500 - Math.cos(a) * (R + 1.300)).toFixed(2); } s += D.path(p, 'none', 'stroke="#fff0b3" stroke-width="2.200"') + vance(38, 62, 0.950, { pose: X.won() ? 'yay' : 'oops', date: X.pick() }); if (out && wrap >= 1) s += D.path(p.length ? 'M' + (CX - R - 2) + ' ' + (CY - 6) + 'q-6 7 0 14' : '', 'none', 'stroke="#ff9d66" stroke-width="1" stroke-dasharray="1.500 1.200"') + K.txt(CX - R - 8, CY + 3, '?', 8, '#ff9d66'); }
          s += D.rect(X0, YR - 1.300, (x - X0) * (1 - wrap), 2.600, GOLD, 0.500); if (!wrap) for (i = 0; i < d.k * 4; i++) s += D.line(X0 + 1.100 + i * 2.250, YR + 1.300, X0 + 1.100 + i * 2.250, YR + 3, GOLD, 0.500);
          s += D.circ(x, YR, 6.200, '#8a5a2e') + D.circ(x, YR, 4.900, GOLD) + D.circ(x, YR, 3.700, '#e2a93b', 'opacity=".6"') + D.circ(x, YR, 1.500, '#8a5a2e') + ruler(X0, 92, r, d.k) + card(x - 9.500, YR - 14.500, 19, 7, GOLD) + K.txt(x, YR - 9.500, mark(r, d.k), 4.800, '#ffffff'); V.set(s);
        };
        var go = function (then) { tween(X, 1200, function (k) { fly = 1 - k; paint(); }, function () { fly = 0; tween(X, 1200, function (k) { wrap = Math.max(0.010, k); paint(); }, then); }); };
        return { draw: paint, point: function () { if (!X.help && !X.demo) return X.teach && !d.moved ? [X0 + d.k * LEN / 8 + 2, YR + 5] : null; return d.k < 8 ? [62, 115] : null; },
          miss: function () { out = true; X.say('Back into a circle, and round it goes ...'); go(function () { sound('no'); X.say(d.k === 4 ? 'The trim stops halfway round. The rug looks half dressed.' : 'The trim runs out. A piece of the rim is bare.'); paint(); }); X.later(7600, function () { back(); X.say(X.askFor()); }); },
          win: function () { go(function () { sound('ding'); fx.boom(st, 'spark', CX, CY, { n: 26, colors: [GOLD, '#ffffff'] }); fx.flash(st, '#ffffff'); }); } };
      }
    }
  };
  // ------------------------------------------------------------------ gold paint for a round floor, or light tape for its rim
  var disc = function (edge) {
    return {
      read: function (o, no) { var a = o.across, r = a != null ? a / 2 : o.r; if (!int(r, 1, 10) || (a != null && o.r != null)) no('needs `across` (an even number from 2 to 20) or `r` (1 to 10)'); return { v: r, N: Math.max(12, 2 * r), loaded: !!o.loaded, across: a || null, edge: edge, ans: edge ? 2 * r : r * r, t: edge ? 4 * r : 4 * r * r, sort: a != null ? 'across' : 'radius' }; },
      data: function (r, demo) { return r.loaded && !demo ? { c: 2 * r.v, w: edge ? 2 : 2 * r.v } : { c: 1, w: 1 }; }, height: 119, action: edge ? 'Tape it' : 'Pour it',
      say: function () { return edge ? 'Drag the corner of the pallet to load rolls of tape.' : 'Drag the corner of the pallet to load cans of paint.'; },
      ask: function (r) { var z = r.across ? r.across + ' m across' : 'radius ' + r.v + ' m'; if (r.loaded) return (edge ? 'Round stage, ' : 'Round floor, ') + z + '. The crew loaded ' + r.t + (edge ? ' rolls' : ' cans') + '. Is that right?'; return edge ? 'Round stage, ' + z + '. One roll of tape is 3.14 m. How many rolls for the rim?' : 'Round floor, ' + z + '. One can covers 3.14 m². How many cans?'; },
      win: function (r) { return edge ? 'Around: 3.14 × 2 × ' + r.v + ' = ' + num(PI * 2 * r.v) + ' m. That is ' + r.ans + ' rolls.' : 'Area: 3.14 × ' + r.v + ' × ' + r.v + ' = ' + num(PI * r.ans) + ' square meters. ' + (r.ans === 1 ? '1 can.' : r.ans + ' cans.'); },
      why: function (r) { return edge ? (r.across ? r.across + ' m is the whole way across. The 2 is in there already: 2 × ' + r.v + '.' : '2 × ' + r.v + ' is the way across. Doubling it again goes round twice.') : 'The formula wants the radius, ' + r.v + '. With ' + 2 * r.v + ' × ' + 2 * r.v + ' the circle is four times too big.'; },
      tell: function (r, d) { var n = d.c * d.w; return n === r.t ? null : edge ? 'Rim: 3.14 × 2 × radius. The 3.14 is on every roll.' : n === 2 * r.v ? '2 × radius is for the rim. A floor is radius × radius.' : 'Floor: 3.14 × radius × radius. The 3.14 is in every can.'; },
      how: function (r) { return edge ? ['Around a circle: 3.14 × 2 × radius.', { at: 1, say: '3.14 is one roll. So load 2 × ' + r.v + ' rolls.' }] : [r.across ? r.across + ' m across, so the radius is ' + r.v + '.' : 'The radius is ' + r.v + '.', { at: 1, say: '3.14 is one can. So load ' + r.v + ' × ' + r.v + ' cans.' }]; },
      lesson: function (r) { return edge ? ['The radius goes from the middle to the rim: ' + r.v + ' m.', { at: 1, say: 'Around is 3.14 × 2 × ' + r.v + '. Every roll is one 3.14.' }] : ['The radius goes from the middle to the rim: ' + r.v + ' m.', { at: 1, say: 'Area is 3.14 × ' + r.v + ' × ' + r.v + '. Every can is one 3.14.' }, { at: 2, say: r.v + ' × ' + r.v + ' = ' + r.ans + (r.ans === 1 ? ' can.' : ' cans.') }]; },
      steps: function (r, slip, demo) { if (r.loaded && !demo) { if (slip) return [{ tap: 'near' }, { tap: 'far' }]; var less = [{ tap: 'near', times: r.v }]; if (!edge) less.push({ tap: 'slim', times: r.v }); return less; } var q = edge ? [slip ? 2 * r.v : r.v, 2] : slip ? [2 * r.v, 2 * r.v] : [r.v, r.v], out = []; if (q[0] > 1) out.push({ tap: 'far', times: q[0] - 1 }); if (q[1] > 1) out.push({ tap: 'broad', times: q[1] - 1 }); if (!out.length) out = [{ tap: 'far', times: 1 }, { tap: 'near', times: 1 }]; return out; },
      check: function (r, d) { return d.c * d.w === r.ans; }, trap: function (r, d) { return d.c * d.w === r.t; }, ready: function (r, d) { return d.moved || r.loaded; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, N = X.r.N, CX = 29, CY = 57, Q = 12.500, PX = 60, PY = 57, Z = 36.600 / N, run = 0, out = false, back = function () { run = 0; out = false; }, shoes = [], i;
        for (i = 0; i < 22; i++) { var ring = i < 9 ? 1.300 : 1.720, a = i < 9 ? i / 9 * 6.283 + 0.200 : (i - 9) / 13 * 6.283; var sx = CX + Math.cos(a) * Q * ring, sy = CY + Math.sin(a) * Q * ring; if (sx > 33 && sy > 69) continue; shoes.push([CX + Math.cos(a) * Q * ring, CY + Math.sin(a) * Q * ring, a, ring, i]); }
        var set = function (c, w) { if (c < 1 || w < 1 || c > N || w > N) { sound('no'); return; } if (c === d.c && w === d.w) return; if (out) back(); d.c = c; d.w = w; d.moved = true; sound('tick'); };
        KEYS(X, ['near', 'far', 'slim', 'broad'], [function () { set(d.c - 1, d.w); }, function () { set(d.c + 1, d.w); }, function () { set(d.c, d.w - 1); }, function () { set(d.c, d.w + 1); }], ['One column less', 'One column more', 'One row less', 'One row more'], 23, 77);
        K.touch(st, { x: 57, y: 54, w: 43, h: 43, z: 12, dir: 'h', on: function () { return X.started() && !X.won(); }, value: function () { return d.c * 32 + d.w; }, want: function (x, y) { return Math.max(1, Math.min(N, Math.round((x - PX - 1) / Z))) * 32 + Math.max(1, Math.min(N, Math.round((y - PY - 1) / Z))); }, set: function (v) { X.ask.set(X.askFor()); set(Math.floor(v / 32), v % 32); X.draw(); st.changed(); }, at: function () { return [Math.min(97, PX + d.c * Z + 1.500), Math.min(97, PY + d.w * Z + 1.500)]; } });
        var shoe = function (q, gold) { var c = gold ? '#ffd86b' : ['#0f1220', '#6d1c30', '#e9e4f2', '#1f4f5c'][q[4] % 4], e = gold ? '#b57f16' : 'rgba(255,255,255,.35)'; return '<g transform="translate(' + q[0].toFixed(1) + ' ' + q[1].toFixed(1) + ') rotate(' + (q[2] * 57.300 + 90).toFixed(0) + ')">' + [-1, 1].map(function (k) { return D.oval(k * 0.950, 0, 0.750, 1.700, c, 'stroke="' + e + '" stroke-width=".25"'); }).join('') + '</g>'; };
        var paint = function () {
          var s = beams(X), n = d.c * d.w, k, j, m = n / r.ans, q = edge ? 0 : Math.sqrt(m) * Q * ease(run), done = out || X.won(), help = X.teach >= 1 || X.help, z = r.across ? r.across + ' m' : r.v + ' m';
          s += D.rect(1.500, 32, 55, 51.500, '#4a4f69', 3) + D.circ(CX, CY, Q + 0.900, '#14182a') + D.circ(CX, CY, Q, edge ? '#6b3f78' : '#d9cdb8'); for (k = 0; k < 3; k++) s += D.circ(CX, CY, Q * (k + 1) / 4, 'none', 'stroke="rgba(20,24,42,.22)" stroke-width=".3"');
          s += limo(36, 82, 0.950); if (q) { s += '<clipPath id="ppyard"><rect x="0" y="24" width="100" height="96"/></clipPath><g clip-path="url(#ppyard)">' + D.circ(CX, CY, q + 0.600, '#c98f1c') + D.circ(CX, CY, q, '#ffc93c') + D.oval(CX - q * 0.300, CY - q * 0.450, q * 0.350, q * 0.160, '#fff3b8', 'opacity=".6"') + '</g>'; }
          shoes.forEach(function (o) { s += shoe(o, q > Q * (o[3] - 0.050)); }); if (q > Q * 1.850) s += '<g style="filter:sepia(1) saturate(5) hue-rotate(-8deg)">' + limo(36, 82, 0.950) + '</g>'; if (q || edge) s += D.circ(CX, CY, Q, 'none', 'stroke="' + (edge ? 'rgba(255,255,255,.35)' : '#ffffff') + '" stroke-width=".6" stroke-dasharray="' + (edge ? 'none' : '1.500 1.200') + '"');
          if (edge && run) { var len = m * run, lap, p, steps, i0; for (lap = 0; lap < Math.min(6, Math.ceil(len)); lap++) { var part = Math.min(1, len - lap), rr = Q + 0.900 + lap * 1.900; p = ''; steps = Math.max(1, Math.round(part * 60)); for (i0 = 0; i0 <= steps; i0++) { var an = i0 / 60 * 6.2832; p += (i0 ? 'L' : 'M') + (CX + Math.sin(an) * rr).toFixed(2) + ' ' + (CY - Math.cos(an) * rr).toFixed(2); } s += D.path(p, 'none', 'stroke="' + ['#7dffe0', '#ff8fd0', '#ffe27a'][lap % 3] + '" stroke-width="3" opacity=".35"') + D.path(p, 'none', 'stroke="' + ['#7dffe0', '#ff8fd0', '#ffe27a'][lap % 3] + '" stroke-width="1.300"'); } }
          if (r.across) s += D.arrow(CX, CY, CX - Q, CY, '#14182a', 0.800) + D.arrow(CX, CY, CX + Q, CY, '#14182a', 0.800); else s += D.arrow(CX, CY, CX + Q, CY, '#14182a', 0.800) + D.circ(CX, CY, 1, '#14182a'); if (edge) s = s.replace(/#14182a" stroke-width="0.8"/g, '#ffffff" stroke-width="0.8"');
          s += D.rect(CX - 6.500 + (r.across ? 0 : 5), CY - 8, 13, 6, 'rgba(20,24,42,.88)', 1.600) + K.txt(CX + (r.across ? 0 : 5), CY - 3.500, z, 4.400, '#ffffff');
          // the pallet
          s += card(58, 26.500, 40, 25.500) + K.txt(78, 32.500, edge ? 'one roll: 3.14 m' : 'one can: 3.14 m²', 3.700, T.soft) + K.txt(78, 40.800, d.c + ' × ' + d.w + ' = ' + n, n > 99 ? 4.900 : 6.400, '#ffffff') + K.txt(78, 48.500, done && run >= 1 ? num(n * PI) + (edge ? ' m' : ' m²') : n === 1 ? (edge ? 'roll' : 'can') : edge ? 'rolls' : 'cans', 4.200, GOLD);
          s += D.rect(PX - 1.500, PY - 1.500, N * Z + 3, N * Z + 3, 'rgba(12,15,32,.5)', 1.500, 'stroke="rgba(255,255,255,.2)" stroke-width=".4"') + D.rect(PX - 0.800, PY - 0.800, d.c * Z + 1.600, d.w * Z + 1.600, '#b5824c', 0.800);
          for (j = 0; j < d.w; j++) for (k = 0; k < d.c; k++) { var ax = PX + (k + 0.500) * Z, ay = PY + (j + 0.500) * Z; s += edge ? D.circ(ax, ay, Z * 0.443, '#7dffe0') + D.circ(ax, ay, Z * 0.197, '#1c4a58') : D.circ(ax, ay, Z * 0.452, '#e9edf7') + D.circ(ax, ay, Z * 0.334, done && run ? '#8d93a8' : '#ffc93c'); }
          if (help && !done) s += K.txt(CX, 88.500, edge ? 'around = 3.14 × 2 × radius' : 'area = 3.14 × radius × radius', 3.700, '#ffffff'); if (done && run >= 1) s += vance(9, 100, 0.850, { pose: X.won() ? 'yay' : 'oops', date: X.pick(), gold: !edge && m >= 4, shoes: !edge && m > 1 ? '#ffd86b' : null });
          V.set(s);
        };
        var go = function (then) { tween(X, edge ? 1700 : 1500, function (k) { run = Math.max(0.010, k); paint(); }, function () { run = 1; paint(); if (then) then(); }); };
        return { draw: paint,
          point: function () { if (!X.help && !X.demo) return X.teach && !d.moved ? [PX + d.c * Z + 4, PY + d.w * Z + 7] : null; if (d.c * d.w === r.ans) return null; var w = edge ? 2 : r.v; return d.c !== r.v ? [d.c < r.v ? 35 : 17, 115] : d.w < w ? [89, 115] : [71, 115]; },
          miss: function () { var n = d.c * d.w, m = n / r.ans; out = true; sound(edge ? 'tick' : 'toot'); go(function () { if (m > 1) { fx.shake(st, Math.min(1.400, m * 0.350)); fx.boom(st, edge ? 'spark' : 'splash', CX, CY, { n: 30, colors: edge ? ['#7dffe0', '#ff8fd0'] : ['#ffc93c', '#fff3b8'] }); }
            X.say(edge ? (m === 2 ? 'Round it goes. And round it goes again. Twice!' : m > 1 ? 'Too much tape. It starts a second lap.' : 'The tape stops before it is all the way round.') : m >= 4 ? 'Gold floor, gold shoes, gold limo. Nobody can move.' : m > 1 ? 'Too much paint. The front row has gold shoes now.' : 'Not enough. There is a bare ring at the rim.'); }); X.later(7200, function () { back(); X.say(X.askFor()); }); },
          win: function () { go(function () { sound('ding'); fx.flash(st, '#ffffff'); fx.boom(st, 'spark', CX, CY, { n: 30, colors: [GOLD, '#ffffff'] }); }); } };
      }
    };
  };
  KIND.floor = disc(false); KIND.edge = disc(true);

  S.shell.add('premierepanic', function (spec) {
    var of = function (G) { return KIND[G.r.kind]; };
    return K.build('premierepanic', spec, {
      picks: ['🦞', '🌵', '🪩', '🍍', '🎈', '🧸'], pickKey: 'dates', pickLabel: 'Vance brings this tonight', lines: ['Vance never comes alone. Pick his date.', 'Photo time! Tap Vance 3 times.'], intro: 'Pick who Vance brings. Then take three photos.',
      host: '🎬', hostLabel: 'Dez from the crew', emoji: '🎬', done: 'That is a wrap. Vance never noticed a thing.', last: 'Last call. No help this time.', askSize: 3.950, cheerAt: [50, 50],
      read: function (o, nm) { var no = function (t) { fail('premierepanic', nm + ' ' + t); }, k = KIND[o.kind], r; if (!k) no('needs `kind`: ' + Object.keys(KIND).join(', ')); r = k.read(o, no); r.kind = o.kind; return r; },
      like: function (r) { return r.kind + ' ' + r.sort; },
      data: function (G) { return of(G).data(G.r, G.demo); }, say: function (G) { return of(G).say(G.r); }, ask: function (G) { return of(G).ask(G.r); }, action: function (G) { return of(G).action; }, win: function (G) { return of(G).win(G.r); }, why: function (G) { return of(G).why(G.r); }, tell: function (G, d) { return of(G).tell(G.r, d); }, height: function (G) { return of(G).height; },
      how: function (G) { return of(G).how(G.r); }, lesson: function (G) { return of(G).lesson(G.r); }, steps: function (G, slip) { return of(G).steps(G.r, slip, G.demo); }, check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready(r, d); },
      scene: function (X) { if (X.r.loaded && !X.demo) X.sk.after(80, function () { if (X.started() && !X.won()) X.stage.changed(); });
        var V = K.view(X, 0, 24, 100, 100, 3), H = KIND[X.r.kind].scene(X, V), win = H.win, toy = function (m, k) { return '<svg viewBox="-13 -23 26 25" style="pointer-events:none;width:100%;height:100%;overflow:visible">' + vance(0, 0, 1, { pose: m, date: X.pick(), dir: k % 2 ? -1 : 1 }) + '</svg>'; };
        X.play({ html: toy('stand', 0), w: 60, h: 58, x: 50, y: 70, label: 'Vance Velour', hand: [58, 66], onTap: function (k, s) { X.sk.after(10, function () { s.set({ html: toy(k === 2 ? 'walk' : 'yay', k), w: 60, h: 58 }); }); sound(k < 3 ? 'chop' : 'ding'); fx.flash(X.stage, '#ffffff'); fx.boom(X.stage, 'star', 30 + k * 12, 50, { n: 8, colors: ['#ffffff', GOLD] }); } });
        var V0 = K.view(X, 0, 24, 100, 100, 3, true), draw = H.draw; H.draw = function () { V0.set(X.step() < 2 ? D.path('M38 96L30 104H70L62 96z', RED) + D.path('M41 62L38 96H62L59 62z', DARK) + (X.step() === 0 ? vance(50, 95, 1.900, { pose: 'stand', date: X.pick() }) : '') : ''); draw(); };
        H.picked = function () { var s = X.stage.sprites.play; if (s) s.set({ html: toy('stand', 0), w: 60, h: 58 }); };
        H.win = function () { win(); if (!X.demo) X.memo.beam = (X.memo.beam || []).concat([['#fff3c4', '#ffd1dc', '#c9f2ff', '#ffe29a', '#e2ccff'][(X.memo.beam || []).length % 5]]).slice(0, 5); if (X.solo) X.sk.after(2600, function () { fx.finale(X, [GOLD, RED, '#ffffff', '#7dffe0']); }); };
        return H;
      }
    });
  });
})();
