/* Sidekick game shell: droneshow. Drone Show, lights over a big city at night (grades 6 to 8). It sits on core.js, look.js, pieces.js.
   The sky is the coordinate plane: right and up are plus, left and down are minus. Six kinds of round:
     sort: [[-2,5],[3,4],[-4,-1]]              drag three drones to the quarter of the sky their signs point to.              trap: [1,1,1]
     names: true                               hang the names I, II, III, IV on the four quarters.                            trap: [1,4,3,2]  (clockwise)
     flip: [[4,3,2],[2,5,4]]                   drone (4, 3) must go to Quadrant II: switch its signs. [x, y, quadrant].        trap: [4,2]
     plot: [[-3,2],[2,-3]], path: [...]        fly two drones to their points. Lights on: the crowd sees the picture.          trap: x and y swapped
     solve: [-4,-1], given: [[-4,3],[2,3],[2,-1]], pic: 'rect'    seen from above: fly one drone to the point that solves it.  trap: [-1,-4]
     laser: [[1,1],[5,1],[5,4],[1,4]], extra: [[4,5]]             run one laser through the corners in the order of the list.  trap: [0,2,1,3]
     tube: [[1,1],[5,1]]                       cut a light tube that fits between two drones. No grid in the sky.              trap: 5 (counts points)
   Round keys: the ones above, teach, ask, why, win, say, hint, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), glows (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, U = 6.4, CX = 50, CY = 61, MINT = '#3df5c8', PINK = '#ff6fb1', SUN = '#ffd45c', SKY = '#6fb8ff';
  var T = K.look('droneshow', { sound: 'chip|2', fx: 'zing', sleek: { bg: ['#05071a', '#231038'], acc: MINT, acc2: PINK, pattern: 'none', crew: { style: 'curls', gear: 'phones', skin: '#e2ab82', hair: '#3b2419', top: '#ff6fb1' } }, art: function (p) {
    var T1 = p.T, y = p.top + 112, g = P.grad(['#04050f', '#0a0e2c', '#1b1242', '#5a2058', '#c2496a']), s = g.def + '<rect width="100" height="' + T1 + '" fill="' + g.url + '"/>', i, x;
    for (i = 0; i < 70; i++) s += D.circ(p.rnd() * 100, p.rnd() * (y - 20), 0.12 + p.rnd() * 0.34, '#fff', 'opacity="' + (0.25 + p.rnd() * 0.6) + '"');
    s += P.glow(50, y + 6, 62, '#ff7a90', 0.5); [[22, -26], [38, -8], [64, 10], [80, 24]].forEach(function (q, k) { s += P.beam(q[0], y - 4, q[0] + q[1], p.top + 14, 13, k % 2 ? '#ff9ccf' : '#8ffbe2').replace('.75', '.34'); });
    for (i = 0; i < 15; i++) { x = i * 7.2; s += D.rect(x - 3.6, y - 6 - (i * 41) % 11, 7.4, 40, '#331a4f'); }
    [[2.5, 8, 34], [10, 6, 24], [16.6, 6, 30], [23, 6, 18], [77, 6, 19], [84, 7, 31], [91, 6, 25], [98, 8, 36]].forEach(function (q, k) { s += P.tower(q[0], T1, q[1], q[2] + 6, '#1a1838', 0.6, 5 + k * 13); });
    return s + D.rect(0, T1 - 5, 100, 6, '#0b0a1e');
  } });
  var calm = fx.calm, move = function (sec) { return 'style="transition:transform ' + (calm ? 0 : sec) + 's cubic-bezier(.4,.05,.25,1)"'; };
  var put = function (el, x, y, more) { if (el) el.style.transform = 'translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px)' + (more || ''); };
  var gx = function (x) { return CX + x * U; }, gy = function (y) { return CY - y * U; }, num = function (v) { return (v < 0 ? '−' : '') + Math.abs(v); }, pt = function (q) { return '(' + num(q[0]) + ',\u00a0' + num(q[1]) + ')'; };
  var quad = function (q) { return q[0] > 0 ? (q[1] > 0 ? 1 : 4) : q[1] > 0 ? 2 : 3; }, ROMAN = ['', 'I', 'II', 'III', 'IV'], QX = [0, 3, -3, -3, 3], QY = [0, 2.9, 2.9, -2.9, -2.9], QC = ['', MINT, PINK, SUN, SKY], SG = ['', '(+, +)', '(−, +)', '(−, −)', '(+, −)'];
  // a drone: four rotors and one very bright light, centered on 0, 0
  var drone = function (c, s, t) { return '<g transform="scale(' + (s || 1) + ')">' + P.glow(0, 0, 7.4, c, 0.75) + D.line(-2.3, -1.7, 2.3, 1.7, '#e9f0ff', 0.7) + D.line(-2.3, 1.7, 2.3, -1.7, '#e9f0ff', 0.7) + [[-2.5, -1.9], [2.5, -1.9], [-2.5, 1.9], [2.5, 1.9]].map(function (q) { return D.oval(q[0], q[1], 1.5, 0.55, '#ffffff', 'opacity=".75"'); }).join('') + D.circ(0, 0, t ? 2.5 : 1.7, c, 'stroke="#ffffff" stroke-width=".45"') + (t ? K.txt(0, 1.25, t, 3.6, '#0a0e2c') : '') + '</g>'; };
  var dot = function (q, c, r) { return P.glow(gx(q[0]), gy(q[1]), 5, c || '#ffffff', 0.6) + D.circ(gx(q[0]), gy(q[1]), r || 1.3, '#ffffff'); };
  // the plane. grid: fine lines, nums: numbers on both lines
  var plane = function (grid, nums, tint) {
    var s = '', i, k = 5.45 * U; if (tint) [1, 2, 3, 4].forEach(function (q) { s += D.rect(QX[q] > 0 ? CX : CX - k, QY[q] > 0 ? CY - k : CY, k, k, QC[q], 2, 'opacity=".09"'); });
    if (grid) for (i = -5; i <= 5; i++) if (i) s += D.line(gx(i), CY - k, gx(i), CY + k, 'rgba(170,200,255,.2)', 0.28) + D.line(CX - k, gy(i), CX + k, gy(i), 'rgba(170,200,255,.2)', 0.28);
    s += D.arrow(CX - k, CY, CX + k + 1.4, CY, '#dbe6ff', 0.75) + D.arrow(CX, CY + k, CX, CY - k - 0.6, '#dbe6ff', 0.75) + D.text(CX + k + 5, CY + 1.8, 'x', 5.6, '#ffffff') + D.text(CX - 7.4, CY - k + 2.6, 'y', 5.6, '#ffffff');
    if (nums) for (i = -5; i <= 5; i++) if (i) s += D.line(gx(i), CY - 0.9, gx(i), CY + 0.9, '#dbe6ff', 0.5) + D.line(CX - 0.9, gy(i), CX + 0.9, gy(i), '#dbe6ff', 0.5) + D.text(gx(i) - (i < 0 ? 0.6 : 0), CY + 5.3, num(i), 4, '#cfdcff') + D.text(CX - 1.9, gy(i) + 1.4, num(i), 4, '#cfdcff', 'end');
    return s + (nums ? D.circ(CX, CY, 1.2, 'none', 'stroke="#ffffff" stroke-width=".6"') : '');
  };
  var glass = function () { return D.rect(CX - 38, 24.6, 76, 73.4, 'rgba(6,8,28,.55)', 3, 'stroke="rgba(190,215,255,.3)" stroke-width=".35"'); };
  // the crowd by the river: more phones in the air after every win
  var crowd = function (n) { var s = P.glow(50, 126, 58, '#ff8fb0', 0.4), i, x; for (i = 0; i < 21; i++) { x = i * 5 + (i % 3) * 0.7; s += D.circ(x, 121.6 - (i * 7) % 3, 2.1, '#0b0a1e') + D.rect(x - 2.6, 123 - (i * 7) % 3, 5.2, 4, '#0b0a1e', 2); if ((i * 13) % 21 < n * 5) s += D.line(x + 1.8, 122, x + 2.4, 117.4 - (i * 7) % 3, '#0b0a1e', 0.9) + D.rect(x + 1.6, 114.8 - (i * 7) % 3, 1.8, 2.8, '#dffcff', 0.4) + P.glow(x + 2.4, 116 - (i * 7) % 3, 4.4, '#bff7ff', 0.55); } return s; };
  var TONES = [MINT, PINK, SUN, SKY, '#ffffff', '#ff9d5c'];
  function end(X) {
    if (X.index !== X.total - 1) return; var st = X.stage, W = K.view(X, 0, 0, 100, 124, 7, true), o = '', i, a; for (i = 0; i < 28; i++) { a = i / 28 * Math.PI * 2; o += '<g transform="translate(' + (Math.cos(a) * 40).toFixed(1) + ' ' + (Math.sin(a) * 32).toFixed(1) + ')">' + drone(TONES[i % 6], 0.62) + '</g>'; }
    W.set('<g transform="translate(50 60)"><g class="ring" style="transition:transform ' + (calm ? 0 : 2.2) + 's cubic-bezier(.2,.9,.3,1);transform:scale(.02) rotate(-200deg)">' + o + '</g></g>'); X.sk.after(500, function () { W.sprite.el.querySelector('.ring').style.transform = 'none'; }); X.sk.after(1300, function () { fx.finale(X, [MINT, PINK, SUN, '#ffffff']); });
  }
  var toy = function (X, label, fn) { X.play({ html: '<div style="width:100%;height:100%"></div>', w: 44, h: 40, x: 50, y: 60, label: label || 'The first drone', hand: [54, 64], onTap: fn }); };
  // before the first round: one drone wakes up, then its friends
  var wake = function (n, c) { var s = '', i, a; for (i = 0; i < n * 5; i++) { a = i * 2.4; s += '<g transform="translate(' + (50 + Math.cos(a) * (10 + i * 1.6)).toFixed(1) + ' ' + (60 + Math.sin(a) * (8 + i * 1.2)).toFixed(1) + ')">' + drone(TONES[i % 6], 0.6) + '</g>'; } return s + '<g transform="translate(50 60)"><g class="k-bob">' + drone(c, 2.6 + n * 0.3) + '</g></g>'; };
  var tag = function (t, c, size, more) { return '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;border-radius:2.6cqw;background:#101638;color:#fff;border:.6cqw solid ' + c + ';box-shadow:0 0 2.4cqw ' + c + '88;font:700 ' + (size || 5) + 'cqw/1 Lexend,Fredoka,sans-serif;white-space:nowrap">' + t + (more || '') + '</div>'; };

  /* ================================================================ the four quarters: drag drones, or drag the names */
  function sort(X) {
    var r = X.r, st = X.stage, d = X.d, nm = r.kind === 'names', V = K.view(X, 0, 0, 100, 124, 2, true), Mv = K.view(X, 0, 0, 100, 124, 6, true), taps = 0, shown = false, n = r.ans.length, h = 5.5 * U, sp = [];
    toy(X, '', function (k) { taps = k; fx.boom(st, 'spark', 50, 60, { n: 10 + k * 8, colors: [MINT, PINK, SUN] }); });
    [1, 2, 3, 4].forEach(function (q) { st.zone({ id: 'q' + q, x: QX[q] > 0 ? CX + 3 : CX - h, y: QY[q] > 0 ? CY - h : CY + 3, w: h - 3, h: h - 3, look: 'ghost', label: 'Quarter ' + SG[q], showLabel: false, layout: 'flow', gap: 0.6, z: 5, capacity: nm ? 1 : 9, swap: nm }); });
    var order = nm ? [2, 0, 3, 1] : [0, 1, 2];
    r.ans.forEach(function (a, i) { var at = order.indexOf(i); sp.push(X.g(st.sprite({ id: 'item' + i, html: nm ? tag(ROMAN[i + 1], '#ffffff', 6) : tag(pt(r.pts[i]), TONES[i], 5.4), w: nm ? 19 : 29, h: 11, x: nm ? 14 + at * 24 : 18 + at * 32, y: 107.5, z: 12, drag: true, kind: 'item', label: nm ? 'Quadrant ' + ROMAN[i + 1] : pt(r.pts[i]) }))); });
    var read = function () { var v = sp.map(function (s) { return s.zone ? +s.zone.slice(1) : 0; }); if (v.join() === d.q.join()) return; d.q = v; d.moved = v.indexOf(0) < 0; back(); sound('pop'); X.say(X.askFor()); X.draw(); }; st.on('change', read);
    var back = function () { if (!shown) return; shown = false; sp.forEach(function (s) { s.show(); }); Mv.set(''); };
    // every drone leaves its card and flies to its real point
    var fly = function () { shown = true; if (nm) return; sp.forEach(function (s) { s.hide(); }); Mv.set(r.pts.map(function (q, i) { return '<g class="d' + i + '" ' + move(1) + '>' + drone(TONES[i], 0.95) + '<g class="lb">' + D.text(0, 8.4, pt(q), 4.4, TONES[i]) + '</g></g>'; }).join('')); r.pts.forEach(function (q, i) { var el = Mv.sprite.el.querySelector('.d' + i), z = d.q[i] || 1; put(el, gx(QX[z]), gy(QY[z])); X.sk.after(80 + i * 160, function () { put(el, gx(q[0]), gy(q[1])); }); }); };
    return {
      draw: function () {
        var s = crowd(X.memo.wins), q, i, a, hint = X.teach >= 1 || X.help || X.won(), sweep = nm && (X.teach >= 2 || X.help || X.won() || X.teach >= 1); if (!X.started()) { V.set(s + wake(taps, TONES[X.memo.kind])); return; }
        s += glass() + plane(!nm, !nm, true);
        for (q = 1; q <= 4; q++) s += (nm ? D.text(gx(QX[q] * 1.1), QY[q] > 0 ? 32 : 94, SG[q], 5.6, QC[q]) : (hint || r.show ? K.txt(gx(QX[q] + (QX[q] > 0 ? 1.6 : -1.6)), gy(QY[q] + (QY[q] > 0 ? 1.4 : -2.2)), ROMAN[q], 8, QC[q], 'middle', ' opacity=".75"') : '')) + (d.q.indexOf(q) >= 0 ? D.rect(QX[q] > 0 ? CX : CX - h, QY[q] > 0 ? CY - h : CY, h, h, QC[q], 2, 'opacity=".1"') : '');
        if (sweep) { a = 11.5; s += D.path('M' + (CX + a * 0.94) + ' ' + (CY - a * 0.34) + 'A' + a + ' ' + a + ' 0 1 0 ' + (CX + a * 0.94) + ' ' + (CY + a * 0.34), 'none', 'stroke="' + SUN + '" stroke-width="1" stroke-dasharray="2 1.4"') + D.poly([[CX + a * 0.94 + 2.6, CY + a * 0.34 - 0.4], [CX + a * 0.94 - 1.8, CY + a * 0.34 - 1.6], [CX + a * 0.94 + 0.2, CY + a * 0.34 + 2.800]], SUN) + D.circ(CX + a * 0.94, CY - a * 0.34, 1.5, SUN) + D.text(CX + a + 8, CY - 5.6, 'start', 4, SUN); }
        if (nm && shown) for (i = 0; i < 4; i++) if (d.q[i] !== r.ans[i] && d.q[i]) s += D.rect(QX[d.q[i]] > 0 ? CX : CX - h, QY[d.q[i]] > 0 ? CY - h : CY, h, h, 'none', 2, 'stroke="' + T.warn + '" stroke-width="1.2" class="k-glow"');
        V.set(s);
      },
      point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || shown) return null; var i = d.q.indexOf(0); return i < 0 ? null : nm ? [14 + order.indexOf(i) * 24, 111] : [20 + i * 32, 111]; },
      miss: function () { fly(); fx.shake(st, 0.8); var i = 0; while (i < n && d.q[i] === r.ans[i]) i++; X.say(nm ? 'Start top right with I. Then turn left, like the arrow.' : d.q[i] && r.pts[i] ? pt(r.pts[i]) + ' goes ' + (r.pts[i][0] < 0 ? 'left' : 'right') + ' and ' + (r.pts[i][1] < 0 ? 'down.' : 'up.') + ' There it flies.' : 'One is still on the ground.'); X.later(5600, function () { back(); X.say(X.askFor()); }); },
      win: function () { fly(); (nm ? [1, 2, 3, 4] : r.ans).forEach(function (q, i) { X.sk.after(300 + i * 320, function () { fx.boom(st, 'firework', nm ? gx(QX[q]) : gx(r.pts[i][0]), nm ? gy(QY[q]) : gy(r.pts[i][1]), { size: 0.5, colors: [QC[q], '#ffffff'] }); sound('pop'); }); }); X.say(nm ? 'I, II, III, IV: once around the sky.' : 'Every drone found its part of the sky.'); end(X); }
    };
  }

  /* ================================================================ switch the signs: the drone hops over an axis at every switch */
  function flip(X) {
    var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 0, 100, 124, 2, true), Mv = K.view(X, 0, 0, 100, 124, 6, true), taps = 0, keys = [];
    Mv.set(r.flip.map(function (q, i) { return '<g class="d' + i + '" ' + move(0.55) + '>' + drone([MINT, PINK][i], 1.05, 'AB'[i]) + '</g>'; }).join('')); var el = function (i) { return Mv.sprite.el.querySelector('.d' + i); }, now = function (i) { return [r.flip[i][0] * d.s[i][0], r.flip[i][1] * d.s[i][1]]; };
    if (X.gate) toy(X, '', function (k) { taps = k; });
    r.flip.forEach(function (q, i) { [0, 1].forEach(function (k) { var id = 'xy'[k] + 'AB'[i]; keys.push([X.key(id, num(q[k]), 46 + k * 27, 21, true, 'Switch the sign of ' + 'xy'[k] + ' for drone ' + 'AB'[i], function () { d.s[i][k] = -d.s[i][k]; d.moved = true; sound('pop'); var p = now(i); fx.boom(st, 'ring', gx(p[0]), gy(p[1]), { colors: [[MINT, PINK][i]], size: 0.6 }); }, 6, 104.4 + i * 12.6, 10.4), i, k]); }); });
    K.touch(st, { x: CX - 36, y: CY - 36, w: 72, h: 72, z: 8, on: function () { return X.started() && !X.won(); }, start: function (q) { var a = now(0), b = now(1); this.sel = Math.hypot(gx(a[0]) - q[0], gy(a[1]) - q[1]) <= Math.hypot(gx(b[0]) - q[0], gy(b[1]) - q[1]) ? 'A' : 'B'; }, want: function (x, y) { var i = this.sel === 'B' ? 1 : 0; return i * 4 + (x < CX ? 2 : 0) + (y > CY ? 1 : 0); }, value: function () { var i = this.sel === 'B' ? 1 : 0; return i * 4 + (d.s[i][0] < 0 ? 2 : 0) + (d.s[i][1] < 0 ? 1 : 0); }, set: function (v) { var i = v > 3 ? 1 : 0; d.s[i] = [v & 2 ? -1 : 1, v & 1 ? -1 : 1]; d.moved = true; sound('pop'); X.say(X.askFor()); X.draw(); st.changed(); } });
    return {
      draw: function () {
        var s = crowd(X.memo.wins), help = X.teach >= 1 || X.help || X.won(), q; s += glass() + plane(true, true, true);
        if (help) for (q = 1; q <= 4; q++) s += K.txt(gx(QX[q] * 1.5), gy(QY[q] * 1.45) + 3, ROMAN[q], 8, QC[q], 'middle', ' opacity=".75"');
        r.flip.forEach(function (f, i) { var p = now(i), y = 104.4 + i * 12.6, c = [MINT, PINK][i]; put(el(i), gx(p[0]), gy(p[1])); s += D.line(gx(p[0]), gy(p[1]), gx(p[0]), CY, c, 0.5, 'stroke-dasharray="1.200 1"') + D.line(gx(p[0]), gy(p[1]), CX, gy(p[1]), c, 0.5, 'stroke-dasharray="1.200 1"'); s += D.rect(1.5, y - 5.2, 97, 10.6, 'rgba(8,10,34,.86)', 2.4, 'stroke="' + c + '" stroke-width=".5"') + K.txt(4, y + 1.8, 'AB'[i] + ' to ' + ROMAN[f[2]], 5.4, c, 'start') + K.txt(33, y + 2.2, '(', 7, '#ffffff') + K.txt(59.4, y + 2.6, ',', 7, '#ffffff') + K.txt(86.4, y + 2.2, ')', 7, '#ffffff'); });
        V.set(s); keys.forEach(function (k) { k[0].set({ html: K.tile(num(r.flip[k[1]][k[2]] * d.s[k[1]][k[2]]), d.s[k[1]][k[2]] < 0, 6), w: 21, h: 10.4 }); });
      },
      point: function () { return null; },
      miss: function () { var i = quad(now(0)) === r.flip[0][2] ? 1 : 0; fx.shake(st, 0.8); X.say('Drone ' + 'AB'[i] + ' is in Quadrant ' + ROMAN[quad(now(i))] + '. Count round from the top right.'); X.later(5200, function () { X.say(X.askFor()); }); },
      win: function () { r.flip.forEach(function (f, i) { X.sk.after(200 + i * 350, function () { var p = now(i); fx.boom(st, 'firework', gx(p[0]), gy(p[1]), { size: 0.7, colors: [[MINT, PINK][i], '#ffffff'] }); }); }); X.say('Both on their marks. Signs steer everything.'); end(X); }
    };
  }

  /* ================================================================ fly two drones to their points; lights on, and the crowd sees a picture */
  function plot(X) {
    var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 0, 100, 124, 2, true), Mv = K.view(X, 0, 0, 100, 124, 6, true), taps = 0, sel = 0, on = false, n = r.plot.length, PAD = [[7, 85], [93, 85]];
    Mv.set(r.plot.map(function (q, i) { return '<g class="d' + i + '" ' + move(0.28) + '>' + drone([MINT, PINK][i], 1.1, 'AB'[i]) + '</g>'; }).join('')); var el = function (i) { return Mv.sprite.el.querySelector('.d' + i); };
    toy(X, '', function (k) { taps = k; fx.boom(st, 'spark', 50, 60, { n: 10 + k * 8, colors: [MINT, PINK, SUN] }); });
    var go = function (dx, dy) { return function () { var p = d.p[sel] || [0, 0], a = [p[0] + dx, p[1] + dy]; if (Math.abs(a[0]) > 5 || Math.abs(a[1]) > 5) { sound('no'); return; } d.p[sel] = a; d.moved = true; on = false; sound('tick'); }; };
    X.key('swap', 'A / B', 11, 18, true, 'Switch to the other drone', function () { sel = 1 - sel; sound('pop'); }, 4.6, 106.5, 11.5);
    X.key('left', '◀', 31, 18, false, 'Half a step left', go(-0.5, 0), 6, 106.5, 11.5); X.key('right', '▶', 50.5, 18, false, 'Half a step right', go(0.5, 0), 6, 106.5, 11.5); X.key('down', '▼', 70, 18, false, 'Half a step down', go(0, -0.5), 6, 106.5, 11.5); X.key('up', '▲', 89.5, 18, false, 'Half a step up', go(0, 0.5), 6, 106.5, 11.5);
    K.touch(st, { x: 1, y: 25, w: 98, h: 73, z: 9, on: function () { return X.started() && !X.won(); }, start: function (q) { [0, 1].forEach(function (i) { var p = d.p[i], a = p ? [gx(p[0]), gy(p[1])] : PAD[i]; if (Math.hypot(a[0] - q[0], a[1] - q[1]) < 6.5) sel = i; }); }, value: function () { var p = d.p[sel]; return p ? (p[0] + 5) * 200 + (p[1] + 5) * 2 : -1; }, want: function (x, y) { var f = function (v) { return Math.max(-5, Math.min(5, Math.round(v * 2) / 2)); }; if (x < CX - 5.6 * U - 2 || x > CX + 5.6 * U + 2) return this.value(); return (f((x - CX) / U) + 5) * 200 + (f((CY - y) / U) + 5) * 2; }, set: function (v) { if (v < 0) return; d.p[sel] = [Math.floor(v / 200 * 2 + 1e-6) / 2 - 5, (v % 100) / 2 - 5]; d.moved = true; on = false; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
    // the picture as the crowd sees it: with the drones where the child put them
    var lines = function () { return r.path.map(function (q) { var i = -1; r.plot.forEach(function (a, k) { if (a[0] === q[0] && a[1] === q[1]) i = k; }); return i >= 0 && d.p[i] ? d.p[i] : q; }); };
    return {
      draw: function () {
        var s = crowd(X.memo.wins), lit = on || X.won(), L, i, help = X.teach >= 2 || X.help, c = TONES[X.memo.kind];
        if (!X.started()) { r.plot.forEach(function (q, k) { put(el(k), -20, 90); }); V.set(s + wake(taps, c)); return; }
        s += glass() + plane(true, true);
        if (lit) { L = lines().map(function (q) { return [gx(q[0]), gy(q[1])]; }); s += D.poly(L, c, 'opacity=".2"') + D.poly(L, 'none', 'stroke="' + c + '" stroke-width="2.6" opacity=".35"') + D.poly(L, 'none', 'stroke="#ffffff" stroke-width=".9" class="k-draw"'); }
        r.path.forEach(function (q) { if (!r.plot.some(function (a) { return a[0] === q[0] && a[1] === q[1]; })) s += dot(q, c); });
        r.plot.forEach(function (q, k) { var p = d.p[k], col = [MINT, PINK][k]; if (!p) { s += D.oval(PAD[k][0], PAD[k][1] + 4.4, 7, 1.6, 'rgba(255,255,255,.18)') + D.text(PAD[k][0], PAD[k][1] + 10, 'pad ' + 'AB'[k], 4, col); put(el(k), PAD[k][0], PAD[k][1], sel === k ? ' scale(1.25)' : ''); return; } if (!lit) s += D.line(gx(p[0]), gy(p[1]), gx(p[0]), CY, col, sel === k ? 0.9 : 0.5, 'stroke-dasharray="1.400 1"') + D.line(gx(p[0]), gy(p[1]), CX, gy(p[1]), col, sel === k ? 0.9 : 0.5, 'stroke-dasharray="1.400 1"') + (help ? D.text(gx(p[0]) + (p[0] > 2.5 ? -5 : 5), gy(p[1]) - 5, pt(p), 4.6, col, p[0] > 2.5 ? 'end' : 'start') : ''); put(el(k), gx(p[0]), gy(p[1]), sel === k && !lit ? ' scale(1.2)' : ''); });
        V.set(s);
      },
      point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || on) return null; var i = d.p[0] && d.p[0][0] === r.plot[0][0] && d.p[0][1] === r.plot[0][1] ? 1 : 0, q = r.plot[i], p = d.p[i]; if (p && p[0] === q[0] && p[1] === q[1]) return null; if (sel !== i) return [12, 112]; return p && p[0] === q[0] ? [gx(q[0]) + 1, gy(q[1]) + 1] : [gx(q[0]) + 1, CY + 1]; },
      miss: function () { on = true; fx.shake(st, 0.7); var i = 0, sw; while (i < n - 1 && d.p[i] && d.p[i][0] === r.plot[i][0] && d.p[i][1] === r.plot[i][1]) i++; sw = d.p[i] && d.p[i][0] === r.plot[i][1] && d.p[i][1] === r.plot[i][0]; X.say(!d.p[i] ? 'Drone ' + 'AB'[i] + ' is still on its pad.' : sw ? 'The crowd squints. Drone ' + 'AB'[i] + ' went up first: x is left or right.' : 'The crowd squints. Check drone ' + 'AB'[i] + ': ' + pt(r.plot[i]) + '.'); X.later(5600, function () { on = false; X.say(X.askFor()); }); },
      win: function () { fx.flash(st, 'rgba(255,255,255,.35)'); r.path.forEach(function (q, i) { X.sk.after(120 + i * 90, function () { fx.boom(st, 'spark', gx(q[0]), gy(q[1]), { n: 7, colors: [TONES[X.memo.kind], '#ffffff'] }); }); }); X.say(r.name ? 'Lights on. The crowd sees ' + r.name + '!' : 'Lights on. The crowd roars.'); end(X); }
    };
  }

  /* ================================================================ from above: one drone, one point that solves the problem. Its flight leaves a trail of light */
  var streets = function (river) { var s = D.rect(CX - 38, 24.6, 76, 73.4, '#0c1230', 3), i, j, k; for (i = -6; i < 6; i++) for (j = -6; j < 6; j++) { k = ((i + 9) * 31 + (j + 9) * 17) % 23; var x = Math.max(CX - 37.6, gx(i) + 0.7), x2 = Math.min(CX + 37.6, gx(i + 1) - 0.7), y = Math.max(25, gy(j + 1) + 0.7), y2 = Math.min(97.600, gy(j) - 0.7); if (x2 - x < 1 || y2 - y < 1) continue; s += D.rect(x, y, x2 - x, y2 - y, k === 4 || k === 11 ? '#1c4a40' : k % 2 ? '#1b2450' : '#212c5e', 0.9); if (k !== 4 && k !== 11 && x2 - x > 4 && y2 - y > 4) s += D.rect(x + 1, y + 1, 1.1, 1.1, k % 3 ? '#ffd98a' : '#33407a') + D.rect(x + 2.900, y + 2.8, 1.1, 1.1, k % 4 ? '#33407a' : '#9ff5e6'); } if (river === 'x') s += D.rect(CX - 38, CY - 2, 76, 4, '#2b7fc4', 0, 'opacity=".9"'); if (river === 'y') s += D.rect(CX - 2, 24.6, 4, 73.4, '#2b7fc4', 0, 'opacity=".9"'); return s; };
  function solve(X) {
    var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 0, 100, 124, 2, true), Mv = K.view(X, 0, 0, 100, 124, 6, true), taps = 0, tr = [[0, 0]], on = false;
    Mv.set('<g class="d0" ' + move(0.2) + '>' + drone(MINT, 1.25) + '</g>'); var el = Mv.sprite.el.querySelector('.d0');
    toy(X, '', function (k) { taps = k; fx.boom(st, 'spark', 50, 60, { n: 10 + k * 8, colors: [MINT, PINK, SUN] }); });
    var go = function (dx, dy) { return function () { var a = [d.p[0] + dx, d.p[1] + dy]; if (Math.abs(a[0]) > 5 || Math.abs(a[1]) > 5) { sound('no'); return; } d.p = a; d.moved = true; on = false; tr.push(a); if (tr.length > 60) tr.shift(); sound('tick'); }; };
    X.key('left', '◀', 14, 23, false, 'One block left', go(-1, 0), 6, 106.5, 11.5); X.key('right', '▶', 38, 23, false, 'One block right', go(1, 0), 6, 106.5, 11.5); X.key('down', '▼', 62, 23, false, 'One block down', go(0, -1), 6, 106.5, 11.5); X.key('up', '▲', 86, 23, false, 'One block up', go(0, 1), 6, 106.5, 11.5);
    K.touch(st, { x: CX - 38, y: 25, w: 76, h: 73, z: 9, on: function () { return X.started() && !X.won(); }, scrub: { x: ['left', 'right'], y: ['down', 'up'] }, per: U });
    return {
      draw: function () {
        var s = crowd(X.memo.wins), g = r.given, lit = on || X.won(), q; if (!X.started()) { put(el, -20, 60); V.set(s + wake(taps, TONES[X.memo.kind])); return; }
        s += streets(r.river) + plane(false, true) + (r.river ? D.text(r.river === 'x' ? 23 : CX + 9.4, r.river === 'x' ? CY - 3.4 : 93, 'river', 4.4, '#9fd6ff') : '');
        if (tr.length > 1) s += '<polyline points="' + tr.map(function (a) { return gx(a[0]).toFixed(1) + ',' + gy(a[1]).toFixed(1); }).join(' ') + '" fill="none" stroke="' + MINT + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" opacity=".35"/><polyline points="' + tr.map(function (a) { return gx(a[0]).toFixed(1) + ',' + gy(a[1]).toFixed(1); }).join(' ') + '" fill="none" stroke="#e8fffa" stroke-width=".8" stroke-linejoin="round" stroke-linecap="round"/>';
        if (lit) { q = r.pic === 'rect' ? g.concat([d.p]) : r.pic === 'cross' ? [g[0], d.p, g[1]] : [g[0], d.p].concat(r.pic === 'mid' ? [g[1]] : []); q = q.map(function (a) { return [gx(a[0]), gy(a[1])]; }); s += (r.pic === 'rect' ? D.poly(q, SUN, 'opacity=".22"') + D.poly(q, 'none', 'stroke="' + SUN + '" stroke-width="1.2" class="k-draw"') : D.path('M' + q.map(function (a) { return a[0].toFixed(1) + ' ' + a[1].toFixed(1); }).join('L'), 'none', 'stroke="' + SUN + '" stroke-width="1.2" stroke-dasharray="2 1.4"')); }
        g.forEach(function (a, i) { var rt = a[0] > 0, up = a[1] > 0, w = pt(a).length * 2.35 + 2.4, x = Math.max(13, Math.min(87 - w, gx(a[0]) - w / 2)), y = gy(a[1]) + (up ? -10.600 : 4.2); if (y < 25) y = gy(a[1]) + 4.2; if (y > 90) y = gy(a[1]) - 10.6; s += dot(a, SUN, 2) + D.rect(x, y, w, 6.6, 'rgba(5,8,28,.9)', 1.8, 'stroke="' + SUN + '" stroke-width=".4"') + K.txt(x + w / 2, y + 4.9, pt(a), 4.4, SUN); });
        if ((X.teach >= 2 || X.help) && !lit) { var tw = pt(d.p).length * 2.35 + 2.4, tx = gx(d.p[0]) + (d.p[0] > 2 ? -6 - tw : 6); s += D.rect(tx, gy(d.p[1]) - 3.3, tw, 6.6, 'rgba(5,8,28,.94)', 1.8, 'stroke="' + MINT + '" stroke-width=".4"') + K.txt(tx + tw / 2, gy(d.p[1]) + 1.6, pt(d.p), 4.4, MINT); }
        put(el, gx(d.p[0]), gy(d.p[1])); V.set(s);
      },
      point: function () { var q = r.ans, p = d.p; if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || on) return null; return p[0] !== q[0] ? [p[0] > q[0] ? 16 : 40, 112] : p[1] !== q[1] ? [p[1] > q[1] ? 64 : 88, 112] : null; },
      miss: function () { on = true; fx.shake(st, 0.8); X.say(r.oops || (r.pic === 'mirror' && d.p[0] === -r.ans[0] && d.p[1] === -r.ans[1] ? 'That is across the other line. Look where the river is.' : d.p[0] === r.ans[1] && d.p[1] === r.ans[0] ? 'Left or right comes first, then up or down.' : { rect: 'That shape has a crooked corner.', cross: 'Match the x of one point and the y of the other.', mirror: 'A mirror image is straight across the river.', mid: 'Measure to both towers. It should be the same.' }[r.pic])); X.later(5200, function () { on = false; X.say(X.askFor()); }); },
      win: function () { fx.boom(st, 'firework', gx(d.p[0]), gy(d.p[1]), { size: 0.9, colors: [MINT, SUN, '#ffffff'] }); fx.punch(st, gx(d.p[0]), gy(d.p[1]), 1.05); X.say({ rect: 'Four right corners. Picture taken.', cross: 'Right where the two lines meet.', mirror: 'A perfect reflection in the river.', mid: 'Exactly in the middle.' }[r.pic]); end(X); }
    };
  }

  /* ================================================================ one laser, corner to corner, in the order of the list */
  function laser(X) {
    var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 0, 100, 124, 2, true), taps = 0, on = false, all = r.all, close1 = r.all.some(function (a, i) { return r.all.some(function (b, j) { return j > i && Math.hypot(a[0] - b[0], a[1] - b[1]) < 1.1; }); }), n = r.laser.length, closed = function () { return d.path.length > 2 && d.path[d.path.length - 1] === d.path[0]; };
    toy(X, '', function (k) { taps = k; fx.boom(st, 'spark', 50, 60, { n: 10 + k * 8, colors: [MINT, PINK, SUN] }); });
    var add = function (i) { var p = d.path, k = p.indexOf(i); if (closed() || p[p.length - 1] === i || (k >= 0 && !(k === 0 && p.length > 2))) { sound('no'); return; } p.push(i); d.moved = closed(); on = false; sound(closed() ? 'ding' : 'pop'); fx.boom(st, 'ring', gx(all[i][0]), gy(all[i][1]), { colors: [MINT], size: 0.6 }); };
    all.forEach(function (q, i) { K.hot(X, 'pt' + i, gx(q[0]), gy(q[1]), 9.8, 9.8, 'A drone', function () { add(i); }, 8); });
    X.key('undo', '↩ Undo', 84, 28, false, 'Take the last line off', function () { if (!d.path.length) { sound('no'); return; } d.path.pop(); d.moved = false; on = false; sound('tick'); }, 4.6, 116.4, 10.4);
    K.touch(st, { x: CX - 38, y: 25, w: 76, h: 73, z: 9, on: function () { return X.started() && !X.won(); }, value: function () { return d.path.length ? d.path[d.path.length - 1] : -1; }, want: function (x, y) { var hit = -1, best = 5.4; all.forEach(function (q, i) { var m = Math.hypot(gx(q[0]) - x, gy(q[1]) - y); if (m < best) { best = m; hit = i; } }); return hit < 0 || closed() || (d.path.indexOf(hit) > 0) || (d.path.length < 3 && d.path.indexOf(hit) >= 0) ? this.value() : hit; }, set: function (i) { add(i); X.say(X.askFor()); X.draw(); st.changed(); } });
    return {
      draw: function () {
        var s = crowd(X.memo.wins), lit = on || X.won(), p = d.path.map(function (i) { return [gx(all[i][0]), gy(all[i][1])]; }), c = TONES[X.memo.kind], i, w, x, next; if (!X.started()) { V.set(s + wake(taps, c)); return; }
        s += glass() + plane(true, true);
        if (lit && closed()) s += D.poly(p.slice(0, -1), c, 'opacity=".3" fill-rule="evenodd"');
        for (i = 1; i < p.length; i++) s += D.line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, 3, 'opacity=".4"') + D.line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], '#ffffff', 1);
        all.forEach(function (q, k) { s += '<g transform="translate(' + gx(q[0]) + ' ' + gy(q[1]) + ')">' + drone(d.path.indexOf(k) >= 0 ? c : '#ffffff', close1 ? 0.72 : 0.92) + '</g>'; });
        // the list of corners, with the one that comes next standing out
        next = closed() ? -1 : d.path.length; w = 96 / n; s += D.rect(1, 99.6, 98, 9.6, 'rgba(8,10,34,.86)', 2.2, 'stroke="rgba(190,215,255,.4)" stroke-width=".4"'); for (i = 0; i < n; i++) { x = 2 + (i + 0.5) * w; if (i === next || (next === n && i === 0)) s += D.rect(x - w / 2 + 0.6, 100.4, w - 1.2, 8, 'rgba(61,245,200,.26)', 1.8, 'stroke="' + MINT + '" stroke-width=".5"'); s += K.txt(x, 106, pt(r.laser[i]), n > 5 ? 3.9 : n > 4 ? 4.3 : 5, i < next || next < 0 ? '#9fb0dc' : '#ffffff'); }
        s += D.text(4, 118.4, closed() ? 'closed' : next === n ? 'back to the first corner' : 'corner ' + Math.min(n, next + 1) + ' of ' + n, 4.6, '#dbe6ff', 'start'); V.set(s);
      },
      point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || closed()) return null; var i = d.path.length, q; if (!d.path.every(function (v, k) { return v === k; })) return [86, 120]; q = r.laser[i < n ? i : 0]; return [gx(q[0]) + 1, gy(q[1]) + 1]; },
      miss: function () { on = true; fx.shake(st, 0.8); var strange = d.path.some(function (i) { return i >= n; }); X.say(strange ? 'One corner is not on the list. Go left or right first.' : r.bow ? 'A bow tie! Very smart. But follow the list round the edge.' : 'Some corner was skipped. Follow the list.'); X.later(4200, function () { on = false; var k = 0; while (k < d.path.length - 1 && d.path[k] === k) k++; d.path = d.path.slice(0, k); d.moved = false; sound('tick'); X.say(k ? 'The good corners stay. Go on from there.' : 'Fresh start. Begin at the first corner.'); st.changed(); X.later(2600, function () { X.say(X.askFor()); }); }); },
      win: function () { r.laser.forEach(function (q, i) { X.sk.after(100 + i * 140, function () { fx.boom(st, 'spark', gx(q[0]), gy(q[1]), { n: 14, colors: [MINT, '#ffffff'] }); sound('pop'); }); }); X.say('That is ' + r.name + ', drawn in light.'); end(X); }
    };
  }

  /* ================================================================ cut a light tube that fits between two drones */
  function tube(X) {
    var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 0, 100, 124, 2, true), Mv = K.view(X, 0, 0, 100, 124, 6, true), taps = 0, on = false, a = r.tube[0], b = r.tube[1], flat = a[1] === b[1], x0 = 15, BY = 99.5, u2 = 7;
    Mv.set('<g class="tb" ' + move(0.9) + '></g>'); var tb = Mv.sprite.el.querySelector('.tb');
    var lead = flat ? (a[0] < b[0] ? a : b) : (a[1] > b[1] ? a : b), far = lead === a ? b : a;
    toy(X, '', function (k) { taps = k; fx.boom(st, 'spark', 50, 60, { n: 10 + k * 8, colors: [MINT, PINK, SUN] }); });
    var bump = function (dv) { return function () { var v = d.n + dv; if (v < 0 || v > 10) { sound('no'); return; } d.n = v; d.moved = true; down(); sound('tick'); }; };
    var sign = K.readout(X, 50, 113.4, 32, 10.4); X.key('less', '− 1', 17, 27, false, 'One shorter', bump(-1), 5.4, 113.4, 10.8); X.key('more', '+ 1', 83, 27, false, 'One longer', bump(1), 5.4, 113.4, 10.8);
    K.touch(st, { x: 4, y: 91, w: 92, h: 15, z: 9, dir: 'h', on: function () { return X.started() && !X.won(); }, at: function () { return [Math.max(x0 + 2, x0 + d.n * u2), BY]; }, value: function () { return d.n; }, want: function (x) { return Math.max(0, Math.min(10, Math.round((x - x0) / u2))); }, set: function (v) { d.n = v; d.moved = true; down(); sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
    var bar = function (n, u, c) { return D.rect(0, -1.7, n * u, 3.4, c, 1.7, 'opacity=".45"') + D.rect(0, -0.9, n * u, 1.8, '#ffffff', 0.9); }, down = function () { on = false; tb.innerHTML = ''; };
    // up it goes: it hangs from the first drone, and the child sees whether it reaches the second
    var hang = function () { on = true; var c = TONES[X.memo.kind], turn = flat ? 0 : 90, short = d.n < r.ans; tb.innerHTML = bar(d.n, U, c); put(tb, x0, BY, ' rotate(0deg)'); X.sk.after(60, function () { put(tb, gx(lead[0]), gy(lead[1]), ' rotate(' + turn + 'deg)'); }); if (short) X.sk.after(1100, function () { if (on && !X.won()) { put(tb, gx(lead[0]), gy(lead[1]), ' rotate(' + (flat ? 68 : 112) + 'deg)'); sound('chop'); } }); else if (d.n > r.ans) X.sk.after(1000, function () { fx.boom(st, 'spark', gx(far[0]), gy(far[1]), { n: 16, colors: [SUN] }); sound('toot'); }); };
    return {
      draw: function () {
        var s = crowd(X.memo.wins), c = TONES[X.memo.kind], i, help = X.teach >= 2 || X.help || X.won(), push; if (!X.started()) { V.set(s + wake(taps, c)); return; }
        s += D.rect(CX - 38, 24.6, 76, 66, 'rgba(6,8,28,.5)', 3, 'stroke="rgba(190,215,255,.3)" stroke-width=".35"') + '<g opacity=".75">' + D.line(CX - 36, CY, CX + 36, CY, '#8fa4d8', 0.5) + D.line(CX, 26, CX, 89.500, '#8fa4d8', 0.5) + '</g>' + D.text(85, CY + 5.4, 'x', 4.6, '#b9c8f2') + D.text(CX + 3.4, 29.6, 'y', 4.6, '#b9c8f2');
        if (help) for (i = 0; i <= r.ans; i++) { var q = flat ? [lead[0] + i, lead[1]] : [lead[0], lead[1] - i]; s += (flat ? D.line(gx(q[0]), gy(q[1]) - 1.6, gx(q[0]), gy(q[1]) + 1.6, '#cfdcff', 0.5) : D.line(gx(q[0]) - 1.6, gy(q[1]), gx(q[0]) + 1.6, gy(q[1]), '#cfdcff', 0.5)) + (i ? (flat ? D.text(gx(q[0]) - U / 2, gy(q[1]) + (lead[1] < 0 ? 6 : 6), i, 4.2, SUN) : D.text(gx(q[0]) + (q[0] > 0 && q[0] < 3 ? -5 : 5), gy(q[1]) - U / 2 + 1.500, i, 4.2, SUN)) : ''); }
        push = on && d.n > r.ans ? Math.min(3, (d.n - r.ans)) * U : 0;
        [lead, far].forEach(function (q, k) { var px = gx(q[0]) + (k && flat ? push : 0), py = gy(q[1]) + (k && !flat ? push : 0), t = pt(q), w = t.length * 2.5 + 2.6, lx = flat ? Math.max(13.5, Math.min(86.5 - w, px - w / 2)) : q[0] > 0 && q[0] < 3 ? px + 5.6 : px - 5.6 - w, ly = flat ? (k && r.ans * U < w + 4 ? py + 7.6 : py - 12.6) : py - 3.6; if (!flat && lx + w > 98) lx = 98 - w; s += '<g transform="translate(' + px + ' ' + py + ')">' + drone(k ? PINK : MINT, 1.05) + '</g>' + D.rect(lx, ly, w, 7, 'rgba(5,8,28,.92)', 1.8, 'stroke="' + (k ? PINK : MINT) + '" stroke-width=".5"') + K.txt(lx + w / 2, ly + 5.2, t, 4.9, '#ffffff'); });
        // the bench: one box is one unit
        s += D.rect(x0 - 4, BY - 5, 78, 10, '#161c44', 2, 'stroke="#5a6bb0" stroke-width=".5"'); for (i = 0; i <= 10; i++) s += D.line(x0 + i * u2, BY + 2.4, x0 + i * u2, BY + 4.6, '#9fb0dc', 0.5);
        if (!on && !X.won()) s += '<g transform="translate(' + x0 + ' ' + BY + ')">' + bar(d.n, u2, c) + '</g>'; V.set(s); sign.set(d.n + (d.n === 1 ? ' unit' : ' units'), '', 5.6);
      },
      point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || on || d.n === r.ans) return null; return d.n < r.ans ? [85, 118] : [19, 118]; },
      miss: function () { hang(); X.say(d.n === r.ans + 1 ? 'One too long. You counted the points. Count the spaces.' : d.n > r.ans ? 'Excuse me! It pushes the other drone away.' : 'Clonk. It swings from one end.'); X.later(5600, function () { down(); X.say(X.askFor()); }); },
      win: function () { hang(); X.sk.after(1000, function () { fx.boom(st, 'spark', gx(lead[0]), gy(lead[1]), { n: 18, colors: [MINT, '#ffffff'] }); fx.boom(st, 'spark', gx(far[0]), gy(far[1]), { n: 18, colors: [PINK, '#ffffff'] }); sound('ding'); }); X.say('Click. It fits from light to light.'); end(X); }
    };
  }
  var KIND = { sort: sort, names: sort, flip: flip, plot: plot, solve: solve, laser: laser, tube: tube };

  S.shell.add('droneshow', function (spec) {
    var times = function (id, n) { return n > 0 ? [{ tap: id, times: n }] : []; }, eq = function (a, b) { return !!a && !!b && a[0] === b[0] && a[1] === b[1]; }, ok = function (q, k) { return Array.isArray(q) && [0, 1].every(function (i) { return typeof q[i] === 'number' && Math.abs(q[i]) <= 5 && Math.abs(q[i] / k - Math.round(q[i] / k)) < 1e-9; }); };
    // the lit point that has the same x (0) or the same y (1) as the answer
    var mate = function (r, k) { return (r.given || []).filter(function (p) { return p[k] === r.ans[k]; })[0] || r.ans; };
    // the same closed loop, wherever it starts and whichever way it runs
    var loop = function (p, n) { if (p.length !== n + 1 || p[0] !== p[n]) return false; var k, up = true, dn = true; for (k = 0; k < n; k++) { if ((p[k] + 1) % n !== p[k + 1]) up = false; if ((p[k + 1] + 1) % n !== p[k]) dn = false; } return up || dn; };
    return K.build('droneshow', spec, {
      picks: ['💚', '🩷', '💛', '💙', '🤍', '🧡'], pickKey: 'glows', pickLabel: 'Use this light', lines: ['Pick the color of the show.', 'Wake the drones. Tap 3 times.'], intro: 'Pick the color of the show. Then wake the drones.', emoji: '🛸', hostLabel: 'The show director', done: 'The whole city is looking up.', last: 'Last number of the night. No help this time.', askSize: 4.3, cheerAt: [50, 30],
      read: function (o, name) {
        var kind = ['sort', 'names', 'flip', 'plot', 'solve', 'laser', 'tube'].filter(function (k) { return o[k] != null; })[0], r = { kind: kind };
        if (!kind) fail('droneshow', name + ' needs one of sort, names, flip, plot, solve, laser, tube');
        if (kind === 'sort') { r.pts = o.sort; r.show = true; r.ans = o.sort.map(quad); r.trap = o.trap; if (o.sort.length !== 3 || !o.sort.every(function (q) { return ok(q, 0.5) && q[0] && q[1]; }) || !Array.isArray(o.trap) || o.trap.length !== 3 || o.trap.join() === r.ans.join()) fail('droneshow', name + ': `sort` is three points off the axes and `trap` three quadrants'); }
        if (kind === 'names') { r.ans = [1, 2, 3, 4]; r.trap = o.trap || [1, 4, 3, 2]; }
        if (kind === 'flip') { r.flip = o.flip; r.ans = o.flip.map(function (q) { return q[2]; }); r.trap = o.trap; if (o.flip.length !== 2 || !o.flip.every(function (q) { return ok(q, 1) && q[0] > 0 && q[1] > 0 && q[2] >= 1 && q[2] <= 4; }) || !Array.isArray(o.trap) || o.trap.join() === r.ans.join()) fail('droneshow', name + ': `flip` is two drones [x, y, quadrant] and `trap` two quadrants'); }
        if (kind === 'plot') { r.plot = o.plot; r.path = o.path; r.name = o.name || ''; r.trap = o.trap || o.plot.map(function (q) { return [q[1], q[0]]; }); if (o.plot.length !== 2 || !o.plot.concat(o.path || [[9]]).every(function (q) { return ok(q, 0.5); }) || !o.plot.every(function (q) { return o.path.some(function (a) { return eq(a, q); }); })) fail('droneshow', name + ': `plot` is two points that are also in `path`, in half steps up to 5'); }
        if (kind === 'solve') { r.ans = o.solve; r.given = o.given || []; r.pic = o.pic || 'rect'; r.river = o.river || ''; r.trap = o.trap; r.oops = o.oops || ''; if (!ok(o.solve, 1) || !ok(o.trap, 1) || eq(o.solve, o.trap) || !o.ask || (!o.solve[0] && !o.solve[1])) fail('droneshow', name + ': `solve` and `trap` are points, with an `ask`'); }
        if (kind === 'laser') { r.laser = o.laser; r.all = o.laser.concat(o.extra || []); r.name = o.name || 'the shape'; r.trap = o.trap; r.bow = o.trap.every(function (i) { return i < o.laser.length; }); if (!r.all.every(function (q) { return ok(q, 1); }) || o.trap.length !== o.laser.length || loop(o.trap.concat([o.trap[0]]), o.laser.length)) fail('droneshow', name + ': `laser` is a list of corners and `trap` the places in the order of the slip'); }
        if (kind === 'tube') { var a = o.tube[0], b = o.tube[1]; r.tube = o.tube; r.ans = Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]); r.trap = o.trap; if (!ok(a, 1) || !ok(b, 1) || (a[0] !== b[0]) === (a[1] !== b[1]) || r.ans > 10 || o.trap === r.ans || !(o.trap >= 1 && o.trap <= 10) || Math.min(a[1], b[1]) < -4) fail('droneshow', name + ': `tube` is two points with the same x or the same y'); }
        return r;
      },
      data: function (G) { return { sort: { q: [0, 0, 0] }, names: { q: [0, 0, 0, 0] }, flip: { s: [[1, 1], [1, 1]] }, plot: { p: [null, null] }, solve: { p: [0, 0] }, laser: { path: [] }, tube: { n: 0 } }[G.r.kind]; },
      say: function (G) { return { sort: 'Drag each drone to its quarter. The signs tell you where.', names: 'Drag the four names onto the sky.', flip: 'Tap a number to switch its sign, or drag the drone.', plot: 'First number: left or right. Second number: up or down.', solve: 'Slide on the map to fly. The drone leaves a trail of light.', laser: 'Drag the laser from corner to corner, in the order of the list.', tube: 'Stretch the light tube on the bench. Then hang it.' }[G.r.kind]; },
      ask: function (G) { var r = G.r; return { sort: 'The drones are lost. Which quarter does each one need?', names: 'Name the four quadrants.', flip: r.flip && 'Send A to Quadrant ' + ROMAN[r.flip[0][2]] + ' and B to Quadrant ' + ROMAN[r.flip[1][2]] + '.', plot: r.plot && 'Two drones are missing: A at ' + pt(r.plot[0]) + ', B at ' + pt(r.plot[1]) + '.', solve: '', laser: 'The crowd wants ' + r.name + '. Follow the list!', tube: r.tube && 'A light tube must fit from ' + pt(r.tube[0]) + ' to ' + pt(r.tube[1]) + '. How long?' }[r.kind]; },
      action: function (G) { return { sort: 'Take off', names: 'Take off', flip: 'Take off', plot: 'Lights on', solve: 'Flash', laser: 'Lights on', tube: 'Hang it' }[G.r.kind]; },
      win: function (G) { var r = G.r; return { sort: r.pts && r.pts.map(function (q) { return pt(q) + ' is in Quadrant ' + ROMAN[quad(q)]; }).join('. ') + '.', names: 'Quadrant I is top right. The others follow, turning left.', flip: r.flip && r.flip.map(function (q) { return 'Quadrant ' + ROMAN[q[2]] + ' is ' + SG[q[2]]; }).join('. ') + '.', plot: r.plot && pt(r.plot[0]) + ' is ' + words(r.plot[0]) + '. ' + pt(r.plot[1]) + ' is ' + words(r.plot[1]) + '.', solve: r.ans && { rect: 'Same x as ' + pt(mate(r, 0)) + ', same y as ' + pt(mate(r, 1)) + ': ' + pt(r.ans) + '.', mirror: 'Same distance on the other side of the river: ' + pt(r.ans) + '.', cross: 'x from the first point, y from the second: ' + pt(r.ans) + '.', mid: 'The same distance to both towers: ' + pt(r.ans) + '.' }[r.pic], laser: 'In the order of the list, the corners make ' + r.name + '.', tube: r.tube && 'From ' + num(r.tube[0][r.tube[0][0] === r.tube[1][0] ? 1 : 0]) + ' to ' + num(r.tube[1][r.tube[0][0] === r.tube[1][0] ? 1 : 0]) + ' is ' + r.ans + ' units.' }[r.kind]; },
      why: function (G) { var r = G.r; return { sort: 'A minus first means left. A minus second means down.', names: 'I is top right, where both signs are plus. Then turn left: II, III, IV.', flip: 'Start at the top right with I and turn left: II, III, IV.', plot: 'The first number is x: left or right. Only then go up or down.', solve: 'Read x along the flat line first. Then go up or down for y.', laser: r.bow ? 'Follow the list round the edge. Jumping across makes the lines cross.' : 'Check each corner: the first number goes left or right.', tube: 'Count the spaces between the points, not the points.' }[r.kind]; },
      how: function (G) {
        return { sort: ['Look at the two signs on the card.', 'Drag it to that corner of the sky.'], names: ['Start top right with I.', 'Then turn left.'], flip: ['Tap a number to switch its sign.', 'The drone hops over the line.'], plot: ['Fly sideways first, for the first number.', 'Then up or down. Each drone has its own point.'], solve: ['Fly block by block with the arrows.', 'One point finishes the picture.'], laser: ['Start at the first point on the list.', 'Go on in order, and close the shape.'], tube: ['Stretch the tube on the bench.', 'It must reach from one drone to the other.'] }[G.r.kind];
      },
      lesson: function (G) {
        var r = G.r, q, g = r.given, side = function (p) { return (p[0] < 0 ? 'left' : 'right') + ' and ' + (p[1] < 0 ? 'down' : 'up'); };
        if (r.kind === 'sort') return ['The first number is left or right. A minus means left.', 'The second is up or down. A minus means down.', pt(r.pts[0]) + ' goes ' + side(r.pts[0]) + '.'];
        if (r.kind === 'names') return ['Where are both signs plus? Top right. That is I.', 'Now turn left, the way the arrow goes.', 'II, then III, then IV.'];
        if (r.kind === 'flip') return ['I is top right. Turn left: II, III, IV.', 'Quadrant ' + ROMAN[r.ans[0]] + ' is ' + ['', 'right and up', 'left and up', 'left and down', 'right and down'][r.ans[0]] + '.', 'Left needs a minus on x. Down needs a minus on y.'];
        if (r.kind === 'plot') { q = r.plot[0]; return ['Start in the middle. The first number goes sideways.', num(q[0]) + ' means ' + Math.abs(q[0]) + ' to the ' + (q[0] < 0 ? 'left' : 'right') + '.', 'The second number: ' + Math.abs(q[1]) + (q[1] < 0 ? ' down.' : ' up.')]; }
        if (r.kind === 'solve') { q = r.ans; return { rect: ['The sides go straight up and straight across.', 'It stands right ' + (mate(r, 0)[1] > q[1] ? 'below ' : 'above ') + pt(mate(r, 0)) + '. So x is ' + num(q[0]) + '.', 'It is level with ' + pt(mate(r, 1)) + '. So y is ' + num(q[1]) + '.'], mirror: ['The river is the mirror.', pt(g[0]) + ' is ' + Math.abs(r.river === 'x' ? g[0][1] : g[0][0]) + ' away from it.', 'Go just as far on the other side: ' + pt(q) + '.'], cross: ['Take x from the first point: ' + num(q[0]) + '.', 'Take y from the second point: ' + num(q[1]) + '.', 'Go sideways first, then up or down.'], mid: (function () { if (!g[1]) return []; var k = g[0][0] === g[1][0] ? 1 : 0, m = Math.abs(g[1][k] - g[0][k]); return ['Both towers have the same ' + 'xy'.charAt(1 - k) + ': ' + num(q[1 - k]) + '.', 'From ' + num(g[0][k]) + ' to ' + num(g[1][k]) + ' is ' + m + ' steps. Half is ' + m / 2 + '.', m / 2 + ' steps from ' + num(g[0][k]) + ' is ' + num(q[k]) + '.']; })() }[r.pic]; }
        if (r.kind === 'laser') return ['Find the first corner on the list and start there.', 'Always go to the next one. No jumping across.', 'At the end, go back to the start.'];
        var k = r.tube[0][0] === r.tube[1][0] ? 1 : 0; return ['One number is the same in both points.', 'The other goes from ' + num(r.tube[0][k]) + ' to ' + num(r.tube[1][k]) + '. Count the spaces.', 'That is ' + r.ans + ' spaces, so ' + r.ans + ' units.'];
      },
      steps: function (G, slip) {
        var r = G.r, v = slip ? r.trap : r.ans, out = G.gate ? [{ wait: 220 }] : [], walk = function (q, k) { return times(q[0] > 0 ? 'right' : 'left', Math.abs(q[0]) / k).concat(times(q[1] > 0 ? 'up' : 'down', Math.abs(q[1]) / k)); };
        if (r.kind === 'sort' || r.kind === 'names') return out.concat(v.map(function (q, i) { return { drag: 'item' + i, to: 'q' + q }; }));
        if (r.kind === 'flip') { v.forEach(function (q, i) { if (q === 2 || q === 3) out.push({ tap: 'x' + 'AB'[i] }); if (q > 2) out.push({ tap: 'y' + 'AB'[i] }); }); return out; }
        if (r.kind === 'plot') { v = slip ? r.trap : r.plot; return out.concat(walk(v[0], 0.5), [{ tap: 'swap' }], walk(v[1], 0.5)); }
        if (r.kind === 'solve') return out.concat(walk(v, 1));
        if (r.kind === 'laser') { v = slip ? r.trap : r.laser.map(function (q, i) { return i; }); return out.concat(v.concat([v[0]]).map(function (i) { return { tap: 'pt' + i }; })); }
        return out.concat(times('more', v));
      },
      check: function (r, d) { return r.kind === 'sort' || r.kind === 'names' ? d.q.join() === r.ans.join() : r.kind === 'flip' ? r.flip.every(function (q, i) { return quad(d.s[i]) === q[2]; }) : r.kind === 'plot' ? r.plot.every(function (q, i) { return eq(q, d.p[i]); }) : r.kind === 'solve' ? eq(d.p, r.ans) : r.kind === 'laser' ? loop(d.path, r.laser.length) : d.n === r.ans; },
      trap: function (r, d) { return r.kind === 'sort' || r.kind === 'names' ? d.q.join() === r.trap.join() : r.kind === 'flip' ? r.trap.every(function (q, i) { return quad(d.s[i]) === q; }) : r.kind === 'plot' ? r.trap.every(function (q, i) { return eq(q, d.p[i]); }) : r.kind === 'solve' ? eq(d.p, r.trap) : r.kind === 'laser' ? d.path.join() === r.trap.concat([r.trap[0]]).join() : d.n === r.trap; },
      ready: function (r, d) { return r.kind === 'plot' ? !!d.p[0] && !!d.p[1] : d.moved; },
      scene: function (X) { return KIND[X.r.kind](X); }
    });
  });
  // (-3, 2) in plain words: 3 left, 2 up
  function words(q) { return Math.abs(q[0]) + (q[0] < 0 ? ' left, ' : ' right, ') + Math.abs(q[1]) + (q[1] < 0 ? ' down' : ' up'); }
})();
