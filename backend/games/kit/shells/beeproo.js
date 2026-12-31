/* Sidekick game shell: beeproo. Beeping Kangaroo: Rosie is a bus. Passengers ride in her pouch along a dusty road that is a number line, and she beeps like a
   truck when she hops backward. It sits on core.js, look.js, pieces.js.
     kind: 'hops', from: 17, legs: [-6]       the ticket says 17 - 6. Pull a chain of chalk hops out of her feet, to the left or to the right, so many as the ticket
                                              says. Then she hops it, and the passenger gets out. trap: 6 hops forward (a minus is hopped forward too)
     kind: 'hops', from: 8, legs: [5, -3]     two chains, one after the other: 8 + 5 - 3. trap: all of them forward
     kind: 'hops', from: 63, legs: [-20]      tens (20 or more): one hop is 10, and the road shows 23, 33, 43 ... trap: 2 tens forward, 83
     kind: 'hops', from: 34, legs: [8]        a plain plus, so nobody can always pull to the left. Its slip is hopping back: give it its own tag, 'hops_back_for_plus'
     kind: 'ticket', from: 52, legs: [-8]     the other way round: the hops are on the road, the ticket is empty. Choose + or - and how many. trap: the same number with a plus
     kind: 'sign', step: 5, every: 20, at: 35 the road has a mark for every 5 and a number at 0, 20, 40, 60. The number at 35 is gone: roll the two wheels of the sign.
                                              trap: 23 (from 20 every mark is counted as one more)
     kind: 'stop', step: 5, every: 10, at: 25 carry the bus stop 25 to its mark. trap: 5 marks after 20, which is 45
     start: 50 (sign, stop)                   the road begins at 50 and not at 0. every: the same as step writes every number but the lost one: 0, 10, 20, _, 40
   hops, ticket: from 0 to 99, a leg is 2 to 12 or a whole ten (20 to 60), nothing below 0 and no slip over 120, all places within 24 hops: the road shows just that piece.
   sign, stop: step 2, 5 or 10, twelve spaces in all, `every` a multiple of step, at below 100 and not on a number.
   Round keys: kind, from, legs, step, every, at, start; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), riders (six emoji), sky ('noon' | 'evening'), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#43261a', GO = '#2f9e5b', BACK = '#e8590c', SKY = 'noon', heads = 0, PARTY = ['#ff7a45', '#ffd166', '#4cc3b0', '#ffffff'];
  var r2 = function (v) { return Math.round(v * 100) / 100; }, clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, ease = function (k) { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }, whole = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; };
  function film(X, fn) { var t0 = 0, dead = false; if (fx.calm) { fn(99); return function () {}; } var go = function (t) { if (dead || !X.stage.el.isConnected) return; if (!t0) t0 = t; if (!fn((t - t0) / 1000)) window.requestAnimationFrame(go); }; window.requestAnimationFrame(go); return function () { dead = true; }; }

  // ---- Rosie. (x, y) is the middle under her feet, about 24 wide and 31 tall at size 1. o: rider (an emoji in the pouch), back (she hops backward: eyes shut, lamp on), air (0 to 1), lit, happy
  function roo(x, y, s, o) {
    o = o || {}; var g = P.grad(['#c67a48', '#9c5429']), a = o.air || 0, t = g.def, e;
    t += D.path('M-3 -7Q-10 -2 -16 ' + r2(-3 - a * 6), 'none', 'stroke="#9c5429" stroke-width="3.600"') + D.circ(-16.500, -4 - a * 6, 1.800, o.back ? (o.lit ? '#ffd23f' : '#ff7a45') : '#b9b2a8') + (o.back && o.lit ? P.glow(-16.500, -4 - a * 6, 7, '#ffd23f', 0.8) : '');
    t += D.path('M-1 -4l' + r2(3 - a * 3) + ' ' + r2(3 + a * 1.500) + 'h6.500', 'none', 'stroke="#7f4120" stroke-width="2.600"') + D.path('M-5.500 -5Q-8 -15 0 -19.500Q6.500 -20 6.800 -12Q7 -3 0 -2.200Q-4 -2.200 -5.500 -5z', g.url) + D.oval(-1.500, -5.200, 4.600, 4.300, '#9c5429');
    t += D.oval(4.300, -10.500, 2.700, 5.500, '#ffe3bd');
    if (o.rider) t += D.pic(o.rider, 5.600, -13.800 - a, 10);
    t += D.path('M.6 -10.800Q5 -9 9.600 -11Q10.500 -4.300 5.400 -3.900Q.8 -4 .6 -10.800z', '#e3a06a', 'stroke="#9c5429" stroke-width=".5"') + D.path('M.6 -10.800Q5 -9 9.600 -11', 'none', 'stroke="#ffe3bd" stroke-width="1"');
    t += D.path('M3 -17q4.500 .5 6.500 ' + (a ? -1.500 : 2.200), 'none', 'stroke="#9c5429" stroke-width="1.700"');
    // head, ears and a driver's cap
    t += D.path('M1.500 -18Q2.500 -24 6 -25', 'none', 'stroke="#b0673a" stroke-width="5.500"') + D.oval(2.800, -31.500, 1.500, 4.300, '#b0673a', 'transform="rotate(-20 2.800 -31.500)"') + D.oval(2.800, -31.300, 0.700, 3, '#ffc9b0', 'transform="rotate(-20 2.800 -31.300)"') + D.oval(6.300, -32.200, 1.500, 4.300, '#bf7443', 'transform="rotate(4 6.300 -32.200)"') + D.oval(6.300, -32, 0.700, 3, '#ffc9b0');
    t += D.oval(6.300, -25, 4, 3.300, '#bf7443') + D.oval(9.900, -24.100, 2.900, 2.200, '#e3a06a') + D.circ(12.400, -24.700, 0.800, INK) + D.path('M9.500 -22.900q1.500 .8 2.600 -.2', 'none', 'stroke="' + INK + '" stroke-width=".5"');
    e = o.back ? D.path('M5.700 -25.800l2 .7l-2 .7', 'none', 'stroke="' + INK + '" stroke-width=".7"') : D.circ(6.900, -25.400, 1.100, '#ffffff') + D.circ(7.200, -25.300, 0.650, INK);
    t += e + D.path('M2 -27Q1.600 -32.600 6.200 -32.800Q11 -32.600 10.400 -27z', '#3b6fc9') + D.circ(6.200, -32.700, 0.700, '#ffd23f') + D.rect(1.900, -28.300, 8.700, 1.700, '#27457f', 0.600) + D.circ(7.400, -29.800, 1, '#ffd23f') + D.path('M9.500 -27.400q4 -.4 5.400 1.300l-5.600 .3z', '#27457f');
    return '<g transform="translate(' + r2(x) + ' ' + r2(y) + ') scale(' + s + ')"' + (o.more ? ' ' + o.more : '') + '>' + t + '</g>';
  }
  var bubble = function (x, y, t, c) { var w = String(t).length * 2.350 + 5; x = clamp(x, w / 2 + 1.500, 98.500 - w / 2); return D.rect(x - w / 2, y - 4, w, 8, '#ffffff', 3.800, 'stroke="' + (c || INK) + '" stroke-width=".6"') + K.txt(x, y + 1.600, t, 4.400, c || INK); };
  var ticket = function (x, y, t, size, w) { return D.rect(x - w / 2, y - 6, w, 12, '#fffdf2', 1.600, 'stroke="#e0b25a" stroke-width=".7"') + D.line(x - w / 2 + 5, y - 5, x - w / 2 + 5, y + 5, '#e0b25a', 0.500, 'stroke-dasharray="1 1"') + D.circ(x - w / 2, y, 1.600, '#8fd3f0') + D.circ(x + w / 2, y, 1.600, '#8fd3f0') + K.txt(x + 2, y + size * 0.360, t, size, INK); };
  var pond = function (x, y, k) { return D.oval(x, y, 11 * k, 3 * k, '#2f8fc4') + D.oval(x, y - 0.400, 10 * k, 2.400 * k, '#5cc3ea') + D.path('M' + (x - 5 * k) + ' ' + y + 'h' + 4 * k + 'M' + (x + 1) + ' ' + (y + 0.700) + 'h' + 4 * k, 'none', 'stroke="#ffffff" stroke-width=".4" opacity=".8"'); };
  var RIDERS = ['🐨', '🐧', '🦔', '🐢', '🦆', '🐹'], rider = function (X) { return X.PICKS[(X.memo.kind + X.index) % X.PICKS.length]; };
  var home = function (X) { return (X.memo.come || []).map(function (e, i) { return P.house(8 + i * 11, 7.300, 0.420, ['#ffe3b8', '#d6f0c8', '#cfe6ff', '#ffd6de', '#efe0ff'][i % 5]) + D.pic(e, 12.800 + i * 11, 4.800, 4.800); }).join(''); };
  var live = function (X) { return X.started() && !X.won(); };

  K.look('beeproo', { world: 'none|none|0||wood|-2', host: '🦘', fx: 'vroom', face: function (mood) { var id = 'brf' + (heads += 1); return '<clipPath id="' + id + '"><circle cx="50" cy="50" r="47"/></clipPath><circle cx="50" cy="50" r="47" fill="#8fd3f0"/><g clip-path="url(#' + id + ')">' + roo(38, 142, 3.900, { back: mood === 'oh', lit: true, rider: null }) + '</g><circle cx="50" cy="50" r="47" fill="none" stroke="#ffd23f" stroke-width="4"/>'; }, art: function (p) {
    var T = p.T, t = p.top, eve = SKY === 'evening', g = P.grad(eve ? ['#6a5fb8', '#e8836b', '#ffd08a'] : ['#4db8e8', '#a8e0f5', '#fff0cf']), d = P.grad(eve ? ['#f0b07a', '#c97a55'] : ['#ffdf9e', '#f0b56a']), s = g.def + d.def + D.rect(0, 0, 100, T, g.url), i;
    s += P.sun(86, t + 8, 5, eve ? '#ff9a4d' : '#ffd23f') + P.cloud(20, t + 6, 0.8, eve ? '#ffc9b0' : '#ffffff') + P.cloud(58, 9, 0.6, eve ? '#ffc9b0' : '#ffffff');
    s += D.path('M0 ' + (t + 44) + 'h12q2 -13 8 -14h22q7 1 9 14h10q2 -6 6 -6h12q5 0 6 6h15v20H0z', eve ? '#a8506a' : '#e08a5a') + D.path('M20 ' + (t + 34) + 'h21M17 ' + (t + 38) + 'h28', 'none', 'stroke="#ffffff" stroke-width=".6" opacity=".25"');
    s += D.path('M0 ' + (t + 43) + 'Q30 ' + (t + 39) + ' 60 ' + (t + 42) + 'T100 ' + (t + 41) + 'V' + T + 'H0z', d.url) + P.tree(95, t + 46, 0.750, '#7fa65a') + P.bush(5, t + 46, 0.700, '#9bb35c') + P.bush(74, t + 45, 0.500, '#9bb35c');
    for (i = 0; i < 26; i++) s += D.oval((i * 37 + 9) % 100, t + 48 + (i * 23) % 74, 0.900, 0.400, '#8f3d20', 'opacity=".25"');
    return s;
  } });

  // the dusty road: a band from y0 to y1
  var road = function (y0, y1) { return D.rect(-1, y0, 102, y1 - y0, '#f7dcae') + D.rect(-1, y0, 102, 0.900, '#fff3d6') + D.rect(-1, y1 - 0.900, 102, 1.200, '#c98a52'); };
  // a trip. path: the places she touches (stage x), first one where she stands. o.good, o.at (what is painted at every landing), o.y her road, o.wrong what the rider says
  function trip(X, paint) {
    var me = { run: null }, stop = null, st = X.stage, HOP = 0.460;
    me.home = function () { if (stop) stop(); stop = null; me.run = null; };
    me.go = function (path, o) {
      me.home(); var n = path.length - 1, end = 0.350 + n * HOP, seen = 0, out = 0, k0 = n > 9 ? 0.340 : HOP; HOP = k0; end = 0.350 + n * HOP; me.run = { t: 0, o: o, path: path, x: path[0], air: 0, back: false, k: 0, out: 0 };
      stop = film(X, function (t) {
        var q = me.run, u = clamp((t - 0.350) / HOP, 0, n), i = Math.min(n - 1, Math.floor(u)), f = u - i; q.t = t; q.k = Math.floor(u + 1e-6); if (n) { q.x = path[i] + (path[i + 1] - path[i]) * ease(f); q.air = Math.sin(f * Math.PI); q.back = u < n && path[i + 1] < path[i]; q.lit = f < 0.550; } if (u >= n) { q.air = 0; q.back = false; }
        while (seen < q.k) { seen += 1; if (!fx.calm) { sound(path[seen] < path[seen - 1] ? 'toot' : 'pop'); fx.boom(st, 'dust', path[seen], o.y, { n: 6, size: 0.700 }); if (o.at) fx.note(st, path[seen], o.y - 34 < 30 ? 32 : o.y - 34, o.at[seen], '#fff3d6'); } }
        q.out = clamp((t - end - 0.250) / 0.600, 0, 1); if (q.out >= 1 && !out) { out = 1; if (o.good) { sound('ding'); fx.boom(st, 'star', q.x + o.dx, o.y - 8, { n: 16 }); fx.boom(st, 'confetti', q.x + o.dx, o.y - 12, { n: 22, colors: PARTY }); if (X.solo) fx.finale(X, PARTY); } else { sound('no'); fx.boom(st, 'splash', q.x + o.dx, o.y - 2, { n: 30 }); fx.shake(st, 0.800); } }
        X.draw(); return t > end + 1.200;
      });
    };
    // Rosie, her rider, and where he gets out. Before the trip she stands at x0
    me.svg = function (x0, y, s, who) {
      var q = me.run, t = ''; if (!q) return X.won() ? '' : roo(x0, y, s, { rider: who }); var o = q.o, dx = o.dx, got = q.out > 0, x = q.x;
      if (q.k >= q.path.length - 1) t += o.good ? '<g transform="translate(' + r2(x + dx) + ' ' + r2(y + 0.500) + ') scale(' + r2(ease((q.out + 0.200) * 1.200) * 0.900) + ')">' + P.house(0, 0, 1.050) + '</g>' : pond(x + dx, y - 0.500, ease((q.out + 0.200) * 1.200));
      t += roo(x, y - q.air * 8 * s, s, { rider: got ? null : who, back: q.back, lit: q.lit, air: q.air });
      if (got) { var u = q.out, px = x + 5 * s + (dx + (o.good ? (dx > 0 ? -7 : 7) : 0) - 5 * s) * u, py = y - 13 * s * (1 - u) - Math.sin(u * Math.PI) * 12 - 3.500 * u; t += D.pic(who, px, py, 8.500 * s + 1); if (u >= 1) t += o.good ? '' : D.path('M' + r2(px - 6) + ' ' + r2(py + 3) + 'q6 2.500 12 0v2.500h-12z', '#5cc3ea') + bubble(px + (dx > 0 ? 3 : -3), py - 11, o.wrong); }
      if (q.back && q.lit) t += bubble(x - 9 * s, y - 38 * s < 29 ? 29 : y - 38 * s, 'BEEP!', BACK); return t;
    };
    return me;
  }
  // the side where there is room to get out
  var side = function (x) { return x > 60 ? -21 : 21; };

  var KIND = {
    // ------------------------------------------------------------------ hop what the ticket says
    hops: {
      height: 122, action: 'Hop!',
      read: function (o, no) { return trek(o, no, 'hops'); },
      data: function (r) { return { h: r.legs.map(function () { return 0; }) }; },
      say: function (r) { return r.legs.length > 1 ? 'Pull a chain of hops out of her feet. Then pull a second one.' : 'Pull a chain of hops out of her feet.'; },
      ask: function (r) { return 'Rosie stands on ' + r.from + '. The ticket says ' + r.q + '. Pull her hops!'; },
      win: function (r) { return r.q + ' = ' + r.ans + '. ' + (r.legs.length > 1 ? 'Plus hops forward, minus hops back.' : r.plus ? 'Plus hops forward.' : 'Minus hops back.'); },
      why: function (r) { return r.plus ? 'Plus means more. So she hops on, to the bigger numbers.' : 'Minus means less. So she hops back, to the smaller numbers.'; },
      tell: function (r, d) { if (KIND.hops.trap(r, d)) return null; if (r.H.some(function (v, i) { return Math.sign(v) !== Math.sign(d.h[i]) && d.h[i]; })) return 'Plus goes to the bigger numbers. Minus goes to the smaller ones.'; if (r.H.some(function (v, i) { return Math.abs(Math.abs(v) - Math.abs(d.h[i])) === 1; })) return r.by > 1 ? 'One hop is 10 here. How many tens does the ticket say?' : 'Count the hops, not the marks. The mark she stands on is no hop.'; return 'Look at the ticket again. How many hops, and which way?'; },
      how: function (r) { return ['Plus hops to bigger numbers. Minus hops to smaller ones.', { at: 1, say: r.by > 1 ? 'One hop is 10 here.' : 'Pull one arc for every hop.' }]; },
      lesson: function (r) { var a = 0, out = []; r.H.forEach(function (v, i) { out.push({ at: a + 1, say: (v < 0 ? 'Minus ' : 'Plus ') + Math.abs(r.legs[i]) + ': ' + Math.abs(v) + (r.by > 1 ? ' hops of ten ' : ' hops ') + (v < 0 ? 'back' : 'forward') + ', to ' + r.ends[i + 1] + '.' }); a += Math.abs(v); }); return ['She stands on ' + r.from + '. That is the start, not a hop.'].concat(out); },
      steps: function (r, slip) { return r.H.map(function (v, i) { return { tap: ((slip ? !r.plus : v > 0) ? 'f' : 'b') + i, times: Math.abs(v) }; }); },
      check: function (r, d) { return r.H.every(function (v, i) { return d.h[i] === v; }); }, trap: function (r, d) { return r.H.every(function (v, i) { var n = r.plus ? -d.h[i] : d.h[i]; return n > 0 && Math.abs(n - Math.abs(v)) < 2; }) && !KIND.hops.check(r, d); }, ready: function (r, d) { return d.h.every(function (v) { return v !== 0; }); },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, B = r.by, U = 90.700 / r.N, x = function (n) { return 4.600 + (n - r.lo) / B * U; }, Y = 73, two = r.legs.length > 1, LY = [83.500, 91.500], ny = function (n) { return U < 6.200 && n % 2 ? 100.800 : U < 6.200 ? 96.700 : 98.600; }, T = trip(X), who = rider(X), pull = 0;
        var end = function (i) { return r.from + B * d.h.slice(0, i + 1).reduce(function (a, b) { return a + b; }, 0); };
        var set = function (i, v) { var s = (r.from - r.lo) / B + (i ? d.h[0] : 0), other; v = clamp(v, -s, r.N - s); if (!i && two) { other = s + v + d.h[1]; if (other < 0 || other > r.N) return false; } if (v === d.h[i]) return false; T.home(); d.h[i] = v; d.moved = true; sound('tick'); return true; };
        r.legs.forEach(function (v, i) { [['b', '◀', -1, 'One hop back'], ['f', '▶', 1, 'One hop forward']].forEach(function (q, j) { X.key(q[0] + i, q[1], two ? 13 + i * 50 + j * 24 : 27 + j * 46, two ? 21 : 34, false, q[3], function () { if (!set(i, d.h[i] + q[2])) sound('no'); }, 6, two ? 114.700 : 113.500, two ? 10 : 11); }); });
        var gx = function (i) { var e = x(end(i)), s = d.h[i]; return clamp(e + (s < 0 ? -4 : s > 0 ? 4 : 0), 4, 96); };
        K.touch(st, { x: 0, y: 40, w: 100, h: 64, z: 12, on: function () { return live(X); }, at: function () { return T.run ? null : pull && two && d.h[0] ? [gx(1), LY[1] - 3.500] : [gx(0), LY[0] - 3.500]; }, relative: false,
          start: function (p) { if (!two || !d.h[0]) { pull = 0; } else if (!d.h[1]) pull = Math.abs(p[0] - gx(0)) < 5 && p[1] < LY[0] + 0.500 && p[1] > LY[0] - 8 ? 0 : 1; else pull = Math.abs(p[1] - (LY[0] - 3)) < Math.abs(p[1] - (LY[1] - 3)) ? 0 : 1; },
          value: function () { return pull * 100 + d.h[pull] + 40; }, want: function (px) { return pull * 100 + clamp(Math.round((px - 4.600) / U), 0, r.N) - (r.from - r.lo) / B - (pull ? d.h[0] : 0) + 40; }, set: function (v) { var i = v >= 100 ? 1 : 0; if (set(i, v - i * 100 - 40)) { X.say(X.askFor()); X.draw(); st.changed(); } } });
        // the way she takes, hop by hop
        var way = function () { var p = [r.from], at = r.from; d.h.forEach(function (v) { for (var k = 0; k < Math.abs(v); k++) { at += v < 0 ? -B : B; p.push(at); } }); return p; };
        var go = function (good) { var p = way(), cnt = [''], n = 0; d.h.forEach(function (v) { for (n = 1; n <= Math.abs(v); n++) cnt.push(n * B); }); T.go(p.map(x), { good: good, at: cnt, y: Y, dx: side(x(p[p.length - 1])), wrong: end(d.h.length - 1) + '? Not my home!' }); };
        var arcs = function (i) { var s = r.from + (i ? d.h[0] * B : 0), v = d.h[i], c = v < 0 ? BACK : GO, p = 'M' + r2(x(s)) + ' ' + LY[i], k, out = ''; if (!v) return D.circ(x(s), LY[i], 1.100, i && !d.h[0] ? 'none' : '#c98a52'); for (k = 0; k < Math.abs(v); k++) p += 'q' + r2(U / 2 * Math.sign(v)) + ' -9.500 ' + r2(U * Math.sign(v)) + ' 0'; out = D.path(p, 'none', 'stroke="#ffffff" stroke-width="2"') + D.path(p, 'none', 'stroke="' + c + '" stroke-width="1.150"'); var ex = x(s + v * B), sg = Math.sign(v); return out + D.circ(x(s), LY[i], 1.300, c) + D.poly([[ex, LY[i] + 1.300], [ex - 2 * sg, LY[i] - 1], [ex + 0.900 * sg, LY[i] - 2]], c); };
        return {
          draw: function () {
            var s = '', n, q = T.run, fs = U < 6.200 ? 3.600 : 4.200, help = X.help || X.demo || X.won();
            s += ticket(two ? 26.500 : 24, 33, r.q, 7.500, two ? 46 : 40); if (help) s += r.legs.map(function (v, i) { var bx = 51.500 + i * 24; return D.rect(bx, 29.500, 22.500, 7, v < 0 ? BACK : GO, 3) + K.txt(bx + 11.250, 34.500, v < 0 ? '◀ back' : 'forward ▶', 3.600, '#ffffff'); }).join('');
            s += road(Y - 1, 103.500); for (n = r.lo; n <= r.hi; n += B) { var big = B > 1 || n % 5 === 0; s += D.line(x(n), Y + 1.500, x(n), two ? 92.500 : 86, '#b9763f', big ? 0.500 : 0.250, 'opacity="' + (big ? 0.900 : 0.600) + '"') + K.txt(x(n), ny(n) + 1.300, n, fs, big ? INK : '#8a5a34'); }
            s += D.line(r.lo ? 0 : x(0), LY[two ? 1 : 0], 100, LY[two ? 1 : 0], '#8a5a34', 0.600); if (two) s += D.line(r.lo ? 0 : x(0), LY[0], 100, LY[0], '#d9ac74', 0.400);
            s += D.rect(x(r.from) - (fs > 4 ? 3.300 : 2.900), ny(r.from) - (fs > 4 ? 3 : 2.500), fs > 4 ? 6.600 : 5.800, fs > 4 ? 6 : 5, 'none', 1.600, 'stroke="#3b6fc9" stroke-width=".7"');
            r.legs.forEach(function (v, i) { s += arcs(i); });
            var lab = d.h.map(function (v, i) { return v ? Math.abs(v) + (Math.abs(v) === 1 ? ' hop' : ' hops') + (B > 1 ? ' of 10' : '') : ''; }); if (!two) { if (lab[0]) s += D.rect(clamp(x(r.from + d.h[0] * B / 2), 14, 86) - (B > 1 ? 13 : 8.500), 86.700, B > 1 ? 26 : 17, 6, '#fffdf2', 2.500) + K.txt(clamp(x(r.from + d.h[0] * B / 2), 14, 86), 91.200, lab[0], 4.200, d.h[0] < 0 ? BACK : GO); } else lab.forEach(function (t, i) { if (t) s += K.txt(25 + i * 50, 107.600, t, 4, INK); });
            V.set(s + T.svg(x(r.from), Y, 0.950, who) + (X.won() && !q ? roo(x(r.ans), Y, 0.950, {}) : ''));
          },
          point: function () { if (X.help || X.demo) { for (var i = 0; i < r.H.length; i++) if (d.h[i] !== r.H[i]) return [(two ? 13 + i * 50 + (d.h[i] < r.H[i] ? 24 : 0) : d.h[i] < r.H[i] ? 73 : 27) + 4, 119]; return null; } return X.teach && !d.moved ? [x(r.from) + 2, LY[0] + 4] : null; },
          miss: function () { var e = end(d.h.length - 1); go(false); X.say('She hops to ' + e + '. But ' + r.q + ' is not ' + e + '. Splash!'); X.later(9000, function () { T.home(); X.say(X.askFor()); }); },
          win: function () { go(true); }
        };
      }
    },
    // ------------------------------------------------------------------ the hops are there, the ticket is empty
    ticket: {
      height: 122, action: 'Hop!', read: function (o, no) { return trek(o, no, 'ticket'); },
      data: function () { return { s: 0, n: 0 }; }, say: function () { return 'Choose plus or minus. Then roll the number.'; },
      ask: function () { return 'The rain washed the ticket. Look at the hops. What did it say?'; },
      win: function (r) { return r.q + ' = ' + r.ans + '. ' + (r.legs[0] < 0 ? 'Hops back are a minus.' : 'Hops forward are a plus.'); },
      why: function (r) { return r.plus ? 'A minus goes to the smaller numbers. These hops end at ' + r.ans + '. That is more than ' + r.from + '.' : 'A plus goes to the bigger numbers. These hops end at ' + r.ans + '. That is less than ' + r.from + '.'; },
      tell: function (r, d) { if (KIND.ticket.trap(r, d)) return null; return d.s !== Math.sign(r.legs[0]) ? 'Which way do the hops go: to bigger numbers, or to smaller ones?' : r.by > 1 ? 'Every hop is 10 here. Count them by tens.' : 'Count the hops, not the marks.'; },
      how: function (r) { return ['The ball is the start. The arrow shows where the hops go.', { at: 2, say: r.by > 1 ? 'Every hop is 10. Count by tens.' : 'Now count the hops.' }]; },
      lesson: function (r) { return ['She starts at ' + r.from + '. The hops end at ' + r.ans + '.', r.legs[0] < 0 ? 'The numbers get smaller. That is a minus.' : 'The numbers get bigger. That is a plus.', { at: 2, say: r.by > 1 ? Math.abs(r.H[0]) + ' hops of ten are ' + Math.abs(r.legs[0]) + '.' : 'Count the hops: ' + Math.abs(r.H[0]) + '.' }]; },
      steps: function (r, slip) { return [{ tap: (r.legs[0] > 0) !== !!slip ? 'plus' : 'minus' }, { tap: 'up', times: Math.abs(r.H[0]) }]; },
      check: function (r, d) { return d.s * d.n * r.by === r.legs[0]; }, trap: function (r, d) { return d.s === -Math.sign(r.legs[0]) && d.n === Math.abs(r.H[0]); }, ready: function (r, d) { return d.s !== 0 && d.n > 0; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, B = r.by, U = 90.700 / r.N, x = function (n) { return 4.600 + (n - r.lo) / B * U; }, Y = 73, T = trip(X), who = rider(X), y0 = 0, v0 = 0, most = Math.min(Math.abs(r.H[0]) + 2, r.from / B, (r.hi - r.from) / B);
        var set = function (k, v) { if (k === 'n') v = clamp(v, 0, Math.floor(most)); if (d[k] === v) return false; T.home(); d[k] = v; d.moved = true; sound('tick'); return true; };
        X.key('minus', '−', 14, 21, false, 'Minus', function () { set('s', -1); }, 8, 113.500, 11); X.key('plus', '+', 38, 21, false, 'Plus', function () { set('s', 1); }, 8, 113.500, 11);
        X.key('down', '▼', 63, 21, false, 'One hop less', function () { if (!set('n', d.n - 1)) sound('no'); }, 5, 113.500, 11); X.key('up', '▲', 87, 21, false, 'One hop more', function () { if (!set('n', d.n + 1)) sound('no'); }, 5, 113.500, 11);
        K.hot(X, 'swap', 48, 34, 14, 14, 'Plus or minus', function () { set('s', d.s === 1 ? -1 : 1); });
        K.touch(st, { x: 57, y: 26, w: 22, h: 16, z: 12, dir: 'v', on: function () { return live(X); }, start: function (p) { y0 = p[1]; v0 = d.n; }, value: function () { return d.n; }, want: function (a, y) { return clamp(v0 + Math.round((y0 - y) / 3.500), 0, Math.floor(most)); }, set: function (v) { if (set('n', v)) { X.draw(); st.changed(); } } });
        var go = function (good) { var p = [x(r.from)], at = [''], k; for (k = 1; k <= d.n; k++) { p.push(x(r.from + d.s * k * B)); at.push(k * B); } T.go(p, { good: good, at: at, y: Y, dx: side(p[p.length - 1]), wrong: r.from + d.s * d.n * B + '? Not my home!' }); };
        return {
          draw: function () {
            var s = '', n, q = T.run, v = r.H[0], c = '#7a4fc0', sg = Math.sign(v), p = 'M' + r2(x(r.from)) + ' 85', k, ex = x(r.ans), fs = U < 6.200 ? 3.600 : 4.200;
            s += ticket(50, 34, '', 7.500, 66) + K.txt(33, 37.200, r.from, 8.500, INK) + D.rect(42, 28.700, 12, 10.600, '#ffffff', 2.400, 'stroke="' + (d.s ? INK : '#c98a52') + '" stroke-width=".7"' + (d.s ? '' : ' stroke-dasharray="1.6 1.2"')) + (d.s ? K.txt(48, 37.600, d.s > 0 ? '+' : '−', 10, INK) : K.txt(48, 36.600, '?', 7, '#c98a52')) + D.rect(58, 28.700, 18, 10.600, '#ffffff', 2.400, 'stroke="' + (d.n ? INK : '#c98a52') + '" stroke-width=".7"' + (d.n ? '' : ' stroke-dasharray="1.6 1.2"')) + (d.n ? K.txt(67, 37.200, d.n * B, 8.500, INK) : K.txt(67, 36.600, '?', 7, '#c98a52'));
            s += road(Y - 1, 103.500); for (n = r.lo; n <= r.hi; n += B) { var big = B > 1 || n % 5 === 0, two = U < 6.200; s += D.line(x(n), Y + 1.500, x(n), 88, '#b9763f', big ? 0.500 : 0.250, 'opacity="' + (big ? 0.900 : 0.600) + '"') + K.txt(x(n), (two ? n % 2 ? 100.800 : 96.700 : 97) + 1.300, n, fs, big ? INK : '#8a5a34'); }
            s += D.line(r.lo ? 0 : x(0), 85, 100, 85, '#8a5a34', 0.600);
            for (k = 0; k < Math.abs(v); k++) p += 'q' + r2(U / 2 * sg) + ' -10.500 ' + r2(U * sg) + ' 0';
            s += D.path(p, 'none', 'stroke="#ffffff" stroke-width="2.200"') + D.path(p, 'none', 'stroke="' + c + '" stroke-width="1.300"') + D.circ(x(r.from), 85, 1.800, c) + D.poly([[ex, 86.600], [ex - 2.600 * sg, 83.600], [ex + 1.200 * sg, 82.400]], c);
            if (X.help || X.demo) for (k = 1; k <= Math.abs(v); k++) s += K.txt(x(r.from) + (k - 0.500) * sg * U, 91, k * B, B > 1 ? 4 : 3.200, c);
            V.set(s + T.svg(x(r.from), Y, 0.950, who) + (X.won() && !q ? roo(x(r.ans), Y, 0.950, {}) : ''));
          },
          point: function () { if (!X.help && !X.demo) return X.teach && !d.moved ? [66, 40] : null; return d.s !== Math.sign(r.legs[0]) ? [r.legs[0] < 0 ? 18 : 42, 119] : d.n !== Math.abs(r.H[0]) ? [d.n < Math.abs(r.H[0]) ? 91 : 67, 119] : null; },
          miss: function () { go(false); X.say('This ticket sends her to ' + (r.from + d.s * d.n * B) + '. But the hops on the road end at ' + r.ans + '!'); X.later(9000, function () { T.home(); X.say(X.askFor()); }); }, win: function () { go(true); }
        };
      }
    },
    // ------------------------------------------------------------------ which number was on this sign?
    sign: {
      height: 122, action: 'Hop!', read: function (o, no) { return scale(o, no, 'sign'); },
      data: function () { return { t: 0, o: 0 }; }, say: function () { return 'Roll the two wheels up or down.'; },
      ask: function () { return 'The wind took the number off the red sign. Which one was it?'; },
      win: function (r) { return 'From ' + r.low + ' by ' + r.step + 's: ' + r.list.join(', ') + '!'; },
      why: function (r) { return r.full ? 'From ' + (r.low >= r.start + r.step ? r.low - r.step : r.low + 2 * r.step) + ' to ' + (r.low >= r.start + r.step ? r.low : r.low + 3 * r.step) + ' is ' + r.step + '. So one hop is ' + r.step + ', not 1.' : 'From ' + r.low + ' to ' + (r.low + r.span) + ' are only ' + r.span / r.step + ' hops. So one hop is ' + r.step + ', not 1.'; },
      tell: function (r, d) { return val(d) === r.t ? null : 'How far is it from ' + r.low + ' to ' + (r.low + r.span) + '? Share it over ' + r.span / r.step + ' equal hops.'; },
      how: function (r) { return ['Look at two numbers on the road, and the hops between them.', { at: 1, say: 'Here every hop is ' + r.step + '.' }]; },
      lesson: function (r) { return ['From ' + r.low + ' to ' + (r.low + r.span) + ' there are ' + r.span / r.step + ' equal hops.', 'So every hop is ' + r.step + ', not 1.', { at: Math.floor(r.at / 10) + r.at % 10, say: 'Count on from ' + r.low + ': ' + r.list.join(', ') + '.' }]; },
      steps: function (r, slip) { var v = slip ? r.t : r.at, a = Math.floor(v / 10), b = v % 10, out = []; if (a) out.push({ tap: 't1', times: a }); if (b) out.push({ tap: 'o1', times: b }); return out; },
      check: function (r, d) { return val(d) === r.at; }, trap: function (r, d) { return val(d) === r.t; }, ready: function (r, d) { return !!d.moved && val(d) > 0; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, Y = 63, T = trip(X), who = rider(X), WX = [39, 61], keys = ['t', 'o'], cur = 0, y0 = 0, v0 = 0;
        var set = function (i, v) { v = clamp(v, 0, 9); if (v === d[keys[i]]) return false; T.home(); d[keys[i]] = v; d.moved = true; sound('tick'); return true; };
        [['t0', '▼', 13, 0, -1, 'Tens, one down'], ['t1', '▲', 37, 0, 1, 'Tens, one up'], ['o0', '▼', 63, 1, -1, 'Ones, one down'], ['o1', '▲', 87, 1, 1, 'Ones, one up']].forEach(function (q) { X.key(q[0], q[1], q[2], 21, false, q[5], function () { if (!set(q[3], d[keys[q[3]]] + q[4])) sound('no'); }, 5, 114.500, 10); });
        K.touch(st, { x: 27, y: 83, w: 46, h: 25, z: 12, dir: 'v', on: function () { return live(X); }, start: function (p) { cur = p[0] < 50 ? 0 : 1; y0 = p[1]; v0 = d[keys[cur]]; }, value: function () { return cur * 10 + d[keys[cur]]; }, want: function (x, y) { return cur * 10 + clamp(v0 + Math.round((y0 - y) / 4.500), 0, 9); }, set: function (v) { if (set(Math.floor(v / 10), v % 10)) { X.say(X.askFor()); X.draw(); st.changed(); } } });
        var go = function (good) { var p = [], at = [], k; for (k = 0; k <= r.k; k++) { p.push(mx(r.il + k)); at.push(r.low + k * r.step); } T.go(p, { good: good, at: at, y: Y, dx: side(p[p.length - 1]), wrong: 'This is not ' + val(d) + '!' }); };
        return {
          draw: function () {
            var s = '', i, q = T.run, help = X.help || X.demo || X.won(); s += marks(r, Y, help, q);
            // its pole comes up from the big sign below and points at the lost mark
            var tx = mx(r.i); s += D.line(tx, Y + 4, tx, 86, '#a8322a', 1.800) + D.poly([[tx, Y - 0.500], [tx - 2.600, Y + 4.500], [tx + 2.600, Y + 4.500]], '#ff6b57', 'stroke="#a8322a" stroke-width=".7"');
            s += T.svg(mx(r.il), Y, 0.740, who) + (X.won() && !q ? roo(mx(r.i), Y, 0.740, {}) : '');
            // the sign from near by, with a wheel for each digit
            s += D.rect(13, 83, 74, 25, '#a8322a', 3) + D.rect(14.200, 84, 71.600, 22.600, '#ff6b57', 2.200) + K.txt(22.800, 97, 'tens', 5, '#ffffff') + K.txt(77.200, 97, 'ones', 5, '#ffffff');
            WX.forEach(function (x, j) { var n = d[keys[j]]; s += D.rect(x - 7.500, 85.200, 15, 20.300, '#fffdf2', 2, 'stroke="#a8322a" stroke-width=".6"') + '<g opacity=".28">' + (n < 9 ? K.txt(x, 89.600, n + 1, 5.500, INK) : '') + (n > 0 ? K.txt(x, 105, n - 1, 5.500, INK) : '') + '</g>' + K.txt(x, 99.700, n, 12.500, INK) + D.path('M' + (x - 1.500) + ' ' + 86.800 + 'l1.500 -1l1.500 1', 'none', 'stroke="#a8322a" stroke-width=".5"'); }); V.set(s);
          },
          point: function () { if (!X.help && !X.demo) return X.teach && !d.moved ? [54, 99] : null; var a = Math.floor(r.at / 10), b = r.at % 10; return d.t !== a ? [d.t < a ? 40 : 16, 120] : d.o !== b ? [d.o < b ? 90 : 66, 120] : null; },
          miss: function () { go(false); X.say('Rosie hops by ' + r.step + 's from ' + r.low + '. This stop is not ' + val(d) + '. Splash!'); X.later(8000, function () { T.home(); X.say(X.askFor()); }); }, win: function () { go(true); }
        };
      }
    },
    // ------------------------------------------------------------------ carry the bus stop to its mark
    stop: {
      height: 122, action: 'Hop!', read: function (o, no) { return scale(o, no, 'stop'); },
      data: function () { return { m: 0 }; }, say: function () { return 'Carry the red bus stop along the road.'; },
      ask: function (r) { return 'The wind took bus stop ' + r.at + ' away. Put it back at the right mark!'; },
      win: function (r) { return 'From ' + r.low + ' by ' + r.step + 's: ' + r.list.join(', ') + '!'; },
      why: function (r) { return 'You went ' + (r.at - r.low) + ' marks past ' + r.low + '. But one mark is ' + r.step + ' here, not 1.'; },
      tell: function (r, d) { return d.m === r.tm ? null : 'How far is it from ' + r.low + ' to ' + (r.low + r.span) + '? Share it over ' + r.span / r.step + ' equal hops.'; },
      how: function (r) { return ['Look at two numbers on the road, and the hops between them.', { at: 1, say: 'Here every hop is ' + r.step + '.' }]; },
      lesson: function (r) { return ['From ' + r.low + ' to ' + (r.low + r.span) + ' there are ' + r.span / r.step + ' equal hops.', 'So every hop is ' + r.step + ', not 1.', { at: r.i, say: 'Count on from ' + r.low + ': ' + r.list.join(', ') + '.' }]; },
      steps: function (r, slip) { return [{ tap: 'on', times: slip ? r.tm : r.i }]; },
      check: function (r, d) { return d.m === r.i; }, trap: function (r, d) { return d.m === r.tm; }, ready: function (r, d) { return !!d.moved; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, Y = 70, T = trip(X), who = rider(X), set = function (m) { m = clamp(m, 0, 12); if (m === d.m) return false; T.home(); d.m = m; d.moved = true; sound('tick'); return true; };
        X.key('off', '◀', 27, 34, false, 'One mark back', function () { if (!set(d.m - 1)) sound('no'); }, 6, 113.500, 11); X.key('on', '▶', 73, 34, false, 'One mark on', function () { if (!set(d.m + 1)) sound('no'); }, 6, 113.500, 11);
        K.touch(st, { x: 0, y: 42, w: 100, h: 63, z: 12, on: function () { return live(X); }, at: function () { return T.run ? null : [mx(d.m), Y + 32.500]; }, value: function () { return d.m; }, want: function (x) { return clamp(Math.round((x - 6) / 7.330), 0, 12); }, set: function (v) { if (set(v)) { X.say(X.askFor()); X.draw(); st.changed(); } } });
        var go = function (good) { var a = r.il, p = [mx(a)], at = [r.low], k, up = d.m >= a ? 1 : -1; for (k = a; k !== d.m;) { k += up; p.push(mx(k)); at.push(r.start + k * r.step); } T.go(p, { good: good, at: at, y: Y, dx: side(p[p.length - 1]), wrong: 'This is ' + (r.start + d.m * r.step) + '!' }); };
        return {
          draw: function () { var q = T.run, help = X.help || X.demo || X.won(), s = marks(r, Y, help, q); s += T.svg(mx(r.il), Y, 0.900, who) + (X.won() && !q ? roo(mx(r.i), Y, 0.900, {}) : '') + D.line(mx(d.m), Y + 3, mx(d.m), Y + 20, '#a8322a', 1.300) + D.poly([[mx(d.m), Y - 0.500], [mx(d.m) - 2, Y + 3.500], [mx(d.m) + 2, Y + 3.500]], '#a8322a') + D.rect(clamp(mx(d.m), 7, 93) - 6.300, Y + 19.500, 12.600, 9, '#ff6b57', 1.800, 'stroke="#a8322a" stroke-width=".9"') + K.txt(clamp(mx(d.m), 7, 93), Y + 26.300, r.at, 7, '#ffffff'); V.set(s); },
          point: function () { var a = r.i; if (X.help || X.demo) return d.m < a ? [77, 119] : d.m > a ? [31, 119] : null; return X.teach && !d.moved ? [mx(d.m) + 5, Y + 34] : null; },
          miss: function () { go(false); X.say('Rosie counts by ' + r.step + 's. At your stop she is at ' + (r.start + d.m * r.step) + ', not at ' + r.at + '!'); X.later(9000, function () { T.home(); X.say(X.askFor()); }); }, win: function () { go(true); }
        };
      }
    }
  };
  function val(d) { return d.t * 10 + d.o; }
  function mx(m) { return 6 + m * 7.330; }
  function scale(o, no, kind) {
    var st = o.step, ev = o.every, at = o.at, s0 = o.start || 0, low, t; if ([2, 5, 10].indexOf(st) < 0 || !whole(ev, st, st * 12) || ev % st || !whole(s0, 0, 90) || !whole(at, s0 + 1, 99) || (at - s0) % st || at - s0 > st * 12 || (ev > st && (at - s0) % ev === 0)) no('needs `step` (2, 5 or 10), `every` (a multiple of it) and `at`, a mark without a number, up to 12 steps after `start` and below 100');
    low = ev === st ? at - st : s0 + Math.floor((at - s0) / ev) * ev; var k = (at - low) / st, list = []; for (t = 1; t <= k; t++) list.push(low + t * st); t = low + k; var tm = (low - s0) / st + (at - low), top = ev === st ? at + st : low + ev; if (kind === 'stop' && tm > 12) no('has a slip that leaves the road'); if (top > s0 + st * 12) no('has no number after the lost one');
    return { step: st, every: ev, at: at, low: low, k: k, list: list, t: t, tm: tm, sort: kind, start: s0, i: (at - s0) / st, il: (low - s0) / st, span: Math.max(ev, top - low), full: ev === st };
  }
  // the piece of road that a ticket needs: from r.lo to r.hi in r.N hops of r.by
  function trek(o, no, kind) {
    var l = o.legs, at = o.from, tr = o.from, ends = [o.from], all = [o.from]; if (!whole(o.from, 0, 99) || !Array.isArray(l) || l.length < 1 || l.length > (kind === 'hops' ? 2 : 1)) no('needs `from` (0 to 99) and `legs`, one or two of them');
    var by = l.every(function (v) { return whole(Math.abs(v), 20, 60) && v % 10 === 0; }) ? 10 : 1; if (by === 1 && !l.every(function (v) { return whole(Math.abs(v), 2, 12); })) no('has a leg that is not 2 to 12 and not a whole ten from 20 to 60 (one kind in a ticket)'); var plus = l.every(function (v) { return v > 0; }); if (plus && l.length > 1) no('needs a leg below 0, or just one leg');
    l.forEach(function (v) { at += v; ends.push(at); tr += plus ? -v : Math.abs(v); all.push(at, tr); if (at < 0 || at > 100) no('leaves the road at ' + at); }); if (tr > 120 || tr < 0) no('has a slip that ends at ' + tr);
    var lo = Math.min.apply(null, all), hi = Math.max.apply(null, all), N; lo = Math.max(o.from % by, lo - 2 * by); hi += 2 * by; while ((hi - lo) / by < (by > 1 ? 7 : 14)) { if (lo - by >= 0) lo -= by; hi += by; } N = (hi - lo) / by; if (N > 28) no('needs a road of ' + N + ' hops, 28 is the most');
    return { from: o.from, legs: l, H: l.map(function (v) { return v / by; }), by: by, lo: lo, hi: hi, N: N, ans: at, t: tr, ends: ends, q: String(o.from) + l.map(function (v) { return (v < 0 ? ' − ' : ' + ') + Math.abs(v); }).join(''), sort: kind + l.length + by + (plus ? 'plus' : ''), plus: plus };
  }
  // the road with its thirteen marks. Numbers only at every `every`. help: how big a hop is
  function marks(r, y, help, q) {
    var s = road(y - 1, y + 8), m, v; for (m = 0; m <= 12; m++) { v = r.start + m * r.step; s += D.line(mx(m), y + 0.800, mx(m), y + 4.500, '#8a5a34', 0.800); if ((v - r.start) % r.every === 0 && v !== r.at) s += D.line(mx(m), y + 4, mx(m), y + 11, '#8a5a34', 0.900) + D.rect(mx(m) - (r.full ? 3.300 : 4), y + 10, r.full ? 6.600 : 8, 6.600, '#fff6dc', 1.300, 'stroke="#8a5a34" stroke-width=".7"') + K.txt(mx(m), y + 14.900, v, v > 99 ? (r.full ? 3.300 : 4) : r.full ? 4.200 : 4.700, INK); }
    s += D.line(mx(0), y + 2.600, mx(12), y + 2.600, '#8a5a34', 0.700);
    if (help) for (m = r.il; m < r.il + r.span / r.step; m++) s += D.path('M' + mx(m) + ' ' + (y + 3.500) + 'q3.660 5.500 7.330 0', 'none', 'stroke="' + GO + '" stroke-width=".9"') + D.rect(mx(m) + 1.100, y + 5.900, 5.100, 3.700, GO, 1.400) + K.txt(mx(m) + 3.660, y + 8.800, '+' + r.step, 2.900, '#ffffff'); return s;
  }

  S.shell.add('beeproo', function (spec) {
    var of = function (G) { return KIND[G.r.kind]; }; SKY = spec.sky || 'noon';
    return K.build('beeproo', spec, {
      picks: RIDERS, pickKey: 'riders', pickLabel: 'This one rides first', lines: ['Who rides in the pouch first?', 'Test the beeper. Tap Rosie 3 times!'], intro: 'Pick the first rider. Then tap Rosie 3 times!',
      host: '🦘', hostLabel: 'Rosie the kangaroo bus', emoji: '🚌', done: 'Everybody is home. Beep beep!', last: 'Last ride. You can do it!', askSize: 4.150, cheerAt: [50, 50],
      read: function (o, nm) { var no = function (t) { fail('beeproo', nm + ' ' + t); }, k = KIND[o.kind], r; if (!k) no('needs `kind`: ' + Object.keys(KIND).join(', ')); r = k.read(o, no); r.kind = o.kind; return r; }, like: function (r) { return r.kind + ' ' + r.sort; },
      data: function (G) { return of(G).data(G.r); }, say: function (G) { return of(G).say(G.r); }, ask: function (G) { return of(G).ask(G.r); }, action: function (G) { return of(G).action; }, win: function (G) { return of(G).win(G.r); }, why: function (G) { return of(G).why(G.r); }, tell: function (G, d) { return of(G).tell(G.r, d); }, height: function (G) { return of(G).height; },
      how: function (G) { return of(G).how(G.r); }, lesson: function (G) { return of(G).lesson(G.r); }, steps: function (G, slip) { return of(G).steps(G.r, slip); }, check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready(r, d); },
      scene: function (X) {
        var V0 = K.view(X, 0, 0, 100, 122, 3, true), V = K.view(X, 0, 24, 100, 98, 3), H = KIND[X.r.kind].scene(X, V), draw = H.draw, win = H.win;
        var toy = function (n) { return '<svg viewBox="-30 -42 60 48" style="pointer-events:none;width:100%;height:100%;overflow:visible"><g class="' + (n ? 'k-pop' : 'k-bob') + '">' + roo([0, 3, 0, -4][n], 0, 1.100, { back: n > 0, lit: n > 0, rider: X.pick() }) + '</g>' + (n ? bubble(-14, -36, ['', 'Beep.', 'Beep beep.', 'BEEEEP!'][n], BACK) : '') + '</svg>'; };
        X.play({ html: toy(0), w: 80, h: 64, x: 50, y: 64, label: 'Rosie the kangaroo', hand: [58, 78], onTap: function (n, sp) { sp.set({ html: toy(n), w: 80, h: 64 }); sound('toot'); fx.boom(X.stage, 'dust', 50, 86, { n: 12 }); if (n === 3) fx.shake(X.stage, 0.9); } });
        H.picked = function () { var s = X.stage.sprites.play; if (s) s.set({ html: toy(0), w: 80, h: 64 }); };
        H.draw = function () { V0.set(home(X) + (X.step() === 0 ? roo(50, 92, 1.500, {}) : '')); draw(); };
        H.win = function () { win(); if (!X.demo) X.memo.come = (X.memo.come || []).concat([rider(X)]).slice(0, 5); };
        return H;
      }
    });
  });
})();
