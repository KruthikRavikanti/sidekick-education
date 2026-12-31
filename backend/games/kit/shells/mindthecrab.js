/* Sidekick game shell: mindthecrab. Mind the Crab: a very long hammock, and right under it a cranky crab. It sits on core.js, look.js, pieces.js.
   An elephant weighs 100, a sheep 10, a chick 1. Swaps must be fair, one for ten: then the hammock hangs as high as before. If not, it sags into the claws. PINCH!
     kind: 'swim', a: 604, b: 278     604 nap, 278 want to go for a swim. Too few chicks? Pull ten chicks in AND fling one sheep out. Then send the swimmers off.
                                      The trap makes itself: the last swap is not paid for. Ten chicks came in, no sheep went out: 336 (10 too many)
     kind: 'join', a: 245, b: 128     128 more come by boat. At most 9 of a kind fit side by side: fling ten chicks out AND pull one sheep in.
                                      The traps make themselves. One new ten only: another one is carried out of habit, 473 (or 457 for 264 + 183).
                                      Two new tens: both are left out, 523 for 387 + 246. Give that round its own tag
     kind: 'join', a: 346, b: 127, mend: true     the pelican has done all the swaps, and one elephant too many came in: 573. Find out who is too many and fling him out.
                                      Only for sums with one new ten, from the ones
   Numbers are whole, 101 to 999, and a sum is at most 899. Round keys: kind, a, b, mend; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), snacks (six emoji), sky ('day' or 'evening'), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#23405c', sky = 'day';
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, f2 = function (v) { return Math.round(v * 100) / 100; }, dig = function (n) { return [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10]; };
  var PIC = ['🐘', '🐑', '🐥'], ONE = ['elephant', 'sheep', 'chick'], MANY = ['elephants', 'sheep', 'chicks'], W = [100, 10, 1], CX = [19.500, 51, 81], SKIN = ['#8fb4e8', '#ff9db5', '#ffd84d'], many = function (n, i) { return n + ' ' + (n === 1 ? ONE[i] : MANY[i]); };
  var SKIES = { day: ['#29a8e0', '#8fe0f0', '#fff3cf', '#1fa3b8', '#ffe3a1', '#efbf74'], evening: ['#3b3a8f', '#c65f9a', '#ffc58a', '#4a4f9e', '#f3c08f', '#c98768'] };

  // ---- the crab, 22 wide, standing on (x, y). open: how far the claws are up
  var crab = function (x, y, s, mood, more) {
    var g = P.grad(['#ff8a5c', '#e8432e', '#b52a20'], 'ball'), up = mood === 'pinch', nap = mood === 'nap', t = g.def, i;
    for (i = 0; i < 3; i++) t += D.path('M' + (-5 - i * 1.200) + ' ' + (-3 + i) + 'l-3.400 ' + (0.600 + i * 0.500) + ' -1 2M' + (5 + i * 1.200) + ' ' + (-3 + i) + 'l3.400 ' + (0.600 + i * 0.500) + ' 1 2', 'none', 'stroke="#c23325" stroke-width="1"');
    [-1, 1].forEach(function (k) { var cx = k * (up ? 5.500 : 10), cy = up ? -12.500 : nap ? -4 : -8; t += D.path('M' + k * 6 + ' -4Q' + k * 10.500 + ' ' + (up ? -6 : -3) + ' ' + cx + ' ' + (cy + 1), 'none', 'stroke="#c23325" stroke-width="2"') + D.path('M' + f2(cx - 2.600) + ' ' + f2(cy) + 'q-.6 -4 1.600 -5l1 3.200 1 -3.200q2.200 1 1.600 5 -2.600 2.600 -5.200 0z', '#ff6a45', 'stroke="#a8261c" stroke-width=".5"'); });
    t += D.oval(0, -3.500, 7.600, 4.300, g.url, 'stroke="#a8261c" stroke-width=".4"') + D.oval(-2.500, -5.800, 2.200, 0.900, '#ffffff', 'opacity=".35"');
    [-2.200, 2.200].forEach(function (e) { t += D.line(e, -6.500, e, -9, '#c23325', 0.900) + (nap || mood === 'yay' ? D.circ(e, -9.600, 1.500, '#ff8a5c') + D.path('M' + (e - 1) + ' -9.600q1 ' + (nap ? 1.100 : -1.200) + ' 2 0', 'none', 'stroke="#3a1510" stroke-width=".5"') : D.circ(e, -9.600, 1.600, '#ffffff', 'stroke="#a8261c" stroke-width=".3"') + D.circ(e, up ? -10.200 : -9.500, 0.750, '#3a1510') + D.line(e - e * 0.700, -10.700, e + e * 0.600, -11.800, '#8c1d14', 0.800)); });
    t += mood === 'yay' || up ? D.path('M-2.400 -3.200q2.400 3.400 4.800 0z', '#5c130d') : D.path('M-2 -1.800q2 -1.600 4 0', 'none', 'stroke="#5c130d" stroke-width=".7"'); return P.at(x, y, s, '<g ' + (more || '') + '>' + t + '</g>');
  };
  // ---- where n animals of one kind lie: rows from the bottom up, [dx, dy, size]
  var spots = function (n, i) { var per = i ? (n > 15 ? 6 : 5) : n > 6 ? 4 : 3, big = i ? (n > 15 ? 5.200 : i === 1 ? 6.200 : 5.800) : n > 6 ? 8 : 10.400, w = big * (i ? 0.930 : 0.900), h = big * 0.830, out = [], k; for (k = 0; k < n; k++) { var row = Math.floor(k / per), c = Math.min(per, n - row * per); out.push([(k % per - (c - 1) / 2) * w, -big * 0.420 - row * h, big]); } return out; };
  var net = function (S0, y0) { var s = '', i, d = 'M2 ' + y0 + 'Q50 ' + f2(y0 + S0 * 2) + ' 98 ' + y0, at = function (x) { var u = (x - 2) / 96; return y0 + 4 * S0 * u * (1 - u); }, cols = ['#ff5f7e', '#ffffff', '#29b6c9', '#ffffff', '#ffc93c', '#ffffff']; for (i = 0; i < 22; i++) { var a = 6 + i * 4, b = a + 4.050; s += D.poly([[a, at(a) - 0.600], [b, at(b) - 0.600], [b, at(b) + 3.200], [a, at(a) + 3.200]], cols[i % 6]); } return D.path(d, 'none', 'stroke="#8a5a34" stroke-width="1.100"') + s + D.path('M6 ' + f2(at(6) + 3.200) + 'Q50 ' + f2(at(6) + 3.200 + 2 * (at(50) - at(6))) + ' 94 ' + f2(at(94) + 3.200), 'none', 'stroke="#c46a2a" stroke-width=".7"'); };
  var plank = function (x, y, w, t, size) { return P.plank(x, y, w, 5.600, t, size || 3.900); };

  K.look('mindthecrab', { world: 'none|none|0||wood|3', host: '🦀', fx: 'splash', face: function (mood) { return '<circle cx="50" cy="50" r="47" fill="' + SKIES[sky][1] + '"/>' + D.rect(6, 66, 88, 26, SKIES[sky][4], 12) + P.at(50, 82, 4, crab(0, 0, 1, mood === 'yay' ? 'yay' : mood === 'oh' ? 'pinch' : 'grim')) + '<circle cx="50" cy="50" r="47" fill="none" stroke="#ffffff" stroke-width="4"/>'; }, art: function (p) {
    var T = p.T, t = p.top, c = SKIES[sky], g = P.grad([c[0], c[1], c[2]]), n = P.grad([c[4], c[5]]), s = g.def + n.def + D.rect(0, 0, 100, T, g.url), i;
    s += (sky === 'day' ? P.sun(88, t + 2, 5) : P.sun(50, t + 41, 9, '#ffe08a')) + P.cloud(24, t - 14, 1, '#ffffff', 'opacity=".9"') + P.cloud(66, t - 9, 0.800, '#ffffff', 'opacity=".8"') + P.water(0, t + 45, 100, 40, c[3]) + P.boat(35, t + 46.500, 0.450, '#ffffff');
    s += D.path('M0 ' + (t + 78) + 'Q25 ' + (t + 73) + ' 50 ' + (t + 77) + 'T100 ' + (t + 74) + 'V' + T + 'H0z', n.url) + D.path('M0 ' + (t + 78) + 'Q25 ' + (t + 73) + ' 50 ' + (t + 77) + 'T100 ' + (t + 74), 'none', 'stroke="#ffffff" stroke-width="1.200" opacity=".8"');
    [[-1, 1], [101, -1]].forEach(function (q) { var x = q[0], k = q[1]; s += D.path('M' + (x - 2.500) + ' ' + (t + 90) + 'q' + k * 3 + ' -26 ' + k * 1.500 + ' -56l3.600 0q' + k * 2 + ' 30 ' + k * 1.400 + ' 56z', '#a8713f', 'stroke="#7a4a26" stroke-width=".5"'); for (i = 0; i < 5; i++) s += D.path('M' + (x + 1) + ' ' + (t + 34) + 'q' + k * (4 + i * 2.600) + ' ' + (-9 + i * 2.600) + ' ' + k * (9 + (i % 3) * 3.400) + ' ' + (-5 + i * 4.200) + 'q' + -k * 4 + ' -4 ' + -k * (9 + (i % 3) * 3.400) + ' ' + (5 - i * 4.200) + 'z', i % 2 ? '#3fae5a' : '#2f9350'); });
    for (i = 0; i < 26; i++) s += D.circ((i * 37 + 5) % 100, t + 82 + (i * 23) % 40, 0.350, '#b98444', 'opacity=".6"'); return s;
  } });

  var KIND = {}, value = function (d) { return d.n[0] * 100 + d.n[1] * 10 + d.n[2]; }, owed = function (r, d) { return value(d) - (r.kind === 'swim' ? r.a - d.gone.reduce(function (s, g, i) { return s + (g ? r.B[i] * W[i] : 0); }, 0) : r.a + (d.come ? r.b : 0)); }, full = function (d) { return d.n[1] > 9 ? 1 : d.n[2] > 9 ? 2 : -1; };
  // -------------------------------------------------------------------- 604 − 278
  KIND.swim = {
    read: function (r, no) { r.ans = r.a - r.b; r.one = r.A[2] < r.B[2]; r.ten = r.A[1] - (r.one ? 1 : 0) < r.B[1]; if (r.b >= r.a || !r.one) no('needs more ones in `b` than in `a`, and `b` under `a`'); r.trap = r.ans + 10; },
    say: 'Send the swimmers off. Too few? Swap one for ten.', ask: function (r) { return r.a + ' nap here. ' + r.b + ' of them want to swim. Who stays?'; },
    win: function (r) { return r.a + ' − ' + r.b + ' = ' + r.ans + '. Every swap was fair.'; }, why: function () { return 'Ten chicks came in, but no sheep went out. A fair swap is one for ten.'; },
    how: function () { return ['Too few to swim? Pull ten more in.', { at: 1, say: 'Then fling one bigger friend out. That is fair.' }, 'Tap a swim ring to send the swimmers off.']; },
    lesson: function (r) { var out = [r.b + ' go: ' + many(r.B[0], 0) + ', ' + many(r.B[1], 1) + ', ' + many(r.B[2], 2) + '.'], at = 0; if (r.ten && !r.A[1]) { at = 2; out.push({ at: 2, say: 'Ten sheep in, one elephant out. Still ' + r.a + '.' }, { at: 4, say: 'Ten chicks in, one sheep out: 9 sheep stay.' }); at = 4; } else { at = 2; out.push({ at: 2, say: 'Ten chicks in, one sheep out. Still ' + r.a + '.' }); if (r.ten) { out.push({ at: 4, say: 'Ten sheep in, one elephant out. Fair again.' }); at = 4; } } return out.concat([{ at: at + 3, say: r.a + ' − ' + r.b + ' = ' + r.ans + '.' }]); },
    steps: function (r, slip) { var T = [{ drag: 'call1', to: 'bed' }, { tap: 'out0' }], O = [{ drag: 'call2', to: 'bed' }].concat(slip ? [] : [{ tap: 'out1' }]), go = [{ tap: 'swim0' }, { tap: 'swim1' }, { tap: 'swim2' }].filter(function (q, i) { return r.B[i]; }); return (r.ten ? (r.A[1] ? O.concat(T) : T.concat(O)) : O).concat(go); },
    done: function (r, d) { return d.gone.every(function (g, i) { return g || !r.B[i]; }); }
  };
  // -------------------------------------------------------------------- 245 + 128
  KIND.join = {
    read: function (r, no) { r.ans = r.a + r.b; r.o = r.A[2] + r.B[2]; r.one = r.o > 9; r.t = r.A[1] + r.B[1] + (r.one ? 1 : 0); r.ten = r.t > 9; if (!r.one && !r.ten) no('needs ones or tens that make ten or more'); if (r.ans > 899) no('needs a sum up to 899'); if (r.mend && (!r.one || r.ten || r.ans > 799)) no('needs, for `mend`, just one new ten, from the ones, and a sum up to 799'); r.trap = r.one && r.ten ? r.ans - 110 : r.one ? r.ans + 100 : r.ans + 10; },
    say: function (r) { return r.mend ? 'Count the friends. Fling out whoever is too many.' : 'Pull the boat in. Ten of a kind? Swap ten for one.'; }, ask: function (r) { return r.mend ? 'The pelican did ' + r.a + ' + ' + r.b + '. Who is here, but should not be?' : r.a + ' nap here, and ' + r.b + ' more come by boat. How many is that?'; },
    win: function (r) { return r.a + ' + ' + r.b + ' = ' + r.ans + '. Every swap was fair.'; },
    why: function (r) { return r.one && r.ten ? 'Ten went out, so one bigger friend must come in. Two times!' : r.one ? 'Only ' + r.t + ' sheep: that is not ten. So no new elephant comes.' : 'Only ' + many(r.o, 2) + ': that is not ten. So no new sheep comes.'; },
    how: function (r) { return r.mend ? ['Work out ' + r.a + ' + ' + r.b + '. Then count who is here.', { at: 1, say: 'Fling out whoever is too many.' }] : ['Pull the boat to the hammock. Everybody hops in.', { at: 1, say: 'Ten of a kind? Fling them out.' }, { at: 2, say: 'Then pull one bigger friend in. That is fair.' }]; },
    lesson: function (r) { if (r.mend) return [many(r.o, 2) + '. Ten of them are one new sheep.', 'Now ' + r.t + ' sheep: that is not ten. No new elephant!', { at: 1, say: 'Out he goes. ' + r.a + ' + ' + r.b + ' = ' + r.ans + '.' }]; var out = [{ at: 1, say: many(r.o, 2) + (r.one ? '. Ten of them are one sheep.' : ': fewer than ten, so they stay.') }], at = 1; if (r.one) { at = 3; out.push({ at: 3, say: 'Ten out, one in. Now ' + r.t + ' sheep: ' + (r.ten ? 'ten again!' : 'no new swap.') }); } else out.push({ at: 1, say: r.t + ' sheep. Ten of them are one elephant.' }); if (r.ten) at += 2; return out.concat([{ at: at, say: r.a + ' + ' + r.b + ' = ' + r.ans + '.' }]); },
    steps: function (r, slip) { if (r.mend) return [{ tap: 'out0' }].concat(slip ? [{ drag: 'call0', to: 'bed' }] : []); var both = r.one && r.ten, out = [{ drag: 'boat', to: 'bed' }]; if (r.one) out.push({ tap: 'out2' }); if (r.one && !(slip && both)) out.push({ drag: 'call1', to: 'bed' }); if (r.ten) out.push({ tap: 'out1' }); if (r.ten && !(slip && both)) out.push({ drag: 'call0', to: 'bed' }); if (slip && !both) out.push({ drag: r.one ? 'call0' : 'call1', to: 'bed' }); return out; },
    done: function (r, d) { return d.come; }
  };

  S.shell.add('mindthecrab', function (spec) {
    sky = SKIES[spec.sky] ? spec.sky : 'day'; var of = function (name) { return function (G) { var v = KIND[G.r.kind][name]; return typeof v === 'function' ? v(G.r) : v; }; };
    return K.build('mindthecrab', spec, {
      picks: ['🍍', '🍉', '🥥', '🍌', '🍦', '🍩'], pickKey: 'snacks', pickLabel: 'Snack for the beach', lines: ['Pick a snack for the beach!', 'Tickle the crab! Tap 3 times.'], intro: 'Pick a snack. Then meet the crab!', pickY: 106,
      host: '🦀', hostLabel: 'The crab', emoji: '🦀', done: 'Even the crab is asleep now!', last: 'Last one. You can do it!', askSize: 4.150, cheerAt: [50, 40],
      read: function (o, nm) { var no = function (t) { fail('mindthecrab', nm + ' ' + t); }, r = { kind: o.kind, a: o.a, b: o.b, mend: !!o.mend && o.kind === 'join' }; if (!KIND[o.kind]) no('needs `kind`: swim or join'); if (!int(o.a, 101, 999) || !int(o.b, 101, 999)) no('needs `a` and `b` from 101 to 999'); r.A = dig(o.a); r.B = dig(o.b); KIND[o.kind].read(r, no); return r; },
      like: function (r) { return r.kind + (r.one && r.ten ? 'two' : r.one ? 'one' : 'ten') + (r.kind === 'swim' && !r.A[1] ? 'zero' : '') + (r.mend ? 'mend' : ''); }, height: 122, data: function (G) { return { n: G.r.mend ? dig(G.r.trap) : G.r.A.slice(), gone: [0, 0, 0], come: G.r.mend }; },
      say: of('say'), ask: of('ask'), action: 'Nap time!', win: of('win'), why: of('why'), how: of('how'), lesson: of('lesson'), steps: function (G, slip) { return KIND[G.r.kind].steps(G.r, slip); },
      tell: function (G, d) { var r = G.r, v = owed(r, d), k = full(d); if (value(d) === r.trap) return null; if (!v) return k > 0 ? 'Fair! But ' + many(d.n[k], k) + ' are too many side by side. Swap ten for one.' : null; return (v > 0 ? 'Too heavy by ' : 'Too light by ') + Math.abs(v) + '. A fair swap is one for ten.'; },
      check: function (r, d) { return KIND[r.kind].done(r, d) && value(d) === r.ans && (r.kind === 'swim' || full(d) < 0);   /* a fair swap that nobody needed: the same friends stay, so it counts */ }, trap: function (r, d) { return KIND[r.kind].done(r, d) && value(d) === r.trap; }, ready: function (r, d) { return KIND[r.kind].done(r, d); },
      scene: function (X) {
        var toy = function (k) { return '<svg viewBox="-20 -22 40 30" style="pointer-events:none;width:100%;height:100%;overflow:visible">' + crab(0, 4, 1.500, k === 3 ? 'yay' : k ? 'pinch' : 'grim') + (k === 3 ? D.pic(X.pick(), 0, -18, 9) : '') + '</svg>'; };
        X.play({ html: toy(0), w: 60, h: 45, x: 50, y: 74, label: 'The crab', hand: [58, 84], onTap: function (k, sp) { sp.set({ html: toy(k), w: 60, h: 45 }); sound(k < 3 ? 'chop' : 'toot'); fx.boom(X.stage, 'dust', 50, 88, { n: 8 + k * 5 }); } });
        var V0 = K.view(X, 0, 24, 100, 98, 3, true), sc = beach(X), draw = sc.draw;
        sc.draw = function () { V0.set(X.step() === 0 ? net(13, 62) + [[22, 3, 0], [50, 9, 1], [78, 8, 2]].map(function (q) { return spots(q[1], q[2]).map(function (c) { return D.pic(PIC[q[2]], q[0] + c[0], 72.500 + c[1], c[2]); }).join(''); }).join('') + crab(50, 95, 0.900, 'grim') : ''); if (X.step() === 2) draw(); }; return sc;
      }
    });
  });

  // a card with the friends who can come in: one of them, or ten
  var card = function (i, n) { var s = '<svg viewBox="0 0 30 19" style="width:100%;height:100%;overflow:visible">' + D.rect(0.500, 1, 29, 17, '#fffdf2', 3.500, 'stroke="' + P.dark(SKIN[i], 0.250) + '" stroke-width="1"'), k; if (n === 1) s += D.pic(PIC[i], 10, 9.500, i ? 10 : 13); else for (k = 0; k < 10; k++) s += D.pic(PIC[i], 4 + (k % 5) * 3.700, 6.400 + Math.floor(k / 5) * 5.400, 4.800); return s + K.txt(25, 9.200, n, 6, INK) + D.path('M25 16.800v-4.200M23 14.200l2 -2.200 2 2.200', 'none', 'stroke="#e8432e" stroke-width="1.100"') + '</svg>'; };

  // ==================================================================== the hammock
  function beach(X) {
    var r = X.r, d = X.d, st = X.stage, swim = r.kind === 'swim', V = K.view(X, 0, 24, 100, 98, 3), M = K.view(X, 0, 24, 100, 98, 6), Y0 = 60, hang = 15, sp = 15, vel = 0, going = false, ouch = 0, hop = [-1, 0], hist = [], cards = {}, boat = null;
    var goalOf = function () { var v = owed(r, d); return ouch ? (v > 0 ? 24.500 : v < 0 ? 5 : 15) : 15 + (v ? (v > 0 ? 1 : -1) * Math.min(6, 1.500 + Math.abs(v) / 25) : 0); }, at = function (x) { var u = (x - 2) / 96; return Y0 + 4 * sp * u * (1 - u); };
    // it swings: a soft spring towards the height its load asks for
    var swing = function (kick) { hang = goalOf(); if (fx.calm) { sp = hang; paint(); return; } vel += kick || 0; if (going) return; going = true; var last = 0; window.requestAnimationFrame(function go(t) { if (!st.el.isConnected) { going = false; return; } var dt = last ? Math.min(0.035, (t - last) / 1000) : 0.016; last = t; hang = goalOf(); vel += (hang - sp) * 160 * dt; vel *= Math.exp(-5 * dt); sp += vel * dt; if (Math.abs(hang - sp) < 0.050 && Math.abs(vel) < 0.300) { sp = hang; going = false; paint(); return; } paint(); window.requestAnimationFrame(go); }); };
    var stay = function (i) { calm(); hop = [i, Date.now()]; sound('no'); swing(14); }, calm = function () { ouch = 0; }, keep = function () { hist.push(JSON.stringify([d.n, d.gone, d.come])); d.moved = true; calm(); }, tiny = function (i) { return '<svg viewBox="0 0 10 10" style="width:100%">' + D.pic(PIC[i], 5, 5, 9) + '</svg>'; };
    var fly = function (i, n, from, to, high) { var k; for (k = 0; k < Math.min(n, 5); k++) fx.fly(st, '', [from[0] + (k - 2) * 2.500, from[1]], [to[0] + (k - 2) * 4, to[1]], { html: tiny(i), size: i ? 7 : 12, ms: 520 + k * 60, high: high || 22 }); };
    var come = function (i, n) { return function () { if (d.n[i] + n > (i ? 19 : 9)) { calm(); sound('no'); X.say('No room for more ' + MANY[i] + '!'); return; } if (!swim && !d.come) { sound('no'); X.say('First pull the boat in.'); return; } keep(); d.n = d.n.slice(); d.n[i] += n; sound('pop'); fx.note(st, CX[i], 46, '+' + many(n, i), '#ffffff'); swing(n === 1 && i ? 8 : 26); }; };
    var out = function (i, n) { return function () { if (!swim && !d.come) { stay(i); X.say('First pull the boat in.'); return; } if (swim && i === 2) { stay(i); X.say('A chick is the smallest. Nothing smaller to swap for!'); return; } if (d.n[i] < n) { stay(i); X.say(n > 1 ? 'Only ' + many(d.n[i], i) + '. It takes ten for a swap.' : 'No ' + ONE[i] + ' here to send out.'); return; } keep(); d.n = d.n.slice(); d.n[i] -= n; sound('chop'); fly(i, n, [CX[i], at(CX[i]) - 8], [i ? 110 : -12, 84], 26); fx.note(st, CX[i], 46, '−' + many(n, i), '#ffe27a'); swing(-30); }; };
    var leave = function (i) { return function () { if (d.gone[i]) return; if (d.n[i] < r.B[i]) { stay(i); X.say(many(r.B[i], i) + ' want to swim, but only ' + d.n[i] + (d.n[i] === 1 ? ' is' : ' are') + ' here. Swap first!'); return; } keep(); d.n = d.n.slice(); d.gone = d.gone.slice(); d.n[i] -= r.B[i]; d.gone[i] = 1; sound('toot'); fly(i, r.B[i], [CX[i], at(CX[i]) - 8], [CX[i] + 6, 71], 20); X.sk.after(560, function () { fx.boom(st, 'splash', CX[i] + 6, 71, { n: 16 }); }); swing(-20); }; };
    st.zone({ id: 'bed', x: 5, y: 36, w: 90, h: 46, look: 'ghost', layout: 'free', label: 'The hammock', showLabel: false, onDrop: function (q) { q.home(); if (X.won() || !X.started()) return; X.say(X.askFor()); q.value(); X.draw(); } });
    [0, 1, 2].forEach(function (i) {
      var n = swim || !i ? 1 : 10, go = out(i, n); if (i || swim || r.mend) { K.hot(X, 'out' + i, CX[i], i === 1 ? 69 : 63, 27, 14, 'Send ' + many(n, i) + ' out', go, 9); K.touch(st, { x: CX[i] - 14, y: 45, w: 28, h: 32, z: 11, on: function () { return X.started() && !X.won(); }, up: 'out' + i, down: 'out' + i, left: 'out' + i, right: 'out' + i, tap: function (x, y) { var a = at(CX[i]), rows = spots(d.n[i], i); return rows.length && y > a + rows[rows.length - 1][1] - 6 && y < a + 5 ? 'out' + i : null; } }); }
      if (swim && r.B[i]) K.hot(X, 'swim' + i, CX[i] + 7, 32.300, 14, 14, many(r.B[i], i) + ' go for a swim', leave(i), 12);
    });
    var deal = swim ? [[1, 10, 'ten sheep'], [2, 10, 'ten chicks']] : [[0, 1, 'one elephant'], [1, 1, 'one sheep']];
    // a finger that carried the thing has done it already: the click that follows does not count
    var once = function (fn) { var dn = null, slid = false; return { tap: X.act(function () { if (st.picked) st._pick(null); if (slid) { slid = false; return; } fn(); }), on: function (sp) { sp.el.addEventListener('pointerdown', function (e) { dn = [e.clientX, e.clientY]; slid = false; }); sp.el.addEventListener('pointermove', function (e) { if (dn && Math.abs(e.clientX - dn[0]) + Math.abs(e.clientY - dn[1]) > 6) slid = true; }); return sp; } }; };
    var makeCard = function (q, x) { var go = come(q[0], q[1]), h = once(go); cards[q[0]] = h.on(X.g(st.sprite({ id: 'call' + q[0], html: card(q[0], q[1]), w: 30, h: 19, x: x, y: 109.500, z: 14, drag: true, value: go, kind: 'friend', label: 'Pull ' + q[2] + ' in', tap: h.tap }))); };
    makeCard(deal[0], 21); makeCard(deal[1], 55);
    if (!swim) { var board = function () { if (d.come) return; keep(); d.come = true; d.n = d.n.map(function (v, i) { return v + r.B[i]; }); sound('toot'); fx.boom(st, 'splash', 50, 92, { n: 24 }); swing(40); };
      var hb = once(board); boat = hb.on(X.g(st.sprite({ id: 'boat', html: '<svg viewBox="0 0 66 20" style="width:100%;height:100%;overflow:visible">' + D.path('M2 9h62q-3 9.500 -10 9.500h-42q-7 0 -10 -9.500z', '#ff5f7e', 'stroke="#a82a48" stroke-width=".6"') + D.rect(2, 8.500, 62, 2.600, '#ffffff', 1.200) + [0, 1, 2].map(function (i) { return D.pic(PIC[i], 9 + i * 20, 3.600, 10) + K.txt(18.500 + i * 20, 7.400, r.B[i], 6.400, '#ffffff', 'middle', ' style="paint-order:stroke" stroke="#23405c" stroke-width="1.200"'); }).join('') + K.txt(33, 16.600, r.b + ' more', 4.600, '#ffffff') + '</svg>', w: 66, h: 20, x: 41, y: 109, z: 15, drag: true, value: board, kind: 'friend', label: 'The boat with ' + r.b + ' more', tap: hb.tap }))); }
    X.key('undo', '↩', 88.500, 14, false, 'Take the last step back', function () { calm(); if (!hist.length) { sound('no'); return; } var h = JSON.parse(hist.pop()); d.n = h[0]; d.gone = h[1]; d.come = h[2]; d.moved = hist.length > 0; sound('tick'); swing(); }, 5, 109.500, 14);

    function paint() {
      if (X.step() < 2) { M.set(''); return; } var s = '', won = X.won(), v = owed(r, d), help = X.help || X.demo, i, bot = Y0 + sp;
      if (help && !won) s += D.path('M8 ' + (Y0 + 5.400) + 'Q50 ' + (Y0 + 5.400 + 29.500) + ' 92 ' + (Y0 + 5.400), 'none', 'stroke="#e0325a" stroke-width=".8" stroke-dasharray="2 1.400"');
      s += crab(50, 98.500, 0.900, ouch && v > 0 ? 'pinch' : won ? 'nap' : 'grim', ouch ? 'class="k-shake"' : ''); if (won) s += D.pic(X.pick(), 66, 95.500, 9, 'class="k-pop"'); s += net(sp, Y0);
      for (i = 0; i < 3; i++) { var y = at(CX[i]), jump = ouch && v > 0 && sp > 21 ? 3.500 : hop[0] === i && Date.now() - hop[1] < 300 ? 2.600 * Math.sin((Date.now() - hop[1]) / 300 * Math.PI) : 0; s += spots(d.n[i], i).map(function (c, k) { return D.pic(PIC[i], CX[i] + c[0], y + c[1] - jump * (1 + k % 2), c[2]); }).join(''); if (won && d.n[i]) s += K.txt(CX[i] + 9, y - 22, 'z', 5, '#ffffff', 'middle', ' class="k-bob"') + K.txt(CX[i] + 12, y - 26, 'z', 3.600, '#ffffff', 'middle', ' class="k-bob"'); }
      if (ouch && v > 0) s += '<g>' + D.poly([[50, bot - 9], [54, bot - 5], [60, bot - 7], [58, bot - 1], [64, bot + 2], [57, bot + 4], [56, bot + 9], [50, bot + 6], [44, bot + 9], [43, bot + 4], [36, bot + 2], [42, bot - 1], [40, bot - 7], [46, bot - 5]], '#ffe14d', 'stroke="#e8432e" stroke-width=".8"') + K.txt(50, bot + 2, 'PINCH!', 5, '#c0261c') + '</g>'; else if (ouch && v < 0) s += D.text(50, 84, 'Somebody is missing!', 5, '#c0261c', 'middle', '#ffffff');
      M.set(s);
    }
    return {
      draw: function () {
        var s = '', i, won = X.won(), nap = X.memo.nap || 0, k = full(d); for (i = 0; i < nap; i++) s += D.pic(['🐚', '🩴', '🐚', '🛟', '🐚'][i % 5], 12 + i * 8 + (i > 2 ? 36 : 0), 95, 5);
        // over each place: how many there are, and in the swimming game how many want to go
        for (i = 0; i < 3; i++) {
          var x = CX[i], hot = d.n[i] > 9 && (X.help || X.demo) && !swim, ring = swim && r.B[i] > 0; s += D.rect(x - 14, 25.200, 28, 14.600, 'rgba(255,253,242,.96)', 3, 'stroke="' + (hot ? '#e8432e' : P.dark(SKIN[i], 0.200)) + '" stroke-width="' + (hot ? 1.300 : 0.800) + '"') + K.txt(x - (ring ? 6.500 : 4), 33, d.n[i], 7.400, INK) + (ring ? '' : D.pic(PIC[i], x + 6, 31, 7));
          if (ring) s += d.gone[i] ? D.pic('🌊', x + 7, 32.300, 8) : D.circ(x + 7, 32.300, 5.300, '#ff5f7e', 'stroke="#b52a48" stroke-width=".4"') + D.path('M' + (x + 7) + ' 27v10.600M' + (x + 1.700) + ' 32.300h10.600', 'none', 'stroke="#ffffff" stroke-width="2.200"') + D.circ(x + 7, 32.300, 3.500, '#ffffff') + K.txt(x + 7, 34.300, r.B[i], 5.800, '#c0261c');
        }
        V.set(s + [0, 1, 2].map(function (j) { return K.txt(CX[j] - (swim ? 5.900 : 0), 38.200, ['hundreds', 'tens', 'ones'][j], swim ? 3 : 3.500, INK); }).join('')); swing();
        if (boat) { if (d.come || X.step() < 2) boat.hide(); else boat.show(); [0, 1].forEach(function (j) { if (d.come && !won) cards[j].show(); else cards[j].hide(); }); }
        if (won) { [0, 1, 2].forEach(function (j) { if (cards[j]) cards[j].hide(); ['swim', 'out'].forEach(function (q) { if (st.sprites[q + j]) st.sprites[q + j].hide(); }); }); st.sprites.undo.hide(); }
      },
      point: function () {
        if (!X.help) return X.teach >= 1 && !d.moved ? (swim ? [CX[2] + 10, 35] : [46, 112]) : null; var v = owed(r, d);
        if (!swim) return !d.come ? [46, 112] : v < 0 ? (v % 100 ? [58, 113] : [24, 113]) : v > 0 ? [90, 114] : d.n[2] > 9 ? [CX[2], 66] : d.n[1] > 9 ? [CX[1], 66] : null;
        if (v >= 100) return [CX[0], 64]; if (v >= 10) return [CX[1], 66]; if (v < 0) return [90, 114]; if (!d.gone[2] && d.n[2] < r.B[2]) return d.n[1] ? [58, 113] : [24, 113]; if (!d.gone[1] && d.n[1] < r.B[1]) return [24, 113]; for (var i = 2; i >= 0; i--) if (!d.gone[i] && r.B[i]) return [CX[i] + 9, 35]; return null;
      },
      miss: function () { var v = owed(r, d); ouch = 1; swing(v > 0 ? 40 : -30); if (v > 0) { fx.shake(st, 1.500); X.sk.after(260, function () { fx.boom(st, 'star', 50, 82, { n: 22 }); fx.shake(st, 1); }); } X.say(v > 0 ? 'OUCH! ' + v + ' too many. The crab got them!' : v < 0 ? 'Whoops, ' + -v + ' too few! Somebody got lost.' : 'They push and squeeze. That is no nap!'); X.later(6500, function () { calm(); X.say(X.askFor()); swing(); }); },
      win: function () { calm(); if (!X.demo) X.memo.nap = (X.memo.nap || 0) + 1; swing(20); X.say([r.ans + ' friends asleep. Shhh!', 'Not one pinch! The crab is bored.', 'Good night, ' + r.ans + ' friends!'][X.index % 3]); fx.boom(st, 'star', 50, 56, { n: 22 }); X.sk.after(400, function () { sound('ding'); fx.boom(st, 'petal', 50, 50, { n: 24 }); }); if (X.solo) fx.finale(X, ['#ff5f7e', '#ffd84d', '#29b6c9', '#ffffff']); }
    };
  }
})();
