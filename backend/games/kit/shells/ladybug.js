/* Sidekick game shell: ladybug. Ladybug Spots, a paint shop on a leaf for ladybugs who want to fly tonight (parts of a number). It sits on core.js, look.js, pieces.js.
   The child dabs the spots on with a fingertip: a tap on a wing paints one there, a tap on a painted spot wipes it off. Then she takes off.
   The right number: she hums in the air, and next round she sits on the twig and watches. Any other number: up, wobble, plop, on her back with six legs in the air.
     whole: 7, part: 3      one wing already has 3 spots. The other wing gets the rest (4). `whole: 10` is the partners-of-ten game.       trap: 7 (the wing in the slip)
     split: 5               both wings are empty. Any two parts that make 5, but not a way already used in this game (the twig remembers).    trap: [3, 3]
   Ten places a wing: five in a row along the middle, then five outside, so 7 is seen as five and two.
   Teaching fades: round 1 counts on along the new spots (8, 9, 10) and writes 7 + 3 = 10, round 2 writes 7 + ? = 10, then nothing until a miss.
   Round keys: whole (2 to 10) and part, or split (2 to 10); trap; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, sound = K.sound, INK = '#2a2140', CX = 50, CY = 70, R = 22;
  var HUES = { '🔴': '#f0483e', '🟠': '#ff9433', '🟡': '#ffcf3f', '🟢': '#6cc558', '🔵': '#54b4f5', '🟣': '#a77bf0' };

  K.look('ladybug', { world: 'none|none|0||bell|0', host: '🐞', fx: 'whoosh', art: function (p) {
    var H = p.T, t = p.top, sky = P.grad(['#8fd9ff', '#c9f0ff', '#f7ffd9', '#d3f2a5']), s = sky.def + D.rect(0, 0, 100, H, sky.url), i, r = 17;
    s += P.sun(86, t + 2, 6) + P.cloud(18, t - 8, 1, '#ffffff') + P.cloud(56, t - 13, 0.7, '#ffffff', 'opacity=".9"');
    for (i = 0; i < 16; i++) { r = (r * 43 + 19) % 101; s += D.circ(r * 0.99, t + 36 + (i * 17) % 66, 2.5 + r % 7, i % 2 ? '#ffffff' : '#fff3a8', 'opacity="' + (0.12 + (r % 5) * 0.03).toFixed(2) + '"'); }
    // a forest of grass, from very close
    for (i = 0; i < 17; i++) { r = (r * 37 + 23) % 101; var x = -4 + i * 6.6, h = 44 + r % 40, b = (r % 13) - 6; s += D.path('M' + x + ' ' + H + 'Q' + (x + 1 + b * 0.2) + ' ' + (H - h * 0.6) + ' ' + (x + 3 + b) + ' ' + (H - h) + 'Q' + (x + 5 + b * 0.3) + ' ' + (H - h * 0.5) + ' ' + (x + 7) + ' ' + H + 'z', ['#8fd16f', '#7cc565', '#a5db7f'][i % 3], 'opacity=".75"'); }
    [[7, 74, '#ff7aa2'], [94, 82, '#ffb84d'], [90, 66, '#ff7aa2']].forEach(function (q, j) { s += D.path('M' + q[0] + ' ' + H + 'Q' + (q[0] + 3 - j * 2) + ' ' + (t + q[1] + 14) + ' ' + q[0] + ' ' + (t + q[1]), 'none', 'stroke="#4d9a4a" stroke-width="1.300"'); for (i = 0; i < 7; i++) s += D.oval(q[0], t + q[1] - 4, 1.9, 3.7, i % 2 ? q[2] : P.light(q[2], 0.25), 'transform="rotate(' + i * 51.4 + ' ' + q[0] + ' ' + (t + q[1]) + ')"'); s += D.circ(q[0], t + q[1], 2.3, '#ffd23f'); });
    // the leaf that is the shop
    var g = P.grad(['#7ed06a', '#3f9d4f']); s += g.def + D.oval(50, t + 90, 47, 17, 'rgba(20,70,30,.22)') + D.path('M-2 ' + (t + 84) + 'Q22 ' + (t + 62) + ' 58 ' + (t + 66) + 'T104 ' + (t + 80) + 'Q84 ' + (t + 108) + ' 48 ' + (t + 106) + 'T-2 ' + (t + 84) + 'z', g.url, 'stroke="#2f8042" stroke-width=".8"') + D.path('M-2 ' + (t + 84) + 'Q50 ' + (t + 82) + ' 104 ' + (t + 80) + 'M22 ' + (t + 83) + 'q6 -8 13 -13M22 ' + (t + 83.500) + 'q8 8 16 18M70 ' + (t + 81.500) + 'q4 -7 10 -10M70 ' + (t + 82) + 'q6 7 11 13', 'none', 'stroke="#a9e58d" stroke-width=".8" opacity=".8"');
    [[10, 88, 2], [15, 92, 1.1], [90, 88, 1.5]].forEach(function (q) { s += D.circ(q[0], t + q[1], q[2], '#e6fbff', 'opacity=".85" stroke="#9fdcef" stroke-width=".3"') + D.circ(q[0] - q[2] * 0.35, t + q[1] - q[2] * 0.35, q[2] * 0.3, '#ffffff'); });
    // the twig where the finished ones sit
    s += D.path('M-2 ' + (t + 37) + 'q16 3 33 -1M102 ' + (t + 36.500) + 'q-16 3.500 -33 -.5', 'none', 'stroke="#8a5a34" stroke-width="1.800"') + D.path('M31 ' + (t + 36) + 'q3 -3 6 -1 -3 3 -6 1M69 ' + (t + 36) + 'q-3 -3 -6 -1 3 3 6 1', '#6cc558');
    return s;
  } });

  // ten places on a wing, measured from the middle of her back: five along the middle first, then five outside
  var AT = [[5.6, -15.6], [5.6, -8], [5.6, 0], [5.6, 8], [5.6, 15.6], [12.2, -12.6], [13, -4.2], [13, 4.2], [12.2, 12.6], [19, 0]];
  /* the ladybug from above, her face to the child. o: l, r (which places have a spot), hue, open (0 to 1, the wings), mood (idle yay oh), tag(side, k) a number for a spot, buzz */
  var lady = function (x, y, s, o) {
    var c = o.hue, op = (o.open || 0) * 34, g = P.grad([P.light(c, 0.3), c, P.dark(c, 0.16)]), b = g.def, i, m = o.mood || 'idle', half = function (side) {
      var q = side < 0 ? 'M-.7 -21.900A22 22 0 0 0 -.7 21.900z' : 'M.7 -21.900A22 22 0 0 1 .7 21.900z', out = D.path(q, g.url, 'stroke="#2a2140" stroke-width="1"') + D.path(side < 0 ? 'M-6 -18.500Q-17 -14 -19 -3' : 'M6 -18.500Q17 -14 19 -3', 'none', 'stroke="#ffffff" stroke-width="1.800" opacity=".45"');
      (side < 0 ? o.l : o.r).forEach(function (k, n) { var a = AT[k], X1 = a[0] * side, fresh = o.fresh === side + '|' + k; out += '<g transform="translate(' + X1 + ' ' + a[1] + ')"><g ' + (fresh ? 'class="k-pop"' : '') + '>' + D.circ(0, 0, 3, '#2a2140') + D.circ(-0.9, -1, 0.7, '#ffffff', 'opacity=".5"') + (o.tag ? K.txt(0, 1.300, o.tag(side, n), 3.500, '#ffe27a') : '') + '</g></g>'; }); return '<g transform="rotate(' + (side < 0 ? op : -op) + ' 0 -20)">' + out + '</g>'; };
    for (i = -1; i < 2; i += 2) b += D.path('M' + i * 17 + ' -12l' + i * 7 + ' -4l' + i * 2 + ' -3M' + i * 21 + ' 1h' + i * 6 + 'l' + i * 3 + ' 2M' + i * 18 + ' 12l' + i * 6 + ' 5l' + i * 1 + ' 3', 'none', 'stroke="#2a2140" stroke-width="1.900"');
    if (o.open) b += D.oval(0, 1, 9.500, 20, '#3a2e58') + ['rotate(28 0 -12)', 'rotate(-28 0 -12)'].map(function (t, i) { return '<g transform="' + t + '"><g ' + (o.buzz ? 'class="k-shake" style="animation-iteration-count:infinite;animation-duration:.16s"' : '') + '>' + D.oval(i ? 9 : -9, 12, 7.500, 19, '#eafcff', 'opacity=".72" stroke="#a9dcea" stroke-width=".5"') + '</g></g>'; }).join('');
    b += half(-1) + half(1);
    // the head: big eyes that look at whoever paints her
    b += D.path('M-4 -31q-3 -5 -7 -5M4 -31q3 -5 7 -5', 'none', 'stroke="#2a2140" stroke-width="1"') + D.circ(-11.300, -36, 1.300, c) + D.circ(11.300, -36, 1.300, c) + D.path('M-11 -20.500A11 11 0 0 1 11 -20.500Q0 -16.500 -11 -20.500z', '#2a2140') + D.circ(-4.200, -25.200, 3.100, '#ffffff') + D.circ(4.200, -25.200, 3.100, '#ffffff');
    b += m === 'yay' ? D.path('M-6 -25q1.800 -2.400 3.600 0M2.400 -25q1.800 -2.400 3.600 0', 'none', 'stroke="#2a2140" stroke-width="1"') : D.circ(-3.900, -24.600, 1.600, '#2a2140') + D.circ(4.500, -24.600, 1.600, '#2a2140') + D.circ(-3.400, -25.200, 0.500, '#ffffff') + D.circ(5, -25.200, 0.500, '#ffffff');
    b += D.circ(-7.300, -21.800, 1.100, '#ff9aa8', 'opacity=".8"') + D.circ(7.300, -21.800, 1.100, '#ff9aa8', 'opacity=".8"') + (m === 'oh' ? D.circ(0, -20.900, 1, '#ffb3bd') : D.path('M-2.200 -21.400q2.200 ' + (m === 'yay' ? 2.800 : 1.800) + ' 4.400 0', m === 'yay' ? '#ffb3bd' : 'none', 'stroke="#ffb3bd" stroke-width=".7"'));
    return P.at(x, y, s, (o.turn ? '<g transform="rotate(' + o.turn + ')">' : '<g>') + b + '</g>');
  };
  // on her back: a round tummy and six legs that look for the ground
  var flop = function (x, y, c) {
    var b = D.oval(0, 20, 22, 4, 'rgba(20,60,30,.25)') + D.circ(0, 0, 21, c, 'stroke="#2a2140" stroke-width="1"') + D.circ(0, 0, 16.500, '#3a2e58') + D.path('M-13 -7q13 5 26 0M-15.500 1q15.500 5 31 0M-13 9q13 5 26 0', 'none', 'stroke="#5a4a80" stroke-width="1"'), i;
    for (i = 0; i < 6; i++) { var s = i % 2 ? 1 : -1, y1 = -8 + Math.floor(i / 2) * 7.500; b += '<g transform="translate(' + s * 8 + ' ' + y1 + ')"><g class="k-shake" style="animation-iteration-count:infinite;animation-duration:.5s;animation-delay:-' + i * 0.13 + 's">' + D.path('M0 0l' + s * 7 + ' -6l' + s * 5 + ' 1', 'none', 'stroke="#2a2140" stroke-width="2"') + '</g></g>'; }
    b += D.circ(0, -23, 9.500, '#2a2140') + [-3.800, 3.800].map(function (e) { return D.circ(e, -23, 3.200, '#ffffff') + D.circ(e, -24, 1.500, '#2a2140') + D.circ(e + 0.500, -24.600, 0.500, '#ffffff'); }).join('') + D.oval(0, -17.600, 1.300, 1, '#ffb3bd') + [0, 1, 2].map(function (i) { return '<g class="k-bob" style="animation-delay:-' + i * 0.3 + 's">' + D.pic('⭐', -9 + i * 9, -35 - (i === 1 ? 2 : 0), 4.500) + '</g>'; }).join('');
    return P.at(x, y, 1, b);
  };
  var play = function (X, ms, step, done) { var me = { on: true }; if (fx.calm) { step(1); if (done) done(); return me; } var t0 = null, tick = function (t) { if (!me.on || !X.stage.el.isConnected) return; if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / ms); step(k); if (k < 1) window.requestAnimationFrame(tick); else if (done) done(); }; window.requestAnimationFrame(tick); return me; };
  var first = function (n) { var l = [], i; for (i = 0; i < n; i++) l.push(i); return l; };

  S.shell.add('ladybug', function (spec) {
    return K.build('ladybug', spec, {
      picks: ['🔴', '🟠', '🟡', '🟢', '🔵', '🟣'], pickKey: 'colors', pickLabel: 'Pick this wing color', lines: ['Pick a wing color!', 'Tickle her tummy! Tap 3 times.'], intro: 'Pick a color. Tickle the ladybug!',
      host: '🐞', hostLabel: 'The ladybug', emoji: '🐞', done: 'Every ladybug can fly!', last: 'Last ladybug. You can do it!', cheerAt: [50, 30],
      star: function () { return '🐞'; },
      read: function (o, name) {
        var int = function (v) { return typeof v === 'number' && v % 1 === 0; };
        if (o.split != null) {
          if (!int(o.split) || o.split < 2 || o.split > 10 || !Array.isArray(o.trap) || o.trap.length !== 2 || !o.trap.every(function (v) { return int(v) && v >= 0 && v <= 10; }) || o.trap[0] + o.trap[1] === o.split || o.trap[0] + o.trap[1] === 0) K.fail('ladybug', name + ' needs `split` (2 to 10) and a `trap`: [left, right] that does not make it');
          return { free: true, n: o.split, part: 0, trap: o.trap };
        }
        if (!int(o.whole) || o.whole < 2 || o.whole > 10 || !int(o.part) || o.part < 0 || o.part >= o.whole || !int(o.trap) || o.trap < 0 || o.trap > 10 || o.trap === o.whole - o.part) K.fail('ladybug', name + ' needs `whole` (2 to 10), a smaller `part`, and a `trap` for the right wing that is not the answer');
        return { free: false, n: o.whole, part: o.part, trap: [o.part, o.trap] };
      },
      data: function (G) { return { l: G.r.part, r: 0, fresh: true }; },
      say: function (G) { return G.r.free ? 'Dab spots on both wings. Make ' + G.r.n + ' in a new way!' : 'Dab spots on the empty wing. She needs ' + G.r.n + ' in all!'; },
      ask: function (G) { var n = G.r.n; return G.r.free ? 'A new way to make ' + n + ', please!' : ['I want ' + n + ' spots in all!', 'I want to fly! ' + n + ' spots in all, please!', 'My sister has ' + n + ' spots. I want ' + n + ' too!', 'Look how high it is! ' + n + ' spots in all, please!', 'I am the last one. ' + n + ' spots in all!'][G.index % 5]; }, action: 'Fly!',
      win: function (G) { return G.r.free ? 'Yes! That is a way to make ' + G.r.n + '.' : 'Yes! ' + G.r.part + ' and ' + (G.r.n - G.r.part) + ' make ' + G.r.n + '.'; },
      why: function (G) { return G.r.free ? 'Count the spots on both wings together. They must make ' + G.r.n + '.' : 'Start at ' + G.r.part + ' and count up to ' + G.r.n + '. How many did you count?'; },
      how: function (G) { var r = G.r; return r.free ? ['Both wings are empty. She wants ' + r.n + ' spots in all.', { at: 1, say: 'Dab some here. Then fill the other wing too.' }, { at: r.n, say: 'Two parts, ' + r.n + ' in all. Fly!' }] : ['This wing has ' + r.part + (r.part === 1 ? ' spot. ' : ' spots. ') + 'She wants ' + r.n + ' in all.', { at: 1, say: 'Dab spots on the other wing and count on to ' + r.n + '.' }]; },
      lesson: function (G) {
        var r = G.r, l = r.part, on = [], i; if (r.free) l = this.steps(G, false).filter(function (s) { return s.tap === 'moreL'; }).length; for (i = l + (r.free ? 1 : 2); i <= r.n; i++) on.push(i);
        if (r.free) return ['Two wings, two parts. Put some spots here first.', { at: l, say: 'That is ' + l + '. Now the other wing: ' + on.join(', ') + '.' }, { at: r.n, say: l + ' and ' + (r.n - l) + ' make ' + r.n + '. Move one over: ' + (l > 1 ? (l - 1) + ' and ' + (r.n - l + 1) : (l + 1) + ' and ' + (r.n - l - 1)) + ' do too!' }];
        return ['She has ' + l + '. Do not count them again. Start at ' + l + '.', { at: 1, say: 'One more makes ' + (l + 1) + '.' + (on.length ? ' Count on: ' + on.join(', ') + '.' : ' Stop!') }, { at: r.n - l, say: 'How many did we add? ' + (r.n - l) + '!' }];
      },
      steps: function (G, slip) {
        var r = G.r, used = (G.memo.used || {})[r.n] || [], l, t = function (id, n) { var out = []; while (n-- > 0) out.push({ tap: id }); return out; };
        if (slip) return (r.free ? t('moreL', r.trap[0]) : []).concat(t('more', r.trap[1]));
        if (!r.free) return t('more', r.n - r.part);
        for (l = 1; l <= r.n; l++) if (used.indexOf(Math.min(l, r.n - l) + ',' + Math.max(l, r.n - l)) < 0) break;
        if (l > r.n) l = 1;
        return t('moreL', l).concat(t('more', r.n - l));
      },
      check: function (r, d) { return d.l + d.r === r.n && d.fresh; }, trap: function (r, d) { return d.l === r.trap[0] && d.r === r.trap[1]; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, memo = X.memo, told = '', busy = false, live = function () { return X.started() && !X.won(); };
        memo.used = memo.used || {}; memo.twig = memo.twig || []; var used = memo.used[r.n] = memo.used[r.n] || [];
        if (r.free && used.length >= Math.floor(r.n / 2) + 1) used.length = 0;       // every way has been found: start over
        var keyOf = function () { return Math.min(d.l, d.r) + ',' + Math.max(d.l, d.r); }, hue = function () { return HUES[X.pick()] || '#f0483e'; };
        // which places are painted, in the order the child painted them. aim: the place under the finger
        var has = { l: first(r.part), r: [] }, aim = null, fresh = '', log = [], free = function (w) { return first(10).filter(function (k) { return has[w].indexOf(k) < 0; }); }, side = { l: -1, r: 1 }, pos = function (w, k) { return [CX + side[w] * AT[k][0], CY + AT[k][1]]; };
        var bug = { y: 0, x: 0, open: 0, turn: 0, mood: 'idle', back: false, buzz: false };
        var V = K.view(X, 0, 26, 100, 78, 4), sign = K.readout(X, 50, 98, 50, 9);
        var dab = function (w) { return function () { halt(); var f = free(w), k; if (!f.length) { sound('no'); X.say('This wing is full!'); return; } k = aim && aim.w === w && f.indexOf(aim.k) >= 0 ? aim.k : f[0]; aim = null; has[w].push(k); log.push(w); fresh = side[w] + '|' + k; d[w] = has[w].length; d.moved = true; told = ''; bug.mood = 'idle'; sound('pop'); var p = pos(w, k); fx.boom(st, 'splash', p[0], p[1], { n: 7, size: 0.4, colors: ['#2a2140', '#5a4a80'] }); }; };
        var wipe = function (w, k) { has[w] = has[w].filter(function (q) { return q !== k; }); var i = log.lastIndexOf(w); if (i >= 0) log.splice(i, 1); d[w] = has[w].length; d.moved = log.length > 0; told = ''; fresh = ''; bug.mood = 'idle'; sound('tick'); var p = pos(w, k); fx.boom(st, 'bubble', p[0], p[1], { n: 5, size: 0.7 }); };
        // somebody paints while she is still in the air or on her back: then she is on her feet again at once
        var gen = 0, halt = function () { if (!busy) return; gen += 1; busy = false; bug.back = bug.buzz = false; bug.y = bug.x = bug.turn = bug.open = 0; };
        // keys for keyboards and robots lie on the next free place. The sponge takes the last spot off
        var hot = {}; ['r'].concat(r.free ? ['l'] : []).forEach(function (w) { hot[w] = K.hot(X, w === 'r' ? 'more' : 'moreL', CX + side[w] * 6, CY, 9.6, 9.6, 'One more spot on the ' + (w === 'r' ? 'right' : 'left') + ' wing', dab(w)); });
        X.key('less', '🧽', 11, 15, false, 'Wipe a spot off', function () { halt(); if (aim && aim.off) { var a = aim; aim = null; wipe(a.w, a.k); return; } if (!log.length) { sound('no'); return; } var w = log[log.length - 1]; wipe(w, has[w][has[w].length - 1]); }, 7, 110, 12);
        K.touch(st, { x: CX - R - 1, y: CY - R - 1, w: 2 * R + 2, h: 2 * R + 2, z: 12, on: live, tap: function (x, y) {
          var w = x < CX ? 'l' : 'r', best = null, bd = 99; if (Math.pow(x - CX, 2) + Math.pow(y - CY, 2) > Math.pow(R + 1, 2)) return null;
          if (w === 'l' && !r.free) { X.say('This wing is done. Paint the other one!'); return null; }
          first(10).forEach(function (k) { var p = pos(w, k), e = Math.hypot(p[0] - x, p[1] - y); if (e < bd) { bd = e; best = k; } });
          if (has[w].indexOf(best) >= 0 && bd < 3.4) { aim = { w: w, k: best, off: true }; return 'less'; }
          bd = 99; free(w).forEach(function (k) { var p = pos(w, k), e = Math.hypot(p[0] - x, p[1] - y); if (e < bd) { bd = e; best = k; } }); aim = { w: w, k: best }; return w === 'l' ? 'moreL' : 'more';
        } });
        var toy = function (n) { return '<svg viewBox="-30 -40 60 66" style="width:100%;height:100%;overflow:visible;pointer-events:none">' + lady(0, 0, 1, { l: [], r: [], hue: hue(), mood: n ? 'yay' : 'idle', turn: n ? [0, 14, -16, 0][n] : 0, open: n === 3 ? 1 : 0 }) + '</svg>'; };
        var pet = X.play({ html: toy(0), w: 60, h: 66, x: CX, y: 63, label: 'The ladybug', hand: [56, 76], onTap: function (n, sp) { sp.set({ html: toy(n), w: 60, h: 66 }); X.say(['Hee!', 'Hee hee!', 'Hee hee hee! Stop!'][n - 1]); fx.boom(st, 'star', CX, 62, { n: 6 + n * 5, size: 0.7 }); } });
        var paint = function () {
          var s = '', full = X.teach >= 2 || X.help || X.won(), seat = [[9, 0], [23, 0], [77, 0], [91, 0], [50, -2]];
          // the ones who can fly already sit on the twig, with their two parts
          memo.twig.slice(-4).forEach(function (q, i) { var x = seat[i][0], same = bug.old && q.key === bug.old; s += (same ? P.glow(x, 33, 9, '#fff0a0', 0.9) : '') + '<g ' + (same ? 'class="k-shake"' : '') + '>' + lady(x, 33.4, 0.19, { l: first(q.l), r: first(q.r), hue: q.hue, mood: 'yay' }) + '</g>' + D.text(x, 43.2, q.l + ' + ' + q.r, 3.6, INK, 'middle', '#ffffff'); });
          // her wish, on a post
          s += D.rect(87.400, 58, 1.700, 27, '#8a5a34', 0.6) + P.plank(88, 55, 20, 12, '', 1) + K.txt(88, 56, r.n, 7.4, '#4a2408') + K.txt(88, 59.6, 'in all', 3.2, '#4a2408');
          // the pot of paint
          s += D.oval(11.500, 88, 7, 1.6, 'rgba(20,60,30,.25)') + D.path('M5 77h13l-1.200 10.500q-5.300 1.500 -10.600 0z', '#d9e2ee', 'stroke="#7c8aa0" stroke-width=".7"') + D.oval(11.500, 77, 6.500, 1.900, '#2a2140', 'stroke="#7c8aa0" stroke-width=".7"') + D.path('M7 77.500q-.4 5 1 5.500t1.200 -4.500z', '#2a2140') + D.path('M13 77l5.500 -13', 'none', 'stroke="#d29a5c" stroke-width="1.700"');
          if (bug.back) s += flop(CX, CY + 2, hue());
          else s += D.oval(CX, CY + R + 2 + bug.y * -0.1, Math.max(6, 19 + bug.y * 0.3), Math.max(1.5, 3 + bug.y * 0.05), 'rgba(20,60,30,.28)') + lady(CX + bug.x, CY + bug.y, 1, { l: has.l, r: has.r, hue: hue(), open: bug.open, buzz: bug.buzz, turn: bug.turn, mood: bug.mood, fresh: fresh, tag: full && !bug.open ? function (w, n) { return w < 0 ? (r.free ? n + 1 : n === d.l - 1 ? d.l : '') : d.l + n + 1; } : null });
          V.set(s);
        };
        // the take-off. ok: she hums in the air. Not ok: up, wobble, plop
        var fly = function (ok) {
          var g = gen; busy = true; bug.mood = ok ? 'yay' : 'oh'; bug.open = 0.01; bug.buzz = true; sound('air');
          play(X, ok ? 1500 : 1100, function (k) {
            if (g !== gen) return; bug.open = Math.min(1, k * 4); if (ok) { bug.y = -Math.sin(Math.min(1, k * 1.4) * Math.PI / 2) * 6; bug.x = Math.sin(k * Math.PI * 2) * 12; bug.turn = Math.sin(k * Math.PI * 2) * 12; }
            else { bug.y = -Math.sin(k * Math.PI) * 15; bug.x = Math.sin(k * 16) * 3 * k; bug.turn = Math.sin(k * 18) * 26 * k; } paint();
          }, function () {
            if (g !== gen) return; bug.turn = bug.x = 0; if (ok) { bug.y = -5; paint(); fx.boom(st, 'star', CX, 50, { n: 18 }); fx.boom(st, 'petal', CX, 60, { n: 14 }); return; }
            bug.y = bug.open = 0; bug.buzz = false; bug.back = true; paint(); sound('chop'); fx.shake(st, 1); fx.boom(st, 'dust', CX, 90, { n: 16, colors: ['#bfe8a0', '#ffffff', '#8fd16f'] });
          });
        };
        return {
          picked: function () { pet.set({ html: toy(0), w: 60, h: 66 }); },
          draw: function () {
            if (!X.started()) return; ['l', 'r'].forEach(function (w) { while (has[w].length < d[w]) has[w].push(free(w)[0]); has[w].length = d[w]; }); d.fresh = !r.free || used.indexOf(keyOf()) < 0; paint();
            Object.keys(hot).forEach(function (w) { var f = free(w); if (f.length) { var p = pos(w, f[0]); hot[w].moveTo(p[0], p[1], { jump: true }); } });
            var eq = told || (X.teach >= 2 || X.help ? d.l + ' + ' + d.r + ' = ' + (d.l + d.r) : X.teach >= 1 ? (r.free ? '? + ? = ' + r.n : r.part + ' + ? = ' + r.n) : ''); if (eq) { sign.sprite.show(); sign.set(eq, '', 5.6); } else sign.sprite.hide();
            X.go([59, 110, 74, 12], 'Fly!');
          },
          point: function () {
            if (busy || !(X.teach >= 2 || X.help || (X.teach >= 1 && !d.moved))) return null;
            var sum = d.l + d.r, w = r.free && d.l < Math.max(1, Math.floor(r.n / 2)) && sum < r.n ? 'l' : 'r', f = free(w); if (sum === r.n) return d.fresh ? null : [14, 115]; if (sum > r.n) return [14, 115]; return f.length ? [pos(w, f[0])[0] + 1, pos(w, f[0])[1] + 3] : null;
          },
          miss: function () {
            var sum = d.l + d.r; bug.old = sum === r.n ? keyOf() : ''; if (bug.old) { bug.mood = 'oh'; X.say(X.solo ? 'Somebody has that one already!' : 'We have ' + d.l + ' and ' + d.r + ' already. Find a new way!'); X.later(4600, function () { bug.old = ''; bug.mood = 'idle'; X.say(X.askFor()); }); return; }
            fly(false); X.say(X.solo ? 'Plop! That is not ' + r.n + ' spots.' : 'Plop! ' + (sum < r.n ? 'Only ' : '') + sum + ' spots. I need ' + r.n + '!');
            X.later(3000, function () { busy = false; bug.back = false; bug.mood = 'idle'; fx.boom(st, 'dust', CX, 92, { n: 8 }); }); X.later(5200, function () { X.say(X.askFor()); });
          },
          win: function () {
            told = d.l + ' + ' + d.r + ' = ' + r.n; if (r.free) used.push(keyOf()); memo.twig.push({ l: d.l, r: d.r, hue: hue(), key: keyOf() }); if (memo.twig.length > 1) memo.twig = memo.twig.slice(-5); var me = memo.twig; fly(true); X.say(d.l + ' and ' + d.r + ' make ' + r.n + '! Look at me!');
            memo.twig = me.slice(0, -1); X.sk.after(1700, function () { memo.twig = me; if (X.index === X.total - 1 && !X.demo) { X.say('We can all fly!'); fx.finale(X, ['#f0483e', '#ffcf3f', '#54b4f5', '#ffffff']); } });
          }
        };
      }
    });
  });
})();
