/* Sidekick game shell: growthcheck. Growth Check, a time-lapse studio (grades 6 to 8). It sits on core.js, look.js, pieces.js.
   A film strip is the graph: one frame for each x, and what grows in the frame is y. Equal steps from frame to frame make a line.
     kind: 'test', rule: [2, 3], look: 'plant'        y = 2x + 3. Grow frames 2 to 4 by the rule, then drop a steel bar (a line) or a rope (it bends) on the tops.
                   rule: 'x2' | 'down2' | 'double'     y = x², y = 16 − x², y = 2ˣ.  name: 'A = s²' shows other letters.   The trap is the other tool.
     kind: 'level', two: [1, 4], real: 9              frames 1 and 2 are filmed. Set frame 3 so the three are in a line: 7. Then the real one shows up at 9. trap: 9
     kind: 'bend', from: 0, to: 12, how: 'any'        shape frames 1 to 3 so the film is NOT a line. how: 'any', 'fast' (steps get bigger), 'slow' (steps get smaller). trap: equal steps
     kind: 'write', look: 'cash', b: 40, m: 25, top: 200, by: [10, 5], every: 'hour', story: '...', trap: [25, 40]    set frame 0, then how much each frame changes. trap: [b, m]
     kind: 'caption', look, b, m, top, unit words: say0: 'dollars to show up', say1: 'dollars for each hour', odd: 'hours of work'    drag two numbers and two meanings to the film. trap: numbers swapped
   looks: plant candle battery rumor cash tank tiles.   Round keys also: teach, ask, why, win, say, hint or hints, tag.
   Game keys: title, emoji, premise, outro, hint or hints, tag, play (false), stars (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, sound = K.sound, nice = K.nice, bad = function (t) { K.fail('growthcheck', t); };
  var REC = '#ff4b3a', LIME = '#a6f069', INK = '#12241c', AMB = '#ffb938';
  var T = K.look('growthcheck', { sound: 'wood|-3', fx: 'zing', host: '🎬', sleek: { bg: ['#07130f', '#1c4536'], acc: REC, acc2: LIME, pattern: 'none', crew: { style: 'curls', gear: 'glasses', skin: '#f0c3a0', hair: '#5a2e1b', top: '#2f7d5b' } }, art: function (p) {
    // the studio at night: two lamps, a long bench of pots, a camera that never sleeps
    var T0 = p.T, y = p.top, s = P.beam(16, 12, 40, T0, 70, '#fff3c4') + P.beam(88, 10, 62, T0, 60, '#bfffd6'), i, leaf = function (x, y0, h, c, d) { return D.path('M' + x + ' ' + y0 + 'q' + d * 1.5 + ' ' + -h * 0.6 + ' ' + d * 4 + ' ' + -h, 'none', 'stroke="' + c + '" stroke-width="1.100"') + D.path('M' + (x + d * 1.6) + ' ' + (y0 - h * 0.55) + 'q' + d * 5 + ' -3 ' + d * 6 + ' 1.600q' + -d * 3.6 + ' 2.400 ' + -d * 6 + ' -1.600z', c) + D.path('M' + (x + d * 4) + ' ' + (y0 - h) + 'q' + d * 3.4 + ' -3.600 ' + d * 5.4 + ' -.6q' + -d * 2.4 + ' 2.800 ' + -d * 5.4 + ' .6z', P.light(c, 0.12)); };
    s += D.line(16, 0, 16, 8, '#3a5a4c', 0.8) + D.path('M9.500 13q1.500 -7 6.500 -7t6.500 7z', '#2c4a3e') + D.oval(16, 13, 6.5, 1.3, '#fff3c4') + D.line(88, 0, 88, 7, '#3a5a4c', 0.8) + D.path('M81.500 12q1.500 -7 6.500 -7t6.500 7z', '#2c4a3e') + D.oval(88, 12, 6.5, 1.3, '#d9ffe6');
    s += leaf(2, y + 8, 16, '#235c44', 1) + leaf(0, y + 10, 9, '#2f7a58', 1) + leaf(99, y + 9, 15, '#235c44', -1) + leaf(101, y + 11, 8, '#2f7a58', -1);
    s += D.rect(0, T0 - 9, 100, 9, '#3b2a1c') + D.rect(0, T0 - 9, 100, 1.2, '#7a5636') + D.line(0, T0 - 4.6, 100, T0 - 4.6, 'rgba(0,0,0,.25)', 0.3);
    for (i = 0; i < 4; i++) { var x = [7, 17, 27, 36][i], q = [1, 0.8, 1.1, 0.7][i]; s += D.path('M' + (x - 2.6 * q) + ' ' + (T0 - 9 - 4.2 * q) + 'h' + 5.2 * q + 'l-.8 ' + 4.2 * q + 'h-' + (5.2 * q - 1.6) + 'z', ['#c46a45', '#5b8f7a', '#b98a4d', '#8c5a7d'][i]) + D.path('M' + x + ' ' + (T0 - 9 - 4 * q) + 'q-3 -2 -3.200 -5M' + x + ' ' + (T0 - 9 - 4 * q) + 'q.4 -3 0 -6M' + x + ' ' + (T0 - 9 - 4 * q) + 'q3 -2 3.400 -4.600', 'none', 'stroke="' + ['#4fae6d', '#83cf6a', '#3f9c74', '#6bbf5a'][i] + '" stroke-width="1.200"'); }
    return s;
  } });

  /* ---------------------------------------------------------------- pictures */
  // the thing in the frame, standing on (x, y), h tall in stage units. n: how many units it is worth
  var thing = function (look, x, y, h, w, n, calm) {
    var s = '', i, g, u; if (h < 0.2) return look === 'battery' ? D.rect(x - w * 0.32, y - 1, w * 0.64, 1, '#c9d6cf', 0.4) : D.oval(x, y - 0.3, w * 0.24, 0.6, 'rgba(18,36,28,.25)');
    if (look === 'candle') { g = P.grad(['#fff7e3', '#ffd9a0', '#f2b56a'], 'flat'); return g.def + D.rect(x - w * 0.22, y - h, w * 0.44, h, g.url, 1) + D.path('M' + (x - w * 0.22) + ' ' + (y - h + 1) + 'q' + w * 0.06 + ' 2.600 ' + w * 0.12 + ' .4', '#fff7e3') + D.line(x, y - h, x, y - h - 1.4, '#5b4632', 0.5) + '<path class="k-glow" d="M' + x + ' ' + (y - h - 5.4) + 'q2.200 2.800 0 4.600q-2.200 -1.800 0 -4.600z" fill="#ff9d2e"/>' + D.oval(x, y - h - 1.9, 0.6, 0.9, '#fff3b0'); }
    if (look === 'battery') return D.rect(x - w * 0.32, y - h, w * 0.64, h, calm > 0.5 ? '#4fcf6b' : calm > 0.22 ? '#ffb938' : '#ff5a4a', 0.8) + D.rect(x - w * 0.32 + 0.8, y - h + 0.7, 1, Math.max(0, h - 1.4), '#ffffff', 0.4, 'opacity=".45"');
    if (look === 'tank') { g = P.grad(['#8fe3ff', '#38a9e6', '#1d79c4']); return g.def + D.rect(x - w * 0.36, y - h, w * 0.72, h, g.url, 0.6) + D.path('M' + (x - w * 0.36) + ' ' + (y - h) + 'q' + w * 0.18 + ' -1.200 ' + w * 0.36 + ' 0t' + w * 0.36 + ' 0', 'none', 'stroke="#e6f9ff" stroke-width=".7"'); }
    if (look === 'cash') { var m = Math.max(1, Math.round(h / 1.9)); u = h / m; for (i = 0; i < m; i++) s += D.rect(x - w * 0.32, y - (i + 1) * u + 0.15, w * 0.64, u - 0.2, i % 2 ? '#ffd45c' : '#f5b72e', 0.7, 'stroke="#c98a12" stroke-width=".2"'); return s; }
    if (look === 'rumor') { u = h / n; for (i = 0; i < n; i++) { var c = ['#ff8a5c', '#5bb8ff', '#ffd23f', '#b58cff', '#58d6a1'][(i * 3 + Math.round(x)) % 5], q = Math.min(u * 0.46, 1.9), cy = y - (i + 0.5) * u; s += D.circ(x, cy, q, c) + D.circ(x - q * 0.35, cy - q * 0.1, q * 0.14, INK) + D.circ(x + q * 0.35, cy - q * 0.1, q * 0.14, INK) + D.oval(x, cy + q * 0.42, q * 0.26, q * 0.3, INK); } return s; }
    if (look === 'tiles') { u = h / n; for (i = 0; i < n; i++) s += D.rect(x - Math.min(2.4, w * 0.2), y - (i + 1) * u + 0.15, Math.min(4.8, w * 0.4), u - 0.3, i % 2 ? '#7bb8ff' : '#4b93f0', 0.4); return s; }
    // a plant: a stem, a pair of leaves now and then, a flower on top
    s = D.path('M' + x + ' ' + y + 'q' + (h > 8 ? 1 : 0.4) + ' ' + -h / 2 + ' 0 ' + -h, 'none', 'stroke="#3f9c4c" stroke-width="1.300"'); for (i = 3; i < h - 2; i += 5) s += D.path('M' + x + ' ' + (y - i) + 'q-' + w * 0.16 + ' -2.800 -' + w * 0.3 + ' -1.200q' + w * 0.08 + ' 2 ' + w * 0.3 + ' 1.200z', '#55b85a') + D.path('M' + x + ' ' + (y - i - 1.6) + 'q' + w * 0.16 + ' -2.800 ' + w * 0.3 + ' -1.200q-' + w * 0.08 + ' 2 -' + w * 0.3 + ' 1.200z', '#6fcb62');
    return s + (h > 5 ? [0, 72, 144, 216, 288].map(function (a) { return '<ellipse cx="' + x + '" cy="' + (y - h - 1.5) + '" rx=".95" ry="1.500" fill="#ff7aa8" transform="rotate(' + a + ' ' + x + ' ' + (y - h) + ')"/>'; }).join('') + D.circ(x, y - h, 1, '#ffd23f') : D.path('M' + x + ' ' + (y - h) + 'q-2 -1.600 -2.600 0q1.200 1.200 2.600 0q2 -1.600 2.600 0q-1.200 1.200 -2.600 0z', '#6fcb62'));
  };
  // Kevin, the plant in the corner. He starts as a sprout and ends as a star
  var kevin = function (x, y, n) {
    var s = D.path('M' + (x - 3.4) + ' ' + (y - 4.4) + 'h6.800l-1 4.400h-4.800z', '#c46a45') + D.rect(x - 3.8, y - 5.2, 7.6, 1.4, '#d98058', 0.5), leaf = function (a, l) { return '<path d="M0 0q-1.300 -' + l * 0.6 + ' 0 -' + l + 'q1.300 ' + l * 0.4 + ' 0 ' + l + 'z" fill="#5fc46a" stroke="#3f9c4c" stroke-width=".3" transform="translate(' + x + ' ' + (y - 5) + ') rotate(' + a + ')"/>'; };
    [0, -40, 40, -72, 72].slice(0, Math.max(1, Math.min(5, n + 1))).forEach(function (a, i) { s += leaf(a, 4.4 + Math.min(n, 3) * 0.8 - i * 0.3); }); s += D.circ(x - 1.1, y - 2.6, 0.42, '#1b1210') + D.circ(x + 1.1, y - 2.6, 0.42, '#1b1210') + D.path('M' + (x - 0.7) + ' ' + (y - 1.5) + 'q.7 .6 1.400 0', 'none', 'stroke="#1b1210" stroke-width=".3"');
    if (n > 2) s += D.rect(x - 2.2, y - 3.3, 1.9, 1.3, '#0b0f0d', 0.4) + D.rect(x + 0.3, y - 3.3, 1.9, 1.3, '#0b0f0d', 0.4) + D.line(x - 2.2, y - 3.1, x + 2.2, y - 3.1, '#0b0f0d', 0.4); if (n > 4) s += D.pic('🏆', x - 8, y - 3.6, 7.4); return s;
  };
  var go = function (X, ms, step, then) { if (fx.calm || !window.requestAnimationFrame) { step(1); if (then) then(); return; } var t0 = 0, f = function (t) { if (!X.stage.el.isConnected) return; t0 = t0 || t; var k = Math.min(1, (t - t0) / ms); step(k); if (k < 1) window.requestAnimationFrame(f); else if (then) then(); }; window.requestAnimationFrame(f); };
  var neg = function (v) { return String(v).replace('-', '−'); }, sg = function (v) { return (v < 0 ? '−' : '+') + Math.abs(v); };
  var up = function (id, n) { return n > 20 ? [{ tap: id, times: 20 }].concat(up(id, n - 20)) : n > 0 ? [{ tap: id, times: n }] : []; }, walk = function (less, more, by) { by = Math.round(by); return up(by > 0 ? more : less, Math.abs(by)); };
  var keys = function (X, list) { var n = list.length, w = (96 - (n - 1) * 1.6) / n; list.forEach(function (k, i) { X.key(k[0], k[1], 2 + w / 2 + i * (w + 1.6), w, false, k[2], k[3], n > 4 ? 3.6 : 4.1, 107); }); return function (i) { return [2 + w / 2 + i * (w + 1.6) + 2, 114]; }; };
  var toolKey = function (rope, on) { return K.tile('<span style="display:grid;justify-items:center;gap:.5cqw"><svg viewBox="0 0 20 7" style="width:17cqw;height:5.600cqw;display:block">' + (rope ? '<path d="M1.500 5.500q3 .6 6 -1t10.500 -3" fill="none" stroke="#8a5a2b" stroke-width="2.200" stroke-linecap="round"/><path d="M1.500 5.500q3 .6 6 -1t10.500 -3" fill="none" stroke="#e6b877" stroke-width="1.200" stroke-dasharray="1.200 .8" stroke-linecap="round"/>' : '<path d="M1.800 5.300L18.200 1.700" stroke="#5b6b74" stroke-width="2.800" stroke-linecap="round"/><path d="M1.800 4.800L18.200 1.200" stroke="#eef6f9" stroke-width=".9" stroke-linecap="round"/>') + '</svg><span>' + (rope ? 'rope' : 'steel bar') + '</span></span>', on, 3.4); };
  var line = function (m, b) { return 'y = ' + (m ? (m === 1 ? '' : m === -1 ? '−' : neg(m)) + 'x' + (b ? (b > 0 ? ' + ' : ' − ') + Math.abs(b) : '') : neg(b)); };
  var tag = function (x, y, t, c, size, ink) { size = size || 3.5; var w = String(t).length * size * 0.57 + 2.6; x = Math.max(w / 2 + 1.5, Math.min(98.5 - w / 2, x)); return D.rect(x - w / 2, y - size * 0.95, w, size * 1.72, c, size * 0.5) + K.txt(x, y + size * 0.27, t, size, ink || '#ffffff'); };
  // the film strip. n frames, a ground line at yb, top units high, u stage units for one
  var film = function (n, yb, top, u, look) {
    var W = 94 / n, F = { W: W, u: u, X: function (i) { return 3 + (i + 0.5) * W; }, Y: function (v) { return yb - v * u; }, yb: yb }, y0 = yb - top * u;
    F.at = function (px) { return Math.max(0, Math.min(n - 1, Math.floor((px - 3) / W))); };
    F.base = function (names, lit) {
      var g = P.grad(['#dff3f5', '#eefbea', '#d7efcf']), s = g.def + D.rect(1, y0 - 7.4, 98, yb - y0 + 17.6, '#050b09', 1.6), i, x; for (x = 3; x < 97; x += 4.7) s += D.rect(x, y0 - 6.2, 2.4, 1.9, '#3f5a4e', 0.5) + D.rect(x, yb + 7, 2.4, 1.9, '#3f5a4e', 0.5);
      for (i = 0; i < n; i++) s += D.rect(3 + i * W + 0.5, y0 - 3.2, W - 1, yb - y0 + 5, g.url, 1, lit === i ? 'stroke="' + AMB + '" stroke-width="1.200"' : '') + K.txt(F.X(i), yb + 5.4, (names || function (k) { return (k ? '' : 'x = ') + k; })(i), 3.5, '#dff5e4'); return s;
    };
    // one frame: the thing, its height, and a dot on its top (the point of the graph)
    F.shot = function (i, v, o) { o = o || {}; var c = (look === 'battery' ? D.rect(F.X(i) - W * 0.32 - 0.5, F.Y(top) - 0.5, W * 0.64 + 1, top * u + 1, 'none', 1.2, 'stroke="#8ba398" stroke-width=".5"') : ''); return '<g ' + (o.dim ? 'opacity=".42"' : '') + '>' + c + thing(look, F.X(i), yb, v * u, W, Math.max(1, Math.round(v)), v / top) + '</g>' + (o.dot === false ? '' : D.circ(F.X(i), F.Y(v), 1.15, '#ffffff', 'stroke="' + REC + '" stroke-width=".8"')) + (o.t === false ? '' : D.text(F.X(i) + (look === 'candle' ? W * 0.3 : 0), F.Y(v) - (v * u > top * u - 5 ? -5.4 : 2.6), o.t == null ? neg(v) : o.t, W > 14 ? 4.2 : 3.4, INK, 'middle', '#f3fbf0')); };
    return F;
  };
  // a pull tab on the top of a thing: drag here
  var pull = function (x, y, w, c) { return D.rect(x - w / 2, y - 0.9, w, 1.8, c, 0.9, 'stroke="#ffffff" stroke-width=".4"') + D.circ(x + w / 2, y, 2.5, c, 'stroke="#ffffff" stroke-width=".5"') + D.path('M' + (x + w / 2 - 0.9) + ' ' + (y - 0.6) + 'l.9 -.9 .9 .9M' + (x + w / 2 - 0.9) + ' ' + (y + 0.6) + 'l.9 .9 .9 -.9', 'none', 'stroke="#ffffff" stroke-width=".6"'); };
  var M = {}, RULE = { x2: [function (x) { return x * x; }, 'y = x²', 'x²'], down2: [function (x) { return 16 - x * x; }, 'y = 16 − x²', 'x²'], double: [function (x) { return Math.pow(2, x); }, 'y = 2ˣ', '2ˣ'] };
  var isLine = function (h) { for (var i = 2; i < h.length; i++) if (Math.abs(h[i] - h[i - 1] - (h[1] - h[0])) > 1e-9) return false; return true; }, steps = function (h) { return h.slice(1).map(function (v, i) { return v - h[i]; }); };

  /* 1. grow the film by the rule, then try the steel bar */
  M.test = {
    read: function (o, name) { var l = Array.isArray(o.rule), R = l ? null : RULE[o.rule], f, i, h = []; if (!l && !R) bad(name + ' needs `rule`: [slope, start], "x2", "down2" or "double"'); f = l ? function (x) { return o.rule[0] * x + o.rule[1]; } : R[0]; for (i = 0; i < 5; i++) h.push(f(i)); if (h.some(function (v) { return v < 0 || v > 16 || v % 1; })) bad(name + ': every frame must be a whole number from 0 to 16, got ' + h.join(', ')); return { h: h, flat: isLine(h), look: o.look || 'plant', text: o.name || (l ? line(o.rule[0], o.rule[1]) : R[1]), m: l ? o.rule : null, id: l ? 'line' : o.rule }; },
    data: function (r, G) { var d = { h: [r.h[0], r.h[1], r.h[1], r.h[1], r.h[1]], v: 0, sel: 2 }; if (G.demo) { d.h[2] = r.h[2]; d.sel = 3; } return d; }, action: 'Drop it', say: function () { return 'Pull each frame to the height the rule gives. Then pick the bar or the rope.'; },
    ask: function (r) { return 'Film ' + r.text + '. Then: does a steel bar lie flat on every top?'; },
    win: function (r) { var s = steps(r.h).map(sg).join(', '); return r.flat ? 'Every step is ' + sg(r.h[1] - r.h[0]) + '. Equal steps make a line, so the rule is linear.' : 'The steps are ' + s + '. They keep changing, so it is not linear.'; },
    why: function (r) { return r.flat ? 'Look at the steps. They are all the same, so it is a line.' : 'Look at the steps. They keep changing, so no straight bar can touch every top.'; },
    lesson: function (r) { var s = steps(r.h); return ['Put each x in the rule: ' + [2, 3, 4].map(function (x) { return 'x = ' + x + ' gives ' + r.h[x]; }).join(', ') + '.', 'Now look from frame to frame: ' + s.map(sg).join(', ') + '.', r.flat ? 'Always the same step. That is a line, so the bar fits.' : 'The step keeps changing. It bends, so take the rope.']; },
    steps: function (r, slip, G) { var out = []; if (!slip) (G.demo ? [3, 4] : [2, 3, 4]).forEach(function (i) { out.push({ drag: 'f' + i, toXY: [3 + (i + 0.5) * 18.8, 95.4 - (r.h[i] - r.h[1]) * 2.75] }); }); return out.concat([{ tap: r.flat !== !!slip ? 'bar' : 'rope' }]); },
    check: function (r, d) { return d.v === (r.flat ? 1 : 2) && r.h.every(function (v, i) { return d.h[i] === v; }); }, trap: function (r, d) { return !!d.v && d.v !== (r.flat ? 1 : 2); }, ready: function (r, d) { return d.v > 0; },
    scene: function (X, r, d, st) {
      var F = film(5, 88, 16, 2.75, r.look), fall = -1, roll = -1, live = function () { return X.started() && !X.won(); }, put = function (i, v) { d.h[i] = v; d.sel = i; d.moved = true; fall = -1; };
      // the foot of a frame: a tap picks it, and a pull from there lifts it
      [2, 3, 4].forEach(function (i) {
        var el = K.hot(X, 'f' + i, F.X(i), 95.4, F.W - 1, 9.8, 'Frame ' + i, function () { d.sel = i; sound('tick'); }, 9).el, hold = null; el.style.touchAction = 'none';
        el.addEventListener('pointerdown', function (e) { if (!live() || st.locked) return; hold = { y: st.toUnits(e.clientX, e.clientY).y, v: d.h[i] }; try { el.setPointerCapture(e.pointerId); } catch (x) { /* the hand of an example */ } });
        el.addEventListener('pointermove', function (e) { if (!hold) return; var v = Math.max(0, Math.min(16, Math.round(hold.v + (hold.y - st.toUnits(e.clientX, e.clientY).y) / 2.75))); if (v === d.h[i]) return; put(i, v); X.wave += 1; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); });
        ['pointerup', 'pointercancel'].forEach(function (t) { el.addEventListener(t, function () { hold = null; }); });
      });
      var at = keys(X, [['low', 'shorter', 'One shorter', function () { if (d.h[d.sel] < 1) { sound('no'); return; } put(d.sel, d.h[d.sel] - 1); sound('tick'); }], ['high', 'taller', 'One taller', function () { if (d.h[d.sel] > 15) { sound('no'); return; } put(d.sel, d.h[d.sel] + 1); sound('pop'); }], ['bar', 'steel bar', 'Drop a straight steel bar on the tops', function () { d.v = 1; d.moved = true; fall = -1; sound('ding'); }], ['rope', 'rope', 'Lay a rope on the tops', function () { d.v = 2; d.moved = true; fall = -1; sound('ding'); }]]);
      K.touch(st, { x: 3 + 2 * F.W, y: 38, w: 3 * F.W, h: 52, z: 8, on: live, start: function (p) { d.sel = Math.max(2, F.at(p[0])); }, value: function () { return d.h[d.sel]; }, want: function (x, y) { return Math.max(0, Math.min(16, Math.round((88 - y) / 2.75))); }, set: function (v) { put(d.sel, v); sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
      // where the tool lies. The bar rests on its two highest points; the rope follows every top
      var tool = function (k) {
        var y = function (i) { return F.Y(d.h[i]) - 1.4; }, off = (1 - k) * -16, s = '', i; if (d.v === 1) {
          var a = y(0), b = y(4), lift = 0; for (i = 1; i < 4; i++) lift = Math.max(lift, a + (b - a) * i / 4 - y(i)); a -= lift; b -= lift; if (k >= 1 && !isLine(d.h)) { var pts = [[F.X(0), a]]; pts.push([F.X(4), b]); for (i = 4; i >= 0; i--) pts.push([F.X(i), y(i)]); s += D.poly(pts, AMB, 'opacity=".5"') + tag(F.X(2), (a + b) / 2 + (y(2) - (a + b) / 2) * 0.5, 'daylight', '#7a4b00', 3.5); }
          return s + D.line(F.X(0) - 5, a + off - (b - a) / (4 * F.W) * 5, F.X(4) + 5, b + off + (b - a) / (4 * F.W) * 5, '#5b6b74', 2.4) + D.line(F.X(0) - 5, a + off - (b - a) / (4 * F.W) * 5 - 0.5, F.X(4) + 5, b + off + (b - a) / (4 * F.W) * 5 - 0.5, '#e8f1f5', 0.7); }
        var p = 'M' + (F.X(0) - 4) + ' ' + (y(0) + off + 1); for (i = 0; i < 5; i++) p += 'L' + F.X(i) + ' ' + (y(i) + off); p += 'l4 1'; return D.path(p, 'none', 'stroke="#8a5a2b" stroke-width="2"') + D.path(p, 'none', 'stroke="#e6b877" stroke-width="1.100" stroke-dasharray="1.200 .8"');
      };
      return {
        draw: function () {
          var won = X.won(), show = X.teach >= 1 || X.help || won, s = F.base(null, won ? -1 : d.sel), i, q = steps(d.h); s += D.rect(20, 25.6, 60, 8.6, '#ffffff', 2.2) + K.txt(50, 31.8, r.text, 5.4, INK);
          for (i = 0; i < 5; i++) s += F.shot(i, d.h[i], { dim: !won && i > 1 && d.h[i] === r.h[1] && d.sel !== i && r.h[i] !== r.h[1] });
          if (show) for (i = 0; i < 4; i++) if (i < 1 || d.h[i + 1] !== r.h[1] || r.h[i + 1] === r.h[1]) s += tag(3 + (i + 1) * F.W, 92.4, sg(q[i]), '#1f6b4a', 3.5);
          st.sprites.bar.set({ html: toolKey(false, d.v === 1), w: 22.8, h: 12 }); st.sprites.rope.set({ html: toolKey(true, d.v === 2), w: 22.8, h: 12 });
          if (!won && fall < 0) s += pull(F.X(d.sel), F.Y(d.h[d.sel]), F.W * 0.56, REC);
          if (d.v) s += tool(fall < 0 ? 0.35 : fall); if (roll >= 0) { var k = roll * 4, a = Math.min(3, Math.floor(k)), z = k - a; s += D.circ(F.X(a) + F.W * z, F.Y(d.h[a] + (d.h[a + 1] - d.h[a]) * z) - 5, 2.4, REC, 'stroke="#ffffff" stroke-width=".6"'); } return s;
        },
        point: function () { for (var i = 2; i < 5; i++) if (d.h[i] !== r.h[i]) return d.sel !== i ? [F.X(i) + 2, 99] : at(d.h[i] < r.h[i] ? 1 : 0); return d.v === (r.flat ? 1 : 2) ? null : at(r.flat ? 2 : 3); },
        miss: function () { var w = [2, 3, 4].filter(function (i) { return d.h[i] !== r.h[i]; })[0]; go(X, 360, function (k) { fall = k * k; X.draw(); }, function () { fall = 1; sound('chop'); fx.shake(st, 1.2); X.draw(); }); X.say(d.v === 1 && !r.flat ? (w ? 'You picked the bar. First finish frame ' + w + ', then look for daylight.' : 'Clank. Daylight under the bar. It cannot touch every top.') : d.v === 2 && r.flat ? (w ? 'First finish frame ' + w + '. Then look at the steps.' : 'That rope has no bend in it at all. The bar fits.') : 'Right tool, but frame ' + w + ' does not follow the rule yet.'); X.later(5200, function () { fall = -1; X.say(X.askFor()); }); },
        show: function (paint, then) { go(X, 420, function (k) { fall = k * k; paint(); }, function () { fall = 1; sound('chop'); fx.shake(st, 0.8); fx.boom(st, 'spark', 50, 55, { n: 24, colors: [AMB, '#ffffff'] }); go(X, 1300, function (k) { roll = k; paint(); }, function () { roll = -1; paint(); then(); }); }); }
      };
    }
  };

  /* 2. where would it be if it were a line? And: make one that is not */
  M.level = {
    read: function (o, name) { var t = o.two, y; if (!Array.isArray(t) || t.length !== 2) bad(name + ' needs `two`, the heights of frames 1 and 2'); y = 2 * t[1] - t[0]; if (!(y >= 0 && y <= 16) || !(o.real % 1 === 0) || o.real === y || o.real > 16) bad(name + ' needs a `real` height that is not ' + y); return { two: t, y: y, real: o.real, look: o.look || 'rumor' }; },
    data: function (r) { return { h: [r.two[1]] }; }, action: 'Show the real one', say: function () { return 'Frame 3 got lost. Set it where a straight line would put it.'; }, ask: function () { return 'If this were a line, how tall would frame 3 be?'; },
    win: function (r) { return 'A line needs ' + sg(r.two[1] - r.two[0]) + ' again: ' + r.y + '. The real one is ' + r.real + ', so (1, ' + r.two[0] + '), (2, ' + r.two[1] + '), (3, ' + r.real + ') is not a line.'; }, why: function (r) { return 'From 1 to 2 it went ' + sg(r.two[1] - r.two[0]) + '. A line does the same step again.'; },
    lesson: function (r) { var s = r.two[1] - r.two[0]; return ['From frame 1 to frame 2 it goes from ' + r.two[0] + ' to ' + r.two[1] + '. That step is ' + sg(s) + '.', 'A line never changes its step. So do ' + sg(s) + ' once more.', r.two[1] + ' + ' + s + ' = ' + r.y + '. Frame 3 goes there.']; },
    steps: function (r, slip) { return walk('low', 'high', (slip ? r.real : r.y) - r.two[1]); }, check: function (r, d) { return d.h[0] === r.y; }, trap: function (r, d) { return d.h[0] === r.real; },
    scene: function (X, r, d, st) {
      var F = film(3, 88, 16, 2.75, r.look), seen = 0, mv = function (dv) { return function () { var v = d.h[0] + dv; if (v < 0 || v > 16) { sound('no'); return; } d.h[0] = v; d.moved = true; sound(dv > 0 ? 'pop' : 'tick'); }; }, at = keys(X, [['low', 'shorter', 'Frame 3 one shorter', mv(-1)], ['high', 'taller', 'Frame 3 one taller', mv(1)]]);
      K.touch(st, { x: 3 + 2 * F.W, y: 36, w: F.W, h: 56, z: 8, on: function () { return X.started() && !X.won(); }, value: function () { return d.h[0]; }, want: function (x, y) { return Math.max(0, Math.min(16, Math.round((88 - y) / 2.75))); }, inc: 'high', dec: 'low' });
      return {
        draw: function () {
          var show = X.teach >= 1 || X.help || X.won(), s = F.base(function (i) { return 'x = ' + (i + 1); }, X.won() ? -1 : 2) + F.shot(0, r.two[0]) + F.shot(1, r.two[1]) + F.shot(2, d.h[0], { dim: seen > 0 }), sl = (r.two[1] - r.two[0]) * F.u / F.W;
          if (show) s += D.line(F.X(0) - 8, F.Y(r.two[0]) + sl * 8, F.X(1), F.Y(r.two[1]), REC, 0.9) + D.line(F.X(1), F.Y(r.two[1]), F.X(2) + 8, F.Y(d.h[0]) - (d.h[0] - r.two[1]) * F.u / F.W * 8, REC, 0.8, 'stroke-dasharray="2 1.600"') + tag(3 + F.W, 92.4, sg(r.two[1] - r.two[0]), '#1f6b4a', 4) + tag(3 + 2 * F.W, 92.4, sg(d.h[0] - r.two[1]), '#1f6b4a', 4);
          if (!X.won()) s += pull(F.X(2), F.Y(d.h[0]), F.W * 0.4, REC);
          if (seen) s += D.line(F.X(0) - 8, F.Y(r.two[0]) + sl * 8, F.X(2) + 8, F.Y(r.y) - sl * 8, REC, 1) + '<g opacity="' + seen + '">' + thing(r.look, F.X(2) - 8, 88, r.real * F.u * seen, F.W * 0.7, r.real, 1) + D.circ(F.X(2) - 8, F.Y(r.real * seen), 1.5, AMB, 'stroke="#7a4b00" stroke-width=".7"') + tag(F.X(2) - 8, F.Y(r.real * seen) - 5, 'real: ' + r.real, '#7a4b00', 3.6) + '</g>';
          return s + tag(50, 30.4, 'What if it were a line?', '#0f2a20', 4.2, LIME);
        },
        point: function () { return d.h[0] === r.y ? null : at(d.h[0] < r.y ? 1 : 0); },
        miss: function () { X.say(d.h[0] === r.real ? 'That is the real one. It bends. Where would a line go?' : 'The steps are ' + sg(r.two[1] - r.two[0]) + ' and ' + sg(d.h[0] - r.two[1]) + '. A line repeats its step.'); fx.shake(st, 1); X.later(4800, function () { X.say(X.askFor()); }); },
        show: function (paint, then) { X.sk.after(fx.calm ? 5 : 500, function () { sound('chop'); fx.flash(st, 'rgba(255,255,255,.8)'); go(X, 900, function (k) { seen = Math.max(0.01, k); paint(); }, function () { seen = 1; fx.boom(st, 'ring', F.X(2), F.Y(r.real), { colors: [AMB] }); paint(); then(); }); }); paint(); }
      };
    }
  };
  var HOW = { any: function () { return true; }, fast: function (q) { return Math.abs(q[1]) > Math.abs(q[0]) && Math.abs(q[2]) > Math.abs(q[1]) && Math.abs(q[3]) > Math.abs(q[2]); }, slow: function (q) { return Math.abs(q[1]) < Math.abs(q[0]) && Math.abs(q[2]) < Math.abs(q[1]) && Math.abs(q[3]) < Math.abs(q[2]); } };
  M.bend = {
    read: function (o, name) { var a = o.from, b = o.to, one = (b - a) / 4, w = o.how || 'any', big = Math.abs(b - a), q, i, h = [a]; if (!(a % 1 === 0) || !(b % 1 === 0) || a < 0 || b < 0 || a > 16 || b > 16 || !one || one % 1 || !HOW[w] || big < 10) bad(name + ' needs `from` and `to` (0 to 16) that are 12 or 16 apart, and `how`: any, fast or slow'); q = [1, 2, 3, big - 6]; if (w === 'slow') q.reverse(); for (i = 0; i < 4; i++) h.push(h[i] + (b > a ? q[i] : -q[i])); return { a: a, b: b, dir: b > a ? 1 : -1, how: w, good: h, flat: [a, a + one, a + 2 * one, a + 3 * one, b], look: o.look || 'rumor', order: o.order }; },
    data: function (r) { return { h: [r.a, r.a, r.a, r.a, r.b], sel: 1 }; }, action: 'Roll film', say: function () { return 'Sweep a finger over frames 1, 2 and 3 to shape them.'; },
    ask: function (r) { return r.order || (r.dir > 0 ? 'Grow' : 'Shrink') + ' in every frame, ' + { any: 'but do not make a line', fast: 'slowly first, then faster and faster', slow: 'fast first, then slower and slower' }[r.how] + '.'; },
    win: function (r) { return { any: 'The steps are not all equal, so it is not a line. You just made a nonlinear function.', fast: 'Bigger and bigger steps: the graph bends. That is nonlinear.', slow: 'Smaller and smaller steps: the graph bends. That is nonlinear.' }[r.how]; }, why: function (r) { return 'Four equal steps of ' + Math.abs(r.flat[1] - r.flat[0]) + ' make a line. Change the steps.'; },
    lesson: function (r) { var q = steps(r.good).map(sg).join(', '); return ['From ' + r.a + ' to ' + r.b + ' in 4 equal steps is ' + sg(r.flat[1] - r.flat[0]) + ' each time. That is a line.', 'We want a bend. So the steps must change.', 'Try ' + q + '. It still gets to ' + r.b + ', but it bends.']; },
    steps: function (r, slip) { var out = []; [1, 2, 3].forEach(function (i) { out.push({ tap: 'f' + i }); out = out.concat(walk('low', 'high', (slip ? r.flat : r.good)[i] - r.a)); }); return out; },
    check: function (r, d) { var q = steps(d.h); return q.every(function (v) { return v * r.dir > 0; }) && !isLine(d.h) && HOW[r.how](q); }, trap: function (r, d) { return r.flat.every(function (v, i) { return d.h[i] === v; }); },
    scene: function (X, r, d, st) {
      var F = film(5, 88, 16, 2.75, r.look), play = -1, put = function (i, v) { d.h[i] = v; d.sel = i; d.moved = true; };
      [1, 2, 3].forEach(function (i) { K.hot(X, 'f' + i, F.X(i), 95.4, F.W - 1, 9.8, 'Frame ' + i, function () { d.sel = i; sound('tick'); }, 9); });
      var at = keys(X, [['low', 'shorter', 'One shorter', function () { if (d.h[d.sel] < 1) { sound('no'); return; } put(d.sel, d.h[d.sel] - 1); sound('tick'); }], ['high', 'taller', 'One taller', function () { if (d.h[d.sel] > 15) { sound('no'); return; } put(d.sel, d.h[d.sel] + 1); sound('pop'); }]]);
      // sketching: the finger sets whatever frame it is over
      K.touch(st, { x: 3 + F.W, y: 38, w: 3 * F.W, h: 52, z: 8, on: function () { return X.started() && !X.won(); }, value: function () { return d.sel * 100 + d.h[d.sel]; }, want: function (x, y) { return Math.max(1, Math.min(3, F.at(x))) * 100 + Math.max(0, Math.min(16, Math.round((88 - y) / 2.75))); }, set: function (v) { put(Math.floor(v / 100), v % 100); sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
      return {
        draw: function () {
          var won = X.won(), q = steps(d.h), s = F.base(null, won ? (play >= 0 ? Math.floor(play) : -1) : d.sel), i, k = 0, flat = isLine(d.h), p = 'M'; for (i = 0; i < 5; i++) { if (play < 0 || i <= play) s += F.shot(i, d.h[i]); p += (i ? 'L' : '') + F.X(i) + ' ' + F.Y(d.h[i]); }
          s += D.path(p, 'none', 'stroke="' + REC + '" stroke-width=".8" ' + (won ? '' : 'stroke-dasharray="2 1.400"') + ' opacity=".9"'); for (i = 0; i < 4; i++) s += tag(3 + (i + 1) * F.W, 92.4, sg(q[i]), q[i] * r.dir > 0 ? '#1f6b4a' : '#a23a2c', 3.5); if (!won) s += pull(F.X(d.sel), F.Y(d.h[d.sel]), F.W * 0.56, REC);
          var note = flat ? 'equal steps: a line' : q.every(function (v) { return v * r.dir > 0; }) ? 'the steps change: it bends' : 'every frame must ' + (r.dir > 0 ? 'grow' : 'shrink'); return s + tag(50, 30.4, note, '#0f2a20', 4, flat ? AMB : LIME);
        },
        point: function () { var q = steps(d.h); if (M.bend.check(r, d)) return null; for (var i = 1; i < 4; i++) if (d.h[i] !== r.good[i]) return d.sel !== i ? [F.X(i) + 2, 99] : at(d.h[i] < r.good[i] ? 1 : 0); return q ? null : null; },
        miss: function () { var q = steps(d.h), dull = q.filter(function (v) { return v * r.dir <= 0; }).length; X.say(dull ? 'One step goes nowhere, or back. Every frame must ' + (r.dir > 0 ? 'grow.' : 'shrink.') : isLine(d.h) ? 'Every step is ' + sg(q[0]) + '. The audience fell asleep. That is a line.' : r.how === 'fast' ? 'It bends, but each step must be bigger than the one before.' : 'It bends, but each step must be smaller than the one before.'); fx.shake(st, 1); X.later(5000, function () { X.say(X.askFor()); }); },
        show: function (paint, then) { var was = -1; play = 0; go(X, 2000, function (k) { play = Math.min(4, k * 5); if (Math.floor(play) !== was) { was = Math.floor(play); sound('tick'); fx.boom(st, 'spark', F.X(was), F.Y(d.h[was]), { n: 12, colors: [AMB, '#ffffff'] }); } paint(); }, function () { play = -1; sound('toot'); paint(); then(); }); }
      };
    }
  };

  /* 3. from a story to a rule: frame 0 is the start, one more frame is one more change */
  var story = function (o, name) { var t = o.top; if (!(o.b >= 0) || !o.m || !(t > 0) || o.b + 6 * o.m > t || o.b + 6 * o.m < 0 || o.b > t) bad(name + ' needs `b`, `m` and `top` so that frames 0 to 6 stay between 0 and top'); return { look: o.look || 'plant', b: o.b, m: o.m, top: t, every: o.every || 'hour', story: o.story || '' }; };
  M.write = {
    read: function (o, name) { var r = story(o, name), y = o.by || [1, 1], t = o.trap; if (r.b % y[0] || r.m % y[1]) bad(name + ': `b` and `m` must be steps of `by`'); if (!Array.isArray(t) || (t[0] === r.b && t[1] === r.m) || t[0] < 0 || t[0] > r.top || t[0] % y[0] || t[1] % y[1]) bad(name + ' needs a `trap` [start, change] made of the same steps'); r.by = y; r.trap = t; return r; },
    data: function () { return { b: 0, m: 0 }; }, action: 'Play the film', say: function () { return 'Set frame 0: how it starts. Then set how much one frame changes.'; }, ask: function (r) { return r.story; },
    win: function (r) { return line(r.m, r.b) + '. It starts at ' + r.b + ' and changes by ' + neg(r.m) + ' each ' + r.every + '.'; }, why: function (r) { return r.trap[1] === -r.m ? 'It gets less every ' + r.every + ', so the change is ' + neg(r.m) + '.' : r.trap[0] + ' is not the start. ' + r.b + ' is there once, at time 0. ' + neg(r.m) + ' comes back every ' + r.every + '.'; },
    lesson: function (r) { return ['What is there before any ' + r.every + ' passes? ' + r.b + '. That is frame 0.', 'What happens again every ' + r.every + '? ' + sg(r.m) + '. That is one step.', 'So y is ' + r.b + ', and then ' + neg(r.m) + ' for each x: ' + line(r.m, r.b) + '.']; },
    steps: function (r, slip) { var b = slip ? r.trap[0] : r.b, m = slip ? r.trap[1] : r.m; return up('bu', b / r.by[0]).concat(walk('md', 'mu', m / r.by[1])); }, check: function (r, d) { return d.b === r.b && d.m === r.m; }, trap: function (r, d) { return d.b === r.trap[0] && d.m === r.trap[1]; }, ready: function (r, d) { return d.b > 0 && d.m !== 0; },
    scene: function (X, r, d, st) {
      var u = 42 / r.top, F = film(7, 88, r.top, u, r.look), head = -1, big = r.top, lim = function (v) { return Math.max(0, Math.min(r.top, v)); };
      var mv = function (k, dv, lo, hi) { return function () { var v = nice(d[k] + dv); if (v < lo || v > hi) { sound('no'); return; } d[k] = v; d.moved = true; head = -1; sound(dv > 0 ? 'pop' : 'tick'); }; }, at = keys(X, [['bd', '<span style="color:#8ff0bb">start −</span>', 'Start lower', mv('b', -r.by[0], 0, big)], ['bu', '<span style="color:#8ff0bb">start +</span>', 'Start higher', mv('b', r.by[0], 0, big)], ['md', '<span style="color:#ffb0a2">each −</span>', 'Change less each frame', mv('m', -r.by[1], -big, big)], ['mu', '<span style="color:#ffb0a2">each +</span>', 'Change more each frame', mv('m', r.by[1], -big, big)]]);
      var live = function () { return X.started() && !X.won(); }, slide = function (k) { return function (v) { d[k] = v; d.moved = true; head = -1; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); }; };
      K.touch(st, { x: 1, y: 38, w: F.W + 2, h: 54, z: 9, on: live, value: function () { return d.b; }, want: function (x, y) { return lim(Math.round((88 - y) / u / r.by[0]) * r.by[0]); }, set: slide('b') });
      K.touch(st, { x: 3 + F.W, y: 38, w: 6 * F.W, h: 54, z: 8, on: live, value: function () { return d.m; }, want: function (x, y) { var i = Math.max(1, F.at(x)); return Math.round(((88 - y) / u - d.b) / i / r.by[1]) * r.by[1]; }, set: slide('m') });
      return {
        draw: function () {
          var won = X.won(), s = F.base(null, head >= 0 ? Math.min(6, Math.floor(head)) : won ? -1 : 0), i, v; for (i = 0; i < 7; i++) { v = d.b + i * d.m; if (v < 0 || v > r.top) { s += K.txt(F.X(i), 66, v < 0 ? 'gone' : 'off', 3.2, '#8ba398'); continue; } s += F.shot(i, v, { dim: head >= 0 && i > head }); }
          // the real film, frame by frame, as white rings
          if (head >= 0) for (i = 0; i <= Math.min(6, Math.floor(head)); i++) { v = r.b + i * r.m; s += D.circ(F.X(i), F.Y(v), 2.6, 'none', 'stroke="' + (Math.abs(d.b + i * d.m - v) < 1e-9 ? '#0f9d63' : REC) + '" stroke-width="1"'); }
          s += D.rect(18, 25, 64, 8.8, '#ffffff', 2.2) + K.txt(50, 31.4, 'y = <tspan fill="#c2371f">' + neg(d.m) + '</tspan>x + <tspan fill="#1b7a52">' + d.b + '</tspan>', 5.4, INK);
          // name the two parts: the start, and what comes back every time
          s += D.line(F.X(0), 42, F.X(0), F.Y(d.b) - 6, '#1b7a52', 0.4, 'stroke-dasharray="1 1"') + tag(F.X(0) + 2, 40, 'start: ' + d.b, '#1b7a52', 3.5) + (d.m ? tag(F.X(2) + 6, 40, sg(d.m) + ' each ' + r.every, '#c2371f', 3.5) : '');
          if (!won && head < 0) s += pull(F.X(1), F.Y(lim(d.b + d.m)), F.W * 0.5, '#c2371f') + pull(F.X(0), F.Y(d.b), F.W * 0.5, '#1b7a52'); return s;
        },
        point: function () { return d.b !== r.b ? at(d.b < r.b ? 1 : 0) : d.m !== r.m ? at(d.m < r.m ? 3 : 2) : null; },
        miss: function () { go(X, 1500, function (k) { head = k * 6.99; X.draw(); }); X.say(d.b === r.trap[0] && d.m === r.trap[1] && r.trap[1] !== -r.m ? 'You swapped them. What is there before the clock starts?' : d.b !== r.b ? 'Frame 0 is off. What is there at the very start?' : Math.abs(d.m) === Math.abs(r.m) ? 'Right size, other way. Does it get more or less?' : 'Good start. Now what happens every ' + r.every + '?'); fx.shake(st, 1); X.later(5200, function () { head = -1; X.say(X.askFor()); }); },
        show: function (paint, then) { var was = -1; go(X, 2100, function (k) { head = k * 6.99; if (Math.floor(head) !== was) { was = Math.floor(head); sound('tick'); fx.boom(st, 'spark', F.X(was), F.Y(r.b + was * r.m), { n: 8, colors: ['#0f9d63', '#ffffff'] }); } paint(); }, function () { head = 6; paint(); then(); }); }
      };
    }
  };

  /* 4. what do the two numbers mean? Caption the film, then watch the captions act */
  M.caption = {
    read: function (o, name) { var r = story(o, name); if (!o.say0 || !o.say1 || !o.odd) bad(name + ' needs `say0`, `say1` and `odd`'); if (r.b === r.m) bad(name + ': `b` and `m` must differ'); r.words = [o.say0, o.say1, o.odd]; r.order = K.mix([0, 1, 2], name + o.say0); r.want = ['n0', 'w0', 'n1', 'w1']; r.rule = o.rule || line(r.m, r.b); return r; },
    data: function () { return { s: [null, null, null, null] }; }, action: 'Play it back', say: function () { return 'Drag a number and a meaning to the start. Then to each step.'; }, ask: function (r) { return r.story || 'What do the two numbers mean? Caption the film.'; },
    win: function (r) { return r.b + ' ' + r.words[0] + '. ' + neg(r.m) + ' ' + r.words[1] + '.'; }, why: function (r) { return 'The number without x is the start. The number with x happens every ' + r.every + '.'; },
    lesson: function (r) { return ['The rule is ' + r.rule + '. When x is 0, only ' + r.b + ' is left.', 'So the start is ' + r.b + ' ' + r.words[0] + '.', 'When x goes up by 1, y changes by ' + neg(r.m) + '. That is ' + neg(r.m) + ' ' + r.words[1] + '.']; },
    steps: function (r, slip) { return (slip ? ['n1', 'w0', 'n0', 'w1'] : r.want).map(function (id, i) { return { drag: id, to: 'slot' + i }; }); }, check: function (r, d) { return r.want.every(function (v, i) { return d.s[i] === v; }); }, trap: function (r, d) { return d.s[0] === 'n1' && d.s[2] === 'n0'; }, ready: function (r, d) { return d.s.every(Boolean); },
    scene: function (X, r, d, st) {
      var u = 24 / r.top, F = film(7, 62, r.top, u, r.look), zones = [], head = -1, num = { n0: r.b, n1: r.m }, A = [[32, 78, 13], [68, 78, 53], [32, 89.4, 13], [68, 89.4, 53]], sync = function () { d.s = zones.map(function (z) { return z.sprites[0] ? z.sprites[0].id : null; }); d.moved = true; head = -1; };
      A.forEach(function (p, i) { zones[i] = st.zone({ id: 'slot' + i, x: p[0] - p[2] / 2, y: p[1] - 5, w: p[2], h: 10, look: 'ghost', capacity: 1, swap: true, layout: 'flow', pad: 0, accepts: i % 2 ? 'word' : 'num', label: ['The number at the start', 'What the start means', 'The number in each step', 'What each step means'][i], showLabel: false, onDrop: function () { sync(); sound('pop'); X.say(X.askFor()); X.draw(); } }); });
      st.zone({ id: 'pool', x: 2, y: 96.4, w: 96, h: 23, look: 'ghost', layout: 'flow', gap: 1.6, pad: 0.4, label: 'The caption cards', showLabel: false, onDrop: function () { sync(); X.draw(); } }).el.style.opacity = 0.001;
      ['n1', 'n0'].forEach(function (id) { X.g(st.sprite({ id: id, html: K.tile(neg(num[id]), true, 5), w: 12.4, h: 9.8, drag: true, zone: 'pool', kind: 'num', label: 'The number ' + neg(num[id]) })); });
      r.order.forEach(function (k) { X.g(st.sprite({ id: 'w' + k, html: K.tile(r.words[k], false, r.words[k].length > 20 ? 3.3 : 3.7), w: k === r.order[0] ? 50 : 46.6, h: 9.8, drag: true, zone: 'pool', kind: 'word', label: r.words[k] })); });
      return {
        draw: function () {
          var won = X.won(), b = num[d.s[0]], m = num[d.s[2]], s = F.base(null, head >= 0 ? Math.min(6, Math.floor(head)) : -1), i, v, mine = head >= 0 && b != null && m != null; for (i = 0; i < 7; i++) { v = mine ? b + i * m : r.b + i * r.m; if (v < 0 || v > r.top * 1.12) { s += K.txt(F.X(i), 50, v < 0 ? 'gone' : 'off', 3.2, '#8ba398'); continue; } s += F.shot(i, v, { t: i === 0 || i === 1 || won ? null : false, dim: mine && i > head }); if (mine && i <= head) s += D.circ(F.X(i), F.Y(r.b + i * r.m), 2.4, 'none', 'stroke="' + (Math.abs(v - r.b - i * r.m) < 1e-9 ? '#0f9d63' : REC) + '" stroke-width="1"'); }
          s += D.rect(26, 24.4, 48, 8, '#ffffff', 2.2) + K.txt(50, 30.2, r.rule, 5.2, INK);
          [['start', 78, '#1b7a52'], ['each step', 89.4, '#c2371f']].forEach(function (q, k) { s += D.rect(2, q[1] - 5.4, 96, 10.8, 'rgba(255,255,255,.08)', 2, 'stroke="' + q[2] + '" stroke-width=".6"') + tag(13.4, q[1], q[0], q[2], 3.7) + D.rect(25.5, q[1] - 5, 13, 10, 'rgba(255,255,255,.10)', 1.6, 'stroke="#ffffff" stroke-width=".4" stroke-dasharray="1.400 1.200" opacity=".7"') + D.rect(41.5, q[1] - 5, 53, 10, 'rgba(255,255,255,.10)', 1.6, 'stroke="#ffffff" stroke-width=".4" stroke-dasharray="1.400 1.200" opacity=".7"') + (d.s[k * 2] ? '' : K.txt(32, q[1] + 1.3, '?', 4, '#ffffff')) + (d.s[k * 2 + 1] ? '' : K.txt(68, q[1] + 1.2, 'what is it?', 3.5, 'rgba(255,255,255,.75)')); });
          return s;
        },
        point: function () { for (var i = 0; i < 4; i++) if (d.s[i] !== r.want[i]) { var sp = st.sprites[r.want[i]]; return sp ? [sp.x + 2, sp.y + 5] : null; } return null; },
        miss: function () { go(X, 1500, function (k) { head = k * 6.99; X.draw(); }); X.say(d.s[0] === 'n1' ? 'Your captions made another film. The start is off at x = 0.' : d.s[1] !== 'w0' ? 'Good numbers. But what does the start tell you?' : 'Good numbers. But what happens in every step?'); fx.shake(st, 1); X.later(5200, function () { head = -1; X.say(X.askFor()); }); },
        show: function (paint, then) { var was = -1; go(X, 2100, function (k) { head = k * 6.99; if (Math.floor(head) !== was) { was = Math.floor(head); sound('tick'); } paint(); }, function () { head = 6; paint(); then(); }); }
      };
    }
  };

  // "Watch one first!": what the hand does, and what the parts are
  var HOWTO = {
    test: function (r) { return ['x is 3, so y is ' + r.h[3] + '. Pull it ' + (r.h[3] < r.h[1] ? 'down.' : 'up.'), { at: 1, say: r.flat ? 'Every step is ' + sg(r.h[1] - r.h[0]) + ', so a steel bar lies flat.' : 'The steps keep changing, so it bends: rope!' }]; },   // in an example frame 2 is filmed already
    level: function (r) { return ['From frame 1 to frame 2 it grew by ' + (r.two[1] - r.two[0]) + '.', 'Let frame 3 grow by just as much.']; },
    bend: function () { return ['Pull each frame up or down.', 'The green numbers are the steps. Do not make them all equal.']; },
    write: function (r) { var n = r.b / r.by[0]; return ['Frame 0 is the start of the story: ' + r.b + '.', { at: n, say: 'Frame 1 is one ' + r.every + ' later: ' + sg(r.m) + '. The others follow.' }]; },
    caption: function (r) { return ['The number alone, ' + r.b + ', is the start. What does it mean?', { at: 2, say: 'The number with x comes back every ' + r.every + '.' }]; }
  };

  S.shell.add('growthcheck', function (spec) {
    var of = function (key) { return function (G) { var v = M[G.r.kind][key]; v = typeof v === 'function' ? v(G.r, G) : v; return typeof v === 'string' ? v.replace(/\((\S+), (\S+)\)/g, '($1,\u00a0$2)') : v; }; };
    return K.build('growthcheck', spec, {
      picks: ['🌻', '🌵', '🍄', '🧁', '🐌', '🧊'], pickKey: 'stars', pickLabel: 'Film this one', lines: ['Pick a star for the first shot.', 'Tap 3 times. A week for each tap.'], intro: 'Pick a star. Let it grow.', host: '🎬', hostLabel: 'The director', emoji: '🎬', done: 'That is a wrap.', last: 'Last film. No help this time.', askSize: 4, cheerAt: [50, 48],
      read: function (o, name) { var m = M[o.kind], r; if (!m) bad(name + ' needs a `kind`: ' + Object.keys(M).join(', ')); r = m.read(o, name); r.kind = o.kind; return r; },
      data: of('data'), say: of('say'), ask: of('ask'), action: of('action'), win: of('win'), why: of('why'), lesson: function (G) { return M[G.r.kind].lesson(G.r); }, how: function (G) { return HOWTO[G.r.kind](G.r); }, steps: function (G, slip) { return M[G.r.kind].steps(G.r, slip, G); },
      check: function (r, d) { return M[r.kind].check(r, d); }, trap: function (r, d) { return M[r.kind].trap(r, d); }, ready: function (r, d) { var f = M[r.kind].ready; return f ? f(r, d) : d.moved; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, B = K.view(X, 0, 106, 100, 18, 2, true), V = K.view(X, 0, 20, 100, 84, 3, true), size = 0, A = M[r.kind].scene(X, r, d, st), n = X.memo.kevin || 0;
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 70, h: 60, x: 50, y: 62, label: 'The star of the film', hand: [60, 74], onTap: function (k) { size = k; fx.flash(st, 'rgba(255,255,255,.75)'); fx.boom(st, 'spark', 50, 60, { n: 14, colors: [LIME, '#ffffff'] }); } });
        var paint = function () { V.set(A.draw()); };
        return {
          draw: function () {
            if (!X.started()) { var z = 13 + size * 13; V.set(D.rect(9, 28, 82, 66, 'rgba(0,0,0,.35)', 3) + D.path('M12 40v-9h9M88 40v-9h-9M12 82v9h9M88 82v9h-9', 'none', 'stroke="#dff5e4" stroke-width=".9"') + D.circ(17, 36.6, 1.4, REC, 'class="k-glow"') + K.txt(20, 38, 'REC', 3.6, '#dff5e4', 'start') + K.txt(83, 38, 'week ' + size, 3.8, '#dff5e4', 'end') + P.glow(50, 66, 34, '#fff3c4', 0.35) + D.rect(24, 86, 52, 1.2, '#7a5636', 0.6) + (X.step() ? D.pic(X.pick(), 50, 86.6 - z / 2, z) : D.pic('🎬', 50, 66, 26))); }
            else paint();
            B.set(kevin(90, 123.4, n));
          },
          point: function () { return X.teach >= 2 || (X.teach >= 1 && !d.moved) ? A.point() : null; },
          miss: function () { A.miss(); },
          win: function () {
            var last = X.index === X.total - 1; n = X.memo.kevin = Math.min(5, n + 1); X.say(['Cut. Kevin the plant liked that take.', 'Kevin asks for a bigger dressing room.', 'Kevin now wears sunglasses indoors.', 'Kevin would like to direct.', 'Kevin wins best plant. He thanks the sun.'][Math.min(4, X.index)]);
            A.show(paint, function () { fx.boom(st, 'spark', 90, 116, { n: 18, colors: [LIME, '#ffffff'] }); });
            if (last) X.sk.after(1700, function () { fx.finale(X, [REC, LIME, AMB]); });
          }
        };
      }
    });
  });
})();
