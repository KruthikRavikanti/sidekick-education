/* Sidekick game shell: budgetteleport. Budget Teleport, the cheapest teleporter in the world (grades 6 to 8). It sits on core.js, look.js, pieces.js.
   Passengers are flat shapes on a square grid: tri (2 by 3), ell (3 by 4), pee (2 by 3), ramp (4 by 2), flag (3 by 3), boot (3 by 3). None of them has a line of symmetry.
     kind: 'same', who: [['boot', 0, 1], ['pee', 0, 0, [1.5, 1.5]]]     arrivals. Each passenger came out of the beam turned (quarter turns, 0 to 3, against the clock) and
                                     flipped (0 or 1). The child turns and flips his glass passport until it lies on him. A fourth entry stretches him across and up:
                                     then he is not the same any more and must be sent back. The trap makes itself: whoever is flipped is sent back too
     kind: 'beam', guy: 'tri', at: [1, 2], to: [6, 2], flip: true       departures, on a grid 14 wide and 9 high. at and to are the lower left corners of the passenger
                                     and of the gate. Pull a tape from a corner of him to the SAME corner of the gate. The trap makes itself: only the space
                                     between the two is measured. flip: the gate shows his mirror picture, so flip him first
   Round keys: kind and its keys; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), bags (six emoji: his luggage), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, YEL = '#ffd43b', CYAN = '#5fe0ff', INK = '#14181f', WARN = '#ff7a5c', serial = 0;
  var T = K.look('budgetteleport', { sound: 'chip|-4', fx: 'zing', sleek: { bg: ['#242a35', '#47505f'], acc: YEL, acc2: CYAN, pattern: 'none', crew: { style: 'bun', gear: 'none', skin: '#c68a5e', hair: '#1d1a22', top: '#ffd43b' } },
    art: function (p) { var s = '', i, y = p.top + 62; for (i = 0; i < 4; i++) s += D.rect(3 + i * 25, p.top - 2, 19, 60, 'rgba(120,170,210,.16)', 1) + D.line(12.500 + i * 25, p.top - 2, 12.5 + i * 25, p.top + 58, 'rgba(255,255,255,.12)', 0.500); s += D.rect(0, y, 100, p.T - y, '#363e4b') + D.rect(0, y, 100, 1, YEL, 0, 'opacity=".55"'); for (i = 0; i < 6; i++) s += D.poly([[i * 20 - 6, p.T], [i * 20 + 4, p.T], [30 + i * 8.500, y + 1], [27 + i * 8.5, y + 1]], 'rgba(255,255,255,.035)'); return s; } });
  var f2 = function (v) { return Math.round(v * 100) / 100; }, int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, ease = function (k) { return k * k * (3 - 2 * k); };
  var tween = function (X, ms, fn, then) { var t0 = 0; if (fx.calm) { fn(1); if (then) then(); return; } var go = function (t) { if (!X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(go); else if (then) then(); }; window.requestAnimationFrame(go); };

  // ---- the passengers. p: corners, units, y up. f: middle of the face. c: color. n: name
  var GUY = {
    tri: { p: [[0, 0], [2, 0], [0, 3]], f: [0.66, 0.8], c: '#ff8fa3', n: 'Mr. Tri' }, ell: { p: [[0, 0], [3, 0], [3, 1], [1, 1], [1, 4], [0, 4]], f: [0.5, 3.1], c: '#7bdcb5', n: 'Big Ell' }, pee: { p: [[0, 0], [1, 0], [1, 1], [2, 1], [2, 3], [0, 3]], f: [1, 2.1], c: '#ffb35c', n: 'Pete' },
    ramp: { p: [[0, 0], [4, 0], [2, 2], [0, 2]], f: [1.15, 1.15], c: '#b9a5ff', n: 'Uncle Ramp' }, flag: { p: [[0, 0], [1, 0], [1, 2], [3, 3], [0, 3]], f: [0.95, 2.4], c: '#8fd3ff', n: 'Mr. Flag' }, boot: { p: [[0, 0], [3, 0], [3, 1], [2, 1], [2, 3], [0, 3]], f: [1, 2.1], c: '#d8e36b', n: 'Bob Boot' }
  };
  var pts = function (n, s) { s = s || [1, 1]; return GUY[n].p.map(function (q) { return [q[0] * s[0], q[1] * s[1]]; }); }, dims = function (n, s) { var a = pts(n, s); return [Math.max.apply(0, a.map(function (q) { return q[0]; })), Math.max.apply(0, a.map(function (q) { return q[1]; }))]; };
  // one of them, his box centered at (x, y). o: s stretch, t quarter turns, f flipped, mood, spin (degrees left to turn), squash (-1 to 1), line (outline only), alpha, w line width
  var guy = function (n, x, y, U, o) {
    o = o || {}; var g = GUY[n], s = o.s || [1, 1], z = dims(n, s), e = [g.f[0] * s[0], g.f[1] * s[1]], c = o.line || g.c, lw = (o.w || 0.700) / U, t = D.poly(pts(n, s), o.line ? 'none' : c, 'stroke="' + (o.line || INK) + '" stroke-width="' + f2(lw * 100) / 100 + '"' + (o.dash ? ' stroke-dasharray="' + f2(1.600 / U) + ' ' + f2(1.200 / U) + '"' : '')), m = o.mood, ey = function (dx) { return o.line ? '<circle cx="' + (e[0] + dx) + '" cy="' + e[1] + '" r=".15" fill="' + c + '"/>' : '<circle cx="' + (e[0] + dx) + '" cy="' + e[1] + '" r=".24" fill="#fff"/><circle cx="' + (e[0] + dx + 0.060) + '" cy="' + (e[1] + (m === 'mad' ? 0.050 : 0)) + '" r=".12" fill="' + INK + '"/>'; };
    // a mustache that points up at one end only, so left and right can be told apart
    t += ey(-0.270) + ey(0.270) + '<path d="M' + (e[0] - 0.340) + ' ' + (e[1] - 0.420) + 'q.17 .13 .34 0t.34 .09l.02 .14" fill="none" stroke="' + (o.line || INK) + '" stroke-width=".11" stroke-linecap="round"/>' + (m === 'mad' ? '<path d="M' + (e[0] - 0.500) + ' ' + (e[1] + 0.420) + 'l.36 -.14M' + (e[0] + 0.500) + ' ' + (e[1] + 0.420) + 'l-.36 -.14" stroke="' + INK + '" stroke-width=".1" stroke-linecap="round"/>' : '');
    return '<g opacity="' + (o.alpha == null ? 1 : f2(o.alpha)) + '" transform="translate(' + f2(x) + ' ' + f2(y) + ') scale(' + f2(U) + ' ' + -f2(U) + ')' + (o.squash == null ? '' : ' scale(' + (Math.abs(o.squash) < 0.040 ? 0.040 : f2(o.squash)) + ' 1)') + (o.spin ? ' rotate(' + f2(o.spin) + ')' : '') + ' rotate(' + 90 * (o.t || 0) + ')' + (o.f ? ' scale(-1 1)' : '') + ' translate(' + -z[0] / 2 + ' ' + -z[1] / 2 + ')">' + t + '</g>';
  };
  // the grid under a box of w by h units centered at (x, y), inside the window x0, y0, x1, y1
  var grid = function (x, y, w, h, U, x0, y0, x1, y1, c) { var s = '', a = x - w * U / 2, b = y - h * U / 2, v; for (v = a - Math.ceil((a - x0) / U) * U; v <= x1; v += U) if (v >= x0 - 0.010) s += 'M' + f2(v) + ' ' + y0 + 'V' + y1; for (v = b - Math.ceil((b - y0) / U) * U; v <= y1; v += U) if (v >= y0 - 0.010) s += 'M' + x0 + ' ' + f2(v) + 'H' + x1; return D.path(s, 'none', 'stroke="' + c + '" stroke-width=".3"'); };
  var tag = function (x, y, w, h, c) { return D.rect(x, y, w, h, INK, 1.200, 'stroke="' + (c || YEL) + '" stroke-width=".6"'); };

  var ways = function (v) { var o = []; if (v[0]) o.push(Math.abs(v[0]) + (v[0] > 0 ? ' right' : ' left')); if (v[1]) o.push(Math.abs(v[1]) + (v[1] > 0 ? ' up' : ' down')); return o; };
  var KIND = {
    // ------------------------------------------------------------------ arrivals: is he still the same?
    same: {
      read: function (o, no) {
        var w = o.who; if (!Array.isArray(w) || w.length < 2 || w.length > 3) no('needs 2 or 3 passengers in `who`');
        var L = w.map(function (q) { var s = q[3] || null, z; if (!GUY[q[0]] || !int(q[1], 0, 3) || !int(q[2], 0, 1)) no('needs [name, quarter turns, flipped] for each passenger, not ' + JSON.stringify(q)); if (s) { z = dims(q[0], s); if (s[0] === 1 && s[1] === 1 || z[0] > 5 || z[1] > 5 || z[0] * 2 % 1 || z[1] * 2 % 1) no('stretches ' + q[0] + ' in a way that can not be counted'); } return { n: q[0], t: q[1], f: q[2], s: s }; });
        if (!L.some(function (q) { return q.f && !q.s; })) no('needs somebody who is flipped and still the same'); return { who: L, ans: L.map(function (q) { return !!q.s; }), slip: L.map(function (q) { return !!q.s || !!q.f; }), sort: w.length };
      },
      data: function (r) { return { t: r.who.map(function () { return 0; }), f: r.who.map(function () { return 0; }), b: r.who.map(function () { return false; }) }; }, action: 'Scan them', say: 'Tap a glass passport to turn it, swipe it sideways to flip it.',
      ask: function () { return 'It is a cheap teleporter. Who is still the same shape and size?'; },
      win: function (r) { var q = r.who.filter(function (g) { return g.f && !g.s; })[0]; return GUY[q.n].n + ' came out flipped, but still the same shape and size. That is congruent.'; },
      why: function (r) { var q = r.who.filter(function (g) { return g.f && !g.s; })[0]; return 'A flip changes no side and no corner. ' + GUY[q.n].n + ' only faces the other way.'; },
      tell: function (r, d) { if (KIND.same.trap(r, d)) return null; var i, q; for (i = 0; i < r.who.length; i++) { q = r.who[i]; if (q.s && !d.b[i]) return GUY[q.n].n + ' has other side lengths now. No turn or flip can do that. Count the squares.'; if (!q.s && d.b[i]) return 'Count the sides of ' + GUY[q.n].n + ' on the grid. ' + (q.f ? 'Then try a flip.' : 'Then try a turn.'); } for (i = 0; i < r.who.length; i++) { q = r.who[i]; if (!q.s && (d.t[i] !== q.t || d.f[i] !== q.f)) return 'The passport does not lie on ' + GUY[q.n].n + ' yet. ' + (d.f[i] !== q.f ? 'Flip it.' : 'Turn it.'); } return null; },
      how: function () { return ['Tap the passport for a quarter turn. Swipe it for a flip.', { at: 1, say: 'If it can never lie on him, send him back.' }]; },
      lesson: function (r) { var i = 0, j = 0, k, q; while (r.who[i].s || !r.who[i].f) i++; q = r.who[i]; for (k = 0; k < i; k++) j += r.who[k].s ? 1 : ((r.who[k].f ? 1 : 0) + (r.who[k].t ? 1 : 0)); return [{ at: j, say: GUY[q.n].n + ' faces the other way. Count his sides: they are all as long as before.' }, { at: j + 1, say: 'So flip the passport' + (q.t ? ', then turn it' : '') + '. It lies on him exactly.' }, { at: 99, say: 'Slide, turn, flip: he stays congruent. Bigger or stretched: he does not.' }]; },
      steps: function (r, slip) { var out = []; r.who.forEach(function (q, i) { if ((slip ? r.slip : r.ans)[i]) { out.push({ tap: 'back' + i }); return; } if (q.f) out.push({ tap: 'flip' + i }); if (q.t) out.push({ tap: 'turn' + i, times: 4 - q.t }); }); if (!out.length) out.push({ tap: 'flip0' }, { tap: 'flip0' }); return out; },
      check: function (r, d) { return r.who.every(function (q, i) { return q.s ? d.b[i] : !d.b[i] && d.t[i] === q.t && d.f[i] === q.f; }); }, trap: function (r, d) { return r.who.every(function (q, i) { return r.slip[i] ? d.b[i] : !d.b[i]; }); }, ready: function (r, d) { return d.moved; },
      scene: function (X, V) { return arrivals(X, V); }
    },
    // ------------------------------------------------------------------ departures: how far, from a corner to the same corner
    beam: {
      read: function (o, no) {
        if (!GUY[o.guy]) no('needs a `guy`: ' + Object.keys(GUY).join(', ')); var z = dims(o.guy), a = o.at || [], b = o.to || []; [a, b].forEach(function (q) { if (!int(q[0], 0, 14 - z[0]) || !int(q[1], 0, 9 - z[1])) no('needs `at` and `to` inside the 14 by 9 grid'); });
        var v = [b[0] - a[0], b[1] - a[1]], out = [0, 1].map(function (i) { return Math.abs(v[i]) >= z[i] ? v[i] - (v[i] > 0 ? z[i] : -z[i]) : v[i]; }), apart = [0, 1].filter(function (i) { return Math.abs(v[i]) >= z[i]; }); if (!apart.length || (!out[0] && !out[1]) || !apart.some(function (i) { return Math.abs(out[i]) >= z[i]; })) no('needs more room between the passenger and the gate');
        return { n: o.guy, at: a, to: b, z: z, v: v, slip: out, f: o.flip ? 1 : 0, sort: o.flip ? 'flip' : v[0] && v[1] ? 'both' : v[0] ? 'across' : 'up' };
      },
      data: function () { return { s: 0, v: [0, 0], f: 0, on: 0 }; }, action: 'Beam him', say: function (r) { return r.f ? 'Make him look like the gate, then pull the tape out of one of his corners.' : 'Pull the tape out of one of his corners to say how far he goes.'; },
      ask: function (r) { return r.f ? 'A tricky gate. Which moves bring ' + GUY[r.n].n + ' exactly onto it?' : 'Get ' + GUY[r.n].n + ' onto the gate. How far, and which way?'; },
      win: function (r) { return (r.f ? 'First a flip over his middle line, then a slide: ' : 'Every corner moved ') + ways(r.v).join(' and ') + '.'; },
      why: function () { return 'That is only the space between them. Measure from one corner to the same corner of the gate.'; },
      tell: function (r, d) { if (KIND.beam.trap(r, d)) return null; if (d.f !== r.f) return r.f ? 'He faces the other way from the gate. Flip him first.' : null; return 'He moved ' + (ways(d.v).join(' and ') || 'nowhere') + '. Pick one corner and find the same corner of the gate.'; },
      how: function (r) { return (r.f ? ['The gate faces the other way, so flip him.'] : []).concat([{ at: r.f, say: 'Put a finger on one of his corners. Pull, and the tape counts.' }]); },
      lesson: function (r) { return (r.f ? [{ at: 0, say: 'The gate is his mirror picture. So first a flip.' }] : []).concat([{ at: r.f, say: 'Pick one corner of him. Find that same corner on the gate.' }, { at: r.f + (r.v[0] ? 1 : 0), say: 'Count from corner to corner, not over the space between: ' + ways(r.v).join(', ') + '.' }]); },
      steps: function (r, slip) { var v = slip ? r.slip : r.v, out = r.f ? [{ tap: 'flip' }] : []; if (v[0]) out.push({ tap: v[0] > 0 ? 'right' : 'left', times: Math.abs(v[0]) }); if (v[1]) out.push({ tap: v[1] > 0 ? 'up' : 'down', times: Math.abs(v[1]) }); return out; },
      check: function (r, d) { return d.f === r.f && d.v[0] === r.v[0] && d.v[1] === r.v[1]; }, trap: function (r, d) { return !KIND.beam.check(r, d) && [0, 1].every(function (i) { return d.v[i] === r.slip[i] || d.v[i] === r.v[i]; }) && (d.v[0] !== r.v[0] || d.v[1] !== r.v[1]); }, ready: function (r, d) { return !!(d.v[0] || d.v[1]); },
      scene: function (X, V) { return departures(X, V); }
    }
  };

  // ==================================================================== arrivals
  function arrivals(X, V) {
    var r = X.r, d = X.d, st = X.stage, n = r.who.length, W = n === 2 ? 46 : 30.800, U = n === 2 ? 5 : 4.900, run = 0, ph = 'hall', scan = 0, move = r.who.map(function () { return { spin: 0, sq: null }; }), FY = 39.500, GY = 75;
    var cx = function (i) { return n === 2 ? 26.300 + i * 47.400 : 18 + i * 32; }, back = function () { if (ph !== 'hall') { run += 1; ph = 'hall'; scan = 0; } };
    var anim = function (i, from, key) { var me = {}; move[i] = { spin: 0, sq: null, me: me }; tween(X, 260, function (k) { if (move[i].me !== me) return; if (key === 'spin') move[i].spin = from * (1 - ease(k)); else move[i].sq = k < 1 ? -1 + 2 * ease(k) : null; paint(); }); };
    r.who.forEach(function (q, i) {
      var turn = function () { back(); if (d.b[i]) d.b[i] = false; d.t[i] = (d.t[i] + 3) % 4; d.moved = true; sound('tick'); anim(i, 90, 'spin'); }, flip = function () { back(); if (d.b[i]) d.b[i] = false; d.t[i] = (4 - d.t[i]) % 4; d.f[i] = 1 - d.f[i]; d.moved = true; sound('pop'); anim(i, 0, 'sq'); };
      K.hot(X, 'turn' + i, cx(i) - 9, 57.200, 13, 9.600, 'Turn the passport of ' + GUY[q.n].n, turn); K.hot(X, 'flip' + i, cx(i) + 9, 57.200, 13, 9.600, 'Flip the passport of ' + GUY[q.n].n, flip);
      K.hot(X, 'back' + i, cx(i), 95.500, W - 2, 10, 'Send ' + GUY[q.n].n + ' back, or let him stay', function () { back(); d.b[i] = !d.b[i]; d.moved = true; sound(d.b[i] ? 'toot' : 'pop'); if (d.b[i]) fx.boom(st, 'ring', cx(i), GY, { colors: [CYAN], size: 1.200 }); });
      K.touch(st, { x: cx(i) - W / 2, y: 26.500, w: W, h: 25.500, z: 12, on: function () { return X.started() && !X.won() && ph === 'hall'; }, left: 'flip' + i, right: 'flip' + i, up: 'turn' + i, down: 'turn' + i, tap: 'turn' + i });
    });
    function paint() {
      if (X.step() < 2) { V.set(''); return; }
      var won = X.won(), help = X.help || X.demo, hall = ph === 'hall' && !won, done = scan >= 1, s = '', i;
      for (i = 0; i < n; i++) {
        var q = r.who[i], x = cx(i), x0 = x - W / 2, z = dims(q.n, q.s), a = q.t % 2 ? [z[1], z[0]] : z, z1 = dims(q.n), b = d.t[i] % 2 ? [z1[1], z1[0]] : z1, gone = d.b[i], fits = !q.s && d.t[i] === q.t && d.f[i] === q.f, good = q.s ? gone : !gone && fits, mv = move[i];
        // the tube he came out of
        s += D.rect(x0, 62.800, W, 25.700, '#10151d', 1.400, 'stroke="' + (done ? (good ? T.good : WARN) : '#6b7686') + '" stroke-width=".8"') + D.rect(x0 + 0.800, 63.600, W - 1.600, 24.100, CYAN, 1, 'opacity="' + (gone ? 0.040 : 0.130) + '"') + grid(x, GY, a[0], a[1], U, x0 + 0.800, 63.600, x0 + W - 0.800, 87.700, 'rgba(255,255,255,.22)');
        if (!gone) s += guy(q.n, x, GY, U, { s: q.s, t: q.t, f: q.f, mood: done && !good ? 'mad' : '' }); else if (done && !q.s) s += guy(q.n, x, GY, U, { t: q.t, f: q.f, alpha: 0.280, mood: 'mad' }) + K.txt(x, GY + 1.600, 'home again', 4, WARN); else s += guy(q.n, x, GY, U, { s: q.s, t: q.t, f: q.f, alpha: 0.160 }) + K.txt(x, GY + 1.600, 'sent back', 4, T.soft);
        // his passport on glass. It slides down onto him for the scan
        var fy = FY + (GY - FY) * (gone ? 0 : ease(scan)); if (gone) s += '<g opacity=".35">';
        s += D.rect(x0, 26.700 + fy - FY, W, 25, 'rgba(235,248,255,.13)', 1.400, 'stroke="#dff3ff" stroke-width=".6"') + (scan > 0.500 && !gone ? '' : grid(x, fy, b[0], b[1], U, x0 + 0.600, 27.300 + fy - FY, x0 + W - 0.600, 51.100 + fy - FY, 'rgba(255,255,255,.16)')) + guy(q.n, x, fy, U, { t: d.t[i], f: d.f[i], line: YEL, w: 0.900, spin: mv.spin, squash: mv.sq }) + K.txt(x0 + 2, 30.700 + fy - FY, 'PASS', 2.600, 'rgba(255,212,59,.75)', 'start');
        if (gone) s += '</g>';
        if (hall) {
          s += tag(x - 15, 53, 12.400, 8.600, gone ? '#6b7686' : YEL) + D.path('M' + (x - 5.900) + ' 57.400a2.900 2.900 0 1 1 -1.200 -2.300M' + (x - 7) + ' 53.900v1.500h-1.600', 'none', 'stroke="' + YEL + '" stroke-width=".8"');
          s += tag(x + 2.600, 53, 12.400, 8.600, gone ? '#6b7686' : YEL) + D.line(x + 8.800, 54.500, x + 8.800, 60.200, YEL, 0.500, 'stroke-dasharray="1 .8"') + D.poly([[x + 7.800, 55], [x + 7.800, 59.600], [x + 4.600, 59.600]], YEL) + D.poly([[x + 9.800, 55], [x + 9.800, 59.600], [x + 13, 59.600]], 'none', 'stroke="' + YEL + '" stroke-width=".6"');
          s += D.rect(x0 + 1, 91, W - 2, 9, gone ? WARN : '#2b3340', 1.600, 'stroke="' + (gone ? WARN : '#8a95a6') + '" stroke-width=".6"') + K.txt(x, 97, gone ? 'Let him stay' : 'Send back', 4, gone ? INK : T.ink);
          if (help && !gone) s += [0, 1].map(function (k) { return K.txt(x0 + W - 1.600, (k ? 86.800 : 50.300), (k ? a : b)[0] + ' by ' + (k ? a : b)[1], 3, CYAN, 'end'); }).join('');
        } else if (done) s += tag(x - 14, 91, 28, 9, good ? T.good : WARN) + K.txt(x, 97.100, good ? (q.s ? 'not him' : 'CONGRUENT') : gone ? 'was the same!' : q.s ? 'stuck in door' : 'does not fit', q.s || !good ? 3.700 : 4, good ? T.good : WARN);
      }
      // everybody who got in walks to the exit
      var L = X.memo.crowd || []; s += D.rect(0, 112.600, 100, 0.600, YEL, 0, 'opacity=".5"'); if (!L.length && hall) s += K.txt(50, 109.500, 'EXIT', 4, 'rgba(255,212,59,.55)'); L.slice(-7).forEach(function (q, k) { var h = dims(q[0]); s += guy(q[0], 8 + k * 13.500, 112.400 - h[1] * 0.950, 1.900, { w: 0.400 }) + D.pic(X.pick(), 13.300 + k * 13.500, 110, 4.600); });
      V.set(s);
    }
    var go = function (then) { var me = run += 1; ph = 'scan'; scan = 0; sound('toot'); tween(X, 850, function (k) { if (me !== run) return; scan = Math.min(0.999, k); paint(); }, function () { if (me !== run) return; scan = 1; paint(); then(); }); };
    return { draw: paint,
      point: function () { if (ph !== 'hall') return null; if (!X.help) return X.teach >= 2 && !d.moved ? [cx(0) + 2, 45] : null; for (var i = 0; i < n; i++) { var q = r.who[i]; if (q.s) { if (!d.b[i]) return [cx(i) + 6, 99]; continue; } if (d.b[i]) return [cx(i) + 6, 99]; if (d.f[i] !== q.f) return [cx(i) + 12, 61]; if (d.t[i] !== q.t) return [cx(i) - 6, 61]; } return null; },
      miss: function () { go(function () { sound('no'); var lost = r.who.some(function (q, i) { return !q.s && d.b[i]; }), big = r.who.some(function (q, i) { return q.s && !d.b[i]; }); fx.shake(st, 0.8); if (big) fx.boom(st, 'dust', 50, 88, { n: 12 }); X.say(lost ? 'He is home again. He packed for two weeks.' : big ? 'He is stuck in the door. The door is upset.' : 'Beep. That passport shows somebody else.'); }); X.later(7600, function () { back(); X.say(X.askFor()); }); },
      win: function () { go(function () { fx.boom(st, 'spark', 50, 60, { n: 30, colors: [YEL, CYAN, '#ffffff'] }); sound('ding'); if (!X.demo) { X.memo.crowd = (X.memo.crowd || []).concat(r.who.filter(function (q) { return !q.s; }).map(function (q) { return [q.n]; })); paint(); } }); X.say(['He faces the other way, but it is him. Welcome!', 'His hair is on the other side now. Suits him.', 'Everybody out. Please collect your own legs.', '"I was left-handed this morning."', 'All here, all the same. Five stars. Well, two.'][X.solo ? 4 : Math.min(3, X.index)]); if (X.solo) X.sk.after(2300, function () { fx.finale(X, [YEL, CYAN, '#ff8fa3', '#ffffff']); }); } };
  }

  // ==================================================================== departures
  function departures(X, V) {
    var r = X.r, d = X.d, st = X.stage, X0 = 4.500, Y0 = 89.500, U = 6.500, run = 0, ph = 'plan', k = 0, sq = null, grab = false, ping = 0, z = r.z;
    var sx = function (v) { return X0 + v * U; }, sy = function (v) { return Y0 - v * U; }, back = function () { if (ph !== 'plan') { run += 1; ph = 'plan'; k = 0; } };
    // his corners on the grid, flipped or not
    var corners = function (at, f) { return pts(r.n).map(function (q) { return [at[0] + (f ? z[0] - q[0] : q[0]), at[1] + q[1]]; }); };
    var put = function (v) { back(); var c = corners(r.at, d.f)[d.s], e = [c[0] + v[0], c[1] + v[1]]; if (e[0] < 0 || e[0] > 14 || e[1] < 0 || e[1] > 9) { sound('no'); return; } d.v = v; d.on = 1; d.moved = true; sound('tick'); };
    var step = function (a, b) { return function () { put([d.v[0] + a, d.v[1] + b]); }; };
    X.key('left', '◀', 9.500, 11.500, false, 'One square to the left', step(-1, 0), 4.600, 105, 11); X.key('right', '▶', 22.500, 11.500, false, 'One square to the right', step(1, 0), 4.600, 105, 11);
    X.key('down', '<span style="display:inline-block;transform:rotate(90deg)">▶</span>', 35.500, 11.500, false, 'One square down', step(0, -1), 4.600, 105, 11); X.key('up', '<span style="display:inline-block;transform:rotate(-90deg)">▶</span>', 48.500, 11.500, false, 'One square up', step(0, 1), 4.600, 105, 11);
    if (r.f) X.key('flip', 'Flip', 63, 14, true, 'Flip him', function () { back(); d.f = 1 - d.f; d.moved = true; sound('pop'); var me = {}; sq = { v: -1, me: me }; tween(X, 280, function (t) { if (!sq || sq.me !== me) return; if (t < 1) sq.v = -1 + 2 * ease(t); else sq = null; paint(); }); }, 4.400, 105, 11);
    var code = function (v) { return (v[0] + 20) * 100 + v[1] + 20; };
    K.touch(st, { x: X0 - 3.500, y: sy(9) - 3, w: 14 * U + 7, h: 9 * U + 6, z: 12, on: function () { return X.started() && !X.won() && ph === 'plan'; }, start: function (p) { var on_ = p[0] > sx(r.at[0]) - 3 && p[0] < sx(r.at[0] + z[0]) + 3 && p[1] < sy(r.at[1]) + 3 && p[1] > sy(r.at[1] + z[1]) - 3, best = on_ ? 40 : 7, q = corners(r.at, d.f)[d.s]; grab = false; if (d.moved && (d.v[0] || d.v[1]) && Math.hypot(sx(q[0] + d.v[0]) - p[0], sy(q[1] + d.v[1]) - p[1]) < 5) { grab = true; return; } corners(r.at, d.f).forEach(function (c, i) { var e = Math.hypot(sx(c[0]) - p[0], sy(c[1]) - p[1]); if (e < best) { best = e; grab = true; d.s = i; } }); if (grab) { d.v = [0, 0]; d.on = 1; sound('pop'); X.draw(); } else { K.nope(st, p[0], p[1]); var mine = ping += 1; X.draw(); X.sk.after(700, function () { if (ping === mine) { ping = 0; X.draw(); } }); } },   // not on a corner: his corners show themselves
      value: function () { return code(d.v); }, want: function (px, py) { if (!grab) return null; var c = corners(r.at, d.f)[d.s], gx = Math.max(0, Math.min(14, Math.round((px - X0) / U))), gy = Math.max(0, Math.min(9, Math.round((Y0 - py) / U))); return code([gx - c[0], gy - c[1]]); }, set: function (v) { d.v = [Math.floor(v / 100) - 20, v % 100 - 20]; d.moved = !!(d.v[0] || d.v[1]); sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
    // what stands in the space between: exactly where he lands when only the space is measured
    var trapAt = [r.at[0] + r.slip[0], r.at[1] + r.slip[1]], what = X.index % 3, thing = function (hit) {
      var x = sx(trapAt[0]) + 0.600, y = sy(trapAt[1] + z[1]) + 0.600, w = z[0] * U - 1.200, h = z[1] * U - 1.200, s = '', i, j;
      if (what === 0) { s = D.rect(x, y, w, h, '#c9405a', 1, 'stroke="#7d2134" stroke-width=".6"') + D.rect(x + 1.200, y + 1.200, w * 0.660, h - 4.500, '#ffe9b8', 0.500); for (i = 0; i < 3; i++) for (j = 0; j < Math.floor((h - 5) / 5); j++) s += D.pic(['🍫', '🥤', '🍪'][(i + j) % 3], x + 3 + i * (w * 0.660 - 3.400) / 2, y + 4 + j * 5, 3.600); s += D.rect(x + w * 0.660 + 2.200, y + 2, w * 0.340 - 3.400, 4, '#14181f', 0.400) + D.rect(x + 2, y + h - 2.600, w * 0.600, 1.500, '#7d2134', 0.300); }
      if (what === 1) { s = D.rect(x, y, w, h, '#4db8e8', 1, 'stroke="#dff3ff" stroke-width=".8" opacity=".85"') + D.path('M' + (x + 0.500) + ' ' + (y + 2.500) + 'q' + w / 8 + ' -1.500 ' + w / 4 + ' 0t' + w / 4 + ' 0 ' + w / 4 + ' 0 ' + (w / 4 - 1) + ' 0', 'none', 'stroke="#ffffff" stroke-width=".6"') + D.pic('🐟', x + w * 0.300, y + h * 0.420, 5) + D.pic('🐟', x + w * 0.720, y + h * 0.700, 4.200); }
      if (what === 2) { s = D.rect(x + w * 0.200, y + h * 0.780, w * 0.600, h * 0.220, '#b5603a', 0.800) + D.pic('🌵', x + w / 2, y + h * 0.420, Math.min(w * 1.150, h * 0.860)); } return '<g' + (hit ? ' class="k-shake"' : '') + '>' + s + '</g>';
    };
    function paint() {
      if (X.step() < 2) { V.set(''); return; }
      var won = X.won(), help = X.help || X.demo, plan = ph === 'plan' && !won, s = '', i, C = corners(r.at, d.f), G = corners(r.to, r.f), v = d.v, end = [r.at[0] + v[0], r.at[1] + v[1]], hit = ph === 'there' && !won && end[0] === trapAt[0] && end[1] === trapAt[1], A = [sx(r.at[0] + z[0] / 2), sy(r.at[1] + z[1] / 2)], B = [sx(end[0] + z[0] / 2), sy(end[1] + z[1] / 2)], Q = [sx(r.to[0] + z[0] / 2), sy(r.to[1] + z[1] / 2)];
      ['left', 'right', 'up', 'down', 'flip'].forEach(function (id) { var sp = st.sprites[id]; if (sp) { if (plan) sp.show(); else sp.hide(); } });
      s += D.rect(1.500, sy(9) - 2.500, 97, 9 * U + 8.500, '#1b212b', 1.600, 'stroke="#6b7686" stroke-width=".7"') + thing(hit); var L = ''; for (i = 0; i <= 14; i++) L += 'M' + sx(i) + ' ' + sy(0) + 'V' + sy(9); for (i = 0; i <= 9; i++) L += 'M' + sx(0) + ' ' + sy(i) + 'H' + sx(14); s += D.path(L, 'none', 'stroke="rgba(255,255,255,.25)" stroke-width=".3"') + D.path('M' + sx(0) + ' ' + sy(9) + 'V' + sy(0) + 'H' + sx(14), 'none', 'stroke="rgba(255,255,255,.7)" stroke-width=".6"'); for (i = 0; i <= 14; i += 2) s += K.txt(sx(i), Y0 + 3.700, i, 2.900, T.soft);
      s += D.poly(G.map(function (q) { return [sx(q[0]), sy(q[1])]; }), 'rgba(255,212,59,.13)') + guy(r.n, Q[0], Q[1], U, { f: r.f, line: YEL, dash: true, w: 0.900 }) + D.text(Q[0], sy(r.to[1] + z[1]) - 1.300 < sy(9) ? sy(r.to[1]) + 3.700 : sy(r.to[1] + z[1]) - 1.300, 'GATE', 3, YEL, 'middle', INK);
      if (plan) {
        s += guy(r.n, A[0], A[1], U, { f: d.f, squash: sq ? sq.v : null }); if (!sq) C.forEach(function (c, j) { s += D.circ(sx(c[0]), sy(c[1]), ping ? 2.100 : j === d.s && d.on ? 1.700 : 1.150, j === d.s && d.on ? CYAN : '#ffffff', 'stroke="' + INK + '" stroke-width=".5"'); });
        var c = C[d.s], e = [c[0] + v[0], c[1] + v[1]]; if (help) s += D.circ(sx(c[0]), sy(c[1]), 3, 'none', 'stroke="' + CYAN + '" stroke-width=".8" class="k-glow"') + D.circ(sx(G[d.s][0]), sy(G[d.s][1]), 3, 'none', 'stroke="' + CYAN + '" stroke-width=".8" class="k-glow"') + (d.f === r.f ? D.circ(sx(G[d.s][0]), sy(G[d.s][1]), 1.500, CYAN) : '');
        // the tape: across first, then up or down, and it counts
        if (v[0] || v[1]) { s += D.path('M' + sx(c[0]) + ' ' + sy(c[1]) + 'H' + sx(e[0]) + 'V' + sy(e[1]), 'none', 'stroke="' + INK + '" stroke-width="2.600"') + D.path('M' + sx(c[0]) + ' ' + sy(c[1]) + 'H' + sx(e[0]) + 'V' + sy(e[1]), 'none', 'stroke="' + CYAN + '" stroke-width="1.600"'); for (i = 1; i < Math.abs(v[0]); i++) s += D.line(sx(c[0] + i * Math.sign(v[0])), sy(c[1]) - 0.800, sx(c[0] + i * Math.sign(v[0])), sy(c[1]) + 0.800, INK, 0.400); for (i = 1; i < Math.abs(v[1]); i++) s += D.line(sx(e[0]) - 0.800, sy(c[1] + i * Math.sign(v[1])), sx(e[0]) + 0.800, sy(c[1] + i * Math.sign(v[1])), INK, 0.400); s += D.poly([[sx(e[0]), sy(e[1]) - 2.300], [sx(e[0]) + 2.300, sy(e[1])], [sx(e[0]), sy(e[1]) + 2.300], [sx(e[0]) - 2.300, sy(e[1])]], '#ffffff', 'stroke="' + INK + '" stroke-width=".6"'); if (v[0]) s += D.text(sx(c[0] + v[0] / 2), sy(c[1]) + (c[1] === 0 || v[1] < 0 ? -2 : 5.200), Math.abs(v[0]), 5, CYAN, 'middle', INK); if (v[1]) s += D.text(sx(e[0]) + (e[0] > 12 ? -3.600 : 3.600), sy(c[1] + v[1] / 2) + 1.700, Math.abs(v[1]), 5, CYAN, 'middle', INK); }
      } else {
        var out = Math.min(1, k * 2), inn = Math.max(0, k * 2 - 1); if (out < 1) s += guy(r.n, A[0], A[1], U, { f: d.f, alpha: 1 - out }) + D.rect(A[0] - z[0] * U / 2, sy(9), z[0] * U, sy(r.at[1]) - sy(9), CYAN, 0, 'opacity="' + f2(0.500 * out) + '"');
        if (inn > 0) s += (inn < 1 ? D.rect(B[0] - z[0] * U / 2, sy(9), z[0] * U, Math.max(0, sy(end[1]) - sy(9)), CYAN, 0, 'opacity="' + f2(0.500 * (1 - inn)) + '"') : '') + guy(r.n, B[0], B[1], U, { f: d.f, alpha: hit ? inn * 0.800 : inn, mood: ph === 'there' && !won ? 'mad' : '' });
        if (ph === 'there') { s += D.path('M' + A[0] + ' ' + A[1] + 'L' + B[0] + ' ' + B[1], 'none', 'stroke="' + CYAN + '" stroke-width=".5" stroke-dasharray="1.500 1.500"') + guy(r.n, A[0], A[1], U, { f: r.f ? d.f : 0, line: 'rgba(255,255,255,.45)', dash: true, w: 0.500 }); if (won) s += D.pic(X.pick(), B[0] + (end[0] > 10 ? -1 : 1) * (z[0] * U / 2 + 4), sy(end[1]) - 3, 7, 'class="k-pop"'); }
      }
      var w = r.f ? [71, 27.500] : [56, 42.500], t = ways(v); s += tag(w[0], 99, w[1], 12.500, YEL) + (t.length > 1 ? K.txt(w[0] + w[1] / 2, 104.300, t[0], 4.600, YEL) + K.txt(w[0] + w[1] / 2, 109.600, t[1], 4.600, YEL) : K.txt(w[0] + w[1] / 2, 107, t[0] || '? ? ?', 5.200, YEL)); if (!plan) s += tag(4, 99, 49, 12.500, CYAN) + K.txt(28.500, 107, ph === 'there' ? (won ? 'arrived' : 'arrived. Sort of.') : 'beaming ...', 5, CYAN); V.set(s);
    }
    var beam = function (then) { var me = run += 1; ph = 'fly'; k = 0; sound('toot'); tween(X, 1000, function (t) { if (me !== run) return; k = Math.min(0.999, t); paint(); }, function () { if (me !== run) return; k = 1; ph = 'there'; paint(); then(); }); };
    return { draw: paint,
      point: function () { if (ph !== 'plan') return null; if (!X.help) return X.teach >= 2 && !d.moved ? [sx(corners(r.at, d.f)[0][0]) + 2, sy(corners(r.at, d.f)[0][1]) + 6] : null; if (d.f !== r.f) return [66, 111]; var a = r.v[0] - d.v[0], b = r.v[1] - d.v[1]; return a ? [a > 0 ? 25 : 12, 111] : b ? [b > 0 ? 51 : 38, 111] : null; },
      miss: function () { beam(function () { var e = [r.at[0] + d.v[0], r.at[1] + d.v[1]], hit = e[0] === trapAt[0] && e[1] === trapAt[1], out = e[0] < 0 || e[1] < 0 || e[0] + z[0] > 14 || e[1] + z[1] > 9, near = d.v[0] === r.v[0] && d.v[1] === r.v[1]; sound('no'); fx.shake(st, hit ? 1.300 : 0.600); if (hit) fx.boom(st, what === 1 ? 'splash' : 'smoke', sx(e[0] + z[0] / 2), sy(e[1] + z[1] / 2), { n: 22 }); X.say(hit ? ['He arrived in the vending machine. He is number B4 now.', 'He arrived in the fish tank. The fish wants to see his ticket.', 'He arrived in the cactus. Both of them are upset.'][what] : near ? 'He arrived, but he looks the other way.' : out ? 'He arrived half outside. It is raining on that half.' : 'He arrived. Not at the gate, but he arrived.'); }); X.later(7600, function () { back(); X.say(X.askFor()); }); },
      win: function () { beam(function () { fx.boom(st, 'spark', sx(r.to[0] + z[0] / 2), sy(r.to[1] + z[1] / 2), { n: 30, colors: [YEL, CYAN, '#ffffff'] }); sound('ding'); }); X.say(['On the dot. Even his suitcase made it.', 'Arrived. Nobody is wet.', 'Perfect landing. He asks for a photo.', 'Flipped and shipped.', 'The boss cries. "It never worked before."'][X.solo ? 4 : Math.min(3, X.index)]); if (X.solo) X.sk.after(2300, function () { fx.finale(X, [YEL, CYAN, '#ff8fa3', '#ffffff']); }); } };
  }

  S.shell.add('budgetteleport', function (spec) {
    var of = function (name) { return function (G) { var v = KIND[G.r.kind][name]; return typeof v === 'function' ? v(G.r) : v; }; };
    return K.build('budgetteleport', spec, {
      picks: ['🧳', '🎒', '💼', '🎸', '🪴', '🧸'], pickKey: 'bags', pickLabel: 'He takes this with him', lines: ['What does he take with him?', 'Test the beam. Tap 3 times.'], intro: 'Pick his luggage. Then test the beam!', pickY: 106,
      hostLabel: 'The one who works here', emoji: '🧳', done: 'Budget Teleport: we got you there.', last: 'Last call. No help this time.', askSize: 4.200, cheerAt: [50, 30],
      read: function (o, nm) { var no = function (t) { fail('budgetteleport', nm + ' ' + t); }, r; if (!KIND[o.kind]) no('needs `kind`: ' + Object.keys(KIND).join(' or ')); r = KIND[o.kind].read(o, no); r.kind = o.kind; return r; },
      like: function (r) { return r.kind + ' ' + r.sort; }, height: 114, data: function (G) { return KIND[G.r.kind].data(G.r); },
      say: of('say'), ask: of('ask'), action: of('action'), why: of('why'), how: of('how'), lesson: of('lesson'), win: of('win'), tell: function (G, d) { return KIND[G.r.kind].tell(G.r, d); }, steps: function (G, slip) { return KIND[G.r.kind].steps(G.r, slip); },
      check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready(r, d); },
      scene: function (X) {
        // the warm-up: one tap, one beam, and he comes out another way every time
        var toy = function (k) { return '<svg viewBox="-34 -34 68 68" style="width:100%;height:100%;overflow:visible;pointer-events:none">' + D.rect(-24, -32, 48, 60, '#10151d', 4, 'stroke="#8a95a6" stroke-width="1.200"') + D.rect(-22, -30, 44, 56, CYAN, 3, 'opacity=".16"') + [0, 1, 2, 3].map(function (i) { return D.oval(0, -26 + i * 15, 20, 3, 'none', 'stroke="' + CYAN + '" stroke-width=".5" opacity=".5"'); }).join('') + guy('boot', 0, -1, 10, { t: [0, 2, 0, 0][k], f: [0, 0, 1, 0][k] }) + D.rect(-28, 27, 56, 6, YEL, 1) + K.txt(0, 31.800, ['BUDGET TELEPORT', 'OOPS', 'ALMOST', 'GOOD ENOUGH'][k], 4.200, INK) + D.pic(X.pick(), 28, 21, 11) + '</svg>'; };
        X.play({ html: toy(0), w: 68, h: 68, x: 50, y: 64, label: 'Test the beam', hand: [56, 84], onTap: function (k, sp) { sp.set({ html: toy(k), w: 68, h: 68 }); fx.boom(X.stage, 'ring', 50, 62, { colors: [CYAN], size: 2 }); fx.boom(X.stage, 'spark', 50, 62, { n: 14, colors: [CYAN, '#ffffff'] }); } });
        var V0 = K.view(X, 0, 24, 100, 90, 2, true), V = K.view(X, 0, 24, 100, 90, 3), sc = KIND[X.r.kind].scene(X, V), draw = sc.draw;
        sc.draw = function () { V0.set(X.step() === 0 ? D.rect(4, 30, 92, 9, INK, 1.200, 'stroke="' + YEL + '" stroke-width=".7"') + K.txt(50, 36.600, 'BUDGET TELEPORT  ·  DEPARTURES', 4.400, YEL) + guy('ell', 17, 70, 9, {}) + guy('boot', 48, 74.500, 9, {}) + guy('tri', 78, 74.500, 9, {}) + D.rect(0, 88, 100, 1, YEL) : ''); draw(); };
        sc.picked = function () { var s = X.stage.sprites.play; if (s) s.set({ html: toy(0), w: 68, h: 68 }); }; return sc;
      }
    });
  });
}());
