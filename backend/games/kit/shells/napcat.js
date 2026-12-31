/* Sidekick game shell: napcat. Cat on the Keyboard: Steve the cat keeps a diary of his naps (grades 6 to 8). It sits on core.js, look.js, pieces.js.
     kind: 'tree', days: [2, 3, 3, 4, 4, 4, 6]        how many naps he took on each day. Pull up the posts of a cat tree over the number line: one bed for each day, above its number.
                                        That is a dot plot. The slip makes itself: one bed for each different number, and on the other days he sleeps on the keyboard and writes to your boss.
         what: 'naps'                   naps a day, or 'hours' of sleep a day, or 'socks' he stole. step: 0.5 for a line with halves.
                                        days: 5 to 9 numbers, the line from the smallest to the biggest has at most 7 marks, at most 5 of one number, at least one number twice.
     kind: 'box', naps: [20, 5, 30, 10, 45, 15, 25]   how long he napped, in minutes, in the order of the diary. Stroke the row and it stands in order; clip Q1, the median and Q3 onto naps.
                                        That is a box plot. Smallest and biggest are clipped on at the ends already. The slip makes itself: the middle of the row as it stands in the diary.
                                        The box folds inside out, with Steve in it. naps: 7 or 11 whole numbers from 0 to 60. The slip has to come out of order.
   Round keys: kind, days, what, step, naps; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), toys (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, ORANGE = '#f0923c', TEAL = '#12808a', INK = '#232a3d', PINK = '#e2557a', CARD = '#c99a63', BEDS = ['#e2557a', '#12808a', '#f2b632', '#7a6bd6', '#5aa85f', '#e8743b', '#4a86d8'];
  var f2 = function (v) { return Math.round(v * 100) / 100; }, clip = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, ease = function (k) { k = clip(k, 0, 1); return k * k * (3 - 2 * k); }, num = function (a, b) { return a - b; }, half = function (v) { return typeof v === 'number' && Math.abs(v * 2 - Math.round(v * 2)) < 1e-9; };
  var tween = function (X, ms, fn, then) { var t0 = 0; if (fx.calm || !window.requestAnimationFrame) { fn(1); if (then) then(); return; } var go = function (t) { if (!X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(go); else if (then) then(); }; window.requestAnimationFrame(go); };

  K.look('napcat', { sound: 'wood|3', fx: 'chomp', sleek: { bg: ['#f3e9f3', '#d9d3ea'], acc: PINK, acc2: TEAL, light: true, pattern: 'none', crew: { style: 'bun', gear: 'phones', skin: '#e2ab82', hair: '#3b2419', top: TEAL } }, art: function (p) {
    var t = p.top, H = p.T, i, s = '', w = P.grad(['#f7eff6', '#e6deef']), f = P.grad(['#c9a27c', '#a97f59']); s += w.def + f.def + D.rect(0, 0, 100, H, w.url); for (i = 0; i < 13; i++) s += D.rect(i * 8, 0, 3.200, H, '#ffffff', 0, 'opacity=".38"');
    // the window, a plant that did not survive the cat
    s += D.rect(4, 9, 31, 24, '#ffffff', 1.500) + D.rect(5.500, 10.500, 28, 21, '#a9dcf2', 1) + P.cloud(14, 20, 0.7) + D.line(19.500, 10.500, 19.500, 31.500, '#ffffff', 1) + D.rect(2, 33, 35, 1.600, '#ffffff', 0.8);
    s += D.rect(0, t + 79, 100, H, f.url) + D.rect(0, t + 78, 100, 1.300, '#ffffff'); for (i = 0; i < 6; i++) s += D.line(0, t + 84 + i * 7, 100, t + 84 + i * 7, '#8d6743', 0.350, 'opacity=".6"'); return s;
  } });

  /* ================================================================ Steve */
  // his face, the middle at 0, 0, about 13 wide. mood: bored, sleep, wow, smug
  var face = function (mood) {
    var c = ORANGE, d = '#c96d1e', s = D.path('M-6 -1.500l-.6 -5.800 4.300 2.300h4.600l4.300 -2.300 -.6 5.800q1.200 6.300 -6 6.300t-6 -6.300z', c, 'stroke="' + d + '" stroke-width=".45"') + D.path('M-5.700 -5.300l.3 2.700 1.900 -1.500zM5.700 -5.300l-.3 2.700 -1.900 -1.500z', '#ffc2b0') + D.path('M-1.500 -4.700l.3 2M0 -4.900v2.300M1.500 -4.700l-.3 2', 'none', 'stroke="' + d + '" stroke-width=".7"'), q;
    for (q = -1; q < 2; q += 2) { s += mood === 'sleep' ? D.path('M' + (q * 2.600 - 1.200) + ' -.6q1.200 1 2.400 0', 'none', 'stroke="' + INK + '" stroke-width=".55"') : D.circ(q * 2.600, -0.700, mood === 'wow' ? 1.700 : 1.350, '#f6f3c9', 'stroke="' + INK + '" stroke-width=".25"') + D.oval(q * 2.600, -0.600, mood === 'wow' ? 0.450 : 0.650, 1.050, INK) + (mood === 'wow' ? '' : D.path('M' + (q * 2.600 - 1.500) + ' ' + (mood === 'smug' ? -0.500 : -0.900) + 'a1.450 1.450 0 0 1 3 0z', c, 'stroke="' + d + '" stroke-width=".25"')); s += [-0.500, 0.300, 1.100].map(function (a) { return D.line(q * 2.400, 1.900 + a * 0.300, q * 7.300, 1.300 + a, '#ffffff', 0.300); }).join(''); }
    return s + D.oval(0, 2.200, 2.300, 1.700, '#ffe9d2') + D.path('M-.7 1.100h1.400l-.7 .8z', PINK) + (mood === 'wow' ? D.oval(0, 3, 0.700, 0.800, '#6b2237') : D.path('M-1.300 2.600q.7 .7 1.300 0q.6 .7 1.300 0', 'none', 'stroke="' + INK + '" stroke-width=".35"'));
  };
  // curled up in a bed, or on a keyboard: 0, 0 is the middle under him, 12 wide
  var loaf = function (mood) { return D.path('M-6.500 0q-1 -6 4.500 -6h4q5.500 0 4.500 6z', ORANGE, 'stroke="#c96d1e" stroke-width=".4"') + D.path('M1 -5.800l.4 1.900M3 -5.500l.2 1.800M-1 -5.900l.2 1.900', 'none', 'stroke="#c96d1e" stroke-width=".7"') + D.path('M6.300 -.7q3.500 .2 3 -3', 'none', 'stroke="' + ORANGE + '" stroke-width="1.700"') + P.at(-3.300, -5.300, 0.780, face(mood)); };
  // as long as his nap: he stands on 0, 0, h tall and w wide
  var long = function (h, w, mood, pale) { var c = pale ? '#f6b77c' : ORANGE, z = w / 13, i, s = D.path('M' + -w * 0.300 + ' 0V' + f2(-h + 4 * z) + 'q0 -' + 3 * z + ' ' + w * 0.300 + ' -' + 3 * z + 't' + w * 0.300 + ' ' + 3 * z + 'V0z', c, 'stroke="#c96d1e" stroke-width=".4"'); for (i = 1; i * 4 < h - 7 * z; i++) s += D.line(w * 0.300, -i * 4, w * 0.080, -i * 4 - 0.4, '#c96d1e', 0.700) + D.line(-w * 0.300, -i * 4 - 1.500, -w * 0.100, -i * 4 - 1.800, '#c96d1e', 0.700); return s + D.oval(-w * 0.170, -0.300, w * 0.150, 0.900, '#ffe9d2') + D.oval(w * 0.170, -0.300, w * 0.150, 0.900, '#ffe9d2') + P.at(0, -h + 4.500 * z, z * 0.850, face(mood)); };
  var note = function (x, y, w, h, t, z) { return D.rect(x + 0.4, y + 0.7, w, h, 'rgba(60,40,80,.18)', 1.400) + D.rect(x, y, w, h, '#ffffff', 1.400, 'stroke="#cfc4dd" stroke-width=".4"') + (t ? K.txt(x + w / 2, y + h / 2 + z * 0.350, t, z, INK) : ''); };
  // a present from the cat after every round, on the window sill
  var gifts = function (X) { var i, n = Math.min(5, X.memo.gifts || 0), s = n ? D.rect(38, 6.600, 33, 1.300, '#c9a27c', 0.6) : ''; for (i = 0; i < n; i++) s += D.pic(['🧦', '🎧', '🐟', '🥨', '👓'][i], 42 + i * 6.300, 3.600, 5.800); return s; };
  function cheerUp(X, lines, at) { var st = X.stage; if (!X.demo) X.memo.gifts = (X.memo.gifts || 0) + 1; X.draw(); sound('ding'); fx.boom(st, 'star', at[0], at[1], { n: 20 }); fx.boom(st, 'confetti', 50, 92, { n: 46, colors: BEDS }); fx.fly(st, X.pick(), [96, 112], at, { size: 9, high: 24, ms: 760, spin: 300 }); X.say(lines[X.solo ? 4 : Math.min(3, X.index)]); if (X.solo) fx.finale(X, BEDS); }

  /* ================================================================ the cat tree: one bed for each day */
  var WHAT = { naps: 'his naps a day', hours: 'his hours of sleep', socks: 'the socks he stole each day'}, WEEK = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  var TREE = {
    height: 120, action: 'Good night, Steve!',
    read: function (o, no) {
      var q = o.days || [], st = o.step || 1, lo = Math.min.apply(null, q), hi = Math.max.apply(null, q), i, r = { kind: 'tree', days: q, step: st, what: WHAT[o.what || 'naps'], marks: [], ans: [], trap: [] }; if (!Array.isArray(q) || q.length < 5 || q.length > 9 || !q.every(half) || lo < 0) no('needs `days`, 5 to 9 numbers'); if (st !== 1 && st !== 0.5 || q.some(function (v) { return v / st % 1; })) no('needs `step` 1 or 0.5 that fits the numbers'); if (!r.what) no("needs `what`: 'naps', 'hours' or 'socks'");
      for (i = lo; i <= hi + 1e-9; i += st) r.marks.push(f2(i)); if (r.marks.length > 7 || r.marks.length < 3) no('needs a line with 3 to 7 marks'); r.ans = r.marks.map(function (m) { return q.filter(function (v) { return v === m; }).length; }); r.trap = r.ans.map(function (n) { return n ? 1 : 0; }); if (Math.max.apply(null, r.ans) > 5 || Math.max.apply(null, r.ans) < 2) no('needs a number that comes 2 to 5 times'); r.top = r.marks[r.ans.indexOf(Math.max.apply(null, r.ans))]; r.many = r.ans.reduce(function (a, b) { return a + b; }, 0); return r;
    },
    data: function (r) { return { c: r.marks.map(function () { return 0; }) }; },
    say: function () { return 'Pull a post up to add beds. Down takes them away. He never uses a bed twice.'; },
    ask: function (r) { return 'Make a dot plot of ' + r.what + '. One bed is one dot.'; },
    win: function (r) { return r.many + ' days, ' + r.many + ' beds. The most are over ' + r.top + ': ' + Math.max.apply(null, r.ans) + ' days.'; },
    why: function (r) { return 'You made one bed for each number. But ' + r.top + ' is in the diary ' + r.ans[r.marks.indexOf(r.top)] + ' times. Every day needs its own bed.'; },
    tell: function (r, d) { if (TREE.trap(r, d)) return null; var i = 0; while (d.c[i] === r.ans[i]) i += 1; return 'Look at ' + r.marks[i] + '. It is in the diary ' + (r.ans[i] === 0 ? '0 times' : r.ans[i] === 1 ? 'once' : r.ans[i] + ' times') + ', and you have ' + d.c[i] + ' bed' + (d.c[i] === 1 ? '' : 's') + ' there.'; },
    how: function (r) { return ['Take the days one by one.', { at: 0, say: 'For each day, one more bed over its number.' }]; },
    lesson: function (r) { var at = r.marks.indexOf(r.top), before = r.ans.slice(0, at).filter(Boolean).length, k = Math.max.apply(null, r.ans); return ['There are ' + r.many + ' days in the diary, so we need ' + r.many + ' beds.', { at: before, say: r.top + ' is there ' + k + ' times. So ' + k + ' beds over the ' + r.top + '.' }, { at: r.many, say: 'Count the beds: ' + r.many + '. No day is left out.' }]; },
    steps: function (r, slip) { return (slip ? r.trap : r.ans).map(function (n, i) { return n ? { tap: 'c' + i, times: n } : null; }).filter(Boolean); },
    check: function (r, d) { return r.ans.join() === d.c.join(); }, trap: function (r, d) { return r.trap.join() === d.c.join(); }, ready: function (r, d) { return d.c.some(Boolean); },
    scene: function (X) {
      var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 96, 3), n = r.marks.length, W = Math.min(14, 92 / n), X0 = 50 - n * W / 2, FL = 89, BH = 8.800, show = null, run = 0, z = Math.min(1, W / 13.500), home = function () { if (show) { run += 1; show = null; } }, cx = function (i) { return X0 + (i + 0.5) * W; };
      var N = r.days.length, CW = Math.min(12, 95 / N), chip = function (i) { return 50 - N * CW / 2 + (i + 0.5) * CW; };
      var set = function (i, v) { home(); v = clip(v, 0, 5); if (v === d.c[i]) { sound('no'); return; } sound(v > d.c[i] ? 'pop' : 'tick'); d.c = d.c.map(function (q, j) { return j === i ? v : q; }); d.moved = d.c.some(Boolean); if (v > 0) fx.boom(st, 'dust', cx(i), FL - v * BH + 4, { n: 6, colors: [BEDS[i % 7], '#ffffff'] }); };
      r.marks.forEach(function (m, i) { K.hot(X, 'c' + i, cx(i), 66, W, 44, 'One more bed over ' + m, function () { set(i, d.c[i] + 1); }); K.hot(X, 'm' + i, cx(i), 94, W, 9.600, 'One bed fewer over ' + m, function () { set(i, d.c[i] - 1); }); });
      // a hand on a post: up is more beds, down is fewer, a tap is one more
      var g0 = null, el = K.touch(st, { x: X0, y: 42, w: n * W, h: 47, z: 12, on: function () { return X.started() && !X.won() && !show; }, relative: true, start: function (p) { var i = clip(Math.floor((p[0] - X0) / W), 0, n - 1); g0 = { i: i, v: d.c[i], y: p[1], far: 0 }; }, value: function () { return g0 ? d.c[g0.i] : 0; }, want: function (x, y) { if (!g0) return 0; g0.far = Math.max(g0.far, Math.abs(y - g0.y)); return clip(g0.v + Math.round((g0.y - y) / BH), 0, 5); }, set: function (v) { X.wave += 1; set(g0.i, v); X.say(X.askFor()); X.draw(); st.changed(); } });
      if (el) el.addEventListener('pointerup', function () { if (g0 && g0.far < 3) { var sp = st.sprites['c' + g0.i]; if (sp) sp.el.click(); } g0 = null; });
      // which bed every day gets: the next free one over its number, or none
      var plan = function () { var used = d.c.map(function () { return 0; }); return r.days.map(function (v) { var i = r.marks.indexOf(v); used[i] += 1; return used[i] <= d.c[i] ? [i, used[i]] : null; }); };
      var bed = function (i, j) { return [cx(i), FL - (j - 1) * BH - 2.300]; }, LAP = [50, 112];
      function paint() {
        var s = gifts(X), i, j, P0 = show ? show.plan : null, t = show ? show.k * (N + 0.6) : 0, now = Math.min(N - 1, Math.floor(t)), fr = clip((t - now) * 2.200, 0, 1), done = show ? Math.min(N, Math.floor(t + 0.550)) : 0, left = P0 ? P0.filter(function (q, i) { return !q && i < done; }).length : 0;
        // the diary
        for (i = 0; i < N; i++) { var x = chip(i), y = 27, bad = show && i < done && !P0[i]; s += note(x - CW / 2 + 0.500, y, CW - 1, 11.500) + D.rect(x - CW / 2 + 0.500, y, CW - 1, 3.300, bad ? PINK : TEAL, 1.200) + K.txt(x, y + 2.600, WEEK[i % 7], 2.700, '#ffffff') + K.txt(x, y + 9.600, r.days[i], r.step < 1 ? 5 : 6, bad ? PINK : INK) + (show && i === now && show.k < 1 ? D.rect(x - CW / 2 + 0.2, y - 0.3, CW - 0.4, 12.100, 'none', 1.500, 'stroke="' + ORANGE + '" stroke-width="1"') : ''); if (X.help && !show && r.days[i] === r.top) s += D.path('M' + (x - 1.800) + ' ' + (y + 13.500) + 'h3.600', 'none', 'stroke="' + PINK + '" stroke-width="1.100"'); }
        // the line, the posts and the beds
        s += D.rect(X0 - 1.500, FL, n * W + 3, 2.200, '#8a5f3c', 1) + D.rect(X0 - 1.500, FL + 2.200, n * W + 3, 8.200, '#fffaf0', 1.200, 'stroke="#d9c7b0" stroke-width=".4"');
        for (i = 0; i < n; i++) { var h = d.c[i] * BH; s += D.rect(cx(i) - 1.100, FL - h - 3.500, 2.200, h + 3.500, '#d9b98c', 0.8) + [0, 1, 2].map(function (q) { return D.line(cx(i) - 1.100, FL - q * 1.100 - 0.500, cx(i) + 1.100, FL - q * 1.100 - 0.900, '#b08a58', 0.250); }).join('') + D.circ(cx(i), FL - h - 3.800, 1.700, BEDS[i % 7], 'stroke="#ffffff" stroke-width=".4"') + D.line(cx(i), FL, cx(i), FL + 2.600, INK, 0.500) + K.txt(cx(i), FL + 8.300, r.marks[i], r.step < 1 && String(r.marks[i]).length > 2 ? 4.600 : 5.600, INK);
          for (j = 1; j <= d.c[i]; j++) { var b = bed(i, j), who = P0 ? P0.findIndex(function (q) { return q && q[0] === i && q[1] === j; }) : -1; s += D.oval(b[0], b[1] + 1.200, W * 0.440, 1.900, P.dark(BEDS[i % 7], 0.2)) + D.oval(b[0], b[1] + 0.500, W * 0.440, 1.800, BEDS[i % 7]) + D.oval(b[0], b[1] + 0.200, W * 0.330, 1.050, '#fff4e8'); if (who >= 0 && who < done) s += (who === done - 1 && show.k < 1 ? '' : D.path('M' + (b[0] - W * 0.260) + ' ' + (b[1] + 0.300) + 'q' + W * 0.260 + ' -4.600 ' + W * 0.520 + ' 0z', '#ffffff', 'opacity=".9"')) + K.txt(b[0], b[1] - 0.100, WEEK[who % 7], 2.700, '#8a7f95'); else if (show && show.k >= 1 && who < 0) s += D.pic('🦝', b[0], b[1] - 2.600, 6.500, 'class="k-pop"'); } }
        if (!show && !d.moved) for (i = 0; i < n; i++) s += D.path('M' + cx(i) + ' ' + (FL - 8) + 'v-5m-1.700 1.700l1.700 -1.700 1.700 1.700', 'none', 'stroke="' + PINK + '" stroke-width=".9" class="k-glow"');
        // your desk: the laptop that he likes so much
        s += D.rect(15, 116.500, 84, 3.500, '#7a5636', 1) + D.rect(35, 101, 30, 11, '#2b3350', 1) + D.rect(36, 102, 28, 9, left ? '#ffffff' : '#dfeaf6', 0.5) + D.path('M31 116.500l3.500 -4.500h31l3.500 4.500z', '#8d97b3') + D.path('M35 115.500l1.800 -2.500h26.400l1.800 2.500z', '#5b6685');
        s += left ? K.txt(37.500, 105, 'To: Boss', 2.700, PINK, 'start') + K.txt(37.500, 109.300, 'hjkhhhhhhhh'.slice(0, 3 + left * 2), 3.600, INK, 'start') : K.txt(50, 107.900, show ? 'all quiet' : 'To: Boss', 3.200, '#7f8cab');
        s += D.pic('☕', 24, 112, 7) + D.pic('🪴', 73, 111.500, 9, left ? 'transform="rotate(-80 73 114)"' : '');
        // Steve: he waits on the desk, and then he goes to bed, every day
        var pos = function (q) { return q < 0 ? [88, 116.500, 1.050] : P0[q] ? [bed(P0[q][0], P0[q][1])[0] + 0.800, bed(P0[q][0], P0[q][1])[1] + 0.300, 0.700 * z + 0.120] : [LAP[0] + 1, LAP[1] + 3.500, 1.250]; }, A, B; if (!show) s += P.at(88, 116.500, 1.050, loaf('bored')); else { A = pos(now - 1); B = pos(now); var e = ease(fr); s += P.at(A[0] + (B[0] - A[0]) * e, A[1] + (B[1] - A[1]) * e - Math.sin(e * Math.PI) * 13, A[2] + (B[2] - A[2]) * e, loaf(fr < 1 ? 'smug' : P0[now] ? 'sleep' : 'bored')); if (fr >= 1 && P0[now]) s += K.txt(B[0] + 6, B[1] - 8, 'z', 4, '#8a7f95'); }
        V.set(s); r.marks.forEach(function (m, i) { ['c', 'm'].forEach(function (q) { var sp = st.sprites[q + i]; if (sp && X.started()) { if (X.won()) sp.hide(); else sp.show(); } }); });
      }
      var week = function (then) { var me = run += 1, was = -1; show = { k: 0, plan: plan() }; paint(); tween(X, 460 * N, function (k) { if (me !== run || !show) return; var at = Math.floor(k * (N + 0.6) + 0.550) - 1; if (at !== was && at >= 0 && at < N) { was = at; sound(show.plan[at] ? 'pop' : 'no'); if (!show.plan[at]) fx.boom(st, 'smoke', LAP[0], LAP[1] - 2, { n: 5, size: 0.6 }); } show.k = k; paint(); }, function () { if (me !== run) return; show.k = 1; paint(); then(show.plan.filter(function (q) { return !q; }).length, d.c.reduce(function (a, b) { return a + b; }, 0) - show.plan.filter(Boolean).length); }); };
      warmup(X);
      return {
        draw: function () { if (X.hall) X.hall(); paint(); }, picked: function () { if (X.hall) X.hall(); },
        point: function () { if (show || g0) return null; if (X.help) { for (var i = 0; i < n; i++) if (d.c[i] !== r.ans[i]) return d.c[i] < r.ans[i] ? [cx(i) + 3, FL - d.c[i] * BH - 2] : [cx(i) + 3, 99]; return null; } return X.teach >= 2 && !d.moved ? [cx(n - 1) + 3, FL - 1] : null; },
        miss: function () { week(function (no, more) { sound('no'); X.say(no ? (no === 1 ? 'One day' : no + ' days') + ' without a bed. Your boss got ' + (no === 1 ? 'an email' : no + ' emails') + ': “hjkhhhh”.' : more + (more === 1 ? ' bed was' : ' beds were') + ' left over. A raccoon says thank you.'); X.later(7000, function () { home(); X.say(X.askFor()); }); }); },
        win: function () { X.say('He looks. He thinks. He goes to bed.'); week(function () { cheerUp(X, ['He slept in every bed. He liked none of them.', 'Not one email. You could work, if you wanted to.', 'Steve gives the tree two stars. That is a lot.', 'He sleeps. You are not allowed to move now.', 'The best cat tree in town. He prefers the bag it came in.'], [50, 60]); }); }
      };
    }
  };

  /* ================================================================ the box: the middle half of all his naps */
  var NAMES = ['smallest', 'Q1', 'median', 'Q3', 'biggest'], CLIPS = ['#7f8cab', '#7a6bd6', '#e2557a', '#7a6bd6', '#7f8cab'];
  var BOX = {
    height: 116, action: 'Fold the box!',
    read: function (o, no) {
      var q = o.naps || [], n = q.length, r; if (!Array.isArray(q) || (n !== 7 && n !== 11) || !q.every(function (v) { return typeof v === 'number' && v % 1 === 0 && v >= 0 && v <= 60; })) no('needs `naps`, 7 or 11 whole numbers from 0 to 60'); r = { kind: 'box', L: q, n: n, S: q.slice().sort(num), at: n === 7 ? [0, 1, 3, 5, 6] : [0, 2, 5, 8, 10] }; r.ans = r.at.map(function (i) { return r.S[i]; }); r.trap = r.at.map(function (i) { return q[i]; });
      if (r.trap.every(function (v, i) { return !i || v >= r.trap[i - 1]; })) no('has a slip that is in order: ' + r.trap.join(', ')); if (r.ans[1] === r.ans[2] || r.ans[2] === r.ans[3] || r.ans[3] - r.ans[1] < 10) no('needs a box that is wider: ' + r.ans.join(', ')); return r;
    },
    data: function (r) { return { sorted: 0, c: [0, -1, -1, -1, r.n - 1], on: 1 }; },
    row: function (r, d) { return d.sorted ? r.S : r.L; }, got: function (r, d) { var L = BOX.row(r, d); return d.c.map(function (i) { return i < 0 ? null : L[i]; }); },
    say: function () { return 'Tap a nap to clip Q1, then the median, then Q3. Stroke the cats to line them up.'; },
    ask: function (r) { return 'Order a box for Steve. Clip Q1, the median and Q3 onto his naps!'; },
    win: function (r) { return 'In order: ' + r.S.join(', ') + '. Median ' + r.ans[2] + ', and the box goes from ' + r.ans[1] + ' to ' + r.ans[3] + '.'; },
    why: function (r) { return r.L[0] > r.L[1] && r.S.slice().reverse().join() === r.L.join() ? 'This row goes from long to short, so Q1 and Q3 changed places. Put the short naps first.' : 'You took the middle of a messy row. First put the naps in order. Then the median has as many shorter naps as longer ones.'; },
    tell: function (r, d) { if (BOX.trap(r, d)) return null; if (!d.sorted) return 'The naps are not in order yet. Stroke along the cats.'; var g = BOX.got(r, d), h = (r.n - 1) / 2; return g[2] !== r.ans[2] ? 'The median is the middle nap: ' + h + ' shorter ones on this side, ' + h + ' longer ones on that side.' : g[0] !== r.ans[0] || g[4] !== r.ans[4] ? 'The gray clips belong on the smallest and the biggest nap.' : 'The median is right. Q1 is the middle of the ' + h + ' short ones, Q3 the middle of the ' + h + ' long ones.'; },
    how: function () { return ['First put the naps in order. Stroke the cats!', { at: 1, say: 'Then clip Q1, the median and Q3.' }]; },
    lesson: function (r) { var h = (r.n - 1) / 2; return [(r.S.slice().reverse().join() === r.L.join() ? 'The diary goes from long to short.' : 'The diary is a mess.') + ' In order: ' + r.S.join(', ') + '.', { at: 1, say: 'The median is the one in the middle: ' + r.ans[2] + '. It has ' + h + ' on each side.' }, { at: 4, say: 'Q1 is the middle of the left ' + h + ': ' + r.ans[1] + '. Q3 is the middle of the right ' + h + ': ' + r.ans[3] + '.' }]; },
    steps: function (r, slip) { return (slip ? [] : [{ tap: 'sort' }]).concat([1, 2, 3].map(function (i) { return { tap: 'k' + r.at[i] }; })); },
    check: function (r, d) { return BOX.got(r, d).join() === r.ans.join(); }, trap: function (r, d) { return !d.sorted && d.c.join() === r.at.join(); }, ready: function (r, d) { return d.c.every(function (i) { return i >= 0; }); },
    scene: function (X) {
      var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 92, 3), n = r.n, W = n === 7 ? 13.200 : 8.700, X0 = 50 - n * W / 2, FY = 58, show = null, run = 0, mix = 1, slide = 0, home = function () { if (show) { run += 1; show = null; } }, cx = function (i) { return X0 + (i + 0.5) * W; }, HT = function (v) { return 9.500 + v * 0.330; }, LX = function (v) { return 7 + v * 86 / 60; }, AY = 98;
      // the same naps, once as they stand in the diary and once in order: from where to where each one walks
      var to = r.L.map(function (v, i) { return [v, i]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).map(function (q) { return q[1]; }), spot = function (i) { var j = to.indexOf(i), a = d.sorted ? i : j, b = d.sorted ? j : i; return cx(a) + (cx(b) - cx(a)) * ease(mix); };
      var hang = function (i) { home(); var k = d.on, c = d.c.slice(); c[k] = i; d.c = c; d.moved = true; sound('ding'); fx.boom(st, 'spark', cx(i), FY + 6, { n: 8, colors: [CLIPS[k], '#ffffff'] }); var next = [1, 2, 3].filter(function (q) { return c[q] < 0; })[0]; if (next) d.on = next; };
      var sort = function () { home(); d.sorted = d.sorted ? 0 : 1; d.moved = true; sound('whoosh'); mix = 0; var me = slide += 1; tween(X, 520, function (k) { if (me === slide) { mix = k; paint(); } }); };
      var i; for (i = 0; i < n; i++) (function (i) { K.hot(X, 'k' + i, cx(i), 47, W, 23, 'The nap at place ' + (i + 1), function () { hang(i); }); })(i);
      NAMES.forEach(function (t, k) { X.key('p' + k, k === 0 ? 'min' : k === 4 ? 'max' : k === 2 ? 'median' : t, [9.5, 26, 46, 66, 82.5][k], [13, 14, 21, 14, 13][k], false, 'Take the clip ' + t, function () { home(); d.on = k; sound('tick'); }, 4.200, 109.500, 10); });
      X.key('sort', '⇄', 94.500, 9.600, false, 'Short to long, or back to the diary', sort, 5, 109.500, 10);
      // a finger on the cats: a tap clips, a stroke along them puts them in order. On the clips: carry one along
      var g0 = null, at = function (e) { var q = st.el.getBoundingClientRect(), u = q.width / 100; return [(e.clientX - q.left) / u, (e.clientY - q.top) / u]; }, press = function (id) { var sp = st.sprites[id]; if (sp) sp.el.click(); }, live = function () { return X.started() && !X.won() && !show; };
      var el = K.touch(st, { x: X0, y: 28, w: n * W, h: 31, z: 12, on: live }); if (el) { el.addEventListener('pointerdown', function (e) { if (live()) g0 = at(e); }); el.addEventListener('pointerup', function (e) { if (!g0) return; var p = at(e), a = g0; g0 = null; if (Math.abs(p[0] - a[0]) > 13) press('sort'); else if (Math.abs(p[0] - a[0]) < 5) press('k' + clip(Math.floor((p[0] - X0) / W), 0, n - 1)); }); el.addEventListener('pointercancel', function () { g0 = null; }); }
      var c0 = -1; K.touch(st, { x: X0, y: 59.500, w: n * W, h: 12, z: 12, on: live, relative: true, start: function (p) { var best = 1e9; c0 = -1; d.c.forEach(function (i, k) { if (i >= 0 && Math.abs(cx(i) - p[0]) < best) { best = Math.abs(cx(i) - p[0]); c0 = k; } }); if (best > W * 0.900) c0 = -1; else { d.on = c0; X.draw(); } }, value: function () { return c0 < 0 ? 0 : d.c[c0]; }, want: function (x) { return c0 < 0 ? 0 : clip(Math.floor((x - X0) / W), 0, n - 1); }, set: function (v) { if (c0 < 0) return; home(); var c = d.c.slice(); c[c0] = v; d.c = c; d.moved = true; sound('tick'); X.wave += 1; X.say(X.askFor()); X.draw(); st.changed(); } });
      function paint() {
        var s = gifts(X), i, k = show ? show.k : 0, L = BOX.row(r, d), g = BOX.got(r, d), ok = BOX.check(r, d), drop = ease(k * 2.600), fold = ease((k - 0.400) * 3), tw = !g.every(function (v, i) { return v != null && (!i || v >= g[i - 1]); }), h;
        s += D.rect(X0 - 1.500, FY, n * W + 3, 1.800, '#8a5f3c', 0.8);
        for (i = 0; i < n; i++) { s += P.at(spot(i), FY, 1, long(HT(r.L[i]), W * 0.960, show && k > 0.500 ? (ok ? 'sleep' : 'wow') : 'sleep', false)) + D.rect(spot(i) - W * 0.330, FY - 6.200, W * 0.660, 5, '#ffffff', 1.500) + K.txt(spot(i), FY - 2.300, r.L[i], n === 7 ? 4.600 : 3.700, INK); }
        // the clips and their strings
        for (i = 0; i < 5; i++) if (d.c[i] >= 0) { var x = cx(d.c[i]), y0 = FY + 5.500, same = d.c.filter(function (q, j) { return j < i && q === d.c[i]; }).length; if (show) { var tx = LX(g[i]); s += D.path('M' + x + ' ' + y0 + 'L' + f2(x + (tx - x) * drop) + ' ' + f2(y0 + (AY - 5 - y0) * drop), 'none', 'stroke="' + CLIPS[i] + '" stroke-width=".8"'); } y0 += same * 3; s += D.rect(x - 1.200, FY + 0.5, 2.400, 4.500, CLIPS[i], 0.7) + D.rect(x - (i % 4 ? 5 : 4), y0 - 1, i % 4 ? 10 : 8, 6.400, CLIPS[i], 2, d.on === i && !show ? 'stroke="' + INK + '" stroke-width=".9"' : '') + K.txt(x, y0 + 3.500, ['min', 'Q1', 'med', 'Q3', 'max'][i], i % 4 ? 4.100 : 3.400, '#ffffff'); }
        // the line of minutes. The box folds itself between Q1 and Q3
        s += D.rect(2, AY - 1, 96, 7.300, '#fffaf0', 1.200, 'stroke="#d9c7b0" stroke-width=".4"') + D.line(5, AY, 95, AY, INK, 0.600); for (i = 0; i <= 60; i += 5) s += D.line(LX(i), AY - (i % 10 ? 0.7 : 1.200), LX(i), AY + (i % 10 ? 0.7 : 1.200), INK, 0.450) + (i % 10 ? '' : K.txt(LX(i), AY + 5, i, 3.600, INK));
        if (show && fold > 0) {
          var a = LX(g[1]), b = LX(g[3]), m = LX(g[2]), lo = LX(g[0]), hi = LX(g[4]), top = AY - 13.500 * fold, l = Math.min(a, b), w = Math.max(3, Math.abs(b - a)), flip = tw ? 'transform="rotate(' + f2(180 * fold) + ' ' + f2(l + w / 2) + ' ' + f2((AY + top) / 2 - 1) + ')"' : '';
          // the whiskers are his tail and one very long arm
          s += D.path('M' + f2(a) + ' ' + (AY - 5) + 'Q' + f2((a + lo) / 2) + ' ' + (AY - 5 + (tw ? 9 : -2)) + ' ' + f2(a + (lo - a) * fold) + ' ' + (AY - 5), 'none', 'stroke="' + ORANGE + '" stroke-width="2.600"') + D.path('M' + f2(b) + ' ' + (AY - 5) + 'Q' + f2((b + hi) / 2) + ' ' + (AY - 5 + (tw ? -9 : 1)) + ' ' + f2(b + (hi - b) * fold) + ' ' + (AY - 5), 'none', 'stroke="' + ORANGE + '" stroke-width="2.600"') + D.circ(b + (hi - b) * fold, AY - 5, 1.700, '#ffe9d2', 'stroke="#c96d1e" stroke-width=".4"') + D.line(lo, AY - 8, lo, AY - 2, '#7f8cab', 0.8) + D.line(hi, AY - 8, hi, AY - 2, '#7f8cab', 0.8);
          s += '<g ' + flip + '>' + D.poly([[l - 3, top - 3], [l, top], [l + w, top], [l + w + 3, top - 3], [l + w, top + 2], [l, top + 2]], P.light(CARD, 0.15), 'stroke="#8d6538" stroke-width=".4"') + P.at(tw ? l + w / 2 : clip(m, l + 3, l + w - 3), top - 1.500, 1.050 * fold, face(tw ? 'wow' : ok ? 'smug' : 'bored')) + D.rect(l, top + 1, w, AY - top - 1, CARD, 0.6, 'stroke="#8d6538" stroke-width=".6"') + '</g>' + D.line(m, top + 1, m, AY - 0.500, PINK, 1.300) + (tw ? '' : K.txt((l + w / 2), AY - 3.500, w > 14 ? 'STEVE' : '', 4.200, '#8d6538'));
          if (k > 0.700) for (i = 0; i < n; i++) s += D.circ(LX(L[i]), AY - 16.800 - 5 * fold - r.S.indexOf(L[i]) % 1, 0.900, INK, 'opacity=".55"');
        } else if (!show) s += K.txt(50, AY - 8, 'minutes', 3.600, '#8a7f95') + P.at(90, AY - 1, 0.900, loaf('bored')) + D.path('M9 ' + (AY - 4) + 'l16 -5 7 3 -16 5zM12 ' + (AY - 9) + 'l15 -5 7 3 -16 5z', CARD, 'stroke="#8d6538" stroke-width=".4"');
        V.set(s); NAMES.forEach(function (t, k) { var sp = st.sprites['p' + k]; if (sp && X.started()) { if (X.won()) sp.hide(); else { sp.show(); if (sp.__on !== (d.on === k)) { sp.__on = d.on === k; sp.set({ html: K.tile(k === 0 ? 'min' : k === 4 ? 'max' : t, sp.__on, 4.200) }); } } } }); var so = st.sprites.sort; if (so && X.started()) { if (X.won()) so.hide(); else so.show(); }
      }
      var go = function (then) { var me = run += 1, was = 0; show = { k: 0 }; sound('whoosh'); paint(); tween(X, 2300, function (k) { if (me !== run || !show) return; if (was < 0.420 && k >= 0.420) sound('chop'); was = k; show.k = k; paint(); }, function () { if (me !== run) return; show.k = 1; paint(); then(); }); };
      warmup(X);
      return {
        draw: function () { if (X.hall) X.hall(); paint(); }, picked: function () { if (X.hall) X.hall(); },
        point: function () { if (show || g0) return null; if (X.help) { if (BOX.check(r, d)) return null; if (!d.sorted) return [97, 113]; var g = BOX.got(r, d), k = [2, 1, 3, 0, 4].filter(function (q) { return g[q] !== r.ans[q]; })[0]; return d.on !== k ? [[12, 29, 49, 69, 85][k], 113] : [cx(r.at[k]) + 2, 54]; } return X.teach >= 2 && !d.moved ? [29, 113] : null; },
        miss: function () { go(function () { var g = BOX.got(r, d), tw = !g.every(function (v, i) { return !i || v >= g[i - 1]; }); sound('no'); if (tw) fx.shake(st, 0.9); X.say(tw ? 'The box folded inside out. Steve is in there somewhere.' : 'It is a box. But half of his naps should fit in, and they do not.'); X.later(7000, function () { home(); X.say(X.askFor()); }); }); },
        win: function () { X.say('Fold, fold, fold, tape.'); go(function () { cheerUp(X, ['“If it fits, I sits,” says his face.', 'A perfect box. He looks at you like you owe him one.', 'He will never come out again.', 'The delivery man rang. Steve signed.', 'The middle half of a cat, exactly.'], [LX(r.ans[2]), AY - 14]); }); }
      };
    }
  };

  /* ================================================================ first, touch the cat */
  function toy(n) { return '<svg viewBox="-16 -20 32 32" style="width:100%;height:100%;overflow:visible;pointer-events:none">' + (n < 3 ? D.path('M-13 11l3 -5h20l3 5z', '#8d97b3') + D.path('M-10 10l1.600 -3h16.800l1.600 3z', '#5b6685') + P.at(0.500, 8, 1.700, loaf(['bored', 'smug', 'wow'][n])) : D.path('M-13 11l3 -5h20l3 5z', '#8d97b3') + D.path('M-10 10l1.600 -3h16.800l1.600 3z', '#5b6685') + P.at(1, 7.500, 1, long(27, 15, 'wow'))) + '</svg>'; }
  function warmup(X) {
    X.play({ html: toy(0), w: 66, h: 66, x: 50, y: 66, label: 'Steve, on your keyboard', hand: [60, 72], onTap: function (n, sp) { sp.set({ html: toy(Math.min(3, n)), w: 66, h: 66 }); sound(n > 2 ? 'ding' : 'pop'); fx.note(X.stage, 28 + n * 12, 40, ['', 'hjk', 'ggg', 'zzzz'][n] || '', PINK); } });
    if (!X.gate) return; var V0 = K.view(X, 0, 24, 100, 74, 2, true); X.hall = function () { V0.set(X.step() === 0 ? P.at(50, 96, 1.700, D.path('M-17 0l3 -6h28l3 6z', '#8d97b3') + D.path('M-13 -1.200l1.600 -3.600h22.800l1.600 3.600z', '#5b6685') + P.at(1, -3.600, 1.900, loaf('bored'))) : ''); }; X.hall();
  }

  var KIND = { tree: TREE, box: BOX }, of = function (r) { return KIND[r.kind]; };
  S.shell.add('napcat', function (spec) {
    return K.build('napcat', spec, {
      picks: ['🧶', '🐟', '🐁', '🧦', '🪶', '🔔'], pickKey: 'toys', pickLabel: 'This one', lines: ['This is Steve. What does he like?', 'You have to work. Tap him 3 times.'], intro: 'Pick something for Steve.', emoji: '🐈', host: '🐈', done: 'Steve is asleep. You may work now. Quietly.', last: 'The last one. He is watching you.', askSize: 4,
      height: function (G) { return of(G.r).height; }, action: function (G) { return of(G.r).action; },
      read: function (o, name) { var no = function (m) { fail('napcat', name + ' ' + m); }; if (!KIND[o.kind]) no("needs `kind`: 'tree' or 'box'"); return KIND[o.kind].read(o, no); },
      like: function (r) { return r.kind + (r.kind === 'box' ? r.n : ''); },
      data: function (G) { return of(G.r).data(G.r); }, say: function (G) { return of(G.r).say(G.r); }, ask: function (G) { return of(G.r).ask(G.r); }, win: function (G) { return of(G.r).win(G.r); }, why: function (G) { return of(G.r).why(G.r); }, tell: function (G, d) { return of(G.r).tell(G.r, d); },
      how: function (G) { return of(G.r).how(G.r); }, lesson: function (G) { return of(G.r).lesson(G.r); }, steps: function (G, slip) { return of(G.r).steps(G.r, slip); }, check: function (r, d) { return of(r).check(r, d); }, trap: function (r, d) { return of(r).trap(r, d); }, ready: function (r, d) { return of(r).ready(r, d); },
      scene: function (X) { return of(X.r).scene(X); }
    });
  });
})();
