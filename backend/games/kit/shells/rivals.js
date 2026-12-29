/* Sidekick game shell: rivals. Rivals, a night arena where two teams' numbers stand on one line (grades 6 to 8). It sits on core.js, look.js, pieces.js.
   Every player is a small figure in a hill. How far apart are the centers, counted in spreads? Only then can anybody call a winner.
     kind: 'overlap', a: 180, b: 190, s: 5        pull both hills as wide as their spread, then call it: mixed a little or a lot    trap: skinny hills, "a little"
     kind: 'jump', a: 40, b: 50, s: 5             set the stride to one MAD, then jump from mean to mean: 2 jumps                  trap: ten jumps of 1
     kind: 'award', A: [9 numbers], B: [9]        slide each flag to the middle player, then hand out two trophies                 trap: the best single player of each team
     kind: 'again', a: 80.2, b: 80, s: 8, wins: 'ABBABAAB'   play rematches, then crown a team or call it too close               trap: a crown after one day
     kind: 'rope', v: [2, 4, 6, 12], only: 'mean' slide the pole until it stands straight: the mean, 6. Start with this one                      trap: halfway between the two ends, 7
     kind: 'rope', v: [2, 4, 6, 12]               the same. Once it stands, all the rope comes down to be shared: the MAD is 3                 trap: the longest rope, 6
     kind: 'fold', v: [8 numbers], lined: true    they stand in order already. Box the middle half: the IQR                                    trap: only one left out on each side
     kind: 'fold', v: [8 numbers, mixed]          line the players up first, then box the middle half                                          trap: a box round an unsorted line
   Round keys: kind and its numbers; topic, unit, names (two), line [from, to, a number every], step; teach, ask, why, win, say, hint, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), signs (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, nice = K.nice, CA = '#ff7a59', CB = '#35d0e0', MIX = '#ffe27a', INKY = '#081220';
  var T = K.look('rivals', { sound: 'pluck|-2', fx: 'zing', host: '🏆', sleek: { bg: ['#0a1424', '#12405a'], acc: '#ffc93c', acc2: CB, pattern: 'none', crew: { style: 'curls', gear: 'visor', skin: '#c68a5e', hair: '#26202e', top: '#e4eef7' } }, art: function (p) {
    var t = p.top, s = '', i, j, y, x, fl = P.grad(['#1b5b74', '#0b2436']);
    for (j = 0; j < 7; j++) { y = t + 20 + j * 7; s += D.path('M-2 ' + y + 'Q50 ' + (y + 11) + ' 102 ' + y + 'v5.600Q50 ' + (y + 16.6) + ' -2 ' + (y + 5.6) + 'Z', '#ffffff', 'opacity="' + (j % 2 ? 0.03 : 0.055) + '"'); for (i = 0; i < 24; i++) { x = i * 4.3 + (j % 2) * 2; s += D.circ(x, y + 2.6 + 5.5 * (1 - Math.pow((x - 50) / 50, 2)), 0.8, ['#ff7a59', '#35d0e0', '#ffffff', '#ffc93c'][Math.floor(p.rnd() * 4)], 'opacity="' + (0.06 + p.rnd() * 0.16).toFixed(2) + '"'); } }
    s += fl.def + D.path('M0 ' + (t + 80) + 'Q50 ' + (t + 72) + ' 100 ' + (t + 80) + 'V' + p.T + 'H0Z', fl.url) + D.path('M0 ' + (t + 80) + 'Q50 ' + (t + 72) + ' 100 ' + (t + 80), 'none', 'stroke="#7fe6f2" stroke-width=".5" opacity=".6"');
    s += '<g opacity=".34">' + P.beam(5, t - 6, 34, t + 92, 36, '#ffb199') + P.beam(95, t - 6, 66, t + 92, 36, '#9df3fb') + '</g>';
    [4, 96].forEach(function (cx) { s += D.rect(cx - 0.6, t - 6, 1.2, 50, '#29495c') + D.rect(cx - 5, t - 11, 10, 7.4, '#29495c', 1.2); for (i = 0; i < 6; i++) s += D.circ(cx - 3 + (i % 3) * 3, t - 9 + Math.floor(i / 3) * 3.4, 1.1, '#fffbe0') + D.circ(cx - 3 + (i % 3) * 3, t - 9 + Math.floor(i / 3) * 3.4, 2, '#fffbe0', 'opacity=".25"'); });
    return s;
  } });

  // twenty players: how many spreads from the center each one stands (the middle of each twentieth of a bell hill), and how high in the hill
  var Z = [0.063, 0.189, 0.319, 0.454, 0.598, 0.755, 0.935, 1.15, 1.44, 1.96], WHO = []; Z.forEach(function (z, i) { WHO.push([z, ((i * 7) % 10 + 0.8) / 11.5]); WHO.push([-z, ((i * 3 + 4) % 10 + 0.8) / 11.5]); });
  var bell = function (x, c, s) { var z = (x - c) / s; return Math.exp(-z * z / 2); }, f2 = function (v) { return Math.round(v * 100) / 100; };
  var pawn = function (x, y, c, more) { return '<g transform="translate(' + f2(x) + ' ' + f2(y) + ')"' + (more || '') + '><path d="M-1.35 2q0 -2.200 1.350 -2.200t1.350 2.200z" fill="' + c + '" stroke="' + INKY + '" stroke-width=".25"/><circle cx="0" cy="-1" r=".95" fill="' + c + '" stroke="' + INKY + '" stroke-width=".25"/></g>'; };
  var hillPath = function (c, s, H, base, x0, x1, other) { var a = Math.max(x0, c - 4 * s), b = Math.min(x1, c + 4 * s), d = 'M' + f2(a) + ' ' + base, i, x, h; if (other) { a = x0; b = x1; d = 'M' + a + ' ' + base; } for (i = 0; i <= 90; i++) { x = a + (b - a) * i / 90; h = H * bell(x, c, s); if (other) h = Math.min(h, H * bell(x, other, s)); d += 'L' + f2(x) + ' ' + f2(base - h); } return d + 'L' + f2(b) + ' ' + base + 'Z'; };
  var hill = function (c, s, H, base, x0, x1, col, o) { var g = P.grad([P.light(col, 0.25), col, P.dark(col, 0.45)]); return g.def + D.path(hillPath(c, s, H, base, x0, x1), g.url, 'opacity="' + (o || 0.62) + '" stroke="' + P.light(col, 0.35) + '" stroke-width=".6"'); };
  var card = function (x, y, w, h, col, a, b) { return D.rect(x, y, w, h, T.panel, 1.8, 'stroke="' + T.line + '" stroke-width=".3"') + D.rect(x, y, 1.6, h, col, 0.8) + K.txt(x + w / 2 + 0.6, y + h * 0.42, a, 3.5, P.light(col, 0.3)) + K.txt(x + w / 2 + 0.6, y + h * 0.84, b, 3.7, T.ink); };
  var axis = function (r, x0, w, y) { var L = r.line, u = w / (L[1] - L[0]), s = D.line(x0, y, x0 + w, y, 'rgba(255,255,255,.7)', 0.5), v; for (v = L[0]; v <= L[1] + 1e-9; v = nice(v + L[2])) s += D.line(x0 + (v - L[0]) * u, y, x0 + (v - L[0]) * u, y + 1.6, 'rgba(255,255,255,.7)', 0.4) + K.txt(x0 + (v - L[0]) * u, y + 5.6, nice(v), 3.3, T.soft); return s; };
  var num = function (v) { return typeof v === 'number' && isFinite(v); }, many = function (n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); };
  var jumpsText = function (h) { return h % 2 ? (h > 1 ? (h - 1) / 2 + '½' : '½') : String(h / 2); };

  var KIND = {
    // ---------------------------------------------------------------- how mixed are two hills?
    overlap: {
      read: function (o, n) { var q; if (!num(o.a) || !num(o.b) || !(o.s > 0) || !Array.isArray(o.line)) fail('rivals', n + ' needs `a`, `b`, `s` and `line`'); q = nice(Math.abs(o.b - o.a) / o.s); if (q > 1.01 && q < 1.99) fail('rivals', n + ': the centers are ' + q + ' spreads apart. Use 2 or more, or 1 or less'); var st = o.step || 1, k = o.s / st; if (k !== Math.round(k) || k < 2 || k > 14) fail('rivals', n + ': `s` must be 2 to 14 steps'); return { a: o.a, b: o.b, s: o.s, step: st, line: o.line, q: q, call: q >= 2 ? 'little' : 'lot' }; },
      data: function (r) { return { s: r.step, call: '' }; },
      say: function () { return 'Pull the hills as wide as their spread. Then call it: a little mixed, or a lot?'; },
      ask: function (r, o) { return (o.topic || 'Scores') + ': centers ' + r.a + ' and ' + r.b + ', spread ' + r.s + '. How mixed are they?'; },
      action: 'Call it', check: function (r, d) { return d.s === r.s && d.call === r.call; }, trap: function (r, d) { return d.s === r.step && d.call === 'little'; }, ready: function (r, d) { return !!d.call; },
      win: function (r) { return r.a === r.b ? 'Same center, so the hills sit on top of each other. Mixed a lot.' : 'The centers are ' + Math.abs(nice(r.b - r.a)) + ' apart. That is ' + many(r.q, 'spread') + ': mixed a ' + r.call + '.'; },
      why: function (r) { return 'You only looked at the centers. Pull the hills to spread ' + r.s + ' and see who gets mixed up.'; },
      steps: function (r, slip) { return slip ? [{ tap: 'little' }] : [{ tap: 'wide', times: Math.round(r.s / r.step) - 1 }, { tap: r.call }]; },
      scene: function (X, V, o) {
        var r = X.r, d = X.d, st = X.stage, x0 = 5, w = 90, base = 77, L = r.line, u = w / (L[1] - L[0]), px = function (v) { return x0 + (v - L[0]) * u; }, top = Math.max(r.step * 14, r.s), lost = false;
        var set = function (dv) { return function () { var v = nice(d.s + dv * r.step); if (v < r.step || v > top) { sound('no'); return; } d.s = v; d.moved = true; lost = false; sound('tick'); }; }, call = function (c) { return function () { d.call = c; d.moved = true; lost = false; sound('pop'); fx.punch(st, 50, 66, 1.03); }; };
        X.key('thin', '− ' + r.step, 12, 18, false, 'Less spread', set(-1), 4.4, 107); X.key('wide', '+ ' + r.step, 32, 18, false, 'More spread', set(1), 4.4, 107);
        var ico = function (far) { return '<svg viewBox="0 0 30 9" style="width:17cqw;display:block;margin:0 auto .6cqw"><path d="M' + (far ? '1 9q5 0 8 -8q3 8 8 8' : '4 9q6 0 9 -8q3 8 9 8') + 'z" fill="' + CA + '"/><path d="M' + (far ? '13 9q5 0 8 -8q3 8 8 8' : '8 9q6 0 9 -8q3 8 9 8') + 'z" fill="' + CB + '" opacity=".85"/></svg>'; };
        var K1 = X.key('little', '', 60.5, 25, false, 'They are mixed a little', call('little'), 3.7, 107), K2 = X.key('lot', '', 86, 22, false, 'They are mixed a lot', call('lot'), 3.7, 107);
        K.touch(st, { x: 2, y: 40, w: 96, h: 50, z: 8, on: function () { return X.started() && !X.won(); }, at: function () { return [px(r.b) + d.s * u, base + 7]; }, value: function () { return d.s; }, want: function (x) { return nice(Math.max(1, Math.min(top / r.step, Math.round(Math.abs(x - px(r.b)) / u / r.step))) * r.step); }, set: function (v) { d.s = v; d.moved = true; lost = false; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
        return {
          draw: function () {
            var s = '', a = px(r.a), b = px(r.b), sp = d.s * u, H = Math.max(15, 36 * Math.pow(r.step / d.s, 0.34)), mid = (a + b) / 2, show = X.teach >= 1 || X.help || X.won(), mixd = 0, on = X.won(), up = r.b >= r.a ? 1 : -1;
            s += card(3, 27, 46, 10.5, CA, o.names[0], 'center ' + r.a + ', spread ' + r.s) + card(51, 27, 46, 10.5, CB, o.names[1], 'center ' + r.b + ', spread ' + r.s);
            s += hill(a, sp, H, base, x0, x0 + w, CA) + hill(b, sp, H, base, x0, x0 + w, CB) + D.path(hillPath(a, sp, H, base, x0, x0 + w, b), MIX, 'opacity="' + (show || lost ? 0.75 : 0.3) + '"');
            WHO.forEach(function (p, i) { [[a, CA, up], [b, CB, -up]].forEach(function (t, k) { var x = t[0] + p[0] * sp, h = H * bell(x, t[0], sp), astray = r.a === r.b ? p[0] * t[2] > 0 : (x - mid) * t[2] > 0; if (x < x0 || x > x0 + w) return; if (astray) mixd += 1; s += pawn(x, base - 2.6 - Math.max(0, h - 5) * p[1], astray && (show || lost) ? '#ffffff' : P.light(t[1], 0.3), astray && lost && i % 2 ? ' class="k-shake"' : ''); }); });
            s += axis(r, x0, w, base + 11);
            // one spread to each side of the center: two bars that touch when the centers are 2 spreads apart
            s += D.rect(a - sp, base + 1.6, sp * 2, 3.4, CA, 1.2, 'opacity=".95"') + D.rect(b - sp, base + 5.6, sp * 2, 3.4, CB, 1.2, 'opacity=".95"') + D.line(a, base - H, a, base + 11, P.light(CA, 0.5), 0.5, 'stroke-dasharray="1.200 1.200"') + D.line(b, base - H, b, base + 11, P.light(CB, 0.5), 0.5, 'stroke-dasharray="1.200 1.200"');
            if (on && r.call === 'little') s += D.rect(mid - 0.6, base - 40, 1.2, 40, '#ffffff', 0.6, 'class="k-glow"');
            s += K.txt(22, 98.8, 'Spread ' + d.s, 3.6, d.s === r.s && X.teach >= 1 ? T.good : T.soft) + K.txt(73, 98.8, show && d.s === r.s ? 'Mixed up: ' + mixd + ' of 40' : 'Mixed up?', 3.6, show && d.s === r.s ? MIX : T.soft);
            V.set(s); [[K1, 'A little', 'little', true], [K2, 'A lot', 'lot', false]].forEach(function (q) { var face = K.tile(ico(q[3]) + q[1], d.call === q[2], 3.7); if (q[0].__f !== face) { q[0].__f = face; q[0].set({ html: face, w: q[0] === K1 ? 25 : 22, h: 12 }); } });
          },
          point: function () { return X.teach >= 2 || (X.teach >= 1 && !d.moved) ? d.s < r.s ? [36, 113] : d.s > r.s ? [15, 113] : !d.call ? [r.call === 'little' ? 63 : 88, 113] : null : null; },
          miss: function () { lost = true; X.say(d.s !== r.s ? 'Look at the cards: the spread is ' + r.s + ', not ' + d.s + '.' : d.call === 'little' ? 'A new player walks in. Whose is she? Nobody can tell!' : 'Most players stay on their own side. That is not a lot.'); },
          win: function () { if (r.call === 'lot') { fx.boom(st, 'splash', 50, 70, { colors: [CA, CB, MIX], n: 44, size: 1.2 }); X.say('One big mix. Nobody can call this one.'); } else { fx.flash(st, 'rgba(255,255,255,.5)'); fx.boom(st, 'spark', px((r.a + r.b) / 2), 60, { n: 34, colors: ['#ffffff', CA, CB] }); X.say('Two clear teams. Easy to tell apart.'); } }
        };
      }
    },
    // ---------------------------------------------------------------- how many spreads apart?
    jump: {
      read: function (o, n) { var h; if (!num(o.a) || !num(o.b) || !(o.s > 0) || !Array.isArray(o.line) || o.b <= o.a) fail('rivals', n + ' needs `a` less than `b`, `s` and `line`'); h = nice(2 * (o.b - o.a) / o.s); if (h !== Math.round(h) || h < 1 || h > 10 || o.s % 1 || o.s < 2 || o.s > 20 || (o.b - o.a) % 1 || o.b - o.a > 20) fail('rivals', n + ': the means must be a whole number of half spreads apart'); return { a: o.a, b: o.b, s: o.s, line: o.line, half: h }; },
      data: function () { return { s: 1, half: 0 }; },
      say: function () { return 'Pull the stride out to one MAD. Then jump from mean to mean and count.'; },
      ask: function (r, o) { return (o.topic || 'Means') + ' ' + r.a + ' and ' + r.b + ', MAD ' + r.s + '. How many MADs apart?'; },
      action: 'Lock it in', check: function (r, d) { return d.s === r.s && d.half === r.half; }, trap: function (r, d) { return d.s === 1 && d.half === 2 * (r.b - r.a); }, ready: function (r, d) { return d.half > 0; },
      win: function (r) { return nice(r.b - r.a) + ' ÷ ' + r.s + ' = ' + nice(r.half / 2) + '. The means are ' + many(nice(r.half / 2), 'MAD') + ' apart.'; },
      why: function (r) { return 'You counted by ones. Count in spreads: one jump is one MAD, which is ' + r.s + '.'; },
      steps: function (r, slip) { if (slip) return [{ tap: 'jump', times: r.b - r.a }]; var out = [{ tap: 'long', times: r.s - 1 }]; if (r.half > 1) out.push({ tap: 'jump', times: Math.floor(r.half / 2) }); if (r.half % 2) out.push({ tap: 'halfjump' }); return out; },
      scene: function (X, V, o) {
        var r = X.r, d = X.d, st = X.stage, x0 = 6, w = 88, base = 77, L = r.line, u = w / (L[1] - L[0]), px = function (v) { return x0 + (v - L[0]) * u; }, cap = Math.min(20, L[1] - r.a), air = 0, wet = false, sign = K.readout(X, 50, 32.6, 25, 11), bot = function (mood) { return P.robot(0, 0, 0.62, '#ffc93c', mood); };
        var at = function () { return r.a + d.s * d.half / 2; }, stride = function (v) { d.s = v; d.half = 0; d.moved = false; wet = false; air = 0; sound('tick'); };
        X.key('short', '− 1', 10.5, 15, false, 'A shorter stride', function () { if (d.s <= 1) { sound('no'); return; } stride(d.s - 1); }, 4.4, 107); X.key('long', '+ 1', 27.5, 15, false, 'A longer stride', function () { if (d.s >= cap) { sound('no'); return; } stride(d.s + 1); }, 4.4, 107);
        var go = function (h) { return function () { var from = at(), to; if (from + d.s * h / 2 > L[1] + 1e-9) { sound('no'); fx.shake(st, 0.6); return; } d.half += h; d.moved = true; wet = false; to = at(); sound('pop'); var me = (air += 1) + 0; fx.fly(st, '', [px(from), base - 7], [px(to), base - 7], { html: '<svg viewBox="-8 -14 16 16" style="width:100%">' + bot('wow') + '</svg>', size: 16, high: 8 + Math.min(16, d.s * h * u * 0.25), ms: 380, then: function () { if (air === me) { air = 0; fx.boom(st, 'dust', px(to), base, { n: 8 }); X.draw(); } } }); if (nice(to) === r.b) sound('ding'); }; };
        X.key('back', '↩', 45, 13, false, 'Take the last jump back', function () { if (!d.half) { sound('no'); return; } d.half -= d.half % 2 ? 1 : 2; d.moved = d.half > 0; wet = false; air = 0; sound('tick'); }, 5, 107); X.key('halfjump', 'Half', 62, 17, false, 'Half a jump', go(1), 4, 107); X.key('jump', 'Jump', 84.5, 24, true, 'One whole jump', go(2), 4.6, 107);
        K.touch(st, { x: 2, y: 80, w: 96, h: 14, z: 8, on: function () { return X.started() && !X.won(); }, at: function () { return [px(r.a + d.s), base + 9]; }, value: function () { return d.s; }, want: function (x) { return Math.max(1, Math.min(cap, Math.round((x - px(r.a)) / u))); }, set: function (v) { stride(v); X.say(X.askFor()); X.draw(); st.changed(); } });
        K.touch(st, { x: 2, y: 39, w: 96, h: 39, z: 8, on: function () { return X.started() && !X.won(); }, tap: function (x, y) { return Math.hypot(x - px(at()), y - base + 7) < 10 ? 'jump' : null; }, left: 'back', right: 'jump', up: 'jump', down: 'back' });
        return {
          draw: function () {
            var s = '', i, a = px(r.a), b = px(r.b), q, n, h, g = P.grad(['#2d7f9a', '#12405a']), show = X.teach >= 1 || X.help || X.won(), done = nice(at()) === r.b;
            s += card(3, 27, 33, 11, CA, o.names[0], 'mean ' + r.a) + card(64, 27, 33, 11, CB, o.names[1], 'mean ' + r.b);
            s += hill(a, r.s * u, 24, base, x0 - 4, x0 + w + 4, CA, 0.3) + hill(b, r.s * u, 24, base, x0 - 4, x0 + w + 4, CB, 0.3);
            s += g.def + D.rect(2, base, 96, 4, g.url, 1.2); for (i = L[0]; i <= L[1]; i++) s += D.line(px(i), base, px(i), base + 1.4, 'rgba(255,255,255,.55)', 0.3);
            [[a, CA, r.a], [b, CB, r.b]].forEach(function (t, k) { s += D.rect(t[0] - 2.4, base - 0.7, 4.8, 2, t[1], 0.8) + (k ? D.line(t[0], base, t[0], base - 17, '#ffffff', 0.6) + D.path('M' + t[0] + ' ' + (base - 17) + 'l7 2.400l-7 2.400z', t[1]) : ''); });
            // the jumps made so far
            for (i = 0, n = d.half; i < n; i += 2) { q = px(r.a + d.s * i / 2); h = Math.min(2, n - i); var e = px(r.a + d.s * (i + h) / 2), hi = 6 + Math.min(17, (e - q) * 0.55); s += D.path('M' + f2(q) + ' ' + base + 'Q' + f2((q + e) / 2) + ' ' + f2(base - hi * 2) + ' ' + f2(e) + ' ' + base, 'none', 'stroke="' + (h === 1 ? MIX : '#ffffff') + '" stroke-width=".9"' + (h === 1 ? ' stroke-dasharray="2 1.800"' : '')); if (e - q > 4) s += K.txt((q + e) / 2, base - hi - 1.6, h === 1 ? '½' : i / 2 + 1, 4.6, h === 1 ? MIX : '#ffffff'); }
            // the stride: a pole that starts at the first mean
            s += D.rect(a, base + 7.4, d.s * u, 3.2, d.s === r.s && show ? T.good : T.acc, 1.4) + D.line(a, base + 5, a, base + 10.8, '#ffffff', 0.5) + K.txt(a - 1.6, base + 10.4, 'stride ' + d.s, 3.5, T.ink, a > 24 ? 'end' : 'start');
            s += K.txt(50, 97, 'One spread (MAD) is ' + r.s, 3.8, d.s === r.s && show ? T.good : T.soft);
            if (!air) s += P.at(px(at()), base - 0.4, 1, '<g' + (wet ? ' class="k-shake"' : done ? ' class="k-bob"' : '') + '>' + bot(wet ? 'sad' : 'happy') + '</g>');
            V.set(s); sign.set(jumpsText(d.half), d.half === 2 ? 'jump' : 'jumps', 5.6);
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.half))) return null; return d.s < r.s ? [30, 113] : d.s > r.s ? [13, 113] : d.half < r.half ? (r.half - d.half >= 2 ? [88, 113] : [65, 113]) : null; },
          miss: function () { wet = true; var v = nice(at()); if (v !== r.b) fx.boom(st, 'splash', px(at()), base - 2, { n: 24 }); X.say(v < r.b ? 'Short! The jumper needs to land on ' + r.b + '.' : v > r.b ? 'Whoa, too far! Land on ' + r.b + '.' : 'Nice landing, but a stride of ' + d.s + ' is not one MAD.'); X.later(4200, function () { wet = false; X.say(X.askFor()); }); },
          win: function () { fx.boom(st, 'spark', px(r.b), base - 8, { n: 36, colors: [T.acc, '#ffffff', CB] }); fx.punch(st, px(r.b), 66, 1.1); X.say(r.half >= 4 ? 'That is a big difference for these teams.' : r.half <= 2 ? 'Less than you would think. They overlap a lot.' : 'Some overlap, but you can see two teams.'); }
        };
      }
    },
    // ---------------------------------------------------------------- one trophy for the center, one for the spread
    award: {
      read: function (o, n) { var q = function (l) { return Array.isArray(l) && l.length === 9 && l.every(num) && l.every(function (v, i) { return !i || v >= l[i - 1]; }); }; if (!q(o.A) || !q(o.B) || !Array.isArray(o.line)) fail('rivals', n + ' needs `A` and `B`, nine numbers each from low to high, and `line`'); var m = [o.A[4], o.B[4]], i = [nice(o.A[6] - o.A[2]), nice(o.B[6] - o.B[2])], hi = m[0] === m[1] ? 'tie' : m[0] > m[1] ? 'laneA' : 'laneB', st = i[0] === i[1] ? 'tie' : i[0] < i[1] ? 'laneA' : 'laneB', star = o.A[8] >= o.B[8] ? 'laneA' : 'laneB'; if (hi === star) fail('rivals', n + ': the best single player must be on the team with the lower middle'); return { A: o.A, B: o.B, line: o.line, m: m, iqr: i, hi: hi, st: st, star: star }; },
      data: function () { return { mA: 0, mB: 0, hi: '', st: '' }; },
      say: function () { return 'Slide each flag to the middle player. Then hand out both trophies.'; },
      ask: function (r, o) { return (o.topic || 'Scores') + ': who is higher in the middle? Who is steadier?'; },
      action: 'Award them', check: function (r, d) { return d.mA === 4 && d.mB === 4 && d.hi === r.hi && d.st === r.st; }, trap: function (r, d) { return d.mA === 8 && d.mB === 8 && d.hi === r.star; }, ready: function (r, d) { return !!(d.hi && d.st); },
      win: function (r, o) { return 'Middles: ' + r.m[0] + ' and ' + r.m[1] + '. Middle halves: ' + r.iqr[0] + ' wide and ' + r.iqr[1] + ' wide.'; },
      why: function () { return 'One star player is not the team. Compare the middle players, then compare the spreads.'; },
      steps: function (r, slip) { return [{ tap: 'flagA', times: slip ? 8 : 4 }, { tap: 'flagB', times: slip ? 8 : 4 }, { drag: 'hi', to: slip ? r.star : r.hi }, { drag: 'st', to: slip ? r.star : r.st }]; },
      scene: function (X, V, o) {
        var r = X.r, d = X.d, st = X.stage, x0 = 7, w = 68, L = r.line, u = w / (L[1] - L[0]), px = function (v) { return x0 + (v - L[0]) * u; }, LY = { A: 27, B: 53.5 }, HH = 24.5, open = { A: 0, B: 0 }, glum = false;
        var flag = function (k) { return function () { d['m' + k] = (d['m' + k] + 1) % 9; hit(k); }; }, hit = function (k) { d.moved = true; glum = false; if (d['m' + k] === 4) { sound('ding'); open[k] = 1; fx.boom(st, 'spark', px(r[k][4]), LY[k] + 14, { n: 12, colors: [k === 'A' ? CA : CB, '#ffffff'] }); } else sound('tick'); };
        ['A', 'B'].forEach(function (k) {
          X.key('flag' + k, o.names[k === 'A' ? 0 : 1] + ' ▶', k === 'A' ? 13.2 : 34.4, 20, false, 'Move the flag of ' + o.names[k === 'A' ? 0 : 1] + ' to the next player', flag(k), 3.4, 94.4, 11);
          K.touch(st, { x: 3, y: LY[k], w: 75, h: HH, z: 11, dir: 'h', on: function () { return X.started() && !X.won(); }, at: function () { return [px(r[k][d['m' + k]]), LY[k] + 4.6]; }, value: function () { return d['m' + k]; }, want: function (x) { var b = 0, i; for (i = 0; i < 9; i++) if (Math.abs(px(r[k][i]) - x) < Math.abs(px(r[k][b]) - x) - 1e-6 || (r[k][i] === r[k][b] && i === 4)) b = i; return b; }, set: function (v) { d['m' + k] = v; hit(k); X.say(X.askFor()); X.draw(); st.changed(); } });
        });
        var put = function (sp, z) { d[sp.id] = z.id === 'tray' ? '' : z.id; d.moved = true; glum = false; if (z.id === 'tray') z._layout(); sp.pop(); sound(z.id === 'tray' ? 'tick' : 'ding'); if (z.id !== 'tray') fx.boom(st, 'spark', z.x + z.w / 2, z.y + z.h / 2, { n: 12, colors: [T.acc, '#ffffff'] }); X.say(X.askFor()); X.draw(); };
        [['laneA', 80, LY.A + 0.8, 17.5, HH - 1.6, 1], ['laneB', 80, LY.B + 0.8, 17.5, HH - 1.6, 1], ['tie', 47, 88.6, 50.5, 11.6, 2], ['tray', 3, 102.4, 94, 11.6, 2]].forEach(function (z) { var zn = st.zone({ id: z[0], x: z[1], y: z[2], w: z[3], h: z[4], look: 'ghost', layout: z[0] === 'tray' ? 'free' : 'grid', cols: z[5], rows: 3 - z[5], capacity: 2, pad: 0.4, showLabel: false, label: z[0] === 'tie' ? 'A tie' : z[0] === 'tray' ? 'The trophies' : 'Trophies for ' + o.names[z[0] === 'laneA' ? 0 : 1], accepts: 'cup', onDrop: put }); if (z[0] === 'tray') zn._layout = function () { zn.sprites.forEach(function (sp) { sp.moveTo(sp.id === 'hi' ? 26.5 : 73.5, 108.2); }); }; });
        [['hi', '🏆', 'Higher'], ['st', '🎯', 'Steadier']].forEach(function (c) { X.g(st.sprite({ id: c[0], kind: 'cup', drag: true, zone: 'tray', x: c[0] === 'hi' ? 26.5 : 73.5, y: 108.2, html: '<div class="lk-key on" style="font-size:3.1cqw;line-height:1.05;gap:0"><span>' + '<span style="font-size:4.4cqw;line-height:1;display:block">' + c[1] + '</span>' + c[2] + '</span></div>', w: 15.8, h: 10, z: 14, label: c[2] === 'Higher' ? 'Trophy for the higher middle' : 'Trophy for the smaller spread' })); });
        return {
          draw: function () {
            var s = '', show = X.teach >= 1 || X.help || X.won();
            if (!X.started()) { V.set(''); return; }
            ['A', 'B'].forEach(function (k, ki) {
              var y = LY[k], col = ki ? CB : CA, l = r[k], m = d['m' + k], cy = y + 17, i, stack = {}, right = m === 4;
              s += D.rect(3, y, 75, HH, 'rgba(255,255,255,.07)', 2, 'stroke="' + T.line + '" stroke-width=".3"') + D.rect(3, y, 1.5, HH, col, 0.7) + D.rect(80, y, 17.5, HH, 'rgba(255,255,255,.05)', 2, 'stroke="' + P.light(col, 0.2) + '" stroke-width=".4" stroke-dasharray="1.600 1.400"') + K.txt(6.4, y + 23.5, o.names[ki], 3.2, P.light(col, 0.3), 'start') + (d.hi === 'lane' + k || d.st === 'lane' + k ? '' : K.txt(88.7, y + 11.4, 'cups for', 3, T.soft) + K.txt(88.7, y + 15.8, o.names[ki], 3.4, P.light(col, 0.3)));
              // the middle half of the team, once the flag stands on the middle player
              if (right || X.won()) s += '<g' + (open[k] && !fx.calm ? ' class="k-grow"' : '') + '>' + D.rect(px(l[2]) - 1.8, cy - 5, (l[6] - l[2]) * u + 3.6, 10, col, 1.4, 'opacity=".34" stroke="' + P.light(col, 0.4) + '" stroke-width=".6"') + '</g>';
              s += D.line(x0 - 2, cy + 3.4, x0 + w + 2, cy + 3.4, 'rgba(255,255,255,.4)', 0.4);
              for (i = 0; i < 9; i++) { var n = stack[l[i]] = (stack[l[i]] || 0) + 1; s += '<g transform="translate(' + f2(px(l[i])) + ' ' + f2(cy + 1 - (n - 1) * 4) + ') scale(1.25)">' + pawn(0, 0, i === m ? '#ffffff' : i === 8 && l[8] - l[6] > 8 ? MIX : P.light(col, 0.15)) + '</g>'; }
              if (l[8] - l[6] > 8) s += D.pic('👑', px(l[8]), cy - 5.4, 4.6);
              s += D.line(px(l[m]), y + 8, px(l[m]), cy - 2.4, '#ffffff', 0.6); if (show || right) s += K.txt(px(l[m]) + (m > 5 ? -6 : 6), y + 10.8, right ? 'middle: ' + l[4] : m + ' | ' + (8 - m), 3.3, right ? T.good : T.soft, m > 5 ? 'end' : 'start');
              open[k] = 0;
            });
            s += axis(r, x0, w, 80.4) + D.rect(47, 88.6, 50.5, 11.6, 'rgba(255,255,255,.05)', 2, 'stroke="' + T.line + '" stroke-width=".4" stroke-dasharray="1.600 1.400"') + K.txt(d.hi === 'tie' || d.st === 'tie' ? 72 : 72, 95.8, d.hi === 'tie' && d.st === 'tie' ? '' : d.hi === 'tie' || d.st === 'tie' ? '' : 'Tie? Drop it here', 3.5, T.soft);
            V.set(s); X.go(d.hi && d.st && !X.won() ? [50, 108.2, 60, 11.6] : null, 'Award them');   // both cups are out: the button takes their place
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; if (d.mA !== 4) return [16, 101]; if (d.mB !== 4) return [37, 101]; if (d.hi !== r.hi) return [30, 113]; return d.st !== r.st ? [77, 113] : null; },
          miss: function () { glum = true; X.say(d.mA !== 4 || d.mB !== 4 ? 'That flag is not on the middle player. Try 4 on each side.' : d.hi !== r.hi && d.st !== r.st ? 'Both trophies went to the other team. Awkward!' : d.hi !== r.hi ? 'Compare the two middle players for this one.' : 'Steadier means the shorter box. Look at the middle halves.'); fx.shake(st, 0.8); },
          win: function () { fx.boom(st, 'confetti', 88, 60, { n: 50, colors: [T.acc, CA, CB] }); fx.punch(st, 86, 52, 1.08); X.say(r.hi === r.st ? 'Both trophies, one team. What a night.' : 'Two trophies, two stories.'); }
        };
      }
    },
    // ---------------------------------------------------------------- every player holds a rope to the mean. Share all the rope: that is the MAD
    rope: {
      read: function (o, n) { var v = o.v, t, m, d; if (!Array.isArray(v) || v.length < 4 || v.length > 6 || !v.every(num) || !Array.isArray(o.line)) fail('rivals', n + ' needs `v` (4 to 6 numbers) and `line`'); t = v.reduce(function (a, b) { return a + b; }, 0); m = nice(t / v.length); d = v.map(function (q) { return Math.abs(q - m); }); t = d.reduce(function (a, b) { return a + b; }, 0); var mad = nice(t / v.length), far = Math.max.apply(null, d), lo = Math.min.apply(null, v), hi = Math.max.apply(null, v), so = v.slice().sort(function (a, b) { return a - b; }), ends = [Math.round((lo + hi) / 2), Math.round((so[1] + so[2]) / 2), m + 1].filter(function (q) { return q !== m; })[0]; if (m % 1 || nice(mad * 2) % 1 || far === mad) fail('rivals', n + ': the mean must be a whole number and the MAD a step of 0.5'); return { v: v, m: m, mad: mad, far: far, line: o.line, from: lo, top: far + 1, only: o.only === 'mean', ends: ends, half: ends === Math.round((lo + hi) / 2), pull: nice(t / 2) }; },
      data: function (r) { return { pole: r.from, cut: 0, on: false }; }, action: 'Tie it off',
      say: function () { return 'Slide the pole until it stands straight.'; }, ask: function (r, o) { return (o.topic || 'Scores') + ': ' + r.v.join(', ') + '. ' + (r.only ? 'Where does the pole stand straight?' : 'First find the mean: stand the pole straight.'); },
      check: function (r, d) { return d.pole === r.m && (r.only || d.on && d.cut === r.mad); }, trap: function (r, d) { return r.only ? d.pole === r.ends : d.pole === r.m && d.cut === r.far; }, ready: function (r, d) { return d.on ? d.cut > 0 : d.moved; },
      win: function (r) { return r.only ? 'The pole stands straight at ' + r.m + '. Both sides pull ' + r.pull + '. That is the mean.' : 'Mean ' + r.m + '. All ropes together are ' + nice(r.mad * r.v.length) + ' long. ' + nice(r.mad * r.v.length) + ' ÷ ' + r.v.length + ' = ' + r.mad + ', the MAD.'; }, why: function (r) { return !r.only ? 'That is only the longest rope. Share all the rope equally among the ' + r.v.length + ' players.' : r.half ? r.ends + ' is halfway between the two ends. But every player pulls, not only those two.' : 'Every player pulls. Look which way the pole leans.'; },
      steps: function (r, slip) { var to = r.only && slip ? r.ends : r.m; return (to === r.from ? [] : [{ tap: 'poleR', times: to - r.from }]).concat(r.only ? [] : [{ tap: 'cutR', times: Math.round((slip ? r.far : r.mad) * 2) }]); },
      scene: function (X, V, o) {
        // G goes from 1 (the players fill the arena, only the pole can move) to 0 (the pole is planted, the ropes come down and wait to be shared)
        var r = X.r, d = X.d, st = X.stage, n = r.v.length, x0 = 8, w = 84, L = r.line, u = w / (L[1] - L[0]), G = 1, px = function (v) { return x0 + (v - L[0]) * u; }, low = function () { return 22 * G; }, ry = function (i) { return 31 + (26 + low()) / n * (i + 0.5); }, snapd = false, dist = function () { return r.v.map(function (v) { return Math.abs(v - d.pole); }); }, tot = function () { return dist().reduce(function (a, b) { return a + b; }, 0); }, u2 = function () { return 84 / Math.max(tot(), 1); };
        var line = function () { return d.on ? 'How far is a typical player from ' + r.m + '? Cut the rope into ' + n + ' equal shares.' : X.askFor(); };
        var pole = function (v) { d.pole = v; d.moved = true; snapd = false; sound(v === r.m ? 'ding' : 'tick'); if (v === r.m) fx.boom(st, 'spark', px(v), 44, { n: 14, colors: [T.acc, '#ffffff'] }); }, cut = function (v) { d.cut = v; d.moved = true; snapd = false; sound(v === r.mad ? 'pop' : 'tick'); };
        // the pole is let go and stands: it is planted, and the second job begins
        var plant = function () { if (r.only || d.on || d.pole !== r.m) return; d.on = true; d.moved = false; sound('pop'); fx.boom(st, 'dust', px(d.pole), 82, { n: 16 }); if (fx.calm) { G = 0; return; } var t0 = Date.now(); (function go() { if (!d.on || G <= 0) return; var k = Math.min(1, (Date.now() - t0) / 750); G = 1 - k * k * (3 - 2 * k); X.draw(); if (k < 1) X.sk.after(24, go); else { G = 0; X.draw(); } })(); };
        var pair = function (list) { return list.map(function (q, i) { return X.key(q[0], q[1], 28 + i * 44, 40, false, q[2], function () { q[3](); X.say(line()); }, 4.8, 108.4, 11.6); }); };
        var pk = pair([['poleL', '◀ pole', 'The pole to the left', function () { if (d.pole <= L[0]) { sound('no'); return; } pole(d.pole - 1); plant(); }], ['poleR', 'pole ▶', 'The pole to the right', function () { if (d.pole >= L[1]) { sound('no'); return; } pole(d.pole + 1); plant(); }]]);
        var ck = r.only ? [] : pair([['cutL', 'shorter', 'Shorter shares', function () { if (d.cut <= 0) { sound('no'); return; } cut(nice(d.cut - 0.5)); }], ['cutR', 'longer', 'Longer shares', function () { if (d.cut >= r.top) { sound('no'); return; } cut(nice(d.cut + 0.5)); }]]);
        var live = function () { return X.started() && !X.won(); }, hand = K.touch(st, { x: 2, y: 28, w: 96, h: 66, z: 8, on: function () { return live() && !d.on; }, at: function () { return [px(d.pole), 60.4 + low()]; }, value: function () { return d.pole; }, want: function (x) { return Math.max(L[0], Math.min(L[1], Math.round((x - x0) / u) + L[0])); }, set: function (v) { pole(v); X.say(line()); X.draw(); st.changed(); } });
        if (hand) hand.addEventListener('pointerup', function () { if (d.on || !live()) return; plant(); if (d.on) { X.say(line()); X.draw(); st.changed(); } });
        if (!r.only) K.touch(st, { x: 2, y: 72, w: 96, h: 27, z: 8, on: function () { return live() && d.on && G <= 0; }, at: function () { return [8 + d.cut * u2(), 92]; }, value: function () { return d.cut; }, want: function (x) { return Math.max(0, Math.min(r.top, Math.round((x - 8) / u2() * 2) / 2)); }, set: function (v) { cut(v); X.say(line()); X.draw(); st.changed(); } });
        return {
          draw: function () {
            var s = '', i, k = u2(), ds = dist(), a = 0, b = 0, x, won = X.won(), show = X.teach >= 1 || X.help || won, num3 = d.on || X.help || won, fair = d.pole === r.m, t = tot(), acc = 8, h = low(), z = 1.35 + 0.45 * G; r.v.forEach(function (v, j) { if (v < d.pole) a += ds[j]; else b += ds[j]; }); var lean = Math.max(-9, Math.min(9, (b - a) * 1.1));
            pk.forEach(function (q) { q[d.on ? 'hide' : 'show'](); }); ck.forEach(function (q) { q[d.on ? 'show' : 'hide'](); });
            s += D.rect(2, 27.6, 96, 41 + h, 'rgba(255,255,255,.06)', 2, 'stroke="' + T.line + '" stroke-width=".3"');
            // the ropes are tied to the pole, also when it leans
            var tie = function (y) { return px(d.pole) + Math.sin(lean * Math.PI / 180) * (58 + h - y); };
            for (i = 0; i < n; i++) { x = px(r.v[i]); var col = r.v[i] < d.pole ? CA : CB; if (ds[i]) s += D.line(tie(ry(i)), ry(i), x, ry(i), P.light(col, 0.15), 1.1 + 0.4 * G) + (ds[i] * u > 9 && num3 ? K.txt((px(d.pole) + x) / 2, ry(i) - 1, nice(ds[i]), 3, '#ffffff') : ''); s += '<g transform="translate(' + f2(x) + ' ' + f2(ry(i) - 0.4) + ') scale(' + f2(z) + ')">' + pawn(0, 0, P.light(col, 0.3), snapd ? ' class="k-shake"' : '') + '</g>'; }
            s += '<g transform="rotate(' + f2(lean) + ' ' + f2(px(d.pole)) + ' ' + f2(58 + h) + ')">' + D.line(px(d.pole), 58 + h, px(d.pole), 29.4, fair ? T.good : '#ffffff', 1.4 + 0.4 * G) + D.path('M' + f2(px(d.pole)) + ' 29.400l5.600 1.800l-5.600 1.800z', T.acc) + '</g>' + axis(r, x0, w, 58.6 + h);
            // how hard each side pulls, in numbers: only as help after a try. Until then the leaning pole says it all
            if (!d.on && (X.help || won)) s += K.txt(4.4, 73.6 + h, 'left ropes: ' + nice(a), 3.4, P.light(CA, 0.3), 'start') + K.txt(95.6, 73.6 + h, 'right ropes: ' + nice(b), 3.4, P.light(CB, 0.3), 'end');
            if (!d.on) s += K.txt(50, 100, fair ? 'straight! mean ' + d.pole : 'the pole leans at ' + d.pole, 3.6, fair ? T.good : T.ink);
            else {
              s += K.txt(50, 73.6, 'mean ' + r.m, 3.6, T.good);
              // all the ropes come down and are tied into one, and the equal shares lie under it
              s += '<g opacity="' + f2(1 - G) + '">' + D.rect(2, 75.6, 96, 20.6, 'rgba(12,38,56,.86)', 2, 'stroke="' + T.line + '" stroke-width=".3"') + K.txt(4.4, 80.4, 'all the rope: ' + nice(t), 3.3, T.ink, 'start') + K.txt(95.6, 80.4, n + ' equal shares' + (d.cut ? ' of ' + d.cut : ''), 3.3, d.cut === r.mad && show ? T.good : T.acc, 'end') + '</g>'; r.v.forEach(function (v, j) { if (!ds[j]) return; var e = 1 - G, xa = Math.min(px(v), px(d.pole)); s += D.rect(xa + (acc - xa) * e, ry(j) - 1.7 + (83.7 - ry(j)) * e, ds[j] * (u + (k - u) * e) - 0.5, 3.4, v < d.pole ? CA : CB, 1.4); acc += ds[j] * k; });
              if (d.cut > 0) for (i = 0; i < n; i++) { var q = 8 + i * d.cut * k; if (q < 95) s += D.rect(q, 87, Math.max(0.4, Math.min(d.cut * k, 95 - q) - 0.6), 3.4, q + d.cut * k > 8 + t * k + 0.3 ? T.warn : T.acc, 1.2, 'opacity="' + (q + d.cut * k > 8 + t * k + 0.3 ? 0.7 : 1) + '"'); }
              s += K.txt(50, 100, d.cut ? 'one share: ' + d.cut : 'one share: ?', 3.6, T.ink);
            } V.set(s);
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; return !d.on ? (d.pole === r.m ? null : [d.pole < r.m ? 74 : 30, 114]) : d.cut === r.mad ? null : [d.cut < r.mad ? 74 : 30, 114]; },
          miss: function () { snapd = true; X.say(d.pole !== r.m ? 'The pole leans! Slide it until both sides pull the same.' : d.cut > r.mad ? 'Not enough rope for ' + n + ' shares that long.' : 'There is rope left over. Make the shares longer.'); fx.shake(st, 0.8); },
          win: function () { fx.boom(st, 'spark', r.only ? px(r.m) : 50, r.only ? 50 : 88, { n: 40, colors: [T.acc, CA, CB] }); fx.punch(st, 50, r.only ? 56 : 86, 1.07); X.say(r.only ? 'It stands! Nobody wins this tug of war.' : 'Fair shares of rope. A typical player is ' + r.mad + ' away.'); }
        };
      }
    },
    // ---------------------------------------------------------------- line them up first, then fold: the middle half is the IQR
    fold: {
      read: function (o, n) { var v = o.v, so, k = 0, l; if (!Array.isArray(v) || v.length !== 8 || !v.every(num)) fail('rivals', n + ' needs `v`, 8 numbers in a mixed order'); so = v.slice().sort(function (a, b) { return a - b; }); l = v.slice(); var orders = [l.map(function (q, i) { return i; })]; while (k < 9) { var ord = orders[k].slice(), i, moved = false; for (i = 0; i < 7; i++) if (v[ord[i]] > v[ord[i + 1]]) { var t = ord[i]; ord[i] = ord[i + 1]; ord[i + 1] = t; moved = true; } if (!moved) break; orders.push(ord); k += 1; } if (!k || k > 6) fail('rivals', n + ': the line must need 1 to 6 passes, it needs ' + k); var q1 = nice((so[1] + so[2]) / 2), q3 = nice((so[5] + so[6]) / 2); return { v: v, so: so, orders: orders, need: k, q1: q1, q3: q3, med: nice((so[3] + so[4]) / 2), lined: !!o.lined }; },
      data: function (r) { return { p: r.lined ? r.need : 0, lo: 0, hi: 8 }; }, action: 'Fold it',
      say: function (r) { return r.lined ? 'Pull both edges in. Keep the middle 4 players.' : 'Swipe the line so the higher ones hop right. Then box the middle half.'; }, ask: function (r, o) { return (o.topic || 'Scores') + (r.lined ? ', in order. ' : ', all mixed up. ') + (r.lined ? 'How wide is the middle half? Box 4 of the 8.' : 'Line them up. Then box the middle half.'); },
      check: function (r, d) { return d.p >= r.need && d.lo === 2 && d.hi === 6; }, trap: function (r, d) { return r.lined ? d.lo === 1 && d.hi === 7 : d.p === 0 && d.lo === 2 && d.hi === 6; }, ready: function (r, d) { return d.lo > 0 || d.hi < 8; },
      win: function (r) { return 'The box goes from ' + r.q1 + ' to ' + r.q3 + '. The IQR is ' + nice(r.q3 - r.q1) + ', and the median is ' + r.med + '.'; }, why: function (r) { return r.lined ? 'That box holds 6 players. Half of 8 is 4.' : 'Nobody lined up first! The middle only means something when they stand in order.'; },
      steps: function (r, slip) { var k = r.lined && slip ? 1 : 2; return (slip || r.lined ? [] : [{ tap: 'pass', times: r.need }]).concat([{ tap: 'loR', times: k }, { tap: 'hiL', times: k }]); },
      scene: function (X, V, o) {
        var r = X.r, d = X.d, st = X.stage, x0 = 6, cw = 11, base = 84, mx = Math.max.apply(null, r.v), mn = Math.min.apply(null, r.v), hh = function (v) { return 6 + 26 * (v - mn) / (mx - mn); }, was = -1, trip = false, gx = function (g) { return x0 + g * cw; }, grab = 'lo';
        var edge = function (k, v) { d[k] = v; d.moved = true; trip = false; sound('tick'); }, step = function (k, dv) { return function () { var v = d[k] + dv; if (v < 0 || v > 8 || (k === 'lo' ? v >= d.hi : v <= d.lo)) { sound('no'); return; } edge(k, v); }; };
        var kw = r.lined ? 19 : 13, kx = r.lined ? [13, 34, 66, 87] : [9, 23.4, 76.6, 91]; [['loL', '◀', 'Left edge to the left', 'lo', -1], ['loR', '▶', 'Left edge to the right', 'lo', 1], ['hiL', '◀', 'Right edge to the left', 'hi', -1], ['hiR', '▶', 'Right edge to the right', 'hi', 1]].forEach(function (q, i) { X.key(q[0], q[1], kx[i], kw, false, q[2], step(q[3], q[4]), 4.4, 108); });
        if (!r.lined) X.key('pass', 'Line up', 50, 34, true, 'Walk along the line: the higher ones hop right', function () { if (d.p >= r.need) { sound('no'); X.say('They stand in order now. Set the box!'); return; } was = d.p; d.p += 1; d.moved = true; trip = false; sound(d.p === r.need ? 'ding' : 'pop'); fx.boom(st, 'dust', 50, base, { n: 14, size: 1.4 }); }, 4.2, 108);
        if (!r.lined) K.touch(st, { x: 2, y: 28, w: 96, h: 52, z: 8, on: function () { return X.started() && !X.won(); }, scrub: { x: ['pass', 'pass'] }, per: 34, tap: 'pass' });
        K.touch(st, { x: 2, y: r.lined ? 28 : 81, w: 96, h: r.lined ? 70 : 17, z: 9, on: function () { return X.started() && !X.won(); }, start: function (p) { grab = Math.abs(p[0] - gx(d.lo)) <= Math.abs(p[0] - gx(d.hi)) ? 'lo' : 'hi'; }, value: function () { return d[grab]; }, want: function (x) { var g = Math.round((x - x0) / cw); return grab === 'lo' ? Math.max(0, Math.min(d.hi - 1, g)) : Math.min(8, Math.max(d.lo + 1, g)); }, set: function (v) { edge(grab, v); X.say(X.askFor()); X.draw(); st.changed(); } });
        return {
          draw: function () {
            var s = '', ord = r.orders[d.p], old = was >= 0 && !fx.calm ? r.orders[was] : null, show = X.teach >= 1 || X.help || X.won(), done = d.p >= r.need, g = P.grad(['#2d7f9a', '#1a4d66']), g2 = P.grad([P.light(T.acc, 0.2), P.dark(T.acc, 0.15)]);
            s += g.def + g2.def + D.rect(gx(d.lo), 30, gx(d.hi) - gx(d.lo), base - 30, T.acc, 1.6, 'opacity=".17"');
            ord.forEach(function (id, i) { var v = r.v[id], x = gx(i) + cw / 2, h = hh(v), inn = i >= d.lo && i < d.hi, from = old ? old.indexOf(id) : i; s += '<g>' + (from !== i ? '<animateTransform attributeName="transform" type="translate" from="' + (from - i) * cw + ' 0" to="0 0" dur=".42s" calcMode="spline" keyTimes="0;1" keySplines=".3 .1 .3 1"/>' : '') + '<g' + (trip ? ' class="k-shake"' : '') + '>' + D.rect(x - 4.3, base - h, 8.6, h, inn ? g2.url : g.url, 1) + '<g transform="translate(' + f2(x) + ' ' + f2(base - h - 3.4) + ') scale(1.700)">' + pawn(0, 0, inn ? '#ffffff' : P.light(CB, 0.2)) + '</g>' + K.txt(x, base - 1.8, v, 3.9, inn ? INKY : '#ffffff') + '</g></g>'; }); was = -1;
            s += D.line(4, base + 0.6, 96, base + 0.6, 'rgba(255,255,255,.6)', 0.6); [d.lo, d.hi].forEach(function (e) { s += D.rect(gx(e) - 0.7, 29, 1.4, base - 27, T.acc, 0.7) + D.circ(gx(e), base + 4.6, 3.6, T.acc, 'stroke="#ffffff" stroke-width=".6"') + (done && e > 0 && e < 8 ? K.txt(gx(e), base + 5.8, nice((r.so[e - 1] + r.so[e]) / 2), (r.so[e - 1] + r.so[e]) % 2 ? 2.8 : 3.4, INKY) : D.path('M' + f2(gx(e) - 1.6) + ' ' + (base + 4.6) + 'h3.200', 'none', 'stroke="' + INKY + '" stroke-width=".8"')); });
            s += K.txt((x0 + gx(d.lo)) / 2, base + 10.8, d.lo || '', 3.8, T.soft) + K.txt((gx(d.lo) + gx(d.hi)) / 2, base + 10.8, (d.hi - d.lo) + ' in the box', 3.6, d.lo === 2 && d.hi === 6 && show ? T.good : T.acc) + K.txt((gx(d.hi) + 94) / 2, base + 10.8, 8 - d.hi || '', 3.8, T.soft) + (r.lined ? '' : K.txt(50, 99.8, done ? 'in order' : 'not in order yet', 3.2, done ? T.good : T.warn)); if (X.won()) s += D.line(gx(4), 40, gx(4), base, '#ffffff', 0.7, 'stroke-dasharray="1.600 1.200"') + D.text(gx(4), 38, 'median ' + r.med, 3.4, '#ffffff', 'middle', INKY) + D.arrow(gx(4), 48, gx(2) + 1.2, 48, T.good, 0.8) + D.arrow(gx(4), 48, gx(6) - 1.2, 48, T.good, 0.8) + D.text(gx(3), 45.6, 'IQR ' + nice(r.q3 - r.q1), 4, T.good, 'middle', INKY); V.set(s);
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; return d.p < r.need ? [55, 114] : d.lo < 2 ? [26, 114] : d.lo > 2 ? [12, 114] : d.hi > 6 ? [80, 114] : d.hi < 6 ? [94, 114] : null; },
          miss: function () { trip = true; X.say(d.p < r.need ? 'The box holds a random bunch! Line them up by number first.' : 'The middle half has 4 players, with 2 left out on each side.'); fx.shake(st, 0.8); },
          win: function () { fx.boom(st, 'confetti', 50, 70, { n: 50, colors: [T.acc, CB, '#ffffff'] }); fx.punch(st, 50, 66, 1.07); X.say('The middle half is ' + nice(r.q3 - r.q1) + ' wide. Clean fold.'); }
        };
      }
    },
    // ---------------------------------------------------------------- is the difference real? Play it again
    again: {
      read: function (o, n) { if (!num(o.a) || !num(o.b) || !(o.s > 0) || !Array.isArray(o.line) || !/^[AB]{6,8}$/.test(o.wins || '')) fail('rivals', n + ' needs `a`, `b`, `s`, `line` and `wins` such as "ABBABAAB"'); var c = o.wins.slice(1, 5).split('').concat(o.wins.charAt(0)).filter(function (q) { return q === 'A'; }).length, call = c === 5 ? 'pA' : c === 0 ? 'pB' : c === 2 || c === 3 ? 'pT' : ''; if (!call || (o.wins.charAt(0) === 'A') !== (o.a > o.b)) fail('rivals', n + ': the first five of `wins` must be all one team, or split 3 and 2, and day 1 goes to the higher mean'); return { a: o.a, b: o.b, s: o.s, line: o.line, wins: o.wins, call: call, dp: o.dp == null ? 1 : o.dp, day1: 'p' + o.wins.charAt(0) }; },
      data: function () { return { n: 0, crown: '' }; },
      say: function () { return 'One match proves little. Play rematches, then drop the crown.'; },
      ask: function (r, o) { return (o.topic || 'Means') + ': ' + r.a + ' and ' + r.b + '. Is one team really better?'; },
      action: 'Make the call', check: function (r, d) { return d.n >= 4 && d.crown === r.call; }, trap: function (r, d) { return d.n === 0 && d.crown === r.day1; }, ready: function (r, d) { return !!d.crown; },
      win: function (r) { var c = r.wins.slice(0, 5).split('A').length - 1; return r.call === 'pT' ? 'Five days: ' + c + ' wins and ' + (5 - c) + ' wins. The difference is tiny next to the spread.' : 'The same team wins every single day. This difference is real.'; },
      why: function () { return 'That was only one day. Play it again and see if the same team keeps winning.'; },
      steps: function (r, slip) { return slip ? [{ drag: 'crown', to: r.day1 }] : [{ tap: 'again', times: 4 }, { drag: 'crown', to: r.call }]; },
      scene: function (X, V, o) {
        var r = X.r, d = X.d, st = X.stage, x0 = 6, w = 88, L = r.line, u = w / (L[1] - L[0]), px = function (v) { return x0 + (v - L[0]) * u; }, fresh = false, mem = [], g = 7 + Math.round(r.a * 13 + r.s * 7), rnd = function () { g = (g * 16807) % 2147483647; return g / 2147483647; }, gs = function () { return Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(6.2832 * rnd()); }, boo = false;
        for (var i = 0; i < 9; i++) rnd();
        // every day is ten new players a team. Their mean wobbles by about a third of the spread
        var team = function (c, m) { var l = [], k, t = 0; for (k = 0; k < 10; k++) { l.push(Math.max(-2, Math.min(2, gs())) * r.s); t += l[k]; } return l.map(function (v) { return Math.max(L[0], Math.min(L[1], v - t / 10 + m)); }); };
        r.wins.split('').forEach(function (win, k) { var a = r.a, b = r.b, n = 0, e = Math.pow(10, -r.dp); if (k) do { a = r.a + gs() * r.s / 3.2; b = r.b + gs() * r.s / 3.2; } while (n++ < 4000 && ((win === 'A') !== (a > b) || Math.abs(a - b) < e * 1.5)); mem.push({ a: a, b: b, A: team(r.a, a), B: team(r.b, b), win: win }); });
        X.key('again', 'Rematch', 65, 62, true, 'Play another day', function () { if (d.n >= r.wins.length - 1) { sound('no'); X.say('Enough matches. Everybody is tired. Make the call!'); return; } d.n += 1; fresh = true; boo = false; var m = mem[d.n]; sound('pop'); fx.boom(st, 'spark', px(m.win === 'A' ? m.a : m.b), m.win === 'A' ? 38 : 60, { n: 12, colors: [m.win === 'A' ? CA : CB, '#ffffff'] }); }, 5, 107.6);
        [['pA', 4], ['pT', 35.4], ['pB', 66.8]].forEach(function (z) { var zn = st.zone({ id: z[0], x: z[1], y: 88.6, w: 29.2, h: 11.4, look: 'ghost', layout: 'free', capacity: 1, showLabel: false, label: z[0] === 'pT' ? 'Too close to call' : 'Crown for ' + o.names[z[0] === 'pA' ? 0 : 1], accepts: 'crown', onDrop: function (sp, q) { d.crown = q.id; d.moved = true; boo = false; sp.moveTo(z[1] + 6.6, 94.2); sp.pop(); sound('ding'); X.say(X.askFor()); X.draw(); } }); zn._layout = function () { zn.sprites.forEach(function (sp) { sp.moveTo(z[1] + 6.6, 94.2); }); }; });
        st.zone({ id: 'rest', x: 4, y: 101.6, w: 26, h: 12, look: 'ghost', layout: 'grid', cols: 1, rows: 1, capacity: 1, showLabel: false, label: 'The crown rests here', accepts: 'crown', onDrop: function () { d.crown = ''; X.draw(); } });
        X.g(st.sprite({ id: 'crown', kind: 'crown', emoji: '👑', size: 10.4, drag: true, zone: 'rest', z: 15, label: 'The crown' }));
        return {
          draw: function () {
            var s = '', m = mem[d.n], show = X.teach >= 1 || X.help || X.won(), pop = fresh && !fx.calm; if (!X.started()) { V.set(''); return; } fresh = false;
            [['A', 27, CA, m.a, 0], ['B', 48.5, CB, m.b, 1]].forEach(function (q) {
              var y = q[1], col = q[2], cy = y + 12.6, won = m.win === q[0], c = q[4] ? r.b : r.a;
              s += D.rect(3, y, 94, 20, 'rgba(255,255,255,' + (won ? 0.12 : 0.05) + ')', 2, 'stroke="' + (won ? P.light(col, 0.2) : T.line) + '" stroke-width="' + (won ? 0.7 : 0.3) + '"') + D.rect(3, y, 1.5, 20, col, 0.7) + K.txt(6.6, y + 5, o.names[q[4]], 3.6, P.light(col, 0.3), 'start') + (won ? K.txt(94.6, y + 5, 'wins day ' + (d.n + 1), 3.4, MIX, 'end') : '');
              if (show) s += D.rect(px(c - r.s), y + 17, 2 * r.s * u, 1.7, col, 0.8, 'opacity=".55"');
              m[q[0]].forEach(function (v, i) { s += pawn(px(v), cy + (i % 3) * 1.5 - 1, P.light(col, 0.2), pop ? ' class="k-pop" style="animation-delay:' + (i * 0.03).toFixed(2) + 's"' : ''); });
              s += D.rect(px(q[3]) - 0.55, y + 6.4, 1.1, 12.4, '#ffffff', 0.5) + D.text(px(q[3]) + (px(q[3]) > 72 ? -2 : 2), y + 5.6, q[3].toFixed(r.dp), 4, '#ffffff', px(q[3]) > 72 ? 'end' : 'start', T.bg2);
            });
            s += axis(r, x0, w, 70);
            for (var i = 0; i < r.wins.length; i++) { var x = 21 + i * 10.4, on = i <= d.n; s += D.circ(x, 82.4, 3.5, on ? (r.wins.charAt(i) === 'A' ? CA : CB) : 'rgba(255,255,255,.06)', 'stroke="' + (on ? '#ffffff' : T.line) + '" stroke-width=".4"' + (i === d.n && pop ? ' class="k-pop"' : '')) + (on ? K.txt(x, 83.8, o.names[r.wins.charAt(i) === 'A' ? 0 : 1].charAt(0), 3.7, INKY) : ''); }
            s += K.txt(4, 83.7, 'Winner', 3.4, T.soft, 'start');
            [['pA', 4, o.names[0], CA], ['pT', 35.4, 'Too close', MIX], ['pB', 66.8, o.names[1], CB]].forEach(function (z) { var on = d.crown === z[0]; s += D.rect(z[1], 88.6, 29.2, 11.4, on ? z[3] : 'rgba(255,255,255,.06)', 2, 'opacity="' + (on ? 0.5 : 1) + '" stroke="' + P.light(z[3], 0.2) + '" stroke-width=".5"' + (on ? '' : ' stroke-dasharray="1.600 1.400"') + (on && boo ? ' class="k-shake"' : '')) + (on ? K.txt(z[1] + 20, 95.5, z[2], z[2].length > 8 ? 3.1 : 3.5, '#ffffff') : K.txt(z[1] + 14.6, 95.6, z[2], 3.8, P.light(z[3], 0.2))); });
            V.set(s);
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved && d.n < 4))) return null; return d.n < 4 ? [70, 113] : d.crown !== r.call ? [20, 113] : null; },
          miss: function () { boo = true; X.say(d.n < 4 ? 'Only ' + many(d.n + 1, 'day') + ' played? The crowd wants at least 5.' : r.call === 'pT' ? 'Look at the winners. They keep swapping!' : 'Look at the winners. It is the same team every day.'); fx.shake(st, 0.8); },
          win: function () { if (r.call === 'pT') { fx.boom(st, 'confetti', 50, 90, { n: 46, colors: [CA, CB, MIX] }); X.say('Too close. The rematch keeps changing its mind.'); } else { var bb = r.call === 'pB'; fx.boom(st, 'firework', bb ? 80 : 20, 60, { colors: [bb ? CB : CA, '#ffffff'] }); X.say('A real win for ' + o.names[bb ? 1 : 0] + '. No doubt.'); } }
        };
      }
    }
  };

  // "Watch one first": what to do, and what the parts are
  var HOW = {
    overlap: function (r) { return ['Each hill is a team. The bar under it is its spread.', 'Pull both hills out until the spread is ' + r.s + '.', { at: Math.round(r.s / r.step) - 1, say: 'Now look who stands on the other side. A little, or a lot?' }]; },
    jump: function (r) { return ['One spread (MAD) is ' + r.s + '. Pull the yellow pole out to ' + r.s + '.', { at: r.s - 1, say: 'Now jump from the first mean to the flag.' }]; },
    award: function () { return ['Slide each flag to the player in the middle.', { at: 8, say: 'The cup is for the higher middle.' }, { at: 9, say: 'The target is for the shorter box.' }]; },
    rope: function (r) { return ['Everyone pulls on a rope. Slide the pole until it stands straight.', { at: r.m - r.from, say: r.only ? 'Both sides pull the same. That is the mean.' : 'Now cut all the rope into equal shares.' }]; },
    fold: function (r) { return r.lined ? ['Pull both edges in, past 2 players each.', { at: 4, say: 'The middle 4 are in the box.' }] : ['Line them up. The higher ones hop right.', { at: r.need, say: 'Now pull both edges in, past 2 players each.' }]; },
    again: function () { return ['Press Rematch. Ten new players come out for each team.', { at: 4, say: 'Look who won each day. Then drop the crown.' }]; }
  };
  // "Let's do one together": what a good coach would say, with the numbers of the round
  var TEACH = {
    overlap: function (r) { return ['Spread ' + r.s + ' means most players stand within ' + r.s + ' of the center.', { at: Math.round(r.s / r.step) - 1, say: r.call === 'little' ? 'Now the bars hardly touch. Only a few get mixed up.' : 'Now the bars lie on top of each other. Many get mixed up.' }]; },
    jump: function (r) { var g = nice(r.b - r.a), q = nice(r.half / 2); return ['One MAD is ' + r.s + '. Make one jump ' + r.s + ' long.', { at: r.s - 1, say: 'From ' + r.a + ' to ' + r.b + ' is ' + g + '. How many ' + r.s + 's fit in ' + g + '?' }, { at: r.s, say: g + ' ÷ ' + r.s + ' = ' + q + '. That is how far apart they are.' }]; },
    award: function (r, o) { var t = function (w) { return w === 'tie' ? 'It is a tie.' : 'That goes to ' + o.names[w === 'laneA' ? 0 : 1] + '.'; }; return ['The middle player has 4 players on each side.', { at: 8, say: 'The middles are ' + r.m[0] + ' and ' + r.m[1] + '. ' + t(r.hi) }, { at: 9, say: 'Boxes: ' + r.iqr[0] + ' and ' + r.iqr[1] + ' wide. Shorter is steadier. ' + t(r.st) }]; },
    rope: function (r) { return r.only ? ['Every player pulls. Slide the pole to where it stops leaning.', { at: r.m - r.from, say: 'The left side pulls ' + r.pull + ', the right side pulls ' + r.pull + '. So the mean is ' + r.m + '.' }] : ['Slide the pole until both sides pull the same: ' + r.m + '.', { at: r.m - r.from, say: 'Now all the ropes make ' + nice(r.mad * r.v.length) + ' together.' }, { at: r.m - r.from + 1, say: 'Share it: ' + nice(r.mad * r.v.length) + ' ÷ ' + r.v.length + ' = ' + r.mad + ' for each player.' }]; },
    fold: function (r) { var k = r.lined ? 0 : r.need; return [r.lined ? 'They stand in order. Half of 8 is 4, so 2 stay out on each side.' : 'First they line up, low to high.', { at: k, say: 'Leave out 2 on the left. Halfway from ' + r.so[1] + ' to ' + r.so[2] + ' is ' + r.q1 + '.' }, { at: k + 2, say: 'Leave out 2 on the right. Halfway from ' + r.so[5] + ' to ' + r.so[6] + ' is ' + r.q3 + '.' }, { at: k + 4, say: r.q3 + ' − ' + r.q1 + ' = ' + nice(r.q3 - r.q1) + '. That is the IQR.' }]; },
    again: function (r, o) { return ['One day can be luck. So play it again.', { at: 4, say: r.call === 'pT' ? 'The winner keeps swapping. That is too close to call.' : 'It is ' + o.names[r.call === 'pA' ? 0 : 1] + ' every single day. That is a real difference.' }]; }
  };

  S.shell.add('rivals', function (spec) {
    // an example has the same job as its round: only the mean, or a line that is in order already
    var of = function (G) { var h = G.demo && spec.rounds[G.index]; if (h && h.kind === G.r.kind) { if (h.kind === 'rope') G.r.only = h.only === 'mean'; if (h.kind === 'fold') G.r.lined = !!h.lined; } return KIND[G.r.kind]; }, opt = function (G) { return { topic: G.o.topic, names: G.o.names || spec.names || ['Volts', 'Tides'] }; };
    return K.build('rivals', spec, {
      picks: ['⚡', '🔥', '🌊', '🌟', '☄️', '🪐'], pickKey: 'signs', pickLabel: 'Put this on the fan signs', lines: ['Pick a fan sign.', 'Start the wave. Tap 3 times.'], intro: 'Pick a sign for the fans. Then start the wave.', emoji: '🏆', done: 'Season over. What a crowd!', last: 'Last match. No help this time.', askSize: 3.9, cheerAt: [50, 44],
      read: function (o, n) { if (!KIND[o.kind]) fail('rivals', n + ' needs a `kind`: overlap, jump, award, rope, fold or again'); var r = KIND[o.kind].read(o, n); r.kind = o.kind; return r; },
      data: function (G) { return of(G).data(G.r); }, say: function (G) { return of(G).say(G.r); }, ask: function (G) { return of(G).ask(G.r, opt(G)); }, action: function (G) { return of(G).action; }, win: function (G) { return of(G).win(G.r, opt(G)); }, why: function (G) { return of(G).why(G.r); }, steps: function (G, slip) { return of(G).steps(G.r, slip); },
      how: function (G) { return HOW[G.r.kind](G.r); },
      lesson: function (G) { return TEACH[G.r.kind](G.r, opt(G)); },
      check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready(r, d); },
      scene: function (X) {
        var st = X.stage, V = K.view(X, 0, 26, 100, 76, 3, true), C = K.view(X, 0, 112, 100, 14, 12, true), wave = 0, n = 5 + X.index * 2, o = opt(X.G), hey = false;
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 90, h: 44, x: 50, y: 62, label: 'The crowd', hand: [62, 66], onTap: function (k) { wave = k; fx.boom(st, 'confetti', 20 + k * 15, 76, { n: 14 + k * 8, colors: [CA, CB, T.acc] }); } });
        // tap the crowd and it does the wave
        K.touch(st, { x: 0, y: 114.6, w: 100, h: 9.4, z: 13, on: function () { return X.started() && !X.won(); }, tap: function () { hey = true; sound('toot'); fx.boom(st, 'confetti', 20 + Math.random() * 60, 118, { n: 12, colors: [CA, CB, T.acc] }); X.draw(); X.sk.after(1600, function () { hey = false; if (!X.won()) X.draw(); }); return null; } });
        var H = KIND[X.r.kind].scene(X, V, o), row = function (y, k, up, sd) { var s = P.crowd(1, y, 98, k, up, sd), i, x; for (i = 1; i < k; i += 3) { x = 1 + 98 * (i + 0.5) / k; s += D.line(x + 3, y + 2, x + 3, y - 5, '#caa57a', 0.6) + D.rect(x - 1.6, y - 10.6, 9.2, 6.6, '#ffffff', 1) + D.pic(X.pick(), x + 3, y - 7.3, 5); } return s; };
        return {
          draw: function () {
            if (!X.started()) { V.set(P.at(50, 74, 1.9, P.crowd(-24, 0, 48, 6, X.step() === 1, 4 + wave)) + (X.step() ? [18, 50, 82].map(function (x, i) { return '<g class="k-bob" style="animation-delay:-' + i * 0.5 + 's">' + D.line(x, 70, x, 50, '#caa57a', 1.2) + D.rect(x - 9, 38, 18, 13, '#ffffff', 2) + D.pic(X.pick(), x, 44.6, 10) + '</g>'; }).join('') : '')); C.set(''); return; }
            C.set((X.won() || hey ? row(119, n, true, 5) : P.crowd(1, 121.5, 98, n, false, 5))); H.draw();
          },
          point: H.point, miss: H.miss, win: function () { H.win(); Object.keys(st.sprites).forEach(function (k) { var sp = st.sprites[k]; if (sp.y > 103 && sp.el.querySelector('.lk-key')) { sp.el.style.transition = 'opacity .5s'; sp.el.style.opacity = '0'; sp.el.style.pointerEvents = 'none'; } }); if (X.index === X.total - 1) fx.finale(X, [CA, CB, T.acc]); }
        };
      }
    });
  });
})();
